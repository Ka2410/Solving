import { addItem, markReturned, statusOf, summarize } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function load() {
  try { return JSON.parse(localStorage.getItem("lendkeep-items") || "[]"); } catch { return []; }
}
function save(items) {
  try { localStorage.setItem("lendkeep-items", JSON.stringify(items)); } catch { /* تجاهل */ }
}

let items = load();

const STATUS_LABEL = { outstanding: "سارٍ", "due-soon": "يُستحق قريبًا", overdue: "متأخر", returned: "أُرجِع" };
const DIRECTION_LABEL = { lent: "أعطيته له", borrowed: "أخذته منه" };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function render() {
  const s = summarize(items, $("today").value || todayIso());
  const stats = `
    <div class="summary">
      <div class="stat"><span>سارية</span><strong>${s.counts.outstanding}</strong></div>
      <div class="stat warn"><span>قاربت الاستحقاق</span><strong>${s.counts["due-soon"]}</strong></div>
      <div class="stat bad"><span>متأخرة</span><strong>${s.counts.overdue}</strong></div>
      <div class="stat"><span>مُرجَعة</span><strong>${s.counts.returned}</strong></div>
    </div>`;
  const rows = [...items].reverse().map((it) => {
    const st = statusOf(it, $("today").value || todayIso());
    return `<tr class="st-${st}">
      <td>${esc(it.name)}</td>
      <td>${esc(it.person)}</td>
      <td>${DIRECTION_LABEL[it.direction]}</td>
      <td><code dir="ltr">${it.date}</code></td>
      <td><code dir="ltr">${it.dueDate ?? "—"}</code></td>
      <td><span class="tag ${st}">${STATUS_LABEL[st]}</span></td>
      <td>${st === "returned" ? `<code dir="ltr">${it.returnedDate}</code>` : `<button type="button" class="btn small" data-id="${esc(it.id)}">سجّل الإرجاع</button>`}</td>
    </tr>`;
  }).join("");
  $("list").innerHTML = items.length
    ? `<table><thead><tr><th>الشيء</th><th>الشخص</th><th>الاتجاه</th><th>التاريخ</th><th>الاستحقاق</th><th>الحالة</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
    : `<p class="hint">لا عناصر بعد — أضف أول معاملة من النموذج أعلاه.</p>`;
  $("stats").innerHTML = stats;
  document.querySelectorAll("[data-id]").forEach((b) => {
    b.addEventListener("click", () => {
      try {
        items = markReturned(items, b.dataset.id, todayIso());
        save(items);
        render();
      } catch (e) { alert(e.message); }
    });
  });
}

$("add").addEventListener("click", () => {
  const err = $("add-error");
  err.hidden = true;
  try {
    items = addItem(items, {
      name: $("i-name").value,
      person: $("i-person").value,
      direction: $("i-direction").value,
      date: $("i-date").value,
      dueDate: $("i-due").value,
      notes: $("i-notes").value,
    });
    ["i-name", "i-person", "i-due", "i-notes"].forEach((id) => { $(id).value = ""; });
    $("i-date").value = todayIso();
    save(items);
    render();
  } catch (e) {
    err.hidden = false;
    err.textContent = e.message;
  }
});

$("clear").addEventListener("click", () => {
  if (!confirm("سيتم حذف كل السجل المحلي. متابعة؟")) return;
  items = [];
  try { localStorage.removeItem("lendkeep-items"); } catch { /* تجاهل */ }
  render();
});

$("today").addEventListener("change", render);
$("today").value = todayIso();
$("i-date").value = todayIso();
render();
