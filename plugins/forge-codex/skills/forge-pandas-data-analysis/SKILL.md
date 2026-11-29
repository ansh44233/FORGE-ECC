---
name: forge-pandas-data-analysis
description: "Analyze data with pandas reproducibly: explicit dtypes, vectorized operations, validated joins and saved outputs"
---

<!-- Generated from catalog/skills/pandas-data-analysis/SKILL.md by scripts/build-plugin.ts. Edit the catalog, not this file. -->

# pandas data analysis

Results you can't reproduce aren't results.

## Loading
- Read with explicit `dtype`, `parse_dates` and `usecols`; check row counts and nulls after every load.
- Keep raw data read-only; write intermediate results to files.

## Transforming
- Vectorize; avoid `iterrows` and row-wise `apply` on large frames.
- Use `merge(..., validate='one_to_one')` (or `many_to_one`) and check row counts before and after joins.
- Avoid chained assignment; use `.loc` or `assign`.

## Reporting
- State the exact filters and date ranges; show counts with percentages.
- Save charts and tables from code, not manual edits.

## Verify
Re-run the notebook or script from a clean kernel and get identical outputs; assertions on row counts and key totals pass.
