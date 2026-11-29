import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "../src/slugify.js";

test("basic", () => assert.equal(slugify("Hello, World!"), "hello-world"));
test("accents", () => assert.equal(slugify("Crème Brûlée à la carte"), "creme-brulee-a-la-carte"));
test("collapses separators and trims", () => assert.equal(slugify("  --a__b   c--  "), "a-b-c"));
test("keeps digits", () => assert.equal(slugify("Top 10 Tips (2026)"), "top-10-tips-2026"));
test("empty", () => assert.equal(slugify("!!!"), ""));
test("max length never ends with a hyphen", () => {
  const slug = slugify("word ".repeat(30), 13);
  assert.ok(slug.length <= 13);
  assert.ok(!slug.endsWith("-"));
  assert.equal(slug, "word-word-wor");
});
