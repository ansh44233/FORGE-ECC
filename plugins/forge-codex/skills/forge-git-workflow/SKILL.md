---
name: forge-git-workflow
description: Small focused commits, conventional messages and clean pull requests
---

<!-- Generated from catalog/skills/git-workflow/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Git Workflow

- Work on a branch; keep commits small and focused on one change.
- Conventional commit messages: `type(scope): summary` (feat, fix, refactor, docs, test, chore, ci).
- Never commit secrets, generated artifacts or unrelated formatting churn.
- Before a PR: rebase or merge the base branch, run checks, review your own diff.
- PR description: what, why, how verified (commands + results), risks.

## Verify
`git status` is clean, `git log` shows focused commits with clear messages, and the branch is up to date with its base with checks passing.
