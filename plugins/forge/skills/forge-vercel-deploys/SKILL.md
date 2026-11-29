---
name: forge-vercel-deploys
description: "Ship on Vercel safely: environment variables per environment, preview protection, function limits and caching"
---

<!-- Generated from catalog/skills/vercel-deploys/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Vercel deploys

Use in projects with `vercel.json` or deployed to Vercel.

## Configuration
- Environment variables set per environment (Development, Preview, Production); secrets never in `NEXT_PUBLIC_*`.
- Preview deployments protected when they expose real data.

## Functions
- Know the runtime limits (duration, memory, payload); move long work to background jobs or queues.
- Set the region near the database.

## Caching
- Explicit cache headers or framework caching (ISR, `revalidate`); avoid caching personalized responses.

## Verify
The preview deployment builds, the changed routes return expected status and cache headers, and production env vars are not readable from the client bundle.
