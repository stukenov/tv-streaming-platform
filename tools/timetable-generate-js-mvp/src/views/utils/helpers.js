// View helper functions

/**
 * Escape HTML
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Format date for input
 * @param {Date|string} date
 * @returns {string} YYYY-MM-DD
 */
export function formatDateInput(date = new Date()) {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

/**
 * Format time HH:MM:SS
 * @param {Date|string} date
 * @returns {string}
 */
export function formatTime(date) {
  const d = new Date(date);
  return d.toTimeString().split(' ')[0];
}

/**
 * Format duration from ms
 * @param {number} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Pluralize word
 * @param {number} count
 * @param {string} singular
 * @param {string} plural
 * @returns {string}
 */
export function pluralize(count, singular, plural = null) {
  if (count === 1) return singular;
  return plural || `${singular}s`;
}
