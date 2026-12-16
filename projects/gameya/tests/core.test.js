import test from "node:test";
import assert from "node:assert/strict";
import { createGameya, togglePayment, summarize, addMonths } from "../core.js";

const g = () => createGameya({
  name: "جمعية العيلة",
  monthlyAmount: 1000,
  members: ["أحمد", "سارة", "منى", "خالد", "ريم"],
  startMonth: "2027-01",
});

test("الجدول: دورة = شهر، والمستلم بالترتيب", () => {
  const s = g();
  assert.equal(s.cycles.length, 5);
  assert.deepEqual(s.cycles.map((c) => c.month), ["2027-01", "2027-02", "2027-03", "2027-04", "2027-05"]);
  assert.deepEqual(s.cycles.map((c) => c.recipient), ["أحمد", "سارة", "منى", "خالد", "ريم"]);
});

test("إضافة أشهر تعبر نهاية السنة بشكل صحيح", () => {
  assert.equal(addMonths("2027-01", 13), "2028-02");
  assert.equal(addMonths("2026-11", 2), "2027-01");
  assert.throws(() => addMonths("شهر", 1));
});

test("التسجيل والإلغاء لا يعدلان الأصل", () => {
  const s = g();
  const t1 = togglePayment(s, 0, "سارة");
  assert.equal(s.cycles[0].paidFrom.length, 0);
  assert.deepEqual(t1.cycles[0].paidFrom, ["سارة"]);
  const t2 = togglePayment(t1, 0, "سارة");
  assert.deepEqual(t2.cycles[0].paidFrom, []);
});

test("الملخص: متوقع/محصل/متأخر حتى دورة معينة", () => {
  let st = togglePayment(g(), 0, "أحمد");
  for (const m of ["سارة", "منى", "خالد", "ريم"]) st = togglePayment(st, 0, m);
  for (const m of ["سارة", "منى", "خالد"]) st = togglePayment(st, 1, m);
  const s = summarize(st, 2);
  assert.equal(s.uptoCycle, 2);
  assert.equal(s.expected, 15000);
  assert.equal(s.collected, 8000);
  assert.equal(s.outstanding, 7000);
  assert.deepEqual(s.lateFrom.map((x) => x.member).sort(), ["أحمد", "ريم"]);
  assert.equal(s.nextCycle.recipient, "خالد");
  assert.equal(s.perMember["سارة"].totalPaid, 2000);
  assert.equal(s.perMember["أحمد"].received, 5000);
  assert.equal(s.perMember["منى"].received, 5000, "منى مستلمة الدورة الجارية");
});

test("الشهر الجاري بلا دفعة ليس تأخرًا بعد", () => {
  let st = togglePayment(g(), 0, "أحمد");
  for (const m of ["سارة", "منى", "خالد", "ريم"]) st = togglePayment(st, 0, m);
  st = togglePayment(st, 1, "سارة");
  assert.equal(summarize(st, 1).lateFrom.length, 0);
  assert.equal(summarize(st, 1).collected, 6000);
});

test("دورة أخيرة: nextCycle فارغة", () => {
  const s = summarize(g(), 4);
  assert.equal(s.nextCycle, null);
  assert.equal(s.expected, 25000);
  assert.equal(s.outstanding, 25000);
});

test("أسماء مكررة أو أعضاء قليلون ترفض", () => {
  assert.throws(() => createGameya({ name: "x", monthlyAmount: 100, members: ["أ", "أ"], startMonth: "2027-01" }), /مكرر/);
  assert.throws(() => createGameya({ name: "x", monthlyAmount: 100, members: ["أ"], startMonth: "2027-01" }), /عضوين/);
  assert.throws(() => createGameya({ name: "", monthlyAmount: 100, members: ["أ", "ب"], startMonth: "2027-01" }), /اسم الجمعية/);
  assert.throws(() => createGameya({ name: "x", monthlyAmount: 0, members: ["أ", "ب"], startMonth: "2027-01" }), /مبلغ/);
  assert.throws(() => createGameya({ name: "x", monthlyAmount: 100, members: ["أ", "ب"], startMonth: "يناير" }), /YYYY-MM/);
  assert.throws(() => summarize(g(), 9), /الدورة/);
});

test("دفع عضو غير موجود يرفض", () => {
  assert.throws(() => togglePayment(g(), 0, "غريب"), /غير موجود/);
  assert.throws(() => togglePayment(g(), 7, "أحمد"), /دورة/);
});
