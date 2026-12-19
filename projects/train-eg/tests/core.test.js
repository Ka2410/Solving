import test from "node:test";
import assert from "node:assert/strict";
import { CAIRO_ALEX_2026, classTable, groupCost, groupSaving } from "../core.js";

test("تسع درجات سفر موثقة لخط القاهرة–الإسكندرية", () => {
  assert.equal(CAIRO_ALEX_2026.classes.length, 9);
  const byId = new Map(CAIRO_ALEX_2026.classes.map((c) => [c.id, c.egp]));
  assert.equal(byId.get("roosi"), 65);
  assert.equal(byId.get("vent3"), 150);
  assert.equal(byId.get("ac3"), 250);
  assert.equal(byId.get("ac2"), 320);
  assert.equal(byId.get("ac1"), 490);
  assert.equal(CAIRO_ALEX_2026.effectiveFrom, "2026-07-01");
});

test("الترتيب التصاعدي مع تحديد الأرخص والأغلى", () => {
  const t = classTable();
  assert.equal(t.cheapest.id, "roosi");
  assert.equal(t.dearest.id, "talgo1");
  for (let i = 1; i < t.sorted.length; i++) assert.ok(t.sorted[i].egp >= t.sorted[i - 1].egp);
});

test("تكلفة مجموعة 4 في الدرجة الثانية المكيفة = 1280 ج", () => {
  const ac2 = CAIRO_ALEX_2026.classes.find((c) => c.id === "ac2");
  assert.equal(groupCost(ac2, 4), 1280);
});

test("التوفير بين الأغلى والأرخص لمجموعة 4 = 2540 ج", () => {
  const t = classTable();
  const s = groupSaving(t.dearest, t.cheapest, 4);
  assert.equal(s.totalDearest, 2800);
  assert.equal(s.totalChosen, 260);
  assert.equal(s.saving, 2540);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => classTable([]), /درجة سفر/);
  assert.throws(() => groupCost(null, 2), /درجة سفر/);
  assert.throws(() => groupCost(CAIRO_ALEX_2026.classes[0], 0), /عدد المسافرين/);
  assert.throws(() => groupCost(CAIRO_ALEX_2026.classes[0], ""), /عدد المسافرين/);
  assert.throws(() => classTable([{ id: "x", label: "س", egp: -5 }]), /سعر الدرجة/);
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(groupCost(CAIRO_ALEX_2026.classes[0], "٤"), 260);
});