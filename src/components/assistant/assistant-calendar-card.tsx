"use client";

import { CalendarDays } from "lucide-react";
import { usePathname } from "next/navigation";
import type {
  AssistantCalendarItem,
  CheckAvailabilityResult,
  ListCalendarItemsResult
} from "@/lib/assistant/lead-tool-schemas";
import { getLeadStatusColorClassName } from "@/lib/domain/leads/status";
import { cn } from "@/lib/utils";

export function AssistantCalendarCard({
  item
}: {
  item: AssistantCalendarItem;
}) {
  const pathname = usePathname();
  const onCalendarPage = pathname === "/calendar";

  return (
    <article className="ops-copilot-result-item rounded-xl p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{item.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {new Date(item.startsAt).toLocaleString()} · {item.contactName}
            {item.company ? `, ${item.company}` : ""}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-md px-2 py-1 text-[11px] font-medium",
            getLeadStatusColorClassName(item.status) ?? "ops-status-badge"
          )}
        >
          {item.statusLabel}
        </span>
      </div>

      <div className="mt-3 grid gap-1 text-xs text-muted-foreground">
        <span>Kind: {formatItemKind(item.kind)}</span>
        {item.note ? <span>{item.note}</span> : null}
      </div>

      <div className="mt-3 flex gap-3 text-xs font-medium">
        <a
          className="inline-flex items-center gap-2 text-foreground underline-offset-4 hover:underline"
          href={item.url}
        >
          Open lead
        </a>
        {onCalendarPage ? null : (
          <a
            className="inline-flex items-center gap-2 text-foreground underline-offset-4 hover:underline"
            href="/calendar"
          >
            <CalendarDays className="size-3.5" />
            Go to calendar
          </a>
        )}
      </div>
    </article>
  );
}

export function AssistantCalendarList({
  emptyText,
  items
}: {
  emptyText: string;
  items:
    | ListCalendarItemsResult["items"]
    | CheckAvailabilityResult["conflicts"];
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <AssistantCalendarCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function formatItemKind(kind: AssistantCalendarItem["kind"]) {
  return kind.replace(/_/g, " ");
}
