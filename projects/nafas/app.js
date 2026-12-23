// نفَس — الواجهة: حلقة عد موحدة (interval واحد) تُحدّث المرحلة من دالة منطقية خالصة.
import { phaseAt, totalSeconds } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });
let timer = null;
let elapsed = 0;

function cfg() {
  return { seconds: Number($("seconds").value), cycles: Number($("cycles").value) };
}

function showTotal() {
  try {
    $("total").textContent = "مدة الجلسة: " + nf.format(totalSeconds(cfg())) + " ثانية.";
    $("err").textContent = "";
  } catch (e) { $("total").textContent = ""; }
}

function renderTick() {
  try {
    const { seconds, cycles } = cfg();
    const total = totalSeconds({ seconds, cycles });
    if (elapsed >= total) { stop(); $("phase").textContent = "انتهت الجلسة — خذ نفسك العميق الأخير ببساطة."; $("cycleline").textContent = ""; $("count").textContent = "0"; $("ring").dataset.state = "idle"; return; }
    const p = phaseAt({ seconds, elapsed });
    $("phase").textContent = p.key;
    $("cycleline").textContent = "الدورة " + nf.format(p.cycle) + " من " + nf.format(cycles);
    $("count").textContent = nf.format(p.remaining);
    $("ring").dataset.state = ["in", "hold", "out", "wait"][p.index];
    $("ring").dataset.pct = String(Math.round((p.remaining / seconds) * 100));
  } catch (e) { stop(); }
}

function stop() {
  if (timer) { clearInterval(timer); timer = null; }
  $("start").disabled = false;
}

function tick() { elapsed += 1; renderTick(); }

$("start").addEventListener("click", () => {
  if (timer) return;
  try { totalSeconds(cfg()); } catch (e) { $("err").textContent = e.message; return; }
  $("err").textContent = "";
  $("start").disabled = true;
  timer = setInterval(tick, 1000);
  renderTick();
});

$("pause").addEventListener("click", () => { stop(); $("phase").textContent = "موقوف مؤقتًا"; });
$("reset").addEventListener("click", () => { stop(); elapsed = 0; $("phase").textContent = "جاهز للبدء"; $("cycleline").textContent = ""; $("count").textContent = nf.format(Number($("seconds").value)); $("ring").dataset.state = "idle"; });
$("seconds").addEventListener("input", () => { showTotal(); if (!timer) { elapsed = 0; $("count").textContent = nf.format(Number($("seconds").value)); } });
$("cycles").addEventListener("input", showTotal);
showTotal();
