@echo off
setlocal
cd /d "%~dp0"
echo ================================================
echo       STARTUP CONNECT AI - FIRST TIME SETUP
echo ================================================

where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher not found. Install Python 3.13 and try again.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js 22.18 or later and try again.
  pause
  exit /b 1
)

if not exist "backend\venv\Scripts\python.exe" (
  py -3.13 -m venv backend\venv
  if errorlevel 1 (
    echo Could not create the Python virtual environment.
    pause
    exit /b 1
  )
)

"backend\venv\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 (
  echo Could not upgrade pip. Check your internet connection.
  pause
  exit /b 1
)
"backend\venv\Scripts\python.exe" -m pip install -r backend\requirements.txt
if errorlevel 1 (
  echo Backend dependency installation failed.
  pause
  exit /b 1
)

if not exist "backend\.env" copy "backend\.env.example" "backend\.env" >nul
if errorlevel 1 (
  echo Could not create backend\.env from the example file.
  pause
  exit /b 1
)

pushd frontend
call npm.cmd install
if errorlevel 1 (
  popd
  echo Frontend dependency installation failed.
  pause
  exit /b 1
)
popd

echo.
echo Setup completed.
echo Next: edit backend\.env with your PostgreSQL password and a private SECRET_KEY.
echo Ensure PostgreSQL is running and database startup_connect_ai exists.
echo Then double-click run_windows.bat.
pause
