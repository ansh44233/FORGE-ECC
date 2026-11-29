---
name: forge-forms-and-validation
description: Build forms with one validation schema shared by client and server, accessible errors and safe submission
---

<!-- Generated from catalog/skills/forms-and-validation/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Forms and validation

Validation on the client is for UX; validation on the server is for correctness. Do both from one schema when the stack allows.

## Schema
- One schema (zod, valibot, yup, pydantic, JSON Schema) defines types, constraints and messages; reuse it on both sides.
- Server rejects invalid input with field-level errors in a consistent shape.

## UX and accessibility
- Every input has a `<label>`; errors are linked with `aria-describedby` and announced.
- Validate on blur and submit, not on every keystroke; keep user input after an error.
- Disable the submit button while pending and prevent double submission.

## Safety
- Never trust hidden fields or client-computed prices/permissions.
- CSRF protection on cookie-authenticated forms.

## Verify
Submit the form with invalid data from the UI and directly against the API (curl or a test): both are rejected with field errors; a valid submit succeeds once even when clicked twice.
