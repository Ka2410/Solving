import test from "node:test";
import assert from "node:assert/strict";
import { calculateBill, formatMoney, participantNames } from "../calculator.js";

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

test("rejects currencies whose minor units differ from the two-decimal calculator", () => {
  for (const code of ["JPY", "KWD"]) assert.throws(() => formatMoney(100, code), /two decimal/);
  if (typeof Intl.supportedValuesOf === "function") assert.throws(() => formatMoney(100, "ZZZ"), /supported/);
});

test("parses decimal amounts exactly and rejects hidden fractions", () => {
  assert.equal(calculateBill({ subtotal: "10.29", people: 1 }).subtotal, 1029);
  assert.equal(calculateBill({ subtotal: ".50", people: 1 }).subtotal, 50);
  assert.equal(calculateBill({ subtotal: "1.2300", people: 1 }).subtotal, 123);
  assert.throws(() => calculateBill({ subtotal: "10.075", people: 1 }), /two decimal/);
  assert.throws(() => calculateBill({ subtotal: "0x10", people: 1 }), /decimal notation/);
});

test("participant names default to numbered labels when blank",()=>assert.deepEqual(participantNames("",3),["Person 1","Person 2","Person 3"]));
test("participant names are trimmed and retain order",()=>assert.deepEqual(participantNames(" Mona \n Omar\nSara ",3),["Mona","Omar","Sara"]));
test("participant name count must match people",()=>assert.throws(()=>participantNames("Mona\nOmar",3),/exactly 3 names/));
test("participant names reject blanks and overlong values",()=>{assert.throws(()=>participantNames("Mona\n ",2),/cannot be blank/);assert.throws(()=>participantNames("M".repeat(61),1),/60 characters/);});
