---
name: forge-mutation-testing
description: Measure test suite strength with mutation testing (Stryker, mutmut, PIT, cargo-mutants) and kill surviving mutants
---

<!-- Generated from catalog/skills/mutation-testing/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Mutation testing

Coverage says code ran; mutation testing says tests would notice if it were wrong.

## Running
- Scope runs to changed or critical modules; full runs are slow.
- Use the ecosystem tool: Stryker (JS/TS, C#), mutmut or cosmic-ray (Python), PIT (Java), cargo-mutants (Rust).

## Acting on results
- For each surviving mutant, add an assertion that distinguishes the behavior, or mark it equivalent with a reason.
- Track the mutation score for critical modules; don't chase 100% everywhere.

## Verify
Report the mutation score for the scoped module before and after, with the tests added to kill survivors.
