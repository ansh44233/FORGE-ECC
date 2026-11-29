import { test } from "node:test";
import assert from "node:assert/strict";
import { uniqueBy } from "../src/unique-by.js";

test("keeps first occurrence order", () => {
  const rows = [{ id: 2, v: "a" }, { id: 1, v: "b" }, { id: 2, v: "c" }, { id: 3, v: "d" }, { id: 1, v: "e" }];
  assert.deepEqual(uniqueBy(rows, r => r.id).map(r => r.v), ["a", "b", "d"]);
});
test("calls keyFn once per item", () => {
  let calls = 0;
  uniqueBy([1, 2, 2, 3, 1], x => { calls++; return x; });
  assert.equal(calls, 5);
});
test("handles 200k items quickly", { timeout: 5000 }, () => {
  const items = Array.from({ length: 200_000 }, (_, i) => ({ id: i % 50_000 }));
  const started = Date.now();
  assert.equal(uniqueBy(items, r => r.id).length, 50_000);
  assert.ok(Date.now() - started < 2000, "uniqueBy took too long");
});
