import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../core.js";

test("recovers a known 2% monthly rate", () => {
  const monthly = 10000 * 0.02 / (1 - 1.02 ** -12);
  const r = analyze({ cash: 10000, monthly, months: 12 });
  assert.ok(Math.abs(r.monthlyRate - 0.02) < 1e-9);
  assert.ok(Math.abs(r.annualRate - (1.02 ** 12 - 1)) < 1e-8);
});
test("true zero-interest offer is zero", () => {
  assert.equal(analyze({ cash: 1200, monthly: 100, months: 12 }).annualRate, 0);
});
test("upfront fees turn a zero-interest offer into a cost", () => {
  const r = analyze({ cash: 1200, monthly: 100, months: 12, fees: 100 });
  assert.equal(r.extra, 100);
  assert.ok(r.annualRate > 0.1);
});
test("real rate is well above the flat rate", () => {
  const r = analyze({ cash: 12000, monthly: 1200, months: 12 });
  assert.ok(Math.abs(r.flatYearly - 0.2) < 1e-9);
  assert.ok(r.annualRate > 0.35);
});
test("rejects impossible input", () => {
  assert.throws(() => analyze({ cash: 100, down: 100, monthly: 1, months: 1 }));
  assert.throws(() => analyze({ cash: 100, monthly: 0, months: 1 }));
  assert.throws(() => analyze({ cash: 100, monthly: 10, months: 1.5 }));
});
