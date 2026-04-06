const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');
const dotenv = require('dotenv');

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change_me_to_secure';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '8h';

// POST /api/login
router.post('/login', (req, res) => {
  console.log('[auth.js] Login request received');
  console.log('[auth.js] Request body:', req.body);
  console.log('[auth.js] Request headers:', req.headers);
  
  const { username, password } = req.body;
  if (!username || !password) {
    console.log('[auth.js] Missing username or password');
    return res.status(400).json({ message: 'Username and password required' });
  }

  console.log('[auth.js] Looking up user:', username);
  const query = `SELECT * FROM users WHERE username = ? LIMIT 1`;
  db.get(query, [username], (err, user) => {
    if (err) {
      console.error('[auth.js] Database error:', err);
      return res.status(500).json({ message: 'Login failed', error: err.message });
    }
    if (!user) {
      console.log('[auth.js] User not found:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('[auth.js] User found:', user.username, 'Role:', user.role);
    console.log('[auth.js] Comparing passwords...');
    
    bcrypt.compare(password, user.password, (bcryptErr, isMatch) => {
      if (bcryptErr) {
        console.error('[auth.js] Bcrypt error:', bcryptErr);
        return res.status(500).json({ message: 'Login failed', error: bcryptErr.message });
      }
      if (!isMatch) {
        console.log('[auth.js] Password mismatch for user:', username);
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      console.log('[auth.js] Password match successful');
      const payload = {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
      console.log('[auth.js] JWT token generated');

      // Update last login
      db.run(`UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?`, [user.id], (updateErr) => {
        if (updateErr) {
          console.error('[auth.js] Failed to update last_login:', updateErr);
        }
      });

      console.log('[auth.js] Sending success response');
      res.json({ token, user: payload });
    });
  });
});

// GET /api/me
router.get('/me', authenticateToken, (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  res.json({ user: req.user });
});

module.exports = router;
