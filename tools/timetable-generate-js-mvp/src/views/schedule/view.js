// Schedule view - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e, formatTime, formatDuration } from '../utils/helpers.js';

export function schedulePage(channel, date, schedules, allAssets, user) {
  const content = `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h2 class="card-title">Schedule: ${e(channel.name)}</h2>
        <p class="card-description">${date} | ${schedules.length} items</p>
      </div>
      <div class="flex gap-2">
        <a href="/" class="btn btn-outline">Back</a>
        ${schedules.length > 0 ? `<a href="/export?channel_id=${channel.id}&date=${date}" class="btn">Export</a>` : ''}
      </div>
    </div>

    ${schedules.length === 0 ? `
      <div class="card">
        <div class="alert alert-warning">No schedule for this date.</div>
        <h3 class="font-semibold mb-4">Generate Schedule</h3>
        <form method="POST" action="/schedule/plan">
          <input type="hidden" name="channel_id" value="${channel.id}">
          <input type="hidden" name="date" value="${date}">
          <div class="form-group">
            <label>Days</label>
            <input type="number" name="horizon_days" value="1" min="1" max="30">
          </div>
          <button type="submit">Generate</button>
        </form>
      </div>
    ` : `
      <div class="card">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Title</th>
                <th>Type</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${schedules.map(s => `
                <tr>
                  <td><strong>${formatTime(s.starts_at)}</strong></td>
                  <td>${e(s.title)}${s.series ? `<br><span class="text-sm">${e(s.series)} S${String(s.season).padStart(2,'0')}E${String(s.episode).padStart(2,'0')}</span>` : ''}</td>
                  <td><span class="badge badge-outline">${e(s.kind)}</span></td>
                  <td><code>${formatDuration(s.duration_ms)}</code></td>
                  <td>
                    <form method="POST" action="/schedule/override" style="display:flex;gap:0.5rem;align-items:center">
                      <input type="hidden" name="schedule_id" value="${s.id}">
                      <select name="new_asset_id" style="width:200px;padding:0.25rem" required>
                        <option value="">Replace...</option>
                        ${allAssets.slice(0, 50).map(a => `<option value="${a.id}">${e(a.title)}</option>`).join('')}
                      </select>
                      <input type="text" name="reason" placeholder="Reason" style="width:150px;padding:0.25rem">
                      <button type="submit" class="btn btn-sm">Replace</button>
                    </form>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;

  return layout('Schedule', content, user, 'schedule');
}
