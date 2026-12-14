Unicode True
!include "MUI2.nsh"
Name "PDF Reader"
OutFile "dist\PDFReader-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\BaoPDFReader"
RequestExecutionLevel user
SetCompressor zlib
Icon "dist\runtime\Reader.ico"
UninstallIcon "dist\runtime\Reader.ico"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\BaoPDFReader"
!define CL "Software\Classes"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\PDFReader.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Vietnamese"
!insertmacro MUI_LANGUAGE "English"

Section
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  SetOverwrite on
  File /r "dist\runtime\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\PDF Reader (Electron).lnk" "$INSTDIR\PDFReader.exe" "" "$INSTDIR\Reader.ico"
  CreateShortcut "$SMPROGRAMS\PDF Reader.lnk" "$INSTDIR\PDFReader.exe" "" "$INSTDIR\Reader.ico"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "PDF Reader"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\Reader.ico"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${CL}\BaoPDFReader.PDF" "" "PDF Reader (Electron)"
  WriteRegStr HKCU "${CL}\BaoPDFReader.PDF\DefaultIcon" "" '"$INSTDIR\Reader.ico",0'
  WriteRegStr HKCU "${CL}\BaoPDFReader.PDF\shell\open" "FriendlyAppName" "PDF Reader (Electron)"
  WriteRegStr HKCU "${CL}\BaoPDFReader.PDF\shell\open\command" "" '"$INSTDIR\PDFReader.exe" "%1"'
  WriteRegStr HKCU "${CL}\Applications\PDFReader.exe" "FriendlyAppName" "PDF Reader (Electron)"
  WriteRegStr HKCU "${CL}\Applications\PDFReader.exe\SupportedTypes" ".pdf" ""
  WriteRegStr HKCU "${CL}\Applications\PDFReader.exe\shell\open\command" "" '"$INSTDIR\PDFReader.exe" "%1"'
  WriteRegStr HKCU "${CL}\.pdf\OpenWithProgids" "BaoPDFReader.PDF" ""
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  Delete "$DESKTOP\PDF Reader (Electron).lnk"
  Delete "$SMPROGRAMS\PDF Reader.lnk"
  DeleteRegValue HKCU "${CL}\.pdf\OpenWithProgids" "BaoPDFReader.PDF"
  DeleteRegKey HKCU "${CL}\BaoPDFReader.PDF"
  DeleteRegKey HKCU "${CL}\Applications\PDFReader.exe"
  DeleteRegKey HKCU "${UNKEY}"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  !include "dist\uninstall-files.nsh"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR\resources\app"
  RMDir "$INSTDIR\resources"
  RMDir "$INSTDIR\locales"
  RMDir "$INSTDIR"
SectionEnd
