---
phase: 6
plan: 06-GAP-02
title: Fix assistant chips loading state visibility
depends_on: []
wave: gap
files_modified: src/components/assistant/assistant-panel.tsx, src/components/assistant/assistant-opener.tsx, app/globals.css
autonomous: true
requirements:
  - D-30, D-31, D-32, D-33
---

# Plan 06-GAP-02 — Fix assistant chips loading state visibility

## Goal

Bypass CopilotKit's suggestion unmounting behavior by rendering the AssistantOpener chips outside CopilotPopup's slot tree, so chips remain visible and disabled during preset execution with a spinner on the active chip.

## must_haves

- Chips render outside CopilotPopup's DOM tree (bypass CopilotKit's suggestion unmounting)
- Chips remain visible (disabled) during preset execution
- Active chip shows a spinner while preserving its label
- All other chips are disabled (opacity 0.5) during execution
- Chips return to normal state after preset completes
- Chips block stays in its original position (not appended after response)

### truths

- D-30: Use small spinner inside active preset chip, preserve chip label where possible to avoid layout jumps.
- D-31: Only active preset chip shows loading indicator; other chips may be dimmed/disabled but not show loading.
- D-32: Disable all assistant suggestion chips while one preset is running (no queuing, switching, or parallel execution).
- D-33: After preset finishes, return chips to normal persistent state. Do not keep chip highlighted; assistant response communicates success/error.

## Threat Model

- No server writes, no auth changes, no data exposure. UI-only changes to assistant panel components.
- CopilotPopup's internal suggestion unmounting is bypassed by rendering chips outside its DOM tree.
- ASVS Level 1: no high-severity threats identified.

## Verification

1. `npm run check` passes (typecheck + lint + test + build)
2. Chips render OUTSIDE CopilotPopup's DOM (inspect element: chips section is not inside copilotkit DOM tree)
3. Clicking a preset chip shows Loader2 spinner inside the chip label while other chips are disabled (opacity 0.5)
4. Chips remain visible during entire agent execution (not unmounted when `isRunning` becomes true)
5. After preset completes, chips return to normal enabled state
6. Chips block stays in its original position before CopilotPopup (not appended after response)

## Tasks

### T1 — Render AssistantOpener outside CopilotPopup's slot system

**root_cause:** CopilotKit v2's CopilotChatView hardcodes `hasSuggestions = !isRunning && ...` which unmounts the entire suggestion view (including our spinner and disabled-chip logic) whenever the agent is running. This causes all three UAT symptoms: chips disappear on click, no spinner visible, chips block repositions after response.

**read_first:**

- src/components/assistant/assistant-panel.tsx
- src/components/assistant/assistant-opener.tsx
- node_modules/@copilotkit/react-core/dist/v2/index.umd.js (search for `hasSuggestions`)

**acceptance_criteria:**

- The `AssistantSuggestions` component is rendered OUTSIDE of `CopilotPopup`'s `welcomeScreen` slot (not passed via `suggestionView` prop)
- When a preset is clicked, the chips remain visible in the panel layout (not hidden by CopilotPopup)
- The active chip shows a `Loader2` spinner while preserving its title text
- Other chips are disabled (opacity 0.5) but still visible during execution
- After preset completes, chips return to normal enabled state
- `npm run check` passes (typecheck + lint + test + build)

**action:**

1. In `assistant-panel.tsx`, remove the `suggestionView` slot from `CopilotPopup` props entirely. CopilotPopup should no longer own or conditionally render the suggestion view:

   ```diff
   - suggestionView={suggestionViewSlot}
   ```

2. In `assistant-panel.tsx`, remove the `welcomeScreen` slot from `CopilotPopup` and replace it with a static welcome body that does NOT include `suggestionView`:

   ```diff
   - welcomeScreen={({ input, suggestionView }) => (
   -   <div className="ops-copilot-welcome">
   -     <div className="ops-copilot-welcome-body">{suggestionView}</div>
   -     <div className="ops-copilot-welcome-input">{input}</div>
   -   </div>
   - )}
   + welcomeScreen={({ input }) => (
   +   <div className="ops-copilot-welcome">
   +     <div className="ops-copilot-welcome-body">
   +       <p className="text-sm text-muted-foreground">
   +         Use the route-aware prompts to inspect leads, schedules, reports, or previewed edits.
   +       </p>
   +     </div>
   +     <div className="ops-copilot-welcome-input">{input}</div>
   +   </div>
   + )}
   ```

3. In `assistant-panel.tsx`, render `AssistantSuggestions` as a sibling element BEFORE `CopilotPopup` in the return JSX. This places it outside CopilotKit's DOM ownership so it cannot be unmounted:

   ```tsx
   return (
     <>
       <AssistantSuggestions
         featuredPreset={featuredPreset}
         onPresetPendingChange={setPendingPresetMessage}
         pendingPresetMessage={pendingPresetMessage}
         presetOnly={presetOnly}
         scopeLabel={visibleScope.label}
         subtitle={getPresetCapabilitySentence(visibleScope.surface)}
         suggestions={suggestions}
       />
       <CopilotPopup ... />
     </>
   );
   ```

4. In the `AssistantSuggestions` component, remove the `suggestions` prop (it currently receives suggestions from CopilotKit's slot system via `CopilotChatSuggestionViewProps`). Instead, accept the raw `DemoPresetSuggestion[]` array directly from the parent:

   ```tsx
   function AssistantSuggestions({
     featuredPreset,
     onPresetPendingChange,
     pendingPresetMessage,
     presetOnly,
     scopeLabel,
     subtitle,
     suggestions
   }: {
     featuredPreset: DemoPresetSuggestion | null;
     onPresetPendingChange: (message: string | null) => void;
     pendingPresetMessage: string | null;
     presetOnly: boolean;
     scopeLabel: string;
     subtitle: string;
     suggestions: DemoPresetSuggestion[];
   });
   ```

5. In the `AssistantSuggestions` component, the `useAgent` hook already tracks loading state independently via `agent?.isRunning`. Verify this subscription works outside CopilotPopup's slot tree — if `useAgent` requires being inside `CopilotKit` provider scope, it will still work because the parent `AssistantPanel` is within that scope. If not, lift the `useAgent` call into `AssistantPanel` and pass `isLoading` as a prop.

6. Remove the `suggestionViewSlot` useMemo block (lines 126-150) from `assistant-panel.tsx` since it is no longer needed. Keep the `useConfigureSuggestions` call with `available: "always"` so CopilotKit's internal suggestion state doesn't conflict.

### T2 — Verify chips block position is stable (resolves with T1)

**read_first:**

- src/components/assistant/assistant-panel.tsx
- app/globals.css (search for `ops-copilot-welcome`)

**acceptance_criteria:**

- After preset execution completes, the chips block stays in its original position (before CopilotPopup)
- The chips are not appended after the assistant response message
- The welcome screen layout remains stable

**action:**

1. T1 moves `AssistantSuggestions` outside CopilotPopup's slot tree. Since CopilotKit no longer owns the chips DOM, it cannot reposition them after messages exist.

2. Verify the layout: `AssistantSuggestions` renders as a `<section>` before `<CopilotPopup>` in the component tree. Ensure the panel container uses a flex column layout so the chips section and the popup stack vertically without layout shifts.

3. If the chips block needs a top margin or border to visually separate it from the popup, add it in this task.

### T3 — Add subtle opacity transition for disabled chips

**read_first:**

- src/components/assistant/assistant-opener.tsx
- app/globals.css

**acceptance_criteria:**

- Disabled chips have reduced opacity (0.5-0.6)
- Chips have a subtle transition when becoming enabled/disabled
- Visual feedback is clear but not jarring

**action:**

1. In `assistant-opener.tsx`, add opacity class to disabled chips:
   - Add `disabled:opacity-50` or `data-[disabled]:opacity-50` to the chip button className

2. Add transition class for smooth opacity change:
   - Add `transition-opacity duration-150` to the chip button className

3. The existing `transition` class on chips handles border-color; ensure opacity transition is included.
