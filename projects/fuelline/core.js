export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

export function toUnits(value, scale, label, max) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/٫/g, "."));
  if (!Number.isFinite(n) || n < 0 || n > max) throw new RangeError(label + " قيمة غير صالحة.");
  return Math.round(n * scale);
}

// liters -> milliliters (x1000), price -> piastres (x100), km stays integer
export function normalizeFill(entry) {
  const date = parseISODate(entry.date, "تاريخ التعبئة");
  const odometer = toUnits(entry.odometerKm, 1, "قراءة العداد", 5e6);
  const milliliters = toUnits(entry.liters, 1000, "اللترات", 500);
  const pricePia = toUnits(entry.pricePerLiter, 100, "سعر اللتر", 1000);
  if (milliliters <= 0) throw new RangeError("اللترات يجب أن تكون أكبر من صفر.");
  return { date, odometer, milliliters, pricePia, fullTank: Boolean(entry.fullTank), costPia: Math.round((milliliters * pricePia) / 1000) };
}

export function computeStats(fills) {
  if (!Array.isArray(fills)) throw new TypeError("التعبئات يجب أن تكون قائمة.");
  if (fills.length === 0) throw new RangeError("أضف تعبئة واحدة على الأقل.");
  const clean = fills.map(normalizeFill).sort((a, b) => a.odometer - b.odometer || a.date - b.date);
  for (let i = 1; i < clean.length; i++) {
    if (clean[i].date < clean[i - 1].date) throw new RangeError("تواريخ التعبئات لا تتسق مع ترتيب العداد: راجع القراءات.");
  }
  const seen = new Set();
  for (const f of clean) {
    if (seen.has(f.odometer)) throw new RangeError("تكررت قراءة عداد: " + f.odometer);
    seen.add(f.odometer);
  }
  if (!clean[0].fullTank) throw new RangeError("أول تسجيل يجب أن يكون تعبئة كاملة ليعمل القياس.");
  const segments = [];
  let anchor = null;
  let since = { milliliters: 0, costPia: 0 };
  for (const f of clean) {
    if (!anchor) {
      if (f.fullTank) anchor = f;
      continue;
    }
    since.milliliters += f.milliliters;
    since.costPia += f.costPia;
    if (f.fullTank) {
      const km = f.odometer - anchor.odometer;
      if (km <= 0) throw new RangeError("قراءة العداد يجب أن تتزايد بين التعبئات.");
      const kmL = Math.round((km / (since.milliliters / 1000)) * 100) / 100;
      const l100 = Math.round(((since.milliliters / 1000) / km) * 100 * 100) / 100;
      const piaPerKm = Math.round((since.costPia / km) * 100) / 100;
      segments.push({ fromOdo: anchor.odometer, toOdo: f.odometer, km, liters: since.milliliters / 1000, costPia: since.costPia, kmL, l100, piaPerKm });
      anchor = f;
      since = { milliliters: 0, costPia: 0 };
    }
  }
  if (segments.length === 0) throw new RangeError("تحتاج تعبئة كاملة ثانية لحساب الاستهلاك.");
  const kmPerL = segments.map(s => s.kmL);
  const totalKm = segments.reduce((sum, s) => sum + s.km, 0);
  const totalCostPia = segments.reduce((sum, s) => sum + s.costPia, 0);
  const monthly = new Map();
  for (const f of clean) {
    const key = f.date.toISOString().slice(0, 7);
    const m = monthly.get(key) ?? { liters: 0, costPia: 0 };
    m.liters += f.milliliters / 1000;
    m.costPia += f.costPia;
    monthly.set(key, m);
  }
  return {
    segments,
    bestKmL: Math.max(...kmPerL),
    worstKmL: Math.min(...kmPerL),
    avgKmL: Math.round((totalKm / (segments.reduce((sum, s) => sum + s.liters, 0))) * 100) / 100,
    totalKm,
    totalCostPia,
    piaPerKm: Math.round((totalCostPia / totalKm) * 100) / 100,
    monthly: [...monthly.entries()].map(([month, m]) => ({ month, liters: Math.round(m.liters * 100) / 100, costPia: m.costPia })),
    fills: clean.map(f => ({ date: f.date.toISOString().slice(0, 10), odometer: f.odometer, liters: f.milliliters / 1000, pricePia: f.pricePia, fullTank: f.fullTank, costPia: f.costPia })),
  };
}

export function formatEGP(pia, locale = "ar-EG", fractionDigits = 2) {
  if (!Number.isFinite(pia)) throw new TypeError("المبلغ غير صالح.");
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EGP", minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(pia / 100);
}
