// شبكتي — هل سرعة الإنترنت المنزلي تكفي بيتي؟ بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-22): دليل FCC "Broadband Speed Guide" و"Household Broadband Guide":
// تصفح ~1 ميجابت، فيديو SD ~3-4، HD ~5-8 (نستخدم 8)، 4K ~25، مكالمة فيديو ~4، ألعاب أونلاين ~4، موسيقى ~2.
// القيم لكل نشاط متزامن؛ نضيف هامش احتياطي 25% للتقلبات. القيم تقديرات إرشادية قابلة للتعديل.

export const ACTIVITY = {
  browse: 1, videoSd: 4, videoHd: 8, videoUhd: 25,
  callVideo: 4, gameOnline: 4, cloudGame: 10, music: 2, smartHome: 1, download: 10
};

export const ACTIVITY_LABELS = {
  browse: 'تصفح وبريد (جهاز)', videoSd: 'فيديو SD (شاشة)', videoHd: 'فيديو HD (شاشة)',
  videoUhd: 'فيديو 4K (شاشة)', callVideo: 'مكالمة فيديو (شخص)', gameOnline: 'ألعاب أونلاين (لاعب)',
  cloudGame: 'ألعاب سحابية (لاعب)', music: 'بث موسيقى (جهاز)', smartHome: 'منزل ذكي/كاميرات (جهاز)', download: 'تحميل ملفات (جهاز)'
};

export function requiredMbps(devices) {
  let total = 0;
  for (const [k, n] of Object.entries(devices)) {
    const rate = ACTIVITY[k];
    if (rate === undefined) throw new RangeError('نشاط غير معروف: ' + k);
    if (!(n >= 0)) throw new RangeError('عدد الأجهزة لا يمكن أن يكون سالبًا');
    total += n * rate;
  }
  return total;
}

export function verdict(planMbps, devices, headroom = 1.25) {
  const need = requiredMbps(devices);
  if (!(planMbps > 0)) throw new RangeError('سرعة الباقة يجب أن تكون أكبر من صفر');
  const target = Math.round(need * headroom * 10) / 10;
  return {
    need, target,
    ok: planMbps >= target,
    margin: need > 0 ? Math.round((planMbps - need) / need * 100) : null
  };
}
