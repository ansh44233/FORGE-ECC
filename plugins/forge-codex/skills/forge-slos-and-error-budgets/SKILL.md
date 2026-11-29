---
name: forge-slos-and-error-budgets
description: Define SLIs, SLOs and error budgets from user journeys and alert on burn rate instead of noise
---

<!-- Generated from catalog/skills/slos-and-error-budgets/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# SLOs and error budgets

Measure what users feel, then alert only when it matters.

## Define
- Pick critical user journeys; define SLIs as good events / valid events (e.g. requests under 300 ms and not 5xx).
- Set SLO targets from current performance and business need (99.9% is ~43 minutes/month).

## Alert
- Multi-window burn-rate alerts (fast: 1h at 14x, slow: 6h at 6x) instead of static thresholds.
- Page for budget burn; ticket for slow degradation.

## Use the budget
- When the budget is exhausted, prioritize reliability work over features.
- Review SLOs quarterly.

## Verify
The SLI query returns sensible numbers on real or staging data, and a synthetic failure triggers the burn-rate alert in a test environment.
