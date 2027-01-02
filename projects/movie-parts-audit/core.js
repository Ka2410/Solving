const video = /\.(?:mkv|mp4|avi|mov|m4v|webm|wmv|mpeg|mpg|ts)$/i;
const part = /^(.+?)[ ._-]+(cd|dvd|part|pt|disc|disk)[ ._-]?(\d+|[a-d])$/i;
const extras = new Set(["behind the scenes", "deleted scenes", "interviews", "scenes", "samples", "shorts", "featurettes", "clips", "other", "extras", "trailers", "theme-music", "backdrops"]);

export function auditPaths(source) {
  if (typeof source !== "string" || source.length > 200_000) throw new Error("قائمة المسارات أكبر من الحد المسموح.");
  const lines = source.split(/\r?\n/);
  if (lines.length > 2000) throw new Error("الحد الأقصى 2000 سطر.");
  const seen = new Set(), groups = new Map(), entries = [];
  let ignored = 0;
  for (let i = 0; i < lines.length; i++) {
    const path = lines[i].trim().replace(/\\/g, "/");
    if (!path) continue;
    const segments = path.split("/");
    if (/^(?:\/|[A-Za-z]:)/.test(path) || segments.some(s => !s || s === "." || s === "..")) {
      throw new Error("المسار النسبي غير صالح في السطر " + (i + 1));
    }
    if (!video.test(path)) { ignored++; continue; }
    const folded = path.toLowerCase().normalize("NFC");
    if (seen.has(folded)) entries.push({ kind: "duplicate", path, detail: "مسار مكرر أو يختلف في حالة الحروف." });
    seen.add(folded);
    const file = segments.pop(), folder = segments.join("/");
    if (segments.length >= 2 && extras.has(segments.at(-1).toLowerCase())) {
      entries.push({ kind: "extra", path, detail: "داخل مجلد إضافات معروف." });
      continue;
    }
    const stem = file.replace(video, ""), match = stem.match(part);
    if (!match) {
      entries.push({ kind: "single", path, detail: "فيديو دون لاحقة جزء معروفة." });
      continue;
    }
    const [, title, type, token] = match;
    const number = /^\d+$/.test(token) ? Number(token) : token.toLowerCase().charCodeAt(0) - 96;
    if (!Number.isSafeInteger(number) || number < 1 || number > 9999) {
      entries.push({ kind: "warning", path, detail: "رقم الجزء خارج النطاق المدعوم." });
      continue;
    }
    const id = JSON.stringify([folder, title, type.toLowerCase(), /^\d+$/.test(token) ? "number" : "letter"]);
    if (!groups.has(id)) groups.set(id, { folder, title, type: type.toLowerCase(), parts: [] });
    groups.get(id).parts.push({ number, path });
  }
  for (const group of groups.values()) {
    const numbers = group.parts.map(p => p.number).sort((a, b) => a - b);
    const unique = [...new Set(numbers)];
    const missing = [];
    let missingCount = 0, previous = 0;
    for (const number of unique) {
      const gap = number - previous - 1;
      missingCount += gap;
      for (let n = previous + 1; n < number && missing.length < 20; n++) missing.push(n);
      previous = number;
    }
    entries.push({ kind: "group", path: [group.folder, group.title].filter(Boolean).join("/"),
      detail: "الأجزاء " + numbers.join("، ") + (missingCount ? " · فجوات " + missing.join("، ") + (missingCount > 20 ? "…" : "") : "") +
      (unique.length < numbers.length ? " · رقم جزء مكرر" : "") });
  }
  return { entries, ignored, groups: groups.size };
}
