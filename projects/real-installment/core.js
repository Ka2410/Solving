/** What an installment offer really costs. Fees are paid at purchase. */
export function analyze({ cash, down = 0, monthly, months, fees = 0 }) {
  const ok = v => Number.isFinite(v) && v >= 0;
  if (![cash, down, monthly, fees].every(ok) || !(cash > 0) || !(monthly > 0) || !Number.isInteger(months) || months < 1 || months > 360) throw new RangeError("راجع الأرقام: السعر والقسط أكبر من صفر، والشهور من 1 لـ360.");
  const financed = cash - down - fees;
  if (financed <= 0) throw new RangeError("المقدم والمصاريف لازم يكونوا أقل من سعر الكاش.");
  const paid = monthly * months;
  const total = down + fees + paid;
  const present = r => (r === 0 ? paid : monthly * (1 - (1 + r) ** -months) / r);
  let low = 0, high = 1;
  if (paid > financed) {
    while (present(high) > financed && high < 1e6) high *= 2;
    for (let i = 0; i < 200; i++) {
      const mid = (low + high) / 2;
      if (present(mid) > financed) low = mid;
      else high = mid;
    }
  }
  const rate = paid > financed ? (low + high) / 2 : 0;
  return {
    total, extra: total - cash,
    monthlyRate: rate, annualRate: (1 + rate) ** 12 - 1,
    flatYearly: Math.max(0, paid - financed) / financed / (months / 12),
  };
}
