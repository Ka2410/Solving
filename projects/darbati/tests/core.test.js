import assert from "node:assert/strict";
import { test } from "node:test";
import { mulberry32, parseTables, makeQuestion, drillSession, checkAnswer, weakTables, stars, summary } from "../core.js";

test("تحليل الجداول: من 2 إلى 12 وبلا تكرار", () => {
  assert.deepEqual(parseTables("2, 3 ، 4 2"), [2, 3, 4]);
  assert.throws(() => parseTables(""), RangeError);
  assert.throws(() => parseTables("1,2"), RangeError);
  assert.throws(() => parseTables("13"), RangeError);
  assert.throws(() => parseTables("ثلاثة"), RangeError);
});

test("الأسئلة من الجداول المختارة فقط وبضروب صحيحة", () => {
  const rng = mulberry32(99);
  const qs = drillSession(rng, { tables: [6, 7], count: 50, maxFactor: 10 });
  assert.equal(qs.length, 50);
  for (const q of qs) {
    assert.ok([6, 7].includes(q.table), "جدول ضمن المختار");
    assert.ok(q.factor >= 1 && q.factor <= 10);
    assert.equal(q.answer, q.table * q.factor);
  }
  assert.throws(() => makeQuestion(mulberry32(1), []), RangeError);
  assert.throws(() => drillSession(mulberry32(1), { tables: [3], count: 0 }), RangeError);
});

test("الجلسة حتمية بالبذرة نفسها", () => {
  const a = drillSession(mulberry32(5), { tables: [2, 3, 4], count: 12 });
  const b = drillSession(mulberry32(5), { tables: [2, 3, 4], count: 12 });
  assert.deepEqual(a, b);
});

test("فحص الجواب يقبل الرقم الصحيح فقط", () => {
  const q = { table: 7, factor: 8, answer: 56 };
  assert.equal(checkAnswer(q, 56), true);
  assert.equal(checkAnswer(q, "56"), true);
  assert.equal(checkAnswer(q, 65), false);
  assert.equal(checkAnswer(q, 0), false);
});

test("الجداول الضعيفة: عتبة 80٪ وثلاث محاولات على الأقل", () => {
  const results = [
    { table: 7, correct: false }, { table: 7, correct: false }, { table: 7, correct: true }, { table: 7, correct: false }, // 25٪
    { table: 3, correct: true }, { table: 3, correct: true }, { table: 3, correct: false },                               // 67٪
    { table: 2, correct: true }, { table: 2, correct: false },                                                            // محاولتان فقط
    { table: 5, correct: true }, { table: 5, correct: true }, { table: 5, correct: true }, { table: 5, correct: true },   // 100٪
  ];
  const weak = weakTables(results);
  assert.deepEqual(weak.map((w) => w.table), [7, 3]);
  assert.equal(weak[0].accuracy, 25);
  assert.equal(weak[1].attempts, 3);
});

test("النجوم: 90٪ فأكثر ثلاث، 70٪ اثنتان، 40٪ واحدة", () => {
  assert.equal(stars(9, 10), 3);
  assert.equal(stars(10, 10), 3);
  assert.equal(stars(7, 10), 2);
  assert.equal(stars(4, 10), 1);
  assert.equal(stars(0, 10), 0);
  assert.throws(() => stars(11, 10), RangeError);
  assert.throws(() => stars(1, 0), RangeError);
});

test("ملخص الجلسة يجمّع كل شيء", () => {
  const s = summary([
    { table: 4, correct: true }, { table: 4, correct: true }, { table: 4, correct: true },
    { table: 6, correct: false }, { table: 6, correct: false }, { table: 6, correct: false },
  ]);
  assert.equal(s.total, 6);
  assert.equal(s.correct, 3);
  assert.equal(s.accuracy, 50);
  assert.equal(s.stars, 1);
  assert.deepEqual(s.weak.map((w) => w.table), [6]);
  const empty = summary([]);
  assert.equal(empty.accuracy, null);
  assert.equal(empty.stars, null);
  assert.deepEqual(empty.weak, []);
});
