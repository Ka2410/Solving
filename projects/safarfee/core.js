// سفرفي — مقارنة تكلفة الدفع/السحب بالخارج بين «عملة المكان» وDCC، بلا أي إرسال.
// المراجع (اطلعت عليها 2026-12-22):
// - Visa: "What is Dynamic Currency Conversion?" — DCC يضيف سعر صرف وهامشًا إضافيًا عند اختيار عملتك.
// - Mastercard DCC Guide (2025): نفس الوصف وقواعد الإفصاح للتجار.
// - لائحة الاتحاد الأوروبي (EU) 2019/518 (EUR-Lex): تلتزم أجهزة الدفع بعرض الخيارين بوضوح؛ الفروقات تصل غالبًا 3-12%.
// الأداة تقارن الفروقات النسبية (%) فقط ولا تجلب أسعار صرف؛ النسبة الافتراضية للرسوم الأجنبية قابلة للتعديل.

export function compareCosts({ amount, foreignFeePct, dccPct, fixedFee }) {
  const a = Number(amount), f = Number(foreignFeePct), d = Number(dccPct), fx = Number(fixedFee) || 0;
  if (!(a > 0)) throw new RangeError('المبلغ يجب أن يكون أكبر من صفر');
  if (f < 0 || d < 0 || fx < 0) throw new RangeError('النسب والرسوم لا يمكن أن تكون سالبة');
  const local = a * (1 + f / 100) + fx;
  const dcc = a * (1 + d / 100) + fx;
  return {
    local: round2(local),
    dcc: round2(dcc),
    extraDcc: round2(dcc - local),
    declineDcc: d >= f
  };
}

export function dccBreakEven({ amount, foreignFeePct, fixedFee }) {
  const a = Number(amount), f = Number(foreignFeePct), fx = Number(fixedFee) || 0;
  if (!(a > 0)) throw new RangeError('المبلغ يجب أن يكون أكبر من صفر');
  if (f < 0 || fx < 0) throw new RangeError('النسب والرسوم لا يمكن أن تكون سالبة');
  return round2(f + (fx / a) * 100);
}

export function effectivePct({ amount, foreignFeePct, fixedFee }) {
  const a = Number(amount), f = Number(foreignFeePct), fx = Number(fixedFee) || 0;
  if (!(a > 0)) throw new RangeError('المبلغ يجب أن يكون أكبر من صفر');
  return round2(f + (fx / a) * 100);
}

function round2(x) { return Math.round(x * 100) / 100; }
