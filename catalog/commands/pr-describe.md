---
description: Write a pull request description from the current branch's diff
argument-hint: [base branch]
profile: standard
tags: git, pull-requests
---

# /pr-describe
Use the FORGE **pr-describer** agent. Compare the current branch with `$ARGUMENTS` (default: the repository's default branch).

Output Summary, Changes, Testing (only commands actually run, with results), Risks and review focus, and Follow-ups. Do not push or open the PR unless asked.
