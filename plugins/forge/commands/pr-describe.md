---
description: "Write a pull request description from the current branch's diff"
argument-hint: "[base branch]"
---

<!-- Generated from catalog/commands/pr-describe.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# /pr-describe
Use the FORGE **pr-describer** agent. Compare the current branch with `$ARGUMENTS` (default: the repository's default branch).

Output Summary, Changes, Testing (only commands actually run, with results), Risks and review focus, and Follow-ups. Do not push or open the PR unless asked.
