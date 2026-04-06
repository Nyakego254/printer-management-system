# Printer Management System - Installation Package

## 📦 What's Included

This installer package makes it easy to set up and run the Printer Management System on Windows.

### Installer Files

| File | Purpose | How to Use |
|------|---------|-----------|
| **install.bat** | First-time setup | Double-click to install dependencies & set up database |
| **run.bat** | Complete startup | Double-click to start server AND open browser |
| **start.bat** | Server only | Double-click to start server (manual browser open) |
| **install.ps1** | PowerShell installer | Run with: `powershell install.ps1` |
| **INSTALLER_GUIDE.md** | Detailed documentation | Read for troubleshooting & advanced usage |

---

## 🚀 Quick Start (3 Steps)

### 1️⃣ First Time Setup
```
Double-click: install.bat
```
Wait for completion (2-3 minutes). You'll see:
- ✓ Node.js verified
- ✓ Dependencies installed  
- ✓ Database created with demo users

### 2️⃣ Start the System
```
Double-click: run.bat
```
This will:
- Start the backend server on port 4001
- Open your browser automatically

### 3️⃣ Login
Use demo credentials:
- **Username:** `admin`
- **Password:** `admin123`

---

## 💻 System Requirements

- **Windows 7 or later**
- **Node.js 14.0+** ([Download](https://nodejs.org/))
- **~50 MB disk space**
- **Port 4001 available**

---

## 🔑 Demo Accounts

All prepared with sample data for testing:

| Role | Username | Password |
|------|----------|----------|
| 👨‍💼 Administrator | `admin` | `admin123` |
| 🔧 Technician | `tech` | `tech123` |
| 👤 Staff | `staff` | `staff123` |

---

## 📁 System Structure

```
Printer Management System/
├── 📄 install.bat              ← Run this first
├── 📄 run.bat                  ← Run this to start
├── 📄 start.bat                ← Alternative start
├── 📄 install.ps1              ← PowerShell version
├── 📋 INSTALLER_GUIDE.md       ← Full documentation
├── backend/                    ← Node.js/Express API
│   ├── package.json
│   ├── server.js
│   ├── database.js
│   ├── seed.js
│   └── routes/
└── frontend/                   ← Web interface
    ├── pages/
    ├── js/
    └── css/
```

---

## ⚙️ What Gets Installed

### Backend (Node.js)
- Express server running on port 4001
- SQLite database with users and printer data
- JWT authentication
- RESTful API

### Frontend
- HTML/CSS/JavaScript dashboard
- Print queue management
- User management
- Maintenance logs
- Reports and statistics

---

## ✅ Installation Verification

After running `install.bat`, you should see:

```
Seeded admin user: admin
Seeded technician user: tech
Seeded staff user: staff
```

If you see these messages, the database was set up correctly!

---

## 🆘 Troubleshooting

### "Node.js not found"
→ Download & install from https://nodejs.org/

### "Port 4001 in use"
→ Close other applications using port 4001, or edit backend/server.js

### "Login fails"
→ Run `install.bat` again, or manually: `cd backend && node seed.js`

### "Browser won't open"
→ Use `run.bat` → manually open http://localhost:4001 in your browser

**See INSTALLER_GUIDE.md for more troubleshooting.**

---

## 📖 Next Steps

1. **Install:** Double-click `install.bat`
2. **Run:** Double-click `run.bat`  
3. **Login:** Use any demo account above
4. **Explore:** Try adding printers, managing maintenance, viewing reports
5. **Reference:** Read INSTALLER_GUIDE.md for advanced usage

---

## 🎯 Features

✨ **Dashboard** - System overview and quick stats  
✨ **Printer Management** - Add, edit, monitor printers  
✨ **Print Queue** - View and manage print jobs  
✨ **Maintenance** - Schedule and track maintenance  
✨ **User Management** - Manage team members  
✨ **Reports** - Generate usage reports  
✨ **Role-based Access** - Admin, Technician, Staff roles  

---

## 📞 Support

- Check server console for error messages
- Read INSTALLER_GUIDE.md for detailed help
- Verify Node.js is installed correctly
- Ensure no firewall is blocking port 4001

---

**Version:** 1.0  
**Last Updated:** March 2026  
**Ready to install!** ✅
