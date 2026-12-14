import test from "node:test";
import assert from "node:assert/strict";
import { createScorecard, scoreInterview, aggregate, BAND_LABELS, SCALE_MAX } from "../core.js";

const card = () => createScorecard({
  role: "مطوّر واجهات",
  competencies: [
    { name: "أساسيات تقنية", weight: 3 },
    { name: "تواصل", weight: 1 },
  ],
});

test("إنشاء بطاقة يطبّع الأوزان ويرفض غير الصالح", () => {
  const c = card();
  assert.equal(c.role, "مطوّر واجهات");
  assert.equal(c.competencies[0].share, 0.75);
  assert.equal(c.competencies[1].share, 0.25);
  assert.throws(() => createScorecard({ role: "", competencies: [{ name: "x", weight: 1 }] }));
  assert.throws(() => createScorecard({ role: "مطوّر", competencies: [] }));
  assert.throws(() => createScorecard({ role: "مطوّر", competencies: [{ name: "", weight: 1 }] }));
  assert.throws(() => createScorecard({ role: "مطوّر", competencies: [{ name: "x", weight: 1 }, { name: "x", weight: 2 }] }));
  assert.throws(() => createScorecard({ role: "مطوّر", competencies: [{ name: "x", weight: 0 }] }));
  assert.throws(() => createScorecard({ role: "مطوّر", competencies: [{ name: "x", weight: -2 }] }));
});

test("تسجيل مُقابِل يحسب الإجمالي المرجّح", () => {
  const s = scoreInterview({ card: card(), interviewer: "سارة", scores: { "أساسيات تقنية": 4, "تواصل": 5 } });
  assert.equal(s.weightedTotal, 4.25);
  assert.equal(s.perCompetency.length, 2);
  assert.throws(() => scoreInterview({ card: card(), interviewer: "", scores: { "أساسيات تقنية": 4, "تواصل": 5 } }));
  assert.throws(() => scoreInterview({ card: card(), interviewer: "سارة", scores: { "أساسيات تقنية": 4 } }));
  assert.throws(() => scoreInterview({ card: card(), interviewer: "سارة", scores: { "أساسيات تقنية": 6, "تواصل": 5 } }));
  assert.throws(() => scoreInterview({ card: card(), interviewer: "سارة", scores: { "أساسيات تقنية": 2.5, "تواصل": 5 } }));
  assert.throws(() => scoreInterview({ card: card(), interviewer: "سارة", scores: { "أساسيات تقنية": "خمسة", "تواصل": 5 } }));
});

test("الجمع يحسب المتوسطات ويكشف الخلاف", () => {
  const a = scoreInterview({ card: card(), interviewer: "أ", scores: { "أساسيات تقنية": 5, "تواصل": 4 } });
  const b = scoreInterview({ card: card(), interviewer: "ب", scores: { "أساسيات تقنية": 2, "تواصل": 4 } });
  const r = aggregate([a, b]);
  assert.equal(r.rows[0].mean, 3.5);
  assert.equal(r.rows[0].spread, 3);
  assert.ok(r.flags.some(f => f.includes("خلاف")));
  assert.ok(r.interviewers.includes("أ"));
});

test("درجة 1 ترفع راية مراجعة", () => {
  const a = scoreInterview({ card: card(), interviewer: "أ", scores: { "أساسيات تقنية": 1, "تواصل": 4 } });
  const b = scoreInterview({ card: card(), interviewer: "ب", scores: { "أساسيات تقنية": 1, "تواصل": 4 } });
  const r = aggregate([a, b]);
  assert.ok(r.flags.some(f => f.includes("درجة 1")));
  assert.equal(r.rows[0].spread, 0);
});

test("نطاقات القرار", () => {
  const mk = (tech, comm) => scoreInterview({ card: card(), interviewer: "أ", scores: { "أساسيات تقنية": tech, "تواصل": comm } });
  assert.equal(aggregate([mk(4, 3)]).band, "hire");
  assert.equal(aggregate([mk(5, 5)]).band, "strong");
  assert.equal(aggregate([mk(4, 4)]).band, "strong");
  assert.equal(aggregate([mk(3, 2)]).band, "hold");
  assert.equal(aggregate([mk(2, 2)]).band, "no");
  const withB = scoreInterview({ card: card(), interviewer: "ب", scores: { "أساسيات تقنية": 4, "تواصل": 4 } });
  assert.equal(aggregate([mk(4, 4), withB]).total, 4);
});

test("الجمع يرفض القوائم الفارغة", () => {
  assert.throws(() => aggregate([]));
  assert.throws(() => aggregate("x"));
  assert.equal(typeof BAND_LABELS.strong, "string");
  assert.equal(SCALE_MAX, 5);
});
