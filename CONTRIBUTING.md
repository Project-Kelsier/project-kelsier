# Contributing

## Local Setup

This repo expects:

- Node `>=26.15.0 <27.0.0`
- The pnpm version pinned in [`package.json`](./package.json) `packageManager`
- Docker Desktop for local PostgreSQL development

Docker Desktop must be running before `pnpm dev`. The command starts and waits for local PostgreSQL, applies migrations, runs the idempotent seed, and then starts Vite. It refuses to prepare a hosted `DATABASE_URL`. Use `pnpm dev:app` only when the local database is already prepared and you intentionally want to start Vite directly.

The Node requirement and pnpm pin are declared in [`package.json`](./package.json).
[`.nvmrc`](./.nvmrc) pins Node 26.15.1 LTS, the tested baseline used by local version managers and CI. `package.json` requires `>=26.15.0 <27.0.0` to include the [December Node security fixes](https://nodejs.org/en/blog/release/v26.15.0/). Upgrade older Node 26 installations before running repository tooling. Node is the development/CI runtime, while deployed Workers use Cloudflare's runtime.

Node 26 no longer bundles Corepack. Install the reviewed Corepack release and enable pnpm before installing project dependencies:

```bash
npm install --global corepack@0.37.0
corepack enable pnpm
pnpm --version
```

Run the version check from the repository so Corepack selects the `packageManager` pin. If a Windows Node upgrade leaves `pnpm` pointing at a removed `corepack/dist/pnpm.js`, inspect `Get-Command pnpm -All` and `Get-Command corepack -All`. Regenerate the stale shims with `corepack enable pnpm --install-directory "<directory containing the stale pnpm launcher>"`; a protected installation directory may require an elevated terminal. Do not disable engine or integrity checks to work around launcher failures. CI installs pnpm with `pnpm/action-setup` and does not depend on bundled Corepack.

Copy [`.env.example`](./.env.example) to `.env` before running database commands. The local default uses Docker PostgreSQL on `localhost:55432`; do not point `.env` at Neon for daily development, seed testing, or destructive resets.

```bash
pnpm install
pnpm cf-typegen
pnpm dev
```

## Before Opening A PR

Run the same validation checks CI runs. Prepare the seeded local database and matching Playwright browsers first, as described in [Testing Notes](#testing-notes):

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm audit signatures
pnpm audit --audit-level moderate
pnpm rebuild
pnpm version:check
pnpm check
pnpm typecheck
pnpm test
pnpm coverage
pnpm build
pnpm worker:check
pnpm test:e2e
pnpm test:transport
pnpm test:worker-body
```

Release-relevant changes must update both [`package.json`](./package.json) `version` and [`CHANGELOG.md`](./CHANGELOG.md). See [`VERSIONING.md`](./VERSIONING.md) for the policy CI enforces.

If you want the shorter local baseline first, start with:

```bash
pnpm check
pnpm typecheck
pnpm test
pnpm build
```

## Testing Notes

- Unit tests use Vitest with [`vitest.config.ts`](./vitest.config.ts).
- Keep Vitest and `@vitest/coverage-v8` on the same exact version. Vitest 5 uses jsdom-owned browser storage without `--no-experimental-webstorage`; preserve the storage ownership and cross-file isolation tests. Its default mock-history clearing means assertions should establish mock calls within the test or `beforeEach`, rather than depend on earlier tests or `beforeAll` calls.
- Real PostgreSQL integrity tests require `RUN_DB_TESTS=true` and the local database; the dedicated CI database job runs them after migration and two seed passes. See [`AGENTS.md`](./AGENTS.md#query-helper-tests).
- E2E tests use Playwright with [`playwright.config.ts`](./playwright.config.ts).
- Import browser `test` and `expect` from [`e2e/fixtures.ts`](./e2e/fixtures.ts). Unexpected console errors, uncaught page errors and hydration warnings fail the test; captured diagnostics are attached to its result. Intentional aborted RPCs, blocked scripts and 404 navigation use a scoped `browserErrors.expectFailure` step that requires the declared failure to occur. Hydration and uncaught errors remain forbidden inside that step. Loader recovery may re-log the existing caught error during Retry; the step permits only its known diagnostics and rejects any second failed RPC. Do not suppress errors globally.
- `pnpm test:worker-body` verifies streamed request rejection across a local service binding on both installed Miniflare paths, with an unread-body case and consuming control across repeated processes. CI runs it before browser tests; it uses no database or hosted Worker.
- After building with `pnpm build`, run `pnpm test:transport` to verify unexpected database errors through the production RPC transport. This separate Chromium test requires a seeded local `kelsier_dev` database (`DATABASE_URL`, defaulting to `localhost:55432`) and an available loopback port 4191. It captures and aborts a creation request, then replays it against its own preview with an unreachable local database; no attempt is created. Hosted database URLs are refused. CI runs it after build and database preparation.
- Review UI through the running app with `pnpm dev`. Keep component behavior covered by Vitest and user journeys covered by Playwright.
- Playwright starts Vite directly instead of `pnpm dev` so the dev server shuts down cleanly on Windows.
- Before browser tests, start Docker PostgreSQL and apply migrations and seed data (`docker compose up -d`, `pnpm db:migrate`, `pnpm db:seed`) with the documented local database configuration. Direct Vite startup does not prepare the database. Install matching browser binaries with `pnpm exec playwright install chromium firefox webkit` after a Playwright upgrade.
- The shared browser fixture adds distinct reserved `192.0.2.x` client addresses through `CF-Connecting-IP` only for the local app origin, keeping creation-rate buckets separate without causing CORS errors on external fonts. Use `localClient.setIp()` for isolated scenarios and `route.fallback()` in request interceptors that forward traffic. Do not set the edge header globally. Rate limits remain active; this does not establish hosted edge behavior.
- Concurrent repeats within one browser project still share that project's IP. Do not use parallel `--repeat-each` runs of the deliberate rate-limit exhaustion case as independent tests of a fresh bucket. Repeat it in separate server runs or wait for the bucket window; keep the real limits and status assertions intact.
- The rate-limit exhaustion test attaches `rate-limit-diagnostics` on success or failure, recording request timing, status, selected response headers, the reserved test IP and known error categories. Client timestamps estimate minute windows; they do not establish the server's exact admission time. Keep cookies, capabilities and raw RPC payloads out of this attachment, and preserve original sanitized diagnostics before any separate rerun.
- Miniflare's local rate-limit windows reset at wall-clock period boundaries. A December 28 trace showed the creation burst crossing a minute reset, explaining that case's 409 instead of the asserted 429. Before creation, the test now waits only when fewer than 15 seconds remain in the window, then asserts the burst stays within that window. Its original request counts, 409/429 and response-header assertions, deletion checks and timeout remain unchanged. The diagnostic attachment includes this clock coordination. System standby or an unusually slow burst can still violate the precondition; preserve the failure evidence rather than adding retries, increasing timeouts or relaxing assertions.
- Both browser suites disable traces by default. CI uploads only the two run/attempt-specific failures.json files for seven days. The reporter selects browser, source line, outcome, duration and numeric rate-limit timing/status fields. Raw Playwright output stays outside the upload. For local diagnosis, pass a fresh `--output .wrangler/<unique-run>` directory before each separate run. A passing rerun does not explain the original failure.
- Database migrations are generated by Drizzle. For schema changes, run `pnpm db:generate`, review the generated SQL under [`drizzle/migrations`](./drizzle/migrations), then validate locally with `pnpm db:migrate` and `pnpm db:seed`.
- Dev/build and `pnpm cf-typegen` generate `.cloudflare/types/index.d.ts` from `cloudflare.config.ts`. Commit the generated diff after binding, compatibility or Cloudflare tooling changes. Builds live in ignored `.cloudflare/output/v1`; `pnpm worker:check` validates a built artifact offline without deploying.
- pnpm dependency build-script approvals and install policy live in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml). The workspace enforces approved builds and engines, a strict 24-hour release-age gate, fail-closed publication metadata, trust-downgrade rejection, and transitive exotic-source blocking.

## Formatting And Linting

- Biome is the formatter and linter for this repo.
- Run `pnpm format` to apply formatting changes.
- Run `pnpm check` to run Biome checks without writing changes.
- Tailwind CSS v4 directives are enabled in [`biome.json`](./biome.json), so keep that config in place unless the styling stack changes.

## Generated Files

- [`src/routeTree.gen.ts`](./src/routeTree.gen.ts) is generated by TanStack Router during the normal development and build workflows.
- [`.cloudflare/types/index.d.ts`](./.cloudflare/types/index.d.ts) is generated by Cloudflare tooling.
- [`drizzle/migrations`](./drizzle/migrations) is generated by Drizzle from schema changes and should be reviewed, not hand-authored casually.
- Do not hand-edit generated route tree output.

Generated files that should usually be committed:

- [`src/routeTree.gen.ts`](./src/routeTree.gen.ts)
- [`drizzle/migrations/*.sql`](./drizzle/migrations)
- [`drizzle/migrations/meta/*.json`](./drizzle/migrations/meta)
- [`.cloudflare/types/index.d.ts`](./.cloudflare/types/index.d.ts)
- [`pnpm-lock.yaml`](./pnpm-lock.yaml)

Local generated output that should not be committed includes `.claude/`, `.env`, `node_modules/`, `.pnpm-store/`, `dist/`, `.output/`, `.wrangler/`, `.cloudflare/output/`, `.cloudflare/state/`, `.tanstack/`, `coverage/`, `playwright-report/`, and `test-results/`. Only `.cloudflare/types/index.d.ts` is tracked inside `.cloudflare/`.

Keep PR-specific plans, review reports, and speed comparisons untracked under `.wrangler/` or the ignored `docs/pr-*.md` pattern. Put lasting contributor guidance in the tracked documentation instead.

The existing `.wrangler/` evidence archive is retained during the current stack refresh even though Wrangler is no longer a dependency. Moving it to a tool-neutral local directory is deferred until this work is finished; do not move or delete historical evidence as part of the Cloudflare migration. `.cloudflare/` is reserved for generated Cloudflare files.

## Secrets

Never commit real credentials, tokens, Neon connection strings, Cloudflare secrets, R2 keys, npm tokens, or hosted database URLs.

Use [`.env.example`](./.env.example) for variable names and safe local defaults only. Use `.env` for local untracked values. Hosted secrets belong in the relevant platform secret manager, such as GitHub environments, Cloudflare settings, or the hosting provider secret store.

Before sharing logs, PR descriptions, screenshots, or generated docs, redact `DATABASE_URL`, `DATABASE_URL_POOLED`, R2 keys, Cloudflare tokens, Neon connection strings, and any access token.

## Deployment Notes

- Cloudflare Workers configuration lives in [`cloudflare.config.ts`](./cloudflare.config.ts). Keep account-specific Hyperdrives and staging-only cron intact; see [hosted operations](./docs/staging-operations.md).
- `pnpm preview` is the closest local deployment check before publishing to Cloudflare.
- After a build, `pnpm worker:check` validates the recorded artifact with an offline `cf deploy --prebuilt --dry-run`; it does not publish or call hosted APIs.
- `pnpm run deploy` builds and deploys staging through `cf` using the explicit `mindphreak` profile; `pnpm run deploy:dummy-production` selects `curiousphreak`. Both verify the named artifact and refuse automatic provisioning. Dummy deployment requires the [schedule gate](./docs/staging-operations.md#dummy-production-schedule-gate). Use `run`: bare `pnpm deploy` invokes pnpm's workspace-packaging command. Deployment and authentication require separate explicit authorization; follow the [hosted runbook](./docs/staging-operations.md#deploying-the-same-build-to-both-accounts).
- Mindphreak is staging and curiousphreak is dummy production. They temporarily share Neon, with staging alone running scheduled cleanup. Use the [account-specific deployment procedure](./docs/staging-operations.md#hosted-targets); do not deploy staging's Hyperdrive binding or cron unchanged to the second account. Public launch remains on hold.

## PR Guidance

- Prefer small PRs with a single focused change.
- Release-relevant PRs must update both [`package.json`](./package.json) version and [`CHANGELOG.md`](./CHANGELOG.md). CI enforces this with `pnpm version:check`.
- Maintainers can request an on-demand, review-only Claude pass by mentioning `@claude` in a pull request comment or review. Claude is not an automatic or required approver.
- Claude can inspect source and existing CI results and post findings, but cannot run repository commands or edit code through its review tools. Run the local checklist and CI separately. Forked PRs are explicitly refused by the review action, including PR conversation mentions; maintainers must review them through another approved workflow. See the [review security controls](./docs/security-hardening.md#review-assistant).
- If you touch routing, add or update at least one relevant test.
- If you change shared tooling or config, update [`README.md`](./README.md) and this file when the workflow changes.
- If you change dependencies, package-manager config, or CI install behavior, also review [`docs/security-hardening.md`](./docs/security-hardening.md).
