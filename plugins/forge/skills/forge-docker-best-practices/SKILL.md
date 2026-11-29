---
name: forge-docker-best-practices
description: Small, secure, reproducible container images
---

<!-- Generated from catalog/skills/docker-best-practices/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Docker Best Practices
- Pin base images by digest; prefer slim/distroless.
- Multi-stage builds; copy only build outputs into the final stage.
- Run as a non-root user; read-only filesystem where possible.
- Never bake secrets into layers; use build secrets or runtime env.
- `.dockerignore` excludes `.git`, `node_modules`, `.env`.

## Verify
`docker build` succeeds, `docker run --rm <image> id -u` is not 0, the image size is reported, and `docker history` shows no secrets in any layer.
