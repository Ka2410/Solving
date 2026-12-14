import { moneyToPiastres, estimateHourlyWage, computeOvertime, formatEGP, RATES } from "./core.js";

const rows = document.getElementById("rows");
const resultBox = document.getElementById("result");
const warningsBox = document.getElementById("warnings");
const entriesError = document.getElementById("entriesError");
const monthlyWage = document.getElementById("monthlyWage");
const hourlyScheme = document.getElementById("hourlyScheme");
const manualWageWrap = document.getElementById("manualWageWrap");
const manualHourly = document.getElementById("manualHourly");

function rowTemplate(index) {
  const div = document.createElement("div");
  div.className = "row";
  div.dataset.index = String(index);
  div.innerHTML = `
    <label>وصف اليوم <input class="f-label" type="text" maxlength="60" placeholder="مثال: الاثنين 12/5"></label>
    <label>ساعات نهارية <input class="f-day" type="number" min="0" max="24" step="0.25" inputmode="decimal" placeholder="0"></label>
    <label>ساعات ليلية <input class="f-night" type="number" min="0" max="24" step="0.25" inputmode="decimal" placeholder="0"></label>
    <span class="chk"><input class="f-rest" type="checkbox"><span>يوم راحة/عطلة</span></span>
    <button class="del" type="button" aria-label="حذف السطر">حذف</button>`;
  return div;
}

function addRow() {
  rows.appendChild(rowTemplate(rows.children.length));
  update();
}

function readEntries() {
  return Array.from(rows.querySelectorAll(".row")).map(row => ({
    label: row.querySelector(".f-label").value,
    dayHours: row.querySelector(".f-day").value,
    nightHours: row.querySelector(".f-night").value,
    restDay: row.querySelector(".f-rest").checked,
  }));
}

function currentHourlyPia() {
  if (hourlyScheme.value === "manual") return moneyToPiastres(manualHourly.value || "0", "أجر الساعة");
  return estimateHourlyWage(monthlyWage.value || "0", hourlyScheme.value);
}

function renderEmpty() {
  resultBox.innerHTML = '<p class="empty">أدخل أجرك وأضف يوم ساعات إضافية واحد على الأقل ليظهر الحساب.</p>';
  warningsBox.innerHTML = "";
}

function update() {
  entriesError.hidden = true;
  manualWageWrap.hidden = hourlyScheme.value !== "manual";
  try {
    const hourlyPia = currentHourlyPia();
    const entries = readEntries().filter(e => e.dayHours !== "" || e.nightHours !== "");
    if (hourlyPia <= 0 || entries.length === 0) { renderEmpty(); return; }
    const r = computeOvertime({ hourlyWagePia: hourlyPia, entries, restMultiplier: RATES.rest });
    const rowsHtml = r.lines.map(line =>
      `<tr><td>${escapeHtml(line.label)}</td><td>${fmtHours(line.dayMinutes)}</td><td>${fmtHours(line.nightMinutes)}</td><td>${line.restDay ? "نعم" : "لا"}</td><td>${formatEGP(line.linePia)}</td></tr>`
    ).join("");
    resultBox.innerHTML =
      `<p class="big">المستحق التقديري: ${formatEGP(r.totalPia)}</p>
       <table><thead><tr><th>اليوم</th><th>نهاري</th><th>ليلي</th><th>راحة؟</th><th>المستحق</th></tr></thead><tbody>${rowsHtml}</tbody></table>
       <p class="hint">أجر الساعة المستخدم: ${formatEGP(hourlyPia)} — الحساب تقديري ولا يغني عن القانون أو عقد العمل.</p>`;
    warningsBox.innerHTML = r.warnings.map(w => `<p class="warn-item">⚠ ${escapeHtml(w)}</p>`).join("");
    window.__lastReport = { hourlyWagePia: hourlyPia, lines: r.lines, totalPia: r.totalPia, warnings: r.warnings };
  } catch (err) {
    entriesError.textContent = err && err.message ? err.message : "حدث خطأ في الإدخال.";
    entriesError.hidden = false;
    renderEmpty();
  }
}

function fmtHours(minutes) {
  if (!minutes) return "0";
  return String(Math.round(minutes / 60 * 100) / 100);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

document.getElementById("addRow").addEventListener("click", addRow);
rows.addEventListener("click", e => {
  const btn = e.target.closest(".del");
  if (!btn) return;
  const row = btn.closest(".row");
  row.remove();
  if (!rows.children.length) addRow();
  update();
});
[monthlyWage, hourlyScheme, manualHourly].forEach(el => el.addEventListener("input", update));
rows.addEventListener("input", update);
rows.addEventListener("change", update);

document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("exportBtn").addEventListener("click", () => {
  const report = window.__lastReport;
  if (!report) return;
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "extra-hour-report.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

addRow();
renderEmpty();
