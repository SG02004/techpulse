function CategorySelection({
  categories,
  selectedCategories,
  setSelectedCategories,
  onContinue,
}) {
  const toggleCategory = (category) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else if (selectedCategories.length < 3) {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleNext = () => {
    if (selectedCategories.length < 2) return;
    onContinue?.();
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-6 py-14">
      <div className="card animate-fade-in-up p-8 md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Personalize Feed
            </p>
            <h2 className="section-title mt-3 text-3xl">Select 2-3 Categories</h2>
            <p className="text-muted mt-2">
              Choose topics you want to follow. You can update this anytime by
              refreshing your setup.
            </p>
          </div>
          <div className="pill text-sm">{selectedCategories.length}/3 selected</div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const isSelected = selectedCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleCategory(category)}
                aria-pressed={isSelected}
                className={`rounded-2xl border px-5 py-5 text-left transition ${
                  isSelected
                    ? "border-slate-900 bg-slate-900 text-white shadow-lg"
                    : "border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md"
                }`}
              >
                <p className="font-medium">{category}</p>
                <p
                  className={`mt-2 text-xs ${
                    isSelected ? "text-slate-200" : "text-slate-500"
                  }`}
                >
                  {isSelected ? "Selected for your feed" : "Tap to include"}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Pick at least 2 categories to continue.
          </p>
          <button
            onClick={handleNext}
            disabled={selectedCategories.length < 2}
            className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default CategorySelection;
