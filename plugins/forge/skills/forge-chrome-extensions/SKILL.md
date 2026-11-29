---
name: forge-chrome-extensions
description: Build Chrome extensions on Manifest V3 with least permissions, service-worker lifecycle and safe messaging
---

<!-- Generated from catalog/skills/chrome-extensions/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Chrome extensions

Use in projects with a `manifest.json` declaring `manifest_version: 3`.

## Manifest
- Request the narrowest permissions and host permissions; prefer `activeTab` and optional permissions.
- No remote code: all scripts are bundled.

## Architecture
- Background service workers are ephemeral: persist state in `chrome.storage`, not globals.
- Content scripts talk to the page only via messages; validate every message and sender.

## Security
- Never inject untrusted HTML; use a strict extension CSP.
- Treat page data as hostile.

## Verify
Load the unpacked build in Chrome, exercise the feature after the service worker has been stopped (chrome://serviceworker-internals) and confirm no console errors.
