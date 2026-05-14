import { useEffect, useMemo, useState } from "react";
import LearningPath from "./LearningPath";
import Quiz from "./Quiz";

const DAILY_GOAL_STORAGE_KEY = "techpulse.dailyGoal";
const DEFAULT_DAILY_GOAL = 5;

// Formats ISO date strings into a readable UI date.
function formatPublishedDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Dashboard({
  username,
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
  feedStatus,
  onLoadMore,
  hasMore,
  offset,
  limit,
  isLiveFeed,
}) {
  // Holds the currently opened article for modal view.
  const [activeArticle, setActiveArticle] = useState(null);
  const [showLearningPath, setShowLearningPath] = useState(false);
  const [quizArticle, setQuizArticle] = useState(null);
  const [dailyGoal, setDailyGoal] = useState(() => {
    try {
      const stored = Number(localStorage.getItem(DAILY_GOAL_STORAGE_KEY));
      return Number.isFinite(stored) && stored > 0 ? stored : DEFAULT_DAILY_GOAL;
    } catch {
      return DEFAULT_DAILY_GOAL;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DAILY_GOAL_STORAGE_KEY, String(dailyGoal));
    } catch {
      // Daily goal persistence is optional.
    }
  }, [dailyGoal]);

  const todayReadEvents = useMemo(
    () =>
      readEvents.filter(
        (event) =>
          new Date(event.viewedAt).toDateString() === new Date().toDateString(),
      ),
    [readEvents],
  );
  const goalProgressCount = Math.min(todayReadEvents.length, dailyGoal);
  const goalProgressPercent = Math.round((goalProgressCount / dailyGoal) * 100);
  const goalMessage =
    todayReadEvents.length >= dailyGoal ? "You're doing great!" : "Keep learning!";

  const categoryFilterOptions = useMemo(() => {
    const inUse = selectedCategories.length ? selectedCategories : availableCategories;
    return ["All Categories", ...inUse];
  }, [availableCategories, selectedCategories]);

  const secondaryArticles = featuredArticle
    ? articles.filter((article) => article.id !== featuredArticle.id)
    : articles;

  const openArticle = (article) => {
    // Track read event at the app layer whenever a card is opened.
    setActiveArticle(article);
    onArticleOpen?.(article);
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-6 py-12">
      <header className="card animate-fade-in-up p-7 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Today&apos;s Briefing
            </p>
            <h1 className="section-title mt-3 text-3xl">
              Welcome back, {username}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowLearningPath(true)}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              🧠 My Learning Path
            </button>
            {selectedCategories.map((category) => (
              <span key={category} className="pill">
                {category}
              </span>
            ))}
          </div>
        </div>
      </header>

      <section className="card animate-fade-in-up mt-6 p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid gap-4 sm:grid-cols-3 lg:flex-1">
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Category
              <select
                value={selectedFilterCategory}
                onChange={(event) => onFilterCategoryChange?.(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
              >
                {categoryFilterOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Content Type
              <select
                value={selectedContentType}
                onChange={(event) => onContentTypeChange?.(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
              >
                <option value="All">All</option>
                <option value="News">News</option>
                <option value="Blogs">Blogs</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Time Range
              <select
                value={selectedTimeRange}
                onChange={(event) => onTimeRangeChange?.(Number(event.target.value))}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
              >
                <option value={1}>Last 24 hours</option>
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 3 months</option>
              </select>
            </label>
          </div>

          <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-4 lg:max-w-md">
            {/* Daily goal is based on today's readEvents so progress updates instantly on article open. */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                  Daily Learning Goal
                </p>
                <p className="mt-2 text-sm font-semibold text-emerald-900">
                  {goalProgressCount} / {dailyGoal} articles
                </p>
                <p className="mt-1 text-xs text-emerald-800">{goalMessage}</p>
              </div>
              <label className="text-xs font-medium text-emerald-800">
                Goal
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={dailyGoal}
                  onChange={(event) =>
                    setDailyGoal(Math.max(1, Number(event.target.value) || DEFAULT_DAILY_GOAL))
                  }
                  className="mt-1 w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>
            <div className="mt-3 h-2.5 w-full rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${Math.min(goalProgressPercent, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {featuredArticle ? (
        <section className="card animate-fade-in-up mt-6 overflow-hidden p-0">
          <button
            type="button"
            onClick={() => openArticle(featuredArticle)}
            className="w-full cursor-pointer text-left"
          >
            <img
              src={featuredArticle.image}
              alt={featuredArticle.title}
              className="h-52 w-full object-cover md:h-64"
              loading="lazy"
            />
            <div className="featured-grid">
              <div className="featured-accent" />
              <div className="px-6 py-8 md:px-8 md:py-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  Featured Story
                </p>
                <h2 className="mt-3 text-2xl font-semibold leading-tight text-slate-900 md:text-3xl">
                  {featuredArticle.title}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
                  {featuredArticle.excerpt}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="pill">{featuredArticle.category}</span>
                  <span>{featuredArticle.readTime}</span>
                  <span>{formatPublishedDate(featuredArticle.publishedAt)}</span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 font-medium text-emerald-800">
                    {featuredArticle.level}
                  </span>
                </div>
              </div>
            </div>
          </button>
        </section>
      ) : null}

      <section className="mt-8">
        <h3 className="section-title text-2xl">Recommended Articles</h3>
        <p className="text-muted mt-2">
          Click any article to open its summary and details.
        </p>
        {feedStatus?.loading ? (
          <div className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-300 border-t-emerald-700" />
            <span>Fetching live tech news from enabled sources...</span>
          </div>
        ) : null}
        {feedStatus?.warnings?.length ? (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            {feedStatus.warnings[0]}
          </div>
        ) : null}

        {secondaryArticles.length === 0 ? (
          <div className="card mt-6 p-8 text-center">
            <h4 className="text-lg font-semibold text-slate-800">
              No articles available yet
            </h4>
            <p className="text-muted mt-2">
              Try selecting different categories to populate your feed.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryArticles.map((article) => (
              <article
                key={article.id}
                className="card overflow-hidden p-0 text-left transition hover:-translate-y-1"
              >
                <button
                  type="button"
                  onClick={() => openArticle(article)}
                  className="w-full cursor-pointer text-left"
                >
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-40 w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-6">
                    <p className="text-xs font-medium tracking-wide text-emerald-700">
                      {article.category}
                    </p>
                    <h4 className="article-title mt-2 text-lg font-semibold leading-tight text-slate-900">
                      {article.title}
                    </h4>
                    <p className="article-excerpt text-muted mt-3 text-sm">
                      {article.excerpt}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span>{article.readTime}</span>
                      <span>{formatPublishedDate(article.publishedAt)}</span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                        {article.level}
                      </span>
                    </div>
                  </div>
                </button>
                <div className="px-6 pb-5">
                  <button
                    type="button"
                    onClick={() =>
                      setQuizArticle({
                        title: article.title,
                        excerpt: article.excerpt,
                      })
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    📝 Test Yourself
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination keeps API usage low by loading another page only on user action. */}
        {!feedStatus?.loading && isLiveFeed && secondaryArticles.length > 0 ? (
          <div className="mt-8 flex flex-col items-center gap-3">
            {hasMore ? (
              <button
                type="button"
                onClick={onLoadMore}
                disabled={feedStatus?.loadingMore}
                className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {feedStatus?.loadingMore
                  ? "Loading..."
                  : `Load More (${offset + limit} shown)`}
              </button>
            ) : (
              <p className="text-sm font-medium text-slate-600">
                No more articles available
              </p>
            )}
            {feedStatus?.loadingMore ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600" />
                <span>Fetching next 20 articles...</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {activeArticle ? (
        <div
          className="modal-backdrop"
          role="button"
          tabIndex={0}
          onClick={() => setActiveArticle(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "Enter") {
              setActiveArticle(null);
            }
          }}
        >
          <article
            className="modal-card card"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              className="h-56 w-full rounded-2xl object-cover"
            />

            <div className="mt-6 flex items-center justify-between gap-3">
              <span className="pill">{activeArticle.category}</span>
              <div className="flex items-center gap-2">
                {activeArticle.url ? (
                  <a
                    href={activeArticle.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 transition hover:bg-emerald-100"
                  >
                    Read full article
                  </a>
                ) : null}
                <button
                  type="button"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
                  onClick={() => setActiveArticle(null)}
                >
                  Close
                </button>
              </div>
            </div>

            <h4 className="section-title mt-5 text-2xl">{activeArticle.title}</h4>
            <p className="text-muted mt-4 leading-7">{activeArticle.summary}</p>
            {activeArticle.whyItMatters ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
                  Why It Matters
                </p>
                <p className="mt-2 text-sm leading-6 text-emerald-900">
                  {activeArticle.whyItMatters}
                </p>
              </div>
            ) : null}
            {activeArticle.skillsCovered?.length ? (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Skills Covered
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeArticle.skillsCovered.map((skill) => (
                    <span
                      key={`${activeArticle.id}-${skill}`}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span>{activeArticle.readTime}</span>
              <span>{formatPublishedDate(activeArticle.publishedAt)}</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 font-medium text-emerald-800">
                {activeArticle.level}
              </span>
            </div>
          </article>
        </div>
      ) : null}

      <LearningPath
        isOpen={showLearningPath}
        onClose={() => setShowLearningPath(false)}
        readEvents={readEvents}
        categories={selectedCategories}
      />
      <Quiz
        isOpen={quizArticle !== null}
        onClose={() => setQuizArticle(null)}
        article={quizArticle}
      />
    </div>
  );
}

export default Dashboard;
