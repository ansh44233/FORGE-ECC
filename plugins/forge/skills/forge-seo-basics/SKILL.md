---
name: forge-seo-basics
description: "Make pages discoverable: titles, meta descriptions, canonical URLs, structured data, sitemaps and crawlable rendering"
---

<!-- Generated from catalog/skills/seo-basics/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# SEO basics

Technical SEO is mostly about not hiding content from crawlers.

## Per page
- Unique `<title>` and meta description; one `<h1>`; canonical URL; Open Graph and Twitter tags.
- Server-render or pre-render important content; don't require JavaScript to see it.

## Site
- `sitemap.xml` and `robots.txt`; no accidental `noindex` in production.
- Structured data (JSON-LD) for products, articles, FAQs where relevant.
- Fast pages: good Core Web Vitals, compressed images with `alt` text.

## Verify
Fetch the built page HTML without JavaScript (curl) and confirm the title, description, canonical and main content are present; validate JSON-LD with a schema validator.
