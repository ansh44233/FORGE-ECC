---
name: forge-context-budget
description: Keep agent context small and relevant to save tokens and improve accuracy
---

<!-- Generated from catalog/skills/context-budget/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Context Budget

- Search before reading: locate with grep/glob, then read only the relevant ranges.
- Summarize long tool output; keep exact error lines, drop noise.
- Write durable decisions to memory or a checkpoint instead of carrying them in context.
- Start a fresh session with a handoff when the context is mostly stale history.

## Verify
Run `forge context .` (or `/context-budget`) before and after and report the token difference for what each session loads.
