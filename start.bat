@echo off
title JAN SETU - AI-Powered Public Service Navigator
color 0B

echo ============================================================
echo    JAN SETU - AI-POWERED PUBLIC SERVICE NAVIGATOR
echo    "One conversation. Every service. Guided completion."
echo ============================================================
echo.

:: Detect Python executable
set PY_CMD=python
py --version >nul 2>&1
if %errorlevel% == 0 (
    set PY_CMD=py
) else (
    python --version >nul 2>&1
    if not %errorlevel% == 0 (
        echo [ERROR] Python is not installed or not in PATH!
        echo Please install Python 3.10+ and add it to PATH.
        pause
        exit /b 1
    )
)

:: Check Node.js / npm
npm --version >nul 2>&1
if not %errorlevel% == 0 (
    echo [ERROR] Node.js / npm is not installed or not in PATH!
    echo Please install Node.js and add it to PATH.
    pause
    exit /b 1
)

echo [1/3] Starting FastAPI Backend on http://localhost:8000 ...
start "JAN SETU - Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && %PY_CMD% -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/3] Starting React + Vite Frontend on http://localhost:5173 ...
start "JAN SETU - Frontend (Vite)" cmd /k "cd /d "%~dp0frontend" && npm run dev -- --host 0.0.0.0 --port 5173"

echo [3/3] Waiting for servers to initialize...
timeout /t 4 /nobreak >nul

echo.
echo Opening JAN SETU in your default browser...
start http://localhost:5173

echo.
echo ============================================================
echo   JAN SETU IS NOW RUNNING!
echo   - Frontend Portal : http://localhost:5173
echo   - Backend REST API: http://localhost:8000
echo   - Swagger API Docs: http://localhost:8000/docs
echo ============================================================
echo.
echo To stop JAN SETU, simply close the Backend and Frontend command windows.
pause
