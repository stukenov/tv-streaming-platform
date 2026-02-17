// Database schema definition
export const SCHEMA = `
-- users
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  pass_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Editor',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- channels
CREATE TABLE IF NOT EXISTS channels(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  timezone TEXT NOT NULL DEFAULT 'Asia/Almaty',
  default_mode TEXT DEFAULT 'random',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- dayparts: один канал -> много интервалов с json правилами
CREATE TABLE IF NOT EXISTS dayparts(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_id INTEGER NOT NULL,
  start TEXT NOT NULL,
  end TEXT NOT NULL,
  mode TEXT NOT NULL,
  rules_json TEXT NOT NULL DEFAULT '{}',
  FOREIGN KEY(channel_id) REFERENCES channels(id) ON DELETE CASCADE
);

-- assets (медиатека)
CREATE TABLE IF NOT EXISTS assets(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  path TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  series TEXT,
  season INTEGER,
  episode INTEGER,
  duration_ms INTEGER NOT NULL,
  language TEXT,
  rating TEXT,
  tags_json TEXT DEFAULT '[]',
  rights_start TEXT,
  rights_end TEXT,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- series_state: указатель, какая следующая серия
CREATE TABLE IF NOT EXISTS series_state(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_id INTEGER NOT NULL,
  series TEXT NOT NULL,
  next_season INTEGER NOT NULL DEFAULT 1,
  next_episode INTEGER NOT NULL DEFAULT 1,
  last_updated TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(channel_id, series),
  FOREIGN KEY(channel_id) REFERENCES channels(id) ON DELETE CASCADE
);

-- расписание
CREATE TABLE IF NOT EXISTS schedules(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_id INTEGER NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  asset_id INTEGER NOT NULL,
  version INTEGER DEFAULT 1,
  status TEXT DEFAULT 'draft',
  flags_json TEXT DEFAULT '{}',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(channel_id) REFERENCES channels(id) ON DELETE CASCADE,
  FOREIGN KEY(asset_id) REFERENCES assets(id)
);

-- ручные правки
CREATE TABLE IF NOT EXISTS manual_overrides(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  schedule_id INTEGER NOT NULL,
  reason TEXT,
  author_id INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
  FOREIGN KEY(author_id) REFERENCES users(id)
);

-- indexes for performance
CREATE INDEX IF NOT EXISTS idx_assets_series ON assets(series, season, episode);
CREATE INDEX IF NOT EXISTS idx_assets_kind ON assets(kind);
CREATE INDEX IF NOT EXISTS idx_assets_language ON assets(language);
CREATE INDEX IF NOT EXISTS idx_schedules_channel_time ON schedules(channel_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(channel_id, date(starts_at));
CREATE INDEX IF NOT EXISTS idx_dayparts_channel ON dayparts(channel_id);
`;

export const SEED_DATA = `
-- Seed default admin user (password: admin123)
-- Hash generated with: bcrypt.hashSync('admin123', 10)
INSERT OR IGNORE INTO users (email, pass_hash, role)
VALUES ('admin@qaztv.local', '$2a$10$VCpcYw0pW1yBUtK0Rx6bRuFXeB/PyvVLvALH4VG9RF7gkrF1FuHDu', 'Admin');

-- Seed example channel
INSERT OR IGNORE INTO channels (name, timezone, default_mode)
VALUES ('QazTV Main', 'Asia/Almaty', 'hybrid');
`;
