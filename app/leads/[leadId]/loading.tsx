import { DatabaseZap } from "lucide-react";
import { AppShellLoading } from "@/components/dashboard/app-shell-loading";

export default function LeadDetailLoading() {
  return (
    <AppShellLoading
      activeSection="console"
      eyebrow="Lead workspace"
      eyebrowIcon={<DatabaseZap className="size-4" />}
      title="Loading lead"
    >
      <div className="ops-page-skeleton">
        <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
        <div className="ops-skeleton-tabs">
          <div className="ops-skeleton-bar" />
          <div className="ops-skeleton-bar" />
          <div className="ops-skeleton-bar" />
          <div className="ops-skeleton-bar" />
        </div>
        <div className="ops-skeleton-grid">
          <div className="ops-skeleton-card ops-skeleton-card--tall" />
          <div className="ops-skeleton-card ops-skeleton-card--tall" />
        </div>
      </div>
    </AppShellLoading>
  );
}
