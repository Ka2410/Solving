export function parseDelimited(text, delimiter = ",") {
  if (typeof text !== "string") throw new TypeError("Input must be text.");
  if (delimiter !== "," && delimiter !== "\t") throw new RangeError("Delimiter must be comma or tab.");
  if (!text.length) return [];
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === delimiter) { row.push(cell); cell = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("A quoted field was not closed.");
  row.push(cell); rows.push(row);
  if (rows.length > 1 && rows.at(-1).length === 1 && rows.at(-1)[0] === "" && /(?:\r?\n)$/.test(text)) rows.pop();
  return rows;
}

function escapeCell(value) {
  return String(value ?? "").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\r\n]+/g, " ");
}
export function toMarkdownTable(rows, options = {}) {
  if (!Array.isArray(rows) || rows.some(row => !Array.isArray(row))) throw new TypeError("Rows must be an array of arrays.");
  if (!rows.length) return "";
  const width = Math.max(1, ...rows.map(row => row.length));
  const normalized = rows.map(row => Array.from({ length: width }, (_, index) => escapeCell(row[index])));
  let header, body;
  if (options.firstRowHeader === false) {
    header = Array.from({ length: width }, (_, index) => "Column " + (index + 1));
    body = normalized;
  } else {
    header = normalized[0];
    body = normalized.slice(1);
  }
  const line = cells => "| " + cells.join(" | ") + " |";
  return [line(header), line(Array(width).fill("---")), ...body.map(line)].join("\n");
}
