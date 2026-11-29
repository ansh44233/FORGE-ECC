import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadHarnessCatalog, type CatalogItem, type HarnessCatalog } from "./harness-catalog.js";

/**
 * Builds FORGE as a native Claude Code plugin and marketplace, so people can run
 *
 *   /plugin marketplace add ansh44233/FORGE-ECC
 *   /plugin install forge@forge
 *
 * and a Codex plugin and marketplace (skills only), so Codex users can run
 *
 *   codex plugin marketplace add ansh44233/FORGE-ECC
 *   codex plugin add forge@forge
 *
 * without installing the CLI first. The plugin is generated from `catalog/`, the same
 * source the CLI installer uses, and committed to the repository. CI runs the builder in
 * check mode so the committed plugin can never drift from the catalog.
 *
 * Claude Code plugins have no rules directory, so catalog rules are not part of the
 * plugin; `forge install` still writes them. Runtime hooks are included but only call the
 * FORGE CLI when it is on PATH, so a plugin-only install never errors on every tool call.
 */

export const PLUGIN_NAME = "forge";
export const MARKETPLACE_NAME = "forge";
export const PLUGIN_DIR = "plugins/forge";
export const MARKETPLACE_FILE = ".claude-plugin/marketplace.json";
/** Codex plugin: skills only (Codex plugins have no agents or commands) and no hooks, so it stays directory-eligible. */
export const CODEX_PLUGIN_DIR = "plugins/forge-codex";
export const CODEX_MARKETPLACE_FILE = ".agents/plugins/marketplace.json";

export interface PluginMetadata {
  version: string;
  description: string;
  homepage: string;
  repository: string;
  license: string;
  author: { name: string; url: string };
  keywords: string[];
}

export interface PluginFile {
  /** Path relative to the repository root, with forward slashes. */
  path: string;
  content: string;
}

export interface PluginBuild {
  files: PluginFile[];
  counts: { agents: number; skills: number; commands: number; hooks: number };
}

function codexSkillFile(item: CatalogItem): PluginFile | undefined {
  if (item.kind !== "skill") return undefined;
  return { path: `${CODEX_PLUGIN_DIR}/skills/forge-${item.id}/SKILL.md`, content: frontmatter([["name", `forge-${item.id}`], ["description", item.description]]) + GENERATED_NOTE(item) + item.body.trim() + "\n" };
}

const GENERATED_NOTE = (item: CatalogItem) => `<!-- Generated from catalog/${item.sourcePath} by scripts/build-plugin.ts. Edit the catalog, not this file. -->\n\n`;

/** YAML-safe scalar: quote when the value could be misread by a YAML parser. */
function yamlValue(value: string): string {
  return /^[\w ,./()-]+$/.test(value) && !/^[-?:,[\]{}#&*!|>'"%@`]/.test(value) && !/: /.test(value) ? value : JSON.stringify(value);
}

function frontmatter(entries: Array<[string, string | undefined]>): string {
  const lines = entries.filter((entry): entry is [string, string] => Boolean(entry[1])).map(([key, value]) => `${key}: ${yamlValue(value)}`);
  return `---\n${lines.join("\n")}\n---\n\n`;
}

/** Runs a FORGE hook only when the CLI is installed; otherwise exits 0 so the session is unaffected. */
export function guardedHookCommand(event: string): string {
  return `if command -v forge >/dev/null 2>&1; then forge hook ${event}; fi`;
}

/**
 * Only the protective, low-side-effect hooks ship in the plugin: the Guard (blocks destructive
 * commands and secret reads) and the prompt secret guard. Edit tracking, the Stop verification
 * gate, memory and cost tracking stay opt-in through `forge install --hooks`.
 */
export function pluginHooks(): Record<string, unknown> {
  return {
    description: "FORGE Guard and prompt secret guard. Active only when the FORGE CLI is installed; see the FORGE README.",
    hooks: {
      PreToolUse: [{ matcher: "Bash|PowerShell|Write|Edit|MultiEdit|NotebookEdit|Read", hooks: [{ type: "command", command: guardedHookCommand("pre-tool"), timeout: 10 }] }],
      UserPromptSubmit: [{ hooks: [{ type: "command", command: guardedHookCommand("prompt-submit"), timeout: 5 }] }],
    },
  };
}

function itemFile(item: CatalogItem): PluginFile | undefined {
  const note = GENERATED_NOTE(item);
  const body = item.body.trim() + "\n";
  switch (item.kind) {
    case "agent":
      return { path: `${PLUGIN_DIR}/agents/forge-${item.id}.md`, content: frontmatter([["name", `forge-${item.id}`], ["description", item.description], ["tools", item.tools?.join(", ")]]) + note + body };
    case "skill":
      return { path: `${PLUGIN_DIR}/skills/forge-${item.id}/SKILL.md`, content: frontmatter([["name", `forge-${item.id}`], ["description", item.description]]) + note + body };
    case "command":
      // Plugin commands are namespaced by the plugin name, so `plan.md` becomes `/forge:plan`.
      return { path: `${PLUGIN_DIR}/commands/${item.id}.md`, content: frontmatter([["description", item.description], ["argument-hint", item.argumentHint]]) + note + body };
    case "rule":
      return undefined;
  }
}

function json(value: unknown): string {
  return JSON.stringify(value, null, 2) + "\n";
}

export function buildClaudePlugin(catalog: HarnessCatalog, metadata: PluginMetadata): PluginBuild {
  const items = [...catalog.items].sort((a, b) => `${a.kind}:${a.id}`.localeCompare(`${b.kind}:${b.id}`));
  const files: PluginFile[] = [];
  const counts = { agents: 0, skills: 0, commands: 0, hooks: 0 };
  for (const item of items) {
    const file = itemFile(item);
    if (!file) continue;
    files.push(file);
    if (item.kind === "agent") counts.agents++;
    else if (item.kind === "skill") counts.skills++;
    else if (item.kind === "command") counts.commands++;
  }
  const hooks = pluginHooks();
  counts.hooks = Object.keys(hooks.hooks as Record<string, unknown>).length;
  files.push({ path: `${PLUGIN_DIR}/hooks/hooks.json`, content: json(hooks) });

  const summary = `${counts.agents} agents, ${counts.skills} skills and ${counts.commands} commands, plus the FORGE Guard hooks.`;
  files.push({
    path: `${PLUGIN_DIR}/.claude-plugin/plugin.json`,
    content: json({
      name: PLUGIN_NAME,
      version: metadata.version,
      description: `${metadata.description} ${summary}`,
      author: metadata.author,
      homepage: metadata.homepage,
      repository: metadata.repository,
      license: metadata.license,
      keywords: metadata.keywords,
    }),
  });
  files.push({
    path: MARKETPLACE_FILE,
    content: json({
      name: MARKETPLACE_NAME,
      owner: metadata.author,
      metadata: { description: "The FORGE marketplace: the verified layer for your coding agents.", version: metadata.version },
      plugins: [{
        name: PLUGIN_NAME,
        source: `./${PLUGIN_DIR}`,
        description: summary,
        version: metadata.version,
        author: metadata.author,
        homepage: metadata.homepage,
        repository: metadata.repository,
        license: metadata.license,
        keywords: metadata.keywords,
        category: "development",
      }],
    }),
  });
  for (const item of items) {
    const file = codexSkillFile(item);
    if (file) files.push(file);
  }
  files.push({
    path: `${CODEX_PLUGIN_DIR}/.codex-plugin/plugin.json`,
    content: json({
      name: PLUGIN_NAME,
      version: metadata.version,
      description: `${metadata.description} ${counts.skills} verified engineering skills for Codex.`,
      author: metadata.author,
      homepage: metadata.homepage,
      repository: metadata.repository,
      license: metadata.license,
      keywords: metadata.keywords,
      skills: "./skills/",
      interface: {
        displayName: "FORGE",
        shortDescription: "The verified layer for your coding agents",
        longDescription: `${counts.skills} FORGE skills for planning, TDD, verification, security, review and stack-specific work. Install the FORGE CLI for Guard hooks, Shield and the verified loop in Codex.`,
        developerName: metadata.author.name,
        category: "Coding",
        websiteURL: metadata.homepage,
        brandColor: "#E3B468",
      },
    }),
  });
  files.push({
    path: CODEX_MARKETPLACE_FILE,
    content: json({
      name: MARKETPLACE_NAME,
      interface: { displayName: "FORGE" },
      plugins: [{
        name: PLUGIN_NAME,
        source: { source: "local", path: `./${CODEX_PLUGIN_DIR}` },
        policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
        category: "Coding",
      }],
    }),
  });
  files.sort((a, b) => a.path.localeCompare(b.path));
  return { files, counts };
}

export async function readPluginMetadata(root: string): Promise<PluginMetadata> {
  const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as { version?: string; repository?: { url?: string } | string; license?: string };
  if (!pkg.version) throw new Error("package.json has no version.");
  return {
    version: pkg.version,
    description: "The verified layer for your coding agents: specialist agents, skills and commands, with guard hooks that block destructive commands and secret reads.",
    homepage: "https://forge-ecc.vercel.app/",
    repository: "https://github.com/ansh44233/FORGE-ECC",
    license: pkg.license ?? "MIT",
    author: { name: "Ansh", url: "https://github.com/ansh44233" },
    keywords: ["agents", "skills", "hooks", "security", "verification", "tdd", "code-review", "mcp"],
  };
}

async function listFiles(dir: string, prefix: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
  const out: string[] = [];
  for (const entry of entries) {
    const rel = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) out.push(...await listFiles(path.join(dir, entry.name), rel));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

export interface PluginDrift {
  missing: string[];
  changed: string[];
  extra: string[];
}

/** Compares the committed plugin with a fresh build. Empty arrays mean it is in sync. */
export async function checkPlugin(root: string, build: PluginBuild): Promise<PluginDrift> {
  const drift: PluginDrift = { missing: [], changed: [], extra: [] };
  const expected = new Set(build.files.map(file => file.path));
  for (const file of build.files) {
    let current: string | undefined;
    try {
      current = await readFile(path.join(root, file.path), "utf8");
    } catch {
      current = undefined;
    }
    if (current === undefined) drift.missing.push(file.path);
    else if (current.replace(/\r\n/g, "\n") !== file.content) drift.changed.push(file.path);
  }
  for (const dir of [PLUGIN_DIR, CODEX_PLUGIN_DIR]) {
    for (const rel of await listFiles(path.join(root, dir), dir)) {
      if (!expected.has(rel)) drift.extra.push(rel);
    }
  }
  return drift;
}

/** Rewrites the plugin directory and marketplace file from the build. */
export async function writePlugin(root: string, build: PluginBuild): Promise<void> {
  await rm(path.join(root, PLUGIN_DIR), { recursive: true, force: true });
  await rm(path.join(root, CODEX_PLUGIN_DIR), { recursive: true, force: true });
  for (const file of build.files) {
    const target = path.join(root, ...file.path.split("/"));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, file.content, "utf8");
  }
}

export async function buildClaudePluginFromRepo(root: string): Promise<PluginBuild> {
  const catalog = await loadHarnessCatalog(path.join(root, "catalog"));
  return buildClaudePlugin(catalog, await readPluginMetadata(root));
}
