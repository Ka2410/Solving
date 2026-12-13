export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/٬/g, ",");
}

export function moneyToPiastres(value, label = "Amount") {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e10) {
      throw new RangeError(`${label} must be finite and non-negative.`);
    }
    return Math.round((value + Number.EPSILON) * 100);
  }
  let raw = normalizeDigits(value).trim().replace(/\s+/g, "").replace(/(?:جنيه(?:مصري)?|EGP|LE)/gi, "");
  if (!raw) return 0;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
  else if (raw.includes(",")) raw = raw.replace(",", ".");
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) {
    throw new TypeError(`${label} must be a non-negative amount with up to two decimals.`);
  }
  const [whole, fraction = ""] = raw.split(".");
  return Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
}

export function formatEGP(piastres) {
  if (!Number.isInteger(piastres) || piastres < 0) throw new RangeError("Piastres must be a non-negative integer.");
  const whole = Math.floor(piastres / 100);
  const frac = piastres % 100;
  return `${whole.toLocaleString("en-US")}.${String(frac).padStart(2, "0")} ج.م`;
}

export const KARATS = Object.freeze([24, 22, 21, 18, 14, 12]);

export function karatToPurity(karat) {
  if (!Number.isInteger(karat) || karat < 8 || karat > 24) {
    throw new RangeError("Karat must be an integer between 8 and 24.");
  }
  return karat / 24;
}

export function parseWeight(value, label = "Weight") {
  const raw = normalizeDigits(value).trim();
  if (!/^\d+(?:\.\d{1,3})?$/.test(raw)) {
    throw new TypeError(`${label} must be a positive weight with up to three decimals.`);
  }
  const weight = Number(raw);
  if (weight <= 0 || weight > 100000) throw new RangeError(`${label} is out of range.`);
  return weight;
}

export function priceQuote({ weight, karat, gramPrice, workmanshipPerGram = 0, stonesFee = 0, currencyNote = "" }) {
  const grams = parseWeight(weight, "Weight");
  if (!Number.isInteger(karat) || karat < 8 || karat > 24) throw new RangeError("Karat must be between 8 and 24.");
  const pricePiastres = moneyToPiastres(gramPrice, "Gram price");
  const workmanshipPiastres = moneyToPiastres(workmanshipPerGram, "Workmanship");
  const stonesPiastres = moneyToPiastres(stonesFee, "Stones fee");
  if (pricePiastres === 0) throw new TypeError("Gram price must be greater than zero.");
  const goldPiastres = Math.round(pricePiastres * grams);
  const workmanshipTotalPiastres = Math.round(workmanshipPiastres * grams);
  const totalPiastres = goldPiastres + workmanshipTotalPiastres + stonesPiastres;
  const workmanshipShare = totalPiastres === 0 ? 0
    : Math.round(((workmanshipTotalPiastres + stonesPiastres) / totalPiastres) * 1000) / 10;
  return {
    grams,
    karat,
    goldPiastres,
    workmanshipTotalPiastres,
    stonesPiastres,
    totalPiastres,
    workmanshipShare,
    currencyNote,
  };
}

export function compareQuotes(quotes) {
  if (!Array.isArray(quotes) || quotes.length === 0) throw new TypeError("Provide at least one quote.");
  const ranked = quotes
    .map((q, index) => ({ index, totalPiastres: q.totalPiastres, grams: q.grams }))
    .sort((a, b) => a.totalPiastres - b.totalPiastres);
  const cheapest = ranked[0];
  return ranked.map(entry => ({
    index: entry.index,
    totalPiastres: entry.totalPiastres,
    perGramPiastres: Math.round(entry.totalPiastres / entry.grams),
    deltaPiastres: entry.totalPiastres - cheapest.totalPiastres,
    isCheapest: entry.index === cheapest.index,
  }));
}

export const BUYER_RIGHTS = Object.freeze([
  Object.freeze("اطلب قائمة الأسعار المعلنة للمحل والتأكد أنها تشمل قيمة المصنعية قبل الشراء."),
  Object.freeze("اطلب وزن القطعة أمامك على ميزان المحل وراقب قراءته."),
  Object.freeze("اسأل عن الدمغة/ختم الجهة المختصة على القطعة."),
  Object.freeze("اطلب فاتورة تُبيّن الوزن والعيار وسعر الجرام والمصنعية بشكل منفصل."),
  Object.freeze("لا تدفع قيمة الأحجار (زركون/ألماس) بنفس سعر الجرام؛ اطلب فصل سعرها."),
]);

export function buildReceiptChecklist(quote) {
  const lines = [
    `تحليل عرض الشراء — عيار ${quote.karat} — ${quote.grams} جرام`,
    "=========================================",
    `قيمة الذهب وحده: ${formatEGP(quote.goldPiastres)}`,
    `المصنعية (${quote.grams} جرام): ${formatEGP(quote.workmanshipTotalPiastres)}`,
    `الأحجار/إضافات: ${formatEGP(quote.stonesPiastres)}`,
    `الإجمالي: ${formatEGP(quote.totalPiastres)}`,
    `نسبة المصنعية والإضافات من الإجمالي: ${quote.workmanshipShare}%`,
    "",
    "حقوقك قبل الدفع:",
    ...BUYER_RIGHTS.map((right, index) => `${index + 1}. ${right}`),
    "",
    "تنبيه: الحساب تعريفي بمكونات السعر فقط، وليس تقييمًا للتسعير العادل أو سعر السوق اليومي.",
  ];
  return lines.join("\n");
}
