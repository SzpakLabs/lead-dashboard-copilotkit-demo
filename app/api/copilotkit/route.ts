import {
  BuiltInAgent,
  CopilotRuntime,
  createCopilotRuntimeHandler
} from "@copilotkit/runtime/v2";
import { NextResponse } from "next/server";
import {
  getAssistantRuntimeReadiness,
  getDemoAssistantServerPresetOnly
} from "@/lib/assistant/config";
import {
  applyDemoPresetGuardrails,
  createCopilotTextResponse,
} from "@/lib/assistant/demo-guardrails";
import { getCopilotRuntimeInfo } from "@/lib/assistant/runtime-info";
import { assistantTools } from "@/lib/assistant/tools/leads";

export const runtime = "nodejs";

type CopilotHandler = (request: Request) => Response | Promise<Response>;

let handler: CopilotHandler | null = null;

export async function POST(request: Request) {
  const payload = await request
    .clone()
    .json()
    .catch(() => null);

  if (payload && typeof payload === "object" && payload.method === "info") {
    return NextResponse.json(getCopilotRuntimeInfo());
  }

  const presetOnly = getDemoAssistantServerPresetOnly();

  const resolution = await applyDemoPresetGuardrails(request, {
    presetOnly
  });

  if (resolution.kind === "block") {
    return resolution.response;
  }

  const readiness = getAssistantRuntimeReadiness();

  if (!readiness.enabled) {
    if (resolution.presetRequest) {
      return createCopilotTextResponse({
        message:
          "Based on this dashboard, the suggested assistant prompt reached the server guardrails, but the configured assistant runtime is unavailable in this environment. Try again after enabling the assistant runtime or inspect the visible dashboard data directly.",
        parentMessageId: resolution.presetRequest.parentMessageId,
        protocol: resolution.presetRequest.protocol,
        runId: resolution.presetRequest.runId,
        threadId: resolution.presetRequest.threadId
      });
    }

    return NextResponse.json(
      {
        error: "Assistant disabled",
        reason: readiness.reason,
        model: readiness.model,
        provider: readiness.provider,
        requiredEnv: readiness.providerKeyName
      },
      { status: 503 }
    );
  }

  const response = await getHandler(readiness)(resolution.request);

  if (resolution.presetRequest) {
    const fallbackResponse = await maybeCreatePresetRuntimeFallback(
      response,
      resolution.presetRequest
    );

    if (fallbackResponse) {
      return fallbackResponse;
    }
  }

  if (!response.ok && resolution.presetRequest) {
    return createCopilotTextResponse({
      message:
        "Based on this dashboard, the suggested assistant prompt reached the runtime, but the response could not be completed cleanly. Try the prompt again or inspect the visible lead, calendar, report, or forecast surfaces directly.",
      parentMessageId: resolution.presetRequest.parentMessageId,
      protocol: resolution.presetRequest.protocol,
      runId: resolution.presetRequest.runId,
      threadId: resolution.presetRequest.threadId
    });
  }

  return response;
}

async function maybeCreatePresetRuntimeFallback(
  response: Response,
  presetRequest: {
    parentMessageId: string | null;
    protocol: "agent/run" | "graphql";
    runId: string | null;
    threadId: string | null;
  }
) {
  const contentType = response.headers.get("content-type") ?? "";

  if (
    !contentType.includes("text/event-stream") ||
    !response.body ||
    presetRequest.protocol !== "agent/run"
  ) {
    return null;
  }

  let responseText: string;

  try {
    responseText = await response.clone().text();
  } catch {
    return createCopilotTextResponse({
      message:
        "Based on this dashboard, the suggested assistant prompt reached the runtime, but the response stream failed before any visible answer could be rendered. Try the prompt again or inspect the visible dashboard data directly.",
      parentMessageId: presetRequest.parentMessageId,
      protocol: presetRequest.protocol,
      runId: presetRequest.runId,
      threadId: presetRequest.threadId
    });
  }

  if (responseText.includes('"type":"RUN_ERROR"')) {
    return createCopilotTextResponse({
      message:
        "Based on this dashboard, the suggested assistant prompt reached the runtime, but the response failed before any visible answer could be rendered. Try the prompt again or inspect the visible dashboard data directly.",
      parentMessageId: presetRequest.parentMessageId,
      protocol: presetRequest.protocol,
      runId: presetRequest.runId,
      threadId: presetRequest.threadId
    });
  }

  const hasVisibleOutput =
    responseText.includes('"type":"TEXT_MESSAGE_START"') ||
    responseText.includes('"type":"TOOL_CALL_START"') ||
    responseText.includes('"type":"MESSAGES_SNAPSHOT"');

  if (!hasVisibleOutput) {
    return createCopilotTextResponse({
      message:
        "Based on this dashboard, the suggested assistant prompt completed without a visible answer. Try the prompt again or inspect the visible dashboard data directly.",
      parentMessageId: presetRequest.parentMessageId,
      protocol: presetRequest.protocol,
      runId: presetRequest.runId,
      threadId: presetRequest.threadId
    });
  }

  return null;
}

function getHandler(
  readiness: Extract<
    ReturnType<typeof getAssistantRuntimeReadiness>,
    { enabled: true }
  >
) {
  if (handler) {
    return handler;
  }

  const assistant = new BuiltInAgent({
    model: readiness.model,
    apiKey: readiness.apiKey,
    tools: assistantTools,
    maxSteps: 8,
    prompt:
      "You are the lead operations dashboard assistant. Use provided route/page context to stay aware of the current page, selected lead, visible filters, calendar range, settings section, and lead detail hash. Search, open leads, list internal calendar items, generate reports, forecast near-period earnings, check availability, and draft lead mutations only in the current dashboard. Use find_leads for search requests and open_lead when the user selects or clearly identifies a lead. Use list_calendar_items for questions about what is scheduled in an explicit date-time range. Use get_lead_report for read-only reports over explicit periods such as this week, this month, last month, or custom dates. Use get_revenue_forecast for earning or pipeline estimates over explicit near periods. Use check_availability only when the user provides date, time, duration, timezone, and working-hours context; otherwise ask for the missing details before checking. Calendar, report, forecast, and availability answers must begin with 'Based on this dashboard...' and must not imply external calendar sync or accounting truth. For update_lead_fields, change_lead_status, and create_followup, always call preview mode first. Then call confirm_assistant_mutation with the preview. Only if the confirmation result is approved may you call apply mode with the returned previewId. If confirmation is denied, call reject_assistant_mutation with the previewId. Never apply a mutation without explicit user approval."
  });

  const copilotRuntime = new CopilotRuntime({
    agents: {
      default: assistant
    }
  });

  handler = createCopilotRuntimeHandler({
    runtime: copilotRuntime,
    basePath: "/api/copilotkit",
    mode: "single-route"
  });

  return handler;
}
