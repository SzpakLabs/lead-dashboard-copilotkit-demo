# Phase 5: Assistant Demo Controls And Response Components - Context

**Gathered:** 2026-06-11
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase makes the existing CopilotKit assistant safer, more demo-friendly, and more visually useful without turning it into a new assistant product surface. It should add public-demo guardrails, centralized preset handling, compact route-aware assistant entry controls, and a small set of response components that feel connected to the real dashboard.

This phase does not rewrite the assistant architecture, add a docked assistant workspace, expand Help/About portfolio polish, add fake integrations, introduce destructive assistant actions, or create production-grade auth/billing/tenant controls. Help/About visual polish and broader portfolio storytelling remain candidate Phase 6 work unless a tiny assistant-context dependency is unavoidable.

</domain>

<decisions>
## Implementation Decisions

### Guardrail Model

- **D-01:** Treat server-side model-call guardrails as mandatory Phase 5 scope, not optional polish.
- **D-02:** Split assistant demo guardrails into UI behavior and real server-side enforcement.
- **D-03:** `NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY` controls client-side preset-only UI behavior only.
- **D-04:** `DEMO_ASSISTANT_PRESET_ONLY` controls real server-side enforcement before any assistant/model runtime call.
- **D-05:** If `NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY` is missing, invalid, or not equal to `true`, preset-only UI mode defaults to `false`.
- **D-06:** If `DEMO_ASSISTANT_PRESET_ONLY` is missing, invalid, or not equal to `true`, server-side preset-only enforcement defaults to `false`.
- **D-07:** Do not implement a browser-local override to relax preset-only mode in Phase 5.
- **D-08:** In preset-only mode, do not trust arbitrary client prompt text. Prefer the client sending a `presetId`, then validate and expand the preset server-side.
- **D-09:** If preset-only validation fails, route/surface validation fails, or entity validation fails, return a canned fallback response and do not call the AI runtime.
- **D-10:** If CopilotKit request structure makes reliable preset-only validation awkward, fail closed and disable arbitrary public assistant calls rather than shipping a bypassable cost path.
- **D-11:** Any localStorage usage counters are UX hints only. They are not the protection boundary.
- **D-12:** If request caps are added, they must be enforced server-side before model calls. Do not describe them as production-grade abuse prevention unless real server-side rate limiting exists.

### Preset Catalog And Validation

- **D-13:** Use one centralized preset catalog with stable `presetId` values.
- **D-14:** Keep preset validation centralized. Do not build route-specific validation code paths per page.
- **D-15:** Each preset must declare allowed surfaces such as `global`, `console`, `calendar`, `lead-detail`, `settings`, `reports`, or `forecast`.
- **D-16:** Use a global allowlist with route tagging plus optional entity-aware variants.
- **D-17:** Entity-aware presets are allowed only when the needed entity can be validated safely server-side using existing read paths.
- **D-18:** Example: `summarize-this-lead` is valid only on `lead-detail` and only when a valid `leadId` is present.
- **D-19:** Keep the initial preset catalog small and focused on existing safe read-only dashboard/report/forecast capabilities.
- **D-20:** Report and forecast presets must use existing read-only report/forecast data paths. Do not invent analytics or prediction behavior the app does not already support.
- **D-21:** Suggested minimum preset catalog:
  - `explain-dashboard-value` for `global` and `settings`
  - `show-test-leads-needing-followup` for `console` and `global`
  - `summarize-test-pipeline` for `console` and `global`
  - `show-pipeline-risks` for `console` and `global`
  - `show-calendar-followups` for `calendar` and `global`
  - `summarize-this-lead` for `lead-detail` with validated `leadId`
  - `generate-lead-report` for `reports`, `console`, and `lead-detail` with validated lead-specific variant only when supported
  - `show-revenue-forecast` for `forecast`, `console`, and `global`
  - `summarize-pipeline-report` for `reports` and `console`
  - `show-forecast-risks` for `forecast` and `console`

### Assistant Entry Controls

- **D-22:** Keep the existing global assistant popup/panel. Do not introduce a new docked assistant workspace in Phase 5.
- **D-23:** When the panel opens, show a compact route-aware opener state with:
  - a lightweight `Working with` header
  - one short capability sentence
  - one prominent featured preset for the current route
  - grouped preset chips beneath it
- **D-24:** Group labels are visual only. Clicking any preset chip runs that preset immediately.
- **D-25:** Do not add tabbed groups, expand/collapse controls, recent-history suggestions, or a second-layer “more” system in Phase 5.
- **D-26:** Featured presets must come from the same central preset catalog and validation path as all other chips.
- **D-27:** In preset-only mode, show a short opener note: `This public demo uses suggested assistant prompts to keep the experience focused and controlled.`
- **D-28:** In preset-only mode, show input-adjacent copy: `Free text is disabled in this demo mode. Use the suggested prompts.`
- **D-29:** Keep preset-only copy concise, demo-friendly, and non-alarmist. Do not present it as an error banner or as production-grade security language.

### Response Components

- **D-30:** Phase 5 should add a small custom response set only:
  - `AssistantLeadCard`
  - `AssistantCalendarCard`
  - `AssistantSummaryCard`
- **D-31:** Use custom rendering for preset-backed flows plus compatible existing structured report/forecast tool outputs.
- **D-32:** Do not attempt broad semantic rendering of arbitrary assistant prose into cards.
- **D-33:** If output data is not structured enough for a known component, fall back to readable text or default CopilotKit rendering instead of forcing a broken card.
- **D-34:** `AssistantLeadCard` and `AssistantCalendarCard` should be read-only display components with safe navigation actions only.
- **D-35:** Allowed card actions are navigation/read-only actions such as `Open lead`, `Go to calendar`, `Back to console`, or a read-only related-follow-ups route/action if it is only navigation.
- **D-36:** Do not allow inline mutations from assistant cards in Phase 5. No status changes, follow-up edits, sends, bookings, destructive actions, hidden mutations, or fake external actions.
- **D-37:** `AssistantSummaryCard` should be one reusable summary component with optional structured sections such as metrics, compact rows, risks, assumptions, next review step, badges, and source/data notes.
- **D-38:** Use `AssistantSummaryCard` for business-value explanations, reports, forecasts, risk summaries, workload summaries, and optionally canned guardrail/fallback summaries when that stays compact.
- **D-39:** Keep summary text short and scannable. Do not claim production BI quality or forecast accuracy.

### Route Context Visibility

- **D-40:** Show a lightweight visible scope label in the assistant opener using the form `Working with: [surface]`.
- **D-41:** Include entity name only when it is already visible in the current UI and safe to display, for example `Working with: Lead detail / Carlos Test`.
- **D-42:** Do not show raw IDs, hidden prompt/context payloads, tool JSON, debug state, or status hints in the global context label.
- **D-43:** If a status or risk matters, show it inside response cards, not in the `Working with` label.

### Fallback Behavior And Public Metadata

- **D-44:** Fallback responses should explain that the public demo limits assistant behavior to keep AI/API usage controlled and to encourage preset exploration of the demo.
- **D-45:** One fallback path may suggest contacting the demo owner for a tailored workflow version, but personal/public identity metadata must not be hardcoded into assistant UI components, fallback copy, CTA cards, or About-related metadata surfaces.
- **D-46:** Public identity and portfolio metadata must come from safe env/config values, using public naming where client-rendered values are needed.
- **D-47:** Update `.env.example` with fake placeholder values only for public display metadata such as developer name, studio name, GitHub URL, LinkedIn URL, website URL, contact email, live demo URL, and repository URL.
- **D-48:** Missing public metadata values must fail safely with neutral placeholders or omission rather than crashes.

### Verification Expectations

- **D-49:** Verification must confirm both UI behavior and real server-side enforcement behavior, not just client-side disabling.
- **D-50:** Verification should cover:
  - preset-only UI on/off behavior from env
  - server-side preset-only gate before model calls
  - rejection/short-circuit behavior for invalid preset IDs
  - rejection/short-circuit behavior for invalid route/entity combinations
  - route-aware opener state on Console, Calendar, Lead detail, and Settings
  - featured preset plus flat grouped-chip execution
  - read-only response-card rendering and safe navigation actions
  - text fallback when structured rendering is unavailable
  - safe behavior when public metadata env values are missing
  - `.env.example` coverage for public metadata variables and demo assistant flags

### Research Boundary

- **D-51:** Use research only for current [CopilotKit](https://docs.copilotkit.ai/) runtime and tool-rendering APIs needed to implement Phase 5 safely.
- **D-52:** Research must not broaden product scope, reopen settled product decisions, or expand beyond the assistant demo controls, guardrails, preset catalog, opener UI, response components, and route-context work already locked in this context.

### the agent's Discretion

- The agent may choose the exact internal preset catalog shape, field names, and route-tag enum values as long as catalog ownership stays centralized and server validation remains explicit.
- The agent may choose whether preset-only fallback responses render as plain text or as a compact `AssistantSummaryCard`, provided the result stays concise and honest.
- The agent may choose the exact UI grouping labels and chip ordering per route as long as the opener remains compact, route-aware, and backed by the same validated preset catalog.

</decisions>

<canonical_refs>

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### GSD Project Scope

- `.planning/PROJECT.md` — Current portfolio-demo goal, implemented app baseline, and publication constraints.
- `.planning/REQUIREMENTS.md` — Existing validated demo-safety and assistant-safety requirements that Phase 5 must preserve.
- `.planning/ROADMAP.md` — Phase 5 boundary and explicit separation from candidate Phase 6 portfolio polish.
- `.planning/STATE.md` — Current workflow state and recorded next command for Phase 5 discussion/planning.
- `.planning/phases/02-supporting-ops-surfaces/02-CONTEXT.md` — Prior assistant, preview, report, forecast, and verification decisions that Phase 5 must extend rather than reopen.
- `.planning/phases/03-portfolio-packaging-and-deployment/03-CONTEXT.md` — Public-demo packaging constraints, optional assistant behavior, and honest share-ready presentation rules.
- `.planning/phases/04-workspace-settings-help-and-release-metadata/04-CONTEXT.md` — Explicit deferral of meaningful assistant demo controls/response UI to Phase 5 and separation from Help/About polish.

### Steering And Active Spec

- `.kiro/steering/product.md` — Product positioning, human-in-the-loop rules, and non-CRM scope boundaries.
- `.kiro/steering/tech.md` — CopilotKit direction, typed-tool safety rules, and assistant mutation constraints.
- `.kiro/steering/structure.md` — Route/component boundaries and documentation/update rules.
- `.kiro/specs/README.md` — Active spec selection and deferred-spec boundaries.
- `.kiro/specs/lead-workflow-ux-upgrade/requirements.md` — Existing assistant, report, forecast, settings, and verification requirements already implemented in the broader product slice.
- `.kiro/specs/lead-workflow-ux-upgrade/design.md` — Existing assistant architecture, page context, reports, forecasts, and render-direction guidance.
- `.kiro/specs/lead-workflow-ux-upgrade/tasks.md` — Current repo state, assistant implementation baseline, and completed UX work that Phase 5 should refine rather than replace.

### Demo And Metadata Docs

- `docs/00-meta/01-demo-runbook.md` — Existing demo wording, demo flow, and assistant optionality guidance that Phase 5 should preserve.
- `docs/00-meta/02-portfolio-demo-note.md` — Portfolio/demo story constraints relevant to fallback tone and public CTA wording.
- `docs/00-meta/03-release-checklist.md` — Share-ready/public-metadata context that informs env-driven public display fields.
- `.env.example` — Safe environment-variable contract that must be extended with fake public metadata placeholders and demo assistant flags.

### Codebase Maps

- `.planning/codebase/CONVENTIONS.md` — Strict TypeScript, assistant preview-first rules, and data-safety conventions.
- `.planning/codebase/STRUCTURE.md` — Existing assistant, dashboard, settings, and route file locations.
- `.planning/codebase/STACK.md` — Runtime stack, CopilotKit package baseline, and aggregated verification command path.

</canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- `src/components/assistant/assistant-panel.tsx` — Existing assistant popup/panel and current tool-rendering surface that Phase 5 should extend rather than replace.
- `src/components/assistant/assistant-route-context.tsx` — Existing route/page context path that can drive opener labeling and preset grouping.
- `src/lib/assistant/config.ts` — Existing assistant runtime readiness/config boundary that can absorb demo-assistant env flags and public metadata config helpers.
- `src/lib/assistant/tools/leads.ts` — Existing typed assistant tool implementations that Phase 5 presets and renderers should reuse where shapes already exist.
- `src/lib/assistant/lead-tool-schemas.ts` — Existing Zod-backed tool/input schemas that reinforce centralized validation patterns.
- `app/api/copilotkit/route.ts` — Existing runtime entry point where server-side preset-only enforcement and fail-closed behavior should hook in before model calls.
- `src/lib/domain/reports/get-lead-report.ts` — Existing read-only report path suitable for report-oriented presets and summary rendering.
- `src/lib/domain/reports/get-revenue-forecast.ts` — Existing deterministic forecast path suitable for forecast-oriented presets and summary rendering.
- `src/components/dashboard/app-shell.tsx` — Existing shared shell where the global assistant launcher remains anchored.

### Established Patterns

- CopilotKit is already the approved assistant framework. Phase 5 should prefer existing provider, popup, tool-rendering, and human-in-the-loop patterns instead of adding a parallel assistant system.
- Assistant mutations are preview-first and typed. Phase 5 must preserve that safety posture and avoid introducing new mutative assistant shortcuts.
- The repo favors strict TypeScript, Zod validation, and thin route/runtime handlers that call explicit domain logic.
- Public/demo behavior should fail honestly and safely rather than pretending unsupported integrations or stronger protections than actually exist.
- Browser-local state is acceptable for UX hints or preferences, but protection boundaries belong on the server/runtime side.

### Integration Points

- Server-side preset-only gating belongs at or before the CopilotKit runtime path in `app/api/copilotkit/route.ts` so invalid free-text requests can be rejected before model invocation.
- The assistant opener UI can be layered into the existing panel using current route context without changing the global app shell or adding new routes.
- Public metadata config should be exposed through a small config helper and referenced by assistant fallback/CTA UI and other public-facing surfaces, while `.env.example` documents the safe placeholder contract.
- Existing report/forecast tool outputs and render paths should determine whether `AssistantSummaryCard` can reuse current shapes directly or needs a small normalization layer.
- `npm run check` remains the primary automated gate, with targeted browser/runtime verification needed for preset-only gating, opener state, and response rendering behavior.

</code_context>

<specifics>
## Specific Ideas

- Keep the assistant as a popup/panel, but make it feel intentional the moment it opens through `Working with`, a featured action, and flat grouped preset chips.
- Use preset-first public demo mode when env-configured, but keep the split explicit between UI disablement and real server-side enforcement.
- Keep the visible assistant scope business-friendly: `Console`, `Calendar`, `Lead detail / [Test lead name]`, `Settings`, `Reports`, or `Forecast`.
- Make responses visually connect to the real app by showing lead cards for lead answers, calendar cards for follow-up/workload answers, and a compact summary card for reports, forecasts, risks, and business-value explanations.
- Keep all personal/public portfolio identity in env/config-driven public metadata rather than hardcoded strings in assistant UI.

</specifics>

<deferred>
## Deferred Ideas

- General Help/About visual polish, business-storytelling upgrades, and broader portfolio-surface refinement belong to candidate Phase 6.
- Any new docked assistant workspace, richer assistant layout system, recent-history suggestions, or “Assistant v2” shell redesign is out of scope for Phase 5.
- Inline assistant mutations, operational workflow automation, fake external actions, or any destructive assistant action remains out of scope.
- Production auth, billing, multi-tenant assistant settings, or production-grade abuse-prevention claims remain out of scope.

</deferred>

---

_Phase: 5-Assistant Demo Controls And Response Components_
_Context gathered: 2026-06-11_
