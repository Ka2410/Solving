// خبز — النسب المخبزية (Baker's Percentage): الدقيق دائمًا 100% وكل مكوّن نسبة من وزنه.
// الطريقة القياسية في الخبز الحرفي: الماء = الترطيب%، الملح ~2%، الخميرة الفورية ~1%.
// المصادر (اطلعت عليها 2026-12-23):
// - kingarthurbaking.com/pro/reference/bakers-percentage — تعريف النسب المخبزية (وزن الدقيق = 100%).
// - formulafactory.tools/cooking-calculators/bread-recipe-calculator/ — ترطيب ~60% ساندوتش، ~70% فنّي، 75-80%+ تشاباتا؛ ملح ~2% وخميرة فورية ~1%.
// - breadhydration.com/blog/bakers-percentage-complete-reference/ — قياس الوصفات وبناء معادلات من الصفر.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": أدخل رقمًا لا يقل عن صفر.");
  return n;
}
const r2 = (x) => Math.round(x * 100) / 100;

export function fromFlour({ flour, hydration = 70, salt = 2, yeast = 1, oil = 0, sugar = 0 }) {
  const F = num(flour, "وزن الدقيق");
  if (F === 0) throw new RangeError("وزن الدقيق: أكبر من صفر.");
  if (F > 20000) throw new RangeError("وزن الدقيق: حتى 20000 جرام.");
  const H = num(hydration, "الترطيب"), S = num(salt, "الملح"), Y = num(yeast, "الخميرة"), O = num(oil, "الزيت"), G = num(sugar, "السكر");
  if (H < 30 || H > 120) throw new RangeError("الترطيب: بين 30% و120%.");
  if (S > 5) throw new RangeError("الملح: حتى 5% (الملح الزائد يكبح الخميرة ويضر بالمذاق).");
  if (Y > 10) throw new RangeError("الخميرة: حتى 10%.");
  const waterG = r2(F * H / 100), saltG = r2(F * S / 100), yeastG = r2(F * Y / 100);
  const oilG = r2(F * O / 100), sugarG = r2(F * G / 100);
  const totalDough = r2(F + waterG + saltG + yeastG + oilG + sugarG);
  let advisory = null;
  if (H >= 75) advisory = "ترطيب 75%+ عجينة رطبة (تشاباتا/فوكاتشيا) صعبة على المبتدئين — ابدأ بيدين مبللتين ومطّات، أو اخفض الترطيب.";
  if (S > 2.5) advisory = (advisory ? advisory + " " : "") + "الملح فوق 2.5% يكبح الخميرة — قلّله إن كان الخمير بطيئًا.";
  return { flour: r2(F), water: waterG, salt: saltG, yeast: yeastG, oil: oilG, sugar: sugarG, totalDough, advisory };
}

export function toPercents({ flour, water = 0, salt = 0, yeast = 0, oil = 0, sugar = 0 }) {
  const F = num(flour, "وزن الدقيق");
  if (F === 0) throw new RangeError("وزن الدقيق: أكبر من صفر.");
  return {
    hydration: r2(num(water, "الماء") / F * 100),
    saltPct: r2(num(salt, "الملح") / F * 100),
    yeastPct: r2(num(yeast, "الخميرة") / F * 100),
    oilPct: r2(num(oil, "الزيت") / F * 100),
    sugarPct: r2(num(sugar, "السكر") / F * 100)
  };
}

export function flourForTarget({ targetTotal, hydration = 70, salt = 2, yeast = 1, oil = 0, sugar = 0 }) {
  const T = num(targetTotal, "وزن العجينة المطلوب");
  if (T === 0) throw new RangeError("وزن العجينة: أكبر من صفر.");
  const p = (num(hydration, "الترطيب") + num(salt, "الملح") + num(yeast, "الخميرة") + num(oil, "الزيت") + num(sugar, "السكر")) / 100;
  if (p <= 0) throw new RangeError("النسب: مجموعها يجب أن يكون أكبر من صفر.");
  return r2(T / (1 + p));
}
