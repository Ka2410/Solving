// مُميَّز — تفكيك الرقم القومي المصري محليًا (بدون أي إرسال).
// البنية (14 رقمًا): قرن الميلاد (1) + تاريخ الميلاد YYMMDD (6) + كود المحافظة (2) + مسلسل (4) + رقم التحديد/النوع (1).
// المصادر (اطلعت عليها 2026-12-20):
// - ar.wikipedia.org/wiki/بطاقة_الرقم_القومي_المصرية (قانون 143 لسنة 1994، وبند «الرقم الفردي ذكر والزوجي أنثى»).
// - en.wikipedia.org/wiki/Egyptian_National_Identity_Card (جدول أكواد المحافظات، الكود 88 للمولودين بالخارج).
// - vlenseg.com: الأكواد 05-10 و20 و30 غير مستخدمة، و88 لمن قُيّد ميلاده خارج الجمهورية.
// لا توجد خوارزمية رسمية معلنة للرقم الأخير (رقم التأكيد)؛ هذه الأداة لا تدّعي التحقق منه.

export const GOVERNORATES = {
  "01": "القاهرة", "02": "الإسكندرية", "03": "بورسعيد", "04": "السويس",
  "11": "دمياط", "12": "الدقهلية", "13": "الشرقية", "14": "القليوبية",
  "15": "كفر الشيخ", "16": "الغربية", "17": "المنوفية", "18": "البحيرة",
  "19": "الإسماعيلية", "21": "الجيزة", "22": "بني سويف", "23": "الفيوم",
  "24": "المنيا", "25": "أسيوط", "26": "سوهاج", "27": "قنا",
  "28": "أسوان", "29": "الأقصر", "31": "البحر الأحمر", "32": "الوادي الجديد",
  "33": "مطروح", "34": "شمال سيناء", "35": "جنوب سيناء", "88": "مولود خارج مصر"
};

export function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function parseNationalId(raw) {
  const s = toLatinDigits(raw).trim();
  if (!/^[0-9]{14}$/.test(s)) throw new RangeError("الرقم القومي يجب أن يكون 14 رقمًا (اضبط المسافات والرموز الزائدة).");
  const c = s[0];
  const century = c === "2" ? 1900 : c === "3" ? 2000 : null;
  if (!century) throw new RangeError("الرقم الأول يجب أن يكون 2 (قرن 1900) أو 3 (قرن 2000).");
  const y = century + Number(s.slice(1, 3));
  const m = Number(s.slice(3, 5));
  const d = Number(s.slice(5, 7));
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new RangeError("تاريخ الميلاد المرمّز غير صالح (يوم أو شهر غير موجود).");
  }
  const code = s.slice(7, 9);
  const gender = Number(s[13]) % 2 === 1 ? "ذكر" : "أنثى";
  return {
    birth: y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0"),
    code,
    governorate: Object.prototype.hasOwnProperty.call(GOVERNORATES, code) ? GOVERNORATES[code] : "كود غير معروف",
    gender,
    serial: s.slice(9, 13)
  };
}
