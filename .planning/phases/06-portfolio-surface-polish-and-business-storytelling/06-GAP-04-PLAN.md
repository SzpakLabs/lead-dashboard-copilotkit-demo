---
phase: 6
plan: 06-GAP-04
title: Fix assistant chips layout regression
depends_on: []
wave: gap
files_modified: src/components/assistant/assistant-panel.tsx
autonomous: true
requirements:
  - D-30, D-31, D-32, D-33
---

# Plan 06-GAP-04 — Fix assistant chips layout regression

## Goal

Fix the layout regression where AssistantSuggestions renders a `<section>` in normal document flow as a sibling BEFORE CopilotPopup (fixed-positioned), causing the chips block to appear above the header.

## must_haves

- AssistantSuggestions renders inside CopilotPopup's layout tree (not as sibling)
- Chips block appears in correct position (within assistant panel, not above header)
- Existing spinner and disabled-chip behavior preserved
- No new layout regressions

### truths

- D-30: Use small spinner inside active preset chip, preserve chip label where possible to avoid layout jumps.
- D-31: Only active preset chip shows loading indicator; other chips may be dimmed/disabled but not show loading.
- D-32: Disable all assistant suggestion chips while one preset is running (no queuing, switching, or parallel execution).
- D-33: After preset finishes, return chips to normal persistent state. Do not keep chip highlighted; assistant response communicates success/error.

## Threat Model

- No server writes, no auth changes, no data exposure. UI-only changes to assistant panel components.
- CopilotPopup's fixed positioning must be respected; any extracted component must remain inside its layout tree.
- ASVS Level 1: no high-severity threats identified.

## Verification

1. `npm run check` passes (typecheck + lint + test + build)
2. Chips render INSIDE CopilotPopup's layout tree (inspect element: chips section is inside copilotkit DOM tree)
3. Chips block appears within assistant panel, not above header
4. Clicking a preset chip shows Loader2 spinner inside the chip label while other chips are disabled
5. Chips remain visible during entire agent execution
6. After preset completes, chips return to normal enabled state

## Tasks

<task type="auto">
  <name>Task 1: Move AssistantSuggestions inside CopilotPopup layout tree</name>
  <files>src/components/assistant/assistant-panel.tsx</files>
  <action>Move the AssistantSuggestions component from being a sibling before CopilotPopup to being inside CopilotPopup's layout tree. Options:
  1. Render AssistantSuggestions inside CopilotPopup's `welcomeScreen` slot (if it persists during execution)
  2. Render AssistantSuggestions as a child of CopilotPopup that flows into the chat body
  3. If CopilotPopup doesn't support persistent children, wrap AssistantSuggestions in a fixed/absolute positioned container that overlays inside the assistant panel

  The goal is to ensure AssistantSuggestions renders inside the fixed-positioned CopilotPopup container, not in the page's document flow.

  Check CopilotPopup's props and slot system to determine the best approach. The existing code already removed the `suggestionView` slot; consider using `welcomeScreen` slot or adding a new custom slot.

  Preserve the existing spinner logic (`pendingMessage === suggestion.message`) and disabled-chip styling (`disabled:opacity-50`).
  </action>
  <verify>
    <automated>npm run check</automated>
  </verify>
  <done>AssistantSuggestions renders inside CopilotPopup's layout tree, chips block appears within assistant panel, not above header</done>
</task>

<task type="checkpoint:human-verify">
  <what-built>Layout regression fix for assistant chips</what-built>
  <how-to-verify>
    1. Open assistant panel
    2. Verify chips block appears within the assistant panel (not above header)
    3. Click a preset chip
    4. Verify active chip shows spinner, other chips disabled
    5. Verify chips remain visible during execution
    6. Verify chips return to normal after completion
  </how-to-verify>
  <resume-signal>Type "approved" or describe issues</resume-signal>
</task>