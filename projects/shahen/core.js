// شحن — كم يستغرق شحن هاتفك؟ تقدير مبني على نموذج الشحن الحقيقي للبطاريات الليثية.
// الطاقة الكلية (واط/ساعة) = السعة (mAh÷1000) × الجهد الاسمي (3.85 فولت) ÷ الكفاءة.
// النموذج الموثق: تيار ثابت (CC) بالقدرة الكاملة حتى ~80%، ثم جهد ثابت (CV) يتباطأ فيه التيار — نمذج تقريبي بقدرة نصفية بعد 80%.
// المصادر (اطلعت عليها 2026-12-23):
// - battery.mba/resources/lithium-ion-charge (2026) — تيار ثابت من ~10% إلى ~80% ثم جهد ثابت بتناقص التيار.
// - descentanalysis.org/articles/lithium-battery-charging-cc-cv — نهاية مرحلة التيار الثابت عند ~80% من الشحن.
// - herewinpower.com/blog/lithium-battery-pack-charging-current-charging-time — المعادلة حد أدنى لمرحلة CC مع بدل تباطؤ لمرحلة CV.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new RangeError(label + ": أدخل رقمًا صحيحًا.");
  return n;
}
const r1 = (x) => Math.round(x * 10) / 10;

export function chargeTime({ mah, volts = 3.85, watts, efficiency = 85, from = 10, to = 100 }) {
  const C = num(mah, "سعة البطارية"), V = num(volts, "الجهد الاسمي"), W = num(watts, "قدرة الشاحن");
  const E = num(efficiency, "الكفاءة"), F = num(from, "الشحن الحالي"), T = num(to, "الشحن المستهدف");
  if (C < 500 || C > 30000) throw new RangeError("سعة البطارية: بين 500 و30000 مللي أمبير/ساعة.");
  if (V < 3 || V > 5) throw new RangeError("الجهد الاسمي: بين 3 و5 فولت (خلية هاتف نموذجيًا 3.85).");
  if (W < 1 || W > 240) throw new RangeError("قدرة الشاحن: بين 1 و240 واط.");
  if (E < 40 || E > 100) throw new RangeError("الكفاءة: بين 40% و100%.");
  if (F < 0 || F > 95) throw new RangeError("الشحن الحالي: بين 0% و95%.");
  if (T < F + 5 || T > 100) throw new RangeError("الشحن المستهدف: أعلى من الحالي بـ5% على الأقل وحتى 100%.");
  const p = W * E / 100;
  const whFull = (C / 1000) * V;
  const ccFrac = Math.max(0, Math.min(T, 80) - F) / 100;
  const cvFrac = Math.max(0, T - Math.max(F, 80)) / 100;
  const ccMinutes = r1((whFull * ccFrac / p) * 60);
  const cvMinutes = r1((whFull * cvFrac / (p * 0.5)) * 60);
  const minutes = r1(ccMinutes + cvMinutes);
  let advisory = null;
  if (W > 45) advisory = "كثير من الهواتف تحدّ من قدرة الشحن الفعلية دون قدرة الشاحن الأقصى — النتيجة سقف تقريبي وقد يكون الزمن الفعلي أطول.";
  if (T - F > 90) advisory = (advisory ? advisory + " " : "") + "الشحن من الصفر إلى 100% بطيء في آخر 20% — إن كنت مستعجلًا فالأداء الفعلي يتحقق عند 80%.";
  return { whNeeded: r1(whFull * (ccFrac + cvFrac)), ccMinutes, cvMinutes, minutes, advisory };
}
