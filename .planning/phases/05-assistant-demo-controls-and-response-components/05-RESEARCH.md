# Phase 5 Research

**Recorded:** 2026-06-11
**Scope:** Current CopilotKit runtime and tool-rendering APIs relevant to Phase 5 assistant demo controls
**Outcome:** Current docs support the planned Phase 5 direction without requiring a framework change

## Sources Checked

- CopilotKit v2 API reference: https://docs.copilotkit.ai/reference/v2
- CopilotKit provider: https://docs.copilotkit.ai/reference/components/CopilotKit
- CopilotPopup: https://docs.copilotkit.ai/reference/components/CopilotPopup
- useHumanInTheLoop: https://docs.copilotkit.ai/reference/hooks/useHumanInTheLoop
- useDefaultRenderTool: https://docs.copilotkit.ai/reference/v2/hooks/useDefaultRenderTool
- useAgentContext: https://docs.copilotkit.ai/reference/hooks/useAgentContext
- Generative UI overview: https://docs.copilotkit.ai/concepts/generative-ui-overview

## Confirmed API Fit

1. The current repo imports from `@copilotkit/react-core/v2` and `@copilotkit/runtime/v2`, which matches the current v2 docs.
2. The v2 provider still supports a self-hosted `runtimeUrl="/api/copilotkit"` path, so Phase 5 can stay on the existing single-route runtime architecture.
3. `CopilotPopup` remains the supported floating-panel surface and exposes header, sizing, label, welcome-screen, input, and suggestion-view customization hooks. This is enough to add a route-aware opener state without replacing the popup.
4. `useAgentContext` is still the correct v2 hook for dynamic route and page context. The existing route-context component is aligned with current docs and should be extended, not replaced.
5. `useHumanInTheLoop` remains the documented path for explicit approval or structured user input before a mutation proceeds. Existing preview/apply flows should stay intact.
6. `useDefaultRenderTool` is still the documented wildcard fallback for unhandled tool calls, so Phase 5 can add named renderers for new structured cards while preserving a readable default fallback for everything else.
7. CopilotKit generative UI guidance still distinguishes controlled tool-call rendering from broader open-ended UI generation. Phase 5 should stay on the controlled side with explicit card components and not attempt freeform UI generation.

## Planning Implications

### Guardrails

- The provider-level `guardrails_*` configuration documented on `CopilotKit` is tied to CopilotKit cloud features, not the self-hosted runtime path used in this repo.
- Phase 5 therefore needs app-owned server-side enforcement in `app/api/copilotkit/route.ts` or an adjacent runtime guard layer before model calls.
- Client-only prompt disabling is not sufficient for the public demo.

### Presets And Opener UI

- CopilotPopup customization is sufficient for a compact opener state with a scope label, featured preset, grouped chips, and concise demo-mode copy.
- The safest plan is to keep preset catalog ownership in local app code and treat CopilotKit as the chat/render transport, not as the source of business-policy rules.

### Response Components

- The existing render-tool model is the right fit for three explicit component families:
  - lead card
  - calendar card
  - summary card
- Structured report and forecast outputs should be normalized only as much as needed for those cards, with text/default fallback when the result shape does not fit.

## Risks To Carry Into Planning

- The current runtime handler caches one `handler` instance globally. Any demo-mode or metadata config that can vary by environment must be resolved safely before or during handler construction so the app does not hold stale assumptions.
- If CopilotKit request payloads do not expose a stable place to enforce `presetId` and surface validation before model execution, the plan must fail closed and return a controlled fallback rather than allowing arbitrary public prompts through.
- Route-aware UI needs to stay honest. Scope labels must reflect visible UI context only and avoid leaking IDs or internal payload details.

## Decision

Proceed with Phase 5 planning using the existing CopilotKit v2 stack. No framework migration or assistant-architecture rewrite is needed.
