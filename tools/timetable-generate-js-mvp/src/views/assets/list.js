// Assets list - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e, formatDuration } from '../utils/helpers.js';

export function assetsPage(assets, total, user, message = null) {
  const content = `
    <div>
      <h2 class="card-title">Media Library</h2>
      <p class="card-description">Total assets: ${total}</p>
    </div>

    ${message ? `<div class="alert ${message.includes('failed') ? 'alert-error' : 'alert-success'}">${e(message)}</div>` : ''}

    <div class="card">
      <h3 class="font-semibold mb-4">Import Media</h3>
      <form method="POST" action="/assets/ingest">
        <div class="flex gap-2">
          <div class="form-group" style="flex:1;margin:0">
            <label>Source Path</label>
            <input type="text" name="source_path" placeholder="C:/media/videos" required>
          </div>
          <div style="display:flex;align-items:end">
            <button type="submit">Import</button>
          </div>
        </div>
      </form>
    </div>

    ${assets.length > 0 ? `
      <div class="card">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Series</th>
                <th>Duration</th>
                <th>Language</th>
              </tr>
            </thead>
            <tbody>
              ${assets.map(a => `
                <tr>
                  <td><strong>${e(a.title)}</strong></td>
                  <td><span class="badge badge-outline">${e(a.kind)}</span></td>
                  <td class="text-sm">${a.series ? `${e(a.series)} S${String(a.season || 0).padStart(2, '0')}E${String(a.episode || 0).padStart(2, '0')}` : '—'}</td>
                  <td><code>${formatDuration(a.duration_ms)}</code></td>
                  <td class="text-sm">${a.language ? e(a.language).toUpperCase() : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="alert alert-info">No assets in library. Import media files above.</div>
      </div>
    `}
  `;

  return layout('Media Library', content, user, 'assets');
}
