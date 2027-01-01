const NL = String.fromCharCode(10);
export function parsePairs(text) {
  const lines = String(text || '').split(NL).map(line => line.trim()).filter(Boolean);
  if (!lines.length) throw new Error('أدخل أسئلتك، سؤالًا وإجابته في كل سطر مفصولين بـ |.');
  if (lines.length > 60) throw new Error('الحد 60 سؤالًا في الورقة.');
  return lines.map((line, i) => {
    const parts = line.split('|');
    if (parts.length !== 2) throw new Error('السطر ' + (i + 1) + ': اكتب السؤال ثم | ثم الإجابة.');
    const q = parts[0].trim(), a = parts[1].trim();
    if (!q || q.length > 200) throw new Error('السطر ' + (i + 1) + ': السؤال مطلوب (حتى 200 حرف).');
    if (!a || a.length > 80) throw new Error('السطر ' + (i + 1) + ': الإجابة مطلوبة (حتى 80 حرفًا).');
    return { q, a };
  });
}
export function seededShuffle(items, seed) {
  if (!Array.isArray(items)) throw new Error('قائمة غير صالحة.');
  const s = Math.floor(Number(seed));
  if (!Number.isFinite(s) || s < 1 || s > 2147483647) throw new Error('البذرة رقم بين 1 و2147483647.');
  const out = items.slice();
  let state = s % 2147483647;
  const next = () => { state = (state * 48271) % 2147483647; return state / 2147483647; };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
export function buildVersions(pairs, count, seed) {
  if (!Array.isArray(pairs) || !pairs.length) throw new Error('لا توجد أسئلة.');
  const n = Number(count);
  if (!Number.isInteger(n) || n < 1 || n > 4) throw new Error('عدد النسخ من 1 إلى 4.');
  const s = Math.floor(Number(seed));
  if (!Number.isFinite(s) || s < 1 || s > 2147483647) throw new Error('البذرة رقم بين 1 و2147483647.');
  const labels = ['أ', 'ب', 'ج', 'د'];
  return Array.from({ length: n }, (_, v) => {
    const order = seededShuffle(pairs, s + v * 7919);
    return {
      label: labels[v],
      items: order.map((pair, i) => ({ n: i + 1, q: pair.q })),
      key: order.map((pair, i) => ({ n: i + 1, a: pair.a })),
    };
  });
}
export function sameOrder(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((item, i) => item.q === b[i].q);
}