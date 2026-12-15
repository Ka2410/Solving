export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

function daysBetween(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

function nonNegativeInt(value, label, max = 400) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isInteger(n) || n < 0 || n > max) throw new RangeError(label + " يجب أن يكون عددًا صحيحًا بين 0 و " + max + ".");
  return n;
}

// Annual leave entitlement under Law 14/2025 Article 124.
export function entitlement({ serviceYears, age, isDisabled = false, isRemote = false }) {
  const y = Number(serviceYears);
  if (!Number.isFinite(y) || y < 0 || y > 50) throw new RangeError("سنوات الخدمة يجب أن تكون بين 0 و 50.");
  let base;
  if (y < 1) base = 15;
  else if (y < 10 && !(typeof age === "number" && age >= 50)) base = 21;
  else base = 30;
  if (isDisabled) base = 45;
  if (isRemote) base += 7;
  return base;
}

// Accrual is prorated inside the leave year (calendar year) from the later of
// the hire date and January 1st of the reference year, up to the reference date.
export function buildLedger({ hireDate, refDate, age = null, isDisabled = false, isRemote = false, usedDays = 0, carriedOver = 0, monthlyWage = null }) {
  const hire = parseISODate(hireDate, "تاريخ التعيين");
  const ref = parseISODate(refDate, "تاريخ المرجع");
  if (ref.getTime() < hire.getTime()) throw new RangeError("تاريخ المرجع يجب أن يكون بعد تاريخ التعيين أو مساويًا له.");
  const used = nonNegativeInt(usedDays, "أيام المستخدمة");
  const carried = nonNegativeInt(carriedOver, "المرحَّل من العام السابق");
  const ageNum = age === null || age === "" ? null : nonNegativeInt(age, "العمر", 100);
  const serviceYears = (ref.getTime() - hire.getTime()) / (365.25 * 86400000);
  const annual = entitlement({ serviceYears, age: ageNum, isDisabled, isRemote });
  const jan1 = Date.UTC(ref.getUTCFullYear(), 0, 1);
  const accrualStart = Math.max(hire.getTime(), jan1);
  const yearDays = Math.max(1, daysBetween(new Date(jan1), new Date(Date.UTC(ref.getUTCFullYear() + 1, 0, 1))));
  const workedInYear = Math.min(daysBetween(new Date(accrualStart), ref), yearDays);
  const accrued = Math.round((annual * workedInYear) / yearDays * 100) / 100;
  const remaining = Math.round((carried + accrued - used) * 100) / 100;
  const warnings = [];
  if (remaining < 0) warnings.push("الرصيد سالب: المستخدم تجاوز المستحق المتراكم بـ" + Math.abs(remaining) + " يومًا. راجع الترحيل أو الاستحقاق.");
  if (carried > 0 && serviceYears < 1) warnings.push("ترحيل رصيد قبل إتمام سنة الخدمة الأولى أمر استثنائي في قانون 14/2025؛ تأكد من سياسة شركتك.");
  let payoutValue = null;
  if (monthlyWage !== null && monthlyWage !== "") {
    const wage = Number(monthlyWage);
    if (!Number.isFinite(wage) || wage <= 0 || wage > 10000000) throw new RangeError("الراتب الشهري يجب أن يكون رقمًا موجبًا.");
    const daily = (wage * 12) / 365;
    payoutValue = Math.round(Math.max(remaining, 0) * daily);
  }
  return {
    annual, accrued, used, carriedOver: carried, remaining,
    serviceYears: Math.round(serviceYears * 100) / 100,
    payoutValue, warnings,
    isDisabled, isRemote,
  };
}
