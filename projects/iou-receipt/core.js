export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/٬/g, ",");
}

export function parseAmountPiastres(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e9) throw new RangeError("Amount must be finite and non-negative.");
    return Math.round((value + Number.EPSILON) * 100);
  }
  let raw = normalizeDigits(value).trim().replace(/\s+/g, "").replace(/(?:جنيه(?:مصري)?|EGP|LE)/gi, "");
  if (!raw) throw new TypeError("Amount must not be empty.");
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
  else if (raw.includes(",")) raw = raw.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new TypeError("Amount must be a non-negative number with up to two decimals.");
  const [whole, fraction = ""] = raw.split(".");
  return Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
}

const ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const TEENS = ["عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
const TENS = ["", "عشرة", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
const HUNDREDS = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];

function threeDigitsToWords(number) {
  const parts = [];
  const hundreds = Math.floor(number / 100);
  const remainder = number % 100;
  if (hundreds) parts.push(HUNDREDS[hundreds]);
  if (remainder >= 10 && remainder < 20) {
    parts.push(TEENS[remainder - 10]);
  } else {
    const ten = Math.floor(remainder / 10);
    const one = remainder % 10;
    if (one && ten) parts.push(`${ONES[one]} و${TENS[ten]}`);
    else if (ten) parts.push(TENS[ten]);
    else if (one) parts.push(ONES[one]);
  }
  return parts.join(" و");
}

function groupToWords(number, forms) {
  if (number === 0) return "";
  if (number === 1) return forms.one;
  if (number === 2) return forms.two;
  if (number <= 10) return `${threeDigitsToWords(number)} ${forms.plural}`;
  return `${threeDigitsToWords(number)} ${forms.singular}`;
}

export function tafqeetPiastres(piastres) {
  if (!Number.isInteger(piastres) || piastres < 0 || piastres > 99999999999) {
    throw new RangeError("Piastres must be an integer between 0 and 99999999999.");
  }
  if (piastres === 0) return "صفر جنيه مصري";
  const pounds = Math.floor(piastres / 100);
  const remainder = piastres % 100;
  const groups = [];
  const billions = Math.floor(pounds / 1_000_000_000);
  const millions = Math.floor((pounds % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((pounds % 1_000_000) / 1000);
  const units = pounds % 1000;
  if (billions) groups.push(groupToWords(billions, { one: "مليار", two: "ملياران", singular: "مليار", plural: "مليارات" }));
  if (millions) groups.push(groupToWords(millions, { one: "مليون", two: "مليونان", singular: "مليون", plural: "ملايين" }));
  if (thousands) groups.push(groupToWords(thousands, { one: "ألف", two: "ألفان", singular: "ألف", plural: "آلاف" }));
  if (units && pounds !== 1 && pounds !== 2) groups.push(threeDigitsToWords(units));
  let text = groups.filter(Boolean).join(" و");
  if (pounds === 1) text = text ? `${text} وجنيه واحد` : "جنيه واحد";
  else if (pounds === 2) text = text ? `${text} وجنيهان` : "جنيهان";
  else text = text ? `${text} جنيه مصري` : "جنيه مصري";
  if (remainder) {
    text += remainder === 1 ? " وقروش واحد" : remainder === 2 ? " وقروشان" : ` و${threeDigitsToWords(remainder)} قرشًا`;
  }
  return `فقط ${text} لا غير`;
}

export function buildReceipt(data) {
  const { kind = "قبض", amount, payer, receiver, date, purpose = "", reference = "" } = data ?? {};
  if (!["قبض", "دفع"].includes(kind)) throw new TypeError("Receipt kind must be قبض or دفع.");
  const piastres = parseAmountPiastres(amount);
  if (!String(payer ?? "").trim()) throw new TypeError("Payer must not be empty.");
  if (!String(receiver ?? "").trim()) throw new TypeError("Receiver must not be empty.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizeDigits(date).trim())) throw new TypeError("Date must use the YYYY-MM-DD form.");
  const pounds = Math.floor(piastres / 100);
  const remainder = piastres % 100;
  return {
    kind,
    amountText: `${pounds.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")} ج.م`,
    amountWords: tafqeetPiastres(piastres),
    payer: String(payer).trim(),
    receiver: String(receiver).trim(),
    date: normalizeDigits(date).trim(),
    purpose: String(purpose).trim(),
    reference: String(reference).trim(),
  };
}

export function serializeReceipt(receipt) {
  const lines = [
    `سند ${receipt.kind}`,
    "=".repeat(20),
    `التاريخ: ${receipt.date}`,
    receipt.kind === "قبض"
      ? `استلمت من: ${receipt.payer}`
      : `دفعنا إلى: ${receipt.payer}`,
    `المبلغ: ${receipt.amountText}`,
    `المبلغ كتابةً: ${receipt.amountWords}`,
    `عن / الباب: ${receipt.purpose || "—"}`,
    `مرجع: ${receipt.reference || "—"}`,
    `الطرف الثاني: ${receipt.receiver}`,
    "",
    "التوقيع: ________________        التوقيع: ________________",
    "",
    "هذا السند قالب تنظيمي يوضح المبلغ كتابةً وتاريخه؛ لا يغني عن الاستشارة القانونية في المعاملات الجسيمة.",
  ];
  return lines.join("\n");
}
