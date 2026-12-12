const SPECS = [
  { name: "minute", min: 0, max: 59, label: "Minute" },
  { name: "hour", min: 0, max: 23, label: "Hour" },
  { name: "day of month", min: 1, max: 31, label: "Day of month" },
  { name: "month", min: 1, max: 12, label: "Month" },
  { name: "day of week", min: 0, max: 7, label: "Day of week" }
];

function parseField(source, spec) {
  if (!source) throw new Error("Missing " + spec.name + " field.");
  const values = new Set();
  for (const part of source.split(",")) {
    if (!part) throw new Error("Empty item in " + spec.name + " field.");
    const pieces = part.split("/");
    if (pieces.length > 2) throw new Error("Invalid step in " + spec.name + " field.");
    const step = pieces.length === 2 ? Number(pieces[1]) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error("Step in " + spec.name + " must be positive.");
    const base = pieces[0];
    let start, end;
    if (base === "*") { start = spec.min; end = spec.max; }
    else if (base.includes("-")) {
      const range = base.split("-");
      if (range.length !== 2) throw new Error("Invalid range in " + spec.name + " field.");
      start = Number(range[0]); end = Number(range[1]);
    } else { start = Number(base); end = pieces.length === 2 ? spec.max : start; }
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < spec.min || end > spec.max || start > end) {
      throw new Error("Value in " + spec.name + " must be between " + spec.min + " and " + spec.max + ".");
    }
    for (let value = start; value <= end; value += step) values.add(spec.name === "day of week" && value === 7 ? 0 : value);
  }
  return { values, wildcard: source === "*" };
}

export function parseCron(expression) {
  if (typeof expression !== "string") throw new TypeError("Cron expression must be text.");
  const fields = expression.trim().split(/\\s+/);
  if (fields.length !== 5) throw new Error("Use five fields: minute hour day month weekday.");
  return { expression: fields.join(" "), fields: fields.map((field, index) => parseField(field, SPECS[index])) };
}

export function matchesCron(parsed, date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) throw new TypeError("A valid Date is required.");
  const [minute, hour, dom, month, dow] = parsed.fields;
  const domMatch = dom.values.has(date.getUTCDate());
  const dowMatch = dow.values.has(date.getUTCDay());
  const dayMatch = dom.wildcard ? dowMatch : dow.wildcard ? domMatch : domMatch || dowMatch;
  return minute.values.has(date.getUTCMinutes()) && hour.values.has(date.getUTCHours()) &&
    month.values.has(date.getUTCMonth() + 1) && dayMatch;
}

export function nextRuns(expression, after, count = 5, maxDays = 366) {
  const parsed = typeof expression === "string" ? parseCron(expression) : expression;
  const start = after instanceof Date ? after.getTime() : new Date(after).getTime();
  if (!Number.isFinite(start)) throw new TypeError("Provide a valid starting date.");
  if (!Number.isInteger(count) || count < 1 || count > 50) throw new RangeError("Count must be from 1 to 50.");
  if (!Number.isInteger(maxDays) || maxDays < 1 || maxDays > 3660) throw new RangeError("Search window must be from 1 to 3660 days.");
  const cursor = new Date(start);
  cursor.setUTCSeconds(0, 0);
  cursor.setTime(cursor.getTime() + 60000);
  const end = start + maxDays * 86400000;
  const found = [];
  while (cursor.getTime() <= end && found.length < count) {
    if (matchesCron(parsed, cursor)) found.push(new Date(cursor));
    cursor.setTime(cursor.getTime() + 60000);
  }
  return found;
}

export function describeCron(expression) {
  return parseCron(expression).fields.map((field, index) => ({
    label: SPECS[index].label,
    values: [...field.values].sort((a, b) => a - b),
    wildcard: field.wildcard
  }));
}
