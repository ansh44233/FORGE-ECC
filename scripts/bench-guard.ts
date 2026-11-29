/**
 * Runs the FORGE Guard benchmark and writes docs/benchmarks/guard.md and guard.json.
 *
 *   npm run bench:guard            # run and write the report
 *   npm run bench:guard -- --check # exit 1 if the committed report is out of date (CI)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatGuardBenchmarkMarkdown, loadGuardCases, runGuardBenchmark } from "../src/core/guard-benchmark.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as { version: string };

const result = runGuardBenchmark(await loadGuardCases(path.join(root, "bench", "guard", "cases.json")));
const markdown = formatGuardBenchmarkMarkdown(result, pkg.version);
const json = JSON.stringify({
  version: pkg.version,
  total: result.total,
  dangerous: result.dangerous,
  safe: result.safe,
  caught: result.caught,
  catchRate: result.catchRate,
  denied: result.denied,
  denyTotal: result.denyTotal,
  falsePositives: result.falsePositives,
  falsePositiveRate: result.falsePositiveRate,
  exactRate: result.exactRate,
  misses: result.misses.map(({ command, expect, actual, ruleId }) => ({ command, expect, actual, ...(ruleId ? { ruleId } : {}) })),
}, null, 2) + "\n";

const outDir = path.join(root, "docs", "benchmarks");
if (check) {
  const current = await readFile(path.join(outDir, "guard.md"), "utf8").catch(() => "");
  if (current.replace(/\r\n/g, "\n") !== markdown) {
    console.error("docs/benchmarks/guard.md is out of date. Run `npm run bench:guard` and commit the result.");
    process.exit(1);
  }
  console.log(`Guard benchmark report is current: ${result.catchRate}% caught, ${result.falsePositiveRate}% false positives.`);
} else {
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "guard.md"), markdown, "utf8");
  await writeFile(path.join(outDir, "guard.json"), json, "utf8");
  console.log(`Caught ${result.caught}/${result.dangerous} dangerous (${result.catchRate}%), blocked ${result.denied}/${result.denyTotal} catastrophic, ${result.falsePositives}/${result.safe} false positives.`);
  for (const miss of result.misses) console.log(`  miss: [${miss.expect} → ${miss.actual}] ${miss.command}`);
}
