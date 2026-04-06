const bcrypt = require('bcrypt');
const { db, init } = require('./database');

const SALT_ROUNDS = 12;

function runSeed() {
  init();

  const users = [
    { name: 'Admin John', username: 'admin', email: 'admin@printer.local', password: 'admin123', role: 'admin' },
    { name: 'Tech Mike', username: 'tech', email: 'tech@printer.local', password: 'tech123', role: 'technician' },
    { name: 'Staff Sarah', username: 'staff', email: 'staff@printer.local', password: 'staff123', role: 'staff' }
  ];

  let completed = 0;

  users.forEach((user) => {
    bcrypt.hash(user.password, SALT_ROUNDS, (err, hashed) => {
      if (err) {
        console.error(`Failed to hash password for ${user.username}:`, err);
        return;
      }

      db.run(
        `INSERT OR IGNORE INTO users (name, username, email, password, role, status) VALUES (?, ?, ?, ?, ?, 'active')`,
        [user.name, user.username, user.email, hashed, user.role],
        function (err) {
          if (err) {
            console.error(`Failed to seed user ${user.username}:`, err.message);
            return;
          }
          console.log(`Seeded ${user.role} user: ${user.username}`);
          completed++;
          if (completed === users.length) {
            seedSampleData();
          }
        }
      );
    });
  });
}

function seedSampleData() {
  // Seed printers if none exist
  db.get('SELECT COUNT(*) as cnt FROM printers', (err, row) => {
    if (err) return console.error('Error checking printer count', err);
    if (row.cnt === 0) {
      const printers = [
        ['HP LaserJet Pro', 'M428fdw', 'online', '192.168.1.101', 'Front Desk', 85, 70],
        ['Epson WorkForce', 'WF-7720', 'warning', '192.168.1.102', 'Back Office', 15, 90],
        ['Canon imageCLASS', 'MF743Cdw', 'online', '192.168.1.103', 'Print Station', 60, 45],
        ['Brother HL-L2350DW', 'HL2350', 'error', '192.168.1.104', 'Front Desk', 5, 20]
      ];
      const stmt = db.prepare(`INSERT INTO printers (name, model, status, ip, location, toner, paper, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`);
      printers.forEach(p => stmt.run(p));
      stmt.finalize(() => console.log('Seeded printers'));
    }
  });

  // Seed maintenance logs if none exist
  db.get('SELECT COUNT(*) as cnt FROM maintenance_logs', (err, row) => {
    if (err) return console.error('Error checking maintenance log count', err);
    if (row.cnt === 0) {
      const logs = [
        [1, '2026-03-15', 'Cleaning', 'Regular cleaning', 'Mike Technician', 'completed', 0, 'All good'],
        [2, '2026-03-20', 'Replacement', 'Replaced ink cartridge', 'External Tech', 'scheduled', 89.99, 'Scheduled next week'],
        [4, '2026-03-10', 'Repair', 'Firmware update', 'John Admin', 'completed', 45.0, 'Firmware v2.3.4']
      ];
      const stmt = db.prepare(`INSERT INTO maintenance_logs (printer_id, date, type, description, performed_by, status, cost, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`);
      logs.forEach(l => stmt.run(l));
      stmt.finalize(() => console.log('Seeded maintenance logs'));
    }
  });

  // Seed print jobs if none exist
  db.get('SELECT COUNT(*) as cnt FROM print_jobs', (err, row) => {
    if (err) return console.error('Error checking print job count', err);
    if (row.cnt === 0) {
      // Find admin user id
      db.get('SELECT id FROM users WHERE username = ?', ['admin'], (err, user) => {
        if (err || !user) return;
        const jobs = [
          ['Report_Q1.pdf', user.id, 1, 15, 'printing', 60, 'normal'],
          ['Poster_Final.png', user.id, 2, 1, 'queued', 0, 'high'],
          ['Contract_draft.docx', user.id, 3, 8, 'completed', 100, 'normal']
        ];
        const stmt = db.prepare(`INSERT INTO print_jobs (document, user_id, printer_id, pages, status, progress, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`);
        jobs.forEach(j => stmt.run(j));
        stmt.finalize(() => console.log('Seeded print jobs'));
      });
    }
  });
}

runSeed();
