Unicode true
ManifestDPIAware true
!include "MUI2.nsh"
!include "x64.nsh"
!define APP "SnapDraft"
!define VER "0.12.0"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP}"
Name "${APP} ${VER}"
OutFile "SnapDraft-Setup-${VER}.exe"
InstallDir "$PROGRAMFILES64\${APP}"
InstallDirRegKey HKLM "${UNKEY}" "InstallLocation"
RequestExecutionLevel admin
SetCompressor /SOLID lzma
BrandingText "${APP} ${VER}"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1033 "ProductName" "${APP}"
VIAddVersionKey /LANG=1033 "FileDescription" "${APP} Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1033 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "${APP}"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_NODESC
!define MUI_FINISHPAGE_RUN "$INSTDIR\SnapDraft.exe"
!define MUI_FINISHPAGE_RUN_TEXT "הפעל את SnapDraft עכשיו"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE-SnapDraft.txt"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Hebrew"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "SnapDraft דורש Windows בגרסת 64 ביט."
    Abort
  ${EndIf}
  SetRegView 64
FunctionEnd
Function un.onInit
  SetRegView 64
FunctionEnd

Section "SnapDraft (חובה)" SecMain
  SectionIn RO
  nsExec::Exec 'taskkill /IM SnapDraft.exe /F'
  Sleep 500
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\resources"
  File /r "app\*.*"
  FileOpen $0 "$INSTDIR\no-autostart" w
  FileClose $0
  File "LICENSE-SnapDraft.txt"
  FileOpen $0 "$INSTDIR\eula-accepted" w
  FileWrite $0 "1.0"
  FileClose $0
  WriteUninstaller "$INSTDIR\Uninstall SnapDraft.exe"
  CreateDirectory "$SMPROGRAMS\${APP}"
  CreateShortcut "$SMPROGRAMS\${APP}\${APP}.lnk" "$INSTDIR\SnapDraft.exe"
  CreateShortcut "$SMPROGRAMS\${APP}\הסרת ${APP}.lnk" "$INSTDIR\Uninstall SnapDraft.exe"
  WriteRegStr HKLM "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKLM "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKLM "${UNKEY}" "Publisher" "${APP}"
  WriteRegStr HKLM "${UNKEY}" "DisplayIcon" "$INSTDIR\SnapDraft.exe"
  WriteRegStr HKLM "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKLM "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall SnapDraft.exe"'
  WriteRegDWORD HKLM "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKLM "${UNKEY}" "NoRepair" 1
  WriteRegDWORD HKLM "${UNKEY}" "EstimatedSize" 420000
SectionEnd

Section "קיצור דרך בשולחן העבודה" SecDesk
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\SnapDraft.exe"
SectionEnd

Section "הפעלה עם Windows (ברקע, במגש המערכת)" SecAuto
  Delete "$INSTDIR\no-autostart"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "SnapDraft" '"$INSTDIR\SnapDraft.exe" --hidden'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /IM SnapDraft.exe /F'
  Sleep 500
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "SnapDraft"
  Delete "$DESKTOP\${APP}.lnk"
  RMDir /r "$SMPROGRAMS\${APP}"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKLM "${UNKEY}"
SectionEnd
