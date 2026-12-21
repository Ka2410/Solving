// استحقاقي — واجهة حساب مكافأة نهاية الخدمة.
import { LAW_14_2025, gratuityMonths, gratuityAmount, breakdown, eligibilitySummary } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n);

function render() {
  try {
    const wage = $("wage").value;
    const years = $("years").value;
    const months = gratuityMonths(years);
    const total = gratuityAmount(wage, years);
    const b = breakdown(wage, years);
    $("months").textContent = fmt(months) + " شهر أجر مكافئ";
    $("first").textContent = "المرحلة الأولى (حتى 5 سنوات): " + fmt(b.firstPhase.years) + " سنة × " + fmt(b.firstPhase.ratePerYear) + " شهر = " + fmt(b.firstPhase.amount) + " ج";
    $("second").textContent = b.secondPhase.years > 0
      ? "المرحلة الثانية (فوق 5 سنوات): " + fmt(b.secondPhase.years) + " سنة × شهر كامل = " + fmt(b.secondPhase.amount) + " ج"
      : "لم تتجاوز 5 سنوات بعد، فتُحسب كلها بنصف شهر لكل سنة.";
    $("total").textContent = "المكافأة التقديرية: " + fmt(total) + " جنيه";
    $("err").textContent = "";
    $("note").textContent = eligibilitySummary();
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("months").textContent = ""; $("first").textContent = ""; $("second").textContent = ""; $("total").textContent = "";
  }
}

$("effective").textContent = "القاعدة السارية من " + LAW_14_2025.effectiveFrom + " وفق قانون العمل رقم 14 لسنة 2025 — عدّل الأرقام إن صدر تعديل.";
["wage", "years"].forEach((id) => $(id).addEventListener("input", render));
render();