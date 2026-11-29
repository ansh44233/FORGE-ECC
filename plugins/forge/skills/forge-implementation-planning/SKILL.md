---
name: forge-implementation-planning
description: Plan multi-file changes with ordered steps, acceptance criteria and risks
---

<!-- Generated from catalog/skills/implementation-planning/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Implementation Planning

1. Read existing conventions and the code paths you will touch.
2. State assumptions; ask when an answer changes the design.
3. Order the work so each step leaves the project building and tested.
4. Give each step a verification command.
5. Define observable acceptance criteria and a rollback.

## Verify
Every step in the plan names the command that verifies it, and the acceptance criteria are observable without reading the code.
