// ضغطتي — الواجهة.
import { validateReading, category, CATEGORIES, protocolAverages, trend, isCrisis, toCSV } from "./core.js";

const $ = (id) => document.getElementById(id);
const STORE = "daghty.readings.v1";
const nf = new Intl.NumberFormat("ar-EG");

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; }
}
function save(list) {
  try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* تجاهل */ }
}
let readings = load();

const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function render() {
  const s = protocolAverages(readings);
  $("avg").textContent = s.avgSys == null ? "—" : nf.format(s.avgSys) + " / " + nf.format(s.avgDia);
  $("count").textContent = nf.format(s.days) + " يوم / " + nf.format(readings.length) + " قياس";
  const t = trend(readings, nowLocal());
  const trendText = {
    up: "ارتفاع " + nf.format(Math.abs(t.diffSys)) + " نقطة انقباضيًا تقريبًا",
    down: "انخفاض " + nf.format(Math.abs(t.diffSys)) + " نقطة انقباضيًا تقريبًا",
    stable: "مستقر تقريبًا (فرق أقل من 5 نقاط)",
    insufficient: "قياسات غير كافية للمقارنة (نحتاج أيامًا قبل الأسبوع الأخير)",
  };
  $("trend").textContent = trendText[t.direction];

  const crisis = readings.filter((r) => isCrisis(r.sys, r.dia));
  const alert = $("alert");
  if (crisis.length > 0) {
    const last = crisis[crisis.length - 1];
    alert.textContent = "تنبيه: لديك قراءة في نطاق أزمة (" + nf.format(last.sys) + "/" + nf.format(last.dia) + " بتاريخ " + last.at.slice(0, 10) + "). مع أعراض مثل ألم الصدر أو ضيق النفس تواصل مع الرعاية الطارئة، واطلع طبيبك على القراءة إن مرّت دون أعراض.";
    alert.className = "verdict bad";
  } else {
    alert.textContent = "";
  }

  const log = $("log");
  log.innerHTML = "";
  const recent = [...readings].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12);
  $("empty").hidden = recent.length > 0;
  for (const r of recent) {
    const li = document.createElement("li");
    const cat = category(r.sys, r.dia);
    const span = document.createElement("span");
    span.innerHTML = "<strong>" + nf.format(r.sys) + "/" + nf.format(r.dia) + "</strong> — " + r.at.slice(0, 16).replace("T", " ") +
      (r.pulse ? " — نبض " + nf.format(r.pulse) : "") +
      (r.note ? " — " + r.note : "") +
      ' <span class="cat ' + cat + '">[' + CATEGORIES[cat] + "]</span>";
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "حذف";
    del.setAttribute("aria-label", "حذف قياس " + r.at);
    del.addEventListener("click", () => {
      readings = readings.filter((x) => x !== r);
      save(readings);
      render();
    });
    li.appendChild(span);
    li.appendChild(del);
    log.appendChild(li);
  }
}

$("add").addEventListener("click", () => {
  try {
    const r = validateReading({
      at: $("at").value || nowLocal(),
      sys: $("sys").value,
      dia: $("dia").value,
      pulse: $("pulse").value,
      note: $("note").value.trim(),
    });
    readings.push(r);
    readings.sort((a, b) => a.at.localeCompare(b.at));
    save(readings);
    $("err").textContent = "";
    $("sys").value = ""; $("dia").value = ""; $("pulse").value = ""; $("note").value = "";
    render();
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
});

$("export").addEventListener("click", () => {
  const blob = new Blob(["\uFEFF" + toCSV(readings)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "daghty-log.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("at").value = nowLocal();
render();
