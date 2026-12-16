import test from "node:test";
import assert from "node:assert/strict";
import { clean, stripInvisible, stripTatweel, stripDiacritics, arabicizePunctuation, fixSpaces, unwrapLines, convertDigits } from "../core.js";

test("المحارف الخفية (bidi/zero-width/soft-hyphen) تُزال بعدّها", () => {
  const r = stripInvisible("مرحبا\u200f يا \u200bصديق\u00ADي");
  assert.equal(r.text, "مرحبا يا صديقي");
  assert.equal(r.count, 3);
});

test("التطويل (ـ) يُزال", () => {
  const r = stripTatweel("الحالـــة جيــدة");
  assert.equal(r.text, "الحالة جيدة");
  assert.equal(r.count, 5);
});

test("التشكيل يُزال اختياريًا", () => {
  const r = stripDiacritics("مُحَمَّد");
  assert.equal(r.text, "محمد");
  assert.equal(r.count, 4);
});

test("الترقيم اللاتيني يتحول عربيًا بعد حرف عربي فقط", () => {
  const r = arabicizePunctuation("عندي قهوة, وانا مشيت; أين أنت?");
  assert.equal(r.text, "عندي قهوة، وانا مشيت؛ أين أنت؟");
  assert.equal(r.count, 3);
  const keep = arabicizePunctuation("الرابط https://x.com/a,b?q=1 جيد");
  assert.ok(keep.text.includes("x.com/a,b?q=1"));
});

test("المسافات الزائدة وما قبل علامات الترقيم تُنظف", () => {
  const r = fixSpaces("سلام   يا  صديقي ، كيف الحال ؟\n\n\n\nتمام");
  assert.equal(r.text, "سلام يا صديقي، كيف الحال؟\n\nتمام");
  assert.ok(r.count >= 3);
});

test("أسطر الـ PDF المكسورة تُدمج عند نهايتها بحرف عربي، ولا تُدمج قبل جملة جديدة", () => {
  const r = unwrapLines("كان الجو جميلاً في الصباح\nالباكر\nثم أمطرت.\nوبقي الجو معتدلاً");
  assert.equal(r.text, "كان الجو جميلاً في الصباح الباكر ثم أمطرت.\nوبقي الجو معتدلاً");
  assert.equal(r.count, 2);
  const guarded = unwrapLines("نص لا ينتهي بعلامة\n. ثم جملة جديدة");
  assert.equal(guarded.text, "نص لا ينتهي بعلامة\n. ثم جملة جديدة");
});

test("تحويل الأرقام بالاتجاهين مع الفواصل العشرية", () => {
  assert.equal(convertDigits("سعر ١٢٣٫٥ ج", "latin").text, "سعر 123.5 ج");
  assert.equal(convertDigits("عندي 5 قهوة، 3 شاي", "arabic").text, "عندي ٥ قهوة، ٣ شاي");
  assert.equal(convertDigits("abc", "keep").text, "abc");
  assert.throws(() => convertDigits("x", "wrong"));
});

test("التنظيف الشامل يطبق العمليات المفعلة بترتيب آمن مع سجل", () => {
  const sample = "مرحباً\u200f ،  كيف الحالـــ\nـ\nال؟  النص: ١٢٣٫٥ .}";
  const r = clean(sample, { stripTatweel: true, stripDiacritics: true, arabicizePunctuation: true, digits: "latin", unwrapLines: true });
  assert.equal(r.text, "مرحبا، كيف الحال ال؟ النص: 123.5.}");
  const ops = r.changes.map((c) => c.op);
  assert.ok(ops.includes("stripInvisible"));
  assert.ok(ops.includes("stripTatweel"));
  assert.ok(ops.includes("convertDigits"));
});

test("الافتراضي الآمن: لا تشكيل ولا دمج أسطر ولا تحويل أرقام", () => {
  const r = clean("نص  with   spaces\u200b");
  assert.equal(r.text, "نص with spaces");
  assert.ok(!r.changes.some((c) => c.op === "stripTatweel" || c.op === "convertDigits" || c.op === "unwrapLines"));
});

test("نص فارغ أو غير نصي لا يكسر الأداة", () => {
  assert.equal(clean("").text, "");
  assert.equal(clean(null).text, "");
});
