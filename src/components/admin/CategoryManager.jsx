import { useState } from "react";

function CategoryManager({ categories, onAddCategory, onRenameCategory, onRemoveCategory }) {
  const [newCategory, setNewCategory] = useState("");
  const [renameFrom, setRenameFrom] = useState(categories[0] ?? "");
  const [renameTo, setRenameTo] = useState("");
  const activeRenameFrom = categories.includes(renameFrom)
    ? renameFrom
    : (categories[0] ?? "");

  // Adds a new category after simple empty-string validation.
  const handleAdd = (event) => {
    event.preventDefault();
    if (!newCategory.trim()) return;
    onAddCategory(newCategory.trim());
    setNewCategory("");
  };

  // Renames the currently selected category key across the app.
  const handleRename = (event) => {
    event.preventDefault();
    if (!activeRenameFrom || !renameTo.trim()) return;
    onRenameCategory(activeRenameFrom, renameTo.trim());
    setRenameTo("");
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold text-slate-900">Category Management</h2>
      <p className="mt-2 text-sm text-slate-600">
        Maintain categories used in user onboarding and article tagging.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleAdd} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
            Add Category
          </h3>
          <input
            type="text"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="New category name"
            className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2"
          />
          <button
            type="submit"
            className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Add
          </button>
        </form>

        <form
          onSubmit={handleRename}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
            Rename Category
          </h3>
          <select
            value={activeRenameFrom}
            onChange={(event) => setRenameFrom(event.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={renameTo}
            onChange={(event) => setRenameTo(event.target.value)}
            placeholder="Renamed value"
            className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2"
          />
          <button
            type="submit"
            className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Rename
          </button>
        </form>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
          Existing Categories
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <div
              key={category}
              className="flex items-center gap-2 rounded-full border border-slate-300 px-3 py-1.5"
            >
              <span className="text-sm text-slate-700">{category}</span>
              <button
                type="button"
                onClick={() => onRemoveCategory(category)}
                className="text-xs font-semibold text-rose-600"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoryManager;
