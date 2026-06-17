# Phase 5 UI Review

**Phase:** 5 — Assistant Demo Controls and Response Components
**Reviewed:** 2026-06-15
**Scope:** Visual/UX audit of assistant panel, opener, suggestion chips, response cards, route-aware behavior, and compact tool rendering
**Baseline:** Phase 5 CONTEXT.md design decisions D-01 through D-50

---

## Score Summary

| Pillar            | Score | Notes                                                              |
| ----------------- | ----- | ------------------------------------------------------------------ |
| Copywriting       | 3/4   | Honest, concise, demo-appropriate. One redundancy.                 |
| Visuals           | 3/4   | Consistent card system. One CSS fragility.                         |
| Color             | 3/4   | Cohesive palette. Welcome gradient slightly disconnected.          |
| Typography        | 4/4   | Clear hierarchy, consistent scale.                                 |
| Spacing           | 3/4   | Consistent rhythm. Minor inner-content gap.                        |
| Experience Design | 3/4   | Thoughtful flow. One reload issue, one missing loading affordance. |

**Overall: 19/24**

---

## Findings

### Copywriting (3/4)

**Good:**

- `Working with: Console` / `Lead detail / Carlos Test` — clear, business-friendly scope labels (D-40, D-41)
- Preset-only copy is honest and non-alarmist (D-29): "This public demo uses suggested assistant prompts to keep the experience focused and controlled."
- Capability sentences per surface are concise and actionable
- Card titles (`Found 3 leads`, `Lead report ready`, `Forecast ready`) are scannable
- Fallback responses explain limits without overclaiming (D-44)

**Issue — redundancy:**

- `assistant-opener.tsx:42-44` shows the preset-only intro copy in the opener
- `assistant-panel.tsx:460` shows nearly identical copy in the disabled input area: "Free text is disabled in this demo mode. Use the suggested prompts."
- Both appear simultaneously when the panel opens in preset-only mode, creating textual doubling. The opener copy is sufficient; the input-area copy could be shortened to just the mode label.

### Visuals (3/4)

**Good:**

- `ToolShell` provides a consistent card frame for all tool results
- `AssistantLeadCard`, `AssistantCalendarCard`, `AssistantSummaryCard` share the same `ops-copilot-result-item rounded-xl p-3` pattern
- Status badges use `getLeadStatusColorClassName` for consistent color coding
- Featured prompt uses a distinct pill shape with Sparkles icon, creating clear visual hierarchy above grouped chips
- The `ops-copilot-popup` gradient and shadow give the panel a polished, intentional feel

**Issue — CSS specificity fragility:**

- `globals.css:1893-1910` uses `!important` overrides on `[data-testid="copilot-user-message"]` to style user messages
- `assistant-panel.tsx:521-524` also renders a custom user message with inline Tailwind classes (`bg-foreground text-background rounded-2xl`)
- Both target the same visual element. If CopilotKit changes its `data-testid` structure, the CSS overrides become orphaned dead code. The custom renderer is the authoritative source; the CSS duplicates it.

### Color (3/4)

**Good:**

- `ops-copilot-action-primary` uses `--primary` for Apply button, consistent with the app's action color
- `ops-copilot-action-secondary` uses `--ops-surface-strong` + `--ops-line`, matching the card system
- Muted backgrounds (`bg-muted/40`, `bg-background/80`) create proper layering without harsh contrast
- Tool card backgrounds use `--ops-surface-strong` consistently

**Issue — welcome gradient:**

- `globals.css:1984` applies a green radial gradient (`rgb(20 111 101 / 0.16)`) to the welcome screen
- The rest of the app uses a neutral/cool palette. The green tint is a deliberate design choice but creates a slight color-family disconnect when the panel opens. This is cosmetic and intentional, not a bug.

### Typography (4/4)

**Good:**

- Consistent scale: `text-[11px]` for labels, `text-xs` for metadata, `text-sm` for body/titles
- `uppercase tracking-[0.22em]` on `Working with:` creates clear section labeling
- `font-semibold` on card titles, `font-medium` on chip buttons — proper weight hierarchy
- `truncate` on lead titles prevents overflow without clipping readability
- Metric values in `AssistantSummaryCard` use `text-sm font-semibold` — prominent without being loud

No issues found.

### Spacing (3/4)

**Good:**

- `p-3` (12px) on cards, `p-2` (8px) on metric cells — consistent inner rhythm
- `space-y-3` (12px) between opener sections, `space-y-2` (8px) between chip groups
- `gap-2` (8px) in flex layouts (chip rows, button groups)
- `mt-3` (12px) separating card sections — matches outer padding
- `rounded-xl` (12px) on cards, `rounded-full` on chips — consistent corner language

**Issue — inner content gap:**

- `ToolShell` uses `mb-3` (12px) between the header and children
- Children (lead cards, calendar cards, summary cards) use `mt-3` for internal sections
- The double margin (parent `mb-3` + child's own top spacing) creates slightly more separation than the card rhythm suggests. Minor, but noticeable on shorter cards.

### Experience Design (3/4)

**Good:**

- Route-aware opener provides immediate context ("Working with: Calendar") — users know where they are
- Featured prompt creates a clear primary action above secondary chips
- `pendingMessage` state shows "Running..." on the clicked chip and a preview bubble in the opener — good feedback loop
- Preset-only mode disables free text with a clear explanation, not a silent block
- `useConfigureSuggestions({ available: "always" })` keeps chips visible after responses — supports multi-turn conversation
- Human-in-the-loop confirmation for mutations shows changes before applying (Apply/Reject buttons)

**Issue — "Go to calendar" reload (fixed):**

- `assistant-calendar-card.tsx:50-55` rendered `<a href="/calendar">Go to calendar</a>`
- On the calendar page, this was a same-page link that triggered a full page reload, resetting the assistant chat
- **Fix applied:** Now uses `usePathname()` to detect calendar route and hides the link when already on `/calendar`

**Issue — missing loading affordance on chips (deferred to Phase 6):**

- When a chip is clicked, its label changes to "Running..." (`assistant-opener.tsx:96-98`)
- No spinner, pulse, or other visual loading indicator accompanies the text change
- The "Waiting for the assistant response..." bubble in the opener provides some feedback, but the chip itself looks static. A subtle pulse or opacity change would improve perceived responsiveness.

---

## Blockers

None. Phase 5 visual implementation is solid and matches the design intent.

## Non-Blocking Polish Issues

1. ~~**Redundant preset-only copy** — Opener and disabled input show nearly identical text simultaneously~~ **Fixed:** Removed duplicate copy from disabled input area.
2. ~~**CSS/user-message duplication** — `globals.css` `!important` overrides duplicate the custom `PresetAwareUserMessageRenderer`~~ **Fixed:** Removed dead CSS overrides.
3. **Welcome gradient color family** — Green radial gradient is slightly disconnected from the neutral palette (intentional design choice, not a bug)
4. ~~**"Go to calendar" reload** — Same-page link causes full reload on calendar route~~ **Fixed:** Link hidden when already on `/calendar`.
5. **Chip loading affordance** — "Running..." text replaces chip label with no visual loading indicator (deferred to Phase 6)
6. **ToolShell inner margin** — `mb-3` + child `mt-3` creates slightly more gap than card rhythm suggests

## Recommended Small Fixes

| Fix                                                                                   | File                          | Effort  | Status              |
| ------------------------------------------------------------------------------------- | ----------------------------- | ------- | ------------------- |
| ~~Shorten disabled input to just "Preset-only mode"~~                                 | `assistant-panel.tsx`         | Trivial | ✓ Applied           |
| ~~Remove `globals.css` `!important` overrides~~                                       | `globals.css`                 | Trivial | ✓ Applied           |
| Add `opacity-60` or subtle pulse to chip when `pendingMessage === suggestion.message` | `assistant-opener.tsx`        | Small   | Deferred to Phase 6 |
| ~~Hide "Go to calendar" when on calendar route~~                                      | `assistant-calendar-card.tsx` | Small   | ✓ Applied           |

## Verdict

**Phase 5 can be committed and closed.** The visual implementation is consistent, the 6-pillar audit scores 19/24 with no blockers, and all findings are minor polish items that do not affect functionality or user understanding. The redundant "Go to calendar" link is the most visible issue but is cosmetic only.
