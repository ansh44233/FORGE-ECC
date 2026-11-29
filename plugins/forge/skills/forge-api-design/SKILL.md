---
name: forge-api-design
description: Design consistent, versionable HTTP/RPC APIs with validated inputs and clear errors
---

<!-- Generated from catalog/skills/api-design/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# API Design

- Resource-oriented names, consistent pluralization and casing.
- Validate request bodies at the boundary with a schema; reject unknown fields where safe.
- Consistent error shape: machine code, human message, request id. Correct status codes.
- Pagination (cursor-based for large sets), idempotency keys for unsafe retries, rate limits.
- Version deliberately; never break existing clients silently. Document with examples.

## Verify
A contract test (or the OpenAPI spec lint) covers the new endpoints, including one error response with the shared error shape and one paginated list.
