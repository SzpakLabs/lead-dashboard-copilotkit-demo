import { beforeEach, describe, expect, it, vi } from "vitest";

const runtimeHandler = vi.fn();
const BuiltInAgent = vi.fn();
const CopilotRuntime = vi.fn();
const createCopilotRuntimeHandler = vi.fn(() => runtimeHandler);
const getAssistantRuntimeReadiness = vi.fn();
const getDemoAssistantServerPresetOnly = vi.fn();
const applyDemoPresetGuardrails = vi.fn();
const getCopilotRuntimeInfo = vi.fn();

vi.mock("@copilotkit/runtime/v2", () => ({
  BuiltInAgent,
  CopilotRuntime,
  createCopilotRuntimeHandler
}));

vi.mock("@/lib/assistant/config", async () => {
  const actual = await vi.importActual<typeof import("@/lib/assistant/config")>(
    "@/lib/assistant/config"
  );

  return {
    ...actual,
    getAssistantRuntimeReadiness,
    getDemoAssistantServerPresetOnly
  };
});

vi.mock("@/lib/assistant/demo-guardrails", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/assistant/demo-guardrails")
  >("@/lib/assistant/demo-guardrails");

  return {
    ...actual,
    applyDemoPresetGuardrails
  };
});

vi.mock("@/lib/assistant/runtime-info", () => ({
  getCopilotRuntimeInfo
}));

vi.mock("@/lib/assistant/tools/leads", () => ({
  assistantTools: []
}));

describe("POST /api/copilotkit", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    runtimeHandler.mockReset();
    getCopilotRuntimeInfo.mockReturnValue({ mode: "sse" });
  });

  it("routes preset requests through the CopilotKit handler when runtime is enabled", async () => {
    getDemoAssistantServerPresetOnly.mockReturnValue(true);
    const guardedRequest = new Request("http://localhost/api/copilotkit", {
      method: "POST",
      body: "{}"
    });
    applyDemoPresetGuardrails.mockResolvedValue({
      kind: "allow",
      request: guardedRequest,
      presetRequest: {
        presetId: "show-revenue-forecast",
        surface: "console",
        leadId: null,
        leadLabel: null,
        scopeLabel: "Console",
        parentMessageId: "user-1",
        protocol: "graphql",
        runId: null,
        threadId: "thread-1"
      }
    });
    getAssistantRuntimeReadiness.mockReturnValue({
      enabled: true,
      model: "openai/gpt-5.4-mini",
      provider: "openai",
      providerKeyName: "OPENAI_API_KEY",
      apiKey: "test-key"
    });
    runtimeHandler.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" }
      })
    );

    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/copilotkit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ variables: { data: { messages: [] } } })
      })
    );

    expect(getAssistantRuntimeReadiness).toHaveBeenCalledTimes(1);
    expect(runtimeHandler).toHaveBeenCalledWith(guardedRequest);
    expect(response.status).toBe(200);
  });

  it("returns a readable fallback when a preset request arrives but runtime is disabled", async () => {
    getDemoAssistantServerPresetOnly.mockReturnValue(true);
    applyDemoPresetGuardrails.mockResolvedValue({
      kind: "allow",
      request: new Request("http://localhost/api/copilotkit", {
        method: "POST",
        body: "{}"
      }),
      presetRequest: {
        presetId: "show-revenue-forecast",
        surface: "console",
        leadId: null,
        leadLabel: null,
        scopeLabel: "Console",
        parentMessageId: "user-1",
        protocol: "agent/run",
        runId: "run-1",
        threadId: "thread-1"
      }
    });
    getAssistantRuntimeReadiness.mockReturnValue({
      enabled: false,
      model: "openai/gpt-5.4-mini",
      provider: "openai",
      providerKeyName: "OPENAI_API_KEY",
      reason: "missing key"
    });

    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/copilotkit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          body: {
            messages: [
              {
                content:
                  '__demo_preset__:{"presetId":"show-revenue-forecast","surface":"console"}',
                id: "user-1",
                role: "user"
              }
            ],
            runId: "run-1",
            threadId: "thread-1"
          },
          method: "agent/run",
          params: { agentId: "default" }
        })
      })
    );

    expect(getAssistantRuntimeReadiness).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    const body = await response.text();
    expect(body).not.toContain("generateCopilotResponse");
    expect(body).toContain('"type":"RUN_STARTED"');
    expect(body).toContain('"threadId":"thread-1"');
    expect(body).toContain('"runId":"run-1"');
    expect(body).toContain('"parentMessageId":"user-1"');
    expect(body).toContain("configured assistant runtime is unavailable");
  });

  it("returns a readable fallback when agent/run emits a runtime error stream", async () => {
    getDemoAssistantServerPresetOnly.mockReturnValue(true);
    const guardedRequest = new Request("http://localhost/api/copilotkit", {
      method: "POST",
      body: "{}"
    });
    applyDemoPresetGuardrails.mockResolvedValue({
      kind: "allow",
      request: guardedRequest,
      presetRequest: {
        presetId: "show-calendar-followups",
        surface: "calendar",
        leadId: null,
        leadLabel: null,
        scopeLabel: "Calendar",
        parentMessageId: "user-1",
        protocol: "agent/run",
        runId: "run-2",
        threadId: "thread-2"
      }
    });
    getAssistantRuntimeReadiness.mockReturnValue({
      enabled: true,
      model: "openai/gpt-5.4-mini",
      provider: "openai",
      providerKeyName: "OPENAI_API_KEY",
      apiKey: "test-key"
    });
    runtimeHandler.mockResolvedValue(
      new Response(
        [
          'data: {"type":"RUN_STARTED","threadId":"thread-2","runId":"run-2"}',
          'data: {"type":"RUN_ERROR","threadId":"thread-2","runId":"run-2","message":"bad key"}',
          "",
          ""
        ].join("\n"),
        {
          status: 200,
          headers: { "content-type": "text/event-stream; charset=utf-8" }
        }
      )
    );

    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/copilotkit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          body: {
            messages: [
              {
                content:
                  '__demo_preset__:{"presetId":"show-calendar-followups","surface":"calendar"}',
                id: "user-1",
                role: "user"
              }
            ],
            runId: "run-2",
            threadId: "thread-2"
          },
          method: "agent/run",
          params: { agentId: "default" }
        })
      })
    );

    const body = await response.text();
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    expect(body).not.toContain('"type":"RUN_ERROR"');
    expect(body).toContain('"type":"TEXT_MESSAGE_CONTENT"');
    expect(body).toContain('"runId":"run-2"');
    expect(body).toContain('"threadId":"thread-2"');
    expect(body).toContain(
      "failed before any visible answer could be rendered"
    );
  });

  it("still returns 503 for non-preset requests when runtime is disabled", async () => {
    getDemoAssistantServerPresetOnly.mockReturnValue(false);
    applyDemoPresetGuardrails.mockResolvedValue({
      kind: "allow",
      request: new Request("http://localhost/api/copilotkit", {
        method: "POST",
        body: "{}"
      }),
      presetRequest: null
    });
    getAssistantRuntimeReadiness.mockReturnValue({
      enabled: false,
      model: "openai/gpt-5.4-mini",
      provider: "openai",
      providerKeyName: "OPENAI_API_KEY",
      reason: "missing key"
    });

    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/copilotkit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ variables: { data: { messages: [] } } })
      })
    );

    expect(getAssistantRuntimeReadiness).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(503);
  });
});
