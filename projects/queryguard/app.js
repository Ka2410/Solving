import { analyzeUrl } from "./url.js";
const $ = selector => document.querySelector(selector);
let latest = null;
function render() {
  $("#error").hidden = true; $("#status").textContent = "";
  try {
    latest = analyzeUrl($("#url").value);
    $("#protocol").textContent = latest.protocol;
    $("#host").textContent = latest.hostname + (latest.port ? ":" + latest.port : "");
    $("#path").textContent = latest.pathname;
    $("#safe").value = latest.safeUrl;
    $("#count").textContent = latest.params.length + " parameters";
    const warnings = $("#warnings"); warnings.replaceChildren();
    if (!latest.issues.length) {
      const item = document.createElement("p"); item.className = "empty"; item.textContent = "No obvious URL issues detected."; warnings.append(item);
    } else latest.issues.forEach(issue => {
      const item = document.createElement("div"); item.className = "warning"; item.textContent = issue.message; warnings.append(item);
    });
    const params = $("#params"); params.replaceChildren();
    if (!latest.params.length) { const empty = document.createElement("p"); empty.className = "empty"; empty.textContent = "No query parameters."; params.append(empty); }
    latest.params.forEach(param => {
      const row = document.createElement("div"); row.className = "param";
      const key = document.createElement("code"); key.textContent = param.key;
      const value = document.createElement("span"); value.textContent = param.value;
      const flag = document.createElement("em"); flag.textContent = param.sensitive ? "REDACTED" : param.duplicate ? "DUPLICATE" : "";
      row.append(key, value, flag); params.append(row);
    });
    $("#output").hidden = false;
  } catch (error) { latest = null; $("#error").textContent = error.message; $("#error").hidden = false; $("#output").hidden = true; }
}
$("#inspect").addEventListener("click", render);
$("#copy").addEventListener("click", () => {
  if (!latest) return;
  navigator.clipboard?.writeText(latest.safeUrl).then(() => $("#status").textContent = "Safe URL copied.").catch(() => $("#status").textContent = "Clipboard access unavailable.");
});
render();
