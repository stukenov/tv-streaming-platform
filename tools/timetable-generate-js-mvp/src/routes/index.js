// Express routes
import { Router } from 'express';
import { authenticateUser, requireAuth } from '../utils/auth.js';
import {
  getAllChannels,
  getChannelById,
  createChannel,
  updateChannel,
  getDaypartsByChannel,
  createDaypart,
  deleteDaypart,
  deleteAllDaypartsByChannel,
  getAllAssets,
  getSchedulesByChannelAndDate,
  updateScheduleAsset,
  createManualOverride,
} from '../database/queries.js';
// Import views from new organized structure
import { loginPage } from '../views/auth/login.js';
import { homePage } from '../views/home/index.js';
import { channelsPage } from '../views/channels/list.js';
import { channelFormPage } from '../views/channels/form.js';
import { daypartsPage } from '../views/channels/dayparts.js';
import { assetsPage } from '../views/assets/list.js';
import { schedulePage } from '../views/schedule/view.js';
import { exportPage } from '../views/export/index.js';
import { ingestMediaLibrary } from '../lib/ingest.js';
import { planAndSave, planHorizon } from '../lib/planner.js';
import { exportSchedule } from '../lib/export.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function createRoutes(db) {
  const router = Router();

  // ========== AUTH ==========

  router.get('/login', (req, res) => {
    if (req.session?.userId) {
      return res.redirect('/');
    }
    res.send(loginPage());
  });

  router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = await authenticateUser(db, email, password);

    if (!user) {
      return res.send(loginPage('Invalid email or password'));
    }

    req.session.userId = user.id;
    res.redirect('/');
  });

  router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
  });

  // ========== PROTECTED ROUTES (require authentication) ==========
  // All routes below this line require authentication
  router.use(requireAuth(db));

  // ========== HOME ==========

  router.get('/', (req, res) => {
    const channels = getAllChannels(db);
    res.send(homePage(channels, req.user));
  });

  // ========== CHANNELS ==========

  router.get('/channels', (req, res) => {
    const channels = getAllChannels(db);
    res.send(channelsPage(channels, req.user));
  });

  router.get('/channels/new', (req, res) => {
    res.send(channelFormPage(null, req.user));
  });

  router.post('/channels/create', (req, res) => {
    const { name, timezone, default_mode } = req.body;
    createChannel(db, { name, timezone, defaultMode: default_mode });
    res.redirect('/channels');
  });

  router.get('/channels/:id', (req, res) => {
    const channel = getChannelById(db, req.params.id);
    if (!channel) {
      return res.status(404).send('Channel not found');
    }
    res.send(channelFormPage(channel, req.user));
  });

  router.post('/channels/:id/update', (req, res) => {
    const { name, timezone, default_mode } = req.body;
    updateChannel(db, req.params.id, { name, timezone, defaultMode: default_mode });
    res.redirect('/channels');
  });

  // ========== DAYPARTS ==========

  router.get('/channels/:id/dayparts', (req, res) => {
    const channel = getChannelById(db, req.params.id);
    if (!channel) {
      return res.status(404).send('Channel not found');
    }

    const dayparts = getDaypartsByChannel(db, req.params.id);
    res.send(daypartsPage(channel, dayparts, req.user));
  });

  router.post('/channels/:id/dayparts/save', (req, res) => {
    const { start, end, mode, rules_json } = req.body;

    // Validate JSON
    try {
      JSON.parse(rules_json);
    } catch (error) {
      return res.status(400).send('Invalid JSON in rules');
    }

    createDaypart(db, {
      channelId: req.params.id,
      start,
      end,
      mode,
      rulesJson: rules_json,
    });

    res.redirect(`/channels/${req.params.id}/dayparts`);
  });

  router.post('/channels/:channelId/dayparts/:id/delete', (req, res) => {
    deleteDaypart(db, req.params.id);
    res.redirect(`/channels/${req.params.channelId}/dayparts`);
  });

  // ========== ASSETS ==========

  router.get('/assets', (req, res) => {
    const assets = getAllAssets(db, 100, 0);
    res.send(assetsPage(assets, assets.length, req.user));
  });

  router.post('/assets/ingest', async (req, res) => {
    const { source_path } = req.body;

    if (!source_path) {
      return res.status(400).send('Source path is required');
    }

    try {
      // Run ingest (blocking for MVP)
      const result = await ingestMediaLibrary(db, source_path);

      // Redirect back to assets page with success message
      const assets = getAllAssets(db, 100, 0);
      const message = `Import complete! Processed: ${result.processed} files | Errors: ${result.errors}`;
      res.send(assetsPage(assets, assets.length, req.user, message));
    } catch (error) {
      const assets = getAllAssets(db, 100, 0);
      const message = `Import failed: ${error.message}`;
      res.status(500).send(assetsPage(assets, assets.length, req.user, message));
    }
  });

  // ========== SCHEDULE ==========

  router.get('/schedule', (req, res) => {
    const { channel_id, date } = req.query;

    if (!channel_id || !date) {
      return res.status(400).send('Channel ID and date are required');
    }

    const channel = getChannelById(db, channel_id);
    if (!channel) {
      return res.status(404).send('Channel not found');
    }

    const schedules = getSchedulesByChannelAndDate(db, channel_id, date);
    const allAssets = getAllAssets(db, 100, 0);

    res.send(schedulePage(channel, date, schedules, allAssets, req.user));
  });

  router.post('/schedule/plan', (req, res) => {
    const { channel_id, date, horizon_days } = req.body;

    if (!channel_id || !date) {
      return res.status(400).send('Channel ID and date are required');
    }

    try {
      const days = parseInt(horizon_days) || 1;

      if (days === 1) {
        planAndSave(db, channel_id, date);
      } else {
        planHorizon(db, channel_id, date, days);
      }

      res.redirect(`/schedule?channel_id=${channel_id}&date=${date}`);
    } catch (error) {
      res.status(500).send(`Planning failed: ${error.message}`);
    }
  });

  router.post('/schedule/override', (req, res) => {
    const { schedule_id, new_asset_id, reason } = req.body;

    if (!schedule_id || !new_asset_id) {
      return res.status(400).send('Schedule ID and new asset ID are required');
    }

    try {
      updateScheduleAsset(db, schedule_id, new_asset_id);
      createManualOverride(db, {
        scheduleId: schedule_id,
        reason: reason || 'Manual override',
        authorId: req.user.id,
      });

      // Redirect back
      res.redirect('back');
    } catch (error) {
      res.status(500).send(`Override failed: ${error.message}`);
    }
  });

  // ========== EXPORT ==========

  router.get('/export', (req, res) => {
    const channels = getAllChannels(db);
    res.send(exportPage(channels, req.user));
  });

  router.post('/export/run', async (req, res) => {
    const { channel_id, date, format } = req.body;

    if (!channel_id || !date || !format) {
      return res.status(400).send('All fields are required');
    }

    try {
      const outputDir = join(__dirname, '../../exports');
      const filePath = await exportSchedule(db, channel_id, date, format, outputDir);

      const channels = getAllChannels(db);
      res.send(exportPage(channels, req.user, 'Export completed successfully!', filePath));
    } catch (error) {
      const channels = getAllChannels(db);
      res.status(500).send(exportPage(channels, req.user, `Export failed: ${error.message}`));
    }
  });

  return router;
}
