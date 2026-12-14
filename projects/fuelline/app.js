import { computeStats, formatEGP } from "./core.js";

const $ = (id) => document.getElementById(id);

const form = $("fillForm");
const errorBox = $("fillError");
const statsBox = $("stats");
const fillDate = $("fDate");
const fillOdo = $("fOdo");
const fillLiters = $("fLiters");
const fillPrice = $("fPrice");
const fillFull = $("fFull");

let fills = [];
try {
  const saved = sessionStorage.getItem("fuelline-fills");
  if (saved) fills = JSON.parse(saved);
} catch { /* sessionStorage قد يكون محجوبًا؛ الأداة تعمل في الذاكرة */ }

function persist() {
  try { sessionStorage.setItem("fuelline-fills", JSON.stringify(fills)); } catch { /* تجاهل */ }
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
}

function esc(value) {
  const div = document.createElement("div");
  div.textContent = String(value);
  return div.innerHTML;
}

function render() {
  clearError();
  if (fills.length === 0) {
    statsBox.innerHTML = '<p class="empty">أضف أول تعبئة كاملة لتبدأ القياس. لا شيء يُرسل من جهازك.</p>';
    return;
  }
  let result;
  try {
    result = computeStats(fills);
  } catch (err) {
    showError(err instanceof Error ? err.message : "تعذر الحساب.");
    return;
  }
  const rows = result.segments.map((seg) =>
    `<tr><td>${seg.fromOdo.toLocaleString("en-US")} → ${seg.toOdo.toLocaleString("en-US")}</td><td>${seg.km.toLocaleString("en-US")}</td><td>${seg.liters.toFixed(1)}</td><td class="seg"><b>${seg.kmL.toFixed(2)}</b></td><td>${seg.l100.toFixed(2)}</td><td>${seg.piaPerKm.toFixed(2)} قرش</td></tr>`
  ).join("");
  const monthRows = result.monthly.map((m) =>
    `<tr><td>${m.month}</td><td>${m.liters.toFixed(1)} لتر</td><td>${formatEGP(m.costPia)}</td></tr>`
  ).join("");
  statsBox.innerHTML = `
    <div class="kpis">
      <div class="kpi"><b>${result.avgKmL.toFixed(2)}</b><span>كم/لتر (متوسط الفترات)</span></div>
      <div class="kpi"><b>${result.piaPerKm.toFixed(2)}</b><span>قرش في الكيلومتر</span></div>
      <div class="kpi"><b>${result.bestKmL.toFixed(2)} / ${result.worstKmL.toFixed(2)}</b><span>أفضل / أسوأ فترة (كم/لتر)</span></div>
      <div class="kpi"><b>${formatEGP(result.totalCostPia, "ar-EG", 0)}</b><span>إجمالي تكلفة الوقود المسجل</span></div>
    </div>
    <h3>الفترات (من خزان كامل إلى التالي)</h3>
    <div style="overflow-x:auto">
    <table class="log"><thead><tr><th>العداد (كم)</th><th>المسافة</th><th>اللترات</th><th>كم/لتر</th><th>لتر/100كم</th><th>التكلفة/كم</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <h3>الإجماليات الشهرية</h3>
    <div style="overflow-x:auto">
    <table class="log"><thead><tr><th>الشهر</th><th>اللترات</th><th>التكلفة</th></tr></thead><tbody>${monthRows}</tbody></table>
    </div>
    <h3>سجل التعبئات</h3>
    <div style="overflow-x:auto">
    <table class="log"><thead><tr><th>التاريخ</th><th>العداد</th><th>اللترات</th><th>سعر اللتر</th><th>التكلفة</th><th>النوع</th><th></th></tr></thead><tbody>
      ${result.fills.map((f, i) => `<tr><td>${f.date}</td><td>${f.odometer.toLocaleString("en-US")}</td><td>${f.liters.toFixed(1)}</td><td>${formatEGP(f.pricePia)}</td><td>${formatEGP(f.costPia)}</td><td>${f.fullTank ? "كاملة" : "جزئية"}</td><td><button type="button" class="del" data-del="${i}" aria-label="حذف تعبئة ${f.date}">حذف</button></td></tr>`).join("")}
    </tbody></table>
    </div>`;
  statsBox.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      fills.splice(Number(btn.dataset.del), 1);
      persist();
      render();
    });
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();
  const entry = {
    date: fillDate.value,
    odometerKm: fillOdo.value,
    liters: fillLiters.value,
    pricePerLiter: fillPrice.value,
    fullTank: fillFull.checked,
  };
  try {
    // تحقق مبكر حتى يظهر خطأ الإدخال قبل الإضافة
    computeStats([...fills, entry]);
  } catch (err) {
    showError(err instanceof Error ? err.message : "تحقق من القيم المدخلة.");
    return;
  }
  fills.push(entry);
  persist();
  form.reset();
  fillFull.checked = true;
  render();
});

$("printBtn").addEventListener("click", () => window.print());

$("exportBtn").addEventListener("click", () => {
  const payload = JSON.stringify({ project: "fuelline", exportedAt: new Date().toISOString(), fills }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "fuelline-fills.json";
  link.click();
  URL.revokeObjectURL(url);
});

render();
