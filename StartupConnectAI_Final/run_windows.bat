@echo off
setlocal
cd /d "%~dp0"

echo ================================================
echo        STARTUP CONNECT AI - START
echo ================================================

if not exist "backend\venv\Scripts\python.exe" (
  echo Backend environment missing. Run setup_windows.bat first.
  pause
  exit /b 1
)
if not exist "backend\.env" (
  echo backend\.env is missing. Run setup_windows.bat and configure it.
  pause
  exit /b 1
)
if not exist "frontend\node_modules" (
  echo Frontend dependencies are missing. Run setup_windows.bat first.
  pause
  exit /b 1
)

echo Applying database migrations...
pushd backend
venv\Scripts\python.exe -m alembic upgrade head
if errorlevel 1 (
  popd
  echo.
  echo Database migration failed. Check PostgreSQL service, database name and backend\.env.
  pause
  exit /b 1
)
popd

start "Startup Connect AI - Backend" /D "%~dp0backend" cmd /k "venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
timeout /t 3 /nobreak >nul
start "Startup Connect AI - Frontend" /D "%~dp0frontend" cmd /k "npm.cmd run dev"
timeout /t 5 /nobreak >nul
start "" "http://127.0.0.1:5173"

echo.
echo Website: http://127.0.0.1:5173
echo API docs: http://127.0.0.1:8000/docs
echo Health: http://127.0.0.1:8000/health
echo Keep both terminal windows open while using the application.
