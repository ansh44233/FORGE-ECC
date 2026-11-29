---
description: Upgrade dependencies safely with changelog review and staged verification
profile: standard
tags: dependencies
---

# Dependency Upgrades
- Upgrade one package (or one coordinated group) at a time.
- Read the changelog/migration guide between current and target versions; list breaking changes.
- Update code, run typecheck and tests, then run the app's critical paths.
- Commit lockfile changes with the manifest change; note the upgrade reason in the commit message.

## Verify
Lockfile updated, typecheck and full tests pass, the critical path was exercised manually or in e2e, and the audit tool (`npm audit`, `pip-audit`, `cargo audit`) shows no new advisories.
