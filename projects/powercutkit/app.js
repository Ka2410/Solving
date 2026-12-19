// عزّم — واجهة مخطط بديل الانقطاع.
import { OUTAGE_DEFAULTS, totalWattHours, peakWatts, inverterVa, suggestStandardVa, batteryAh, runtimeHours } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(n);

function readAppliances() {
  return [
    { watts: $("fridgeW").value, hours: $("fridgeH").value },
    { watts: $("fanW").value, hours: $("fanH").value },
    { watts: $("routerW").value, hours: $("routerH").value },
    { watts: $("lightW").value, hours: $("lightH").value },
    { watts: $("extraW").value, hours: $("extraH").value },
  ].filter((a) => String(a.watts).trim() !== "");
}

function render() {
  try {
    const list = readAppliances();
    if (list.length === 0) throw new RangeError("أدخل جهازًا واحدًا على الأقل.");
    const wh = totalWattHours(list);
    const peak = peakWatts(list);
    const va = inverterVa(peak);
    const standard = suggestStandardVa(va);
    const dod = Number($("dod").value);
    const volts = Number($("volts").value);
    const ah = batteryAh(wh, volts, dod);
    $("wh").textContent = fmt(wh) + " واط·ساعة مطلوبة للفترة المختارة";
    $("peak").textContent = fmt(peak) + " واط ذروة متزامنة";
    $("va").textContent = fmt(va) + " ف.أ عاكس مع هامش أمان" + (standard ? " (أقرب مقاس قياسي: " + fmt(standard) + " ف.أ)" : " (أكبر من المقاسات القياسية الشائعة)");
    $("ah").textContent = fmt(ah) + " أمبير·ساعة بطارية تقريبًا عند جهد " + fmt(volts) + " فولت";
    const realAh = Number($("realAh").value);
    if (String($("realAh").value).trim() !== "") {
      const rt = runtimeHours(realAh, volts, peak, dod);
      $("runtime").textContent = "بطاريتك الفعلية تشغّل هذه الأجهزة نحو " + fmt(rt) + " ساعة متصلة.";
    } else {
      $("runtime").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

OUTAGE_DEFAULTS.starterAppliances.forEach((a, i) => {
  const ids = [["fridgeW", "fridgeH"], ["fanW", "fanH"], ["routerW", "routerH"], ["lightW", "lightH"]][i] || ["extraW", "extraH"];
  $(ids[0]).value = a.watts; $(ids[1]).value = a.hours;
});
$("volts").value = OUTAGE_DEFAULTS.batteryVolts;
$("dod").value = OUTAGE_DEFAULTS.depthOfDischargePercent;
["fridgeW", "fridgeH", "fanW", "fanH", "routerW", "routerH", "lightW", "lightH", "extraW", "extraH", "volts", "dod", "realAh"]
  .forEach((id) => $(id).addEventListener("input", render));
render();
