// شنجن — الواجهة.
import { check90, planStay, validateTrips } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG").format(n);

function readTrips() {
  const lines = $("trips").value.split("\n").map((l) => l.trim()).filter(Boolean);
  return lines.map((line, i) => {
    const parts = line.split(/\s*[-–—]\s*|\s+إلى\s+/);
    if (parts.length !== 2) throw new RangeError("السطر " + (i + 1) + ": اكتب كل رحلة هكذا: 2026-03-01 - 2026-03-20");
    return { entry: parts[0], exit: parts[1] };
  });
}

function render() {
  try {
    const trips = readTrips();
    validateTrips(trips);
    const check = check90(trips, $("check").value);
    const plan = planStay(trips, $("entry").value);
    $("used").textContent = nf(check.used);
    $("remaining").textContent = nf(check.remaining);
    $("plan").textContent = nf(plan);
    $("status").textContent = check.compliant
      ? "سجلّك ملتزم بالقاعدة حتى تاريخ الفحص."
      : "تجاوزت 90 يومًا في نافذة الـ180 يومًا المنتهية عند تاريخ الفحص!";
    $("status").className = check.compliant ? "ok" : "bad";
    $("err").textContent = "";
  } catch (err) {
    ["used", "remaining", "plan"].forEach((id) => ($(id).textContent = "—"));
    $("status").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["trips", "check", "entry"].forEach((id) => $(id).addEventListener("input", render));
$("check").value = new Date().toISOString().slice(0, 10);
render();
