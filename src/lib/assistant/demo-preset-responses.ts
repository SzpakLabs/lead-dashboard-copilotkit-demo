import {
  createCopilotTextResponse,
  type ResolvedDemoPresetRequest
} from "@/lib/assistant/demo-guardrails";
import {
  getLeadReportFromAssistant,
  getRevenueForecastFromAssistant,
  listCalendarItems,
  openLead
} from "@/lib/assistant/tools/leads";

export async function createDemoPresetResponse(
  presetRequest: ResolvedDemoPresetRequest
) {
  try {
    const message = await buildDemoPresetMessage(presetRequest);

    return createCopilotTextResponse({
      message,
      parentMessageId: presetRequest.parentMessageId,
      protocol: presetRequest.protocol,
      runId: presetRequest.runId,
      threadId: presetRequest.threadId
    });
  } catch {
    return createCopilotTextResponse({
      message:
        "Based on this dashboard, the preset ran but the demo response could not be prepared cleanly. Try the prompt again or inspect the visible lead and report surfaces directly.",
      parentMessageId: presetRequest.parentMessageId,
      protocol: presetRequest.protocol,
      runId: presetRequest.runId,
      threadId: presetRequest.threadId
    });
  }
}

async function buildDemoPresetMessage(
  presetRequest: ResolvedDemoPresetRequest
) {
  switch (presetRequest.presetId) {
    case "explain-dashboard-value":
      return [
        `Based on this dashboard, ${presetRequest.scopeLabel} shows a compact lead-operations demo for service businesses that live on calls and chats.`,
        "It turns messy inbound work into structured leads, follow-ups, calendar commitments, and reviewable pipeline decisions.",
        "The visible value is operational clarity, not production automation or external integration depth."
      ].join("\n\n");
    case "show-test-leads-needing-followup":
      return buildFollowUpLeadsMessage(presetRequest.scopeLabel);
    case "summarize-test-pipeline":
      return buildPipelineSummaryMessage(presetRequest.scopeLabel);
    case "show-pipeline-risks":
      return buildPipelineRiskMessage(presetRequest.scopeLabel);
    case "show-calendar-followups":
      return buildCalendarFollowUpsMessage(presetRequest.scopeLabel);
    case "summarize-this-lead":
      return buildLeadSummaryMessage(presetRequest);
    case "generate-lead-report":
    case "summarize-pipeline-report":
      return buildReportMessage(presetRequest.scopeLabel);
    case "show-revenue-forecast":
      return buildForecastMessage(presetRequest.scopeLabel);
    case "show-forecast-risks":
      return buildForecastRiskMessage(presetRequest.scopeLabel);
    default:
      return "Based on this dashboard, this preset is available in the public demo, but its deterministic fallback has not been configured yet.";
  }
}

async function buildFollowUpLeadsMessage(scopeLabel: string) {
  const report = await getCurrentMonthReport();
  const leads = report.overdueFollowUps.slice(0, 3);

  if (leads.length === 0) {
    return `Based on this dashboard, ${scopeLabel} has no overdue follow-up leads in the current month view.`;
  }

  return [
    `Based on this dashboard, the highest-priority follow-up leads in ${scopeLabel} are:`,
    ...leads.map(
      (lead) =>
        `- ${lead.title} (${lead.statusLabel})${lead.nextStep ? ` — ${lead.nextStep}` : ""}${lead.followUpDueAt ? ` — follow-up due ${formatDate(lead.followUpDueAt)}` : ""}`
    ),
    report.bottlenecks[0] ? `Main risk: ${report.bottlenecks[0]}` : null
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function buildPipelineSummaryMessage(scopeLabel: string) {
  const report = await getCurrentMonthReport();
  const topStatus = report.statusBuckets[0];
  const topSource = report.sourceBuckets[0];

  return [
    `Based on this dashboard, ${scopeLabel} shows ${report.totals.leadVolume} leads for the current month.`,
    topStatus
      ? `Largest status bucket: ${topStatus.label} (${topStatus.count}).`
      : null,
    topSource ? `Top source: ${topSource.label} (${topSource.count}).` : null,
    `Overdue follow-ups: ${report.totals.overdueFollowUps}. Won: ${report.totals.won}. Needs review: ${report.totals.needsReview}.`
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function buildPipelineRiskMessage(scopeLabel: string) {
  const report = await getCurrentMonthReport();
  const lead = report.overdueFollowUps[0] ?? report.notableLeads[0] ?? null;

  return [
    `Based on this dashboard, the main pipeline risks in ${scopeLabel} are:`,
    ...(report.bottlenecks.length > 0
      ? report.bottlenecks.slice(0, 3).map((item) => `- ${item}`)
      : ["- No critical bottleneck is flagged in the current month view."]),
    lead
      ? `Most urgent example: ${lead.title} (${lead.statusLabel})${lead.nextStep ? ` — ${lead.nextStep}` : ""}.`
      : null
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function buildCalendarFollowUpsMessage(scopeLabel: string) {
  const { periodStart, periodEnd } = getCurrentMonthRange();
  const result = await listCalendarItems({
    startsAt: periodStart,
    endsAt: periodEnd,
    limit: 5
  });

  if (result.items.length === 0) {
    return `Based on this dashboard, no lead-related calendar follow-ups are scheduled in the current month range for ${scopeLabel}.`;
  }

  return [
    `Based on this dashboard, the visible follow-up workload in ${scopeLabel} includes:`,
    ...result.items.map(
      (item) =>
        `- ${formatDate(item.startsAt)} — ${item.title} (${item.statusLabel})`
    )
  ].join("\n");
}

async function buildLeadSummaryMessage(
  presetRequest: ResolvedDemoPresetRequest
) {
  if (!presetRequest.leadId) {
    return "Based on this dashboard, this lead summary preset needs an active lead context.";
  }

  const result = await openLead({ leadId: presetRequest.leadId });
  const lead = result.lead;

  return [
    `Based on this dashboard, ${lead.title} is currently ${lead.statusLabel.toLowerCase()} from ${lead.source}.`,
    `Contact: ${lead.contactName}${lead.company ? ` at ${lead.company}` : ""}.`,
    lead.nextStep ? `Next step: ${lead.nextStep}.` : null,
    lead.timeline ? `Timeline: ${lead.timeline}.` : null,
    lead.followUpDueAt
      ? `Follow-up due: ${formatDate(lead.followUpDueAt)}.`
      : "No follow-up due date is set on the visible record."
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function buildReportMessage(scopeLabel: string) {
  const report = await getCurrentMonthReport();

  return [
    `Based on this dashboard, the current month report for ${scopeLabel} shows ${report.totals.leadVolume} leads, ${report.totals.scheduledWork} scheduled items, and ${report.totals.completedWork} completed items.`,
    `Overdue follow-ups: ${report.totals.overdueFollowUps}. Open follow-ups: ${report.totals.openFollowUps}.`,
    report.bottlenecks[0] ? `Top bottleneck: ${report.bottlenecks[0]}` : null,
    report.notableLeads[0]
      ? `Notable lead: ${report.notableLeads[0].title} (${report.notableLeads[0].statusLabel}).`
      : null
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function buildForecastMessage(scopeLabel: string) {
  const forecast = await getCurrentMonthForecast();

  return [
    `Based on this dashboard, the near-period forecast for ${scopeLabel} shows ${formatCurrency(forecast.confirmedValue)} confirmed value, ${formatCurrency(forecast.weightedPipelineValue)} weighted pipeline, and ${formatCurrency(forecast.optimisticPipelineValue)} optimistic pipeline.`,
    forecast.leadAssumptions[0]
      ? `Largest visible assumption: ${forecast.leadAssumptions[0].title} at ${formatCurrency(forecast.leadAssumptions[0].estimatedValue)} estimated value.`
      : null,
    forecast.missingDataNotes[0]
      ? `Missing-data note: ${forecast.missingDataNotes[0]}`
      : null
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function buildForecastRiskMessage(scopeLabel: string) {
  const forecast = await getCurrentMonthForecast();
  const riskyLead = forecast.leadAssumptions.find(
    (lead) => lead.notes.length > 0
  );

  return [
    `Based on this dashboard, the main forecast risks in ${scopeLabel} are:`,
    ...(forecast.missingDataNotes.length > 0
      ? forecast.missingDataNotes.slice(0, 3).map((item) => `- ${item}`)
      : [
          "- No major missing-data notes are flagged in the current month view."
        ]),
    riskyLead && riskyLead.notes[0]
      ? `Top lead risk: ${riskyLead.title} — ${riskyLead.notes[0]}`
      : null
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

async function getCurrentMonthReport() {
  const { periodStart, periodEnd } = getCurrentMonthRange();

  return getLeadReportFromAssistant({
    periodStart,
    periodEnd,
    limit: 6
  });
}

async function getCurrentMonthForecast() {
  const { periodStart, periodEnd } = getCurrentMonthRange();

  return getRevenueForecastFromAssistant({
    periodStart,
    periodEnd,
    limit: 6
  });
}

function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  return {
    periodStart: start.toISOString(),
    periodEnd: end.toISOString()
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}
