"use client";

import { ExternalLink } from "lucide-react";
import type {
  AssistantLeadCard,
  FindLeadsResult,
  OpenLeadResult
} from "@/lib/assistant/lead-tool-schemas";
import { getLeadStatusColorClassName } from "@/lib/domain/leads/status";
import { cn } from "@/lib/utils";

export function AssistantLeadCard({
  lead
}: {
  lead: AssistantLeadCard | OpenLeadResult["lead"];
}) {
  return (
    <article className="ops-copilot-result-item rounded-xl p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{lead.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {lead.contactName}
            {lead.company ? `, ${lead.company}` : ""}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-md px-2 py-1 text-[11px] font-medium",
            getLeadStatusColorClassName(lead.status) ?? "ops-status-badge"
          )}
        >
          {lead.statusLabel}
        </span>
      </div>

      <div className="mt-3 grid gap-1 text-xs text-muted-foreground">
        <span>Source: {lead.source}</span>
        {lead.projectType ? <span>Project: {lead.projectType}</span> : null}
        {lead.timeline ? <span>Timeline: {lead.timeline}</span> : null}
        {lead.nextStep ? <span>Next: {lead.nextStep}</span> : null}
      </div>

      <div className="mt-3">
        <a
          className="inline-flex items-center gap-2 text-xs font-medium text-foreground underline-offset-4 hover:underline"
          href={lead.url}
        >
          <ExternalLink className="size-3.5" />
          Open lead
        </a>
      </div>
    </article>
  );
}

export function AssistantLeadList({
  emptyText,
  leads
}: {
  emptyText: string;
  leads: FindLeadsResult["leads"];
}) {
  if (leads.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="space-y-2">
      {leads.map((lead) => (
        <AssistantLeadCard key={lead.id} lead={lead} />
      ))}
    </div>
  );
}
