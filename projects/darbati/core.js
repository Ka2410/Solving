// ضربتي — تدريبات جدول الضرب وكشف الجداول الضعيفة (معزول عن الواجهة).
// الأساس التربوي (اطلاع 2026-12-25):
// - «الطلاقة في الحقائق الرياضية» مرتبطة بالتقدم في الصفوف اللاحقة، والضرب تحديدًا
//   مرتبط بالنجاح في موضوعات لاحقة (EdWeek — What Is Math 'Fact Fluency?', 2023).
// - التدريب المنتظم القصير على استرجاع سريع يبني الطلاقة والثقة
//   (Centre for Independent Studies — The Need For Speed; أدلة المدارس الابتدائية).

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseTables(text) {
  if (typeof text !== "string") throw new TypeError("اختر الجداول.");
  const parts = text.split(/[\s,،]+/u).filter((s) => s !== "");
  if (parts.length === 0) throw new RangeError("اختر جدولًا واحدًا على الأقل.");
  const tables = [];
  for (const p of parts) {
    const n = Number(p);
    if (!Number.isInteger(n) || n < 2 || n > 12) throw new RangeError("الجداول من 2 إلى 12 («" + p + "» غير صالح).");
    if (!tables.includes(n)) tables.push(n);
  }
  return tables;
}

export function makeQuestion(rng, tables, maxFactor = 10) {
  if (!rng || typeof rng !== "function") throw new TypeError("مولّد غير صالح.");
  if (!Array.isArray(tables) || tables.length === 0) throw new RangeError("اختر جدولًا واحدًا على الأقل.");
  const m = Number(maxFactor);
  if (!Number.isInteger(m) || m < 2 || m > 12) throw new RangeError("أقصى مضروب بين 2 و12.");
  const table = tables[Math.floor(rng() * tables.length)];
  const factor = 1 + Math.floor(rng() * m);
  return { table, factor, answer: table * factor };
}

export function drillSession(rng, { tables, count, maxFactor = 10 } = {}) {
  const c = Number(count);
  if (!Number.isInteger(c) || c < 1 || c > 100) throw new RangeError("عدد الأسئلة بين 1 و100.");
  const questions = [];
  for (let i = 0; i < c; i++) questions.push(makeQuestion(rng, tables, maxFactor));
  return questions;
}

export function checkAnswer(question, ans) {
  return Number(ans) === question.answer;
}

// نتائج الجلسة: [{table, correct}] — الجدول الضعيف: دقة أقل من العتبة مع عدد محاولات كافٍ.
export function weakTables(results, { minAttempts = 3, threshold = 80 } = {}) {
  if (!Array.isArray(results)) throw new TypeError("النتائج مصفوفة.");
  const byTable = new Map();
  for (const r of results) {
    if (!byTable.has(r.table)) byTable.set(r.table, { total: 0, correct: 0 });
    const e = byTable.get(r.table);
    e.total++;
    if (r.correct) e.correct++;
  }
  const weak = [];
  for (const [table, e] of byTable) {
    const pct = Math.round((e.correct / e.total) * 100);
    if (e.total >= minAttempts && pct < threshold) weak.push({ table, accuracy: pct, attempts: e.total });
  }
  return weak.sort((a, b) => a.accuracy - b.accuracy);
}

export function stars(correct, total) {
  const c = Number(correct), t = Number(total);
  if (!Number.isFinite(c) || !Number.isFinite(t) || t <= 0 || c < 0 || c > t) throw new RangeError("نتيجة غير صالحة.");
  const pct = (c / t) * 100;
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 40) return 1;
  return 0;
}

export function summary(results) {
  if (!Array.isArray(results) || results.length === 0) {
    return { total: 0, correct: 0, accuracy: null, stars: null, weak: [] };
  }
  const correct = results.filter((r) => r.correct).length;
  return {
    total: results.length,
    correct,
    accuracy: Math.round((correct / results.length) * 100),
    stars: stars(correct, results.length),
    weak: weakTables(results),
  };
}
