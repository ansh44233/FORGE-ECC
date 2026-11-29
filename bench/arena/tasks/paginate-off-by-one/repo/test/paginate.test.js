import { test } from "node:test";
import assert from "node:assert/strict";
import { paginate } from "../src/paginate.js";

const items = Array.from({ length: 23 }, (_, i) => i + 1);

test("first page", () => {
  assert.deepEqual(paginate(items, 1, 10), { data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], page: 1, totalPages: 3, hasNext: true });
});
test("last partial page", () => {
  assert.deepEqual(paginate(items, 3, 10), { data: [21, 22, 23], page: 3, totalPages: 3, hasNext: false });
});
test("exact multiple", () => {
  assert.equal(paginate(items.slice(0, 20), 2, 10).totalPages, 2);
  assert.equal(paginate(items.slice(0, 20), 2, 10).hasNext, false);
});
test("empty list has zero pages", () => {
  assert.deepEqual(paginate([], 1, 10), { data: [], page: 1, totalPages: 0, hasNext: false });
});
