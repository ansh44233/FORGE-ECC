import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv } from "../src/csv.js";

test("simple rows", () => assert.deepEqual(parseCsv("a,b\n1,2"), [["a", "b"], ["1", "2"]]));
test("trailing newline is ignored", () => assert.deepEqual(parseCsv("a,b\n1,2\n"), [["a", "b"], ["1", "2"]]));
test("CRLF", () => assert.deepEqual(parseCsv("a,b\r\n1,2\r\n"), [["a", "b"], ["1", "2"]]));
test("quoted comma", () => assert.deepEqual(parseCsv('name,city\n"Doe, Jane","Pune"'), [["name", "city"], ["Doe, Jane", "Pune"]]));
test("escaped quotes", () => assert.deepEqual(parseCsv('q\n"She said ""hi"""'), [["q"], ['She said "hi"']]));
test("newline inside quotes", () => assert.deepEqual(parseCsv('a,b\n"line1\nline2",x'), [["a", "b"], ["line1\nline2", "x"]]));
test("empty fields", () => assert.deepEqual(parseCsv("a,,c\n,,"), [["a", "", "c"], ["", "", ""]]));
