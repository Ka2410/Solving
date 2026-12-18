// سكني — واجهة حساب القسط والفائدة والمقارنة بالإيجار.
import { EGYPT_INITIATIVE_2026, mortgageSummary, rentCompare } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n);

function render() {
  try {
    const s = mortgageSummary($("price").value, $("down").value || EGYPT_INITIATIVE_2026.downPct, $("rate").value || EGYPT_INITIATIVE_2026.ratePct, $("years").value || EGYPT_INITIATIVE_2026.maxYears);
    $("loan").textContent = "مبلغ التمويل بعد المقدم: " + fmt(s.loan) + " ج (مقدم: " + fmt(s.downPayment) + " ج)";
    $("monthly").textContent = "القسط الشهري التقديري: " + fmt(s.monthly) + " ج على " + fmt(s.months) + " شهرًا";
    $("totals").textContent = "إجمالي ما ستسدده: " + fmt(s.totalPaid) + " ج، منها فوائد: " + fmt(s.totalInterest) + " ج";
    const rent = $("rent").value;
    $("rentOut").textContent = rent !== "" ? rentCompare(s, rent).verdict : "";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("loan").textContent = ""; $("monthly").textContent = ""; $("totals").textContent = ""; $("rentOut").textContent = "";
  }
}

$("rate").value = EGYPT_INITIATIVE_2026.ratePct;
$("years").value = EGYPT_INITIATIVE_2026.maxYears;
$("down").value = EGYPT_INITIATIVE_2026.downPct;
$("note").textContent = "القيم المعبأة من طرح سكن لكل المصريين 2026 (فائدة تنازلية 8%، حتى 20 سنة، مقدم 30%) — عدّلها لعروض البنوك أو التحديثات الرسمية.";
["price", "down", "rate", "years", "rent"].forEach((id) => $(id).addEventListener("input", render));
render();