import {
  STATUS_LABELS,
  buildCostSheet,
  computeDish,
  computeProductionList,
  formatEGP,
  formatNumber,
  formatPercent,
  formatQty,
  ingredientBaseCost,
  newId,
  parseNumber,
  parseTargetFoodCost,
  recipeUnitsFor,
  sampleState,
  sanitizeState,
  toBaseQty,
  validateDish,
  validateIngredient,
} from "./core.js";

const KEY = "dishcost:v1";
const BASE_LABEL = { "كجم": "كيلو", "لتر": "لتر", "قطعة": "قطعة" };
const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

let state = sanitizeState(null);
let editingIngredientId = null;
let editingDishId = null;
let draftLines = [];
let sheetDate = todayISO();
let productionSelection = new Set();
let productionTargets = {};
let productionInitialized = false;

function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = sanitizeState(JSON.parse(raw));
  } catch {
    state = sanitizeState(null);
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    setStatus($("metaStatus"), "تعذّر الحفظ في هذا المتصفح. ستبقى البيانات ظاهرة حتى إغلاق الصفحة.", "error");
  }
}

function setStatus(node, message, type = "") {
  node.textContent = message;
  node.dataset.type = type;
}

function countLabel(count, one, two, few, many) {
  if (count === 1) return one;
  if (count === 2) return two;
  if (count >= 3 && count <= 10) return count + " " + few;
  return count + " " + many;
}

function usedInDishes(ingredientId) {
  return (
    state.dishes.some((dish) => dish.lines.some((line) => line.ingredientId === ingredientId)) ||
    draftLines.some((line) => line.ingredientId === ingredientId)
  );
}

function hydrateMeta() {
  $("shopName").value = state.shopName;
  $("targetCost").value = state.targetFoodCost;
  $("sheetDate").value = sheetDate;
}

function renderAll() {
  renderIngredients();
  fillLineIngredients();
  renderDraftLines();
  renderDishes();
  renderSummary();
  renderProductionPlan();
  $("ingredientCount").textContent = countLabel(state.ingredients.length, "مكوّن واحد", "مكوّنان", "مكونات", "مكوّنًا");
  $("dishCount").textContent = countLabel(state.dishes.length, "طبق واحد", "طبقان", "أطباق", "طبقًا");
  $("printAllBtn").disabled = state.dishes.length === 0;
}

function renderIngredients() {
  const list = $("ingredientList");
  list.replaceChildren();
  $("ingredientEmpty").hidden = state.ingredients.length > 0;
  for (const ingredient of state.ingredients) {
    const item = el("li", "ingredient-item");
    const info = el("div", "ingredient-info");
    info.append(el("strong", "", ingredient.name));
    const buy = el(
      "span",
      "ingredient-buy",
      "شراء " + formatQty(ingredient.buyQty) + " " + ingredient.unit + " بـ " + formatEGP(ingredient.buyPrice) +
        " · تصافي " + formatNumber(ingredient.yieldPct) + "% · متاح صالح " + formatQty(ingredient.availableQty || 0) + " " + ingredient.unit,
    );
    let baseCost;
    try {
      baseCost = ingredientBaseCost(ingredient).baseCost;
    } catch {
      baseCost = null;
    }
    const usable = baseCost === null
      ? "تعذّر حساب التكلفة الصافية."
      : "الصافي: " + formatEGP(baseCost) + " / " + BASE_LABEL[ingredient.unit];
    info.append(buy, el("span", "ingredient-cost", usable));
    if (ingredient.note) info.append(el("span", "ingredient-note", ingredient.note));

    const actions = el("div", "row-actions");
    const edit = el("button", "small", "تعديل");
    edit.type = "button";
    edit.dataset.action = "edit-ingredient";
    edit.dataset.id = ingredient.id;
    edit.setAttribute("aria-label", "تعديل " + ingredient.name);
    const remove = el("button", "small danger", "حذف");
    remove.type = "button";
    remove.dataset.action = "delete-ingredient";
    remove.dataset.id = ingredient.id;
    remove.setAttribute("aria-label", "حذف " + ingredient.name);
    actions.append(edit, remove);
    item.append(info, actions);
    list.append(item);
  }
}

function fillLineIngredients() {
  const select = $("lineIngredient");
  const previous = select.value;
  select.replaceChildren();
  const hint = $("lineHint");
  if (!state.ingredients.length) {
    const option = el("option", "", "أضف مكوّنًا أولًا");
    option.value = "";
    select.append(option);
    select.disabled = true;
    $("lineQty").disabled = true;
    $("lineUnit").replaceChildren();
    $("lineUnit").disabled = true;
    $("addLineBtn").disabled = true;
    hint.textContent = "المكوّنات هي أساس الحساب. أضف مكوّنًا واحدًا على الأقل قبل بناء الطبق.";
    return;
  }
  select.disabled = false;
  $("lineQty").disabled = false;
  $("lineUnit").disabled = false;
  $("addLineBtn").disabled = false;
  for (const ingredient of state.ingredients) {
    const option = el("option", "", ingredient.name + " (" + BASE_LABEL[ingredient.unit] + ")");
    option.value = ingredient.id;
    select.append(option);
  }
  if (state.ingredients.some((item) => item.id === previous)) select.value = previous;
  fillLineUnits();
  updateLineHint();
}

function currentLineIngredient() {
  return state.ingredients.find((item) => item.id === $("lineIngredient").value) || null;
}

function fillLineUnits() {
  const ingredient = currentLineIngredient();
  const select = $("lineUnit");
  const previous = select.value;
  select.replaceChildren();
  if (!ingredient) return;
  for (const unit of recipeUnitsFor(ingredient.unit)) {
    const option = el("option", "", unit);
    option.value = unit;
    select.append(option);
  }
  if ([...select.options].some((option) => option.value === previous)) select.value = previous;
}

function updateLineHint() {
  const ingredient = currentLineIngredient();
  const hint = $("lineHint");
  if (!ingredient) {
    hint.textContent = "";
    return;
  }
  try {
    const base = ingredientBaseCost(ingredient).baseCost;
    hint.textContent = "تكلفة " + BASE_LABEL[ingredient.unit] + " الصافي: " + formatEGP(base) + ". الكميات تُدخل بوحدة المكوّن أو أجزائها.";
  } catch {
    hint.textContent = "راجع كمية الشراء والتصافي لهذا المكوّن.";
  }
}

function renderDraftLines() {
  const list = $("draftLines");
  list.replaceChildren();
  if (!draftLines.length) {
    list.append(el("li", "draft-empty", "لم تُضف مكونات للطبق بعد."));
    return;
  }
  for (const [index, line] of draftLines.entries()) {
    const ingredient = state.ingredients.find((item) => item.id === line.ingredientId);
    if (!ingredient) continue;
    let cost = null;
    try {
      cost = toBaseQty(line.qty, line.unit, ingredient.unit) * ingredientBaseCost(ingredient).baseCost;
    } catch {
      cost = null;
    }
    const item = el("li", "draft-line");
    item.append(
      el("span", "draft-name", ingredient.name),
      el("span", "draft-qty", formatQty(line.qty) + " " + line.unit),
      el("span", "draft-cost", cost === null ? "—" : formatEGP(cost)),
    );
    const remove = el("button", "small danger", "إزالة");
    remove.type = "button";
    remove.dataset.action = "remove-line";
    remove.dataset.index = String(index);
    remove.setAttribute("aria-label", "إزالة " + ingredient.name + " من الطبق");
    item.append(remove);
    list.append(item);
  }
}

function renderDishes() {
  const list = $("dishList");
  list.replaceChildren();
  $("dishEmpty").hidden = state.dishes.length > 0;
  for (const dish of state.dishes) {
    let result;
    try {
      result = computeDish(dish, state.ingredients, state.targetFoodCost);
    } catch {
      const broken = el("article", "dish-card status-high");
      broken.dataset.dishId = dish.id;
      broken.append(el("h3", "", dish.name), el("p", "dish-warning", "بيانات هذا الطبق غير مكتملة. عدّله لإعادة الحساب."));
      list.append(broken);
      continue;
    }
    const card = el("article", "dish-card status-" + result.status);
    card.dataset.dishId = dish.id;

    const header = el("header", "dish-head");
    const titleBox = el("div");
    titleBox.append(
      el("h3", "", dish.name),
      el("p", "dish-meta",
        (dish.category ? dish.category + " · " : "") +
        countLabel(result.portions, "حصة واحدة", "حصتان", "حصص", "حصة")),
    );
    const badge = el("span", "status-badge", STATUS_LABELS[result.status]);
    header.append(titleBox, badge);

    const metrics = el("div", "metrics");
    metrics.append(
      metric("تكلفة الحصة", formatEGP(result.portionCost)),
      metric("السعر المقترح", formatEGP(result.suggestedPrice)),
      metric("سعر البيع", result.price === null ? "—" : formatEGP(result.price)),
      metric("تكلفة الطعام", result.foodCostPct === null ? "—" : formatPercent(result.foodCostPct)),
      metric("هامش المساهمة", result.marginEGP === null ? "—" : formatEGP(result.marginEGP)),
    );

    const details = el("details", "dish-breakdown");
    const summary = el("summary", "", "تفصيل المكونات (" + result.lines.length + ")");
    const rows = el("ul", "breakdown-rows");
    for (const line of result.lines) {
      const row = el("li");
      row.append(
        el("span", "", line.name),
        el("span", "", formatQty(line.qty) + " " + line.unit),
        el("span", "", formatEGP(line.cost)),
      );
      rows.append(row);
    }
    details.append(summary, rows);
    details.append(el("p", "breakdown-extra",
      "المكونات: " + formatEGP(result.ingredientCost) +
      " · إضافي: " + formatEGP(result.extraCost) +
      " · الدفعة: " + formatEGP(result.batchCost)));

    card.append(header, metrics, details);
    if (dish.note) card.append(el("p", "dish-note", dish.note));
    if (result.price !== null && result.marginEGP < 0) {
      card.append(el("p", "dish-warning", "سعر البيع أقل من تكلفة الحصة. راجع السعر أو الكميات قبل البيع."));
    }
    if (result.price === null) {
      card.append(el("p", "dish-note", "أدخل سعر بيع لحساب نسبة تكلفة الطعام والهامش."));
    }

    const actions = el("div", "card-actions");
    for (const [action, label, className] of [
      ["edit-dish", "تعديل", "small"],
      ["print-dish", "طباعة البطاقة", "small"],
      ["copy-dish", "نسخ الملخص", "small"],
      ["delete-dish", "حذف", "small danger"],
    ]) {
      const button = el("button", className, label);
      button.type = "button";
      button.dataset.action = action;
      actions.append(button);
    }
    card.append(actions);
    list.append(card);
  }
}


function renderProductionPlan() {
  if (!productionInitialized) {
    productionSelection = new Set(state.dishes.map(dish => dish.id));
    productionInitialized = true;
  }
  productionSelection = new Set([...productionSelection].filter(id => state.dishes.some(dish => dish.id === id)));
  const choices = $("productionChoices");
  choices.replaceChildren();
  const list = $("productionList");
  list.replaceChildren();
  $("productionEmpty").hidden = state.dishes.length > 0;
  for (const dish of state.dishes) {
    if (!(dish.id in productionTargets)) productionTargets[dish.id] = dish.portions;
    const label = el("label", "production-choice");
    const check = el("input");
    check.type = "checkbox";
    check.checked = productionSelection.has(dish.id);
    check.dataset.productionId = dish.id;
    check.setAttribute("aria-label", "إدراج " + dish.name + " في قائمة التحضير");
    const target = el("input", "production-portions");
    target.type = "number";
    target.min = "1";
    target.max = "50000";
    target.step = "1";
    target.value = String(productionTargets[dish.id]);
    target.dataset.portionsId = dish.id;
    target.setAttribute("aria-label", "الحصص المطلوبة من " + dish.name);
    label.append(check, el("strong", "", dish.name), el("span", "", "الحصص المطلوبة"), target);
    choices.append(label);
  }
  const selected = state.dishes.filter(dish => productionSelection.has(dish.id));
  $("productionCount").textContent = selected.length + " أطباق مختارة";
  $("productionPrintBtn").disabled = !selected.length;
  $("productionCsvBtn").disabled = !selected.length;
  if (!selected.length) {
    list.append(el("p", "empty", "اختَر طبقًا واحدًا على الأقل."));
    $("productionTotal").textContent = "—";
    $("productionStatus").textContent = "لم يتم اختيار أطباق.";
    return;
  }
  try {
    const result = computeProductionList(selected, state.ingredients, productionTargets);
    for (const row of result.rows) {
      const item = el("li", "production-row");
      item.append(el("strong", "", row.name), el("span", "", "مطلوب " + formatQty(row.requiredUsableQty) + " " + row.unit + " · متاح " + formatQty(row.availableQty) + " · شراء " + formatQty(row.buyQty) + " " + row.unit), el("span", "", formatEGP(row.buyCost)));
      list.append(item);
    }
    $("productionTotal").textContent = formatEGP(result.buyTotalCost);
    $("productionStatus").textContent = "الكميات تشمل فاقد التصافي المسجل. لا تخصم الأداة المخزون المتاح.";
    $("productionStatus").dataset.type = "ok";
  } catch (error) {
    list.append(el("li", "status", error.message));
    $("productionTotal").textContent = "—";
    $("productionStatus").textContent = error.message;
    $("productionStatus").dataset.type = "error";
  }
}

function getProductionResult() {
  const dishes = state.dishes.filter(dish => productionSelection.has(dish.id));
  return { dishes, result: computeProductionList(dishes, state.ingredients, productionTargets) };
}

function printProductionPlan() {
  const { dishes, result } = getProductionResult();
  if (!dishes.length) return;
  const sheet = el("article", "cost-sheet");
  sheet.append(el("p", "sheet-kicker", "قائمة مشتريات وتحضير"), el("h2", "", state.shopName || "قائمة التحضير"));
  const table = el("table", "sheet-table");
  const caption = el("caption", "", "المكونات المجمعة");
  const head = el("thead"), row = el("tr");
  for (const value of ["المكوّن", "الاحتياج الصالح", "المتاح الصالح", "كمية الشراء", "تكلفة الشراء"]) row.append(el("th", "", value));
  head.append(row);
  const body = el("tbody");
  for (const item of result.rows) {
    const tr = el("tr");
    tr.append(el("td", "", item.name), el("td", "", formatQty(item.requiredUsableQty) + " " + item.unit), el("td", "", formatQty(item.availableQty) + " " + item.unit), el("td", "", formatQty(item.buyQty) + " " + item.unit), el("td", "", formatEGP(item.buyCost)));
    body.append(tr);
  }
  table.append(caption, head, body);
  sheet.append(table, el("p", "sheet-disclaimer", "تم خصم المخزون الصالح المدخل مرة واحدة من إجمالي احتياج الأطباق. لا يشمل حد أمان أو أحجام عبوات المورد؛ راجع الكميات الفعلية قبل الشراء."));
  $("printRoot").replaceChildren(sheet);
  window.print();
}

function downloadProductionCsv() {
  const { dishes, result } = getProductionResult();
  if (!dishes.length) return;
  const quote = value => '"' + String(value).replace(/"/g, '""') + '"';
  const rows = [["المكوّن", "الاحتياج الصالح", "المتاح الصالح", "كمية الشراء", "الوحدة", "تكلفة الشراء (ج.م)"], ...result.rows.map(item => [item.name, item.requiredUsableQty, item.availableQty, item.buyQty, item.unit, item.buyCost])];
  const csv = "\uFEFF" + rows.map(row => row.map(quote).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = el("a");
  link.href = url;
  link.download = "dishcost-production-list.csv";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function metric(label, value) {
  const box = el("div", "metric");
  box.append(el("span", "", label), el("strong", "", value));
  return box;
}

function renderSummary() {
  let priced = 0;
  let sum = 0;
  let high = 0;
  for (const dish of state.dishes) {
    try {
      const result = computeDish(dish, state.ingredients, state.targetFoodCost);
      if (result.foodCostPct !== null) {
        priced += 1;
        sum += result.foodCostPct;
      }
      if (result.status === "high") high += 1;
    } catch {
      // Broken dish is already flagged in the list.
    }
  }
  $("summaryPriced").textContent = String(priced);
  $("summaryAverage").textContent = priced ? formatPercent(sum / priced) : "—";
  $("summaryHigh").textContent = String(high);
}

function resetIngredientForm() {
  editingIngredientId = null;
  $("ingredientForm").reset();
  $("ingYield").value = "100";
  $("ingAvailable").value = "0";
  $("ingSubmit").textContent = "إضافة المكوّن";
  $("ingCancel").hidden = true;
}

function resetDishForm() {
  editingDishId = null;
  draftLines = [];
  $("dishForm").reset();
  $("dishPortions").value = "4";
  $("dishSubmit").textContent = "حفظ الطبق";
  $("dishCancel").hidden = true;
  $("editDishPill").hidden = true;
  renderDraftLines();
}

function startEditIngredient(id) {
  const ingredient = state.ingredients.find((item) => item.id === id);
  if (!ingredient) return;
  editingIngredientId = id;
  $("ingName").value = ingredient.name;
  $("ingPrice").value = String(ingredient.buyPrice);
  $("ingQty").value = String(ingredient.buyQty);
  $("ingUnit").value = ingredient.unit;
  $("ingYield").value = String(ingredient.yieldPct);
  $("ingAvailable").value = String(ingredient.availableQty || 0);
  $("ingNote").value = ingredient.note;
  $("ingSubmit").textContent = "حفظ التعديل";
  $("ingCancel").hidden = false;
  $("ingredientForm").scrollIntoView({ behavior: "smooth", block: "center" });
  $("ingName").focus();
}

function startEditDish(id) {
  const dish = state.dishes.find((item) => item.id === id);
  if (!dish) return;
  editingDishId = id;
  draftLines = dish.lines.map((line) => ({ ...line }));
  $("dishName").value = dish.name;
  $("dishCategory").value = dish.category;
  $("dishPortions").value = String(dish.portions);
  $("dishPrice").value = dish.price === null ? "" : String(dish.price);
  $("dishExtra").value = dish.extraCost ? String(dish.extraCost) : "";
  $("dishNote").value = dish.note;
  $("dishSubmit").textContent = "حفظ التعديل";
  $("dishCancel").hidden = false;
  $("editDishPill").hidden = false;
  fillLineIngredients();
  renderDraftLines();
  $("dishForm").scrollIntoView({ behavior: "smooth", block: "center" });
  $("dishName").focus();
}

async function copyDish(dish) {
  const text = buildCostSheet([dish], state.ingredients, {
    shopName: state.shopName,
    date: sheetDate,
    targetFoodCost: state.targetFoodCost,
  });
  try {
    await navigator.clipboard.writeText(text);
    setStatus($("listStatus"), "نُسخ ملخص «" + dish.name + "» إلى الحافظة.", "ok");
  } catch {
    const area = el("textarea", "clipboard-fallback");
    area.value = text;
    document.body.append(area);
    area.select();
    try {
      document.execCommand("copy");
      setStatus($("listStatus"), "نُسخ ملخص «" + dish.name + "» إلى الحافظة.", "ok");
    } catch {
      setStatus($("listStatus"), "تعذّر النسخ من هذا المتصفح. افتح الطباعة وانسخ من المعاينة.", "error");
    }
    area.remove();
  }
}

function buildSheet(dish) {
  const result = computeDish(dish, state.ingredients, state.targetFoodCost);
  const sheet = el("article", "cost-sheet");
  const head = el("header", "sheet-head");
  const brand = el("div", "sheet-brand");
  brand.append(el("span", "sheet-kicker", "بطاقة تكلفة طبق"), el("h2", "", dish.name));
  const meta = el("div", "sheet-meta");
  if (state.shopName) meta.append(el("p", "", state.shopName));
  meta.append(el("p", "", "التاريخ: " + sheetDate));
  head.append(brand, meta);

  const facts = el("dl", "sheet-facts");
  addFact(facts, "عدد الحصص", formatNumber(result.portions));
  addFact(facts, "هدف تكلفة الطعام", formatPercent(result.targetPct));
  addFact(facts, "الحالة", STATUS_LABELS[result.status]);

  const table = el("table", "sheet-table");
  const caption = el("caption", "", "المكونات");
  const thead = el("thead");
  const headRow = el("tr");
  for (const text of ["المكوّن", "الكمية", "التكلفة"]) headRow.append(el("th", "", text));
  thead.append(headRow);
  const tbody = el("tbody");
  for (const line of result.lines) {
    const row = el("tr");
    row.append(
      el("td", "", line.name),
      el("td", "", formatQty(line.qty) + " " + line.unit),
      el("td", "", formatEGP(line.cost)),
    );
    tbody.append(row);
  }
  table.append(caption, thead, tbody);

  const totals = el("dl", "sheet-totals");
  addFact(totals, "تكلفة المكونات", formatEGP(result.ingredientCost));
  addFact(totals, "تكاليف إضافية", formatEGP(result.extraCost));
  addFact(totals, "إجمالي الدفعة", formatEGP(result.batchCost));
  addFact(totals, "تكلفة الحصة", formatEGP(result.portionCost));
  addFact(totals, "السعر المقترح", formatEGP(result.suggestedPrice));
  if (result.price !== null) {
    addFact(totals, "سعر القائمة", formatEGP(result.price));
    addFact(totals, "نسبة تكلفة الطعام", formatPercent(result.foodCostPct));
    addFact(totals, "هامش المساهمة", formatEGP(result.marginEGP) + " (" + formatPercent(result.marginPct) + ")");
  } else {
    addFact(totals, "سعر القائمة", "لم يُحدد");
  }

  const note = el("p", "sheet-note", dish.note ? "ملاحظة: " + dish.note : "");
  const disclaimer = el("p", "sheet-disclaimer",
    "حساب تقديري من الأسعار والكميات المدخلة. لا يشمل الإيجار أو العمالة أو الضرائب إلا إذا أُضيفت كتكلفة إضافية. راجع فاتورتك قبل الاعتماد عليه.");
  sheet.append(head, facts, table, totals, note, disclaimer);
  return sheet;
}

function addFact(dl, label, value) {
  const row = el("div", "fact-row");
  row.append(el("dt", "", label), el("dd", "", value));
  dl.append(row);
}

function printDishes(dishes) {
  if (!dishes.length) {
    setStatus($("listStatus"), "لا توجد أطباق لطباعتها.", "error");
    return;
  }
  const root = $("printRoot");
  root.replaceChildren();
  for (const dish of dishes) root.append(buildSheet(dish));
  window.print();
}

// Meta panel
$("shopName").addEventListener("input", (event) => {
  state.shopName = event.target.value.trim().slice(0, 60);
  save();
});
$("targetCost").addEventListener("change", (event) => {
  try {
    state.targetFoodCost = parseTargetFoodCost(event.target.value);
    save();
    renderAll();
    setStatus($("metaStatus"), "حُدّث هدف تكلفة الطعام إلى " + formatPercent(state.targetFoodCost) + ".", "ok");
  } catch (error) {
    event.target.value = String(state.targetFoodCost);
    setStatus($("metaStatus"), error.message, "error");
  }
});
$("sheetDate").addEventListener("change", (event) => {
  sheetDate = event.target.value || todayISO();
});

// Ingredient form
$("ingredientForm").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const value = validateIngredient({
      name: $("ingName").value,
      buyPrice: $("ingPrice").value,
      buyQty: $("ingQty").value,
      unit: $("ingUnit").value,
      yieldPct: $("ingYield").value,
      availableQty: $("ingAvailable").value,
      note: $("ingNote").value,
    });
    if (editingIngredientId) {
      const existing = state.ingredients.find((item) => item.id === editingIngredientId);
      if (!existing) throw new Error("المكوّن لم يعد موجودًا.");
      if (existing.unit !== value.unit && usedInDishes(existing.id)) {
        throw new Error("لا يمكن تغيير وحدة الشراء لمكوّن مستخدم في طبق أو سطر حالي. أزل سطوره أولًا.");
      }
      Object.assign(existing, value);
      setStatus($("ingStatus"), "حُفظ تعديل «" + value.name + "». أُعيد حساب الأطباق.", "ok");
    } else {
      state.ingredients.unshift({ id: newId("ing"), ...value });
      setStatus($("ingStatus"), "أُضيف «" + value.name + "» إلى دفتر الأسعار.", "ok");
    }
    save();
    resetIngredientForm();
    renderAll();
  } catch (error) {
    setStatus($("ingStatus"), error.message, "error");
  }
});
$("ingCancel").addEventListener("click", () => {
  resetIngredientForm();
  setStatus($("ingStatus"), "أُلغي التعديل.", "");
});

// Dish line builder
$("lineIngredient").addEventListener("change", () => {
  fillLineUnits();
  updateLineHint();
});
$("addLineBtn").addEventListener("click", () => {
  const ingredient = currentLineIngredient();
  if (!ingredient) {
    setStatus($("lineStatus"), "أضف مكوّنًا أولًا.", "error");
    return;
  }
  try {
    const qty = parseNumber($("lineQty").value, "كمية «" + ingredient.name + "»", { max: 1000000 });
    const unit = $("lineUnit").value;
    if (!recipeUnitsFor(ingredient.unit).includes(unit)) {
      throw new Error("اختر وحدة كمية مناسبة.");
    }
    draftLines.push({ ingredientId: ingredient.id, qty, unit });
    $("lineQty").value = "";
    renderDraftLines();
    setStatus($("lineStatus"), "أُضيف " + formatQty(qty) + " " + unit + " من «" + ingredient.name + "» للطبق.", "ok");
  } catch (error) {
    setStatus($("lineStatus"), error.message, "error");
  }
});
$("draftLines").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action='remove-line']");
  if (!button) return;
  const index = Number(button.dataset.index);
  draftLines.splice(index, 1);
  renderDraftLines();
  setStatus($("lineStatus"), "أُزيل المكوّن من الطبق الحالي.", "");
});

// Dish form
$("dishForm").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const value = validateDish(
      {
        name: $("dishName").value,
        category: $("dishCategory").value,
        portions: $("dishPortions").value,
        price: $("dishPrice").value,
        extraCost: $("dishExtra").value,
        note: $("dishNote").value,
        lines: draftLines,
      },
      state.ingredients,
    );
    if (editingDishId) {
      const existing = state.dishes.find((item) => item.id === editingDishId);
      if (!existing) throw new Error("الطبق لم يعد موجودًا.");
      Object.assign(existing, value);
      setStatus($("dishStatus"), "حُفظ تعديل «" + value.name + "».", "ok");
    } else {
      const created = { id: newId("dish"), ...value };
      state.dishes.unshift(created);
      productionSelection.add(created.id);
      setStatus($("dishStatus"), "أُضيف «" + value.name + "» إلى قائمة الأطباق.", "ok");
    }
    save();
    const message = $("dishStatus").textContent;
    resetDishForm();
    renderAll();
    setStatus($("dishStatus"), message, "ok");
  } catch (error) {
    setStatus($("dishStatus"), error.message, "error");
  }
});
$("dishCancel").addEventListener("click", () => {
  resetDishForm();
  setStatus($("dishStatus"), "أُلغي التعديل.", "");
});
$("loadDemo").addEventListener("click", () => {
  if ((state.ingredients.length || state.dishes.length) && !confirm("سيستبدل المثال بياناتك الحالية. هل تريد المتابعة؟")) return;
  state = sanitizeState(sampleState());
  productionSelection = new Set(state.dishes.map(dish => dish.id));
  productionTargets = {};
  editingIngredientId = null;
  resetIngredientForm();
  resetDishForm();
  save();
  hydrateMeta();
  renderAll();
  setStatus($("dishStatus"), "حُمّلت بيانات مثال بأسعار توضيحية. عدّلها من فاتورتك قبل الاعتماد عليها.", "ok");
});

// Dish list actions
$("dishList").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const card = button.closest("[data-dish-id]");
  if (!card) return;
  const dish = state.dishes.find((item) => item.id === card.dataset.dishId);
  if (!dish) return;
  switch (button.dataset.action) {
    case "edit-dish":
      startEditDish(dish.id);
      break;
    case "print-dish":
      printDishes([dish]);
      break;
    case "copy-dish":
      copyDish(dish);
      break;
    case "delete-dish":
      if (!confirm("حذف «" + dish.name + "» من القائمة؟ لا يمكن التراجع.")) return;
      state.dishes = state.dishes.filter((item) => item.id !== dish.id);
      productionSelection.delete(dish.id);
      delete productionTargets[dish.id];
      if (editingDishId === dish.id) resetDishForm();
      save();
      renderAll();
      setStatus($("listStatus"), "حُذف «" + dish.name + "».", "");
      break;
  }
});

$("productionChoices").addEventListener("change", event => {
  const check = event.target.closest("[data-production-id]");
  const target = event.target.closest("[data-portions-id]");
  if (check) {
    if (check.checked) productionSelection.add(check.dataset.productionId);
    else productionSelection.delete(check.dataset.productionId);
  }
  if (target) productionTargets[target.dataset.portionsId] = target.value;
  renderProductionPlan();
});
$("productionPrintBtn").addEventListener("click", printProductionPlan);
$("productionCsvBtn").addEventListener("click", downloadProductionCsv);

// Ingredient list actions
$("ingredientList").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const ingredient = state.ingredients.find((item) => item.id === button.dataset.id);
  if (!ingredient) return;
  if (button.dataset.action === "edit-ingredient") {
    startEditIngredient(ingredient.id);
    return;
  }
  if (button.dataset.action === "delete-ingredient") {
    if (usedInDishes(ingredient.id)) {
      setStatus($("ingStatus"), "لا يمكن حذف «" + ingredient.name + "» لأنه مستخدم في طبق أو سطر حالي. أزل السطور أولًا.", "error");
      return;
    }
    if (!confirm("حذف «" + ingredient.name + "» من دفتر الأسعار؟")) return;
    state.ingredients = state.ingredients.filter((item) => item.id !== ingredient.id);
    if (editingIngredientId === ingredient.id) resetIngredientForm();
    save();
    renderAll();
    setStatus($("ingStatus"), "حُذف «" + ingredient.name + "».", "");
  }
});

$("printAllBtn").addEventListener("click", () => printDishes(state.dishes));
$("clearAllBtn").addEventListener("click", () => {
  if (!confirm("سيُحذف كل شيء: المكونات والأطباق والإعدادات المحفوظة. هل تريد المتابعة؟")) return;
  state = sanitizeState(null);
  editingIngredientId = null;
  editingDishId = null;
  draftLines = [];
  resetIngredientForm();
  resetDishForm();
  save();
  hydrateMeta();
  renderAll();
  setStatus($("metaStatus"), "مُسحت البيانات المحفوظة على هذا الجهاز.", "");
});

load();
hydrateMeta();
renderAll();
