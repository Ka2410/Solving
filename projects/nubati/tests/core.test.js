import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCaregivers, parseDuties, parseExclusions, isExcluded, buildRotation, fairness, rotationSummary, WEEKDAYS_AR } from "../core.js";

test("تحليل الأسماء والمهام والاستثناءات مع رفض الخاطئ", () => {
  assert.deepEqual(parseCaregivers("أحمد\n\nسارة\nأحمد"), ["أحمد", "سارة"]);
  assert.throws(() => parseCaregivers("اسم واحد"), RangeError);
  assert.deepEqual(parseDuties("زيارة | 0\nأدوية، 2"), [{ name: "زيارة", day: 0 }, { name: "أدوية", day: 2 }]);
  assert.throws(() => parseDuties("زيارة"), RangeError);
  assert.throws(() => parseDuties("زيارة | 7"), RangeError);
  assert.throws(() => parseDuties("زيارة | -1"), RangeError);
  assert.deepEqual(parseExclusions("سارة | 5"), [{ name: "سارة", day: 5 }]);
  assert.throws(() => parseExclusions("سارة"), RangeError);
  assert.equal(WEEKDAYS_AR[0], "الأحد");
  assert.equal(WEEKDAYS_AR[6], "السبت");
});

test("isExcluded يطابق الاسم واليوم معًا", () => {
  const ex = parseExclusions("سارة | 5\nأحمد | 0");
  assert.equal(isExcluded(ex, "سارة", 5), true);
  assert.equal(isExcluded(ex, "سارة", 0), false);
  assert.equal(isExcluded(ex, "أحمد", 0), true);
  assert.equal(isExcluded([], "أحمد", 0), false);
});

test("التناوب الدوري يوزع النوبات بفرق لا يتجاوز 1", () => {
  const caregivers = ["أ", "ب", "ج"];
  const duties = parseDuties("م1 | 0\nم2 | 2");
  const r = buildRotation(caregivers, duties, 6);
  assert.equal(r.grid.length, 6);
  assert.equal(r.grid[0].length, 2);
  for (const week of r.grid) {
    for (const name of week) assert.ok(caregivers.includes(name), "كل نوبة اسم مؤهل");
  }
  const f = fairness(r.grid);
  assert.equal(f.max - f.min, 0); // 12 نوبة على 3 أشخاص = 4 لكل واحد بالضبط
  assert.deepEqual([...f.counts.values()], [4, 4, 4]);
});

test("الاستثناءات تُحترم: المستثنى لا يظهر يومه أبدًا", () => {
  const caregivers = ["أ", "ب", "ج"];
  const duties = parseDuties("مهمة الجمعة | 5");
  const exclusions = parseExclusions("أ | 5\nج | 5");
  const r = buildRotation(caregivers, duties, 10, exclusions);
  for (const week of r.grid) assert.equal(week[0], "ب"); // الوحيد غير المستثنى
});

test("مهمة بلا مؤهلين تُبلَّغ معلّقة ولا تنهار الأداة", () => {
  const caregivers = ["أ", "ب"];
  const duties = parseDuties("مهمة يوم الجمعة | 5");
  const exclusions = parseExclusions("أ | 5\nب | 5");
  const r = buildRotation(caregivers, duties, 3, exclusions);
  assert.equal(r.blocked.length, 1);
  assert.equal(r.blocked[0].day, 5);
  assert.ok(r.grid.every((w) => w[0] === null));
  const s = rotationSummary(r, 3);
  assert.equal(s.unassigned, 3);
});

test("الاستثناء يضيّق الدورة لكنها تظل متوازنة بين المؤهلين", () => {
  const caregivers = ["أ", "ب", "ج"];
  const duties = parseDuties("م | 1");
  const exclusions = parseExclusions("أ | 1");
  const r = buildRotation(caregivers, duties, 4, exclusions);
  const f = fairness(r.grid);
  assert.deepEqual([...f.counts.entries()], [["ب", 2], ["ج", 2]]);
  assert.equal(f.spread, 0);
  assert.ok(r.grid.every((w) => w[0] !== "أ"));
});

test("رفض عدد أسابيع غير صالح وملخص سليم", () => {
  const duties = parseDuties("م | 0");
  assert.throws(() => buildRotation(["أ", "ب"], duties, 0), RangeError);
  assert.throws(() => buildRotation(["أ", "ب"], duties, 53), RangeError);
  const r = buildRotation(["أ", "ب"], duties, 2);
  const s = rotationSummary(r, 2);
  assert.equal(s.weeks, 2);
  assert.equal(s.dutiesPerWeek, 1);
  assert.equal(s.totalSlots, 2);
  assert.equal(s.unassigned, 0);
});
