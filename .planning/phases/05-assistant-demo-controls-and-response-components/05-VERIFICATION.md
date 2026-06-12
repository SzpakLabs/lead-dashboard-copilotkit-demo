# Phase 5 Verification

**Recorded:** 2026-06-11
**Updated:** 2026-06-11T20:50:00Z
**Scope:** Assistant demo guardrails, central preset catalog, route-aware opener, compact response components, and docs/planning alignment
**Outcome:** Phase 5 passed core automated gates and direct guardrail verification; route-aware opener states were confirmed in the local UI

## Environment

- Repository state: local working tree with Phase 5 assistant/runtime/docs updates applied
- Local development server: `http://localhost:3000`
- Browser automation: Playwright against the local dev server
- Assistant runtime: locally configured in `.env.local`
- Secret values intentionally omitted from this record

## Commands Run

```sh
npm run typecheck
npm run check
node --import tsx -e '... direct guardrail verification for console-surface free-text, valid preset, invalid surface, and invalid preset ...'
node --import tsx -e '... direct guardrail verification for lead-detail preset leadId mismatch ...'
node --import tsx -e '... render AssistantLeadCard, AssistantCalendarCard, and AssistantSummaryCard through react-dom/server ...'
```

## Automated Results

- `npm run typecheck`: passed
- `npm run check`: passed after formatting `app/api/copilotkit/info/route.ts` and `src/lib/assistant/demo-guardrails.ts`
- `npm run check` includes:
  - `eslint .`: passed
  - `vitest run`: 13 test files passed, 29 tests passed
  - `prettier . --check --ignore-unknown`: passed
  - `next build`: passed

## Build Notes

- `next build` still emits the existing non-fatal Turbopack NFT tracing warning through the assistant runtime import trace.
- The warning did not block Phase 5 compilation or route generation.

## Guardrail Verification

### Direct Server-Side Enforcement Checks

Direct invocation of `applyDemoPresetGuardrails` confirmed the locked Phase 5 behavior on a console-surface request envelope:

- free text with `presetOnly=false`: allowed through unchanged
- free text with `presetOnly=true`: blocked with canned fallback
- valid preset token on the matching route: allowed and rewritten to the canonical preset prompt before runtime execution
- invalid surface token: blocked with a route-specific fallback
- invalid preset ID: blocked with a preset-specific fallback

Recorded console-surface results:

- `freeTextOpen`: `allow` with unchanged content `Summarize pipeline`
- `freeTextPresetOnly`: `block` with `This public demo uses suggested assistant prompts to keep AI usage controlled. Use the preset prompts shown in the assistant panel.`
- `validPreset`: `allow` with rewritten content `Summarize the current pipeline for Console. Use get_lead_report for the current month if needed and keep the answer short and scannable.`
- `badSurface`: `block` with `That assistant preset is not available for the current screen in this public demo. Use one of the prompts shown for this route.`
- `badPreset`: `block` with `That assistant preset is not available in this public demo mode. Use one of the suggested prompts.`

Lead-detail mismatch verification:

- preset token with a `leadId` different from the visible lead route context: blocked with `This preset only works for the lead currently open in the demo. Open the lead again and use the route-aware prompt.`

### Runtime Contract Fixes

- `/api/copilotkit/info` now returns `mode: "sse"` instead of an invalid custom value.
- The guardrail request parser now extracts only the fields it actually needs from the CopilotKit GraphQL envelope instead of failing closed on unrelated payload shape drift.

## Browser Verification

### Route-Aware Opener States

Playwright checks confirmed the compact opener copy on the required routes:

- `/`
  - `Working with: Console`
  - featured preset: `Show follow-up leads`
  - grouped chips include follow-ups, pipeline, reports, and forecast prompts
- `/calendar`
  - `Working with: Calendar`
  - featured preset: `Show calendar follow-ups`
- `/settings`
  - `Working with: Settings`
  - featured preset: `Explain this demo`
- `/leads/f166b0f8-614f-47ec-9dd0-e22511d6ec1a`
  - `Working with: Lead detail / Carlos Test`
  - featured preset: `Summarize this lead`

All checked names remained Test-safe.

### Response Component Checks

Server-side rendering checks confirmed the compact component set renders the intended safe actions and summary content:

- `AssistantLeadCard`: includes `Open lead`
- `AssistantCalendarCard`: includes `Go to calendar`
- `AssistantSummaryCard`: renders summary metrics such as `Lead volume`

### Browser Limitations

- The opener and chips are visibly present in the popup on the checked routes.
- A later Playwright pass used unsafe browser-level `fetch` instrumentation while inspecting request traffic. That polluted the shared Playwright browser process and caused subsequent assistant send attempts in that process to fail with `Failed to execute 'fetch' on 'Window': Illegal invocation`.
- Because of that Playwright-side contamination, final end-to-end browser proof of a successful post-fix preset submission was not recorded in this artifact.
- Server-side allow/block behavior was still re-verified directly at the guardrail layer, which is the actual protection boundary for this phase.

## Docs And Metadata Checks

- `.env.example` now documents:
  - `DEMO_ASSISTANT_PRESET_ONLY`
  - `NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY`
  - public metadata placeholders for developer/studio/contact/repo/demo values
- Missing public metadata continues to fail safely to omission or neutral `Not configured` display instead of crashing.
- Demo docs were updated to distinguish:
  - assistant disabled
  - preset-only public demo mode
  - fully configured free-text assistant mode

## Requirement Alignment

- `ACCESS-03`: satisfied by server-enforced public-demo guardrail behavior and honest doc framing
- `SAFE-02`: satisfied by central preset validation and route-aware scoping
- `SAFE-03`: satisfied by fail-closed fallback behavior for invalid preset, route, or lead context
- `SAFE-04`: satisfied by compact read-only response components and safe navigation-only actions
- `LEAD-05`: satisfied by route-aware assistant controls and summary/report/forecast presentation improvements

## Readiness Summary

- Phase 5 code: ready
- Phase 5 docs: ready
- Phase 5 verification evidence: recorded
- Remaining blocker to Phase 6 follow-up work: none
- Remaining non-blocking verification gap: a clean browser-only happy-path preset submission trace should be re-captured in a fresh Playwright process if future release evidence needs a full UI-through-runtime artifact
