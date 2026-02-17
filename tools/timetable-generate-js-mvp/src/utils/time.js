// Time utility functions (no classes, pure functions)

/**
 * Parse HH:MM string to {h, m}
 * @param {string} t - Time string like "08:30"
 * @returns {{h: number, m: number}}
 */
export function parseHM(t) {
  const [h, m] = t.split(':').map(Number);
  return { h: h || 0, m: m || 0 };
}

/**
 * Add milliseconds to timestamp
 * @param {string|Date} ts - Timestamp
 * @param {number} ms - Milliseconds to add
 * @returns {Date}
 */
export function addMs(ts, ms) {
  return new Date(new Date(ts).getTime() + ms);
}

/**
 * Format date to ISO string
 * @param {Date|string} ts - Timestamp
 * @returns {string}
 */
export function fmt(ts) {
  return new Date(ts).toISOString();
}

/**
 * Convert date + time string to DateTime in timezone
 * @param {string} date - YYYY-MM-DD
 * @param {string} time - HH:MM
 * @param {string} tz - Timezone (e.g., 'Asia/Almaty')
 * @returns {Date}
 */
export function toDateTime(date, time, tz = 'Asia/Almaty') {
  const { h, m } = parseHM(time);
  const dateStr = `${date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;

  // Simple implementation without timezone library
  // For MVP, assume server is in correct timezone or use UTC
  return new Date(dateStr);
}

/**
 * Get date string YYYY-MM-DD
 * @param {Date|string} ts - Timestamp
 * @returns {string}
 */
export function getDateStr(ts) {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get time string HH:MM:SS
 * @param {Date|string} ts - Timestamp
 * @returns {string}
 */
export function getTimeStr(ts) {
  const d = new Date(ts);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * Parse date range for schedule
 * @param {string} date - YYYY-MM-DD
 * @returns {{start: Date, end: Date}}
 */
export function getDayRange(date) {
  const start = new Date(`${date}T00:00:00`);
  const end = new Date(`${date}T23:59:59.999`);
  return { start, end };
}

/**
 * Calculate duration in milliseconds between two timestamps
 * @param {string|Date} start
 * @param {string|Date} end
 * @returns {number}
 */
export function durationMs(start, end) {
  return new Date(end).getTime() - new Date(start).getTime();
}

/**
 * Format duration from ms to HH:MM:SS
 * @param {number} ms - Duration in milliseconds
 * @returns {string}
 */
export function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
