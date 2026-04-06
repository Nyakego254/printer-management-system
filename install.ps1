# Printer Management System - PowerShell Installer
# Run this script with: powershell -ExecutionPolicy Bypass -File install.ps1

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Printer Management System - Installation" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check if Node.js is installed
$nodeVersion = & node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[1/4] Node.js is installed: $nodeVersion" -ForegroundColor Green

Write-Host "`n[2/4] Installing backend dependencies..." -ForegroundColor Cyan
Push-Location backend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to install backend dependencies" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Backend dependencies installed successfully!" -ForegroundColor Green

Pop-Location
Write-Host "`n[3/4] Setting up database..." -ForegroundColor Cyan
Push-Location backend
node seed.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to seed database" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Database setup completed!" -ForegroundColor Green

Pop-Location
Write-Host "`n[4/4] Installation complete!" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "INSTALLATION SUCCESSFUL" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "To start the system:" -ForegroundColor Yellow
Write-Host "  Option 1: Double-click 'run.bat' (starts server & opens browser)" -ForegroundColor White
Write-Host "  Option 2: Double-click 'start.bat' (server only)" -ForegroundColor White
Write-Host "  Option 3: Run 'npm start' in the 'backend' directory" -ForegroundColor White

Write-Host "`nThen open your browser to: http://localhost:4001`n" -ForegroundColor Yellow

Write-Host "Demo Credentials:" -ForegroundColor Cyan
Write-Host "  Admin:       admin / admin123" -ForegroundColor White
Write-Host "  Technician:  tech / tech123" -ForegroundColor White
Write-Host "  Staff:       staff / staff123`n" -ForegroundColor White

Read-Host "Press Enter to close this window"
