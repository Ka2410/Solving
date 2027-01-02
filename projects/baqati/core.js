// باقتي — تخطيط عمر باقة الإنترنت المتنقلة، بلا أي إرسال.
// معدلات الاستهلاك المرجعية (اطلعت عليها 2026-12-22):
// - Netflix Help Center: SD ≈ 0.7GB/ساعة، HD ≈ 3GB/ساعة، 4K ≈ 7GB/ساعة.
// - دليل Vodacom "Where Does Your Mobile Data Go" ومقال tbreak: التواصل الاجتماعي ~100-200MB/س، الموسيقى ~50-60MB/س، مكالمات الفيديو ~300-800MB/س.
// كل المعدلات قابلة للتعديل من الواجهة؛ النواتج تقديرات لا قياسات فعلية لجهازك.

export const RATE_TABLE = {
  videoSd: 700, videoHd: 3000, videoUhd: 7000,
  social: 150, music: 60, browse: 60,
  call: 500, game: 100, cloud: 5000
};

export const RATE_LABELS = {
  videoSd: 'فيديو قياسي SD (MB/ساعة)', videoHd: 'فيديو HD (MB/ساعة)', videoUhd: 'فيديو 4K (MB/ساعة)',
  social: 'تواصل اجتماعي (MB/ساعة)', music: 'موسيقى (MB/ساعة)', browse: 'تصفح ومواقع (MB/ساعة)',
  call: 'مكالمات فيديو (MB/ساعة)', game: 'ألعاب أونلاين (MB/ساعة)', cloud: 'تحميل/نسخ سحابي (MB/ساعة)'
};

export function dailyMB(profile) {
  let total = 0;
  for (const [k, hours] of Object.entries(profile)) {
    const rate = RATE_TABLE[k];
    if (rate === undefined) throw new RangeError('نشاط غير معروف: ' + k);
    if (!(hours >= 0)) throw new RangeError('عدد الساعات لا يمكن أن يكون سالبًا');
    total += hours * rate;
  }
  return Math.round(total);
}

export function requiredDaily(bundleGB, days) {
  if (!(bundleGB > 0)) throw new RangeError('حجم الباقة يجب أن يكون أكبر من صفر');
  if (!(days > 0)) throw new RangeError('عدد الأيام يجب أن يكون أكبر من صفر');
  return Math.round(bundleGB * 1000 / days);
}

export function daysLasts(bundleGB, daily) {
  if (!(bundleGB > 0)) throw new RangeError('حجم الباقة يجب أن يكون أكبر من صفر');
  if (daily <= 0) return Infinity;
  return Math.floor(bundleGB * 1000 / daily * 10) / 10;
}

export function verdict(bundleGB, days, daily) {
  const need = requiredDaily(bundleGB, days);
  const lasts = daysLasts(bundleGB, daily);
  return {
    need, lasts,
    enough: daily <= need,
    pct: need > 0 ? Math.round(daily / need * 100) : 0
  };
}
