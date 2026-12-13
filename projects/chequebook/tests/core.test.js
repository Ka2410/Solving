import test from "node:test";
import assert from "node:assert/strict";
import {
  STATUS_LABELS,
  addCheque,
  isOverdue,
  parseAmount,
  setStatus,
  summarize,
  toCsv,
} from "../core.js";

function sampleLedger() {
  const ledger = [];
  addCheque(ledger, { bank: "بنك مصر", number: "101", drawer: "عميل A", amount: "12,500.50", dueDate: "2026-12-20", status: "held" });
  addCheque(ledger, { bank: "البنك الأهلي", number: "102", drawer: "عميل B", amount: "8000", dueDate: "2026-12-05", status: "deposited" });
  addCheque(ledger, { bank: "بنك مصر", number: "103", drawer: "عميل C", amount: "3000", dueDate: "2026-11-30", status: "cleared" });
  addCheque(ledger, { bank: "قناة السويس", number: "104", drawer: "عميل D", amount: "1500", dueDate: "2026-12-01", status: "returned" });
  return ledger;
}

test("parses amounts with Arabic digits and thousands separators", () => {
  assert.equal(parseAmount("12,500.50"), 1250050);
  assert.equal(parseAmount("١٢٬٥٠٠٫٥٠"), 1250050);
  assert.equal(parseAmount("8000"), 800000);
  assert.throws(() => parseAmount(""));
  assert.throws(() => parseAmount("-5"));
  assert.throws(() => parseAmount("1.234"));
});

test("adds cheques with defaults and rejects duplicates and bad dates", () => {
  const ledger = [];
  const cheque = addCheque(ledger, { bank: "بنك مصر", number: "101", drawer: "عميل", amount: "100", dueDate: "2026-12-20" });
  assert.equal(cheque.status, "held");
  assert.equal(cheque.amountPiastres, 10000);
  assert.throws(() => addCheque(ledger, { bank: "بنك مصر", number: "101", drawer: "عميل", amount: "100", dueDate: "2026-12-20" }));
  assert.throws(() => addCheque(ledger, { bank: "", number: "102", drawer: "عميل", amount: "100", dueDate: "2026-12-20" }));
  assert.throws(() => addCheque(ledger, { bank: "بنك", number: "102", drawer: "عميل", amount: "100", dueDate: "2026-13-40" }));
  assert.throws(() => addCheque(ledger, { bank: "بنك", number: "102", drawer: "عميل", amount: "100", dueDate: "2026-12-20", status: "flying" }));
});

test("status transitions allow return from deposit and block changes after clearing", () => {
  const ledger = sampleLedger();
  assert.equal(setStatus(ledger, 2, "returned").status, "returned");
  assert.throws(() => setStatus(ledger, 3, "held"));
  assert.throws(() => setStatus(ledger, 999, "held"));
});

test("summarize groups by month and counts outstanding money", () => {
  const ledger = sampleLedger();
  const summary = summarize(ledger, new Date("2026-12-13T12:00:00Z"));
  assert.equal(summary.outstandingPiastres, (12500.5 + 8000) * 100);
  assert.equal(summary.byStatus.cleared, 1);
  assert.equal(summary.byStatus.returned, 1);
  const december = summary.months.find(m => m.month === "2026-12");
  assert.equal(december.count, 3);
  assert.equal(december.amountPiastres, 2200050);
});

test("overdue detection excludes cleared and returned cheques", () => {
  const ledger = sampleLedger();
  const summary = summarize(ledger, new Date("2026-12-13T12:00:00Z"));
  assert.deepEqual(summary.overdue.map(c => c.number), ["102"]);
  const held = { dueDate: "2026-12-01", status: "held" };
  assert.equal(isOverdue(held, new Date("2026-12-13T12:00:00Z")), true);
  assert.equal(isOverdue({ ...held, status: "cleared" }, new Date("2026-12-13T12:00:00Z")), false);
  assert.equal(isOverdue({ dueDate: "2026-12-13", status: "held" }, new Date("2026-12-13T12:00:00Z")), false);
});

test("csv export escapes quotes and uses two-decimal amounts", () => {
  const ledger = [];
  addCheque(ledger, { bank: 'بنك "القاهرة"', number: "9", drawer: "عميل", amount: "1234.5", dueDate: "2026-12-20", status: "held" });
  const csv = toCsv(ledger);
  const lines = csv.split("\n");
  assert.equal(lines[0], "bank,number,drawer,due_date,amount_egp,status");
  assert.match(lines[1], /"بنك ""القاهرة"""/);
  assert.match(lines[1], /1234\.50/);
});

test("status labels cover every status", () => {
  assert.deepEqual(Object.keys(STATUS_LABELS), ["held", "deposited", "cleared", "returned"]);
});
