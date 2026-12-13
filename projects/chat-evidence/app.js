import { TYPES, extract, parseChat, toCsv } from "./core.js";

const $ = id => document.getElementById(id);
let messages = [], found = [];
const chosen = new Set();
function el(tag, props = {}, ...children) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...children);
  return n;
}
const picked = () => (chosen.size ? found.filter(m => chosen.has(m.index)) : shown());
function shown() {
  const q = $("search").value.trim();
  const type = $("type").value;
  return found.filter(m => (type === "all" || m.types.includes(type)) && (!q || m.text.includes(q) || m.sender.includes(q)));
}
function render() {
  const list = shown();
  $("count").textContent = `${messages.length} رسالة، ${found.length} فيها معلومة مهمة. المعروض ${Math.min(list.length, 300)} من ${list.length}. المحدد ${chosen.size}.`;
  $("list").replaceChildren(...list.slice(0, 300).map(m => {
    const box = el("input", { type: "checkbox", checked: chosen.has(m.index) });
    box.addEventListener("change", () => { box.checked ? chosen.add(m.index) : chosen.delete(m.index); render(); });
    const context = el("details", {}, el("summary", { textContent: "السياق" }),
      ...messages.slice(Math.max(0, m.index - 2), m.index + 3).map(x => el("p", { dir: "auto", textContent: `${x.sender}: ${x.text}` })));
    return el("article", { className: "item" },
      el("label", {}, box, ` ${m.sender} · ${m.date} ${m.time} · ${m.types.map(t => TYPES[t]).join("، ")}`),
      el("p", { dir: "auto", textContent: m.text }), context);
  }));
}
$("file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!/\.txt$/i.test(file.name)) return void ($("status").textContent = "اختار ملف .txt. لو طلع zip فكّه الأول.");
  if (file.size > 8 * 1024 * 1024) return void ($("status").textContent = "الملف أكبر من 8 ميجا.");
  messages = parseChat(await file.text());
  found = extract(messages);
  chosen.clear();
  $("result").hidden = !messages.length;
  $("status").textContent = messages.length ? "" : "مقدرتش أقرا صيغة المحادثة دي.";
  if (messages.length) render();
});
$("type").append(...Object.entries(TYPES).map(([value, textContent]) => el("option", { value, textContent })));
$("search").addEventListener("input", render);
$("type").addEventListener("change", render);
$("csv").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([toCsv(picked())], { type: "text/csv;charset=utf-8" }));
  el("a", { href: url, download: "chat-summary.csv" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("print").addEventListener("click", () => window.print());
