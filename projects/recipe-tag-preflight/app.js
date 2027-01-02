import { parseRecipes, reviewTags } from "./core.js";

const el = id => document.getElementById(id);
let output = null;
let version = 0;
function reset() {
  output = null;
  el("download").disabled = true;
  el("results").hidden = true;
  el("duplicates").replaceChildren();
  el("status").textContent = "";
}
el("source").addEventListener("input", () => { version++; el("review").disabled = false; reset(); });
el("mode").addEventListener("change", reset);
el("file").addEventListener("change", async () => {
  const current = ++version;
  el("review").disabled = false;
  const file = el("file").files[0];
  reset();
  if (!file) return;
  if (file.size > 524288) { el("status").textContent = "الملف أكبر من 512 كيلوبايت."; return; }
  el("review").disabled = true;
  el("status").textContent = "جارٍ قراءة الملف.";
  try {
    const text = await file.text();
    if (current !== version) return;
    el("source").value = text;
    el("status").textContent = "تم تحميل الملف محليًا.";
  } catch {
    if (current === version) el("status").textContent = "تعذرت قراءة الملف.";
  } finally {
    if (current === version) el("review").disabled = false;
  }
});
el("example").addEventListener("click", () => {
  version++;
  el("review").disabled = false;
  el("file").value = "";
  el("source").value = JSON.stringify([{ name: "شوربة", tags: ["عشاء", "سريع", "عشاء"] },
    { name: "خبز", tags: ["مخبوزات", "فطور"] }], null, 2);
  reset();
});
el("review").addEventListener("click", () => {
  reset();
  try {
    const recipes = parseRecipes(el("source").value);
    const { cleaned, duplicates } = reviewTags(recipes, el("mode").value);
    for (const d of duplicates.slice(0, 300)) {
      const li = document.createElement("li");
      li.textContent = "الوصفة " + d.recipe + " · الوسم " + d.position + " «" + d.value + "» · يُحتفظ بـ «" + d.retained + "»";
      el("duplicates").append(li);
    }
    if (duplicates.length > 300) {
      const li = document.createElement("li");
      li.textContent = "تُعرض أول 300 نتيجة. تشمل النسخة المنقحة كل التكرارات.";
      el("duplicates").append(li);
    }
    if (!duplicates.length) {
      const li = document.createElement("li");
      li.textContent = "لا توجد وسوم متكررة وفق طريقة المقارنة المختارة.";
      el("duplicates").append(li);
    }
    output = JSON.stringify(cleaned, null, 2);
    el("download").disabled = false;
    el("results").hidden = false;
    el("status").textContent = "وصفات " + recipes.length + " · وسوم مكررة " + duplicates.length;
  } catch (error) { el("status").textContent = error.message; }
});
el("download").addEventListener("click", () => {
  if (output === null) return;
  const url = URL.createObjectURL(new Blob([output], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url; link.download = "recipes-reviewed.json"; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
