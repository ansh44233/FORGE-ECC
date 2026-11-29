---
name: forge-file-uploads
description: "Handle file uploads safely: size and type limits, direct-to-storage uploads, malware and path safety, and cleanup"
---

<!-- Generated from catalog/skills/file-uploads/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# File uploads

Uploads are untrusted input that is also large.

## Limits and validation
- Enforce a max size at the proxy and the app; reject before buffering the whole file.
- Check type by content (magic bytes), not by extension or `Content-Type` alone; allow-list types.
- Generate the stored file name yourself; never use the client name in a filesystem path.

## Architecture
- Prefer direct-to-storage uploads with short-lived presigned URLs; the app only records metadata.
- Serve user files from a separate domain or with `Content-Disposition: attachment` to avoid stored XSS.
- Images: strip EXIF metadata; generate resized variants asynchronously.

## Lifecycle
- Scan with antivirus where the risk warrants it; quarantine until scanned.
- Delete orphaned uploads (abandoned forms) with a lifecycle rule or job.

## Verify
Tests cover an oversized file, a disguised file (e.g. HTML renamed `.png`), and a path-traversal name (`../../x`); all are rejected.
