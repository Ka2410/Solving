import { auditPaths } from "./core.js";
const el = id => document.getElementById(id);
const labels = { group: "مجموعة أجزاء", extra: "إضافة", single: "فيديو منفرد", duplicate: "تكرار", warning: "تنبيه" };
function reset() {
  el("result").hidden = true;
  el("status").textContent = "أعد المراجعة بعد تعديل القائمة.";
}
function sample() {
  el("paths").value = "Film/Film-part1.mkv\nFilm/Film-part3.mkv\nFilm/extras/Interview.mp4";
  reset();
}
el("paths").addEventListener("input", reset);
el("sample").addEventListener("click", sample);
el("audit").addEventListener("click", () => {
  try {
    const result = auditPaths(el("paths").value);
    const list = el("entries");
    list.replaceChildren();
    for (const entry of result.entries) {
      const item = document.createElement("li");
      const heading = document.createElement("strong");
      heading.textContent = labels[entry.kind];
      const path = document.createElement("bdi");
      path.textContent = entry.path;
      const detail = document.createElement("span");
      detail.textContent = entry.detail;
      item.append(heading, path, detail);
      list.append(item);
    }
    el("status").textContent = "مجموعات الأجزاء " + result.groups + " · ملفات غير فيديو تم تجاهلها " + result.ignored;
    el("result").hidden = !result.entries.length;
  } catch (error) {
    el("result").hidden = true;
    el("status").textContent = error.message;
  }
});
sample();
