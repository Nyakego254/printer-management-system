const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/stats
router.get('/', authenticateToken, (req, res) => {
  const stats = {};

  const queries = [
    { key: 'printerCount', sql: 'SELECT COUNT(*) as count FROM printers' },
    { key: 'activeJobs', sql: "SELECT COUNT(*) as count FROM print_jobs WHERE status IN ('printing','queued')" },
    { key: 'issues', sql: "SELECT COUNT(*) as count FROM printers WHERE status IN ('error','warning','offline')" },
    { key: 'userCount', sql: 'SELECT COUNT(*) as count FROM users WHERE status = "active"' }
  ];

  let completed = 0;
  queries.forEach(item => {
    db.get(item.sql, [], (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
      }
      stats[item.key] = row?.count || 0;
      completed += 1;
      if (completed === queries.length) {
        // Recent activity
        db.all(`
          SELECT pj.id, pj.document, pj.status, pj.progress, pj.created_at, u.name AS userName, p.name AS printerName
          FROM print_jobs pj
          LEFT JOIN users u ON u.id = pj.user_id
          LEFT JOIN printers p ON p.id = pj.printer_id
          ORDER BY pj.created_at DESC
          LIMIT 5
        `, [], (activityErr, rows) => {
          if (activityErr) {
            return res.status(500).json({ message: 'Failed to fetch recent activity', error: activityErr.message });
          }
          stats.recentActivity = rows;
          res.json(stats);
        });
      }
    });
  });
});

module.exports = router;
