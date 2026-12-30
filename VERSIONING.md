# Versioning

Project Kelsier uses `package.json` as the source of truth for the app version.

## Current Version

```bash
pnpm version:show
```

## Version Policy

- Use semantic versioning: `MAJOR.MINOR.PATCH`.
- Stay below `1.0.0` until the MVP product contract is stable.
- Use minor bumps for meaningful MVP feature increments.
- Use patch bumps for bug fixes, copy updates, and low-risk tooling changes.
- Release-relevant pull requests must update both `package.json` `version` and [`CHANGELOG.md`](./CHANGELOG.md).
- The new `package.json` version must be greater than the base branch version.

The increase is evaluated across the PR against its base, not required again for every implementation phase or review-fix commit. A coordinated upgrade PR can have several reviewable commits under one app version. Keep their release notes together under that version; do not bump separately for each commit unless the maintainer requests it. Unreleased changelog notes may be added without changing the app version; explicit maintainer instructions control when the next bump or release occurs.

Assigning an app version and documenting its changes does not authorize deployment, tagging, publishing, or public launch. Read the current repository version from [`package.json`](./package.json); the deployed staging version may differ. Public release remains on hold, with launch requirements recorded in [`docs/assessment-mvp.md`](./docs/assessment-mvp.md#public-launch-gate).

CI enforces this with `pnpm version:check`. The check compares a pull request with the base branch and fails when release-relevant files changed without a version increase and changelog update.

## Release Checklist

Before tagging a release, prepare the seeded local database and matching Playwright browsers using [the testing notes](./CONTRIBUTING.md#testing-notes), then run:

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

Then create a tag that matches the package version:

```bash
git tag v$(pnpm version:show)
```

Use `VERSION_CHECK_BASE_REF=<ref> pnpm version:check` to compare against a local base other than `origin/main`.
