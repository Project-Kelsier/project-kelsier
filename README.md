# Project Kelsier

Open-source exploration of cognition, communication patterns, and human-centered collaboration.

[Staging](https://project-kelsier.mindphreak.workers.dev/) | [Assessment MVP](./docs/assessment-mvp.md) | [Staging Operations](./docs/staging-operations.md) | [Security Notes](./docs/security-hardening.md) | [Versioning](./VERSIONING.md)

Public launch is on hold. Mindphreak hosts staging; curiousphreak hosts dummy production. Both are pre-launch verification environments and temporarily share one Neon database. See [hosted targets and cleanup ownership](./docs/staging-operations.md#hosted-targets). The seeded questionnaire and results are demonstration content.

Built with TanStack Start, React, Vite, Biome, Vitest, Playwright, GitHub Actions CI, and Cloudflare Workers-ready deployment.

Current app version: see [`package.json`](./package.json) or run `pnpm version:show`.

## Environment

Copy [`.env.example`](./.env.example) to `.env` for local development. The default database URL points at the Docker Compose PostgreSQL service on `localhost:55432`; use Neon connection strings only when intentionally working against hosted staging or production databases.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for generated-file and secret-handling rules before opening a PR.

## Commands

For the database-backed application, start Docker Desktop and run `pnpm dev`. The command starts local PostgreSQL, waits for it to become healthy, applies migrations, runs the idempotent seed, and then starts Vite. It refuses to automate this setup when `DATABASE_URL` points at a hosted database.

```bash
pnpm install
pnpm dev
pnpm dev:app
pnpm check
pnpm typecheck
pnpm test
pnpm coverage
pnpm build
pnpm preview
pnpm cf-typegen
pnpm worker:check
pnpm run deploy
pnpm test:e2e
pnpm test:transport
pnpm test:worker-body
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm version:show
```

Daily local startup:

```bash
pnpm dev
```

Use `pnpm dev:app` only when the local database is already prepared and you intentionally want to start Vite without the database checks.

## Local Database Setup

Local PostgreSQL runs through Docker Compose for daily development, migration checks, seed testing, and destructive resets. Neon remains the hosted database target for staging and production.

Prerequisite: Docker Desktop must be running. If `pnpm dev` reports that Docker is unavailable, start Docker Desktop, wait until it is ready, and retry the command.

The local container exposes PostgreSQL on `localhost:55432` to avoid common Windows port reservations around `5432`.

```bash
# Start local PostgreSQL
docker compose up -d

# Stop local PostgreSQL
docker compose down

# Fully reset local PostgreSQL data
docker compose down -v

# Check running containers
docker ps

# Connect with psql inside the container
docker exec -it kelsier-postgres psql -U kelsier -d kelsier_dev

# Generate, apply, and seed the local database
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

## Tooling Notes

- Cloudflare Workers deployment is configured through [`cloudflare.config.ts`](./cloudflare.config.ts), the Vite plugin v2 and project-local `cf` CLI. [`src/worker.ts`](./src/worker.ts) delegates HTTP requests to TanStack Start and runs staging's daily expired-assessment cleanup. Hosted account modes and deployment approval gates are documented in [hosted operations](./docs/staging-operations.md).
- Node `>=26.15.0 <27.0.0` is required by [`package.json`](./package.json) for the December 2026 security fixes. [`.nvmrc`](./.nvmrc) pins the tested Node 26.15.1 LTS baseline; CI reads that same pin. Node is used for local tooling and CI; deployed Workers run on Cloudflare's runtime.
- Node 26 does not bundle Corepack. See [local package-manager setup](./CONTRIBUTING.md#local-setup) to install Corepack and enable the repository's pinned pnpm version, including recovery from stale Windows launchers after a Node upgrade.
- Use the pnpm version pinned in [`package.json`](./package.json) `packageManager`. Settings and build-script approvals are declared in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml). Installs enforce approved builds and engines, a strict 24-hour release-age gate, fail-closed publication metadata, trust-downgrade rejection, and transitive exotic-source blocking.
- [`.cloudflare/types/index.d.ts`](./.cloudflare/types/index.d.ts) contains generated binding/runtime types. Dev/build and `pnpm cf-typegen` regenerate it; review and commit changes after bindings, compatibility settings or Cloudflare tooling updates.
- Cloudflare builds generate private server source maps and enable diagnostic upload. Keep them outside public assets and inspect them before deployment; see [hosted operations](./docs/staging-operations.md).
- Vitest uses [`vitest.config.ts`](./vitest.config.ts) instead of sharing [`vite.config.ts`](./vite.config.ts). This avoids the full TanStack Start and Cloudflare runtime plugin stack keeping the unit test process open.
- Vitest 5 and its coverage provider are pinned to the same version. jsdom owns browser storage on Node 26 without the former Web Storage flag; regression tests verify ownership and cross-file isolation.
- Review UI through the running app with `pnpm dev`; Vitest and Playwright cover component behavior and browser journeys.
- Playwright starts Vite directly in [`playwright.config.ts`](./playwright.config.ts) instead of using `pnpm dev`. This is a Windows-friendly workaround so the dev server shuts down cleanly after E2E runs.
- Prepare local PostgreSQL before running browser tests. Each browser project simulates a separate client IP to avoid sharing a creation-rate bucket; the real rate limits remain enabled. See [testing notes](./CONTRIBUTING.md#testing-notes).
- Biome has Tailwind CSS directive parsing enabled in [`biome.json`](./biome.json) for Tailwind v4 syntax such as `@theme` in [`src/styles.css`](./src/styles.css).
- [`src/routeTree.gen.ts`](./src/routeTree.gen.ts) is generated by TanStack Router, excluded from manual editing and linting, and committed because the application imports it at runtime.
- Versioning uses [`package.json`](./package.json) as the source of truth. See [`VERSIONING.md`](./VERSIONING.md) and [`CHANGELOG.md`](./CHANGELOG.md).

## Cloudflare Workers

This repo is configured for Cloudflare Workers rather than static-only hosting.

The tracked Cloudflare configuration selects staging by default. The explicit `dummy-production` mode selects its own account-specific Hyperdrive binding and omits cleanup cron; follow [the two-account deployment procedure](./docs/staging-operations.md#deploying-the-same-build-to-both-accounts). Start with local validation:

```bash
pnpm install
pnpm cf-typegen
pnpm preview
pnpm worker:check
```

For an authorized deployment, use the account-specific commands in the runbook. The `cf` CLI has no `--keep-vars` flag; configuration supplies variable/secret retention metadata through an experimental hook. Offline checks verify that metadata, but actual hosted preservation requires separately authorized staging verification before dummy-production promotion. The [latest recorded hosted checkpoint](./docs/staging-operations.md#november-22-deployment-checkpoint) verifies 0.4.14 on both accounts on November 22; a local runtime or repository change does not update those deployments.

If you add Cloudflare bindings later, update [`cloudflare.config.ts`](./cloudflare.config.ts) and rerun `pnpm cf-typegen`. After building, `pnpm worker:check` validates the recorded build mode/account with an offline `cf` dry run. Build artifacts live under `.cloudflare/output/v1`; building or merging does not authorize deployment.

## CI

GitHub Actions runs the baseline checks on pushes to `main` and on pull requests:

- `pnpm install --frozen-lockfile --ignore-scripts`
- `pnpm audit signatures`
- `pnpm audit --audit-level moderate`
- `pnpm rebuild`
- `pnpm version:check` on pull requests
- `pnpm check`
- `pnpm typecheck`
- `pnpm test`
- `pnpm coverage`
- `pnpm build`
- `pnpm worker:check`
- `pnpm test:worker-body` for streamed request rejection through both installed Miniflare paths
- `pnpm test:e2e`
- `pnpm test:transport` against the built preview after local database preparation

Browser tests use the shared [Playwright fixtures](./e2e/fixtures.ts) to fail on unexpected console errors, uncaught exceptions and hydration warnings. Intentional failure tests declare narrow, verified expectations; server and database diagnostics remain visible.

CodeRabbit supplies automatic pull request review. Maintainers can request a separate, review-only Claude pass by mentioning `@claude` in a pull request comment or review; Claude is not an automatic or required approver.

The separate database job applies migrations, seeds twice, and runs `src/db/assessmentIntegrity.test.ts` with `RUN_DB_TESTS=true`. Both jobs use the same pinned PostgreSQL image digest and disable persisted checkout credentials.
