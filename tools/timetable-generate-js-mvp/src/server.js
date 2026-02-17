// Main Express server
import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getDb } from './database/init.js';
import { requireAuth } from './utils/auth.js';
import { createRoutes } from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'tv-planner-secret-change-in-production';

// Initialize database
console.log('Initializing database...');
const db = getDb();

// Create Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static files (CSS, JS, images)
app.use(express.static(join(__dirname, '../public')));

// Session management
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    httpOnly: true,
    secure: false, // Set to true if using HTTPS
  }
}));

// Create routes
const routes = createRoutes(db);

// Mount all routes (auth is handled inside routes)
app.use('/', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).send(`
    <html>
    <head><title>404 Not Found</title></head>
    <body style="font-family: sans-serif; padding: 50px; text-align: center;">
      <h1>404 - Page Not Found</h1>
      <p><a href="/">Go to Home</a></p>
    </body>
    </html>
  `);
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).send(`
    <html>
    <head><title>Error</title></head>
    <body style="font-family: sans-serif; padding: 50px; text-align: center;">
      <h1>500 - Internal Server Error</h1>
      <p>${err.message}</p>
      <p><a href="/">Go to Home</a></p>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`
========================================
TV Planner Server Started
========================================
URL: http://localhost:${PORT}
Environment: ${process.env.NODE_ENV || 'development'}

Default Login:
  Email: admin@qaztv.local
  Password: admin123

========================================
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  db.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  db.close();
  process.exit(0);
});
