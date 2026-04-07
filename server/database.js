const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, 'buyLocal.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    user_type TEXT NOT NULL,           -- Added: 'customer' or 'producer'
    loyalty_points INTEGER DEFAULT 0,  -- Added: for your rewards system 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    producer_id INTEGER,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    stock_level INTEGER NOT NULL,
    FOREIGN KEY (producer_id) REFERENCES users(id)
  );
`);
console.log('Database initialized with roles and products');
module.exports = db;

