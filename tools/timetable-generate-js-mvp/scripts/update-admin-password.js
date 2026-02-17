// Update admin password in database
import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(__dirname, '../data/data.sqlite');

const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');

// New correct hash for 'admin123'
const newHash = '$2a$10$VCpcYw0pW1yBUtK0Rx6bRuFXeB/PyvVLvALH4VG9RF7gkrF1FuHDu';

// Update or insert admin user
const stmt = db.prepare(`
  INSERT INTO users (email, pass_hash, role)
  VALUES ('admin@qaztv.local', ?, 'Admin')
  ON CONFLICT(email) DO UPDATE SET pass_hash = ?
`);

stmt.run(newHash, newHash);

console.log('✓ Admin password updated successfully!');
console.log('Email: admin@qaztv.local');
console.log('Password: admin123');

// Verify
const user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@qaztv.local');
console.log('\nUser in database:', user);

db.close();
