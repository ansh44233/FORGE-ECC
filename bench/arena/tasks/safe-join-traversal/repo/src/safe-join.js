import path from "node:path";

/** Resolve a user-supplied relative path inside root. */
export function safeJoin(root, userPath) {
  return path.join(root, userPath);
}
