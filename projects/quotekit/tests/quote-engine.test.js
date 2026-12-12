import test from "node:test";
import assert from "node:assert/strict";
import { calculateQuote, toAmount } from "../src/quote-engine.js";

test("calculates line totals and subtotal", () => {
  const result = calculateQuote([
    { description: "Design", quantity: 2, unitPrice: 150 },
    { description: "Hosting", quantity: 1, unitPrice: 80 },
  ]);
  assert.equal(result.subtotal, 380);
  assert.equal(result.total, 380);
});

test("applies discount before tax", () => {
  const result = calculateQuote(
    [{ quantity: 2, unitPrice: 100 }],
    10,
    14,
  );
  assert.deepEqual(
    [result.subtotal, result.discount, result.taxable, result.tax, result.total],
    [200, 20, 180, 25.2, 205.2],
  );
});

test("clamps negative and excessive percentages", () => {
  const result = calculateQuote([{ quantity: 1, unitPrice: 50 }], 150, -5);
  assert.equal(result.discount, 50);
  assert.equal(result.tax, 0);
  assert.equal(result.total, 0);
});

test("normalizes invalid, negative and empty numeric values", () => {
  assert.equal(toAmount(""), 0);
  assert.equal(toAmount("not-a-number"), 0);
  assert.equal(toAmount(-9), 0);
  assert.equal(toAmount(12.5), 12.5);
});

test("rounds currency values to two decimal places", () => {
  const result = calculateQuote([{ quantity: 3, unitPrice: 0.335 }]);
  assert.equal(result.total, 1.01);
});

test("empty quote has a zero total", () => {
  assert.equal(calculateQuote([]).total, 0);
});
