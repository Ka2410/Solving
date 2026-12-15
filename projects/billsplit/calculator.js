function toCents(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new RangeError(name + " must be a non-negative number.");
  if (number > 1_000_000_000) throw new RangeError(name + " is too large.");
  return Math.round((number + Number.EPSILON) * 100);
}
function percentage(baseCents, rate, name) {
  const value = Number(rate);
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError(name + " must be between 0 and 100.");
  return Math.round(baseCents * value / 100);
}
export function calculateBill(input) {
  const subtotal = toCents(input.subtotal, "Subtotal");
  const people = Number(input.people);
  if (!Number.isInteger(people) || people < 1 || people > 1000) throw new RangeError("People must be a whole number from 1 to 1000.");
  const discount = percentage(subtotal, input.discount ?? 0, "Discount");
  if (discount > subtotal) throw new RangeError("Discount cannot exceed the subtotal.");
  const discounted = subtotal - discount;
  const tax = percentage(discounted, input.tax ?? 0, "Tax");
  const service = percentage(discounted, input.service ?? 0, "Service charge");
  const tip = percentage(discounted, input.tip ?? 0, "Tip");
  const total = discounted + tax + service + tip;
  let weights = input.weights == null ? Array(people).fill(1) : input.weights.map(Number);
  if (!Array.isArray(input.weights) && input.weights != null) throw new RangeError("Weights must be a list.");
  if (weights.length !== people || weights.some(weight => !Number.isFinite(weight) || weight <= 0 || weight > 1000000)) {
    throw new RangeError("Enter exactly one positive weight (up to 1,000,000) for each person.");
  }
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  if (!Number.isFinite(weightTotal)) throw new RangeError("The combined weights are too large.");
  const exactShares = weights.map(weight => total * weight / weightTotal);
  const shares = exactShares.map(Math.floor);
  let remainder = total - shares.reduce((sum, share) => sum + share, 0);
  const priority = exactShares.map((exact, index) => ({ index, fraction: exact - shares[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let i = 0; i < remainder; i++) shares[priority[i].index]++;
  const baseShare = Math.floor(total / people);
  return {
    subtotal, discount, discounted, tax, service, tip, total,
    baseShare, remainder, shares, weights,
    sumShares: shares.reduce((sum, share) => sum + share, 0)
  };
}
export function formatMoney(cents, currency = "EGP") {
  if (!Number.isSafeInteger(cents) || cents < 0) throw new RangeError("Money must be a non-negative integer number of cents.");
  const code = String(currency).trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) throw new RangeError("Use a three-letter currency code.");
  return new Intl.NumberFormat("en", { style: "currency", currency: code }).format(cents / 100);
}
