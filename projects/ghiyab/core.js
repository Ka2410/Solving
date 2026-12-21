// غَياب — كم غيابًا مسموحًا؟ حساب حد الحضور وقرار الحرمان قبل فوات الأوان.
// القاعدة الشائعة في لوائح الجامعات العربية: حضور 75٪ على الأقل وإلا الحرم من الامتحان النهائي:
// - جامعة الملك سعود (dar.ksu.edu.sa/en/node/397) — الحرمان إذا قلّ الحضور عن 75٪ (اطلاع 2026-12-21).
// - جامعة الملك فيصل (kfu.edu.sa) — المادة التاسعة: النسبة التي يحددها مجلس الجامعة على ألا تقل عن 75٪ (اطلاع 2026-12-21).
// - varnda.com/eg/attendance-percentage-calculator-egypt — الشائع في لوائح الجامعات المصرية 75٪، وقانون التعليم 85٪ للثانوية (اطلاع 2026-12-21).
// لائحة كليتك هي المرجع النهائي؛ النسبة هنا قابلة للتعديل (75 أو 85 أو غيرها).

function intOf(v, label, min, max) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(label + ": قيمة بين " + min + " و" + max + ".");
  return n;
}

export function absence({ totalSessions, attended, remaining = 0, minPct = 75 }) {
  const total = intOf(totalSessions, "إجمالي الحصص", 1, 1000);
  const rem = intOf(remaining, "الحصص المتبقية", 0, total);
  const att = intOf(attended, "الحصص التي حضرتها", 0, total - rem);
  const min = Number(minPct);
  if (!Number.isFinite(min) || min < 1 || min > 99) throw new RangeError("نسبة الحضور المطلوبة: بين 1 و99.");
  const held = total - rem;
  const absentNow = held - att;
  const currentPct = Math.round((att / held) * 10000) / 100;
  const allowedAbsences = Math.floor((total * (100 - min)) / 100);
  const stillMissable = Math.max(0, allowedAbsences - absentNow);
  const verdict = currentPct < min ? "danger" : rem <= stillMissable ? "safe" : "must-attend";
  const mustAttend = verdict === "must-attend" ? rem - stillMissable : 0;
  return { held, absentNow, currentPct, allowedAbsences, stillMissable, verdict, mustAttend, remaining: rem };
}

export function messageFor(r) {
  if (r.verdict === "danger") return "تحت الخطر الآن: حضورك " + r.currentPct + "٪ وأقل من المطلوب. راجع لائحة كليتك فورًا.";
  if (r.verdict === "safe") return "آمن: يمكنك تغييب " + r.stillMissable + " حصة من المتبقي دون تجاوز حد الغياب.";
  return "احذر: أحضر " + r.mustAttend + " حصة من الـ" + r.remaining + " المتبقية على الأقل حتى لا تتجاوز حد الغياب.";
}
