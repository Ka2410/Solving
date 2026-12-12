(function () {
"use strict";
const $ = id => document.getElementById(id);
const state = { rows: null, findings: [], filename: "checked-data.csv" };
const fileInput = $("file-input"), paste = $("csv-input"), status = $("status");
function setStatus(message, kind) { status.textContent = message; status.dataset.kind = kind || "info"; }
function load(text, name) {
  try {
    const parsed = CsvSentinel.parseCSV(text);
    state.rows = parsed.rows; state.findings = CsvSentinel.analyze(parsed.rows);
    state.filename = (name || "checked-data.csv").replace(/\.csv$/i, "") + "-reviewed.csv";
    render(parsed.delimiter);
  } catch (error) { state.rows = null; state.findings = []; $("results").hidden = true; setStatus(error.message, "error"); }
}
function render(delimiter) {
  const count = state.findings.length;
  $("results").hidden = false; $("finding-count").textContent = String(count);
  $("row-count").textContent = String(state.rows.length);
  $("delimiter").textContent = delimiter === "\t" ? "Tab" : delimiter === ";" ? "Semicolon" : "Comma";
  $("finding-list").replaceChildren();
  if (!count) { const li = document.createElement("li"); li.textContent = "No formula-like cells detected by the current rules."; $("finding-list").append(li); }
  else state.findings.forEach(f => {
    const li = document.createElement("li"), head = document.createElement("strong"), value = document.createElement("code"), meta = document.createElement("span");
    head.textContent = f.cell + " · " + f.kind; value.textContent = f.value.slice(0, 180);
    meta.textContent = f.severity.toUpperCase() + (f.leadingWhitespace ? " · leading whitespace" : "");
    li.append(head, value, meta); $("finding-list").append(li);
  });
  $("download-safe").disabled = count === 0;
  setStatus(count ? count + " potentially risky cell(s) need review." : "Scan complete. No matching formula prefixes were found.", count ? "warning" : "success");
}
fileInput.addEventListener("change", async () => {
  const file = fileInput.files && fileInput.files[0]; if (!file) return;
  if (file.size > 10 * 1024 * 1024) { setStatus("File exceeds the 10 MB browser limit.", "error"); return; }
  load(await file.text(), file.name);
});
$("scan-paste").addEventListener("click", () => load(paste.value));
$("download-safe").addEventListener("click", () => {
  if (!state.rows || !state.findings.length) return;
  const content = CsvSentinel.exportSafe(state.rows, $("profile").value);
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }), url = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href = url; link.download = state.filename;
  document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  setStatus("Reviewed CSV exported. Test it in the spreadsheet application and workflow you actually use.", "success");
});
$("clear").addEventListener("click", () => {
  state.rows = null; state.findings = []; paste.value = ""; fileInput.value = "";
  $("results").hidden = true; setStatus("Ready for a CSV or TSV file.", "info");
});
})();