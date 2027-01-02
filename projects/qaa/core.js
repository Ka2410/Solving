// قاعة — تخطيط سعة قاعات المناسبات، بلا أي إرسال.
// المعايير (اطلعت عليها 2026-12-22): دليل Social Tables لحساب السعة (6 قدم²/شخص وقوف كوكتيل، ~7-8 مسرح، ~12 مائدة مستديرة وما يزيد مع رقصصة/منصة) وأدلة الترتيب (ariesco).
// التحويل: 1 قدم² = 0.0929 م². المعاملات مُقرّبة وقابلة للتعديل؛ ليست بديلًا عن اشتراطات السلامة والحريق المحلية.

export const LAYOUTS = {
  cocktail:     { m2: 0.56, label: 'وقوف / كوكتيل' },
  theater:      { m2: 0.75, label: 'مقاعد مسرحية' },
  banquet:      { m2: 1.11, label: 'وليمة — مائدة مستديرة' },
  banquetDance: { m2: 1.30, label: 'وليمة مع رقصة/منصة' },
  classroom:    { m2: 1.70, label: 'فصل دراسي / طاولات' },
  ushape:       { m2: 1.90, label: 'حدوة U' }
};

export function capacity(areaM2, layout, extraM2 = 0) {
  const L = LAYOUTS[layout];
  if (!L) throw new RangeError('ترتيب غير معروف: ' + layout);
  const usable = areaM2 - extraM2;
  if (!(usable > 0)) throw new RangeError('المساحة الصالحة يجب أن تكون أكبر من صفر');
  return Math.floor(usable / L.m2);
}

export function areaFor(guests, layout, extraM2 = 0) {
  const L = LAYOUTS[layout];
  if (!L) throw new RangeError('ترتيب غير معروف: ' + layout);
  if (!(guests > 0)) throw new RangeError('عدد الضيوف يجب أن يكون أكبر من صفر');
  const raw = Math.round(guests * L.m2 * 100) / 100 + extraM2;
  return Math.ceil(raw);
}

export function capacityTable(areaM2, extraM2 = 0) {
  const out = {};
  for (const [k, L] of Object.entries(LAYOUTS)) out[k] = capacity(areaM2, k, extraM2);
  return out;
}
