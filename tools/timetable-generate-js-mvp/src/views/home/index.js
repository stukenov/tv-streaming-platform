// Home page - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e, formatDateInput } from '../utils/helpers.js';

export function homePage(channels, user) {
  const today = formatDateInput();

  const content = `
    <div class="card">
      <h2 class="card-title">TV Schedule Planner</h2>
      <p class="card-description">Manage broadcast schedules, configure channels, and export program guides</p>
    </div>

    <div class="grid grid-cols-2">
      <div class="card">
        <h3 class="font-semibold mb-4">View Schedule</h3>
        <form method="GET" action="/schedule">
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
          <button type="submit" class="btn-outline" style="width:100%">View</button>
        </form>
      </div>

      <div class="card">
        <h3 class="font-semibold mb-4">Generate Schedule</h3>
        <form method="POST" action="/schedule/plan">
          <div class="form-group">
            <label>Channel</label>
            <select name="channel_id" required>
              <option value="">Select channel...</option>
              ${channels.map(ch => `<option value="${ch.id}">${e(ch.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Start Date</label>
            <input type="date" name="date" value="${today}" required>
          </div>
          <div class="form-group">
            <label>Days</label>
            <input type="number" name="horizon_days" value="1" min="1" max="30" required>
          </div>
          <button type="submit" style="width:100%">Generate</button>
        </form>
      </div>
    </div>

    ${channels.length === 0 ? `
    <div class="alert alert-warning">
      No channels configured. <a href="/channels/new" style="text-decoration:underline">Create your first channel</a> to begin.
    </div>
    ` : ''}
  `;

  return layout('Home', content, user, 'home');
}
