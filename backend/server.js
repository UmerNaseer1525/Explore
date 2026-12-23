const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const { db, userRow, destinationRow, budgetRow, travelRow, recommendationRow, souvenirRow, calcTotal, parseJson } = require('./src/database');
const { seed } = require('./src/seed');
const quiz = require('./src/quizService');

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'development-only-secret-change-before-production';

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(origin => origin.trim()).filter(Boolean)
  : ['http://localhost:3000'];
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());

seed();

function signToken(user) {
  return jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, { subject: user.uid, expiresIn: '24h' });
}

// ─── Health ───
app.get('/hello', (_, res) => res.send('Hello from backend it is working'));

// ─── Auth ───
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(401).json({ status: 'error', message: 'Email and password are required' });
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ status: 'error', message: row ? 'Invalid password' : 'User not found' });
  }
  const user = userRow(row);
  res.json({ status: 'success', user, token: signToken(user), message: 'Login successful' });
});

app.post('/auth/signup', (req, res) => {
  const { email, password, name, age, role } = req.body;
  if (!email || !password) return res.status(400).json({ status: 'error', message: 'Email and password are required' });
  if (db.prepare('SELECT uid FROM users WHERE email = ?').get(email)) {
    return res.status(400).json({ status: 'error', message: 'Email already registered' });
  }
  const uid = uuidv4();
  const userRole = email.toLowerCase() === 'admin@gmail.com' ? 'admin' : (role || 'user');
  db.prepare(`INSERT INTO users (uid, email, password_hash, name, age, role, created_at, quiz_completed) VALUES (?,?,?,?,?,?,?,?)`)
    .run(uid, email, bcrypt.hashSync(password, 10), name || '', age || '', userRole, Date.now(), 0);
  const user = userRow(db.prepare('SELECT * FROM users WHERE uid = ?').get(uid));
  res.json({ status: 'success', user, token: signToken(user), message: 'Signup successful' });
});

app.get('/auth/user/:uid', (req, res) => {
  const user = userRow(db.prepare('SELECT * FROM users WHERE uid = ?').get(req.params.uid));
  if (!user) return res.status(400).json({ status: 'error', message: 'User not found' });
  res.json(user);
});

// ─── Quiz ───
app.get('/api/quiz/questions', (_, res) => res.json(quiz.QUESTIONS));

app.get('/api/quiz/status/:userId', (req, res) => {
  res.json({ quizCompleted: quiz.hasCompletedQuiz(req.params.userId) });
});

app.post('/api/quiz/submit', (req, res) => {
  try {
    res.json(quiz.submitQuiz(req.body.userId, req.body.answers));
  } catch (e) {
    res.status(400).json({ status: 'error', message: e.message });
  }
});

// ─── Recommendations ───
app.get('/api/recommendations', (_, res) => {
  res.json(db.prepare('SELECT * FROM recommendations').all().map(r => recommendationRow(r)));
});

app.get('/api/recommendations/user/:userId', (req, res) => {
  let recs = quiz.getRecommendationsForUser(req.params.userId);
  if (!recs.length) {
    recs = db.prepare('SELECT * FROM recommendations ORDER BY featured DESC, id DESC LIMIT 4').all().map(r => recommendationRow(r));
  }
  res.json(recs);
});

app.get('/api/recommendations/history/:userId', (req, res) => {
  res.json(quiz.getRecommendationHistory(req.params.userId));
});

app.get('/api/recommendations/top/:limit', (req, res) => {
  const limit = parseInt(req.params.limit) || 4;
  res.json(db.prepare('SELECT * FROM recommendations ORDER BY featured DESC, id DESC LIMIT ?').all(limit).map(r => recommendationRow(r)));
});

app.post('/api/recommendations', (req, res) => {
  const b = req.body;
  const r = db.prepare(`INSERT INTO recommendations (name, description, image_url, region, featured, interests) VALUES (?,?,?,?,?,?)`)
    .run(b.name, b.description, b.imageUrl, b.region, b.featured ? 1 : 0, JSON.stringify(b.interests || []));
  const id = db.prepare('SELECT last_insert_rowid() as id').get().id;
  res.json(recommendationRow(db.prepare('SELECT * FROM recommendations WHERE id = ?').get(id)));
});

app.put('/api/recommendations/:id', (req, res) => {
  const b = req.body;
  const exists = db.prepare('SELECT id FROM recommendations WHERE id = ?').get(req.params.id);
  if (!exists) return res.status(404).send();
  db.prepare(`UPDATE recommendations SET name=?, description=?, image_url=?, region=?, featured=?, interests=? WHERE id=?`)
    .run(b.name, b.description, b.imageUrl, b.region, b.featured ? 1 : 0, JSON.stringify(b.interests || []), req.params.id);
  res.json(recommendationRow(db.prepare('SELECT * FROM recommendations WHERE id = ?').get(req.params.id)));
});

app.delete('/api/recommendations/:id', (req, res) => {
  db.prepare('DELETE FROM recommendations WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

// ─── Destinations ───
app.get('/api/destinations', (_, res) => {
  res.json(db.prepare('SELECT * FROM destinations').all().map(destinationRow));
});

app.post('/api/destinations', (req, res) => {
  const b = req.body;
  const id = b.id || uuidv4();
  db.prepare(`INSERT INTO destinations (id, name, region, description, price_per_day, rating, image, tags, activities) VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(id, b.name, b.region, b.description, b.pricePerDay || 0, b.rating || 0, b.image || '', JSON.stringify(b.tags || []), JSON.stringify(b.activities || []));
  res.json(destinationRow(db.prepare('SELECT * FROM destinations WHERE id = ?').get(id)));
});

app.delete('/api/destinations/:id', (req, res) => {
  db.prepare('DELETE FROM destinations WHERE id = ?').run(req.params.id);
  res.status(200).send();
});

// ─── Budget ───
function saveBudget(b) {
  const total = calcTotal(b);
  const id = b.calculatorId || uuidv4();
  db.prepare(`INSERT OR REPLACE INTO budget_calculations
    (calculator_id, user_id, destination_ids, total_budget, daily_allowance, trip_duration_days, accommodation_cost, transport_cost, activity_costs, notes, rating)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, b.userId, JSON.stringify(b.destinationIds || []), total,
    b.dailyAllowance || 0, b.tripDurationDays || 0, b.accommodationCost || 0,
    b.transportCost || 0, b.activityCosts || 0, b.notes || '', b.rating || 0
  );
  return budgetRow(db.prepare('SELECT * FROM budget_calculations WHERE calculator_id = ?').get(id));
}

app.post('/api/budget-calculations', (req, res) => {
  res.status(201).json(saveBudget(req.body));
});

app.get('/api/budget-calculations/:calculatorId', (req, res) => {
  const row = db.prepare('SELECT * FROM budget_calculations WHERE calculator_id = ?').get(req.params.calculatorId);
  if (!row) return res.status(404).send();
  res.json(budgetRow(row));
});

app.get('/api/budget-calculations/user/:userId', (req, res) => {
  res.json(db.prepare('SELECT * FROM budget_calculations WHERE user_id = ? ORDER BY calculator_id DESC').all(req.params.userId).map(budgetRow));
});

app.get('/api/budget-calculations', (_, res) => {
  res.json(db.prepare('SELECT * FROM budget_calculations').all().map(budgetRow));
});

app.put('/api/budget-calculations/:calculatorId', (req, res) => {
  const exists = db.prepare('SELECT calculator_id FROM budget_calculations WHERE calculator_id = ?').get(req.params.calculatorId);
  if (!exists) return res.status(404).send();
  req.body.calculatorId = req.params.calculatorId;
  res.json(saveBudget(req.body));
});

app.delete('/api/budget-calculations/:calculatorId', (req, res) => {
  if (!db.prepare('SELECT calculator_id FROM budget_calculations WHERE calculator_id = ?').get(req.params.calculatorId)) {
    return res.status(404).send();
  }
  db.prepare('DELETE FROM budget_calculations WHERE calculator_id = ?').run(req.params.calculatorId);
  res.json(`Budget calculation with ID ${req.params.calculatorId} deleted successfully`);
});

app.delete('/api/budget-calculations/user/:userId', (req, res) => {
  db.prepare('DELETE FROM budget_calculations WHERE user_id = ?').run(req.params.userId);
  res.json(`All budget calculations for user ${req.params.userId} have been deleted successfully.`);
});

app.post('/api/budget-calculations/calculate', (req, res) => {
  const b = { ...req.body, totalBudget: calcTotal(req.body) };
  res.json(b);
});

app.post('/api/budget-calculations/save-travel-plan', (req, res) => {
  const saved = saveBudget(req.body);
  const histId = uuidv4();
  db.prepare(`INSERT INTO travel_histories (id, user_id, destination_ids, trip_duration_days, subtotal, start_date)
    VALUES (?,?,?,?,?,?)`).run(histId, saved.userId, JSON.stringify(saved.destinationIds), saved.tripDurationDays, saved.totalBudget, Date.now());
  res.status(201).send('Travel plan saved successfully!');
});

app.post('/api/budget', (req, res) => res.status(201).json(saveBudget(req.body)));

app.post('/api/ratings', (req, res) => {
  const { calculatorId, rating } = req.body;
  const row = db.prepare('SELECT * FROM budget_calculations WHERE calculator_id = ?').get(calculatorId);
  if (!row) return res.status(404).json({ message: 'Not found' });
  db.prepare('UPDATE budget_calculations SET rating = ? WHERE calculator_id = ?').run(parseInt(rating), calculatorId);
  res.json(budgetRow(db.prepare('SELECT * FROM budget_calculations WHERE calculator_id = ?').get(calculatorId)));
});

app.get('/api/saved-travel-plans', (req, res) => {
  const { userId } = req.query;
  if (userId) {
    return res.json(db.prepare('SELECT * FROM budget_calculations WHERE user_id = ? ORDER BY calculator_id DESC').all(userId).map(budgetRow));
  }
  res.json(db.prepare('SELECT * FROM budget_calculations').all().map(budgetRow));
});

// ─── Travel History ───
app.get('/api/travel-histories', (_, res) => {
  res.json(db.prepare('SELECT * FROM travel_histories ORDER BY start_date DESC').all().map(travelRow));
});

app.post('/api/travel-histories', (req, res) => {
  const b = req.body;
  const id = b.id || uuidv4();
  db.prepare(`INSERT INTO travel_histories (id, user_id, destination, destination_ids, start_date, end_date, duration_days, trip_duration_days, subtotal, highlights, rating, image_urls, notes)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, b.userId, b.destination || '', JSON.stringify(b.destinationIds || []),
    b.startDate ? new Date(b.startDate).getTime() : Date.now(),
    b.endDate ? new Date(b.endDate).getTime() : null,
    b.durationDays || 0, b.tripDurationDays || b.durationDays || 0, b.subtotal || 0,
    JSON.stringify(b.highlights || []), b.rating || 0, JSON.stringify(b.imageUrls || []), b.notes || ''
  );
  res.status(201).json(travelRow(db.prepare('SELECT * FROM travel_histories WHERE id = ?').get(id)));
});

app.get('/api/travel-histories/user/:userId/recent', (req, res) => {
  const limit = parseInt(req.query.limit) || 3;
  res.json(db.prepare('SELECT * FROM travel_histories WHERE user_id = ? ORDER BY start_date DESC LIMIT ?').all(req.params.userId, limit).map(travelRow));
});

app.get('/api/travel-histories/user/:userId', (req, res) => {
  res.json(db.prepare('SELECT * FROM travel_histories WHERE user_id = ? ORDER BY start_date DESC').all(req.params.userId).map(travelRow));
});

app.get('/api/travel-histories/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM travel_histories WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).send();
  res.json(travelRow(row));
});

app.put('/api/travel-histories/:id', (req, res) => {
  const b = req.body;
  if (!db.prepare('SELECT id FROM travel_histories WHERE id = ?').get(req.params.id)) return res.status(404).send();
  db.prepare(`UPDATE travel_histories SET destination=?, destination_ids=?, start_date=?, end_date=?, duration_days=?, trip_duration_days=?, subtotal=?, highlights=?, rating=?, image_urls=?, notes=? WHERE id=?`)
    .run(b.destination, JSON.stringify(b.destinationIds || []),
      b.startDate ? new Date(b.startDate).getTime() : null,
      b.endDate ? new Date(b.endDate).getTime() : null,
      b.durationDays || 0, b.tripDurationDays || 0, b.subtotal || 0,
      JSON.stringify(b.highlights || []), b.rating || 0, JSON.stringify(b.imageUrls || []), b.notes || '', req.params.id);
  res.json(travelRow(db.prepare('SELECT * FROM travel_histories WHERE id = ?').get(req.params.id)));
});

app.delete('/api/travel-histories/:id', (req, res) => {
  if (!db.prepare('SELECT id FROM travel_histories WHERE id = ?').get(req.params.id)) return res.status(404).send();
  db.prepare('DELETE FROM travel_histories WHERE id = ?').run(req.params.id);
  res.json(`Travel history with ID ${req.params.id} has been deleted.`);
});

// ─── Safety ───
app.get('/api/safety', (_, res) => {
  const row = db.prepare('SELECT json_data FROM safety_data WHERE id = ?').get('safetyData');
  res.json(row ? JSON.parse(row.json_data) : { guidelines: {}, emergencyContacts: [] });
});

app.post('/api/safety', (req, res) => {
  const existing = db.prepare('SELECT id FROM safety_data WHERE id = ?').get('safetyData');
  if (existing) {
    db.prepare('UPDATE safety_data SET json_data = ? WHERE id = ?').run(JSON.stringify(req.body), 'safetyData');
  } else {
    db.prepare('INSERT INTO safety_data (id, json_data) VALUES (?,?)').run('safetyData', JSON.stringify(req.body));
  }
  res.status(200).send();
});

// ─── Souvenirs ───
app.get('/api/souvenirs/tags', (_, res) => {
  const tags = new Set();
  db.prepare('SELECT tags FROM souvenirs').all().forEach(r => parseJson(r.tags).forEach(t => tags.add(t)));
  res.json([...tags]);
});

app.get('/api/souvenirs', (req, res) => {
  let items = db.prepare('SELECT * FROM souvenirs').all().map(souvenirRow);
  const { search, province, category } = req.query;
  if (search) {
    const s = search.toLowerCase();
    items = items.filter(i =>
      (i.souvenirName || '').toLowerCase().includes(s) ||
      (i.description || '').toLowerCase().includes(s) ||
      (i.location || '').toLowerCase().includes(s) ||
      (i.province || '').toLowerCase().includes(s)
    );
  }
  if (province && province !== 'All') items = items.filter(i => i.province === province);
  if (category && category !== 'All') items = items.filter(i => (i.tags || []).includes(category));
  res.json(items);
});

app.post('/api/souvenirs', (req, res) => {
  const b = req.body;
  if (db.prepare('SELECT souvenir_name FROM souvenirs WHERE souvenir_name = ?').get(b.souvenirName)) return res.status(200).send();
  db.prepare(`INSERT INTO souvenirs (souvenir_name, description, location, estimated_price, province, tags) VALUES (?,?,?,?,?,?)`)
    .run(b.souvenirName, b.description, b.location, b.estimatedPrice || 0, b.province, JSON.stringify(b.tags || []));
  res.status(200).send();
});

app.delete('/api/souvenirs/:name', (req, res) => {
  db.prepare('DELETE FROM souvenirs WHERE souvenir_name = ?').run(req.params.name);
  res.status(200).send();
});

// ─── Admin Stats ───
app.get('/api/admin/user-stats', (_, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  res.json({ totalUsers, monthlySignups: getMonthlySignups(6) });
});

app.get('/api/admin/monthly-signups', (req, res) => {
  res.json(getMonthlySignups(parseInt(req.query.months) || 6));
});

function getMonthlySignups(months) {
  const now = new Date();
  const counts = {};
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    counts[d.toLocaleString('en-US', { month: 'short' })] = 0;
  }
  const cutoff = new Date(now.getFullYear(), now.getMonth() - months + 1, 1).getTime();
  db.prepare('SELECT created_at FROM users WHERE created_at >= ?').all(cutoff).forEach(u => {
    const m = new Date(u.created_at).toLocaleString('en-US', { month: 'short' });
    if (counts[m] !== undefined) counts[m]++;
  });
  return Object.entries(counts).map(([month, signups]) => ({ month, signups }));
}

// ─── Admin Users ───
function adminUserMap(row) {
  return { id: row.uid, name: row.name, email: row.email, status: row.role, joinDate: String(row.created_at), age: row.age };
}

app.get('/api/admin/users/search', (req, res) => {
  const term = (req.query.term || '').toLowerCase();
  const users = db.prepare('SELECT * FROM users').all()
    .filter(u => (u.name || '').toLowerCase().includes(term) || (u.email || '').toLowerCase().includes(term))
    .map(adminUserMap);
  res.json(users);
});

app.get('/api/admin/users', (_, res) => {
  res.json(db.prepare('SELECT * FROM users').all().map(adminUserMap));
});

app.delete('/api/admin/users/:uid', (req, res) => {
  db.prepare('DELETE FROM users WHERE uid = ?').run(req.params.uid);
  res.json({ status: 'success', message: 'User deleted successfully' });
});

app.put('/api/admin/users/:uid/toggle-status', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE uid = ?').get(req.params.uid);
  if (!row) return res.status(500).json({ status: 'error', message: 'User not found' });
  const newRole = row.role === 'Active' ? 'Inactive' : 'Active';
  db.prepare('UPDATE users SET role = ? WHERE uid = ?').run(newRole, req.params.uid);
  res.json({ status: 'success', newStatus: newRole });
});

app.put('/api/admin/users/:uid', (req, res) => {
  const b = req.body;
  const row = db.prepare('SELECT * FROM users WHERE uid = ?').get(req.params.uid);
  if (!row) return res.status(500).json({ status: 'error', message: 'User not found' });
  db.prepare('UPDATE users SET name=COALESCE(?,name), email=COALESCE(?,email), age=COALESCE(?,age), role=COALESCE(?,role) WHERE uid=?')
    .run(b.name, b.email, b.age != null ? String(b.age) : null, b.status, req.params.uid);
  res.json({ status: 'success', user: adminUserMap(db.prepare('SELECT * FROM users WHERE uid = ?').get(req.params.uid)) });
});

app.post('/api/admin/users/delete-by-details', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ status: 'error', message: 'Both name and email are required' });
  const row = db.prepare('SELECT * FROM users WHERE LOWER(name)=LOWER(?) AND LOWER(email)=LOWER(?)').get(name, email);
  if (!row) return res.status(404).json({ status: 'error', message: 'No user found with that name and email combination' });
  db.prepare('DELETE FROM users WHERE uid = ?').run(row.uid);
  res.json({ status: 'success', message: 'User deleted successfully', deletedUser: adminUserMap(row) });
});

app.listen(PORT, () => {
  console.log(`Explore Pakistan API running on http://localhost:${PORT}`);
});
