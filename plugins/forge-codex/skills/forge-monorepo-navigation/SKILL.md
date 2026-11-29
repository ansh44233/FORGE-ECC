---
name: forge-monorepo-navigation
description: "Work effectively in monorepos: find owners, scope changes, run affected checks"
---

<!-- Generated from catalog/skills/monorepo-navigation/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Monorepo Navigation
- Find the workspace tool (pnpm/yarn/npm workspaces, Nx, Turborepo, Bazel) and its package graph.
- Scope work to the affected package; respect package boundaries and public entry points.
- Run checks for affected packages (`turbo run test --filter=...`, `nx affected`) before the full suite.
- Check CODEOWNERS for reviewers.

## Verify
Affected-package checks (`turbo run test --filter=...`, `nx affected -t test` or the workspace equivalent) pass, and no package imports another's private internals.
