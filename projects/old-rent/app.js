import { ZONES, START, addMonths, differences, due, schedule } from "./core.js";

const $ = id => document.getElementById(id);
const money = p => (p / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " ج";
const piasters = v => Math.round(Number(v) * 100);
function el(tag, props = {}, ...children) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...children);
  return n;
}
let receipt = "";

$("zone").append(...Object.entries(ZONES).map(([value, z]) => el("option", { value, textContent: z.label })));
$("zone").value = "economic";
$("first").min = START;
$("month").min = START;
const now = new Date().toLocaleDateString("en-CA").slice(0, 7);
$("month").value = now;
$("zone").addEventListener("change", () => { $("interim").hidden = $("zone").value === "commercial"; });

$("form").addEventListener("submit", event => {
  event.preventDefault();
  $("error").textContent = "";
  try {
    const zone = $("zone").value;
    const rows = schedule(piasters($("old").value), zone);
    const diff = $("first").value && zone !== "commercial" ? differences(piasters($("old").value), zone, $("first").value, piasters($("paid").value)) : null;
    const month = $("month").value;
    if (!rows.some(r => r.month === month)) throw new RangeError("شهر الإيصال برا مدة العقد.");
    const now = due(month, rows, diff);
    const stat = (label, value) => el("div", { className: "stat" }, el("span", { textContent: label }), el("strong", { textContent: value }));
    $("stats").replaceChildren(
      stat("أجرة الشهر", money(now.rent)), stat("قسط الفروق", money(now.installment)), stat("المطلوب للشهر", money(now.total)),
      ...(diff ? [stat(`إجمالي الفروق (${diff.count} شهر)`, money(diff.total))] : []),
      stat("آخر شهر في العقد", rows.at(-1).month),
    );
    $("years").replaceChildren(...rows.filter((_, i) => i % 12 === 0).map(r =>
      el("tr", {}, el("td", { textContent: `من ${r.month} لحد ${addMonths(r.month, 11)}` }), el("td", { textContent: money(r.rent) }))));
    receipt = [`إيصال إيجار شهر ${month}`, $("tenant").value && `المستأجر: ${$("tenant").value}`, $("unit").value && `الوحدة: ${$("unit").value}`,
      `الأجرة: ${money(now.rent)}`, now.installment && `قسط الفروق: ${money(now.installment)}`, `الإجمالي: ${money(now.total)}`, "استلمت المبلغ: ____________   التاريخ: ______"].filter(Boolean).join("\n");
    $("receipt").textContent = receipt;
    $("result").hidden = false;
  } catch (error) {
    $("result").hidden = true;
    $("error").textContent = error.message;
  }
});
$("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(receipt); $("error").textContent = "الإيصال اتنسخ."; }
  catch { $("error").textContent = "حدّد نص الإيصال وانسخه."; }
});
$("print").addEventListener("click", () => window.print());
