@echo off
REM Printer Management System - Installer Script for Windows
REM This script installs all dependencies and sets up the system

echo.
echo ========================================
echo Printer Management System - Installation
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Node.js is installed: 
node --version

echo.
echo [2/4] Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
echo Backend dependencies installed successfully!

cd ..
echo.
echo [3/4] Setting up database...
cd backend
call node seed.js
if errorlevel 1 (
    echo ERROR: Failed to seed database
    pause
    exit /b 1
)
echo Database setup completed!

cd ..
echo.
echo [4/4] Installation complete!
echo.
echo ========================================
echo INSTALLATION SUCCESSFUL
echo ========================================
echo.
echo To start the server, run: start.bat
echo Then open your browser to: http://localhost:4001
echo.
echo Demo Credentials:
echo   Admin:       admin / admin123
echo   Technician:  tech / tech123
echo   Staff:       staff / staff123
echo.
pause
