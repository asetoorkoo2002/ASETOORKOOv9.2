@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install Node.js LTS, then run this file again.
  pause
  exit /b 1
)
start "ASETOORKOO Server" /min cmd /k "cd /d "%~dp0" && node server.mjs"
timeout /t 2 /nobreak >nul
start "" http://localhost:4173
echo ASETOORKOO is running. Close the server window to stop it.
