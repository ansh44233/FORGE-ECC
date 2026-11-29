---
name: forge-code-review-checklist
description: Systematic review checklist for correctness, security, data, performance and tests
---

<!-- Generated from catalog/skills/code-review-checklist/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Code Review Checklist
Work through in order and stop to report blockers early:
1. **Intent** — does the change do what the description says, and nothing else?
2. **Correctness** — edge cases, error paths, concurrency, time zones, off-by-one.
3. **Security** — input validation, authz on every path, secrets, injection.
4. **Data** — migrations, backward compatibility, idempotency.
5. **Performance** — queries in loops, unbounded work, payload sizes.
6. **Tests** — would they fail without the change? Do they cover failure paths?
7. **Readability** — names, structure, comments that explain *why*.

## Verify
Every finding cites file:line and says what would break; for each claimed bug, describe or run the input that triggers it.
