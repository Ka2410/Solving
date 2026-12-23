// شحن — الواجهة.
import { chargeTime } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

function fmtMin(m) {
  const h = Math.floor(m / 60), mm = Math.round((m - h * 60) * 10) / 10;
  return h > 0 ? nf.format(h) + " س " + nf.format(mm) + " د" : nf.format(mm) + " دقيقة";
}

function render() {
  try {
    const r = chargeTime({
      mah: $("mah").value, watts: $("watts").value, efficiency: $("efficiency").value,
      from: $("from").value, to: $("to").value
    });
    $("minutes").textContent = fmtMin(r.minutes);
    $("cc").textContent = r.ccMinutes > 0 ? fmtMin(r.ccMinutes) : "—";
    $("cv").textContent = r.cvMinutes > 0 ? fmtMin(r.cvMinutes) : "—";
    $("wh").textContent = nf.format(r.whNeeded) + " واط/ساعة";
    $("adv").textContent = r.advisory || "";
    $("adv").className = "verdict " + (r.advisory ? "warn" : "");
    $("err").textContent = "";
  } catch (err) {
    ["minutes", "cc", "cv", "wh"].forEach((id) => ($(id).textContent = "—"));
    $("adv").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["mah", "watts", "efficiency", "from", "to"].forEach((id) => $(id).addEventListener("input", render));
render();
