# Debug Session: Assistant Chips Loading Bug

**Date:** 2026-06-18
**Phase:** 6 UAT
**Reported Symptoms:**

1. On chip click displays only text from the chip and 'thinking' pulsing dot (no spinner inside chip)
2. No disabled other chips (just no chips)
3. After complete the 'chips block' is appending the assistant chat after previous response message (but the 'chips block' is in normal state)

## Investigation

### Files Examined

- `src/components/assistant/assistant-opener.tsx`
- `src/components/assistant/assistant-panel.tsx`
- `src/lib/assistant/demo-presets.ts`
- `node_modules/@copilotkit/react-core/dist/v2/index.umd.js` (CopilotKit source)

### Root Cause: CopilotKit's `CopilotChatView` hardcodes suggestion visibility based on `isRunning`

**Smoking gun** — `node_modules/@copilotkit/react-core/dist/v2/index.umd.js:7228`:

```js
const hasSuggestions =
  !isConnecting &&
  !isRunning &&
  Array.isArray(suggestions) &&
  suggestions.length > 0;
```

When `isRunning` is `true`, `hasSuggestions` becomes `false`, and `BoundSuggestionView` is set to `null` (line 7229-7234). The entire suggestion view — including our custom `AssistantOpener` with its spinner and disabled-chip logic — is **completely removed from the DOM**.

This single line causes all three symptoms:

---

#### Symptom 1: No spinner inside chip

**Root cause:** The custom `AssistantOpener` component (which has the correct spinner logic at lines 103-109) is never rendered during execution because CopilotKit unmounts the entire `suggestionView` slot when `isRunning` is true.

The "thinking" pulsing dot the user sees is NOT from our code — it's CopilotKit's built-in `intelligenceIndicator` or `cursor` rendering in `CopilotChatMessageView` (line 6748: `const showCursor = isRunning && lastMessage?.role !== "reasoning"`).

**Our spinner code is correct but unreachable:**

- `assistant-opener.tsx:103-109` — renders `<Loader2 className="size-3 animate-spin" />` when `pendingMessage === suggestion.message`
- This code works fine for the featured preset (lines 75-79) and regular chips (lines 103-109), but the component is hidden before it can execute.

#### Symptom 2: Other chips disappear instead of being disabled

**Root cause:** Same as above. When `isRunning` becomes true, CopilotKit sets `hasSuggestions = false`, which means `BoundSuggestionView = null`. The entire `<div>` containing the suggestion chips is removed from the DOM (line 7244-7247).

Our disabled styling at `assistant-opener.tsx:98` (`disabled={hasPending || isLoading}`) is also unreachable.

#### Symptom 3: Chips block moves after response

**Root cause:** CopilotKit renders suggestions in **two different locations** depending on conversation state:

1. **Welcome screen** (when `messages.length === 0`, line 7251): suggestions render inside the `welcomeScreen` slot.
2. **Chat view** (when `messages.length > 0`): suggestions render **below the message list** in the scroll area (line 7244).

After the first message is sent:

- The welcome screen is replaced by the chat view (line 7251 condition fails).
- When the agent finishes (`isRunning → false`), suggestions reappear but now in the chat scroll area below messages.
- This makes the chips appear to "jump" below the assistant's response.

---

### Why `useConfigureSuggestions({ available: "always" })` doesn't help

The `available: "always"` option (set at `assistant-panel.tsx:172`) only controls whether suggestions are **configured** — it doesn't override the `isRunning` visibility check in `CopilotChatView`. The suggestion config persists, but CopilotKit still hides the view while running.

### Code flow summary

1. User clicks chip → `onPresetClickAction` sets `pendingPresetMessage` and calls `copilotkit.runAgent()`
2. `agent.isRunning` becomes `true`
3. `CopilotChatView` re-renders, `hasSuggestions = false`
4. `BoundSuggestionView = null` — entire suggestion DOM removed
5. User sees: no chips, no spinner, just the thinking dot from CopilotKit's cursor
6. Agent finishes → `isRunning = false` → `hasSuggestions = true` → suggestions reappear but in chat scroll area (not welcome screen)

### Fix Direction

Since the `isRunning` check is hardcoded in CopilotKit's `CopilotChatView` and cannot be overridden via props, the options are:

**Option A: Render chips outside CopilotKit's suggestion slot**

- Move the suggestion chips into a **separate component** rendered in the assistant panel layout (outside `CopilotPopup`'s suggestion slot).
- Track pending/running state via `useAgent` as already done.
- This gives full control over visibility during execution.
- **Tradeoff:** Chips won't scroll with the chat or appear in the chat view after messages. They'd be pinned above or below the popup.

**Option B: Use CopilotPopup's `children` render prop**

- `CopilotChatView` passes through `children({ messageView, input, scrollView, suggestionView })` when `children` is provided (line 7293-7301).
- But `suggestionView` in this path is still `BoundSuggestionView` which is `null` when running. So this doesn't help directly.

**Option C: Keep chips in the CopilotPopup but manage visibility ourselves**

- Continue using the `suggestionView` slot for initial rendering.
- When `isRunning` is true, CopilotKit will hide the slot. Accept this for the scroll area.
- Show a **separate loading indicator** (active preset name + spinner) in the welcome screen area or panel header that persists during execution.
- After completion, chips reappear in the correct position.

**Option D (recommended): Bypass `useConfigureSuggestions` entirely**

- Don't register suggestions with CopilotKit at all.
- Instead, render `AssistantOpener` directly in the `welcomeScreen` slot AND as a separate component in the panel header/footer area that persists during execution.
- Use `useAgent` to track running state and manage the spinner/disabled behavior ourselves.
- This avoids CopilotKit's `isRunning` visibility gate entirely for the "in-progress" state.

### Recommended fix summary

1. **Remove `useConfigureSuggestions`** — stop registering chips with CopilotKit's suggestion system.
2. **Render `AssistantOpener` directly** in the panel layout (not as a CopilotKit slot) so it persists during execution.
3. **Track loading state** via `useAgent({ agentId: "default" })` (already done in `AssistantSuggestions`).
4. **Show spinner in active chip** during execution (already coded, just needs to be reachable).
5. **Disable other chips** during execution (already coded, just needs to be reachable).
6. **Position chips consistently** — render them in a fixed location (e.g., below the input or above the welcome message) so they don't jump.

---

## Summary

**Status**: success
**Root cause**: CopilotKit v2 `CopilotChatView` hardcodes `hasSuggestions = !isRunning && ...` at `node_modules/@copilotkit/react-core/dist/v2/index.umd.js:7228`. When `isRunning` is true, the entire `suggestionView` slot is set to `null` and removed from the DOM. This unmounts our custom `AssistantOpener` component (which contains the correct spinner and disabled-chip logic), making all three symptoms unavoidable with the current architecture.

**Fix direction**: Move suggestion chips out of CopilotKit's suggestion slot into a standalone component that renders in the panel layout, bypassing the `isRunning` visibility gate. Use `useAgent` (already available) to manage loading state independently.
