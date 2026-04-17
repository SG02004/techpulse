import { useMemo } from "react";
import {
  getMostOpenedArticle,
  getReadDistributionByDifficulty,
  getTopCategory,
} from "../../utils/adminMetrics";

function AdminAnalytics({ readEvents, articles }) {
  // Computes aggregate metrics from read event logs + article metadata.
  const analytics = useMemo(() => {
    const totalReads = readEvents.length;
    const topCategory = getTopCategory(readEvents);
    const mostOpenedArticle = getMostOpenedArticle(readEvents, articles);
    const levelDistribution = getReadDistributionByDifficulty(readEvents);

    return {
      totalReads,
      topCategory,
      mostOpenedArticle,
      levelDistribution,
    };
  }, [articles, readEvents]);

  return (
    <section>
      <h2 className="text-2xl font-semibold text-slate-900">Admin Analytics</h2>
      <p className="mt-2 text-sm text-slate-600">
        Aggregated engagement metrics derived from local read events.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Total Reads
          </p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {analytics.totalReads}
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Top Category
          </p>
          <p className="mt-2 text-xl font-semibold text-slate-900">
            {analytics.topCategory}
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 md:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Most Opened Article
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {analytics.mostOpenedArticle.title}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {analytics.mostOpenedArticle.reads} total opens
          </p>
        </article>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500">
          Read Distribution by Difficulty
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {Object.entries(analytics.levelDistribution).map(([level, count]) => (
            <div
              key={level}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
            >
              <p className="text-xs uppercase tracking-[0.1em] text-slate-500">{level}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{count}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AdminAnalytics;
