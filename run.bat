@echo off
REM Printer Management System - Complete Startup Script
REM This script starts the server AND opens the browser

setlocal enabledelayedexpansion

echo.
echo ========================================
echo Starting Printer Management System
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please run: install.bat
    pause
    exit /b 1
)

REM Start server in background
echo Starting backend server on port 4001...
cd backend
start "" npm start

REM Wait for server to start
echo.
echo Waiting for server to start (5 seconds)...
timeout /t 5 /nobreak

REM Open browser
echo.
echo Opening http://localhost:4001 in your browser...
start http://localhost:4001

cd ..
echo.
echo ========================================
echo System is running!
echo ========================================
echo.
echo Browser should open automatically.
echo If not, visit: http://localhost:4001
echo.
echo Demo Credentials:
echo   Admin:       admin / admin123
echo   Technician:  tech / tech123
echo   Staff:       staff / staff123
echo.
echo Note: Keep the server window open. Close it to stop the system.
echo.
pause
