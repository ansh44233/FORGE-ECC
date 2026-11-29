---
name: forge-oauth-oidc-integration
description: Integrate OAuth 2.0 and OpenID Connect login correctly with PKCE, state, token validation and account linking
---

<!-- Generated from catalog/skills/oauth-oidc-integration/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# OAuth and OIDC integration

Use a maintained library (Auth.js, openid-client, Authlib, Spring Security); never hand-roll token validation.

## Flow
- Authorization code flow with PKCE for all clients; never the implicit flow.
- Random `state` (and `nonce` for OIDC) bound to the session and checked on callback.
- Redirect URIs exactly allow-listed.

## Tokens
- Validate ID tokens: signature (via JWKS), `iss`, `aud`, `exp`, `nonce`.
- Store refresh tokens server-side, encrypted; never in localStorage.

## Accounts
- Link providers to accounts by verified email only; handle email changes at the provider.

## Verify
Tests cover a callback with a wrong `state`, an expired ID token and a wrong audience: all are rejected.
