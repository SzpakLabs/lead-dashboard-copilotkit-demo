"use client";

import {
  useMemo,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode
} from "react";
import {
  CopilotChatMessageView,
  CopilotPopup,
  CopilotChatInput,
  CopilotChatSuggestionView,
  CopilotChatUserMessage,
  UseAgentUpdate,
  useConfigureSuggestions,
  type CopilotChatInputProps,
  type CopilotChatSuggestionViewProps,
  useDefaultRenderTool,
  useAgent,
  useCopilotKit,
  useHumanInTheLoop,
  useRenderTool
} from "@copilotkit/react-core/v2";
import {
  BarChart3,
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  Pencil,
  Search,
  TrendingUp,
  X
} from "lucide-react";
import { z } from "zod";
import { AssistantCalendarList } from "@/components/assistant/assistant-calendar-card";
import {
  AssistantLeadCard,
  AssistantLeadList
} from "@/components/assistant/assistant-lead-card";
import { AssistantOpener } from "@/components/assistant/assistant-opener";
import {
  AssistantSummaryCard,
  buildLeadReportSummary,
  buildRevenueForecastSummary
} from "@/components/assistant/assistant-summary-card";
import {
  getAssistantVisibleScope,
  type AssistantPageContext
} from "@/components/assistant/assistant-route-context";
import { Button } from "@/components/ui/button";
import {
  changeLeadStatusToolInputSchema,
  checkAvailabilityInputSchema,
  confirmAssistantMutationInputSchema,
  createFollowUpToolInputSchema,
  findLeadsInputSchema,
  getLeadReportInputSchema,
  getRevenueForecastInputSchema,
  listCalendarItemsInputSchema,
  type AssistantMutationResult,
  type CheckAvailabilityResult,
  type FindLeadsResult,
  type LeadReport,
  type ListCalendarItemsResult,
  type OpenLeadResult,
  type RevenueForecast,
  openLeadInputSchema,
  updateLeadFieldsInputSchema
} from "@/lib/assistant/lead-tool-schemas";
import {
  demoAssistantInputCopy,
  getDemoPresetById,
  getDemoPresetSuggestions,
  getFeaturedDemoPreset,
  getPresetCapabilitySentence,
  parseDemoPresetTransportMessage,
  type DemoPresetSuggestion
} from "@/lib/assistant/demo-presets";

type ToolStatus = "inProgress" | "executing" | "complete";

type AssistantPanelProps = {
  activeSection: string;
  pageContext?: AssistantPageContext;
};

export function AssistantPanel({
  activeSection,
  pageContext = {}
}: AssistantPanelProps) {
  const visibleScope = useMemo(
    () => getAssistantVisibleScope(activeSection, pageContext),
    [activeSection, pageContext]
  );
  const [pendingPresetMessage, setPendingPresetMessage] = useState<
    string | null
  >(null);
  const presetOnly =
    process.env.NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY === "true" ||
    process.env.NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY === "1";
  const suggestions = useMemo(
    () =>
      getDemoPresetSuggestions({
        surface: visibleScope.surface,
        leadId: visibleScope.leadId
      }),
    [visibleScope.leadId, visibleScope.surface]
  );
  const featuredPreset = useMemo(() => {
    const featured = getFeaturedDemoPreset(visibleScope.surface);

    return (
      suggestions.find((suggestion) => suggestion.id === featured?.id) ?? null
    );
  }, [suggestions, visibleScope.surface]);
  const inputSlot = useMemo(
    () =>
      Object.assign(function AssistantInputSlot(props: CopilotChatInputProps) {
        return <AssistantInput {...props} presetOnly={presetOnly} />;
      }, CopilotChatInput),
    [presetOnly]
  );
  const suggestionViewSlot = useMemo(
    () =>
      Object.assign(function AssistantSuggestionViewSlot(
        props: CopilotChatSuggestionViewProps
      ) {
        return (
          <AssistantSuggestions
            {...props}
            featuredPreset={featuredPreset}
            onPresetPendingChange={setPendingPresetMessage}
            pendingPresetMessage={pendingPresetMessage}
            presetOnly={presetOnly}
            scopeLabel={visibleScope.label}
            subtitle={getPresetCapabilitySentence(visibleScope.surface)}
          />
        );
      }, CopilotChatSuggestionView),
    [
      featuredPreset,
      pendingPresetMessage,
      presetOnly,
      visibleScope.label,
      visibleScope.surface
    ]
  );
  const messageViewSlot = useMemo(
    () =>
      Object.assign(function AssistantMessageViewSlot(
        props: ComponentProps<typeof CopilotChatMessageView>
      ) {
        return (
          <CopilotChatMessageView
            {...props}
            userMessage={{
              className: "cpk:pt-4",
              messageRenderer: PresetAwareUserMessageRenderer
            }}
          />
        );
      }, CopilotChatMessageView),
    []
  );

  useDefaultRenderTool();
  useConfigureSuggestions(
    {
      available: "before-first-message",
      suggestions: suggestions.map((suggestion) => ({
        message: suggestion.message,
        title: suggestion.title
      }))
    },
    [suggestions]
  );

  useRenderTool(
    {
      name: "find_leads",
      parameters: findLeadsInputSchema,
      render: ({ status, result }) => (
        <FindLeadsCard status={status} result={parseToolResult(result)} />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "open_lead",
      parameters: openLeadInputSchema,
      render: ({ status, result }) => (
        <OpenLeadCard status={status} result={parseToolResult(result)} />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "list_calendar_items",
      parameters: listCalendarItemsInputSchema,
      render: ({ status, result }) => (
        <CalendarItemsCard status={status} result={parseToolResult(result)} />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "check_availability",
      parameters: checkAvailabilityInputSchema,
      render: ({ status, result }) => (
        <AvailabilityCard status={status} result={parseToolResult(result)} />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "get_lead_report",
      parameters: getLeadReportInputSchema,
      render: ({ status, result }) => (
        <LeadReportCard status={status} result={parseToolResult(result)} />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "get_revenue_forecast",
      parameters: getRevenueForecastInputSchema,
      render: ({ status, result }) => (
        <RevenueForecastCard status={status} result={parseToolResult(result)} />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "update_lead_fields",
      parameters: updateLeadFieldsInputSchema,
      render: ({ status, result }) => (
        <MutationCard
          status={status}
          result={parseToolResult(result)}
          title="Lead update"
        />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "change_lead_status",
      parameters: changeLeadStatusToolInputSchema,
      render: ({ status, result }) => (
        <MutationCard
          status={status}
          result={parseToolResult(result)}
          title="Status change"
        />
      )
    },
    []
  );

  useRenderTool(
    {
      name: "create_followup",
      parameters: createFollowUpToolInputSchema,
      render: ({ status, result }) => (
        <MutationCard
          status={status}
          result={parseToolResult(result)}
          title="Follow-up"
        />
      )
    },
    []
  );

  useHumanInTheLoop({
    name: "confirm_assistant_mutation",
    description:
      "Ask the user to approve or reject an assistant mutation preview before it is applied.",
    parameters: confirmAssistantMutationInputSchema,
    render: ({ status, args, respond }) => (
      <ToolShell icon={<Pencil className="size-4" />} title="Confirm change">
        <p className="text-sm font-medium">{args.summary}</p>
        <ChangeList
          changes={(args.changes ?? []).map((change) => ({
            field: change.field,
            before: change.before ?? null,
            after: change.after ?? null
          }))}
        />
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            className="ops-copilot-action-primary"
            disabled={status !== "executing"}
            onClick={() =>
              respond?.({ approved: true, previewId: args.previewId })
            }
          >
            <Check className="mr-2 size-4" />
            Apply
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="ops-copilot-action-secondary"
            disabled={status !== "executing"}
            onClick={() =>
              respond?.({ approved: false, previewId: args.previewId })
            }
          >
            <X className="mr-2 size-4" />
            Reject
          </Button>
        </div>
      </ToolShell>
    )
  });

  return (
    <CopilotPopup
      agentId="default"
      attachments={{ enabled: false }}
      className="ops-copilot-popup"
      clickOutsideToClose
      defaultOpen={false}
      height={640}
      input={inputSlot}
      messageView={messageViewSlot}
      suggestionView={suggestionViewSlot}
      welcomeScreen={({ input, suggestionView }) => (
        <div className="ops-copilot-welcome">
          <div className="ops-copilot-welcome-body">{suggestionView}</div>
          <div className="ops-copilot-welcome-input">{input}</div>
        </div>
      )}
      width={420}
      labels={{
        chatInputPlaceholder: presetOnly
          ? demoAssistantInputCopy
          : "Ask about leads, reports, or follow-ups...",
        chatToggleCloseLabel: "Close lead assistant",
        chatToggleOpenLabel: "Open lead assistant",
        modalHeaderTitle: "Lead assistant",
        welcomeMessageText:
          "Use the route-aware prompts to inspect leads, schedules, reports, or previewed edits."
      }}
    />
  );
}

function AssistantSuggestions({
  featuredPreset,
  onPresetPendingChange,
  pendingPresetMessage,
  presetOnly,
  scopeLabel,
  subtitle,
  suggestions
}: CopilotChatSuggestionViewProps & {
  featuredPreset: ReturnType<typeof getDemoPresetSuggestions>[number] | null;
  onPresetPendingChange: (message: string | null) => void;
  pendingPresetMessage: string | null;
  presetOnly: boolean;
  scopeLabel: string;
  subtitle: string;
}) {
  const { copilotkit } = useCopilotKit();
  const { agent } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnRunStatusChanged]
  });
  const isLoading = Boolean(agent?.isRunning);
  const presetSuggestions: DemoPresetSuggestion[] = suggestions
    .map((suggestion) => {
      const token = parseDemoPresetTransportMessage(suggestion.message);
      const preset = token ? getDemoPresetById(token.presetId) : null;

      if (!token || !preset) {
        return null;
      }

      return {
        id: preset.id,
        group: preset.group,
        message: suggestion.message,
        title: suggestion.title
      };
    })
    .filter(
      (suggestion): suggestion is DemoPresetSuggestion => suggestion !== null
    );
  const pendingTitle =
    pendingPresetMessage === null
      ? null
      : (presetSuggestions.find(
          (suggestion) => suggestion.message === pendingPresetMessage
        )?.title ?? "Suggested prompt");

  return (
    <AssistantOpener
      featuredPreset={featuredPreset}
      isLoading={isLoading}
      pendingMessage={pendingPresetMessage}
      pendingTitle={pendingTitle}
      onPresetClick={(message) => {
        if (pendingPresetMessage || isLoading) {
          return;
        }

        onPresetPendingChange(message);
        agent?.addMessage({
          content: message,
          id: crypto.randomUUID(),
          role: "user"
        });
        void copilotkit.runAgent({ agent }).finally(() => {
          onPresetPendingChange(null);
        });
      }}
      presetOnly={presetOnly}
      scopeLabel={scopeLabel}
      subtitle={subtitle}
      suggestions={presetSuggestions}
    />
  );
}

function AssistantInput({
  isRunning,
  onAddFile,
  onStop,
  onSubmitMessage,
  presetOnly
}: CopilotChatInputProps & { presetOnly: boolean }) {
  const [localValue, setLocalValue] = useState("");

  if (presetOnly) {
    return (
      <div className="rounded-2xl border border-border/60 bg-muted/40 px-3 py-2">
        <p className="text-xs font-medium text-foreground/85">
          {isRunning ? "Assistant is responding..." : "Preset-only demo mode"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {demoAssistantInputCopy}
        </p>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextValue = localValue.trim();

    if (!nextValue) {
      return;
    }

    await onSubmitMessage?.(nextValue);
    setLocalValue("");
  }

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <textarea
        className="min-h-24 w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm outline-none transition focus:border-foreground/30"
        disabled={isRunning}
        onChange={(event) => setLocalValue(event.target.value)}
        placeholder="Ask about leads, reports, or follow-ups..."
        value={localValue}
      />
      <div className="flex items-center justify-end gap-2">
        {onAddFile ? (
          <Button onClick={onAddFile} size="sm" type="button" variant="outline">
            Attach
          </Button>
        ) : null}
        {isRunning && onStop ? (
          <Button onClick={onStop} size="sm" type="button" variant="outline">
            Stop
          </Button>
        ) : null}
        <Button
          disabled={isRunning || localValue.trim().length === 0}
          size="sm"
        >
          Send
        </Button>
      </div>
    </form>
  );
}

function PresetAwareUserMessageRenderer({
  content
}: ComponentProps<typeof CopilotChatUserMessage.MessageRenderer>) {
  const value = typeof content === "string" ? content : "";
  const presetToken = parseDemoPresetTransportMessage(value);
  const title = presetToken
    ? (getDemoPresetById(presetToken.presetId)?.title ?? "Suggested prompt")
    : value;

  return (
    <div className="inline-flex max-w-[85%] rounded-2xl bg-foreground px-3 py-2 text-sm text-background">
      {title}
    </div>
  );
}

function FindLeadsCard({
  status,
  result
}: {
  status: ToolStatus;
  result: FindLeadsResult | null;
}) {
  if (status !== "complete" || !result) {
    return <ToolShell icon={<Search className="size-4" />} title="Searching" />;
  }

  return (
    <ToolShell
      icon={<Search className="size-4" />}
      title={`Found ${result.count} lead${result.count === 1 ? "" : "s"}`}
    >
      <AssistantLeadList emptyText="No matching leads." leads={result.leads} />
    </ToolShell>
  );
}

function OpenLeadCard({
  status,
  result
}: {
  status: ToolStatus;
  result: OpenLeadResult | null;
}) {
  if (status !== "complete" || !result) {
    return (
      <ToolShell
        icon={<ExternalLink className="size-4" />}
        title="Opening lead"
      />
    );
  }

  return (
    <ToolShell icon={<ExternalLink className="size-4" />} title="Lead ready">
      <AssistantLeadCard lead={result.lead} />
    </ToolShell>
  );
}

function CalendarItemsCard({
  status,
  result
}: {
  status: ToolStatus;
  result: ListCalendarItemsResult | null;
}) {
  if (status !== "complete" || !result) {
    return (
      <ToolShell
        icon={<CalendarDays className="size-4" />}
        title="Checking calendar"
      />
    );
  }

  return (
    <ToolShell
      icon={<CalendarDays className="size-4" />}
      title={`${result.count} calendar item${result.count === 1 ? "" : "s"}`}
    >
      <AssistantCalendarList
        emptyText="No lead-related calendar items in this range."
        items={result.items}
      />
    </ToolShell>
  );
}

function AvailabilityCard({
  status,
  result
}: {
  status: ToolStatus;
  result: CheckAvailabilityResult | null;
}) {
  if (status !== "complete" || !result) {
    return (
      <ToolShell
        icon={<Clock className="size-4" />}
        title="Checking availability"
      />
    );
  }

  return (
    <ToolShell
      icon={<Clock className="size-4" />}
      title={result.available ? "Slot looks free" : "Slot is not free"}
    >
      <AssistantSummaryCard
        icon={result.available ? "report" : "warning"}
        notes={[
          `${new Date(result.startsAt).toLocaleString()} - ${new Date(
            result.endsAt
          ).toLocaleTimeString()} (${result.timezone})`,
          result.limitation,
          ...(result.outsideWorkingHours
            ? ["Outside the provided working hours."]
            : [])
        ]}
        title={
          result.available ? "Availability check" : "Availability conflict"
        }
      />
      {!result.available ? (
        <div className="mt-3">
          <AssistantCalendarList
            emptyText="No conflicting items."
            items={result.conflicts}
          />
        </div>
      ) : null}
    </ToolShell>
  );
}

function LeadReportCard({
  status,
  result
}: {
  status: ToolStatus;
  result: LeadReport | null;
}) {
  if (status !== "complete" || !result) {
    return (
      <ToolShell
        icon={<BarChart3 className="size-4" />}
        title="Building report"
      />
    );
  }

  return (
    <ToolShell
      icon={<BarChart3 className="size-4" />}
      title="Lead report ready"
    >
      <AssistantSummaryCard {...buildLeadReportSummary(result)} />
    </ToolShell>
  );
}

function RevenueForecastCard({
  status,
  result
}: {
  status: ToolStatus;
  result: RevenueForecast | null;
}) {
  if (status !== "complete" || !result) {
    return (
      <ToolShell
        icon={<TrendingUp className="size-4" />}
        title="Building forecast"
      />
    );
  }

  return (
    <ToolShell icon={<TrendingUp className="size-4" />} title="Forecast ready">
      <AssistantSummaryCard {...buildRevenueForecastSummary(result)} />
    </ToolShell>
  );
}

function MutationCard({
  status,
  result,
  title
}: {
  status: ToolStatus;
  result: AssistantMutationResult | null;
  title: string;
}) {
  if (status !== "complete" || !result) {
    return <ToolShell icon={<Pencil className="size-4" />} title={title} />;
  }

  if (result.status === "applied") {
    return (
      <ToolShell icon={<Check className="size-4" />} title="Change applied">
        <p className="text-sm text-muted-foreground">{result.result.summary}</p>
      </ToolShell>
    );
  }

  return (
    <ToolShell icon={<Pencil className="size-4" />} title="Preview ready">
      <p className="text-sm font-medium">{result.preview.summary}</p>
      <ChangeList changes={result.preview.changes} />
      <p className="mt-3 text-xs text-muted-foreground">
        Confirmation required before this changes dashboard data.
      </p>
    </ToolShell>
  );
}

function ChangeList({
  changes
}: {
  changes: Array<{
    field: string;
    before: string | null;
    after: string | null;
  }>;
}) {
  if (changes.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 space-y-2">
      {changes.map((change) => (
        <div
          key={change.field}
          className="ops-copilot-result-item rounded-md p-2 text-xs"
        >
          <p className="font-medium">{formatFieldLabel(change.field)}</p>
          <p className="mt-1 text-muted-foreground">
            {change.before ?? "Empty"} → {change.after ?? "Empty"}
          </p>
        </div>
      ))}
    </div>
  );
}

function ToolShell({
  children,
  icon,
  title
}: {
  children?: ReactNode;
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="ops-copilot-tool-card rounded-md p-3">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium">
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}

function formatFieldLabel(field: string) {
  return field
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (char) => char.toUpperCase());
}

function parseToolResult<T>(result: unknown): T | null {
  if (!result) {
    return null;
  }

  if (typeof result === "object") {
    return result as T;
  }

  if (typeof result !== "string") {
    return null;
  }

  try {
    return z.unknown().parse(JSON.parse(result)) as T;
  } catch {
    return null;
  }
}
