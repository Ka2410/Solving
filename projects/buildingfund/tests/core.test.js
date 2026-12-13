import test from "node:test";
import assert from "node:assert/strict";
import {
  addExpense,
  addPayment,
  buildStatement,
  expenseShares,
  fundSummary,
  parseAmount,
  unitBalances,
} from "../core.js";

function sampleLedger() {
  const ledger = { payments: [], expenses: [] };
  addPayment(ledger, { unit: "١٠١", amount: "300", month: "2026-10", note: "" });
  addPayment(ledger, { unit: "١٠١", amount: "300", month: "2026-11" });
  addPayment(ledger, { unit: "102", amount: "300", month: "2026-10" });
  addExpense(ledger, { description: "فاتورة كهرباء النور", amount: "450", month: "2026-10" });
  addExpense(ledger, { description: "فاتورة كهرباء النور", amount: "450", month: "2026-11" });
  addExpense(ledger, { description: "راتب عامل النظافة", amount: "600", month: "2026-10" });
  return ledger;
}

test("parses amounts with Arabic digits and empty values as zero", () => {
  assert.equal(parseAmount("١٬٢٠٠٫٥٠"), 120050);
  assert.equal(parseAmount(""), 0);
  assert.throws(() => parseAmount("-5"));
  assert.throws(() => parseAmount("10.123"));
});

test("addPayment normalizes unit ids and validates the month", () => {
  const ledger = { payments: [], expenses: [] };
  const payment = addPayment(ledger, { unit: " ١٠١ ", amount: "300", month: "2026-10" });
  assert.equal(payment.unit, "101");
  assert.equal(payment.amountPiastres, 30000);
  assert.throws(() => addPayment(ledger, { unit: "101", amount: "300", month: "2026-13" }));
  assert.throws(() => addPayment(ledger, { unit: "", amount: "300", month: "2026-10" }));
});

test("addExpense rejects empty descriptions and bad months", () => {
  const ledger = { payments: [], expenses: [] };
  assert.throws(() => addExpense(ledger, { description: "  ", amount: "100", month: "2026-10" }));
  assert.throws(() => addExpense(ledger, { description: "بند", amount: "100", month: "مارس" }));
  const expense = addExpense(ledger, { description: "مصعد", amount: "250", month: "2026-11" });
  assert.equal(expense.amountPiastres, 25000);
});

test("unitBalances computes paid and due per unit", () => {
  const ledger = sampleLedger();
  const balances = unitBalances(ledger, { monthlyDue: "300" });
  assert.deepEqual(balances.units.map(u => u.unit), ["101", "102"]);
  const unit101 = balances.units[0];
  assert.equal(unit101.paidPiastres, 60000);
  assert.equal(unit101.duePiastres, 60000);
  assert.equal(unit101.balancePiastres, 0);
  const unit102 = balances.units[1];
  assert.equal(unit102.balancePiastres, 0);
});

test("fundSummary tracks cash and arrears", () => {
  const ledger = sampleLedger();
  addPayment(ledger, { unit: "103", amount: "150", month: "2026-10" });
  const summary = fundSummary(ledger, { monthlyDue: "300" });
  assert.equal(summary.paidPiastres, 105000);
  assert.equal(summary.spentPiastres, 150000);
  assert.equal(summary.cashPiastres, -45000);
  const lateUnit = summary.units.find(u => u.unit === "103");
  assert.equal(lateUnit.balancePiastres, -15000);
  assert.equal(summary.arrears.length, 1);
});

test("expenseShares ranks expenses with percentage shares", () => {
  const ledger = sampleLedger();
  const shares = expenseShares(ledger);
  assert.equal(shares[0].description, "فاتورة كهرباء النور");
  assert.equal(shares[0].amountPiastres, 90000);
  assert.equal(shares[0].share, 60);
  assert.equal(shares[1].share, 40);
});

test("buildStatement renders balances, expenses and a disclaimer", () => {
  const ledger = sampleLedger();
  const text = buildStatement(ledger, { monthlyDue: "300" });
  assert.match(text, /كشف حساب صندوق العمارة/);
  assert.match(text, /وحدة 101: دفع 600\.00/);
  assert.match(text, /فاتورة كهرباء النور: 900\.00 ج\.م \(60%\)/);
  assert.match(text, /لا يغني عن قرارات جمعية/);
  const empty = buildStatement({ payments: [], expenses: [] });
  assert.match(empty, /لا توجد مدفوعات مسجلة/);
  assert.match(empty, /لا توجد مصروفات مسجلة/);
});
