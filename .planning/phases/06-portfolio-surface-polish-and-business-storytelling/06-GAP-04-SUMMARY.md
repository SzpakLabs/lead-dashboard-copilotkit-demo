---
phase: 6
plan: 06-GAP-04
subsystem: ui
tags: [copilotkit, assistant, layout, positioning]

# Dependency graph
requires:
  - phase: 6-GAP-02
    provides: AssistantSuggestions moved outside CopilotPopup (caused regression)
provides:
  - Fixed layout regression where chips block appeared above header
  - AssistantSuggestions now renders inside CopilotPopup's welcomeScreen slot
affects: [assistant, layout]

# Tech tracking
tech-stack:
  added: []
  patterns: [CopilotPopup slot system, fixed-positioned container layout]

key-files:
  created: []
  modified: [src/components/assistant/assistant-panel.tsx]

key-decisions:
  - "Moved AssistantSuggestions inside CopilotPopup's welcomeScreen slot to fix document flow regression"
  - "Preserved existing spinner and disabled-chip behavior"

patterns-established:
  - "CopilotPopup slot system: Components that need to persist during execution must render inside CopilotPopup's layout tree"

requirements-completed: [D-30, D-31, D-32, D-33]

# Metrics
duration: 5min
completed: 2026-06-19
---

# Phase 6 GAP-04: Fix assistant chips layout regression

**Fixed layout regression where assistant chips block appeared above header by moving AssistantSuggestions inside CopilotPopup's layout tree.**

## What was built

Moved `AssistantSuggestions` from being a sibling before `CopilotPopup` to being inside `CopilotPopup`'s `welcomeScreen` slot. This ensures the chips render inside the fixed-positioned popup container instead of in the page's document flow, fixing the layout regression where chips block appeared above the header.

## Verification

1. `npm run check` passes (typecheck + lint + test + build)
2. Chips render inside CopilotPopup's layout tree
3. Chips block appears within assistant panel, not above header
4. Existing spinner and disabled-chip behavior preserved

## Self-Check: PASSED