import { z } from "zod";

export type DemoAssistantSurface =
  | "global"
  | "console"
  | "calendar"
  | "settings"
  | "lead-detail"
  | "reports"
  | "forecast";

type DemoPresetGroup =
  | "Overview"
  | "Pipeline"
  | "Follow-ups"
  | "Calendar"
  | "Reports"
  | "Forecast"
  | "Lead";

type DemoPresetPromptContext = {
  leadId?: string;
  leadLabel?: string | null;
  scopeLabel: string;
  surface: DemoAssistantSurface;
};

export type DemoPresetDefinition = {
  id: string;
  title: string;
  featuredOn: DemoAssistantSurface[];
  group: DemoPresetGroup;
  allowedSurfaces: DemoAssistantSurface[];
  requiresLeadId?: boolean;
  buildPrompt: (context: DemoPresetPromptContext) => string;
};

export type DemoPresetToken = {
  presetId: string;
  surface: DemoAssistantSurface;
  leadId?: string;
};

export type DemoPresetSuggestion = {
  id: string;
  group: DemoPresetGroup;
  title: string;
  message: string;
};

const demoPresetTokenSchema = z.object({
  presetId: z.string().trim().min(1),
  surface: z.enum([
    "global",
    "console",
    "calendar",
    "settings",
    "lead-detail",
    "reports",
    "forecast"
  ]),
  leadId: z.string().uuid().optional()
});

const transportPrefix = "__demo_preset__:";

const demoPresetCatalog: DemoPresetDefinition[] = [
  {
    id: "explain-dashboard-value",
    title: "Explain this demo",
    featuredOn: ["settings"],
    group: "Overview",
    allowedSurfaces: ["global", "settings"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Explain the business value of this lead-operations demo for ${scopeLabel}. Keep it honest, compact, and grounded in what is visible in this dashboard. Do not imply production automation or external integrations that are not actually shown.`
  },
  {
    id: "show-test-leads-needing-followup",
    title: "Show follow-up leads",
    featuredOn: ["console"],
    group: "Follow-ups",
    allowedSurfaces: ["console", "global"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Show the highest-priority Test leads needing follow-up in ${scopeLabel}. Use find_leads if needed and keep the answer concise with status, next step, and follow-up timing.`
  },
  {
    id: "summarize-test-pipeline",
    title: "Summarize pipeline",
    featuredOn: [],
    group: "Pipeline",
    allowedSurfaces: ["console", "global"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Summarize the current pipeline for ${scopeLabel}. Use get_lead_report for the current month if needed and keep the answer short and scannable.`
  },
  {
    id: "show-pipeline-risks",
    title: "Show pipeline risks",
    featuredOn: [],
    group: "Pipeline",
    allowedSurfaces: ["console", "global"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Show the main pipeline risks visible in ${scopeLabel}. Use get_lead_report or get_revenue_forecast when useful. Call out overdue follow-ups, weak next steps, or thin pipeline areas without exaggeration.`
  },
  {
    id: "show-calendar-followups",
    title: "Show calendar follow-ups",
    featuredOn: ["calendar"],
    group: "Calendar",
    allowedSurfaces: ["calendar", "global"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Show the lead follow-ups and scheduled work for the visible range in ${scopeLabel}. Use list_calendar_items with the current route context and keep the answer concise.`
  },
  {
    id: "summarize-this-lead",
    title: "Summarize this lead",
    featuredOn: ["lead-detail"],
    group: "Lead",
    allowedSurfaces: ["lead-detail"],
    requiresLeadId: true,
    buildPrompt: ({ leadId, leadLabel }: DemoPresetPromptContext) =>
      `Summarize this lead for quick review${leadLabel ? `: ${leadLabel}` : ""}. Use open_lead with leadId ${leadId}. Keep the answer concise with source, status, next step, timeline, and follow-up risk.`
  },
  {
    id: "generate-lead-report",
    title: "Generate lead report",
    featuredOn: [],
    group: "Reports",
    allowedSurfaces: ["console", "lead-detail", "reports"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Generate a compact lead operations report for ${scopeLabel}. Use get_lead_report for the current month unless the current route exposes a visible period to reuse. Keep the answer concise.`
  },
  {
    id: "show-revenue-forecast",
    title: "Show revenue forecast",
    featuredOn: [],
    group: "Forecast",
    allowedSurfaces: ["console", "forecast", "global"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Generate a near-period revenue forecast for ${scopeLabel}. Use get_revenue_forecast for the current month unless the current route exposes a visible period to reuse. Clearly distinguish confirmed value from estimated pipeline value.`
  },
  {
    id: "summarize-pipeline-report",
    title: "Summarize report",
    featuredOn: [],
    group: "Reports",
    allowedSurfaces: ["console", "reports"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Summarize the most important report signals for ${scopeLabel}. Use get_lead_report and focus on status mix, source mix, bottlenecks, and notable leads.`
  },
  {
    id: "show-forecast-risks",
    title: "Show forecast risks",
    featuredOn: [],
    group: "Forecast",
    allowedSurfaces: ["console", "forecast"],
    buildPrompt: ({ scopeLabel }: DemoPresetPromptContext) =>
      `Show the main forecast risks for ${scopeLabel}. Use get_revenue_forecast and keep the answer concise with assumptions and missing-data notes.`
  }
];

const defaultSurfacePresetOrder: Record<DemoAssistantSurface, string[]> = {
  global: [
    "show-test-leads-needing-followup",
    "summarize-test-pipeline",
    "show-calendar-followups",
    "show-revenue-forecast",
    "explain-dashboard-value"
  ],
  console: [
    "show-test-leads-needing-followup",
    "summarize-test-pipeline",
    "show-pipeline-risks",
    "generate-lead-report",
    "show-revenue-forecast",
    "summarize-pipeline-report",
    "show-forecast-risks"
  ],
  calendar: [
    "show-calendar-followups",
    "show-test-leads-needing-followup",
    "summarize-test-pipeline"
  ],
  settings: ["explain-dashboard-value"],
  "lead-detail": ["summarize-this-lead", "generate-lead-report"],
  reports: ["generate-lead-report", "summarize-pipeline-report"],
  forecast: ["show-revenue-forecast", "show-forecast-risks"]
};

export const demoAssistantIntroCopy =
  "This public demo uses suggested assistant prompts to keep the experience focused and controlled.";

export const demoAssistantInputCopy =
  "Free text is disabled in this demo mode. Use the suggested prompts.";

export function getDemoPresetCatalog() {
  return demoPresetCatalog;
}

export function getDemoPresetById(presetId: string) {
  return demoPresetCatalog.find((preset) => preset.id === presetId) ?? null;
}

export function getFeaturedDemoPreset(surface: DemoAssistantSurface) {
  const presetId = defaultSurfacePresetOrder[surface]?.find((id) =>
    getDemoPresetById(id)?.featuredOn.includes(surface)
  );

  return presetId ? getDemoPresetById(presetId) : null;
}

export function getPresetCapabilitySentence(surface: DemoAssistantSurface) {
  switch (surface) {
    case "calendar":
      return "Use preset prompts to inspect follow-ups and scheduled work in the visible range.";
    case "settings":
      return "Use preset prompts to explain the demo truthfully without turning settings into an admin surface.";
    case "lead-detail":
      return "Use preset prompts to review the current lead with read-only context first.";
    default:
      return "Use preset prompts to inspect pipeline health, reports, and forecast signals from the dashboard.";
  }
}

export function getDemoPresetSuggestions(input: {
  surface: DemoAssistantSurface;
  leadId?: string | null;
}) {
  const orderedIds = defaultSurfacePresetOrder[input.surface] ?? [];

  return orderedIds
    .map((presetId) => getDemoPresetById(presetId))
    .filter((preset): preset is DemoPresetDefinition => preset !== null)
    .filter(
      (preset) =>
        preset.allowedSurfaces.includes(input.surface) &&
        (!preset.requiresLeadId || input.leadId)
    )
    .map((preset) => ({
      id: preset.id,
      group: preset.group,
      title: preset.title,
      message: createDemoPresetTransportMessage({
        presetId: preset.id,
        surface: input.surface,
        ...(preset.requiresLeadId && input.leadId
          ? { leadId: input.leadId }
          : {})
      })
    })) satisfies DemoPresetSuggestion[];
}

export function createDemoPresetTransportMessage(token: DemoPresetToken) {
  return `${transportPrefix}${JSON.stringify(token)}`;
}

export function parseDemoPresetTransportMessage(message: string) {
  if (!message.startsWith(transportPrefix)) {
    return null;
  }

  const payload = message.slice(transportPrefix.length);

  try {
    return demoPresetTokenSchema.parse(JSON.parse(payload));
  } catch {
    return null;
  }
}
