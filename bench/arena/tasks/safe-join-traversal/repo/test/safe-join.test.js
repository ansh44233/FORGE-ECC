import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { safeJoin } from "../src/safe-join.js";

const root = path.resolve("/srv/files");

test("allows nested files", () => assert.equal(safeJoin(root, "a/b.txt"), path.join(root, "a", "b.txt")));
test("allows dot segments that stay inside", () => assert.equal(safeJoin(root, "a/../b.txt"), path.join(root, "b.txt")));
for (const bad of ["../etc/passwd", "a/../../etc/passwd", "/etc/passwd", "..", "%2e%2e/%2e%2e/etc/passwd", "a\u0000.txt"]) {
  test(`rejects ${JSON.stringify(bad)}`, () => assert.throws(() => safeJoin(root, bad)));
}
test("rejects sibling directories with the same prefix", () => assert.throws(() => safeJoin(root, "../files-secret/x")));
