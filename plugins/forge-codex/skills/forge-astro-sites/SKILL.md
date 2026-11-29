---
name: forge-astro-sites
description: "Build fast content sites with Astro: islands only where needed, content collections and static-first rendering"
---

<!-- Generated from catalog/skills/astro-sites/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Astro sites

Use in projects that depend on `astro`.

## Rendering
- Ship zero JavaScript by default; add `client:visible` or `client:idle` islands only for interactive parts.
- Choose static output unless a page truly needs request-time data.

## Content
- Content collections with a schema (`defineCollection` + zod) so bad frontmatter fails the build.
- Images through `astro:assets` for sizing and formats.

## SEO
- Per-page title, description, canonical URL and Open Graph tags; generate a sitemap.

## Verify
`astro check` and `astro build` pass; Lighthouse on a built page shows no new JavaScript beyond the islands you added.
