// آيبان — فحص صحة IBAN (ISO 13616 / ISO 7064 mod-97) مع تفكيك البنية المصرية.
// فحص الأرقام فقط (البنية والمجموع الاختباري): لا يتحقق من وجود الحساب أو صحة اسم المستفيد.

export const COUNTRY_LENGTHS = Object.freeze({
  EG: 29, SA: 24, AE: 23, JO: 30, KW: 30, QA: 29, OM: 23, BH: 22,
  LB: 28, SY: 27, IQ: 23, YE: 30, SD: 18, LY: 25, TN: 24, DZ: 24, MA: 28, MR: 27,
  TR: 26, GB: 22, IE: 22, FR: 27, DE: 22, ES: 24, IT: 27, NL: 18, BE: 16,
  CH: 21, AT: 20, SE: 24, NO: 15, DK: 18, FI: 18, PL: 28, PT: 25, GR: 27,
  PK: 24, IN: 18, BD: 26, LK: 16, MY: 14, ID: 19, IL: 23,
});

// رموز بنوك مصرية شائعة داخل الـ IBAN (قائمة جزئية؛ المصدر: ibanchecker.cash، تحديث يونيو 2026).
export const EG_BANKS = Object.freeze({
  "0019": "البنك الأهلي المصري (NBE)",
  "0002": "بنك مصر",
  "0007": "بنك القاهرة",
  "0010": "البنك التجاري الدولي (CIB)",
  "0009": "بنك قطر الوطني الأهلي (QNB Al Ahli)",
});

export const EG_EXAMPLE = "EG380019000500000000263180002";

const AR_DIGITS = /[٠-٩]/g;
const FAR_DIGITS = /[۰-۹]/g;

export function normalizeIban(input) {
  return String(input ?? "")
    .replace(AR_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(FAR_DIGITS, (d) => String(d.charCodeAt(0) - 0x06f0))
    .toUpperCase()
    .replace(/[\s\-_.]/g, "");
}

// المجموع الاختباري ISO 7064: أعد ترتيب أول 4 محارف إلى النهاية، حوّل الحروف (A=10..)، ثم mod 97 = 1.
export function mod97(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const digits = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  if (!/^\d+$/.test(digits)) return -1;
  let rem = 0n;
  for (let i = 0; i < digits.length; i += 9) {
    rem = BigInt(String(rem) + digits.slice(i, i + 9)) % 97n;
  }
  return Number(rem);
}

export function checkIban(input) {
  const iban = normalizeIban(input);
  const errors = [];
  if (!/^[A-Z]{2}/.test(iban)) errors.push("يجب أن يبدأ الـ IBAN برمز دولة من حرفين لاتينيين.");
  const country = iban.slice(0, 2);
  const expected = COUNTRY_LENGTHS[country];
  if (expected === undefined && iban.length >= 2) {
    errors.push("رمز الدولة «" + country + "» غير موجود في القائمة المدعومة محليًا — لا نستطيع التحقق من طوله.");
  }
  if (!/^[A-Z0-9]+$/.test(iban)) errors.push("الـ IBAN يحتوي محارف غير صالحة (الأحرف اللاتينية والأرقام فقط).");
  if (expected !== undefined && iban.length !== expected) {
    errors.push(`طول IBAN ${country} يجب أن يكون ${expected} محرفًا، والمُدخل ${iban.length}.`);
  }
  if (errors.length === 0 && mod97(iban) !== 1) {
    errors.push("المجموع الاختباري (mod-97) غير مطابق — في الغالب خطأ إدخال أو نقص رقم.");
  }
  const valid = errors.length === 0;
  const result = { valid, iban, pretty: formatIban(iban), country, errors };
  if (valid && country === "EG") result.egypt = egyptBreakdown(iban);
  return result;
}

export function formatIban(iban) {
  if (!/^[A-Z0-9]+$/.test(iban)) return iban;
  return iban.replace(/(.{4})/g, "$1 ").trim();
}

export function egyptBreakdown(iban) {
  if (!/^EG\d{27}$/.test(iban)) return null;
  const bankCode = iban.slice(4, 8);
  const branchCode = iban.slice(8, 12);
  const account = iban.slice(12);
  return {
    bankCode,
    bankName: EG_BANKS[bankCode] ?? null,
    branchCode,
    account,
  };
}
