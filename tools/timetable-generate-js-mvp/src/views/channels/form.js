// Channel form - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e } from '../utils/helpers.js';

export function channelFormPage(channel = null, user) {
  const isEdit = !!channel;

  const content = `
    <div class="card">
      <h2 class="card-title">${isEdit ? 'Edit' : 'Create'} Channel</h2>
      <p class="card-description">${isEdit ? 'Update channel settings' : 'Add a new broadcast channel'}</p>

      <form method="POST" action="${isEdit ? `/channels/${channel.id}/update` : '/channels/create'}" style="margin-top:2rem">
        <div class="grid grid-cols-2">
          <div class="form-group">
            <label>Channel Name</label>
            <input type="text" name="name" value="${isEdit ? e(channel.name) : ''}" placeholder="e.g., QazTV Main" required>
          </div>
          <div class="form-group">
            <label>Timezone</label>
            <input type="text" name="timezone" value="${isEdit ? e(channel.timezone) : 'Asia/Almaty'}" placeholder="e.g., Asia/Almaty" required>
          </div>
        </div>

        <div class="form-group">
          <label>Default Planning Mode</label>
          <select name="default_mode" required>
            <option value="random" ${isEdit && channel.default_mode === 'random' ? 'selected' : ''}>Random</option>
            <option value="series" ${isEdit && channel.default_mode === 'series' ? 'selected' : ''}>Series</option>
            <option value="hybrid" ${isEdit && channel.default_mode === 'hybrid' ? 'selected' : ''}>Hybrid</option>
          </select>
        </div>

        <div class="flex gap-2">
          <button type="submit">${isEdit ? 'Update' : 'Create'}</button>
          <a href="/channels" class="btn btn-outline">Cancel</a>
        </div>
      </form>
    </div>
  `;

  return layout(isEdit ? 'Edit Channel' : 'New Channel', content, user, 'channels');
}
