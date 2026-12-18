// حرّي — واجهة مؤشر الإجهاد الحراري.
import { heatIndexC, riskBand } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(n);

function render() {
  try {
    const t = $("temp").value;
    const rh = $("rh").value;
    const hi = heatIndexC(t, rh);
    const r = riskBand(hi);
    $("hi").textContent = "الحرارة المحسوسة: " + fmt(hi) + " °م (الحرارة الفعلية " + fmt(Number(t)) + " °م ورطوبة " + fmt(Number(rh)) + "%)";
    $("band").textContent = "التصنيف: " + r.band + " — " + r.advice;
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("hi").textContent = ""; $("band").textContent = "";
  }
}

$("note").textContent = "الحساب بإجراء NWS الرسمي (معادلة Rothfusz مع التصحيحين الموثقين) — الأداة معلوماتية وليست استشارة طبية.";
["temp", "rh"].forEach((id) => $(id).addEventListener("input", render));
render();