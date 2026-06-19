---
status: complete
phase: 06-portfolio-surface-polish-and-business-storytelling
source: 06-01-SUMMARY.md, 06-02-SUMMARY.md, 06-03-SUMMARY.md, 06-04-SUMMARY.md, 06-GAP-01-SUMMARY.md, 06-GAP-02-SUMMARY.md, 06-GAP-03-SUMMARY.md, 06-GAP-04-SUMMARY.md, 06-GAP-05-SUMMARY.md
started: 2026-06-18T12:00:00Z
updated: 2026-06-19T02:45:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Help Panel Outcome-First Narrative

expected: Navigate to Settings → Help. The top section should display a concise 2-3 sentence narrative that leads with business outcomes (faster lead review, clearer visibility, safer assistant interaction). Technology mentions should appear as secondary implementation proof, not the main selling point.
result: pass

### 2. Help Panel FAQ Cards with Bullet Points

expected: Below the narrative, FAQ cards should display with titles and short bullet points (not long paragraphs). Each card should explain one clear idea in a scannable format.
result: pass

### 3. Help Panel "How to Demo This" Strip

expected: After the narrative and before FAQ cards, a numbered step-by-step strip should appear with 3-5 key demo steps. Steps should be clickable links to relevant app routes (/, /calendar, /settings) with clear demo-safe labels.
result: pass

### 4. About Panel Architecture Snapshot

expected: Navigate to Settings → About. A compact static "Architecture snapshot" block should appear showing high-level implementation shape (Browser UI → Next.js routes → CopilotKit assistant → Server-side guardrails → Demo data/PostgreSQL). Include a "What this proves" list with items like route-aware assistant UX, server-side preset guardrails, etc.
result: pass

### 5. About Panel Real vs Mocked/Deferred Comparison

expected: In About section, a compact table with columns: Feature / Status / Notes should appear, grouped by category (Core workflow, Assistant, Integrations, Admin). Status badges should use muted green (Real) and gray (Deferred) with clear text labels inside badges.
result: pass

### 6. Global Demo Context Label

expected: In the AppShell header/footer, a subtle muted badge should display workspace name + demo label (e.g., "software-services-demo · Portfolio Demo"). This should update immediately after saving workspace preferences in Settings, not on every keystroke.
result: pass

### 7. Assistant Chips Loading State

expected: Open assistant panel, click a preset suggestion chip. The active chip should show a small spinner inside while preserving the chip label. All other chips should be disabled during execution. After preset completes, chips should return to normal persistent state.
result: issue
reported: "the active chip shows a small spinner, but the layout is broken. chips block shows forever above the header"
severity: major

### 8. Visual Style Consistency

expected: All Help/About surfaces should use existing Tailwind/ops-\* classes, thin borders for cards, subtle hover transitions, and follow existing dark mode patterns. No new design system elements should be introduced.
result: issue
reported: "hover on dark mode is visible, but hover on light mode is not (too small difference, almost unseen)"
severity: cosmetic

### 9. Dark Mode Badge Contrast

expected: Switch to dark mode. Status badges in the comparison table should have adequate contrast and remain readable. Badge colors should follow existing dark mode patterns without creating a separate dark mode system.
result: pass

## Summary

total: 9
passed: 7
issues: 2
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "In the AppShell header/footer, a subtle muted badge should display workspace name + demo label (e.g., 'software-services-demo · Portfolio Demo'). This should update immediately after saving workspace preferences in Settings, not on every keystroke."
  status: failed
  reason: "User reported: saving is automatically saving to localStorage on each keystroke, no any UI indicator that saving was done, no save button (only reset to demo defaults). a subtle muted is completely non-sense text block [Image 1] it is changing only on page or settings section change, not on change/save. it is appeared only when the workspace setting is different from the defaults, and disappears after reset to defaults (and route change)"
  severity: major
  test: 6
  root_cause: "GlobalDemoContextLabel only subscribes to the storage event (cross-tab), missing the custom leadops-workspace-preferences-change event dispatched by the save function; component renders a plain <span> with muted text classes instead of badge/pill styling."
  artifacts:
  - path: "src/components/dashboard/global-demo-context-label.tsx"
    issue: "Missing event listener for custom localStorage change event; plain span instead of badge"
  - path: "src/lib/settings/workspace-preferences.ts"
    issue: "Dispatches custom event but listener not connected"
    missing:
  - "Subscribe to leadops-workspace-preferences-change event in GlobalDemoContextLabel"
  - "Replace plain span with badge/pill styling using existing CSS patterns"
    debug_session: ".planning/debug/global-demo-context-label.md"
- truth: "Open assistant panel, click a preset suggestion chip. The active chip should show a small spinner inside while preserving the chip label. All other chips should be disabled during execution. After preset completes, chips should return to normal persistent state."
  status: fixed
  reason: "Fixed by moving AssistantSuggestions inside CopilotPopup's welcomeScreen slot (GAP-04)"
  severity: major
  test: 7
  root_cause: "AssistantSuggestions renders a <section> in normal document flow as a sibling BEFORE CopilotPopup (which is fixed-positioned). The section sits above the header because CopilotPopup's fixed positioning doesn't affect document flow."
  artifacts:
  - path: "src/components/assistant/assistant-panel.tsx"
    issue: "AssistantSuggestions rendered as sibling before CopilotPopup, causing document flow regression"
    fixed_by: "06-GAP-04-PLAN.md"
    missing:
  - "Move AssistantSuggestions back inside CopilotPopup's layout tree or reposition as fixed/absolute"
    debug_session: ".planning/debug/assistant-chips-layout-regression.md"
- truth: "All Help/About surfaces should use existing Tailwind/ops-\* classes, thin borders for cards, subtle hover transitions, and follow existing dark mode patterns. No new design system elements should be introduced."
  status: fixed
  reason: "Fixed by increasing hover alpha from 0.55 to 0.85 and adding border-color change (GAP-05)"
  severity: cosmetic
  test: 8
  root_cause: "The hover hsl(var(--muted) / 0.55) produces only 2.3% effective lightness difference against the 96%-light card base in light mode — the 0.55 alpha nearly cancels out the already-small 5% gap between --ops-surface and --muted."
  artifacts:
  - path: "app/globals.css"
    issue: "Hover color alpha too low for light mode contrast"
    fixed_by: "06-GAP-05-PLAN.md"
    missing:
  - "Increase hover alpha from 0.55 to 0.85 for light mode"
  - "Optionally add border-color change on hover for zero-cost visual supplement"
    debug_session: ".planning/debug/hover-contrast-light-mode.md"
