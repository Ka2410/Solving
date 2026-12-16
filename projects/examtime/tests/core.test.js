import test from "node:test";
import assert from "node:assert/strict";
import { plan, planInteger } from "../core.js";

const exam = () => plan({
  durationMinutes: 120,
  reserveMinutes: 10,
  sections: [
    { name: "اختيار من متعدد", marks: 30, questions: 30 },
    { name: "مقال", marks: 60, questions: 3 },
    { name: "أسئلة قصيرة", marks: 10, questions: 5 },
  ],
});

test("دقائق/درجة = الزمن المتاح ÷ مجموع الدرجات", () => {
  const r = exam();
  assert.equal(r.totalMarks, 100);
  assert.equal(r.usable, 110);
  assert.equal(r.minutesPerMark, 1.1);
});

test("توزيع الأقسام بالدرجات: 33 / 66 / 11 دقيقة", () => {
  const r = exam();
  assert.deepEqual(r.sections.map((s) => s.minutes), [33, 66, 11]);
  assert.deepEqual(r.sections.map((s) => s.perQuestion), [1.1, 22, 2.2]);
  assert.equal(r.allocated, 110);
  assert.equal(r.leftover, 0);
});

test("السؤال الواحد في المقال يأخذ زمن كامل الدرجات لا ثوانٍ", () => {
  const r = exam();
  const essay = r.sections.find((s) => s.name === "مقال");
  assert.equal(essay.perQuestion, 22);
  assert.ok(essay.perQuestion > 10 * r.sections[0].perQuestion);
});

test("النسخة الصحيحة توزع الكسور على الأقسام الأكبر", () => {
  const r = planInteger({
    durationMinutes: 120, reserveMinutes: 10,
    sections: [{ name: "اختيار", marks: 30, questions: 30 }, { name: "مقال", marks: 60, questions: 3 }],
  });
  assert.equal(r.minutesPerMark, 1.2);
  assert.equal(r.allocatedInt, 110);
  assert.deepEqual(r.sections.map((s) => s.intMinutes), [37, 73]);
  assert.ok(r.sections[1].intMinutes >= r.sections[0].intMinutes);
});

test("حجز زمن مراجعة يقلص الزمن المتاح", () => {
  const noReserve = plan({ durationMinutes: 60, reserveMinutes: 0, sections: [{ marks: 60, questions: 10 }] });
  const withReserve = plan({ durationMinutes: 60, reserveMinutes: 10, sections: [{ marks: 60, questions: 10 }] });
  assert.equal(noReserve.minutesPerMark, 1);
  assert.equal(withReserve.minutesPerMark, 0.8);
  assert.equal(withReserve.allocated, 48);
  assert.equal(withReserve.leftover, 2);
});

test("عدد الأسئلة الافتراضي = الدرجات عند غيابه", () => {
  const r = plan({ durationMinutes: 60, sections: [{ name: "س", marks: 20 }] });
  assert.equal(r.sections[0].questions, 20);
  assert.equal(r.sections[0].perQuestion, 3);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => plan({ durationMinutes: 2, sections: [{ marks: 10 }] }), /زمن الامتحان/);
  assert.throws(() => plan({ durationMinutes: 60, reserveMinutes: 60, sections: [{ marks: 10 }] }), /أقل من/);
  assert.throws(() => plan({ durationMinutes: 60, sections: [] }), /قسمًا/);
  assert.throws(() => plan({ durationMinutes: 60, sections: [{ marks: 0 }] }), /درجات/);
  assert.throws(() => plan({ durationMinutes: 60, sections: [{ marks: 10, questions: 0 }] }), /أسئلة/);
});

test("الأرقام العربية تُقبل", () => {
  const r = plan({ durationMinutes: "١٢٠", reserveMinutes: "١٠", sections: [{ marks: "١٠٠", questions: "٥٠" }] });
  assert.equal(r.minutesPerMark, 1.1);
});
