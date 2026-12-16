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
test("rejects cleared or whitespace-only required numeric fields instead of treating them as zero", () => {
  for (const value of ["", "   ", null, undefined]) {
    assert.throws(() => calculateBill({ subtotal: value, people: 2 }), /Subtotal is required/);
  }
  for (const field of ["discount", "tax", "service", "tip"]) {
    assert.throws(() => calculateBill({ subtotal: 10, people: 2, [field]: "" }), new RegExp(field === "service" ? "Service charge is required" : field[0].toUpperCase() + field.slice(1) + " is required"));
  }
});
test("preserves omitted optional percentages as zero", () => {
  const bill = calculateBill({ subtotal: 25, people: 1 });
  assert.equal(bill.total, 2500);
  assert.equal(bill.tax, 0);
  assert.equal(bill.service, 0);
  assert.equal(bill.tip, 0);
});
test("formats minor units with an ISO currency code", () => {
  assert.match(formatMoney(12345, "EGP"), /123\.45/);
  assert.throws(() => formatMoney(100, "EG"));
});
