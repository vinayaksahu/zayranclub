# ZayranClub Deployment Guide

## Prerequisites
- Docker & Docker Compose
- PostgreSQL 16+ & Redis 7+ (if running without Docker)
- Cloudflare WAF configured in front of Nginx (SSL Full Strict)

## 1. Environment Setup
```bash
cp .env.example .env
# Edit .env with strong JWT_SECRET, JWT_REFRESH_SECRET, and DATABASE_URL
```
> **IMPORTANT:** Keep `ENABLE_REAL_MONEY_GAMING=false` and `ENABLE_PRODUCTION_USDT=false` until UAE regulatory/legal clearance is obtained.

## 2. Docker Deployment
```bash
docker compose up -d --build
docker compose exec api npx prisma migrate deploy
```

## 3. Automated Backups
```bash
chmod +x deploy/backup.sh
# Add to crontab: 0 2 * * * /path/to/deploy/backup.sh
```
