const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/print-jobs
router.get('/', authenticateToken, (req, res) => {
  const { printerId, status, userId } = req.query;
  const filters = [];
  const params = [];

  let query = `SELECT pj.*, p.name AS printer_name, u.name AS user_name, u.username AS user_username FROM print_jobs pj
    LEFT JOIN printers p ON p.id = pj.printer_id
    LEFT JOIN users u ON u.id = pj.user_id
    WHERE 1=1`;

  if (printerId) {
    filters.push('pj.printer_id = ?');
    params.push(printerId);
  }

  if (status) {
    filters.push('pj.status = ?');
    params.push(status);
  }

  if (userId) {
    filters.push('pj.user_id = ?');
    params.push(userId);
  }

  if (filters.length) {
    query += ' AND ' + filters.join(' AND ');
  }

  query += ' ORDER BY pj.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch print jobs', error: err.message });
    res.json(rows);
  });
});

// POST /api/print-jobs
router.post('/', authenticateToken, (req, res) => {
  const { document, printerId, pages, priority } = req.body;
  const userId = req.user.id;

  if (!document || !printerId) {
    return res.status(400).json({ message: 'Document and printerId are required' });
  }

  const stmt = `INSERT INTO print_jobs (document, user_id, printer_id, pages, status, progress, priority, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'queued', 0, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;

  db.run(stmt, [document, userId, printerId, pages || 1, priority || 'normal'], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to create print job', error: err.message });
    db.get('SELECT * FROM print_jobs WHERE id = ?', [this.lastID], (getErr, job) => {
      if (getErr) return res.status(500).json({ message: 'Print job created but fetch failed', error: getErr.message });
      res.status(201).json(job);
    });
  });
});

// PUT /api/print-jobs/:id
router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { status, progress, priority } = req.body;
  const updates = [];
  const params = [];

  if (status) {
    updates.push('status = ?');
    params.push(status);
  }
  if (progress !== undefined) {
    updates.push('progress = ?');
    params.push(progress);
  }
  if (priority) {
    updates.push('priority = ?');
    params.push(priority);
  }

  if (!updates.length) {
    return res.status(400).json({ message: 'No fields provided for update' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');

  const stmt = `UPDATE print_jobs SET ${updates.join(', ')} WHERE id = ?`;
  params.push(id);

  db.run(stmt, params, function (err) {
    if (err) return res.status(500).json({ message: 'Failed to update print job', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Print job not found' });

    db.get('SELECT * FROM print_jobs WHERE id = ?', [id], (getErr, job) => {
      if (getErr) return res.status(500).json({ message: 'Update succeeded but fetch failed', error: getErr.message });
      res.json(job);
    });
  });
});

// DELETE /api/print-jobs/:id
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM print_jobs WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: 'Failed to delete print job', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Print job not found' });
    res.json({ message: 'Print job deleted' });
  });
});

module.exports = router;
