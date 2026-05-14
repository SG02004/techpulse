import { normalizeArticle } from "../data/articles";

const DEFAULT_BACKEND_URL = "http://127.0.0.1:8000";
const FEED_CACHE_KEY = "techpulse.feedCache";
const FEED_CACHE_TTL_MS = 10 * 60 * 1000;

// Reads backend URL from Vite env and falls back to local FastAPI server.
function getBackendBaseUrl() {
  const fromEnv = import.meta.env.VITE_BACKEND_BASE_URL;
  if (typeof fromEnv === "string" && fromEnv.trim()) {
    return fromEnv.replace(/\/+$/, "");
  }
  return DEFAULT_BACKEND_URL;
}

// Converts backend article objects into the shape expected by the frontend UI.
function toTechPulseShape(articles = []) {
  return articles.map((item) =>
    normalizeArticle(
      {
        id: item.id,
        title: item.title,
        excerpt: item.excerpt,
        summary: item.summary,
        category: item.category,
        level: item.level,
        readTime: item.readTime,
        publishedAt: item.publishedAt,
        image: item.image,
        url: item.url,
        whyItMatters: item.whyItMatters,
        skillsCovered: item.skillsCovered,
      },
      item.category,
    ),
  );
}

// Builds `/api/feed` URL with the exact query params expected by backend.
function buildFeedUrl({ selectedCategories, enabledSources, daysBack, limit, offset }) {
  const url = new URL(`${getBackendBaseUrl()}/api/feed`);
  url.searchParams.set("categories", selectedCategories.join(","));
  url.searchParams.set("enabled_sources", enabledSources.join(","));
  url.searchParams.set("days_back", String(daysBack));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));
  return url;
}

function toWarningList(value) {
  return Array.isArray(value) ? value : [];
}

function readFeedCache() {
  try {
    const raw = localStorage.getItem(FEED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.data) || typeof parsed.timestamp !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeFeedCache(data = [], selectedCategories = [], enabledSources = [], daysBack = 7) {
  try {
    localStorage.setItem(
      FEED_CACHE_KEY,
      JSON.stringify({
        data,
        timestamp: Date.now(),
        categories: selectedCategories,
        sources: enabledSources,
        daysBack,
      }),
    );
  } catch {
    // Cache is optional; ignore storage errors.
  }
}

function isCacheValid(cache, selectedCategories, enabledSources, daysBack) {
  if (!cache) return false;
  if (Date.now() - cache.timestamp > FEED_CACHE_TTL_MS) return false;
  const cacheCategories = JSON.stringify(cache.categories || []);
  const currentCategories = JSON.stringify(selectedCategories);
  const cacheSources = JSON.stringify(cache.sources || []);
  const currentSources = JSON.stringify(enabledSources);
  const cacheDaysBack = Number(cache.daysBack || 7);
  return (
    cacheCategories === currentCategories &&
    cacheSources === currentSources &&
    cacheDaysBack === daysBack
  );
}

// Fetches live feed from backend and returns normalized articles + non-blocking warnings.
export async function fetchLiveArticles({
  selectedCategories = [],
  enabledSources = [],
  daysBack = 7,
  limit = 20,
  offset = 0,
  useCache = true,
}) {
  if (!selectedCategories.length) {
    return { articles: [], warnings: [] };
  }

  // To minimize API calls, only the first page can be served from short-lived cache.
  if (offset === 0 && useCache) {
    const cached = readFeedCache();
    if (isCacheValid(cached, selectedCategories, enabledSources, daysBack)) {
      return { articles: toTechPulseShape(cached.data), warnings: [] };
    }
  }

  const response = await fetch(
    buildFeedUrl({ selectedCategories, enabledSources, daysBack, limit, offset }),
  );
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Too many requests right now. Please wait a minute and refresh.");
    }
    throw new Error(`Backend feed request failed (${response.status}).`);
  }

  const data = await response.json();
  const normalized = toTechPulseShape(data.articles || []).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  // Load-more pages are intentionally not cached to keep cache small and fresh.
  if (offset === 0 && useCache && normalized.length > 0) {
    writeFeedCache(normalized, selectedCategories, enabledSources, daysBack);
  }

  return {
    articles: normalized,
    warnings: toWarningList(data.warnings),
  };
}

export async function generateLearningPath(readEvents, categories) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/learning-path`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read_events: readEvents, categories: categories }),
    });
    return await response.json();
  } catch {
    return { error: "Request failed" };
  }
}

export async function generateQuiz(title, excerpt) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title, excerpt: excerpt }),
    });
    return await response.json();
  } catch {
    return { error: "Request failed" };
  }
}
