export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/٬/g, ",");
}

export function parsePrice(value, label = "Price") {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e7) throw new RangeError(`${label} must be finite and non-negative.`);
    const scaled = value * 100, cents = Math.round(scaled);
    if (Math.abs(scaled - cents) > Number.EPSILON * Math.max(1, scaled) * 4) {
      throw new TypeError(label + " must have up to two decimals.");
    }
    return cents;
  }
  let raw = normalizeDigits(value).trim();
  if (/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?$/.test(raw)) raw = raw.replace(/[ \u00a0\u202f]/g, "");
  if (!raw) throw new TypeError(`${label} must not be empty.`);
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
  else if (raw.includes(",")) raw = raw.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new TypeError(`${label} must be a non-negative price with up to two decimals.`);
  const [whole, fraction = ""] = raw.split(".");
  const cents = Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  if (!Number.isSafeInteger(cents) || cents > 1e9) throw new RangeError(label + " is too large.");
  return cents;
}

export function addItem(basket, name, unit = "") {
  const trimmed = String(name ?? "").trim();
  if (!trimmed) throw new TypeError("Item name must not be empty.");
  if (basket.items.some(item => item.name === trimmed)) {
    throw new TypeError("Item already exists in the basket.");
  }
  const item = { id: basket.items.length + 1, name: trimmed, unit: String(unit ?? "").trim() };
  basket.items.push(item);
  return item;
}

export function recordPrice(log, itemId, { date, shop, price }) {
  if (!Number.isInteger(itemId) || itemId < 1) throw new TypeError("Item id must be an integer.");
  const iso = normalizeDigits(date).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new TypeError("Date must use the YYYY-MM-DD form.");
  const dateValue = new Date(iso + "T00:00:00Z");
  if (!Number.isFinite(dateValue.getTime()) || dateValue.toISOString().slice(0, 10) !== iso) throw new RangeError("Date is not a valid calendar day.");
  const shopName = String(shop ?? "").trim();
  if (!shopName) throw new TypeError("Shop must not be empty.");
  const pricePiastres = parsePrice(price, "Price");
  const entry = { itemId, date: iso, shop: shopName, pricePiastres };
  if (!log.entries) log.entries = [];
  log.entries.push(entry);
  return entry;
}

export function basketTotals(basket, log) {
  const byItem = new Map();
  for (const entry of log.entries) {
    let bucket = byItem.get(entry.itemId);
    if (!bucket) {
      bucket = {
        itemId: entry.itemId,
        firstDate: entry.date,
        firstPiastres: entry.pricePiastres,
        latestDate: entry.date,
        latestPiastres: entry.pricePiastres,
        minPiastres: entry.pricePiastres,
        maxPiastres: entry.pricePiastres,
        count: 0,
      };
      byItem.set(entry.itemId, bucket);
    }
    bucket.count += 1;
    if (entry.date < bucket.firstDate) {
      bucket.firstDate = entry.date;
      bucket.firstPiastres = entry.pricePiastres;
    }
    if (entry.date >= bucket.latestDate) {
      bucket.latestDate = entry.date;
      bucket.latestPiastres = entry.pricePiastres;
    }
    bucket.minPiastres = Math.min(bucket.minPiastres, entry.pricePiastres);
    bucket.maxPiastres = Math.max(bucket.maxPiastres, entry.pricePiastres);
  }
  const rows = basket.items.map(item => {
    const stats = byItem.get(item.id) ?? null;
    const change = stats && stats.firstPiastres
      ? Math.round(((stats.latestPiastres - stats.firstPiastres) / stats.firstPiastres) * 1000) / 10
      : null;
    return { item, ...stats, changePercent: change };
  }).filter(row => row.count);
  const firstTotalPiastres = rows.reduce((sum, row) => sum + (row.firstPiastres ?? 0), 0);
  const latestTotalPiastres = rows.reduce((sum, row) => sum + row.latestPiastres, 0);
  return {
    rows,
    firstTotalPiastres,
    latestTotalPiastres,
    changePercent: firstTotalPiastres === 0 ? null : Math.round(((latestTotalPiastres - firstTotalPiastres) / firstTotalPiastres) * 1000) / 10,
  };
}

export function cheapestShopPerItem(log, basket) {
  const result = [];
  for (const item of basket.items) {
    const entries = log.entries.filter(e => e.itemId === item.id);
    if (entries.length === 0) continue;
    const cheapest = entries.reduce((best, entry) => (entry.pricePiastres < best.pricePiastres ? entry : best));
    result.push({ item, shop: cheapest.shop, pricePiastres: cheapest.pricePiastres, date: cheapest.date });
  }
  return result;
}

export function formatEGP(piastres) {
  if (!Number.isInteger(piastres) || piastres < 0) throw new RangeError("Piastres must be a non-negative integer.");
  return `${(piastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م`;
}
