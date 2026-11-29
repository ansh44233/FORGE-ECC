---
name: forge-license-compliance
description: Keep dependency licenses compatible with how the project is distributed, with automated checks and attribution
---

<!-- Generated from catalog/skills/license-compliance/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# License compliance

License risk depends on distribution: SaaS, shipped binaries and libraries carry different obligations.

## Policy
- Write down allowed licenses (MIT, Apache-2.0, BSD, ISC), review-required (MPL, LGPL) and blocked (AGPL/GPL for proprietary distribution, unknown).
- Check the project's own license matches its intent.

## Automation
- Run a license checker in CI (`license-checker`, `pip-licenses`, `cargo deny`, `go-licenses`) with the policy.
- Review new dependencies' licenses in PRs.

## Attribution
- Ship NOTICE/third-party license files when distributing binaries or bundles.

## Verify
The license check runs in CI and fails on a blocked license; state clearly that the result is not legal advice.
