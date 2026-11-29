---
description: Audit agent configuration, hooks, MCP servers and code for security risks
---

<!-- Generated from catalog/commands/security-scan.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# /security-scan

1. If the FORGE CLI is available run `forge shield .` and include its findings.
2. Act as the FORGE **Security Reviewer** on the current changes and on agent surfaces: `.claude/settings*.json`, hooks, `.mcp.json`, `.cursor/`, `AGENTS.md`, CI workflows.
3. Report exploitable findings with severity, exploit scenario, fix and verification.
