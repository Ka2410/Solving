// قوت شرائي — كم يساوي جنيهك غدًا وكم كان يساوي أمس، محليًا بلا أي إرسال.
// المراجع (اطلعت عليها 2026-12-24):
// - ديلي نيوز إيجبت (10 يناير 2026): جهاز الإحصاء CAPMAS: التضخم السنوي الحضري ثبّت عند 12.3% في ديسمبر 2025 —
//   https://dailynewsegypt.com/2026/01/10/annual-urban-inflation-in-egypt-stabilises-at-12-3-in-december-2025/
// - الجريدة الرسمية المصرية: CAPMAS: التضخم السنوي 23.4% في ديسمبر 2024 —
//   https://egyptian-gazette.com/egypt/capmas-annual-inflation-rate-declines-to-23-4-in-december/
// المعدل الافتراضي هنا آخر رقم سنوي منشور (12.3%) وهو قابل للتعديل؛ تضخم المستقبل غير معروف لأحد،
// والأرقام تقديرات شرائية تعليمية وليست تنبؤًا ولا نصيحة مالية.

export const DEFAULT_RATE = 0.123;

export function impliedRate(oldPrice, newPrice, years) {
  const o = Number(oldPrice), n = Number(newPrice), y = Number(years);
  if (!Number.isFinite(o) || !Number.isFinite(n) || !Number.isFinite(y) || o <= 0 || n <= 0 || y <= 0) {
    throw new RangeError('أدخل سعرين موجبين وعدد سنوات أكبر من صفر.');
  }
  const r = Math.pow(n / o, 1 / y) - 1;
  return Math.round(r * 10000) / 10000;
}

export function requiredFuture(amount, annualRate, years) {
  const a = Number(amount), r = Number(annualRate), y = Number(years);
  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(r) || r < 0 || r > 2 || !Number.isFinite(y) || y <= 0) {
    throw new RangeError('قيم غير صالحة (المبلغ موجب، المعدل 0-200%، السنوات أكبر من صفر).');
  }
  return Math.round(a * Math.pow(1 + r, y) * 100) / 100;
}

export function backInTime(amount, annualRate, years) {
  const a = Number(amount), r = Number(annualRate), y = Number(years);
  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(r) || r < 0 || r > 2 || !Number.isFinite(y) || y < 0) {
    throw new RangeError('قيم غير صالحة (المبلغ موجب، المعدل 0-200%، السنوات صفر أو أكثر).');
  }
  if (y === 0) return Math.round(a * 100) / 100;
  return Math.round(a / Math.pow(1 + r, y) * 100) / 100;
}

export function depreciationTable(amount, annualRate, years) {
  const total = Number(years);
  if (!Number.isInteger(total) || total <= 0 || total > 50) {
    throw new RangeError('السنوات عدد صحيح بين 1 و50.');
  }
  const rows = [];
  for (let i = 0; i <= total; i++) {
    const value = backInTime(amount, annualRate, i);
    rows.push({ year: i, value, lostPct: Math.round((1 - value / Number(amount)) * 1000) / 10 });
  }
  return rows;
}

export function impliedBetween(oldPrice, newPrice, fromYear, toYear) {
  if (!Number.isInteger(Number(fromYear)) || !Number.isInteger(Number(toYear))) {
    throw new RangeError('السنوات أعداد صحيحة.');
  }
  const years = Number(toYear) - Number(fromYear);
  if (years <= 0) throw new RangeError('سنة النهاية بعد سنة البداية.');
  return { years, rate: impliedRate(oldPrice, newPrice, years) };
}
