// سطحي — واجهة تخطيط النظام الشمسي المنزلي.
import { SOLAR_DEFAULTS_2026, systemSizeKw, panelCount, roofAreaM2, installCost, annualProductionKwh, annualSavingsEgp, paybackYears } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(n);

function render() {
  try {
    const annual = Number($("annualKwh").value);
    const tariff = Number($("egpKwh").value);
    const perWatt = Number($("egpWatt").value);
    const yieldY = Number($("yield").value);
    const size = systemSizeKw(annual, yieldY);
    const panels = panelCount(size, Number($("panelWatts").value) || SOLAR_DEFAULTS_2026.panelWatts);
    const area = roofAreaM2(panels);
    const cost = installCost(size, perWatt);
    const prod = annualProductionKwh(size, yieldY);
    const savings = annualSavingsEgp(Math.min(prod, annual), tariff);
    $("size").textContent = fmt(size) + " كيلووات تقريبًا";
    $("panels").textContent = panels + " لوحًا (" + fmt(area) + " م² سطح تقريبًا)";
    $("cost").textContent = fmt(cost) + " جنيه تكلفة تركيب تقديرية";
    $("prod").textContent = fmt(prod) + " ك.و.س إنتاجًا سنويًا متوقعًا";
    $("savings").textContent = fmt(savings) + " جنيه وفرًا سنويًا عند تسعير الكيلووات الحالي";
    const pb = paybackYears(cost, savings);
    $("payback").textContent = pb === null
      ? "لا استرداد محسوب: راجع سعر الكيلووات أو الاستهلاك."
      : "الاسترداد خلال نحو " + fmt(pb) + " سنة (تقدير وليس ضمانًا).";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("annualKwh").value = 3600;
$("egpKwh").value = 2.0;
$("egpWatt").value = SOLAR_DEFAULTS_2026.egpPerWatt;
$("yield").value = SOLAR_DEFAULTS_2026.specificYieldKwhPerKwYear;
$("panelWatts").value = SOLAR_DEFAULTS_2026.panelWatts;
["annualKwh", "egpKwh", "egpWatt", "yield", "panelWatts"].forEach((id) => $(id).addEventListener("input", render));
$("note").textContent = SOLAR_DEFAULTS_2026.vatNote;
render();
