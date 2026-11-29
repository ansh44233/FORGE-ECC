---
name: forge-runbooks
description: "Write operational runbooks that an on-call engineer can follow at 3am: symptoms, checks, safe actions, escalation"
---

<!-- Generated from catalog/skills/runbooks/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Runbooks

A runbook is a decision tree, not an essay.

## Structure
- Title matches the alert name; first line says what the alert means for users.
- Diagnosis: exact commands, dashboards and queries to run, with what good and bad output looks like.
- Mitigation: safe actions first (scale up, roll back, toggle a flag), destructive ones last and clearly marked.
- Escalation: who to page and when.

## Upkeep
- Link the runbook from the alert itself.
- Update it after every incident where it was wrong or missing.

## Verify
Someone who did not write it follows the runbook against staging (or a game day) and completes it without asking questions.
