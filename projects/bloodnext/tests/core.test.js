import test from "node:test";
import assert from "node:assert/strict";
import { RULES, ruleById, parseDate, nextEligible, daysBetween, eligibility, historyStatus } from "../core.js";

test("القواعد والتحليل", () => {
  assert.equal(RULES.length, 3);
  assert.equal(ruleById("min56").days, 56);
  assert.throws(() => ruleById("weekly"));
  assert.throws(() => parseDate("2026-02-30"));
  assert.throws(() => parseDate("27-12-2026"));
});

test("موعد الأهلية القادم", () => {
  assert.equal(nextEligible("min56", "2026-11-01"), "2026-12-27");
  assert.equal(nextEligible("women12", "2026-11-01"), "2027-01-24");
  assert.equal(nextEligible("women16", "2026-11-01"), "2027-02-21");
  // سنة كبيسة: 2028-02-28 + 56 = 2028-04-24
  assert.equal(nextEligible("min56", "2028-02-28"), "2028-04-24");
});

test("الفرق بين تاريخين", () => {
  assert.equal(daysBetween("2026-12-27", "2026-12-27"), 0);
  assert.equal(daysBetween("2026-12-01", "2026-12-27"), 26);
  assert.equal(daysBetween("2026-12-27", "2026-12-01"), -26);
});

test("حالة الأهلية عند الحد تمامًا وبعده وقبله", () => {
  const on = eligibility("min56", "2026-11-01", "2026-12-27");
  assert.equal(on.eligible, true);
  assert.equal(on.daysLeft, 0);
  const before = eligibility("min56", "2026-11-01", "2026-12-20");
  assert.equal(before.eligible, false);
  assert.equal(before.daysLeft, 7);
  const after = eligibility("min56", "2026-11-01", "2027-01-01");
  assert.equal(after.eligible, true);
  assert.throws(() => eligibility("min56", "2026-11-01", "bad"));
});

test("سجل التبرعات السنوي", () => {
  const hist = ["2026-03-10", "2026-06-20", "2026-10-01"];
  const s = historyStatus(hist, "min56", "2026-12-27");
  assert.equal(s.lastDonation, "2026-10-01");
  assert.equal(s.donationsLast12Months, 3);
  assert.equal(s.annualMax, 6);
  assert.equal(s.eligible, true);
  const recent = historyStatus(["2026-12-01"], "min56", "2026-12-27");
  assert.equal(recent.eligible, false);
  assert.equal(recent.daysLeft, 30);
  assert.throws(() => historyStatus([], "min56", "2026-12-27"));
});
