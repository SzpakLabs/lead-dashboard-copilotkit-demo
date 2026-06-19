# Debug: Hover Contrast Invisible in Light Mode

**Date**: 2026-06-19
**Reported during**: Phase 6 UAT
**Symptom**: Hover on FAQ cards visible in dark mode, nearly invisible in light mode

---

## Root Cause

The hover background `hsl(var(--muted) / 0.55)` produces insufficient lightness contrast against the card base `hsl(var(--ops-surface))` in light mode.

### CSS Values (Light Mode)

| Token | HSL | Lightness |
|---|---|---|
| `--ops-surface` | 48 30% 96% | 96% |
| `--muted` | 44 24% 91% | 91% |
| `--background` | 45 29% 97% | 97% |

### Effective Contrast Calculation

The hover rule applies `hsl(44, 24%, 91%)` at **55% alpha** over the page background `hsl(45, 29%, 97%)`:

```
Effective hover lightness ≈ 91% × 0.55 + 97% × 0.45 = 93.7%
Card base lightness       = 96%
ΔL = 2.3%  →  nearly imperceptible to human eye
```

### Why Dark Mode Works

| Token | HSL | Lightness |
|---|---|---|
| `--ops-surface` | 210 20% 10% | 10% |
| `--muted` | 211 18% 15% | 15% |
| `--background` | 210 21% 8% | 8% |

```
Effective hover lightness ≈ 15% × 0.55 + 8% × 0.45 = 11.85%
Card base lightness       = 10%
ΔL = 1.85%  →  similar math, but human vision is more sensitive to relative
                  change at low lightness (Weber-Fechner law), so it appears visible
```

### Evidence

- `globals.css:620-634` — `.settings-faq-card` uses `background: hsl(var(--ops-surface))` (96% L in light)
- `globals.css:632-634` — `.settings-faq-card:hover` uses `background: hsl(var(--muted) / 0.55)` (91% L × 0.55 alpha)
- The 0.55 alpha reduces an already-small 5% L gap to ~2.3% effective gap
- The transition property on the card already includes `border-color 140ms ease` but no border-color change is applied on hover

---

## Suggested Fix

**Option A — Remove alpha from hover background** (minimal change):

```css
.settings-faq-card:hover {
  background: hsl(var(--muted));
}
```

- Light: 91% vs 96% → ΔL 5% (perceptible)
- Dark: 15% vs 10% → ΔL 5% (still works)
- Tradeoff: slightly stronger hover in both modes, but consistent

**Option B — Increase alpha to match codebase pattern** (consistent with other hover rules):

```css
.settings-faq-card:hover {
  background: hsl(var(--muted) / 0.85);
}
```

- Light: 91% × 0.85 + 97% × 0.15 = 91.9% vs 96% → ΔL 4.1% (perceptible)
- Dark: 15% × 0.85 + 8% × 0.15 = 13.95% vs 10% → ΔL 3.95% (works)
- Tradeoff: follows the alpha-blended pattern used elsewhere (`.ops-queue-link` uses 0.75, `.ops-search-result` uses 0.08)

**Option C — Add border-color hover supplement** (leverages existing transition):

```css
.settings-faq-card:hover {
  background: hsl(var(--muted) / 0.85);
  border-color: hsl(var(--ops-line) / 0.6);
}
```

- Adds a visual border cue on hover
- The card already transitions `border-color 140ms ease`, so this works out of the box

### Recommendation

**Option B** is the best balance — it fixes the light-mode contrast while staying within the existing design system pattern. Option C is a further refinement if more visual feedback is desired.
