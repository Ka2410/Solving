export const UNITS = Object.freeze({
  weight: {
    mg: { factor: 0.001, label: "mg" },
    g: { factor: 1, label: "g" },
    kg: { factor: 1000, label: "kg" },
    oz: { factor: 28.349523125, label: "oz" },
    lb: { factor: 453.59237, label: "lb" }
  },
  volume: {
    ml: { factor: 1, label: "ml" },
    l: { factor: 1000, label: "L" },
    floz: { factor: 29.5735295625, label: "fl oz" },
    gal: { factor: 3785.411784, label: "gal" }
  },
  count: {
    item: { factor: 1, label: "items" },
    sheet: { factor: 1, label: "sheets" },
    load: { factor: 1, label: "loads" },
    use: { factor: 1, label: "uses" }
  }
});

const STANDARD_UNITS = Object.freeze({ weight: 100, volume: 100, count: 1 });

export function calculateOffer({ price, quantity, unit, family, packs = 1, usablePercent = 100 }) {
  const unitInfo = UNITS[family]?.[unit];
  if (!unitInfo) throw new RangeError("Choose a supported unit and unit family.");
  if (![price, quantity, packs, usablePercent].every(Number.isFinite)) {
    throw new RangeError("Offer values must be finite numbers.");
  }
  if (price < 0 || quantity <= 0 || !Number.isInteger(packs) || packs < 1 || usablePercent <= 0 || usablePercent > 100) {
    throw new RangeError("Price, quantity, pack count, and usable share are outside the allowed range.");
  }
  const offeredAmount = quantity * unitInfo.factor * packs;
  const usableAmount = offeredAmount * (usablePercent / 100);
  const standardAmount = STANDARD_UNITS[family];
  const unitPrice = price * standardAmount / usableAmount;
  const estimatedWasteCost = price * (1 - usablePercent / 100);
  if (![offeredAmount, usableAmount, unitPrice, estimatedWasteCost].every(Number.isFinite) || usableAmount <= 0) {
    throw new RangeError("The requested values are too large or too small to compare safely.");
  }
  return {
    offeredAmount,
    usableAmount,
    standardAmount,
    unitPrice,
    estimatedWasteCost,
    spend: price
  };
}

export function rankOffers(offers) {
  const valid = offers.map((offer, index) => ({ ...offer, index })).filter((offer) => offer.unitPrice !== null && Number.isFinite(offer.unitPrice));
  if (!valid.length) return [];
  const countUnits = new Set(valid.filter((offer) => offer.family === "count").map((offer) => offer.unit));
  if (countUnits.size > 1) throw new RangeError("Count offers must use the same unit to be compared.");
  const lowest = Math.min(...valid.map((offer) => offer.unitPrice));
  return valid.map((offer) => ({ ...offer, isBest: Math.abs(offer.unitPrice - lowest) < 1e-10 }));
}

export function savingsPercent(bestPrice, nextPrice) {
  if (![bestPrice, nextPrice].every(Number.isFinite) || bestPrice < 0 || nextPrice <= 0 || bestPrice > nextPrice) {
    throw new RangeError("Provide a non-negative best price no greater than a positive next price.");
  }
  return (1 - bestPrice / nextPrice) * 100;
}

export function formatQuantity(baseAmount, family, locale = "en") {
  if (!Number.isFinite(baseAmount) || baseAmount < 0 || !UNITS[family]) return "—";
  const value = family === "weight" || family === "volume" ? baseAmount / 1000 : baseAmount;
  const unit = family === "weight" ? "kg" : family === "volume" ? "L" : "items";
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)} ${unit}`;
}
