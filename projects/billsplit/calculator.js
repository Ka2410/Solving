function numericValue(value, name) {
  if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) {
    throw new RangeError(name + " is required.");
  }
  const number = Number(value);
  if (!Number.isFinite(number)) throw new RangeError(name + " must be a finite number.");
  return number;
}
function toCents(value, name) {
  const number = numericValue(value, name);
  if (number < 0) throw new RangeError(name + " must be a non-negative number.");
  if (number > 1_000_000_000) throw new RangeError(name + " is too large.");
  const decimal = String(value).trim();
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal)) throw new RangeError(name + " must use decimal notation.");
  const [whole, fraction = ""] = decimal.split(".");
  const digits = fraction.replace(/0+$/, "");
  if (digits.length > 2) throw new RangeError(name + " supports at most two decimal places.");
  return Number(whole || 0) * 100 + Number(digits.padEnd(2, "0"));
}
function percentage(baseCents, rate, name) {
  const value = numericValue(rate, name);
  if (value < 0 || value > 100) throw new RangeError(name + " must be between 0 and 100.");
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
  const baseShare = Math.floor(total / people);
  const remainder = total % people;
  const shares = Array.from({ length: people }, (_, index) => baseShare + (index < remainder ? 1 : 0));
  return {
    subtotal, discount, discounted, tax, service, tip, total,
    baseShare, remainder, shares,
    sumShares: shares.reduce((sum, share) => sum + share, 0)
  };
}
const supportedCurrencies = typeof Intl.supportedValuesOf === "function" ? new Set(Intl.supportedValuesOf("currency")) : null;
const currencyFormatters = new Map();
export function formatMoney(cents, currency = "EGP") {
  if (!Number.isSafeInteger(cents) || cents < 0) throw new RangeError("Money must be a non-negative integer number of cents.");
  const code = String(currency).trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) throw new RangeError("Use a three-letter currency code.");
  if (supportedCurrencies && !supportedCurrencies.has(code)) {
    throw new RangeError("Use a supported currency code.");
  }
  const formatter = currencyFormatters.get(code) || new Intl.NumberFormat("en", { style: "currency", currency: code });
  if (formatter.resolvedOptions().maximumFractionDigits !== 2) {
    throw new RangeError("BillSplit supports currencies with two decimal places.");
  }
  currencyFormatters.set(code, formatter);
  return formatter.format(cents / 100);
}

export function participantNames(raw, count) {
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw new RangeError("Participant count is invalid.");
  if (raw === null || raw === undefined || String(raw).trim() === "") return Array.from({length:count},(_,i)=>"Person "+(i+1));
  const names=String(raw).split(/\r?\n/).map(name=>name.trim());
  if(names.length!==count) throw new RangeError("Enter exactly "+count+" names, one per line, or leave the field empty.");
  if(names.some(name=>!name)) throw new RangeError("Participant names cannot be blank.");
  if(names.some(name=>name.length>60)) throw new RangeError("Each participant name must be 60 characters or fewer.");
  return names;
}
