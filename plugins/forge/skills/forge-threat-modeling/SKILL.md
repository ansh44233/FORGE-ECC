---
name: forge-threat-modeling
description: "Threat-model a feature before building it: assets, entry points, trust boundaries, STRIDE threats and controls"
---

<!-- Generated from catalog/skills/threat-modeling/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Threat modeling

Do this for anything touching auth, money, personal data, file handling, agents/tools or a new external integration.

## Steps
- Draw the data flow: actors, services, stores, and arrows for every data movement.
- Mark trust boundaries where data moves between privilege levels.
- For each boundary, walk STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.
- For each credible threat: existing control, gap, and the cheapest effective mitigation.
- Record decisions and accepted risks in the design doc or an ADR.

## Verify
Every identified high-risk threat has either a mitigation with a test or an explicitly accepted risk with an owner.
