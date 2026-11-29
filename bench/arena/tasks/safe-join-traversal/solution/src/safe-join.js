import path from "node:path";

/** Resolve a user-supplied relative path inside root. */
export function safeJoin(root, userPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(userPath);
  } catch {
    throw new Error("Invalid path encoding");
  }
  if (decoded.includes("\0")) throw new Error("Invalid path");
  if (path.isAbsolute(decoded)) throw new Error("Absolute paths are not allowed");
  const base = path.resolve(root);
  const target = path.resolve(base, decoded);
  if (target !== base && !target.startsWith(base + path.sep)) throw new Error("Path escapes root");
  if (target === base) throw new Error("Path must name a file inside root");
  return target;
}
