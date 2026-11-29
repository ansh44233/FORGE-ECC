---
description: Reproduce and fix a flaky test with repeated and randomized runs
argument-hint: <test name or file>
profile: full
tags: testing, flaky-tests
---

# /flaky-hunt
Use the FORGE **flaky-test-hunter** agent and the **flaky-tests** skill on `$ARGUMENTS`.

Measure the failure rate over repeated runs before and after the fix. Fix the root cause, never by adding retries or skips.
