// ساعتي — الواجهة.
import { hourlyRate, monthlyIncomeAt } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = hourlyRate({
      targetMonthly: $("targetMonthly").value, monthlyCosts: $("monthlyCosts").value,
      weeksPerYear: $("weeksPerYear").value, hoursPerWeek: $("hoursPerWeek").value,
      bufferPct: $("bufferPct").value
    });
    $("rate").textContent = nf.format(r.rate);
    $("hours").textContent = nf.format(r.billableHours) + " ساعة";
    $("annual").textContent = nf.format(r.annualNeed);
    $("adv").textContent = r.advisory || "";
    $("adv").className = "verdict " + (r.advisory ? "warn" : "");
    income();
    $("err").textContent = "";
  } catch (err) {
    ["rate", "hours", "annual"].forEach((id) => ($(id).textContent = "—"));
    $("adv").textContent = "";
    $("income").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

function income() {
  try {
    const m = monthlyIncomeAt({ rate: $("rateTry").value, weeksPerYear: $("weeksPerYear").value, hoursPerWeek: $("hoursPerWeek").value });
    $("income").textContent = "بهذا السعر: دخل شهري متوسط " + nf.format(m) + " (قبل الضرائب).";
  } catch (err) {
    $("income").textContent = "";
  }
}

["targetMonthly", "monthlyCosts", "weeksPerYear", "hoursPerWeek", "bufferPct"].forEach((id) => $(id).addEventListener("input", render));
$("rateTry").addEventListener("input", income);
render();
