const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = 5000;

const db = new Database('simmo.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    lots TEXT,
    duration INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    member_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    month TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS lots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    location TEXT,
    price REAL NOT NULL,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || require('crypto').randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'lax'
  }
}));

app.use(express.static(__dirname));

function requireAuth(req, res, next) {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ error: 'Non authentifié' });
  }
}

app.post('/api/register', async (req, res) => {
  const { username, password, email } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Nom d\'utilisateur et mot de passe requis' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (username, password, email) VALUES (?, ?, ?)');
    const result = stmt.run(username, hashedPassword, email);
    res.json({ success: true, userId: result.lastInsertRowid });
  } catch (error) {
    res.status(400).json({ error: 'Ce nom d\'utilisateur existe déjà' });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  
  if (!user) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  
  if (!validPassword) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }

  req.session.userId = user.id;
  req.session.username = user.username;
  res.json({ success: true, username: user.username });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/check-auth', (req, res) => {
  if (req.session.userId) {
    res.json({ authenticated: true, username: req.session.username });
  } else {
    res.json({ authenticated: false });
  }
});

app.get('/api/members', requireAuth, (req, res) => {
  const members = db.prepare('SELECT * FROM members WHERE user_id = ?').all(req.session.userId);
  res.json(members);
});

app.post('/api/members', requireAuth, (req, res) => {
  const { name, email, phone, lots, duration } = req.body;
  const stmt = db.prepare('INSERT INTO members (user_id, name, email, phone, lots, duration) VALUES (?, ?, ?, ?, ?, ?)');
  const result = stmt.run(req.session.userId, name, email, phone, JSON.stringify(lots), duration);
  res.json({ success: true, id: result.lastInsertRowid });
});

app.put('/api/members/:id', requireAuth, (req, res) => {
  const { name, email, phone, lots, duration } = req.body;
  
  const member = db.prepare('SELECT id FROM members WHERE id = ? AND user_id = ?').get(req.params.id, req.session.userId);
  if (!member) {
    return res.status(403).json({ error: 'Membre non trouvé ou accès refusé' });
  }
  
  const stmt = db.prepare('UPDATE members SET name = ?, email = ?, phone = ?, lots = ?, duration = ? WHERE id = ? AND user_id = ?');
  const result = stmt.run(name, email, phone, JSON.stringify(lots), duration, req.params.id, req.session.userId);
  res.json({ success: true, changes: result.changes });
});

app.delete('/api/members/:id', requireAuth, (req, res) => {
  const stmt = db.prepare('DELETE FROM members WHERE id = ? AND user_id = ?');
  stmt.run(req.params.id, req.session.userId);
  res.json({ success: true });
});

app.get('/api/payments', requireAuth, (req, res) => {
  const payments = db.prepare('SELECT * FROM payments WHERE user_id = ?').all(req.session.userId);
  res.json(payments);
});

app.post('/api/payments', requireAuth, (req, res) => {
  const { member_id, amount, date, month } = req.body;
  
  const member = db.prepare('SELECT id FROM members WHERE id = ? AND user_id = ?').get(member_id, req.session.userId);
  if (!member) {
    return res.status(403).json({ error: 'Membre non trouvé ou accès refusé' });
  }
  
  const stmt = db.prepare('INSERT INTO payments (user_id, member_id, amount, date, month) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(req.session.userId, member_id, amount, date, month);
  res.json({ success: true, id: result.lastInsertRowid });
});

app.delete('/api/payments/:id', requireAuth, (req, res) => {
  const stmt = db.prepare('DELETE FROM payments WHERE id = ? AND user_id = ?');
  stmt.run(req.params.id, req.session.userId);
  res.json({ success: true });
});

app.get('/api/lots', requireAuth, (req, res) => {
  const lots = db.prepare('SELECT * FROM lots WHERE user_id = ?').all(req.session.userId);
  res.json(lots);
});

app.post('/api/lots', requireAuth, (req, res) => {
  const { name, description, location, price, status } = req.body;
  const stmt = db.prepare('INSERT INTO lots (user_id, name, description, location, price, status) VALUES (?, ?, ?, ?, ?, ?)');
  const result = stmt.run(req.session.userId, name, description, location, price, status);
  res.json({ success: true, id: result.lastInsertRowid });
});

app.put('/api/lots/:id', requireAuth, (req, res) => {
  const { name, description, location, price, status } = req.body;
  
  const lot = db.prepare('SELECT id FROM lots WHERE id = ? AND user_id = ?').get(req.params.id, req.session.userId);
  if (!lot) {
    return res.status(403).json({ error: 'Lot non trouvé ou accès refusé' });
  }
  
  const stmt = db.prepare('UPDATE lots SET name = ?, description = ?, location = ?, price = ?, status = ? WHERE id = ? AND user_id = ?');
  const result = stmt.run(name, description, location, price, status, req.params.id, req.session.userId);
  res.json({ success: true, changes: result.changes });
});

app.delete('/api/lots/:id', requireAuth, (req, res) => {
  const stmt = db.prepare('DELETE FROM lots WHERE id = ? AND user_id = ?');
  stmt.run(req.params.id, req.session.userId);
  res.json({ success: true });
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/', (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  res.sendFile(path.join(__dirname, 'SIMMO 2.0 GESTION.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SIMMO 2.0 GESTION server running on http://0.0.0.0:${PORT}`);
});
