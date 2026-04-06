const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/printers
router.get('/', authenticateToken, (req, res) => {
  const { status, location, search } = req.query;
  const filters = [];
  const params = [];

  let query = `SELECT * FROM printers WHERE 1=1`;

  if (status) {
    filters.push('status = ?');
    params.push(status);
  }

  if (location) {
    filters.push('location LIKE ?');
    params.push(`%${location}%`);
  }

  if (search) {
    filters.push('(name LIKE ? OR ip LIKE ? OR model LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (filters.length) {
    query += ' AND ' + filters.join(' AND ');
  }

  query += ' ORDER BY name ASC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch printers', error: err.message });
    res.json(rows);
  });
});

// POST /api/printers
router.post('/', authenticateToken, (req, res) => {
  const { name, model, status, ip, location, toner, paper } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Printer name is required' });
  }

  const stmt = `INSERT INTO printers (name, model, status, ip, location, toner, paper, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;
  db.run(stmt, [name, model || null, status || 'online', ip || null, location || null, toner ?? 100, paper ?? 100], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to create printer', error: err.message });
    db.get('SELECT * FROM printers WHERE id = ?', [this.lastID], (getErr, printer) => {
      if (getErr) return res.status(500).json({ message: 'Printer created but failed to retrieve', error: getErr.message });
      res.status(201).json(printer);
    });
  });
});

// PUT /api/printers/:id
router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { name, model, status, ip, location, toner, paper } = req.body;

  const statement = `UPDATE printers SET name = ?, model = ?, status = ?, ip = ?, location = ?, toner = ?, paper = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  db.run(statement, [name, model, status, ip, location, toner, paper, id], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to update printer', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Printer not found' });
    db.get('SELECT * FROM printers WHERE id = ?', [id], (getErr, printer) => {
      if (getErr) return res.status(500).json({ message: 'Failed to return updated printer', error: getErr.message });
      res.json(printer);
    });
  });
});

// DELETE /api/printers/:id
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM printers WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to delete printer', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Printer not found' });
    res.json({ message: 'Printer deleted' });
  });
});

module.exports = router;
