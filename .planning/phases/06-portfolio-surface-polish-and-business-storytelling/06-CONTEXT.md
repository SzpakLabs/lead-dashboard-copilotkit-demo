# Phase 6: Portfolio Surface Polish And Business Storytelling - Context

**Gathered:** 2026-06-16
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase makes the Phase 4 Help/About/settings-adjacent portfolio surfaces feel more polished, scannable, and business-readable without pretending to be production admin. It should enhance visual hierarchy, business storytelling, demo guidance, and honest comparison tables while staying within existing UI patterns and browser-local persistence.

This phase does not add new product capabilities, create a new design system, introduce production-admin behavior, expand assistant scope beyond loading state polish, or modify server-side logic except where strictly necessary to expose current running preset state.

</domain>

<decisions>
## Implementation Decisions

### Visual Style Direction

- **D-01:** Create thin Card wrappers that extend existing Card component for help/about styling rather than reusing generic Card directly.
- **D-02:** Use lucide icons sparingly for section headings only (not FAQ items or comparison rows).
- **D-03:** Use muted color badges for Real/mocked/deferred status (green/yellow/gray) with clear text labels inside badges.
- **D-04:** Increase vertical spacing between sections AND add subtle horizontal dividers between major sections.
- **D-05:** Use semibold for section headings, keep body text regular. Do not increase body font size; decrease font size slightly in assistant chat.
- **D-06:** Add subtle accent colors for status badges only (not interactive elements).
- **D-07:** Use existing responsive patterns from other pages (do not introduce new breakpoint behavior).
- **D-08:** Add subtle hover transitions on cards and buttons (no expand/collapse animations).
- **D-09:** Use existing button primitives with consistent primary/secondary variants. Add subtle underline-on-hover for text links only if matches existing link styling.
- **D-10:** Prefer thin borders for Help/About cards for definition; avoid stronger shadows unless existing Card primitive includes them.
- **D-11:** Follow existing dark mode patterns using Tailwind dark: variants. Ensure new badge colors have adequate contrast in dark mode.
- **D-12:** No empty states needed for Help/About sections (always have content).

### Business Storytelling Depth

- **D-13:** Use concise 2-3 sentence narrative summary at top of Help. Keep business-readable and scannable, not marketing landing-page copy.
- **D-14:** Use FAQ cards with title plus short bullet points where useful (not long paragraphs).
- **D-15:** Lead with outcomes (faster lead review, clearer visibility, safer assistant interaction). Mention pain points only briefly as context.
- **D-16:** Use moderate technology mentions in both Help and About. Keep business value first, then mention Next.js, CopilotKit, PostgreSQL, guardrails, or local workspace preferences as implementation proof. Deeper technical details belong in README.

### How to Demo This Strip

- **D-17:** Place main "How to demo this" strip in Help section, after narrative summary and before FAQ cards. Do not duplicate full strip in About.
- **D-18:** Use step-by-step numbered list format (not visual flow diagram) for Help demo strip.
- **D-19:** Keep Help demo strip to key 3-5 steps only (not full 60-second script).
- **D-20:** Make Help demo steps clickable links to relevant app routes where possible, using clear demo-safe labels.
- **D-21:** Add compact static "Architecture snapshot" block in About using existing Card, Badge, lucide, Tailwind, ops-\* primitives. Show high-level implementation shape with "What this proves" list.

### Real vs Mocked/Deferred Comparison

- **D-22:** Place full comparison in About section as part of portfolio panel (not in Help). Help may mention boundaries briefly in FAQ copy.
- **D-23:** Use compact table with columns: Feature / Status / Notes (not side-by-side cards or checklist).
- **D-24:** Group by category, keep concise (main capabilities and boundaries, not every implementation detail).
- **D-25:** Use same muted badge styling with clear text labels (do not rely on color alone).

### Cross-Surface Workspace Preferences

- **D-26:** Show subtle global demo context in AppShell header/footer (if natural metadata slot exists). Reflect same context in Settings and optionally in Help/About.
- **D-27:** Use subtle label or compact muted badge in AppShell, visually secondary. Should read as demo context, not workspace switcher or production admin control.
- **D-28:** Surface workspace name + demo label globally (not all preferences). Timezone, currency, business type, calendar defaults remain in Settings and possibly About metadata.
- **D-29:** Update global label immediately after explicit Save/Reset using React state/Context or existing localStorage-backed mechanism. Do not update on every keystroke while editing Settings form.

### Assistant Chips Loading State

- **D-30:** Use small spinner inside active preset chip, preserve chip label where possible to avoid layout jumps.
- **D-31:** Only active preset chip shows loading indicator; other chips may be dimmed/disabled but not show loading.
- **D-32:** Disable all assistant suggestion chips while one preset is running (no queuing, switching, or parallel execution).
- **D-33:** After preset finishes, return chips to normal persistent state. Do not keep chip highlighted; assistant response communicates success/error.

### the agent's Discretion

- The agent may choose exact internal component names, file locations, and implementation details as long as decisions above are honored.
- The agent may decide how to structure the architecture snapshot layout, which categories to include in the comparison table, and exact wording of "What this proves" list items.
- The agent may choose how to integrate workspace preferences into AppShell (header vs footer) based on existing layout patterns.

</decisions>

<canonical_refs>

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### GSD Project Scope

- `.planning/PROJECT.md` — Current portfolio-demo goal, constraints, and existing app state.
- `.planning/REQUIREMENTS.md` — Existing validated requirements and demo-safety constraints that Phase 6 must preserve.
- `.planning/ROADMAP.md` — Phase 6 boundary, success criteria, and candidate scope items.
- `.planning/STATE.md` — Current workflow state and focus on Phase 6.

### Prior Phase Contexts

- `.planning/phases/04-workspace-settings-help-and-release-metadata/04-CONTEXT.md` — Prior decisions on Help/About structure, editable boundaries, browser-local persistence, and assistant boundary.
- `.planning/phases/05-assistant-demo-controls-and-response-components/05-CONTEXT.md` — Prior decisions on assistant guardrails, preset catalog, response components, and route context visibility.

### Steering And Active Spec

- `.kiro/steering/product.md` — Product positioning, human-in-the-loop rules, and non-CRM scope boundaries.
- `.kiro/steering/tech.md` — CopilotKit direction, typed-tool safety rules, and assistant mutation constraints.
- `.kiro/steering/structure.md` — Route/component boundaries and documentation/update rules.

### Demo And Metadata Docs

- `docs/00-meta/01-demo-runbook.md` — Existing demo wording, demo flow, and assistant optionality guidance.
- `docs/00-meta/02-portfolio-demo-note.md` — Portfolio/demo story constraints relevant to fallback tone and public CTA wording.
- `docs/00-meta/03-release-checklist.md` — Share-ready/public-metadata context that informs env-driven public display fields.

### Codebase Maps

- `.planning/codebase/CONVENTIONS.md` — Strict TypeScript, Tailwind/ops-\* classes, and UI patterns.
- `.planning/codebase/STRUCTURE.md` — Existing route/component locations for settings, assistant, and shell surfaces.
- `.planning/codebase/STACK.md` — Runtime stack, CopilotKit package baseline, and aggregated verification command path.

</canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- `app/settings/page.tsx` — Current settings route with Help/About sections that can be enhanced.
- `src/components/dashboard/app-shell.tsx` — Shared shell where global demo context label can be added.
- `src/components/ui/card.tsx` — Existing Card component to extend for help/about styling.
- `src/components/ui/badge.tsx` — Existing Badge component for status badges.
- `src/components/assistant/assistant-panel.tsx` — Assistant panel where suggestion chips loading state can be added.
- `src/components/assistant/assistant-route-context.tsx` — Route context that can drive "How to demo this" links.
- `src/lib/settings/workspace-preferences.ts` — Existing browser-local workspace preferences mechanism.

### Established Patterns

- Tailwind utilities and app-specific `ops-*` classes are used together.
- Server pages load data and compose feature components; client components opt in with `"use client"`.
- Shared app chrome lives in `AppShell`.
- Browser-local state is acceptable for UX hints or preferences.
- Public/demo behavior should fail honestly and safely.

### Integration Points

- Help and About sections under `app/settings/page.tsx` are the main integration points for visual polish.
- `src/components/dashboard/app-shell.tsx` is where global demo context label can be added.
- Assistant suggestion chips are rendered in `src/components/assistant/assistant-panel.tsx`.
- Workspace preferences are managed in `src/lib/settings/workspace-preferences.ts` and can be extended for global label updates.

</code_context>

<specifics>
## Specific Ideas

- Keep the "How to demo this" strip concise and actionable, linking directly to app routes reviewers should visit.
- Architecture snapshot should help technical reviewers quickly understand implementation shape without turning About into documentation.
- Real vs mocked/deferred table should be honest and scannable, using consistent badge styling.
- Global demo context label should be subtle and non-intrusive, reinforcing the portfolio demo story.
- Assistant chip loading state should provide clear feedback without disrupting the chat flow.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

_Phase: 6-Portfolio Surface Polish And Business Storytelling_
_Context gathered: 2026-06-16_
