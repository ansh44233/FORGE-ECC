---
name: forge-object-storage
description: "Use S3-compatible object storage safely: private buckets, presigned URLs, lifecycle rules and correct keys"
---

<!-- Generated from catalog/skills/object-storage/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Object storage

Use for S3, GCS, Azure Blob, R2 or MinIO.

## Access
- Buckets private by default; block public access; serve through a CDN with signed URLs when needed.
- Presigned URLs are short-lived and scoped to one key and method.
- Least-privilege IAM per service; no long-lived keys in code.

## Keys and data
- Key layout by tenant/entity (`tenant/123/invoices/uuid.pdf`); never user-supplied paths.
- Set content type and cache headers on upload; enable server-side encryption.

## Lifecycle
- Lifecycle rules for temp uploads, old versions and logs; versioning on critical buckets.

## Verify
A test uploads via a presigned URL and confirms an expired or different-key URL is rejected; the bucket policy check shows no public access.
