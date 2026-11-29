import { describe, expect, it } from "vitest";
import { lintCatalog } from "../src/core/catalog-lint.js";
import { loadHarnessCatalog, type CatalogItem } from "../src/core/harness-catalog.js";

const long = "Do the thing carefully. ".repeat(20);
function item(kind: CatalogItem["kind"], id: string, extra: Partial<CatalogItem> = {}): CatalogItem {
  return { kind, id, name: id, description: `A reasonably specific description for ${id}`, profile: "standard", tags: ["x"], body: `# ${id}\n\n${long}\n\n## Verify\nRun it.\n\n## Output\nReport.`, sourcePath: `${kind}s/${id}.md`, ...(kind === "agent" ? { tools: ["Read"] } : {}), ...extra };
}

describe("catalog quality gate", () => {
  it("passes a well-formed catalog", () => {
    const report = lintCatalog({ root: "/c", items: [item("agent", "a"), item("skill", "s"), item("command", "c")] });
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
  });

  it("fails thin, duplicate, mis-scoped and badly-tooled items", () => {
    const report = lintCatalog({ root: "/c", items: [
      item("skill", "thin", { body: "# Thin\nshort" }),
      item("skill", "dup1", { description: "Same words here for both items" }),
      item("skill", "dup2", { description: "Same words here for both items" }),
      item("skill", "elixir", { languages: ["elixir"] }),
      item("agent", "badtool", { tools: ["Read", "Teleport"] }),
      item("agent", "notools", { tools: [] }),
      item("command", "short", { description: "tiny" }),
    ] });
    expect(report.errors.map(f => `${f.item}:${f.rule}`).sort()).toEqual([
      "agent:badtool:agent-tool-unknown",
      "agent:notools:agent-tools",
      "command:short:description-short",
      "skill:dup2:description-duplicate",
      "skill:elixir:language-undetectable",
      "skill:thin:body-thin",
      "skill:thin:skill-verify",
    ]);
  });

  it("enforces the house style: Verify in skills, Output in agents, tags, and $ARGUMENTS use", () => {
    const report = lintCatalog({ root: "/c", items: [
      item("skill", "s", { body: `# S\n\n${long}` }),
      item("agent", "a", { body: `# A\n\n${long}` }),
      item("command", "c", { tags: [], argumentHint: "<x>" }),
    ] });
    expect(report.errors.map(f => `${f.item}:${f.rule}`).sort()).toEqual(["agent:a:agent-output", "command:c:command-arguments", "command:c:tags", "skill:s:skill-verify"]);
  });

  it("the shipped catalog has no errors or warnings", async () => {
    const report = lintCatalog(await loadHarnessCatalog());
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.counts.agent).toBeGreaterThanOrEqual(72);
    expect(report.counts.skill).toBeGreaterThanOrEqual(126);
  });
});
