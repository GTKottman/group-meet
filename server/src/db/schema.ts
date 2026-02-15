import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.join(__dirname, '../../data/database.sqlite');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  // Create users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create preferences table
  db.exec(`
    CREATE TABLE IF NOT EXISTS preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, category)
    )
  `);

  // Create tasks table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'todo',
      assigned_to INTEGER,
      created_by INTEGER NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assigned_to) REFERENCES users(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  console.log('Database initialized successfully');
}

export function seedUsers() {
  const users = [
    { name: 'nathaniel', displayName: 'Nathaniel Thomas Hughes', color: '#0d9488' },
    { name: 'reanna', displayName: 'Reanna Lauritsen', color: '#7c3aed' },
    { name: 'salama', displayName: 'Salama I Daudi', color: '#ea580c' },
    { name: 'gerrod', displayName: 'Gerrod Thomas Noordsy', color: '#2563eb' },
  ];

  const defaultPassword = process.env.DEFAULT_PASSWORD || 'groupmeet2026';
  const passwordHash = bcrypt.hashSync(defaultPassword, 10);

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (name, display_name, password_hash, avatar_color)
    VALUES (?, ?, ?, ?)
  `);

  for (const user of users) {
    insertUser.run(user.name, user.displayName, passwordHash, user.color);
  }

  console.log('Users seeded successfully');
}
