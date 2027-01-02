export function solve({ ics }) {
  const text = String(ics ?? "");
  if (text.length > 524288) throw new Error("نص التقويم أكبر من الحد المسموح.");
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const stack = [];
  const out = [];
  let event = null;
  let alarm = null;
  for (const raw of lines) {
    const line = raw.trim();
    const boundary = /^(BEGIN|END):([A-Z0-9-]+)$/i.exec(line);
    if (boundary) {
      const kind = boundary[1].toUpperCase();
      const component = boundary[2].toUpperCase();
      if (kind === "BEGIN") {
        if (component === "VEVENT") {
          if (event) throw new Error("حدث متداخل غير صالح.");
          event = { count: 0, missing: 0 };
        }
        if (component === "VALARM") {
          if (!event || stack.at(-1) !== "VEVENT" || alarm) throw new Error("موضع تذكير غير صالح.");
          alarm = { trigger: false };
        }
        stack.push(component);
      } else {
        if (stack.pop() !== component) throw new Error("نهايات مكوّنات التقويم غير متطابقة.");
        if (component === "VALARM") {
          event.count++;
          if (!alarm.trigger) event.missing++;
          alarm = null;
        }
        if (component === "VEVENT") {
          out.push(["حدث " + (out.length + 1), event.count + " تذكير · بلا وقت " + event.missing]);
          event = null;
        }
      }
      continue;
    }
    if (alarm && stack.at(-1) === "VALARM" && /^TRIGGER(?:;[^:]*)?:\s*\S/i.test(line)) {
      alarm.trigger = true;
    }
  }
  if (stack.length) throw new Error("نص التقويم غير مكتمل.");
  if (!out.length) throw new Error("لم يُعثر على أحداث VEVENT مكتملة.");
  return out;
}
