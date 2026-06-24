import { LayoutDashboard } from "lucide-react";

export default function ConsoleLoading() {
  return (
    <div className="ops-console min-h-screen" data-density="comfortable">
      <header className="ops-command-bar">
        <div className="ops-command-identity">
          <div className="min-w-0">
            <p className="ops-eyebrow">
              <LayoutDashboard className="size-3.5" />
              Console
            </p>
            <h1>Lead workspace</h1>
          </div>
        </div>
        <nav className="ops-primary-nav" aria-label="Primary">
          <span className="ops-nav-link is-active">
            <LayoutDashboard className="size-4" />
            <span>Console</span>
          </span>
        </nav>
      </header>
      <main id="ops-main-content" tabIndex={-1}>
        <div className="ops-page-skeleton">
          <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
          <div className="ops-skeleton-bar ops-skeleton-bar--medium" />
          <div className="ops-skeleton-grid">
            <div className="ops-skeleton-card" />
            <div className="ops-skeleton-card" />
            <div className="ops-skeleton-card" />
          </div>
        </div>
      </main>
    </div>
  );
}
