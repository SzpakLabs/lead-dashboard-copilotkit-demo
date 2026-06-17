# Phase 6: Portfolio Surface Polish And Business Storytelling - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-16
**Phase:** 6-Portfolio Surface Polish And Business Storytelling
**Areas discussed:** Visual style direction, Business storytelling depth, How to demo this strip, Real vs mocked/deferred comparison, Cross-surface workspace preferences, Assistant chips loading state

---

## Visual style direction

| Option               | Description                         | Selected |
| -------------------- | ----------------------------------- | -------- |
| Reuse existing Card  | Consistent with existing components |          |
| Create thin wrappers | Extend Card with help/about styling | ✓        |
| You decide           | Agent discretion                    |          |

**User's choice:** Create thin wrappers that extend Card with help/about styling
**Notes:** Keep existing patterns, no new design system.

| Option                                    | Description                        | Selected |
| ----------------------------------------- | ---------------------------------- | -------- |
| Yes, sparingly for section headings       | Use lucide icons for headings only | ✓        |
| Yes, add to FAQ items and comparison rows | More icons throughout              |          |
| No, keep text-only                        | Simpler approach                   |          |
| You decide                                | Agent discretion                   |          |

**User's choice:** Yes, use existing lucide icons sparingly for section headings
**Notes:** Keep icons minimal.

| Option                                               | Description             | Selected |
| ---------------------------------------------------- | ----------------------- | -------- |
| Yes, use existing badge primitives with color coding | Standard badge styling  |          |
| Yes, but keep colors subtle                          | Muted green/yellow/gray | ✓        |
| No, use simple text labels                           | No badges               |          |
| You decide                                           | Agent discretion        |          |

**User's choice:** Yes, but keep colors subtle (muted green/yellow/gray)
**Notes:** Always include clear text labels inside badges.

| Option                            | Description                 | Selected |
| --------------------------------- | --------------------------- | -------- |
| Increase vertical spacing         | More space between sections |          |
| Add subtle horizontal dividers    | Visual separation           |          |
| Use light background color shifts | Background differentiation  |          |
| Keep current spacing              | Already adequate            |          |
| **Combination: 1+2**              | Both spacing and dividers   | ✓        |

**User's choice:** Increase vertical spacing between sections AND add subtle horizontal dividers between major sections
**Notes:** Both spacing and dividers.

| Option                                       | Description          | Selected |
| -------------------------------------------- | -------------------- | -------- |
| Slightly increase body text size             | Larger text          |          |
| Use semibold for headings, keep body regular | Typography hierarchy | ✓        |
| Adjust line height for denser FAQ cards      | Tighter spacing      |          |
| Keep current typography                      | Already adequate     |          |

**User's choice:** Use semibold for section headings, keep body regular. Decrease font size slightly in assistant chat.
**Notes:** No font size increase; decrease in assistant chat.

| Option                                            | Description           | Selected |
| ------------------------------------------------- | --------------------- | -------- |
| Existing neutrals only                            | Grays, blacks, whites |          |
| Add subtle accent colors for interactive elements | Links, buttons        |          |
| Add subtle accent colors for status badges only   | Badges only           | ✓        |
| You decide                                        | Agent discretion      |          |

**User's choice:** Add subtle accent colors for status badges only
**Notes:** Keep accent colors limited.

| Option                                         | Description       | Selected |
| ---------------------------------------------- | ----------------- | -------- |
| Single-column on mobile, two-column on desktop | Responsive layout |          |
| Keep single-column everywhere                  | Simpler           |          |
| Use existing responsive patterns               | Consistent        | ✓        |
| You decide                                     | Agent discretion  |          |

**User's choice:** Use existing responsive patterns from other pages
**Notes:** Follow existing patterns.

| Option                                            | Description    | Selected |
| ------------------------------------------------- | -------------- | -------- |
| Add subtle hover transitions on cards and buttons | Hover feedback | ✓        |
| Add expand/collapse animation for FAQ items       | Interactive    |          |
| No animations                                     | Static         |          |
| Minimal: only hover transitions                   | Limited        |          |

**User's choice:** Add subtle hover transitions on cards and buttons
**Notes:** No expand/collapse animations.

| Option                                       | Description                 | Selected |
| -------------------------------------------- | --------------------------- | -------- |
| Use existing button primitives               | Consistent                  | ✓        |
| Add subtle underline on hover for text links | If matches existing styling | ✓        |
| Keep current button/link styling             | Already consistent          |          |
| You decide                                   | Agent discretion            |          |

**User's choice:** Use existing button primitives with consistent primary/secondary variants. For plain text links, add or preserve a subtle underline-on-hover treatment only if it matches existing link styling.
**Notes:** Follow existing patterns.

| Option                            | Description        | Selected |
| --------------------------------- | ------------------ | -------- |
| Subtle shadow for depth           | Card shadows       |          |
| Thin border for definition        | Borders            | ✓        |
| Flat design with background color | No borders/shadows |          |
| Keep current card styling         | Already adequate   |          |

**User's choice:** Prefer thin borders for Help/About cards to give clear definition without making the surfaces feel too heavy. Avoid adding stronger shadows unless the existing Card primitive already includes them.
**Notes:** Thin borders preferred.

| Option                                     | Description             | Selected |
| ------------------------------------------ | ----------------------- | -------- |
| Follow existing dark mode patterns         | Tailwind dark: variants | ✓        |
| Ensure badge colors have adequate contrast | Dark mode testing       | ✓        |
| Test and adjust new accent colors          | Dark mode adjustments   | ✓        |
| Keep current dark mode behavior            | Already works           |          |

**User's choice:** Follow existing dark mode patterns using current Tailwind dark: variants. Ensure any new subtle badge colors have adequate contrast in dark mode. Test and adjust new accent badge colors where needed, but do not create a separate dark mode system.
**Notes:** No separate dark mode system.

| Option                                         | Description         | Selected |
| ---------------------------------------------- | ------------------- | -------- |
| Simple "No content available" with subtle icon | Empty state         |          |
| Keep current empty state patterns              | Existing            |          |
| No empty states needed                         | Always have content | ✓        |
| You decide                                     | Agent discretion    |          |

**User's choice:** No empty states are needed for Help/About, because these sections should always have content. Do not add placeholder empty-state UI unless an existing data-driven section can actually be empty.
**Notes:** No empty states.

---

## Business storytelling depth

| Option        | Description      | Selected |
| ------------- | ---------------- | -------- |
| 2-3 sentences | Concise          | ✓        |
| 4-5 sentences | More context     |          |
| You decide    | Agent discretion |          |

**User's choice:** Use a concise 2–3 sentence narrative summary at the top. Keep it business-readable and scannable. Do not turn Help/About into long marketing landing-page copy.
**Notes:** Keep concise.

| Option                | Description      | Selected |
| --------------------- | ---------------- | -------- |
| Title + 1-2 sentences | Quick answers    |          |
| Title + 3-4 sentences | More detailed    |          |
| Title + bullet points | Scannable        | ✓        |
| You decide            | Agent discretion |          |

**User's choice:** Use FAQ cards with a title plus short bullet points where useful. This keeps the content easy to scan and lets each card explain one clear idea without long paragraphs.
**Notes:** Bullet points for scanability.

| Option                        | Description      | Selected |
| ----------------------------- | ---------------- | -------- |
| Lead with pain points         | Problem-first    |          |
| Lead with outcomes            | Solution-first   | ✓        |
| Balance both in each FAQ card | Mixed            |          |
| You decide                    | Agent discretion |          |

**User's choice:** Lead with outcomes. Emphasize faster lead review, clearer workflow visibility, safer assistant interaction, and better understanding of what the demo proves. Mention pain points only briefly as context, not as the main framing.
**Notes:** Outcomes first.

| Option                                          | Description      | Selected |
| ----------------------------------------------- | ---------------- | -------- |
| Minimal: one sentence in About only             | Very limited     |          |
| Moderate: brief mentions in both Help and About | Balanced         | ✓        |
| None: keep business focus                       | No tech mentions |          |
| You decide                                      | Agent discretion |          |

**User's choice:** Use moderate technology mentions in both Help and About. Keep business value first, then mention Next.js, CopilotKit, PostgreSQL, guardrails, or local workspace preferences as implementation proof. Avoid turning Help into technical documentation; deeper technical details belong in README.
**Notes:** Moderate tech mentions.

---

## How to demo this strip

| Option                               | Description                 | Selected |
| ------------------------------------ | --------------------------- | -------- |
| In Help section                      | After narrative, before FAQ | ✓        |
| In About section                     | Part of portfolio panel     |          |
| Both Help and About                  | Duplicate                   |          |
| As standalone section at top of Help | Separate                    |          |
| You decide                           | Agent discretion            |          |

**User's choice:** Place the main "How to demo this" strip in the Help section, after the short narrative summary and before the FAQ cards. Do not duplicate the same full strip in About. Also add a separate lightweight "Architecture snapshot" block in the About section for technical reviewers.
**Notes:** Help for demo strip, About for architecture snapshot.

| Option                     | Description         | Selected |
| -------------------------- | ------------------- | -------- |
| Step-by-step numbered list | 1, 2, 3...          | ✓        |
| Quick-start bullet list    | 3-5 key actions     |          |
| Visual flow diagram        | Using UI primitives |          |
| You decide                 | Agent discretion    |          |

**User's choice:** Use a step-by-step numbered list for the "How to demo this" strip. Do not use a visual flow diagram for the Help demo strip. Instead, keep the architecture diagram as a separate compact block in About.
**Notes:** Numbered list for demo strip.

| Option                                            | Description      | Selected |
| ------------------------------------------------- | ---------------- | -------- |
| Full 60-second story                              | Detailed         |          |
| Key 3-5 steps only                                | Concise          | ✓        |
| Key steps with link to full demo script in README | Hybrid           |          |
| You decide                                        | Agent discretion |          |

**User's choice:** Keep the Help demo strip to the key 3–5 steps only. Do not write a full 60-second demo script inside the UI.
**Notes:** Keep concise.

| Option                           | Description      | Selected |
| -------------------------------- | ---------------- | -------- |
| Clickable links to app routes    | Interactive      | ✓        |
| Static text with route names     | Simpler          |          |
| Mix: some clickable, some static | Hybrid           |          |
| You decide                       | Agent discretion |          |

**User's choice:** Make the Help demo steps clickable links to relevant app routes where possible. Use clear demo-safe labels.
**Notes:** Clickable where possible.

| Option                    | Description        | Selected |
| ------------------------- | ------------------ | -------- |
| Add architecture snapshot | New block in About | ✓        |
| Do not add                | Skip               |          |
| You decide                | Agent discretion   |          |

**User's choice:** Add a compact static "Architecture snapshot" block in About. Build it only with existing Card, Badge, lucide, Tailwind, and ops-\* primitives. Show implementation shape at high level with "What this proves" list.
**Notes:** Architecture snapshot in About.

---

## Real vs mocked/deferred comparison

| Option                                  | Description       | Selected |
| --------------------------------------- | ----------------- | -------- |
| In Help section                         | Dedicated section |          |
| In About section                        | Portfolio panel   | ✓        |
| Both Help and About                     | Duplicate         |          |
| As standalone section at bottom of Help | Separate          |          |
| You decide                              | Agent discretion  |          |

**User's choice:** Place the Real vs mocked/deferred comparison in the About section as part of the portfolio panel. This keeps About focused on proof, architecture, release context, and honest demo boundaries. Do not duplicate the full comparison in Help. Help may mention demo boundaries briefly in FAQ copy, but the full comparison should live in About.
**Notes:** About only.

| Option                                       | Description      | Selected |
| -------------------------------------------- | ---------------- | -------- |
| Table with columns: Feature / Status / Notes | Compact table    | ✓        |
| Side-by-side cards: Real / Mocked / Deferred | Card layout      |          |
| Checklist with icons                         | Checklist        |          |
| You decide                                   | Agent discretion |          |

**User's choice:** Use a compact table with columns: Feature / Status / Notes. This is clearer than side-by-side cards for mixed technical and business readers.
**Notes:** Table format.

| Option                            | Description      | Selected |
| --------------------------------- | ---------------- | -------- |
| Comprehensive list (all features) | Everything       |          |
| Main 5-7 capabilities only        | Concise          |          |
| Group by category                 | Categorized      | ✓        |
| You decide                        | Agent discretion |          |

**User's choice:** Group the comparison by category rather than listing every small feature. Suggested categories: Keep the table concise. Cover the main capabilities and boundaries, not every implementation detail.
**Notes:** Group by category.

| Option                                       | Description      | Selected |
| -------------------------------------------- | ---------------- | -------- |
| Yes, use same muted green/yellow/gray badges | Consistent       | ✓        |
| Yes, but with different color mapping        | Different        |          |
| No, use simple text labels only              | No badges        |          |
| You decide                                   | Agent discretion |          |

**User's choice:** Use the same muted badge styling decided earlier: Always include clear text labels inside badges. Do not rely on color alone.
**Notes:** Consistent badge styling.

---

## Cross-surface workspace preferences

| Option                   | Description       | Selected |
| ------------------------ | ----------------- | -------- |
| App shell header/footer  | Global visibility | ✓        |
| Dashboard/console header | Console only      |          |
| Lead detail page         | Lead only         |          |
| Settings page only       | Current behavior  |          |
| You decide               | Agent discretion  |          |

**User's choice:** Use subtle global visibility through the AppShell header or footer if the existing layout has a natural metadata slot. Also reflect the same context in Settings as the editable source of truth, and optionally in Help/About context blocks where it supports portfolio storytelling. Do not add "Workspace: {name}" to every individual content component.
**Notes:** Global AppShell + Settings + optional Help/About.

| Option                        | Description      | Selected |
| ----------------------------- | ---------------- | -------- |
| Subtle label in header/footer | Secondary        | ✓        |
| More prominent badge or tag   | More visible     |          |
| Only when user hovers         | On hover         |          |
| Only in Settings page         | Settings only    |          |
| You decide                    | Agent discretion |          |

**User's choice:** Use a subtle label or compact muted badge in the AppShell. Keep it visually secondary. It should read as demo context, not as a workspace switcher, account selector, tenant selector, or production admin control.
**Notes:** Subtle, demo context.

| Option                                 | Description      | Selected |
| -------------------------------------- | ---------------- | -------- |
| Workspace name only                    | Minimal          |          |
| Workspace name + demo label            | Balanced         | ✓        |
| Workspace name + demo label + timezone | More             |          |
| All workspace preferences              | Too noisy        |          |
| You decide                             | Agent discretion |          |

**User's choice:** Surface workspace name + demo label globally. Do not surface all workspace preferences globally. Timezone, currency, business type, and calendar defaults can remain visible in Settings and possibly About metadata.
**Notes:** Name + label only.

| Option                                      | Description      | Selected |
| ------------------------------------------- | ---------------- | -------- |
| Yes, immediate update (React state/Context) | Real-time        | ✓        |
| Yes, after page refresh                     | Delayed          |          |
| Only after explicit save/reset action       | Manual           |          |
| You decide                                  | Agent discretion |          |

**User's choice:** Use React state/Context or the existing localStorage-backed preference mechanism so the global label updates immediately after explicit Save or Reset. Do not update global labels on every keystroke while the user is editing the Settings form. Update after the saved preferences change.
**Notes:** Update after explicit save/reset.

---

## Assistant chips loading state

| Option                                   | Description      | Selected |
| ---------------------------------------- | ---------------- | -------- |
| Subtle pulse animation                   | Pulse            |          |
| Small spinner inside chip                | Spinner          | ✓        |
| Skeleton shimmer effect                  | Shimmer          |          |
| Keep chip static, show loading elsewhere | Elsewhere        |          |
| You decide                               | Agent discretion |          |

**User's choice:** Use a small spinner inside the active preset chip. Preserve the chip label where possible to avoid confusion and layout jumps. Do not use skeleton shimmer. Do not show loading only elsewhere, because the clicked chip should provide direct feedback.
**Notes:** Spinner inside chip.

| Option                              | Description      | Selected |
| ----------------------------------- | ---------------- | -------- |
| Only the active preset chip         | Active chip only | ✓        |
| All chips dimmed/disabled           | All chips        |          |
| Only the clicked chip shows loading | Clicked chip     |          |
| You decide                          | Agent discretion |          |

**User's choice:** Only the active preset chip should show the loading indicator. Other chips may be visually dimmed or disabled while a preset request is running, but they should not all show loading.
**Notes:** Active chip only.

| Option                          | Description      | Selected |
| ------------------------------- | ---------------- | -------- |
| Yes, allow queuing or switching | Allow            |          |
| No, disable all chips           | Disable          | ✓        |
| Yes, but only if no conflict    | Conditional      |          |
| You decide                      | Agent discretion |          |

**User's choice:** Disable all assistant suggestion chips while one preset is running. Do not support queuing, switching presets, or parallel preset execution in this phase. This keeps the demo predictable and avoids duplicate submissions.
**Notes:** Disable all chips.

| Option                                   | Description      | Selected |
| ---------------------------------------- | ---------------- | -------- |
| Return to normal state                   | Reset            | ✓        |
| Brief success/error indicator            | Feedback         |          |
| Keep chip highlighted until next message | Highlighted      |          |
| You decide                               | Agent discretion |          |

**User's choice:** After the preset finishes, return chips to their normal persistent state. Do not keep the chip highlighted after completion. The assistant response itself should communicate success or error. A brief error state is acceptable only if it already fits the existing error handling pattern, but it is not required for Phase 6.
**Notes:** Return to normal.

---

## the agent's Discretion

- Component names, file locations, implementation details (as long as decisions honored)
- Architecture snapshot layout and categories
- Comparison table categories and "What this proves" wording
- Workspace preferences integration in AppShell (header vs footer)

## Deferred Ideas

None — discussion stayed within phase scope.
