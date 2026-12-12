import { buildCommitMessage } from "./commit.js";
const $ = selector => document.querySelector(selector);
function render() {
  const subject = $("#subject").value;
  $("#count").textContent = subject.length + " / 72";
  const result = buildCommitMessage({
    type: $("#type").value, scope: $("#scope").value, subject,
    breaking: $("#breaking").checked, breakingNote: $("#breaking-note").value,
    body: $("#body").value, issue: $("#issue").value
  });
  $("#preview").textContent = result.message || "Complete the required fields to build your commit message.";
  $("#validity").textContent = result.valid ? "Valid format" : "Needs attention";
  $("#validity").classList.toggle("good", result.valid);
  $("#copy").disabled = !result.valid;
  const errors = $("#errors"); errors.replaceChildren(); errors.hidden = !result.errors.length;
  if (result.errors.length) {
    const list = document.createElement("ul");
    result.errors.forEach(message => { const item = document.createElement("li"); item.textContent = message; list.append(item); });
    errors.append(list);
  }
}
document.querySelectorAll("input,select,textarea").forEach(input => input.addEventListener("input", render));
$("#breaking").addEventListener("change", () => { $("#breaking-fields").hidden = !$("#breaking").checked; render(); });
$("#copy").addEventListener("click", () => {
  const result = buildCommitMessage({ type: $("#type").value, scope: $("#scope").value, subject: $("#subject").value, breaking: $("#breaking").checked, breakingNote: $("#breaking-note").value, body: $("#body").value, issue: $("#issue").value });
  if (result.valid) navigator.clipboard?.writeText(result.message).then(() => $("#status").textContent = "Commit message copied.").catch(() => $("#status").textContent = "Clipboard access unavailable.");
});
render();
