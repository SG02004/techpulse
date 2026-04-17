const LEVEL_ORDER = ["Beginner", "Intermediate", "Advanced"];

function getCountsByKey(items, key) {
  return items.reduce((acc, item) => {
    const value = item[key];
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

function resolveTopLabel(counts, fallback) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] ?? fallback;
}

function AnalyticsBoard({ username, readEvents, selectedCategories }) {
  const totalRead = readEvents.length;
  const uniqueRead = new Set(readEvents.map((event) => event.articleId)).size;

  const categoryCounts = getCountsByKey(readEvents, "category");
  const levelCounts = getCountsByKey(readEvents, "level");

  const topInterest = resolveTopLabel(categoryCounts, "None yet");
  const topLearningLevel = resolveTopLabel(levelCounts, "None yet");

  const categorySeries = [...selectedCategories]
    .map((category) => ({
      label: category,
      value: categoryCounts[category] ?? 0,
    }))
    .sort((a, b) => b.value - a.value);

  const maxCategoryValue = Math.max(1, ...categorySeries.map((item) => item.value));

  const beginner = levelCounts.Beginner ?? 0;
  const intermediate = levelCounts.Intermediate ?? 0;
  const advanced = levelCounts.Advanced ?? 0;
  const totalLevel = beginner + intermediate + advanced;

  const beginnerAngle = totalLevel ? (beginner / totalLevel) * 360 : 120;
  const intermediateAngle = totalLevel ? (intermediate / totalLevel) * 360 : 120;
  const advancedAngle = totalLevel ? (advanced / totalLevel) * 360 : 120;

  const donutStyle = {
    background: `conic-gradient(
      #4f46e5 0deg ${beginnerAngle}deg,
      #7c8cf5 ${beginnerAngle}deg ${beginnerAngle + intermediateAngle}deg,
      #a6b2f8 ${beginnerAngle + intermediateAngle}deg ${beginnerAngle + intermediateAngle + advancedAngle}deg
    )`,
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10">
      <section className="animate-fade-in-up">
        <h1 className="section-title text-4xl">Personal Insights</h1>
        <p className="text-muted mt-2">
          Profile:{" "}
          <span className="font-semibold text-indigo-700">
            {username || "anonymous"}
          </span>{" "}
          mapped from {totalRead} interactions.
        </p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="card metric-card">
          <div className="metric-icon metric-indigo">📘</div>
          <div>
            <p className="metric-label">Total Read</p>
            <p className="metric-value">{totalRead}</p>
          </div>
        </article>
        <article className="card metric-card">
          <div className="metric-icon metric-rose">❤</div>
          <div>
            <p className="metric-label">Unique Articles</p>
            <p className="metric-value">{uniqueRead}</p>
          </div>
        </article>
        <article className="card metric-card">
          <div className="metric-icon metric-amber">⚡</div>
          <div>
            <p className="metric-label">Top Interest</p>
            <p className="metric-value metric-truncate">{topInterest}</p>
          </div>
        </article>
        <article className="card metric-card">
          <div className="metric-icon metric-emerald">◎</div>
          <div>
            <p className="metric-label">Learning Level</p>
            <p className="metric-value">{topLearningLevel}</p>
          </div>
        </article>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="card p-6 md:p-8">
          <h2 className="section-title text-2xl">Skill Interest Map</h2>
          <p className="text-muted mt-2 text-sm">
            Reading activity by category from your selected feed topics.
          </p>

          <div className="mt-8 space-y-4">
            {categorySeries.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="text-slate-500">{item.value}</span>
                </div>
                <div className="h-3 rounded-full bg-slate-200/70">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-[width] duration-300"
                    style={{ width: `${(item.value / maxCategoryValue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="card p-6 md:p-8">
          <h2 className="section-title text-2xl">Complexity Mix</h2>
          <p className="text-muted mt-2 text-sm">
            Distribution of reading across difficulty levels.
          </p>

          <div className="mt-6 flex flex-col items-center gap-7">
            <div className="donut-wrap">
              <div className="donut-ring" style={donutStyle} />
              <div className="donut-hole">{totalLevel}</div>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-600">
              {LEVEL_ORDER.map((level) => (
                <div key={level} className="flex items-center gap-2">
                  <span
                    className={`legend-dot ${
                      level === "Beginner"
                        ? "legend-beginner"
                        : level === "Intermediate"
                          ? "legend-intermediate"
                          : "legend-advanced"
                    }`}
                  />
                  <span>
                    {level} ({levelCounts[level] ?? 0})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}

export default AnalyticsBoard;
