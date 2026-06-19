---
phase: 6
plan: 06-GAP-03
title: Add hover transitions to FAQ cards
depends_on: []
wave: gap
files_modified: app/globals.css
autonomous: true
requirements:
  - D-08
---

# Plan 06-GAP-03 — Add hover transitions to FAQ cards

## Goal

Add subtle hover transitions to FAQ cards in the Help/About settings panels to match the existing UI pattern and satisfy design decision D-08.

## must_haves

- FAQ cards have a subtle background color change on hover
- FAQ cards have a smooth transition (140ms ease) for background and border-color
- Hover effect is subtle (not jarring)
- Effect works in both light and dark mode

### truths

- D-08: Add subtle hover transitions on cards and buttons (no expand/collapse animations).

## Threat Model

- No server writes, no auth changes, no data exposure. CSS-only changes.
- ASVS Level 1: no high-severity threats identified.

## Verification

1. `npm run check` passes (typecheck + lint + test + build)
2. FAQ cards show subtle background change on hover
3. Transition is smooth (not instant)
4. Effect works in dark mode

## Tasks

### T1 — Add transition and hover rule to settings-faq-card

**read_first:**

- app/globals.css (search for `settings-faq-card`)
- app/globals.css (search for `settings-item-row` for transition pattern reference)

**acceptance_criteria:**

- `.settings-faq-card` has `transition: background 140ms ease, border-color 140ms ease`
- `.settings-faq-card:hover` applies `background: hsl(var(--muted) / 0.55)`
- Transition follows existing pattern from `.settings-item-row`
- No new CSS classes added

**action:**

1. In `globals.css`, find the `.settings-faq-card` rule (around line 620-627):

```css
.settings-faq-card {
  background: hsl(var(--ops-surface));
  border: 1px solid hsl(var(--ops-line));
  border-radius: var(--ops-control-radius);
  display: grid;
  gap: 0.7rem;
  padding: 0.95rem;
}
```

2. Add transition property:

```css
.settings-faq-card {
  background: hsl(var(--ops-surface));
  border: 1px solid hsl(var(--ops-line));
  border-radius: var(--ops-control-radius);
  display: grid;
  gap: 0.7rem;
  padding: 0.95rem;
  transition:
    background 140ms ease,
    border-color 140ms ease;
}
```

3. Add hover rule after `.settings-faq-card`:

```css
.settings-faq-card:hover {
  background: hsl(var(--muted) / 0.55);
}
```

This follows the exact pattern used by `.settings-item-row` (line 766-770) which has the same transition and hover behavior.
