const MAX_CHARS = 524288;
const MAX_EVENTS = 3000;
const FIELDS = ["DTSTART", "DTEND", "DURATION", "RRULE", "RDATE", "EXDATE", "STATUS", "SUMMARY"];
const MULTIPLE = new Set(["RDATE", "EXDATE"]);

function property(line) {
  let quoted = false;
  let colon = -1;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') quoted = !quoted;
    if (line[i] === ":" && !quoted) {
      colon = i;
      break;
    }
  }
  if (colon < 1) throw new Error("سطر خاصية غير صالح في ملف التقويم.");
  const head = line.slice(0, colon);
  const semicolon = head.indexOf(";");
  const name = (semicolon < 0 ? head : head.slice(0, semicolon)).toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(name)) throw new Error("اسم خاصية غير صالح.");
  return { name, params: semicolon < 0 ? "" : head.slice(semicolon), value: line.slice(colon + 1) };
}

function literal(prop) {
  return prop.params + ":" + prop.value;
}

export function parseCalendar(input) {
  const text = String(input ?? "").replace(/^\uFEFF/, "");
  if (!text.trim()) throw new Error("أدخل تقويمًا بصيغة ICS.");
  if (text.length > MAX_CHARS) throw new Error("حجم النص أكبر من الحد المسموح.");
  if (text.includes("\0")) throw new Error("الملف يحتوي على محارف غير صالحة.");
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n")
    .replace(/\n[ \t]/g, "").split("\n");
  const stack = [];
  const events = new Map();
  let current = null;
  let calendarCount = 0;
  for (const line of lines) {
    if (!line) continue;
    const prop = property(line);
    if (prop.name === "BEGIN") {
      const component = prop.value.toUpperCase();
      if (!/^[A-Z0-9-]+$/.test(component)) throw new Error("اسم مكوّن غير صالح.");
      if (!stack.length) {
        if (component !== "VCALENDAR" || ++calendarCount > 1) throw new Error("يلزم تقويم VCALENDAR واحد.");
      } else if (component === "VCALENDAR") throw new Error("لا يمكن تضمين تقويم داخل تقويم.");
      if (component === "VEVENT") {
        if (stack.length !== 1 || stack[0] !== "VCALENDAR") throw new Error("موضع VEVENT غير صالح.");
        current = new Map();
      }
      stack.push(component);
      continue;
    }
    if (prop.name === "END") {
      const component = prop.value.toUpperCase();
      if (stack.pop() !== component) throw new Error("نهاية مكوّن غير متطابقة.");
      if (component === "VEVENT") {
        const uid = current.get("UID")?.[0];
        const rid = current.get("RECURRENCE-ID")?.[0] ?? "";
        if (!uid || current.get("UID").length !== 1 || (current.get("RECURRENCE-ID")?.length ?? 0) > 1) {
          throw new Error("كل حدث يحتاج UID واحدًا ومعرّف تكرار واحدًا على الأكثر.");
        }
        const key = JSON.stringify([uid, rid]);
        if (events.has(key)) throw new Error("يوجد حدثان بالمعرّف نفسه ومعرّف التكرار نفسه.");
        if (events.size >= MAX_EVENTS) throw new Error("عدد الأحداث يتجاوز 3000.");
        const fields = {};
        for (const name of FIELDS) fields[name] = (current.get(name) ?? []).slice().sort();
        events.set(key, { uid, recurrence: rid, fields });
        current = null;
      }
      continue;
    }
    if (!stack.length) throw new Error("توجد بيانات خارج VCALENDAR.");
    if (current && stack[stack.length - 1] === "VEVENT") {
      if (!["UID", "RECURRENCE-ID", ...FIELDS].includes(prop.name)) continue;
      const values = current.get(prop.name) ?? [];
      if (prop.name === "UID") values.push(prop.value);
      else if (MULTIPLE.has(prop.name)) {
        for (const value of prop.value.split(",")) values.push(prop.params + ":" + value);
      } else values.push(literal(prop));
      current.set(prop.name, values);
    }
  }
  if (stack.length || calendarCount !== 1) throw new Error("التقويم غير مكتمل.");
  return events;
}

export function compareCalendars(beforeText, afterText) {
  const before = parseCalendar(beforeText);
  const after = parseCalendar(afterText);
  const changes = [];
  for (const [key, oldEvent] of before) {
    const newEvent = after.get(key);
    if (!newEvent) {
      changes.push({ type: "removed", event: oldEvent, fields: [] });
      continue;
    }
    const fields = FIELDS.filter(name => JSON.stringify(oldEvent.fields[name]) !== JSON.stringify(newEvent.fields[name]));
    if (fields.length) changes.push({ type: "changed", event: newEvent, previous: oldEvent, fields });
  }
  for (const [key, event] of after) {
    if (!before.has(key)) changes.push({ type: "added", event, fields: [] });
  }
  return { beforeCount: before.size, afterCount: after.size, changes };
}

export function orphanCount(events) {
  const masters = new Set([...events.values()].filter(e => !e.recurrence).map(e => e.uid));
  return [...events.values()].filter(e => e.recurrence && !masters.has(e.uid)).length;
}
