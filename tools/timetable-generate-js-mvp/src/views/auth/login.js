// Login page - shadcn style
import { layout } from '../components/layout.js';
import { escapeHtml as e } from '../utils/helpers.js';

export function loginPage(error = null) {
  const content = `
    <div style="max-width: 400px; margin: 4rem auto;">
      <div class="card">
        <div style="text-align: center; margin-bottom: 2rem;">
          <div class="logo" style="width: 48px; height: 48px; font-size: 24px; margin: 0 auto 1rem;">📺</div>
          <h2 class="card-title" style="margin-bottom: 0.5rem;">Welcome Back</h2>
          <p class="card-description">Enter your credentials to access TV Planner</p>
        </div>

        ${error ? `<div class="alert alert-error">${e(error)}</div>` : ''}

        <form method="POST" action="/login">
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" placeholder="admin@qaztv.local" required autofocus>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" placeholder="Enter your password" required>
          </div>

          <button type="submit" style="width: 100%;">Sign In</button>
        </form>

        <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid hsl(var(--border));">
          <p class="text-sm" style="text-align: center; margin-bottom: 0.5rem;"><strong>Default Credentials</strong></p>
          <div class="text-sm" style="text-align: center;">
            <p>Email: <code>admin@qaztv.local</code></p>
            <p>Password: <code>admin123</code></p>
          </div>
        </div>
      </div>
    </div>
  `;

  return layout('Sign In', content, null, 'login');
}
