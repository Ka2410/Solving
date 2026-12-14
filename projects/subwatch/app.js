import { monthlyEquivalent, nextRenewal, summarize, formatEGP } from "./core.js";

const $ = (id) => document.getElementById(id);

const form = $("subForm");
const errorBox = $("subError");
const statsBox = $("stats");
const nameInput = $("sName");
const amountInput = $("sAmount");
const cycleInput = $("sCycle");
const renewInput = $("sRenew");
const trialInput = $("sTrial");

let subs = [];
try {
  const saved = sessionStorage.getItem("subwatch-subs");
  if (saved) subs = JSON.parse(saved);
} catch { /* sessionStorage قد يكون محجوبًا؛ الأداة تعمل في الذاكرة */ }

function persist() {
  try { sessionStorage.setItem("subwatch-subs", JSON.stringify(subs)); } catch { /* تجاهل */ }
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
  if (subs.length === 0) {
    statsBox.innerHTML = '<p class="empty">أضف اشتراكًا واحدًا على الأقل. لا شيء يُرسل من جهازك.</p>';
    return;
  }
  let result;
  try {
    result = summarize(subs);
  } catch (err) {
    showError(err instanceof Error ? err.message : "تعذر الحساب.");
    return;
  }
  const rows = result.sorted.map((sub) => {
    const tag = sub.trial ? '<span class="tag trial">تجريبي</span>'
      : sub.daysUntilRenewal <= 7 ? '<span class="tag soon">تجديد قريب</span>'
      : '<span class="tag ok"></span>';
    return `<tr><td>${esc(sub.name)}</td><td>${formatEGP(sub.amountPia)}</td><td>${sub.cycle === "annual" ? "سنوية" : "شهرية"}</td><td><b>${formatEGP(sub.monthlyPia)}</b>/شهر</td><td>${sub.renewalDate}</td><td>${sub.daysUntilRenewal} يوم</td><td>${tag}</td><td><button type="button" class="del" data-del="${sub.id}" aria-label="حذف اشتراك ${esc(sub.name)}">حذف</button></td></tr>`;
  }).join("");
  const upcoming = result.upcoming.length === 0
    ? '<p class="empty">لا تجديدات خلال الـ60 يومًا القادمة.</p>'
    : `<div style="overflow-x:auto"><table class="log"><thead><tr><th>الاشتراك</th><th>يتجدد</th><th>بعد</th><th>المبلغ</th></tr></thead><tbody>${result.upcoming.map((sub) => `<tr><td>${esc(sub.name)}</td><td>${sub.renewalDate}</td><td>${sub.daysUntilRenewal} يوم</td><td>${formatEGP(sub.amountPia)}</td></tr>`).join("")}</tbody></table></div>`;
  statsBox.innerHTML = `
    <div class="kpis">
      <div class="kpi"><b>${formatEGP(result.totalMonthlyPia, "ar-EG", 0)}</b><span>المكافئ الشهري الحقيقي</span></div>
      <div class="kpi"><b>${formatEGP(result.totalAnnualPia, "ar-EG", 0)}</b><span>الإجمالي السنوي</span></div>
      <div class="kpi"><b>${result.activeCount}</b><span>اشتراكات نشطة</span></div>
      <div class="kpi"><b>${result.trialCount}</b><span>فترات تجريبية (مجانية حتى الآن)</span></div>
    </div>
    <h3>قائمة الاشتراكات (مرتبة بأقرب تجديد)</h3>
    <div style="overflow-x:auto">
    <table class="log"><thead><tr><th>الاسم</th><th>المبلغ</th><th>الدورة</th><th>شهريًا</th><th>التجديد</th><th>باقي</th><th></th><th></th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <h3>التجديدات القادمة (60 يومًا)</h3>
    ${upcoming}`;
  statsBox.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      subs = subs.filter((s) => s.id !== btn.dataset.del);
      persist();
      render();
    });
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();
  const entry = {
    name: nameInput.value,
    amount: amountInput.value,
    cycle: cycleInput.value,
    renewalDate: renewInput.value,
    trial: trialInput.checked,
  };
  try {
    monthlyEquivalent(entry); // تحقق مبكر
  } catch (err) {
    showError(err instanceof Error ? err.message : "تحقق من القيم المدخلة.");
    return;
  }
  subs.push({ ...entry, id: String(Date.now()) + Math.random().toString(36).slice(2, 6) });
  persist();
  form.reset();
  cycleInput.value = "monthly";
  render();
});

$("printBtn").addEventListener("click", () => window.print());

$("exportBtn").addEventListener("click", () => {
  const payload = JSON.stringify({ project: "subwatch", exportedAt: new Date().toISOString(), subs }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "subwatch-subs.json";
  link.click();
  URL.revokeObjectURL(url);
});

render();
