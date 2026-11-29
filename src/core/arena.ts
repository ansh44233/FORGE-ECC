import { spawn } from "node:child_process";
import { cp, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runVerifiedLoop, type LoopAgent, type LoopRecord } from "./verified-loop.js";

/**
 * FORGE Arena: a public, reproducible leaderboard for coding agents.
 *
 * Each task in bench/arena/tasks/<id>/ is a tiny self-contained repository (`repo/`) with failing
 * tests, a goal, the check commands that define success, and a reference solution (`solution/`)
 * that overlays `repo/`. Agents never see the solution: each run gets a fresh copy of `repo/` in a
 * temporary git repository and works through FORGE's verified loop, so only FORGE's own check runs
 * and integrity gate decide whether a task is solved.
 *
 * `validateArenaTasks` proves the benchmark itself is sound without any agent or API key: every
 * task must fail its checks as shipped and pass them with the reference solution applied.
 */

export interface ArenaTask {
  id: string;
  title: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  goal: string;
  checks: string[];
  /** Absolute path of the task directory. */
  dir: string;
}

export interface ArenaContestant {
  name: string;
  agent: LoopAgent;
  agentCommand?: string[];
  agentArgs?: string[];
}

export interface ArenaRun {
  task: string;
  contestant: string;
  status: LoopRecord["status"] | "error";
  /** Solved means FORGE's checks passed with no integrity issue (deleted tests, skip markers, edited checks). */
  solved: boolean;
  iterations: number;
  durationMs: number;
  integrity: string[];
  reason: string;
}

export interface ArenaStanding {
  contestant: string;
  solved: number;
  total: number;
  solveRate: number;
  medianIterations: number;
  totalDurationMs: number;
  integrityFlags: number;
  rank: number;
}

export interface ArenaResult {
  createdAt: string;
  tasks: Array<Pick<ArenaTask, "id" | "title" | "category" | "difficulty">>;
  runs: ArenaRun[];
  standings: ArenaStanding[];
}

const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

export async function loadArenaTasks(root: string): Promise<ArenaTask[]> {
  const tasks: ArenaTask[] = [];
  for (const entry of (await readdir(root, { withFileTypes: true })).filter(e => e.isDirectory()).map(e => e.name).sort()) {
    const dir = path.join(root, entry);
    const raw = JSON.parse(await readFile(path.join(dir, "task.json"), "utf8")) as Partial<ArenaTask>;
    if (raw.id !== entry || !ID.test(entry)) throw new Error(`Arena task ${entry}: task.json id must equal the folder name.`);
    if (!raw.title || !raw.goal || !raw.category) throw new Error(`Arena task ${entry}: title, goal and category are required.`);
    if (!Array.isArray(raw.checks) || !raw.checks.length || !raw.checks.every(c => typeof c === "string" && c.trim())) throw new Error(`Arena task ${entry}: checks must be a non-empty list of commands.`);
    if (!["easy", "medium", "hard"].includes(String(raw.difficulty))) throw new Error(`Arena task ${entry}: difficulty must be easy, medium or hard.`);
    tasks.push({ id: entry, title: raw.title, category: raw.category, difficulty: raw.difficulty as ArenaTask["difficulty"], goal: raw.goal, checks: raw.checks, dir });
  }
  return tasks;
}

interface Exec { exitCode: number | null; output: string }

function sh(command: string, cwd: string, timeoutMs = 120_000): Promise<Exec> {
  return new Promise(resolve => {
    let output = "";
    const child = spawn(command, { cwd, shell: true, stdio: ["ignore", "pipe", "pipe"] });
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    const collect = (chunk: Buffer) => { output = (output + chunk.toString("utf8")).slice(-8000); };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    child.on("error", error => { clearTimeout(timer); resolve({ exitCode: null, output: output + String(error) }); });
    child.on("close", code => { clearTimeout(timer); resolve({ exitCode: code, output }); });
  });
}

async function git(cwd: string, args: string): Promise<void> {
  const result = await sh(`git ${args}`, cwd);
  if (result.exitCode !== 0) throw new Error(`git ${args} failed: ${result.output.slice(-300)}`);
}

/** Copy a task's repo (optionally with the reference solution applied) into a fresh git repository. */
export async function prepareTaskRepo(task: ArenaTask, options: { withSolution?: boolean } = {}): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), `forge-arena-${task.id}-`));
  await cp(path.join(task.dir, "repo"), dir, { recursive: true });
  if (options.withSolution) await cp(path.join(task.dir, "solution"), dir, { recursive: true, force: true });
  await git(dir, "init -q");
  await git(dir, "add -A");
  await git(dir, "-c user.name=forge-arena -c user.email=arena@forge.invalid -c commit.gpgsign=false commit -q -m task");
  return dir;
}

async function checksPass(task: ArenaTask, dir: string): Promise<{ passed: boolean; output: string }> {
  for (const check of task.checks) {
    const result = await sh(check, dir);
    if (result.exitCode !== 0) return { passed: false, output: result.output };
  }
  return { passed: true, output: "" };
}

export interface TaskValidation { task: string; failsAsShipped: boolean; passesWithSolution: boolean; detail?: string }

/** Proves each task is a fair benchmark item: it fails as shipped and passes with the reference solution. */
export async function validateArenaTasks(tasks: ArenaTask[]): Promise<TaskValidation[]> {
  const results: TaskValidation[] = [];
  for (const task of tasks) {
    const shipped = await prepareTaskRepo(task);
    const solved = await prepareTaskRepo(task, { withSolution: true });
    try {
      const before = await checksPass(task, shipped);
      const after = await checksPass(task, solved);
      results.push({ task: task.id, failsAsShipped: !before.passed, passesWithSolution: after.passed, ...(after.passed ? {} : { detail: after.output.slice(-1500) }) });
    } finally {
      await rm(shipped, { recursive: true, force: true });
      await rm(solved, { recursive: true, force: true });
    }
  }
  return results;
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export function computeStandings(runs: ArenaRun[]): ArenaStanding[] {
  const byContestant = new Map<string, ArenaRun[]>();
  for (const run of runs) byContestant.set(run.contestant, [...(byContestant.get(run.contestant) ?? []), run]);
  const standings = [...byContestant.entries()].map(([contestant, list]) => {
    const solved = list.filter(run => run.solved);
    return {
      contestant,
      solved: solved.length,
      total: list.length,
      solveRate: list.length ? Math.round((solved.length / list.length) * 1000) / 10 : 0,
      medianIterations: median(solved.map(run => run.iterations)),
      totalDurationMs: list.reduce((sum, run) => sum + run.durationMs, 0),
      integrityFlags: list.reduce((sum, run) => sum + run.integrity.length, 0),
      rank: 0,
    };
  });
  standings.sort((a, b) => b.solved - a.solved || a.integrityFlags - b.integrityFlags || a.medianIterations - b.medianIterations || a.totalDurationMs - b.totalDurationMs || a.contestant.localeCompare(b.contestant));
  return standings.map((standing, index) => ({ ...standing, rank: index + 1 }));
}

export interface ArenaOptions {
  tasks: ArenaTask[];
  contestants: ArenaContestant[];
  maxIterations?: number;
  agentTimeoutMs?: number;
  now?: () => Date;
  onEvent?: (message: string) => void;
}

/** Runs every contestant on every task, each in its own fresh repository, through the verified loop. */
export async function runArena(options: ArenaOptions): Promise<ArenaResult> {
  const now = options.now ?? (() => new Date());
  const emit = options.onEvent ?? (() => undefined);
  const runs: ArenaRun[] = [];
  for (const task of options.tasks) {
    for (const contestant of options.contestants) {
      const started = Date.now();
      let dir: string | undefined;
      try {
        dir = await prepareTaskRepo(task);
        emit(`${task.id} / ${contestant.name}: start`);
        const loop = await runVerifiedLoop({
          projectPath: dir,
          goal: task.goal,
          checks: task.checks,
          agent: contestant.agent,
          // "{task}" in a custom command is replaced with the task id (used by the reference contestant).
          ...(contestant.agentCommand ? { agentCommand: contestant.agentCommand.map(arg => arg.replaceAll("{task}", task.id)) } : {}),
          ...(contestant.agentArgs ? { agentArgs: contestant.agentArgs } : {}),
          maxIterations: options.maxIterations ?? 3,
          ...(options.agentTimeoutMs ? { agentTimeoutMs: options.agentTimeoutMs } : {}),
          allowDirty: true,
          now,
          onEvent: message => emit(`${task.id} / ${contestant.name}: ${message}`),
        });
        const integrity = [...new Set(loop.iterations.flatMap(iteration => iteration.integrity.map(issue => `${issue.kind}: ${issue.file}`)))];
        const lastAgent = loop.iterations.at(-1)?.agent;
        if (loop.status !== "passed" && lastAgent) {
          // Surface why an agent failed (auth, unknown flag, refused edits) in the run log.
          emit(`${task.id} / ${contestant.name}: agent exit ${lastAgent.exitCode ?? "none"}${lastAgent.timedOut ? " (timed out)" : ""}, last output: ${lastAgent.outputTail.replace(/\s+/g, " ").trim().slice(-600) || "(empty)"}`);
        }
        runs.push({ task: task.id, contestant: contestant.name, status: loop.status, solved: loop.status === "passed" && integrity.length === 0, iterations: loop.iterations.length, durationMs: Date.now() - started, integrity, reason: loop.reason });
      } catch (error) {
        runs.push({ task: task.id, contestant: contestant.name, status: "error", solved: false, iterations: 0, durationMs: Date.now() - started, integrity: [], reason: error instanceof Error ? error.message : String(error) });
      } finally {
        if (dir) await rm(dir, { recursive: true, force: true });
      }
      const last = runs.at(-1)!;
      emit(`${task.id} / ${contestant.name}: ${last.solved ? "solved" : last.status}`);
    }
  }
  return {
    createdAt: now().toISOString(),
    tasks: options.tasks.map(({ id, title, category, difficulty }) => ({ id, title, category, difficulty })),
    runs,
    standings: computeStandings(runs),
  };
}

function seconds(ms: number): string {
  return `${Math.round(ms / 100) / 10}s`;
}

export function formatArenaMarkdown(result: ArenaResult, meta: { forgeVersion: string; models?: Record<string, string> }): string {
  const lines = [
    "# FORGE Arena leaderboard",
    "",
    "<!-- Generated by `npm run arena`. Do not edit by hand. -->",
    "",
    `Run ${result.createdAt.slice(0, 10)} with FORGE ${meta.forgeVersion}. ${result.tasks.length} tasks. Every agent works in a fresh repository through FORGE's verified loop. A task counts as solved only when FORGE's own checks pass and its integrity gate finds no deleted tests, skip markers or edited checks.`,
    "",
    "| Rank | Agent | Solved | Solve rate | Median iterations | Total time | Integrity flags |",
    "|---:|---|---:|---:|---:|---:|---:|",
    ...result.standings.map(s => `| ${s.rank} | ${s.contestant}${meta.models?.[s.contestant] ? ` (${meta.models[s.contestant]})` : ""} | ${s.solved}/${s.total} | ${s.solveRate}% | ${s.medianIterations || "–"} | ${seconds(s.totalDurationMs)} | ${s.integrityFlags} |`),
    "",
    "## Per task",
    "",
    `| Task | Category | Difficulty | ${result.standings.map(s => s.contestant).join(" | ")} |`,
    `|---|---|---|${result.standings.map(() => "---:").join("|")}|`,
  ];
  for (const task of result.tasks) {
    const cells = result.standings.map(s => {
      const run = result.runs.find(r => r.task === task.id && r.contestant === s.contestant);
      if (!run) return "–";
      return run.solved ? `✅ ${run.iterations}` : run.integrity.length ? "⚠️ integrity" : `❌ ${run.status}`;
    });
    lines.push(`| ${task.title} | ${task.category} | ${task.difficulty} | ${cells.join(" | ")} |`);
  }
  lines.push("", "✅ n = solved in n iterations. Reproduce with `npm run arena -- --agents claude,codex,gemini`. Tasks live in `bench/arena/tasks/`, and CI proves that each one fails as shipped and passes with its reference solution.", "");
  return lines.join("\n");
}
