# 06-GAP-02 Summary — Fix assistant chips loading state visibility

## What was done

Bypassed CopilotKit v2's suggestion unmounting behavior by rendering the AssistantSuggestions component outside CopilotPopup's slot tree. CopilotKit hardcodes `hasSuggestions = !isRunning` which unmounts the entire suggestion view during agent execution, causing chips to disappear, no spinner visibility, and chips block repositioning after responses.

## Changes

### assistant-panel.tsx

- Removed `suggestionView` slot from CopilotPopup props entirely
- Rendered `AssistantSuggestions` as a sibling element **before** `CopilotPopup` in a `<>` fragment, placing it outside CopilotKit's DOM ownership
- Updated `welcomeScreen` to render a static welcome body (no `suggestionView` slot)
- Changed `AssistantSuggestions` to accept raw `DemoPresetSuggestion[]` instead of `CopilotChatSuggestionViewProps` — no more CopilotKit suggestion view slot indirection
- Removed the `suggestionViewSlot` useMemo block

### assistant-opener.tsx

- Added `disabled:opacity-50` and `disabled:pointer-events-none` to both featured and regular chip buttons
- Changed `transition` to `transition-colors` for smoother enabled/disabled state changes

## Verification

- TypeScript: ✅ no errors
- ESLint: ✅ no errors
- Tests: ✅ 14 test files, 33 tests passing
- Prettier: ✅ on changed source files (pre-existing `.planning/` markdown failures unrelated)

## Commits

- `471eb58` — fix(assistant): render chips outside CopilotPopup slot tree
- `020c0e8` — style(assistant): add opacity transition for disabled chips
