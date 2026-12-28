# Security Hardening

This document records Project Kelsier's baseline security posture for dependency management, GitHub Actions, releases, and incident response. Keep controls practical, reviewable, and proportional to an early-stage OSS SaaS project.

## Baseline

The repository should preserve these defaults unless a reviewed change explicitly explains why they need to move:

- Pin the project package manager in `package.json` `packageManager`.
- Require Node 26.15.0 or newer within the supported Node 26 line for the December 2026 runtime security fixes. `.nvmrc` records the tested 26.15.1 LTS baseline. Keep both documented accurately; npm dependency overrides do not patch Node's bundled libraries.
- Use `pnpm install --frozen-lockfile --ignore-scripts` in CI.
- Run `pnpm audit signatures` after dependency installation.
- Run `pnpm audit --audit-level moderate` in CI to reject known moderate-, high- and critical-severity vulnerabilities; preserve full audit results as well.
- Keep dependency build-script approvals in `pnpm-workspace.yaml` `allowBuilds`.
- Keep `engineStrict` and `strictDepBuilds` in `pnpm-workspace.yaml`.
- Keep the strict 24-hour release-age gate, fail-closed publication metadata, trust-downgrade rejection, and transitive exotic-source blocking in `pnpm-workspace.yaml`.
- Pin direct `@tanstack/*` dependencies to exact versions until maintainers intentionally relax that policy.
- Pin third-party GitHub Actions to full commit SHAs.
- Pin CI service containers to reviewed immutable image digests and disable persisted checkout credentials when later steps do not need authenticated Git access.
- Keep top-level GitHub Actions permissions minimal, usually `contents: read`.
- Do not let untrusted pull requests save dependency caches used by trusted jobs.
- Do not grant `id-token: write` to CI jobs that install or execute pull-request-controlled code.

## Compiler and test-tool maintenance preparation — December 28

The final commit group within the same 0.4.19 PR updates TypeScript 7.0.2 to 7.1.2, jsdom 31.0.1 to 31.3.0 and matched Vitest/coverage 5.1.1 to 5.1.2. This is minor/patch maintenance, not another Vitest major migration. Application, Cloudflare, Vite, React, Node and install policies remain fixed. Existing storage ownership, isolation, mocks, test discovery and coverage settings remain part of the regression contract.

The rate-limit browser test now coordinates its initial creation with the real local limiter window and verifies the burst does not cross the reset. It still requires initial 200, nine duplicate 409 responses, then 429 with Retry-After 60 and no-store headers, followed by successful deletion. No limiter bypass, extra mutation attempt, automatic retry or timeout increase is introduced. All 36 browser cases passed, and a separate late-minute run exercised the new wait path while preserving the same eleven-request sequence. A deterministic calculation check covered all 60,000 millisecond positions in a minute. System standby or unusually slow execution can still invalidate timing; preserve that evidence rather than loosening assertions.

The final local graph passes the full zero-finding audit, all 454 registry signatures, peer/engine and release-metadata checks, types, 177 unit tests, coverage, build, 400 streamed-body responses, 32 real database cases and production transport. Test populations, storage ownership/isolation and coverage scope remain intact. These are local observations; exact-head CI/review and the explicitly deferred deployment checks remain separate requirements.

## Cloudflare v2 migration preparation — December 28

This independently reviewed part of the single 0.4.19 maintenance PR migrates Cloudflare Vite plugin 1.70.1/Wrangler 4.166.0 to exact plugin 2.2.3/cf 1.4.0. It preserves the accepted routine dependency versions while retaining TypeScript 7.0.2, jsdom 31.0.1 and matched Vitest/coverage 5.1.1 until the later test-tool commit. The new graph removes the obsolete ws overrides with their parents and retains the independent patched Esbuild override. Typed account-specific configuration preserves compatibility settings, rate limits, Hyperdrives and staging-only cleanup.

Current-tree validation passed 177 unit tests, 32 real local database cases, all 400 streamed-body checks, production RPC error transport and a fresh 36-case browser suite. The full audit reports zero findings at every severity and all 452 registry signatures verify. Private bundle/generated-type inspection found no matching embedded environment-secret values or public source maps. The original browser run's five failures remain recorded: one request burst crossed a legitimate Miniflare minute reset, while four timeouts overlapped recorded system standby. No assertions, rate limits, retries or timeouts were changed; the boundary-sensitive test remains a reliability concern.

Dashboard-variable and secret retention uses experimental upload metadata. Prior independent local tests verified the intended metadata and both account artifacts on this exact tooling graph, but actual hosted preservation remains unverified. Current deployment checks and hosted access are deferred by the maintainer; no claim of successful deployment follows from this migration. Exact-head CI and review remain merge requirements; deployment and public launch need separate authorization. Earlier checkpoints below are dated observations, not descriptions of the active migration graph.

## December 28 routine-maintenance checkpoint

The routine set uses integrity-pinned pnpm 12.31.0, updated compatible TanStack/Vite packages, Postgres.js 4.4.0, matching Playwright browsers, Biome, typings and icons. Cloudflare remains Vite plugin 1.70.1 with Wrangler 4.166.0; all three scoped ws overrides and the independent Esbuild override remain required. TypeScript 7.0.2, jsdom 31.0.1 and matched Vitest/coverage 5.1.1 remain unchanged. The Cloudflare v2 migration and compiler/test-tool refresh are separate later changes.

Independent local validation of this graph passed 168 unit tests, 32 real database cases, all 36 browser cases, production RPC error transport, Worker dry run, 400 streamed-body checks and an actual Worker-driver queued-query/rollback probe. These security and behavioral checks passed again on the prepared working tree. The full audit reports zero findings at every severity, with all 499 registry signatures verified. Existing deprecations remain through legacy tooling; no install-policy exception or incompatible override was added to hide them. Release metadata awaits maintainer approval, followed by exact-head CI and review before merge. No hosted deployment, hosted database mutation or public launch is implied. Earlier dated checkpoints below retain their original versions and counts.

## December 23 security checkpoint

The initial full audit reported two moderate records for GHSA-rfgr-cjwv-66j6, affecting semver 6.3.1 through Babel and 7.8.5 through Sharp/Miniflare. Their parents' existing ranges admit patched 6.3.2 and 7.8.6. The targeted refresh resolves both patches, removes the obsolete exact 6.3.1 trust exception without adding another, and reports zero findings at every severity. Direct dependency versions and the ws overrides remain unchanged. CI now rejects moderate findings as well; a high-only passing audit was insufficient evidence of closure.

The Node security minimum is now 26.15.0 with tested pin 26.15.1, including the [December security release](https://nodejs.org/en/blog/release/v26.15.0/) fixes. Node is local/CI tooling, not Cloudflare's hosted runtime. The earlier checkpoints below are historical observations. These local changes do not deploy a Worker, update a hosted database or authorize public launch.

## December 2 dependency checkpoint

The initial December 2, 2026 full audit of the unchanged 0.4.14 dependency graph reported **one high finding**, with zero critical, moderate, low or informational findings; all 497 registry signatures verified. The earlier zero-finding audits below remain dated observations. The high-severity audit gate failed before remediation; valid signatures do not remediate a vulnerability.

[GHSA-37g9-w4hg-h9qr / CVE-2026-140009](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) affected the installed `ws@8.21.0` and `8.22.0`; its patched 8.x release is `8.23.0`. A malicious WebSocket peer can cause memory exhaustion through automatic Pong responses. The advisory entered GitHub's reviewed database on December 1, after the last recorded passing audit. Updating the Node runtime does not update this separately installed npm dependency.

Observed paths run through the Cloudflare Vite plugin, both Wrangler/Miniflare paths and TanStack devtools' event bus. The React devtools package is declared under `dependencies`, so an audit path marked `dev: false` is not by itself proof of a hosted application endpoint. Inspection of all 21 current production server source maps found no `ws` package sources. These observations support a tooling-exposure assessment; they do not establish absence of deployed exploitability, and no exploit was attempted. Review compatible parent updates or a narrowly scoped patched resolution, then rerun the dependency gate, both Miniflare paths and browser/transport checks before claiming remediation.

The Node 26.14.0 baseline passed unit, database, build, Worker body and production transport checks locally. The first browser run passed 35 of 36 cases, with one rate-limit exhaustion assertion returning 409 instead of 429; the isolated case and an unchanged full rerun passed. Its cause is unconfirmed. Passing behavior checks do not replace dependency auditing or authorize an app version bump, merge or deployment.

The subsequent December 2–3 local security remediation pins pnpm 12.26.0 with its artifact integrity, replaces Cloudflare/Miniflare's exact vulnerable `ws` pins with narrowly scoped 8.23.0 overrides, and refreshes TanStack's compatible transitive range to 8.23.1. The full audit then reports **zero findings at every severity**, with 497 registry signatures verified. Direct application dependency versions remained unchanged in this security checkpoint. The resolver also pruned Drizzle's unused optional Neon serverless peer; both authored database clients continue to use Postgres.js. No hosted deployment is implied by these local fixes.

pnpm 12.22–12.25 include security fixes to registry-change trust checks, credential handling and archive/package-name validation. On December 2, 12.26.0 was still on the `next-12` channel and inside the 24-hour cooldown, so the first installer checkpoint used 12.25.1. On December 3, 12.26.0 was stable and eligible; the follow-up checkpoint includes its additional shell-path, tar-parser and metadata-display fixes without a policy exception.

## Guest HTTP Controls

`src/server/guestRateLimit.ts` limits creation/replacement to 10 per minute and questionnaire reads, guest reads, saves, resume, and completion to 120 per minute. Deletion has a separate 120-per-minute key so exhaustion of the activity bucket does not itself block deletion. All keys contain a transient hash of Cloudflare's edge-provided `CF-Connecting-IP`; `X-Forwarded-For` and `X-Forwarded-Host` are not trusted for these decisions. Hosted requests without the edge address and limiter failures return 503 before database queries. Throttled requests return 429 with `Retry-After: 60`. Local development without an edge header uses a shared local-only key.

These [Cloudflare native limits](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) are approximate and local to a Cloudflare location. They do not guarantee a global request budget or defeat distributed attackers. Visitors behind one IP share limits; tune them from staging observations. Concurrent first starts before cookie receipt can issue separate guest sessions, bounded by creation throttling rather than the per-session unique index. Do not claim browser-wide uniqueness before a session exists.

Guest cookies are checked for the issued token format before lookup. New cookies are host-only, HttpOnly, SameSite=Lax, and Secure unless the actual request URL is explicitly local; forwarded host headers cannot disable Secure. Existing sessions are not extended by reads or starts. Every service operation still authorizes against the owning, unexpired guest credential, with continuation tokens additionally required for answer writes and completion.

The installed [TanStack default server-function middleware](https://tanstack.com/start/latest/docs/framework/react/guide/middleware) checks same-origin browser metadata. A new custom Start instance must explicitly retain CSRF protection. Browser security tests replay an authenticated request with cross-site and opaque origins (403), missing or incorrect owner cookies (404), invalid input (400), and a legitimate same-origin retry (200). They also exhaust a separate local creation bucket to verify 429, `Retry-After: 60`, no-store headers, and successful deletion while creation is throttled.

Dynamic Worker responses, including server-rendered guest data and errors, use `Cache-Control: private, no-store`. Static assets remain under the assets binding. Questionnaire error logging omits raw database exceptions. The public questionnaire is not cached yet; any later cache must exclude all guest entry, result, credential, and rendered private data.

Guest assessment handlers apply a function middleware boundary before TanStack serializes errors. Only authored `AssessmentRequestError` messages are public; unexpected database and runtime failures become a generic HTTP 500 with no-store headers and a generic log event. Do not pass raw database errors or user-provided text into that public-error class. An October 2026 local fault test reproduced SQL text in a creation failure before this boundary and verified redaction afterwards. CI preserves this contract with `pnpm test:transport`: the built app's creation request is replayed against an isolated failing local database connection, checking status, no-store headers, and SQL/secret redaction. The [November 22 deployment](staging-operations.md#november-22-deployment-checkpoint) included this boundary on both hosted targets; deliberate database-failure injection remained local and was not performed against hosted Neon.

Both rate-limit bindings must accompany the code when deploying. Local tests and generated configuration do not constitute hosted verification or public launch approval.

Local Playwright projects simulate separate client addresses through `CF-Connecting-IP` so their journeys do not exhaust one shared creation bucket. This leaves rate limits enabled and changes only local test metadata; hosted requests still rely on Cloudflare's edge-provided address.

Staging and dummy production currently share the same Neon database and database role. Host-only cookies separate normal browser sessions, but the hostname does not add an authorization boundary for a valid guest credential. Schema changes, credentials, and cleanup affect both targets. See the [shared-database decision and separation triggers](database.md#temporary-shared-hosted-database).

## Supply-Chain Controls

### pnpm

Project Kelsier uses pnpm through the `packageManager` field in `package.json`. When updating pnpm:

- Review the pnpm release notes and migration guide.
- Choose a reviewed stable patch release.
- Include Corepack's integrity suffix in `packageManager`.
- Regenerate `pnpm-lock.yaml` only when required.
- Run the validation checklist in this document.

Read the exact pnpm pin and integrity suffix from [`package.json`](../package.json) `packageManager`. The pnpm 12 lockfile includes a separate package-manager metadata document before the application dependency graph; retain both documents. Package-manager updates must preserve existing build approvals, strict engine checks, release-age gates, and trust controls.

pnpm v12 reads workspace install policy from `pnpm-workspace.yaml`, not from `package.json#pnpm` or non-registry `.npmrc` settings. Keep build approvals, strict engine/build enforcement, release-age controls, trust policy, exotic-source blocking, and temporary overrides there.

### Install Scripts

CI installs dependencies with `--ignore-scripts`. This prevents dependency lifecycle scripts from running during install.

Packages that legitimately require build scripts must be explicitly reviewed and listed in `pnpm-workspace.yaml` `allowBuilds`. Do not add `pnpm approve-builds` to CI; use it locally only as a review helper, then commit the explicit allow-list decision.

### Signature Audit

CI runs `pnpm audit signatures` after install. This verifies registry ECDSA signatures for packages when the registry publishes signing keys.

Signature auditing helps detect tampered package metadata or tarballs that do not match registry provenance. It does not replace vulnerability scanning, exact version pins, lockfile review, install-script restrictions, or maintainer judgment.

If a package registry does not publish signing keys, pnpm may skip signature verification for packages from that registry. Document skipped registries before treating the audit result as equivalent to a fully signed dependency graph.

### Vulnerability Audit

CI runs `pnpm audit --audit-level moderate` independently of signature verification. Signatures establish package provenance and integrity; the vulnerability audit checks the resolved graph against known advisories. Neither check replaces the other.

Dependency maintenance should also inspect lower-severity findings locally. If a compatible fix does not exist, document the residual risk and upstream blocker instead of forcing an incompatible transitive major version.

### Temporary Overrides

pnpm overrides are an incident response tool, not a permanent aesthetic layer. Use them only when a reviewed advisory or compatibility issue requires transitive dependency control.

Temporary overrides must:

- Live in `pnpm-workspace.yaml`.
- Include a clear reason in the PR description or nearby documentation.
- Have an explicit removal condition.
- Be removed once clean upstream versions are available and validation passes.

Prefer clean direct upgrades and a regenerated lockfile over long-lived transitive pins.

## Dependency Updates

Group compatible routine dependency updates and related GitHub Actions changes into useful reviewable commits. A maintainer-approved stack refresh can use one PR, with architectural tooling migrations and compiler/test-environment updates in distinct commits rather than one combined change. Preserve failure evidence and run the applicable security/regression checks on intermediate dependency graphs and the final PR graph. Use one app version increase against the PR base; do not create a separate PR or version bump for every package, commit or successful checkpoint.

Do not bypass the release-age cooldown without an explicit maintainer request for a reviewed emergency exception. A security-related task alone is not that exception. Prefer the newest policy-compatible version and document any upstream blocker; never silently weaken install policy to pass an audit.

If pnpm rejects an update because the release is inside the cooldown window, first look for the newest already-aged version that satisfies the same compatibility range. Treat committed cooldown bypasses, broad transitive overrides, and audit-only fixes that break tests as failed dependency maintenance.

When fixing advisories through `pnpm-workspace.yaml` overrides, prefer the narrowest compatible override and verify the parent package still works. Some packages import internal files from dependencies, so forcing a new major version can pass audit while breaking runtime or tests. If no compatible patched version exists, document the residual advisory and upstream blocker instead of hiding it with an unsafe override.

### Current Reviewed Exceptions

The 2026-10-16 CI audit identified [GHSA-qx66-fv34-fjm8](https://github.com/advisories/GHSA-qx66-fv34-fjm8), a critical reflected XSS vulnerability in TanStack Start server-function responses. The advisory entered GitHub's advisory database on 2026-10-15, after the previous passing audit. TanStack Start `1.168.60` resolves patched `@tanstack/start-server-core@1.169.39`; matching Router and router-plugin updates keep the framework graph aligned. This remediation uses upstream patches without new overrides or audit exceptions. Repository updates do not patch an existing hosted deployment; apply the tested update to staging separately before considering that deployment remediated.

The 2026-08-19 audit reported no known vulnerabilities. On 2026-09-12, [CI for commit 97aebb6](https://github.com/Project-Kelsier/project-kelsier/actions/runs/34693462674) failed `pnpm audit --audit-level high`, reporting two high and two moderate findings, including Sharp/libheif and JS-YAML. The database job passed. Those failures required dependency remediation and a fresh passing validation job; local behavioral tests did not replace the audit gate. These are historical checkpoints, not the current PR status.

The current reviewed override and removed exceptions in `pnpm-workspace.yaml` are:

- `@esbuild-kit/core-utils>esbuild` is overridden to the compatible patched `0.25.12` release for GHSA-67mh-4wv8-2f99 because Drizzle Kit's deprecated loader chain still requests an older Esbuild range. Remove the override once that parent chain resolves a patched version naturally.
- The three former ws overrides are removed in the December 27 refresh: Cloudflare Vite v2 and `cf` replace the old parent packages, and the graph resolves patched `ws@8.23.1` without overrides for GHSA-37g9-w4hg-h9qr. The historical selectors were `@cloudflare/vite-plugin@1.70.1>ws` and Miniflare `5.20261117.0-beta` / `5.20261119.0-beta`, each pinned to `ws@8.23.0`.
- The former Miniflare Undici/Sharp overrides remain removed. Both installed consumers, the Vite plugin and `cf`, now resolve `miniflare@5.20261217.1`; the streamed-body probe still exercises each consumer independently. The current graph contains Undici `8.13.1` / `8.14.1` and Sharp `0.35.5`. The intermediate Cloudflare-only graph used jsdom's `8.12.4` before the later test-tool update. Earlier November 16/19 paths and their patches remain historical evidence below. Do not force internal parent deduplication. Updating Node's bundled Undici does not patch these separate dependencies.
- The former exact `semver@6.3.1` trust exception is removed: Babel now resolves compatible patched 6.3.2 under the unchanged trust policy. The exception was historical metadata handling, not permission to retain a newly vulnerable release or force Babel onto semver 7.

The November 16, 2026 transitive remediation retained all direct dependency versions and the existing install policies. At that checkpoint the lockfile resolved launch-editor `2.14.2`, Zod `4.6.7`, Seroval `1.8.1` for TanStack and `1.6.12` for Solid, and Miniflare's Undici `7.30.1`. Both Seroval versions satisfied their parents' existing ranges; `seroval-plugins@1.6.9` retained its compatible `^1.0` peer. jsdom's independent Undici `8.12.2` was unchanged at that checkpoint. These were tested resolutions, not permanent extra overrides; subsequent checkpoints below record later changes.

The Undici findings addressed at this checkpoint are [GHSA-f72v-6w45-q472](https://github.com/advisories/GHSA-f72v-6w45-q472), [GHSA-4qv8-2p9j-2685](https://github.com/advisories/GHSA-4qv8-2p9j-2685), [GHSA-2m5v-pch6-74hx](https://github.com/advisories/GHSA-2m5v-pch6-74hx), [GHSA-4w7w-5xrc-9h26](https://github.com/advisories/GHSA-4w7w-5xrc-9h26), [GHSA-xjj6-f33q-929c](https://github.com/advisories/GHSA-xjj6-f33q-929c), [GHSA-qrxm-fqhp-jwvm](https://github.com/advisories/GHSA-qrxm-fqhp-jwvm), [GHSA-9fm3-97px-rjf6](https://github.com/advisories/GHSA-9fm3-97px-rjf6) and [GHSA-55wc-3pg8-jfw6](https://github.com/advisories/GHSA-55wc-3pg8-jfw6).

Full before/after audit and dependency-path checks first removed fourteen identified findings, leaving two moderate Vitest findings. The separately authorized matched Vitest/coverage `4.1.12` patch then removed those two. The subsequent pnpm `12.21.0` / Node-types `26.6.6` checkpoint preserved that result: the **final November 16 full audit reports zero known findings at every severity**, with registry signatures verified for all 516 packages. The extra package is pnpm's optional NetBSD executable in the package-manager lock document. Frozen install, approved rebuilds, quality/type/unit/coverage checks, production build, Worker dry run, database tests, browser/security tests and production error transport passed on the final graph. Passing `pnpm audit --audit-level high` alone does not mean the graph is free of advisories; always inspect and preserve the full audit, including moderate findings. These dated results do not establish that a hosted deployment is patched or guarantee the absence of unknown vulnerabilities.

The subsequent November 16 compatible TanStack maintenance checkpoint retained all three scoped overrides, the exact semver trust exception and the patched security resolutions. Its full audit again reported zero findings at every severity and verified all 516 registry signatures. Dependency scope checks, local assessment journeys, production RPC error transport and production artifact inspection passed; development editor/devtools modules were absent from the rendered production graph. These remain local observations, with hosted deployment validation separate.

The later jsdom 31.0.1 maintenance checkpoint moved its independent Undici dependency to 8.12.4; Miniflare's parent-scoped 7.30.1 override was retained at that checkpoint. Its full audit reported zero findings at every severity, with all 500 resolved packages passing signature verification. Vitest and coverage stayed at 4.1.12, including the existing Node Web Storage isolation flag. No optional canvas backend was introduced.

The subsequent Cloudflare tooling checkpoint uses Wrangler 4.162.0 and Vite plugin 1.69.1. Both replacement Miniflare paths resolve patched Undici/Sharp without the old overrides, as recorded above. Its full local audit reports zero findings at every severity, and all 481 packages verify signatures. The local body-rejection, browser CSRF, HMR, preview and production transport checks pass; remote Linux evidence and review remain merge gates. These checks do not establish hosted deployment readiness or close the related open upstream issues.

The former residuals were [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) and [GHSA-xp26-3454-mjgp](https://github.com/advisories/GHSA-xp26-3454-mjgp), affecting `@vitest/mocker@4.1.11` through Vitest and its matching coverage package. At that November 16 checkpoint, all resolved Vitest internals used `4.1.12`. Both advisories concern public mocker/interceptor WebSocket registration; no such registration was found in authored application or test configuration. Offline Windows probes verified allowed-file handling, rejection of forward/backslash traversal and quoted manual mock output without exposing a server or executing that output. Keep test tooling local. React and Vitest 5 were still deferred at that checkpoint, with the Vitest 4 Web Storage workaround retained. Absence of demonstrated application exploitability is distinct from patching an affected dependency.

The earlier Sharp and JS-YAML overrides were removed during the September package refresh. Sharp `0.35.4` addressed the earlier libheif advisory [GHSA-rgj7-g3m4-5g8c](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c); the October librsvg finding required a new Sharp override, now superseded by the patched upstream resolutions described above. The lockfile retains JS-YAML `4.3.2` within xmlbuilder2's `^4.1.1` range without an override, addressing [GHSA-2883-xcg3-v3hh](https://github.com/advisories/GHSA-2883-xcg3-v3hh). Keep both resolved paths patched during future lockfile updates.

The 2026-10-14 review identified [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) in `postcss-selector-parser@6.0.10`, pinned exactly by `@tailwindcss/typography@0.5.20`. The plugin was registered but no app route, component or story used its `prose` classes. Removing that unused plugin and its CSS registration removes the vulnerable parser from the dependency graph without forcing its fixed `7.1.6` major across the parent's pin. Tailwind CSS and the app's authored typography remain in use. If rich-text typography is needed later, review the plugin and its dependency advisories before reintroducing it.

The 2026-09-12 remediation also updated Vitest and its coverage package together to `4.1.11` for [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9). The fixes selected at that checkpoint were published in August and satisfied the existing 24-hour release-age gate; no trust or release-age bypass was added. The local audit then reported no known vulnerabilities and verified registry signatures for all 634 packages. Frozen installation, approved native rebuilds, version metadata, formatting, type checking, all 160 tests (including PostgreSQL), coverage, and the app build passed.

The later package refresh passed both database and validation jobs in [CI for commit eb154c6](https://github.com/Project-Kelsier/project-kelsier/actions/runs/36432036634). The 2026-09-28 local audit reported zero known vulnerabilities and verified 663 package signatures. These results apply to that dependency graph and checkpoint; require passing checks on the latest PR commit before merging.

For dependency maintenance PRs, run:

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

For meaningful UI, routing, or runtime changes, also run:

```bash
pnpm coverage
pnpm test:e2e
pnpm test:transport
```

## GitHub Actions

- Default workflow permissions should be `contents: read`.
- Add job-level permissions only for steps that demonstrably need them.
- Do not use `pull_request_target` for workflows that check out, install, build, test, or execute PR-controlled code.
- Forked PR workflows must not receive deployment secrets, publish tokens, Cloudflare credentials, npm credentials, or `id-token: write`.
- Privileged deployment and publishing workflows should run only on protected branches, protected environments, or explicit maintainer approval.
- Add `github.repository_owner` and branch guards to privileged jobs when a workflow could run in forks or mirrors.
- Pin third-party actions to full commit SHAs. Keep a comment with the readable version tag for maintenance.
- Workflows use `ubuntu-26.04` as an explicit runner baseline. Review image upgrades independently and validate PostgreSQL, native tooling and all Playwright browsers before switching.
- Validation and review checkouts disable credential persistence. The theming sync job retains credentials because its purpose includes pushing the merge back to `experiment/theming`.

SHA pinning prevents a moved tag from changing executed workflow code. Version tags are easier to update but trust the action maintainer and GitHub tag state at every run. For this project, use SHA pinning for CI and deployment workflows, then update pins through reviewed maintenance PRs.

### Review Assistant

The on-demand [Claude workflow](../.github/workflows/claude.yml) uses the job-scoped `GITHUB_TOKEN` with repository contents read access, comment/review write access, and Actions read access. It does not use a repository-write PAT. The mention condition only selects events; the pinned action separately checks the caller's repository write access and human identity. Keep bot and non-write-user exceptions unset. The workflow also sets `allow_fork_prs: false`; a maintainer mention does not override fork refusal.

The initial checkout explicitly selects the default branch without persisted checkout credentials. The action then fetches the PR head and restores its protected configuration paths from a trusted branch. For PRs by authors without write access that target another branch, the action uses the default branch (or an explicitly trusted `base_branch` input) for configuration. Its protections include root `AGENTS.md`, package-manager configuration and paths named by action inputs. Preserve `restrict_untrusted_prs: "true"`; its command deny list is additional protection, not a sandbox.

The workflow overrides the action's auto permission mode with `default`, limits built-in tools to `Read,Glob,Grep`, explicitly denies shell/edit/file-write tools, and uses `--strict-mcp-config` to load only the action-supplied MCP configuration. Comment updates and existing CI inspection remain available. These controls apply to maintainer-authored PRs too. Keep the review-only system instruction, but do not treat prose or an `allowedTools` list as a security boundary.

The action itself still installs tooling, invokes subprocesses, configures Git authentication, and holds the credentials required for review. Tool restrictions are not OS isolation or proof against prompt injection or a compromised upstream action. Review future action changes and any base-branch Claude hooks/MCP configuration before widening access. Never add deployment or database secrets to this job. Forked PRs remain ineligible for this action regardless of event type or caller privileges.

## Cache Security

- Do not allow untrusted PRs to save caches that privileged workflows later restore.
- Prefer separate restore and save steps.
- Allow cache saves only from trusted `push` runs on `refs/heads/main` or another protected branch.
- Disable automatic caching in both pnpm/action-setup (`cache: false`) and setup-node (`package-manager-cache: false`) so those actions cannot bypass the explicit save-step conditions.
- Include the Ubuntu baseline and runner architecture in cache keys and restore prefixes; `runner.os` alone does not distinguish Ubuntu releases with different native libraries.
- Treat dependency stores as executable inputs. A poisoned package store can be equivalent to code execution.
- If a privileged workflow is suspected of restoring a poisoned cache, delete repository Actions caches before rerunning release or deploy jobs.

## OIDC And Deployment

- Keep CI and deployment workflows separate.
- CI should not request `id-token: write`.
- Deployment workflows should request `id-token: write` only in the deploy job and only after branch, owner, and environment checks.
- Cloudflare deployment should use the minimum viable credential shape. Prefer OIDC or scoped Cloudflare API tokens over broad account tokens where supported.
- Store Cloudflare credentials only as GitHub environment secrets with required reviewer approval for production.
- Never expose Cloudflare, Neon, npm, GitHub publishing, or database credentials to pull request workflows.

## Database Secrets

- Local development should use Docker PostgreSQL with the non-secret development credentials documented in [`.env.example`](../.env.example).
- Keep Neon connection strings out of committed files. Use local untracked env files, password managers, or protected hosting secrets for hosted database credentials.
- Before running `pnpm db:migrate`, `pnpm db:seed`, destructive resets, or ad hoc database scripts, confirm `DATABASE_URL` points at the intended target.
- Do not run seed data or destructive local reset workflows against Neon unless the operation is explicitly planned and reviewed.

## Branch Protection

Require branch protection on `main`:

- Require pull requests before merging.
- Require at least one maintainer review.
- Require status checks for CI.
- Require branches to be up to date before merge when practical.
- Block force pushes and branch deletion.
- Restrict who can bypass protection.
- Require conversation resolution.

## CODEOWNERS

Add CODEOWNERS before the repo becomes broadly active. Recommended initial ownership:

- `.github/workflows/*`
- `package.json`
- `pnpm-lock.yaml`
- `pnpm-workspace.yaml`
- `wrangler.jsonc`
- `src/router.tsx`
- `src/routes/__root.tsx`

Changes to these files should require platform maintainer review.

## Commit And Release Hygiene

- Prefer signed commits for maintainers.
- Use protected GitHub environments for releases and production deploys.
- Require manual approval before npm publishing or Cloudflare production deploys.
- Keep release tokens out of local machines where possible.
- Rotate release credentials after any suspected install-time compromise.
- Keep `CHANGELOG.md` and `VERSIONING.md` aligned with releases.

## Dependency Automation

Use one dependency automation tool, not both Dependabot and Renovate.

Recommended starting point:

- Weekly dependency PRs grouped by ecosystem.
- Separate GitHub Actions updates from npm updates.
- Require CI before automerge.
- Do not automerge major framework, runtime, deployment, auth, database, or ORM updates.
- Keep direct `@tanstack/*` dependencies exact until maintainers intentionally relax that policy.

## Future npm Publishing

If this project later publishes packages:

- Use npm trusted publishing with GitHub OIDC from a dedicated release workflow.
- Keep publish jobs separate from test jobs that execute untrusted code.
- Do not grant `id-token: write` to jobs that install arbitrary PR dependencies.
- Use protected environments and maintainer approval for publish jobs.
- Publish from immutable release tags, not arbitrary branch pushes.

## Future Release SBOMs

When Project Kelsier starts tagging public releases, deploying production builds for real users, or needing partner/compliance evidence, generate a Software Bill of Materials as a release artifact.

Use pnpm's built-in SBOM command rather than committing generated SBOM files by default:

```bash
pnpm sbom --sbom-format cyclonedx --lockfile-only --out sbom.cdx.json
```

Treat SBOMs as release evidence for incident response and dependency review. Do not add them to the normal CI gate until release automation exists and the artifact storage location is clear.

## Secret Rotation

Rotate secrets immediately after:

- A CI job with secrets executes untrusted code.
- A dependency install runs a known malicious version.
- A maintainer machine with release credentials is suspected compromised.
- A Cloudflare, npm, GitHub, Neon, or database token appears in logs.

Maintain an inventory of GitHub repository secrets, environment secrets, Cloudflare tokens, npm publishing settings, and future Neon credentials.

## Database Runtime Boundary

Keep database clients split by runtime:

- `src/db/client.worker.ts` is the Cloudflare Worker application client. It uses Drizzle's Postgres.js driver with the generated `HYPERDRIVE` binding and creates a lightweight client per request.
- `src/db/client.node.ts` is for Node-only scripts, local seed work, migration support, and tests that need postgres-js. Do not import it from route, service, or Worker runtime modules.
- `src/db/client.ts` is a runtime-safe shared surface for environment parsing and `DbClient` typing. It must not import `postgres`, `drizzle-orm/postgres-js`, `node:*`, or other Node-only modules.

`src/db/client-boundary.test.ts` statically scans Worker-facing source files so concrete drivers remain isolated to `client.worker.ts` and `client.node.ts`, and the Node-only client cannot enter the Worker bundle by accident.

## Incident Response

If a developer machine or CI runner installed a known malicious dependency version, treat that host as compromised until proven otherwise.

Contain the affected host or runner and preserve logs, the lockfile, package artifacts, and other incident evidence before cleanup. From a trusted environment, revoke or rotate npm, GitHub, Cloudflare, database, SSH, and cloud credentials reachable from the affected system. Follow the investigation and containment guidance in [GitHub's incident-response guide](https://docs.github.com/en/code-security/tutorials/secure-your-organization/respond-to-a-security-incident).

Recover on a clean or rebuilt host using a trusted repository checkout and a fresh dependency store, without restoring suspect caches. Preserve the reviewed lockfile; if it includes an affected package, update the implicated dependency and review the resulting lockfile diff before reinstalling. Deleting the lockfile and resolving everything again obscures the original dependency graph and adds unrelated changes.

Run `pnpm install --frozen-lockfile --ignore-scripts`, signature and vulnerability audits, and review build approvals before running `pnpm rebuild` and the remaining dependency quality gate. Passing dependency checks does not establish that a compromised host is clean.

[`pnpm store prune`](https://pnpm.io/cli/store#prune) removes unreferenced packages; it is not a malware-removal or host-recovery procedure. Do not use it as evidence that an affected store or machine is trustworthy.

## Historical Incidents

### TanStack May 2026

GHSA-g7cv-rxg3-hmpx / CVE-2026-45321 was a malicious npm package publication incident affecting parts of the TanStack ecosystem. Affected package versions executed install-time malware through an injected optional dependency on `@tanstack/setup` from a GitHub commit, plus a `prepare` lifecycle script.

The active remediation for this repo is complete: use clean current TanStack versions, keep exact direct pins, avoid long-lived transitive overrides, preserve `--ignore-scripts` in CI, and keep both signature and known-vulnerability audits in the install path.

Historical indicators worth checking during forensic review:

- `@tanstack/setup`
- `github:tanstack/router#79ac49eedf774dd4b0cfa308722bc463cfe5885c`
- `router_init.js`
- `tanstack_runner.js`
- `litter.catbox.moe`
- `git-tanstack.com`
- `filev2.getsession.org`
- `seed1.getsession.org`

Sources:

- TanStack incident follow-up: <https://tanstack.com/blog/incident-followup>
- GitHub advisory: <https://github.com/TanStack/router/security/advisories/GHSA-g7cv-rxg3-hmpx>

The November 17 React programme uses React/DOM 19.3.1 and matched Vitest/coverage 5.1.0. The full local audit reports zero known findings at every severity and all 468 registry packages verify signatures. Browser-owned storage and cross-file isolation pass with and without the previous Node flag; Vitest 5 no longer needs that workaround. Local unit, database integrity, browser/security, Worker body rejection and production transport checks pass. These are local graph observations and do not update the hosted deployment.
Revalidation on 2026-11-21 for PR #50, after merged React/runtime, animation/identity and assessment-ordering PRs #47–#49, again reports zero known findings at every severity and 468 verified registry signatures. The repository candidate is app 0.4.14; these dependency and client changes have not been deployed by this verification.

The 2026-11-22 compatible maintenance refresh on the same branch uses matched Vitest/coverage 5.1.1 and updated TanStack Start/devtools, Lucide and Cloudflare tooling. The resolved graph reports zero known findings at every severity and 497 verified registry signatures, with no peer issues or install-policy exceptions. Unit and coverage checks, local database integrity, all three Playwright browsers, both-path streamed-body rejection, production transport and Worker dry-run validation pass. The SHA-pinned Claude action is 1.0.286; its caller checks and argument precedence were reviewed without invoking a hosted review or widening workflow permissions. App version remains 0.4.14, and no deployment is implied.
