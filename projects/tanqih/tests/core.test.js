import assert from "node:assert/strict";
import { test } from "node:test";
import { lintArabic, fixArabic, scoreOf } from "../core.js";

test("يكشف المسافة قبل علامة الترقيم", () => {
  const i = lintArabic("مرحبا ،كيف حالك؟");
  assert.ok(i.some((x) => x.type === "space-before-punct"));
});

test("يكشف غياب المسافة بعد الفاصلة العربية", () => {
  assert.ok(lintArabic("مرحبا،كيف حالك؟").some((x) => x.type === "missing-space-after"));
});

test("يكشف الفاصلة اللاتينية بين الكلمات العربية", () => {
  assert.ok(lintArabic("اشتريت تفاحًا, برتقالًا").some((x) => x.type === "latin-comma-arabic"));
});

test("يكشف التطويل والمسافات المزدوجة", () => {
  const i = lintArabic("مرحبــــا  بكم");
  assert.ok(i.some((x) => x.type === "tatweel"));
  assert.ok(i.some((x) => x.type === "double-space"));
});

test("يكشف خلط الأرقام العربية واللاتينية", () => {
  assert.ok(lintArabic("لدي ٥ تفاحات و 3 برتقالات").some((x) => x.type === "mixed-digits"));
});

test("نص نظيف لا يعطي ملاحظات", () => {
  assert.deepEqual(lintArabic("مرحبا، كيف حالك؟"), []);
});

test("الإصلاح التلقائي يصحح المثال المركب", () => {
  const r = fixArabic("مرحبا ،كيف حالك؟  كيف الحال");
  assert.equal(r.fixed, "مرحبا، كيف حالك؟ كيف الحال");
  assert.ok(r.applied.length >= 2);
});

test("الإصلاح يستبدل الفاصلة اللاتينية بالعربية", () => {
  const r = fixArabic("تفاحًا, برتقالًا");
  assert.equal(r.fixed, "تفاحًا، برتقالًا");
});

test("الإصلاح يحذف التطويل", () => {
  assert.equal(fixArabic("مرحبــــا").fixed, "مرحبا");
});

test("scoreOf يقيّم شدة المشاكل", () => {
  assert.equal(scoreOf([], 100).grade, "نظيف");
  const s = scoreOf([{ type: "x", count: 1, message: "" }], 100);
  assert.equal(s.per100, 1);
  assert.equal(s.grade, "يحتاج مراجعة");
});

test("النص الفارغ مرفوض", () => {
  assert.throws(() => lintArabic("   "), RangeError);
  assert.throws(() => fixArabic(""), RangeError);
});
