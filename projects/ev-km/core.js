// Cost-per-km comparison: gasoline car vs electric car, with payback on the price gap.
// Egypt context (Dec 2026): gasoline about 24.41 EGP/L (dailyfuels.com/egypt);
// home charging billed on the residential electricity tariff (0.68-2.74 EGP/kWh after Aug 2026).
// Monthly and yearly figures are computed from the same rounded per-km values shown in the UI.

export function num(value, label, { min = 0, max = 1000000 } = {}) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(label + " يجب أن يكون رقمًا بين " + min + " و " + max + ".");
  return n;
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

// EGP per km for a gasoline car.
export function costPerKmFuel(fuelPricePerLiter, litersPer100km) {
  const p = num(fuelPricePerLiter, "سعر اللتر", { min: 0.01 });
  const e = num(litersPer100km, "استهلاك البنزين", { min: 0.1 });
  return round2((p * e) / 100);
}

// EGP per km for an EV charged at home on a given tariff.
export function costPerKmEv(tariffPerKwh, kwhPer100km) {
  const t = num(tariffPerKwh, "تعرفة الكهرباء", { min: 0.01 });
  const e = num(kwhPer100km, "استهلاك الكهرباء", { min: 0.1 });
  return round2((t * e) / 100);
}

export function compare({ fuelPricePerLiter, litersPer100km, tariffPerKwh, kwhPer100km, kmPerMonth, evPriceDifference }) {
  const fuel = costPerKmFuel(fuelPricePerLiter, litersPer100km);
  const ev = costPerKmEv(tariffPerKwh, kwhPer100km);
  const km = num(kmPerMonth, "الكيلومترات شهريًا", { min: 1 });
  const diff = num(evPriceDifference, "فرق السعر مع السيارة الكهربائية");
  const monthlyFuel = round2(fuel * km);
  const monthlyEv = round2(ev * km);
  const monthlySaving = round2(monthlyFuel - monthlyEv);
  const yearlySaving = round2(monthlySaving * 12);
  const perKmSaving = round2(fuel - ev);
  // How many km until the EV price premium is recovered (null when EV is not cheaper to run).
  const paybackKm = perKmSaving > 0 ? Math.ceil(diff / perKmSaving) : null;
  const paybackMonths = paybackKm !== null ? Math.ceil(paybackKm / km) : null;
  const paybackYears = paybackMonths !== null ? round2(paybackMonths / 12) : null;
  return {
    fuelCostPerKm: fuel,
    evCostPerKm: ev,
    perKmSaving,
    kmPerMonth: km,
    monthlyFuel,
    monthlyEv,
    monthlySaving,
    yearlySaving,
    evPriceDifference: diff,
    paybackKm,
    paybackMonths,
    paybackYears,
  };
}

// Context constants shown in the UI (documented, editable in the form).
export const DEFAULTS = Object.freeze({
  fuelPricePerLiter: 24.41,
  litersPer100km: 7,
  tariffPerKwh: 1.85,
  kwhPer100km: 16,
  kmPerMonth: 1500,
  evPriceDifference: 300000,
});
