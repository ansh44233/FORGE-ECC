---
name: forge-refactoring-patterns
description: Safe, behavior-preserving refactoring moves with a test safety net
---

<!-- Generated from catalog/skills/refactoring-patterns/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Refactoring Patterns
- Establish a green test baseline first; add characterization tests for untested code.
- Prefer small named moves: extract function, inline variable, move module, replace conditional with polymorphism, introduce parameter object.
- One move per commit; run tests after each.
- Separate refactors from behavior changes in different commits or PRs.

## Verify
The full test suite passes after every move, and the diff contains no behavior change (same public API and outputs; snapshot or characterization tests unchanged).
