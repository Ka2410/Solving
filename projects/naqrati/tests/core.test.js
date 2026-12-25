import assert from "node:assert/strict";
import { test } from "node:test";
import { mulberry32, pickWords, normalize, compareTyped, wpm, roundSummary, WORD_BANK } from "../core.js";

test("المولّد المبذّر حتمي: نفس البذرة نفس النص", () => {
  const a = pickWords(mulberry32(42), 20);
  const b = pickWords(mulberry32(42), 20);
  assert.equal(a, b);
  assert.notEqual(a, pickWords(mulberry32(43), 20));
});

test("عدد الكلمات المطلوب هو المُنتَج والبنك عربي بلا تكرار مُربك", () => {
  const text = pickWords(mulberry32(7), 60);
  assert.equal(text.split(" ").length, 60);
  for (const w of text.split(" ")) assert.ok(WORD_BANK.includes(w));
  const unique = new Set(WORD_BANK);
  assert.ok(unique.size >= 55, "بنك غني (النص أصلًا يحوي تكرارًا مقصودًا لكلمات شائعة)");
  assert.throws(() => pickWords(mulberry32(1), 0), RangeError);
  assert.throws(() => pickWords(mulberry32(1), 501), RangeError);
});

test("التطويل يُزال والفراغات المتعددة توحّد", () => {
  assert.equal(normalize("مرحبـــا   بالعالــم"), "مرحبا بالعالم");
  assert.equal(normalize("  نص  "), "نص");
  assert.throws(() => normalize(42), TypeError);
});

test("مقارنة الكتابة: الدقة والأحرف والكلمات", () => {
  const r = compareTyped("في البيت الكبير", "في البيت الكبير");
  assert.equal(r.typedChars, 15);
  assert.equal(r.correctChars, 15);
  assert.equal(r.accuracy, 100);
  assert.equal(r.correctWords, 3);
  assert.equal(r.totalWords, 3);
  const r2 = compareTyped("في البيت الكبير", "في البيت كبير");
  assert.equal(r2.typedChars, 13);
  assert.equal(r2.correctChars, 9); // «كبير» تُقارن موضعيًا ضد «الكبير»
  assert.equal(r2.correctWords, 2);
  assert.equal(r2.totalWords, 3);
});

test("مقارنة نص فارغ تعطي دقة null لا قسمة على صفر", () => {
  const r = compareTyped("نص للتجربة", "");
  assert.equal(r.typedChars, 0);
  assert.equal(r.accuracy, null);
  assert.equal(r.correctWords, 0);
});

test("مؤشر كلمة/دقيقة: 5 أحرف = كلمة", () => {
  assert.equal(wpm(300, 60), 60);
  assert.equal(wpm(150, 30), 60);
  assert.equal(wpm(0, 60), 0);
  assert.equal(wpm(100, 0), 0);
  assert.equal(wpm(100, -5), 0);
  assert.equal(wpm(275, 60), 55);
});

test("ملخص الجولة يجمع القياسين", () => {
  const s = roundSummary("في البيت", "في البيت", 6);
  assert.equal(s.accuracy, 100);
  assert.equal(s.wpm, wpm(s.typedChars, 6));
});

test("الدقة تُحتسب بالنسبة للأحرف المكتوبة لا للهدف", () => {
  const r = compareTyped("السلام عليكم ورحمة", "السلاق");
  assert.equal(r.typedChars, 6);
  assert.equal(r.correctChars, 5);
  assert.equal(r.accuracy, 83.3);
});
