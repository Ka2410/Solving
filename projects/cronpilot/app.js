import { describeCron, nextRuns } from "./engine.js";
const $ = (selector) => document.querySelector(selector);
const expression = $("#expression"), from = $("#from"), fields = $("#fields"), runs = $("#runs"), error = $("#error");
const fieldNames = ["Minute", "Hour", "Day", "Month", "Weekday"], fieldExamples = ["0–59", "0–23", "1–31", "1–12", "0–7"];
function localInputValue(date) { return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16); }
from.value = localInputValue(new Date());
function render() {
  error.hidden = true; fields.replaceChildren(); runs.replaceChildren();
  try {
    describeCron(expression.value).forEach((field, index) => {
      const card = document.createElement("div"); card.className = "field-card";
      const label = document.createElement("strong"); label.textContent = fieldNames[index];
      const values = document.createElement("code"); values.textContent = field.wildcard ? "*" : field.values.join(", ");
      const range = document.createElement("small"); range.textContent = fieldExamples[index];
      card.append(label, values, range); fields.append(card);
    });
    const reference = new Date(from.value);
    if (!from.value || Number.isNaN(reference.getTime())) throw new Error("Choose a valid reference date and time in your local timezone.");
    const occurrences = nextRuns(expression.value, reference, 5);
    if (!occurrences.length) { const item = document.createElement("li"); item.className = "empty"; item.textContent = "No matching runs found in the next 366 days."; runs.append(item); }
    else occurrences.forEach(date => { const item = document.createElement("li"); const time = document.createElement("time"); time.dateTime = date.toISOString(); time.textContent = date.toISOString().replace("T"," ").slice(0,16) + " UTC"; item.append(time); runs.append(item); });
  } catch (exception) { error.textContent = exception.message; error.hidden = false; fields.replaceChildren(); runs.replaceChildren(); }
}
$("#run").addEventListener("click", render);
expression.addEventListener("keydown", event => { if (event.key === "Enter") render(); });
from.addEventListener("change", render);
render();
