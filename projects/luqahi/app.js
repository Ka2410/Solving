import { buildSchedule, summarize, statusOf } from "./core.js";

const KEY = "luqahi.v1";
const $ = (id) => document.getElementById(id);

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (typeof v !== "object" || v === null) return null;
    return { name: String(v.name ?? "").slice(0, 40), birth: String(v.birth ?? "") };
  } catch { return null; }
}
function saveSaved(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* بلا تخزين */ }
}

const STATUS_TEXT = { late: "متأخرة", "due-soon": "مستحقة خلال 30 يومًا", upcoming: "قادمة" };
const STATUS_CLASS = { late: "st-late", "due-soon": "st-soon", upcoming: "st-up" };

function render(name, birth) {
  let rows;
  try {
    rows = buildSchedule(birth);
  } catch (err) {
    alert(err.message);
    return;
  }
  const today = todayISO();
  const s = summarize(rows, today);
  $("summary").hidden = false;
  $("table-box").hidden = false;
  $("c-late").textContent = String(s.counts.late);
  $("c-soon").textContent = String(s.counts["due-soon"]);
  $("c-up").textContent = String(s.counts.upcoming);
  $("next-dose").textContent = s.next
    ? "القادمة: " + s.next.vaccine + " — " + s.next.dose + " بتاريخ " + s.next.due
    : "لا جرعات قادمة في الجدول.";
  const who = name ? " (" + name + ")" : "";
  document.title = "لقاحي — جدول تطعيمات" + who;

  const tbody = $("tbody");
  tbody.innerHTML = "";
  for (const r of rows) {
    const st = statusOf(r.due, today);
    const tr = document.createElement("tr");
    const cells = [r.vaccine, r.dose, r.ageMonths === 0 ? "عند الولادة" : r.ageMonths + " شهرًا", r.due];
    for (const c of cells) {
      const td = document.createElement("td");
      if (c === r.due) td.className = "date";
      td.textContent = c;
      tr.appendChild(td);
    }
    const tdSt = document.createElement("td");
    tdSt.className = STATUS_CLASS[st];
    tdSt.textContent = STATUS_TEXT[st];
    tr.appendChild(tdSt);
    tbody.appendChild(tr);
  }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("f-name").value.trim();
  const birth = $("f-birth").value;
  render(name, birth);
  saveSaved({ name, birth });
});

$("btn-clear").addEventListener("click", () => {
  try { localStorage.removeItem(KEY); } catch { /* بلا تخزين */ }
  $("f-name").value = "";
  $("f-birth").value = "";
  $("summary").hidden = true;
  $("table-box").hidden = true;
});

const saved = loadSaved();
if (saved && saved.birth) {
  $("f-name").value = saved.name || "";
  $("f-birth").value = saved.birth;
  render(saved.name, saved.birth);
}
