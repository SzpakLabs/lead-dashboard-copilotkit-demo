import {
  getAssistantRuntimeReadiness,
  getDemoAssistantServerPresetOnly
} from "@/lib/assistant/config";

export function getCopilotRuntimeInfo() {
  const readiness = getAssistantRuntimeReadiness();

  return {
    a2uiEnabled: false,
    agents: readiness.enabled
      ? {
          default: {
            className: "BuiltInAgent",
            capabilities: {},
            description:
              "Lead operations dashboard assistant for search, calendar, reports, forecasts, and preview-first lead mutations.",
            name: "default"
          }
        }
      : {},
    audioFileTranscriptionEnabled: false,
    mode: "sse" as const,
    openGenerativeUIEnabled: false,
    presetOnly: getDemoAssistantServerPresetOnly(),
    telemetryDisabled: true,
    version: "local"
  };
}
