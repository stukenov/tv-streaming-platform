# TV Planner MVP

Simple configurable TV scheduler built with Node.js, Express 5, and SQLite.

## Features

- **Channel Management**: Create and configure multiple TV channels with timezone support
- **Daypart Configuration**: Define time-based planning rules (random, series, hybrid modes)
- **Media Library**: Import video files with metadata from filesystem
- **Smart Scheduling**:
  - Random mode: Shuffle content with filters and no-repeat rules
  - Series mode: Sequential episode playback with state tracking
  - Hybrid mode: Combine both strategies
- **Manual Overrides**: Replace scheduled items manually
- **Export**: Generate schedules in JSON, CSV, or EML formats
- **Authentication**: Simple role-based access (Admin, Editor)

## Tech Stack

- **Node.js 20+**
- **Express 5** (SSR with manual HTML, no SPA)
- **SQLite** (better-sqlite3)
- **FFprobe** (for media duration extraction)
- **No OOP**: Pure functions and modules only

## Installation

1. **Prerequisites**:
   - Node.js 20 or higher
   - FFmpeg (for ffprobe command)

2. **Install dependencies**:
   ```bash
   cd tools/timetable-generate-js-mvp
   npm install
   ```

3. **Initialize database**:
   ```bash
   npm run init-db
   ```

4. **Start server**:
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Access the application**:
   ```
   http://localhost:3000
   ```

   Default login:
   - Email: `admin@qaztv.local`
   - Password: `admin123`

## Project Structure

```
tools/timetable-generate-js-mvp/
├── src/
│   ├── database/          # Database schema and queries
│   │   ├── init.js        # Database initialization
│   │   ├── schema.js      # SQL schema definitions
│   │   └── queries.js     # Pure query functions
│   ├── lib/               # Core business logic
│   │   ├── ingest.js      # Media import with ffprobe
│   │   ├── planner.js     # Main planning orchestrator
│   │   ├── plan-random.js # Random strategy
│   │   ├── plan-series.js # Series strategy
│   │   └── export.js      # Export functions
│   ├── routes/            # Express routes
│   │   └── index.js       # All routes
│   ├── views/             # HTML rendering (manual)
│   │   ├── layout.js      # Base layout
│   │   └── pages.js       # Page templates
│   ├── utils/             # Utilities
│   │   ├── time.js        # Time functions
│   │   └── auth.js        # Authentication
│   └── server.js          # Main entry point
├── data/                  # SQLite database storage
├── exports/               # Generated export files
├── package.json
└── README.md
```

## Usage Guide

### 1. Create a Channel

1. Go to **Channels** > **Add New Channel**
2. Enter channel name, timezone (e.g., `Asia/Almaty`), and default mode
3. Save

### 2. Configure Dayparts

1. Go to **Channels** > Select channel > **Dayparts**
2. Add time intervals (e.g., `08:00` to `12:00`)
3. Choose planning mode (random/series/hybrid)
4. Enter rules as JSON:

**Random mode example**:
```json
{
  "filters": {
    "kind": ["movie", "clip"],
    "language": ["kk", "ru"],
    "tags": ["kids"]
  },
  "no_repeat_hours": 48,
  "fillers": {
    "promo_pool": "PROMO_MAIN",
    "max_gap_sec": 120
  }
}
```

**Series mode example**:
```json
{
  "series": [
    {
      "name": "QazDrama",
      "start_at": "20:00",
      "episodes_per_slot": 2
    }
  ],
  "order": "SASC_EASC",
  "loop": true,
  "carry_over": true,
  "no_skip_missing": true,
  "fillers": {
    "promo_pool": "PROMO_DRAMA",
    "max_gap_sec": 90
  }
}
```

### 3. Import Media

1. Go to **Media Library**
2. Enter source path (e.g., `C:/media/videos`)
3. Click **Scan & Import**

The system will:
- Scan all video files recursively
- Extract duration using ffprobe
- Read sidecar metadata (`.json` or `.yaml` files)
- Parse series info from filenames (e.g., `SeriesName S01E02.mp4`)

**Sidecar file example** (`video.json`):
```json
{
  "title": "Episode Title",
  "kind": "series",
  "series": "QazDrama",
  "season": 1,
  "episode": 2,
  "language": "kk",
  "rating": "PG",
  "tags": ["drama", "family"],
  "rights_start": "2025-01-01",
  "rights_end": "2026-01-01"
}
```

### 4. Generate Schedule

**Option A: From Home Page**
1. Select channel and date
2. Click **Plan Schedule**
3. Choose horizon (number of days)

**Option B: From Schedule View**
1. Go to **Schedule**
2. Select channel and date
3. If no schedule exists, click **Generate Schedule**

### 5. Manual Overrides

1. View schedule for a date
2. In each row, select a replacement asset
3. Enter reason (optional)
4. Click **Replace**

### 6. Export Schedule

1. Go to **Export**
2. Select channel, date, and format (JSON/CSV/EML)
3. Click **Export**
4. Files are saved to `exports/YYYY-MM-DD/channel-name.format`

## Database Schema

### Main Tables

- **users**: Authentication and roles
- **channels**: TV channels configuration
- **dayparts**: Time intervals with planning rules
- **assets**: Media library (videos, promos)
- **series_state**: Episode tracking per channel
- **schedules**: Generated schedule items
- **manual_overrides**: Track manual changes

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Home page |
| GET/POST | `/login` | Authentication |
| GET | `/logout` | Logout |
| GET | `/channels` | List channels |
| POST | `/channels/create` | Create channel |
| GET | `/channels/:id/dayparts` | Configure dayparts |
| POST | `/channels/:id/dayparts/save` | Save daypart |
| GET | `/assets` | Media library |
| POST | `/assets/ingest` | Import media |
| GET | `/schedule` | View schedule |
| POST | `/schedule/plan` | Generate schedule |
| POST | `/schedule/override` | Replace slot |
| GET | `/export` | Export page |
| POST | `/export/run` | Run export |

## Configuration

### Environment Variables

```bash
PORT=3000                           # Server port
SESSION_SECRET=your-secret-here     # Session encryption key
```

### FFprobe

Ensure `ffprobe` is in your PATH:

```bash
# Test ffprobe
ffprobe -version
```

On Windows with ffmpeg in PATH:
```bash
# Add to PATH or specify full path in ingest.js
C:\ffmpeg\bin\ffprobe.exe
```

## Scheduling Strategies

### Random Mode

- Filters assets by kind, language, rating, tags
- Shuffles deterministically (same seed = same order)
- Respects `no_repeat_hours` to avoid repetition
- Fills gaps with promos

### Series Mode

- Tracks episode state per channel
- Plays episodes sequentially
- Supports looping (restart from S01E01)
- Handles missing episodes
- Can carry over to next day

### Hybrid Mode

- First schedules series in defined slots
- Then fills remaining gaps with random content

## Troubleshooting

### Database Issues

Reset database:
```bash
rm data/data.sqlite*
npm run init-db
```

### FFprobe Not Found

Install FFmpeg:
- **Windows**: Download from https://ffmpeg.org/download.html
- **Linux**: `apt-get install ffmpeg`
- **macOS**: `brew install ffmpeg`

### Permission Errors

Ensure write permissions for:
- `data/` directory (SQLite)
- `exports/` directory (export files)

## Development

### Adding New Planning Strategy

1. Create new file in `src/lib/plan-*.js`
2. Export function with signature: `plan(db, channelId, start, end, rules) => scheduleItems[]`
3. Add case in `src/lib/planner.js` switch statement

### Adding New Export Format

1. Add export function in `src/lib/export.js`
2. Add case in `exportSchedule()` switch statement
3. Update UI in `src/views/pages.js` exportPage

## License

MIT

## Support

For issues and questions, contact the development team.
