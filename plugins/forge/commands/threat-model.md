---
description: Threat-model a feature or system before building it
argument-hint: "<feature or component>"
---

<!-- Generated from catalog/commands/threat-model.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# /threat-model
Use the FORGE **threat-modeler** agent and the **threat-modeling** skill on `$ARGUMENTS`.

1. Read the relevant code and design docs, then draw the data flow and the trust boundaries.
2. Walk STRIDE at each boundary.
3. Output the threat table and the top three mitigations to make before shipping, each with the test that proves it.
