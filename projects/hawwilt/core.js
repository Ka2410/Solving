// حوّلت (Hawwilt) — الكلفة الحقيقية الكلية لتحويل مالي
// المرجع: Remittance Prices Worldwide — المتوسط العالمي 6.62% (الربع الثالث 2024)، البنوك 14.55%، مستهدف SDG 10.c وG20: 3% (اطلاع 2026-12-26)
const AVG_GLOBAL_PCT = 6.62;
const TARGET_PCT = 3;
const BANKS_AVG_PCT = 14.55;

function validatePositive(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ' يجب أن يكون رقمًا أكبر من صفر');
  return n;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function transferCost({ sentAmount, flatFee, pctFeePct, appliedRate, midRate }) {
  const sent = validatePositive(sentAmount, 'المبلغ المُرسَل');
  const flat = Number(flatFee) || 0;
  const pct = Number(pctFeePct) || 0;
  if (!Number.isFinite(flat) || flat < 0) throw new RangeError('الرسوم الثابتة غير صالحة');
  if (!Number.isFinite(pct) || pct < 0 || pct > 50) throw new RangeError('العمولة النسبية بين 0 و50');
  const applied = validatePositive(appliedRate, 'سعر التحويل المطبَّق');
  const mid = validatePositive(midRate, 'سعر الصرف المرجعي (الوسط)');
  const afterFlat = sent - flat;
  if (afterFlat <= 0) throw new RangeError('الرسوم الثابتة تلتهم المبلغ كله');
  const net = afterFlat * (1 - pct / 100);
  const received = round2(net * applied);
  const benchmark = round2(sent * mid);
  const costPct = round2(((benchmark - received) / benchmark) * 100);
  const verdict = costPct <= TARGET_PCT ? 'good' : costPct <= AVG_GLOBAL_PCT ? 'moderate' : 'high';
  const excessOverTarget = costPct > TARGET_PCT ? round2(benchmark * (costPct - TARGET_PCT) / 100) : 0;
  return {
    received, benchmark, costPct, verdict, excessOverTarget,
    headline: 'تكلفة التحويل الكلية ' + costPct + '% — يستلم المستفيد ' + received + ' من أصل ' + benchmark + ' عند السعر المرجعي',
  };
}

function benchmarkNote() {
  return 'المتوسط العالمي لإرسال 200 دولار كان ' + AVG_GLOBAL_PCT + '% في الربع الثالث 2024 (Remittance Prices Worldwide)، والبنوك الأغلى بمتوسط ' + BANKS_AVG_PCT + '%، والمستهدف الأممي/G20 هو ' + TARGET_PCT + '%.';
}

export { transferCost, benchmarkNote, AVG_GLOBAL_PCT, TARGET_PCT, BANKS_AVG_PCT };
