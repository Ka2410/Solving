import { analyze } from "./core.js";

const $ = id => document.getElementById(id);
const money = v => v.toLocaleString("en-US", { maximumFractionDigits: 0 }) + " ج";
const pct = v => (v * 100).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%";
const offers = [];
function el(tag, props = {}, ...children) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...children);
  return n;
}

$("form").addEventListener("submit", event => {
  event.preventDefault();
  const number = id => Number($(id).value || 0);
  try {
    const input = { cash: number("cash"), down: number("down"), monthly: number("monthly"), months: number("months"), fees: number("fees") };
    offers.push({ name: $("name").value.trim() || `عرض ${offers.length + 1}`, ...analyze(input) });
    $("error").textContent = "";
    render();
  } catch (error) {
    $("error").textContent = error.message;
  }
});
function render() {
  const best = Math.min(...offers.map(o => o.annualRate));
  $("offers").replaceChildren(...offers.map(o => el("article", { className: "item" },
    el("h2", { textContent: o.name + (offers.length > 1 && o.annualRate === best ? " — أقل تكلفة تمويل" : "") }),
    el("div", { className: "stats" }, ...[
      ["هتدفع في الآخر", money(o.total)],
      [o.extra >= 0 ? "زيادة عن الكاش" : "أقل من الكاش", money(Math.abs(o.extra))],
      ["الفايدة الحقيقية في السنة", pct(o.annualRate)],
      ["لو اتحسبت فايدة ثابتة", pct(o.flatYearly)],
    ].map(([label, value]) => el("div", { className: "stat" }, el("span", { textContent: label }), el("strong", { textContent: value })))),
  )));
  $("clear").hidden = !offers.length;
}
$("clear").addEventListener("click", () => { offers.length = 0; render(); });
