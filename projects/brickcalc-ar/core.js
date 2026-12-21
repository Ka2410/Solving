// طَوب — كميات الطوب/البلوك والمونة (أسمنت، رمل، ماء) لحائط بسمك محدد.
// المنهجية الهندسية: مساحة وحدة البناء + مفاصل 1سم ← عدد الوحدات/م²،
// وحجم المونة = حجم خلية الوحدة (بالمفاصل) − حجم الوحدة نفسها، ثم نسبة خلط الأسمنت/المتر المكعب رمل.
// المصادر (اطلعت عليها 2026-12-21):
// - handasa.xyz/2020/08/brickwork-calculation-types-bricks.html — الطوب المصري 25×12×6: نحو 55 طوبة/م² لحائط نص طوبة.
// - elbashmadni.com/2026/10/bricks-per-square-meter.html — 55/م² نص طوبة، 110/م² طوبة كاملة، البلوك 40×20 نحو 12/م²،
//   ونسبة الخلط الشائعة 300 كجم أسمنت/م³ رمل (6 شكاير).
// - alnzl.com/article/construction-materials-calculator/ — مدى 66-70 طوبة/م² عند أساليب حصر أخرى؛ المعاملات قابلة للتعديل.
// تقدير تخطيطي للشراء وليس حصرًا تنفيذيًا؛ خصّص فتحات الأبواب والشبابيك.

const toCm = (v, label) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": رقم موجب.");
  return n;
};

export const PRESETS = {
  "red-half": { label: "طوب أحمر 25×12×6 — حائط نص طوبة (12سم)", face: [25, 6], cross: 12 },
  "red-full": { label: "طوب أحمر 25×12×6 — حائط طوبة كاملة (25سم)", face: [12, 6], cross: 25 },
  "block40": { label: "بلوك أسمنتي 40×20×20", face: [40, 20], cross: 20 }
};

export function unitsPerM2(presetKey, jointCm = 1) {
  const p = PRESETS[presetKey];
  if (!p) throw new RangeError("نوع بناء غير معروف.");
  const j = toCm(jointCm, "سماكة المفصل");
  return (100 * 100) / ((p.face[0] + j) * (p.face[1] + j));
}

export function wallQuantities({ lengthM, heightM, openingsM2 = 0, preset = "red-half", jointCm = 1, wastePct = 5, cementKgPerM3Sand = 300, waterLPerKgCement = 0.5 }) {
  const L = toCm(lengthM, "طول الحائط (متر)"), H = toCm(heightM, "ارتفاع الحائط (متر)");
  const open = Number(openingsM2);
  if (!Number.isFinite(open) || open < 0 || open >= L * H) throw new RangeError("مساحة الفتحات: بين 0 ومساحة الحائط.");
  const waste = Number(wastePct);
  if (!Number.isFinite(waste) || waste < 0 || waste > 50) throw new RangeError("نسبة الهالك: بين 0 و50٪.");
  const cementRatio = toCm(cementKgPerM3Sand, "أسمنت/م³ رمل");
  const p = PRESETS[preset];
  if (!p) throw new RangeError("نوع بناء غير معروف.");
  const j = toCm(jointCm, "سماكة المفصل");
  const netM2 = L * H - open;
  const perM2 = unitsPerM2(preset, j);
  const units = Math.ceil(netM2 * perM2 * (1 + waste / 100));
  const cellM3 = ((p.face[0] + j) * (p.face[1] + j) * (p.cross + j)) / 1e6;
  const unitM3 = (p.face[0] * p.face[1] * p.cross) / 1e6;
  const mortarM3 = Math.round(netM2 * perM2 * (cellM3 - unitM3) * 1000) / 1000;
  const cementKg = Math.round(mortarM3 * cementRatio * 10) / 10;
  const sandM3 = Math.round(mortarM3 * 1000) / 1000;
  const waterL = Math.round(cementKg * Number(waterLPerKgCement) * 10) / 10;
  return { netM2: Math.round(netM2 * 100) / 100, unitsPerM2: Math.round(perM2 * 100) / 100, units, mortarM3, cementKg, cementBags: Math.ceil(cementKg / 50), sandM3, waterL };
}
