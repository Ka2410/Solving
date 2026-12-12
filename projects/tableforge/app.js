import { parseDelimited, toMarkdownTable } from "./table.js";
const $ = selector => document.querySelector(selector);
function render() {
  $("#error").hidden = true; $("#status").textContent = "";
  try {
    const delimiter = $("#delimiter").value === "tab" ? "\t" : ",";
    const rows = parseDelimited($("#source").value, delimiter);
    const markdown = toMarkdownTable(rows, { firstRowHeader: $("#header").checked });
    $("#output").value = markdown;
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    $("#dimensions").textContent = rows.length + " rows · " + width + " columns";
  } catch (error) { $("#output").value = ""; $("#dimensions").textContent = ""; $("#error").textContent = error.message; $("#error").hidden = false; }
}
$("#source").addEventListener("input", render);
$("#delimiter").addEventListener("change", render);
$("#header").addEventListener("change", render);
$("#copy").addEventListener("click", () => {
  const text = $("#output").value;
  if (!text) return;
  navigator.clipboard?.writeText(text).then(() => $("#status").textContent = "Copied.").catch(() => $("#status").textContent = "Clipboard access unavailable.");
});
render();
