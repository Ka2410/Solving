export const PURCHASE_UNITS = ["كجم", "لتر", "قطعة"];

export const UNIT_FACTOR = {
  "جم": 0.001,
  "كجم": 1,
  "مل": 0.001,
  "لتر": 1,
  "قطعة": 1,
};

export const RECIPE_UNITS = {
  "كجم": ["جم", "كجم"],
  "لتر": ["مل", "لتر"],
  "قطعة": ["قطعة"],
};

export const STATUS_LABELS = {
  ok: "داخل هدف التكلفة",
  near: "قريب من الحد",
  high: "أعلى من الهدف",
  unset: "لم يُحدد سعر البيع",
};

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
let idCounter = 0;

export function normalizeDigits(value) {
  return String(value)
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(EASTERN_DIGITS.indexOf(digit)));
}

export function newId(prefix = "x") {
  idCounter += 1;
  return prefix + "-" + Date.now().toString(36) + "-" + idCounter.toString(36);
}

export function parseNumber(value, field = "القيمة", options = {}) {
  const { min = 0, max = 10000000, allowZero = false, integer = false } = options;
  const raw = normalizeDigits(value ?? "")
    .trim()
    .replace(/[٬,\s]/g, "")
    .replace(/٫/g, ".")
    .replace(/ج\.?\s*م\.?$/u, "")
    .replace(/جنيه$/u, "");
  if (!raw) throw new Error(field + " مطلوب.");
  if (!/^\d+(\.\d+)?$/.test(raw)) throw new Error(field + " يجب أن يكون رقمًا موجبًا.");
  const amount = Number(raw);
  if (!Number.isFinite(amount)) throw new Error(field + " غير صالح.");
  if (integer && !Number.isInteger(amount)) throw new Error(field + " يجب أن يكون عددًا صحيحًا.");
  if (allowZero ? amount < min : amount <= min) {
    throw new Error(field + (allowZero ? " لا يمكن أن يكون سالبًا." : " يجب أن يكون أكبر من صفر."));
  }
  if (amount > max) throw new Error(field + " أكبر من الحد المسموح.");
  return Math.round(amount * 10000) / 10000;
}

export function parsePercent(value, field = "نسبة التصافي") {
  return parseNumber(value, field, { max: 100 });
}

export function parseTargetFoodCost(value) {
  const amount = parseNumber(value, "هدف تكلفة الطعام", { max: 95 });
  if (amount < 5) throw new Error("هدف تكلفة الطعام يجب أن يكون 5% على الأقل.");
  return amount;
}

export function validateIngredient(input = {}) {
  const name = String(input.name ?? "").trim();
  if (!name) throw new Error("اسم المكوّن مطلوب.");
  if (name.length > 60) throw new Error("اسم المكوّن أطول من الحد المسموح.");
  const unit = String(input.unit ?? "");
  if (!PURCHASE_UNITS.includes(unit)) throw new Error("وحدة الشراء غير مدعومة.");
  return {
    name,
    buyPrice: parseNumber(input.buyPrice, "سعر الشراء", { max: 1000000 }),
    buyQty: parseNumber(input.buyQty, "كمية الشراء", { max: 100000 }),
    unit,
    yieldPct: parsePercent(input.yieldPct ?? 100),
    availableQty: input.availableQty === "" || input.availableQty === null || input.availableQty === undefined ? 0 : parseNumber(input.availableQty, "المخزون الصالح المتاح", { allowZero: true, max: 100000 }),
    note: String(input.note ?? "").trim().slice(0, 120),
  };
}

export function ingredientBaseCost(ingredient) {
  const usableQty = Number(ingredient.buyQty) * (Number(ingredient.yieldPct) / 100);
  if (!Number.isFinite(usableQty) || usableQty <= 0) {
    throw new Error("كمية الشراء بعد التصافي يجب أن تكون أكبر من صفر.");
  }
  const baseCost = Number(ingredient.buyPrice) / usableQty;
  if (!Number.isFinite(baseCost) || baseCost <= 0) {
    throw new Error("تكلفة المكوّن غير صالحة.");
  }
  return { baseCost, usableQty };
}

export function recipeUnitsFor(unit) {
  return (RECIPE_UNITS[unit] || []).slice();
}

export function toBaseQty(qty, recipeUnit, purchaseUnit) {
  if (!RECIPE_UNITS[purchaseUnit] || !RECIPE_UNITS[purchaseUnit].includes(recipeUnit)) {
    throw new Error("وحدة الكمية لا تناسب وحدة شراء المكوّن.");
  }
  return Number(qty) * UNIT_FACTOR[recipeUnit];
}

export function validateDish(input = {}, ingredients = []) {
  const name = String(input.name ?? "").trim();
  if (!name) throw new Error("اسم الطبق مطلوب.");
  if (name.length > 70) throw new Error("اسم الطبق أطول من الحد المسموح.");
  const lines = Array.isArray(input.lines) ? input.lines : [];
  if (!lines.length) throw new Error("أضف مكوّنًا واحدًا على الأقل للطبق.");
  if (lines.length > 40) throw new Error("عدد مكونات الطبق أكبر من الحد المسموح.");
  const byId = new Map((ingredients || []).map((item) => [item.id, item]));
  const cleanLines = lines.map((line) => {
    const ingredient = byId.get(line.ingredientId);
    if (!ingredient) throw new Error("أحد المكونات لم يعد موجودًا. أعد اختياره.");
    const unit = String(line.unit ?? "");
    if (!RECIPE_UNITS[ingredient.unit]?.includes(unit)) {
      throw new Error("وحدة كمية «" + ingredient.name + "» غير صحيحة.");
    }
    return {
      ingredientId: ingredient.id,
      qty: parseNumber(line.qty, "كمية «" + ingredient.name + "»", { max: 1000000 }),
      unit,
    };
  });
  const price =
    input.price === "" || input.price === null || input.price === undefined
      ? null
      : parseNumber(input.price, "سعر البيع", { max: 1000000 });
  const extraCost =
    input.extraCost === "" || input.extraCost === null || input.extraCost === undefined
      ? 0
      : parseNumber(input.extraCost, "التكاليف الإضافية", { allowZero: true, max: 1000000 });
  return {
    name,
    category: String(input.category ?? "").trim().slice(0, 40),
    portions: parseNumber(input.portions, "عدد الحصص", { max: 500, integer: true }),
    price,
    extraCost,
    note: String(input.note ?? "").trim().slice(0, 120),
    lines: cleanLines,
  };
}

export function dishStatus(foodCostPct, targetPct) {
  if (foodCostPct === null || foodCostPct === undefined) return "unset";
  if (foodCostPct <= targetPct + 0.05) return "ok";
  if (foodCostPct <= targetPct + 5) return "near";
  return "high";
}

export function computeDish(dish, ingredients = [], targetFoodCost = 30) {
  const targetPct = parseTargetFoodCost(targetFoodCost);
  const byId = new Map((ingredients || []).map((item) => [item.id, item]));
  const lines = (dish.lines || []).map((line) => {
    const ingredient = byId.get(line.ingredientId);
    if (!ingredient) throw new Error("مكوّن مفقود: " + line.ingredientId);
    const baseQty = toBaseQty(line.qty, line.unit, ingredient.unit);
    const { baseCost } = ingredientBaseCost(ingredient);
    return {
      ingredientId: ingredient.id,
      name: ingredient.name,
      qty: Number(line.qty),
      unit: line.unit,
      baseQty,
      cost: baseQty * baseCost,
    };
  });
  const ingredientCost = lines.reduce((sum, line) => sum + line.cost, 0);
  const extraCost = Number(dish.extraCost) || 0;
  const batchCost = ingredientCost + extraCost;
  const portions = Number(dish.portions);
  if (!Number.isFinite(portions) || portions <= 0) throw new Error("عدد الحصص يجب أن يكون أكبر من صفر.");
  const portionCost = batchCost / portions;
  const suggestedExact = portionCost / (targetPct / 100);
  const suggestedPrice = Math.max(5, Math.ceil((suggestedExact - 1e-9) / 5) * 5);
  const price = dish.price > 0 ? Number(dish.price) : null;
  const foodCostPct = price ? (portionCost / price) * 100 : null;
  const marginEGP = price ? price - portionCost : null;
  const marginPct = price ? (marginEGP / price) * 100 : null;
  return {
    lines,
    ingredientCost,
    extraCost,
    batchCost,
    portions,
    portionCost,
    targetPct,
    suggestedExact,
    suggestedPrice,
    price,
    foodCostPct,
    marginEGP,
    marginPct,
    status: dishStatus(foodCostPct, targetPct),
  };
}

export function sanitizeState(raw) {
  const clean = { shopName: "", targetFoodCost: 30, ingredients: [], dishes: [] };
  if (!raw || typeof raw !== "object") return clean;
  clean.shopName = String(raw.shopName ?? "").trim().slice(0, 60);
  try {
    clean.targetFoodCost = parseTargetFoodCost(raw.targetFoodCost);
  } catch {
    clean.targetFoodCost = 30;
  }
  const ingredientIds = new Set();
  const rawIngredients = Array.isArray(raw.ingredients) ? raw.ingredients.slice(0, 200) : [];
  for (const item of rawIngredients) {
    try {
      const value = validateIngredient(item);
      let id = typeof item.id === "string" && item.id ? item.id.slice(0, 60) : newId("ing");
      while (ingredientIds.has(id)) id = newId("ing");
      ingredientIds.add(id);
      clean.ingredients.push({ id, ...value });
    } catch {
      // Drop one malformed ingredient instead of failing the whole saved state.
    }
  }
  const dishIds = new Set();
  const rawDishes = Array.isArray(raw.dishes) ? raw.dishes.slice(0, 200) : [];
  for (const item of rawDishes) {
    try {
      const value = validateDish(item, clean.ingredients);
      let id = typeof item.id === "string" && item.id ? item.id.slice(0, 60) : newId("dish");
      while (dishIds.has(id)) id = newId("dish");
      dishIds.add(id);
      clean.dishes.push({ id, ...value });
    } catch {
      // A dish that references a dropped ingredient is skipped, not half-restored.
    }
  }
  return clean;
}

export function formatNumber(value) {
  const rounded = Math.round(Number(value) * 100) / 100;
  if (!Number.isFinite(rounded)) throw new Error("قيمة غير صالحة للتنسيق.");
  const text = String(Number(rounded.toFixed(2)));
  const [whole, fraction = ""] = text.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? grouped + "." + fraction : grouped;
}

export function formatEGP(value) {
  return formatNumber(value) + " ج.م";
}

export function formatPercent(value) {
  return formatNumber(value) + "%";
}

export function formatQty(qty) {
  return formatNumber(qty);
}

export function buildCostSheet(dishes, ingredients, meta = {}) {
  const list = Array.isArray(dishes) ? dishes : [];
  const header = [];
  if (meta.shopName) header.push("المحل: " + meta.shopName);
  if (meta.date) header.push("التاريخ: " + meta.date);
  if (!list.length) {
    return ["بطاقة تكلفة طبق", "====================", ...header, "", "لا توجد أطباق بعد."].join("\n");
  }
  const sheets = list.map((dish) => {
    const result = computeDish(dish, ingredients, meta.targetFoodCost ?? 30);
    const rows = result.lines.map(
      (line) =>
        "- " +
        line.name +
        ": " +
        formatQty(line.qty) +
        " " +
        line.unit +
        " = " +
        formatEGP(line.cost),
    );
    const out = [
      "بطاقة تكلفة طبق",
      "====================",
      "الطبق: " + dish.name,
      ...(dish.category ? ["التصنيف: " + dish.category] : []),
      ...(meta.shopName ? ["المحل: " + meta.shopName] : []),
      ...(meta.date ? ["التاريخ: " + meta.date] : []),
      "عدد الحصص: " + result.portions,
      "هدف تكلفة الطعام: " + formatPercent(result.targetPct),
      "",
      "المكونات:",
      ...rows,
      "",
      "تكلفة المكونات: " + formatEGP(result.ingredientCost),
      "تكاليف إضافية: " + formatEGP(result.extraCost),
      "إجمالي تكلفة الدفعة: " + formatEGP(result.batchCost),
      "تكلفة الحصة: " + formatEGP(result.portionCost),
      "السعر المقترح عند الهدف: " + formatEGP(result.suggestedPrice),
      result.price ? "سعر القائمة: " + formatEGP(result.price) : "سعر القائمة: لم يُحدد",
      result.price
        ? "نسبة تكلفة الطعام: " + formatPercent(result.foodCostPct)
        : "نسبة تكلفة الطعام: تُحسب بعد إدخال سعر البيع",
      result.price ? "هامش المساهمة: " + formatEGP(result.marginEGP) + " (" + formatPercent(result.marginPct) + ")" : "",
      "الحالة: " + STATUS_LABELS[result.status],
      ...(dish.note ? ["ملاحظة: " + dish.note] : []),
    ].filter((line) => line !== "");
    return out.join("\n");
  });
  return [
    ...header,
    "",
    ...sheets,
    "",
    "ملاحظة: حساب تقديري من الأسعار والكميات التي أدخلتها. لا يشمل الإيجار أو العمالة أو الضرائب إلا إذا أضفتها كتكلفة إضافية، وليس تقريرًا محاسبيًا معتمدًا.",
  ].join("\n\n");
}

export function sampleState() {
  return {
    shopName: "مطبخ تجريبي",
    targetFoodCost: 30,
    ingredients: [
      { id: "ing-chicken", name: "صدور فراخ", buyPrice: 120, buyQty: 1, unit: "كجم", yieldPct: 75, note: "مثال: عدّل السعر من فاتورتك" },
      { id: "ing-rice", name: "أرز", buyPrice: 35, buyQty: 1, unit: "كجم", yieldPct: 100, note: "" },
      { id: "ing-oil", name: "زيت", buyPrice: 95, buyQty: 1, unit: "لتر", yieldPct: 100, note: "" },
      { id: "ing-onion", name: "بصل", buyPrice: 20, buyQty: 1, unit: "كجم", yieldPct: 85, note: "" },
      { id: "ing-tomato", name: "طماطم", buyPrice: 15, buyQty: 1, unit: "كجم", yieldPct: 90, note: "" },
      { id: "ing-spice", name: "بهارات", buyPrice: 30, buyQty: 0.1, unit: "كجم", yieldPct: 100, note: "" },
      { id: "ing-lentils", name: "عدس", buyPrice: 45, buyQty: 1, unit: "كجم", yieldPct: 100, note: "" },
    ],
    dishes: [
      {
        id: "dish-rice-chicken",
        name: "أرز بالفراخ",
        category: "أطباق رئيسية",
        portions: 4,
        price: 120,
        extraCost: 6,
        note: "غاز وتغليف تقديري",
        lines: [
          { ingredientId: "ing-chicken", qty: 600, unit: "جم" },
          { ingredientId: "ing-rice", qty: 400, unit: "جم" },
          { ingredientId: "ing-oil", qty: 40, unit: "مل" },
          { ingredientId: "ing-onion", qty: 150, unit: "جم" },
          { ingredientId: "ing-tomato", qty: 100, unit: "جم" },
          { ingredientId: "ing-spice", qty: 5, unit: "جم" },
        ],
      },
      {
        id: "dish-lentil-soup",
        name: "شوربة عدس",
        category: "شوربات",
        portions: 6,
        price: 25,
        extraCost: 4,
        note: "",
        lines: [
          { ingredientId: "ing-lentils", qty: 300, unit: "جم" },
          { ingredientId: "ing-onion", qty: 100, unit: "جم" },
          { ingredientId: "ing-tomato", qty: 80, unit: "جم" },
          { ingredientId: "ing-oil", qty: 20, unit: "مل" },
          { ingredientId: "ing-spice", qty: 4, unit: "جم" },
        ],
      },
    ],
  };
}

export function computeProductionList(dishes, ingredients = [], portionsByDish = {}) {
  if (!Array.isArray(dishes) || !dishes.length) return { rows: [], totalCost: 0, dishCount: 0 };
  const byId = new Map(ingredients.map(item => [item.id, item]));
  const totals = new Map();
  for (const dish of dishes) {
    const basePortions = Number(dish.portions);
    if (!Number.isFinite(basePortions) || basePortions <= 0) throw new Error("عدد حصص الوصفة غير صالح.");
    const requested = parseNumber(portionsByDish[dish.id] ?? basePortions, "الحصص المطلوبة لطبق " + dish.name, { max: 50000, integer: true });
    const factor = requested / basePortions;
    for (const line of dish.lines || []) {
      const ingredient = byId.get(line.ingredientId);
      if (!ingredient) throw new Error("مكوّن مفقود: " + line.ingredientId);
      const usableQty = toBaseQty(line.qty, line.unit, ingredient.unit) * factor;
      const purchaseQty = usableQty / (Number(ingredient.yieldPct) / 100);
      const cost = usableQty * ingredientBaseCost(ingredient).baseCost;
      const row = totals.get(ingredient.id) || { ingredientId: ingredient.id, name: ingredient.name, unit: ingredient.unit, requiredUsableQty: 0, qty: 0, cost: 0, buyQty: 0, buyCost: 0 };
      row.requiredUsableQty += usableQty;
      row.qty += purchaseQty;
      row.cost += cost;
      totals.set(ingredient.id, row);
    }
  }
  for (const row of totals.values()) {
    const ingredient = byId.get(row.ingredientId);
    row.availableQty = Number(ingredient.availableQty) || 0;
    const shortageUsable = Math.max(0, row.requiredUsableQty - row.availableQty);
    row.buyQty = shortageUsable / (Number(ingredient.yieldPct) / 100);
    row.buyCost = row.buyQty * (Number(ingredient.buyPrice) / Number(ingredient.buyQty));
  }
  const rows = [...totals.values()].sort((a,b) => a.name.localeCompare(b.name, "ar"));
  return {
    rows: rows.map(row => ({
      ...row,
      qty: Math.round(row.qty * 10000) / 10000,
      requiredUsableQty: Math.round(row.requiredUsableQty * 10000) / 10000,
      availableQty: Math.round(row.availableQty * 10000) / 10000,
      buyQty: Math.round(row.buyQty * 10000) / 10000,
      cost: Math.round(row.cost * 100) / 100,
      buyCost: Math.round(row.buyCost * 100) / 100,
    })),
    totalCost: rows.reduce((sum,row) => sum + row.cost, 0),
    buyTotalCost: rows.reduce((sum,row) => sum + row.buyCost, 0),
    dishCount: dishes.length,
  };
}
