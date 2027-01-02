import { parseTransfers, compareTransfers } from "./core.js";

const el = id => document.getElementById(id);
const sample = [
  [{ from: "أحمد", to: "منى", currency: "EGP", amountMinor: 12000 }],
  [{ from: "أحمد", to: "سارة", currency: "EGP", amountMinor: 12000 },
   { from: "سارة", to: "منى", currency: "EGP", amountMinor: 12000 }]
];
function reset() {
  el("result").hidden = true;
  el("status").textContent = "أعد المقارنة بعد تعديل النص.";
}
function loadSample() {
  ["before", "after"].forEach((id, i) => { el(id).value = JSON.stringify(sample[i], null, 2); });
  reset();
}
function table(target, rows, labels) {
  const root = el(target);
  root.replaceChildren();
  if (!rows.length) {
    const p = document.createElement("p");
    p.textContent = "لا اختلافات في هذا القسم.";
    root.append(p);
    return;
  }
  const t = document.createElement("table");
  const head = t.createTHead().insertRow();
  for (const label of labels) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    head.append(th);
  }
  const body = t.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    for (const value of [...row.key, row.before, row.after]) tr.insertCell().textContent = String(value);
  }
  root.append(t);
}
el("compare").addEventListener("click", () => {
  try {
    const result = compareTransfers(parseTransfers(el("before").value), parseTransfers(el("after").value));
    const messages = {
      same: "المسارات والأرصدة متطابقة بعد جمع التحويلات المتكررة.",
      rerouted: "المسارات مختلفة مع بقاء صافي رصيد كل مشارك كما هو.",
      changed: "تغيّر صافي رصيد مشارك واحد أو أكثر. راجع المبالغ قبل الدفع."
    };
    table("balances", result.balances, ["العملة", "المشارك", "قبل", "بعد"]);
    table("paths", result.paths, ["العملة", "من", "إلى", "قبل", "بعد"]);
    el("status").textContent = messages[result.status];
    el("result").hidden = false;
  } catch (error) {
    el("result").hidden = true;
    el("status").textContent = error.message;
  }
});
for (const id of ["before", "after"]) el(id).addEventListener("input", reset);
el("sample").addEventListener("click", loadSample);
loadSample();
