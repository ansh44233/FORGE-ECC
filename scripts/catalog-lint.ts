/**
 * Lints catalog/ with the FORGE quality gate. Exits 1 on any error.
 *
 *   npm run catalog:lint             # errors and a warning count
 *   npm run catalog:lint -- --verbose # list every warning too
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatLintReport, lintCatalog } from "../src/core/catalog-lint.js";
import { loadHarnessCatalog } from "../src/core/harness-catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const report = lintCatalog(await loadHarnessCatalog(path.join(root, "catalog")));
const verbose = process.argv.includes("--verbose");
const text = formatLintReport(verbose ? report : { ...report, warnings: [] });
console.log(verbose ? text : text.replace(/ 0 warnings\./, ` ${report.warnings.length} warnings.`));
if (!verbose && report.warnings.length) console.log(`  (${report.warnings.length} warnings hidden; run with --verbose)`);
process.exit(report.errors.length ? 1 : 0);
