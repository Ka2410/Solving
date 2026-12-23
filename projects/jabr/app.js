// جبر — الواجهة.
import { simplifySqrt, repeatingToFraction, mixedFromFraction } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });

function frac(p) { return p.den === 1 ? nf.format(p.num) : nf.format(p.num) + "/" + nf.format(p.den); }

function renderSqrt() {
  try {
    const r = simplifySqrt($("sq").value);
    $("sqOut").textContent = "√" + nf.format(Number($("sq").value)) + " = " + (r.radicand === 1 ? nf.format(r.coef) : (r.coef === 1 ? "√" : nf.format(r.coef) + "√") + nf.format(r.radicand));
    $("sqOut").className = "verdict ok";
  } catch (e) { $("sqOut").textContent = ""; }
}

function renderDec() {
  try {
    const p = repeatingToFraction($("dec").value);
    $("decOut").textContent = $("dec").value + " = " + frac(p);
    $("decOut").className = "verdict ok";
  } catch (e) { $("decOut").textContent = ""; }
}

function renderMix() {
  try {
    const m = mixedFromFraction($("num").value, $("den").value);
    const parts = [];
    parts.push("مبسّط: " + (m.sign < 0 ? "−" : "") + frac(m.improper));
    if (m.num > 0 && m.whole > 0) parts.push("مختلط: " + (m.sign < 0 ? "−" : "") + nf.format(m.whole) + " " + frac({ num: m.num, den: m.den }));
    else if (m.whole > 0 && m.num === 0) parts.push("عدد صحيح: " + (m.sign < 0 ? "−" : "") + nf.format(m.whole));
    $("mixOut").textContent = parts.join(" — ");
    $("mixOut").className = "verdict ok";
  } catch (e) { $("mixOut").textContent = ""; }
}

function renderAll() {
  $("err").textContent = "";
  renderSqrt(); renderDec(); renderMix();
}

["sq", "dec", "num", "den"].forEach((id) => $(id).addEventListener("input", renderAll));
renderAll();
