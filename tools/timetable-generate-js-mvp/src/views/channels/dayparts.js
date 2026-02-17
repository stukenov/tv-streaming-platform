// Dayparts configuration - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e } from '../utils/helpers.js';

export function daypartsPage(channel, dayparts, user) {
  const content = `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h2 class="card-title">Dayparts: ${e(channel.name)}</h2>
        <p class="card-description">Configure time blocks and planning strategies</p>
      </div>
      <a href="/channels" class="btn btn-outline">Back</a>
    </div>

    <div class="card">
      <h3 class="font-semibold mb-4">Add Daypart</h3>
      <form method="POST" action="/channels/${channel.id}/dayparts/save">
        <div class="grid grid-cols-3">
          <div class="form-group">
            <label>Start (HH:MM)</label>
            <input type="text" name="start" placeholder="08:00" pattern="[0-9]{2}:[0-9]{2}" required>
          </div>
          <div class="form-group">
            <label>End (HH:MM)</label>
            <input type="text" name="end" placeholder="12:00" pattern="[0-9]{2}:[0-9]{2}" required>
          </div>
          <div class="form-group">
            <label>Mode</label>
            <select name="mode" required>
              <option value="random">Random</option>
              <option value="series">Series</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Rules (JSON)</label>
          <textarea name="rules_json" placeholder='{"filters": {"kind": ["movie"]}, "no_repeat_hours": 48}' required>{}</textarea>
        </div>

        <button type="submit">Add Daypart</button>
      </form>
    </div>

    ${dayparts.length > 0 ? `
      <div class="card">
        <h3 class="font-semibold mb-4">Configured Dayparts</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Time Range</th>
                <th>Mode</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${dayparts.map(dp => `
                <tr>
                  <td><strong>${e(dp.start)} - ${e(dp.end)}</strong></td>
                  <td><span class="badge badge-secondary">${e(dp.mode)}</span></td>
                  <td>
                    <form method="POST" action="/channels/${channel.id}/dayparts/${dp.id}/delete" style="display:inline">
                      <button type="submit" class="btn btn-destructive btn-sm" onclick="return confirm('Delete?')">Delete</button>
                    </form>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : ''}
  `;

  return layout('Dayparts', content, user, 'channels');
}
