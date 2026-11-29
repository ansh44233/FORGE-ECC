---
description: Review how personal data flows through a change or the codebase
argument-hint: [path or feature]
profile: standard
tags: privacy, security
---

# /privacy-review
Use the FORGE **privacy-reviewer** agent and the **pii-and-privacy** skill on `$ARGUMENTS` (default: the current diff).

List every personal-data field touched, where it is stored, logged or sent, and the gaps in retention and deletion, with fixes.
