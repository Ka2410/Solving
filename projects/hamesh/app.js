// هامش — الواجهة.
import { fromPrice, priceForMargin, priceForMarkup } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render1() {
  try {
    const r = fromPrice({ cost: $("cost").value, price: $("price").value });
    $("margin").textContent = nf.format(r.marginPct) + "٪";
    $("markup").textContent = nf.format(r.markupPct) + "٪";
    $("profit").textContent = nf.format(r.profit);
    $("err").textContent = "";
  } catch (err) {
    ["margin", "markup", "profit"].forEach((id) => ($(id).textContent = "—"));
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

function render2() {
  try {
    const r = priceForMargin({ cost: $("cost2").value, marginPct: $("targetMargin").value });
    $("marginPrice").textContent = "بِع بسعر " + nf.format(r.price) + " لتحقق هامش " + nf.format($("targetMargin").value) + "٪ (ربح " + nf.format(r.profit) + " لكل وحدة).";
  } catch (e) { $("marginPrice").textContent = ""; }
}

function render3() {
  try {
    const r = priceForMarkup({ cost: $("cost3").value, markupPct: $("targetMarkup").value });
    $("markupPrice").textContent = "سعر التوصيف " + nf.format(r.price) + " — " + r.advisory;
  } catch (e) { $("markupPrice").textContent = ""; }
}

function renderAll() { render1(); render2(); render3(); }

["cost", "price", "cost2", "targetMargin", "cost3", "targetMarkup"].forEach((id) => $(id).addEventListener("input", renderAll));
renderAll();
