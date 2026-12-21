// نقطة الطلب — الواجهة.
import { safetyAvgMax, safetyServiceLevel, daysOfCover } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const a = safetyAvgMax({
      avgDaily: $("avg").value, avgLead: $("lead").value,
      maxDaily: $("maxDaily").value, maxLead: $("maxLead").value
    });
    $("safety1").textContent = nf(a.safety) + " وحدة";
    $("rop1").textContent = nf(a.rop) + " وحدة";
    $("cover").textContent = $("avg").value ? nf(daysOfCover(a.rop, Number($("avg").value))) + " يومًا من الطلب المتوسط" : "—";
    const z = $("z").value;
    if (String(z).trim() !== "" && $("sigmaDaily").value !== "" ) {
      const s = safetyServiceLevel({
        avgDaily: $("avg").value, leadDays: $("lead").value,
        sigmaDaily: $("sigmaDaily").value, sigmaLead: $("sigmaLead").value || 0, z
      });
      $("safety2").textContent = nf(s.safety) + " وحدة";
      $("rop2").textContent = nf(s.rop) + " وحدة";
    } else {
      $("safety2").textContent = "—";
      $("rop2").textContent = "—";
    }
    $("err").textContent = "";
  } catch (err) {
    ["safety1", "rop1", "safety2", "rop2", "cover"].forEach((id) => ($(id).textContent = "—"));
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["avg", "lead", "maxDaily", "maxLead", "z", "sigmaDaily", "sigmaLead"].forEach((id) => $(id).addEventListener("input", render));
render();
