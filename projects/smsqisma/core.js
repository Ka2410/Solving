// رسّمي — تقسيم الرسائل النصية إلى مقاطع الفوترة (GSM-7 / UCS-2).
// المعايير: GSM 03.38 (160 حرفًا للرسالة الواحدة / 153 للمقطع بعد رأس التجميع) و3GPP TS 23.040 (70 حرفًا UCS-2 / 67 للمقطع).
// المصادر (اطلعت عليها 2026-12-20): twilio.com/docs/glossary/what-sms-character-limit و arkesel.com/sms-length-and-unicode/ (نقل أرقام TS 23.040 البنديّة 153 و67).

export const GSM7_BASIC = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
export const GSM7_EXTENSION = "^{}\\[~]|€";
export const LIMITS = { gsmSingle: 160, gsmSegment: 153, ucsSingle: 70, ucsSegment: 67 };

export function encodingFor(text) {
  for (const ch of text) {
    if (GSM7_BASIC.includes(ch)) continue;
    if (GSM7_EXTENSION.includes(ch)) continue;
    return "UCS-2";
  }
  return "GSM-7";
}

export function gsmUnits(text) {
  let units = 0;
  for (const ch of text) units += GSM7_EXTENSION.includes(ch) ? 2 : 1;
  return units;
}

export function analyzeSms(raw) {
  const text = String(raw ?? "");
  if (text.length === 0) throw new RangeError("الرسالة فارغة.");
  const encoding = encodingFor(text);
  if (encoding === "GSM-7") {
    const units = gsmUnits(text);
    const per = units <= LIMITS.gsmSingle ? LIMITS.gsmSingle : LIMITS.gsmSegment;
    return { encoding, units, perSegment: per, segments: Math.max(1, Math.ceil(units / per)) };
  }
  const units = text.length; // وحدات UTF-16: الرموز خارج اللغة الأساسية تُحسب كما تُحسب في UCS-2 عمليًا
  const per = units <= LIMITS.ucsSingle ? LIMITS.ucsSingle : LIMITS.ucsSegment;
  return { encoding, units, perSegment: per, segments: Math.max(1, Math.ceil(units / per)) };
}

export function costEstimate(raw, pricePerSegment) {
  const p = Number(pricePerSegment);
  if (!Number.isFinite(p) || p < 0) throw new RangeError("سعر المقطع: رقم غير سالب.");
  const r = analyzeSms(raw);
  return { ...r, cost: r.segments * p };
}

// أطول بادئة تبقى ضمن مقطع واحد (مفيدة لقصّ الإعلانات)
export function singleSegmentBudget(text) {
  const encoding = encodingFor(text);
  if (encoding === "GSM-7") {
    const ext = [...text].filter((ch) => GSM7_EXTENSION.includes(ch)).length;
    return LIMITS.gsmSingle - ext; // كل حرف ممتد يستهلك وحدتين
  }
  return LIMITS.ucsSingle;
}
