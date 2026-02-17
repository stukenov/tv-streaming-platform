// Channels list - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e } from '../utils/helpers.js';

export function channelsPage(channels, user) {
  const content = `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h2 class="card-title">Channels</h2>
        <p class="card-description">Manage broadcast channels and configurations</p>
      </div>
      <a href="/channels/new" class="btn">Add Channel</a>
    </div>

    ${channels.length === 0 ? `
      <div class="card">
        <div class="alert alert-info">
          No channels yet. Create your first channel to start scheduling.
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Channel</th>
                <th>Timezone</th>
                <th>Mode</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${channels.map(ch => `
                <tr>
                  <td><strong>${e(ch.name)}</strong></td>
                  <td class="text-sm">${e(ch.timezone)}</td>
                  <td><span class="badge badge-secondary">${e(ch.default_mode)}</span></td>
                  <td>
                    <div class="flex gap-2">
                      <a href="/channels/${ch.id}" class="btn btn-outline btn-sm">Edit</a>
                      <a href="/channels/${ch.id}/dayparts" class="btn btn-outline btn-sm">Dayparts</a>
                      <a href="/schedule?channel_id=${ch.id}&date=${new Date().toISOString().split('T')[0]}" class="btn btn-sm">Schedule</a>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;

  return layout('Channels', content, user, 'channels');
}
