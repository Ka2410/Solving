// مكيفي — تحديد مقاس مكيّف الغرفة (BTU) وتكلفة تشغيله.
// القاعدة المعيارية: نحو 20 BTU/ساعة لكل قدم مربع (ENERGY STAR/DOE) مع التعديلات المنشورة:
// +10% غرفة مشمسة جدًا، -10% مظللة جدًا، +600 BTU لكل شخص فوق شخصين، +4000 BTU للمطبخ،
// والتقريب لأقرب 500 BTU. المصدر: energy.gov Energy Saver (Air Conditioning) ومستخلصات
// ENERGY STAR المنشورة (calculatorhub.com/tools/btu-room-cooling-calculator).
// تكلفة التشغيل: ك.و.س = BTU ÷ EER ÷ 1000؛ التعرفة من فاتورتك (المعدل الحدي).
// سياق محلي: أغسطس 2026 شهدت زيادة كهرباء مصرية — almasryalyoum.com/news/details/4327999.

export const BTU_RULES = {
  perSqFt: 20,
  sunnyFactor: 1.1,
  shadedFactor: 0.9,
  kitchenBtu: 4000,
  perExtraOccupantBtu: 600,
  standardOccupants: 2,
  roundTo: 500,
  sqFtPerM2: 10.7639,
};

export const COMMON_SIZES_BTU = [5000, 6000, 7000, 8000, 9000, 10000, 12000, 15000, 18000, 24000];

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min, max = Infinity) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(label);
  return n;
}

export function sizeBtu({ areaM2, sun = "average", occupants = 2, kitchen = false }) {
  const a = num(areaM2, "مساحة الغرفة: أكبر من صفر.", 0.0001, 1000);
  const occ = num(occupants, "عدد الأشخاص: عدد صحيح من 1.", 1, 50);
  if (!Number.isInteger(occ)) throw new RangeError("عدد الأشخاص: عدد صحيح من 1.");
  if (!["sunny", "average", "shaded"].includes(sun)) throw new RangeError("التعرض للشمس: sunny أو average أو shaded.");
  const sqft = a * BTU_RULES.sqFtPerM2;
  const factor = sun === "sunny" ? BTU_RULES.sunnyFactor : sun === "shaded" ? BTU_RULES.shadedFactor : 1;
  let btu = sqft * BTU_RULES.perSqFt * factor;
  if (occ > BTU_RULES.standardOccupants) btu += (occ - BTU_RULES.standardOccupants) * BTU_RULES.perExtraOccupantBtu;
  if (kitchen) btu += BTU_RULES.kitchenBtu;
  const rounded = Math.round(btu / BTU_RULES.roundTo) * BTU_RULES.roundTo;
  return { btu: rounded, exactBtu: Math.round(btu), sqft: Math.round(sqft * 10) / 10 };
}

// أقرب مقاس متوفر تجاريًا يغطي الاحتياج.
export function suggestedUnit(btu) {
  const b = num(btu, "قيمة BTU: أكبر من صفر.", 1);
  const next = COMMON_SIZES_BTU.find((s) => s >= b);
  return next ?? Math.ceil(b / 24000) * 24000;
}

// استهلاك وتكلفة التشغيل.
export function runningCost(btu, eer, hoursPerDay, egpPerKwh) {
  const b = num(btu, "قيمة BTU: أكبر من صفر.", 1);
  const e = num(eer, "معامل كفاءة EER: أكبر من صفر.", 0.1);
  const h = num(hoursPerDay, "ساعات التشغيل: رقم غير سالب.", 0);
  const t = num(egpPerKwh, "التعرفة: رقم غير سالب.", 0);
  const kwPerHour = b / e / 1000;
  return {
    kwPerHour,
    costPerDay: kwPerHour * h * t,
    costPerMonth: kwPerHour * h * t * 30,
  };
}