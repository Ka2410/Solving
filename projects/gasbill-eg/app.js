// غازي — واجهة حساب فاتورة الغاز الطبيعي.
import { EGYPT_GAS_2026, gasBill, unitsToNextTier, monthlyFromDaily } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function customTiers() {
  return [
    { upTo: 30, egp: Number($("rate1").value) },
    { upTo: 60, egp: Number($("rate2").value) },
    { upTo: null, egp: Number($("rate3").value) },
  ];
}

function render() {
  try {
    const m3 = $("m3").value;
    const tiers = customTiers();
    const bill = gasBill(m3, tiers);
    $("out").innerHTML = bill.rows.map((r) =>
      "<tr><td>" + fmt(r.from) + (r.to ? " – " + fmt(r.to) : "+") + "</td>" +
      "<td>" + fmt(r.units) + " م³</td><td>" + fmt(r.rate) + " ج</td><td>" + fmt(r.amount) + " ج</td></tr>"
    ).join("");
    $("total").textContent = "قيمة الاستهلاك: " + fmt(bill.total) + " جنيه عن " + fmt(bill.consumption) + " م³";
    const next = unitsToNextTier(m3, tiers);
    $("next").textContent = next
      ? "تبقى " + fmt(next.remaining) + " م³ قبل دخول الشريحة الأغلى (فوق " + fmt(next.nextLimit) + " م³)."
      : "أنت في الشريحة العليا (فوق 60 م³).";
    const daily = $("daily").value;
    $("dailyOut").textContent = daily !== ""
      ? "لو استمر استهلاكك اليومي " + fmt(daily) + " م³: فاتورة شهر تقديرية " + fmt(monthlyFromDaily(daily, tiers).total) + " ج"
      : "";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("out").innerHTML = ""; $("total").textContent = ""; $("next").textContent = ""; $("dailyOut").textContent = "";
  }
}

$("rate1").value = EGYPT_GAS_2026.tiers[0].egp;
$("rate2").value = EGYPT_GAS_2026.tiers[1].egp;
$("rate3").value = EGYPT_GAS_2026.tiers[2].egp;
$("ratesDate").textContent = "الأسعار المعبأة من قرار مارس 2026، مؤكدة في تقارير ديسمبر 2026 — عدّلها عند أي تغيير.";
["m3", "daily", "rate1", "rate2", "rate3"].forEach((id) => $(id).addEventListener("input", render));
render();