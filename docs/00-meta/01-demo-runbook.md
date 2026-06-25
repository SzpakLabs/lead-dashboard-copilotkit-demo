# Demo Runbook

Use this runbook for the live public demo first. Keep the local development path for developer setup and reseeding only.

## Public Demo

Primary share URL:

https://lead-dashboard-rosy.vercel.app/

Settings hub highlights:

- `/settings?section=workspace` keeps demo-safe workspace defaults in browser-local storage only.
- `/settings?section=sources` keeps source labels editable but frames them as workflow metadata, not proof of live integrations.
- `/settings?section=help` and `/settings?section=about` are read-only portfolio context, not editable admin content.

Terminology:

- Public demo / live demo: the hosted portfolio deployment above
- Local development path: developer-only setup on `localhost`
- Self-hosted demo / standalone hosted demo: controlled hosted deployment, not production SaaS
- Production SaaS: out of scope for this portfolio demo

## Local Development Reset

These commands target the `software-services-demo` workspace only for local development.

```sh
npm run db:migrate
npm run db:reset-demo
npm run dev
```

`npm run db:seed` is also scoped to the same demo workspace and recreates the curated seed data.

## Required Environment

Required for the base local development path:

```sh
DATABASE_URL="postgres://postgres:postgres@127.0.0.1:5432/lead_dashboard"
```

Optional assistant configuration:

```sh
LEAD_ASSISTANT_ENABLED="false"
COPILOTKIT_MODEL="openai/gpt-5.4-mini"
OPENAI_API_KEY=""
COPILOTKIT_PROVIDER_API_KEY=""
COPILOTKIT_TELEMETRY_DISABLED="true"
```

Assistant-off behavior is the default safe path. Assistant entry points stay hidden unless `LEAD_ASSISTANT_ENABLED=true` and a provider key is available. For the default OpenAI model, set `OPENAI_API_KEY`. For another provider, use `COPILOTKIT_PROVIDER_API_KEY`.

## Assistant States

- Disabled: `LEAD_ASSISTANT_ENABLED=false` or no provider key. The app should still run cleanly on `/`, `/calendar`, and `/settings` without assistant entry points.
- Preset-only public demo mode: `LEAD_ASSISTANT_ENABLED=true` plus a valid provider key, with `DEMO_ASSISTANT_PRESET_ONLY=true` and `NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY=true`. The chat bubble opens a route-aware prompt deck, free text is disabled in the UI, and invalid direct assistant requests are short-circuited with a canned fallback before model calls.
- Configured free-text mode: `LEAD_ASSISTANT_ENABLED=true` plus a valid provider key, with preset-only flags left unset or `false`. Assistant surfaces should appear and support read-only reports or forecasts along with preview-first mutations.

## Deployment Variants

Use separate Vercel deployments or projects for the two public-share modes.

- Upwork review build: set `NEXT_PUBLIC_UPWORK_SAFE_MODE=true`, `DEMO_ASSISTANT_PRESET_ONLY=true`, and `NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY=true`. Leave direct-contact metadata such as `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_LINKEDIN_URL`, and `NEXT_PUBLIC_WEBSITE_URL` empty unless Upwork policy allows the specific context.
- General portfolio build: set `NEXT_PUBLIC_UPWORK_SAFE_MODE=false`. Contact metadata can be configured, and free chat can be enabled only after assistant runtime credentials and smoke checks pass.
- Assistant readiness: do not treat either deployment as assistant-ready until the bubble open/close flow, compact/sidebar/fullscreen modes, preset-only behavior, and `/api/copilotkit` response path are smoke-checked on that deployment.

Current public variant URLs:

- General portfolio: `https://lead-dashboard-portfolio.vercel.app/`
- Upwork-safe review: `https://lead-dashboard-upwork.vercel.app/`

Deploy both variants from the repo root:

```sh
bun run deploy:variants
```

Deploy one variant:

```sh
bun run deploy:portfolio
bun run deploy:upwork
```

The deploy script uses Vercel per-deployment `--build-env` and `--env` overrides, then aliases the deployments to the public variant URLs above. The linked Vercel project currently has SSO deployment protection disabled so these variant URLs are publicly reachable for review.

## Demo Assets

Install the Chromium browser cache once on a fresh machine:

```sh
bun run capture:install-browsers
```

Capture screenshots and a short desktop tour video:

```sh
bun run capture:assets -- --base-url https://lead-dashboard-portfolio.vercel.app --video
```

Artifacts are written under `.tmp/demo-assets/<timestamp>/` by default. The capture script covers Console, Calendar month/week, Settings Workspace/Sources/Help/About, search overlay, lead preview, New intake, desktop screenshots, mobile screenshots, and an optional desktop `.webm` tour.

## Public Smoke Check

Use the live public demo for share-readiness checks:

```sh
curl -I https://lead-dashboard-portfolio.vercel.app/
curl -I https://lead-dashboard-portfolio.vercel.app/calendar
curl -I https://lead-dashboard-portfolio.vercel.app/settings
curl -I https://lead-dashboard-upwork.vercel.app/
curl -I https://lead-dashboard-upwork.vercel.app/calendar
curl -I https://lead-dashboard-upwork.vercel.app/settings
```

Expected public smoke result: each route returns an HTTP success response and no secrets or private env values are exposed in the UI or docs.

## Local Development Smoke Check

```sh
npm run check
npm run build
curl -I http://localhost:3000/
curl -I http://localhost:3000/calendar
curl -I http://localhost:3000/favicon.ico
```

Expected local development smoke result: each route returns an HTTP success response and the console opens on `/`.

## Intake Story

For the demo, `New intake` opens a manual, source-labeled intake flow titled `Create draft lead`.

- The user pastes a call note, chat, or transcript.
- The user labels the source and input type.
- The app creates a draft lead for human review.
- Do not present the source dropdown as proof of real LinkedIn, WhatsApp, or phone integrations.

## Presenter Checklist

- Open `https://lead-dashboard-rosy.vercel.app/`.
- Confirm `/calendar` and `/settings` load from the live demo.
- Open `/settings` and show that Workspace, Sources, Help, and About live in one shared shell.
- Click `New intake`.
- Confirm the `Create draft lead` flow opens with source and input type controls.
- Paste a Test-safe inbound request and create a draft lead.
- Confirm the app shows a clear enough non-broken post-submit result.
- Decide whether the demo is assistant-off or assistant-configured before presenting.
- If the assistant is in preset-only public demo mode, say that the prompt chips are intentional guardrails for a public share build rather than production abuse prevention.
- If assistant-off, state that reports and forecasts are optional surfaces and the core workflow does not depend on them.
- Use the local development reset commands only when you need to reproduce or reseed the app locally.
