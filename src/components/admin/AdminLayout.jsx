import { Link, NavLink, Outlet } from "react-router-dom";

const adminLinks = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/articles", label: "Articles" },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/sources", label: "Sources" },
  { to: "/admin/analytics", label: "Analytics" },
];

function AdminLayout({ username, role, onLogout }) {
  // Shared shell for all `/admin/*` routes with sidebar + nested page content.
  return (
    <div className="mx-auto grid min-h-screen w-full max-w-7xl gap-5 px-4 py-5 md:grid-cols-[240px_1fr]">
      <aside className="card p-4 md:p-5">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Admin Mode
          </p>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">TechPulse</h1>
          <p className="mt-1 text-sm text-slate-600">Signed in as {username}</p>
        </div>

        <nav className="space-y-2">
          {adminLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `block rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Back to Feed
        </Link>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Profile
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-800">{username}</p>
          <p className="text-xs text-slate-500">
            Role: {role === "admin" ? "Administrator" : "User"}
          </p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="card min-h-[70vh] p-5 md:p-7">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
