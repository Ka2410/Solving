// تنقّلي — مقارنة تكلفة التنقل اليومي بين وسائل: سيارة (وقود + مواقف + بلى لكل كم)،
// مواصلات بتذاكر (مترو/أتوبيس/ميكروباص)، أو تكلفة يومية ثابتة (توصيل تطبيقات وغيرها).
// حساب خالص وحتمي؛ الأسعار المرجعية مؤرخة وقابلة للتعديل من المستخدم.

function num(v, label, opts) {
  const o = opts ?? {};
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < (o.min ?? 0) || n > (o.max ?? 1e9)) throw new RangeError(label + ": أدخل قيمة بين " + (o.min ?? 0) + " و " + (o.max ?? 1e9) + ".");
  return n;
}

function round2(x) { return Math.round(x * 100) / 100; }

function modeCost(m) {
  const name = String(m.name ?? "").trim().slice(0, 40) || "وسيلة";
  const kind = m.kind;
  if (kind === "car") {
    const km = num(m.kmPerDay, name + ": كم يوميًا", { min: 0, max: 1000 });
    const consumption = num(m.kmPerLiter, name + ": كم لكل لتر", { min: 0.1, max: 100 });
    const fuel = num(m.fuelPricePerLiter, name + ": سعر اللتر", { min: 0.01, max: 1000 });
    const parking = num(m.parkingPerDay ?? 0, name + ": مواقف يوميًا", { min: 0, max: 10000 });
    const wear = num(m.wearPerKm ?? 0, name + ": بلى لكل كم", { min: 0, max: 1000 });
    const cost = round2((km / consumption) * fuel + parking + wear * km);
    return { name, kind, costPerDay: cost, detail: "وقود " + round2((km / consumption) * fuel) + " + مواقف " + round2(parking) + " + بلى " + round2(wear * km) };
  }
  if (kind === "ticket") {
    const trips = num(m.tripsPerDay, name + ": رحلات يوميًا", { min: 1, max: 50 });
    const price = num(m.ticketPrice, name + ": سعر التذكرة", { min: 0.01, max: 10000 });
    return { name, kind, costPerDay: round2(trips * price), detail: trips + " رحلة × " + round2(price) };
  }
  if (kind === "flat") {
    const price = num(m.pricePerDay, name + ": تكلفة اليوم", { min: 0, max: 100000 });
    return { name, kind, costPerDay: round2(price), detail: "تكلفة يومية ثابتة" };
  }
  throw new RangeError(name + ": نوع وسيلة غير معروف.");
}

/**
 * commuteCompare: يحسب تكلفة كل وسيلة يوميًا وشهرًا (افتراضي 22 يوم عمل) وسنة، مرتبة تصاعديًا.
 */
export function commuteCompare({ modes, daysPerMonth = 22 }) {
  const days = num(daysPerMonth, "أيام التنقل شهريًا", { min: 1, max: 31 });
  if (!Array.isArray(modes) || modes.length < 1) throw new RangeError("أضف وسيلة تنقل واحدة على الأقل.");
  if (modes.length > 8) throw new RangeError("عدد الوسائل كبير (الحد 8).");
  const rows = modes.map(modeCost).map((r) => ({
    ...r,
    perMonth: round2(r.costPerDay * days),
    perYear: round2(r.costPerDay * days * 12),
  }));
  rows.sort((a, b) => a.costPerDay - b.costPerDay);
  return { days, rows, cheapest: rows[0] };
}

/** مراجع مؤرخة (ديسمبر 2026) تُعرض في الواجهة وتُعدّل يدويًا عند تغير الأسعار. */
export const EGYPT_REFS_2026_12 = {
  metroTicketFrom: 10,
  metroTicketTo: 20,
  gasoline92PerLiter: 24.5,
  note: "مترو: 10-20 ج حسب المحطات (جدول محدث يونيو 2026)؛ بنزين 92: 24.5 ج للتر (قرار 10 ديسمبر 2026).",
};
