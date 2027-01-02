import { lines, integer, uniqueMap } from "../../assets/utility-core.js";

function parseManifest(source) {
  const rows = uniqueMap(lines(source, 3));
  return new Map([...rows].map(([name, [size, hash]]) => [name, { size: integer(size, 0, 1e12), hash }]));
}

export function solve(value) {
  const before = parseManifest(value.before), after = parseManifest(value.after);
  const results = [];
  for (const [name, item] of after) {
    const old = before.get(name);
    const status = !old ? "جديد"
      : old.size !== item.size || (old.hash && item.hash && old.hash !== item.hash) ? "تعارض محتمل"
      : old.hash && item.hash ? "بصمتان متطابقتان"
      : "الحجم متطابق · البصمة غير مؤكدة";
    results.push([name, status]);
  }
  for (const name of before.keys()) if (!after.has(name)) results.push([name, "غير موجود في القائمة الواردة"]);
  return results;
}
