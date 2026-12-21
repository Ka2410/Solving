// بَطري — زمن تشغيل منظومة UPS/إنفرتر من حمولة وحزمة بطاريات، والعكس (الأمبير-ساعة المطلوبة).
// المعادلة القياسية: الدقائق = (V × Ah × عدد المسارات الموازية × الكفاءة × نسبة الاستفادة × 60) ÷ الحمولة واط.
// المصادر (اطلعت عليها 2026-12-21):
// - calcpanel.com/tools/ups-runtime — مثال موثق: 500 واط على 12V×9Ah بكفاءة 0.8 واستفادة 0.7 → نحو 7 دقائق.
// - elec-mate.com/tools/battery-backup-calculator — كفاءة الإنفرتر النموذجية 0.85-0.95، ومعادلة Ah المطلوبة.
// - keydigital.org/tools/ups-runtime-calculator — واط-ساعة = Ah × V × عدد البطاريات، ثم ÷ الحمولة.
// تقدير تخطيطي وليس مواصفة مصنع: معدل التفريغ وحرارة الغرفة وعمر البطارية يغيرون النتيجة.

function positive(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": رقم موجب أكبر من صفر.");
  return n;
}

function ratio(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > 1) throw new RangeError(label + ": نسبة بين 0 و1 (حصريًا للحد الأعلى).");
  return n;
}

export function runtimeMinutes({ volts, ah, loadW, efficiency = 0.85, usable = 0.8, parallel = 1 }) {
  const V = positive(volts, "جهد البطارية"), A = positive(ah, "سعة الأمبير-ساعة");
  const W = positive(loadW, "الحمولة"), eff = ratio(efficiency, "الكفاءة"), use = ratio(usable, "نسبة الاستفادة");
  const P = positive(parallel, "عدد المسارات الموازية");
  return Math.round(((V * A * P * eff * use * 60) / W) * 10) / 10;
}

export function ahNeeded({ minutes, volts, loadW, efficiency = 0.85, usable = 0.8, parallel = 1 }) {
  const M = positive(minutes, "الدقائق"), V = positive(volts, "جهد البطارية");
  const W = positive(loadW, "الحمولة"), eff = ratio(efficiency, "الكفاءة"), use = ratio(usable, "نسبة الاستفادة");
  const P = positive(parallel, "عدد المسارات الموازية");
  return Math.round(((W * (M / 60)) / (V * eff * use * P)) * 10) / 10;
}

export function humanizeMinutes(m) {
  const n = positive(m, "الدقائق");
  const t = Math.round(n);
  if (t >= 60) return Math.floor(t / 60) + " س " + (t % 60) + " د";
  return t + " د";
}
