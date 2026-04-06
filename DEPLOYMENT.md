# Printer Management System - Deployment Guide

## Overview
A complete **Node.js + Express + SQLite** backend with a responsive **HTML/CSS/JS** frontend for managing printers, print jobs, maintenance logs, and users with JWT-based authentication.

---

## Prerequisites
- **Node.js** v14+ (download from [nodejs.org](https://nodejs.org/))
- **npm** (included with Node.js)
- No database installation required (SQLite is included)

---

## Local Development Setup

### 1. Prepare the Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (optional - uses defaults if not provided)
copy .env.example .env

# Seed the database with sample data
npm run seed

# Start development server (auto-reload with nodemon)
npm run dev

# OR start production server
npm start
```

The server will run on `http://localhost:4000` by default.

### 2. Access the Application

**Frontend URL:** `http://localhost:4000`

**Demo Credentials:**
- **Admin:** `admin` / `admin123`
- **Technician:** `tech` / `tech123`
- **Staff:** `staff` / `staff123`

---

## Project Structure

```
Printer Management System/
├── frontend/
│   ├── css/
│   │   ├── dashboard.css
│   │   ├── login.css
│   │   ├── printers.css
│   │   ├── users.css
│   │   ├── print-queue.css
│   │   ├── maintenance-logs.css
│   │   ├── notifications.css
│   │   ├── settings.css
│   │   └── shared.css
│   ├── js/
│   │   ├── app-complete.js       # Main frontend logic
│   │   └── pages/
│   │       └── maintenance-logs.js
│   └── pages/
│       ├── login.html
│       ├── dashboard.html
│       ├── printers.html
│       ├── users.html
│       ├── print-queue.html
│       ├── maintenance-logs.html
│       ├── reports.html
│       └── settings.html
├── backend/
│   ├── database.js               # SQLite initialization & schema
│   ├── server.js                 # Express app setup
│   ├── middleware/
│   │   └── auth.js               # JWT authentication & role checks
│   ├── routes/
│   │   ├── auth.js               # Login endpoint
│   │   ├── printers.js           # Printer CRUD
│   │   ├── printJobs.js          # Print job CRUD
│   │   ├── users.js              # User CRUD (admin-only)
│   │   ├── maintenance.js        # Maintenance log CRUD
│   │   └── stats.js              # Dashboard stats
│   ├── seed.js                   # Sample data seeder
│   ├── package.json
│   └── .env.example
└── DEPLOYMENT.md
```

---

## Backend API Endpoints

### Authentication
- **POST** `/api/auth/login` - Login (returns JWT token)
- **GET** `/api/auth/me` - Get current user (requires token)

### Printers (Authenticated)
- **GET** `/api/printers` - List all printers
- **POST** `/api/printers` - Create printer
- **PUT** `/api/printers/:id` - Update printer
- **DELETE** `/api/printers/:id` - Delete printer

### Print Jobs (Authenticated)
- **GET** `/api/print-jobs` - List all jobs
- **POST** `/api/print-jobs` - Create print job
- **PUT** `/api/print-jobs/:id` - Update job status/progress
- **DELETE** `/api/print-jobs/:id` - Delete job

### Users (Admin-only)
- **GET** `/api/users` - List all users
- **POST** `/api/users` - Create user
- **PUT** `/api/users/:id` - Update user
- **DELETE** `/api/users/:id` - Delete user
- **PUT** `/api/users/:id/reset-password` - Reset password

### Maintenance Logs (Authenticated)
- **GET** `/api/maintenance-logs` - List logs (with filters)
- **POST** `/api/maintenance-logs` - Create log
- **PUT** `/api/maintenance-logs/:id` - Update log
- **DELETE** `/api/maintenance-logs/:id` - Delete log

### Dashboard Stats (Authenticated)
- **GET** `/api/stats` - Get dashboard statistics

---

## Database Schema

### Tables
1. **users** - User accounts with hashed passwords
2. **printers** - Printer inventory and status
3. **print_jobs** - Print queue with status tracking
4. **maintenance_logs** - Maintenance history and costs

All tables include `created_at` and `updated_at` timestamps.

---

## Environment Variables (.env)

```
# Server
PORT=4000
NODE_ENV=development
CORS_ORIGIN=*

# JWT
JWT_SECRET=your_super_secret_key_here_min_32_chars
JWT_EXPIRY=8h

# Database
DB_PATH=./printer.db
```

---

## Frontend Features

### Authentication
- JWT stored in localStorage
- Automatic token refresh on page load
- Protected routes (redirect to login if not authenticated)
- Role-based UI rendering

### Pages
1. **Dashboard** - Overview, stats, recent activity
2. **Printers** - Inventory, status monitoring, add/edit/delete
3. **Print Queue** - Job management, status updates
4. **Users** - User CRUD, role assignment, password reset (admin-only)
5. **Maintenance Logs** - Track maintenance, costs, scheduling
6. **Reports** - Analytics and historical data
7. **Settings** - System configuration

### API Integration
- All data fetches use `apiFetch()` helper
- Automatic JWT token injection in headers
- Error handling with user notifications
- Query string building for filters

---

## Testing the System

### 1. Verify Backend Installation
```bash
cd backend
npm install
npm run seed
npm run dev
```

Expected output:
```
Server running on http://localhost:4000
```

### 2. Test Login
Use browser console or Postman:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 3. Verify Frontend
1. Open `http://localhost:4000`
2. Login with `admin` / `admin123`
3. Verify dashboard loads → Test data fetching works

### 4. Test API Endpoints
Using token from login:
```bash
# Get printers
curl -H "Authorization: Bearer <token>" \
  http://localhost:4000/api/printers

# Get users (admin only)
curl -H "Authorization: Bearer <token>" \
  http://localhost:4000/api/users
```

---

## Production Deployment

### Option 1: Heroku
```bash
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set JWT_SECRET=your_secure_secret_here

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Option 2: AWS (EC2)
1. Launch an EC2 instance (Ubuntu 20.04 recommended)
2. Install Node.js: `curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -`
3. Clone repo and `npm install` in backend
4. Use PM2 for process management: `npm install -g pm2`
5. Run: `pm2 start server.js --name "printer-mgmt"`
6. Use nginx as reverse proxy pointing to `localhost:4000`

### Option 3: Docker
Create `Dockerfile`:
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY backend/ .
RUN npm install --production
EXPOSE 4000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t printer-mgmt .
docker run -p 4000:4000 printer-mgmt
```

---

## Database File Location
- **Development:** `backend/printer.db`
- **Backup before updates:** Copy `backend/printer.db` to safe location

---

## Troubleshooting

### Issue: "Cannot find module 'jsonwebtoken'"
**Solution:** Run `npm install` in backend directory

### Issue: "Port 4000 already in use"
**Solution:** Run on different port: `PORT=5000 npm start`

### Issue: Login fails with "Invalid credentials"
**Solution:** 
1. Verify database has been seeded: `npm run seed`
2. Check password hashing: Passwords are bcrypt hashed (length varies)

### Issue: Frontend not loading data
**Solution:**
1. Check browser console for API errors
2. Verify backend is running: `curl http://localhost:4000/api/stats` (should return 401 without token)
3. Check token is stored: `localStorage.getItem('token')`

### Issue: CORS errors
**Solution:** Check CORS_ORIGIN in .env matches frontend URL

---

## Security Best Practices

1. **Change JWT_SECRET** in production (use strong random string)
2. **Use HTTPS** in production
3. **Restrict CORS** to your domain only
4. **Hash passwords** with bcrypt (already implemented)
5. **Validate all inputs** server-side
6. **Use environment variables** for secrets
7. **Keep dependencies updated:** `npm audit fix`

---

## Support & Maintenance

- Check logs: `npm run dev` shows real-time errors
- Monitor database size: Periodically archive old logs
- Backup database: Schedule automatic `printer.db` backups
- Update dependencies: `npm update` (test before deploying)

---

## License
Internal Use Only

---

**Version:** 1.0  
**Last Updated:** 2026-03-21
