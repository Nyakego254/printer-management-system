@echo off
REM Printer Management System - Startup Script for Windows
REM This script runs the backend server and opens the browser

echo.
echo ========================================
echo Starting Printer Management System
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

echo Starting server on http://localhost:4001...
echo.
echo The server will be available in your browser momentarily.
echo This window will show server logs. Do not close it while using the system.
echo.
timeout /t 2

REM Start the backend server
cd backend
call npm start

pause
