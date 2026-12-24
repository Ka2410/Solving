export const DEFAULT_PAGES = 604;
function validPage(p, pages) {
  const n = Number(p);
  if (!Number.isFinite(n) || n < 1 || n > pages) throw new RangeError('bad');
  return n;
}
export function parseISO(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ''))) throw new RangeError('bad');
  const d = new Date(iso + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) throw new RangeError('bad');
  return d;
}
export function addDays(iso, n) {
  const d = parseISO(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function daysBetween(fromISO, toISOStr) {
  return Math.round((parseISO(toISOStr) - parseISO(fromISO)) / 86400000);
}
export function planByDate({ startPage, endDate, today, pages = DEFAULT_PAGES }) {
  const sp = validPage(startPage, pages);
  const remaining = pages - sp + 1;
  const days = daysBetween(today, endDate);
  if (days < 0) throw new RangeError('bad');
  if (days === 0) throw new RangeError('bad');
  const perDayExact = remaining / days;
  return { remaining, days, perDayExact: Math.round(perDayExact * 100) / 100, perDay: Math.ceil(perDayExact), ajza: Math.round((remaining / 20) * 10) / 10 };
}
export function planByRate({ startPage, perDay, today, pages = DEFAULT_PAGES }) {
  const sp = validPage(startPage, pages);
  const rate = Number(perDay);
  if (!Number.isFinite(rate) || rate <= 0) throw new RangeError('bad');
  const remaining = pages - sp + 1;
  const days = Math.ceil(remaining / rate);
  return { remaining, days, finish: addDays(today, days - 1), ajza: Math.round((remaining / 20) * 10) / 10, lastDayPages: Math.round((remaining - (days - 1) * rate) * 100) / 100 };
}
export function progress({ startPage, perDay, startDate, today, pages = DEFAULT_PAGES }) {
  const sp = validPage(startPage, pages);
  const rate = Number(perDay);
  if (!Number.isFinite(rate) || rate <= 0) throw new RangeError('bad');
  const elapsed = daysBetween(startDate, today);
  if (elapsed < 0) throw new RangeError('bad');
  const expected = sp + rate * elapsed;
  const expectedPage = Math.min(pages, Math.floor(expected));
  return {
    elapsed, expectedPage, expectedTotal: Math.min(pages, expected),
    done: Math.round(Math.min(100, (sp - 1 + rate * elapsed) / pages * 1000)) / 10,
    remaining: Math.max(0, pages - Math.floor(expected) + 1),
    finished: expected >= pages
  };
}