const DELIMITERS = [',', ';', '\t', '|'];

export function detectDelimiter(input) {
  const text = String(input ?? '').replace(/^\uFEFF/, '');
  const sample = text.split(/\r?\n/, 12).filter(line => line.trim());
  if (!sample.length) return ',';
  let best = ',', bestScore = -1;
  for (const delimiter of DELIMITERS) {
    const counts = sample.map(line => countOutsideQuotes(line, delimiter));
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance = counts.reduce((a, b) => a + (b - mean) ** 2, 0) / counts.length;
    const score = mean > 0 ? mean - variance * 0.35 : -1;
    if (score > bestScore) { bestScore = score; best = delimiter; }
  }
  return best;
}
function countOutsideQuotes(line, delimiter) {
  let quoted = false, count = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') {
      if (quoted && line[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted && line[i] === delimiter) count++;
  }
  return count;
}
export function parseCSV(input, delimiter) {
  const text = String(input ?? '').replace(/^\uFEFF/, '');
  if (!text.length) return { headers: [], rows: [], delimiter: delimiter ?? ',' };
  const sep = delimiter ?? detectDelimiter(text);
  const records = [];
  let row = [], field = '', quoted = false, afterQuote = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; afterQuote = true; }
      } else field += char;
      continue;
    }
    if (afterQuote && char !== sep && char !== '\r' && char !== '\n' && char !== ' ' && char !== '\t')
      throw new Error(`Unexpected character after closing quote at position ${i + 1}.`);
    if (char === '"' && field.length === 0) { quoted = true; afterQuote = false; }
    else if (char === sep) { row.push(field); field = ''; afterQuote = false; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field); records.push(row); row = []; field = ''; afterQuote = false;
    } else { field += char; afterQuote = false; }
  }
  if (quoted) throw new Error('This CSV has an unclosed quoted field. Check the source file and try again.');
  if (field.length || row.length || afterQuote) { row.push(field); records.push(row); }
  while (records.length && records.at(-1).every(value => value === '')) records.pop();
  if (!records.length) return { headers: [], rows: [], delimiter: sep };
  const rawHeaders = records.shift();
  const width = Math.max(rawHeaders.length, ...records.map(record => record.length));
  const headers = Array.from({ length: width }, (_, i) => String(rawHeaders[i] ?? '').trim() || `Column ${i + 1}`);
  const used = new Map();
  const uniqueHeaders = headers.map(name => {
    const count = (used.get(name) ?? 0) + 1; used.set(name, count);
    return count === 1 ? name : `${name} (${count})`;
  });
  const rows = records.map(record => Array.from({ length: width }, (_, i) => String(record[i] ?? '')));
  return { headers: uniqueHeaders, rows, delimiter: sep };
}
export function countDuplicates(rows) {
  const seen = new Set(); let duplicates = 0;
  for (const row of rows) { const key = JSON.stringify(row); if (seen.has(key)) duplicates++; else seen.add(key); }
  return duplicates;
}
export function profileData(headers, rows) {
  const cells = rows.flat();
  const emptyCells = cells.filter(value => value.trim() === '').length;
  const duplicateCount = countDuplicates(rows);
  const completeness = cells.length ? Math.round(((cells.length - emptyCells) / cells.length) * 100) : 100;
  const duplicateRate = rows.length ? duplicateCount / rows.length : 0;
  const score = Math.max(0, Math.min(100, Math.round(completeness * (1 - duplicateRate * 0.5))));
  const columns = headers.map((name, i) => {
    const values = rows.map(row => row[i] ?? '');
    return { name, blanks: values.filter(v => v.trim() === '').length, unique: new Set(values.filter(v => v.trim() !== '')).size, total: values.length };
  });
  return { rowCount: rows.length, columnCount: headers.length, emptyCells, duplicateCount, completeness, score, columns };
}
export function trimWhitespace(headers, rows) {
  let changed = 0;
  const next = rows.map(row => row.map(value => {
    const cleaned = value.replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\u00A0/g, ' ').trim();
    if (cleaned !== value) changed++;
    return cleaned;
  }));
  return { rows: next, changed };
}
export function removeEmptyRows(rows) {
  const next = rows.filter(row => row.some(value => value.trim() !== ''));
  return { rows: next, removed: rows.length - next.length };
}
export function removeExactDuplicates(rows) {
  const seen = new Set();
  const next = rows.filter(row => { const key = JSON.stringify(row); if (seen.has(key)) return false; seen.add(key); return true; });
  return { rows: next, removed: rows.length - next.length };
}
export function serializeCSV(headers, rows, delimiter = ',') {
  const quote = value => {
    const text = String(value ?? '');
    return /["\r\n]/.test(text) || text.includes(delimiter) || /^\s|\s$/.test(text)
      ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [headers, ...rows].map(row => row.map(quote).join(delimiter)).join('\r\n');
}

/**
 * Find repeated, non-empty values in one selected identifier column.
 * Matching is exact after trimming surrounding whitespace and remains case-sensitive.
 * Blank identifiers are ignored; no rows are removed or merged.
 */
export function findKeyDuplicates(rows, keyIndex) {
  if (!Array.isArray(rows)) throw new TypeError('Rows must be an array.');
  if (!Number.isInteger(keyIndex) || keyIndex < 0) throw new RangeError('Choose a valid key column.');
  const groups = new Map();
  rows.forEach((row, index) => {
    if (!Array.isArray(row)) throw new TypeError('Each row must be an array.');
    if (keyIndex >= row.length) throw new RangeError('The selected key column is outside the row.');
    const key = String(row[keyIndex] ?? '').trim();
    if (!key) return;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(index);
  });
  return [...groups.entries()]
    .filter(([, indexes]) => indexes.length > 1)
    .map(([key, indexes]) => {
      const first = rows[indexes[0]];
      const conflicting = indexes.slice(1).some(index =>
        rows[index].some((value, column) => column !== keyIndex &&
          String(value ?? '') !== String(first[column] ?? ''))
      );
      return Object.freeze({ key, indexes: Object.freeze([...indexes]), conflicting });
    });
}
