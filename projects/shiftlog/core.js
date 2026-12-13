export const RATES = Object.freeze({
  day: 0.35,
  night: 0.70,
  exceptional: 1.35,
});

export const RATE_LABELS = Object.freeze({
  day: "نهاري (+35%)",
  night: "ليلي (+70%)",
  exceptional: "استثنائي (+135%)",
});

export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/٬/g, ",");
}

export function parseMoney(value, label = "Amount") {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e9) throw new RangeError(`${label} must be finite and non-negative.`);
    return Math.round((value + Number.EPSILON) * 100);
  }
  let raw = normalizeDigits(value).trim().replace(/\s+/g, "");
  if (!raw) return 0;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new TypeError(`${label} must be a non-negative amount with up to two decimals.`);
  const [whole, fraction = ""] = raw.split(".");
  return Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
}

export function formatPiastres(piastres) {
  if (!Number.isInteger(piastres) || piastres < 0) throw new RangeError("Piastres must be a non-negative integer.");
  return `${(piastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م`;
}

export function hourlyRate({ monthlySalary, workingDaysPerMonth = 26, hoursPerDay = 8 }) {
  const salaryPiastres = parseMoney(monthlySalary, "Monthly salary");
  if (!Number.isFinite(workingDaysPerMonth) || workingDaysPerMonth < 1 || workingDaysPerMonth > 31) {
    throw new RangeError("Working days must be between 1 and 31.");
  }
  if (!Number.isFinite(hoursPerDay) || hoursPerDay < 1 || hoursPerDay > 16) {
    throw new RangeError("Hours per day must be between 1 and 16.");
  }
  if (salaryPiastres === 0) throw new TypeError("Monthly salary must be greater than zero.");
  return Math.round(salaryPiastres / (workingDaysPerMonth * hoursPerDay));
}

export function overtimePay({ monthlySalary, workingDaysPerMonth = 26, hoursPerDay = 8, hours, rate = "day" }) {
  if (!Number.isFinite(hours) || hours <= 0 || hours > 500) {
    throw new RangeError("Overtime hours must be between 0 and 500.");
  }
  if (!Object.prototype.hasOwnProperty.call(RATES, rate)) {
    throw new TypeError(`Rate must be one of: ${Object.keys(RATES).join(", ")}.`);
  }
  const basePiastres = hourlyRate({ monthlySalary, workingDaysPerMonth, hoursPerDay });
  const total = Math.round(basePiastres * hours * (1 + RATES[rate]));
  return { basePiastres, totalPiastres: total };
}

export function logShift(log, entry) {
  const { date, hours, rate = "day", note = "" } = entry ?? {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizeDigits(date).trim())) {
    throw new TypeError("Shift date must use the YYYY-MM-DD form.");
  }
  const pay = overtimePay({ ...entry, hours });
  const shift = {
    id: log.length + 1,
    date: normalizeDigits(date).trim(),
    hours,
    rate,
    note: String(note).trim(),
    totalPiastres: pay.totalPiastres,
  };
  log.push(shift);
  return shift;
}

export function summarizeShifts(log) {
  if (!Array.isArray(log)) throw new TypeError("Log must be an array.");
  const byMonth = new Map();
  let totalPiastres = 0;
  let totalHours = 0;
  for (const shift of log) {
    const month = shift.date.slice(0, 7);
    const bucket = byMonth.get(month) ?? { month, hours: 0, totalPiastres: 0, shifts: 0 };
    bucket.hours = Math.round((bucket.hours + shift.hours) * 100) / 100;
    bucket.totalPiastres += shift.totalPiastres;
    bucket.shifts += 1;
    byMonth.set(month, bucket);
    totalPiastres += shift.totalPiastres;
    totalHours = Math.round((totalHours + shift.hours) * 100) / 100;
  }
  return {
    months: [...byMonth.values()],
    totalPiastres,
    totalHours,
    shifts: log.length,
  };
}
