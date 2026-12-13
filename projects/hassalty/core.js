// Money is held in piasters (integers) to avoid floating point drift.
export const STATUSES = { new: "جديد", shipped: "مع الشحن", delivered: "اتسلّم", returned: "رجع" };

export const GOVERNORATES = {
  "القاهرة": ["القاهره", "مدينة نصر", "مصر الجديدة", "المعادي", "شبرا مصر", "التجمع"],
  "الجيزة": ["الجيزه", "فيصل", "الهرم", "6 اكتوبر", "السادس من اكتوبر", "الشيخ زايد", "امبابة"],
  "الإسكندرية": ["الاسكندرية", "اسكندرية", "اسكندريه"],
  "القليوبية": ["القليوبيه", "بنها", "شبرا الخيمة"],
  "الشرقية": ["الشرقيه", "الزقازيق", "العاشر من رمضان"],
  "الدقهلية": ["الدقهليه", "المنصورة", "المنصوره"],
  "الغربية": ["الغربيه", "طنطا", "المحلة"], "المنوفية": ["المنوفيه", "شبين الكوم"],
  "البحيرة": ["البحيره", "دمنهور"], "كفر الشيخ": [], "دمياط": [], "بورسعيد": [],
  "الإسماعيلية": ["الاسماعيلية", "الاسماعيليه"], "السويس": [], "الفيوم": [], "بني سويف": [],
  "المنيا": [], "أسيوط": ["اسيوط"], "سوهاج": [], "قنا": [], "الأقصر": ["الاقصر"], "أسوان": ["اسوان"],
  "البحر الأحمر": ["البحر الاحمر", "الغردقة"], "الوادي الجديد": [], "مطروح": ["مرسى مطروح"],
  "شمال سيناء": ["العريش"], "جنوب سيناء": ["شرم الشيخ"],
};

export const western = text => String(text ?? "")
  .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
  .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
  .replace(/٫/g, ".").replace(/[٬،](?=\d{3}(?!\d))/g, "");

/** Piasters, or null when the text is not a clear number. */
export function toPiasters(value) {
  const text = western(value).replace(/,(?=\d{3}(?!\d))/g, "").replace(/(ج\.?\s?م|جنيه|جم|EGP|LE)\.?/gi, "").replace(/\s|‏|‎/g, "");
  const match = text.match(/^([-−(]?)(\d+(?:\.\d{1,2})?)\)?$/);
  if (!match) return null;
  return Math.round(Number(match[2]) * 100) * (match[1] ? -1 : 1);
}
export const money = piasters => (piasters / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " ج";

/** Egyptian mobile as 01XXXXXXXXX, or "". */
export function normalizePhone(value) {
  const digits = western(value).replace(/\D/g, "").replace(/^(0020|20)(?=1)/, "0").replace(/^(?=1[0125]\d{8}$)/, "0");
  return /^01[0125]\d{8}$/.test(digits) ? digits : "";
}

const LABELS = {
  name: /^(?:الاسم|اسم العميل|اسم المستلم|الإسم|اسمي)\s*[:：\-]?\s*/,
  address: /^(?:العنوان|عنوان|عنواني)\s*(?:بالتفصيل)?\s*[:：\-]?\s*/,
  phone: /^(?:رقم|الرقم|موبايل|الموبايل|تليفون|التليفون|رقم التليفون|رقم الموبايل|ت)\s*[:：\-]\s*/,
  price: /^(?:المبلغ|السعر|الإجمالي|الاجمالي|المطلوب|التوتال)\s*[:：\-]?\s*/,
  items: /^(?:الطلب|الأوردر|الاوردر|المنتج)\s*[:：\-]\s*/,
};
const ADDRESS_WORDS = /(شارع|(?:^|\s)ش\s|عمارة|عماره|برج|الدور|شقة|شقه|بجوار|امام|أمام|خلف|قرية|قريه|مركز|مدينة|مدينه|(?:^|\s)حي\s|ميدان)/;
const NOT_NAME = /(السلام|مساء|صباح|عايز|عاوز|محتاج|ممكن|الطلب|اوردر|أوردر|شكرا|لو سمحت|تمام)/;

/** Best-effort read of a customer's message. The seller reviews every field. */
export function parseMessage(message) {
  const result = { name: "", phone: "", governorate: "", address: "", items: "", price: "" };
  const lines = western(message).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const rest = [];
  for (const line of lines) {
    for (const found of line.match(/(?:\+|00)?[\d][\d\s\-]{8,16}\d/g) || []) {
      result.phone ||= normalizePhone(found);
    }
    const label = Object.keys(LABELS).find(key => LABELS[key].test(line));
    if (label) {
      const value = line.replace(LABELS[label], "").trim();
      if (label === "price") result.price ||= value.match(/\d+(?:\.\d+)?/)?.[0] ?? "";
      else if (label !== "phone") result[label] ||= value;
      continue;
    }
    result.price ||= line.match(/(\d{2,6})\s*(?:جنيه|ج\.?م|ج(?![؀-ۿ]))/)?.[1] ?? "";
    if (!normalizePhone(line)) rest.push(line);
  }
  const whole = [result.address, ...rest].join(" \n ");
  for (const [name, aliases] of Object.entries(GOVERNORATES)) {
    if ([name, ...aliases].some(a => whole.includes(a))) { result.governorate = name; break; }
  }
  const places = Object.entries(GOVERNORATES).flatMap(([n, a]) => [n, ...a]);
  result.address ||= rest.find(l => ADDRESS_WORDS.test(l) || places.some(p => l.includes(p))) ?? "";
  result.name ||= rest.find(l => l !== result.address && /^[ء-ي ]{3,40}$/.test(l) && l.split(/\s+/).length <= 4 && !NOT_NAME.test(l) && !places.includes(l)) ?? "";
  return result;
}

/** What the courier should transfer for one order. Negative means the seller owes the courier. */
export function expectedNet(order) {
  return order.status === "returned" ? -order.returnFee : order.price - order.shipping;
}

export function summarize(orders) {
  const s = { withCourier: 0, due: 0, received: 0, profit: 0, delivered: 0, returned: 0 };
  for (const o of orders) {
    if (o.status === "shipped") s.withCourier += o.price - o.shipping;
    if (o.status === "delivered") { s.delivered++; s.profit += o.price - o.shipping - o.cost; }
    if (o.status === "returned") { s.returned++; s.profit -= o.returnFee; }
    if (o.paid !== null) s.received += o.paid;
    else if (o.status === "delivered" || o.status === "returned") s.due += expectedNet(o);
  }
  const closed = s.delivered + s.returned;
  s.returnRate = closed ? Math.round(s.returned * 100 / closed) : 0;
  return s;
}

export const refusals = (orders, phone, exceptId) =>
  phone ? orders.filter(o => o.id !== exceptId && o.phone === phone && o.status === "returned").length : 0;

/** CSV or cells copied from a spreadsheet (tab separated). */
export function parseTable(text) {
  const source = String(text).replace(/^﻿/, "");
  const first = source.split(/\r?\n/, 1)[0];
  const delimiter = ["\t", ";", ","].find(d => first.includes(d)) ?? ",";
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === "") quoted = true;
    else if (c === delimiter) { row.push(field.trim()); field = ""; }
    else if (c === "\n") { row.push(field.trim()); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  row.push(field.trim());
  rows.push(row);
  return rows.filter(r => r.some(Boolean));
}

const trackingKey = value => western(value).replace(/\s/g, "").toUpperCase();

export function guessColumns(header) {
  const find = pattern => header.findIndex(h => pattern.test(h));
  return {
    key: Math.max(0, find(/بوليصة|بوليصه|تتبع|tracking|awb|waybill|موبايل|تليفون|phone|رقم/i)),
    amount: Math.max(0, find(/صافي|صافى|المحول|مستحق|net|payout/i) >= 0 ? find(/صافي|صافى|المحول|مستحق|net|payout/i) : find(/مبلغ|تحصيل|amount|cod/i)),
  };
}

/** Compare a courier statement (net amount per order) with the order book. Does not change anything. */
export function reconcile(orders, rows, columns) {
  const open = orders.filter(o => o.paid === null);
  const byId = new Map();
  const result = { matched: [], different: [], missing: [], unknown: [] };
  rows.forEach((row, index) => {
    const raw = row[columns.key] ?? "";
    const amount = toPiasters(row[columns.amount]);
    let order = raw && open.find(o => o.tracking && trackingKey(o.tracking) === trackingKey(raw));
    const phone = normalizePhone(raw);
    let reason = "مش موجود في دفترك أو اتقفل قبل كده";
    if (!order && phone) {
      const same = open.filter(o => o.phone === phone && o.status !== "new");
      if (same.length === 1) order = same[0];
      else if (same.length > 1) reason = "الرقم عليه أكتر من طلب، استخدم رقم البوليصة";
    }
    if (amount === null) return result.unknown.push({ line: index + 1, key: raw, amount: null, reason: "المبلغ مش مقروء" });
    if (!order) return result.unknown.push({ line: index + 1, key: raw, amount, reason });
    const seen = byId.get(order.id);
    if (seen) seen.amount += amount;
    else byId.set(order.id, { order, amount });
  });
  for (const { order, amount } of byId.values()) {
    // An order still marked as shipped counts as delivered when the transfer is positive.
    const status = order.status === "returned" || amount <= 0 ? "returned" : "delivered";
    const expected = expectedNet({ ...order, status });
    (amount === expected ? result.matched : result.different).push({ order, amount, expected, status });
  }
  result.missing = open.filter(o => (o.status === "delivered" || o.status === "returned") && !byId.has(o.id) && expectedNet(o) !== 0);
  return result;
}

export function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r ]*[=+\-@]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = "'" + text;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(orders) {
  const head = ["التاريخ", "الاسم", "الموبايل", "المحافظة", "العنوان", "الطلب", "البوليصة", "الحالة", "السعر", "الشحن", "التكلفة", "رسوم المرتجع", "المستلم"];
  const lines = orders.map(o => [o.date, o.name, o.phone, o.governorate, o.address, o.items, o.tracking, STATUSES[o.status], o.price / 100, o.shipping / 100, o.cost / 100, o.returnFee / 100, o.paid === null ? "" : o.paid / 100]);
  return "﻿" + [head, ...lines].map(r => r.map(csvCell).join(",")).join("\r\n");
}

/** Rebuild orders from a backup or storage, dropping anything malformed. */
export function cleanOrders(data) {
  if (!Array.isArray(data)) throw new TypeError("الملف مش نسخة احتياطية صحيحة.");
  const int = v => (Number.isSafeInteger(v) ? v : 0);
  const str = v => (typeof v === "string" ? v.slice(0, 500) : "");
  return data.filter(o => o && typeof o === "object" && typeof o.id === "string").map(o => ({
    id: str(o.id), date: str(o.date), name: str(o.name), phone: normalizePhone(o.phone), governorate: str(o.governorate),
    address: str(o.address), items: str(o.items), tracking: str(o.tracking), status: Object.hasOwn(STATUSES, o.status) ? o.status : "new",
    price: int(o.price), shipping: int(o.shipping), cost: int(o.cost), returnFee: int(o.returnFee),
    paid: Number.isSafeInteger(o.paid) ? o.paid : null,
  }));
}
