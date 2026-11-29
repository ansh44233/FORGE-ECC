import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  CODEX_MARKETPLACE_FILE,
  CODEX_PLUGIN_DIR,
  MARKETPLACE_FILE,
  PLUGIN_DIR,
  buildClaudePlugin,
  buildClaudePluginFromRepo,
  checkPlugin,
  guardedHookCommand,
  writePlugin,
  type PluginMetadata,
} from "../src/core/claude-plugin.js";
import type { CatalogItem, HarnessCatalog } from "../src/core/harness-catalog.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const metadata: PluginMetadata = {
  version: "9.9.9",
  description: "Test plugin.",
  homepage: "https://example.test/",
  repository: "https://example.test/repo",
  license: "MIT",
  author: { name: "Test", url: "https://example.test/author" },
  keywords: ["test"],
};

function item(kind: CatalogItem["kind"], id: string, extra: Partial<CatalogItem> = {}): CatalogItem {
  return { kind, id, name: id, description: `${id}: does things`, profile: "minimal", tags: [], body: `# ${id}\n\nBody.`, sourcePath: `${kind}s/${id}.md`, ...extra };
}

const catalog: HarnessCatalog = {
  root: "/catalog",
  items: [
    item("agent", "architect", { tools: ["Read", "Grep"] }),
    item("skill", "tdd-workflow"),
    item("command", "plan", { argumentHint: "<goal>" }),
    item("rule", "security", { language: "common" }),
  ],
};

const temps: string[] = [];
afterEach(async () => {
  await Promise.all(temps.splice(0).map(dir => rm(dir, { recursive: true, force: true })));
});

describe("Claude Code plugin builder", () => {
  it("maps agents, skills and commands into plugin paths and skips rules", () => {
    const build = buildClaudePlugin(catalog, metadata);
    const paths = build.files.map(file => file.path);
    expect(paths).toContain(`${PLUGIN_DIR}/agents/forge-architect.md`);
    expect(paths).toContain(`${PLUGIN_DIR}/skills/forge-tdd-workflow/SKILL.md`);
    expect(paths).toContain(`${PLUGIN_DIR}/commands/plan.md`);
    expect(paths).toContain(`${PLUGIN_DIR}/hooks/hooks.json`);
    expect(paths).toContain(`${PLUGIN_DIR}/.claude-plugin/plugin.json`);
    expect(paths).toContain(MARKETPLACE_FILE);
    expect(paths.some(p => p.includes("security"))).toBe(false);
    expect(build.counts).toEqual({ agents: 1, skills: 1, commands: 1, hooks: 2 });
  });

  it("writes Claude Code frontmatter with names and quotes values YAML could misread", () => {
    const build = buildClaudePlugin(catalog, metadata);
    const agent = build.files.find(file => file.path.endsWith("forge-architect.md"))!.content;
    expect(agent.startsWith("---\nname: forge-architect\ndescription: \"architect: does things\"\ntools: Read, Grep\n---\n")).toBe(true);
    const command = build.files.find(file => file.path.endsWith("commands/plan.md"))!.content;
    expect(command).toContain('argument-hint: "<goal>"');
  });

  it("produces a valid marketplace that points at the plugin directory", () => {
    const build = buildClaudePlugin(catalog, metadata);
    const marketplace = JSON.parse(build.files.find(file => file.path === MARKETPLACE_FILE)!.content);
    expect(marketplace.name).toBe("forge");
    expect(marketplace.plugins).toHaveLength(1);
    expect(marketplace.plugins[0]).toMatchObject({ name: "forge", source: `./${PLUGIN_DIR}`, version: "9.9.9" });
    const plugin = JSON.parse(build.files.find(file => file.path.endsWith("plugin.json"))!.content);
    expect(plugin).toMatchObject({ name: "forge", version: "9.9.9", license: "MIT" });
  });

  it("builds a skills-only Codex plugin with no hooks and a Codex marketplace", () => {
    const build = buildClaudePlugin(catalog, metadata);
    const codexPaths = build.files.map(file => file.path).filter(p => p.startsWith(CODEX_PLUGIN_DIR));
    expect(codexPaths.sort()).toEqual([`${CODEX_PLUGIN_DIR}/.codex-plugin/plugin.json`, `${CODEX_PLUGIN_DIR}/skills/forge-tdd-workflow/SKILL.md`]);
    const manifest = JSON.parse(build.files.find(file => file.path.endsWith(".codex-plugin/plugin.json"))!.content);
    expect(manifest).toMatchObject({ name: "forge", version: "9.9.9", skills: "./skills/" });
    expect(manifest.hooks).toBeUndefined();
    const marketplace = JSON.parse(build.files.find(file => file.path === CODEX_MARKETPLACE_FILE)!.content);
    expect(marketplace.plugins[0]).toEqual({ name: "forge", source: { source: "local", path: `./${CODEX_PLUGIN_DIR}` }, policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" }, category: "Coding" });
  });

  it("only calls the FORGE CLI from hooks when it is installed, preserving its exit code", () => {
    const command = guardedHookCommand("pre-tool");
    expect(command).toBe("if command -v forge >/dev/null 2>&1; then forge hook pre-tool; fi");
    expect(command).not.toContain("||");
    const hooks = JSON.parse(buildClaudePlugin(catalog, metadata).files.find(file => file.path.endsWith("hooks.json"))!.content);
    expect(Object.keys(hooks.hooks).sort()).toEqual(["PreToolUse", "UserPromptSubmit"]);
  });

  it("detects drift and is clean after writing", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "forge-plugin-"));
    temps.push(dir);
    const build = buildClaudePlugin(catalog, metadata);
    expect((await checkPlugin(dir, build)).missing.length).toBe(build.files.length);
    await writePlugin(dir, build);
    expect(await checkPlugin(dir, build)).toEqual({ missing: [], changed: [], extra: [] });
    await writeFile(path.join(dir, PLUGIN_DIR, "commands", "plan.md"), "edited", "utf8");
    await writeFile(path.join(dir, PLUGIN_DIR, "commands", "stray.md"), "stray", "utf8");
    const drift = await checkPlugin(dir, build);
    expect(drift.changed).toEqual([`${PLUGIN_DIR}/commands/plan.md`]);
    expect(drift.extra).toEqual([`${PLUGIN_DIR}/commands/stray.md`]);
  });

  it("keeps the committed plugin in sync with catalog/ and package.json", async () => {
    const build = await buildClaudePluginFromRepo(repoRoot);
    expect(await checkPlugin(repoRoot, build)).toEqual({ missing: [], changed: [], extra: [] });
    const pkg = JSON.parse(await readFile(path.join(repoRoot, "package.json"), "utf8"));
    const marketplace = JSON.parse(await readFile(path.join(repoRoot, MARKETPLACE_FILE), "utf8"));
    expect(marketplace.plugins[0].version).toBe(pkg.version);
  });
});
