// صهريج — الواجهة.
import { tankVolume, flowFromBucket, fillPlan } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function currentVolume() {
  const shape = $("shape").value;
  document.querySelectorAll(".rect").forEach((el) => (el.hidden = shape !== "rect"));
  document.querySelectorAll(".cyl").forEach((el) => (el.hidden = shape !== "cyl"));
  const dims = shape === "rect"
    ? { shape, l: $("l").value, w: $("w").value, h: $("h").value }
    : { shape, d: $("d").value, h: $("h").value };
  return tankVolume(dims);
}

function render() {
  try {
    const v = currentVolume();
    $("liters").textContent = nf.format(v.liters) + " لتر";
    $("m3").textContent = nf.format(v.m3) + " م³";
    let flow = null;
    try {
      flow = flowFromBucket({ bucketL: $("bucketL").value, seconds: $("seconds").value });
      $("flow").textContent = "تدفقك الفعلي: " + nf.format(flow.lmin) + " لتر/دقيقة";
      $("flow").className = "verdict ok";
    } catch (e) {
      $("flow").textContent = "";
    }
    const t = Number($("tankerL").value);
    const plan = fillPlan({ liters: v.liters, flowLmin: flow ? flow.lmin : 10, tankerL: t });
    $("time").textContent = flow ? nf.format(plan.hours) + " ساعة (" + nf.format(plan.minutes) + " دقيقة)" : "أدخل اختبار الدلو";
    $("loads").textContent = t > 0 ? nf.format(plan.loads) + " عربة" : "—";
    $("err").textContent = "";
  } catch (err) {
    ["liters", "m3", "time", "loads"].forEach((id) => ($(id).textContent = "—"));
    $("flow").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["shape", "l", "w", "d", "h", "bucketL", "seconds", "tankerL"].forEach((id) => $(id).addEventListener("input", render));
render();
