@echo off
setlocal
set "host=powershell.exe"
where.exe pwsh.exe >nul 2>&1
if not errorlevel 1 set "host=pwsh.exe"
echo Preparing a local Emmaus preview. No changes will be made to the live site.
"%host%" -NoLogo -NoProfile -File "%~dp0tools\CanadianReadings.ps1" -Preview
if errorlevel 1 (
  echo If Windows blocked the script, the README explains how to preview with PowerShell 7.
  pause
)
endlocal
