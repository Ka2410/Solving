// اجتماع — كلفة الاجتماع بالوقت والمال قبل أن تفتحه أو تجدوله.
// المعادلة الشائعة في حاسبات كلفة الاجتماعات: الكلفة = عدد الحضور × المدة/60 × متوسط الكلفة للساعة.
// الساعة من الراتب الشهري: الراتب × 12 ÷ 2080 (ساعات العمل السنوية القياسية 2080).
// المصادر (اطلعت عليها 2026-12-23):
// - flowtrace.co/collaboration-blog/50-meeting-statistics — 24 مليار ساعة تُهدر سنويًا في اجتماعات غير منتجة؛ 4 ساعات أسبوعيًا تحضيرًا.
// - speakwiseapp.com/blog/meeting-cost-statistics — الهدر تضاعف منذ 2019 إلى 5 ساعات أسبوعيًا لكل موظف = 260 ساعة سنويًا.
// - cbsnews.com (نقلًا عن MIT Sloan Management Review) — 70% من المديرين يرون الاجتماعات مكلفة وغير منتجة؛ ~18 ساعة أسبوعيًا في 17.7 اجتماعًا.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": أدخل رقمًا أكبر من صفر.");
  return n;
}
const r2 = (x) => Math.round(x * 100) / 100;

export function hourlyFromMonthly(monthly) {
  const M = num(monthly, "الراتب الشهري");
  return r2((M * 12) / 2080);
}

export function meetingCost({ attendees, minutes, hourly, weekly = 0 }) {
  const A = num(attendees, "عدد الحضور");
  const Mi = num(minutes, "مدة الاجتماع");
  const H = num(hourly, "الكلفة للساعة");
  const W = Number(weekly);
  if (!Number.isFinite(W) || W < 0 || !Number.isInteger(W)) throw new RangeError("الاجتماعات الأسبوعية: عدد صحيح لا يقل عن صفر.");
  if (A > 1000) throw new RangeError("عدد الحضور: حتى 1000.");
  if (Mi > 1440) throw new RangeError("المدة: حتى 1440 دقيقة.");
  const cost = r2(A * (Mi / 60) * H);
  const personHours = r2(A * (Mi / 60));
  const costYear = W > 0 ? r2(cost * W * 52) : null;
  let advisory = null;
  if (costYear !== null && costYear >= 100000) advisory = "هذا الاجتماع المتكرر يكلف ما يعادل راتب موظف أو أكثر سنويًا — يستحق سؤالًا: هل يمكن ملف مكتوب بدلًا منه؟";
  return { cost, personHours, costYear, advisory };
}
