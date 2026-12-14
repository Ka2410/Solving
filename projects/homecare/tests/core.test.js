import test from "node:test";
import assert from "node:assert/strict";
import { TASKS, CLIMATES, parseISODate, addMonths, effectiveInterval, buildSchedule } from "../core.js";

test("الكاتالوج صحيح ومتماسك", () => {
  assert.equal(TASKS.length, 12);
  const ids = new Set(TASKS.map(t => t.id));
  assert.equal(ids.size, TASKS.length);
  for (const t of TASKS) {
    assert.ok(t.months >= 1 && t.months <= 36, t.id);
    assert.ok(t.name.length > 5, t.id);
    assert.ok(t.note.length > 10, t.id);
  }
});

test("حساب التواريخ بالشهور يتعامل مع نهايات الشهور", () => {
  assert.equal(addMonths(parseISODate("2026-01-31"), 1).toISOString().slice(0, 10), "2026-02-28");
  assert.equal(addMonths(parseISODate("2026-11-15"), 3).toISOString().slice(0, 10), "2027-02-15");
  assert.equal(addMonths(parseISODate("2024-02-29"), 12).toISOString().slice(0, 10), "2025-02-28");
  assert.throws(() => parseISODate("2026-02-30"));
  assert.throws(() => parseISODate("x"));
});

test("الفترات تتعدل حسب المناخ ولا تقل عن شهر", () => {
  const filter = TASKS.find(t => t.id === "ac-filter");
  assert.equal(effectiveInterval(filter, "temperate"), 3);
  assert.equal(effectiveInterval(filter, "desert"), 2);
  assert.equal(effectiveInterval(filter, "coastal"), 3);
  const roof = TASKS.find(t => t.id === "roof");
  assert.equal(effectiveInterval(roof, "coastal"), 6);
  assert.throws(() => effectiveInterval(filter, "space"));
  assert.throws(() => effectiveInterval(null, "desert"));
  assert.equal(CLIMATES.length, 3);
});

test("الجدول يصنف المتأخر والقريب والسليم", () => {
  const r = buildSchedule({
    climate: "temperate",
    asOf: "2026-12-14",
    lastDone: {
      "ac-filter": "2026-08-01",
      "water-tank": "2026-06-20",
      "electrical": "2025-12-01",
      "extinguisher": "2025-06-01",
    },
  });
  const filter = r.rows.find(x => x.id === "ac-filter");
  const tank = r.rows.find(x => x.id === "water-tank");
  const elec = r.rows.find(x => x.id === "electrical");
  const ext = r.rows.find(x => x.id === "extinguisher");
  assert.equal(filter.status, "overdue");
  assert.equal(filter.overdueDays > 0, true);
  assert.equal(tank.status, "soon");
  assert.equal(elec.status, "ok");
  assert.equal(ext.status, "overdue");
  assert.equal(r.summary.overdue, 2);
  assert.equal(r.summary.soon, 1);
  assert.equal(r.summary.unknown, 8);
  assert.equal(r.rows[0].status, "overdue");
});

test("المهام غير المسجلة تظهر unknown ولا تختفي", () => {
  const r = buildSchedule({ climate: "desert", asOf: "2026-12-14", lastDone: {} });
  assert.equal(r.rows.length, 12);
  assert.equal(r.rows.every(x => x.status === "unknown"), true);
  const filter = r.rows.find(x => x.id === "ac-filter");
  assert.equal(filter.nextDue, null);
});

test("يرفض البيانات غير المنطقية", () => {
  assert.throws(() => buildSchedule({ climate: "space", asOf: "2026-12-14", lastDone: {} }));
  assert.throws(() => buildSchedule({ climate: "desert", asOf: "bad", lastDone: {} }));
  assert.throws(() => buildSchedule({ climate: "desert", asOf: "2026-12-14", lastDone: "x" }));
  assert.throws(() => buildSchedule({ climate: "desert", asOf: "2026-12-14", lastDone: { "ac-filter": "2027-01-01" } }));
  assert.throws(() => buildSchedule({ climate: "desert", asOf: "2026-12-14", lastDone: { "no-such-task": "2026-01-01" } }));
});
