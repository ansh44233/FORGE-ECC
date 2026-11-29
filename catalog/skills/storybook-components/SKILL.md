---
description: Document and test UI components in Storybook with stories per state, controls, interaction tests and a11y checks
profile: full
languages: react
tags: storybook, frontend, components, react
---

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
