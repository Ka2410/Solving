import assert from "node:assert/strict";
import { test } from "node:test";
import {
  leitnerInterval, newCard, newDeck, review, dueCards, sessionQueue, deckStats, parseDeckText, exportDeckText, BOX_INTERVALS_DAYS,
} from "../core.js";

const today = "2026-12-25";

test("فترات الصناديق تتضاعف: 1/2/4/8/16 يومًا", () => {
  assert.deepEqual(BOX_INTERVALS_DAYS, [1, 2, 4, 8, 16]);
  for (let b = 1; b <= 5; b++) assert.equal(leitnerInterval(b), BOX_INTERVALS_DAYS[b - 1]);
  assert.throws(() => leitnerInterval(0), RangeError);
  assert.throws(() => leitnerInterval(6), RangeError);
});

test("إنشاء بطاقة ترفض الوجه أو الظهر الفارغ", () => {
  assert.throws(() => newCard({ front: "  ", back: "جواب" }), RangeError);
  assert.throws(() => newCard({ front: "سؤال", back: "" }), RangeError);
  const c = newCard({ front: " سؤال ", back: " جواب " });
  assert.equal(c.front, "سؤال");
  assert.equal(c.box, 1);
  assert.equal(c.nextDue, null);
});

test("يرفض تقدمًا محفوظًا غير صالح بدل عرضه كإحصاء موثوق", () => {
  assert.throws(() => newDeck([{ front: "س", back: "ج", box: 2, seen: -1, correct: 0 }]), /إحصاءات البطاقة/);
  assert.throws(() => newDeck([{ front: "س", back: "ج", box: 2, seen: 2, correct: 3 }]), /إحصاءات البطاقة/);
});

test("المراجعة الصحيحة ترفع صندوقًا والخاطئة تعيد للأول", () => {
  let c = newCard({ front: "س", back: "ج" });
  c = review(c, true, today);
  assert.equal(c.box, 2);
  assert.equal(c.nextDue, "2026-12-27"); // +2 أيام
  c = review(c, true, today);
  assert.equal(c.box, 3);
  assert.equal(c.nextDue, "2026-12-29"); // +4 أيام
  c = review(c, false, today);
  assert.equal(c.box, 1);
  assert.equal(c.nextDue, "2026-12-26"); // +يوم
  assert.equal(c.seen, 3);
  assert.equal(c.correct, 2);
});

test("الصندوق الخامس سقف لا يرتفع أكثر", () => {
  let c = newCard({ front: "س", back: "ج" });
  for (let i = 0; i < 8; i++) c = review(c, true, today);
  assert.equal(c.box, 5);
  assert.equal(leitnerInterval(c.box), 16);
});

test("المستحق اليوم يشمل الجديدة والمستحقة ويستثني المستقبلية", () => {
  const deck = newDeck([
    { front: "أ", back: "1" },                              // جديدة بلا موعد
    { front: "ب", back: "2", box: 2, nextDue: "2026-12-25", seen: 1, correct: 1 },
    { front: "ج", back: "3", box: 3, nextDue: "2026-12-26", seen: 2, correct: 2 },
  ]);
  const due = dueCards(deck, today);
  assert.deepEqual(due.map((c) => c.front), ["أ", "ب"]);
});

test("طابور الجلسة: المستحقة المراجَعة أولًا ثم الجديدة بحد أقصى", () => {
  const deck = newDeck([
    { front: "جديدة1", back: "x" },
    { front: "مستحقة", back: "y", box: 2, nextDue: "2026-12-24", seen: 1, correct: 1 },
    { front: "مستحقة2", back: "z", box: 1, nextDue: "2026-12-25", seen: 5, correct: 2 },
    { front: "مستقبلية", back: "w", box: 4, nextDue: "2026-12-30", seen: 3, correct: 3 },
  ]);
  const q = sessionQueue(deck, today, 20);
  assert.deepEqual(q.map((c) => c.front), ["مستحقة", "مستحقة2", "جديدة1"]);
  const q2 = sessionQueue(deck, today, 2);
  assert.equal(q2.length, 2);
  assert.throws(() => sessionQueue(deck, today, 0), RangeError);
});

test("إحصاءات المجموعة: الصناديق والمستحق والإتقان", () => {
  const deck = newDeck([
    { front: "أ", back: "1" },
    { front: "ب", back: "2", box: 2, nextDue: "2026-12-25", seen: 1, correct: 1 },
    { front: "ج", back: "3", box: 5, nextDue: "2027-01-05", seen: 9, correct: 9 },
  ]);
  const s = deckStats(deck, today);
  assert.equal(s.total, 3);
  assert.deepEqual(s.boxes, [1, 1, 0, 0, 1]);
  assert.equal(s.due, 2);
  assert.equal(s.mastery, 33);
});

test("الاستيراد النصي: وجه | ظهر لكل سطر مع رسائل سطر خاطئ", () => {
  const deck = parseDeckText("عاصمة مصر | القاهرة\n\n2 × 14 | 28");
  assert.equal(deck.length, 2);
  assert.equal(deck[0].front, "عاصمة مصر");
  assert.equal(exportDeckText(deck), "عاصمة مصر | القاهرة\n2 × 14 | 28");
  assert.throws(() => parseDeckText("سطر بلا فاصل"), RangeError);
  assert.throws(() => parseDeckText("س | | ج"), RangeError);
  assert.throws(() => parseDeckText("   "), RangeError);
});
