// بَطري — الواجهة.
import { runtimeMinutes, ahNeeded, humanizeMinutes } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

function runtime() {
  try {
    const m = runtimeMinutes({
      volts: $("volts").value, ah: $("ah").value, parallel: $("parallel").value,
      loadW: $("loadW").value, efficiency: $("efficiency").value, usable: $("usable").value
    });
    $("runtime").textContent = humanizeMinutes(m);
    $("runtimeRaw").textContent = nf.format(m) + " دقيقة";
    $("err").textContent = "";
  } catch (err) {
    $("runtime").textContent = "—";
    $("runtimeRaw").textContent = "—";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

function capacity() {
  try {
    const a = ahNeeded({
      minutes: $("wantMin").value, volts: $("volts2").value, loadW: $("loadW2").value,
      efficiency: $("eff2").value, usable: $("use2").value
    });
    $("needAh").textContent = nf.format(a) + " Ah";
  } catch (err) {
    $("needAh").textContent = "—";
  }
}

["volts", "ah", "parallel", "loadW", "efficiency", "usable"].forEach((id) => $(id).addEventListener("input", runtime));
["wantMin", "volts2", "loadW2", "eff2", "use2"].forEach((id) => $(id).addEventListener("input", capacity));
runtime();
capacity();
