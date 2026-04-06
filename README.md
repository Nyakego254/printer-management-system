# 🖨️ Printer Management System

A complete, production-ready **full-stack application** for managing enterprise printers, print queues, maintenance logs, and user access. Built with **Node.js/Express** backend, **SQLite** database, and responsive **HTML/CSS/JavaScript** frontend.

## ✨ Key Features

### 🔐 Authentication & Security
- JWT token-based authentication
- Bcrypt password hashing
- Role-based access control (RBAC) - Admin, Technician, Staff
- Automatic token refresh on page load
- Protected API endpoints

### 🖨️ Printer Management
- Real-time printer status monitoring (online, offline, error, warning)
- Toner and paper level tracking with progress bars
- Add, edit, delete printer configurations
- IP address and location tracking
- Test printer connectivity

### 📝 Print Queue Management
- Track print jobs with real-time status (queued, printing, completed, cancelled, paused)
- Progress tracking (0-100%)
- Priority levels (low, normal, high)
- Pause, resume, cancel operations
- Reprint completed jobs

### 👥 User Management (Admin Only)
- Create, read, update, delete users
- Role assignment (admin, technician, staff)
- Active/inactive status toggle
- Force password reset with auto-generated temporary passwords
- Track last login timestamps
- Search and filter users

### 📋 Maintenance Logs
- Record printer maintenance history
- Track maintenance type (cleaning, repair, replacement)
- Cost tracking per maintenance task
- Technician assignment
- Status tracking (scheduled, pending, completed)
- Filter by printer, date range, type, status

### 📊 Dashboard
- Real-time statistics (printers online, active jobs, pending issues, active users)
- Recent activity feed
- Quick access to all system functions
- Current date display

---

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ [Download](https://nodejs.org/)
- npm (included with Node.js)

### Installation & Running

```bash
# 1. Navigate to backend
cd backend

# 2. Install dependencies  
npm install

# 3. (Optional) Create .env file for custom settings
copy .env.example .env

# 4. Seed with sample data
npm run seed

# 5. Start the server
npm run dev

# 6. Open browser
# Frontend: http://localhost:4000
# Login: admin / admin123
```

---

## 📦 Tech Stack

**Backend:**
- **Node.js** - Runtime
- **Express.js** - Web framework
- **SQLite3** - Database
- **JWT (jsonwebtoken)** - Authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-origin requests
- **dotenv** - Environment variables

**Frontend:**
- **HTML5** - Structure
- **CSS3** - Responsive styling
- **JavaScript (ES6+)** - Interactivity
- **Fetch API** - HTTP requests
- **localStorage** - Session persistence

---

## 🗂️ Project Structure

```
Printer Management System/
├── frontend/
│   ├── css/               # Styling (shared, pages, components)
│   ├── js/
│   │   └── app-complete.js       # All frontend logic
│   └── pages/             # HTML pages (login, dashboard, etc)
├── backend/
│   ├── database.js        # SQLite schema & initialization
│   ├── server.js          # Express server setup
│   ├── seed.js            # Sample data generator
│   ├── middleware/        # JWT auth, role checks
│   ├── routes/            # API endpoints (auth, printers, jobs, etc)
│   ├── package.json       # Dependencies
│   └── .env.example       # Environment template
└── DEPLOYMENT.md          # Production deployment guide
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login         - Login with username/password → returns JWT
GET    /api/auth/me            - Get current user info
```

### Printers
```
GET    /api/printers           - List all printers (filterable)
POST   /api/printers           - Create new printer
PUT    /api/printers/:id       - Update printer
DELETE /api/printers/:id       - Delete printer
```

### Print Jobs
```
GET    /api/print-jobs         - List all jobs (filterable)
POST   /api/print-jobs         - Submit new print job
PUT    /api/print-jobs/:id     - Update job status/progress
DELETE /api/print-jobs/:id     - Delete job
```

### Users (Admin-only)
```
GET    /api/users              - List all users (filterable)
POST   /api/users              - Create new user
PUT    /api/users/:id          - Update user details
DELETE /api/users/:id          - Delete user
PUT    /api/users/:id/reset-password - Force password reset
```

### Maintenance Logs
```
GET    /api/maintenance-logs   - List logs (filterable)
POST   /api/maintenance-logs   - Create maintenance log
PUT    /api/maintenance-logs/:id     - Update log
DELETE /api/maintenance-logs/:id     - Delete log
```

### Dashboard
```
GET    /api/stats              - Get dashboard statistics
```

---

## 👤 Demo Users

| Role | Username | Password | Access |
|------|----------|----------|--------|
| Admin | admin | admin123 | Full system access |
| Technician | tech | tech123 | View all, manage maintenance |
| Staff | staff | staff123 | Submit print jobs, view own jobs |

---

## 🛡️ Security Features

✅ **JWT Authentication** - Stateless authentication with token expiry  
✅ **Password Hashing** - Bcrypt with salt rounds for security  
✅ **Role-Based Access Control** - Admin-only endpoints protected  
✅ **CORS Protection** - Configurable cross-origin requests  
✅ **Input Validation** - Server-side validation on all endpoints  
✅ **SQL Injection Prevention** - Parameterized queries with SQLite  
✅ **Secure Headers** - Standard security headers included  

---

## 📱 Frontend Pages

| Page | Purpose | Access |
|------|---------|--------|
| **Login** | User authentication | Public |
| **Dashboard** | System overview & statistics | Authenticated |
| **Printers** | Printer inventory management | Authenticated |
| **Print Queue** | Job monitoring & control | Authenticated |
| **Users** | User CRUD & management | Admin only |
| **Maintenance Logs** | Service history tracking | Authenticated |
| **Reports** | Analytics & reporting | Authenticated |
| **Settings** | System configuration | Authenticated |

---

## 🗄️ Database Schema

### users
- id (int, PK)
- name (text)
- username (text, UNIQUE)
- email (text)
- password (text, hashed)
- role (text: admin/technician/staff)
- status (text: active/inactive)
- last_login (timestamp)

### printers
- id (int, PK)
- name (text)
- model (text)
- status (text: online/offline/error/warning)
- ip (text)
- location (text)
- toner (int: 0-100)
- paper (int: 0-100)
- created_at, updated_at (timestamps)

### print_jobs
- id (int, PK)
- document (text)
- user_id (FK → users)
- printer_id (FK → printers)
- pages (int)
- status (text: queued/printing/paused/completed/cancelled)
- progress (int: 0-100)
- priority (text: low/normal/high)
- created_at, updated_at (timestamps)

### maintenance_logs
- id (int, PK)
- printer_id (FK → printers)
- date (date)
- type (text: cleaning/repair/replacement)
- description (text)
- performed_by (text)
- status (text: scheduled/pending/completed)
- cost (decimal)
- notes (text)
- created_at, updated_at (timestamps)

---

## ⚙️ Environment Variables

Create `.env` file in `backend/` directory:

```env
# Server
PORT=4000
NODE_ENV=development

# JWT
JWT_SECRET=change_this_to_a_secure_random_string_min_32_chars
JWT_EXPIRY=8h

# Database
DB_PATH=./printer.db

# CORS
CORS_ORIGIN=*
```

---

## 🧪 Testing

### 1. Verify Setup
```bash
npm run seed    # Create sample data
npm run dev     # Start server
```

### 2. Test Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 3. Test Protected Endpoint
```bash
curl http://localhost:4000/api/printers \
  -H "Authorization: Bearer <your_token_here>"
```

### 4. Frontend Testing
- Open http://localhost:4000 in browser
- Login with demo credentials
- Navigate through all pages
- Test CRUD operations

---

## 🚀 Deployment

### Development
```bash
cd backend
npm run dev
```

### Production
```bash
cd backend
NODE_ENV=production npm start
```

**For detailed deployment instructions**, see [DEPLOYMENT.md](./DEPLOYMENT.md)

Supported platforms:
- ✅ Heroku
- ✅ AWS EC2
- ✅ Docker
- ✅ DigitalOcean
- ✅ Any Node.js hosting

---

## 🐛 Troubleshooting

**Backend won't start?**
- Check Node.js installed: `node -v`
- Run `npm install` again
- Check port 4000 is free: `netstat -an`

**Login fails?**
- Verify `npm run seed` completed successfully
- Check `.env` has valid JWT_SECRET
- Browser console should show API error details

**Frontend not loading data?**
- Open browser DevTools (F12) → Console
- Check for "401 Unauthorized" - token issue
- Check for CORS errors - verify CORS_ORIGIN

**Database issues?**
- Delete `backend/printer.db`
- Run `npm run seed` to recreate

---

## 📝 Maintenance

### Regular Tasks
- **Weekly:** Monitor database size
- **Monthly:** Review access logs, update dependencies
- **Quarterly:** Backup printer.db, archive old logs
- **Annually:** Security audit, penetration testing

### Update Dependencies
```bash
npm outdated        # Check for updates
npm update          # Update packages
npm audit fix       # Fix vulnerabilities
```

---

## 📞 Support & Contributing

For issues or feature requests:
1. Check existing documentation
2. Review error messages in browser console
3. Check backend logs (`npm run dev`)
4. Contact system administrator

---

## 📄 License

**Internal Use Only** - Not for redistribution

---

## 📊 Features Roadmap

🔜 **Planned Features:**
- [ ] Email notifications for print jobs
- [ ] Mobile app (React Native)
- [ ] Advanced analytics & reports
- [ ] Printer discovery/auto-setup
- [ ] Multi-site management
- [ ] API rate limiting
- [ ] Audit logging
- [ ] Two-factor authentication
- [ ] LDAP/Active Directory integration
- [ ] RESTful API documentation (Swagger)

---

**Version:** 1.0.0  
**Last Updated:** March 2026  
**Status:** ✅ Production Ready

---

### Quick Links
- [Deployment Guide](./DEPLOYMENT.md)
- [API Documentation](./DEPLOYMENT.md#backend-api-endpoints)
- [Environment Setup](./DEPLOYMENT.md#environment-variables-env)
- [Troubleshooting](./DEPLOYMENT.md#troubleshooting)
