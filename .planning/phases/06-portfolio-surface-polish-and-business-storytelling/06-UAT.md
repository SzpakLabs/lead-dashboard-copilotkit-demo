---
status: diagnosed
phase: 06-portfolio-surface-polish-and-business-storytelling
source: 06-01-SUMMARY.md, 06-02-SUMMARY.md, 06-03-SUMMARY.md, 06-04-SUMMARY.md
started: 2026-06-18T12:00:00Z
updated: 2026-06-18T13:05:00Z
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
result: issue
reported: "not pass\nsaving is automatically saving to localStorage on each keystroke, no any UI indicator that saving was done, no save button (only reset to demo defaults). \na subtle muted is completely non-sense text block [Image 1] \nit is changing only on page or settings section change, not on change/save. it is appeared only when the workspace setting is different from the defaults, and disappears after reset to defaults (and route change)"
severity: major

### 7. Assistant Chips Loading State
expected: Open assistant panel, click a preset suggestion chip. The active chip should show a small spinner inside while preserving the chip label. All other chips should be disabled during execution. After preset completes, chips should return to normal persistent state.
result: issue
reported: "on chip click displays only text from the chip and 'thinking' pulsing dot. no small (or any other) spinner (but maybe thinking dot is a spinner?). no disabled other chips (just no chips). after complete the 'chips block' is appending the assistant chat after previous response message (but the 'chips block' is in normal state)"
severity: major

### 8. Visual Style Consistency
expected: All Help/About surfaces should use existing Tailwind/ops-* classes, thin borders for cards, subtle hover transitions, and follow existing dark mode patterns. No new design system elements should be introduced.
result: issue
reported: "no hover transitions"
severity: cosmetic

### 9. Dark Mode Badge Contrast
expected: Switch to dark mode. Status badges in the comparison table should have adequate contrast and remain readable. Badge colors should follow existing dark mode patterns without creating a separate dark mode system.
result: pass

## Summary

total: 9
passed: 6
issues: 3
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
  status: failed
  reason: "User reported: on chip click displays only text from the chip and 'thinking' pulsing dot. no small (or any other) spinner (but maybe thinking dot is a spinner?). no disabled other chips (just no chips). after complete the 'chips block' is appending the assistant chat after previous response message (but the 'chips block' is in normal state)"
  severity: major
  test: 7
  root_cause: "CopilotPopup hides the welcome screen (which contains the chips) when a message is sent, causing chips to disappear instead of being disabled. The spinner may not be visible because the welcome screen is replaced by chat view."
  artifacts:
    - path: "src/components/assistant/assistant-opener.tsx"
      issue: "Spinner condition may be correct but welcome screen hidden by CopilotPopup"
    - path: "src/components/assistant/assistant-panel.tsx"
      issue: "CopilotPopup likely hides welcomeScreen when messages exist"
  missing:
    - "Ensure chips remain visible (disabled) during execution by modifying CopilotPopup behavior"
    - "Ensure spinner is visible inside active chip (check pendingMessage propagation)"
    - "Ensure chips block returns to original position after response"
  debug_session: ".planning/debug/assistant-chips-loading.md"
  
- truth: "All Help/About surfaces should use existing Tailwind/ops-* classes, thin borders for cards, subtle hover transitions, and follow existing dark mode patterns. No new design system elements should be introduced."
  status: failed
  reason: "User reported: no hover transitions"
  severity: cosmetic
  test: 8
  root_cause: "The .settings-faq-card CSS class lacks both a transition property and a :hover rule — the hover transitions were never implemented for these surfaces."
  artifacts:
    - path: "app/globals.css"
      issue: "Missing transition and :hover rule for .settings-faq-card"
  missing:
    - "Add transition: background 140ms ease, border-color 140ms ease to .settings-faq-card"
    - "Add .settings-faq-card:hover { background: hsl(var(--muted) / 0.55); }"
  debug_session: ".planning/debug/hover-transitions.md"