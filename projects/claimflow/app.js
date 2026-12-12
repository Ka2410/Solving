import { buildClaimPack, buildFollowUpCalendar } from "./engine.mjs";

const form = document.querySelector("#claim-form");
const output = document.querySelector("#output");
const status = document.querySelector("#status");
const copyButton = document.querySelector("#copy");
const downloadButton = document.querySelector("#download");
let currentMarkdown = "";

function saveFile(name, content, type) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([content], { type }));
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function tell(message, kind = "") {
  status.textContent = message;
  status.dataset.kind = kind;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const values = new FormData(form);
  const result = buildClaimPack({
    product: values.get("product"),
    seller: values.get("seller"),
    reference: values.get("reference"),
    purchaseDate: values.get("purchaseDate"),
    warrantyEnd: values.get("warrantyEnd"),
    issue: values.get("issue"),
    chronology: values.get("chronology"),
    evidence: values.getAll("evidence"),
  });
  if (!result.ok) {
    currentMarkdown = "";
    copyButton.disabled = true;
    downloadButton.disabled = true;
    output.textContent = "راجع البيانات المطلوبة ثم حاول مرة أخرى.";
    tell(result.errors.join(" "), "error");
    form.querySelector(":invalid")?.focus();
    return;
  }
  currentMarkdown = result.markdown;
  output.textContent = currentMarkdown;
  copyButton.disabled = false;
  downloadButton.disabled = false;
  tell(`جهزت الملف. تم تحديد ${result.evidenceCount} من الأدلة في القائمة. راجع المحتوى قبل مشاركته.`, "success");
  output.focus();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(currentMarkdown);
    tell("تم نسخ الملف إلى الحافظة.", "success");
  } catch {
    tell("تعذر الوصول للحافظة. حدد النص في المعاينة وانسخه يدويًا.", "error");
  }
});

downloadButton.addEventListener("click", () => {
  if (!currentMarkdown) return;
  saveFile("claimflow-follow-up.md", currentMarkdown, "text/markdown;charset=utf-8");
  tell("تم تنزيل ملف Markdown على جهازك.", "success");
});

document.querySelector("#calendar").addEventListener("click", () => {
  const result = buildFollowUpCalendar({
    date: document.querySelector("#follow-up-date").value,
    product: form.elements.product.value,
    uid: crypto.randomUUID?.() || `${Date.now()}@claimflow.local`,
  });
  if (!result.ok) {
    tell(result.error, "error");
    document.querySelector("#follow-up-date").focus();
    return;
  }
  saveFile("claimflow-follow-up.ics", result.calendar, "text/calendar;charset=utf-8");
  tell("تم تنزيل تذكير التقويم؛ افتحه لإضافته إلى تطبيق التقويم.", "success");
});
