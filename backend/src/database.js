const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dataDir = process.env.DB_PATH
  ? path.dirname(process.env.DB_PATH)
  : path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const databaseFile = process.env.DB_PATH || path.join(dataDir, 'explore-pakistan.db');
const db = new DatabaseSync(databaseFile);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    uid TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    age TEXT,
    role TEXT NOT NULL DEFAULT 'user',
    created_at INTEGER NOT NULL,
    quiz_completed INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS destinations (
    id TEXT PRIMARY KEY,
    name TEXT,
    region TEXT,
    description TEXT,
    price_per_day REAL DEFAULT 0,
    rating REAL DEFAULT 0,
    image TEXT,
    tags TEXT DEFAULT '[]',
    activities TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS budget_calculations (
    calculator_id TEXT PRIMARY KEY,
    user_id TEXT,
    destination_ids TEXT DEFAULT '[]',
    total_budget REAL DEFAULT 0,
    daily_allowance REAL DEFAULT 0,
    trip_duration_days INTEGER DEFAULT 0,
    accommodation_cost REAL DEFAULT 0,
    transport_cost REAL DEFAULT 0,
    activity_costs REAL DEFAULT 0,
    notes TEXT,
    rating INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS travel_histories (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    destination TEXT,
    destination_ids TEXT DEFAULT '[]',
    start_date INTEGER,
    end_date INTEGER,
    duration_days INTEGER DEFAULT 0,
    trip_duration_days INTEGER DEFAULT 0,
    subtotal REAL DEFAULT 0,
    highlights TEXT DEFAULT '[]',
    rating INTEGER DEFAULT 0,
    image_urls TEXT DEFAULT '[]',
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    image_url TEXT,
    region TEXT,
    featured INTEGER DEFAULT 0,
    interests TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS user_interest_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    quiz_answers_json TEXT,
    interests_json TEXT,
    completed_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS user_recommendation_history (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    recommendation_id INTEGER,
    name TEXT,
    description TEXT,
    region TEXT,
    image_url TEXT,
    matched_interests TEXT DEFAULT '[]',
    created_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS safety_data (
    id TEXT PRIMARY KEY,
    json_data TEXT
  );

  CREATE TABLE IF NOT EXISTS souvenirs (
    souvenir_name TEXT PRIMARY KEY,
    description TEXT,
    location TEXT,
    estimated_price REAL DEFAULT 0,
    province TEXT,
    tags TEXT DEFAULT '[]'
  );
`);

function parseJson(val, fallback = []) {
  if (!val) return fallback;
  try { return JSON.parse(val); } catch { return fallback; }
}

function userRow(row) {
  if (!row) return null;
  return {
    uid: row.uid,
    email: row.email,
    name: row.name,
    age: row.age,
    role: row.role,
    createdAt: row.created_at,
    quizCompleted: !!row.quiz_completed,
  };
}

function destinationRow(row) {
  return {
    id: row.id,
    name: row.name,
    region: row.region,
    description: row.description,
    pricePerDay: row.price_per_day,
    rating: row.rating,
    image: row.image,
    tags: parseJson(row.tags),
    activities: parseJson(row.activities),
  };
}

function budgetRow(row) {
  return {
    calculatorId: row.calculator_id,
    userId: row.user_id,
    destinationIds: parseJson(row.destination_ids),
    totalBudget: row.total_budget,
    dailyAllowance: row.daily_allowance,
    tripDurationDays: row.trip_duration_days,
    accommodationCost: row.accommodation_cost,
    transportCost: row.transport_cost,
    activityCosts: row.activity_costs,
    notes: row.notes,
    rating: row.rating,
  };
}

function travelRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    destination: row.destination,
    destinationIds: parseJson(row.destination_ids),
    startDate: row.start_date ? new Date(row.start_date).toISOString() : null,
    endDate: row.end_date ? new Date(row.end_date).toISOString() : null,
    durationDays: row.duration_days,
    tripDurationDays: row.trip_duration_days,
    subtotal: row.subtotal,
    highlights: parseJson(row.highlights),
    rating: row.rating,
    imageUrls: parseJson(row.image_urls),
    notes: row.notes,
  };
}

function recommendationRow(row, extras = {}) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    region: row.region,
    featured: !!row.featured,
    interests: parseJson(row.interests),
    ...extras,
  };
}

function souvenirRow(row) {
  return {
    souvenirName: row.souvenir_name,
    description: row.description,
    location: row.location,
    estimatedPrice: row.estimated_price,
    province: row.province,
    tags: parseJson(row.tags),
  };
}

function calcTotal(b) {
  return (b.dailyAllowance * b.tripDurationDays) + b.accommodationCost + b.transportCost + b.activityCosts;
}

module.exports = { db, parseJson, userRow, destinationRow, budgetRow, travelRow, recommendationRow, souvenirRow, calcTotal };
