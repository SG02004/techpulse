# TechPulse: AI Tech Learning System

TechPulse is a full-stack learning platform that curates latest tech news/blogs by domain (Web Development, Data Science, AI, Cyber Security, Cloud, DevOps), then presents helpful learning insights.

## Current Stack
- Frontend: React + Vite
- Backend: FastAPI
- Sources: NewsAPI, GNews, Dev.to, Company Engineering Blogs (RSS)

## Features Implemented
- User interest and category-driven feed
- Multi-source aggregation with source toggles
- Backend normalized feed API (`/api/feed`)
- Trending topics API (`/api/trending`)
- Daily learning goal tracker on dashboard (`techpulse.dailyGoal`, default `5/day`)
- Advanced dashboard filters:
  - Category (`All Categories` or one selected onboarding category)
  - Content type (`All`, `News`, `Blogs`)
  - Time range (`24h`, `7d`, `30d`, `90d`)
- Per-article insights:
  - concise summary
  - why it matters
  - skills covered
  - learning difficulty

## Run Locally

### 1) Backend
```bash
cd backend
python -m pip install -r requirements.txt
copy .env.example .env
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2) Frontend
```bash
cd ..
copy .env.example .env
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Frontend expects backend at `http://127.0.0.1:8000` by default (`VITE_BACKEND_BASE_URL`).

## Environment Variables

### Frontend (`.env`)
- `VITE_BACKEND_BASE_URL`
- `VITE_ADMIN_USERNAME`
- `VITE_ADMIN_PASSWORD`

### Backend (`backend/.env`)
- `NEWSAPI_KEY`
- `GNEWS_KEY`
- `FRONTEND_ORIGIN`

## API Endpoints
- `GET /api/health`
- `GET /api/feed?categories=Web%20Development,Artificial%20Intelligence&enabled_sources=NewsAPI,Dev.to,GNews,Company%20Blogs&days_back=7&limit=60`
- `GET /api/trending?categories=Artificial%20Intelligence,Data%20Science&enabled_sources=NewsAPI,GNews,Company%20Blogs&days_back=3`

`/api/feed` accepts:
- `categories`
- `enabled_sources`
- `days_back` (`1` to `90`)
- `limit`
- `offset`

### Filtering Logic (Frontend -> Backend)
- Category filter sends either all selected onboarding categories or one chosen category.
- Content type filter maps sources:
  - `News` -> `NewsAPI`, `GNews`
  - `Blogs` -> `Dev.to`, `Company Blogs`
  - `All` -> all currently enabled sources
- Time filter maps to backend `days_back`:
  - `Last 24 hours` -> `1`
  - `Last 7 days` -> `7`
  - `Last 30 days` -> `30`
  - `Last 3 months` -> `90`

### Performance Notes
- Feed filter changes are debounced to avoid repeated API calls on rapid UI changes.
- Cache is used only for the first page of the default dashboard view.
- Filtered views are fetched fresh (not aggressively cached).

## Rate Limit Notes (HTTP 429)
- External providers (NewsAPI, GNews, Dev.to) can return rate limits.
- Backend now converts those into friendly warnings instead of raw errors.
- Frontend feed continues with available sources whenever possible.
