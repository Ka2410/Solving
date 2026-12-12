import { MAX_FILE_BYTES, MAX_FILES, METHODS, repairBytes, repairText, toUtf8 } from "./core.js";

const $ = id => document.getElementById(id);
const input = $("file-input");
const list = $("results");
const bom = $("bom");

const STATUS = {
  fixed: "اتصلّح — راجع المعاينة",
  ok: "الملف سليم ومش محتاج إصلاح",
  unsure: "مش متأكد — جرّب طريقة تانية وراجع المعاينة",
  lost: "فيه حروف ضايعة (؟؟؟ أو �) ومش ممكن ترجع من الملف ده. نزّل نسخة أصلية",
  binary: "ده مش ملف نصي",
  large: "الملف أكبر من 5 ميجا",
};

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function preview(text) {
  return text.split(/\r?\n/).filter(line => /\p{L}/u.test(line)).slice(0, 5).join("\n");
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([toUtf8(text, bom.checked)], { type: "text/plain;charset=utf-8" }));
  element("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function addFile(file) {
  const card = element("article", { className: "card" }, element("h3", { textContent: file.name, dir: "auto" }));
  list.append(card);
  if (file.size > MAX_FILE_BYTES) {
    card.append(element("p", { className: "status bad", textContent: STATUS.large }));
    return;
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const status = element("p", { className: "status" });
  const sample = element("pre", { dir: "auto" });
  const select = element("select", {},
    element("option", { value: "auto", textContent: "تلقائي" }),
    ...Object.entries(METHODS).filter(([key]) => key !== "utf16" && key !== "utf8")
      .map(([value, textContent]) => element("option", { value, textContent })));
  const button = element("button", { type: "button", textContent: "تنزيل النسخة المصلّحة" });
  let result;
  const run = () => {
    result = repairBytes(bytes, select.value);
    status.textContent = STATUS[result.status] + (result.method ? ` · ${METHODS[result.method]}` : "");
    status.className = `status ${result.status === "fixed" || result.status === "ok" ? "good" : "bad"}`;
    sample.textContent = preview(result.text);
    button.disabled = !result.text || result.status === "binary";
  };
  select.addEventListener("change", run);
  button.addEventListener("click", () => download(file.name, result.text));
  card.append(status, sample, element("label", {}, "طريقة الإصلاح ", select), button);
  run();
}

async function addFiles(files) {
  list.replaceChildren();
  const picked = [...files];
  $("notice").textContent = picked.length > MAX_FILES ? `هنعالج أول ${MAX_FILES} ملف بس.` : "";
  for (const file of picked.slice(0, MAX_FILES)) await addFile(file);
}

input.addEventListener("change", () => addFiles(input.files));
const drop = $("drop");
drop.addEventListener("dragover", event => { event.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", event => {
  event.preventDefault();
  drop.classList.remove("over");
  addFiles(event.dataTransfer.files);
});

$("fix-text").addEventListener("click", () => {
  const result = repairText($("paste").value);
  $("output").value = result.text;
  $("text-status").textContent = STATUS[result.status];
});
$("copy-text").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("output").value);
    $("text-status").textContent = "اتنسخ.";
  } catch {
    $("output").select();
    $("text-status").textContent = "حدّد النص وانسخه يدويًا.";
  }
});
