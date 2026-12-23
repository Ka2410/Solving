// سبرنت — السعة الحقيقية للفريق بالساعات قبل التزام السبرنت.
// المعادلة (أدلة التخطيط الرشيقة): السعة = الأعضاء × (أيام السبرنت − أيام الغياب) × ساعات اليوم × معامل التركيز − ساعات الاجتماعات الدورية لكل عضو.
// معامل التركيز الافتراضي المتحفظ 70%؛ الفرق المضطربة أو مع الدعم الفني تخطط أقل من ذلك.
// المصادر (اطلعت عليها 2026-12-23):
// - teamwork.com/blog/agile-capacity-planning — السعة = الناس × الساعات المتاحة ناقصًا الإجازات والاجتماعات مع معامل تركيز.
// - tempo.io/blog/how-to-calculate-sprint-capacity — الفرق المضطربة أو مع on-call تخطط بمعامل أكثر تحفظًا؛ اجتماعات السبرنت تُخصم.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": أدخل رقمًا لا يقل عن صفر.");
  return n;
}

export function sprintCapacity({ members, sprintDays = 10, hoursDay = 8, ptoDays = 0, ceremoniesHours = 0, focusPct = 70 }) {
  const M = num(members, "عدد الأعضاء");
  const D = num(sprintDays, "أيام السبرنت"), H = num(hoursDay, "ساعات اليوم");
  const P = num(ptoDays, "أيام الغياب لكل عضو"), C = num(ceremoniesHours, "ساعات الاجتماعات لكل عضو");
  const F = num(focusPct, "معامل التركيز");
  if (!Number.isInteger(M) || M < 1 || M > 500) throw new RangeError("عدد الأعضاء: عدد صحيح من 1 إلى 500.");
  if (!Number.isInteger(D) || D < 1 || D > 30) throw new RangeError("أيام السبرنت: عدد صحيح من 1 إلى 30.");
  if (H <= 0 || H > 16) throw new RangeError("ساعات اليوم: بين 1 و16.");
  if (P > D) throw new RangeError("أيام الغياب: لا تتجاوز أيام السبرنت.");
  if (C > D * H) throw new RangeError("ساعات الاجتماعات: لا تتجاوز ساعات السبرنت لليوم الواحد.");
  if (F <= 0 || F > 100) throw new RangeError("معامل التركيز: بين 1% و100%.");
  const workDays = Math.max(0, D - P);
  const rawHours = M * workDays * H;
  const ceremoniesTotal = M * C;
  const hours = Math.max(0, Math.round(rawHours * (F / 100) - ceremoniesTotal));
  const perMember = M > 0 ? Math.round((hours / M) * 10) / 10 : 0;
  let advisory = null;
  if (F > 85) advisory = "معامل تركيز أعلى من 85% غير واقعي لمعظم الفرق (المصدر: Tempo) — الفرق المضطربة أو مع الدعم الفني تخطط أقل.";
  if (hours === 0) advisory = (advisory ? advisory + " " : "") + "لا سعة متبقية: الغياب والاجتماعات أكملت السبرنت.";
  return { hours, perMember, rawHours, ceremoniesTotal, workDaysPerMember: workDays, advisory };
}
