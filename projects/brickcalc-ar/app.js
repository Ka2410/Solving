// طَوب — الواجهة.
import { wallQuantities } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = wallQuantities({
      lengthM: $("lengthM").value, heightM: $("heightM").value, openingsM2: $("openingsM2").value,
      preset: $("preset").value, jointCm: $("jointCm").value, wastePct: $("wastePct").value,
      cementKgPerM3Sand: $("cementRatio").value, waterLPerKgCement: $("waterRatio").value
    });
    $("netM2").textContent = nf.format(r.netM2) + " م²";
    $("perM2").textContent = nf.format(r.unitsPerM2);
    $("units").textContent = nf.format(r.units) + " وحدة";
    $("mortar").textContent = nf.format(r.mortarM3) + " م³";
    $("bags").textContent = nf.format(r.cementBags) + " كيس";
    $("sand").textContent = nf.format(r.sandM3) + " م³";
    $("water").textContent = nf.format(r.waterL) + " لتر";
    $("err").textContent = "";
  } catch (err) {
    ["netM2", "perM2", "units", "mortar", "bags", "sand", "water"].forEach((id) => ($(id).textContent = "—"));
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["lengthM", "heightM", "openingsM2", "preset", "jointCm", "wastePct", "cementRatio", "waterRatio"].forEach((id) => $(id).addEventListener("input", render));
render();
