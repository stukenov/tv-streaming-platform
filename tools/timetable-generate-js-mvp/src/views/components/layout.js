// Minimal typography-first layout
import { escapeHtml as e } from '../utils/helpers.js';

export function layout(title, content, user = null, activePage = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — TV Planner</title>
  <link rel="preconnect" href="https://rsms.me/">
  <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body>
  <header>
    <div class="container">
      <div class="header-content">
        <a href="/" class="header-brand">TV Planner</a>
        ${user ? `
        <div class="user-section">
          <span>${e(user.email)}</span>
          <a href="/logout">Logout</a>
        </div>
        ` : ''}
      </div>
    </div>
  </header>

  ${user ? `
  <nav>
    <div class="container">
      <ul class="nav-list">
        <li><a href="/" class="${activePage === 'home' ? 'active' : ''}">Home</a></li>
        <li><a href="/channels" class="${activePage === 'channels' ? 'active' : ''}">Channels</a></li>
        <li><a href="/assets" class="${activePage === 'assets' ? 'active' : ''}">Media</a></li>
        <li><a href="/schedule" class="${activePage === 'schedule' ? 'active' : ''}">Schedule</a></li>
        <li><a href="/export" class="${activePage === 'export' ? 'active' : ''}">Export</a></li>
      </ul>
    </div>
  </nav>
  ` : ''}

  <main>
    <div class="container">
      ${content}
    </div>
  </main>

  <footer>
    <div class="container">
      <div class="footer-content">
        TV Planner — ${new Date().getFullYear()}
      </div>
    </div>
  </footer>

  <script src="/js/app.js"></script>
</body>
</html>`;
}
