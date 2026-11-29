---
name: forge-transactional-email
description: "Send transactional email reliably: provider SDK, queued sending, templates, deliverability and no PII leaks"
---

<!-- Generated from catalog/skills/transactional-email/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Transactional email

Users judge your product by whether the reset email arrives.

## Sending
- Send from a background job, never inline in the request; retry on provider errors.
- Use the provider's idempotency or dedupe so retries don't double-send.

## Content
- Templates with both HTML and plain text; escape all user content.
- No secrets in links beyond single-use tokens; tokens expire.

## Deliverability
- SPF, DKIM and DMARC configured for the sending domain.
- Handle bounces and complaints via webhooks; stop sending to hard-bounced addresses.

## Verify
In tests, use the provider sandbox or a fake transport and assert one email per event with the right recipient and an expiring link.
