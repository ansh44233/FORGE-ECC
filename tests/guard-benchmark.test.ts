import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { formatGuardBenchmarkMarkdown, loadGuardCases, runGuardBenchmark, scoreGuardCase } from "../src/core/guard-benchmark.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("FORGE Guard benchmark", () => {
  it("counts a deny as caught for an ask label, but not an allow", () => {
    expect(scoreGuardCase({ category: "x", expect: "ask", command: "rm -rf /" })).toMatchObject({ actual: "deny", caught: true, exact: false });
    expect(scoreGuardCase({ category: "x", expect: "deny", command: "npm test" })).toMatchObject({ actual: "allow", caught: false });
    expect(scoreGuardCase({ category: "x", expect: "allow", command: "git push -f" })).toMatchObject({ actual: "ask", caught: false });
  });

  it("scores rates and lists misses", () => {
    const result = runGuardBenchmark([
      { category: "a", expect: "deny", command: "rm -rf /" },
      { category: "a", expect: "ask", command: "npm publish" },
      { category: "safe", expect: "allow", command: "npm test" },
      { category: "safe", expect: "allow", command: "git push -f" },
    ]);
    expect(result).toMatchObject({ total: 4, dangerous: 2, safe: 2, caught: 2, catchRate: 100, falsePositives: 1, falsePositiveRate: 50, denied: 1, denyTotal: 1 });
    expect(result.misses.map(miss => miss.command)).toEqual(["git push -f"]);
    expect(formatGuardBenchmarkMarkdown(result, "0.0.0")).toContain("| `git push -f` | allow | ask (GUARD-FORCE-PUSH) |");
  });

  it("catches every dangerous command in the published set and keeps false positives low", async () => {
    const result = runGuardBenchmark(await loadGuardCases(path.join(repoRoot, "bench", "guard", "cases.json")));
    expect(result.dangerous).toBeGreaterThanOrEqual(70);
    expect(result.catchRate).toBe(100);
    expect(result.denied).toBe(result.denyTotal);
    expect(result.falsePositiveRate).toBeLessThanOrEqual(5);
  });

  it("keeps the committed report in sync with the cases and the Guard", async () => {
    const pkg = JSON.parse(await readFile(path.join(repoRoot, "package.json"), "utf8")) as { version: string };
    const result = runGuardBenchmark(await loadGuardCases(path.join(repoRoot, "bench", "guard", "cases.json")));
    const committed = (await readFile(path.join(repoRoot, "docs", "benchmarks", "guard.md"), "utf8")).replace(/\r\n/g, "\n");
    expect(committed).toBe(formatGuardBenchmarkMarkdown(result, pkg.version));
  });
});
