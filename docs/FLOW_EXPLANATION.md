# TechPulse Flow Explanation

## 1. How Articles Are Fetched
- User selects categories and reaches dashboard.
- `App.jsx` watches `selectedCategories` and `enabledSources`.
- On change, app calls `fetchLiveArticles(...)` from `newsService.js`.
- Service calls backend endpoint `/api/feed` with query params.
- Backend fetches records from enabled sources.
- Backend normalizes and deduplicates records.
- Frontend receives normalized list and sorts by publish date.
- Dashboard shows live list.
- If live list is empty, app falls back to local article dataset.

## 2. How Dev.to Works
- Admin/user source settings include toggle for `Dev.to`.
- When enabled, backend `get_feed()` includes `fetch_devto(...)`.
- Backend maps categories to Dev.to tags (`webdev`, `ai`, etc.).
- Backend calls `https://dev.to/api/articles` for selected tags.
- Backend converts Dev.to response into common article format.
- Those records are merged with other sources and returned to frontend.

## 3. How Analytics Works
- Every time user opens an article, `App.jsx` adds a read event to `readEvents`.
- Each event includes article id, category, level, and timestamp.
- User analytics page (`AnalyticsBoard`) calculates:
- total opens
- unique articles opened
- most-read category
- difficulty distribution
- Admin analytics page (`AdminAnalytics`) calculates:
- top category
- most opened article
- read counts by level
- All analytics in current app are computed from local event array.

## 4. How Admin Works
- User logs in with admin credentials configured in frontend `.env`.
- `App.jsx` sets role to `admin` and routes to `/admin`.
- `RequireAdmin` guard protects all admin routes.
- Admin can:
- add/edit/delete articles
- add/rename/remove categories
- toggle source providers
- view admin analytics
- Changes update React state and are saved to localStorage.
- Updated state immediately affects user feed and analytics views.
