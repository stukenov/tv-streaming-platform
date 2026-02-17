// Export page - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e, formatDateInput } from '../utils/helpers.js';

export function exportPage(channels, user, message = null, filePath = null) {
  const today = formatDateInput();

  const content = `
    <div>
      <h2 class="card-title">Export Schedule</h2>
      <p class="card-description">Export schedules in various formats</p>
    </div>

    ${message ? `
      <div class="alert ${message.includes('failed') ? 'alert-error' : 'alert-success'}">
        ${e(message)}
        ${filePath ? `<br><code>${e(filePath)}</code>` : ''}
      </div>
    ` : ''}

    <div class="card">
      <form method="POST" action="/export/run">
        <div class="grid grid-cols-3">
          <div class="form-group">
            <label>Channel</label>
            <select name="channel_id" required>
              <option value="">Select channel...</option>
              ${channels.map(ch => `<option value="${ch.id}">${e(ch.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Date</label>
            <input type="date" name="date" value="${today}" required>
          </div>
          <div class="form-group">
            <label>Format</label>
            <select name="format" required>
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="eml">EML</option>
            </select>
          </div>
        </div>
        <button type="submit">Export</button>
      </form>
    </div>

    <div class="card">
      <h3 class="font-semibold mb-4">Formats</h3>
      <div class="grid grid-cols-3">
        <div>
          <strong class="text-sm">JSON</strong>
          <p class="text-sm">Structured data with metadata</p>
        </div>
        <div>
          <strong class="text-sm">CSV</strong>
          <p class="text-sm">Spreadsheet compatible format</p>
        </div>
        <div>
          <strong class="text-sm">EML</strong>
          <p class="text-sm">Email/text format</p>
        </div>
      </div>
    </div>
  `;

  return layout('Export', content, user, 'export');
}
