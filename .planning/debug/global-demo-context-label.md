# Debug: GlobalDemoContextLabel doesn't update after save

## Bug Summary

The workspace demo context label in the AppShell header doesn't update immediately after saving workspace preferences in Settings. It only updates on route/section change. Additionally, it renders as plain text instead of a subtle badge.

## Root Cause Analysis

### Issue 1: Label doesn't update on same-tab save

**File:** `src/components/dashboard/global-demo-context-label.tsx:28-33`

```tsx
function subscribeToDemoContext(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("storage", callback);
  };
}
```

The `GlobalDemoContextLabel` subscribes **only** to the `storage` event. The `storage` event fires in **other tabs/windows**, not in the same tab. So when you edit preferences and save in the same tab, this listener never fires.

Meanwhile, `workspace-settings-panel.tsx:256-261` dispatches a **custom** event after saving:

```tsx
function persistWorkspacePreferences(preferences: WorkspacePreferences) {
  window.localStorage.setItem(
    workspacePreferencesStorageKey,
    serializeWorkspacePreferences(preferences)
  );
  window.dispatchEvent(new Event("leadops-workspace-preferences-change"));
}
```

But `GlobalDemoContextLabel` doesn't listen for `leadops-workspace-preferences-change`. The custom event is unused by the label.

**Why it works on route change:** React re-renders the component tree on navigation, causing `getDemoContextSnapshot()` to re-read localStorage.

### Issue 2: Plain text instead of badge

**File:** `src/components/dashboard/global-demo-context-label.tsx:45`

```tsx
return (
  <span className="text-[11px] font-medium text-muted-foreground/70">
    {label}
  </span>
);
```

This renders a plain `<span>` with muted text styling. No background, border, padding, or rounded corners — just faded text. Should use badge/pill styling.

### Issue 3: Label hidden when matching defaults

**File:** `src/components/dashboard/global-demo-context-label.tsx:14-18`

```tsx
if (
  prefs.workspaceName === workspaceDefaults.workspaceName &&
  prefs.demoModeLabel === workspaceDefaults.demoModeLabel
) {
  return null;
}
```

Returns `null` when prefs match defaults. After reset to demo defaults, the label disappears (correct). But combined with Issue 1, it means the label stays stale after saving until the next route change triggers a re-render.

## Suggested Fix

### Fix 1: Subscribe to the custom event in GlobalDemoContextLabel

In `subscribeToDemoContext`, also listen for `leadops-workspace-preferences-change`:

```tsx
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

### Fix 2: Add badge styling

Replace the `<span>` with a pill/badge element using existing design tokens:

```tsx
return (
  <span className="inline-flex items-center rounded-full border border-border/40 bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground/70">
    {label}
  </span>
);
```

## Files Involved

- `src/components/dashboard/global-demo-context-label.tsx` — component + subscription
- `src/components/settings/workspace-settings-panel.tsx:256-261` — persist function dispatches custom event
- `src/components/dashboard/app-shell.tsx:106` — label placement in header
