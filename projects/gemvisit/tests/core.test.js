import test from "node:test";
import assert from "node:assert/strict";
import { GEM_PRICES_2026, visitTotal, shareText } from "../core.js";

test("أسعار نوفمبر 2026 الموثقة", () => {
  const byId = new Map(GEM_PRICES_2026.categories.map((c) => [c.id, c.egp]));
  assert.equal(byId.get("eg-adult"), 220);
  assert.equal(byId.get("eg-reduced"), 110);
  assert.equal(byId.get("int-adult"), 1830);
  assert.equal(byId.get("int-reduced"), 920);
  assert.equal(byId.get("res-adult"), 920);
  assert.equal(byId.get("res-reduced"), 460);
  assert.equal(GEM_PRICES_2026.effectiveFrom, "2026-11-01");
});

test("عائلة مصرية: بالغان + طفلان = 660 ج", () => {
  const r = visitTotal({ "eg-adult": 2, "eg-reduced": 2 });
  assert.equal(r.total, 660);
  assert.equal(r.visitors, 4);
});

test("مجموعة مختلطة: أجنبي بالغ + مقيم بالغ = 2750 ج", () => {
  assert.equal(visitTotal({ "int-adult": 1, "res-adult": 1 }).total, 2750);
});

test("الفئات الصفرية تُستبعد من الصفوف", () => {
  const r = visitTotal({ "eg-adult": 1, "eg-reduced": 0, "int-adult": 0, "int-reduced": 0, "res-adult": 0, "res-reduced": 0 });
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].id, "eg-adult");
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => visitTotal({}), /تذكرة/);
  assert.throws(() => visitTotal({ "eg-adult": -1 }), /عدد التذاكر/);
  assert.throws(() => visitTotal({ "eg-adult": 1.5 }), /عدد التذاكر/);
  assert.throws(() => visitTotal({ "eg-adult": "خمسة" }), /عدد التذاكر/);
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(visitTotal({ "eg-adult": "٢" }).total, 440);
});

test("نص المشاركة يحمل الإجمالي والعدد", () => {
  const r = visitTotal({ "eg-adult": 2, "eg-reduced": 2 });
  const s = shareText(r);
  assert.match(s, /الإجمالي: 660 ج/);
  assert.match(s, /مصري بالغ × 2 = 440 ج/);
});