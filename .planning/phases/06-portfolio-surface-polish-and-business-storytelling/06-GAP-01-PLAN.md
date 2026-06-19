---
phase: 6
plan: 06-GAP-01
title: Fix GlobalDemoContextLabel event subscription and badge styling
depends_on: []
wave: gap
files_modified: src/components/dashboard/global-demo-context-label.tsx
autonomous: true
requirements:
  - D-26, D-27, D-28, D-29
---

# Plan 06-GAP-01 — Fix GlobalDemoContextLabel event subscription and badge styling

## Goal

Fix the GlobalDemoContextLabel to update immediately when workspace preferences are saved (not just on page/route change) and replace the plain `<span>` with proper badge/pill styling.

## must_haves

- Component subscribes to `leadops-workspace-preferences-change` custom event
- Component uses badge/pill styling instead of plain span
- Badge appears immediately after save, not on route change
- Badge disappears after reset to defaults (with route change)

### truths

- D-26: Show subtle global demo context in AppShell header/footer (if natural metadata slot exists). Reflect same context in Settings and optionally in Help/About.
- D-27: Use subtle label or compact muted badge in AppShell, visually secondary. Should read as demo context, not workspace switcher or production admin control.
- D-28: Surface workspace name + demo label globally (not all preferences). Timezone, currency, business type, calendar defaults remain in Settings and possibly About metadata.
- D-29: Update global label immediately after explicit Save/Reset using React state/Context or existing localStorage-backed mechanism. Do not update on every keystroke while editing Settings form.

## Threat Model

- No server writes, no auth changes, no data exposure. UI-only changes to a client component.
- Component reads from localStorage only.
- ASVS Level 1: no high-severity threats identified.

## Verification

1. `npm run check` passes (typecheck + lint + test + build)
2. GlobalDemoContextLabel renders as a badge/pill (not plain text)
3. Badge updates immediately after saving workspace preferences in Settings
4. Badge updates after reset to defaults (on route change)
5. Badge shows workspace name + demo label

## Tasks

### T1 — Subscribe to custom localStorage change event

**read_first:**

- src/components/dashboard/global-demo-context-label.tsx
- src/components/settings/workspace-settings-panel.tsx (search for `leadops-workspace-preferences-change`)

**acceptance_criteria:**

- `subscribeToDemoContext` function adds listener for `leadops-workspace-preferences-change` in addition to `storage`
- Both listeners call the same callback
- Cleanup removes both listeners
- Component re-renders immediately when the custom event fires

**action:**

1. In `global-demo-context-label.tsx`, update `subscribeToDemoContext` to also listen for `leadops-workspace-preferences-change`:

```typescript
function subscribeToDemoContext(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("leadops-workspace-preferences-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(
      "leadops-workspace-preferences-change",
      callback
    );
  };
}
```

### T2 — Replace plain span with badge/pill styling

**read_first:**

- src/components/dashboard/global-demo-context-label.tsx
- app/globals.css (search for `ops-assistant-state` for badge pattern reference)

**acceptance_criteria:**

- The `<span>` element uses badge/pill CSS classes
- Badge has background, border, border-radius, and appropriate font size
- Badge uses muted colors per D-27 (visually secondary)
- Badge text is readable in both light and dark mode
- No new CSS classes added (use existing Tailwind utilities or ops-\* patterns)

**action:**

1. In `global-demo-context-label.tsx`, replace the `<span>` with badge styling:

```tsx
return (
  <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
    {label}
  </span>
);
```

This follows the existing badge pattern used in `ops-assistant-state` and other badge elements in the codebase.
