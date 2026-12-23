// بلاط — الواجهة.
import { tileNeeds } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = tileNeeds({
      roomW: $("roomW").value, roomL: $("roomL").value,
      tileWcm: $("tileWcm").value, tileLcm: $("tileLcm").value,
      wastePct: $("wastePct").value, perBox: $("perBox").value, pricePerBox: $("pricePerBox").value
    });
    $("boxes").textContent = r.boxes === null ? "أدخل قطع الصندوق" : nf.format(r.boxes) + " صندوق";
    $("pieces").textContent = nf.format(r.pieces) + " قطعة";
    $("piecesExact").textContent = nf.format(r.piecesExact) + " قطعة";
    $("area").textContent = nf.format(r.area) + " م²";
    $("tileArea").textContent = nf.format(r.tileArea) + " م²";
    $("cost").textContent = r.cost === null ? "—" : nf.format(r.cost);
    $("adv").textContent = r.advisory || "";
    $("adv").className = "verdict " + (r.advisory ? "warn" : "");
    $("err").textContent = "";
  } catch (err) {
    ["boxes", "pieces", "piecesExact", "area", "tileArea", "cost"].forEach((id) => ($(id).textContent = "—"));
    $("adv").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["roomW", "roomL", "tileWcm", "tileLcm", "wastePct", "perBox", "pricePerBox"].forEach((id) => $(id).addEventListener("input", render));
render();
