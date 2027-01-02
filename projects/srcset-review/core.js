import { safeUrl } from "../../assets/utility-core.js";

export function solve(value) {
  const seen = new Set();
  let kind = "";
  if (typeof value.src !== "string" || value.src.length > 100_000) throw Error("قائمة المصادر غير صالحة أو كبيرة");
  return value.src.split(",").filter(s => s.trim()).map(candidate => {
    const match = candidate.trim().match(/^(\S+)\s+(\d+(?:\.\d+)?[xw])$/);
    if (!match) throw Error("وصف غير مدعوم");
    safeUrl(match[1]);
    const unit = match[2].slice(-1), number = Number(match[2].slice(0, -1));
    if (!Number.isFinite(number) || number <= 0 || (unit === "w" && !Number.isSafeInteger(number)) || (kind && kind !== unit)) {
      throw Error("وصف كثافة أو عرض غير صالح");
    }
    kind = unit;
    const key = String(number) + unit;
    if (seen.has(key)) throw Error("وصف مكرر");
    seen.add(key);
    return [match[2], match[1]];
  });
}
