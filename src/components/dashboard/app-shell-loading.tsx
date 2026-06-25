import {
  CalendarDays,
  LayoutDashboard,
  Settings2,
  type LucideIcon
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type LoadingSection = "console" | "calendar" | "settings" | "intake" | "lead";

type AppShellLoadingProps = {
  activeSection: LoadingSection;
  children?: ReactNode;
  eyebrow: string;
  eyebrowIcon: ReactNode;
  title: string;
};

const navItems: Array<{
  icon: LucideIcon;
  label: string;
  section: LoadingSection;
}> = [
  {
    icon: LayoutDashboard,
    label: "Console",
    section: "console"
  },
  {
    icon: CalendarDays,
    label: "Calendar",
    section: "calendar"
  },
  {
    icon: Settings2,
    label: "Settings",
    section: "settings"
  }
];

export function AppShellLoading({
  activeSection,
  children,
  eyebrow,
  eyebrowIcon,
  title
}: AppShellLoadingProps) {
  return (
    <div
      className="ops-console min-h-screen"
      data-density="comfortable"
      id="ops-app-shell"
    >
      <header className="ops-command-bar" aria-busy="true">
        <div className="ops-command-identity">
          <div className="min-w-0">
            <p className="ops-eyebrow">
              {eyebrowIcon}
              {eyebrow}
            </p>
            <h1>{title}</h1>
            <p className="ops-workspace-header-line">
              Loading workspace context...
            </p>
          </div>
        </div>

        <nav className="ops-primary-nav" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <span
                className={cn(
                  "ops-nav-link",
                  item.section === activeSection ? "is-active" : ""
                )}
                key={item.section}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </span>
            );
          })}
        </nav>

        <div className="ops-actions" aria-label="Loading workspace actions">
          <span className="ops-loading-search" />
          <span className="ops-loading-action" />
          <span className="ops-loading-action" />
        </div>
      </header>

      <main id="ops-main-content" tabIndex={-1}>
        {children ?? <DefaultLoadingBody />}
      </main>
    </div>
  );
}

export function DefaultLoadingBody() {
  return (
    <div className="ops-page-skeleton">
      <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
      <div className="ops-skeleton-bar ops-skeleton-bar--medium" />
      <div className="ops-skeleton-grid">
        <div className="ops-skeleton-card" />
        <div className="ops-skeleton-card" />
        <div className="ops-skeleton-card" />
      </div>
    </div>
  );
}
