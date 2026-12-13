import {
  ALL_ITEMS,
  SECTIONS,
  STATUS_LABELS,
  SEVERITY_LABELS,
  buildReport,
  mileageCheck,
  nextUnchecked,
  sanitizeStates,
  summarize,
} from "./core.js";

const STORAGE_KEY = "usedcarcheck:v1";
const STATUS_BUTTONS = ["pass", "fail", "na"];

const el = {
  carName: document.querySelector("#carName"),
  carYear: document.querySelector("#carYear"),
  carMileage: document.querySelector("#carMileage"),
  carPrice: document.querySelector("#carPrice"),
  carSeller: document.querySelector("#carSeller"),
  carDate: document.querySelector("#carDate"),
  carNotes: document.querySelector("#carNotes"),
  mileageHint: document.querySelector("#mileageHint"),
  onlyIssues: document.querySelector("#onlyIssues"),
  nextBtn: document.querySelector("#nextBtn"),
  clearBtn: document.querySelector("#clearBtn"),
  sectionNav: document.querySelector("#sectionNav"),
  checklist: document.querySelector("#checklist"),
  checklistStatus: document.querySelector("#checklistStatus"),
  scoreValue: document.querySelector("#scoreValue"),
  answeredValue: document.querySelector("#answeredValue"),
  coverageBar: document.querySelector("#coverageBar"),
  passCount: document.querySelector("#passCount"),
  failCount: document.querySelector("#failCount"),
  naCount: document.querySelector("#naCount"),
  uncheckedCount: document.querySelector("#uncheckedCount"),
  verdict: document.querySelector("#verdict"),
  verdictTitle: document.querySelector("#verdictTitle"),
  verdictText: document.querySelector("#verdictText"),
  criticalList: document.querySelector("#criticalList"),
  reportBtn: document.querySelector("#reportBtn"),
  printBtn: document.querySelector("#printBtn"),
  summaryStatus: document.querySelector("#summaryStatus"),
  reportPanel: document.querySelector("#reportPanel"),
  copyReport: document.querySelector("#copyReport"),
  printReport: document.querySelector("#printReport"),
  reportText: document.querySelector("#reportText"),
  reportStatus: document.querySelector("#reportStatus"),
};

let state = loadState();
let lastReport = "";

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function defaultState() {
  return {
    car: {
      name: "",
      year: "",
      mileage: "",
      price: "",
      seller: "",
      date: todayISO(),
      notes: "",
    },
    states: sanitizeStates({}),
  };
}

function loadState() {
  const fallback = defaultState();
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    saved = null;
  }
  if (!saved || typeof saved !== "object") return fallback;

  const car = saved.car && typeof saved.car === "object" ? saved.car : {};
  const clean = (value, max) => String(value ?? "").slice(0, max);
  fallback.car = {
    name: clean(car.name, 80),
    year: clean(car.year, 4),
    mileage: clean(car.mileage, 12),
    price: clean(car.price, 16),
    seller: ["مالك", "تاجر", "معرض", "وكيل"].includes(car.seller) ? car.seller : "",
    date: typeof car.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(car.date) ? car.date : fallback.car.date,
    notes: clean(car.notes, 300),
  };
  fallback.states = sanitizeStates(saved.states);
  return fallback;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    setStatus(el.summaryStatus, "تعذر حفظ الفحص في هذا المتصفح. ستبقى النتائج ظاهرة حتى تحديث الصفحة.", "bad");
  }
}

function setStatus(node, message, kind = "") {
  node.textContent = message;
  node.classList.toggle("ok", kind === "ok");
  node.classList.toggle("bad", kind === "bad");
}

function applyCarToControls() {
  el.carName.value = state.car.name;
  el.carYear.value = state.car.year;
  el.carMileage.value = state.car.mileage;
  el.carPrice.value = state.car.price;
  el.carSeller.value = state.car.seller;
  el.carDate.value = state.car.date;
  el.carNotes.value = state.car.notes;
}

function readCarFromControls() {
  state.car = {
    name: el.carName.value.trim().slice(0, 80),
    year: el.carYear.value.trim(),
    mileage: el.carMileage.value.trim(),
    price: el.carPrice.value.trim(),
    seller: el.carSeller.value,
    date: el.carDate.value,
    notes: el.carNotes.value.trim().slice(0, 300),
  };
}

function updateMileageHint() {
  const year = el.carYear.value.trim();
  const mileage = el.carMileage.value.trim();
  el.mileageHint.className = "mileage-hint";
  if (!year && !mileage) {
    el.mileageHint.textContent = "";
    return;
  }
  try {
    const result = mileageCheck({ year, mileage });
    el.mileageHint.textContent = "حاسبة العداد: " + result.note;
    el.mileageHint.classList.add("is-" + result.level);
  } catch (error) {
    el.mileageHint.textContent = error.message;
    el.mileageHint.classList.add("is-bad");
  }
}

function buildSectionNav() {
  el.sectionNav.replaceChildren();
  for (const section of SECTIONS) {
    const link = document.createElement("a");
    link.href = "#section-" + section.id;
    link.dataset.section = section.id;
    const title = document.createElement("span");
    title.textContent = section.title;
    const count = document.createElement("small");
    count.dataset.count = section.id;
    link.append(title, count);
    el.sectionNav.append(link);
  }
}

function buildChecklist() {
  el.checklist.replaceChildren();
  for (const section of SECTIONS) {
    const wrapper = document.createElement("section");
    wrapper.className = "section-card";
    wrapper.id = "section-" + section.id;
    wrapper.dataset.section = section.id;

    const head = document.createElement("div");
    head.className = "section-card-head";
    const titleWrap = document.createElement("div");
    const count = document.createElement("span");
    count.className = "section-count";
    count.dataset.count = section.id;
    const title = document.createElement("h3");
    title.textContent = section.title;
    titleWrap.append(count, title);
    const intro = document.createElement("p");
    intro.textContent = section.intro;
    head.append(titleWrap, intro);
    wrapper.append(head);

    for (const item of section.items) {
      const row = document.createElement("div");
      row.className = "check-row";
      row.dataset.item = item.id;
      row.dataset.severity = String(item.severity);

      const info = document.createElement("div");
      info.className = "check-info";
      const label = document.createElement("span");
      label.className = "check-label";
      label.id = "label-" + item.id;
      label.textContent = item.label;
      const badge = document.createElement("span");
      badge.className = "severity severity-" + item.severity;
      badge.textContent = SEVERITY_LABELS[item.severity];
      const hint = document.createElement("span");
      hint.className = "check-hint";
      hint.textContent = item.hint;
      info.append(label, badge, hint);

      const group = document.createElement("div");
      group.className = "answer-group";
      group.setAttribute("role", "group");
      group.setAttribute("aria-labelledby", "label-" + item.id);
      for (const status of STATUS_BUTTONS) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "answer answer-" + status;
        button.dataset.item = item.id;
        button.dataset.status = status;
        button.textContent = STATUS_LABELS[status];
        button.setAttribute("aria-label", STATUS_LABELS[status] + ": " + item.label);
        button.setAttribute("aria-pressed", "false");
        group.append(button);
      }
      row.append(info, group);
      wrapper.append(row);
    }
    el.checklist.append(wrapper);
  }
}

function renderAnswers() {
  for (const item of ALL_ITEMS) {
    const row = el.checklist.querySelector('[data-item="' + item.id + '"]');
    if (!row) continue;
    const current = state.states[item.id];
    row.dataset.status = current;
    row.hidden = el.onlyIssues.checked && current !== "fail";
    for (const button of row.querySelectorAll("button.answer")) {
      button.setAttribute("aria-pressed", String(button.dataset.status === current));
    }
  }

  const summary = summarize(state.states);
  for (const section of summary.sections) {
    const text = section.answered + "/" + section.total;
    for (const node of document.querySelectorAll('[data-count="' + section.id + '"]')) {
      node.textContent = text;
    }
    const card = document.querySelector('[data-section="' + section.id + '"]');
    if (card) card.dataset.complete = section.answered === section.total ? "yes" : "no";
  }
  return summary;
}

function renderSummary() {
  const summary = summarize(state.states);
  el.scoreValue.textContent = summary.score === null ? "—" : String(summary.score);
  el.answeredValue.textContent = summary.answered + " من " + summary.totals.total;
  el.coverageBar.value = summary.coverage;
  el.coverageBar.textContent = summary.coverage + "%";
  el.passCount.textContent = String(summary.totals.pass);
  el.failCount.textContent = String(summary.totals.fail);
  el.naCount.textContent = String(summary.totals.na);
  el.uncheckedCount.textContent = String(summary.totals.unchecked);

  el.verdict.className = "verdict verdict-" + summary.verdict.level;
  el.verdictTitle.textContent = summary.verdict.title;
  el.verdictText.textContent = summary.verdict.text;

  el.criticalList.replaceChildren();
  if (!summary.criticalFails.length) {
    const li = document.createElement("li");
    li.textContent = summary.answered
      ? "لا توجد نقاط حرجة مسجلة في البنود المجابة."
      : "لا توجد نقاط حرجة مسجلة بعد.";
    el.criticalList.append(li);
  } else {
    for (const item of summary.criticalFails) {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = item.label;
      const small = document.createElement("span");
      small.textContent = item.sectionTitle;
      li.append(strong, " — ", small);      el.criticalList.append(li);
    }
  }

  el.reportBtn.disabled = summary.answered === 0;
  el.printBtn.disabled = summary.answered === 0;
  return summary;
}

function renderAll() {
  renderAnswers();
  renderSummary();
}

function setAnswer(itemId, status) {
  if (!ALL_ITEMS.some((item) => item.id === itemId)) return;
  state.states[itemId] = state.states[itemId] === status ? "unchecked" : status;
  saveState();
  renderAll();
  const item = ALL_ITEMS.find((entry) => entry.id === itemId);
  setStatus(
    el.checklistStatus,
    state.states[itemId] === "unchecked"
      ? "أُلغي تسجيل «" + item.label + "»."
      : "سُجّل «" + item.label + "»: " + STATUS_LABELS[state.states[itemId]] + ".",
    "",
  );
}

function focusNextUnchecked() {
  const item = nextUnchecked(state.states);
  if (!item) {
    setStatus(el.checklistStatus, "كل البنود تمت الإجابة عنها. راجع النتيجة ثم ولّد التقرير.", "ok");
    return;
  }
  el.onlyIssues.checked = false;
  renderAnswers();
  const row = el.checklist.querySelector('[data-item="' + item.id + '"]');
  if (!row) return;
  row.classList.add("attention");
  row.scrollIntoView({ behavior: "smooth", block: "center" });
  const label = row.querySelector(".check-label");
  if (label) {
    label.setAttribute("tabindex", "-1");
    label.focus({ preventScroll: true });
  }
  setStatus(el.checklistStatus, "البند التالي: " + item.label, "");
  window.setTimeout(() => row.classList.remove("attention"), 2200);
}

function buildReportText() {
  readCarFromControls();
  return buildReport({ car: state.car, states: state.states, date: state.car.date });
}

function generateReport() {
  lastReport = buildReportText();
  el.reportText.textContent = lastReport;
  el.reportPanel.hidden = false;
  el.reportPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  setStatus(el.reportStatus, "التقرير جاهز. راجع النص ثم انسخه أو اطبعه.", "ok");
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Fall back to a temporary textarea. */
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.className = "sr-only";
  document.body.append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

function printReport() {
  if (!el.reportPanel.hidden && lastReport) {
    document.body.classList.add("printing-report");
    window.print();
    document.body.classList.remove("printing-report");
    return;
  }
  const text = buildReportText();
  lastReport = text;
  el.reportText.textContent = text;
  el.reportPanel.hidden = false;
  document.body.classList.add("printing-report");
  window.print();
  document.body.classList.remove("printing-report");
}

el.checklist.addEventListener("click", (event) => {
  const button = event.target.closest("button.answer[data-status]");
  if (!button) return;
  setAnswer(button.dataset.item, button.dataset.status);
});

el.sectionNav.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-section]");
  if (!link) return;
  event.preventDefault();
  el.onlyIssues.checked = false;
  renderAnswers();
  const section = document.querySelector("#section-" + link.dataset.section);
  if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
});

el.onlyIssues.addEventListener("change", () => {
  renderAnswers();
});

el.nextBtn.addEventListener("click", focusNextUnchecked);

el.clearBtn.addEventListener("click", () => {
  if (!window.confirm("مسح كل الإجابات مع الاحتفاظ ببيانات السيارة؟")) return;
  state.states = sanitizeStates({});
  el.reportPanel.hidden = true;
  saveState();
  renderAll();
  setStatus(el.checklistStatus, "مُسحت كل الإجابات. يمكنك البدء من جديد.", "");
});

for (const field of [el.carYear, el.carMileage]) {
  field.addEventListener("input", () => {
    readCarFromControls();
    updateMileageHint();
    saveState();
  });
}

for (const field of [el.carName, el.carPrice, el.carSeller, el.carDate, el.carNotes]) {
  field.addEventListener("input", () => {
    readCarFromControls();
    saveState();
  });
  field.addEventListener("change", () => {
    readCarFromControls();
    saveState();
  });
}

el.reportBtn.addEventListener("click", () => {
  if (summarize(state.states).answered === 0) return;
  generateReport();
});

el.printBtn.addEventListener("click", printReport);
el.printReport.addEventListener("click", printReport);

el.copyReport.addEventListener("click", async () => {
  const text = lastReport || buildReportText();
  const copied = await copyText(text);
  setStatus(
    el.reportStatus,
    copied ? "نُسخ التقرير إلى الحافظة." : "تعذر النسخ تلقائيًا. يمكنك تحديد النص ونسخه يدويًا.",
    copied ? "ok" : "bad",
  );
});

buildSectionNav();
buildChecklist();
applyCarToControls();
updateMileageHint();
renderAll();
