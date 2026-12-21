// شَنطة — هل حقيبة المدرسة فوق الحد الآمن؟ نسبة وزن الحقيبة إلى وزن الطفل.
// المرجع (اطلعت عليه 2026-12-21):
// - AAP Grand Rounds (publications.aap.org) — دراسة 531 طالبًا: من يشكون ألمًا متوسط نسبة وزن حقيبتهم 11.4٪،
//   والخلاصة المنشورة: ألا يتجاوز وزن الحقيبة 10٪ من وزن الجسم لكل الأعمار.
// - مستشفى Children's Hospital Los Angeles (chla.org) — توصية الأكاديمية الأمريكية لطب الأطفال: 10-15٪ كحد أقصى.
// هذا إرشاد وقائي معروف وليس تشخيصًا طبيًا؛ مع شكوى ألم راجع الطبيب.

function pos(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": رقم موجب.");
  return n;
}

export function bagCheck({ childKg, bagKg, maxPct = 10, warnPct = 15 }) {
  const c = pos(childKg, "وزن الطفل"), b = pos(bagKg, "وزن الحقيبة");
  const mx = pos(maxPct, "الحد الآمن ٪"), wn = pos(warnPct, "حد التنبيه ٪");
  if (wn < mx) throw new RangeError("حد التنبيه يجب ألا يقل عن الحد الآمن.");
  const ratioPct = Math.round((b / c) * 1000) / 10;
  const verdict = ratioPct <= mx ? "safe" : ratioPct <= wn ? "warn" : "over";
  return { ratioPct, limitKg: Math.round(((c * mx) / 100) * 100) / 100, warnKg: Math.round(((c * wn) / 100) * 100) / 100, verdict };
}

export function messageFor(r) {
  if (r.verdict === "safe") return "ضمن الحد الآمن: النسبة " + r.ratioPct + "٪ والحد الموصى به " + r.limitKg + " كجم.";
  if (r.verdict === "warn") return "في المنطقة الحدية (" + r.ratioPct + "٪): خفّف الحقيبة إن أمكن؛ الحد الموصى به " + r.limitKg + " كجم.";
  return "فوق التوصية (" + r.ratioPct + "٪): وزّع الحمل أو استخدم حقيبة بعجلات، وراقب أي شكوى ألم.";
}
