export function makeCategory(name, score, max, weight) {
  const label = String(name || '').trim();
  if (!label || label.length > 40) throw new Error('اكتب اسم العنصر (حتى 40 حرفًا).');
  const s = Number(score), m = Number(max), w = Number(weight);
  if (!Number.isFinite(s) || s < 0) throw new Error('الدرجة يجب أن تكون صفرًا أو أكثر.');
  if (!Number.isFinite(m) || m <= 0) throw new Error('الدرجة العظمى يجب أن تكون أكبر من صفر.');
  if (s > m) throw new Error('درجة ' + label + ' أكبر من درجتها العظمى.');
  if (!Number.isFinite(w) || w < 0 || w > 100) throw new Error('الوزن بين 0 و100 بالمئة.');
  return { name: label, score: s, max: m, weight: w, graded: true };
}
export function currentGrade(categories) {
  if (!Array.isArray(categories) || !categories.length) throw new Error('أضف عنصرًا واحدًا على الأقل بدرجة معلومة.');
  let weighted = 0, totalWeight = 0;
  categories.forEach(cat => {
    if (!cat.graded) return;
    weighted += cat.weight * (cat.score / cat.max) * 100;
    totalWeight += cat.weight;
  });
  if (totalWeight === 0) throw new Error('لا توجد عناصر مُدرّجة بوزن.');
  return { pct: weighted / totalWeight, completedWeight: totalWeight };
}
export function requiredFinal(categories, target, finalWeight) {
  const t = Number(target), w = Number(finalWeight);
  if (!Number.isFinite(t) || t < 0 || t > 100) throw new Error('الهدف نسبة بين 0 و100.');
  if (!Number.isFinite(w) || w <= 0 || w >= 100) throw new Error('وزن الامتحان النهائي بين 0 و100 (غير الصفر).');
  const ungraded = categories.filter(cat => !cat.graded);
  if (ungraded.length > 1) throw new Error('اترك الامتحان النهائي فقط بلا درجة، وأدخل درجات كل ما تبقى.');
  const graded = categories.filter(cat => cat.graded);
  const total = graded.reduce((sum, cat) => sum + cat.weight, 0) + w;
  if (Math.abs(total - 100) > 0.5) throw new Error('مجموع الأوزان ' + total + '% وليس 100%. عدّل الأوزان أولًا.');
  const current = currentGrade(graded);
  const completedShare = (100 - w) / 100;
  const needed = (t - current.pct * completedShare) / (w / 100);
  return { needed: Math.round(needed * 10) / 10, feasible: needed <= 100, secured: needed <= 0, current: Math.round(current.pct * 10) / 10 };
}
export function projections(categories, finalWeight, scores) {
  const w = Number(finalWeight);
  if (!Number.isFinite(w) || w <= 0 || w >= 100) throw new Error('وزن الامتحان النهائي بين 0 و100.');
  const graded = categories.filter(cat => cat.graded);
  if (!graded.length) throw new Error('أدخل درجة عنصرًا واحدًا على الأقل.');
  const current = currentGrade(graded);
  const share = (100 - w) / 100;
  return scores.map(score => {
    const s = Number(score);
    if (!Number.isFinite(s) || s < 0 || s > 100) throw new Error('نسب السيناريوهات بين 0 و100.');
    return { score: s, pct: Math.round((current.pct * share + s * (w / 100)) * 10) / 10 };
  });
}