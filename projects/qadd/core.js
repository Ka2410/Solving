// مقاسي — تحويل طول القدم بالسنتيمتر إلى مقاسات الأحذية الدولية، محليًا بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24):
// - جداول المقاسات المنشورة للعلامات الكبرى (نمط Nike/Adidas: طول القدم سم → US/UK/EU) —
//   جدولنا مبني على النمط الشائع: US نسائي = JP سم، UK = US نسائي − 2.5، US رجالي = US نسائي − 1.5،
//   وEU يقارب 40 عند طول 26 سم. المقاسات تختلف بين العلامات والقَطَع (±0.5 إلى 1 مقاس).
// - نظام موندوبوينت ISO 9407 (الطول بالمليمتر) هو المرجع المحايد؛ العمود JP هنا هو الطول نفسه بالسم.
// - سياق المشكلة: NRF وHappy Returns 2024: عائدات التجزئة الأمريكية المتوقعة 890 مليار دولار في 2024
//   والمقاس/الملاءمة من أكبر أسبابها — https://kodif.ai/blog/apparel-footwear-returns-statistics/
//   (اطلاع 2026-12-24؛ أرقام أمريكية مقاسة، والسلوك محلي فرضية).

export const SIZE_TABLE = [
  { cm: 22.0, eu: 35.5, uk: 2.5, usm: 3.5, usw: 5 },
  { cm: 22.5, eu: 36, uk: 3, usm: 4, usw: 5.5 },
  { cm: 23.0, eu: 36.5, uk: 3.5, usm: 4.5, usw: 6 },
  { cm: 23.5, eu: 37.5, uk: 4, usm: 5, usw: 6.5 },
  { cm: 24.0, eu: 38, uk: 4.5, usm: 5.5, usw: 7 },
  { cm: 24.5, eu: 38.5, uk: 5, usm: 6, usw: 7.5 },
  { cm: 25.0, eu: 39, uk: 5.5, usm: 6.5, usw: 8 },
  { cm: 25.5, eu: 39.5, uk: 6, usm: 7, usw: 8.5 },
  { cm: 26.0, eu: 40, uk: 6.5, usm: 7.5, usw: 9 },
  { cm: 26.5, eu: 40.5, uk: 7, usm: 8, usw: 9.5 },
  { cm: 27.0, eu: 41, uk: 7.5, usm: 8.5, usw: 10 },
  { cm: 27.5, eu: 42, uk: 8, usm: 9, usw: 10.5 },
  { cm: 28.0, eu: 42.5, uk: 8.5, usm: 9.5, usw: 11 },
  { cm: 28.5, eu: 43, uk: 9, usm: 10, usw: 11.5 },
  { cm: 29.0, eu: 44, uk: 9.5, usm: 10.5, usw: 12 },
  { cm: 29.5, eu: 44.5, uk: 10, usm: 11, usw: 12.5 },
  { cm: 30.0, eu: 45, uk: 10.5, usm: 11.5, usw: 13 },
  { cm: 30.5, eu: 45.5, uk: 11, usm: 12, usw: 13.5 },
  { cm: 31.0, eu: 46, uk: 11.5, usm: 12.5, usw: 14 }
];

export const MIN_CM = SIZE_TABLE[0].cm;
export const MAX_CM = SIZE_TABLE[SIZE_TABLE.length - 1].cm;

export function lookupByLength(cm) {
  const n = Number(cm);
  if (!Number.isFinite(n)) throw new RangeError('أدخل طول قدم بالسنتيمتر.');
  if (n < MIN_CM || n > MAX_CM) {
    throw new RangeError('الطول خارج الجدول (' + MIN_CM + ' إلى ' + MAX_CM + ' سم). جرّب مقاسات الأطفال أو جداول العلامة.');
  }
  let best = SIZE_TABLE[0];
  let bestDiff = Math.abs(n - best.cm);
  for (const row of SIZE_TABLE) {
    const d = Math.abs(n - row.cm);
    if (d < bestDiff) { best = row; bestDiff = d; }
  }
  return { ...best, jp: best.cm, roundedFrom: Math.round(n * 10) / 10, shifted: Math.abs(n - best.cm) > 0.001 };
}

export function sizeReport(cm) {
  const row = lookupByLength(cm);
  return {
    ...row,
    advice: [
      'قِس قدمك مساءً (القدم تتسع نهارًا) وغالبًا تكون إحدى قدميك أطول؛ اعتمد الأطول.',
      'قف على ورقة ملاصقة للحائط، علّم الكعب وأطول إصبع، وقِس المسافة بالمسطرة.',
      'امنح 0.5-1 سم فراغًا أمام أطول إصبع عند القياس بالحذاء المرتدي.',
      'الجداول تقريبية: العلامة نفسها تختلف بين قطعها الرياضية والجلدية — راجع جدول العلامة قبل الشراء.'
    ]
  };
}

export function measureSteps() {
  return [
    'ثبّت ورقة على أرض صلبة ملاصقة لجدار.',
    'اجلس وقف بقدمك على الورقة والكعب ملامس للجدار.',
    'علّم على الورقة عند أطول إصبع (ليس بالضرورة الإبهام).',
    'قِس المسافة من حافة الجدار إلى العلامة بالسنتيمتر لأقرب مليمتر.',
    'أدخل الرقم هنا واحصل على مقاساتك في كل الأنظمة.'
  ];
}
