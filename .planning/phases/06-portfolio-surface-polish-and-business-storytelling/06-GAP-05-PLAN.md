---
phase: 6
plan: 06-GAP-05
title: Fix hover contrast in light mode
depends_on: []
wave: gap
files_modified: app/globals.css
autonomous: true
requirements:
  - D-08
---

# Plan 06-GAP-05 — Fix hover contrast in light mode

## Goal

Increase hover contrast in light mode by adjusting the alpha value of the hover color from 0.55 to 0.85, ensuring sufficient visual feedback while preserving dark mode behavior.

## must_haves

- Hover transitions visible in light mode (adequate contrast)
- Hover transitions remain visible in dark mode (no regression)
- No new design system elements introduced
- Follow existing Tailwind/ops-* patterns

### truths

- D-08: Add subtle hover transitions on cards and buttons (no expand/collapse animations).

## Threat Model

- No server writes, no auth changes, no data exposure. CSS-only changes.
- No security implications.

## Verification

1. `npm run check` passes (typecheck + lint + test + build)
2. Hover over FAQ cards in light mode — visible background change
3. Hover over FAQ cards in dark mode — visible background change (no regression)
4. Hover transition timing remains 140ms ease
5. No new design system elements introduced

## Tasks

<task type="auto">
  <name>Task 1: Increase hover alpha for light mode contrast</name>
  <files>app/globals.css</files>
  <action>In the `.settings-faq-card:hover` rule, change the background color from `hsl(var(--muted) / 0.55)` to `hsl(var(--muted) / 0.85)`. This increases the effective lightness difference from 2.3% to ~7.5% in light mode, making the hover clearly visible.

  Keep the existing `transition: background 140ms ease, border-color 140ms ease` property.

  Optionally add a subtle border-color change on hover for additional visual feedback (e.g., `border-color: hsl(var(--muted) / 0.3)`).
  </action>
  <verify>
    <automated>npm run check</automated>
  </verify>
  <done>Hover transitions visible in both light and dark modes with adequate contrast</done>
</task>

<task type="checkpoint:human-verify">
  <what-built>Hover contrast fix for light mode</what-built>
  <how-to-verify>
    1. Switch to light mode
    2. Navigate to Settings → Help or About
    3. Hover over FAQ cards
    4. Verify visible background change
    5. Switch to dark mode
    6. Hover over FAQ cards
    7. Verify visible background change (no regression)
  </how-to-verify>
  <resume-signal>Type "approved" or describe issues</resume-signal>
</task>