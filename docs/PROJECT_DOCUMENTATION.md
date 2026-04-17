# TechPulse Project Documentation

## 1. Project Overview
TechPulse is a full-stack tech news learning app.

In simple terms:
- A user logs in with a username.
- The user picks 2-3 tech categories.
- The app shows a personalized feed of articles.
- The dashboard lets users apply advanced filters (category/content type/time range).
- The dashboard tracks daily reading progress against a learning goal.
- Articles can come from local seed data or live backend APIs.
- The app tracks what articles the user opens.
- Admin users can manage articles, categories, sources, and analytics.

Frontend runs in React + Vite.
Backend runs in FastAPI and fetches from external sources.

## 2. Tech Stack (Simple)
- React: Builds UI using reusable components.
- Vite: Fast frontend dev server and build tool.
- React Router: Handles page navigation (`/login`, `/dashboard`, `/admin`, etc.).
- Local state (`useState`, `useMemo`, `useEffect`): Stores app data in memory.
- localStorage: Saves user/session/preferences across refresh.
- FastAPI: Backend API server.
- Pydantic: Validates API response shapes in backend.
- Python standard networking + RSS parsing: Calls NewsAPI, GNews, Dev.to, and company feeds.

## 3. Folder Structure
- `src/main.jsx`: App bootstrap (`BrowserRouter` + `App`).
- `src/App.jsx`: Main app controller (routing, auth checks, global state, persistence, handlers).
- `src/components/`
- `src/components/LoginScreen.jsx`: Username/admin login screen.
- `src/components/CategorySelection.jsx`: User category onboarding (2-3 categories).
- `src/components/Dashboard.jsx`: Personalized feed UI + article modal.
- `src/components/AnalyticsBoard.jsx`: User analytics view.
- `src/components/admin/`
- `src/components/admin/AdminLayout.jsx`: Admin sidebar layout + nested routes.
- `src/components/admin/AdminDashboard.jsx`: Admin summary metrics.
- `src/components/admin/ArticleManager.jsx`: Add/edit/delete articles.
- `src/components/admin/CategoryManager.jsx`: Add/rename/remove categories.
- `src/components/admin/SourceManager.jsx`: Enable/disable sources.
- `src/components/admin/AdminAnalytics.jsx`: Detailed analytics by events.
- `src/services/newsService.js`: Frontend API service for `/api/feed`.
- `src/data/articles.js`: Seed articles + article normalization/selectors.
- `src/utils/adminMetrics.js`: Analytics helper functions.
- `backend/app/main.py`: FastAPI routes (`/api/health`, `/api/feed`, `/api/trending`).
- `backend/app/feed_service.py`: Fetch orchestration, normalization, dedupe, category inference.
- `backend/app/source_fetchers.py`: Source-specific fetch logic (NewsAPI/GNews/Dev.to/RSS).
- `backend/app/models.py`: API response models.
- `backend/app/categories.py`: Category query maps and skill maps.
- `backend/app/config.py`: Environment-variable based settings.

## 4. User Flow (Step-by-Step)
1. User opens app.
2. If no username in localStorage, app redirects to `/login`.
3. User enters username (and password only if admin username).
4. If regular user, app goes to `/categories`.
5. User selects at least 2 categories.
6. App goes to `/dashboard`.
7. App fetches live feed from backend based on selected categories + enabled sources.
8. User opens article cards (tracked as read events).
9. User can switch to `/analytics` and see insights from read events.
10. Session/preferences persist after refresh using localStorage.

## 5. Admin Flow
1. Admin signs in using frontend `.env` values (`VITE_ADMIN_USERNAME` and `VITE_ADMIN_PASSWORD`).
2. App sets role to `admin` and routes to `/admin`.
3. Admin sidebar provides pages:
- Dashboard: article/read summary.
- Articles: create, edit, delete local article records.
- Categories: add/rename/remove categories.
- Sources: toggle NewsAPI, Dev.to, GNews, Company Blogs.
- Analytics: aggregate read-event insights.
4. Admin changes update app state and persist to localStorage.

## 6. Data Flow (Very Important)
### Frontend high-level flow
1. `App.jsx` initializes state from localStorage using parse helpers.
2. `selectedCategories` + `enabledSources` trigger `useEffect` for live fetch.
3. `fetchLiveArticles` (service) calls backend `/api/feed`.
4. Response articles are normalized to TechPulse shape.
5. Dashboard receives `feedArticles`:
- If live articles exist, use them.
- Else fallback to local personalized articles (`getArticlesForCategories`).
6. On article open, app appends an event to `readEvents`.
7. Analytics components compute derived metrics from `readEvents`.
8. State changes persist back to localStorage.

### Backend high-level flow (`/api/feed`)
1. FastAPI parses query params (categories, sources, days_back, limit).
2. `get_feed()` builds async tasks for enabled sources.
3. Source fetchers return raw records + optional warnings.
4. Backend normalizes raw records into `FeedArticle`:
- infer category
- infer difficulty
- estimate read time
- generate summary/why-it-matters/skills
- set defaults for image/url
5. Backend deduplicates and sorts by publish date.
6. Backend returns normalized articles + warnings.

## 7. API Integration (Dev.to, NewsAPI, GNews)
### Frontend
- Calls backend endpoint: `GET /api/feed`.
- Query params used:
- `categories` (comma-separated)
- `enabled_sources` (comma-separated)
- `days_back`
- `limit`

### Backend source behavior
- NewsAPI (`fetch_newsapi`)
- Requires `NEWSAPI_KEY` in `backend/.env`.
- Calls NewsAPI Everything endpoint.
- GNews (`fetch_gnews`)
- Requires `GNEWS_KEY` in `backend/.env`.
- Calls GNews search endpoint.
- Dev.to (`fetch_devto`)
- Uses public Dev.to API tags mapped from categories.
- Company Blogs (`fetch_company_blogs`)
- Parses RSS feeds from engineering blogs.

### Error strategy
- Source-level failures become warnings, not full app crashes.
- Frontend shows first warning in dashboard banner.

## 8. State Management
TechPulse uses React built-in state (no Redux).

Main state in `App.jsx`:
- `username`, `role`
- `availableCategories`, `selectedCategories`
- `selectedFilterCategory`, `selectedContentType`, `selectedTimeRange`
- `articles` (local/admin-managed)
- `liveArticles` (from backend)
- `readEvents` (analytics log)
- `enabledSources`
- `debouncedFeedFilters` (batched filter payload for stable API calls)
- `feedStatus` (`loading`, `warnings`)

Derived state:
- `personalizedArticles` from categories + local articles.
- `feedArticles` chooses live articles first, fallback to local.
- `featuredArticle` from selected feed.

## 9. localStorage Usage
Keys used:
- `techpulse.username`
- `techpulse.role`
- `techpulse.selectedCategories`
- `techpulse.availableCategories`
- `techpulse.articles`
- `techpulse.readEvents`
- `techpulse.enabledSources`
- `techpulse.selectedFilterCategory`
- `techpulse.selectedContentType`
- `techpulse.selectedTimeRange`
- `techpulse.dailyGoal`

Read strategy:
- Parse helpers safely read values on app startup.
- Invalid data falls back to defaults.

Write strategy:
- `useEffect` writes each state slice when it changes.
- `try/catch` avoids crashes when storage is blocked.

## 10. Analytics System
Analytics is event-based.

Event schema (`readEvents`):
- `articleId`
- `category`
- `level`
- `viewedAt`

Where event is created:
- In `App.jsx` inside `handleArticleOpen` when user opens an article.

User analytics (`AnalyticsBoard`):
- total reads
- unique article count
- top category
- top learning level
- category bar chart
- difficulty donut chart

Admin analytics (`AdminAnalytics` + `adminMetrics.js`):
- total reads
- top category
- most opened article
- difficulty distribution

## 11. Key Functions
- `normalizeArticle(input, fallbackCategory)` (`src/data/articles.js`)
- Converts raw/incomplete article input into full safe object used by UI.
- Adds defaults for missing fields.

- `fetchLiveArticles({ selectedCategories, enabledSources, daysBack })` (`src/services/newsService.js`)
- Builds backend URL, fetches data, normalizes, sorts by date.
- Returns `{ articles, warnings }`.
- Supports `offset` pagination and optional `useCache` flag.
- Caches only the first page of default dashboard view.

- `getArticlesForCategories(selectedCategories, articles)`
- Filters local article pool by selected categories.

- `getFeaturedArticle(selectedCategories, articles)`
- Returns newest article from filtered set.

- Backend `get_feed(...)` (`backend/app/feed_service.py`)
- Orchestrates source fetch, normalization, dedupe, sort, and warnings.

## 12. Role-Based Access Control
Roles:
- `user`
- `admin`

Auth/route guards in `App.jsx`:
- `RequireAuth`: blocks protected pages for signed-out users.
- `RequireCategorySetup`: blocks dashboard until at least 2 categories selected.
- `RequireAdmin`: blocks `/admin/*` for non-admin users.

Admin check:
- Username and password are read from frontend environment variables (`VITE_ADMIN_USERNAME`, `VITE_ADMIN_PASSWORD`).

## 13. Limitations
- Login is demo-level only (no secure auth backend/JWT).
- Admin check is frontend-only, so it is not secure for production.
- `totalUsers` metric in admin dashboard is static (`12`).
- Analytics are local to browser (not centralized per real user account).
- External APIs depend on network and rate limits.
- API warnings currently show only first warning in UI.
- No automated test suite is present in this repo.

## 14. Future Improvements
- Move authentication to backend with secure sessions or JWT.
- Move admin authentication to backend and store password hashes in a database.
- Persist analytics to backend database per user account.
- Add caching and retry/backoff for external source fetches.
- Add unit/integration tests for frontend and backend.
- Add richer error UI (show all warnings and source-level statuses).
- Add pagination/infinite-scroll for large feeds.
- Add observability/logging for backend fetch pipeline.

## 15. Run Commands (Windows, Step-by-Step)
### One-time setup
```powershell
cd c:\Users\saura\Desktop\techpulse\techpulse
npm install
cd backend
python -m pip install -r requirements.txt
```

### Configure environment
Create frontend `.env`:
```env
VITE_BACKEND_BASE_URL=http://127.0.0.1:8000
VITE_ADMIN_USERNAME=admin
VITE_ADMIN_PASSWORD=replace_with_strong_admin_password
```

Create backend `backend/.env`:
```env
NEWSAPI_KEY=your_newsapi_key
GNEWS_KEY=your_gnews_key
FRONTEND_ORIGIN=http://localhost:5173
```

### Run backend (terminal 1)
```powershell
cd c:\Users\saura\Desktop\techpulse\techpulse\backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Run frontend (terminal 2)
```powershell
cd c:\Users\saura\Desktop\techpulse\techpulse
npm run dev -- --host 127.0.0.1 --port 5173
```

### Verify
- Frontend: `http://127.0.0.1:5173`
- Backend health: `http://127.0.0.1:8000/api/health`

## 16. Recent Updates Made in This Iteration
- Added Daily Learning Goal in dashboard:
- Default goal `5` articles/day
- Progress uses today's `readEvents` (`viewedAt` date match)
- Progress bar + motivation message
- Goal persisted in `localStorage` (`techpulse.dailyGoal`)

- Added Advanced Filtering in dashboard:
- Category filter
- Content type filter (`All`, `News`, `Blogs`)
- Time range filter (`1`, `7`, `30`, `90` days)

- Added filter-to-backend mapping logic in `App.jsx`:
- `News` -> `NewsAPI`, `GNews`
- `Blogs` -> `Dev.to`, `Company Blogs`
- `All` -> enabled sources
- Uses backend `days_back` values instead of date picker for simpler backend contract and fewer edge cases.

- Added performance-safe fetch behavior:
- Debounced filter changes before fetching feed.
- Kept cache for initial/default first-page load only.
- Avoided aggressive caching for filtered states.

- Backend feed window updated:
- `backend/app/main.py`: `days_back` validation now supports up to `90`.
- `backend/app/feed_service.py`: date-window clamp updated to `90`.

- Added beginner-friendly inline comments in core files:
- `src/App.jsx`
- `src/services/newsService.js`
- `src/components/Dashboard.jsx`
- `src/components/LoginScreen.jsx`
- `src/components/admin/*`
- `src/data/articles.js`
- Added docs:
- `docs/PROJECT_DOCUMENTATION.md`
- `docs/FLOW_EXPLANATION.md`
- Improved frontend login UX: shows `Username is required.` when blank.
- Improved API service readability (`buildFeedUrl`, warning normalization helper).
- Added rate-limit-safe backend handling for external APIs:
- `backend/app/source_fetchers.py` now catches `HTTP 429` from NewsAPI/GNews/Dev.to.
- Returns friendly warnings like `rate limit reached`, instead of raw exception text.
- Feed still works with partial sources when one source is rate limited.


tasks.json
