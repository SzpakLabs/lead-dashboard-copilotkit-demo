import { DatabaseZap } from "lucide-react";
import { AppShellLoading } from "@/components/dashboard/app-shell-loading";

export default function IntakeLoading() {
  return (
    <AppShellLoading
      activeSection="console"
      eyebrow="Lead intake"
      eyebrowIcon={<DatabaseZap className="size-4" />}
      title="New intake"
    >
      <div className="ops-page-skeleton">
        <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
        <div className="ops-skeleton-grid">
          <div className="ops-skeleton-card ops-skeleton-card--tall" />
          <div className="ops-skeleton-card" />
        </div>
      </div>
    </AppShellLoading>
  );
}
