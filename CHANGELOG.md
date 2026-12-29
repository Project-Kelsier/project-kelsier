# Changelog

All notable changes to Project Kelsier will be documented in this file.

This project follows semantic versioning while it moves toward MVP. Versions below `1.0.0` may still include breaking product or API changes when they are called out here.

## [Unreleased]

## [0.4.19] - Public release pending

Stack maintenance, Cloudflare tooling migration and CI diagnostics. Version assignment and merging do not deploy this build or authorize public release.

### Changed

- Updated integrity-pinned pnpm to 12.31.0 and compatible TanStack/Vite packages, preserving release-age, trust, engine and approved-build policies.
- Updated Postgres.js to 4.4.0, preserving client settings and validating real local database integrity, queued execution, rollback and the Worker client path.
- Updated Playwright and matching browser revisions, Biome/schema, Node/React types and Lucide while preserving the existing React runtime.
- Updated immutable setup-node and Claude Action pins while retaining review-only controls and explicit fork refusal.
- Disabled browser traces by default and limited CI uploads to sanitized failure summaries per run and attempt.
- Verified both named Worker artifacts in CI, restricted cleanup to named staging and required empty dummy-production schedules before and after deployment.
- Documented meaningful stack-maintenance review boundaries and explicit `pnpm run deploy` invocation to avoid pnpm's built-in workspace-packaging command.
- Migrated Cloudflare Vite plugin to 2.2.3 and the project-local cf CLI to 1.4.0, replacing Wrangler configuration with typed cloudflare.config.ts and generated .cloudflare/types/index.d.ts declarations.
- Preserved account-specific Hyperdrives, staging-only cleanup, rate limits and compatibility settings; retired obsolete ws overrides while retaining the independent patched Esbuild override.
- Added configuration-boundary coverage and updated Worker-body probes, generated-file ownership and release-gate coverage for the new tooling.
- Made deployment scripts build the named target before a prebuilt upload, select matching profiles and refuse automatic provisioning. Experimental retention metadata requests dashboard variable/secret preservation; hosted behavior and deployment checks remain deferred.
- Updated contributor, database, assessment and hosted-operation documentation for v2.
- Updated TypeScript to 7.1.2, jsdom to 31.3.0 and the matched Vitest/coverage pair to 5.1.2, retaining the accepted application stack, test configuration, browser-storage ownership and isolation.
- Coordinated the real rate-limit browser test with the local limiter's minute window before creating an attempt, preserving the original request counts, security assertions, deletion checks and timeout without mutation retries.

## [0.4.18] - Public release pending

Postgres.js driver reliability and query-validation maintenance. Version assignment and merging do not deploy this build or authorize public release.

### Changed

- Updated Postgres.js from 4.1.1 to 4.3.0 for query validation and prepared-execution, cancellation and queue reliability fixes, preserving the existing Node and Worker client settings.
- Added local database regressions for prepared-query pool pressure, rollback recovery and execution-time `26000` errors without duplicate side effects.

## [0.4.17] - Public release pending

Installer and TypeScript script-tooling hardening, plus rate-limit test diagnostics. Version assignment and merging do not deploy this build or authorize public release.

### Changed

- Updated integrity-pinned pnpm to 12.30.1 and tsx to 4.23.16 for installer, command-shim and transform-cache hardening while retaining dependency trust and maturity policies.
- Reviewed Corepack 0.37.0 credential handling and updated local setup guidance to the validated release.
- Added safe rate-limit test diagnostics for request timing, status and known error categories without changing the real limits, expected statuses or retry policy.

## [0.4.16] - Public release pending

Node and dependency security baseline. Version assignment and merging do not deploy this build or authorize public release.

### Fixed

- Raised the Node security minimum to 26.15.0 and the tested local/CI pin to 26.15.1 for the December security fixes.
- Resolved both semver advisory paths to compatible 6.3.2 and 7.8.6 releases and removed the obsolete 6.3.1 trust exception.
- Raised CI's dependency-audit threshold to moderate so moderate findings also fail validation.

## [0.4.15] - Public release pending

Node/tooling baseline refresh, dependency security fixes and operational documentation updates. Version assignment and merging do not deploy this build or authorize a public release. The subsequently reported semver findings and December Node security baseline are scheduled for the next security phase.

### Changed

- Refreshed the tested local/CI Node LTS baseline to 26.14.0, retaining the supported range `>=26.13.1 <27.0.0`.
- Updated pnpm to 12.26.0 with its integrity pin, retaining strict dependency trust, maturity and build policies.
- Updated Biome and its schema to 2.6.9, Node types to 26.6.11, React types to 19.3.3 and Lucide to 1.86.0 without changing the React runtime or application behavior.
- Updated the recorded 0.4.14 hosted deployments, named-profile authentication guidance and dependency-security checkpoint while retaining historical evidence and public-launch blockers.

### Fixed

- Resolved the `ws` memory-exhaustion advisory through narrow Cloudflare/Miniflare overrides to 8.23.0 and a compatible TanStack transitive refresh to 8.23.1, without upgrading direct application dependencies.

## [0.4.14] - Public release pending

Vitest tooling migration and compatible stack maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Migrated Vitest and coverage-v8 together to exact matching 5.1.1 pins, preserving React, Vite, jsdom and Node versions.
- Updated compatible TanStack Start/devtools packages, Lucide React, the Cloudflare Vite plugin and Wrangler; regenerated Worker runtime types.
- Updated the SHA-pinned Claude review action to 1.0.286 after reviewing its trusted-configuration hardening, retaining human/write-access checks and review-only permissions.
- Removed the Node Web Storage workaround after verifying jsdom storage ownership and cross-file isolation; retained regression coverage.
- Aligned contributor, assessment and operational documentation with the merged React, animation and assessment-ordering changes while preserving dated hosted evidence.
- Added automatic Playwright browser-error checks with scoped, verified expectations for intentional failures; restricted simulated edge headers to the local app to prevent external-font CORS errors.

## [0.4.13] - Public release pending

Assessment concurrency and recovery fixes. Version assignment does not authorize deployment or public release.

### Fixed

- Serialized conflicting assessment mutations through typed operation transitions and synchronous admission.
- Guarded success, failure and finalization with operation lifetime tickets so obsolete responses cannot overwrite newer assessment presentation.
- Derived completion from the authoritative result and retained recoverable assessment state for uncertain server outcomes.
- Added deterministic concurrency and browser save/delete conflict regression coverage.

## [0.4.12] - Public release pending

Animation, accessibility and questionnaire identity fixes. Version assignment does not authorize deployment or public release.

### Fixed

- Restored scroll animation scheduling after pending-frame cancellation and callback exceptions.
- Cleared animation-owned inline styles for reduced motion while preserving static hero-ring centering.
- Reset assessment client state when questionnaire identity changes while preserving same-questionnaire drafts.
- Added lifecycle, cross-browser reduced-motion and blocked-storage theme regression coverage.

## [0.4.11] - Public release pending

React runtime maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Updated React and React DOM together to 19.3.1, retaining React types, TanStack, Vite, jsdom and Vitest at their accepted versions.

## [0.4.10] - Public release pending

Postgres.js driver maintenance. Version assignment does not authorize public release.

### Changed

- Updated Postgres.js to 4.1.1 with Drizzle unchanged, retaining separate Node and Worker database clients and their connection settings.
- Verified the driver on mindphreak staging through Hyperdrive using disposable assessment completion/resume/deletion checks; dummy production and the database schema were unchanged.

## [0.4.9] - Public release pending

Cloudflare tooling maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Updated Wrangler to 4.162.0 and the Cloudflare Vite plugin to 1.69.1, with regenerated Worker runtime declarations.
- Removed obsolete Miniflare-scoped Undici and Sharp overrides after both replacement paths naturally resolved patched versions.
- Documented private server source maps and diagnostic upload generated by the Cloudflare build, keeping maps outside public assets.
- Added a local/CI request-body regression check for both Miniflare paths, rejecting connection resets or altered 403 responses across repeated processes.

## [0.4.8] - Public release pending

Routine stack maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Updated the compatible TanStack Router, Start, router-plugin and development tools together, retaining exact dependency pins and the existing React runtime. The router plugin now requires Vite 6 or later and a Node release supporting require(esm); the repository's Vite 8 and Node 26 baselines satisfy those requirements.
- Updated Biome to 2.6.8 with its matching configuration schema, dotenv to 18.0.10, Tailwind CSS and its Vite plugin to 4.3.5, and Lucide React to 1.73.0.
- Updated Vite to 8.3.8 and its React build plugin to 6.3.0, retaining the existing plugin order, separate Vitest configuration and disabled React Compiler.
- Updated Playwright to 1.65.1 and its matching Chromium, Firefox and WebKit revisions, preserving real browser interaction and production RPC transport coverage.
- Updated jsdom to 31.0.1 while retaining Vitest 4.1.12 and its Node Web Storage isolation workaround.

## [0.4.7] - Public release pending

Security baseline maintenance. Version assignment does not authorize deployment or public release.

### Security

- Raised the supported Node minimum and the shared local/CI baseline to Node 26.13.1 LTS to include the November 11, 2026 runtime security fixes. Deployed Workers continue to use Cloudflare's runtime.
- Updated PostgreSQL to 17.12 for security and data-integrity fixes, pinning local Compose and both CI database services to the same reviewed immutable image. Hosted database upgrades remain a separate operational change.
- Patched launch-editor, Zod, Seroval and Miniflare's scoped Undici resolution without upgrading direct dependencies, removing fourteen identified findings from the November 16 local audit. This does not update existing hosted deployments.
- Applied the separately authorized Vitest and coverage-v8 4.1.12 security patch for manual mock registration and Windows redirect traversal. The final November 16 full local audit reports zero known findings at every severity. React and the Vitest 5 migration remain deferred; the existing test configuration and Node Web Storage workaround are preserved.
- Updated the pinned Claude review action to 1.0.276 with explicit review-only tool restrictions and default permission mode, preserving trusted-caller checks, untrusted-PR protections and read-only repository contents access.

### Changed

- Updated the integrity-pinned package manager to pnpm 12.21.0, retaining the existing lockfile format, application dependency resolutions and install security policies.
- Updated Node declarations to `@types/node` 26.6.6. No application code change or new runtime API usage was required.
- Updated pnpm/action-setup to the reviewed 6.1.1 commit in both CI jobs, retaining disabled automatic caching and the existing explicit cache policy.

## [0.4.6] - Public release pending

Development tooling and dependency maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Refreshed the pinned package manager to pnpm 12.14.0 while preserving install security policies and the application dependency graph.
- Pinned the tested Node baseline to 26.12.0 in `.nvmrc` and made CI read that file directly. The supported range remains `>=26.11.1 <27.0.0`.
- Updated Biome to 2.5.15 with its matching configuration schema and Lucide React to 1.58.0.
- Updated dotenv to 18.0.8, retaining explicit environment-loading boundaries, inherited-variable precedence and quiet logging.
- Updated jsdom to 30.1.3 for DOM, focus-performance and cross-origin XHR fixes while retaining Vitest 4's isolated browser-storage workaround.
- Updated Playwright to 1.64.1 and validated its matching Chromium, Firefox and WebKit browsers, including assessment interaction regressions.
- Updated Vite to 8.3.4 and its React plugin to 6.1.2 for preload, development-server and hot-reload fixes; React Compiler remains disabled.
- Updated Drizzle ORM to 0.45.4 for the Postgres.js named prepared-query fix, preserving database client settings and the existing schema.
- Migrated to stable TanStack Start 1.169.2 with Router 1.170.44 and router-plugin 1.168.46, retaining guest ownership, default CSRF protection and private response caching rules.

### Fixed

- Made the assessment retry action rerun its failed route loader so a temporary request failure can recover without a page refresh.
- Redacted unexpected guest-assessment errors before server-function serialization, returning a private generic 500 response instead of exposing database query details.
- Added a production-preview RPC regression test to CI for HTTP 500 status, private caching headers, and database-error redaction.
- Settled assessment scrolling before questions become interactive so an answer label cannot move away during the first click, including in Firefox.
- Isolated the local browser projects' simulated client addresses so expanded assessment coverage does not exhaust a shared creation-rate bucket.
- Made the save-error accessibility test wait for keyboard focus to reach the error message after React's focus effect runs.

## [0.4.5] - Public release pending

GitHub Actions maintenance and a stable CI runner baseline. Version assignment does not authorize deployment or public release.

### Changed

- Pinned GitHub Actions jobs to Ubuntu 26.04 and refreshed reviewed action commit pins for checkout, Node/pnpm setup, caches and on-demand Claude review.
- Explicitly disabled setup-action caching to preserve trusted-main-only cache writes, and documented why the theming sync alone retains checkout credentials for its push.
- Scoped dependency and browser caches to the Ubuntu release and runner architecture to avoid restoring native artifacts across runner platforms.

## [0.4.4] - Public release pending

Node 26 tooling compatibility and dependency security maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Moved development and CI to Node 26.11.1 or newer within Node 26, pinned the local baseline in `.nvmrc`, and aligned Node type definitions with the runtime.
- Documented manual Corepack installation for Node 26 and recovery from stale Windows pnpm launchers after a Node upgrade.
- Disabled Node's experimental Web Storage only in Vitest 4 workers so jsdom supplies browser storage on Node 26; revisit this compatibility workaround with Vitest 5.
- Removed Storybook packages, configuration, stories, commands and the CI compilation step. UI validation uses the app, Vitest and Playwright; shared assessment test fixtures remain.

### Security

- Updated TanStack Start to 1.168.60 and its matching Router dependencies to resolve GHSA-qx66-fv34-fjm8, a reflected XSS vulnerability in server-function responses. The dependency graph now uses patched start-server-core 1.169.39 without a new override.
- Pinned Miniflare's Undici dependency to 7.29.1 with an exact parent-scoped override to address the WebSocket decompression denial-of-service advisory GHSA-3wwx-pv8p-q78v. Remove the override when the upstream dependency resolves a patched release; the separate jsdom dependency remains unchanged.
- Patched Miniflare's Sharp dependency to 0.35.5 for GHSA-wq5f-xc86-pv6w, and refreshed compatible transitive Solid/Seroval, brace-expansion, source-map-js and shell-quote resolutions for newly reported advisories.
- Removed the unused Tailwind Typography plugin and its vulnerable postcss-selector-parser dependency for GHSA-rj75-hqrm-r3gf. Existing pages use authored styles and Tailwind utilities; no parser-major override or audit suppression is needed.

## [0.4.3] - Public release pending

Environment-loader maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Updated dotenv from 17.4.2 to 18.0.4 while retaining the existing named configuration calls and seed side-effect import. The optional fast parser and CLI are not enabled.

### Fixed

- Fixed local development preparation invoking pnpm 12's native executable through Node. Native pnpm now runs directly, while JavaScript launchers still run through Node.

### Added

- Added isolated subprocess coverage for environment precedence and parsing, quiet configuration loading, and development/seed database guards before external side effects.

## [0.4.2] - Public release pending

Dependency and tooling maintenance. Version assignment does not authorize deployment or public release.

### Changed

- Updated the pinned package manager to pnpm 12.6.0 with its registry integrity hash, retaining the existing install security policies.
- Aligned the declared Node requirement, CI selection and contributor guidance to Node 24.15.0 or newer within Node 24, matching the existing jsdom engine requirement.
- Updated Biome and its configuration schema, tsx, Node 24 types, Testing Library DOM, and Lucide while retaining the existing install security policies.
- Updated jsdom to 30.1.1 for DOM, focus, and style handling fixes while retaining Vitest and its coverage provider at 4.1.11.
- Updated Vite to 8.3.1 for dependency-optimizer, configuration-merging, and development-server cleanup fixes.
- Updated the Cloudflare Vite plugin and Wrangler together, refreshing generated Worker types while preserving bindings and the compatibility date.
- Updated the coordinated TanStack Router, Start, and devtools packages for routing, hydration, server-function transport, and development-panel fixes.
- Updated Drizzle ORM and Kit to the latest stable patches, retaining the existing PostgreSQL drivers and schema while validating migration and seed compatibility.
- Aligned contributor and security guidance with the pinned toolchain, clarified generated Worker types and seed checks, and separated historical staging evidence from current verification requirements. Corrected incident recovery guidance to preserve evidence and the reviewed lockfile.

## [0.4.1] - Public release pending

Dependency and tooling refresh. Version assignment does not authorize deployment or public release.

### Changed

- Updated the pinned package manager to pnpm 12.4.1 with its registry integrity hash, retaining the existing dependency security policies.
- Updated React to 19.3, Vite to 8.3, Storybook to 10.6, Playwright to 1.63, and compatible TanStack, Cloudflare, linting, type and icon packages. Refreshed generated Worker runtime types while preserving deployment bindings and the compatibility date.
- Removed redundant Sharp and JS-YAML overrides after their patched versions remained in the resolved dependency graph. Retained the Drizzle loader's Esbuild override and deferred the Vitest 5 migration to a separate change.

## [0.4.0] - Public release pending

Includes the assessment MVP and PR 36 hardening. Version 0.4.0 is deployed to staging; public release remains on hold as of 2026-09-12.

### Added

- Documented the approved guest-first assessment MVP boundaries, dependency policy, phased delivery, and public-launch gate.
- Added a dedicated PostgreSQL CI job that applies migrations and verifies the development seed is idempotent.
- Added stable same-organisation and cross-organisation development fixtures for future ownership-isolation tests.
- Added pseudonymous guest-session issuance, persisted assessment-attempt creation, and cookie-authorized deletion.
- Added a pre-persistence privacy notice and explicit deletion confirmation to the questionnaire flow.

### Changed

- Made fresh-attempt replacement retries recover a committed response without creating another attempt or consuming resume; corrected session-expiry and scheduled-deletion wording.
- Replaced organisation-owned assessment attempts with personal guest-session or user ownership enforced by an exactly-one-owner database constraint.
- Normalized assessment answers and results to derive authorization through their owning attempt, and updated service helpers to enforce user ownership through that boundary.
- Added explicit question requiredness, fixed guest-session expiry metadata, and result scoring provenance with database-enforced assessment-version consistency.
- Routed the Cloudflare Worker database client through a cache-disabled Hyperdrive binding while preserving direct local PostgreSQL access for Node tooling.
- Replaced the landing-page questionnaire constant with the active PostgreSQL-backed assessment version, ordered questions, and ordered options through a TanStack Start server function.
- Added database-backed browser-test infrastructure and explicit optional-question progression behavior.
- Made operational seed-script imports explicit for Node 24 ESM compatibility with the upgraded TSX runtime.
- Added persisted answer progression, single-use resume with credential rotation, atomic completion and demonstration scoring, and result recovery on reload.
- Unified deletion confirmation, explained required questions, and improved keyboard focus for confirmation and save failures.
- Made questionnaire seeding atomic and immutable for existing content; bounded expiry cleanup with batch, lock, statement, and invocation limits.
- Added staging deployment evidence, monitoring query definitions, and operational review procedures.

### Security

- Patched Sharp/libheif and JS-YAML through scoped transitive overrides and updated Vitest/coverage to 4.1.11, preserving dependency trust and release-age policies.
- Protected guest attempt creation with a native Cloudflare Workers rate limiter keyed by a transient hash rather than stored request metadata.
- Store only a SHA-256 hash of each high-entropy guest token while keeping the raw credential in an HttpOnly, SameSite cookie that is Secure outside local development.
- Enforced one unfinished guest/version attempt with a partial unique index and serialized concurrent completion/replacement operations.
- Added activity rate limits, fail-closed hosted IP handling, cookie validation, private/no-store responses, and HTTP/CSRF regression coverage.
- Pinned CI PostgreSQL images and disabled persisted checkout credentials; expanded database ownership and concurrency tests.

## [0.3.4] - 2026-08-19

### Changed

- Updated policy-compatible TanStack, Cloudflare, Storybook, Vite, Biome, TSX, Lucide, and JSDOM dependencies, keeping the TanStack packages exactly pinned and the Node type definitions aligned with the Node 24 runtime target.
- Updated the pinned package manager from pnpm 11.18.0 to 11.22.0 for its supply-chain, lockfile-update, and package-manager-switching fixes.
- Updated the Biome configuration schema reference to match Biome 2.5.9.

### Security

- Resolved the open Nano ID, JS-YAML, and Undici advisories through the policy-compatible dependency graph and removed their obsolete transitive overrides.
- Hardened dependency resolution with strict 24-hour release-age enforcement, fail-closed publication metadata, trust-downgrade rejection, transitive exotic-source blocking, and a high-severity advisory check in CI. Added one exact, documented trust-policy exception for the official `semver@6.3.1` security patch required transitively by Babel.

## [0.3.3] - 2026-08-17

### Added

- Added an on-demand, review-only Claude GitHub workflow that maintainers can invoke with `@claude` in pull request conversations.

### Security

- Limited the Claude workflow to repository read access plus pull request and issue feedback, and pinned its GitHub Actions dependencies to reviewed commits.

## [0.3.2] - 2026-08-03

### Changed

- Aligned generated-route handling with TanStack Router guidance by committing `src/routeTree.gen.ts` as runtime source while keeping it excluded from manual formatting and tests.

## [0.3.1] - 2026-08-01

### Changed

- Updated the pinned pnpm package manager from 11.11.0 to 11.18.0.
- Upgraded compatible application and tooling dependencies, including React 19.2.8, Vite 8.2.0, Tailwind CSS 4.3.3, Storybook 10.5.5, Playwright 1.62.1, the TanStack packages, and the Cloudflare Vite plugin 1.50.0 with Wrangler 4.118.0.

### Security

- Resolved the high-severity PostCSS, Sharp, and `brace-expansion` advisories through patched dependency resolutions, with no release-age policy exceptions.

## [0.3.0] - 2026-08-01

### Added

- Added four selectable dark Kelsier color themes—Ember Gold, Phthalo Green, Signal Coral, and Volt Lime—with locally persisted user selection.

### Changed

- Replaced embedded Kelsier UI and data-visualization colors with semantic theme tokens so future palettes can be added without component rewrites.
- Made Volt Lime the default Kelsier color theme while preserving locally saved theme choices.
- Centralized theme metadata and restored saved themes before first paint, with contract coverage keeping selectable themes aligned with their CSS token blocks.

## [0.2.5] - 2026-07-23

### Changed

- Added Storybook with React Vite, an accessibility addon, component-specific baseline Kelsier stories, and a CI build smoke check for the lightweight visual workbench.
- Pinned patched `js-yaml` 4.3.0 for TanStack Start's transitive XML tooling and documented the remaining development-only Sharp advisory blocked by Miniflare's exact dependency pin.

## [0.2.4] - 2026-07-11

### Changed

- Updated safer same-major dependencies: `@tailwindcss/vite` and `tailwindcss` 4.3.2, `@tanstack/react-router` 1.170.17, `@tanstack/react-start` 1.168.27, `@tanstack/router-plugin` 1.168.19, `lucide-react` 1.24.0, `@biomejs/biome` 2.5.3, `@types/node` 24.13.3, `vitest` and `@vitest/coverage-v8` 4.1.10, `tsx` 4.23.0, `vite` 8.1.4, `@cloudflare/vite-plugin` 1.44.0, `wrangler` 4.110.0, and `typescript` 7.0.2.
- Updated the pinned pnpm package manager from 11.9.0 to 11.11.0.

## [0.2.3] - 2026-06-26

### Changed

- Updated the pinned pnpm package manager from 11.5.3 to 11.9.0.
- Tightened agent-facing dependency maintenance guidance to require policy-compatible upgrades, narrow overrides, and exact command results in handoffs.
- Documented future release SBOM generation as a release artifact, without adding it to normal CI or committing generated SBOM files.

## [0.2.2] - 2026-06-25

### Changed

- Updated dependencies to latest policy-compatible versions: `tailwindcss` + `@tailwindcss/vite` 4.3.1, `vite` 8.1.0, `@cloudflare/vite-plugin` 1.42.2, `wrangler` 4.104.0, `@biomejs/biome` 2.5.1, `@playwright/test` 1.61.1, `@tanstack/react-router` 1.170.16, `@tanstack/react-start` 1.168.26, `@tanstack/react-devtools` 0.10.8, `@tanstack/devtools-vite` 0.8.1, `vitest` + `@vitest/coverage-v8` 4.1.9, `@vitejs/plugin-react` 6.0.3, `lucide-react` 1.21.0.
- Migrated `biome.json` to the 2.5.1 schema (`recommended` → `preset: "recommended"`).
- Tightened temporary transitive dependency overrides for current npm advisories while keeping direct TanStack pins exact.
- Ignored local Claude Code settings under `.claude/`.

## [0.2.1] - 2026-06-10

### Changed

- Updated all direct dependencies to latest compatible versions: Tailwind CSS 4.3.0, Vite 8.0.16, Wrangler 4.99.0, `@cloudflare/vite-plugin` 1.40.1, TanStack Router 1.170.15, TanStack Start 1.168.25, `@tanstack/router-plugin` 1.168.18, `@tanstack/react-router-ssr-query` 1.167.1, Playwright 1.60.0, Biome 2.4.16, and assorted minor bumps to React, lucide-react, tsx, and `@types/*` packages.
- Excluded `.claude/` directory from Biome's check scope to prevent false positives on Claude Code's space-indented settings files.

## [0.2.0] - 2026-05-28

### Added

- Added a Drizzle/PostgreSQL foundation with schema modules, relations, migrations, local seed data, and thin service-layer query helpers.
- Added Docker Compose local PostgreSQL development on `localhost:55432` for migrations, seed testing, and destructive resets.

### Changed

- Documented local database setup, Drizzle migration workflow, and the local Docker PostgreSQL default separate from hosted Neon environments.

## [0.1.3] - 2026-05-24

### Added

- Added a Kelsier-styled invalid route page for unknown URLs.

## [0.1.2] - 2026-05-18

### Added

- Added visible GitHub repository links to the Kelsier navigation and footer.

## [0.1.1] - 2026-05-17

### Changed

- Completed follow-up hardening for GHSA-g7cv-rxg3-hmpx / CVE-2026-45321 by normalizing TanStack packages to clean post-incident releases.
- Updated direct TanStack dependencies to clean post-incident versions and removed temporary transitive pnpm overrides.
- Reworked security hardening documentation into a standing baseline with historical incident context.
- Synchronized contributor, versioning, and README checklists with the current pnpm install and signature-audit workflow.
- Added CI enforcement for release-relevant PRs to update both `package.json` version and `CHANGELOG.md`.
- Included repository tooling scripts in the release-relevant version metadata check.

## [0.1.0] - 2026-05-10

### Added

- Initial MVP version marker for Project Kelsier.
- App version metadata exposed in the Kelsier footer.
- Versioning workflow notes for future release preparation.
