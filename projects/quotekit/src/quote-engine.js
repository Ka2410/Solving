export function toAmount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

export function calculateQuote(items, discountPercent = 0, taxPercent = 0) {
  const normalized = items.map((item) => ({
    description: String(item.description ?? ""),
    quantity: toAmount(item.quantity),
    unitPrice: toAmount(item.unitPrice),
  }));
  const subtotal = normalized.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const discountRate = Math.min(100, toAmount(discountPercent)) / 100;
  const discount = subtotal * discountRate;
  const taxable = Math.max(0, subtotal - discount);
  const taxRate = Math.min(100, toAmount(taxPercent)) / 100;
  const tax = taxable * taxRate;
  return {
    items: normalized,
    subtotal: roundMoney(subtotal),
    discount: roundMoney(discount),
    taxable: roundMoney(taxable),
    tax: roundMoney(tax),
    total: roundMoney(taxable + tax),
  };
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
