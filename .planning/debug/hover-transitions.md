# Debug: Missing Hover Transitions on Help/About Surfaces

**Date**: 2026-06-18
**Phase**: 6 UAT
**Symptom**: No hover transitions on Help/About surfaces

## Root Cause

The `.settings-faq-card` CSS class (used by both Help and About panels) has **no hover state defined and no transition property**.

### Evidence

1. **`settings-help-panel.tsx`** (line 95): Cards use `<article className="settings-faq-card">`
2. **`settings-about-panel.tsx`** (lines 168, 186, 211, 220): Cards use `<article className="settings-faq-card">`
3. **`globals.css` lines 620-627**: `.settings-faq-card` definition has no `transition` and no `:hover` rule:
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
4. **No `.settings-faq-card:hover` rule exists** anywhere in globals.css
5. **No `.settings-faq-card` transition property** exists

### Existing Pattern (contrast)

Other card-like elements in the same file DO have transitions:

- `.settings-item-row` (lines 766-770):

  ```css
  transition:
    background 140ms ease,
    border-color 140ms ease,
    opacity 140ms ease,
    transform 140ms ease;
  ```

- `.settings-state-toggle`, `.settings-icon-action` (lines 857-860):
  ```css
  transition:
    background 140ms ease,
    border-color 140ms ease,
    color 140ms ease;
  ```

### Card Component (also missing)

`src/components/ui/card.tsx` — the generic Card component has no hover transitions either. This is a separate issue but confirms hover transitions were never part of the card design system.

## Fix Direction

Add to `.settings-faq-card` in `globals.css`:

1. **Transition property** — match the `settings-item-row` pattern:

   ```css
   transition:
     background 140ms ease,
     border-color 140ms ease;
   ```

2. **Hover rule** — subtle background shift on hover:
   ```css
   .settings-faq-card:hover {
     background: hsl(var(--muted) / 0.55);
   }
   ```

This follows the existing dark mode pattern (using `hsl(var(--muted))` with opacity) and the `140ms ease` timing convention used elsewhere in settings.

## Files Touched

- `app/globals.css` (lines 620-627)
