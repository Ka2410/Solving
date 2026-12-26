// خزّان (Khazzan) — مخطط مخزون المياه عند انقطاع الإمداد
// المعايير: WHO تؤكد حدًا أدنى 15 لترًا للفرد يوميًا ASAP وحدًا فوريًا 7.5 لتر، وملاحظات Sphere تسمح بزيادة في الحرارة والمرضى (اطلاع 2026-12-26)
const LEVELS = {
  min: { key: 'min', litersPerPerson: 7.5, label: 'الحد الفوري الأدنى (7.5 لتر/فرد/يوم)' },
  std: { key: 'std', litersPerPerson: 15, label: 'الحد الأدنى القياسي (15 لترًا/فرد/يوم)' },
  high: { key: 'high', litersPerPerson: 20, label: 'ظروف قاسية: حرارة، مرضى، رُضّع (20 لترًا/فرد/يوم)' },
};
const DRINKING_L_PER_PERSON = 2.5;

function validate({ persons, days }) {
  const p = Number(persons), d = Number(days);
  if (!Number.isInteger(p) || p < 1 || p > 30) throw new RangeError('عدد الأفراد يجب أن يكون عددًا صحيحًا بين 1 و30');
  if (!Number.isInteger(d) || d < 1 || d > 14) throw new RangeError('عدد الأيام يجب أن يكون عددًا صحيحًا بين 1 و14');
  return { persons: p, days: d };
}

function planWater({ persons, days, level }) {
  const v = validate({ persons, days });
  const lv = LEVELS[level];
  if (!lv) throw new RangeError('مستوى الاستهلاك غير معروف');
  const liters = v.persons * v.days * lv.litersPerPerson;
  const drinking = v.persons * v.days * DRINKING_L_PER_PERSON;
  return {
    liters,
    drinking,
    hygiene: liters - drinking,
    containers20: Math.ceil(liters / 20),
    bottles15: Math.ceil(liters / 1.5),
    level: lv,
    persons: v.persons,
    days: v.days,
    headline: 'تحتاج ' + liters + ' لترًا لـ' + v.persons + ' أفراد × ' + v.days + ' أيام عند ' + lv.label,
  };
}

function rotateAdvice(lastFillDays) {
  const d = Number(lastFillDays);
  if (!Number.isFinite(d) || d < 0) throw new RangeError('عدد الأيام غير صالح');
  if (d <= 180) return { verdict: 'ok', note: 'التخزين ضمن فترة الدوران الموصى بها (6 أشهر للمياه المعالجة في عبوات معتمة نظيفة)' };
  return { verdict: 'rotate', note: 'مرّ على التخزين أكثر من 6 أشهر — بدّل الماء واغسل العبوات بمحلول مبيض مخفف ثم جففها قبل التعبئة' };
}

export { planWater, rotateAdvice, LEVELS, DRINKING_L_PER_PERSON };
