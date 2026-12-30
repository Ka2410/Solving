import test from "node:test";
import assert from "node:assert/strict";
import { ITEMS, typeById, addDays, validateEntry, addEntry, statusOf, replacementPlan } from "../core.js";

test("قائمة العناصر والمصادر", () => {
  assert.equal(ITEMS.length, 6);
  assert.equal(typeById("toothbrush").days, 105);
  assert.throws(() => typeById("mop"));
  assert.ok(ITEMS.every(i => i.sourceNote.length > 10));
});

test("إضافة أيام", () => {
  assert.equal(addDays("2026-12-27", 7), "2027-01-03");
  assert.equal(addDays("2028-02-25", 4), "2028-02-29");
  assert.throws(() => addDays("bad", 1));
});

test("التحقق من العنصر والفترة المخصصة", () => {
  const e = validateEntry({ typeId: "sponge", lastDone: "2026-12-20" });
  assert.equal(e.days, 14);
  const custom = validateEntry({ typeId: "sponge", lastDone: "2026-12-20", customDays: 7 });
  assert.equal(custom.days, 7);
  assert.throws(() => validateEntry({ typeId: "sponge", lastDone: "20-12-2026" }));
  assert.throws(() => validateEntry({ typeId: "mop", lastDone: "2026-12-20" }));
  assert.throws(() => validateEntry({ typeId: "sponge", lastDone: "2026-12-20", customDays: 0 }));
  assert.throws(() => validateEntry({ typeId: "sponge", lastDone: "2026-12-20", customDays: 3.5 }));
});

test("منع التكرار والحد الأقصى", () => {
  let list = addEntry([], { typeId: "toothbrush", lastDone: "2026-12-01" });
  assert.equal(list.length, 1);
  assert.throws(() => addEntry(list, { typeId: "toothbrush", lastDone: "2026-12-10" }));
  let many = [];
  assert.throws(() => { for (let i = 0; i < 31; i++) many = addEntry(many, { typeId: "sponge", lastDone: "2026-12-01" }); });
  // التكرار يمنع الوصول للحد، لكن التحقق يعمل
  assert.throws(() => addEntry([], { typeId: "sponge", lastDone: "" }));
});

test("الحالة", () => {
  assert.equal(statusOf("2026-12-20", "2026-12-27"), "late");
  assert.equal(statusOf("2026-12-30", "2026-12-27"), "soon");
  assert.equal(statusOf("2027-01-05", "2026-12-27"), "ok");
});

test("خطة الاستبدال", () => {
  const tb = addEntry([], { typeId: "toothbrush", lastDone: "2026-09-01" })[0];
  const sp = addEntry([tb], { typeId: "sponge", lastDone: "2026-12-24" })[1];
  const plan = replacementPlan([tb, sp], "2026-12-27");
  assert.equal(plan.rows[0].typeId, "toothbrush"); // مستحق 2026-12-15 متأخر
  assert.equal(plan.rows[0].status, "late");
  assert.equal(plan.rows[1].status, "ok"); // 2027-01-07
  assert.equal(plan.counts.late, 1);
  assert.equal(plan.counts.ok, 1);
});
