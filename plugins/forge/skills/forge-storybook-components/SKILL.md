---
name: forge-storybook-components
description: Document and test UI components in Storybook with stories per state, controls, interaction tests and a11y checks
---

<!-- Generated from catalog/skills/storybook-components/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Storybook components

Use in projects with a `.storybook/` folder.

## Stories
- One story per meaningful state: default, loading, empty, error, long content, disabled.
- Use args and controls instead of hard-coded props; mock data and network with decorators or MSW.

## Testing
- Interaction tests with `play` functions for behavior.
- Enable the a11y addon and fix violations.
- Visual regression via Chromatic or test-runner snapshots where the team uses them.

## Verify
`npm run build-storybook` succeeds and the Storybook test runner passes for the changed components.
