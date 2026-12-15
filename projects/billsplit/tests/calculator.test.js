import test from "node:test";
import assert from "node:assert/strict";
import { calculateBill, formatMoney } from "../calculator.js";

test("splits an even bill exactly", () => {
  const bill = calculateBill({ subtotal: 100, people: 4 });
  assert.equal(bill.total, 10000);
  assert.deepEqual(bill.shares, [2500,2500,2500,2500]);
  assert.equal(bill.sumShares, bill.total);
});
test("applies discount before tax, service and tip", () => {
  const bill = calculateBill({ subtotal: 100, discount: 10, tax: 14, service: 12, tip: 5, people: 2 });
  assert.deepEqual([bill.discounted,bill.tax,bill.service,bill.tip,bill.total], [9000,1260,1080,450,11790]);
});
test("distributes leftover cents deterministically", () => {
  const bill = calculateBill({ subtotal: 10, people: 3 });
  assert.deepEqual(bill.shares, [334,333,333]);
  assert.equal(bill.sumShares, 1000);
});
test("allocates unequal weights proportionally and exactly", () => {
  const bill = calculateBill({ subtotal: 100, people: 3, weights: [2, 1, 1] });
  assert.deepEqual(bill.shares, [5000, 2500, 2500]);
  assert.equal(bill.sumShares, bill.total);
});
test("uses largest remainders and stable participant-order ties", () => {
  const bill = calculateBill({ subtotal: 0.02, people: 3, weights: [1, 1, 1] });
  assert.deepEqual(bill.shares, [1, 1, 0]);
});
test("rejects missing, zero, negative, or mismatched weights", () => {
  for (const weights of [[1, 0], [1, -1], [1], [1, NaN]]) {
    assert.throws(() => calculateBill({ subtotal: 10, people: 2, weights }));
  }
});
test("handles zero amounts and one participant", () => {
  assert.deepEqual(calculateBill({ subtotal: 0, people: 1 }).shares, [0]);
});
test("rejects invalid amounts, rates, discounts and participant counts", () => {
  for (const input of [
    { subtotal: -1, people: 2 }, { subtotal: 10, people: 0 },
    { subtotal: 10, people: 1.5 }, { subtotal: 10, people: 2, tax: 101 },
    { subtotal: 10, people: 2, discount: 101 }, { subtotal: 10, people: 2, discount: 100.1 }
  ]) assert.throws(() => calculateBill(input));
});
test("formats minor units with an ISO currency code", () => {
  assert.match(formatMoney(12345, "EGP"), /123\.45/);
  assert.throws(() => formatMoney(100, "EG"));
});
