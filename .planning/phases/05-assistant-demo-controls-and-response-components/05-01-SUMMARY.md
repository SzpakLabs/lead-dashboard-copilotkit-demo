---
phase: 05-assistant-demo-controls-and-response-components
plan: 01
subsystem: assistant-guardrails
tags: [guardrails, presets, config, safety, server-enforcement]
requires: []
provides:
  - Server-side preset-only enforcement
  - Centralized preset catalog with validation
  - Config helpers for demo-assistant flags and public metadata
  - Controlled fallback responses for invalid requests
affects: [phase-5, assistant, api, safety]
tech-stack:
  added: []
  patterns:
    - Server-side guardrail layer intercepts requests before model calls
    - Centralized preset catalog with surface allowlists and leadId validation
    - Separate server and client preset-only flags
key-files:
  created:
    - src/lib/assistant/demo-guardrails.ts
    - src/lib/assistant/demo-presets.ts
  modified:
    - app/api/copilotkit/route.ts
    - src/lib/assistant/config.ts
    - .env.example
key-decisions:
  - "applyDemoPresetGuardrails runs before model invocation in the route handler"
  - "Preset token transport uses __demo_preset__: prefix with Zod-validated JSON payload"
  - "Server and client demo-assistant flags resolve independently via getDemoAssistantServerPresetOnly and getDemoAssistantClientPresetOnly"
  - "Public metadata values never require secrets and fail safely to null"
patterns-established:
  - "Invalid preset, surface, or entity requests return a canned CopilotKit SSE text response without calling the model"
  - "Preset prompts are rewritten server-side before reaching the model, so raw user text never bypasses the preset catalog"
requirements-completed:
  - ACCESS-03
  - SAFE-02
  - SAFE-03
duration: null
completed: 2026-06-11
---

# Phase 5 Plan 01: Enforce Assistant Demo Guardrails And Centralize Presets Summary

**Added the server-owned guardrail layer, centralized preset catalog, and config helpers for public demo assistant safety**

## Performance

- **Completed:** 2026-06-11
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- Created `applyDemoPresetGuardrails` in `demo-guardrails.ts` — intercepts every POST to `/api/copilotkit` before model calls, validates preset tokens, surface matching, and leadId context.
- Built the centralized preset catalog in `demo-presets.ts` with 10 presets, stable IDs, surface allowlists, and `buildPrompt` functions that rewrite user messages server-side.
- Added `getAssistantRuntimeReadiness()` in `config.ts` with separate server/client preset-only flags and safe public metadata resolution.
- Hooked guardrails into `route.ts` so preset-only mode blocks arbitrary free text, invalid presets, invalid surfaces, and mismatched leadId contexts with controlled fallback responses.
- Documented new env variables in `.env.example` with placeholder-safe values.

## Task Commits

1. **Enforce assistant demo guardrails and centralize presets** - pending current commit

## Files Created/Modified

- `src/lib/assistant/demo-guardrails.ts` - server-side guardrail layer with `applyDemoPresetGuardrails`, `createCopilotTextResponse`, and AG-UI SSE response builder.
- `src/lib/assistant/demo-presets.ts` - centralized preset catalog, transport message encoding/parsing, surface ordering, and suggestion builder.
- `src/lib/assistant/config.ts` - `getAssistantRuntimeReadiness()`, separate server/client preset-only flags, `getAssistantPublicMetadata()`.
- `app/api/copilotkit/route.ts` - guardrails integration before model invocation, safe runtime error fallback.
- `.env.example` - demo-assistant flags and public metadata placeholders.

## Decisions Made

- Guardrails run on every request regardless of presetOnly flag — in non-presetOnly mode, free text passes through unchanged.
- Invalid leadId for lead-detail presets is verified against the actual database via `isDemoWorkspaceLead`.
- `createCopilotTextResponse` handles both GraphQL and AG-UI (`agent/run`) protocol responses.

## Deviations from Plan

None.

## Issues Encountered

None.

## Next Phase Readiness

Ready for Phase 5 route-aware UI controls and response components.

---

_Phase: 05-assistant-demo-controls-and-response-components_
_Completed: 2026-06-11_
