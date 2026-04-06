const express = require('express');
const bcrypt = require('bcrypt');
const { db } = require('../database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();
const SALT_ROUNDS = 12;

// GET /api/users
router.get('/', authenticateToken, requireRole('admin'), (req, res) => {
  const { role, status, search } = req.query;
  const filters = [];
  const params = [];

  let query = 'SELECT id, name, username, email, role, status, last_login FROM users WHERE 1=1';

  if (role) {
    filters.push('role = ?');
    params.push(role);
  }

  if (status) {
    filters.push('status = ?');
    params.push(status);
  }

  if (search) {
    filters.push('(name LIKE ? OR username LIKE ? OR email LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (filters.length) {
    query += ' AND ' + filters.join(' AND ');
  }

  query += ' ORDER BY name ASC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch users', error: err.message });
    res.json(rows);
  });
});

// POST /api/users
router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { name, username, email, password, role } = req.body;

  if (!name || !username || !email || !password || !role) {
    return res.status(400).json({ message: 'Missing required user fields' });
  }

  try {
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const stmt = `INSERT INTO users (name, username, email, password, role, status, last_login) VALUES (?, ?, ?, ?, ?, 'active', NULL)`;
    db.run(stmt, [name, username, email, hashed, role], function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ message: 'Username or email already exists' });
        }
        return res.status(500).json({ message: 'Failed to create user', error: err.message });
      }
      db.get('SELECT id, name, username, email, role, status, last_login FROM users WHERE id = ?', [this.lastID], (getErr, user) => {
        if (getErr) return res.status(500).json({ message: 'User created but failed to retrieve', error: getErr.message });
        res.status(201).json(user);
      });
    });
  } catch (hashErr) {
    res.status(500).json({ message: 'Failed to hash password', error: hashErr.message });
  }
});

// PUT /api/users/:id
router.put('/:id', authenticateToken, requireRole('admin'), (req, res) => {
  const { id } = req.params;
  const { name, email, role, status } = req.body;
  const updates = [];
  const params = [];

  if (name) {
    updates.push('name = ?');
    params.push(name);
  }
  if (email) {
    updates.push('email = ?');
    params.push(email);
  }
  if (role) {
    updates.push('role = ?');
    params.push(role);
  }
  if (status) {
    updates.push('status = ?');
    params.push(status);
  }

  if (!updates.length) {
    return res.status(400).json({ message: 'No updatable fields provided' });
  }

  updates.push('last_login = last_login'); // no-op to prevent empty update
  updates.push('updated_at = CURRENT_TIMESTAMP');

  const stmt = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
  params.push(id);

  db.run(stmt, params, function (err) {
    if (err) return res.status(500).json({ message: 'Failed to update user', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'User not found' });
    db.get('SELECT id, name, username, email, role, status, last_login FROM users WHERE id = ?', [id], (getErr, user) => {
      if (getErr) return res.status(500).json({ message: 'Updated but failed to fetch', error: getErr.message });
      res.json(user);
    });
  });
});

// DELETE /api/users/:id
router.delete('/:id', authenticateToken, requireRole('admin'), (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM users WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to delete user', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  });
});

// PUT /api/users/:id/reset-password
router.put('/:id/reset-password', authenticateToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: 'Password is required' });
  }

  try {
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    db.run('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashed, id], function (err) {
      if (err) return res.status(500).json({ message: 'Failed to reset password', error: err.message });
      if (this.changes === 0) return res.status(404).json({ message: 'User not found' });
      res.json({ message: 'Password reset successfully' });
    });
  } catch (hashErr) {
    res.status(500).json({ message: 'Failed to hash password', error: hashErr.message });
  }
});

module.exports = router;
