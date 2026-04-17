const SOURCES = ["NewsAPI", "Dev.to", "GNews", "Company Blogs"];

function SourceManager({ enabledSources, onToggleSource }) {
  // Toggles decide which external providers backend should query for live feed.
  return (
    <section>
      <h2 className="text-2xl font-semibold text-slate-900">News Source Control</h2>
      <p className="mt-2 text-sm text-slate-600">
        Enable or disable real-time sources used by the user feed (last 7 days).
      </p>

      <div className="mt-6 space-y-3">
        {SOURCES.map((source) => {
          const enabled = enabledSources.includes(source);
          return (
            <label
              key={source}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3"
            >
              <div>
                <p className="font-medium text-slate-900">{source}</p>
                <p className="text-xs text-slate-500">
                  {enabled ? "Enabled" : "Disabled"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleSource(source)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  enabled
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {enabled ? "On" : "Off"}
              </button>
            </label>
          );
        })}
      </div>
    </section>
  );
}

export default SourceManager;
