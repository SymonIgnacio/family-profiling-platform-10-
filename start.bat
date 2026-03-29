@echo off
setlocal

title Family Profiling Platform - Local Dev Launcher

pushd "%~dp0" >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Unable to open the project directory.
  echo         Make sure the batch file is inside the project root.
  pause
  exit /b 1
)

if not exist "package.json" (
  echo [ERROR] package.json was not found in:
  echo         %CD%
  echo         Make sure this batch file is in the project root.
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH.
  echo         Install Node.js or fix your PATH, then try again.
  pause
  exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm was not found on PATH.
  echo         Install Node.js/npm or fix your PATH, then try again.
  pause
  exit /b 1
)

if not exist ".env" (
  echo [ERROR] .env was not found in the project root.
  echo         Create the local environment file before starting the app.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [ERROR] node_modules was not found.
  echo         Run npm install first, then try again.
  pause
  exit /b 1
)

set "PORT=3000"
set "PORT_PID="
set "PORT_PROCESS="

for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command "$conn = Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess; if ($conn) { Write-Output $conn }"`) do set "PORT_PID=%%P"

if defined PORT_PID (
  for /f "usebackq delims=" %%N in (`powershell -NoProfile -Command "$process = Get-Process -Id %PORT_PID% -ErrorAction SilentlyContinue; if ($process) { Write-Output $process.ProcessName }"`) do set "PORT_PROCESS=%%N"
  echo [ERROR] Port %PORT% is already in use by PID %PORT_PID% %PORT_PROCESS%.
  echo         This usually means the dev server is already running.
  echo.
  echo         Open http://family-profiling-platform.test if you just want to use the app.
  echo         Or stop the old process first, then run this launcher again.
  echo.
  echo         Suggested stop command:
  echo         taskkill /PID %PORT_PID% /F
  pause
  exit /b 1
)

echo.
echo ================================================
echo   Family Profiling Intelligence Platform
echo ================================================
echo   URL: http://family-profiling-platform.test
echo   Mode: Laragon local development
echo.
echo   Assumes Laragon Apache and MySQL are already running.
echo   Press Ctrl+C to stop the server.
echo ================================================
echo.

call npm run dev:laragon
set "EXIT_CODE=%ERRORLEVEL%"

echo.
if not "%EXIT_CODE%"=="0" (
  echo [ERROR] The dev server exited with code %EXIT_CODE%.
  echo         Check the log output above for the failure reason.
) else (
  echo [INFO] The dev server stopped.
)

pause
exit /b %EXIT_CODE%
