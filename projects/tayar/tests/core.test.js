import assert from "node:assert/strict";
import { test } from "node:test";
import { LOAD_INDEX, SPEED_RATING, parseSize, geometry, compareSizes, safetyCheck } from "../core.js";

test("قيم ميشلان المرجعية: 91 = 615 كجم", () => {
  assert.equal(LOAD_INDEX[91], 615);
  assert.equal(SPEED_RATING.V, 240);
});

test("تحليل 205/55 R16 91V", () => {
  const p = parseSize("205/55 R16 91V");
  assert.equal(p.width, 205);
  assert.equal(p.profile, 55);
  assert.equal(p.rim, 16);
  assert.equal(p.loadIndex, 91);
  assert.equal(p.loadKg, 615);
  assert.equal(p.speedRating, "V");
  assert.equal(p.speedKmh, 240);
});

test("صيغ بلا مؤشر حمولة ورمز سرعة تُقبل جزئيًا", () => {
  const p = parseSize("195/65R15");
  assert.equal(p.width, 195);
  assert.equal(p.loadIndex, undefined);
  assert.equal(safetyCheck(p).complete, false);
});

test("الهندسة: ارتفاع جدار 112.75 وقطر ≈ 631.9 مم ودورات/كم ≈ 503.7", () => {
  const g = geometry(parseSize("205/55 R16"));
  assert.equal(g.sidewall, 112.75);
  assert.equal(g.diameter, 631.9);
  assert.ok(g.circumference > 1900 && g.circumference < 2000);
  assert.ok(g.revsPerKm > 500 && g.revsPerKm < 510);
});

test("مقارنة 205/55R16 مع 215/50R16: فرق داخل ±3%", () => {
  const r = compareSizes("205/55R16", "215/50R16");
  assert.ok(Math.abs(r.diffPct) <= 3);
  assert.equal(r.within3, true);
});

test("مقارنة متطرفة خارج ±3% تنبه", () => {
  const r = compareSizes("205/55R16", "225/70R16");
  assert.ok(Math.abs(r.diffPct) > 3);
  assert.equal(r.within3, false);
  assert.ok(r.notes.some((n) => n.includes("±3%")));
});

test("صيغ فاسدة ترفض", () => {
  assert.throws(() => parseSize("hello"), RangeError);
  assert.throws(() => parseSize("205/130 R16"), RangeError);
  assert.throws(() => parseSize("205/55 R16 200X"), RangeError);
  assert.throws(() => parseSize(""), RangeError);
});

test("فحص الأمان يكتمل مع 91V", () => {
  const s = safetyCheck(parseSize("205/55 R16 91V"));
  assert.equal(s.complete, true);
  assert.ok(s.notes.some((n) => n.includes("حمولة")));
});
