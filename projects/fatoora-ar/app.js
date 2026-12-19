// فاتورتي — واجهة الفاتورة القابلة للطباعة.
import { invoiceTotals, VAT_DEFAULT_RATE } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

function readItems() {
  const items = [];
  document.querySelectorAll("#items tr").forEach((tr) => {
    const name = tr.querySelector(".i-name").value;
    const qty = tr.querySelector(".i-qty").value;
    const price = tr.querySelector(".i-price").value;
    if (String(qty).trim() !== "" && String(price).trim() !== "") items.push({ name, qty, unitPrice: price });
  });
  return items;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function render() {
  try {
    const items = readItems();
    if (items.length === 0) throw new RangeError("أضف بندًا واحدًا على الأقل.");
    const t = invoiceTotals(items, Number($("discount").value) || 0);
    $("rows").innerHTML = t.rows.map((r) =>
      "<tr><td>" + esc(r.name) + "</td><td>" + fmt(r.qty) + "</td><td>" + fmt(r.unitPrice) + "</td><td>" + fmt(r.total) + "</td></tr>"
    ).join("");
    $("subtotal").textContent = fmt(t.subtotal) + " ج";
    $("discountRow").textContent = t.discountPercent > 0 ? "خصم " + fmt(t.discountPercent) + "%: -" + fmt(t.discountAmount) + " ج" : "";
    $("net").textContent = fmt(t.net) + " ج";
    $("vat").textContent = fmt(t.vat) + " ج (" + VAT_DEFAULT_RATE + "%)";
    $("total").textContent = fmt(t.total) + " ج";
    $("err").textContent = "";
    $("preview").classList.remove("hidden");
  } catch (err) {
    $("preview").classList.add("hidden");
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("addRow").addEventListener("click", () => {
  const tr = document.createElement("tr");
  tr.innerHTML =
    '<td><input class="i-name" type="text" aria-label="اسم البند"></td>' +
    '<td><input class="i-qty" type="number" min="0" step="any" aria-label="الكمية"></td>' +
    '<td><input class="i-price" type="number" min="0" step="any" aria-label="سعر الوحدة"></td>';
  tr.querySelectorAll("input").forEach((el) => el.addEventListener("input", render));
  $("items").appendChild(tr);
});
$("discount").addEventListener("input", render);
$("print").addEventListener("click", () => window.print());
render();
