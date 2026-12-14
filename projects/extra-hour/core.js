export const RATES = Object.freeze({ day: 1.35, night: 1.7, rest: 2.0 });
export const MAX_DAY_HOURS = 24;
export const OVERTIME_FLAG_THRESHOLD = 2;

export function moneyToPiastres(value, label = "المبلغ") {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e10) throw new RangeError(label + " يجب أن يكون رقمًا غير سالب ومعقولًا.");
    return Math.round((value + Number.EPSILON) * 100);
  }
  const raw = String(value ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/٫/g, ".").replace(/,/g, "").replace(/(?:جنيه|ج\.م|EGP|LE)/gi, "").trim();
  if (!raw) return 0;
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) throw new TypeError(label + " غير صالح. أدخل رقمًا غير سالب بحد أقصى منزلتين عشريتين.");
  const [whole, fraction = ""] = raw.split(".");
  const major = Number(whole);
  if (!Number.isSafeInteger(major) || major > 1e10) throw new RangeError(label + " كبير جدًا.");
  return major * 100 + Number((fraction + "00").slice(0, 2));
}

export function parseHours(value, label = "الساعات") {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/٫/g, "."));
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + " يجب أن تكون رقمًا غير سالب.");
  if (n > MAX_DAY_HOURS) throw new RangeError(label + " لا يمكن أن تتجاوز " + MAX_DAY_HOURS + " ساعة في اليوم.");
  return Math.round(n * 60);
}

export function estimateHourlyWage(monthlyWage, scheme = "208") {
  const pia = moneyToPiastres(monthlyWage, "الأجر الشهري");
  if (pia === 0) return 0;
  if (scheme === "manual") throw new TypeError("مع الوضع اليدوي أدخل أجر الساعة مباشرة.");
  const hours = Number(scheme);
  if (![208, 240].includes(hours)) throw new TypeError("طريقة الاشتقاق غير معروفة.");
  return Math.round(pia / hours);
}

function payFor(hourlyPia, minutes, rateBp) {
  if (hourlyPia <= 0 || minutes <= 0) return 0;
  return Math.round((hourlyPia * minutes * rateBp) / (60 * 10000));
}

export function computeOvertime({ hourlyWagePia, entries = [], restMultiplier = RATES.rest }) {
  if (!Number.isSafeInteger(hourlyWagePia) || hourlyWagePia < 0) throw new TypeError("أجر الساعة غير صالح.");
  if (!Array.isArray(entries)) throw new TypeError("الإدخالات يجب أن تكون قائمة.");
  const restBp = Math.round(Number(restMultiplier) * 10000);
  if (!Number.isFinite(restBp) || restBp < 10000) throw new TypeError("مضاعف يوم الراحة يجب أن يكون 1.0 على الأقل.");
  let totalPia = 0;
  const warnings = [];
  const lines = entries.map((entry, index) => {
    if (!entry || typeof entry !== "object") throw new TypeError("الإدخال رقم " + (index + 1) + " غير صالح.");
    const dayMin = parseHours(entry.dayHours, "الساعات النهارية في الإدخال " + (index + 1));
    const nightMin = parseHours(entry.nightHours, "الساعات الليلية في الإدخال " + (index + 1));
    const label = String(entry.label ?? "يوم " + (index + 1)).slice(0, 60);
    if (dayMin + nightMin > MAX_DAY_HOURS * 60) throw new RangeError("مجموع الساعات في الإدخال " + (index + 1) + " يتجاوز 24 ساعة.");
    if (dayMin + nightMin === 0) throw new RangeError("الإدخال رقم " + (index + 1) + " لا يحتوي على أي ساعات.");
    let dayPia, nightPia;
    if (entry.restDay) {
      dayPia = payFor(hourlyWagePia, dayMin, restBp);
      nightPia = payFor(hourlyWagePia, nightMin, restBp);
      warnings.push("الإدخال «" + label + "» في يوم راحة/عطلة: احتُسب بمضاعف " + (restBp / 10000) + "×. راجع عقدك والقانون؛ قواعد يوم الراحة لها نصوص خاصة.");
    } else {
      dayPia = payFor(hourlyWagePia, dayMin, 13500);
      nightPia = payFor(hourlyWagePia, nightMin, 17000);
      if (dayMin + nightMin > OVERTIME_FLAG_THRESHOLD * 60) {
        warnings.push("الإدخال «" + label + "» يتجاوز ساعتين في يوم واحد. مصادر مهنية تذكر حدًا لساعات العمل الإضافي اليومية؛ راجع القانون وعقدك.");
      }
      if (nightMin > 0) {
        warnings.push("الإدخال «" + label + "»: احتُسب الساعات التي أدخلتها ليلية بـ 170%. تحديد «الليل» بين الغروب والشروق مسؤوليتك.");
      }
    }
    const linePia = dayPia + nightPia;
    totalPia = Number.isSafeInteger(totalPia + linePia) ? totalPia + linePia : totalPia;
    if (!Number.isSafeInteger(totalPia)) throw new RangeError("الإجمالي كبير جدًا.");
    return { label, dayMinutes: dayMin, nightMinutes: nightMin, restDay: Boolean(entry.restDay), dayPia, nightPia, linePia };
  });
  return { lines, totalPia, warnings: Object.freeze([...warnings]) };
}

export function formatEGP(pia, locale = "ar-EG") {
  if (!Number.isSafeInteger(pia)) throw new TypeError("المبلغ يجب أن يكون أعدادًا صحيحة من القروش.");
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EGP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pia / 100);
}
