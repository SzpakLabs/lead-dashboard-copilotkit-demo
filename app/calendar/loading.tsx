import { CalendarDays } from "lucide-react";

export default function CalendarLoading() {
  return (
    <div className="ops-console min-h-screen" data-density="comfortable">
      <header className="ops-command-bar">
        <div className="ops-command-identity">
          <div className="min-w-0">
            <p className="ops-eyebrow">
              <CalendarDays className="size-3.5" />
              Calendar
            </p>
            <h1>Follow-up schedule</h1>
          </div>
        </div>
        <nav className="ops-primary-nav" aria-label="Primary">
          <span className="ops-nav-link">
            <CalendarDays className="size-4" />
            <span>Calendar</span>
          </span>
        </nav>
      </header>
      <main id="ops-main-content" tabIndex={-1}>
        <div className="ops-page-skeleton">
          <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
          <div className="ops-skeleton-calendar" />
        </div>
      </main>
    </div>
  );
}
