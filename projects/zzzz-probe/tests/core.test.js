import test from "node:test";
import assert from "node:assert/strict";

Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15000);

test("probe", () => {
  assert.ok(true);
});
