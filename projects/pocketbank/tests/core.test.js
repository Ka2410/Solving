import test from "node:test";
import assert from "node:assert/strict";
import { addKid, nextAllowanceDate, addTx, balance, kindTotals, goalProgress, splitSuggestion, WEEKDAYS_AR, parseISO } from "../core.js";

test("إضافة طفل والتحقق", () => {
  const kids = addKid([], { name: "سليم", weekly: 50, day: 4 });
  assert.equal(kids.length, 1);
  assert.equal(kids[0].weekly, 50);
  assert.throws(() => addKid(kids, { name: "سليم", weekly: 50, day: 4 }));
  assert.throws(() => addKid(kids, { name: "ليان", weekly: 0, day: 4 }));
  assert.throws(() => addKid(kids, { name: "ليان", weekly: 50, day: 7 }));
  assert.throws(() => addKid(kids, { name: "", weekly: 50, day: 4 }));
  assert.equal(WEEKDAYS_AR[4], "الخميس");
  assert.throws(() => parseISO("2026-13-01", "التاريخ"));
});

test("موعد المصرف القادم", () => {
  const kid = { day: 4 }; // الخميس
  // 2026-12-27 أحد → الخميس 2026-12-31
  assert.equal(nextAllowanceDate(kid, "2026-12-27"), "2026-12-31");
  // 2026-12-31 خميس → نفس اليوم
  assert.equal(nextAllowanceDate(kid, "2026-12-31"), "2026-12-31");
  // 2027-01-01 جمعة → الخميس القادم 2027-01-07
  assert.equal(nextAllowanceDate(kid, "2027-01-01"), "2027-01-07");
  // 2027-01-02 سبت → الخميس بعد 5 أيام
  assert.equal(nextAllowanceDate(kid, "2027-01-02"), "2027-01-07");
});

test("الحركات والرصيد", () => {
  let txs = [];
  txs = addTx(txs, { kidId: "k1", kind: "allowance", amount: 50, date: "2026-12-20", note: "أسبوع 1" });
  txs = addTx(txs, { kidId: "k1", kind: "save", amount: 20, date: "2026-12-21", note: "عيدية الجدة" });
  txs = addTx(txs, { kidId: "k1", kind: "spend", amount: 15, date: "2026-12-22", note: "عصير" });
  txs = addTx(txs, { kidId: "k2", kind: "allowance", amount: 30, date: "2026-12-20", note: "" });
  assert.equal(balance(txs, "k1"), 55);
  assert.equal(balance(txs, "k2"), 30);
  const totals = kindTotals(txs, "k1");
  assert.deepEqual(totals, { allowance: 50, save: 20, spend: 15, donate: 0 });
  assert.throws(() => addTx(txs, { kidId: "k1", kind: "gift", amount: 5, date: "2026-12-22" }));
  assert.throws(() => addTx(txs, { kidId: "k1", kind: "spend", amount: 0, date: "2026-12-22" }));
  assert.throws(() => addTx(txs, { kidId: "k1", kind: "spend", amount: 5.5, date: "2026-12-22" }));
  assert.throws(() => addTx(txs, { kidId: "x1", kind: "spend", amount: 5, date: "2026-12-22" }));
  assert.throws(() => addTx(txs, { kidId: "k1", kind: "spend", amount: 5, date: "22-12-2026" }));
});

test("الهدف والتقدم", () => {
  assert.deepEqual(goalProgress(70, 100), { remaining: 30, pct: 70, reached: false });
  assert.deepEqual(goalProgress(120, 100), { remaining: 0, pct: 100, reached: true });
  assert.deepEqual(goalProgress(0, 100), { remaining: 100, pct: 0, reached: false });
  assert.throws(() => goalProgress(10, 0));
  assert.throws(() => goalProgress(10, 12.5));
});

test("خطة التقسيم تتطابق مع المبلغ", () => {
  assert.deepEqual(splitSuggestion(50), { save: 25, donate: 5, spend: 20 });
  const p = splitSuggestion(33, 50, 10);
  assert.equal(p.save + p.donate + p.spend, 33);
  assert.deepEqual(splitSuggestion(10, 0, 0), { save: 0, donate: 0, spend: 10 });
  assert.throws(() => splitSuggestion(50, 60, 50));
  assert.throws(() => splitSuggestion(50, -1, 0));
  assert.throws(() => splitSuggestion(0));
});
