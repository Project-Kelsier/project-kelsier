# Hosted staging and dummy-production operations

The Cloudflare Vite plugin v2 writes deployable output to `.cloudflare/output/v1`. Server code/maps are in `workers/default/bundle`; public assets are in `workers/default/assets`. Never copy server maps into public assets. Inspect generated code and maps for credentials or `.env` sources before deployment. The new local tooling does not establish that a v2 build has been deployed; the hosted checkpoint below remains historical evidence.

The maintainer explicitly placed public launch on hold on 2026-09-12. These operations cover staging and dummy production; neither label authorizes public launch or promotion. The decision table remains in [assessment-mvp.md](assessment-mvp.md#public-launch-gate). The repository version in [`package.json`](../package.json) may be newer than the last recorded hosted deployment.

## Hosted targets

The maintainer confirmed these roles and approved temporarily sharing the existing Neon database on 2026-10-16. See [the database decision and separation triggers](database.md#temporary-shared-hosted-database). Worker names are `project-kelsier` in both accounts; always select the account explicitly.

| Target           | URL                                                  | Cloudflare account ID              | Hyperdrive ID                      | Scheduled cleanup                    |
| ---------------- | ---------------------------------------------------- | ---------------------------------- | ---------------------------------- | ------------------------------------ |
| Staging          | <https://project-kelsier.mindphreak.workers.dev/>    | `91a80a519a166e4f74105b8868ab2c4f` | `280a2e296ce34b2796b63a6ed11f568a` | `17 3 * * *` for the shared database |
| Dummy production | <https://project-kelsier.curiousphreak.workers.dev/> | `6015d7a8e1e0a004f327dc612cdd50b1` | `fb35dd8042e34e078d63b3f15f315c07` | None; staging owns cleanup           |

Both Hyperdrive configurations disable query caching. Dummy production uses an origin connection limit of five to limit its additional pool demand. No credentials belong in this table or a committed deployment config.

### November 22 deployment checkpoint

The latest recorded hosted verification is **2026-11-22**, after PR #50 merged. Both accounts received the same **0.4.14** build from main commit `f08a62f3d9b960e7374dcd2fbbb1660b0b1c8036`, with dashboard variables preserved. At that checkpoint, each version served 100% of traffic:

| Target           | Verified Worker version                | Previous version / rollback target     |
| ---------------- | -------------------------------------- | -------------------------------------- |
| Staging          | `0d900e23-6832-4137-943f-6ec8055b8f44` | `fc204b99-06ca-4b34-ba97-4c7dc5a9076a` |
| Dummy production | `8b26ad6a-65df-4749-8a2c-a3a1db1fccc5` | `272b20c5-89d6-4df3-ae2b-9986e249d5fc` |

Metadata checks verified the account-specific Hyperdrives, both rate-limit bindings, unchanged compatibility settings, staging's daily cron and no dummy-production cron. Hosted checks on both URLs passed for version rendering, hydration, private/no-store pages, secure guest cookies, answer persistence, completion/reload, one resume, deletion, cross-site rejection (403), anonymous rejection (404) and an owned retry (200). Two disposable attempts per target were removed; no hosted migration or seed was performed. These are dated observations, not a new verification of current availability, ongoing cleanup execution or independent reviewer approval. Public launch remains on hold.

Historical deployment evidence on 2026-10-16: merged commit `1b369ae` (app `0.4.4`) was active at 100% on staging as Worker version `93095658-3eec-44c4-8d14-7e7050a043a0` and dummy production as `272b20c5-89d6-4df3-ae2b-9986e249d5fc`. Both sites passed hosted checks for page responses, no-store headers, secure guest cookies, cross-site/anonymous write rejection, completion and reload, exactly one resume, and deletion. Disposable test attempts were removed. The shared database already had all 13 reviewed migrations; no hosted migration or seed was needed. API verification confirmed staging's daily cron and an empty dummy-production schedule. Later deployment checkpoints supersede these versions. These checks verify configuration, not execution of the next scheduled cleanup or the independent reviewer launch gate.

### Deploying the same build to both accounts

Historical staging-only driver verification on 2026-11-16: app **0.4.10** from `chore/postgres4-compatibility` was deployed as Worker version `fc204b99-06ca-4b34-ba97-4c7dc5a9076a`. This was a pre-merge Postgres.js 4.1.1 candidate based on the merged 0.4.8 routine stack; the separate Cloudflare 0.4.9 tooling PR was not included. Hosted checks passed through staging Hyperdrive for private page responses, secure guest cookies, cross-site/anonymous rejection, saved answers, completion/reload, single resume and deletion. Both owned synthetic attempts were removed. No schema/seed change was made. At that checkpoint, dummy production retained its 0.4.4 deployment. Staging preserved its Hyperdrive, rate-limit bindings and daily cron; this check did not verify execution of the next cleanup invocation or authorize public launch. The then-recorded staging rollback target was `93095658-3eec-44c4-8d14-7e7050a043a0`; use the latest checkpoint above for the November 22 rollback targets.

[`cloudflare.config.ts`](../cloudflare.config.ts) now owns both targets. `staging` selects mindphreak and its cleanup schedule; `dummy-production` selects curiousphreak and has no scheduled cleanup. Default development/production build modes select staging. Build each target separately: v2 records the account and mode in its output, and rejects a conflicting account override rather than retargeting that artifact. Remove an inherited `CLOUDFLARE_ACCOUNT_ID` override or ensure it matches the selected target.

These commands only build and validate locally, without credentials or API requests:

```bash
pnpm build:staging
node scripts/check-cloudflare-artifact.mjs staging
pnpm worker:check
pnpm build:dummy-production
node scripts/check-cloudflare-artifact.mjs dummy-production
pnpm worker:check
```

The complete deployment scripts can also be checked offline with `pnpm run deploy --dry-run` and `pnpm run deploy:dummy-production --dry-run`. They build the named target explicitly, then call `cf deploy --prebuilt` with the matching profile and `--no-provision`; missing resource identifiers must fail instead of creating resources. This avoids the pinned CLI's observed rejection of forwarding `--mode` to its detected Vite build command. Always include `run`: bare `pnpm deploy` is pnpm's workspace-packaging command, not this project's deployment script. Successful dry runs do not verify authentication, hosted resource access or actual variable preservation.

Inspect `.cloudflare/output/v1/config.json` for the account/mode and `workers/default/worker.config.json` for bindings, cron and retention metadata. `pnpm preview` builds the default staging target before preview; use `pnpm exec vite preview` immediately after a named build to preview that build without changing its mode. Runtime Hyperdrive local overrides still point to Docker, never hosted Neon.

The project-local `cf` CLI has its own named authentication profiles; do not assume the old Wrangler login has been imported. After separately authorized sign-in, create the intended profiles with `pnpm exec cf auth create mindphreak` and `pnpm exec cf auth create curiousphreak`. List local profiles with `pnpm exec cf auth list`. Credentials stay in the CLI's credential store, never in tracked files or logs. Authentication and deployment were not performed during the local migration.

Only after explicit deployment approval and account/rollback verification, run `pnpm run deploy` for staging. Verify its active version, retained bindings, daily schedule and cleanup execution before separately approving dummy production.

### Dummy-production schedule gate

The pinned converter omits the cron update for an empty trigger list. An existing schedule can survive a deploy. Only the named staging build accepts the expected cron. The default production build selects staging resources for preview but disables cleanup.

1. In curiousphreak, inspect **project-kelsier** Cron Triggers. With schedule-change authorization, remove any existing triggers in the dashboard and confirm the list is empty. Never remove the mindphreak staging cron.
2. Provide `DUMMY_SCHEDULE_READ_TOKEN` through the process environment with Workers Scripts Read scoped to curiousphreak. Keep it out of files, logs and command arguments. The CLI still deploys with the curiousphreak profile.
3. Run `pnpm run deploy:dummy-production`. The wrapper checks the [Cloudflare schedules endpoint](https://developers.cloudflare.com/api/workers/scripts/schedules/methods/get/) before and after deployment. A missing token, API error, unexpected response or nonempty schedule fails the command. A failed postcheck may mean the new version is already live. Stop promotion, inspect the active version and resolve the schedule before proceeding. Recheck schedules after rollback too.
4. Do not bypass the wrapper with a direct CLI deployment. Offline `--dry-run` skips both hosted reads and cannot establish schedule state.

`cf` has no `--keep-vars` flag. The config explicitly retains `plain_text`, `json`, `secret_text` and `secret_key` through the supported `unsafe.metadata.keep_bindings` upload hook, matching the old variable/secret preservation behavior. Inspect those four values in each offline dry run; the CLI labels this metadata hook experimental. Local inspection does not replace a separately authorized staging verification of actual retained dashboard variables and secrets before dummy-production promotion.

Do not edit account IDs in generated output or reuse a staging artifact for the other account. Record the previous and new Worker version IDs, verify active deployment/bindings, and smoke-test each hostname using only disposable guest attempts. Check private pages, secure cookies, persistence, deletion, and cross-site/anonymous write rejection. Apply any separately reviewed shared-schema migration once, not once per account. Rollback must restore the recorded previous Worker version in the same account, preserving bindings and staging-only cron; use the authenticated CLI/dashboard only with explicit authorization. Neither this procedure nor a merged tooling PR authorizes public launch.

## Cleanup verification

Historical deployment evidence (2026-09-12): Worker `project-kelsier`, app version `0.4.0`, was deployed as `7f3fde5d-777d-438d-afa0-f814ec8b12a5`. Its first scheduled invocation was due 2026-09-13 at 03:17 UTC; verification of that run has not been recorded here. This historical snapshot does not establish the currently deployed version or ongoing cleanup health; the latest deployment checkpoint is under [hosted targets](#hosted-targets).

Before each check, identify the active Worker version and its deployed schedule. The repository config specifies `17 3 * * *` (daily at 03:17 UTC). Check a recent expected invocation and allow a 15-minute investigation window for execution and log ingestion; do not report a missed run before it is due.

The definitions in [staging-monitoring.json](staging-monitoring.json) are saved-query creation bodies for `POST /accounts/{account_id}/workers/observability/queries`. Check existing names before creating duplicates. For read-only verification, pass a definition's `parameters` to `POST /accounts/{account_id}/workers/observability/telemetry/query`, with `dry: true`, `view: "events"`, a query ID, and explicit `timeframe.from`/`timeframe.to` Unix milliseconds. Account ID: `91a80a519a166e4f74105b8868ab2c4f`. Use an authenticated connector or approved credential store; never commit tokens.

Verify the success belongs to the current Worker version and expected scheduled day. Record UTC time, version ID, deleted-session count, and duration. Zero deletions is valid when nothing has expired. A missing success needs investigation even if failures are zero: a missing invocation or unavailable telemetry cannot log a failure. Inspect scheduled invocation exceptions too, since an early failure may not reach the structured logger.

On failure, inspect sanitized `deletedGuestSessions` and `batches`; earlier batches remain committed. Investigate connectivity, lock contention, backlog, and invocation limits before retrying. Do not change expiry dates, discard guest records, or repeatedly trigger a failing job to make the check green. Any rollback should use the actual preceding Worker version; leave additive migration 0012 in place.

## Notification acceptance

Proposed staging conditions to configure once supported access is available:

- At least one `assessment_cleanup_failed` event for this Worker within 15 minutes; also cover scheduled invocation exceptions before the logger.
- No success by 03:32 UTC after the daily scheduled run, with telemetry availability checked before concluding cleanup failed.
- Notify the approved recipient, `curiousphreak@gmail.com`, with Worker name, UTC time, event category, partial-deletion count if available, and a dashboard link. Exclude SQL, cookies, credentials, request bodies, and answers.

A notification destination does not define an alert condition. A saved query does not schedule evaluation or deliver alerts. A provider test email proves delivery only; a controlled rule test is also required. Use a synthetic test isolated from real cleanup rather than causing a hosted database error. Enabling delivery and sending a test require explicit authorization to send messages; none were sent during this preparation.

On 2026-09-12 the runtime available-alerts response exposed `workers_observability_alert` with `FIRING_FAILED` and `NORMAL` statuses, but the public OpenAPI notification enum omitted that type and exposed no Workers alert-rule creation endpoint. This is a dated access finding; verify the currently supported dashboard or API workflow before enabling a destination. Do not substitute an unfiltered account-wide policy for a Worker-specific rule.

## Independent deletion exercise

A reviewer other than the implementer should use a fresh staging browser session, start a disposable attempt, complete it, then reload to verify persistence. Open deletion confirmation, cancel once, then confirm deletion. Reload and verify the result is gone and the start action returns. Repeat deletion on an incomplete attempt after reload without consuming its resume. Record date, browser, reviewer, and observed results, without cookies or answers. Implementer smoke tests do not satisfy this independent-review gate.

## Evidence and access limits

The exact query filters ran successfully on 2026-09-12 over the preceding and current day: two cleanup successes under the previous Worker version and zero structured failures. Saving through the Cloudflare connector returned `10000: Authentication error`; no saved-query IDs were returned. Notification policies were empty at the deployment check. Definitions are prepared locally; saved queries, active alert rules, and delivery remain unverified.

References: [Workers Query Builder](https://developers.cloudflare.com/workers/observability/query-builder/) and [Workers API](https://developers.cloudflare.com/api/resources/workers/).
