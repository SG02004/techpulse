import { useMemo } from "react";
import { getTopCategory } from "../../utils/adminMetrics";

function AdminDashboard({ articles, readEvents }) {
  // Derived dashboard KPIs recompute only when source arrays change.
  const metrics = useMemo(() => {
    const totalArticles = articles.length;
    const totalReads = readEvents.length;
    const mostReadCategory = getTopCategory(readEvents);

    return {
      totalArticles,
      totalReads,
      mostReadCategory,
      totalUsers: 12,
    };
  }, [articles, readEvents]);

  return (
    <section>
      <h2 className="text-2xl font-semibold text-slate-900">Admin Dashboard</h2>
      <p className="mt-2 text-sm text-slate-600">
        Overview of platform content and user engagement.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Total Articles
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">
            {metrics.totalArticles}
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Total Users
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">
            {metrics.totalUsers}
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Most Read Category
          </p>
          <p className="mt-3 text-xl font-semibold text-slate-900">
            {metrics.mostReadCategory}
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Total Reads
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">
            {metrics.totalReads}
          </p>
        </article>
      </div>
    </section>
  );
}

export default AdminDashboard;
