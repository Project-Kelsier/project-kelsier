# AGENTS.md

## Purpose

This file gives human contributors and coding agents a shared operating guide for this repository. It is intentionally more specific than a generic contribution guide: it explains how the app is structured today, which parts are generated or tool-owned, and how to extend the codebase without creating avoidable cleanup work later.

In an open source context, this file exists to reduce contributor guesswork and maintainer review overhead. Use it when planning or implementing changes in this repo. If a change affects workflow, architecture, or conventions, update this file in the same PR.

## Open Source Expectations

This repo should be easy for a new contributor to understand without private context. Changes should optimize for:

- Clear intent: contributors should be able to tell why a pattern exists.
- Low surprise: docs, scripts, CI, and code structure should agree with each other.
- Reviewability: changes should be scoped so maintainers can validate them quickly.
- Maintainability: avoid introducing abstractions or dependencies before they are needed.
- Respect for contributor time: required checks and expectations should be explicit.
- Respect for maintainer time: PRs should not create avoidable cleanup, hidden regressions, or undocumented conventions.

`README.md` explains the project, `CONTRIBUTING.md` explains contribution workflow, and this `AGENTS.md` explains how to operate safely inside the codebase.

## Repo Snapshot

- Framework: TanStack Start with React 19, Vite, and TanStack Router.
- Deployment target: Cloudflare Workers via the Cloudflare Vite plugin v2 and project-local `cf` CLI.
- Styling: Tailwind CSS v4, global baseline CSS in [`src/styles.css`](src/styles.css), and Kelsier-specific authored CSS in [`src/styles/kelsier.css`](src/styles/kelsier.css).
- Database: Drizzle ORM with PostgreSQL. Local development uses Docker Compose PostgreSQL on `localhost:55432`; Neon remains the hosted staging/production database target.
- Testing: Vitest for unit tests and Playwright for end-to-end coverage. Review UI through the running app.
- Quality gate: Biome for formatting, linting, and import organization.
- Package manager: `pnpm`
- Runtime support: Node `>=26.15.0 <27.0.0`; `.nvmrc` and CI pin the tested Node 26.15.1 LTS baseline. The minimum includes the December 2026 security fixes. Cloudflare Workers use the platform runtime.
- Node version hint: [`.nvmrc`](.nvmrc)
- Version source of truth: [`package.json`](package.json)

Current app shape is intentionally small:

- One root shell in [`src/routes/__root.tsx`](src/routes/__root.tsx)
- Route files in [`src/routes/index.tsx`](src/routes/index.tsx), [`src/routes/privacy.tsx`](src/routes/privacy.tsx), and [`src/routes/terms.tsx`](src/routes/terms.tsx)
- Kelsier page composition in [`src/components/kelsier/KelsierPage.tsx`](src/components/kelsier/KelsierPage.tsx)
- Reusable Kelsier shell components in [`src/components/kelsier/KelsierHeader.tsx`](src/components/kelsier/KelsierHeader.tsx) and [`src/components/kelsier/KelsierFooter.tsx`](src/components/kelsier/KelsierFooter.tsx)
- Drizzle schema modules in [`src/db/schema`](src/db/schema), including explicit relations in [`src/db/schema/relations.ts`](src/db/schema/relations.ts)
- Thin database service helpers in [`src/services`](src/services)
- Local seed data in [`scripts/seed.ts`](scripts/seed.ts)
- Global CSS baseline in [`src/styles.css`](src/styles.css) and Kelsier visual styles in [`src/styles/kelsier.css`](src/styles/kelsier.css)

This guide assumes the repo will grow from that starting point, so several sections below define conventions for scale before they are strictly required.

## Source Of Truth

When instructions disagree, use this order of precedence:

1. Explicit user request
2. This `AGENTS.md`
3. [`README.md`](README.md)
4. [`CONTRIBUTING.md`](CONTRIBUTING.md)
5. Existing local code patterns

If the codebase and this file disagree, prefer preserving the working code and update this file as part of the change.

## Core Principles

- Keep changes focused. Prefer small, reviewable PRs over broad refactors.
- Preserve the starter’s working toolchain. This repo already has a stable local and CI loop; avoid unnecessary config churn.
- Extend by composition, not duplication. Pull repeated UI into small shared components once duplication is real.
- Respect generated files and tool-owned outputs.
- Favor accessibility and responsive behavior by default.
- Keep the visual language intentional. This project is not aiming for generic placeholder UI.
- Prefer conventions that a first-time open source contributor can follow without tribal knowledge.

## Directory Intent

Use the current layout as the baseline and expand it with these responsibilities:

- [`src/routes`](src/routes): Route files and route-owned page composition.
- [`src/components`](src/components): Reusable presentational components shared by multiple routes or sections.
- [`src/styles.css`](src/styles.css): Tailwind imports, global font theme, and document-level baseline styles.
- [`src/styles/kelsier.css`](src/styles/kelsier.css): Kelsier design tokens, page layout, animations, and route-specific component styles.
- [`src/db`](src/db): Drizzle client and schema definitions.
- [`src/services`](src/services): Thin service-layer query helpers that keep tenant scoping explicit.
- [`drizzle/migrations`](drizzle/migrations): Drizzle-generated PostgreSQL migration SQL and metadata.
- [`scripts`](scripts): Local operational scripts such as database seed setup.
- [`src/router.tsx`](src/router.tsx): Router creation only.
- [`e2e`](e2e): End-to-end tests that validate cross-page user-visible behavior.
- [`public`](public): Static assets that should be served directly.

When the app grows, prefer adding these folders rather than overloading existing files:

- `src/components/<feature>` for reusable feature-level UI
- `src/lib` for framework-agnostic helpers and utilities
- `src/hooks` for custom React hooks
- `src/server` for server-only helpers used by TanStack Start routes or loaders
- `src/test` for shared test utilities, mocks, and render helpers

Add folders only when there is a real second use case. Do not pre-build a large architecture for a small feature.

## Routing Rules

TanStack Router file-based routing is the organizing backbone of the app.

- Add new pages under [`src/routes`](src/routes).
- Keep route files focused on route concerns: page composition, route metadata, loaders, and route-local state.
- If a route grows past a reasonable reading size, move repeated or dense UI blocks into `src/components`.
- Keep shared document-level concerns in [`src/routes/__root.tsx`](src/routes/__root.tsx), not duplicated across routes.
- Retry loader failures with `router.invalidate()` so data reloads and the error boundary resets together; a boundary-only `reset()` does not rerun the failed loader.

### Generated Route Tree

[`src/routeTree.gen.ts`](src/routeTree.gen.ts) is generated by TanStack Router.

- Do not hand-edit it.
- Do not add tests that assert against its implementation details.
- Regenerate it through the normal TanStack Start development or build workflow.
- Commit regenerated output after route or router-generator changes because the application imports it at runtime.

## Component Conventions

- Prefer function components with explicit, readable props.
- Keep components small enough that their purpose is obvious from one screen of code.
- Co-locate tiny route-specific subcomponents with the route until reuse is proven.
- Promote a component into [`src/components`](src/components) when it is shared, reused, or represents an important design primitive.
- Avoid deeply nested prop drilling when a route can compose sections more directly.

For this repo specifically:

- [`src/components/kelsier/KelsierHeader.tsx`](src/components/kelsier/KelsierHeader.tsx) and [`src/components/kelsier/KelsierFooter.tsx`](src/components/kelsier/KelsierFooter.tsx) are reusable shell pieces for the Kelsier experience.
- The root document owns document metadata, stylesheets, body class selection, scripts, and devtools. Route-owned layout should stay in route or feature components unless there is a strong product reason to move it into the root shell.

## Styling Rules

The current styling approach is hybrid: Tailwind v4 is available, but much of the visual system is defined in authored CSS.

- Reuse the tokens and patterns in [`src/styles/kelsier.css`](src/styles/kelsier.css) before introducing new one-off values for the Kelsier page.
- Prefer CSS custom properties for reusable colors, surfaces, shadows, and visual identity decisions.
- Keep Kelsier color themes in the `data-kelsier-theme` token blocks in [`src/styles/kelsier.css`](src/styles/kelsier.css). Components and SVG data visuals should consume semantic `--k-*` tokens rather than embedding palette values. [`src/lib/kelsierThemes.ts`](src/lib/kelsierThemes.ts) owns selectable theme metadata, the default and storage key, validation, and the pre-hydration bootstrap; [`src/components/kelsier/KelsierThemePicker.tsx`](src/components/kelsier/KelsierThemePicker.tsx) owns the selection UI and persistence lifecycle.
- Use utility classes for layout and simple spacing where they keep JSX readable.
- Use authored CSS for multi-part components, layered backgrounds, animations, and repeated visual patterns.
- Preserve the repo’s intentional art direction. Avoid replacing the current look with a default framework aesthetic.

When adding new visual sections:

- Check mobile behavior early.
- Keep hover effects optional rather than required for comprehension.
- Respect reduced-motion considerations if animation meaningfully increases.

## Accessibility Expectations

Every user-facing change should maintain or improve baseline accessibility.

- Use semantic headings in a logical order.
- Ensure interactive elements have clear names.
- Prefer visible text over icon-only controls unless there is a strong UI reason.
- Preserve color contrast when extending the palette.
- Verify keyboard access for new navigation or form interactions.
- Assessment question transitions settle scrolling and focus the mounted heading before paint. Preserve this ordering: overlapping smooth scrolling can move an answer label between pointer-down and pointer-up, losing its native click activation.

## State And Data

The UI combines the authored Kelsier landing experience with an interactive, PostgreSQL-backed guest assessment flow. The repository includes a production-shaped Drizzle/PostgreSQL foundation.

- Keep route data fetching close to the route when the data is route-owned.
- Move shared transformation logic into `src/lib` rather than embedding it in JSX.
- Separate server-only logic from client components as soon as that distinction matters.
- Avoid introducing a global client state library without a concrete need.
- Keep database services thin and explicit. Do not introduce generic repositories, CQRS, event sourcing, or domain frameworks without a concrete product need.
- Preserve tenant boundaries in service helpers. Organisation-scoped and team-scoped queries should include explicit `organisationId` predicates and should filter soft-deleted organisations, teams, and memberships from normal list/get helpers.
- Source-scoped lookup helpers should include all columns that define the source identity. For example, AI insight source lookups must filter by both `sourceEntityType` and `sourceEntityId`, not just the ID.
- When a table stores a duplicated `organisationId` for tenant-scoped lookup speed and also references a parent row, enforce that tenant relationship at the database level with composite unique keys/foreign keys where practical. Do not rely only on service-layer predicates to prevent cross-tenant rows.
- Keep external auth decoupled from domain users. `users.authUserId` is the bridge to managed auth identity; do not add foreign keys to provider-owned auth tables.
- Local database work should use Docker PostgreSQL through `DATABASE_URL=postgres://kelsier:kelsier@localhost:55432/kelsier_dev`. Do not run destructive development commands against Neon.
- Hosted staging (`mindphreak`) and dummy production (`curiousphreak`) temporarily share one Neon database, with separate account-specific Hyperdrive bindings. Staging alone owns scheduled expiry cleanup. Follow [the shared-database decision](docs/database.md#temporary-shared-hosted-database) and [hosted deployment instructions](docs/staging-operations.md#hosted-targets); these hostnames do not provide database isolation.

### Assessment MVP Direction

The approved guest-first assessment boundaries and phased delivery plan live in [`docs/assessment-mvp.md`](docs/assessment-mvp.md). Treat that document as the product and data-design source of truth for assessment MVP work while its decisions are implemented incrementally.

- Guest and claimed attempts are personal records; account creation must not implicitly expose them to an organisation or team.
- The attempt is the authorization boundary for its answers and result. Assessment child rows deliberately derive ownership through the attempt instead of duplicating organisation or user ownership.
- The initial response engine is explicitly single-select with required and optional questions. Ranking, multi-select, branching, and free text require later design and may require migrations.
- Completion and replacement lock the owned attempt before reading dependent state. Preserve that transaction boundary so concurrent saves cannot make scoring disagree with persisted answers, and replacement cannot delete a newly completed result. Only a stored result establishes completion in the UI; reaching the final question or saving required answers does not.
- Assessment mutations use the feature-local typed operation controller: admit one mutation synchronously, validate its lifetime ticket before applying success or failure, and settle only the matching operation. Keep questionnaire identity reset boundaries and result-derived completion. Uncertain outcomes retain the assessment; retry only the same supported intent or reload authoritative state. Client cancellation never implies database rollback.
- Guest HTTP functions share `src/server/guestRateLimit.ts`: hosted requests use only Cloudflare's `CF-Connecting-IP`; missing edge metadata or limiter failures reject requests before database access. Creation has a 10/minute bucket, activity (including questionnaire reads) has a 120/minute bucket, and deletion uses a separate 120/minute bucket. These are approximate per-IP, per-location abuse controls, not global quotas. Preserve TanStack's default server-function CSRF middleware; adding `src/start.ts` requires explicitly retaining that middleware. Dynamic Worker responses are `private, no-store` because rendered HTML can contain guest data.
- Guest assessment handlers use `src/server/assessmentErrors.ts` to redact unexpected errors before RPC serialization. Only explicitly authored `AssessmentRequestError` messages may pass through; pair them with the intended response status. Never mark raw database errors or user-provided text as public errors. Preserve generic logging and no-store headers for unexpected failures.
- The seeded questionnaire and dimension-mean output are demonstration content. Do not describe them as validated, predictive, clinical, diagnostic, or suitable for hiring decisions.
- The `workers.dev` deployments may operate as publicly reachable staging and dummy production. Neither label authorizes a real public production launch or promotion as the pilot until the launch gate in the decision document is satisfied.

Default bias: start local, then extract when reuse or complexity justifies it.

## Testing Strategy

This repo already has a clear split between unit and end-to-end coverage.

- Add Vitest tests for logic, rendering branches, component behavior, and route-level UI that can be tested in isolation.
- Add Playwright tests for critical user journeys, major page contracts, and regressions that depend on the running app.
- If you change routing, shell layout, or primary call-to-action content, update or add at least one relevant test.

### Unit Tests

- Put unit tests next to source files using `*.test.ts` or `*.test.tsx`.
- Vitest includes `src/**/*.test.{ts,tsx}`.
- Do not place unit tests under `e2e`.

### Query Helper Tests

`src/db/assessmentIntegrity.test.ts` exercises real PostgreSQL ownership/uniqueness constraints, lifecycle races, seed immutability, cleanup batching/cascades/contention, and prepared-driver queue, rollback and duplicate-execution regressions. It is opt-in with `RUN_DB_TESTS=true` and runs in the CI database job after migration and seed. Locally, set `RUN_DB_TESTS=true` and `DATABASE_URL` to the documented `localhost:55432/kelsier_dev` database, then run `pnpm test src/db/assessmentIntegrity.test.ts`. The suite refuses non-local hosts and removes only its own fixtures; cleanup tests use temporary tables or rolled-back transactions. Driver probes use dedicated connections and session-local temporary objects; they do not change the application schema.

When testing Drizzle query helpers, avoid assertions that depend on Drizzle's internal predicate object shape, generated SQL chunk repetition, or magic string counts.

Prefer assertions that verify the intended contract directly:

- Mock Drizzle operators such as `eq`, `and`, and `isNull` when needed.
- Assert that expected schema columns are passed to operators, such as `isNull(organisations.deletedAt)`.
- Assert required joins by checking the joined schema table object.
- Keep tests focused on tenant visibility, soft-delete filtering, and return-shape behavior.
- Do not assert on generated SQL strings unless the test is explicitly about SQL generation.

For organisation-scoped helpers, tests should prove that `organisations.deletedAt` is filtered, not merely that some `deleted_at IS NULL` predicate exists.

### E2E Tests

- Put browser tests under [`e2e`](e2e).
- Import `test` and `expect` from [`e2e/fixtures.ts`](e2e/fixtures.ts). Its automatic fixtures fail on unexpected browser console errors, uncaught page errors and hydration warnings, including additional pages in the test context. Diagnostics are attached to the Playwright result. Intentional failures use `browserErrors.expectFailure` only around the affected operation; it requires a matching failed request or navigation response, never permits hydration or uncaught errors, and rejects a second failed RPC during recovery. Keep recovery assertions and avoid global error allowlists.
- Prefer stable role- and text-based selectors over brittle implementation selectors.
- Keep smoke coverage fast and focused. Add deeper scenarios only when a feature introduces real interaction risk.
- `pnpm test:transport` uses `playwright.transport.config.ts` for production-preview RPC error coverage after `pnpm build`. Keep `*.transport.spec.ts` excluded from the normal development-server suite. The test owns and closes its preview, refuses hosted databases, and changes database environment variables only inside its isolated test worker. Preserve real transport and security controls; do not add production fault-injection endpoints.
- `pnpm test:worker-body` checks unread and consumed streamed request bodies through a local service binding on both installed Miniflare paths across repeated processes. Keep the expected 403 status/body and fail on any reset; do not add retries or production buffering to hide regressions. CI runs this database-free probe on Linux.

## Quality Gates

Before handing off substantial work, run the smallest relevant set of checks.

### Minimum For Most Code Changes

```bash
pnpm check
pnpm typecheck
pnpm test
```

### Required Before A PR For Meaningful UI Or Routing Changes

```bash
pnpm check
pnpm typecheck
pnpm test
pnpm coverage
pnpm build
pnpm test:e2e
pnpm test:transport
pnpm test:worker-body
```

### Required For Dependency Or Install-Path Changes

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm audit signatures
pnpm audit --audit-level moderate
pnpm rebuild
pnpm test:worker-body
pnpm version:check
pnpm check
pnpm typecheck
pnpm test
pnpm build
```

Dependency changes are not ready to hand off just because installation succeeds. Agents and contributors must inspect policy-relevant failures instead of bypassing them. If pnpm rejects a package because of release-age policy, prefer the newest policy-compatible version. Do not commit `minimumReleaseAgeExclude` or similar cooldown bypasses unless a maintainer explicitly requests a reviewed emergency exception.

Temporary transitive overrides must be narrow, documented, and verified. Prefer exact compatible versions over broad `>=` ranges when the parent package imports internal APIs or otherwise has a tight compatibility surface. After adding or changing an override, rerun the dependency-change gate above; if a low or moderate advisory cannot be fixed safely, explain the upstream blocker rather than forcing an incompatible major version.

### Required For Database Schema Or Seed Changes

```bash
docker compose up -d
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm check
pnpm typecheck
pnpm test
```

Review generated SQL under [`drizzle/migrations`](drizzle/migrations) before applying it to any hosted database. Neon should be used only intentionally for hosted environments, not as the default local development target.

If you cannot run a check locally, say so explicitly in your handoff and explain why.

## Tooling Guardrails

### Biome

- Biome is the formatter and linter.
- Prefer `pnpm check` for validation and `pnpm format` for formatting fixes.
- Keep import organization compatible with Biome’s automatic behavior.

### pnpm

- `package.json` pins the project package manager version.
- [`.nvmrc`](.nvmrc) pins the tested Node 26.15.1 LTS baseline for local version managers and CI (`node-version-file`). `package.json` permits `>=26.15.0 <27.0.0`; the minimum includes the December 2026 Node security fixes. Routine baseline refreshes need not raise the minimum, but security fixes can require it. Keep the baseline, supported range and contributor guidance consistent when changing the runtime.
- Node 26 does not bundle Corepack. [`CONTRIBUTING.md`](CONTRIBUTING.md#local-setup) documents manual Corepack setup and stale Windows pnpm launcher recovery. Preserve the repository's `packageManager` pin and integrity checks; do not bypass engine enforcement to compensate for a broken launcher.
- [`pnpm-workspace.yaml`](pnpm-workspace.yaml) owns pnpm 12 dependency build-script approvals and install policy through `allowBuilds`, strict engine/build enforcement, a strict 24-hour release-age gate, trust-downgrade rejection, and transitive exotic-source blocking.
- Keep trust-policy exceptions exact, evidence-backed, and documented next to the package selector. Do not replace a narrow historical-metadata exception with a broad age-based trust bypass.
- If a future supply-chain incident needs temporary pnpm overrides, put them in [`pnpm-workspace.yaml`](pnpm-workspace.yaml), document the reason, and remove them once clean upstream versions are available.
- Do not add `pnpm approve-builds` to CI. Use it locally only as a review helper, then commit the explicit `allowBuilds` decision.
- pnpm may report dependency-packaged agent skills awaiting approval. These are separate from build scripts and are not required for normal installation or checks; do not blanket-approve them during dependency upgrades.

### Versioning

- `package.json` owns the current app version.
- [`VERSIONING.md`](VERSIONING.md) defines the release policy and checklist.
- Release-relevant changes must update both `package.json` `version` and [`CHANGELOG.md`](CHANGELOG.md); CI enforces this with `pnpm version:check`.
- The app reads the version through [`src/lib/version.ts`](src/lib/version.ts), which is populated by Vite from `package.json`.
- Evaluate the version increase against the PR base. A coordinated upgrade PR can contain multiple implementation commits under one app version; do not bump again for each phase unless the maintainer requests it.

### Vite And Vitest

- [`vitest.config.ts`](vitest.config.ts) intentionally does not reuse the full Vite app plugin stack.
- Vitest 5 uses jsdom-owned `localStorage` and `sessionStorage` on Node 26 without a Web Storage flag. Preserve the browser storage ownership and cross-file isolation regression tests; never substitute a shared Node storage file.
- [`vite.config.ts`](vite.config.ts) is configured for TanStack Start on Cloudflare Workers.
- Do not pull the full TanStack Start or Cloudflare Workers runtime plugin stack into Vitest config unless there is a proven test need.

### Cloudflare Workers

- [`cloudflare.config.ts`](cloudflare.config.ts) owns Worker configuration and bindings. `staging` (and default local/build modes) selects mindphreak; `dummy-production` selects curiousphreak's account/Hyperdrive and omits cleanup cron. Only named staging runs cleanup. The pinned converter omits empty cron updates. Preserve the [dummy schedule gate](docs/staging-operations.md#dummy-production-schedule-gate) before and after deployment. Verify both named builds with `scripts/check-cloudflare-artifact.mjs` and offline dry runs, leaving staging last for transport. Build each hosted mode separately; do not edit built account IDs or reuse a build for another account.
- [`.cloudflare/types/index.d.ts`](.cloudflare/types/index.d.ts) contains generated binding/runtime types. Vite dev/build and `pnpm cf-typegen` regenerate it. Review and commit changes after binding, compatibility or Cloudflare tooling changes; never hand-edit generated declarations. The compiler includes this file explicitly and Biome excludes it.
- Prefer `pnpm preview` before `pnpm run deploy` when validating runtime changes.
- Run `pnpm worker:check` after a build. It runs `cf deploy --prebuilt --dry-run` without API requests or deployment, validating the account/mode recorded in `.cloudflare/output/v1`. A conflicting account override fails rather than retargeting an artifact.
- Cloudflare emits server maps in `.cloudflare/output/v1/workers/default/bundle`, separate from public `assets`. Inspect code/maps for secrets and environment-file sources. Configuration supplies dashboard variable/secret retention through `unsafe.metadata.keep_bindings`, an experimental upload metadata hook matching the former keep-vars binding kinds; verify the actual dry-run metadata. Local checks do not prove hosted preservation. Staging validation requires separate authorization before dummy-production promotion.

### Drizzle And PostgreSQL

- [`docker-compose.yml`](docker-compose.yml) defines the local PostgreSQL 17.12 service, pinned to the same reviewed image as CI. It publishes container port `5432` on host port `55432` to avoid common Windows reservations around `5432`. Before replacing a persistent database container for an engine patch, verify a recoverable local backup and review intervening release notes; never delete the data volume to apply an update.
- `pnpm dev` is the normal daily startup command. [`scripts/prepare-dev.mjs`](scripts/prepare-dev.mjs) starts and waits for the local PostgreSQL service, applies migrations, runs the idempotent seed, and refuses to prepare a hosted `DATABASE_URL` before Vite starts. `pnpm dev:app` deliberately bypasses that preparation.
- [`drizzle.config.ts`](drizzle.config.ts) reads database credentials from `.env`.
- Keep runtime database clients explicit. [`src/db/client.worker.ts`](src/db/client.worker.ts) is the Cloudflare Worker runtime client and uses Drizzle's Postgres.js driver through the generated `HYPERDRIVE` binding; [`src/db/client.node.ts`](src/db/client.node.ts) is Node-only for scripts, seed work, migration support, and tests that need postgres-js; [`src/db/client.ts`](src/db/client.ts) must remain a runtime-safe shared type/env helper and must not import concrete database drivers.
- Do not import [`src/db/client.node.ts`](src/db/client.node.ts) or concrete database drivers from routes, services, or other Worker-facing modules. [`src/db/client-boundary.test.ts`](src/db/client-boundary.test.ts) enforces this boundary while allowing driver setup inside the two runtime clients.
- [`src/db/schema/index.ts`](src/db/schema/index.ts) is the schema export surface used by Drizzle.
- Keep relation definitions in [`src/db/schema/relations.ts`](src/db/schema/relations.ts) unless a future refactor proves colocated relations are safe and clearer.
- Preserve tenant integrity in schema design. If child rows duplicate `organisation_id` while referencing a parent row, add a composite unique key on the parent and a composite foreign key from the child so mismatched tenant rows are impossible. Personal assessment attempts are a deliberate exception: they have exactly one guest-session or user owner, and answers/results derive authorization through their attempt rather than carrying tenant ownership columns.
- Generate migrations with `pnpm db:generate`; do not hand-write or casually edit generated migration metadata.
- Apply and seed locally with `pnpm db:migrate` and `pnpm db:seed` after confirming `.env` points at `localhost:55432`.
- Keep seed data idempotent and useful for frontend/API development. Avoid seed records that imply product behavior not yet supported.
- `scripts/assessment-seed.ts` inserts new questionnaires atomically and compares existing content without updating it. Changed prompts, options, required flags, or scoring inputs require an explicit new questionnaire version and a reviewed active-questionnaire selection change. This is separate from the app release version. Seeding must not reactivate retired versions.
- Expiry cleanup commits batches of at most 100 sessions, with database lock/statement timeouts and a per-invocation work limit. Keep partial-progress failure logs free of SQL, credentials, and raw database error messages; failed invocations require operational follow-up.

### Playwright

- [`playwright.config.ts`](playwright.config.ts) starts Vite directly for Windows-friendly cleanup.
- Preserve that behavior unless you have validated a replacement across local and CI execution.
- Keep traces disabled by default. CI uploads only the failure summaries from `scripts/playwright-diagnostics.ts`. Never upload the raw Playwright output directory or arbitrary attachment contents.
- The shared browser fixture simulates distinct client IPs with reserved `192.0.2.x` addresses only on the configured local app origin, so concurrent projects do not consume one shared creation-rate bucket or send edge headers to external assets. Use `localClient.setIp()` for an isolated rate-limit scenario, not global extra HTTP headers. Request interceptors should use `route.fallback()` when forwarding requests so the fixture can add the local header. Keep the real rate limits enabled.

### GitHub Review Assistants

- [`.github/workflows/claude.yml`](.github/workflows/claude.yml) provides on-demand, review-only Claude assistance for maintainers in pull request conversations. Invoke it by mentioning `@claude` in a pull request comment or review.
- Claude review is intentionally not automatic because CodeRabbit already supplies automatic pull request review. Keep their responsibilities distinct before expanding either workflow.
- Keep review-assistant actions pinned to reviewed full commit SHAs. Do not grant repository write access unless a separately reviewed workflow explicitly needs Claude to modify code.
- Claude review starts from the default branch; the action validates the caller before fetching PR code. Preserve its human/write-access checks, empty bot/non-write-user exceptions, explicit fork refusal, and `restrict_untrusted_prs`. Use explicit `default` permission mode, `Read,Glob,Grep` built-in tools, denied shell/edit/file-write tools, and `--strict-mcp-config` to retain only the action-supplied comment/CI MCP servers. An allowed-tools list alone does not constrain auto mode. The reviewer reports findings and existing CI results; it does not run repository checks or implement fixes.
- Local Compose and both CI PostgreSQL services use the same reviewed immutable image digest. Review upstream version/source metadata when updating all three pins together. CI checkouts disable credential persistence because later steps do not need authenticated Git access.
- Workflows pin `ubuntu-26.04` so runner-image transitions are reviewed separately from dependency updates. Validate database and all Playwright browsers before changing that baseline. Action-internal Node runtimes are independent of the project's Node 26 requirement.
- CI uses explicit cache restore/save actions with writes restricted to trusted main-branch pushes. Keep automatic caching disabled in both pnpm/action-setup and setup-node. The theming sync workflow intentionally retains checkout credentials for its authenticated push; validation and review jobs do not.
- Cache keys and restore prefixes include the Ubuntu baseline and runner architecture. Update both when changing runners so native dependencies and browser binaries are not restored across incompatible platforms.

### TypeScript Paths

- `#/*` and `@/*` both resolve to `src/*`.
- Prefer one alias style consistently within a file. Avoid mixing aliases and long relative traversals in the same area without a reason.

## Generated Files And Local Artifacts

Some files are generated or tool-owned. Treat them according to their owner and commit policy.

| Path                                                                                                               | Owner                  | Commit? | Notes                                                                                          |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| [`drizzle/migrations/*.sql`](drizzle/migrations)                                                                   | Drizzle Kit            | Yes     | Generated by `pnpm db:generate`; review SQL before applying it anywhere.                       |
| [`drizzle/migrations/meta/*.json`](drizzle/migrations/meta)                                                        | Drizzle Kit            | Yes     | Migration metadata; keep aligned with generated SQL and do not hand-edit casually.             |
| [`.cloudflare/types/index.d.ts`](.cloudflare/types/index.d.ts)                                                     | Cloudflare tooling     | Yes     | Generated by dev/build or `pnpm cf-typegen`; never hand-edit.                                  |
| [`pnpm-lock.yaml`](pnpm-lock.yaml)                                                                                 | pnpm                   | Yes     | Commit when dependencies or package-manager resolution change.                                 |
| [`src/routeTree.gen.ts`](src/routeTree.gen.ts)                                                                     | TanStack Router        | Yes     | Runtime route tree; regenerate through TanStack tooling and never hand-edit it.                |
| `.claude/`                                                                                                         | Claude Code            | No      | Local Claude Code settings only.                                                               |
| `.env`                                                                                                             | Developer-local config | No      | Local secrets/config only. Document names and safe defaults in [`.env.example`](.env.example). |
| `node_modules/`, `.pnpm-store/`                                                                                    | pnpm                   | No      | Local dependency install/cache output.                                                         |
| `dist/`, `.output/`, `.wrangler/`, `.cloudflare/output/`, `.cloudflare/state/`, `.tanstack/`, `.nitro/`, `.vinxi/` | Build/runtime tools    | No      | Local build, preview and tool state; only the generated Cloudflare type file is tracked.       |
| `coverage/`, `playwright-report/`, `test-results/`                                                                 | Test tools             | No      | Local test and coverage output.                                                                |

Keep PR-specific plans, review reports, and speed comparisons untracked under `.wrangler/` or the ignored `docs/pr-*.md` pattern. Lasting workflow and architecture guidance belongs in the tracked documentation.

## Secrets Handling

Never commit real credentials, tokens, hosted database URLs, Neon connection strings, Cloudflare secrets, R2 keys, npm tokens, or GitHub tokens.

- Use [`.env.example`](.env.example) for variable names and safe local defaults only.
- Use `.env` for local untracked values.
- Store hosted/staging/production secrets in the relevant platform secret manager, such as GitHub environments, Cloudflare settings, or the hosting provider secret store.
- Local Docker PostgreSQL credentials in [`.env.example`](.env.example) are non-secret development defaults. Neon URLs and pooled hosted database URLs are secrets.
- Before sharing logs, PR descriptions, screenshots, or generated docs, redact values for `DATABASE_URL`, `DATABASE_URL_POOLED`, R2 keys, Cloudflare tokens, Neon connection strings, and any access token.

## Change Management

When making edits:

- Avoid unrelated refactors in the same PR.
- Update docs when workflow or conventions change.
- Preserve comments that document non-obvious framework or platform workarounds.
- Do not remove devtools, CI steps, or config exceptions casually; many are there for concrete TanStack Start or Windows reasons.

## Maintainer Expectations

Contributors and agents should assume maintainers value:

- Small PRs with a single clear purpose
- Predictable file placement and naming
- Evidence that the relevant checks were considered
- Updated tests when behavior changes
- Updated docs when contributor-facing behavior changes
- Avoidance of speculative architecture

If a change is technically valid but makes the repo harder to reason about, prefer the simpler option.

## PR Scope

Good pull requests in this repo usually:

- Solve one problem or ship one cohesive improvement
- Avoid mixing formatting churn with product or architecture changes
- Include tests or an explanation for why tests were not added
- Keep commit diffs readable and intentional
- Mention follow-up work separately instead of bundling it into the same PR

Avoid PRs that combine:

- tooling changes plus feature work
- broad file moves plus behavior changes
- design rewrites plus unrelated cleanup

Keep each phase independently reviewable and validated. A maintainer-approved upgrade programme may use one PR with coherent commits; use follow-up PRs when separate delivery is intended.

For stack maintenance, group compatible routine updates into meaningful commits rather than creating a PR for every package. Keep architectural tooling migrations, such as a deployment CLI/configuration replacement, in a separate commit from routine maintenance. Compiler and test-environment work can form another commit group within the same PR. Validate intermediate dependency graphs and the final PR graph; commit boundaries do not require additional app version bumps.

## Backward Compatibility

When the app gains more routes, components, or data flows, contributors should preserve compatibility where practical.

- Do not break existing routes, navigation, or primary calls to action without a clear product reason.
- Treat public URLs and major user-visible flows as stable unless the change explicitly redefines them.
- If a refactor changes shared APIs, props, helpers, or route contracts, update all current call sites in the same change.
- Prefer additive changes before destructive ones when introducing new patterns.

For early-stage apps, backward compatibility does not mean freezing the design. It means avoiding accidental breakage and communicating intentional change clearly.

## Community Norms

This repository should be approachable to new contributors.

- Write code and docs that can be understood without insider context.
- Prefer plain language over team-specific shorthand.
- Leave concise comments only where they prevent real confusion.
- Be explicit when something is generated, temporary, or intentionally constrained.
- When reviewing or handing off work, call out risks directly and respectfully.

Assume future contributors may be unfamiliar with TanStack Start, Tailwind v4, or the repo’s visual direction. Good docs should help them succeed quickly.

## Safe Refactor Boundaries

These changes are usually safe when covered by tests:

- Extracting repeated JSX into a shared component
- Adding new route files
- Extending CSS tokens and shared layout classes
- Adding route-local tests
- Tightening TypeScript types

These changes need extra caution:

- Editing [`src/routes/__root.tsx`](src/routes/__root.tsx)
- Changing router creation in [`src/router.tsx`](src/router.tsx)
- Modifying generated-file behavior
- Changing Drizzle schema, generated migrations, database client behavior, or tenant-scoped service helpers
- Changing Vite, Vitest, Playwright, Biome, or CI configuration
- Reworking the Kelsier visual system in [`src/styles/kelsier.css`](src/styles/kelsier.css)

## Scalable Feature Pattern

For new product features, prefer this progression:

1. Start with a route file under `src/routes`.
2. Keep one-off sections local until a second use case appears.
3. Extract reusable UI into `src/components/<feature>` or `src/components`.
4. Move shared helpers into `src/lib`.
5. Add unit tests alongside source and one E2E test only for the most important flow.

This keeps the repo lightweight early while still creating clean seams for future growth.

## Definition Of Done

A change is ready to hand off when:

- The implementation matches the request.
- The code follows the routing and styling conventions above.
- Generated files were not manually edited.
- Relevant checks were run, or skipped checks were called out explicitly.
- Claims of completion are backed by exact command results, not assumptions from partial checks.
- Tests were added or updated where behavior changed.
- Docs were updated if contributors or agents would otherwise guess.
- The PR scope remains focused enough for an open source maintainer to review efficiently.

## Handoff Template

When summarizing work, include:

- What changed
- Any important assumptions
- Which checks were run
- Any checks not run
- Any follow-up risk or recommended next step

This keeps human and agent collaboration predictable as the repo grows.
