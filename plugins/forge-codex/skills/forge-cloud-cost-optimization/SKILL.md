---
name: forge-cloud-cost-optimization
description: Reduce cloud spend with right-sizing, autoscaling, storage lifecycle, egress reduction and cost-aware code
---

<!-- Generated from catalog/skills/cloud-cost-optimization/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Cloud cost optimization

Measure first: use the provider's cost explorer by service and tag before changing anything.

## Quick wins
- Delete idle resources: unattached volumes, old snapshots, unused load balancers and IPs, forgotten dev stacks.
- Lifecycle rules for logs and objects; cheaper storage classes for cold data.

## Structural
- Right-size from utilization metrics; autoscale with sane floors; spot/preemptible for batch and CI.
- Reduce egress: same-region traffic, private endpoints instead of NAT, CDN caching.

## Code
- Cache and batch expensive calls; avoid polling; cap LLM tokens and cache prompts.

## Governance
- Tag every resource with owner and environment; budget alerts per team.

## Verify
Report before/after cost for the changed resources from billing data, and confirm SLOs and latency did not regress.
