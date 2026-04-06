# Printer Management System - Installation Guide

## Quick Start (Windows)

### Prerequisites
- **Windows 7 or later**
- **Node.js 14.0+** - [Download from nodejs.org](https://nodejs.org/)

### Installation Steps

#### Step 1: Install Node.js (if not already installed)
1. Download Node.js from [https://nodejs.org/](https://nodejs.org/)
2. Run the installer and follow the setup wizard
3. Accept the default settings
4. Verify installation by opening Command Prompt and typing:
   ```
   node --version
   ```

#### Step 2: Run the Installer Script
1. Navigate to the Printer Management System folder
2. Double-click **`install.bat`**
3. Wait for the installation to complete (2-3 minutes)
4. You'll see confirmation messages for each step:
   - ✓ Node.js check
   - ✓ Dependencies installed
   - ✓ Database setup

---

## Running the System

### Option 1: Quick Start (Recommended)
Double-click **`run.bat`** - This will:
- Start the backend server
- Automatically open your browser to http://localhost:4001

### Option 2: Manual Start
1. Double-click **`start.bat`**
2. Keep the window open (server must run)
3. Open your browser to http://localhost:4001

---

## Demo Credentials

Test the system with these demo accounts:

| Role | Username | Password |
|------|----------|----------|
| Administrator | `admin` | `admin123` |
| Technician | `tech` | `tech123` |
| Staff Member | `staff` | `staff123` |

---

## Troubleshooting

### "Node.js is not installed or not in PATH"
**Solution:** Install Node.js from https://nodejs.org/ and restart your computer.

### Server won't start
**Solution:** 
- Check if port 4001 is already in use
- Try closing other applications
- Run `install.bat` again to ensure all dependencies are installed

### Login not working after fresh install
**Solution:** 
- The installer runs `seed.js` automatically
- If login still fails, open Command Prompt in the backend folder and run:
  ```
  node seed.js
  ```

### Browser doesn't auto-open with run.bat
**Solution:** 
- Manually open your browser and go to: http://localhost:4001
- Or use `start.bat` and open the browser separately

---

## File Descriptions

| File | Purpose |
|------|---------|
| `install.bat` | First-time setup - installs dependencies and seeds database |
| `start.bat` | Runs the server in the background |
| `run.bat` | Starts server and opens browser automatically |
| `backend/` | Node.js/Express server code |
| `frontend/` | HTML, CSS, and JavaScript for the web interface |

---

## System Architecture

```
Printer Management System
├── Backend (Node.js/Express)
│   ├── Port: 4001
│   ├── Database: SQLite
│   └── API Routes: /api/*
└── Frontend (HTML/CSS/JavaScript)
    └── Served by backend on port 4001
```

---

## Default Server Address

Once running, access the system at:
```
http://localhost:4001
```

---

## Stopping the System

To stop the system:
1. Close the server Command Prompt window
2. Or press `Ctrl+C` in the terminal running `start.bat` or `run.bat`

---

## Advanced Usage

### View Server Logs
Logs appear in the server window while running. Common messages:
- `Server running on http://localhost:4001` - Server started successfully
- `Seeded admin user: admin` - Database initialized

### Manual Server Start
Open Command Prompt in the `backend` folder and type:
```
npm start
```

### Reinstall Database
Open Command Prompt in the `backend` folder and type:
```
node seed.js
```

---

## Need Help?

- Check the server console window for error messages
- Ensure all ports are available (default: 4001)
- Verify Node.js is properly installed
- Try running `install.bat` again

---

**System Version:** 1.0  
**Last Updated:** March 2026
