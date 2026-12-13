import {
  LABEL_PRESETS,
  UNITS,
  buildPriceListText,
  formatEGP,
  formatNumber,
  layoutForPreset,
  paginate,
  parseBulk,
  parseMoney,
  parsePackSize,
  pricePerBaseUnit,
  validateItem,
} from "./core.js";

const STORAGE_KEY = "shelfprice:v1";
const SIZE_OPTIONS = {
  "كجم": [["جم", "جم"], ["كجم", "كجم"]],
  "لتر": [["مل", "مل"], ["لتر", "لتر"]],
  "قطعة": [["قطعة", "قطعة"]],
};

const el = {
  shopName: document.querySelector("#shopName"),
  priceDate: document.querySelector("#priceDate"),
  itemForm: document.querySelector("#itemForm"),
  itemName: document.querySelector("#itemName"),
  itemPrice: document.querySelector("#itemPrice"),
  itemUnit: document.querySelector("#itemUnit"),
  packSize: document.querySelector("#packSize"),
  sizeUnit: document.querySelector("#sizeUnit"),
  addBtn: document.querySelector("#addBtn"),
  cancelEdit: document.querySelector("#cancelEdit"),
  editPill: document.querySelector("#editPill"),
  formStatus: document.querySelector("#formStatus"),
  bulkText: document.querySelector("#bulkText"),
  bulkBtn: document.querySelector("#bulkBtn"),
  bulkDemo: document.querySelector("#bulkDemo"),
  bulkErrors: document.querySelector("#bulkErrors"),
  bulkStatus: document.querySelector("#bulkStatus"),
  labelSize: document.querySelector("#labelSize"),
  copies: document.querySelector("#copies"),
  showShop: document.querySelector("#showShop"),
  showUnitPrice: document.querySelector("#showUnitPrice"),
  showDate: document.querySelector("#showDate"),
  arabicDigits: document.querySelector("#arabicDigits"),
  capacityNote: document.querySelector("#capacityNote"),
  itemCount: document.querySelector("#itemCount"),
  emptyState: document.querySelector("#emptyState"),
  itemList: document.querySelector("#itemList"),
  priceListBtn: document.querySelector("#priceListBtn"),
  clearBtn: document.querySelector("#clearBtn"),
  listStatus: document.querySelector("#listStatus"),
  preview: document.querySelector("#preview"),
  previewStatus: document.querySelector("#previewStatus"),
  printBtn: document.querySelector("#printBtn"),
};

let state = defaultState();
let editId = null;
let storageWarned = false;

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function defaultState() {
  return {
    shopName: "",
    date: todayISO(),
    labelSize: "60x40",
    copies: 1,
    showShop: true,
    showUnitPrice: true,
    showDate: true,
    arabicDigits: false,
    items: [],
  };
}

function uid() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return "item-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function setStatus(node, message, kind = "") {
  node.textContent = message;
  node.classList.toggle("ok", kind === "ok");
  node.classList.toggle("bad", kind === "bad");
}

function markInvalid(node, invalid) {
  if (invalid) node.setAttribute("aria-invalid", "true");
  else node.removeAttribute("aria-invalid");
}

function loadState() {
  const fallback = defaultState();
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    saved = null;
  }
  if (!saved || typeof saved !== "object") return fallback;

  const next = fallback;
  if (typeof saved.shopName === "string") next.shopName = saved.shopName.slice(0, 40);
  if (typeof saved.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) next.date = saved.date;
  if (typeof saved.labelSize === "string" && LABEL_PRESETS[saved.labelSize]) next.labelSize = saved.labelSize;
  if (Number.isInteger(saved.copies)) next.copies = Math.min(6, Math.max(1, saved.copies));
  next.showShop = saved.showShop !== false;
  next.showUnitPrice = saved.showUnitPrice !== false;
  next.showDate = saved.showDate !== false;
  next.arabicDigits = saved.arabicDigits === true;

  if (Array.isArray(saved.items)) {
    next.items = saved.items
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        try {
          const candidate = {
            name: String(item.name || "").trim().replace(/\s+/g, " ").slice(0, 60),
            price: parseMoney(item.price),
            unit: UNITS.includes(item.unit) ? item.unit : "",
            packSize: item.packSize === null || item.packSize === undefined || item.packSize === ""
              ? null
              : parsePackSize(item.packSize),
            sizeUnit: item.sizeUnit || null,
          };
          if (validateItem(candidate).length) return null;
          return { id: typeof item.id === "string" && item.id ? item.id : uid(), ...candidate };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  }
  return next;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    if (!storageWarned) {
      storageWarned = true;
      setStatus(el.listStatus, "تعذر حفظ البيانات في هذا المتصفح. ستبقى المنتجات ظاهرة حتى تحديث الصفحة.", "bad");
    }
  }
}

function applyControls() {
  el.shopName.value = state.shopName;
  el.priceDate.value = state.date;
  el.labelSize.value = state.labelSize;
  el.copies.value = String(state.copies);
  el.showShop.checked = state.showShop;
  el.showUnitPrice.checked = state.showUnitPrice;
  el.showDate.checked = state.showDate;
  el.arabicDigits.checked = state.arabicDigits;
  el.itemUnit.value = "كجم";
  syncSizeOptions("جم");
  syncPackInput();
}

function syncSizeOptions(preferred) {
  const options = SIZE_OPTIONS[el.itemUnit.value] || SIZE_OPTIONS["كجم"];
  const fragment = document.createDocumentFragment();
  for (const [value, label] of options) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    fragment.append(option);
  }
  el.sizeUnit.replaceChildren(fragment);
  el.sizeUnit.value = options.some(([value]) => value === preferred) ? preferred : options[0][0];
}

function syncPackInput() {
  const hasSize = el.packSize.value.trim() !== "";
  el.sizeUnit.disabled = !hasSize;
  if (hasSize && !el.sizeUnit.value) syncSizeOptions(el.sizeUnit.value);
  updatePackPlaceholder();
}

function updatePackPlaceholder() {
  el.packSize.placeholder = el.itemUnit.value === "لتر" ? "مثال: 750" : el.itemUnit.value === "قطعة" ? "مثال: 12" : "مثال: 500";
}

function resetForm() {
  editId = null;
  el.itemForm.reset();
  el.itemName.value = "";
  el.itemPrice.value = "";
  el.itemUnit.value = "كجم";
  el.packSize.value = "";
  syncSizeOptions("جم");
  syncPackInput();
  el.addBtn.textContent = "إضافة المنتج";
  el.cancelEdit.hidden = true;
  el.editPill.hidden = true;
  markInvalid(el.itemName, false);
  markInvalid(el.itemPrice, false);
  markInvalid(el.packSize, false);
  setStatus(el.formStatus, "");
}

function readForm() {
  return {
    name: el.itemName.value.trim().replace(/\s+/g, " "),
    price: el.itemPrice.value,
    unit: el.itemUnit.value,
    packSize: el.packSize.value.trim() || null,
    sizeUnit: el.packSize.value.trim() ? el.sizeUnit.value : null,
  };
}

function handleSubmit(event) {
  event.preventDefault();
  const draft = readForm();
  const errors = validateItem(draft);
  markInvalid(el.itemName, !draft.name || draft.name.length > 60);
  markInvalid(el.itemPrice, errors.some((message) => message.startsWith("السعر")));
  markInvalid(el.packSize, errors.some((message) => message.includes("حجم العبوة")));
  if (errors.length) {
    setStatus(el.formStatus, errors.join(" "), "bad");
    el.itemName.focus();
    return;
  }

  const item = {
    id: editId || uid(),
    name: draft.name,
    price: parseMoney(draft.price),
    unit: draft.unit,
    packSize: draft.packSize ? parsePackSize(draft.packSize) : null,
    sizeUnit: draft.packSize ? draft.sizeUnit : null,
  };

  const wasEdit = Boolean(editId);
  if (wasEdit) {
    const index = state.items.findIndex((entry) => entry.id === editId);
    if (index >= 0) state.items[index] = item;
  } else {
    state.items.push(item);
  }

  resetForm();
  setStatus(el.formStatus, wasEdit ? "تم حفظ التعديل." : "أُضيف «" + item.name + "» إلى القائمة.", "ok");
  saveState();
  renderAll();
}

function startEdit(id) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;
  editId = id;
  el.itemName.value = item.name;
  el.itemPrice.value = String(item.price);
  el.itemUnit.value = item.unit;
  syncSizeOptions(item.sizeUnit || undefined);
  el.packSize.value = item.packSize === null ? "" : String(item.packSize);
  if (item.sizeUnit) el.sizeUnit.value = item.sizeUnit;
  syncPackInput();
  el.addBtn.textContent = "حفظ التعديل";
  el.cancelEdit.hidden = false;
  el.editPill.hidden = false;
  setStatus(el.formStatus, "عدّل البيانات ثم احفظ.", "");
  el.itemForm.scrollIntoView({ behavior: "smooth", block: "center" });
  el.itemName.focus({ preventScroll: true });
}

function deleteItem(id) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;
  if (!window.confirm("حذف «" + item.name + "» من القائمة؟")) return;
  state.items = state.items.filter((entry) => entry.id !== id);
  if (editId === id) resetForm();
  saveState();
  renderAll();
  setStatus(el.listStatus, "تم حذف المنتج.", "");
}

function renderList() {
  el.itemList.replaceChildren();
  el.itemCount.textContent = state.items.length + (state.items.length === 1 ? " منتج" : " منتجات");
  el.emptyState.hidden = state.items.length > 0;

  for (const item of state.items) {
    const row = document.createElement("li");

    const copy = document.createElement("div");
    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name;
    const meta = document.createElement("span");
    meta.className = "item-meta";
    meta.textContent = state.showUnitPrice && item.packSize
      ? describeUnit(item)
      : "البيع بوحدة " + item.unit + (item.packSize ? " — عبوة " + formatNumber(item.packSize) + " " + item.sizeUnit : "");
    copy.append(name, meta);

    const price = document.createElement("span");
    price.className = "item-price";
    price.textContent = formatEGP(item.price);

    const actions = document.createElement("div");
    actions.className = "item-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.dataset.action = "edit";
    edit.dataset.id = item.id;
    edit.textContent = "تعديل";
    edit.setAttribute("aria-label", "تعديل " + item.name);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "delete";
    remove.dataset.id = item.id;
    remove.className = "danger";
    remove.textContent = "حذف";
    remove.setAttribute("aria-label", "حذف " + item.name);
    actions.append(edit, remove);

    row.append(copy, price, actions);
    el.itemList.append(row);
  }

  el.priceListBtn.disabled = state.items.length === 0;
  el.clearBtn.disabled = state.items.length === 0;
  el.printBtn.disabled = state.items.length === 0;
}

function describeUnit(item) {
  try {
    const per = pricePerBaseUnit(item);
    return item.packSize
      ? "عبوة " + formatNumber(item.packSize) + " " + item.sizeUnit + " — " + per.basisLabel + " بـ " + formatEGP(per.value)
      : "السعر لكل " + item.unit;
  } catch {
    return "السعر لكل " + item.unit;
  }
}

function arabicCount(count, one, two, few, many) {
  if (count === 1) return one;
  if (count === 2) return two;
  if (count >= 3 && count <= 10) return count + " " + few;
  return count + " " + many;
}

function renderCapacity() {
  const preset = layoutForPreset(state.labelSize);
  const totalLabels = state.items.length * state.copies;
  const pages = totalLabels ? Math.ceil(totalLabels / preset.perPage) : 0;
  const fill = totalLabels % preset.perPage;
  el.capacityNote.textContent =
    preset.columns + " أعمدة × " + preset.rows + " صفوف = " + preset.perPage +
    " بطاقة في صفحة A4. " +
    (totalLabels
      ? arabicCount(totalLabels, "بطاقة واحدة", "بطاقتان", "بطاقات", "بطاقة") +
        " تحتاج " +
        arabicCount(pages, "صفحة واحدة", "صفحتين", "صفحات", "صفحة") +
        (fill && pages > 1 ? " (آخر صفحة بها " + arabicCount(fill, "بطاقة واحدة", "بطاقتان", "بطاقات", "بطاقة") + ")." : ".")
      : "أضف منتجات لمعرفة عدد الصفحات.");
}

function formatDate(iso) {
  if (!iso) return "";
  const date = new Date(iso + "T00:00:00");
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(state.arabicDigits ? "ar-EG" : "ar-EG-u-nu-latn", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return iso;
  }
}

function buildLabel(item) {
  const label = document.createElement("article");
  label.className = "label";

  const top = document.createElement("div");
  top.className = "label-top";
  if (state.showShop && state.shopName.trim()) {
    const shop = document.createElement("span");
    shop.className = "label-shop";
    shop.textContent = state.shopName.trim();
    top.append(shop);
  } else {
    top.append(document.createElement("span"));
  }
  if (state.showDate && state.date) {
    const date = document.createElement("span");
    date.className = "label-date";
    date.textContent = formatDate(state.date);
    top.append(date);
  }
  label.append(top);

  const name = document.createElement("h3");
  name.className = "label-name";
  name.textContent = item.name;
  label.append(name);

  const priceRow = document.createElement("div");
  priceRow.className = "label-price-row";
  const price = document.createElement("span");
  price.className = "label-price";
  price.textContent = formatNumber(item.price, { arabicDigits: state.arabicDigits });
  const currency = document.createElement("span");
  currency.className = "label-currency";
  currency.textContent = "ج.م";
  priceRow.append(price, currency);
  label.append(priceRow);

  const bottom = document.createElement("div");
  const unit = document.createElement("span");
  unit.className = "label-unit";
  unit.textContent = "/ " + item.unit;
  bottom.append(unit);

  if (state.showUnitPrice && item.packSize) {
    try {
      const per = pricePerBaseUnit(item);
      const perNode = document.createElement("span");
      perNode.className = "label-per";
      perNode.textContent = " · " + per.basisLabel + " بـ " + formatEGP(per.value, { arabicDigits: state.arabicDigits });
      bottom.append(perNode);
    } catch {
      /* A malformed stored package is ignored on the label. */
    }
  }
  label.append(bottom);
  return label;
}

function renderPreview() {
  el.preview.replaceChildren();
  const preset = layoutForPreset(state.labelSize);
  const expanded = state.items.flatMap((item) => Array.from({ length: state.copies }, () => item));
  const pages = paginate(expanded, preset.perPage);

  if (!pages.length) {
    el.previewStatus.textContent = "لا توجد بطاقات للمعاينة بعد.";
    return;
  }

  pages.forEach((items, pageIndex) => {
    const sheet = document.createElement("div");
    sheet.className = "sheet size-" + state.labelSize;
    sheet.setAttribute("aria-label", "صفحة طباعة " + (pageIndex + 1) + " من " + pages.length);
    const grid = document.createElement("div");
    grid.className = "labels";
    for (const item of items) grid.append(buildLabel(item));
    sheet.append(grid);
    el.preview.append(sheet);
  });

  el.previewStatus.textContent =
    expanded.length + " بطاقة في " + pages.length + " صفحة. راجع الأسماء والأسعار قبل الطباعة.";
}

function renderAll() {
  renderList();
  renderCapacity();
  renderPreview();
}

function handleBulk() {
  el.bulkErrors.replaceChildren();
  const result = parseBulk(el.bulkText.value);
  if (result.errors.length) {
    for (const error of result.errors) {
      const li = document.createElement("li");
      li.textContent = error.line ? "السطر " + error.line + ": " + error.message : error.message;
      el.bulkErrors.append(li);
    }
    setStatus(el.bulkStatus, "لم تُضف أي منتجات. صحّح الأسطر المذكورة ثم حاول مرة أخرى.", "bad");
    return;
  }
  for (const item of result.items) state.items.push({ id: uid(), ...item });
  el.bulkText.value = "";
  saveState();
  renderAll();
  setStatus(el.bulkStatus, "أُضيف " + result.items.length + " منتجًا إلى القائمة.", "ok");
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Fall back to a temporary textarea. */
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.className = "sr-only";
  document.body.append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

el.itemForm.addEventListener("submit", handleSubmit);
el.cancelEdit.addEventListener("click", () => {
  resetForm();
  setStatus(el.formStatus, "أُلغي التعديل.", "");
});
el.itemUnit.addEventListener("change", () => {
  syncSizeOptions();
  syncPackInput();
});
el.packSize.addEventListener("input", syncPackInput);
el.bulkBtn.addEventListener("click", handleBulk);
el.bulkDemo.addEventListener("click", () => {
  el.bulkText.value = [
    "أرز مصري فاخر | 35.5 | كجم",
    "زيت عباد الشمس | 90 | لتر | 750 | مل",
    "مكرونة إيطالي | 120 | قطعة | 12 | قطعة",
    "سكر ناعم | 32 | كجم",
  ].join("\n");
  el.bulkText.focus();
});

el.itemList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  if (button.dataset.action === "edit") startEdit(button.dataset.id);
  if (button.dataset.action === "delete") deleteItem(button.dataset.id);
});

el.shopName.addEventListener("input", () => {
  state.shopName = el.shopName.value.slice(0, 40);
  saveState();
  renderPreview();
});

el.priceDate.addEventListener("change", () => {
  state.date = el.priceDate.value;
  saveState();
  renderPreview();
});

el.labelSize.addEventListener("change", () => {
  state.labelSize = el.labelSize.value;
  saveState();
  renderCapacity();
  renderPreview();
});

el.copies.addEventListener("change", () => {
  const value = Number.parseInt(el.copies.value, 10);
  state.copies = Number.isFinite(value) ? Math.min(6, Math.max(1, value)) : 1;
  el.copies.value = String(state.copies);
  saveState();
  renderCapacity();
  renderPreview();
});

for (const checkbox of [el.showShop, el.showUnitPrice, el.showDate, el.arabicDigits]) {
  checkbox.addEventListener("change", () => {
    state.showShop = el.showShop.checked;
    state.showUnitPrice = el.showUnitPrice.checked;
    state.showDate = el.showDate.checked;
    state.arabicDigits = el.arabicDigits.checked;
    saveState();
    renderList();
    renderPreview();
  });
}

el.printBtn.addEventListener("click", () => {
  if (!state.items.length) return;
  window.print();
});

el.priceListBtn.addEventListener("click", async () => {
  const text = buildPriceListText(state.items, { shopName: state.shopName, date: state.date });
  const copied = await copyText(text);
  setStatus(
    el.listStatus,
    copied ? "نُسخت قائمة الأسعار كنص جاهز للمشاركة." : "تعذر النسخ تلقائيًا. جرّب متصفحًا يسمح بالنسخ أو اطبع البطاقات.",
    copied ? "ok" : "bad",
  );
});

el.clearBtn.addEventListener("click", () => {
  if (!state.items.length) return;
  if (!window.confirm("مسح كل المنتجات من هذه الأداة؟ لا يمكن التراجع.")) return;
  state.items = [];
  if (editId) resetForm();
  saveState();
  renderAll();
  setStatus(el.listStatus, "مُسحت القائمة.", "");
});

state = loadState();
applyControls();
renderAll();
