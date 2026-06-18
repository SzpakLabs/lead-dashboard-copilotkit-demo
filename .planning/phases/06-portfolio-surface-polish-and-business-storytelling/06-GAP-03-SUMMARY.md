---
plan: 06-GAP-03
phase: 6
status: done
commit: 521238a
files_touched: app/globals.css
---

# Summary — 06-GAP-03: Add hover transitions to FAQ cards

## What was done

Added `transition: background 140ms ease, border-color 140ms ease` to `.settings-faq-card` and a `.settings-faq-card:hover` rule applying `background: hsl(var(--muted) / 0.55)`. This follows the existing `.settings-item-row` transition pattern and satisfies design decision D-08.

## Verification

- `npm run check` passes (typecheck + lint + tests + format + build)
- CSS-only change — no runtime or API impact
