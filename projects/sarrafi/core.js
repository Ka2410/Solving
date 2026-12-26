// صرّافي (Sarrafi) — كلفة تحويل العملة قبل الموافقة
// الخلفية: تحويل العملة الديناميكي (DCC) عند نقاط البيع وأجهزة الصراف يعرض عليك الدفع بعملتك بهامش إضافي؛
// دراسة أكاديمية 2023 وقياسات جمعيات المستهلكين وثّقت هوامش تقارب 7.6% فوق سعر الشبكة (اطلاع 2026-12-26)
function validatePositive(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ' يجب أن يكون رقمًا أكبر من صفر');
  return n;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function dccCheck({ localAmount, offeredHome, marketRate }) {
  const local = validatePositive(localAmount, 'المبلغ بالعملة المحلية');
  const offered = validatePositive(offeredHome, 'المبلغ المعروض بعملتك');
  const rate = validatePositive(marketRate, 'سعر الصرف المرجعي');
  const fairHome = round2(local * rate);
  const extraCost = round2(offered - fairHome);
  const markupPct = round2(((offered - fairHome) / fairHome) * 100);
  const effectiveRate = round2(offered / local);
  const accept = markupPct <= 0.5;
  return {
    fairHome, extraCost, markupPct, effectiveRate,
    verdict: accept ? 'accept' : 'refuse',
    headline: accept
      ? 'الهامش ' + markupPct + '% — مقبول، يمكنك الموافقة على الدفع بعملتك'
      : 'الهامش ' + markupPct + '% — ارفض الدفع بعملتك واطلب الخصم بالعملة المحلية، ستوفر ' + extraCost,
  };
}

function cashConvert({ amount, pctFee, flatFee }) {
  const amt = validatePositive(amount, 'المبلغ');
  const pct = Number(pctFee);
  const flat = Number(flatFee) || 0;
  if (!Number.isFinite(pct) || pct < 0 || pct > 50) throw new RangeError('نسبة العمولة بين 0 و50');
  if (!Number.isFinite(flat) || flat < 0) throw new RangeError('الرسوم الثابتة غير صالحة');
  const totalFee = round2(amt * (pct / 100) + flat);
  const net = round2(amt - totalFee);
  const costPct = round2((totalFee / amt) * 100);
  return { totalFee, net, costPct };
}

function rankQuotes(quotes) {
  if (!Array.isArray(quotes) || quotes.length < 1) throw new RangeError('أدخل عرضًا واحدًا على الأقل');
  const scored = quotes.map((q) => ({ name: String(q.name || 'عرض'), costPct: cashConvert(q).costPct }));
  scored.sort((a, b) => a.costPct - b.costPct);
  return scored;
}

export { dccCheck, cashConvert, rankQuotes, round2 };
