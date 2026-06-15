import { randomUUID } from "node:crypto";
import { EventType } from "@ag-ui/core";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getAssistantPublicMetadata } from "@/lib/assistant/config";
import {
  getDemoPresetById,
  parseDemoPresetTransportMessage,
  type DemoAssistantSurface
} from "@/lib/assistant/demo-presets";
import { getDb } from "@/lib/db";
import { leads, workspaces } from "@/lib/db/schema";

const demoWorkspaceSlug = "software-services-demo";

export type ResolvedDemoPresetRequest = {
  presetId: string;
  surface: DemoAssistantSurface;
  leadId: string | null;
  leadLabel: string | null;
  scopeLabel: string;
  parentMessageId: string | null;
  protocol: "agent/run" | "graphql";
  runId: string | null;
  threadId: string | null;
};

type GuardrailResolution =
  | {
      kind: "allow";
      request: Request;
      presetRequest: ResolvedDemoPresetRequest | null;
    }
  | {
      kind: "block";
      response: Response;
    };

type ParsedContextScope = {
  leadId: string | null;
  leadLabel: string | null;
  scopeLabel: string;
  surface: DemoAssistantSurface;
};

type GuardrailMessage = Record<string, unknown> & {
  id?: string;
  content?: unknown;
  role?: unknown;
  textMessage?: {
    content?: unknown;
    role?: unknown;
  };
};

type GuardrailContextItem = {
  description: string;
  value: string;
};

export async function applyDemoPresetGuardrails(
  request: Request,
  options: { presetOnly: boolean }
): Promise<GuardrailResolution> {
  const requestBody = await readRequestJson(request);
  const protocol = getRequestProtocol(requestBody);
  const requestData = getRequestData(requestBody);

  if (!requestBody || !requestData) {
    return {
      kind: "block",
      response: createCopilotTextResponse({
        message:
          "This public demo uses suggested assistant prompts to keep the experience focused and controlled. Use the suggested prompts from the assistant panel.",
        parentMessageId: null,
        protocol: protocol ?? "graphql",
        runId: null,
        threadId: null
      })
    };
  }

  const lastUserMessage = [...requestData.messages]
    .reverse()
    .find((message) => {
      const role = getMessageRole(message);

      return role === "user" && typeof getMessageContent(message) === "string";
    });
  const rawMessage = lastUserMessage
    ? getMessageContent(lastUserMessage)
    : null;

  if (!rawMessage) {
    return options.presetOnly
      ? {
          kind: "block",
          response: createCopilotTextResponse({
            message:
              "This public demo assistant only accepts the suggested prompts in preset mode.",
            parentMessageId: null,
            protocol: requestData.protocol,
            runId: requestData.runId,
            threadId: requestData.threadId
          })
        }
      : {
          kind: "allow",
          request,
          presetRequest: null
        };
  }

  const validatedLastUserMessage = lastUserMessage as GuardrailMessage;

  const hasPresetPrefix = rawMessage.startsWith("__demo_preset__:");
  const presetToken = parseDemoPresetTransportMessage(rawMessage);

  if (!presetToken) {
    if (!options.presetOnly && !hasPresetPrefix) {
      return {
        kind: "allow",
        request,
        presetRequest: null
      };
    }

    return {
      kind: "block",
      response: createCopilotTextResponse({
        message:
          "This public demo uses suggested assistant prompts to keep AI usage controlled. Use the preset prompts shown in the assistant panel.",
        parentMessageId: getMessageId(validatedLastUserMessage),
        protocol: requestData.protocol,
        runId: requestData.runId,
        threadId: requestData.threadId
      })
    };
  }

  const visibleScope = parseVisibleScope(requestData.context);

  if (!visibleScope || visibleScope.surface !== presetToken.surface) {
    return {
      kind: "block",
      response: createCopilotTextResponse({
        message:
          "That assistant preset is not available for the current screen in this public demo. Use one of the prompts shown for this route.",
        parentMessageId: getMessageId(lastUserMessage),
        protocol: requestData.protocol,
        runId: requestData.runId,
        threadId: requestData.threadId
      })
    };
  }

  const preset = getDemoPresetById(presetToken.presetId);

  if (!preset || !preset.allowedSurfaces.includes(visibleScope.surface)) {
    return {
      kind: "block",
      response: createCopilotTextResponse({
        message:
          "That assistant preset is not available in this public demo mode. Use one of the suggested prompts.",
        parentMessageId: getMessageId(lastUserMessage),
        protocol: requestData.protocol,
        runId: requestData.runId,
        threadId: requestData.threadId
      })
    };
  }

  if (preset.requiresLeadId) {
    const leadId = presetToken.leadId ?? null;

    if (!leadId || visibleScope.leadId !== leadId) {
      return {
        kind: "block",
        response: createCopilotTextResponse({
          message:
            "This preset only works for the lead currently open in the demo. Open the lead again and use the route-aware prompt.",
          parentMessageId: getMessageId(lastUserMessage),
          protocol: requestData.protocol,
          runId: requestData.runId,
          threadId: requestData.threadId
        })
      };
    }

    if (!(await isDemoWorkspaceLead(leadId))) {
      return {
        kind: "block",
        response: createCopilotTextResponse({
          message:
            "This preset needs a valid demo lead context. The current lead reference could not be verified.",
          parentMessageId: getMessageId(lastUserMessage),
          protocol: requestData.protocol,
          runId: requestData.runId,
          threadId: requestData.threadId
        })
      };
    }
  } else if (presetToken.leadId) {
    return {
      kind: "block",
      response: createCopilotTextResponse({
        message:
          "This preset does not accept a direct lead reference in public demo mode. Use the prompt shown for the current route.",
        parentMessageId: getMessageId(lastUserMessage),
        protocol: requestData.protocol,
        runId: requestData.runId,
        threadId: requestData.threadId
      })
    };
  }

  if (
    !validatedLastUserMessage.textMessage &&
    typeof validatedLastUserMessage.content !== "string"
  ) {
    return {
      kind: "block",
      response: createCopilotTextResponse({
        message:
          "This public demo uses suggested assistant prompts to keep the experience focused and controlled. Use the suggested prompts from the assistant panel.",
        parentMessageId: getMessageId(validatedLastUserMessage),
        protocol: requestData.protocol,
        runId: requestData.runId,
        threadId: requestData.threadId
      })
    };
  }

  const rewrittenPrompt = preset.buildPrompt({
    leadId: presetToken.leadId,
    leadLabel: visibleScope.leadLabel,
    scopeLabel: visibleScope.scopeLabel,
    surface: visibleScope.surface
  });

  if (validatedLastUserMessage.textMessage) {
    validatedLastUserMessage.textMessage.content = rewrittenPrompt;
  } else {
    validatedLastUserMessage.content = rewrittenPrompt;
  }

  return {
    kind: "allow",
    request: new Request(request.url, {
      body: JSON.stringify(requestBody),
      headers: request.headers,
      method: request.method
    }),
    presetRequest: {
      presetId: preset.id,
      surface: visibleScope.surface,
      leadId: presetToken.leadId ?? null,
      leadLabel: visibleScope.leadLabel,
      scopeLabel: visibleScope.scopeLabel,
      parentMessageId: getMessageId(validatedLastUserMessage),
      protocol: requestData.protocol,
      runId: requestData.runId,
      threadId: requestData.threadId
    }
  };
}

export function createCopilotTextResponse(input: {
  message: string;
  parentMessageId: string | null;
  protocol: "agent/run" | "graphql";
  runId: string | null;
  threadId: string | null;
}) {
  if (input.protocol === "agent/run") {
    return createAgentRunTextResponse(input);
  }

  return NextResponse.json(
    {
      data: {
        generateCopilotResponse: {
          __typename: "CopilotResponse",
          extensions: null,
          messages: [
            {
              __typename: "TextMessageOutput",
              content: [appendPublicMetadataHint(input.message)],
              createdAt: new Date().toISOString(),
              id: randomUUID(),
              parentMessageId: input.parentMessageId,
              role: "assistant",
              status: {
                __typename: "SuccessMessageStatus",
                code: "Success"
              }
            }
          ],
          metaEvents: [],
          runId: input.runId,
          status: {
            __typename: "SuccessResponseStatus",
            code: "Success"
          },
          threadId: input.threadId ?? randomUUID()
        }
      }
    },
    { status: 200 }
  );
}

function createAgentRunTextResponse(input: {
  message: string;
  parentMessageId: string | null;
  runId: string | null;
  threadId: string | null;
}) {
  const threadId = input.threadId;
  const runId = input.runId ?? randomUUID();
  const messageId = randomUUID();
  const events = [
    {
      type: EventType.RUN_STARTED,
      runId,
      threadId
    },
    {
      type: EventType.TEXT_MESSAGE_START,
      messageId,
      rawEvent: input.parentMessageId
        ? { parentMessageId: input.parentMessageId }
        : undefined,
      role: "assistant"
    },
    {
      type: EventType.TEXT_MESSAGE_CONTENT,
      delta: appendPublicMetadataHint(input.message),
      messageId
    },
    {
      type: EventType.TEXT_MESSAGE_END,
      messageId
    },
    {
      type: EventType.RUN_FINISHED,
      runId,
      threadId
    }
  ];

  return new Response(
    events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
    {
      headers: {
        "cache-control": "no-cache, no-transform",
        connection: "keep-alive",
        "content-type": "text/event-stream; charset=utf-8",
        "x-accel-buffering": "no"
      },
      status: 200
    }
  );
}

function appendPublicMetadataHint(message: string) {
  const metadata = getAssistantPublicMetadata();

  if (
    !metadata.repositoryUrl &&
    !metadata.linkedInUrl &&
    !metadata.websiteUrl
  ) {
    return message;
  }

  return `${message} Contact the demo owner through the public links in the demo or repository for a tailored version.`;
}

function parseVisibleScope(
  context:
    | Array<{
        description: string;
        value: string;
      }>
    | undefined
): ParsedContextScope | null {
  if (!context) {
    return null;
  }

  for (const item of context) {
    try {
      const value = JSON.parse(item.value) as {
        visibleScope?: {
          surface?: DemoAssistantSurface;
          label?: string;
          leadId?: string | null;
          leadLabel?: string | null;
        };
      };

      if (!value?.visibleScope?.surface || !value.visibleScope.label) {
        continue;
      }

      return {
        surface: value.visibleScope.surface,
        scopeLabel: value.visibleScope.label,
        leadId: value.visibleScope.leadId ?? null,
        leadLabel: value.visibleScope.leadLabel ?? null
      };
    } catch {}
  }

  return null;
}

async function isDemoWorkspaceLead(leadId: string) {
  const db = getDb();
  const [lead] = await db
    .select({ id: leads.id })
    .from(leads)
    .innerJoin(workspaces, eq(leads.workspaceId, workspaces.id))
    .where(and(eq(leads.id, leadId), eq(workspaces.slug, demoWorkspaceSlug)))
    .limit(1);

  return Boolean(lead);
}

async function readRequestJson(request: Request) {
  try {
    return await request.clone().json();
  } catch {
    return null;
  }
}

function getRequestData(input: unknown) {
  if (!input || typeof input !== "object") {
    return null;
  }

  if (
    "method" in input &&
    input.method === "agent/run" &&
    "body" in input &&
    input.body &&
    typeof input.body === "object"
  ) {
    const body = input.body as {
      context?: unknown;
      messages?: unknown;
      runId?: unknown;
      threadId?: unknown;
    };

    return {
      context: Array.isArray(body.context)
        ? (body.context.filter(
            (item): item is GuardrailContextItem =>
              Boolean(item) &&
              typeof item === "object" &&
              typeof (item as { description?: unknown }).description ===
                "string" &&
              typeof (item as { value?: unknown }).value === "string"
          ) as GuardrailContextItem[])
        : undefined,
      messages: Array.isArray(body.messages)
        ? (body.messages.filter(
            (message): message is GuardrailMessage =>
              Boolean(message) && typeof message === "object"
          ) as GuardrailMessage[])
        : [],
      protocol: "agent/run" as const,
      runId: typeof body.runId === "string" ? body.runId : null,
      threadId: typeof body.threadId === "string" ? body.threadId : null
    };
  }

  const variables = "variables" in input ? input.variables : null;

  if (!variables || typeof variables !== "object") {
    return null;
  }

  const data =
    "data" in variables ? (variables as { data?: unknown }).data : null;

  if (!data || typeof data !== "object") {
    return null;
  }

  return {
    context: Array.isArray((data as { context?: unknown }).context)
      ? ((data as { context: unknown[] }).context.filter(
          (item): item is GuardrailContextItem =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as { description?: unknown }).description ===
              "string" &&
            typeof (item as { value?: unknown }).value === "string"
        ) as GuardrailContextItem[])
      : undefined,
    messages: Array.isArray((data as { messages?: unknown }).messages)
      ? ((data as { messages: unknown[] }).messages.filter(
          (message): message is GuardrailMessage =>
            Boolean(message) && typeof message === "object"
        ) as GuardrailMessage[])
      : [],
    protocol: "graphql" as const,
    runId:
      typeof (data as { runId?: unknown }).runId === "string"
        ? (data as { runId: string }).runId
        : null,
    threadId:
      typeof (data as { threadId?: unknown }).threadId === "string"
        ? ((data as { threadId: string }).threadId ?? null)
        : null
  };
}

function getRequestProtocol(input: unknown) {
  if (!input || typeof input !== "object") {
    return null;
  }

  if ("method" in input && input.method === "agent/run") {
    return "agent/run" as const;
  }

  if ("variables" in input) {
    return "graphql" as const;
  }

  return null;
}

function getMessageId(message: GuardrailMessage | undefined) {
  return typeof message?.id === "string" ? message.id : null;
}

function getMessageRole(message: GuardrailMessage) {
  if (typeof message.role === "string") {
    return message.role;
  }

  const textMessage = message.textMessage;

  if (!textMessage || typeof textMessage !== "object") {
    return null;
  }

  return typeof textMessage.role === "string" ? textMessage.role : null;
}

function getMessageContent(message: GuardrailMessage) {
  if (typeof message.content === "string") {
    return message.content;
  }

  if (Array.isArray(message.content)) {
    return message.content
      .filter((item): item is string => typeof item === "string")
      .join("");
  }

  const textMessage = message.textMessage;

  if (!textMessage || typeof textMessage !== "object") {
    return null;
  }

  const { content } = textMessage;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .filter((item): item is string => typeof item === "string")
      .join("");
  }

  return null;
}
