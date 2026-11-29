---
name: forge-ci-cd-pipelines
description: Fast, secure and reproducible CI/CD pipelines
---

<!-- Generated from catalog/skills/ci-cd-pipelines/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# CI/CD Pipelines
- Run typecheck, lint, tests and build on every PR; make them required checks.
- Pin actions by version or SHA; least-privilege `permissions:`; no secrets on untrusted PR events.
- Cache dependencies by lockfile hash.
- Deploy from protected branches only, with preview environments and a rollback path.
- Scan agent configuration in CI: `forge shield . --fail-on high`.

## Verify
Push a branch: the pipeline runs green, a second run hits the dependency cache, and a deliberately failing test makes the pipeline fail.
