import { bestTextColor, evaluateContrast, normalizeHex } from "./contrast.js";

const $ = (id) => document.getElementById(id);
const fields = [
  { color: $("foreground"), hex: $("foregroundHex") },
  { color: $("background"), hex: $("backgroundHex") },
];

function setField(field, value) {
  const normalized = normalizeHex(value);
  field.color.value = normalized;
  field.hex.value = normalized;
}
function mark(id, passed) {
  const node = $(id);
  node.textContent = passed ? "✓" : "×";
  node.classList.toggle("pass", passed);
}
function render() {
  $("error").hidden = true;
  try {
    const foreground = normalizeHex($("foregroundHex").value);
    const background = normalizeHex($("backgroundHex").value);
    fields[0].color.value = foreground;
    fields[1].color.value = background;
    const result = evaluateContrast(foreground, background);
    const suggestion = bestTextColor(background);
    $("ratio").textContent = result.ratio.toFixed(2) + ":1";
    $("verdict").textContent = result.aaNormal ? "AA normal text passes" : "AA normal text fails";
    $("preview").style.color = foreground;
    $("preview").style.background = background;
    $("preview button").style.background = foreground;
    $("preview button").style.color = background;
    $("suggested").textContent = suggestion.color + " · " + suggestion.ratio.toFixed(2) + ":1";
    mark("aaNormal", result.aaNormal);
    mark("aaLarge", result.aaLarge);
    mark("aaaNormal", result.aaaNormal);
    mark("aaaLarge", result.aaaLarge);
  } catch (error) {
    $("error").textContent = error.message;
    $("error").hidden = false;
  }
}
fields.forEach((field) => {
  field.color.addEventListener("input", () => {
    field.hex.value = field.color.value.toUpperCase();
    render();
  });
  field.hex.addEventListener("change", () => {
    try { setField(field, field.hex.value); render(); }
    catch (error) { $("error").textContent = error.message; $("error").hidden = false; }
  });
});
$("swap").addEventListener("click", () => {
  const first = $("foregroundHex").value;
  const second = $("backgroundHex").value;
  try { setField(fields[0], second); setField(fields[1], first); render(); }
  catch (error) { $("error").textContent = error.message; $("error").hidden = false; }
});
document.querySelectorAll("[data-fg]").forEach((button) => button.addEventListener("click", () => {
  setField(fields[0], button.dataset.fg);
  setField(fields[1], button.dataset.bg);
  render();
}));
$("useSuggestion").addEventListener("click", () => {
  try {
    setField(fields[0], bestTextColor($("backgroundHex").value).color);
    render();
  } catch (error) { $("error").textContent = error.message; $("error").hidden = false; }
});
$("copy").addEventListener("click", async () => {
  const text = `:root {\n  --text-color: ${$("foregroundHex").value};\n  --background-color: ${$("backgroundHex").value};\n}`;
  try {
    await navigator.clipboard.writeText(text);
    $("copyStatus").textContent = "CSS variables copied";
  } catch {
    $("copyStatus").textContent = "Clipboard unavailable in this browser context";
  }
});
render();
