import { computeDues, EXIT_REASONS } from "./core.js";

const els = {};
for (const id of ["reason", "wage", "years", "leave", "notice", "calc", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

function fillReasons() {
  for (const r of EXIT_REASONS) {
    const opt = document.createElement("option");
    opt.value = r.id; opt.textContent = r.label;
    els.reason.appendChild(opt);
  }
}

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n) + " ج.م";
}

function show(items, total, notes) {
  els.result.hidden = false;
  const list = document.createElement("ul");
  list.className = "dues";
  for (const item of items) {
    const li = document.createElement("li");
    const tag = document.createElement("span");
    tag.className = "tag"; tag.textContent = item.article;
    const label = document.createElement("span"); label.textContent = item.label;
    const amount = document.createElement("strong"); amount.textContent = money(item.amount);
    const left = document.createElement("span");
    left.append(tag, " ", label);
    li.append(left, amount);
    list.appendChild(li);
  }
  const totalRow = document.createElement("p");
  totalRow.className = "total";
  totalRow.append("الإجمالي التقديري", Object.assign(document.createElement("span"), { textContent: money(total) }));
  const notesEl = document.createElement("ul");
  notesEl.className = "notes";
  for (const n of notes) { const li = document.createElement("li"); li.textContent = n; notesEl.appendChild(li); }
  els.result.replaceChildren(list, totalRow, notesEl);
}

function run() {
  els.error.hidden = true;
  try {
    const r = computeDues({
      reason: els.reason.value,
      monthlyWage: els.wage.value,
      years: els.years.value,
      leaveDays: els.leave.value,
      noticeMonths: els.notice.value,
    });
    show(r.items, r.total, r.notes);
  } catch (err) {
    els.result.hidden = true;
    els.result.replaceChildren();
    els.error.textContent = err.message;
    els.error.hidden = false;
  }
}

fillReasons();
els.calc.addEventListener("click", run);
els.printBtn.addEventListener("click", () => window.print());
