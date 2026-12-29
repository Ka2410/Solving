// مكتبي (Maktabi) — فحص ذاتي لوضعية مكتب العمل وفق إرشادات HSE (L26) لشاشات العرض (اطلاع 2026-12-26)
const CHECKS = [
  { key: 'screenTop', label: 'قمة الشاشة عند مستوى العين أو أدنى قليلًا منها', advice: 'ارفع الشاشة بكتب أو حامل حتى تصبح قمتها بمستوى عينيك مباشرة' },
  { key: 'distance', label: 'الشاشة على بعد ذراع منك (50-70 سم)', advice: 'أبعد الشاشة حتى 50-70 سم؛ إن صغُرت الحروف كبّر الخط بدل أن تقرّب وجهك' },
  { key: 'feet', label: 'قدماك مستويتان على الأرض', advice: 'استخدم مسند أرجل أو صندوقًا ثابتًا إن كانت الكرسي عاليًا' },
  { key: 'back', label: 'أسفل ظهرك مدعوم بالكرسي', advice: 'اضبط مسند أسفل الظهر أو ضع وسادة صغيرة عند تقوّس الظهر' },
  { key: 'elbows', label: 'مرفقاك بزاوية قائمة (نحو 90°) قريبة من الجسم', advice: 'ارفع/اخفض الكرسي حتى يتوازى الساعدان مع الأرض والمرفقان بجانب الجسم' },
  { key: 'wrists', label: 'معصماك مستقيمان واليدين بمستوى المرفق', advice: 'استخدم حامل معصم أو اضبط لوحة المفاتيح حتى يبقى المعصم مستقيمًا دون ثني لأعلى' },
  { key: 'breaks', label: 'تأخذ فترات راحة قصيرة منتظمة ووقوفًا كل فترة', advice: 'امنح نفسك استراحة قصيرة كل 30-60 دقيقة وقف وتحرك دقيقة' },
  { key: 'glare', label: 'الإضاءة كافية وبلا انعكاس على الشاشة', advice: 'أدر الشاشة بعيدًا عن النافذة أو خفّف الإضاءة الجانبية لتفادي الانعكاس' },
  { key: 'laptop', label: 'إن كنت تعمل طويلًا على لابتوب: رافعة + لوحة مفاتيح وفأرة منفصلة', advice: 'لابتوب واحد لا يحقق وضعية سليمة طويلًا؛ ارفعه وافصل لوحة المفاتيح' },
];
const DISTANCE_OK = [50, 70];
const BREAK_OK_MAX = 60;

function validateDistance(cm) {
  const d = Number(cm);
  if (!Number.isFinite(d) || d < 20 || d > 150) throw new RangeError('المسافة يجب أن تكون بين 20 و150 سم');
  return d;
}

function validateBreak(min) {
  const m = Number(min);
  if (!Number.isFinite(m) || m < 1 || m > 240) throw new RangeError('دقائق الاستراحة يجب أن تكون بين 1 و240');
  return m;
}

function evaluate({ answers, screenDistanceCm, breakMinutes }) {
  const d = validateDistance(screenDistanceCm);
  const b = validateBreak(breakMinutes);
  const perItem = [];
  const fixes = [];
  for (const c of CHECKS) {
    const a = answers ? answers[c.key] : undefined;
    if (a !== 'yes' && a !== 'no') throw new RangeError('إجابة غير صالحة للبند: ' + c.key);
    perItem.push({ key: c.key, label: c.label, status: a === 'yes' ? 'ok' : 'fix' });
    if (a === 'no') fixes.push({ key: c.key, label: c.label, advice: c.advice });
  }
  const distanceStatus = d >= DISTANCE_OK[0] && d <= DISTANCE_OK[1] ? 'ok' : 'fix';
  if (distanceStatus === 'fix') {
    fixes.unshift({ key: 'distance', label: 'مسافة الشاشة ' + d + ' سم', advice: 'اضبط المسافة بين 50 و70 سم (ذراع)' });
  }
  const breakStatus = b <= BREAK_OK_MAX ? 'ok' : 'fix';
  if (breakStatus === 'fix') {
    fixes.unshift({ key: 'breaks', label: 'استراحتك كل ' + b + ' دقيقة', advice: 'قسّم الوقت: استراحة قصيرة كل 30-60 دقيقة' });
  }
  const score = perItem.filter((i) => i.status === 'ok').length;
  const verdict = fixes.length === 0 ? 'good' : fixes.length <= 3 ? 'needs-work' : 'poor';
  return {
    score, total: CHECKS.length,
    perItem,
    measurements: [
      { label: 'مسافة الشاشة', value: d + ' سم', status: distanceStatus },
      { label: 'فترة الاستراحة كل', value: b + ' دقيقة', status: breakStatus },
    ],
    fixes,
    verdict,
    headline: verdict === 'good' ? 'مكتبك ضمن الإرشادات — استمر على النظام نفسه'
      : verdict === 'needs-work' ? 'مكتبك يحتاج ' + fixes.length + ' تعديلًا صغيرًا'
      : 'مكتبك يحتاج إعادة ترتيب: ' + fixes.length + ' بندًا بحاجة تعديل',
  };
}

export { evaluate, CHECKS, DISTANCE_OK, BREAK_OK_MAX };
