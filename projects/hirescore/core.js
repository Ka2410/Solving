export const SCALE_MIN = 1;
export const SCALE_MAX = 5;
export const DISAGREEMENT_THRESHOLD = 2;

export function createScorecard({ role, competencies }) {
  const roleName = String(role ?? "").trim().slice(0, 80);
  if (!roleName) throw new TypeError("اسم الوظيفة مطلوب.");
  if (!Array.isArray(competencies) || competencies.length === 0) throw new TypeError("أضف كفاءة واحدة على الأقل.");
  if (competencies.length > 12) throw new RangeError("أقصى عدد كفاءات 12.");
  const names = new Set();
  let weightSum = 0;
  const clean = competencies.map((c, i) => {
    const name = String(c?.name ?? "").trim().slice(0, 60);
    if (!name) throw new TypeError("اسم الكفاءة رقم " + (i + 1) + " مطلوب.");
    if (names.has(name)) throw new TypeError("أسماء الكفاءات يجب أن تكون فريدة: " + name);
    names.add(name);
    const weight = Number(c?.weight);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 100) throw new RangeError("وزن «" + name + "» يجب أن يكون رقمًا موجبًا.");
    weightSum += weight;
    return { name, weight };
  });
  if (weightSum <= 0) throw new RangeError("مجموع الأوزان يجب أن يكون موجبًا.");
  const normalized = clean.map(c => ({ name: c.name, weight: c.weight, share: Math.round((c.weight / weightSum) * 10000) / 10000 }));
  return { role: roleName, competencies: normalized };
}

export function scoreInterview({ card, interviewer, scores }) {
  if (!card || !Array.isArray(card.competencies)) throw new TypeError("بطاقة غير صالحة.");
  const who = String(interviewer ?? "").trim().slice(0, 60);
  if (!who) throw new TypeError("اسم المُقابِل مطلوب.");
  if (!scores || typeof scores !== "object") throw new TypeError("الدرجات يجب أن تكون كائنًا.");
  const perCompetency = card.competencies.map(c => {
    const raw = scores[c.name];
    const n = typeof raw === "number" ? raw : Number(String(raw ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
    if (!Number.isInteger(n) || n < SCALE_MIN || n > SCALE_MAX) throw new RangeError("درجة «" + c.name + "» يجب أن تكون عددًا صحيحًا من " + SCALE_MIN + " إلى " + SCALE_MAX + ".");
    return { name: c.name, share: c.share, score: n };
  });
  const weightedThousandths = perCompetency.reduce((sum, c) => sum + Math.round(c.score * c.share * 1000), 0);
  return { interviewer: who, perCompetency, weightedTotal: weightedThousandths / 1000 };
}

export function aggregate(scorings) {
  if (!Array.isArray(scorings) || scorings.length === 0) throw new TypeError("لا توجد تقييمات للجمع.");
  const flags = [];
  const competencyNames = scorings[0].perCompetency.map(c => c.name);
  const rows = competencyNames.map(name => {
    const values = scorings.map(s => {
      const found = s.perCompetency.find(c => c.name === name);
      if (!found) throw new TypeError("تقييم ناقص للكفاءة " + name);
      return found.score;
    });
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const spread = Math.max(...values) - Math.min(...values);
    if (spread > DISAGREEMENT_THRESHOLD) flags.push("خلاف كبير حول «" + name + "»: المدى " + spread + " درجات — ناقشوا الأدلة قبل القرار.");
    if (values.some(v => v <= 1)) flags.push("درجة 1 في «" + name + "»: راجع الدليل قبل استبعاد أو قبول نهائي.");
    return { name, mean: Math.round(mean * 100) / 100, spread, values };
  });
  const shareByName = new Map(scorings[0].perCompetency.map(c => [c.name, c.share]));
  const total = Math.round(rows.reduce((sum, r) => sum + r.mean * (shareByName.get(r.name) ?? 0) * 100, 0)) / 100;
  let band;
  if (total >= 4) band = "strong";
  else if (total >= 3) band = "hire";
  else if (total >= 2.5) band = "hold";
  else band = "no";
  return { rows, total, band, flags, interviewers: scorings.map(s => s.interviewer) };
}

export const BAND_LABELS = Object.freeze({
  strong: "قبول قوي — تقدّم للعرض النهائي",
  hire: "قبول مبدئي",
  hold: "محطة مراجعة — ناقشوا الأدلة",
  no: "لا قبول على المعايير الحالية",
});
