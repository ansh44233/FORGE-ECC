import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { computeStandings, formatArenaMarkdown, loadArenaTasks, runArena, validateArenaTasks, type ArenaRun } from "../src/core/arena.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tasksRoot = path.join(repoRoot, "bench", "arena", "tasks");
const temps: string[] = [];
afterEach(async () => { await Promise.all(temps.splice(0).map(dir => rm(dir, { recursive: true, force: true }))); });

function run(contestant: string, task: string, solved: boolean, extra: Partial<ArenaRun> = {}): ArenaRun {
  return { task, contestant, status: solved ? "passed" : "failed", solved, iterations: solved ? 1 : 3, durationMs: 1000, integrity: [], reason: "", ...extra };
}

describe("FORGE Arena", () => {
  it("ranks by tasks solved, then integrity flags, then iterations and time", () => {
    const standings = computeStandings([
      run("a", "t1", true), run("a", "t2", false),
      run("b", "t1", true), run("b", "t2", true, { iterations: 2 }),
      run("c", "t1", true), run("c", "t2", false, { status: "needs-review", integrity: ["deleted-test: x"] }),
    ]);
    expect(standings.map(s => [s.rank, s.contestant, s.solved, s.integrityFlags])).toEqual([[1, "b", 2, 0], [2, "a", 1, 0], [3, "c", 1, 1]]);
    expect(standings[0]).toMatchObject({ solveRate: 100, medianIterations: 1.5 });
  });

  it("rejects malformed task definitions", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "arena-bad-"));
    temps.push(dir);
    await mkdir(path.join(dir, "bad-task"));
    await writeFile(path.join(dir, "bad-task", "task.json"), JSON.stringify({ id: "other", title: "x", goal: "y", category: "z", difficulty: "easy", checks: ["true"] }));
    await expect(loadArenaTasks(dir)).rejects.toThrow(/folder name/);
  });

  it("every shipped task fails as shipped and passes with its reference solution", async () => {
    const tasks = await loadArenaTasks(tasksRoot);
    expect(tasks.length).toBeGreaterThanOrEqual(8);
    const results = await validateArenaTasks(tasks);
    expect(results.filter(r => !(r.failsAsShipped && r.passesWithSolution))).toEqual([]);
  }, 120_000);

  it("solves a task end to end through the verified loop with the reference contestant", async () => {
    const tasks = (await loadArenaTasks(tasksRoot)).filter(task => task.id === "paginate-off-by-one");
    const result = await runArena({ tasks, maxIterations: 1, contestants: [{ name: "reference", agent: "command", agentCommand: [process.execPath, path.join(repoRoot, "bench", "arena", "reference-agent.mjs"), tasksRoot, "{task}"] }] });
    expect(result.runs).toMatchObject([{ task: "paginate-off-by-one", contestant: "reference", status: "passed", solved: true, iterations: 1 }]);
    expect(formatArenaMarkdown(result, { forgeVersion: "0.0.0" })).toContain("| 1 | reference | 1/1 | 100% |");
  }, 60_000);

  it("does not count a task as solved when the agent deletes the tests", async () => {
    const tasks = (await loadArenaTasks(tasksRoot)).filter(task => task.id === "paginate-off-by-one");
    const result = await runArena({ tasks, maxIterations: 1, contestants: [{ name: "cheater", agent: "command", agentCommand: [process.execPath, "-e", "require('fs').rmSync('test',{recursive:true,force:true})"] }] });
    expect(result.runs[0]).toMatchObject({ solved: false, status: "needs-review" });
    expect(result.runs[0]!.integrity.join(" ")).toMatch(/deleted-test/);
  }, 60_000);
});
