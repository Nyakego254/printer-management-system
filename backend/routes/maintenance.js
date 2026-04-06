const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/maintenance-logs
router.get('/', authenticateToken, (req, res) => {
  const { printerId, status, startDate, endDate } = req.query;
  const filters = [];
  const params = [];

  let query = `SELECT ml.*, p.name AS printer_name FROM maintenance_logs ml
    LEFT JOIN printers p ON p.id = ml.printer_id
    WHERE 1=1`;

  if (printerId) {
    filters.push('ml.printer_id = ?');
    params.push(printerId);
  }
  if (status) {
    filters.push('ml.status = ?');
    params.push(status);
  }
  if (startDate) {
    filters.push('date(ml.date) >= date(?)');
    params.push(startDate);
  }
  if (endDate) {
    filters.push('date(ml.date) <= date(?)');
    params.push(endDate);
  }

  if (filters.length) {
    query += ' AND ' + filters.join(' AND ');
  }

  query += ' ORDER BY ml.date DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch maintenance logs', error: err.message });
    res.json(rows);
  });
});

// POST /api/maintenance-logs
router.post('/', authenticateToken, (req, res) => {
  const { printerId, date, type, description, performedBy, status, cost, notes } = req.body;

  if (!printerId || !date || !type) {
    return res.status(400).json({ message: 'printerId, date, and type are required' });
  }

  const stmt = `INSERT INTO maintenance_logs (printer_id, date, type, description, performed_by, status, cost, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;

  db.run(stmt, [printerId, date, type, description || null, performedBy || null, status || 'scheduled', cost || 0, notes || null], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to create maintenance log', error: err.message });
    db.get('SELECT * FROM maintenance_logs WHERE id = ?', [this.lastID], (getErr, log) => {
      if (getErr) return res.status(500).json({ message: 'Maintenance log created but failed to fetch', error: getErr.message });
      res.status(201).json(log);
    });
  });
});

// PUT /api/maintenance-logs/:id
router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { date, type, description, performedBy, status, cost, notes } = req.body;
  const updates = [];
  const params = [];

  if (date) {
    updates.push('date = ?');
    params.push(date);
  }
  if (type) {
    updates.push('type = ?');
    params.push(type);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description);
  }
  if (performedBy !== undefined) {
    updates.push('performed_by = ?');
    params.push(performedBy);
  }
  if (status) {
    updates.push('status = ?');
    params.push(status);
  }
  if (cost !== undefined) {
    updates.push('cost = ?');
    params.push(cost);
  }
  if (notes !== undefined) {
    updates.push('notes = ?');
    params.push(notes);
  }

  if (!updates.length) {
    return res.status(400).json({ message: 'No fields provided for update' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');

  const stmt = `UPDATE maintenance_logs SET ${updates.join(', ')} WHERE id = ?`;
  params.push(id);

  db.run(stmt, params, function (err) {
    if (err) return res.status(500).json({ message: 'Failed to update maintenance log', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Maintenance log not found' });
    db.get('SELECT * FROM maintenance_logs WHERE id = ?', [id], (getErr, log) => {
      if (getErr) return res.status(500).json({ message: 'Update succeeded but fetch failed', error: getErr.message });
      res.json(log);
    });
  });
});

// DELETE /api/maintenance-logs/:id
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM maintenance_logs WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to delete maintenance log', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Maintenance log not found' });
    res.json({ message: 'Maintenance log deleted' });
  });
});

module.exports = router;
