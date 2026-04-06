const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const { init } = require('./database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;

// Initialize database and ensure tables exist
init();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend (optional)
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/printers', require('./routes/printers'));
app.use('/api/print-jobs', require('./routes/printJobs'));
app.use('/api/users', require('./routes/users'));
app.use('/api/maintenance-logs', require('./routes/maintenance'));
app.use('/api/stats', require('./routes/stats'));

// Fallback for SPA-style routing
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'API route not found' });
  }
  // Redirect root to /pages/
  if (req.path === '/' || req.path === '') {
    return res.redirect('/pages/dashboard.html');
  }
  res.sendFile(path.join(frontendPath, 'pages', 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
