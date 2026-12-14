import test from "node:test";
import assert from "node:assert/strict";
import { parseISODate, validateInputs, firstPassQueue, buildPlan, REVIEW_OFFSETS } from "../core.js";

const subjects = [
  { name: "رياضيات", units: 4 },
  { name: "فيزياء", units: 2 },
];

test("يحلل التواريخ ويرفض المستحيل", () => {
  assert.equal(parseISODate("2026-12-14").toISOString().slice(0, 10), "2026-12-14");
  assert.throws(() => parseISODate("2026-02-30"));
  assert.throws(() => parseISODate("bad"));
});

test("يتحقق من صحة المدخلات", () => {
  assert.throws(() => validateInputs({ startDate: "2026-12-14", examDate: "2026-12-14", subjects, dailyMinutes: 120, sessionMinutes: 45 }));
  assert.throws(() => validateInputs({ startDate: "2026-12-14", examDate: "2026-12-13", subjects, dailyMinutes: 120, sessionMinutes: 45 }));
  assert.throws(() => validateInputs({ startDate: "2026-12-14", examDate: "2026-12-20", subjects: [], dailyMinutes: 120, sessionMinutes: 45 }));
  assert.throws(() => validateInputs({ startDate: "2026-12-14", examDate: "2026-12-20", subjects: [{ name: "", units: 3 }], dailyMinutes: 120, sessionMinutes: 45 }));
  assert.throws(() => validateInputs({ startDate: "2026-12-14", examDate: "2026-12-20", subjects: [{ name: "x", units: 0 }], dailyMinutes: 120, sessionMinutes: 45 }));
  assert.throws(() => validateInputs({ startDate: "2026-12-14", examDate: "2026-12-20", subjects, dailyMinutes: 120, sessionMinutes: 150 }));
});

test("طابور الدروس يتناوب بين المواد", () => {
  const q = firstPassQueue(subjects);
  assert.equal(q.length, 6);
  assert.deepEqual(q.slice(0, 3).map(i => i.subject), ["رياضيات", "فيزياء", "رياضيات"]);
  assert.equal(q.filter(i => i.subject === "رياضيات").length, 4);
  assert.equal(q[0].type, "first");
});

test("الخطة تغطي كل الدروس وتضيف مراجعات متباعدة", () => {
  const plan = buildPlan({ startDate: "2026-12-01", examDate: "2026-12-20", subjects, dailyMinutes: 120, sessionMinutes: 45 });
  assert.equal(plan.capacity, 2);
  assert.equal(plan.totalUnits, 6);
  const first = plan.days.flatMap(d => d.items).filter(i => i.type === "first");
  const reviews = plan.days.flatMap(d => d.items).filter(i => i.type === "review");
  assert.equal(first.length, 6);
  assert.equal(reviews.length, 12);
  assert.equal(plan.days.length, 19);
  assert.ok(plan.warnings.length === 0 || plan.warnings.every(w => typeof w === "string"));
});

test("المراجعة تلتصق بالفاصل أو تُقص على آخر يوم", () => {
  const plan = buildPlan({ startDate: "2026-12-01", examDate: "2026-12-20", subjects, dailyMinutes: 120, sessionMinutes: 45 });
  const dayIndex = new Map(plan.days.map((d, i) => [d.date, i]));
  for (let i = 0; i < plan.days.length; i++) {
    for (const item of plan.days[i].items) {
      if (item.type !== "review") continue;
      const first = plan.days[i].items.find(x => x.type === "first" && x.subject === item.subject && x.unit === item.unit);
      const reviewDay = i;
      const firstDay = plan.days.findIndex(d => d.items.some(x => x.type === "first" && x.subject === item.subject && x.unit === item.unit));
      assert.ok(reviewDay >= firstDay + Math.min(item.afterDays, plan.days.length - 1 - firstDay), "review spacing");
      void first; void dayIndex;
    }
  }
});

test("الخطة حتمية: نفس المدخلات تنتج نفس الجدول", () => {
  const a = buildPlan({ startDate: "2026-12-01", examDate: "2026-12-14", subjects, dailyMinutes: 90, sessionMinutes: 45 });
  const b = buildPlan({ startDate: "2026-12-01", examDate: "2026-12-14", subjects, dailyMinutes: 90, sessionMinutes: 45 });
  assert.deepEqual(a, b);
});

test("المدة القصيرة تعمل وتضيف تحذيرًا ولا تسقط الدروس", () => {
  const plan = buildPlan({ startDate: "2026-12-01", examDate: "2026-12-03", subjects, dailyMinutes: 240, sessionMinutes: 60 });
  const first = plan.days.flatMap(d => d.items).filter(i => i.type === "first");
  assert.equal(first.length, 6);
  assert.ok(plan.warnings.some(w => w.includes("قصيرة")));
});

test("الطاقة الزائدة تظهر تحذيرًا صريحًا", () => {
  const big = [{ name: "تاريخ", units: 30 }];
  const plan = buildPlan({ startDate: "2026-12-01", examDate: "2026-12-04", subjects: big, dailyMinutes: 60, sessionMinutes: 60 });
  assert.ok(plan.warnings.some(w => w.includes("أكبر من الطاقة")));
});
