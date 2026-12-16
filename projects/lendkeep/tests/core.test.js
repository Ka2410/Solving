import test from "node:test";
import assert from "node:assert/strict";
import { addItem, markReturned, statusOf, summarize, daysBetween, DUE_SOON_DAYS } from "../core.js";

const items = () => {
  let list = [];
  list = addItem(list, { name: "كتاب التاريخ", person: "منى", direction: "lent", date: "2026-11-01", dueDate: "2026-12-10" });
  list = addItem(list, { name: "شاحن", person: "خالد", direction: "borrowed", date: "2026-12-01", dueDate: "2026-12-20" });
  list = addItem(list, { name: "مظلة", person: "سارة", direction: "lent", date: "2026-12-10" });
  list = markReturned(list, list[2].id, "2026-12-14");
  return list;
};

test("فارق الأيام بالأيام الكاملة", () => {
  assert.equal(daysBetween("2026-12-16", "2026-12-20"), 4);
  assert.equal(daysBetween("2026-12-20", "2026-12-16"), -4);
});

test("الحالات: متأخر / قارب الاستحقاق / مُرجَع", () => {
  const list = items();
  assert.equal(statusOf(list[0], "2026-12-16"), "overdue");
  assert.equal(statusOf(list[1], "2026-12-16"), "due-soon");
  assert.equal(statusOf(list[2], "2026-12-16"), "returned");
});

test("حد الـ«قارب الاستحقاق» بالضبط: نفس عدد أيام الثابت", () => {
  let list = [];
  list = addItem(list, { name: "مفتاح", person: "عمر", direction: "lent", date: "2026-12-01", dueDate: "2026-12-23" });
  assert.equal(statusOf(list[0], "2026-12-16"), "due-soon");
  assert.equal(daysBetween("2026-12-16", "2026-12-23"), DUE_SOON_DAYS);
  list = addItem(list, { name: "حقيبة", person: "هدى", direction: "lent", date: "2026-12-01", dueDate: "2026-12-24" });
  assert.equal(statusOf(list[1], "2026-12-16"), "outstanding");
});

test("بلا تاريخ استحقاق: سارٍ وليس متأخرًا أبدًا", () => {
  let list = [];
  list = addItem(list, { name: "كورة", person: "زيد", direction: "lent", date: "2025-01-01" });
  assert.equal(statusOf(list[0], "2026-12-16"), "outstanding");
});

test("الملخص يجمع الحالات ويرتب الأشخاص بالمتعثرين أولًا", () => {
  const s = summarize(items(), "2026-12-16");
  assert.deepEqual(s.counts, { returned: 1, overdue: 1, "due-soon": 1, outstanding: 0 });
  assert.equal(s.people[0].person, "منى");
  assert.equal(s.people[0].overdue, 1);
  assert.equal(s.openItems.length, 2);
});

test("تاريخ إرجاع قبل المعاملة يرفض، والعنصر المجهول يرفض", () => {
  let list = [];
  list = addItem(list, { name: "قلم", person: "نور", direction: "lent", date: "2026-12-10" });
  assert.throws(() => markReturned(list, list[0].id, "2026-12-01"), /بعد تاريخ المعاملة/);
  assert.throws(() => markReturned(list, "غير موجود", "2026-12-15"), /غير موجود/);
});

test("مدخلات ناقصة أو خاطئة ترفض", () => {
  assert.throws(() => addItem([], { name: "", person: "أ", direction: "lent", date: "2026-12-01" }), /اسم الشيء/);
  assert.throws(() => addItem([], { name: "x", person: "", direction: "lent", date: "2026-12-01" }), /الشخص/);
  assert.throws(() => addItem([], { name: "x", person: "أ", direction: "sold", date: "2026-12-01" }), /lent أو borrowed/);
  assert.throws(() => addItem([], { name: "x", person: "أ", direction: "lent", date: "12/2026" }), /YYYY-MM-DD/);
  assert.throws(() => addItem([], { name: "x", person: "أ", direction: "lent", date: "2026-12-10", dueDate: "2026-12-01" }), /استحقاق/);
});
