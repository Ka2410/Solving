import { compareLines, summarizeDiff } from "./diff.js";
const $ = selector => document.querySelector(selector);
function render() {
  $("#error").hidden = true; $("#summary").replaceChildren(); $("#result").replaceChildren();
  try {
    const changes = compareLines($("#left").value, $("#right").value, { ignoreWhitespace: $("#ignore").checked });
    const counts = summarizeDiff(changes);
    for (const [key, value] of Object.entries(counts)) {
      const pill = document.createElement("span"); pill.className = "pill " + key; pill.textContent = value + " " + key; $("#summary").append(pill);
    }
    for (const change of changes) {
      const row = document.createElement("div"); row.className = "diff-line " + change.type;
      const left = document.createElement("code"); left.textContent = change.leftLine ?? "";
      const right = document.createElement("code"); right.textContent = change.rightLine ?? "";
      const sign = document.createElement("span"); sign.className = "sign"; sign.textContent = change.type === "added" ? "+" : change.type === "removed" ? "−" : "·";
      const text = document.createElement("span"); text.textContent = change.text || " ";
      row.append(left, right, sign, text); $("#result").append(row);
    }
  } catch (error) { $("#error").textContent = error.message; $("#error").hidden = false; }
}
$("#compare").addEventListener("click", render);
$("#ignore").addEventListener("change", render);
render();
