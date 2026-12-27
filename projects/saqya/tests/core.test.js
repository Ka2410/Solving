import test from "node:test";
import assert from "node:assert/strict";
import { PLANT_TYPES, typeById, seasonOf, addDays, validatePlant, addPlant, intervalDays, statusOf, wateringPlan } from "../core.js";

test("أنواع النباتات", () => {
  assert.equal(PLANT_TYPES.length, 10);
  assert.equal(typeById("cactus").summerDays, 14);
  assert.throws(() => typeById("orchid"));
});

test("الفصل من التاريخ أو التثبيت اليدوي", () => {
  assert.equal(seasonOf("2026-07-15"), "summer");
  assert.equal(seasonOf("2026-12-27"), "winter");
  assert.equal(seasonOf("2026-05-01"), "summer");
  assert.equal(seasonOf("2026-04-30"), "winter");
  assert.equal(seasonOf("2026-12-27", "summer"), "summer");
  assert.throws(() => seasonOf("bad"));
});

test("إضافة أيام تعبر الشهور", () => {
  assert.equal(addDays("2026-12-27", 5), "2027-01-01");
  assert.equal(addDays("2026-02-25", 4), "2026-03-01");
  assert.equal(addDays("2028-02-25", 4), "2028-02-29");
  assert.throws(() => addDays("1-1-2026", 3));
});

test("التحقق من النبات", () => {
  const p = validatePlant({ name: "سنبل", typeId: "pothos", lastWatered: "2026-12-20" });
  assert.equal(p.typeId, "pothos");
  assert.throws(() => validatePlant({ name: "", typeId: "pothos", lastWatered: "2026-12-20" }));
  assert.throws(() => validatePlant({ name: "سنبل", typeId: "orchid", lastWatered: "2026-12-20" }));
  assert.throws(() => validatePlant({ name: "سنبل", typeId: "pothos", lastWatered: "20-12-2026" }));
  let list = [];
  assert.throws(() => { for (let i = 0; i < 51; i++) list = addPlant(list, { name: "ن" + i, typeId: "pothos", lastWatered: "2026-12-20" }); });
  assert.equal(list.length, 50);
});

test("الفترة تتبع النوع والفصل", () => {
  assert.equal(intervalDays("cactus", "summer"), 14);
  assert.equal(intervalDays("cactus", "winter"), 28);
  assert.equal(intervalDays("fern", "summer"), 2);
});

test("حالة الاستحقاق", () => {
  assert.equal(statusOf("2026-12-20", "2026-12-27"), "late");
  assert.equal(statusOf("2026-12-29", "2026-12-27"), "soon");
  assert.equal(statusOf("2026-12-27", "2026-12-27"), "soon");
  assert.equal(statusOf("2027-01-15", "2026-12-27"), "ok");
});

test("خطة السقي مرتبة وتلخص", () => {
  const cactus = addPlant([], { name: "صبّار", typeId: "cactus", lastWatered: "2026-12-01" })[0];
  const fern = addPlant([cactus], { name: "سرخس", typeId: "fern", lastWatered: "2026-12-26" })[1];
  const plan = wateringPlan([cactus, fern], "2026-12-27");
  assert.equal(plan.season, "winter");
  assert.equal(plan.rows[0].name, "صبّار");
  assert.equal(plan.rows[0].due, "2026-12-29");
  assert.equal(plan.rows[0].status, "soon");
  assert.equal(plan.rows[1].name, "سرخس");
  assert.equal(plan.rows[1].due, "2026-12-31");
  assert.equal(plan.rows[1].status, "ok");
  assert.equal(plan.counts.soon, 1);
  assert.equal(plan.counts.ok, 1);
  // تثبيت صيفي يقصّر الفترة
  const summer = wateringPlan([cactus], "2026-12-27", "summer");
  assert.equal(summer.rows[0].due, "2026-12-15");
  assert.equal(summer.rows[0].status, "late");
});
