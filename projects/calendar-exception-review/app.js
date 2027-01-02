import { compareCalendars, parseCalendar, orphanCount } from "./core.js";

const el = id => document.getElementById(id);
const message = el("message");
const results = el("results");
const labels = { added: "أُضيف", removed: "اختفى من النسخة اللاحقة", changed: "تغيّر" };
const versions = { before: 0, after: 0 };

function invalidate() {
  results.hidden = true;
  el("changes").replaceChildren();
  message.textContent = "";
}

for (const id of ["before", "after"]) {
  el(id).addEventListener("input", () => { versions[id]++; invalidate(); });
  el(id + "-file").addEventListener("change", async () => {
    const version = ++versions[id];
    const file = el(id + "-file").files[0];
    invalidate();
    if (!file) return;
    if (file.size > 524288) {
      el(id + "-file").value = "";
      message.textContent = "الحد الأقصى للملف 512 كيلوبايت.";
      return;
    }
    try {
      const text = await file.text();
      if (version !== versions[id]) return;
      el(id).value = text;
      message.textContent = "تم تحميل الملف محليًا.";
    } catch {
      if (version === versions[id]) message.textContent = "تعذر قراءة الملف.";
    }
  });
}

function node(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}

el("compare").addEventListener("click", () => {
  invalidate();
  try {
    const before = el("before").value;
    const after = el("after").value;
    const result = compareCalendars(before, after);
    const orphans = orphanCount(parseCalendar(before)) + orphanCount(parseCalendar(after));
    const counts = { added: 0, removed: 0, changed: 0 };
    for (const change of result.changes) counts[change.type]++;
    el("summary").textContent = "السابق " + result.beforeCount + " · اللاحق " + result.afterCount +
      " · أضيف " + counts.added + " · اختفى " + counts.removed + " · تغيّر " + counts.changed +
      (orphans ? " · استثناءات بلا حدث أساسي في الملفات " + orphans : "");
    const fragment = document.createDocumentFragment();
    for (const change of result.changes) {
      const card = document.createElement("article");
      card.className = "change " + change.type;
      card.append(node("h3", labels[change.type]));
      const id = node("p", "UID: " + change.event.uid + (change.event.recurrence ? " · RECURRENCE-ID: " + change.event.recurrence : ""));
      id.dir = "auto";
      card.append(id);
      for (const field of change.fields) {
        const detail = node("p", field + " · " + (change.previous.fields[field].join(", ") || "—") +
          " → " + (change.event.fields[field].join(", ") || "—"));
        detail.dir = "auto";
        card.append(detail);
      }
      fragment.append(card);
    }
    el("changes").append(fragment);
    if (!result.changes.length) el("changes").append(node("p", "لم تظهر اختلافات في الخصائص المقارَنة."));
    results.hidden = false;
    message.textContent = "اكتملت المقارنة.";
  } catch (error) {
    message.textContent = error.message;
  }
});

const sample = [
  "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Solving//Calendar review//AR",
  "BEGIN:VEVENT", "UID:weekly@example", "DTSTART:20270104T090000Z",
  "RRULE:FREQ=WEEKLY;COUNT=4", "EXDATE:20270118T090000Z",
  "SUMMARY:اجتماع الأسبوع", "END:VEVENT",
  "BEGIN:VEVENT", "UID:weekly@example", "RECURRENCE-ID:20270111T090000Z",
  "DTSTART:20270111T100000Z", "END:VEVENT", "END:VCALENDAR"
].join("\n");

el("example").addEventListener("click", () => {
  versions.before++; versions.after++;
  el("before-file").value = ""; el("after-file").value = "";
  el("before").value = sample;
  el("after").value = sample.replace("EXDATE:20270118T090000Z\n", "")
    .replace("BEGIN:VEVENT\nUID:weekly@example\nRECURRENCE-ID:20270111T090000Z\nDTSTART:20270111T100000Z\nEND:VEVENT\n", "");
  el("compare").click();
});

el("clear").addEventListener("click", () => {
  for (const id of ["before", "after"]) {
    versions[id]++;
    el(id).value = ""; el(id + "-file").value = "";
  }
  invalidate();
  el("before").focus();
});
