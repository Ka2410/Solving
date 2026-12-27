// كافيينك — منطق الحساب النقي
export const DAILY_CAP_MG = 400; // مرجع FDA للبالغين الأصحاء

export const DRINKS = Object.freeze([
  { id: "turkish", name: "قهوة تركية (فنجان صغير)", mg: 50 },
  { id: "espresso", name: "إسبريسو / قهوة سادة (فنجان)", mg: 75 },
  { id: "insta", name: "قهوة سريعة الذوبان (كوب)", mg: 70 },
  { id: "tea", name: "شاي أسود (كوب)", mg: 47 },
  { id: "green", name: "شاي أخضر (كوب)", mg: 28 },
  { id: "energy", name: "مشروب طاقة (علبة 250 مل)", mg: 80 },
  { id: "cola", name: "مشروب غازي بالكافيين (علبة)", mg: 30 },
  { id: "choco", name: "شوكولاتة داكنة (45 غ)", mg: 25 },
  { id: "decaf", name: "قهوة منزوعة الكافيين (كوب)", mg: 7 },
]);

export function drinkById(id) {
  const d = DRINKS.find(x => x.id === id);
  if (!d) throw new TypeError("نوع مشروب غير معروف: " + id);
  return d;
}

export function parseTime(value) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? "").trim());
  if (!m) throw new TypeError("الوقت بصيغة HH:MM.");
  const h = Number(m[1]), min = Number(m[2]);
  if (h > 23 || min > 59) throw new RangeError("وقت خارج النطاق.");
  return h * 60 + min;
}

export function validateEntry(entry) {
  const drink = drinkById(entry?.drinkId);
  const time = parseTime(entry?.time);
  const count = Number(entry?.count ?? 1);
  if (!Number.isInteger(count) || count < 1 || count > 20) throw new RangeError("العدد بين 1 و20.");
  const mgEach = entry?.mgOverride === undefined || entry?.mgOverride === null || entry?.mgOverride === ""
    ? drink.mg
    : Number(entry.mgOverride);
  if (!Number.isFinite(mgEach) || mgEach < 0 || mgEach > 1000) throw new RangeError("قيمة الكافيين للمشروب بين 0 و1000 ملغ.");
  return { drinkId: drink.id, name: drink.name, time, count, mgEach };
}

export function entryMg(e) {
  return e.count * e.mgEach;
}

export function totalMg(entries) {
  return entries.reduce((s, e) => s + entryMg(e), 0);
}

export function remainingCap(total) {
  return Math.max(0, DAILY_CAP_MG - total);
}

// ما تبقى من كافيين جرعة وقت موعد النوم، بعمر نصفي 5 ساعات للبالغ السليم (المتوسط المنشور 1.5-9.5)
export function residualMg(mg, timeMin, bedtimeMin, halfLifeHours = 5) {
  if (mg <= 0) return 0;
  const dt = ((bedtimeMin - timeMin) % 1440 + 1440) % 1440;
  return mg * Math.pow(0.5, dt / (halfLifeHours * 60));
}

export function residualAtBedtime(entries, bedtime, halfLifeHours = 5) {
  const bed = parseTime(bedtime);
  return Math.round(entries.reduce((s, e) => s + residualMg(entryMg(e), e.time, bed, halfLifeHours), 0));
}

export function capStatus(total) {
  if (total > DAILY_CAP_MG) return { level: "over", text: "تجاوزت الحد المرجعي" };
  if (total > DAILY_CAP_MG * 0.8) return { level: "near", text: "اقتربت من الحد" };
  if (total > 0) return { level: "ok", text: "داخل الحد" };
  return { level: "empty", text: "لا كافيين مسجل اليوم" };
}
