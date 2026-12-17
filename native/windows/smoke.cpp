// clang-format off
#include <windows.h>
#include <msctf.h>
// clang-format on
#include <cstdio>
int main(int argc, char **) {
  if (FAILED(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED)))
    return 1;
  HMODULE dll = LoadLibraryW(L".\\build\\OkkhorIME.dll");
  if (!dll)
    return 2;
  struct TempRegistration {
    HMODULE module;
    ~TempRegistration() {
      if (module)
        reinterpret_cast<HRESULT(WINAPI *)()>(
            GetProcAddress(module, "DllUnregisterServer"))();
    }
  } temp{nullptr};
  if (argc == 2) {
    HRESULT registered = reinterpret_cast<HRESULT(WINAPI *)()>(
        GetProcAddress(dll, "DllRegisterServer"))();
    printf("DllRegisterServer: 0x%lx\n", registered);
    if (FAILED(registered))
      return 12;
    temp.module = dll;
  }
  auto get =
      (decltype(&DllGetClassObject))GetProcAddress(dll, "DllGetClassObject");
  if (!get)
    return 3;
  CLSID cls;
  CLSIDFromString(L"{537C79D0-995D-440E-AF22-B16142DB2395}", &cls);
  IClassFactory *factory = nullptr;
  if (FAILED(get(cls, IID_PPV_ARGS(&factory))))
    return 4;
  ITfTextInputProcessor *processor = nullptr;
  if (FAILED(factory->CreateInstance(nullptr, IID_PPV_ARGS(&processor))))
    return 5;
  ITfKeyEventSink *sink = nullptr;
  if (FAILED(processor->QueryInterface(IID_PPV_ARGS(&sink))))
    return 6;
  ITfThreadMgr *manager = nullptr;
  if (FAILED(CoCreateInstance(CLSID_TF_ThreadMgr, nullptr, CLSCTX_INPROC_SERVER,
                              IID_PPV_ARGS(&manager))))
    return 7;
  TfClientId client = 0;
  if (FAILED(manager->Activate(&client)))
    return 8;
  ITfClientId *ids = nullptr;
  if (FAILED(manager->QueryInterface(IID_PPV_ARGS(&ids))))
    return 10;
  if (FAILED(ids->GetClientId(cls, &client)))
    return 11;
  ids->Release();
  HRESULT hr = processor->Activate(manager, client);
  if (FAILED(hr)) {
    printf("Activation error %lx\n", hr);
    return 9;
  }
  processor->Deactivate();
  sink->Release();
  processor->Release();
  factory->Release();
  manager->Deactivate();
  manager->Release();
  if (!temp.module) {
    FreeLibrary(dll);
    CoUninitialize();
  }
  puts("TSF activation and deactivation passed");
}
