(function (root) {
"use strict";
const FORMULA_PREFIXES = new Set(["=", "+", "-", "@", "\t", "\r", "\n", "＝", "＋", "－", "＠"]);
const FULL_WIDTH = new Set(["＝", "＋", "－", "＠"]);
function detectDelimiter(text) {
  const candidates = [",", ";", "\t"], counts = [0, 0, 0];
  let quoted = false, records = 0;
  for (let i = 0; i < text.length && records < 12; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted) {
      if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        records++;
      } else {
        const index = candidates.indexOf(ch);
        if (index >= 0) counts[index]++;
      }
    }
  }
  let best = 0;
  for (let i = 1; i < counts.length; i++) if (counts[i] > counts[best]) best = i;
  return counts[best] ? candidates[best] : ",";
}
function parseCSV(input, delimiter) {
  if (typeof input !== "string") throw new TypeError("CSV input must be text.");
  const source = input.replace(/^\uFEFF/, "");
  const sep = delimiter || detectDelimiter(source);
  if (![",", ";", "\t"].includes(sep)) throw new Error("Unsupported delimiter.");
  const rows = []; let row = [], field = "", quoted = false, closed = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') { if (source[i + 1] === '"') { field += '"'; i++; } else { quoted = false; closed = true; } }
      else field += ch;
      continue;
    }
    if (closed && ch !== sep && ch !== "\r" && ch !== "\n") throw new Error("Unexpected character after a closing quote at character " + (i + 1) + ".");
    if (ch === '"' && field === "" && !closed) quoted = true;
    else if (ch === '"') throw new Error("Unexpected quote in an unquoted field at character " + (i + 1) + ".");
    else if (ch === sep) { row.push(field); field = ""; closed = false; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && source[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; closed = false; }
    else field += ch;
  }
  if (quoted) throw new Error("Unclosed quoted field.");
  if (field.length || row.length || closed || source.length) { row.push(field); rows.push(row); }
  while (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === "") rows.pop();
  return { rows, delimiter: sep };
}
function inspectCell(value) {
  const text = String(value);
  const leading = text.match(/^[\uFEFF\u0000-\u0020\u00A0]*/)?.[0] || "";
  const first = text.slice(leading.length, leading.length + 1);
  if (!FORMULA_PREFIXES.has(first)) return null;
  if (first === "-" && /^-\d+(?:\.\d+)?$/.test(text.trim())) return null;
  return { kind: FULL_WIDTH.has(first) ? "unicode-formula-prefix" : "formula-prefix", prefix: first, leadingWhitespace: leading.length > 0, severity: first === "\t" || first === "\r" || first === "\n" ? "review" : "high" };
}
function columnLabel(index) {
  let n = index + 1, label = "";
  while (n) { const r = (n - 1) % 26; label = String.fromCharCode(65 + r) + label; n = Math.floor((n - 1) / 26); }
  return label;
}
function analyze(rows) {
  const findings = [];
  rows.forEach((row, ri) => row.forEach((value, ci) => {
    const risk = inspectCell(value);
    if (risk) findings.push({ row: ri + 1, column: ci + 1, cell: columnLabel(ci) + (ri + 1), value: String(value), ...risk });
  }));
  return findings;
}
function encodeField(value) { return '"' + String(value ?? "").replace(/"/g, '""') + '"'; }
function exportSafe(rows, mode) {
  if (!["excel-tab", "apostrophe"].includes(mode)) throw new Error("Choose a supported mitigation profile.");
  return rows.map(row => row.map(value => {
    const text = String(value ?? ""), risk = inspectCell(text);
    if (!risk) return encodeField(text);
    const stripped = text.replace(/^[\uFEFF\u0000-\u0020\u00A0]*/, "");
    return encodeField((mode === "excel-tab" ? "\t" : "'") + stripped);
  }).join(",")).join("\r\n");
}
const api = { detectDelimiter, parseCSV, inspectCell, analyze, exportSafe, columnLabel };
if (typeof module !== "undefined" && module.exports) module.exports = api;
root.CsvSentinel = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
