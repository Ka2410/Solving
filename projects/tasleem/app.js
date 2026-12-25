import { createChecklist, getProgress, buildReport, findCredentialWarnings } from "./core.js";

const $ = id => document.getElementById(id);
let checklist = createChecklist();

function updateSecurityGate() {
  const warnings = findCredentialWarnings({
    project: $("project").value, client: $("client").value,
    owner: $("owner").value, liveUrl: $("liveUrl").value, notes: $("notes").value,
  });
  const notice = $("securityWarning");
  notice.hidden = warnings.length === 0;
  notice.textContent = warnings.length
    ? "أوقفنا التصدير مؤقتًا. راجع الحقول بحثًا عن: " + warnings.join("، ") + ". احذف القيمة أو استبدلها بمرجع آمن، ثم أعد التصدير."
    : "";
  return warnings.length === 0;
}
function allowExport() {
  if (updateSecurityGate()) return true;
  $("securityWarning").focus();
  $("status").textContent = "لم يتم إنشاء المحضر حتى إزالة البيانات الحساسة المحتملة.";
  return false;
}

function updateProgress() {
  const progress = getProgress(checklist);
  $("progressText").textContent = progress.done + " من " + progress.total + " مهمة";
  $("progressPercent").textContent = progress.percent + "%";
  $("progressBar").style.width = progress.percent + "%";
  $("progressBar").setAttribute("aria-valuenow", String(progress.percent));
}

function render() {
  const root = $("groups");
  root.replaceChildren();
  for (const group of checklist) {
    const section = document.createElement("section");
    section.className = "group";
    const heading = document.createElement("h3");
    heading.textContent = group.title;
    section.append(heading);
    for (const item of group.items) {
      const label = document.createElement("label");
      label.className = "task" + (item.done ? " is-done" : "");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = item.done;
      input.addEventListener("change", () => {
        item.done = input.checked;
        label.classList.toggle("is-done", item.done);
        updateProgress();
      });
      const text = document.createElement("span");
      text.textContent = item.label;
      label.append(input, text);
      section.append(label);
    }
    root.append(section);
  }
  updateProgress();
}

function report() {
  return buildReport({
    project: $("project").value,
    client: $("client").value,
    date: $("date").value,
    owner: $("owner").value,
    liveUrl: $("liveUrl").value,
    notes: $("notes").value,
    checklist,
  });
}

$("copy").addEventListener("click", async () => {
  if (!allowExport()) return;
  try {
    await navigator.clipboard.writeText(report());
    $("status").textContent = "تم نسخ محضر التسليم.";
  } catch {
    $("status").textContent = "تعذر النسخ التلقائي. استخدم تنزيل الملف.";
  }
});

$("download").addEventListener("click", () => {
  if (!allowExport()) return;
  const blob = new Blob([report()], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "tasleem-handover.md";
  anchor.click();
  URL.revokeObjectURL(url);
  $("status").textContent = "تم تجهيز ملف محضر التسليم.";
});

$("reset").addEventListener("click", () => {
  checklist = createChecklist();
  $("form").reset();
  $("status").textContent = "تمت إعادة ضبط القائمة.";
  render();
  updateSecurityGate();
});

$("form").addEventListener("input", () => {
  $("status").textContent = "";
  updateSecurityGate();
});

render();
updateSecurityGate();
