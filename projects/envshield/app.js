import { analyzeEnv } from "./env.js";
const $ = selector => document.querySelector(selector);
let latest = null;
function render() {
  $("#error").hidden = true; $("#status").textContent = "";
  try {
    latest = analyzeEnv($("#source").value);
    $("#variables").textContent = latest.variables;
    $("#redacted").textContent = latest.redacted;
    $("#issues").textContent = latest.issues.length;
    $("#example").value = latest.example;
    const list = $("#issue-list"); list.replaceChildren();
    if (!latest.issues.length) {
      const item = document.createElement("p"); item.className = "status"; item.textContent = "No issues detected by the current checks."; list.append(item);
    } else latest.issues.forEach(issue => {
      const item = document.createElement("div"); item.className = "issue";
      const title = document.createElement("strong"); title.textContent = "Line " + issue.line + " · " + issue.type;
      const message = document.createElement("span"); message.textContent = issue.message;
      item.append(title, message); list.append(item);
    });
    $("#output").hidden = false;
  } catch (error) { latest = null; $("#error").textContent = error.message; $("#error").hidden = false; $("#output").hidden = true; }
}
$("#analyze").addEventListener("click", render);
$("#clear").addEventListener("click", () => { $("#source").value = ""; $("#output").hidden = true; $("#error").hidden = true; latest = null; });
$("#copy").addEventListener("click", () => {
  if (!latest) return;
  navigator.clipboard?.writeText(latest.example).then(() => $("#status").textContent = "Example copied.").catch(() => $("#status").textContent = "Clipboard access unavailable.");
});
$("#download").addEventListener("click", () => {
  if (!latest) return;
  const blob = new Blob([latest.example], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = ".env.example"; anchor.click();
  URL.revokeObjectURL(url); $("#status").textContent = "Download prepared.";
});
render();
