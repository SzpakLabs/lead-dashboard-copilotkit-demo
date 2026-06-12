---
status: partial
phase: 05-assistant-demo-controls-and-response-components
source:
  - 05-CONTEXT.md
  - 05-01-PLAN.md
  - 05-02-PLAN.md
  - 05-03-PLAN.md
  - 05-VERIFICATION.md
started: 2026-06-12T17:44:22Z
updated: 2026-06-12T17:52:00Z
---

## Current Test

[testing paused - 3 items outstanding]

## Tests

### 1. Preset-only public mode blocks free text
expected: With preset-only demo mode enabled, the assistant should show suggested-prompt guidance and block arbitrary free text with concise fallback behavior.
result: pass
reported: "preset-only mode works and free text is blocked. Non-blocking UI note: the fallback copy appears duplicated inside the preset card and again below the card. Also the top intro text looks slightly clipped/hidden behind the header at this viewport."

### 2. Route-aware opener changes by page
expected: Opening the assistant on Console, Calendar, Settings, and Lead detail should show the correct `Working with` label and a route-appropriate featured preset.
result: pass
reported: "route-aware opener works across checked pages. Verified: Console: Working with: Console + featured preset \"Show follow-up leads\"; Calendar: Working with: Calendar + featured preset \"Show calendar follow-ups\"; Settings: Working with: Settings + featured preset \"Explain this demo\"; Lead detail: Working with: Lead detail / Wiktor Test + featured preset \"Summarize this lead\". Non-blocking UI notes: fallback copy is still duplicated in preset-only mode, large empty vertical space appears before the duplicated fallback copy, and on smaller/shorter viewport, the lower prompt area can feel clipped and scroll-heavy. Functional behavior matches the expected route-aware opener behavior."

### 3. Suggested preset chips feel usable and scoped
expected: Clicking the featured preset or a suggested chip should feel immediate and route-appropriate, with grouped prompts that match the current page instead of generic prompts.
result: issue
reported: "suggested preset chips are scoped and route-appropriate before click, but clicking them does not complete the assistant interaction. Clicking \"Show revenue forecast\" or \"Show follow-up leads\" submits the preset text into the assistant thread, then nothing else happens: no loading state, no assistant response, no compact response card, and no error/fallback message appears. The chips feel route-scoped, but they do not feel usable because the interaction stalls after submit."
severity: major

### 4. Lead and calendar answers render as compact read-only cards
expected: Structured assistant responses for a lead or follow-up/calendar view should render compact cards with safe navigation-only actions such as `Open lead` or `Go to calendar`.
result: blocked
blocked_by: prior-phase
reason: preset submission/runtime response issue from Test 3 prevents any assistant response from rendering, so lead/calendar cards cannot be evaluated yet

### 5. Summary/report/forecast answers stay compact and readable
expected: Summary-style responses should render as a compact summary card or a readable fallback, clearly showing metrics, risks, or assumptions without broken layout or mutative actions.
result: blocked
blocked_by: prior-phase
reason: preset submission/runtime response issue from Test 3 prevents any assistant response from rendering, so summary/report/forecast rendering cannot be evaluated yet

## Summary

total: 5
passed: 2
issues: 1
pending: 0
skipped: 0
blocked: 2

## Gaps

- truth: "Preset-only fallback guidance appears once and opener copy remains fully visible at the tested viewport."
  status: follow-up
  reason: "User reported duplicated fallback copy and slightly clipped intro text, but the core preset-only behavior still passed."
  severity: cosmetic
  test: 1
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
- truth: "Preset-only opener layout stays compact on shorter viewports without excess empty space or a clipped lower prompt area."
  status: follow-up
  reason: "User reported large empty vertical space before the duplicated fallback copy and a scroll-heavy lower prompt area on smaller viewports, but route-aware opener behavior still passed."
  severity: cosmetic
  test: 2
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
- truth: "Clicking a featured preset or suggested chip completes the assistant interaction with a visible loading state and either a response card, readable fallback, or clear error."
  status: failed
  reason: "User reported that clicking preset chips submits text into the thread, then stalls with no loading state, no response, no card, and no fallback/error message."
  severity: major
  test: 3
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
- truth: "Lead and calendar preset responses render compact read-only cards with safe navigation-only actions."
  status: blocked
  reason: "User reported the preset submission/runtime response issue prevents any assistant response from rendering, so card behavior cannot be evaluated yet."
  severity: major
  test: 4
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
- truth: "Summary/report/forecast preset responses render a compact summary card or readable fallback with visible metrics, risks, or assumptions."
  status: blocked
  reason: "User reported the preset submission/runtime response issue prevents any assistant response from rendering, so summary/report/forecast rendering cannot be evaluated yet."
  severity: major
  test: 5
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
