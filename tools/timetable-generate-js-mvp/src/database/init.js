// Database initialization
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { SCHEMA, SEED_DATA } from './schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = join(__dirname, '../../data');
const DB_PATH = join(DATA_DIR, 'data.sqlite');

/**
 * Initialize database with schema
 * @returns {Database.Database}
 */
export function initDatabase() {
  // Ensure data directory exists
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new Database(DB_PATH);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');

  // Execute schema
  db.exec(SCHEMA);

  // Seed initial data
  db.exec(SEED_DATA);

  console.log(`Database initialized at: ${DB_PATH}`);

  return db;
}

/**
 * Get database connection
 * @returns {Database.Database}
 */
export function getDb() {
  if (!existsSync(DB_PATH)) {
    return initDatabase();
  }

  const db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');
  return db;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initDatabase();
  console.log('Database initialization complete!');
  process.exit(0);
}
