---
phase: 05-assistant-demo-controls-and-response-components
plan: 02
subsystem: assistant-ui
tags: [assistant, route-aware, response-components, chips, opener]
requires:
  - 05-01
provides:
  - Route-aware assistant opener with visible scope labels
  - Compact response components (lead, calendar, summary)
  - Preset chip connectivity to centralized catalog
  - Persistent suggestion chips after responses
affects: [phase-5, assistant, ui]
tech-stack:
  added: []
  patterns:
    - useAgentContext shares visibleScope with guardrail layer
    - useConfigureSuggestions available: "always" keeps chips after responses
    - PresetAwareUserMessageRenderer shows rewritten prompt in chat
key-files:
  created:
    - src/components/assistant/assistant-lead-card.tsx
    - src/components/assistant/assistant-calendar-card.tsx
    - src/components/assistant/assistant-summary-card.tsx
  modified:
    - src/components/assistant/assistant-panel.tsx
    - src/components/assistant/assistant-route-context.tsx
    - src/components/assistant/assistant-opener.tsx
    - src/lib/assistant/demo-presets.ts
key-decisions:
  - "Three custom card families only: AssistantLeadCard, AssistantCalendarCard, AssistantSummaryCard"
  - "Cards are read-only with navigation-only actions (Open lead, Go to calendar)"
  - "useConfigureSuggestions set to available: 'always' so chips persist after responses"
  - "PresetAwareUserMessageRenderer shows the rewritten prompt, not raw user text"
  - "Calendar card hides 'Go to calendar' link when already on /calendar via usePathname"
patterns-established:
  - "Unknown tool outputs fall back to CopilotKit default rendering via useDefaultRenderTool"
  - "Route-aware opener shows 'Working with: [surface]' with optional lead label for lead-detail"
  - "AssistantSummaryCard handles report, forecast, and warning icon variants with metrics and sections"
requirements-completed:
  - LEAD-05
  - SAFE-02
  - SAFE-03
  - SAFE-04
duration: null
completed: 2026-06-11
---

# Phase 5 Plan 02: Build Route-Aware Assistant Controls And Compact Response Components Summary

**Made the assistant panel feel intentional and demo-safe with route-aware opener, preset chips, and compact response cards**

## Performance

- **Completed:** 2026-06-11
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- Extended `assistant-route-context.tsx` to derive `visibleScope` with surface label, leadId, and leadLabel — shared with guardrails via `useAgentContext`.
- Built route-aware opener in `assistant-panel.tsx` showing "Working with: Console", "Working with: Calendar", "Working with: Settings", or "Working with: Lead detail / [name]".
- Created `AssistantLeadCard` with status badge, source, project type, timeline, next step, and "Open lead" navigation action.
- Created `AssistantCalendarCard` with kind, timestamp, contact info, "Open lead" action, and conditional "Go to calendar" (hidden when already on `/calendar`).
- Created `AssistantSummaryCard` with icon variants (report/forecast/warning), metric grid, section lists, and notes — used for lead reports, revenue forecasts, and risk summaries.
- Connected preset chips to centralized catalog via `getDemoPresetSuggestions` so each route shows scoped, grouped prompts.
- Set `useConfigureSuggestions({ available: "always" })` so chips persist after responses for multi-turn conversation.

## Task Commits

1. **Build route-aware assistant controls and compact response components** - pending current commit

## Files Created/Modified

- `src/components/assistant/assistant-lead-card.tsx` - compact read-only lead card with Open lead action.
- `src/components/assistant/assistant-calendar-card.tsx` - compact read-only calendar card with conditional Go to calendar link.
- `src/components/assistant/assistant-summary-card.tsx` - reusable summary card with metrics, sections, notes, and icon variants.
- `src/components/assistant/assistant-panel.tsx` - route-aware opener, preset chips, PresetAwareUserMessageRenderer, suggestion availability.
- `src/components/assistant/assistant-route-context.tsx` - visibleScope derivation shared with guardrails via useAgentContext.
- `src/components/assistant/assistant-opener.tsx` - opener UI with featured preset and grouped chips.
- `src/lib/assistant/demo-presets.ts` - added `getDemoPresetSuggestions`, `getFeaturedDemoPreset`, `getPresetCapabilitySentence`, surface ordering.

## Decisions Made

- Only three custom card families added — unknown outputs fall back to CopilotKit default rendering.
- Cards are intentionally read-only with navigation-only actions to avoid implying mutative automation.
- Route context shares only visible labels and safe entity names — no raw IDs or debug payloads exposed in the opener.
- Featured preset creates clear primary action above secondary chips.

## Deviations from Plan

None.

## Issues Encountered

None.

## Next Phase Readiness

Ready for Phase 5 verification, docs alignment, and planning state updates.

---

_Phase: 05-assistant-demo-controls-and-response-components_
_Completed: 2026-06-11_
