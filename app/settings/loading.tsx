import { Settings2 } from "lucide-react";
import { AppShellLoading } from "@/components/dashboard/app-shell-loading";

export default function SettingsLoading() {
  return (
    <AppShellLoading
      activeSection="settings"
      eyebrow="Workspace settings"
      eyebrowIcon={<Settings2 className="size-4" />}
      title="Settings"
    >
      <div className="ops-page-skeleton">
        <div className="ops-skeleton-tabs">
          <div className="ops-skeleton-bar" />
          <div className="ops-skeleton-bar" />
          <div className="ops-skeleton-bar" />
          <div className="ops-skeleton-bar" />
        </div>
        <div className="ops-skeleton-grid">
          <div className="ops-skeleton-card" />
          <div className="ops-skeleton-card" />
        </div>
      </div>
    </AppShellLoading>
  );
}
