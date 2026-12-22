# cheongyak-alert

A PWA that checks Korean housing subscription (청약) notices every day and pushes the ones matching a user's saved conditions (region, housing type, district). No login.

## Behavioral guidelines

1. **Think before coding**: state assumptions first. If there are several interpretations, ask instead of picking one. Say so when a simpler approach exists
2. **Simplicity first**: build only what was asked. No abstractions for single-use code. If 200 lines could be 50, rewrite it
3. **Surgical changes**: do not touch unrelated code, comments or formatting. Only clean up imports your own change made unused
4. **Goal-driven**: decide how each task will be verified before starting (`1. [step] -> verify: [check]`) and loop until it passes

## Stack

- Node 24 · pnpm · TypeScript 5 · Next.js 16 App Router (deployed on Vercel, Vercel Cron)
- Client: TanStack Query v5 + Zustand · Tailwind 4 + tailwind-variants (`tv`) · axios (only through the client in `shared/api`)
- Server: Next Route Handlers · Prisma 7 (**pinned to exactly 7.10.1**, same for `prisma`, `@prisma/client`, `@prisma/adapter-pg`) + Postgres (Neon) · web-push
- Validation: zod (external API responses, request bodies, environment variables)
- **Ask before adding a new dependency**

## Architecture: FSD

```
app → widgets → features → entities → shared
```

- A layer may import only from layers below it. `pnpm lint:fsd` (steiger) must report no problems
- Import other slices and shared segments through their `index.ts` (`shared/ui` and `shared/lib` allow per-file imports)
- Server-only code lives in `<slice>/server.ts` and is imported only from the `app` layer (Route Handlers, Server Components)
- `entities/{domain}/api/{domain}.api.ts`: GET fetch functions (never exported from `index.ts`)
- `entities/{domain}/api/{domain}.queries.ts`: Query Factory `{domain}Queries` (`all()` is the first key)
- `features/{action}/api/{action}.api.ts` + `{action}.mutations.ts`: writes. Invalidate related queries on success
- Reads call `useQuery(domainQueries.x())` directly in the component (no read-hook wrappers)
- Server Components by default. `'use client'` only on leaf components that need state, events or browser APIs

## Server rules

- **Config is validated at boot**: every environment variable is declared in one zod schema in `shared/lib/server/env.ts`. A missing or malformed variable stops the server; secrets have no defaults. Errors name the variable, never print its value
- **Rules are pure functions**: date math, filtering and "new notice" checks live in `{domain}.rules.ts` style modules with unit tests. They never call `new Date()`; the current time is passed in
- **"A day" means Asia/Seoul**. Ranges use `>=` and `<`
- **Never pass external responses through**: 청약홈 responses are validated with zod, then a mapper builds a new object literal for the UI type (no spreading the raw row, no `as` casts)
- **Errors come from a catalog**: `{domain}.errors.ts` with `{ code, status, message }`. `message` is the Korean sentence the user sees. Error responses are `{ code, message }`; success returns the DTO directly (no envelope)
- **Wrap external integrations**: the 청약홈 API and push sending sit behind one function each; other code never calls the SDK directly
- **A failed send never fails the action that triggered it**. Expired subscriptions (404/410) are deleted
- **Cron jobs are idempotent**: the same notice is never sent to the same device twice (decided by the delivery log, written before sending)
- **Logging** goes through `shared/lib/server/log` only, never `console.*`. Log ids and counts; never subscription endpoints or keys
- **No raw SQL** (`$queryRawUnsafe` / `$executeRawUnsafe`). Migrations are committed and never edited after being applied
- One home for each kind of thing: env vars (schema), errors (catalog), region and housing-type codes (`entities/notice/model`), date boundaries (`shared/lib/date`)

## Client rules

- Never import Radix directly (wrap it in `shared/ui`). No `cva`; use `tv`
- Never hard-code a `queryKey` (only in the Query Factory)
- No `as never / as any / as unknown / @ts-ignore`
- Arbitrary lengths use `rem` (`w-[13.5rem]`); prefer Tailwind tokens when one exists. No `px`
- Prefer arrow functions (`const fn = () => {}`)
- Check `shared/ui` before building new UI; if missing, add it there with `tv` variants
- Comments explain why. Mark deliberate simplifications with `// 단순화: ...`, naming the limit and when to change it
- **No emojis** anywhere (code, comments, commits, issues, PRs, docs)

## Tests

| Layer | Tool                                           | What                                                                                                           |
| ----- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Unit  | `node:test` · `src/**/*.test.ts` · `pnpm test` | Rules, calculations, response mapping. Files under test are imported by relative path with the `.ts` extension |

- A regression test proves itself: revert the fix, watch it fail, restore it. Say so in the commit body
- Test fixtures for external APIs come from real responses once they are available

## Commands

```
pnpm dev · pnpm build · pnpm type-check · pnpm lint · pnpm lint:fsd · pnpm test · pnpm format
```

type-check, lint, lint:fsd, test and build must all pass before a PR.

## Git

- Commit: `<type>(<scope>): <summary> (#<issue>)`, written in Korean ending in `~함` / `~하게 함` / a noun. Put a space between a code name and a particle (`` `noticeQueries` 가 ``)
- type: feat · fix · refactor · perf · test · docs · chore. scope: the domain (`notice`, `subscription`, `push`, `cron`, `setup`)
- Larger commits add a `-` bullet body (what and why). A fix body goes cause → change → how it was checked, with numbers
- Add files by path, never `git add .`
- Flow: issue (`.github/ISSUE_TEMPLATE`) → branch `<type>/<kebab-description>-<issue>` from `dev` → PR to `dev` (`Closes #n`, `.github/pull_request_template.md`) → merge after checks pass
- Never commit directly to `dev` or `main`. `main` only receives release PRs from `dev` (`chore/release-main-YYYYMMDD`)

## Out of scope (and why)

| Not used                                               | Why                                                                                                                         |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Separate API server (NestJS), Redis/BullMQ, websockets | The server only relays notices, stores subscriptions and sends once or twice a day. Route Handlers + Vercel Cron are enough |
| Login, JWT, roles                                      | Subscriptions are per device, identified by the push endpoint the browser creates                                           |
| OpenAPI spec and generated client                      | Client and server share one repo and their types directly                                                                   |
| Component tests, E2E                                   | Added per screen when needed                                                                                                |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
