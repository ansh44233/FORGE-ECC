#!/usr/bin/env node
// Reference contestant for FORGE Arena smoke tests. It applies a task's reference solution to the
// current directory, so CI can exercise the full arena pipeline (fresh repo, verified loop, checks,
// integrity gate, leaderboard) without any model or API key. It never appears on the public board.
import { cp } from "node:fs/promises";
import path from "node:path";

const [tasksRoot, taskId] = process.argv.slice(2);
if (!tasksRoot || !taskId) {
  console.error("usage: reference-agent.mjs <tasks-root> <task-id>");
  process.exit(2);
}
await cp(path.join(tasksRoot, taskId, "solution"), process.cwd(), { recursive: true, force: true });
console.log(`applied reference solution for ${taskId}`);
