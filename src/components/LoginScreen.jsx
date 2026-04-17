import { useState } from "react";

function LoginScreen({ username, setUsername, onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Delegates auth decision to App-level handler and keeps local UI errors here.
  const handleLogin = () => {
    if (!username.trim()) {
      setError("Username is required.");
      return;
    }
    const result = onLogin?.({ password });
    if (result?.ok === false) {
      setError(result.error || "Sign in failed.");
      return;
    }
    setError("");
    setPassword("");
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-10">
      <div className="grid w-full gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="hero-panel animate-fade-in-up">
          <div className="hero-chip">TechPulse Editorial Feed</div>
          <h1 className="mt-5 max-w-xl text-4xl font-semibold leading-tight text-white md:text-5xl">
            Daily technical stories curated by category and level.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-100/90 md:text-base">
            Choose your interests once. Get a modern news-style dashboard with
            local article recommendations across web, AI, data, cloud, security,
            and DevOps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
            <span className="hero-badge">Editor Picks</span>
            <span className="hero-badge">Category Driven</span>
            <span className="hero-badge">Fast & Local</span>
          </div>
        </section>

        <section className="card animate-fade-in-up p-8 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Sign In
          </p>
          <h2 className="section-title mt-3 text-3xl">Welcome to TechPulse</h2>
          <p className="text-muted mt-2">
            Enter a username to personalize your dashboard.
          </p>

          <label className="mt-7 block text-sm font-medium text-slate-700">
            Username
          </label>
          <input
            type="text"
            placeholder="e.g. Saurabh"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          />

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Password (only for admin)
          </label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          />

          <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Admin credentials are configured using{" "}
            <strong>VITE_ADMIN_USERNAME</strong> and <strong>VITE_ADMIN_PASSWORD</strong>{" "}
            in your frontend <code>.env</code>.
          </p>
          {error ? (
            <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>
          ) : null}

          <button
            onClick={handleLogin}
            className="mt-6 w-full rounded-2xl bg-slate-900 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus:ring-2 focus:ring-slate-300 focus:outline-none"
          >
            Continue
          </button>
        </section>
      </div>
    </div>
  );
}

export default LoginScreen;
