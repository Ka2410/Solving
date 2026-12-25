import { createChange, parseBackup, summarize, STATUSES } from "./core.js";

const $ = id => document.getElementById(id);
const storageKey = "scopebook-v1";
const today = new Date().toISOString().slice(0, 10);
const defaults = { project: { name: "", contractor: "", baseAmount: 0, currency: "EGP" }, changes: [] };
let state = load();

function load() {
  try { return parseBackup(localStorage.getItem(storageKey) || JSON.stringify({ version: 1, ...defaults })); }
  catch { return structuredClone(defaults); }
}
function save() { localStorage.setItem(storageKey, JSON.stringify({ version: 1, ...state })); }
function money(amount) {
  return new Intl.NumberFormat("ar-EG", { style: "currency", currency: state.project.currency, maximumFractionDigits: 2 }).format(amount);
}
function setText(id, value) { $(id).textContent = value; }
function statusName(status) { return ({ pending: "ينتظر الاتفاق", approved: "معتمد كتابةً", rejected: "ملغي" })[status]; }

function render() {
  const summary = summarize(state.changes, state.project.baseAmount);
  setText("originalTotal", money(summary.original));
  setText("approvedTotal", money(summary.approvedTotal));
  setText("pendingTotal", money(summary.pendingDelta));
  setText("daysTotal", String(summary.approvedDays));
  setText("approvedCount", `${summary.approvedCount} تغيير معتمد`);
  setText("pendingCount", `${summary.pendingCount} تغيير ينتظر الاتفاق`);
  setText("changeCount", String(state.changes.length));
  $("emptyState").hidden = state.changes.length > 0;
  const list = $("timeline");
  list.replaceChildren();
  for (const change of [...state.changes].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))) {
    const item = document.createElement("li");
    item.className = `change ${change.status}`;
    const marker = document.createElement("span"); marker.className = "change-marker"; marker.setAttribute("aria-hidden", "true");
    const body = document.createElement("div"); body.className = "change-body";
    const top = document.createElement("div"); top.className = "change-top";
    const title = document.createElement("h3"); title.textContent = change.title;
    const badge = document.createElement("span"); badge.className = `badge ${change.status}`; badge.textContent = statusName(change.status);
    top.append(title, badge);
    const detail = document.createElement("p"); detail.className = "change-details"; detail.textContent = change.details;
    const meta = document.createElement("div"); meta.className = "change-meta";
    const date = document.createElement("time"); date.dateTime = change.date; date.textContent = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${change.date}T00:00:00Z`));
    const amount = document.createElement("strong"); amount.textContent = `${change.amount > 0 ? "+" : ""}${money(change.amount)}`;
    const days = document.createElement("span"); days.textContent = `${change.days} يوم إضافي`;
    meta.append(date, amount, days);
    const controls = document.createElement("div"); controls.className = "change-controls";
    const select = document.createElement("select"); select.setAttribute("aria-label", `حالة: ${change.title}`);
    for (const value of STATUSES) { const option = document.createElement("option"); option.value = value; option.textContent = statusName(value); option.selected = value === change.status; select.append(option); }
    select.addEventListener("change", () => { change.status = select.value; save(); render(); });
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "remove-button"; remove.textContent = "حذف"; remove.setAttribute("aria-label", `حذف التغيير: ${change.title}`);
    remove.addEventListener("click", () => { state.changes = state.changes.filter(row => row.id !== change.id); save(); render(); });
    controls.append(select, remove);
    body.append(top, detail, meta, controls);
    item.append(marker, body); list.append(item);
  }
}

function syncProjectInputs() {
  $("projectName").value = state.project.name;
  $("contractor").value = state.project.contractor;
  $("baseAmount").value = state.project.baseAmount || "";
  $("currency").value = state.project.currency;
}
function bindProjectInputs() {
  syncProjectInputs();
  for (const [id, key] of [["projectName", "name"], ["contractor", "contractor"], ["baseAmount", "baseAmount"], ["currency", "currency"]]) {
    $(id).addEventListener("change", () => {
      if (key === "baseAmount") {
        const amount = Number($(id).value || 0);
        if (!Number.isFinite(amount) || amount < 0) { $(id).setCustomValidity("أدخل رقمًا غير سالب."); $(id).reportValidity(); return; }
        $(id).setCustomValidity(""); state.project[key] = amount;
      } else state.project[key] = $(id).value;
      save(); render();
    });
  }
}

$("changeDate").value = today;
bindProjectInputs();
$("changeForm").addEventListener("submit", event => {
  event.preventDefault();
  try {
    const change = createChange({ title: $("changeTitle").value, details: $("changeDetails").value, amount: $("changeAmount").value || 0, days: $("changeDays").value || 0, status: $("changeStatus").value, date: $("changeDate").value });
    state.changes.push(change); save(); render(); event.currentTarget.reset(); $("changeDate").value = today; $("changeDays").value = "0"; setText("formStatus", "اتضاف التغيير إلى الدفتر."); $("changeTitle").focus();
  } catch (error) { setText("formStatus", error.message); }
});

$("printButton").addEventListener("click", () => window.print());
$("exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ version: 1, ...state }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "scopebook-backup.json"; link.click(); URL.revokeObjectURL(url);
});
$("importFile").addEventListener("change", async event => {
  const file = event.currentTarget.files?.[0]; if (!file) return;
  try {
    if (file.size > 2_000_000) throw new RangeError("النسخة أكبر من 2 ميجابايت.");
    state = parseBackup(await file.text()); save(); syncProjectInputs(); render(); setText("formStatus", "تم استعادة النسخة.");
  } catch (error) { setText("formStatus", error.message); }
  event.currentTarget.value = "";
});
$("clearButton").addEventListener("click", () => {
  if (!window.confirm("هتمسح بيانات الدفتر من هذا الجهاز. نزّل نسخة احتياطية أولًا لو محتاجها. متأكد؟")) return;
  state = structuredClone(defaults); save(); syncProjectInputs(); render(); setText("formStatus", "اتمسح الدفتر من هذا المتصفح.");
});
render();
