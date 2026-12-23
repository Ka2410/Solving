// هامش — الفرق بين هامش الربح والتوصيف (markup) وسعر الهامش المستهدف.
// الهامش = (السعر−التكلفة)÷السعر؛ التوصيف = (السعر−التكلفة)÷التكلفة؛ سعر الهامش المستهدف = التكلفة÷(1−الهامش).
// الخلط بينهما خطأ تسعير موثق: توصيف 40% على تكلفة 60 يعطي سعر 84 بهامش فعلي 28.6% لا 40%.
// المصادر (اطلعت عليها 2026-12-23):
// - shopify.com/blog/markup-vs-margin-whats-the-difference (2026) — مثال 60→84 بهامش فعلي 28.6%.
// - inflowinventory.com/blog/calculate-margin-vs-markup/ — سعر الهامش المستهدف = التكلفة÷(1−الهامش): تكلفة 70 بهامش 30% = 100.
// - accountingtools.com/articles/what-is-the-difference-between-margin-and-markup.html — التوصيف لتحديد الأسعار من التكلفة، والهامش لقياس الربحية النهائية.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": أدخل رقمًا أكبر من صفر.");
  return n;
}
const r2 = (x) => Math.round(x * 100) / 100;

export function fromPrice({ cost, price }) {
  const C = num(cost, "التكلفة"), P = num(price, "السعر");
  const profit = P - C;
  if (profit < 0) throw new RangeError("السعر: لا يكون أقل من التكلفة (خسارة، وهذا قرار آخر).");
  return { profit: r2(profit), marginPct: r2(profit / P * 100), markupPct: r2(profit / C * 100) };
}

export function priceForMargin({ cost, marginPct }) {
  const C = num(cost, "التكلفة"), M = num(marginPct, "الهامش المستهدف");
  if (M <= 0 || M >= 100) throw new RangeError("الهامش المستهدف: بين 0% و100% حصريًا (الهامش لا يبلغ 100% أبدًا).");
  const price = r2(C / (1 - M / 100));
  return { price, profit: r2(price - C) };
}

export function priceForMarkup({ cost, markupPct }) {
  const C = num(cost, "التكلفة"), K = num(markupPct, "التوصيف المستهدف");
  const price = r2(C * (1 + K / 100));
  const marginPct = r2((price - C) / price * 100);
  let advisory = "انتبه: توصيف " + K + "٪ ليس هامش " + K + "٪ — الهامش الفعلي عند هذا السعر " + marginPct + "٪.";
  return { price, marginPct, advisory };
}
