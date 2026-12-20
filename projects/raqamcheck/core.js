// رقَمك — تدقيق وتنسيق أرقام الهواتف المصرية محليًا.
// خطة الترقيم: خطاب ITU الصادر عن NTRA (Operational Bulletin، مصر رمز +20) ومواصفات الموبايل 010/011/012/015.
// المصادر (اطلعت عليها 2026-12-20):
// - itu.int/dms_pub/itu-t/oth/02/02/T020200003E0004PDFE.pdf (خطة الترقيم الوطنية من NTRA).
// - esimegypte.com: 010 فودافون، 011 e& (إتصالات سابقًا)، 012 أورنج، 015 WE + ملاحظة نقل الملكية.
// ملاحظة: نقل الملكية بين الشبكات يعني أن البادئة مؤشر أولي وليست ضمانًا.

export const MOBILE_PREFIXES = {
  "010": "فودافون مصر",
  "011": "e& مصر (إتصالات سابقًا)",
  "012": "أورنج مصر",
  "015": "WE (المصرية للاتصالات)"
};

export const LANDLINE_AREAS = { "02": "القاهرة الكبرى", "03": "الإسكندرية" };

export function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function normalizePhone(raw) {
  let s = toLatinDigits(raw).replace(/[\s\-().]/g, "");
  let intl = false;
  if (s.startsWith("+20")) { intl = true; s = s.slice(3); }
  else if (s.startsWith("0020")) { intl = true; s = s.slice(4); }
  else if (s.length >= 12 && s.startsWith("20")) { intl = true; s = s.slice(2); }
  if (!/^[0-9]+$/.test(s)) throw new RangeError("أدخل أرقامًا فقط (مع +20 الدولي إن أردت).");
  if (intl) {
    if (s.length === 10 && ["10", "11", "12", "15"].includes(s.slice(0, 2))) s = "0" + s;
    else if (s.length === 9 && (s[0] === "2" || s[0] === "3")) s = "0" + s;
  }
  return s;
}

export function checkPhone(raw) {
  const s = normalizePhone(raw);
  if (s.length === 11 && s.startsWith("0")) {
    const p = s.slice(0, 3);
    if (!Object.prototype.hasOwnProperty.call(MOBILE_PREFIXES, p)) {
      return { valid: false, reason: "بادئة الموبايل غير معروفة؛ البادئات الصحيحة: 010 و011 و012 و015." };
    }
    return {
      valid: true, type: "mobile", operator: MOBILE_PREFIXES[p],
      local: s, e164: "+20" + s.slice(1),
      note: "البادئة مؤشر أولي: نقل الملكية بين الشبكات متاح من NTRA."
    };
  }
  if (s.length === 10 && (s.startsWith("02") || s.startsWith("03"))) {
    const area = LANDLINE_AREAS[s.slice(0, 2)];
    return { valid: true, type: "landline", area, local: s, e164: "+20" + s.slice(1) };
  }
  return {
    valid: false,
    reason: "الصيغة غير صحيحة: موبايل 11 رقمًا يبدأ بـ01، أو أرضي القاهرة/الإسكندرية 10 أرقام يبدأ بـ02 أو 03."
  };
}

export function formatGroups(s) {
  if (s.length === 11) return s.slice(0, 3) + " " + s.slice(3, 7) + " " + s.slice(7);
  if (s.length === 10) return s.slice(0, 2) + " " + s.slice(2, 6) + " " + s.slice(6);
  return s;
}
