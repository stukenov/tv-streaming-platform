// Pure database query functions (no ORM)

// ========== USERS ==========

export function getUserByEmail(db, email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

export function getUserById(db, id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

export function createUser(db, { email, passHash, role = 'Editor' }) {
  const stmt = db.prepare('INSERT INTO users (email, pass_hash, role) VALUES (?, ?, ?)');
  const result = stmt.run(email, passHash, role);
  return result.lastInsertRowid;
}

// ========== CHANNELS ==========

export function getAllChannels(db) {
  return db.prepare('SELECT * FROM channels ORDER BY name').all();
}

export function getChannelById(db, id) {
  return db.prepare('SELECT * FROM channels WHERE id = ?').get(id);
}

export function createChannel(db, { name, timezone = 'Asia/Almaty', defaultMode = 'random' }) {
  const stmt = db.prepare('INSERT INTO channels (name, timezone, default_mode) VALUES (?, ?, ?)');
  const result = stmt.run(name, timezone, defaultMode);
  return result.lastInsertRowid;
}

export function updateChannel(db, id, { name, timezone, defaultMode }) {
  const stmt = db.prepare('UPDATE channels SET name = ?, timezone = ?, default_mode = ? WHERE id = ?');
  stmt.run(name, timezone, defaultMode, id);
}

export function deleteChannel(db, id) {
  db.prepare('DELETE FROM channels WHERE id = ?').run(id);
}

// ========== DAYPARTS ==========

export function getDaypartsByChannel(db, channelId) {
  return db.prepare('SELECT * FROM dayparts WHERE channel_id = ? ORDER BY start').all(channelId);
}

export function createDaypart(db, { channelId, start, end, mode, rulesJson }) {
  const stmt = db.prepare('INSERT INTO dayparts (channel_id, start, end, mode, rules_json) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(channelId, start, end, mode, rulesJson);
  return result.lastInsertRowid;
}

export function updateDaypart(db, id, { start, end, mode, rulesJson }) {
  const stmt = db.prepare('UPDATE dayparts SET start = ?, end = ?, mode = ?, rules_json = ? WHERE id = ?');
  stmt.run(start, end, mode, rulesJson, id);
}

export function deleteDaypart(db, id) {
  db.prepare('DELETE FROM dayparts WHERE id = ?').run(id);
}

export function deleteAllDaypartsByChannel(db, channelId) {
  db.prepare('DELETE FROM dayparts WHERE channel_id = ?').run(channelId);
}

// ========== ASSETS ==========

export function getAllAssets(db, limit = 100, offset = 0) {
  return db.prepare('SELECT * FROM assets ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
}

export function getAssetById(db, id) {
  return db.prepare('SELECT * FROM assets WHERE id = ?').get(id);
}

export function getAssetByPath(db, path) {
  return db.prepare('SELECT * FROM assets WHERE path = ?').get(path);
}

export function createAsset(db, asset) {
  const stmt = db.prepare(`
    INSERT INTO assets (path, kind, title, series, season, episode, duration_ms, language, rating, tags_json, rights_start, rights_end, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    asset.path,
    asset.kind,
    asset.title,
    asset.series || null,
    asset.season || null,
    asset.episode || null,
    asset.duration_ms,
    asset.language || null,
    asset.rating || null,
    asset.tags_json || '[]',
    asset.rights_start || null,
    asset.rights_end || null,
    asset.status || 'active'
  );
  return result.lastInsertRowid;
}

export function updateAsset(db, id, asset) {
  const stmt = db.prepare(`
    UPDATE assets SET
      kind = ?, title = ?, series = ?, season = ?, episode = ?, duration_ms = ?,
      language = ?, rating = ?, tags_json = ?, rights_start = ?, rights_end = ?,
      status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  stmt.run(
    asset.kind,
    asset.title,
    asset.series || null,
    asset.season || null,
    asset.episode || null,
    asset.duration_ms,
    asset.language || null,
    asset.rating || null,
    asset.tags_json || '[]',
    asset.rights_start || null,
    asset.rights_end || null,
    asset.status || 'active',
    id
  );
}

export function upsertAsset(db, asset) {
  const existing = getAssetByPath(db, asset.path);
  if (existing) {
    updateAsset(db, existing.id, asset);
    return existing.id;
  } else {
    return createAsset(db, asset);
  }
}

/**
 * Find assets by filters for random planning
 */
export function findAssetsByFilters(db, filters, channelId, noRepeatHours) {
  let sql = 'SELECT * FROM assets WHERE status = "active"';
  const params = [];

  // Kind filter
  if (filters.kind && filters.kind.length > 0) {
    sql += ` AND kind IN (${filters.kind.map(() => '?').join(',')})`;
    params.push(...filters.kind);
  }

  // Language filter
  if (filters.language && filters.language.length > 0) {
    sql += ` AND language IN (${filters.language.map(() => '?').join(',')})`;
    params.push(...filters.language);
  }

  // Rating filter
  if (filters.rating && filters.rating.length > 0) {
    sql += ` AND rating IN (${filters.rating.map(() => '?').join(',')})`;
    params.push(...filters.rating);
  }

  // Tags filter (JSON contains)
  if (filters.tags && filters.tags.length > 0) {
    const tagConditions = filters.tags.map(() => 'tags_json LIKE ?').join(' OR ');
    sql += ` AND (${tagConditions})`;
    params.push(...filters.tags.map(tag => `%"${tag}"%`));
  }

  // Exclude recently played (noRepeatHours)
  if (noRepeatHours > 0) {
    sql += ` AND id NOT IN (
      SELECT asset_id FROM schedules
      WHERE channel_id = ? AND datetime(starts_at) > datetime('now', '-${noRepeatHours} hours')
    )`;
    params.push(channelId);
  }

  return db.prepare(sql).all(...params);
}

/**
 * Get series episodes by name
 */
export function getSeriesEpisodes(db, seriesName, season = null, episode = null) {
  let sql = 'SELECT * FROM assets WHERE series = ? AND status = "active"';
  const params = [seriesName];

  if (season !== null) {
    sql += ' AND season = ?';
    params.push(season);
  }

  if (episode !== null) {
    sql += ' AND episode = ?';
    params.push(episode);
  }

  sql += ' ORDER BY season ASC, episode ASC';

  return db.prepare(sql).all(...params);
}

export function getNextEpisode(db, seriesName, currentSeason, currentEpisode) {
  const sql = `
    SELECT * FROM assets
    WHERE series = ? AND status = "active"
      AND (season > ? OR (season = ? AND episode > ?))
    ORDER BY season ASC, episode ASC
    LIMIT 1
  `;
  return db.prepare(sql).get(seriesName, currentSeason, currentSeason, currentEpisode);
}

export function getFirstEpisode(db, seriesName) {
  const sql = 'SELECT * FROM assets WHERE series = ? AND status = "active" ORDER BY season ASC, episode ASC LIMIT 1';
  return db.prepare(sql).get(seriesName);
}

// ========== SERIES STATE ==========

export function getSeriesState(db, channelId, seriesName) {
  return db.prepare('SELECT * FROM series_state WHERE channel_id = ? AND series = ?').get(channelId, seriesName);
}

export function createSeriesState(db, channelId, seriesName, nextSeason = 1, nextEpisode = 1) {
  const stmt = db.prepare('INSERT INTO series_state (channel_id, series, next_season, next_episode) VALUES (?, ?, ?, ?)');
  const result = stmt.run(channelId, seriesName, nextSeason, nextEpisode);
  return result.lastInsertRowid;
}

export function updateSeriesState(db, channelId, seriesName, nextSeason, nextEpisode) {
  const stmt = db.prepare('UPDATE series_state SET next_season = ?, next_episode = ?, last_updated = CURRENT_TIMESTAMP WHERE channel_id = ? AND series = ?');
  stmt.run(nextSeason, nextEpisode, channelId, seriesName);
}

export function upsertSeriesState(db, channelId, seriesName, nextSeason, nextEpisode) {
  const existing = getSeriesState(db, channelId, seriesName);
  if (existing) {
    updateSeriesState(db, channelId, seriesName, nextSeason, nextEpisode);
  } else {
    createSeriesState(db, channelId, seriesName, nextSeason, nextEpisode);
  }
}

// ========== SCHEDULES ==========

export function getSchedulesByChannelAndDate(db, channelId, date) {
  const sql = `
    SELECT s.*, a.title, a.kind, a.series, a.season, a.episode, a.duration_ms
    FROM schedules s
    JOIN assets a ON s.asset_id = a.id
    WHERE s.channel_id = ? AND date(s.starts_at) = date(?)
    ORDER BY s.starts_at
  `;
  return db.prepare(sql).all(channelId, date);
}

export function getScheduleById(db, id) {
  return db.prepare('SELECT * FROM schedules WHERE id = ?').get(id);
}

export function createSchedule(db, schedule) {
  const stmt = db.prepare(`
    INSERT INTO schedules (channel_id, starts_at, ends_at, asset_id, version, status, flags_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    schedule.channel_id,
    schedule.starts_at,
    schedule.ends_at,
    schedule.asset_id,
    schedule.version || 1,
    schedule.status || 'draft',
    schedule.flags_json || '{}'
  );
  return result.lastInsertRowid;
}

export function updateScheduleAsset(db, scheduleId, newAssetId) {
  const stmt = db.prepare('UPDATE schedules SET asset_id = ? WHERE id = ?');
  stmt.run(newAssetId, scheduleId);
}

export function deleteSchedulesByChannelAndDate(db, channelId, date) {
  const sql = 'DELETE FROM schedules WHERE channel_id = ? AND date(starts_at) = date(?)';
  db.prepare(sql).run(channelId, date);
}

export function bulkCreateSchedules(db, schedules) {
  const stmt = db.prepare(`
    INSERT INTO schedules (channel_id, starts_at, ends_at, asset_id, version, status, flags_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((items) => {
    for (const schedule of items) {
      stmt.run(
        schedule.channel_id,
        schedule.starts_at,
        schedule.ends_at,
        schedule.asset_id,
        schedule.version || 1,
        schedule.status || 'draft',
        schedule.flags_json || '{}'
      );
    }
  });

  insertMany(schedules);
}

// ========== MANUAL OVERRIDES ==========

export function createManualOverride(db, { scheduleId, reason, authorId }) {
  const stmt = db.prepare('INSERT INTO manual_overrides (schedule_id, reason, author_id) VALUES (?, ?, ?)');
  const result = stmt.run(scheduleId, reason, authorId);
  return result.lastInsertRowid;
}

export function getOverridesBySchedule(db, scheduleId) {
  return db.prepare('SELECT * FROM manual_overrides WHERE schedule_id = ? ORDER BY created_at DESC').all(scheduleId);
}
