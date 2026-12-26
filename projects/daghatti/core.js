// ضغطتي (Daghatti) — سجل ضغط أسبوعي بمتوسط القراءتين
// المنهج: إرشادات AHA لقياس الضغط المنزلي: جلستك 5 دقائق، قياسان بينهما دقيقة، واحسب المتوسط (اطلاع 2026-12-26)
// الأداة سجل تنظيمي فقط: لا تشخيص ولا توصية دوائية
function validateReading(sys, dia) {
  const s = Number(sys), d = Number(dia);
  if (!Number.isFinite(s) || !Number.isFinite(d)) throw new RangeError('القراءة يجب أن تكون رقمين');
  if (s < 50 || s > 260) throw new RangeError('الانقباضي خارج النطاق المنطقي (50-260)');
  if (d < 40 || d > 160) throw new RangeError('الانبساطي خارج النطاق المنطقي (40-160)');
  if (s <= d) throw new RangeError('الانقباضي يجب أن يكون أكبر من الانبساطي');
  return { sys: s, dia: d };
}

function entryAvg(sys1, dia1, sys2, dia2) {
  const r1 = validateReading(sys1, dia1);
  const r2 = validateReading(sys2, dia2);
  return { sys: Math.round(((r1.sys + r2.sys) / 2) * 10) / 10, dia: Math.round(((r1.dia + r2.dia) / 2) * 10) / 10 };
}

const CATEGORIES = [
  { key: 'crisis', label: 'قراءة في نطاق الأزمة — اطلب رعاية طبية فورية', test: (s, d) => s > 180 || d > 120 },
  { key: 'stage2', label: 'نطاق المرحلة الثانية — راجع طبيبك', test: (s, d) => s >= 140 || d >= 90 },
  { key: 'stage1', label: 'نطاق المرحلة الأولى — ناقش طبيبك', test: (s, d) => (s >= 130 && s < 140) || (d >= 80 && d < 90) },
  { key: 'elevated', label: 'نطاق مرتفع قليلًا — راقب', test: (s, d) => s >= 120 && s < 130 && d < 80 },
  { key: 'normal', label: 'نطاق طبيعي', test: (s, d) => s < 120 && d < 80 },
];

function categorize(sys, dia) {
  const r = validateReading(sys, dia);
  const c = CATEGORIES.find((c) => c.test(r.sys, r.dia));
  return { key: c.key, label: c.label };
}

function weekSummary(entries) {
  if (!Array.isArray(entries)) throw new RangeError('سجل غير صالح');
  if (entries.length === 0) return { count: 0, avgSys: null, avgDia: null, byPeriod: { am: 0, pm: 0 }, category: null };
  const avgs = [];
  const byPeriod = { am: 0, pm: 0 };
  for (const e of entries) {
    if (!e || (e.period !== 'am' && e.period !== 'pm')) throw new RangeError('فترة غير صالحة (am/pm)');
    byPeriod[e.period] += 1;
    avgs.push(entryAvg(e.sys1, e.dia1, e.sys2, e.dia2));
  }
  const avgSys = Math.round((avgs.reduce((a, x) => a + x.sys, 0) / avgs.length) * 10) / 10;
  const avgDia = Math.round((avgs.reduce((a, x) => a + x.dia, 0) / avgs.length) * 10) / 10;
  return { count: entries.length, avgSys, avgDia, byPeriod, category: categorize(avgSys, avgDia) };
}

export { validateReading, entryAvg, categorize, weekSummary, CATEGORIES };
