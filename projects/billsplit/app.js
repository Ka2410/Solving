import { calculateBill, formatMoney } from "./calculator.js";
const $ = selector => document.querySelector(selector);
let current = null;
function render() {
  $("#error").hidden = true; $("#copied").textContent = "";
  try {
    current = calculateBill({
      subtotal: $("#subtotal").value, people: $("#people").value,
      discount: $("#discount").value, tax: $("#tax").value,
      service: $("#service").value, tip: $("#tip").value,
      weights: $("#weights").value.trim() ? $("#weights").value.split(",").map(value => value.trim()) : undefined
    });
    const currency = $("#currency").value.trim().toUpperCase();
    $("#total").textContent = formatMoney(current.total, currency);
    const rows = [
      ["Base amount", current.subtotal], ["Discount", -current.discount],
      ["Tax", current.tax], ["Service charge", current.service], ["Tip", current.tip]
    ];
    $("#breakdown").replaceChildren();
    rows.forEach(([label, cents]) => {
      const row = document.createElement("div"); row.className = "line";
      const name = document.createElement("span"); name.textContent = label;
      const value = document.createElement("strong"); value.textContent = (cents < 0 ? "−" : "") + formatMoney(Math.abs(cents), currency);
      row.append(name, value); $("#breakdown").append(row);
    });
    $("#people-label").textContent = current.shares.length + " people";
    $("#shares").replaceChildren();
    current.shares.forEach((share, index) => {
      const item = document.createElement("div"); item.className = "share";
      const name = document.createElement("small"); name.textContent = "Person " + (index + 1) + (current.weights ? " · weight " + current.weights[index] : "");
      const amount = document.createElement("strong"); amount.textContent = formatMoney(share, currency);
      item.append(name, amount); $("#shares").append(item);
    });
    $("#rounding").textContent = current.remainder
      ? current.remainder + " extra minor unit(s) distributed by largest fractional remainder, with participant order breaking ties."
      : "No rounding remainder. Every share is equal.";
  } catch (error) { current = null; $("#error").textContent = error.message; $("#error").hidden = false; }
}
document.querySelectorAll("input").forEach(input => input.addEventListener("input", render));
$("#copy").addEventListener("click", () => {
  if (!current) return;
  const currency = $("#currency").value.trim().toUpperCase();
  const text = ["BillSplit", "Total: " + formatMoney(current.total, currency), ...current.shares.map((share, index) => "Person " + (index + 1) + ": " + formatMoney(share, currency)), "Allocated total: " + formatMoney(current.sumShares, currency)].join("\n");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => $("#copied").textContent = "Copied.").catch(() => $("#copied").textContent = "Clipboard access unavailable.");
  else $("#copied").textContent = "Clipboard access unavailable.";
});
render();
