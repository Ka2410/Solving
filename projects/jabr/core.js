// جبر — أدوات مدرسية: تبسيط الجذور التربيعية، العشري الدوري إلى كسر، الكسر المختلط والتبسيط.
// تبسيط الجذر: إخراج أكبر مربع كامل — 72 = 36×2 → 6√2.
// العشري الدوري: x = 0.1(6) → (16−1)/90 = 1/6 (ضرب بمرفوعات 10 حتى تصطف الأدوار ثم طرح).
// المصادر (اطلعت عليها 2026-12-23):
// - calculatorsoup.com/calculators/math/decimal-to-fraction-calculator.php — خطوات المعادلتين x و10^n·x.
// - rapidtables.com/convert/number/decimal-to-fraction.html — الكسر المبسّط والعدد المختلط.

export function gcd(a, b) {
  let x = Math.abs(Math.trunc(a)), y = Math.abs(Math.trunc(b));
  while (y) { const t = x % y; x = y; y = t; }
  return x;
}

export function simplifySqrt(n) {
  const N = Number(n);
  if (!Number.isInteger(N) || N < 0 || N > 1e12) throw new RangeError("العدد: صحيح بين 0 و10^12.");
  let coef = 1, radicand = N;
  for (let i = 2; i * i <= radicand; i++) {
    while (radicand % (i * i) === 0) { radicand /= i * i; coef *= i; }
  }
  return { coef, radicand };
}

export function parseRepeating(s) {
  if (typeof s !== "string") throw new RangeError("العدد: أدخل نصًا مثل 0.1(6).");
  const m = s.trim().match(/^(-?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?$/);
  if (!m) throw new RangeError("الصيغة: مثل 0.3(3) أو 1.2(34) أو 0.25.");
  const sign = m[1] === "-" ? -1 : 1;
  const intPart = m[2] || "0";
  const nonRep = m[3] || "";
  const rep = m[4] || "";
  if (rep.length > 9) throw new RangeError("الدور المتكرر: حتى 9 أرقام.");
  if (nonRep.length > 12) throw new RangeError("الجزء غير المتكرر: طويل جدًا.");
  return { sign, intPart, nonRep, rep };
}

export function repeatingToFraction(s) {
  const { sign, intPart, nonRep, rep } = parseRepeating(s);
  let numerator, denominator;
  if (rep === "") {
    const digits = (intPart === "0" ? "" : intPart) + nonRep;
    numerator = BigInt(digits === "" ? 0 : digits);
    denominator = BigInt("1" + "0".repeat(nonRep.length));
  } else {
    const top = BigInt((intPart === "0" ? "" : intPart) + nonRep + rep || "0");
    const bottom = BigInt((intPart === "0" ? "" : intPart) + nonRep || "0");
    numerator = top - bottom;
    denominator = BigInt("1" + "0".repeat(nonRep.length)) * (BigInt("1" + "0".repeat(rep.length)) - 1n);
  }
  const d = gcd(Number(numerator), Number(denominator)) || 1;
  return { num: sign * Number(numerator / BigInt(d)), den: Number(denominator / BigInt(d)) };
}

export function mixedFromFraction(num, den) {
  const N = Number(num), D = Number(den);
  if (!Number.isInteger(N) || !Number.isInteger(D) || D === 0) throw new RangeError("الكسر: بسط صحيح ومقام صحيح لا يساوي صفرًا.");
  const sign = (N < 0) !== (D < 0) ? -1 : 1;
  const n = Math.abs(N), d = Math.abs(D);
  const g = gcd(n, d) || 1;
  const rn = n / g, rd = d / g;
  const whole = Math.floor(rn / rd);
  const rem = rn % rd;
  return { sign, whole, num: rem, den: rd, improper: { num: sign * rn, den: rd } };
}
