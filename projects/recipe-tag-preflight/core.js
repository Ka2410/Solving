export function parseRecipes(text) {
  if (typeof text !== "string" || text.length > 524288) throw new Error("أدخل JSON لا يتجاوز 512 كيلوبايت تقريبًا.");
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("صيغة JSON غير صالحة."); }
  if (!Array.isArray(data) || !data.length || data.length > 500) throw new Error("يلزم مصفوفة من 1 إلى 500 وصفة.");
  let totalTags = 0;
  for (const [i, recipe] of data.entries()) {
    if (!recipe || typeof recipe !== "object" || Array.isArray(recipe) || !Array.isArray(recipe.tags)) {
      throw new Error("الوصفة " + (i + 1) + " تحتاج مصفوفة tags.");
    }
    if (recipe.tags.length > 1000 || recipe.tags.some(tag => typeof tag !== "string" || !tag.trim() || tag.length > 200)) {
      throw new Error("وسوم الوصفة " + (i + 1) + " يجب أن تكون نصوصًا غير فارغة حتى 200 حرف.");
    }
    totalTags += recipe.tags.length;
    if (totalTags > 10000) throw new Error("الحد الأقصى 10000 وسم في الدفعة.");
  }
  return data;
}

function tagKey(tag, mode) {
  if (mode === "exact") return tag;
  if (mode === "normalized") return tag.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
  throw new Error("اختر طريقة مقارنة معروفة.");
}

export function reviewTags(recipes, mode = "exact") {
  if (!["exact", "normalized"].includes(mode)) throw new Error("اختر طريقة مقارنة معروفة.");
  const duplicates = [];
  const cleaned = recipes.map((recipe, index) => {
    const seen = new Map();
    const tags = [];
    recipe.tags.forEach((tag, position) => {
      const key = tagKey(tag, mode);
      if (seen.has(key)) {
        duplicates.push({ recipe: index + 1, position: position + 1, value: tag, retained: seen.get(key) });
      } else {
        seen.set(key, tag);
        tags.push(tag);
      }
    });
    return { ...recipe, tags };
  });
  return { cleaned, duplicates };
}
