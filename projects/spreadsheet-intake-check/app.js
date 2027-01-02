import { inspectFile } from "./core.js";
const el = id => document.getElementById(id);
let version = 0;
function reset() {
  version++;
  el("result").hidden = true;
  el("status").textContent = "اختر الملفات ثم ابدأ الفحص.";
}
el("files").addEventListener("change", reset);
el("limit").addEventListener("input", reset);
el("inspect").addEventListener("click", async () => {
  const current = ++version;
  el("result").hidden = true;
  if (!el("limit").checkValidity()) {
    el("status").textContent = "أدخل حد حجم بين 0.01 و1000000 MiB أو اتركه فارغًا.";
    return;
  }
  const files = [...el("files").files], limitText = el("limit").value;
  if (!files.length || files.length > 50) {
    el("status").textContent = "اختر من ملف واحد إلى 50 ملفًا.";
    return;
  }
  try {
    const limit = limitText === "" ? null : Number(limitText);
    const results = await Promise.all(files.map(async file =>
      inspectFile(file.name, file.size, new Uint8Array(await file.slice(0, 8).arrayBuffer()), limit)
    ));
    if (current !== version) return;
    const list = el("rows");
    list.replaceChildren();
    for (const result of results) {
      const item = document.createElement("li");
      const name = document.createElement("bdi");
      name.textContent = result.name;
      const detail = document.createElement("span");
      detail.textContent = result.size.toLocaleString("ar-EG") + " بايت · " + result.notes.join(" · ");
      item.append(name, detail);
      list.append(item);
    }
    el("status").textContent = "اكتمل فحص " + results.length + " ملف.";
    el("result").hidden = false;
  } catch (error) {
    if (current === version) el("status").textContent = error.message || "تعذّر قراءة الملف.";
  }
});
