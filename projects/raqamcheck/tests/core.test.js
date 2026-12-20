import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPhone, normalizePhone, formatGroups, MOBILE_PREFIXES } from "../core.js";

test("موبايل مصري صحيح يعطي الشبكة والصيغة الدولية", () => {
  const r = checkPhone("01012345678");
  assert.equal(r.valid, true);
  assert.equal(r.operator, "فودافون مصر");
  assert.equal(r.e164, "+201012345678");
});

test("الصيغة الدولية +20 مع مسافات تُطبَّع", () => {
  assert.equal(checkPhone("+20 101 234 5678").e164, "+201012345678");
  assert.equal(checkPhone("00201012345678").e164, "+201012345678");
});

test("الأرقام العربية الهندية تُقبل", () => {
  const r = checkPhone("٠١٢٣٤٥٦٧٨٩٠");
  assert.equal(r.valid, true);
  assert.equal(r.operator, "أورنج مصر");
});

test("كل البادئات الأربع تعمل", () => {
  for (const p of ["010", "011", "012", "015"]) {
    assert.equal(checkPhone(p + "12345678").valid, true);
  }
  assert.equal(Object.keys(MOBILE_PREFIXES).length, 4);
});

test("بادئة غير معروفة تُرفض برسالة واضحة", () => {
  const r = checkPhone("01912345678");
  assert.equal(r.valid, false);
  assert.match(r.reason, /010/);
});

test("رقم قصير (10 أرقام يبدأ 012) يُرفض", () => {
  assert.equal(checkPhone("0123456789").valid, false);
});

test("أرضي القاهرة 02 + 8 أرقام صحيح", () => {
  const r = checkPhone("0226700000");
  assert.equal(r.valid, true);
  assert.equal(r.type, "landline");
  assert.equal(r.area, "القاهرة الكبرى");
  assert.equal(r.e164, "+20226700000");
});

test("أرضي دولي +20 2 2670 0000 يُطبَّع", () => {
  assert.equal(checkPhone("+20 2 2670 0000").e164, "+20226700000");
});

test("أرضي بمنطقة غير مدعومة يُرفض", () => {
  assert.equal(checkPhone("04512345678").valid, false);
});

test("حروف ورموز غريبة تُرفض برسالة", () => {
  assert.throws(() => checkPhone("010-abc-5678"), RangeError);
});

test("تنسيق المجموعات للعرض", () => {
  assert.equal(formatGroups("01012345678"), "010 1234 5678");
  assert.equal(formatGroups("0226700000"), "02 2670 0000");
});
