import test from "node:test";
import assert from "node:assert/strict";
import { RED_FLAGS, WALK_CHECKLIST, assessRedFlags, compareUnits, LEVEL_NOTES } from "../core.js";

test("تقييم المؤشرات يجمع الأوزان ويصنف المستوى", () => {
  assert.deepEqual(assessRedFlags({}).level, "low");
  assert.equal(assessRedFlags({ "below-market": true }).score, 3);
  assert.equal(assessRedFlags({ "no-contract": true }).level, "medium");
  assert.equal(assessRedFlags({ "below-market": true, "no-contract": true }).score, 5);
  assert.equal(assessRedFlags({ "below-market": true, "no-contract": true }).level, "high");
  const r = assessRedFlags({ "pay-before-view": true });
  assert.equal(r.score, 3);
  assert.equal(r.triggered[0].id, "pay-before-view");
  assert.ok(r.triggered[0].advice.length > 10);
  assert.equal(assessRedFlags({ "agent-fee-vague": true }).score, 1);
  assert.equal(assessRedFlags({ "agent-fee-vague": true }).level, "low");
});

test("التقييم يتعامل مع الإدخال غير الصالح", () => {
  assert.throws(() => assessRedFlags(null));
  assert.throws(() => assessRedFlags("x"));
  const maxScore = RED_FLAGS.reduce((s, f) => s + f.weight, 0);
  const all = Object.fromEntries(RED_FLAGS.map(f => [f.id, true]));
  assert.equal(assessRedFlags(all).score, maxScore);
  assert.ok(LEVEL_NOTES.high.length > 10);
});

test("مقارنة الوحدات ترتب بمجموع موزون شفاف", () => {
  const r = compareUnits([
    { name: "أ", rent: 6000, deposit: 12000, commute: 30, condition: 4 },
    { name: "ب", rent: 5000, deposit: 10000, commute: 45, condition: 3 },
  ]);
  const a = r.rows.find(x => x.name === "أ");
  const b = r.rows.find(x => x.name === "ب");
  assert.equal(a.rentScore, 83);
  assert.equal(b.rentScore, 100);
  assert.equal(b.commuteScore, 67);
  assert.equal(a.conditionScore, 80);
  assert.equal(r.rows[0].name, "أ");
  assert.equal(a.depositMonths, 2);
  assert.equal(a.total, 87);
  assert.equal(b.total, 78);
  assert.equal(a.total > b.total, true);
});

test("المقارنة تتحقق من البيانات", () => {
  assert.throws(() => compareUnits([]));
  assert.throws(() => compareUnits("x"));
  assert.throws(() => compareUnits([{ name: "", rent: 1, commute: 1, condition: 3 }]));
  assert.throws(() => compareUnits([{ name: "أ", rent: 0, commute: 1, condition: 3 }]));
  assert.throws(() => compareUnits([{ name: "أ", rent: 100, commute: 1, condition: 6 }]));
  assert.throws(() => compareUnits([{ name: "أ", rent: 100, commute: 1, condition: 3 }, { name: "أ", rent: 100, commute: 2, condition: 3 }]));
  assert.throws(() => compareUnits([{ name: "أ", rent: "abc", commute: 1, condition: 3 }]));
});

test("قائمة الفحص الميداني مغطاة بمجموعات", () => {
  assert.equal(WALK_CHECKLIST.length >= 8, true);
  const ids = new Set(WALK_CHECKLIST.map(w => w.id));
  assert.equal(ids.size, WALK_CHECKLIST.length);
  for (const item of WALK_CHECKLIST) {
    assert.ok(item.label.length > 10, item.id);
    assert.ok(item.group.length > 2, item.id);
  }
});
