import test from "node:test";
import assert from "node:assert/strict";
import { arCategory, parseCount, categorySamples, boundaryProbe, renderExample, i18nextSnippet, icuSnippet, compareWithIntl, CATEGORIES } from "../core.js";

test("فئات CLDR العربية على الحدود الدقيقة", () => {
  assert.equal(arCategory(0), "zero");
  assert.equal(arCategory(1), "one");
  assert.equal(arCategory(2), "two");
  for (const n of [3, 10, 103, 205]) assert.equal(arCategory(n), "few", "few " + n);
  for (const n of [11, 99, 111, 299]) assert.equal(arCategory(n), "many", "many " + n);
  for (const n of [100, 101, 102, 200, 202, 1200]) assert.equal(arCategory(n), "other", "other " + n);
});

test("يقبل الأرقام العربية والفاصلة ويرفض غير الصحيح", () => {
  assert.equal(parseCount("١١"), 11);
  assert.equal(parseCount("1,250"), 1250);
  assert.throws(() => parseCount("3.5"));
  assert.throws(() => parseCount(""));
  assert.throws(() => parseCount("-2"));
  assert.throws(() => arCategory(-1));
  assert.throws(() => arCategory(1.5));
});

test("جدول الفئات يغطي الفئات الست بعينات محددة", () => {
  const table = categorySamples();
  assert.deepEqual(table.map(t => t.category), CATEGORIES);
  assert.equal(table.find(t => t.category === "few").samples.length, 3);
  assert.equal(table.find(t => t.category === "other").samples.length, 4);
});

test("جدول الحدود 0-120 يغطي نقاط التغير", () => {
  const probe = boundaryProbe();
  const byN = Object.fromEntries(probe.map(p => [p.n, p.category]));
  assert.equal(byN[0], "zero");
  assert.equal(byN[1], "one");
  assert.equal(byN[2], "two");
  assert.equal(byN[3], "few");
  assert.equal(byN[10], "few");
  assert.equal(byN[11], "many");
  assert.equal(byN[99], "many");
  assert.equal(byN[100], "other");
  assert.equal(byN[101], "other");
  assert.equal(byN[103], "few");
  assert.equal(byN[111], "many");
  assert.equal(byN[120], "many");
  assert.equal(byN[119], "many");
});

test("الجمل النموذجية تتبع الفئة عبر المعجم", () => {
  assert.equal(renderExample(0).category, "zero");
  assert.equal(renderExample(1).text, "ملف واحد");
  assert.equal(renderExample(2).text, "ملفان");
  assert.equal(renderExample(5).text, "‎٥ ملفات");
  assert.equal(renderExample(11).text, "‎١١ ملفًا");
  assert.equal(renderExample(100).text, "‎١٠٠ ملف");
  assert.equal(renderExample(3, "رسالة").text, "‎٣ رسائل");
  const custom = renderExample(5, "تقرير");
  assert.equal(custom.text, null);
  assert.equal(custom.category, "few");
});

test("مقاطع الكود تحتوي كل الفئات", () => {
  const js = i18nextSnippet();
  for (const key of ["_zero", "_one", "_two", "_few", "_many", "_other"]) assert.ok(js.includes(key), key);
  const icu = icuSnippet();
  assert.ok(icu.includes("=0"));
  assert.ok(icu.includes("plural,"));
});

test("المقارنة مع Intl.PluralRules تتعامل مع غياب المتصفح بأمان", () => {
  const none = compareWithIntl(5, null);
  assert.equal(none.local, "few");
  assert.equal(none.match, null);
  const fake = { select: (n) => (n % 100 >= 3 && n % 100 <= 10 ? "few" : "other") };
  const withRules = compareWithIntl(5, fake);
  assert.equal(withRules.match, true);
  const mismatch = compareWithIntl(1, fake);
  assert.equal(mismatch.match, false);
});
