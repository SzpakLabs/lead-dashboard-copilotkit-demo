"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode
} from "react";
import {
  CopilotChatInput,
  CopilotChatMessageView,
  CopilotChatUserMessage,
  CopilotChatView,
  UseAgentUpdate,
  useAgent,
  useCopilotKit,
  useDefaultRenderTool,
  useHumanInTheLoop,
  useRenderTool,
  type CopilotChatInputProps
} from "@copilotkit/react-core/v2";
import {
  BarChart3,
  Bot,
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Minimize2,
  PanelRight,
  Pencil,
  Search,
  Send,
  Sparkles,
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
  parseDemoPresetTransportMessage,
  type DemoPresetSuggestion
} from "@/lib/assistant/demo-presets";
import { cn } from "@/lib/utils";

type ChatManagerProps = {
  activeSection: string;
  pageContext?: AssistantPageContext;
};

type ToolStatus = "inProgress" | "executing" | "complete";
type ViewMode = "compact" | "sidebar" | "fullscreen";

const viewModes: Array<{ icon: ReactNode; label: string; value: ViewMode }> = [
  {
    icon: <Minimize2 className="size-3.5" />,
    label: "Chat window",
    value: "compact"
  },
  {
    icon: <PanelRight className="size-3.5" />,
    label: "Sidebar",
    value: "sidebar"
  },
  {
    icon: <Maximize2 className="size-3.5" />,
    label: "Fullscreen",
    value: "fullscreen"
  }
];

export function ChatManager({
  activeSection,
  pageContext = {}
}: ChatManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("compact");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const { agent } = useAgent({
    agentId: "default",
    throttleMs: 80,
    updates: [
      UseAgentUpdate.OnMessagesChanged,
      UseAgentUpdate.OnRunStatusChanged
    ]
  });
  const { copilotkit } = useCopilotKit();
  const visibleScope = useMemo(
    () => getAssistantVisibleScope(activeSection, pageContext),
    [activeSection, pageContext]
  );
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
      suggestions.find((suggestion) => suggestion.id === featured?.id) ??
      suggestions[0] ??
      null
    );
  }, [suggestions, visibleScope.surface]);
  const inputSlot = useMemo(
    () =>
      Object.assign(function AssistantInputSlot(props: CopilotChatInputProps) {
        return <AssistantInput {...props} presetOnly={presetOnly} />;
      }, CopilotChatInput),
    [presetOnly]
  );
  const messageViewSlot = useMemo(
    () =>
      Object.assign(function AssistantMessageViewSlot(
        props: ComponentProps<typeof CopilotChatMessageView>
      ) {
        return (
          <CopilotChatMessageView
            {...props}
            className={cn("ops-chat-message-view", props.className)}
            userMessage={{
              className: "cpk:pt-4",
              messageRenderer: PresetAwareUserMessageRenderer
            }}
          />
        );
      }, CopilotChatMessageView),
    []
  );
  const isBusy = isSubmitting || agent.isRunning;
  const hasMessages = agent.messages.length > 0;

  useDefaultRenderTool();
  useToolRenderers();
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
            className="ops-copilot-action-primary"
            disabled={status !== "executing"}
            onClick={() =>
              respond?.({ approved: true, previewId: args.previewId })
            }
            size="sm"
          >
            <Check className="mr-2 size-4" />
            Apply
          </Button>
          <Button
            className="ops-copilot-action-secondary"
            disabled={status !== "executing"}
            onClick={() =>
              respond?.({ approved: false, previewId: args.previewId })
            }
            size="sm"
            variant="outline"
          >
            <X className="mr-2 size-4" />
            Reject
          </Button>
        </div>
      </ToolShell>
    )
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (!isOpen) {
      return;
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  async function runAssistantMessage(message: string) {
    if (isBusy) {
      return;
    }

    setAssistantError(null);
    setIsSubmitting(true);
    agent.addMessage({
      id: crypto.randomUUID(),
      role: "user",
      content: message
    });

    try {
      await copilotkit.runAgent({ agent });
    } catch {
      setAssistantError(
        "Assistant request failed. Check runtime credentials and try again."
      );
    } finally {
      setIsSubmitting(false);
      setPendingMessage(null);
      setPendingTitle(null);
    }
  }

  function handlePresetClick(message: string) {
    const token = parseDemoPresetTransportMessage(message);
    const title = token
      ? (getDemoPresetById(token.presetId)?.title ?? "Suggested prompt")
      : "Suggested prompt";

    setIsOpen(true);
    setPendingMessage(message);
    setPendingTitle(title);
    void runAssistantMessage(message);
  }

  function handleStop() {
    agent.abortRun();
    setIsSubmitting(false);
    setPendingMessage(null);
    setPendingTitle(null);
  }

  return (
    <div
      className="ops-chat-manager"
      data-mode={viewMode}
      data-open={isOpen ? "true" : "false"}
    >
      {isOpen && viewMode === "fullscreen" ? (
        <div
          aria-hidden="true"
          className="ops-chat-backdrop"
          onClick={() => setIsOpen(false)}
        />
      ) : null}

      {isOpen ? (
        <section
          aria-label="Lead assistant"
          aria-modal={viewMode === "fullscreen"}
          className="ops-chat-shell"
          role="dialog"
        >
          <div className="ops-chat-header">
            <div className="ops-chat-title">
              <span className="ops-chat-title-icon">
                <Bot className="size-4" />
              </span>
              <span>
                <strong>Lead assistant</strong>
                <small>
                  {presetOnly ? "Preset-only public demo" : "Free chat enabled"}
                </small>
              </span>
            </div>

            <AssistantModeToggle mode={viewMode} onModeChange={setViewMode} />

            <button
              aria-label="Close lead assistant"
              className="ops-chat-close"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <X className="size-4" />
            </button>
          </div>

          <CopilotChatView
            autoScroll="pin-to-bottom"
            className="ops-chat-view"
            input={inputSlot}
            isRunning={isBusy}
            messageView={messageViewSlot}
            messages={agent.messages}
            onStop={handleStop}
            onSubmitMessage={runAssistantMessage}
            suggestions={[]}
            welcomeScreen={false}
          >
            {({ input, messageView }) => (
              <>
                <div className="ops-chat-scroll">
                  {!hasMessages ? (
                    <AssistantOpener
                      featuredPreset={featuredPreset}
                      isLoading={isBusy}
                      onPresetClickAction={handlePresetClick}
                      pendingMessage={pendingMessage}
                      pendingTitle={pendingTitle}
                      presetOnly={presetOnly}
                      scopeLabel={visibleScope.label}
                      subtitle="Choose a controlled prompt or switch modes before the assistant runs."
                      suggestions={suggestions}
                    />
                  ) : (
                    <AssistantPromptRail
                      isLoading={isBusy}
                      onPresetClickAction={handlePresetClick}
                      pendingMessage={pendingMessage}
                      suggestions={suggestions}
                    />
                  )}
                  {messageView}
                </div>

                {assistantError ? (
                  <div className="ops-chat-error">{assistantError}</div>
                ) : null}

                <div className="ops-chat-input-wrap">{input}</div>
              </>
            )}
          </CopilotChatView>
        </section>
      ) : null}

      <button
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close lead assistant" : "Open lead assistant"}
        className={cn("ops-chat-bubble", isOpen ? "is-open" : "")}
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        {isOpen ? (
          <X className="size-5" />
        ) : (
          <MessageCircle className="size-5" />
        )}
        <span>{isOpen ? "Close" : "Assistant"}</span>
      </button>
    </div>
  );
}

function AssistantModeToggle({
  mode,
  onModeChange
}: {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}) {
  return (
    <div aria-label="Assistant view mode" className="ops-chat-mode-toggle">
      {viewModes.map((viewMode) => (
        <button
          aria-label={viewMode.label}
          aria-pressed={viewMode.value === mode}
          key={viewMode.value}
          onClick={() => onModeChange(viewMode.value)}
          type="button"
        >
          {viewMode.icon}
          <span>{viewMode.label}</span>
        </button>
      ))}
    </div>
  );
}

function AssistantPromptRail({
  isLoading,
  pendingMessage,
  suggestions,
  onPresetClickAction
}: {
  isLoading: boolean;
  pendingMessage: string | null;
  suggestions: DemoPresetSuggestion[];
  onPresetClickAction: (message: string) => void;
}) {
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <section className="ops-chat-prompt-rail">
      <div className="ops-chat-prompt-rail-label">
        <Sparkles className="size-3.5" />
        Try next
      </div>
      <div className="ops-chat-prompt-rail-list">
        {suggestions.map((suggestion) => (
          <button
            disabled={isLoading}
            key={suggestion.id}
            onClick={() => onPresetClickAction(suggestion.message)}
            type="button"
          >
            {pendingMessage === suggestion.message
              ? "Running..."
              : suggestion.title}
          </button>
        ))}
      </div>
    </section>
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
      <div className="ops-chat-input-disabled">
        <p>{isRunning ? "Assistant is responding..." : "Preset-only mode"}</p>
        <span>{demoAssistantInputCopy}</span>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextValue = localValue.trim();

    if (!nextValue || isRunning) {
      return;
    }

    await onSubmitMessage?.(nextValue);
    setLocalValue("");
  }

  return (
    <form className="ops-chat-input" onSubmit={handleSubmit}>
      <textarea
        className="ops-chat-textarea"
        disabled={isRunning}
        onChange={(event) => setLocalValue(event.target.value)}
        placeholder="Ask about leads, reports, or follow-ups..."
        value={localValue}
      />
      <div className="ops-chat-input-actions">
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
          <Send className="mr-2 size-4" />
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

  return <div className="ops-chat-user-message">{title}</div>;
}

function useToolRenderers() {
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
          className="ops-copilot-result-item rounded-md p-2 text-xs"
          key={change.field}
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
