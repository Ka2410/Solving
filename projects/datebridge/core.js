// تاريخي — تحويل هجري/ميلادي (تقويم أم القرى) + حساب العمر + استخراج التواريخ من نص عربي.
// كل الدوال خالصة وحتمية: لا تاريخ النظام ولا عشوائية، والتاريخ المرجعي يُمرَّر كوسيط.

export const HIJRI_MONTHS = Object.freeze([
  "محرّم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
  "رجب", "شعبان", "رمضان", "شوّال", "ذو القعدة", "ذو الحجة",
]);

const AR_DIGITS = /[٠-٩]/g;
const FAR_DIGITS = /[۰-۹]/g;

export function toLatinDigits(s) {
  return String(s)
    .replace(AR_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(FAR_DIGITS, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function isValidIsoDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}

function assertIso(iso, label) {
  if (!isValidIsoDate(iso)) throw new RangeError(label + " يجب أن يكون تاريخًا ميلاديًا صحيحًا بصيغة YYYY-MM-DD.");
  return String(iso);
}

// تمثيل هجري لتاريخ ميلادي معين، محسوبًا على ظهر اليوم (12:00 UTC) بتقويم أم القرى.
export function gregorianToHijri(iso) {
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)), d = Number(iso.slice(8, 10));
  if (!isValidIsoDate(iso) || y < 1900 || y > 2100) throw new RangeError("التاريخ الميلادي المدعوم بين 1900 و 2100 بصيغة YYYY-MM-DD.");
  const inst = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC",
  });
  const parts = inst.formatToParts(new Date(Date.UTC(y, m - 1, d, 12)));
  const get = (t) => Number(parts.find((p) => p.type === t)?.value);
  const hy = get("year"), hm = get("month"), hd = get("day");
  if (!hy || !hm || !hd) throw new RangeError("تعذّر التحويل للتاريخ المطلوب (خارج نطاق التقويم المدعوم).");
  return { hy, hm, hd, monthName: HIJRI_MONTHS[hm - 1] };
}

// بحث ثنائي عن التاريخ الميلادي الذي يقابله اليوم الهجري المطلوب (التحويل رتيب).
export function hijriToGregorian(hy, hm, hd) {
  const H = Number(toLatinDigits(hy)), M = Number(toLatinDigits(hm)), D = Number(toLatinDigits(hd));
  if (!Number.isInteger(H) || !Number.isInteger(M) || !Number.isInteger(D) || M < 1 || M > 12 || D < 1 || D > 30) {
    throw new RangeError("التاريخ الهجري يجب أن يكون سنوات وسنوات صحيحة، شهر 1-12، يوم 1-30.");
  }
  if (H < 1345 || H > 1500) throw new RangeError("السنة الهجريّة المدعومة بين 1345 و 1500 (يعادل تقريبًا 1926 إلى 2076 م).");
  // تقدير ميلادي تقريبي للشهر الهجري: السنة الهجرية ≈ 0.970224 سنة ميلادية، مع أوسط الشهر.
  // نافذة البحث ±35 يومًا حول هذا التقدير (الهجري يبدأ على مدار السنة الميلادية كلها).
  const approx = 621.572 + (H + (M - 0.5) / 12) * 0.970224;
  const baseDay = Math.round((approx - 1970) * 365.2425);
  let loDay = baseDay - 35;
  let hiDay = baseDay + 35;
  const target = { hy: H, hm: M, hd: D };
  let best = null;
  while (loDay <= hiDay) {
    const midDay = Math.floor((loDay + hiDay) / 2);
    const midMs = midDay * 86400000 + 12 * 3600000;
    const iso = new Date(midMs).toISOString().slice(0, 10);
    const cur = gregorianToHijri(iso);
    const cmp = cur.hy !== target.hy ? cur.hy - target.hy : cur.hm !== target.hm ? cur.hm - target.hm : cur.hd - target.hd;
    if (cmp === 0) return { iso, monthName: HIJRI_MONTHS[M - 1] };
    if (!best || Math.abs(cmp) < best.diff) best = { iso, diff: Math.abs(cmp) };
    if (cmp < 0) loDay = midDay + 1; else hiDay = midDay - 1;
  }
  // بعض الأيام غير موجودة في أم القرى (شهور 29/30)؛ أرجع أقرب يوم ميلادي مطابق لبداية الشهر عند الغياب
  if (best) {
    const h = gregorianToHijri(best.iso);
    if (h.hd >= D) return { iso: best.iso, monthName: h.monthName, approx: true };
  }
  throw new RangeError("لا يوجد يوم بهذا الرقم في الشهر الهجري المطلوب وفق تقويم أم القرى.");
}

// العمر بالسنوات والأشهر والأيام بين تاريخي ميلادي.
export function ageBetween(birthIso, onIso) {
  const b = assertIso(birthIso, "تاريخ الميلاد");
  const o = assertIso(onIso, "تاريخ المرجع");
  if (o < b) throw new RangeError("تاريخ المرجع يجب أن يكون بعد تاريخ الميلاد.");
  const [by, bm, bd] = b.split("-").map(Number);
  const [oy, om, od] = o.split("-").map(Number);
  let years = oy - by, months = om - bm, days = od - bd;
  let borrowMonth = om - 1;
  while (days < 0) {
    days += new Date(Date.UTC(oy, borrowMonth, 0, 12)).getUTCDate();
    months -= 1;
    borrowMonth -= 1;
  }
  if (months < 0) { months += 12; years -= 1; }
  return { years, months, days };
}

const AR_MONTHS = {
  "يناير": 1, "فبراير": 2, "مارس": 3, "أبريل": 4, "ابريل": 4, "مايو": 5, "يونيو": 6,
  "يوليو": 7, "أغسطس": 8, "اغسطس": 8, "سبتمبر": 9, "أكتوبر": 10, "اكتوبر": 10,
  "نوفمبر": 11, "ديسمبر": 12,
};

// استخراج التواريخ المكتوبة من نص عربي/مختلط: 2026-01-15، 15/1/2026، 15 يناير 2026، والأرقام العربية.
export function extractDates(text) {
  const t = toLatinDigits(String(text ?? ""));
  const out = [];
  const push = (raw, y, m, d, kind) => {
    const pad = (n) => String(n).padStart(2, "0");
    const iso = `${y}-${pad(m)}-${pad(d)}`;
    if (isValidIsoDate(iso)) out.push({ raw, iso, kind });
  };
  const isoRe = /(?<![\d-])(\d{4})-(\d{1,2})-(\d{1,2})(?![\d-])/g;
  let m;
  while ((m = isoRe.exec(t))) push(m[0], Number(m[1]), Number(m[2]), Number(m[3]), "iso");
  const dmyRe = /(?<![\d\/.\-])(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})(?![\d\/.\-])/g;
  while ((m = dmyRe.exec(t))) {
    let y = Number(m[3]);
    if (y < 100) y += y < 50 ? 2000 : 1900;
    if (y >= 1900) push(m[0], y, Number(m[2]), Number(m[1]), "dmy");
  }
  const names = Object.keys(AR_MONTHS).join("|");
  const nameRe = new RegExp("(\\d{1,2})\\s*(?:من\\s*)?(" + names + ")\\s*(\\d{4})", "g");
  while ((m = nameRe.exec(t))) push(m[0], Number(m[3]), AR_MONTHS[m[2]], Number(m[1]), "اسم-شهر");
  const seen = new Set();
  return out.filter((x) => (seen.has(x.raw) ? false : (seen.add(x.raw), true)));
}
