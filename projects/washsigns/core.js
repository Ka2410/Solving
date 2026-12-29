// رَموز (WashSigns) — فك رموز العناية بالنسيج وفق منهج ISO 3758 (اطلاع 2026-12-26)
const WASH_TYPES = ['tub', 'hand', 'none'];
const WASH_TEMPS = [30, 40, 60, 95];
const BARS = ['none', 'bar', 'double'];
const BLEACH_MODES = ['allow', 'nonChlorine', 'no'];
const TUMBLE_MODES = ['no', 'low', 'normal', 'high', 'line', 'flat'];
const IRON_MODES = ['no', 'low', 'medium', 'high'];
const DRY_MODES = ['no', 'any', 'p', 'f'];

function washText(w) {
  const { type, temp, extra } = w || {};
  if (!WASH_TYPES.includes(type)) throw new RangeError('نوع الغسيل غير معروف');
  if (type === 'none') return 'لا تغسل هذه القطعة بالماء إطلاقًا';
  if (!WASH_TEMPS.includes(temp)) throw new RangeError('درجة الغسيل يجب أن تكون 30 أو 40 أو 60 أو 95 درجة مئوية');
  if (!BARS.includes(extra)) throw new RangeError('الشرطة الإضافية غير معروفة');
  if (type === 'hand') return 'غسيل يدوي فقط بماء حتى ' + temp + ' درجة مئوية (لا غسيل آلي)';
  const cycle = extra === 'double' ? 'دورة لطيفة جدًا للأقمشة الحساسة'
    : extra === 'bar' ? 'دورة لطيفة (ملابس سهلة العناية/دائمة العبء)'
    : 'دورة عادية';
  return 'غسيل آلي بماء حتى ' + temp + ' درجة مئوية — ' + cycle;
}

function bleachText(b) {
  if (!BLEACH_MODES.includes(b)) throw new RangeError('وضع التبييض غير معروف');
  if (b === 'allow') return 'يُسمح بالتبييض بمخفف كلور مبرَد فقط';
  if (b === 'nonChlorine') return 'تبييض غير كلوري فقط (أكسجيني) — لا تستخدم الكلور';
  return 'لا تُبيِّض هذه القطعة إطلاقًا';
}

function tumbleText(t) {
  if (!TUMBLE_MODES.includes(t)) throw new RangeError('وضع التجفيف الدوّار غير معروف');
  return {
    no: 'لا تستخدم المجفف الدوّار',
    low: 'تجفيف دوّار بدرجة منخفضة (نقطة واحدة)',
    normal: 'تجفيف دوّار بدرجة عادية (نقطتان)',
    high: 'تجفيف دوّار بدرجة عالية (ثلاث نقاط)',
    line: 'تجفيف بالتعليق — بلا مجفف دوّار',
    flat: 'جفّفها مفرودًا أفقيًا للحفاظ على شكلها',
  }[t];
}

function ironText(i) {
  if (!IRON_MODES.includes(i)) throw new RangeError('وضع الكوي غير معروف');
  return {
    no: 'لا تكوي هذه القطعة',
    low: 'كوي بدرجة منخفضة حتى 110 درجات (نقطة واحدة)',
    medium: 'كوي بدرجة متوسطة حتى 150 درجة (نقطتان)',
    high: 'كوي بدرجة عالية حتى 200 درجة (ثلاث نقاط)',
  }[i];
}

function dryText(d) {
  if (!DRY_MODES.includes(d)) throw new RangeError('وضع التنظيف الجاف غير معروف');
  return {
    no: 'لا تنظف هذه القطعة جافًا',
    any: 'تنظيف جاف بأي مذيب شائع',
    p: 'تنظيف جاف بأي مذيب ما عدا رباعي كلورو الإيثيلين',
    f: 'تنظيف جاف بالوقود النفطي الخفيف فقط',
  }[d];
}

function interpretCareLabel(sel) {
  const s = sel || {};
  const lines = [
    { family: 'wash', text: washText(s.wash) },
    { family: 'bleach', text: bleachText(s.bleach) },
    { family: 'tumble', text: tumbleText(s.tumble) },
    { family: 'iron', text: ironText(s.iron) },
    { family: 'dry', text: dryText(s.dry) },
  ];
  const warnings = [];
  const t = s.wash || {};
  if (t.type === 'none' && s.tumble !== 'no') warnings.push('رمز «لا تغسل بالماء» مع رمز مجفف دوّار غير معتاد معًا — أعد قراءة الملصق');
  if (t.type === 'hand' && ['low', 'normal', 'high'].includes(s.tumble)) warnings.push('غسيل يدوي مع مجفف دوّار مزيج نادر — تأكد أن القراءة صحيحة');
  if (t.type === 'none' && s.dry === 'no') warnings.push('لا غسيل بالماء ولا تنظيف جاف — راجع تعليمات المنتج الأصلية');
  return { lines, warnings };
}

export { interpretCareLabel, washText, bleachText, tumbleText, ironText, dryText };
