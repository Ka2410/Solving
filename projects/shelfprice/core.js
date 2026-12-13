export const UNITS = ["كجم", "لتر", "قطعة"];

export const SIZE_UNITS = {
  "جم": { base: "كجم", factor: 0.001 },
  "كجم": { base: "كجم", factor: 1 },
  "مل": { base: "لتر", factor: 0.001 },
  "لتر": { base: "لتر", factor: 1 },
  "قطعة": { base: "قطعة", factor: 1 },
};

export const LABEL_PRESETS = {
  "50x30": { width: 50, height: 30, label: "رف صغير 5 × 3 سم", capacityHint: "24 بطاقة/A4" },
  "60x40": { width: 60, height: 40, label: "رف متوسط 6 × 4 سم", capacityHint: "18 بطاقة/A4" },
  "70x40": { width: 70, height: 40, label: "رف عريض 7 × 4 سم", capacityHint: "12 بطاقة/A4" },
  "90x50": { width: 90, height: 50, label: "بطاقة كبيرة 9 × 5 سم", capacityHint: "10 بطاقات/A4" },
};

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeDigits(value) {
  return String(value)
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(EASTERN_DIGITS.indexOf(digit)));
}

export function parseMoney(value, field = "السعر") {
  const raw = normalizeDigits(value).trim();
  if (!raw) throw new Error(field + " مطلوب.");
  const cleaned = raw
    .replace(/[٬,\s]/g, "")
    .replace(/٫/g, ".")
    .replace(/ج\.?\s*م\.?$/u, "")
    .replace(/جنيه$/u, "")
    .trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    throw new Error(field + " يجب أن يكون رقمًا موجبًا بحد أقصى منزلتين عشريتين.");
  }
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error(field + " يجب أن يكون أكبر من صفر.");
  if (amount > 1000000) throw new Error(field + " أكبر من الحد المسموح (مليون جنيه).");
  return Math.round(amount * 100) / 100;
}

export function parsePackSize(value, field = "حجم العبوة") {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const raw = normalizeDigits(value).replace(/,/g, "").trim();
  if (!/^\d+(\.\d{1,3})?$/.test(raw)) throw new Error(field + " يجب أن يكون رقمًا موجبًا.");
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error(field + " يجب أن يكون أكبر من صفر.");
  if (amount > 100000) throw new Error(field + " أكبر من الحد المسموح.");
  return amount;
}

export function formatNumber(value, { arabicDigits = false } = {}) {
  const rounded = Math.round(Number(value) * 100) / 100;
  if (!Number.isFinite(rounded)) throw new Error("قيمة غير صالحة للتنسيق.");
  const [whole, fraction = ""] = String(rounded).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const text = fraction ? grouped + "." + fraction.replace(/0+$/, "") : grouped;
  const safe = text.endsWith(".") ? text.slice(0, -1) : text;
  return arabicDigits ? normalizeToArabic(safe) : safe;
}

function normalizeToArabic(text) {
  return normalizeDigits(text)
    .replace(/,/g, "٬")
    .replace(/\./g, "٫")
    .replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function formatEGP(value, options = {}) {
  return formatNumber(value, options) + " ج.م";
}

export function pricePerBaseUnit({ price, unit, packSize = null, sizeUnit = null }) {
  if (!UNITS.includes(unit)) throw new Error("وحدة البيع غير مدعومة.");
  const numericPrice = parseMoney(price);
  const basisLabel = unit === "كجم" ? "الكيلو" : unit === "لتر" ? "اللتر" : "القطعة";

  if (packSize === null || packSize === undefined || String(packSize).trim() === "") {
    return { value: numericPrice, baseUnit: unit, basisLabel, isPackage: false, baseQuantity: 1 };
  }

  const numericSize = parsePackSize(packSize);
  if (!sizeUnit || !SIZE_UNITS[sizeUnit]) throw new Error("وحدة حجم العبوة مطلوبة.");
  const conversion = SIZE_UNITS[sizeUnit];
  if (conversion.base !== unit) {
    throw new Error("وحدة حجم العبوة لا تناسب وحدة البيع.");
  }
  const baseQuantity = numericSize * conversion.factor;
  const value = Math.round((numericPrice / baseQuantity) * 100) / 100;
  return { value, baseUnit: unit, basisLabel, isPackage: true, baseQuantity };
}

export function validateItem(item) {
  const errors = [];
  const name = String(item.name ?? "").trim().replace(/\s+/g, " ");
  if (!name) errors.push("اسم المنتج مطلوب.");
  else if (name.length > 60) errors.push("اسم المنتج أطول من 60 حرفًا.");
  try {
    parseMoney(item.price);
  } catch (error) {
    errors.push(error.message);
  }
  if (!UNITS.includes(item.unit)) errors.push("اختر وحدة بيع صحيحة.");
  const hasSize = item.packSize !== undefined && item.packSize !== null && String(item.packSize).trim() !== "";
  if (hasSize) {
    try {
      parsePackSize(item.packSize);
    } catch (error) {
      errors.push(error.message);
    }
    if (!item.sizeUnit || !SIZE_UNITS[item.sizeUnit]) errors.push("اختر وحدة حجم العبوة.");
    else if (SIZE_UNITS[item.sizeUnit].base !== item.unit) errors.push("وحدة حجم العبوة لا تناسب وحدة البيع.");
  }
  return errors;
}

export function parseBulk(text) {
  const items = [];
  const errors = [];
  if (typeof text !== "string" || !text.trim()) {
    return { items, errors: [{ line: 0, message: "الصق سطرًا واحدًا على الأقل." }] };
  }
  const lines = text.split(/\r?\n/);
  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) return;
    const fields = line.includes("|") ? line.split("|") : line.split(/\t/);
    if (fields.length < 3) {
      errors.push({ line: index + 1, message: "استخدم الصيغة: الاسم | السعر | الوحدة | حجم العبوة | وحدة الحجم" });
      return;
    }
    const [name, price, unit, packSize, sizeUnit] = fields.map((field) => field.trim());
    const item = {
      name: name.replace(/\s+/g, " "),
      price,
      unit,
      packSize: packSize || null,
      sizeUnit: packSize ? sizeUnit || null : null,
    };
    const itemErrors = validateItem(item);
    if (itemErrors.length) {
      errors.push({ line: index + 1, message: itemErrors.join(" ") });
      return;
    }
    items.push({
      name: item.name,
      price: parseMoney(item.price),
      unit: item.unit,
      packSize: item.packSize ? parsePackSize(item.packSize) : null,
      sizeUnit: item.sizeUnit,
    });
  });
  if (!items.length && !errors.length) errors.push({ line: 0, message: "لم نجد أسطرًا صالحة في النص." });
  return { items, errors };
}

export function sheetLayout({
  labelWidth,
  labelHeight,
  pageWidth = 210,
  pageHeight = 297,
  margin = 8,
  gap = 3,
}) {
  if (![labelWidth, labelHeight, pageWidth, pageHeight, margin, gap].every(Number.isFinite)) {
    throw new Error("أبعاد الورقة والبطاقة يجب أن تكون أرقامًا.");
  }
  if (labelWidth <= 0 || labelHeight <= 0 || pageWidth <= 0 || pageHeight <= 0) {
    throw new Error("الأبعاد يجب أن تكون أكبر من صفر.");
  }
  if (margin < 0 || gap < 0) throw new Error("الهامش والمسافة لا يمكن أن يكونا سالبين.");
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2;
  if (usableWidth < labelWidth || usableHeight < labelHeight) {
    throw new Error("البطاقة أكبر من مساحة الطباعة المتاحة.");
  }
  const columns = Math.max(1, Math.floor((usableWidth + gap) / (labelWidth + gap)));
  const rows = Math.max(1, Math.floor((usableHeight + gap) / (labelHeight + gap)));
  return { columns, rows, perPage: columns * rows, usableWidth, usableHeight };
}

export function layoutForPreset(key) {
  const preset = LABEL_PRESETS[key];
  if (!preset) throw new Error("مقاس بطاقة غير معروف.");
  return { ...preset, ...sheetLayout({ labelWidth: preset.width, labelHeight: preset.height }) };
}

export function paginate(items, perPage) {
  if (!Array.isArray(items)) throw new Error("قائمة المنتجات غير صالحة.");
  if (!Number.isInteger(perPage) || perPage < 1) throw new Error("عدد البطاقات في الصفحة غير صالح.");
  const pages = [];
  for (let index = 0; index < items.length; index += perPage) {
    pages.push(items.slice(index, index + perPage));
  }
  return pages;
}

export function buildPriceListText(items, { shopName = "", date = "" } = {}) {
  if (!Array.isArray(items)) throw new Error("قائمة المنتجات غير صالحة.");
  const title = shopName.trim() ? "قائمة أسعار " + shopName.trim() : "قائمة الأسعار";
  const lines = [title, ""];
  if (!items.length) lines.push("لا توجد منتجات مضافة بعد.");
  for (const item of items) {
    const per = pricePerBaseUnit(item);
    const unitPart = " / " + item.unit;
    const perPart = per.isPackage
      ? " (" + per.basisLabel + " بـ " + formatEGP(per.value) + ")"
      : "";
    lines.push("• " + item.name + " — " + formatEGP(item.price) + unitPart + perPart);
  }
  lines.push("");
  lines.push("الأسعار معلنة بوضوح داخل المحل وهذه القائمة للاستخدام الداخلي أو النشر.");
  if (date) lines.push("آخر تحديث: " + date);
  return lines.join("\n");
}
