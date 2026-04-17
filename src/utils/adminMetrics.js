export function getCountsByKey(items, key) {
  return items.reduce((acc, item) => {
    const value = item?.[key];
    if (!value) return acc;
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

export function getTopEntry(counts) {
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0] ?? null;
}

export function getTopCategory(readEvents) {
  const topCategory = getTopEntry(getCountsByKey(readEvents, "category"));
  return topCategory?.[0] ?? "None yet";
}

export function getMostOpenedArticle(readEvents, articles) {
  const topArticle = getTopEntry(getCountsByKey(readEvents, "articleId"));
  if (!topArticle) {
    return { title: "None yet", reads: 0 };
  }

  const [articleId, reads] = topArticle;
  const title =
    articles.find((article) => article.id === articleId)?.title ?? articleId;

  return { title, reads };
}

export function getReadDistributionByDifficulty(readEvents) {
  const base = { Beginner: 0, Intermediate: 0, Advanced: 0 };
  const counts = getCountsByKey(readEvents, "level");

  return {
    Beginner: counts.Beginner ?? base.Beginner,
    Intermediate: counts.Intermediate ?? base.Intermediate,
    Advanced: counts.Advanced ?? base.Advanced,
  };
}
