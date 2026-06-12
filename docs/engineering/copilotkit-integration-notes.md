# CopilotKit Integration Notes

This note captures the CopilotKit integration lessons verified in this repo. It is general on purpose, but it records the compatibility details and implementation traps that were confirmed here so future agents do not have to rediscover them.

## Current Verified CopilotKit Version

Verified on: 2026-06-12

Dependency versions confirmed from `package.json` and `package-lock.json`:

- `@copilotkit/react-core`: declared `^1.60.0`, resolved `1.60.0`
- `@copilotkit/react-ui`: declared `^1.60.0`
- `@copilotkit/runtime`: declared `^1.60.0`, resolved `1.60.0`
- `@copilotkit/react-textarea`: declared `^1.60.0`

Verified API/import surface used by this project:

- `@copilotkit/react-core/v2`
- `@copilotkit/runtime/v2`
- `@copilotkit/react-ui`
- `@copilotkit/react-core`

Important distinction:

- The installed package semver is `1.60.0`.
- The project still uses `/v2` import paths for most runtime and hook APIs.
- Do not assume package major version and API surface version are the same thing.

Source files checked for this verification:

- `package.json`
- `package-lock.json`
- `src/components/assistant/copilot-provider.tsx`
- `src/components/assistant/assistant-panel.tsx`
- `src/components/assistant/assistant-route-context.tsx`
- `app/api/copilotkit/route.ts`
- `app/api/copilotkit/info/route.ts`
- `src/lib/assistant/tools/leads.ts`

Verified usage pattern in this repo:

- provider: `CopilotKit` from `@copilotkit/react-core/v2`
- runtime: `BuiltInAgent`, `CopilotRuntime`, `createCopilotRuntimeHandler` from `@copilotkit/runtime/v2`
- route context: `useAgentContext` from `@copilotkit/react-core/v2`
- tool rendering: `useRenderTool`, `useDefaultRenderTool`, `useHumanInTheLoop` from `@copilotkit/react-core/v2`
- popup UI: `CopilotPopup` from `@copilotkit/react-ui`
- suggestions hook: `useCopilotChatSuggestions` from `@copilotkit/react-core`

## Version Drift Rule

Before applying CopilotKit-specific implementation guidance, always check the installed CopilotKit package versions and import surface.

If any of these are true:

- installed CopilotKit packages are newer than the verified version recorded here
- imports no longer use the same `/v2` API surface
- CopilotKit v3+ packages or docs are detected
- package APIs or types do not match the examples or assumptions in this note
- runtime route or request shape differs from the pattern recorded here

then the agent must:

1. stop before implementation
2. perform a focused research pass against installed package types and official CopilotKit docs
3. update the current verified version section
4. update outdated integration guidance
5. only then continue implementation

Do not blindly apply v2-specific patterns to v3+ or any changed API surface.

## Core CopilotKit Integration Lessons

- Keep CopilotKit as the transport/runtime/UI layer, not the source of business policy.
- Keep business rules and permission checks in app-owned server code.
- Validate tool inputs and action permissions server-side.
- Keep mutative flows preview-first and human-approved unless the product has explicit safe automation rules.
- Keep route/page context useful but business-safe.
- Keep visible assistant UI free of raw IDs, hidden prompts, tool payloads, debug JSON, and secrets.

## Runtime Route Compatibility

### Main Runtime Route

- The main runtime route in this repo is `app/api/copilotkit/route.ts`.
- The provider uses `runtimeUrl="/api/copilotkit"` with `useSingleEndpoint`.
- The current runtime handler is created with `mode: "single-route"`.

### Runtime Metadata Route

- This repo also needed `app/api/copilotkit/info/route.ts`.
- That route improved popup/runtime registry behavior.
- Returning `mode: "sse"` there mattered. An invalid custom mode value caused runtime issues.
- In this repo, `agents.default.capabilities = {}` was needed for runtime metadata stability.
- Treat that as a verified local compatibility note, not a universal law for every CopilotKit version.

## Request-Shape And Envelope Lesson

- Do not guess the runtime request shape.
- Inspect the actual request envelope before writing guardrails.
- In this repo, the relevant data lived inside a CopilotKit GraphQL envelope.
- The safe pattern was to extract only the fields needed for validation:
  - thread id
  - messages
  - last user message content and id
  - visible scope context
- Over-validating the full payload shape was brittle and caused false blocking when unrelated payload structure drifted.
- If request shape is uncertain and the operation could be unsafe or costly, fail closed.

## Tool Rendering Lessons

- Use explicit renderers for known structured outputs.
- Keep `useDefaultRenderTool()` as the fallback.
- Do not semantically guess cards from arbitrary prose.
- Small explicit components are more reliable than broad generative guessing.

This repo’s compact rendering set worked well:

- lead card
- calendar or follow-up card
- summary/report/forecast card
- separate mutation preview card

Keep read-only cards read-only. Keep mutative actions on explicit preview/confirmation paths.

## Route Context Lessons

- Reuse existing route/page context instead of inventing a second assistant context system.
- A route-aware opener is useful when it stays compact.
- Visible scope labels should be business-safe.

Verified labels from this repo:

- `Console`
- `Calendar`
- `Settings`
- `Lead detail / Carlos Test`

Do not surface raw IDs or hidden internal context in visible UI.

## Public Demo Mode Lessons

- Preset-only or preset-first UX can be useful for portfolio demos and public share links.
- Client preset-only mode is UX only.
- Real enforcement must happen server-side before model calls.
- If preset-only mode exists, validate `presetId`, route or surface context, and entity IDs server-side.
- Server-side prompt expansion is safer than trusting client prompt text.
- Invalid requests should fail closed with a canned fallback.
- Demo restrictions are not production security.
- Do not claim production-grade abuse prevention unless real server-side rate limiting exists.

## Internal Tool And Production Rules

### Internal Tool Mode

- Free text may be acceptable.
- Server-side validation is still required for tool inputs and mutative actions.
- Human-in-the-loop is still recommended for risky mutations.
- Logging and audit trails are useful where the tool affects real workflow state.
- Do not imply permissions beyond the authenticated operator.

### Production Or Client-Facing Mode

- Auth is required.
- Tenant or workspace isolation is required.
- Authorization must happen server-side before every tool call or sensitive data access.
- Rate limiting, quotas, and abuse controls should be real and server-side.
- Important assistant actions need audit logs.
- Prompt and tool boundaries must not leak cross-tenant data.
- Demo preset-only guardrails are not a substitute for production authorization or abuse protection.

## Env And Config Rules

- Public UI env controls UI only.
- Server env controls enforcement.
- Secrets never belong in `NEXT_PUBLIC_*`.
- Public metadata can be env-driven, but it is not a secret boundary.
- `.env.example` should use placeholders only.
- Missing public metadata should omit optional UI or show neutral placeholders, not crash.

## Verification Checklist

Always include:

- package and API surface version check
- `npm run typecheck` if available
- full project check or build if available
- route or API direct probes for server-side guardrails if guardrails exist
- invalid request test
- invalid route, entity, or permission test
- valid request happy path
- browser check: popup opens without console errors
- browser check: tool rendering still works
- browser check: fallback rendering still works
- env-missing behavior
- no secrets in client bundle or docs

For production-oriented work also include:

- auth required test
- tenant isolation test
- authorization failure test
- rate limit or quota test if implemented
- audit logging test if implemented

## What Future Agents Should Not Rediscover

- Package semver and CopilotKit API surface version are not the same thing.
- The metadata route may matter even when the main runtime POST route already exists.
- Client-only guardrails are not real protection.
- CopilotKit cloud guardrail docs do not automatically apply to a self-hosted runtime path.
- Request parsing should target only the fields the app actually needs.
- Small explicit renderers are safer than semantic card guessing.
- A route-aware opener should improve context, not become a second application surface.
