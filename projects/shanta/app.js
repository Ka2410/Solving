// شَنطة — الواجهة.
import { bagCheck, messageFor } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

function render() {
  try {
    const r = bagCheck({
      childKg: $("childKg").value, bagKg: $("bagKg").value,
      maxPct: $("maxPct").value, warnPct: $("warnPct").value
    });
    $("ratio").textContent = nf.format(r.ratioPct) + "٪";
    $("limit").textContent = nf.format(r.limitKg) + " كجم (تنبيه عند " + nf.format(r.warnKg) + ")";
    $("verdict").textContent = r.verdict === "safe" ? "ضمن الحد" : r.verdict === "warn" ? "حدّي" : "فوق التوصية";
    $("verdict").className = r.verdict === "safe" ? "ok" : r.verdict === "warn" ? "warn" : "bad";
    $("msg").textContent = messageFor(r);
    $("msg").className = "verdict " + (r.verdict === "safe" ? "ok" : r.verdict === "warn" ? "warn" : "bad");
    $("err").textContent = "";
  } catch (err) {
    ["ratio", "limit", "verdict"].forEach((id) => ($(id).textContent = "—"));
    $("msg").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["childKg", "bagKg", "maxPct", "warnPct"].forEach((id) => $(id).addEventListener("input", render));
render();
