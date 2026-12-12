function decodeBase64Url(segment) {
  if (typeof segment !== "string" || !segment || !/^[A-Za-z0-9_-]+$/.test(segment)) {
    throw new Error("Invalid Base64URL segment.");
  }
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  let binary;
  try {
    if (typeof atob === "function") binary = atob(padded);
    else if (typeof Buffer !== "undefined") binary = Buffer.from(padded, "base64").toString("binary");
    else throw new Error("No Base64 decoder is available.");
  } catch {
    throw new Error("Could not decode Base64URL data.");
  }
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { throw new Error("The decoded segment is not valid UTF-8."); }
}

export function decodeJwt(token) {
  if (typeof token !== "string") throw new TypeError("Token must be text.");
  const parts = token.trim().split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !/^[A-Za-z0-9_-]*$/.test(parts[2])) throw new Error("A compact JWT must contain three valid segments.");
  let header, payload;
  try { header = JSON.parse(decodeBase64Url(parts[0])); }
  catch (error) { throw new Error("Header: " + error.message); }
  try { payload = JSON.parse(decodeBase64Url(parts[1])); }
  catch (error) { throw new Error("Payload: " + error.message); }
  if (!header || Array.isArray(header) || typeof header !== "object") throw new Error("JWT header must be a JSON object.");
  if (!payload || Array.isArray(payload) || typeof payload !== "object") throw new Error("JWT payload must be a JSON object.");
  return { header, payload, signaturePresent: parts[2].length > 0 };
}

export function inspectTimeClaims(payload, nowSeconds = Date.now() / 1000) {
  const claims = [];
  for (const key of ["iat", "nbf", "exp"]) {
    if (payload[key] === undefined) continue;
    const value = payload[key];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      claims.push({ key, value, valid: false, message: "Expected a numeric NumericDate." });
      continue;
    }
    const date = new Date(value * 1000);
    const status = key === "exp" ? (value <= nowSeconds ? "expired" : "not expired")
      : key === "nbf" ? (value > nowSeconds ? "not active yet" : "active by nbf")
      : "issued time";
    claims.push({ key, value, valid: Number.isFinite(date.getTime()), date: Number.isFinite(date.getTime()) ? date.toISOString() : null, status });
  }
  return claims;
}
