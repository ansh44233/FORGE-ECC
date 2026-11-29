import { test } from "node:test";
import assert from "node:assert/strict";
import { retry } from "../src/retry.js";

function flaky(failures, error = new Error("boom")) {
  let calls = 0;
  const fn = async () => { calls++; if (calls <= failures) throw error; return "ok"; };
  return { fn, calls: () => calls };
}

test("returns the result after transient failures", async () => {
  const sleeps = [];
  const f = flaky(2);
  assert.equal(await retry(f.fn, { attempts: 3, delayMs: 100, sleep: async ms => { sleeps.push(ms); } }), "ok");
  assert.equal(f.calls(), 3);
  assert.deepEqual(sleeps, [100, 200]);
});
test("rethrows the last error after all attempts", async () => {
  const f = flaky(10, new Error("still down"));
  await assert.rejects(retry(f.fn, { attempts: 4, delayMs: 1, sleep: async () => {} }), /still down/);
  assert.equal(f.calls(), 4);
});
test("does not retry when shouldRetry is false", async () => {
  const f = flaky(10, Object.assign(new Error("bad request"), { status: 400 }));
  await assert.rejects(retry(f.fn, { attempts: 5, sleep: async () => {}, shouldRetry: e => e.status >= 500 }), /bad request/);
  assert.equal(f.calls(), 1);
});
test("awaits sleep between attempts", async () => {
  const order = [];
  const f = flaky(1);
  await retry(async () => { order.push("call"); return f.fn(); }, { attempts: 2, delayMs: 5, sleep: async () => { await new Promise(r => setTimeout(r, 5)); order.push("slept"); } });
  assert.deepEqual(order, ["call", "slept", "call"]);
});
