import test from "node:test";
import assert from "node:assert/strict";
import { checkContract, ITEMS } from "../core.js";

const good = {
  written: true, copies: 4, probationMonths: 3, probationUsedBefore: false,
  raisePercent: 3, dailyHours: 8, weeklyHours: 48, paidWeeklyRest: true,
  wageDefined: true, wageInForeignCurrency: false, annualLeaveGranted: true,
};

test("عقد سليم يعطي بندًا سليمًا لكل البنود و100%", () => {
  const r = checkContract(good);
  assert.equal(r.results.length, 8);
  assert.equal(r.counts.ok, 8);
  assert.equal(r.counts.violation, 0);
  assert.equal(r.score, 100);
});

test("عقد شفهي = مخالفة", () => {
  const r = checkContract({ ...good, written: "oral" });
  const item = r.results.find((x) => x.id === "written");
  assert.equal(item.status, "violation");
});

test("تجربة أطول من 3 أشهر = مخالفة", () => {
  const r = checkContract({ ...good, probationMonths: 6 });
  assert.equal(r.results.find((x) => x.id === "probation").status, "violation");
});

test("تجربة ثانية مع نفس العامل = مخالفة", () => {
  const r = checkContract({ ...good, probationUsedBefore: true });
  assert.equal(r.results.find((x) => x.id === "probation").status, "violation");
});

test("علاوة أقل من 3% = مخالفة", () => {
  const r = checkContract({ ...good, raisePercent: 2 });
  assert.equal(r.results.find((x) => x.id === "raise").status, "violation");
});

test("ساعات زائدة = مخالفة", () => {
  const r = checkContract({ ...good, dailyHours: 10, weeklyHours: 54 });
  assert.equal(r.results.find((x) => x.id === "hours").status, "violation");
});

test("لا راحة أسبوعية بأجر = مخالفة", () => {
  const r = checkContract({ ...good, paidWeeklyRest: false });
  assert.equal(r.results.find((x) => x.id === "rest").status, "violation");
});

test("أجر بعملة أجنبية = مخالفة، وأجر غير محدد = تنبيه", () => {
  const r1 = checkContract({ ...good, wageInForeignCurrency: true });
  assert.equal(r1.results.find((x) => x.id === "wage").status, "violation");
  const r2 = checkContract({ ...good, wageDefined: false });
  assert.equal(r2.results.find((x) => x.id === "wage").status, "warning");
});

test("البند المحايد يظهر تنبيهًا لا مخالفة", () => {
  const r = checkContract({ ...good, annualLeaveGranted: null });
  assert.equal(r.results.find((x) => x.id === "leave").status, "warning");
  assert.equal(r.counts.warning, 1);
});

test("نسخ غير كافية = تنبيه", () => {
  const r = checkContract({ ...good, copies: 1 });
  assert.equal(r.results.find((x) => x.id === "copies").status, "warning");
});

test("التحقق يرفض الشاذ والحساب حتمي", () => {
  assert.throws(() => checkContract(null));
  assert.throws(() => checkContract([1, 2]));
  const a = checkContract(good);
  const b = checkContract(good);
  assert.deepEqual(a, b);
});

test("ثمانية بنود لكل منها سند قانوني", () => {
  assert.equal(ITEMS.length, 8);
  for (const it of ITEMS) assert.ok(it.law.length > 20);
});
