// بلاط — كم صندوق بلاط تحتاج؟ من مساحة الأرضية وحجم البلاطة ونسبة الهدر.
// المعادلة: عدد القطع = المساحة ÷ مساحة البلاطة، ثم نسبة هدر توصي بها أدلة التبليط:
// - تثبيت مستقيم: 10% — قطع قُطرية: 15% — مبتدئ أو مساحات كثيرة القص (حمامات ونيشات): 15-20%.
// المصادر (اطلعت عليها 2026-12-23):
// - tilecalculator.us/blog/how-much-extra-tile-should-you-buy — 10% مستقيم، 15% قطري، 15-20% للمبتدئين.
// - diycalclab.com/guides/tile-waste-factor-explained/ (منشور 2026-10-18، محدث 2026-11-09) — نسبة الفائض لكل نمط.
// - tileprocalculator.com/guides/tile-waste-calculator — مدى 10-20% وصندوق إضافي لأضرار النقل.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": أدخل رقمًا لا يقل عن صفر.");
  return n;
}
const ceil1 = (x) => Math.ceil(x * 1e-9) // حماية من أخطاء الفاصلة العائمة عند الأعداد الكاملة

export function tileNeeds({ roomW, roomL, tileWcm, tileLcm, wastePct = 10, perBox = 0, pricePerBox = 0 }) {
  const w = num(roomW, "عرض الأرضية"), l = num(roomL, "طول الأرضية");
  const tw = num(tileWcm, "عرض البلاطة"), tl = num(tileLcm, "طول البلاطة");
  const waste = num(wastePct, "نسبة الهدر"), box = num(perBox, "قطع الصندوق"), price = num(pricePerBox, "سعر الصندوق");
  if (w === 0 || l === 0) throw new RangeError("أبعاد الأرضية: لا تكون صفرًا.");
  if (tw === 0 || tl === 0) throw new RangeError("أبعاد البلاطة: لا تكون صفرًا.");
  if (w > 10000 || l > 10000) throw new RangeError("أبعاد الأرضية: حتى 10000 متر.");
  if (tw > 500 || tl > 500) throw new RangeError("أبعاد البلاطة: حتى 500 سم.");
  if (waste > 100) throw new RangeError("نسبة الهدر: حتى 100%.");
  if (box < 0 || !Number.isInteger(box)) throw new RangeError("قطع الصندوق: عدد صحيح لا يقل عن صفر.");
  if (price < 0) throw new RangeError("سعر الصندوق: رقم لا يقل عن صفر.");
  const area = w * l;
  const tileArea = (tw / 100) * (tl / 100);
  const piecesExact = area / tileArea;
  const pieces = Math.ceil(piecesExact * (1 + waste / 100) - 1e-9);
  let boxes = null, cost = null;
  if (box > 0) {
    boxes = Math.ceil(pieces / box - 1e-9);
    if (price > 0) cost = Math.round(boxes * price * 100) / 100;
  }
  let advisory = null;
  if (waste < 10) advisory = "أدلة التبليط توصي بـ 10% على الأقل للتثبيت المستقيم و15% للقطع القُطري و15-20% للمبتدئ أو المساحات كثيرة القص.";
  if (waste > 25) advisory = "نسبة هدر أعلى من 25% غير معتادة؛ تأكد من النمط (النقلات المعقدة تحتاج أكثر) والقياسات.";
  return { area: Math.round(area * 100) / 100, tileArea: Math.round(tileArea * 1e4) / 1e4, piecesExact: Math.round(piecesExact * 100) / 100, pieces, boxes, cost, advisory };
}
