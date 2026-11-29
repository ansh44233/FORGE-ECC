---
name: forge-debugging
description: Hypothesis-driven debugging from reproduction to regression test
---

<!-- Generated from catalog/skills/debugging/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Debugging

1. Reproduce reliably; record exact inputs and observed vs expected output.
2. List ranked hypotheses and the evidence that would separate them.
3. Bisect (`git bisect`, binary-search inputs, toggle components) instead of guessing.
4. Fix the root cause, not the symptom; add a regression test that fails without the fix.

## Verify
The regression test fails on the old code and passes with the fix, and the original reproduction steps no longer reproduce the bug.
