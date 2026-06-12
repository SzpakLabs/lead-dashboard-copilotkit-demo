"use client";

import { AlertTriangle, BarChart3, TrendingUp } from "lucide-react";
import type {
  LeadReport,
  RevenueForecast
} from "@/lib/assistant/lead-tool-schemas";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency"
});

type SummaryMetric = {
  label: string;
  value: number | string;
};

type SummaryListSection = {
  items: string[];
  title: string;
};

export function AssistantSummaryCard({
  icon,
  metrics = [],
  notes = [],
  sections = [],
  subtitle,
  title
}: {
  icon?: "forecast" | "report" | "warning";
  metrics?: SummaryMetric[];
  notes?: string[];
  sections?: SummaryListSection[];
  subtitle?: string;
  title: string;
}) {
  return (
    <article className="ops-copilot-result-item rounded-xl p-3">
      <div className="flex items-start gap-3">
        <div className="rounded-lg border border-border/60 bg-background/80 p-2">
          {icon === "forecast" ? (
            <TrendingUp className="size-4" />
          ) : icon === "warning" ? (
            <AlertTriangle className="size-4" />
          ) : (
            <BarChart3 className="size-4" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">{title}</p>
          {subtitle ? (
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
      </div>

      {metrics.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-border/60 bg-background/60 p-2"
            >
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {metric.label}
              </p>
              <p className="mt-1 text-sm font-semibold">{metric.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      {sections.length > 0 ? (
        <div className="mt-3 space-y-3">
          {sections.map((section) => (
            <section key={section.title}>
              <p className="text-xs font-medium">{section.title}</p>
              <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      {notes.length > 0 ? (
        <div className="mt-3 space-y-1 text-xs text-muted-foreground">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function buildLeadReportSummary(report: LeadReport) {
  return {
    icon: "report" as const,
    metrics: [
      { label: "Lead volume", value: report.totals.leadVolume },
      { label: "Scheduled", value: report.totals.scheduledWork },
      { label: "Completed", value: report.totals.completedWork },
      { label: "Overdue", value: report.totals.overdueFollowUps }
    ],
    notes: [report.limitation],
    sections: [
      {
        title: "Status mix",
        items: report.statusBuckets
          .slice(0, 4)
          .map(
            (bucket) =>
              `${bucket.label}: ${bucket.count} (${bucket.percentage}%)`
          )
      },
      {
        title: "Source mix",
        items: report.sourceBuckets
          .slice(0, 4)
          .map(
            (bucket) =>
              `${bucket.label}: ${bucket.count} (${bucket.percentage}%)`
          )
      },
      {
        title: "Notable leads",
        items:
          report.notableLeads.length > 0
            ? report.notableLeads
                .slice(0, 4)
                .map((lead) => `${lead.title}: ${lead.statusLabel}`)
            : ["No notable leads in this period."]
      }
    ],
    subtitle: `${report.answerPrefix}. ${formatPeriod(
      report.period.startsAt,
      report.period.endsAt
    )}`,
    title: "Lead report"
  };
}

export function buildRevenueForecastSummary(forecast: RevenueForecast) {
  return {
    icon: "forecast" as const,
    metrics: [
      {
        label: "Confirmed",
        value: currencyFormatter.format(forecast.confirmedValue)
      },
      {
        label: "Weighted",
        value: currencyFormatter.format(forecast.weightedPipelineValue)
      },
      {
        label: "Optimistic",
        value: currencyFormatter.format(forecast.optimisticPipelineValue)
      }
    ],
    notes: forecast.missingDataNotes,
    sections: [
      {
        title: "Assumptions",
        items:
          forecast.leadAssumptions.length > 0
            ? forecast.leadAssumptions
                .slice(0, 4)
                .map(
                  (assumption) =>
                    `${assumption.title}: ${currencyFormatter.format(
                      assumption.estimatedValue
                    )}`
                )
            : ["No weighted assumptions were available."]
      }
    ],
    subtitle: `${forecast.answerPrefix}. ${formatPeriod(
      forecast.period.startsAt,
      forecast.period.endsAt
    )}`,
    title: "Revenue forecast"
  };
}

function formatPeriod(startsAt: string, endsAt: string) {
  return `${new Date(startsAt).toLocaleDateString()} - ${new Date(
    endsAt
  ).toLocaleDateString()}`;
}
