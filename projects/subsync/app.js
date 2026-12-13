import { describeOffset, parseSrt, scaleCues, serializeSrt, shiftCues } from "./core.js";

const $ = id => document.getElementById(id);
let output = "";

function show(message) {
  const box = $("formError");
  box.textContent = message;
  box.hidden = !message;
}

function sourceText() {
  return $("paste").value;
}

function updateMode() {
  const scale = $("mode").value === "scale";
  $("anchorAWrap").hidden = !scale;
  $("anchorBWrap").hidden = !scale;
  $("offsetWrap").hidden = scale;
}

$("mode").addEventListener("change", updateMode);

$("file").addEventListener("change", async () => {
  const file = $("file").files?.[0];
  if (!file) return;
  const text = await file.text();
  $("paste").value = text;
  show("");
});

$("applyBtn").addEventListener("click", () => {
  show("");
  const text = sourceText();
  if (!text.trim()) return show("الصق ملف الترجمة أو اختر ملفًا أولًا.");
  try {
    const cues = parseSrt(text);
    let adjusted;
    if ($("mode").value === "scale") {
      adjusted = scaleCues(cues, $("anchorA").value.trim(), $("anchorB").value.trim());
      $("offsetNote").hidden = true;
    } else {
      const seconds = Number($("offset").value);
      if (!Number.isFinite(seconds)) return show("اكتب مقدار الإزاحة بالثواني.");
      const offsetMs = Math.round(seconds * 1000);
      adjusted = shiftCues(cues, offsetMs);
      $("offsetNote").textContent = describeOffset(offsetMs);
      $("offsetNote").hidden = false;
    }
    output = serializeSrt(adjusted);
    $("preview").textContent = output.split("\n\n").slice(0, 5).join("\n\n");
    $("previewPanel").hidden = false;
  } catch (error) {
    output = "";
    $("previewPanel").hidden = true;
    show(error instanceof Error ? error.message : "تعذر التعديل.");
  }
});

$("downloadBtn").addEventListener("click", () => {
  if (!output) return show("طبّق التعديل أولًا.");
  const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "subsync-fixed.srt";
  link.click();
  URL.revokeObjectURL(url);
});

updateMode();
