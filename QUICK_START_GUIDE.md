# ⚡ Quick Start Guide - 5 Minutes to Running

Get the Printer Management System up and running in just 5 minutes!

## Prerequisites
✅ Install **Node.js** from https://nodejs.org/ (v14 or newer)

---

## Start Here (Copy & Paste)

### Step 1: Open Command Prompt/Terminal
Navigate to the backend folder:
```bash
cd "c:\Users\john\Desktop\Printer Management System\backend"
```

### Step 2: Install Dependencies
```bash
npm install
```
*This takes 1-2 minutes*

### Step 3: Seed Database (Create Sample Data)
```bash
npm run seed
```
*Should output:*
```
Seeded admin user
Seeded printers
Seeded maintenance logs
Seeded print jobs
```

### Step 4: Start the Server
```bash
npm run dev
```
*Should output:*
```
Server running on http://localhost:4000
```

### Step 5: Login
1. Open browser → http://localhost:4000
2. Use credentials:
   - **Username:** `admin`
   - **Password:** `admin123`
3. Click **Login**

---

## 🎉 Done!

You now have:
- ✅ Backend API running
- ✅ SQLite database with sample data
- ✅ Frontend accessible
- ✅ Logged in as admin

---

## Demo Users

| Role | User | Password |
|------|------|----------|
| Admin | admin | admin123 |
| Technician | tech | tech123 |
| Staff | staff | staff123 |

---

## 📚 Documentation

- **README.md** - Project overview
- **DEPLOYMENT.md** - Production deployment
- **IMPLEMENTATION.md** - Technical details

---

**Happy printing! 🖨️**
