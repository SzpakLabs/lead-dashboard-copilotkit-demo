# Plan 06-03 Summary — Global demo context label and assistant chips loading state

**Phase:** 6
**Plan:** 06-03
**Status:** complete
**Commits:** 147b55e

## What was built

Added a subtle global demo context label (workspace name + demo label) to the AppShell header and improved assistant suggestion chips with a loading spinner and disabled-state behavior.

## Changes

- `src/components/dashboard/global-demo-context-label.tsx` — New client component that reads workspace preferences from localStorage on mount, renders `{workspaceName} · {demoModeLabel}` as a muted badge, returns null for default values
- `src/components/dashboard/app-shell.tsx` — Imported and rendered GlobalDemoContextLabel in ops-command-identity after assistant state
- `src/components/assistant/assistant-opener.tsx` — Replaced "Running..." text with Loader2 spinner + preserved chip title for both featured and grouped suggestion chips

## Verification

- TypeScript compilation passes with no errors
- GlobalDemoContextLabel reads from localStorage and renders workspace context
- Assistant chips show spinner on active preset, all chips disabled during execution
- After preset completes, chips return to normal persistent state
