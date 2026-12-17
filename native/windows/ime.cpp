#define UNICODE
#define _UNICODE
// clang-format off
#include <windows.h>
#include <msctf.h>
#include <initguid.h>
#include <inputscope.h>
// clang-format on
#include "../engine.h"
#include <algorithm>
#include <atomic>
#include <commctrl.h>
#include <cstdio>
#include <shlwapi.h>
#include <string>

// TSF text service. All edits happen inside synchronous edit sessions on the
// host thread.
static const CLSID service = {0x537c79d0,
                              0x995d,
                              0x440e,
                              {0xaf, 0x22, 0xb1, 0x61, 0x42, 0xdb, 0x23, 0x95}};
static const GUID profile = {0x35db63fe,
                             0xacda,
                             0x4936,
                             {0x97, 0xd1, 0x4a, 0xac, 0x9f, 0xe4, 0xa6, 0x5c}};
static const LANGID language = 0x0845;
static HINSTANCE module;
static std::atomic<long> locks;
static std::wstring wide(const char *s) {
  int n = MultiByteToWideChar(CP_UTF8, 0, s, -1, nullptr, 0);
  std::wstring w(n, L'\0');
  MultiByteToWideChar(CP_UTF8, 0, s, -1, w.data(), n);
  if (n)
    w.pop_back();
  return w;
}
template <class T> struct Ptr {
  T *p = nullptr;
  ~Ptr() {
    if (p)
      p->Release();
  }
  T *operator->() const { return p; }
  T **out() { return &p; }
  void set(T *value) {
    if (value)
      value->AddRef();
    if (p)
      p->Release();
    p = value;
  }
};
#define REFS                                                                   \
  std::atomic<ULONG> refs{1};                                                  \
  ULONG STDMETHODCALLTYPE AddRef() override { return ++refs; }                 \
  ULONG STDMETHODCALLTYPE Release() override {                                 \
    ULONG n = --refs;                                                          \
    if (!n)                                                                    \
      delete this;                                                             \
    return n;                                                                  \
  }

static bool sensitive(ITfContext *ctx, TfEditCookie cookie, ITfRange *range) {
  HWND focus = GetFocus();
  if (focus && (GetWindowLongPtrW(focus, GWL_STYLE) & ES_PASSWORD)) {
    wchar_t name[128] = {};
    GetClassNameW(focus, name, 128);
    if (StrStrIW(name, L"edit"))
      return true;
  }
  Ptr<ITfReadOnlyProperty> prop;
  VARIANT val;
  VariantInit(&val);
  bool secret = false;
  if (SUCCEEDED(ctx->GetAppProperty(GUID_PROP_INPUTSCOPE, prop.out())) &&
      prop.p && SUCCEEDED(prop->GetValue(cookie, range, &val)) &&
      val.vt == VT_UNKNOWN && val.punkVal) {
    Ptr<ITfInputScope> scopes;
    if (SUCCEEDED(val.punkVal->QueryInterface(IID_PPV_ARGS(scopes.out())))) {
      InputScope *items = nullptr;
      UINT count = 0;
      if (SUCCEEDED(scopes->GetInputScopes(&items, &count))) {
        for (UINT j = 0; j < count; j++)
          if (items[j] == IS_PASSWORD || items[j] == IS_PRIVATE ||
              items[j] == IS_NUMERIC_PASSWORD || items[j] == IS_NUMERIC_PIN ||
              items[j] == IS_ALPHANUMERIC_PIN ||
              items[j] == IS_ALPHANUMERIC_PIN_SET)
            secret = true;
        CoTaskMemFree(items);
      }
    }
  }
  VariantClear(&val);
  return secret;
}
struct Tip final : ITfTextInputProcessor, ITfKeyEventSink, ITfEditSession {
  REFS Ptr<ITfThreadMgr> tm;
  Ptr<ITfContext> context;
  TfClientId id = 0;
  Input *engine = nullptr;
  HWND popup = nullptr, owner = nullptr, field = nullptr;
  HFONT font = nullptr;
  int key = 0;
  bool test = false, handled = false, busy = false;
  Tip() { ++locks; }
  ~Tip() {
    cleanup();
    --locks;
  }
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID iid, void **p) override {
    if (!p)
      return E_POINTER;
    if (iid == IID_IUnknown || iid == __uuidof(ITfTextInputProcessor))
      *p = static_cast<ITfTextInputProcessor *>(this);
    else if (iid == __uuidof(ITfKeyEventSink))
      *p = static_cast<ITfKeyEventSink *>(this);
    else if (iid == __uuidof(ITfEditSession))
      *p = static_cast<ITfEditSession *>(this);
    else {
      *p = nullptr;
      return E_NOINTERFACE;
    }
    AddRef();
    return S_OK;
  }
  void reset() {
    if (popup) {
      KillTimer(popup, 1);
      ShowWindow(popup, SW_HIDE);
    }
    if (engine)
      ok_reset(engine);
    owner = field = nullptr;
  }
  void cleanup() {
    reset();
    if (popup) {
      RemoveWindowSubclass(popup, timer, 1);
      DestroyWindow(popup);
      popup = nullptr;
    }
    if (font) {
      DeleteObject(font);
      font = nullptr;
    }
    if (engine) {
      ok_destroy(engine);
      engine = nullptr;
    }
    context.set(nullptr);
    tm.set(nullptr);
  }
  HRESULT STDMETHODCALLTYPE Activate(ITfThreadMgr *manager,
                                     TfClientId client) override {
    Ptr<ITfKeystrokeMgr> ks;
    if (FAILED(manager->QueryInterface(IID_PPV_ARGS(ks.out()))))
      return E_FAIL;
    id = client;
    tm.set(manager);
    engine = ok_create();
    popup = CreateWindowExW(WS_EX_TOPMOST | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE,
                            L"STATIC", L"",
                            WS_POPUP | SS_CENTER | SS_CENTERIMAGE | WS_BORDER,
                            0, 0, 0, 0, nullptr, nullptr, module, nullptr);
    if (!popup || !SetWindowSubclass(popup, timer, 1, (DWORD_PTR)this)) {
      cleanup();
      return E_FAIL;
    }
    font =
        CreateFontW(-20, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
                    DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Noto Serif Bengali");
    SendMessageW(popup, WM_SETFONT, (WPARAM)font, FALSE);
    HRESULT hr = ks->AdviseKeyEventSink(id, this, TRUE);
    if (FAILED(hr))
      cleanup();
    return hr;
  }
  HRESULT STDMETHODCALLTYPE Deactivate() override {
    Ptr<ITfKeystrokeMgr> ks;
    if (tm.p && SUCCEEDED(tm->QueryInterface(IID_PPV_ARGS(ks.out()))))
      ks->UnadviseKeyEventSink(id);
    cleanup();
    return S_OK;
  }
  bool same() {
    if (!owner || owner != GetForegroundWindow() || field != GetFocus() ||
        !tm.p)
      return false;
    Ptr<ITfDocumentMgr> doc;
    Ptr<ITfContext> top;
    return SUCCEEDED(tm->GetFocus(doc.out())) && doc.p &&
           SUCCEEDED(doc->GetTop(top.out())) && top.p == context.p;
  }
  static LRESULT CALLBACK timer(HWND w, UINT m, WPARAM a, LPARAM b, UINT_PTR,
                                DWORD_PTR data) {
    auto *s = (Tip *)data;
    if (m == WM_TIMER && a == 1 && !s->busy) {
      s->AddRef();
      if (!s->same())
        s->reset();
      else if (ok_recording(s->engine) && ok_poll(s->engine))
        s->edit(s->context.p, -1, false);
      s->Release();
      return 0;
    }
    return DefSubclassProc(w, m, a, b);
  }
  void display(TfEditCookie ec, ITfRange *r) {
    auto text = wide(ok_label(engine));
    if (text.empty()) {
      ShowWindow(popup, SW_HIDE);
      KillTimer(popup, 1);
      return;
    }
    RECT box = {};
    BOOL clipped;
    Ptr<ITfContextView> view;
    if (FAILED(context->GetActiveView(view.out())) || !view.p ||
        FAILED(view->GetTextExt(ec, r, &box, &clipped))) {
      POINT p;
      GetCursorPos(&p);
      box.left = p.x;
      box.bottom = p.y;
    }
    HDC dc = GetDC(popup);
    auto old = SelectObject(dc, font);
    SIZE size = {};
    GetTextExtentPoint32W(dc, text.c_str(), (int)text.size(), &size);
    SelectObject(dc, old);
    ReleaseDC(popup, dc);
    MONITORINFO mon = {sizeof(mon)};
    GetMonitorInfoW(MonitorFromRect(&box, MONITOR_DEFAULTTONEAREST), &mon);
    int width =
        std::min((long)size.cx + 30, mon.rcWork.right - mon.rcWork.left);
    SetWindowTextW(popup, text.c_str());
    SetWindowPos(popup, HWND_TOPMOST,
                 std::min(box.left, mon.rcWork.right - width),
                 std::min(box.bottom + 5, mon.rcWork.bottom - 43), width, 40,
                 SWP_NOACTIVATE | SWP_SHOWWINDOW);
    SetTimer(popup, 1, 80, nullptr);
  }
  HRESULT STDMETHODCALLTYPE DoEditSession(TfEditCookie ec) override {
    TF_SELECTION sel = {};
    ULONG n = 0;
    if (FAILED(context->GetSelection(ec, TF_DEFAULT_SELECTION, 1, &sel, &n)) ||
        !n) {
      reset();
      return S_FALSE;
    }
    Ptr<ITfRange> range;
    range.p = sel.range;
    if (sensitive(context.p, ec, range.p)) {
      reset();
      return S_FALSE;
    }
    if (key == -1 && !same()) {
      reset();
      return S_FALSE;
    }
    handled = key == -1 || ok_key(engine, key, !test);
    if (test || !handled)
      return S_OK;
    auto text = wide(ok_commit(engine));
    if (!text.empty()) {
      Ptr<ITfInsertAtSelection> ins;
      if (FAILED(context->QueryInterface(IID_PPV_ARGS(ins.out()))) ||
          FAILED(ins->InsertTextAtSelection(ec, TF_IAS_NOQUERY, text.data(),
                                            (LONG)text.size(), nullptr))) {
        reset();
        handled = false;
        return E_FAIL;
      }
    }
    display(ec, range.p);
    return S_OK;
  }
  bool edit(ITfContext *c, int k, bool testing) {
    if (!c || busy || !engine)
      return false;
    if (context.p != c || owner != GetForegroundWindow() ||
        field != GetFocus()) {
      reset();
      context.set(c);
      owner = GetForegroundWindow();
      field = GetFocus();
    }
    test = testing;
    key = k;
    handled = false;
    busy = true;
    HRESULT status = E_FAIL;
    HRESULT hr = c->RequestEditSession(
        id, this, TF_ES_SYNC | (test ? TF_ES_READ : TF_ES_READWRITE), &status);
    busy = false;
    if (FAILED(hr) || status != S_OK) {
      reset();
      return false;
    }
    return handled;
  }
  HRESULT down(ITfContext *c, WPARAM vk, LPARAM lp, BOOL *eaten, bool testing) {
    *eaten = FALSE;
    if (!engine || !c || busy)
      return S_OK;
    int mods = (GetKeyState(VK_CONTROL) < 0 ? 256 : 0) |
               (GetKeyState(VK_MENU) < 0 ? 512 : 0) |
               (GetKeyState(VK_SHIFT) < 0 ? 1024 : 0);
    int k = ok_shortcut(engine, (int)vk | mods);
    if (k && (lp & (1LL << 30))) {
      *eaten = TRUE;
      return S_OK;
    }
    if (!k) {
      if ((mods & 768) || GetKeyState(VK_LWIN) < 0 || GetKeyState(VK_RWIN) < 0)
        return S_OK;
      if (vk == VK_UP || vk == VK_DOWN)
        k = vk == VK_UP ? 256 : 257;
      else if (vk == VK_BACK || vk == VK_RETURN || vk == VK_ESCAPE)
        k = (int)vk;
      else if (vk == VK_LEFT || vk == VK_RIGHT || vk == VK_TAB ||
               vk == VK_HOME || vk == VK_END || vk == VK_DELETE) {
        if (testing && ok_pending(engine))
          edit(c, 260, false);
        return S_OK;
      } else {
        BYTE state[256];
        WCHAR t[8];
        if (!GetKeyboardState(state) ||
            ToUnicodeEx((UINT)vk, (lp >> 16) & 255, state, t, 8, 4,
                        GetKeyboardLayout(0)) != 1 ||
            t[0] > 126 || t[0] < 32)
          return S_OK;
        k = t[0];
      }
    }
    if (!testing && ok_recording(engine) && k != 259 && k != 27)
      reset();
    if (ok_key(engine, k, false))
      *eaten = edit(c, k, testing);
    return S_OK;
  }
  HRESULT STDMETHODCALLTYPE OnSetFocus(BOOL fg) override {
    if (!fg)
      reset();
    return S_OK;
  }
  HRESULT STDMETHODCALLTYPE OnTestKeyDown(ITfContext *c, WPARAM v, LPARAM l,
                                          BOOL *e) override {
    return down(c, v, l, e, true);
  }
  HRESULT STDMETHODCALLTYPE OnKeyDown(ITfContext *c, WPARAM v, LPARAM l,
                                      BOOL *e) override {
    return down(c, v, l, e, false);
  }
  HRESULT STDMETHODCALLTYPE OnTestKeyUp(ITfContext *, WPARAM, LPARAM,
                                        BOOL *e) override {
    *e = FALSE;
    return S_OK;
  }
  HRESULT STDMETHODCALLTYPE OnKeyUp(ITfContext *, WPARAM, LPARAM,
                                    BOOL *e) override {
    *e = FALSE;
    return S_OK;
  }
  HRESULT STDMETHODCALLTYPE OnPreservedKey(ITfContext *, REFGUID,
                                           BOOL *e) override {
    *e = FALSE;
    return S_OK;
  }
};

struct Factory final : IClassFactory {
  REFS Factory() { ++locks; }
  ~Factory() { --locks; }
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID iid, void **p) override {
    *p = nullptr;
    if (iid != IID_IUnknown && iid != IID_IClassFactory)
      return E_NOINTERFACE;
    *p = this;
    AddRef();
    return S_OK;
  }
  HRESULT STDMETHODCALLTYPE CreateInstance(IUnknown *outer, REFIID iid,
                                           void **p) override {
    if (outer)
      return CLASS_E_NOAGGREGATION;
    auto *tip = new Tip;
    HRESULT hr = tip->QueryInterface(iid, p);
    tip->Release();
    return hr;
  }
  HRESULT STDMETHODCALLTYPE LockServer(BOOL lock) override {
    locks += lock ? 1 : -1;
    return S_OK;
  }
};
BOOL WINAPI DllMain(HINSTANCE h, DWORD why, void *) {
  if (why == DLL_PROCESS_ATTACH)
    module = h;
  return TRUE;
}
#define EXPORT extern "C" __declspec(dllexport) HRESULT WINAPI
EXPORT DllCanUnloadNow() { return locks ? S_FALSE : S_OK; }
EXPORT DllGetClassObject(REFCLSID cls, REFIID iid, void **p) {
  if (cls != service)
    return CLASS_E_CLASSNOTAVAILABLE;
  auto *f = new Factory;
  HRESULT hr = f->QueryInterface(iid, p);
  f->Release();
  return hr;
}
static HRESULT registration(bool add) {
  wchar_t guid[40], path[MAX_PATH];
  StringFromGUID2(service, guid, 40);
  std::wstring base = std::wstring(L"Software\\Classes\\CLSID\\") + guid;
  DWORD len = GetModuleFileNameW(module, path, MAX_PATH);
  if (!len || len >= MAX_PATH)
    return E_FAIL;
  Ptr<ITfInputProcessorProfiles> profiles;
  Ptr<ITfCategoryMgr> cats;
  HRESULT create =
      CoCreateInstance(CLSID_TF_InputProcessorProfiles, nullptr,
                       CLSCTX_INPROC_SERVER, IID_PPV_ARGS(profiles.out()));
  if (FAILED(create))
    return create;
  create = CoCreateInstance(CLSID_TF_CategoryMgr, nullptr, CLSCTX_INPROC_SERVER,
                            IID_PPV_ARGS(cats.out()));
  if (FAILED(create))
    return create;
  if (!add) {
    cats->UnregisterCategory(service, GUID_TFCAT_TIP_KEYBOARD, service);
    profiles->RemoveLanguageProfile(service, language, profile);
    profiles->Unregister(service);
    LONG r = RegDeleteTreeW(HKEY_CURRENT_USER, base.c_str());
    return r == ERROR_FILE_NOT_FOUND ? S_OK : HRESULT_FROM_WIN32(r);
  }
  auto sub = base + L"\\InprocServer32";
  LONG r = RegSetKeyValueW(HKEY_CURRENT_USER, sub.c_str(), nullptr, REG_SZ,
                           path, (len + 1) * sizeof(wchar_t));
  if (r)
    return HRESULT_FROM_WIN32(r);
  r = RegSetKeyValueW(HKEY_CURRENT_USER, sub.c_str(), L"ThreadingModel", REG_SZ,
                      L"Apartment", sizeof(L"Apartment"));
  if (r)
    return HRESULT_FROM_WIN32(r);
  HRESULT hr = profiles->Register(service);
#ifdef OKKHOR_DIAGNOSTIC
  fprintf(stderr, "profile register %lx\n", hr);
#endif
  const wchar_t name[] = L"Okkhor Phonetic";
  if (SUCCEEDED(hr))
    hr = profiles->AddLanguageProfile(service, language, profile, name,
                                      ARRAYSIZE(name) - 1, path, len, 0);
#ifdef OKKHOR_DIAGNOSTIC
  fprintf(stderr, "language profile %lx\n", hr);
#endif
  if (SUCCEEDED(hr))
    hr = cats->RegisterCategory(service, GUID_TFCAT_TIP_KEYBOARD, service);
#ifdef OKKHOR_DIAGNOSTIC
  fprintf(stderr, "category %lx\n", hr);
#endif
  if (SUCCEEDED(hr))
    hr = profiles->EnableLanguageProfile(service, language, profile, TRUE);
  if (FAILED(hr))
    registration(false);
  return hr;
}
EXPORT DllRegisterServer() { return registration(true); }
EXPORT DllUnregisterServer() { return registration(false); }
