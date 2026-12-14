import { computeRate, formatEGP } from "./core.js";

const $ = (id) => document.getElementById(id);

const form = $("rateForm");
const errorBox = $("rateError");
const statsBox = $("stats");

const fields = ["tFee", "tBillable", "tHidden", "tExpenses", "tTarget", "tDays", "tHoursDay"];

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
}

function gatherInput() {
  return {
    fee: $("tFee").value,
    billableHours: $("tBillable").value,
    hiddenHours: $("tHidden").value,
    expenses: $("tExpenses").value,
    targetIncome: $("tTarget").value,
    workingDays: $("tDays").value,
    hoursPerDay: $("tHoursDay").value,
  };
}

function renderResult(r) {
  const gapHtml = r.meetsFloor
    ? `<div class="gap above">أجرك الفعلي أعلى من أرضيتك بـ${r.gapPerHour.toFixed(2)} جنيه/ساعة</div>`
    : `<div class="gap below">تحت أرضيتك بـ${Math.abs(r.gapPerHour).toFixed(2)} جنيه/ساعة: نفس المشروع يحتاج ${formatEGP(r.feeToMeetFloor, "ar-EG", 0)} حتى تصل الأرضية</div>`;
  statsBox.innerHTML = `
    <div class="kpis">
      <div class="kpi ${r.meetsFloor ? "good" : "bad"}"><b>${r.effectiveRate.toFixed(2)} ج</b><span>الأجر الفعلي/ساعة (كل الساعات)</span></div>
      <div class="kpi"><b>${r.nominalRate.toFixed(2)} ج</b><span>الأجر الظاهر/ساعة (الفواترة فقط)</span></div>
      <div class="kpi"><b>${r.floorRate.toFixed(2)} ج</b><span>أرضيتك الدنيا/ساعة</span></div>
      <div class="kpi"><b>${r.hiddenShare}%</b><span>نصيب الساعات المخفية من وقتك</span></div>
    </div>
    ${gapHtml}
    <p class="hint">الأرضية الدنيا = (دخلك المستهدف + مصروفاتك) ÷ طاقتك الشهرية (${r.monthlyCapacity} ساعة). الأجر الفعلي = التعابير ÷ ${r.totalHours} ساعة (فواترة ${r.billableHours} + مخفية ${r.hiddenHours}). تقدير وليس نصيحة تسعير.</p>`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();
  try {
    const r = computeRate(gatherInput());
    renderResult(r);
  } catch (err) {
    showError(err instanceof Error ? err.message : "تحقق من القيم المدخلة.");
  }
});

$("printBtn").addEventListener("click", () => window.print());

$("exportBtn").addEventListener("click", () => {
  let result = null;
  try { result = computeRate(gatherInput()); } catch { /* بدون مدخلات صالحة نصدّر فارغًا */ }
  const payload = JSON.stringify({ project: "true-rate", exportedAt: new Date().toISOString(), input: gatherInput(), result }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "true-rate.json";
  link.click();
  URL.revokeObjectURL(url);
});
