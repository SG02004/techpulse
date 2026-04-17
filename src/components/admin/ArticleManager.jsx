import { useMemo, useState } from "react";

const EMPTY_FORM = {
  title: "",
  excerpt: "",
  category: "",
  level: "Beginner",
  readTime: "5 min read",
  publishedAt: "",
};

function ArticleManager({ articles, categories, onCreate, onUpdate, onDelete }) {
  const [formState, setFormState] = useState({
    ...EMPTY_FORM,
    category: categories[0] ?? "",
  });
  const [editingId, setEditingId] = useState(null);

  const sortedArticles = useMemo(
    () =>
      [...articles].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      ),
    [articles],
  );

  // Resets form to create mode with default category.
  const resetForm = () => {
    setFormState({ ...EMPTY_FORM, category: categories[0] ?? "" });
    setEditingId(null);
  };

  // Handles both "create" and "update" form submit paths.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.title.trim() || !formState.excerpt.trim() || !formState.category) {
      return;
    }

    if (editingId) {
      onUpdate(editingId, formState);
    } else {
      onCreate(formState);
    }
    resetForm();
  };

  // Loads selected article values into form for editing.
  const startEdit = (article) => {
    setEditingId(article.id);
    setFormState({
      title: article.title,
      excerpt: article.excerpt,
      category: article.category,
      level: article.level,
      readTime: article.readTime,
      publishedAt: article.publishedAt,
    });
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold text-slate-900">Article Management</h2>
      <p className="mt-2 text-sm text-slate-600">
        Add, edit, and remove articles from the local dataset.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-sm text-slate-700">
            Title
            <input
              type="text"
              value={formState.title}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, title: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm text-slate-700">
            Category
            <select
              value={formState.category}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, category: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-slate-700">
            Level
            <select
              value={formState.level}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, level: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </label>
          <label className="text-sm text-slate-700">
            Read Time
            <input
              type="text"
              value={formState.readTime}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, readTime: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm text-slate-700 md:col-span-2">
            Published At
            <input
              type="date"
              value={formState.publishedAt}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, publishedAt: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm text-slate-700 md:col-span-2">
            Excerpt
            <textarea
              rows={3}
              value={formState.excerpt}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, excerpt: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            {editingId ? "Update Article" : "Add Article"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {sortedArticles.map((article) => (
          <article
            key={article.id}
            className="rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">{article.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{article.excerpt}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {article.category} | {article.level} | {article.readTime} |{" "}
                  {article.publishedAt}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(article)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(article.id)}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ArticleManager;
