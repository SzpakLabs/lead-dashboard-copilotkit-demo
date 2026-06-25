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
  tone?: SummaryTone;
  value: number | string;
};

type SummaryTone = "amber" | "blue" | "green" | "red" | "slate" | "teal";

type SummaryListItem =
  | string
  | {
      detail?: string;
      label: string;
      percentage?: number;
      tone?: SummaryTone;
      value?: string;
    };

type SummaryListSection = {
  items: SummaryListItem[];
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
  const variant = icon ?? "report";

  return (
    <article
      className="ops-assistant-summary ops-copilot-result-item rounded-xl p-3"
      data-variant={variant}
    >
      <div className="ops-assistant-summary-header">
        <div className="ops-assistant-summary-icon">
          {icon === "forecast" ? (
            <TrendingUp className="size-4" />
          ) : icon === "warning" ? (
            <AlertTriangle className="size-4" />
          ) : (
            <BarChart3 className="size-4" />
          )}
        </div>
        <div className="ops-assistant-summary-title">
          <p>{title}</p>
          {subtitle ? <span>{subtitle}</span> : null}
        </div>
      </div>

      {metrics.length > 0 ? (
        <div className="ops-assistant-summary-metrics">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className="ops-assistant-summary-metric"
              data-tone={metric.tone ?? getMetricTone(index)}
            >
              <p>{metric.label}</p>
              <strong>{metric.value}</strong>
            </div>
          ))}
        </div>
      ) : null}

      {sections.length > 0 ? (
        <div className="ops-assistant-summary-sections">
          {sections.map((section) => (
            <section
              className="ops-assistant-summary-section"
              key={section.title}
            >
              <p>{section.title}</p>
              <ul>
                {section.items.map((item, index) => {
                  const row = normalizeSummaryItem(item);
                  const percentage =
                    typeof row.percentage === "number"
                      ? clampPercentage(row.percentage)
                      : null;

                  return (
                    <li
                      className="ops-assistant-summary-row"
                      data-tone={row.tone ?? getMetricTone(index)}
                      key={`${section.title}-${row.label}-${index}`}
                    >
                      <div className="ops-assistant-summary-row-main">
                        <span>{row.label}</span>
                        {row.value ? <strong>{row.value}</strong> : null}
                      </div>
                      {row.detail ? (
                        <span className="ops-assistant-summary-row-detail">
                          {row.detail}
                        </span>
                      ) : null}
                      {percentage !== null ? (
                        <span
                          aria-label={`${row.label} ${percentage}%`}
                          className="ops-assistant-summary-bar"
                        >
                          <span style={{ width: `${percentage}%` }} />
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      {notes.length > 0 ? (
        <div className="ops-assistant-summary-notes">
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
      {
        label: "Lead volume",
        tone: "teal" as const,
        value: report.totals.leadVolume
      },
      {
        label: "Scheduled",
        tone: "blue" as const,
        value: report.totals.scheduledWork
      },
      {
        label: "Completed",
        tone: "green" as const,
        value: report.totals.completedWork
      },
      {
        label: "Overdue",
        tone: "red" as const,
        value: report.totals.overdueFollowUps
      },
      { label: "Won", tone: "green" as const, value: report.totals.won },
      {
        label: "Needs review",
        tone: "amber" as const,
        value: report.totals.needsReview
      }
    ],
    notes: [report.limitation],
    sections: [
      {
        title: "Status mix",
        items: report.statusBuckets.slice(0, 4).map((bucket) => ({
          label: bucket.label,
          percentage: bucket.percentage,
          tone: getStatusTone(bucket.key),
          value: `${bucket.count} (${bucket.percentage}%)`
        }))
      },
      {
        title: "Source mix",
        items: report.sourceBuckets.slice(0, 4).map((bucket, index) => ({
          label: bucket.label,
          percentage: bucket.percentage,
          tone: getMetricTone(index),
          value: `${bucket.count} (${bucket.percentage}%)`
        }))
      },
      {
        title: "Bottlenecks",
        items:
          report.bottlenecks.length > 0
            ? report.bottlenecks.slice(0, 3).map((bottleneck) => ({
                label: bottleneck,
                tone: bottleneck.toLowerCase().includes("overdue")
                  ? ("red" as const)
                  : ("amber" as const)
              }))
            : [
                {
                  label: "No obvious reporting bottleneck in this period.",
                  tone: "green" as const
                }
              ]
      },
      {
        title: "Notable leads",
        items:
          report.notableLeads.length > 0
            ? report.notableLeads.slice(0, 4).map((lead) => ({
                detail: `${lead.sourceLabel} - ${lead.reason}`,
                label: lead.title,
                tone: getStatusTone(lead.status),
                value: lead.statusLabel
              }))
            : [
                {
                  label: "No notable leads in this period.",
                  tone: "slate" as const
                }
              ]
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
        tone: "green" as const,
        value: currencyFormatter.format(forecast.confirmedValue)
      },
      {
        label: "Weighted",
        tone: "teal" as const,
        value: currencyFormatter.format(forecast.weightedPipelineValue)
      },
      {
        label: "Optimistic",
        tone: "amber" as const,
        value: currencyFormatter.format(forecast.optimisticPipelineValue)
      }
    ],
    notes: [forecast.limitation, ...forecast.missingDataNotes.slice(0, 3)],
    sections: [
      {
        title: "Pipeline assumptions",
        items:
          forecast.leadAssumptions.length > 0
            ? forecast.leadAssumptions.slice(0, 4).map((assumption) => {
                const confidence = Math.round(
                  assumption.statusWeight * assumption.confidenceWeight * 100
                );

                return {
                  detail: assumption.statusLabel,
                  label: assumption.title,
                  percentage: confidence,
                  tone:
                    confidence >= 70
                      ? ("green" as const)
                      : confidence >= 45
                        ? ("amber" as const)
                        : ("red" as const),
                  value: currencyFormatter.format(assumption.estimatedValue)
                };
              })
            : [
                {
                  label: "No weighted assumptions were available.",
                  tone: "slate" as const
                }
              ]
      },
      {
        title: "Forecast rules",
        items:
          forecast.assumptions.length > 0
            ? forecast.assumptions.slice(0, 3).map((assumption) => ({
                label: assumption,
                tone: "blue" as const
              }))
            : [
                {
                  label: "No extra forecast rules were provided.",
                  tone: "slate" as const
                }
              ]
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

function normalizeSummaryItem(item: SummaryListItem) {
  if (typeof item === "string") {
    return { label: item };
  }

  return item;
}

function clampPercentage(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getMetricTone(index: number): SummaryTone {
  const tones: SummaryTone[] = ["teal", "blue", "amber", "green"];

  return tones[index % tones.length];
}

function getStatusTone(status: string): SummaryTone {
  if (status === "won" || status === "completed") {
    return "green";
  }

  if (status === "lost") {
    return "red";
  }

  if (status === "needs_review" || status === "new") {
    return "amber";
  }

  if (status === "scheduled") {
    return "blue";
  }

  return "teal";
}
