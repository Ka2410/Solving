// فدانك — تحويل وحدات المساحة الزراعية والعقارية المصرية والعالمية، مع تفكيك أي مساحة
// إلى فدان وقيراط وسهم (الفدان 4200 م² = 24 قيراطًا، والقيراط 175 م² = 24 سهمًا).

const METERS = {
  feddan: 4200,
  qirat: 175,
  sahm: 175 / 24,
  m2: 1,
  are: 100,
  dunam: 1000,
  hectare: 10000,
  acre: 4046.8564224,
  km2: 1000000,
};

const LABELS = {
  "فدان": "feddan", "فدّان": "feddan", "feddan": "feddan", "feddans": "feddan",
  "قيراط": "qirat", "قرش": "qirat", "qirat": "qirat", "kirat": "qirat",
  "سهم": "sahm", "أسهم": "sahm", "sahm": "sahm",
  "م2": "m2", "م²": "m2", "متر مربع": "m2", "مترمربع": "m2", "sqm": "m2", "m2": "m2", "m²": "m2",
  "أر": "are", "آر": "are", "are": "are",
  "دونم": "dunam", "dunam": "dunam",
  "هكتار": "hectare", "hectare": "hectare", "ha": "hectare",
  "أكر": "acre", "اكر": "acre", "acre": "acre", "acres": "acre",
  "كم2": "km2", "كم²": "km2", "كيلومتر مربع": "km2", "km2": "km2", "km²": "km2",
};

function parseValue(v, label) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": أدخل رقمًا موجبًا أو صفرًا.");
  if (n > 1e9) throw new RangeError(label + ": قيمة أكبر من الحد المسموح.");
  return n;
}

export function normalizeUnit(name) {
  const key = String(name ?? "").trim().toLowerCase();
  const unit = LABELS[key] ?? LABELS[String(name ?? "").trim()];
  if (!unit) throw new RangeError("وحدة غير معروفة: " + String(name ?? "") + " — الوحدات المدعومة: فدان، قيراط، سهم، م2، دونم، هكتار، أكر، كم2.");
  return unit;
}

function round(x, places) {
  const f = Math.pow(10, places);
  return Math.round(x * f) / f;
}

export function convert(value, from, to) {
  const v = parseValue(value, "القيمة");
  const f = METERS[normalizeUnit(from)];
  const t = METERS[normalizeUnit(to)];
  return round((v * f) / t, 4);
}

export function decompose(m2) {
  const total = parseValue(m2, "المساحة");
  const feddan = Math.floor(total / METERS.feddan);
  let rest = total - feddan * METERS.feddan;
  const qirat = Math.floor(rest / METERS.qirat);
  rest -= qirat * METERS.qirat;
  const sahm = round(rest / METERS.sahm, 2);
  return { feddan, qirat, sahm };
}

export function compose(feddan, qirat, sahm) {
  const f = parseValue(feddan, "الفدان");
  const q = parseValue(qirat, "القيراط");
  const s = parseValue(sahm, "السهم");
  if (q >= 24) throw new RangeError("القيراط: بين 0 و 23.");
  return round(f * METERS.feddan + q * METERS.qirat + s * METERS.sahm, 2);
}
