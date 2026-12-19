Unicode true
RequestExecutionLevel user
CRCCheck force
SetCompressor /SOLID lzma
Name "Okkhor"
Icon "..\..\desktop\icons\icon.ico"
!include "FileFunc.nsh"
!define ROOT "..\..\build"
!define UNINSTALL "Software\Microsoft\Windows\CurrentVersion\Uninstall\Okkhor"

!macro Payload
  SetOutPath "$INSTDIR"
  File "${ROOT}\Okkhor.exe"
  File "${ROOT}\OkkhorPhonetic.exe"
  File "${ROOT}\WebView2Loader.dll"
  SetOutPath "$INSTDIR\whisper"
  File "${ROOT}\whisper\whisper-cli.exe"
  File "${ROOT}\whisper\*.dll"
  SetOutPath "$INSTDIR\notices"
  File "${ROOT}\notices\*.txt"
  SetOutPath "$INSTDIR"
!macroend

!ifdef Portable
OutFile "${ROOT}\Okkhor-Portable-x64.exe"
SilentInstall silent
Section
  InitPluginsDir
  StrCpy $INSTDIR "$PLUGINSDIR\Okkhor"
  !insertmacro Payload
  ${GetParameters} $R0
  StrCpy $1 "--portable"
  StrCmp $R0 "/CHECK" 0 +2
  StrCpy $1 "--check-package"
  StrCpy $0 1
  ExecWait '"$INSTDIR\Okkhor.exe" $1' $0
  SetErrorLevel $0
  SetOutPath "$TEMP"
  Sleep 500
SectionEnd
!else
OutFile "${ROOT}\Okkhor-Setup-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Okkhor"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section
  SetShellVarContext current
  !insertmacro Payload
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$SMPROGRAMS\Okkhor.lnk" "$INSTDIR\Okkhor.exe"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayName" "Okkhor"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayIcon" "$INSTDIR\Okkhor.exe"
  WriteRegStr HKCU "${UNINSTALL}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINSTALL}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$SMPROGRAMS\Okkhor.lnk"
  Delete "$INSTDIR\Okkhor.exe"
  Delete "$INSTDIR\OkkhorPhonetic.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\whisper\whisper-cli.exe"
  Delete "$INSTDIR\whisper\*.dll"
  Delete "$INSTDIR\notices\*.txt"
  RMDir "$INSTDIR\whisper"
  RMDir "$INSTDIR\notices"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTALL}"
SectionEnd
!endif
