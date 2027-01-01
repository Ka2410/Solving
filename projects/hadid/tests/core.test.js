import assert from "node:assert/strict";
import { test } from "node:test";
import { rebarWeight, weightTable } from "../core.js";

test("المثال المرجعي: ق12 وطول 12 م ≈ 10.7 كجم (المرجع: Jivial)", () => {
  const r = rebarWeight({ diameterMm: 12, lengthM: 12, count: 1 });
  assert.equal(r.kgPerM, 0.889);
  assert.equal(r.perBar, 10.67);
});

test("مئة قضيب من ق16 = 1896 كجم", () => {
  const r = rebarWeight({ diameterMm: 16, lengthM: 12, count: 100 });
  assert.equal(r.kgPerM, 1.58);
  assert.equal(r.perBar, 18.96);
  assert.equal(r.total, 1896);
});

test("ق25 بقاعدة ق²÷162 = 3.858 كجم/م (المصدر: 3.85 بالجدول الدقيق)", () => {
  const r = rebarWeight({ diameterMm: 25, lengthM: 1, count: 1 });
  assert.equal(r.kgPerM, 3.858);
});

test("طول مخصص غير قياسي: ق10 بطول 6 م", () => {
  const r = rebarWeight({ diameterMm: 10, lengthM: 6, count: 50 });
  assert.equal(r.kgPerM, 0.617);
  assert.equal(r.total, 185.1);
});

test("جدول الأقطار الشائعة: 9 أقطار وقيم معروفة", () => {
  const t = weightTable();
  assert.equal(t.length, 9);
  assert.equal(t.find((x) => x.d === 20).kgPerM, 2.469);
  assert.equal(t.find((x) => x.d === 40).kgPerM, 9.877);
});

test("الوزن يتناسب خطيًا مع العدد", () => {
  const a = rebarWeight({ diameterMm: 12, lengthM: 12, count: 1 });
  const b = rebarWeight({ diameterMm: 12, lengthM: 12, count: 7 });
  assert.equal(b.total, Math.round(a.kgPerM * 12 * 7 * 100) / 100);
});

test("رفض القطر خارج 5-50", () => {
  assert.throws(() => rebarWeight({ diameterMm: 4, lengthM: 12 }), RangeError);
  assert.throws(() => rebarWeight({ diameterMm: 51, lengthM: 12 }), RangeError);
  assert.throws(() => rebarWeight({ diameterMm: -12, lengthM: 12 }), RangeError);
});

test("رفض الطول الطويل والعدد الصفري والكسري", () => {
  assert.throws(() => rebarWeight({ diameterMm: 12, lengthM: 30 }), RangeError);
  assert.throws(() => rebarWeight({ diameterMm: 12, lengthM: 12, count: 0 }), RangeError);
  assert.throws(() => rebarWeight({ diameterMm: 12, lengthM: 12, count: 1.5 }), RangeError);
});
