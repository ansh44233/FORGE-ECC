/**
 * Regenerates the FORGE Claude Code and Codex plugins (plugins/forge, plugins/forge-codex and their marketplaces)
 * from catalog/.
 *
 *   npm run plugin:build   # write the plugin
 *   npm run plugin:check   # exit 1 if the committed plugin differs from the catalog (CI)
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildClaudePluginFromRepo, checkPlugin, writePlugin } from "../src/core/claude-plugin.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");

const build = await buildClaudePluginFromRepo(root);
const { agents, skills, commands } = build.counts;

if (check) {
  const drift = await checkPlugin(root, build);
  const problems = [...drift.missing.map(p => `missing  ${p}`), ...drift.changed.map(p => `changed  ${p}`), ...drift.extra.map(p => `extra    ${p}`)];
  if (problems.length) {
    console.error(`The committed Claude Code plugin is out of date with catalog/ (${problems.length} files):\n${problems.slice(0, 40).join("\n")}\n\nRun \`npm run plugin:build\` and commit the result.`);
    process.exit(1);
  }
  console.log(`Plugin is in sync: ${agents} agents, ${skills} skills, ${commands} commands.`);
} else {
  await writePlugin(root, build);
  console.log(`Wrote the Claude Code and Codex plugins and marketplaces: ${agents} agents, ${skills} skills, ${commands} commands, ${build.files.length} files.`);
}
