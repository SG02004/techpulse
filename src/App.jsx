import { useEffect, useMemo, useState } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import LoginScreen from "./components/LoginScreen";
import CategorySelection from "./components/CategorySelection";
import Dashboard from "./components/Dashboard";
import AnalyticsBoard from "./components/AnalyticsBoard";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./components/admin/AdminDashboard";
import ArticleManager from "./components/admin/ArticleManager";
import CategoryManager from "./components/admin/CategoryManager";
import SourceManager from "./components/admin/SourceManager";
import AdminAnalytics from "./components/admin/AdminAnalytics";
import { fetchLiveArticles } from "./services/newsService";
import {
  DEFAULT_ARTICLES,
  DEFAULT_CATEGORIES,
  getArticlesForCategories,
  getFeaturedArticle,
  normalizeArticle,
} from "./data/articles";

const USERNAME_STORAGE_KEY = "techpulse.username";
const ROLE_STORAGE_KEY = "techpulse.role";
const CATEGORIES_STORAGE_KEY = "techpulse.selectedCategories";
const AVAILABLE_CATEGORIES_STORAGE_KEY = "techpulse.availableCategories";
const ARTICLES_STORAGE_KEY = "techpulse.articles";
const READ_EVENTS_STORAGE_KEY = "techpulse.readEvents";
const ENABLED_SOURCES_STORAGE_KEY = "techpulse.enabledSources";
const LAST_LOGIN_STORAGE_KEY = "techpulse.lastLogin";
const SESSION_STORAGE_KEY = "techpulse.session";
const FILTER_CATEGORY_STORAGE_KEY = "techpulse.selectedFilterCategory";
const FILTER_CONTENT_TYPE_STORAGE_KEY = "techpulse.selectedContentType";
const FILTER_TIME_RANGE_STORAGE_KEY = "techpulse.selectedTimeRange";
const DEFAULT_ENABLED_SOURCES = ["NewsAPI", "Dev.to", "GNews", "Company Blogs"];
const DEFAULT_FILTER_CATEGORY = "All Categories";
const DEFAULT_CONTENT_TYPE = "All";
const DEFAULT_TIME_RANGE_DAYS = 7;
const ADMIN_USERNAME = (import.meta.env.VITE_ADMIN_USERNAME || "admin").trim().toLowerCase();
const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PASSWORD || "").trim();

// Safe localStorage reader for strings.
const parseString = (key, fallback = "") => {
  try {
    const value = localStorage.getItem(key);
    return value?.trim() || fallback;
  } catch {
    return fallback;
  }
};

// Safe localStorage reader for arrays.
const parseArray = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const parseBoolean = (key, fallback = false) => {
  try {
    const value = localStorage.getItem(key);
    if (value === null) return fallback;
    return value === "true";
  } catch {
    return fallback;
  }
};

const parseNumber = (key, fallback = 0) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

// Only allow known roles. Any unknown value is treated as regular user.
const sanitizeRole = (rawRole) => (rawRole === "admin" ? "admin" : "user");

// Loads available categories and removes invalid/duplicate values.
function parseCategoriesFromStorage() {
  const categories = parseArray(AVAILABLE_CATEGORIES_STORAGE_KEY, DEFAULT_CATEGORIES);
  const unique = [...new Set(categories.filter((value) => typeof value === "string" && value.trim()))];
  return unique.length ? unique : DEFAULT_CATEGORIES;
}

// Restores saved articles and normalizes shape before storing in state.
function parseArticlesFromStorage(categories) {
  const stored = parseArray(ARTICLES_STORAGE_KEY, DEFAULT_ARTICLES);
  const categorySet = new Set(categories);
  const normalized = stored
    .filter((article) => typeof article === "object" && article !== null)
    .map((article) => normalizeArticle(article, article.category || categories[0]))
    .filter((article) => categorySet.has(article.category));
  if (normalized.length > 0) {
    return normalized;
  }
  return DEFAULT_ARTICLES.filter((article) => categorySet.has(article.category));
}

// Ensures selected categories only contain values that still exist.
function parseSelectedCategories(categories) {
  const allowed = new Set(categories);
  return parseArray(CATEGORIES_STORAGE_KEY, []).filter((category) => allowed.has(category));
}

// Keeps only valid analytics events.
function parseReadEvents() {
  return parseArray(READ_EVENTS_STORAGE_KEY, []).filter(
    (event) =>
      typeof event?.articleId === "string" &&
      typeof event?.category === "string" &&
      typeof event?.level === "string",
  );
}

// Restores enabled sources with duplicate cleanup.
function parseSources() {
  const stored = parseArray(ENABLED_SOURCES_STORAGE_KEY, DEFAULT_ENABLED_SOURCES);
  const unique = [...new Set(stored)];
  return unique.length ? unique : DEFAULT_ENABLED_SOURCES;
}

function mergeArticlesWithoutDuplicates(existing = [], incoming = []) {
  const seenIds = new Set();
  const seenUrls = new Set();
  const merged = [];

  // Removing duplicates by id/url avoids repeated cards when loading paged results.
  [...existing, ...incoming].forEach((article) => {
    const idKey = typeof article?.id === "string" ? article.id.trim() : "";
    const urlKey = typeof article?.url === "string" ? article.url.trim() : "";

    if ((idKey && seenIds.has(idKey)) || (urlKey && seenUrls.has(urlKey))) {
      return;
    }

    if (idKey) seenIds.add(idKey);
    if (urlKey) seenUrls.add(urlKey);
    merged.push(article);
  });

  return merged;
}

function getContentTypeSources(contentType, enabledSources) {
  const sourceMap = {
    News: ["NewsAPI", "GNews"],
    Blogs: ["Dev.to", "Company Blogs"],
  };

  if (contentType === "All") {
    return enabledSources;
  }

  const mappedSources = sourceMap[contentType] || enabledSources;
  // Keep admin source toggles respected by intersecting mapped groups with enabled sources.
  const filtered = mappedSources.filter((source) => enabledSources.includes(source));
  return filtered.length ? filtered : mappedSources;
}

// Route guard for authenticated routes.
function RequireAuth({ username, children }) {
  if (!username) return <Navigate to="/login" replace />;
  return children ?? <Outlet />;
}

// Route guard forcing user to complete category onboarding first.
function RequireCategorySetup({ selectedCategories, children }) {
  if (selectedCategories.length < 2) return <Navigate to="/categories" replace />;
  return children ?? <Outlet />;
}

// Route guard for admin-only pages.
function RequireAdmin({ username, role, children }) {
  if (!username) return <Navigate to="/login" replace />;
  if (role !== "admin") return <Navigate to="/dashboard" replace />;
  return children ?? <Outlet />;
}

function UserLayout({
  username,
  role,
  readEvents,
  availableCategories,
  selectedCategories,
  selectedFilterCategory,
  selectedContentType,
  selectedTimeRange,
  onFilterCategoryChange,
  onContentTypeChange,
  onTimeRangeChange,
  featuredArticle,
  articles,
  onArticleOpen,
  onLogout,
  feedStatus,
  onLoadMore,
  hasMore,
  offset,
  limit,
  isLiveFeed,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const initials = username.trim()
    ? username
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("")
    : "TP";

  const activeView = location.pathname === "/analytics" ? "analytics" : "feed";

  const handleNavigate = (path) => {
    setIsProfileOpen(false);
    navigate(path);
  };

  return (
    <>
      <nav className="top-nav">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="logo-badge">T</div>
              <p className="text-lg font-semibold tracking-tight">TechPulse</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavigate("/dashboard")}
                className={`nav-tab ${activeView === "feed" ? "nav-tab-active" : ""}`}
              >
                My Feed
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("/analytics")}
                className={`nav-tab ${activeView === "analytics" ? "nav-tab-active" : ""}`}
              >
                Analytics
              </button>
              {role === "admin" ? (
                <button
                  type="button"
                  onClick={() => handleNavigate("/admin")}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Admin Panel
                </button>
              ) : null}
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <p className="hidden text-sm text-slate-500 md:block">
              Welcome back, <span className="font-semibold text-slate-800">{username}</span>
            </p>
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1 transition hover:bg-slate-50"
            >
              <div className="avatar-chip">{initials}</div>
              <span className="hidden pr-2 text-xs font-semibold text-slate-700 sm:block">
                Profile
              </span>
            </button>

            {isProfileOpen ? (
              <div className="absolute right-0 top-14 z-40 w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Profile
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{username}</p>
                <p className="text-xs text-slate-500">
                  Role: {role === "admin" ? "Administrator" : "User"}
                </p>
                <div className="mt-4 space-y-2">
                  {role === "admin" ? (
                    <button
                      type="button"
                      onClick={() => handleNavigate("/admin")}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      Open Admin Panel
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </nav>

      {activeView === "feed" ? (
        <Dashboard
          username={username}
          readEvents={readEvents}
          availableCategories={availableCategories}
          selectedCategories={selectedCategories}
          selectedFilterCategory={selectedFilterCategory}
          selectedContentType={selectedContentType}
          selectedTimeRange={selectedTimeRange}
          onFilterCategoryChange={onFilterCategoryChange}
          onContentTypeChange={onContentTypeChange}
          onTimeRangeChange={onTimeRangeChange}
          featuredArticle={featuredArticle}
          articles={articles}
          onArticleOpen={onArticleOpen}
          feedStatus={feedStatus}
          onLoadMore={onLoadMore}
          hasMore={hasMore}
          offset={offset}
          limit={limit}
          isLiveFeed={isLiveFeed}
        />
      ) : (
        <AnalyticsBoard
          username={username}
          readEvents={readEvents}
          selectedCategories={selectedCategories}
        />
      )}
    </>
  );
}

function App() {
  const navigate = useNavigate();
  const initialSessionActive = parseBoolean(SESSION_STORAGE_KEY, false);
  // App-level state is intentionally centralized here and passed down via props.
  const [username, setUsername] = useState(() =>
    initialSessionActive ? parseString(USERNAME_STORAGE_KEY) : "",
  );
  const [role, setRole] = useState(() =>
    initialSessionActive ? sanitizeRole(parseString(ROLE_STORAGE_KEY, "user")) : "user",
  );
  const [sessionActive, setSessionActive] = useState(initialSessionActive);
  const [lastLoginTime, setLastLoginTime] = useState(() =>
    parseString(LAST_LOGIN_STORAGE_KEY, ""),
  );
  const [availableCategories, setAvailableCategories] = useState(parseCategoriesFromStorage);
  const [selectedCategories, setSelectedCategories] = useState(() =>
    parseSelectedCategories(parseCategoriesFromStorage()),
  );
  const [articles, setArticles] = useState(() =>
    parseArticlesFromStorage(parseCategoriesFromStorage()),
  );
  const [readEvents, setReadEvents] = useState(parseReadEvents);
  const [enabledSources, setEnabledSources] = useState(parseSources);
  const [selectedFilterCategory, setSelectedFilterCategory] = useState(() =>
    parseString(FILTER_CATEGORY_STORAGE_KEY, DEFAULT_FILTER_CATEGORY),
  );
  const [selectedContentType, setSelectedContentType] = useState(() =>
    parseString(FILTER_CONTENT_TYPE_STORAGE_KEY, DEFAULT_CONTENT_TYPE),
  );
  const [selectedTimeRange, setSelectedTimeRange] = useState(() => {
    const parsed = parseNumber(FILTER_TIME_RANGE_STORAGE_KEY, DEFAULT_TIME_RANGE_DAYS);
    return [1, 7, 30, 90].includes(parsed) ? parsed : DEFAULT_TIME_RANGE_DAYS;
  });
  const [debouncedFeedFilters, setDebouncedFeedFilters] = useState({
    selectedCategories: [],
    enabledSources: enabledSources,
    daysBack: DEFAULT_TIME_RANGE_DAYS,
    useCache: true,
  });
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [liveArticles, setLiveArticles] = useState([]);
  const [feedStatus, setFeedStatus] = useState({
    loading: false,
    loadingMore: false,
    warnings: [],
  });

  const personalizedArticles = useMemo(
    () => getArticlesForCategories(selectedCategories, articles),
    [articles, selectedCategories],
  );
  const feedArticles = liveArticles.length ? liveArticles : personalizedArticles;
  const featuredArticle = useMemo(
    () => getFeaturedArticle(selectedCategories, feedArticles),
    [feedArticles, selectedCategories],
  );

  // Persist session + preferences locally so refresh keeps user state.
  useEffect(() => {
    try {
      localStorage.setItem(USERNAME_STORAGE_KEY, username.trim());
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [username]);

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, sanitizeRole(role));
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem(
        AVAILABLE_CATEGORIES_STORAGE_KEY,
        JSON.stringify(availableCategories),
      );
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [availableCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(selectedCategories));
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [selectedCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articles));
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem(READ_EVENTS_STORAGE_KEY, JSON.stringify(readEvents));
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [readEvents]);

  useEffect(() => {
    try {
      localStorage.setItem(ENABLED_SOURCES_STORAGE_KEY, JSON.stringify(enabledSources));
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [enabledSources]);

  useEffect(() => {
    try {
      localStorage.setItem(FILTER_CATEGORY_STORAGE_KEY, selectedFilterCategory);
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [selectedFilterCategory]);

  useEffect(() => {
    try {
      localStorage.setItem(FILTER_CONTENT_TYPE_STORAGE_KEY, selectedContentType);
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [selectedContentType]);

  useEffect(() => {
    try {
      localStorage.setItem(FILTER_TIME_RANGE_STORAGE_KEY, String(selectedTimeRange));
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [selectedTimeRange]);

  useEffect(() => {
    try {
      if (sessionActive) {
        localStorage.setItem(SESSION_STORAGE_KEY, "true");
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [sessionActive]);

  useEffect(() => {
    try {
      if (lastLoginTime) {
        localStorage.setItem(LAST_LOGIN_STORAGE_KEY, lastLoginTime);
      } else {
        localStorage.removeItem(LAST_LOGIN_STORAGE_KEY);
      }
    } catch {
      // Local storage may be blocked in private mode.
    }
  }, [lastLoginTime]);

  useEffect(() => {
    // If selected category is no longer valid, reset filter safely.
    if (
      selectedFilterCategory !== DEFAULT_FILTER_CATEGORY &&
      !selectedCategories.includes(selectedFilterCategory)
    ) {
      setSelectedFilterCategory(DEFAULT_FILTER_CATEGORY);
    }
  }, [selectedCategories, selectedFilterCategory]);

  useEffect(() => {
    if (!["All", "News", "Blogs"].includes(selectedContentType)) {
      setSelectedContentType(DEFAULT_CONTENT_TYPE);
    }
  }, [selectedContentType]);

  useEffect(() => {
    if (![1, 7, 30, 90].includes(selectedTimeRange)) {
      setSelectedTimeRange(DEFAULT_TIME_RANGE_DAYS);
    }
  }, [selectedTimeRange]);

  useEffect(() => {
    // Debounce filter changes so API is not called on every tiny UI interaction.
    const timer = setTimeout(() => {
      const categoryFilter =
        selectedFilterCategory === DEFAULT_FILTER_CATEGORY
          ? selectedCategories
          : selectedCategories.filter((category) => category === selectedFilterCategory);

      const sourceFilter = getContentTypeSources(selectedContentType, enabledSources);
      const isDefaultFeedView =
        selectedFilterCategory === DEFAULT_FILTER_CATEGORY &&
        selectedContentType === DEFAULT_CONTENT_TYPE &&
        selectedTimeRange === DEFAULT_TIME_RANGE_DAYS;

      // We use `days_back` so backend can keep a simple, source-agnostic date window.
      setDebouncedFeedFilters({
        selectedCategories: categoryFilter,
        enabledSources: sourceFilter,
        daysBack: selectedTimeRange,
        useCache: isDefaultFeedView,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [
    selectedFilterCategory,
    selectedCategories,
    selectedContentType,
    selectedTimeRange,
    enabledSources,
  ]);

  // Pulls live feed from backend whenever applied filters change.
  useEffect(() => {
    let cancelled = false;

    if (!debouncedFeedFilters.selectedCategories.length) {
      setLiveArticles([]);
      setHasMore(false);
      setOffset(0);
      setFeedStatus({ loading: false, loadingMore: false, warnings: [] });
      return () => {
        cancelled = true;
      };
    }

    // Show local dataset instantly, then replace with first live page in background.
    setLimit(20);
    setLiveArticles([]);
    setOffset(0);
    setHasMore(true);

    const loadLiveNews = async () => {
      setFeedStatus({ loading: true, loadingMore: false, warnings: [] });
      try {
        const { articles: fetchedArticles, warnings } = await fetchLiveArticles({
          selectedCategories: debouncedFeedFilters.selectedCategories,
          enabledSources: debouncedFeedFilters.enabledSources,
          daysBack: debouncedFeedFilters.daysBack,
          limit,
          offset: 0,
          useCache: debouncedFeedFilters.useCache,
        });

        if (cancelled) return;
        setLiveArticles(mergeArticlesWithoutDuplicates([], fetchedArticles));
        setHasMore(fetchedArticles.length === limit);
        setFeedStatus({ loading: false, loadingMore: false, warnings });
      } catch (error) {
        if (cancelled) return;
        setLiveArticles([]);
        setHasMore(false);
        setFeedStatus({
          loading: false,
          loadingMore: false,
          warnings: [error?.message || "Could not fetch live news."],
        });
      }
    };

    loadLiveNews();

    return () => {
      cancelled = true;
    };
  }, [debouncedFeedFilters, limit]);

  const handleLoadMore = async () => {
    if (
      !debouncedFeedFilters.selectedCategories.length ||
      !hasMore ||
      feedStatus.loadingMore ||
      feedStatus.loading
    ) {
      return;
    }

    const nextOffset = offset + limit;
    setFeedStatus((prev) => ({ ...prev, loadingMore: true, warnings: [] }));

    try {
      const { articles: fetchedArticles, warnings } = await fetchLiveArticles({
        selectedCategories: debouncedFeedFilters.selectedCategories,
        enabledSources: debouncedFeedFilters.enabledSources,
        daysBack: debouncedFeedFilters.daysBack,
        limit,
        offset: nextOffset,
        useCache: false,
      });

      setOffset(nextOffset);
      setLiveArticles((prev) => mergeArticlesWithoutDuplicates(prev, fetchedArticles));
      setHasMore(fetchedArticles.length === limit);
      setFeedStatus((prev) => ({ ...prev, loadingMore: false, warnings }));
    } catch (error) {
      setFeedStatus((prev) => ({
        ...prev,
        loadingMore: false,
        warnings: [error?.message || "Could not load more articles."],
      }));
    }
  };

  // Handles both user and admin login (admin requires password).
  const handleLogin = ({ password } = {}) => {
    const normalized = username.trim();
    if (!normalized) {
      return { ok: false, error: "Username is required." };
    }

    const isAdminUser = normalized.toLowerCase() === ADMIN_USERNAME;
    if (isAdminUser && password !== ADMIN_PASSWORD) {
      return { ok: false, error: "Invalid admin credentials." };
    }

    const nextRole = isAdminUser ? "admin" : "user";
    // We persist role/session metadata only (never password) for safer client storage.
    setRole(nextRole);
    setUsername(normalized);
    setLastLoginTime(new Date().toISOString());
    setSessionActive(true);
    navigate(nextRole === "admin" ? "/admin" : "/categories", { replace: true });
    return { ok: true };
  };

  // Logout clears in-memory session and returns to login route.
  const handleLogout = () => {
    setSessionActive(false);
    setUsername("");
    setRole("user");
    navigate("/login", { replace: true });
  };

  // Each article open is tracked as an analytics event.
  const handleArticleOpen = (article) => {
    setReadEvents((prev) => [
      ...prev,
      {
        articleId: article.id,
        category: article.category,
        level: article.level,
        viewedAt: new Date().toISOString(),
      },
    ]);
  };

  // Admin article CRUD handlers.
  const addArticle = (draft) => {
    setArticles((prev) => [normalizeArticle(draft, draft.category), ...prev]);
  };

  const updateArticle = (id, updates) => {
    setArticles((prev) =>
      prev.map((article) =>
        article.id === id
          ? normalizeArticle({ ...article, ...updates, id }, updates.category)
          : article,
      ),
    );
  };

  const deleteArticle = (id) => {
    setArticles((prev) => prev.filter((article) => article.id !== id));
    setReadEvents((prev) => prev.filter((event) => event.articleId !== id));
  };

  // Admin category CRUD handlers.
  const addCategory = (category) => {
    setAvailableCategories((prev) => {
      if (prev.includes(category)) return prev;
      return [...prev, category];
    });
  };

  const renameCategory = (fromCategory, toCategory) => {
    if (fromCategory === toCategory) return;
    setAvailableCategories((prev) =>
      prev.map((category) => (category === fromCategory ? toCategory : category)),
    );
    setSelectedCategories((prev) =>
      prev.map((category) => (category === fromCategory ? toCategory : category)),
    );
    setArticles((prev) =>
      prev.map((article) =>
        article.category === fromCategory ? { ...article, category: toCategory } : article,
      ),
    );
    setReadEvents((prev) =>
      prev.map((event) =>
        event.category === fromCategory ? { ...event, category: toCategory } : event,
      ),
    );
  };

  const removeCategory = (category) => {
    setAvailableCategories((prev) => prev.filter((item) => item !== category));
    setSelectedCategories((prev) => prev.filter((item) => item !== category));
    setArticles((prev) => prev.filter((article) => article.category !== category));
    setReadEvents((prev) => prev.filter((event) => event.category !== category));
  };

  // Source toggles control which backend providers are queried.
  const toggleSource = (source) => {
    setEnabledSources((prev) =>
      prev.includes(source) ? prev.filter((item) => item !== source) : [...prev, source],
    );
  };

  return (
    <div className="app-shell text-slate-900">
      <Routes>
        <Route
          path="/"
          element={
            !username ? (
              <Navigate to="/login" replace />
            ) : role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : selectedCategories.length >= 2 ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/categories" replace />
            )
          }
        />

        <Route
          path="/login"
          element={
            <LoginScreen username={username} setUsername={setUsername} onLogin={handleLogin} />
          }
        />

        <Route
          path="/categories"
          element={
            <RequireAuth username={username}>
              <CategorySelection
                categories={availableCategories}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                onContinue={() => navigate("/dashboard")}
              />
            </RequireAuth>
          }
        />

        <Route element={<RequireAuth username={username} />}>
          <Route element={<RequireCategorySetup selectedCategories={selectedCategories} />}>
            <Route
              path="/dashboard"
              element={
                <UserLayout
                  username={username}
                  role={role}
                  readEvents={readEvents}
                  availableCategories={availableCategories}
                  selectedCategories={selectedCategories}
                  selectedFilterCategory={selectedFilterCategory}
                  selectedContentType={selectedContentType}
                  selectedTimeRange={selectedTimeRange}
                  onFilterCategoryChange={setSelectedFilterCategory}
                  onContentTypeChange={setSelectedContentType}
                  onTimeRangeChange={setSelectedTimeRange}
                  featuredArticle={featuredArticle}
                  articles={feedArticles}
                  onArticleOpen={handleArticleOpen}
                  onLogout={handleLogout}
                  feedStatus={feedStatus}
                  onLoadMore={handleLoadMore}
                  hasMore={hasMore}
                  offset={offset}
                  limit={limit}
                  isLiveFeed={liveArticles.length > 0}
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <UserLayout
                  username={username}
                  role={role}
                  readEvents={readEvents}
                  availableCategories={availableCategories}
                  selectedCategories={selectedCategories}
                  selectedFilterCategory={selectedFilterCategory}
                  selectedContentType={selectedContentType}
                  selectedTimeRange={selectedTimeRange}
                  onFilterCategoryChange={setSelectedFilterCategory}
                  onContentTypeChange={setSelectedContentType}
                  onTimeRangeChange={setSelectedTimeRange}
                  featuredArticle={featuredArticle}
                  articles={feedArticles}
                  onArticleOpen={handleArticleOpen}
                  onLogout={handleLogout}
                  feedStatus={feedStatus}
                  onLoadMore={handleLoadMore}
                  hasMore={hasMore}
                  offset={offset}
                  limit={limit}
                  isLiveFeed={liveArticles.length > 0}
                />
              }
            />
          </Route>
        </Route>

        <Route element={<RequireAdmin username={username} role={role} />}>
          <Route
            path="/admin"
            element={<AdminLayout username={username} role={role} onLogout={handleLogout} />}
          >
            <Route
              index
              element={<AdminDashboard articles={articles} readEvents={readEvents} />}
            />
            <Route
              path="articles"
              element={
                <ArticleManager
                  articles={articles}
                  categories={availableCategories}
                  onCreate={addArticle}
                  onUpdate={updateArticle}
                  onDelete={deleteArticle}
                />
              }
            />
            <Route
              path="categories"
              element={
                <CategoryManager
                  categories={availableCategories}
                  onAddCategory={addCategory}
                  onRenameCategory={renameCategory}
                  onRemoveCategory={removeCategory}
                />
              }
            />
            <Route
              path="sources"
              element={
                <SourceManager
                  enabledSources={enabledSources}
                  onToggleSource={toggleSource}
                />
              }
            />
            <Route
              path="analytics"
              element={<AdminAnalytics readEvents={readEvents} articles={articles} />}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
