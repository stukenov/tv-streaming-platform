# TV Streaming Platform

A comprehensive television streaming and content management platform with multi-app architecture. Built with modern technologies including Django, Next.js, Express.js, and MediaMTX for professional broadcasting and streaming.

## Features

- **Multi-Backend Architecture**: Django REST API + Express.js for high-performance requests
- **Modern Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS, and Shadcn/UI
- **Live Streaming**: MediaMTX server supporting RTSP, RTMP, HLS, and WebRTC
- **Smart TV Apps**: Dedicated applications for Smart TV platforms
- **Mobile Apps**: Cross-platform mobile app built with Expo
- **HLS Proxy**: Go-based HLS proxy for optimized streaming
- **Content Management**: Full-featured CMS with Django Admin
- **Video Processing**: Automated video processing and transcoding
- **Playout Engine**: Rust-based FFplayout for scheduled broadcasting
- **S3 Storage**: SeaweedFS for scalable object storage
- **Reverse Proxy**: Caddy with automatic SSL certificates
- **Multi-language**: Support for multiple languages
- **Docker-Ready**: Complete Docker Compose setup

## Tech Stack

### Backend
- **Django 4.x**: Primary REST API backend
- **Express.js**: High-performance API for intensive requests
- **PostgreSQL**: Primary database
- **Redis**: Caching and session storage

### Frontend
- **Next.js 15**: Modern React framework with App Router
- **React 19**: Latest React features
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS
- **Shadcn/UI**: Beautiful component library

### Streaming
- **MediaMTX**: Multi-protocol streaming server (RTSP, RTMP, HLS, WebRTC)
- **FFmpeg**: Video processing and transcoding
- **HLS Proxy (Go)**: Custom HLS proxy service

### Infrastructure
- **Docker & Docker Compose**: Containerization
- **Caddy**: Reverse proxy with automatic HTTPS
- **SeaweedFS**: Distributed object storage (S3-compatible)

### Mobile & TV
- **Expo**: React Native mobile apps
- **Smart TV SDKs**: Platform-specific TV applications

## Prerequisites

- Docker 20.x+ and Docker Compose 2.x+
- Node.js 18+ (for local development)
- Python 3.10+ (for local development)
- PostgreSQL 15+ (or use Docker)
- Redis 7+ (or use Docker)

## Quick Start

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone https://github.com/stukenov/tv-streaming-platform.git
cd tv-streaming-platform
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start all services:
```bash
docker compose up -d
```

4. Access the platform:
   - Main site: http://localhost
   - Django Admin: http://localhost/admin/django/
   - API: http://localhost/api/v1/

### Manual Deployment

See detailed setup guides in the `docs/` directory.

## Project Structure

```
tv-streaming-platform/
├── apps/
│   ├── back/           # Django REST API backend
│   ├── back.js/        # Express.js API (high-performance)
│   ├── front/          # Next.js frontend + admin
│   ├── hlsx/           # HLS proxy (Go)
│   ├── smarttv/        # Smart TV applications
│   └── mobapp/         # Mobile app (Expo)
├── tools/              # Utilities and scripts
│   ├── timetable-generate.js  # Schedule generator
│   ├── normalize/      # Video normalization
│   ├── ffplayout/      # Playout engine (Rust)
│   └── parse_from_*/   # Content parsers
├── docs/               # Documentation
├── docker-compose.yml  # Docker orchestration
├── Caddyfile          # Reverse proxy config
└── mediamtx.yml       # Streaming server config
```

## Architecture Overview

### Backend Services
- **Django Backend**: Main REST API, authentication, content management
- **Express.js Backend**: High-performance API for intensive operations
- **PostgreSQL**: Primary data storage
- **Redis**: Caching and real-time features

### Frontend Applications
- **Next.js Web**: Main user interface and admin dashboard
- **Smart TV Apps**: Native TV applications
- **Mobile App**: Cross-platform mobile application

### Streaming Infrastructure
- **MediaMTX**: Handles RTSP/RTMP input, serves HLS/WebRTC output
- **HLS Proxy**: Optimizes HLS delivery
- **FFplayout**: Manages scheduled broadcasting

### Storage & Proxy
- **SeaweedFS**: Distributed object storage (S3-compatible)
- **Caddy**: Reverse proxy with automatic SSL

## Configuration

### Environment Variables

Key configuration in `.env`:

```env
# Database
DATABASE_URL=postgresql://user:password@postgres:5432/dbname
POSTGRES_DB=dbname
POSTGRES_USER=user
POSTGRES_PASSWORD=password

# Django
SECRET_KEY=your-secret-key-change-in-production
DEBUG=0
ALLOWED_HOSTS=localhost,yourdomain.com

# Redis
REDIS_URL=redis://redis:6379/0

# Frontend
NEXT_PUBLIC_API_URL=/api/v1
NEXT_PUBLIC_WS_URL=/ws

# Streaming
MEDIAMTX_WEBRTC_HOSTS=localhost,yourdomain.com

# Storage
SEAWEEDFS_S3_ACCESS_KEY=access-key
SEAWEEDFS_S3_SECRET_KEY=secret-key
```

### Docker Services

The platform includes these Docker services:
- `backend`: Django application
- `back-express`: Express.js API
- `frontend`: Next.js application
- `postgres`: PostgreSQL database
- `redis`: Redis cache
- `mediamtx`: Streaming server
- `hlsx`: HLS proxy
- `caddy`: Reverse proxy

## Development

### Starting Development Environment

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Restart a service
docker compose restart backend

# Stop all services
docker compose down
```

### Backend Development (Django)

```bash
cd apps/back
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend Development (Next.js)

```bash
cd apps/front
npm install
npm run dev
```

### Express.js Backend Development

```bash
cd apps/back.js
npm install
npm run dev
```

## Tools & Utilities

### Timetable Generator
Generate broadcasting schedules:
```bash
node tools/timetable-generate.js
```

### Video Normalization
Normalize video files for consistent playback:
```bash
cd tools/normalize
./normalize.sh input.mp4 output.mp4
```

### FFplayout
Rust-based playout engine for scheduled broadcasting. See `tools/ffplayout/` for configuration.

## Streaming Setup

### MediaMTX Configuration

MediaMTX is configured via `mediamtx.yml`:
- RTSP input on port 8554
- RTMP input on port 1935
- HLS output on port 8880
- WebRTC on ports 8889-8890

### Publishing Streams

```bash
# RTMP publish
ffmpeg -i input.mp4 -c copy -f flv rtmp://localhost:1935/stream

# RTSP publish
ffmpeg -i input.mp4 -f rtsp rtsp://localhost:8554/stream
```

### Watching Streams

- HLS: `http://localhost:8880/stream/index.m3u8`
- WebRTC: Use the web interface at `http://localhost:8889/stream`

## Production Deployment

### Performance Optimization

1. Set appropriate resource limits in `docker-compose.yml`
2. Enable caching in Django settings
3. Configure CDN for static assets
4. Use production-grade database settings

### Security

1. Change all default passwords
2. Set strong `SECRET_KEY` values
3. Configure trusted host patterns
4. Enable HTTPS with Caddy
5. Set up firewall rules
6. Regular security updates

### Monitoring

Consider adding:
- Application monitoring (Sentry)
- Server monitoring (Prometheus + Grafana)
- Log aggregation (ELK Stack)

## API Documentation

API endpoints are available at `/api/v1/`:
- `/api/v1/videos/` - Video management
- `/api/v1/channels/` - Channel management
- `/api/v1/schedule/` - Broadcasting schedule
- `/api/v1/users/` - User management

See full API documentation in `docs/api/ENDPOINTS.md`.

## Troubleshooting

### Docker Issues

```bash
# Rebuild containers
docker compose build --no-cache

# Check service logs
docker compose logs service-name

# Check service status
docker compose ps
```

### Database Migration Issues

```bash
docker compose exec backend python manage.py migrate
```

### Frontend Build Issues

```bash
docker compose exec frontend npm run build
```

### Streaming Issues

Check MediaMTX logs:
```bash
docker compose logs mediamtx
```

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

Copyright (c) 2025 Saken Tukenov

## Acknowledgments

- Django and Django REST Framework teams
- Next.js and Vercel teams
- MediaMTX project
- FFmpeg project
- Caddy web server
- SeaweedFS project
- All open-source contributors
