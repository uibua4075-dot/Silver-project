// db.js — Issue #3: Database Connection Module
// Uses the 'mysql2' package. Install with: npm install mysql2

const mysql = require('mysql2/promise');

// ── Configuration ─────────────────────────────────────────────────────────────
const DB_CONFIG = {
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3306'),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'app_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// ── Connection Pool ───────────────────────────────────────────────────────────
let pool = null;

/**
 * Returns the shared connection pool, creating it on first call.
 */
function getPool() {
  if (!pool) {
    pool = mysql.createPool(DB_CONFIG);
    console.log('[DB] Connection pool created.');
  }
  return pool;
}

/**
 * Tests the database connection.
 * @returns {Promise<boolean>}
 */
async function testConnection() {
  try {
    const conn = await getPool().getConnection();
    await conn.ping();
    conn.release();
    console.log('[DB] Connection successful.');
    return true;
  } catch (err) {
    console.error('[DB] Connection failed:', err.message);
    return false;
  }
}

/**
 * Runs a parameterised query and returns the results.
 * @param {string} sql   - SQL string with ? placeholders
 * @param {any[]}  params - Values for the placeholders
 * @returns {Promise<any[]>}
 */
async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

/**
 * Gracefully closes the pool (call on app shutdown).
 */
async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('[DB] Pool closed.');
  }
}

// ── Schema Bootstrap (run once) ───────────────────────────────────────────────
async function initSchema() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      username     VARCHAR(50)  NOT NULL UNIQUE,
      email        VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      user_id    INT NOT NULL,
      token      VARCHAR(255) NOT NULL UNIQUE,
      expires_at DATETIME NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  console.log('[DB] Schema initialised.');
}

module.exports = { getPool, testConnection, query, closePool, initSchema }; 
