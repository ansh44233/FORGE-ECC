---
name: forge-grpc-services
description: Design gRPC services with backward-compatible protobufs, deadlines, status codes and streaming done right
---

<!-- Generated from catalog/skills/grpc-services/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# gRPC services

Use when the project has `.proto` files.

## Protobuf evolution
- Never change a field number or type; reserve removed numbers and names.
- New fields are optional; enums start with an `UNSPECIFIED = 0` value.
- Run `buf lint` and `buf breaking` against the main branch.

## Calls
- Every client call sets a deadline; servers check context cancellation.
- Map errors to proper status codes (`INVALID_ARGUMENT`, `NOT_FOUND`, `UNAVAILABLE`), with details, not `UNKNOWN`.
- Retries only for idempotent methods, via service config.

## Streaming
- Handle backpressure and client cancellation; bound message sizes.

## Verify
`buf breaking` passes against the base branch and the service tests exercise one error status and one deadline-exceeded case.
