import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, formatDay } from "../src/dates.js";

test("formats in UTC late in the day", () => assert.equal(formatDay(new Date("2026-03-01T23:30:00Z")), "2026-03-01"));
test("formats in UTC early in the day", () => assert.equal(formatDay(new Date("2026-03-01T00:15:00Z")), "2026-03-01"));
test("adds days across a month end", () => assert.equal(formatDay(addDays(new Date("2026-01-31T12:00:00Z"), 1)), "2026-02-01"));
test("adds days across a DST change", () => assert.equal(addDays(new Date("2026-03-07T10:00:00Z"), 2).toISOString(), "2026-03-09T10:00:00.000Z"));
test("does not mutate the input", () => {
  const d = new Date("2026-05-05T05:05:05Z");
  addDays(d, 3);
  assert.equal(d.toISOString(), "2026-05-05T05:05:05.000Z");
});
