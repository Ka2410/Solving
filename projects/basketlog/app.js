import { addItem, basketTotals, cheapestShopPerItem, formatEGP, recordPrice } from "./core.js";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "basketlog.state.v1";

function show(id, message, kind = "error") {
  const box = $(id);
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return parsed && Array.isArray(parsed.basket?.items) && Array.isArray(parsed.log?.entries)
      ? parsed
      : { basket: { items: [] }, log: { entries: [] } };
  } catch {
    return { basket: { items: [] }, log: { entries: [] } };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    show("priceError", "تعذر الحفظ في المتصفح.");
  }
}

function renderItemOptions(state) {
  const select = $("priceItem");
  select.replaceChildren();
  for (const item of state.basket.items) {
    const option = document.createElement("option");
    option.value = String(item.id);
    option.textContent = item.unit ? `${item.name} (${item.unit})` : item.name;
    select.appendChild(option);
  }
}

function render() {
  const state = loadState();
  renderItemOptions(state);
  const totals = basketTotals(state.basket, state.log);
  const badge = $("totalBadge");
  if (totals.rows.length === 0) {
    badge.textContent = "لا أسعار مسجلة بعد";
    badge.className = "verdict";
  } else {
    const change = totals.changePercent;
    badge.textContent = `تغيّر السلة: ${change > 0 ? "+" : ""}${change}% منذ أول تسجيل (${formatEGP(totals.firstTotalPiastres)} ← ${formatEGP(totals.latestTotalPiastres)})`;
    badge.className = `verdict ${change > 5 ? "bad" : change < -5 ? "ok" : "mid"}`;
  }
  const summary = $("summary");
  summary.replaceChildren();
  for (const row of totals.rows) {
    const li = document.createElement("li");
    const arrow = row.changePercent > 0 ? "↑" : row.changePercent < 0 ? "↓" : "→";
    li.className = `flag ${row.changePercent > 5 ? "high" : row.changePercent < -5 ? "ok" : "info"}`;
    li.textContent = `${row.item.name}: ${formatEGP(row.firstPiastres)} ← ${formatEGP(row.latestPiastres)} (${arrow} ${Math.abs(row.changePercent)}%) — آخر تسجيل ${row.latestDate}`;
    summary.appendChild(li);
  }
  if (totals.rows.length === 0) {
    const li = document.createElement("li");
    li.className = "flag info";
    li.textContent = "سجّل أول سعر لتظهر المقارنة.";
    summary.appendChild(li);
  }
  const cheapest = $("cheapest");
  cheapest.replaceChildren();
  for (const entry of cheapestShopPerItem(state.log, state.basket)) {
    const li = document.createElement("li");
    li.className = "flag ok";
    li.textContent = `${entry.item.name}: أرخص سعر ${formatEGP(entry.pricePiastres)} في «${entry.shop}» (${entry.date})`;
    cheapest.appendChild(li);
  }
  if (cheapest.children.length === 0) {
    const li = document.createElement("li");
    li.className = "flag info";
    li.textContent = "لا توجد أسعار بعد.";
    cheapest.appendChild(li);
  }
}

$("addItemBtn").addEventListener("click", () => {
  show("itemError", "");
  const state = loadState();
  try {
    addItem(state.basket, $("itemName").value, $("itemUnit").value);
    saveState(state);
    $("itemName").value = "";
    $("itemUnit").value = "";
    render();
    show("itemError", "أُضيف الصنف.", "ok");
  } catch (error) {
    show("itemError", error instanceof Error ? error.message : "تعذر الإضافة.");
  }
});

$("recordBtn").addEventListener("click", () => {
  show("priceError", "");
  const state = loadState();
  const itemId = Number($("priceItem").value);
  if (!Number.isInteger(itemId)) return show("priceError", "أضف صنفًا للسلة أولًا.");
  try {
    recordPrice(state.log, itemId, {
      date: $("priceDate").value,
      shop: $("priceShop").value,
      price: $("priceValue").value,
    });
    saveState(state);
    $("priceValue").value = "";
    render();
    show("priceError", "سُجل السعر.", "ok");
  } catch (error) {
    show("priceError", error instanceof Error ? error.message : "تعذر التسجيل.");
  }
});

$("wipeBtn").addEventListener("click", () => {
  if (!confirm("سيتم حذف كل السجل من هذا المتصفح. متأكد؟")) return;
  localStorage.removeItem(STORAGE_KEY);
  render();
});

render();
