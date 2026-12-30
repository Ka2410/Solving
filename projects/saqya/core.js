// سقيا — منطق جدولة السقي (نقي)
// الفترات إرشادية عامة من إرشادات مشاتل الجامعات (فحص التربة قبل السقي دائمًا)
export const PLANT_TYPES = Object.freeze([
  { id: "cactus", name: "صبار وعصاريات", summerDays: 14, winterDays: 28 },
  { id: "sansevieria", name: "سانسيفيريا (ذيل الذئب)", summerDays: 10, winterDays: 21 },
  { id: "zamioculcas", name: "زاميوكولكاس", summerDays: 10, winterDays: 21 },
  { id: "ficus", name: "فيكس (تين مطاطي)", summerDays: 6, winterDays: 12 },
  { id: "monstera", name: "مونستيرا", summerDays: 5, winterDays: 9 },
  { id: "pothos", name: "بوتس", summerDays: 5, winterDays: 10 },
  { id: "peace", name: "سبثيفيلم (زنبق السلام)", summerDays: 3, winterDays: 6 },
  { id: "calathea", name: "كالاثيا", summerDays: 3, winterDays: 6 },
  { id: "fern", name: "سرخس", summerDays: 2, winterDays: 5 },
  { id: "herbs", name: "أعشاب مطبخ (نعنع، بقدونس)", summerDays: 2, winterDays: 4 },
]);

export const MAX_PLANTS = 50;

export function typeById(id) {
  const t = PLANT_TYPES.find(x => x.id === id);
  if (!t) throw new TypeError("نوع نبات غير معروف: " + id);
  return t;
}

export function seasonOf(dateISO, override) {
  if (override === "summer" || override === "winter") return override;
  const month = Number(String(dateISO).slice(5, 7));
  if (!month || month < 1 || month > 12) throw new TypeError("التاريخ بصيغة YYYY-MM-DD.");
  return (month >= 5 && month <= 9) ? "summer" : "winter";
}

export function addDays(dateISO, days) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateISO));
  if (!m) throw new TypeError("التاريخ بصيغة YYYY-MM-DD.");
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  d.setUTCDate(d.getUTCDate() + Number(days));
  return d.toISOString().slice(0, 10);
}

export function validatePlant(input) {
  const name = String(input?.name ?? "").trim().slice(0, 40);
  if (!name) throw new TypeError("اسم النبات مطلوب.");
  const type = typeById(input?.typeId);
  const lastWatered = String(input?.lastWatered ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastWatered)) throw new TypeError("تاريخ آخر سقي بصيغة YYYY-MM-DD.");
  return { name, typeId: type.id, lastWatered };
}

export function addPlant(plants, input) {
  if (!Array.isArray(plants)) throw new TypeError("قائمة نباتات غير صالحة.");
  if (plants.length >= MAX_PLANTS) throw new RangeError("أقصى عدد نباتات " + MAX_PLANTS + ".");
  const plant = validatePlant(input);
  return [...plants, { ...plant, id: "p" + (plants.length + 1) + "-" + plant.typeId }];
}

export function intervalDays(typeId, season) {
  const t = typeById(typeId);
  return season === "summer" ? t.summerDays : t.winterDays;
}

export function statusOf(due, today) {
  if (today > due) return "late";
  const diff = Math.round((new Date(due + "T00:00:00Z") - new Date(today + "T00:00:00Z")) / 86400000);
  if (diff <= 2) return "soon";
  return "ok";
}

export function wateringPlan(plants, todayISO, seasonOverride) {
  const season = seasonOf(todayISO, seasonOverride);
  const rows = plants.map(p => {
    const interval = intervalDays(p.typeId, season);
    const due = addDays(p.lastWatered, interval);
    return { ...p, interval, due, status: statusOf(due, todayISO) };
  });
  rows.sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : a.name < b.name ? -1 : 1);
  const counts = { late: 0, soon: 0, ok: 0 };
  for (const r of rows) counts[r.status] += 1;
  return { season, rows, counts };
}
