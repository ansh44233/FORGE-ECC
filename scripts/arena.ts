/**
 * FORGE Arena.
 *
 *   npm run arena -- --validate                       # prove every task fails as shipped and passes with its solution (no keys)
 *   npm run arena -- --agents reference               # smoke-test the full pipeline with the reference solutions (no keys)
 *   npm run arena -- --agents claude,codex,gemini     # real run; writes docs/benchmarks/arena.md and arena.json
 *
 * Options: --tasks id1,id2  --max-iterations N  --agent-timeout-ms N  --out DIR
 * Extra CLI arguments per agent come from FORGE_ARENA_<AGENT>_ARGS (e.g. FORGE_ARENA_GEMINI_ARGS="--yolo"),
 * and model labels for the board from FORGE_ARENA_<AGENT>_MODEL.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatArenaMarkdown, loadArenaTasks, runArena, validateArenaTasks, type ArenaContestant } from "../src/core/arena.js";
import { LOOP_AGENTS, type LoopAgent } from "../src/core/verified-loop.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tasksRoot = path.join(root, "bench", "arena", "tasks");
const argv = process.argv.slice(2);
const value = (flag: string) => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : undefined; };

let tasks = await loadArenaTasks(tasksRoot);
const only = value("--tasks");
if (only) {
  const wanted = new Set(only.split(",").map(s => s.trim()));
  tasks = tasks.filter(task => wanted.has(task.id));
}

if (argv.includes("--validate")) {
  const results = await validateArenaTasks(tasks);
  let bad = 0;
  for (const r of results) {
    const ok = r.failsAsShipped && r.passesWithSolution;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.task}${r.failsAsShipped ? "" : " (passes as shipped: the task tests nothing)"}${r.passesWithSolution ? "" : " (reference solution fails)\n" + (r.detail ?? "")}`);
  }
  console.log(`${results.length - bad}/${results.length} arena tasks are valid.`);
  process.exit(bad ? 1 : 0);
}

const names = (value("--agents") ?? "").split(",").map(s => s.trim()).filter(Boolean);
if (!names.length) {
  console.error("Give --agents (claude, codex, gemini, opencode, or reference), or --validate.");
  process.exit(2);
}
const contestants: ArenaContestant[] = names.map(name => {
  if (name === "reference") return { name, agent: "command" as LoopAgent, agentCommand: [process.execPath, path.join(root, "bench", "arena", "reference-agent.mjs"), tasksRoot, "{task}"] };
  if (!(LOOP_AGENTS as readonly string[]).includes(name) || name === "command") throw new Error(`Unknown agent ${name}.`);
  const extra = process.env[`FORGE_ARENA_${name.toUpperCase()}_ARGS`];
  return { name, agent: name as LoopAgent, ...(extra ? { agentArgs: extra.split(/\s+/).filter(Boolean) } : {}) };
});

const maxIterations = Number(value("--max-iterations") ?? 3);
const agentTimeoutMs = Number(value("--agent-timeout-ms") ?? 10 * 60_000);
const result = await runArena({ tasks, contestants, maxIterations, agentTimeoutMs, onEvent: message => console.error(`arena: ${message}`) });

const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as { version: string };
const models = Object.fromEntries(names.map(n => [n, process.env[`FORGE_ARENA_${n.toUpperCase()}_MODEL`] ?? ""]).filter(([, m]) => m));
const markdown = formatArenaMarkdown(result, { forgeVersion: pkg.version, models });
console.log(markdown);

const isSmoke = names.every(n => n === "reference");
if (isSmoke) {
  const failed = result.runs.filter(r => !r.solved);
  if (failed.length) {
    console.error(`Reference smoke test failed on: ${failed.map(r => `${r.task} (${r.status}: ${r.reason})`).join(", ")}`);
    process.exit(1);
  }
} else {
  const out = path.resolve(root, value("--out") ?? path.join("docs", "benchmarks"));
  await mkdir(out, { recursive: true });
  await writeFile(path.join(out, "arena.md"), markdown, "utf8");
  await writeFile(path.join(out, "arena.json"), JSON.stringify({ forgeVersion: pkg.version, models, ...result }, null, 2) + "\n", "utf8");
  console.error(`Wrote ${path.relative(root, path.join(out, "arena.md"))}.`);
}
