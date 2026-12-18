// قطاري — مقارنة أسعار درجات قطار القاهرة–الإسكندرية.
// المصادر المؤرخة: التعريفة المعتمدة من الهيئة القومية لسكك حديد مصر اعتبارًا من 1 يوليو 2026
// (زيادة 12.5% للخطوط الطويلة و25% للقصيرة) — masrawy.com (1 يوليو 2026)؛
// قائمة ديسمبر 2026 لخط القاهرة–الإسكندرية — twaslnews1.twaslnews.com/9317116، elbalad.news/7213050؛
// قطار «الروسي» 65 ج — akhbrna.ae (ديسمبر 2026). الأسعار قابلة للتعديل عند أي تغيير رسمي.

export const CAIRO_ALEX_2026 = {
  effectiveFrom: "2026-07-01",
  classes: [
    { id: "roosi", label: "الروسي — تهوية (درجة ثالثة)", egp: 65 },
    { id: "vent3", label: "درجة ثالثة — تهوية", egp: 150 },
    { id: "ac3", label: "درجة ثالثة — مكيفة", egp: 250 },
    { id: "vip2", label: "VIP — درجة ثانية", egp: 385 },
    { id: "ac2", label: "درجة ثانية — مكيفة", egp: 320 },
    { id: "ac1", label: "درجة أولى — مكيفة", egp: 490 },
    { id: "vip1", label: "VIP — درجة أولى", egp: 550 },
    { id: "talgo2", label: "تالجو — درجة ثانية", egp: 550 },
    { id: "talgo1", label: "تالجو — درجة أولى", egp: 700 },
  ],
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

export function classTable(classes = CAIRO_ALEX_2026.classes) {
  if (!Array.isArray(classes) || classes.length < 1) throw new RangeError("أدخل درجة سفر واحدة على الأقل.");
  const rows = classes.map((c) => ({ ...c, egp: num(c.egp, "سعر الدرجة: رقم غير سالب.", 0) }));
  const sorted = [...rows].sort((a, b) => a.egp - b.egp);
  return { sorted, cheapest: sorted[0], dearest: sorted[sorted.length - 1] };
}

export function groupCost(cls, passengers) {
  if (!cls || !Number.isFinite(Number(cls.egp))) throw new RangeError("درجة سفر غير صالحة.");
  const n = num(passengers, "عدد المسافرين: أكبر من صفر.", 1);
  const p = num(cls.egp, "سعر الدرجة: رقم غير سالب.", 0);
  return p * n;
}

// كم توفر باختيار درجة أرخص للمجموعة كلها؟
export function groupSaving(dearest, chosen, passengers) {
  const totalDearest = groupCost(dearest, passengers);
  const totalChosen = groupCost(chosen, passengers);
  return { totalDearest, totalChosen, saving: totalDearest - totalChosen };
}