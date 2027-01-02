const MAX_ROWS = 1000;
const MAX_AMOUNT = 1_000_000_000_000;

function participant(value) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 80) {
    throw new Error("اسم المشارك مطلوب وبحد أقصى 80 حرفًا.");
  }
  return value.trim().normalize("NFC");
}

export function parseTransfers(source) {
  if (typeof source !== "string" || source.length > 250_000) throw new Error("النص أكبر من الحد المسموح.");
  let rows;
  try { rows = JSON.parse(source); } catch { throw new Error("JSON غير صالح."); }
  if (!Array.isArray(rows) || rows.length > MAX_ROWS) throw new Error("أدخل مصفوفة لا تتجاوز 1000 تحويل.");
  return rows.map((row, index) => {
    try {
      if (!row || typeof row !== "object" || Array.isArray(row)) throw new Error("التحويل يجب أن يكون كائنًا.");
      const from = participant(row.from), to = participant(row.to);
      if (from === to) throw new Error("المرسل والمستلم يجب أن يختلفا.");
      if (typeof row.currency !== "string" || !/^[A-Z]{3}$/.test(row.currency)) throw new Error("رمز العملة ثلاثة أحرف إنجليزية كبيرة.");
      if (!Number.isSafeInteger(row.amountMinor) || row.amountMinor <= 0 || row.amountMinor > MAX_AMOUNT) {
        throw new Error("المبلغ عدد صحيح موجب بوحدات العملة الصغرى وبحد أقصى تريليون.");
      }
      return { from, to, currency: row.currency, amountMinor: row.amountMinor };
    } catch (error) { throw new Error("الصف " + (index + 1) + " — " + error.message); }
  });
}

function key(parts) { return JSON.stringify(parts); }
function totals(rows) {
  const balances = new Map(), paths = new Map();
  for (const { from, to, currency, amountMinor } of rows) {
    for (const [name, delta] of [[from, -amountMinor], [to, amountMinor]]) {
      const id = key([currency, name]);
      const value = (balances.get(id) || 0) + delta;
      if (!Number.isSafeInteger(value)) throw new Error("إجمالي خارج النطاق الآمن.");
      balances.set(id, value);
    }
    const id = key([currency, from, to]);
    const value = (paths.get(id) || 0) + amountMinor;
    if (!Number.isSafeInteger(value)) throw new Error("إجمالي خارج النطاق الآمن.");
    paths.set(id, value);
  }
  return { balances, paths };
}

function differences(a, b) {
  return [...new Set([...a.keys(), ...b.keys()])].sort().flatMap(id => {
    const before = a.get(id) || 0, after = b.get(id) || 0;
    return before === after ? [] : [{ key: JSON.parse(id), before, after }];
  });
}

export function compareTransfers(before, after) {
  const a = totals(before), b = totals(after);
  const balances = differences(a.balances, b.balances);
  const paths = differences(a.paths, b.paths);
  return { status: balances.length ? "changed" : paths.length ? "rerouted" : "same", balances, paths };
}
