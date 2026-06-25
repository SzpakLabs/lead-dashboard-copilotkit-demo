import { CalendarDays } from "lucide-react";
import { AppShellLoading } from "@/components/dashboard/app-shell-loading";

export default function CalendarLoading() {
  return (
    <AppShellLoading
      activeSection="calendar"
      eyebrow="Lead schedule"
      eyebrowIcon={<CalendarDays className="size-4" />}
      title="Calendar"
    >
      <div className="ops-page-skeleton">
        <div className="ops-skeleton-bar ops-skeleton-bar--wide" />
        <div className="ops-skeleton-bar ops-skeleton-bar--medium" />
        <div className="ops-skeleton-calendar" />
      </div>
    </AppShellLoading>
  );
}
