import { inspectZip, reviewZip } from "./core.mjs";

const fileInput = document.querySelector("#file");
const drop = document.querySelector("#drop");
const status = document.querySelector("#status");
const results = document.querySelector("#results");
const list = document.querySelector("#list");
const filter = document.querySelector("#filter");
const level = document.querySelector("#level");
const MAX_FILE_BYTES = 100 * 1024 * 1024;
let reviewed = [];

const fmt = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function render() {
  const query = filter.value.trim().toLocaleLowerCase();
  const mode = level.value;
  const shown = reviewed.filter(item => {
    if (query && !item.name.toLocaleLowerCase().includes(query)) return false;
    if (mode === "findings" && !item.findings.length) return false;
    if (mode === "high" && !item.findings.some(finding => finding.level === "high")) return false;
    return true;
  });
  list.innerHTML = shown.map(item => `<article class="entry ${item.findings.length ? "has-findings" : "clean"}">
    <div class="entry-top"><code>${escapeText(item.name)}</code><span>${item.directory ? "Folder" : fmt.format(item.uncompressedSize) + " bytes"}</span></div>
    ${item.findings.length ? `<ul>${item.findings.map(finding => `<li class="${escapeText(finding.level)}"><b>${escapeText(finding.level === "high" ? "Check" : finding.level === "review" ? "Review" : "Note")}:</b> ${escapeText(finding.message)}</li>`).join("")}</ul>` : `<p class="clear-note">No filename or metadata rule flagged this entry. This does not inspect its contents.</p>`}
  </article>`).join("");
  document.querySelector("#empty").hidden = shown.length > 0;
}

async function inspect(file) {
  if (!file) return;
  results.hidden = true;
  list.replaceChildren();
  if (file.size > MAX_FILE_BYTES) {
    status.textContent = "Choose a ZIP smaller than 100 MB. The app stopped before reading the file.";
    return;
  }
  status.textContent = `Reading ZIP directory for ${file.name}…`;
  try {
    const bytes = await file.arrayBuffer();
    const archive = inspectZip(bytes);
    const review = reviewZip(archive);
    reviewed = review.items;
    document.querySelector("#file-name").textContent = `${file.name} · ${fmt.format(file.size)} bytes`;
    const summary = review.totals;
    document.querySelector("#summary").innerHTML = `
      <div class="metric"><strong>${fmt.format(summary.files)}</strong><span>files</span></div>
      <div class="metric"><strong>${fmt.format(summary.findings)}</strong><span>items to review</span></div>
      <div class="metric"><strong>${fmt.format(summary.high)}</strong><span>high attention</span></div>
      <div class="metric"><strong>${fmt.format(summary.uncompressedBytes)}</strong><span>listed uncompressed bytes</span></div>`;
    filter.value = "";
    level.value = "all";
    render();
    results.hidden = false;
    status.textContent = `Listed ${fmt.format(review.items.length)} archive entries. Review each finding and inspect the archive with trusted tools.`;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    reviewed = [];
    status.textContent = error instanceof Error ? error.message : "This ZIP could not be read.";
  }
}

fileInput.addEventListener("change", () => inspect(fileInput.files?.[0]));
filter.addEventListener("input", render);
level.addEventListener("change", render);
document.querySelector("#reset").addEventListener("click", () => {
  fileInput.value = "";
  reviewed = [];
  results.hidden = true;
  status.textContent = "Choose an archive to begin. Your previous inspection is no longer shown.";
  fileInput.focus();
});
for (const eventName of ["dragenter", "dragover"]) drop.addEventListener(eventName, event => {
  event.preventDefault();
  drop.classList.add("dragging");
});
for (const eventName of ["dragleave", "drop"]) drop.addEventListener(eventName, event => {
  event.preventDefault();
  drop.classList.remove("dragging");
});
drop.addEventListener("drop", event => {
  const file = event.dataTransfer?.files?.[0];
  if (file) inspect(file);
});
