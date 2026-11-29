---
name: forge-angular-apps
description: Build Angular features with standalone components, signals, typed reactive forms, lazy routes and OnPush change detection
---

<!-- Generated from catalog/skills/angular-apps/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Angular apps

Use in projects that depend on `@angular/core`. Check the major version first; APIs changed a lot between 14 and 17+.

## Components
- Standalone components; `ChangeDetectionStrategy.OnPush` by default.
- Signals (`signal`, `computed`, `input()`) for local and derived state; RxJS for streams and HTTP.
- Keep templates declarative: no method calls that do work, `@for` with `track`.

## Data
- HTTP through injectable services with typed responses; interceptors for auth and errors.
- Unsubscribe automatically with the `async` pipe or `takeUntilDestroyed()`.

## Forms and routing
- Typed reactive forms; validators match the API contract.
- Lazy-load feature routes; guards return `UrlTree` for redirects.

## Verify
`ng build` with no warnings you introduced, `ng test` (or Jest/Vitest) green, and `ng lint` clean.
