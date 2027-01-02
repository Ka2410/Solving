import assert from "node:assert/strict";
import { test } from "node:test";
import { safetyAvgMax, safetyServiceLevel, daysOfCover } from "../core.js";

test("المثال المرجعي: 15 يوميًا/10 أيام، أقصى 25/14 → أمان 200 وROP 350", () => {
  const r = safetyAvgMax({ avgDaily: 15, avgLead: 10, maxDaily: 25, maxLead: 14 });
  assert.equal(r.safety, 200);
  assert.equal(r.rop, 350);
});

test("طريقة z: 15/10/σ3/σ2 بـz=1.65 → أمان ≈ 51.92 وROP ≈ 201.92", () => {
  const r = safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: 3, sigmaLead: 2, z: 1.65 });
  assert.ok(Math.abs(r.safety - 51.92) < 0.01);
  assert.ok(Math.abs(r.rop - 201.92) < 0.01);
});

test("بلا تشتت (σ=0) تطابق الطريقتان في الطلب المتوسط", () => {
  const r = safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: 0, sigmaLead: 0, z: 1.65 });
  assert.equal(r.safety, 0);
  assert.equal(r.rop, 150);
});

test("z خارج النطاق مرفوض", () => {
  assert.throws(() => safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: 1, sigmaLead: 1, z: 9 }), RangeError);
  assert.throws(() => safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: 1, sigmaLead: 1, z: -1 }), RangeError);
});

test("القيم السالبة مرفوضة", () => {
  assert.throws(() => safetyAvgMax({ avgDaily: -1, avgLead: 10, maxDaily: 25, maxLead: 14 }), RangeError);
  assert.throws(() => safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: -1, sigmaLead: 0, z: 1 }), RangeError);
});

test("مخزون الأمان صفر عندما يساوي الحد الأقصى المتوسط", () => {
  const r = safetyAvgMax({ avgDaily: 25, avgLead: 14, maxDaily: 25, maxLead: 14 });
  assert.equal(r.safety, 0);
  assert.equal(r.rop, 350);
});

test("daysOfCover يحسب أيام التغطية", () => {
  assert.equal(daysOfCover(350, 15), 23.33);
  assert.throws(() => daysOfCover(100, 0), RangeError);
});

test("z=2.33 (99%) يعطي أمانًا أكبر من z=1.65 (95%)", () => {
  const a = safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: 3, sigmaLead: 2, z: 1.65 });
  const b = safetyServiceLevel({ avgDaily: 15, leadDays: 10, sigmaDaily: 3, sigmaLead: 2, z: 2.33 });
  assert.ok(b.safety > a.safety);
});

test("مدة توريد صفرية تعطي ROP = مخزون الأمان فقط", () => {
  const r = safetyAvgMax({ avgDaily: 15, avgLead: 0, maxDaily: 25, maxLead: 4 });
  assert.equal(r.rop, 100);
});

test("قيم عشرية تُقبل وتُقرّب لخانتين", () => {
  const r = safetyAvgMax({ avgDaily: 1.5, avgLead: 2.5, maxDaily: 3, maxLead: 4 });
  assert.equal(r.safety, 8.25);
  assert.equal(r.rop, 12);
});

test("الحقول الفارغة لا تتحول إلى صفر", () => {
  assert.throws(() => safetyAvgMax({ avgDaily: "", avgLead: 1, maxDaily: 2, maxLead: 2 }));
});

test("يرفض تجاوز النطاق العددي", () => {
  assert.throws(() => safetyAvgMax({ avgDaily: 1e200, avgLead: 1, maxDaily: 1e200, maxLead: 1e200 }));
});

test("قيمة z الفارغة ليست مستوى خدمة صفريًا", () => {
  assert.throws(() => safetyServiceLevel({avgDaily:1,leadDays:1,sigmaDaily:1,sigmaLead:1,z:""}));
});

test("rejects inconsistent maxima and overflowing coverage", () => {
  assert.throws(() => safetyAvgMax({ avgDaily: 10, avgLead: 2, maxDaily: 9, maxLead: 3 }));
  assert.throws(() => safetyAvgMax({ avgDaily: 10, avgLead: 2, maxDaily: 12, maxLead: 1 }));
  assert.throws(() => daysOfCover(1e308, 1e-308));
});
