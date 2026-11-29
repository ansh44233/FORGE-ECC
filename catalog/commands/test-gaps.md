---
description: Find the highest-risk untested behavior in a change or module
argument-hint: [path or diff range]
profile: standard
tags: testing, coverage
---

# /test-gaps
Use the FORGE **test-gap-analyzer** agent on `$ARGUMENTS` (default: the current diff).

Run the coverage tool if the project has one. Output a ranked list of missing tests, each with an arrange/act/assert sketch. Offer to write the top three.
