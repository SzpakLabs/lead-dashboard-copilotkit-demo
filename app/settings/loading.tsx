import { Settings2 } from "lucide-react";

export default function SettingsLoading() {
  return (
    <div className="ops-console min-h-screen" data-density="comfortable">
      <header className="ops-command-bar">
        <div className="ops-command-identity">
          <div className="min-w-0">
            <p className="ops-eyebrow">
              <Settings2 className="size-3.5" />
              Settings
            </p>
            <h1>Workspace settings</h1>
          </div>
        </div>
        <nav className="ops-primary-nav" aria-label="Primary">
          <span className="ops-nav-link">
            <Settings2 className="size-4" />
            <span>Settings</span>
          </span>
        </nav>
      </header>
      <main id="ops-main-content" tabIndex={-1}>
        <div className="ops-page-skeleton">
          <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
          <div className="ops-skeleton-grid">
            <div className="ops-skeleton-card" />
            <div className="ops-skeleton-card" />
          </div>
        </div>
      </main>
    </div>
  );
}
