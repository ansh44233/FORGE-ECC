---
name: forge-tailwind-css
description: "Style UIs with Tailwind consistently: design tokens in config, extracted components, accessible states and small CSS output"
---

<!-- Generated from catalog/skills/tailwind-css/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Tailwind CSS

Use in projects with a Tailwind config or `@tailwindcss/*` dependency. Check the major version (v3 config file vs v4 CSS-first `@theme`).

## Consistency
- Colors, spacing and fonts come from the theme; no arbitrary values (`w-[317px]`) unless one-off and justified.
- Repeated class lists become a component, not `@apply` everywhere.

## States and accessibility
- Every interactive element has `hover:`, `focus-visible:` and `disabled:` styles; visible focus rings.
- Dark mode via the project's chosen strategy (`dark:` class or media), applied consistently.

## Build
- Content paths cover every template so classes are not purged; no dynamic class names built from strings.

## Verify
Build the CSS and check that the classes you used exist in the output; tab through the changed UI to confirm focus states are visible.
