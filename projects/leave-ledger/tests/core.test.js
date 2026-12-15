import test from "node:test";
import assert from "node:assert/strict";
import { entitlement, buildLedger, parseISODate } from "../core.js";

test("شرائح الاستحقاق وفق م.124", () => {
  assert.equal(entitlement({ serviceYears: 0.5 }), 15);
  assert.equal(entitlement({ serviceYears: 1 }), 21);
  assert.equal(entitlement({ serviceYears: 9 }), 21);
  assert.equal(entitlement({ serviceYears: 10 }), 30);
  assert.equal(entitlement({ serviceYears: 3, age: 55 }), 30);
  assert.equal(entitlement({ serviceYears: 3, isDisabled: true }), 45);
  assert.equal(entitlement({ serviceYears: 3, isRemote: true }), 28);
  assert.equal(entitlement({ serviceYears: 12, isDisabled: true, isRemote: true }), 52);
  assert.throws(() => entitlement({ serviceYears: -1 }));
  assert.throws(() => entitlement({ serviceYears: 99 }));
});

test("تحليل التواريخ يرفض المستحيل", () => {
  assert.throws(() => parseISODate("2026-02-30"));
  assert.throws(() => parseISODate("bad"));
});

test("نهاية سنة الإجازات = استحقاق شبه كامل", () => {
  const r = buildLedger({ hireDate: "2024-01-01", refDate: "2026-12-31", usedDays: 0, carriedOver: 0 });
  assert.equal(r.annual, 21);
  assert.ok(r.accrued > 20.5 && r.accrued <= 21, "accrued: " + r.accrued);
  assert.ok(Math.abs(r.remaining - r.accrued) < 0.01);
});

test("منتصف السنة: تراكم تناسبي باليوم", () => {
  const r = buildLedger({ hireDate: "2020-01-01", refDate: "2026-07-02", usedDays: 0, carriedOver: 0 });
  assert.equal(r.annual, 21);
  assert.ok(Math.abs(r.accrued - 10.5) <= 0.06, "accrued half year: " + r.accrued);
});

test("أول يوم في سنة جديدة: تراكم صفر والرصيد من الترحيل فقط", () => {
  const r = buildLedger({ hireDate: "2024-01-01", refDate: "2026-01-01", usedDays: 0, carriedOver: 0 });
  assert.equal(r.accrued, 0);
  assert.equal(r.remaining, 0);
  const withCarry = buildLedger({ hireDate: "2024-01-01", refDate: "2026-01-01", usedDays: 0, carriedOver: 5 });
  assert.equal(withCarry.remaining, 5);
});

test("مستخدم أكثر من المستحق يعطي رصيدًا سالبًا وتحذيرًا", () => {
  const r = buildLedger({ hireDate: "2024-01-01", refDate: "2026-03-01", usedDays: 10, carriedOver: 0 });
  assert.ok(r.remaining < 0);
  assert.ok(r.warnings.some((w) => w.includes("سالب")));
});

test("الترحيل يضاف إلى الرصيد", () => {
  const r = buildLedger({ hireDate: "2024-01-01", refDate: "2026-03-01", usedDays: 2, carriedOver: 5 });
  assert.ok(r.remaining > 0);
  assert.ok(r.warnings.length === 0 || r.warnings.every((w) => typeof w === "string"));
});

test("قيمة التعويض البديل = الرصيد × الأجر اليومي", () => {
  const r = buildLedger({ hireDate: "2024-01-01", refDate: "2026-12-31", usedDays: 0, carriedOver: 0, monthlyWage: 9000 });
  assert.equal(r.payoutValue, Math.round(r.remaining * ((9000 * 12) / 365)));
});

test("المرجع قبل التعيين يرفض", () => {
  assert.throws(() => buildLedger({ hireDate: "2026-06-01", refDate: "2026-01-01" }));
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => buildLedger({ hireDate: "2024-01-01", refDate: "2026-01-01", usedDays: -3 }));
  assert.throws(() => buildLedger({ hireDate: "2024-01-01", refDate: "2026-01-01", usedDays: 2.5 }));
  assert.throws(() => buildLedger({ hireDate: "2024-01-01", refDate: "2026-01-01", monthlyWage: -5 }));
});

test("الحساب حتمي لنفس المدخلات", () => {
  const a = buildLedger({ hireDate: "2023-05-10", refDate: "2026-11-20", usedDays: 8, carriedOver: 3 });
  const b = buildLedger({ hireDate: "2023-05-10", refDate: "2026-11-20", usedDays: 8, carriedOver: 3 });
  assert.deepEqual(a, b);
});
