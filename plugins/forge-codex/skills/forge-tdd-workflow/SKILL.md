---
name: forge-tdd-workflow
description: Test-driven development cycle with observed red and green evidence
---

<!-- Generated from catalog/skills/tdd-workflow/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# TDD Workflow

1. Write one failing test for the next behavior; run it and confirm it fails for the right reason.
2. Make the smallest change that passes; run the focused test.
3. Refactor with tests green.
4. Cover normal, boundary and failure cases. Keep tests deterministic (fake clocks, no real network).
5. Never claim a red→green cycle you did not observe.

## Verify
You saw the new test fail for the right reason before the change and pass after it, and the full suite is green.
