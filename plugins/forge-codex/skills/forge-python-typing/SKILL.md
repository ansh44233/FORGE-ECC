---
name: forge-python-typing
description: Add precise Python type hints checked by mypy or pyright, with typed boundaries and minimal Any
---

<!-- Generated from catalog/skills/python-typing/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# Python typing

Types pay off most at boundaries: public functions, I/O, and data models.

## Practice
- Annotate public functions and class attributes; let locals be inferred.
- Model data with dataclasses, pydantic or `TypedDict`, not raw dicts.
- Use `Protocol` for duck typing, `Literal` and enums for fixed values, `TypeVar`/generics for containers.

## Strictness
- Enable strict mode incrementally per package; ban new `Any` and `# type: ignore` without a reason code.
- Install stub packages (`types-requests`) instead of ignoring imports.

## Verify
`mypy --strict` (or `pyright`) passes on the changed modules with no new ignores.
