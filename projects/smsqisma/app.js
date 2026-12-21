// رسّمي — الواجهة.
import { analyzeSms, singleSegmentBudget } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG").format(n);

function render() {
  try {
    const r = analyzeSms($("msg").value);
    $("enc").textContent = r.encoding === "GSM-7" ? "GSM-7 (لاتيني/أساسي)" : "UCS-2 (عربي/رموز)";
    $("units").textContent = nf(r.units);
    $("segs").textContent = nf(r.segments);
    $("per").textContent = nf(r.perSegment);
    $("budget").textContent = nf(singleSegmentBudget($("msg").value));
    $("verdict").textContent = r.segments === 1 ? "رسالة واحدة." : "تتقسم إلى " + nf(r.segments) + " مقاطع، ويُحاسب كل مقطع كرسالة مستقلة.";
    $("err").textContent = "";
  } catch (err) {
    ["enc", "units", "segs", "per", "budget"].forEach((id) => ($(id).textContent = "—"));
    $("verdict").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("msg").addEventListener("input", render);
$("price").addEventListener("input", () => {
  const p = Number($("price").value);
  try {
    const r = analyzeSms($("msg").value);
    $("cost").textContent = Number.isFinite(p) && p >= 0 && $("msg").value.length ? new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 4 }).format(r.segments * p) + " وحدة" : "—";
  } catch { $("cost").textContent = "—"; }
});
render();
