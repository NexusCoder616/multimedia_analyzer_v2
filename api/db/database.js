let db;
try {
  const Database = require('better-sqlite3');
  const path = require('path');
  const fs = require('fs-extra');
  const os = require('os');
  require('dotenv').config();

  const isProduction = process.env.NODE_ENV === 'production';
  const baseDir = isProduction ? os.tmpdir() : process.cwd();
  const dbPath = path.resolve(baseDir, process.env.DB_URL || './db/analysis.sqlite');

  // Ensure directory exists
  fs.ensureDirSync(path.dirname(dbPath));

  db = new Database(dbPath);

  // Initialize tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS analysis_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      media_type TEXT,
      format TEXT,
      original_size TEXT,
      compressed_size TEXT,
      quality INTEGER,
      compression_type TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      status TEXT,
      type TEXT,
      progress INTEGER DEFAULT 0,
      result JSON,
      error TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log("✅ Database initialized successfully");
} catch (err) {
  console.error("❌ Database initialization failed. Using in-memory mock.", err);
  // Simple mock for better-sqlite3 interface
  db = {
    prepare: () => ({
      run: () => ({ lastInsertRowid: 0 }),
      all: () => [],
      get: () => null
    }),
    exec: () => {}
  };
}

module.exports = db;
