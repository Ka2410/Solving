import { diffJSON, formatJSON, parseJSON, summarizeDiff } from "./json-tools.js";

const $ = (id) => document.getElementById(id);
const sampleLeft = {
  name: "Solving API",
  version: 1,
  active: true,
  owner: { name: "Karam", role: "developer" },
  tags: ["tools", "privacy"],
};
const sampleRight = {
  name: "Solving API",
  version: 2,
  active: true,
  owner: { name: "Karam", role: "engineer" },
  tags: ["tools", "privacy", "open-source"],
  website: "https://example.com",
};
$("left").value = JSON.stringify(sampleLeft, null, 2);
$("right").value = JSON.stringify(sampleRight, null, 2);

function setStatus(id, text, error = false) {
  $(id).textContent = text;
  $(id).classList.toggle("error", error);
}
function notify(text, error = false) {
  $("message").textContent = text;
  $("message").classList.toggle("error", error);
}
function validate(id, statusId) {
  try {
    parseJSON($(id).value);
    setStatus(statusId, "Valid JSON");
    notify("JSON syntax is valid.");
    return true;
  } catch (error) {
    setStatus(statusId, "Invalid JSON", true);
    notify(error.message, true);
    return false;
  }
}
function format(id, statusId) {
  try {
    $(id).value = formatJSON($(id).value);
    setStatus(statusId, "Formatted");
    notify("JSON formatted successfully.");
  } catch (error) {
    setStatus(statusId, "Invalid JSON", true);
    notify(error.message, true);
  }
}
function displayValue(value) {
  if (value === undefined) return "∅";
  const result = JSON.stringify(value);
  return result === undefined ? String(value) : result;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}
function renderDiff(changes) {
  const summary = summarizeDiff(changes);
  $("summary").hidden = false;
  $("summary").innerHTML =
    '<span class="added">+' + summary.added + ' added</span>' +
    '<span class="removed">−' + summary.removed + ' removed</span>' +
    '<span class="changed">~' + summary.changed + ' changed</span>';
  $("diffCount").textContent = changes.length + " difference" + (changes.length === 1 ? "" : "s");
  if (!changes.length) {
    $("diffResults").innerHTML = '<div class="empty"><span>✓</span><strong>These documents match.</strong><p>No structural differences found.</p></div>';
    return;
  }
  $("diffResults").innerHTML = changes.map((change) => {
    const before = change.type === "added" ? "" : displayValue(change.before);
    const after = change.type === "removed" ? "" : displayValue(change.after);
    const value = change.type === "added" ? after : change.type === "removed" ? before : before + " → " + after;
    return '<article class="diff-row"><span class="diff-type ' + change.type + '">' +
      change.type + '</span><code class="diff-path">' + escapeHTML(change.path || "(root)") +
      '</code><div class="diff-value">' + escapeHTML(value) + '</div></article>';
  }).join("");
}
$("formatLeft").addEventListener("click", () => format("left", "leftStatus"));
$("formatRight").addEventListener("click", () => format("right", "rightStatus"));
$("validateLeft").addEventListener("click", () => validate("left", "leftStatus"));
$("validateRight").addEventListener("click", () => validate("right", "rightStatus"));
$("compare").addEventListener("click", () => {
  let left;
  let right;
  try {
    left = parseJSON($("left").value);
    setStatus("leftStatus", "Valid JSON");
  } catch (error) {
    setStatus("leftStatus", "Invalid JSON", true);
    notify("Original JSON: " + error.message, true);
    return;
  }
  try {
    right = parseJSON($("right").value);
    setStatus("rightStatus", "Valid JSON");
  } catch (error) {
    setStatus("rightStatus", "Invalid JSON", true);
    notify("Updated JSON: " + error.message, true);
    return;
  }
  const changes = diffJSON(left, right);
  renderDiff(changes);
  notify("Comparison complete.");
});
$("swap").addEventListener("click", () => {
  const current = $("left").value;
  $("left").value = $("right").value;
  $("right").value = current;
  notify("Documents swapped.");
});
async function copyFormatted(id) {
  try {
    const text = formatJSON($(id).value);
    await navigator.clipboard.writeText(text);
    notify("Formatted JSON copied to clipboard.");
  } catch (error) {
    notify(error.message || "Clipboard is unavailable in this browser.", true);
  }
}
$("copyLeft").addEventListener("click", () => copyFormatted("left"));
$("copyRight").addEventListener("click", () => copyFormatted("right"));
