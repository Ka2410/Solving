import { decodeJwt, inspectTimeClaims } from "./decoder.js";
const $ = selector => document.querySelector(selector);
const token = $("#token"), output = $("#output"), error = $("#error");
function render() {
  error.hidden = true; output.hidden = true;
  try {
    const result = decodeJwt(token.value);
    $("#header").textContent = JSON.stringify(result.header, null, 2);
    $("#payload").textContent = JSON.stringify(result.payload, null, 2);
    const times = $("#times"); times.replaceChildren();
    const claims = inspectTimeClaims(result.payload);
    if (!claims.length) { const empty = document.createElement("p"); empty.textContent = "No iat, nbf, or exp claims found."; empty.className = "signature"; times.append(empty); }
    claims.forEach(claim => {
      const row = document.createElement("div"); row.className = "claim";
      const key = document.createElement("code"); key.textContent = claim.key;
      const value = document.createElement("span"); value.textContent = claim.valid ? claim.date + " · " + claim.status : claim.message;
      row.append(key, value); times.append(row);
    });
    $(".signature").textContent = "Signature segment: " + (result.signaturePresent ? "present" : "empty") + "; this tool does not verify it.";\n    output.hidden = false;
  } catch (exception) { error.textContent = exception.message; error.hidden = false; }
}
$("#decode").addEventListener("click", render);
$("#clear").addEventListener("click", () => { token.value = ""; output.hidden = true; error.hidden = true; token.focus(); });
