# Phase 6: Pattern Mapping — Portfolio Surface Polish And Business Storytelling

## Files To Create/Modify

| File                                               | Role      | Data Flow                                         |
| -------------------------------------------------- | --------- | ------------------------------------------------- |
| `src/components/settings/settings-help-panel.tsx`  | Modify    | Business storytelling, demo strip, FAQ cards      |
| `src/components/settings/settings-about-panel.tsx` | Modify    | Architecture snapshot, comparison table, metadata |
| `src/components/dashboard/app-shell.tsx`           | Modify    | Global demo context label in header               |
| `src/components/assistant/assistant-opener.tsx`    | Modify    | Suggestion chips loading state                    |
| `src/components/ui/card.tsx`                       | Reference | Existing Card primitive to extend                 |
| `src/lib/settings/workspace-preferences.ts`        | Reference | Workspace name + demo label for global context    |

---

## Pattern Analysis

### 1. Settings Panel Section Pattern

**Analog:** `app/settings/page.tsx:226-251`

```tsx
function SettingsPanel({
  children,
  description,
  icon,
  title
}: {
  children: ReactNode;
  description: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="ops-panel">
      <div className="ops-panel-heading">
        <div>
          <h2 className="settings-panel-title">
            {icon}
            <span>{title}</span>
          </h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
```

**Usage:** Wraps each settings section (Help, About) with consistent heading + description pattern. Reuse for any new wrapper cards.

---

### 2. FAQ Card Grid Pattern

**Analog:** `src/components/settings/settings-help-panel.tsx:49-72`

```tsx
<div className="settings-faq-grid">
  {faqCards.map((card) => (
    <article className="settings-faq-card" key={card.title}>
      <strong>{card.title}</strong>
      <p>{card.answer}</p>
    </article>
  ))}
</div>
```

**Usage:** Grid of FAQ cards with `settings-faq-card` styling. Each card has `<strong>` title + `<p>` answer. Extend with bullet lists per D-14.

---

### 3. Callout Block Pattern

**Analog:** `src/components/settings/settings-about-panel.tsx:22-29`

```tsx
<div className="settings-callout settings-copy-block">
  <strong>Portfolio release metadata</strong>
  <p>This is a shareable lead-operations demo...</p>
</div>
```

**Usage:** Top-level narrative summary blocks. Use for Help narrative (D-13) and About overview.

---

### 4. Metadata Grid Pattern

**Analog:** `src/components/settings/settings-about-panel.tsx:31-55`

```tsx
<div className="settings-metadata-grid">
  <article className="settings-faq-card">
    <strong>Overview</strong>
    <ul className="settings-detail-list">
      {metadataItems.map(([label, value]) => (
        <li key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </li>
      ))}
    </ul>
  </article>
</div>
```

**Usage:** Key-value metadata display. Use for Architecture snapshot "What this proves" list (D-21).

---

### 5. Status Badge Pattern (No Dedicated Badge Component)

**Analog:** `src/components/dashboard/lead-ui.tsx:24`

```tsx
getLeadStatusColorClassName(status) ?? "ops-status-badge";
```

**Current state:** No `Badge` component exists in `src/components/ui/`. Status uses `ops-status-badge` CSS class with dynamic color function.

**Recommendation for D-03/D-25:** Create thin Badge wrapper or use inline Tailwind classes:

```tsx
<span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
  Real
</span>
```

---

### 6. AppShell Header Pattern

**Analog:** `src/components/dashboard/app-shell.tsx:90-105`

```tsx
<header className="ops-command-bar">
  <div className="ops-command-identity">
    <div className="min-w-0">
      <p className="ops-eyebrow">
        {eyebrowIcon}
        {eyebrow}
      </p>
      <h1>{title}</h1>
    </div>
    {assistantEnabled ? (
      <span className="ops-assistant-state">
        <Bot className="size-4" />
        Assistant
      </span>
    ) : null}
  </div>
  ...
</header>
```

**Usage for D-26/D-27:** Add workspace demo context label next to `ops-assistant-state` or as secondary metadata in `ops-command-identity`. Use compact muted badge styling.

---

### 7. Assistant Suggestion Chips Loading Pattern

**Analog:** `src/components/assistant/assistant-opener.tsx:88-99`

```tsx
<button
  className="rounded-full border border-border/70 bg-background px-3 py-2 text-xs font-medium text-foreground transition hover:border-foreground/30"
  disabled={hasPending || isLoading}
  key={suggestion.id}
  onClick={() => onPresetClickAction(suggestion.message)}
  type="button"
>
  {pendingMessage === suggestion.message ? "Running..." : suggestion.title}
</button>
```

**Current state:** Chips show "Running..." text when pending. No spinner.

**For D-30/D-31:** Add small spinner inside active chip while preserving label:

```tsx
{
  pendingMessage === suggestion.message ? (
    <span className="inline-flex items-center gap-1.5">
      <Loader2 className="size-3 animate-spin" />
      {suggestion.title}
    </span>
  ) : (
    suggestion.title
  );
}
```

---

### 8. Workspace Preferences Access Pattern

**Analog:** `src/lib/settings/workspace-preferences.ts:43-59`

```tsx
export function readWorkspacePreferences(
  value: string | null
): WorkspacePreferences {
  if (!value) return workspaceDefaults;
  const parsed = safeParseJson(value);
  if (!parsed) return workspaceDefaults;
  const result = workspacePreferencesSchema.safeParse(parsed);
  return result.success ? result.data : workspaceDefaults;
}
```

**Storage key:** `leadops.workspace.preferences`

**For D-28:** Extract `workspaceName` and `demoModeLabel` from preferences for global context display. Read from localStorage on mount, update after explicit Save/Reset (D-29).

---

### 9. Settings Editor Stack Pattern

**Analog:** `src/components/settings/settings-help-panel.tsx:30`

```tsx
<div className="settings-editor-stack">
  <div className="settings-callout settings-copy-block">...</div>
  <div className="settings-faq-grid">...</div>
</div>
```

**Usage:** Vertical stack container for settings panel content. Use as root wrapper for enhanced Help/About panels.

---

### 10. Card Component Primitive

**Analog:** `src/components/ui/card.tsx:4-14`

```tsx
export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-lg border border-border bg-background", className)}
      {...props}
    />
  );
}
```

**For D-01/D-10:** Create thin wrappers for help/about cards:

```tsx
export function HelpCard({ className, ...props }) {
  return <Card className={cn("border-border/60", className)} {...props} />;
}
```

---

## CSS Class Reference

| Class                    | Usage                       |
| ------------------------ | --------------------------- |
| `ops-panel`              | Settings section wrapper    |
| `ops-panel-heading`      | Section heading container   |
| `settings-panel-title`   | Title with icon             |
| `settings-editor-stack`  | Vertical content stack      |
| `settings-faq-grid`      | FAQ card grid layout        |
| `settings-faq-card`      | Individual FAQ card         |
| `settings-callout`       | Highlighted callout block   |
| `settings-copy-block`    | Narrative text block        |
| `settings-metadata-grid` | Key-value metadata grid     |
| `settings-detail-list`   | Metadata list styling       |
| `settings-bullet-list`   | Unordered list styling      |
| `ops-status-badge`       | Status indicator badge      |
| `ops-assistant-state`    | Assistant enabled indicator |
| `ops-command-bar`        | Header command bar          |
| `ops-command-identity`   | Header identity section     |

---

## Implementation Notes

1. **Badge Component:** No existing `Badge` component in `src/components/ui/`. Either create one or use inline Tailwind classes for status badges (D-03, D-25).

2. **Dark Mode:** All new badge colors must include `dark:` variants for adequate contrast (D-11).

3. **Hover Transitions:** Use existing `transition` class on interactive elements (D-08). Card hover can use `hover:border-foreground/30` pattern from suggestion chips.

4. **Responsive:** Reuse existing `ops-settings-layout` grid pattern from settings page (D-07).

5. **Loading Spinner:** Import `Loader2` from lucide-react for chip loading state (D-30).

6. **Route Links:** For "How to demo this" steps (D-20), use Next.js `Link` component with routes: `/`, `/calendar`, `/settings`, `/?section=help`.

---

_Pattern mapping complete: 2026-06-16_
_Phase: 6-Portfolio Surface Polish And Business Storytelling_
