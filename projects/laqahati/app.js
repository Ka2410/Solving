// لقاحتي — الواجهة.
import { status, nextDue, progress, ageLabel, isValidISODate, doseId } from "./core.js";

const $ = (id) => document.getElementById(id);
const STORE = "laqahati.done.v1";
const STORE_BIRTH = "laqahati.birth.v1";

const nf = new Intl.NumberFormat("ar-EG");
const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

function loadDone() {
  try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; }
}
function saveDone(ids) {
  try { localStorage.setItem(STORE, JSON.stringify(ids)); } catch { /* تجاهل */ }
}

function tagHTML(state, due) {
  if (state === "done") return '<span class="tag done">تم ✔</span>';
  if (state === "overdue") return '<span class="tag overdue">متأخرة</span>';
  return '<span class="tag upcoming">موعدها ' + due + "</span>";
}

function render() {
  const birth = $("birth").value;
  const today = $("today").value || todayISO();
  $("overview").hidden = false;
  const list = $("visits");
  list.innerHTML = "";
  if (!isValidISODate(birth)) {
    $("age").textContent = "—"; $("progress").textContent = "—"; $("next").textContent = "—";
    $("overdue-note").textContent = isValidISODate(birth) ? "" : "أدخل تاريخ ميلاد صحيحًا لعرض الجدول.";
    return;
  }
  try { localStorage.setItem(STORE_BIRTH, birth); } catch { /* تجاهل */ }

  let done = loadDone();
  const rows = status(birth, done, today);

  $("age").textContent = ageLabel(birth, today);
  const p = progress(done);
  $("progress").textContent = nf.format(p.done) + " / " + nf.format(p.total);
  const next = nextDue(birth, done, today);
  $("next").textContent = next ? next.name + " — " + next.visit + " (" + next.due + ")" : "كل الجرعات المسجّلة مكتملة ✔";

  const overdueCount = rows.filter((r) => r.state === "overdue").length;
  const note = $("overdue-note");
  if (overdueCount > 0) {
    note.textContent = "هناك " + nf.format(overdueCount) + " جرعة تجاوزت موعدها المحسوب ولم تُسجَّل — راجع مركز الصحة لتأكيد مواعيدها.";
    note.className = "verdict bad";
  } else {
    note.textContent = "";
  }

  const byVisit = new Map();
  for (const r of rows) {
    if (!byVisit.has(r.visit)) byVisit.set(r.visit, []);
    byVisit.get(r.visit).push(r);
  }
  for (const [visit, doses] of byVisit) {
    const section = document.createElement("section");
    section.className = "visit" + (doses.some((d) => d.state === "overdue") ? " overdue" : "");
    const h = document.createElement("h3");
    h.textContent = visit;
    section.appendChild(h);
    for (const d of doses) {
      const row = document.createElement("div");
      row.className = "dose";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = d.state === "done";
      cb.id = d.id;
      cb.setAttribute("aria-label", d.name + " — " + visit);
      cb.addEventListener("change", () => {
        if (cb.checked) { if (!done.includes(d.id)) done.push(d.id); }
        else done = done.filter((x) => x !== d.id);
        saveDone(done);
        render();
      });
      const meta = document.createElement("label");
      meta.className = "meta";
      meta.setAttribute("for", d.id);
      meta.innerHTML = "<div>" + d.name + " " + tagHTML(d.state, d.due) + "</div>";
      row.appendChild(cb);
      row.appendChild(meta);
      section.appendChild(row);
    }
    list.appendChild(section);
  }
}

$("birth").addEventListener("change", render);
$("today").addEventListener("change", render);
$("print").addEventListener("click", () => window.print());

const savedBirth = (() => { try { return localStorage.getItem(STORE_BIRTH); } catch { return null; } })();
if (savedBirth && isValidISODate(savedBirth)) $("birth").value = savedBirth;
$("today").value = todayISO();
render();
