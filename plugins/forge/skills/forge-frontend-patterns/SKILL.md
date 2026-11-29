---
name: forge-frontend-patterns
description: Accessible, performant UI components with predictable state
---

<!-- Generated from catalog/skills/frontend-patterns/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Frontend Patterns

- Semantic HTML first; ARIA only to fill gaps. Keyboard and focus work everywhere.
- Keep state minimal and close to where it is used; derive instead of duplicating.
- Fetch on the server or with a cache layer; show loading, empty and error states.
- Measure bundle size and Core Web Vitals; lazy-load heavy routes and media.

## Verify
The changed screen shows correct loading, empty and error states (forced via network throttling or mocks), and the bundle-size report shows no unexpected growth.
