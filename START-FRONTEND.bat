@echo off
title GlobalTrade Resolve - Frontend
color 0B
cls

echo =====================================================
echo   GlobalTrade Resolve - Frontend Startup
echo =====================================================
echo.

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed!
    echo.
    echo Please install Node.js from:
    echo https://nodejs.org/
    echo.
    echo Download the LTS version
    echo.
    pause
    start https://nodejs.org/
    exit
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo [OK] Node.js %NODE_VER% found!
echo.

cd /D "%~dp0frontend"

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules\" (
    echo [INFO] First time setup - installing packages...
    echo [INFO] This will take 1-2 minutes...
    echo.
    npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed!
        pause
        exit
    )
    echo.
    echo [OK] Packages installed!
    echo.
)

echo [INFO] Starting frontend on http://localhost:5173
echo [INFO] Your browser will open automatically...
echo [INFO] Press Ctrl+C to stop
echo.
echo =====================================================
echo.

REM Open browser after a short delay
start "" timeout /t 3 /nobreak >nul & start http://localhost:5173

npm run dev

echo.
echo Frontend stopped.
pause
