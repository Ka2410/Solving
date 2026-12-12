function isSensitiveKey(key) {
  const normalized = String(key).replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
  return /(^|[_-])(token|secret|password|passwd|api[_-]?key|auth|session|signature|credential|access[_-]?key|refresh[_-]?key|code)([_-]|$)/i.test(normalized);
}

export function analyzeUrl(input) {
  if (typeof input !== "string" || !input.trim()) throw new TypeError("Enter a URL to inspect.");
  let url;
  try { url = new URL(input.trim()); }
  catch { throw new Error("Enter a complete URL, including https:// or http://."); }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Only HTTP and HTTPS URLs are supported.");
  const issues = [];
  if (url.protocol === "http:") issues.push({ type: "insecure", message: "This URL uses HTTP, so the connection is not encrypted by HTTPS." });
  const hasCredentials = Boolean(url.username || url.password);
  if (hasCredentials) {
    issues.push({ type: "credentials", message: "Username or password credentials were embedded in the URL and have been removed from the safe version." });
    url.username = "";
    url.password = "";
  }
  const counts = new Map();
  for (const [key] of url.searchParams) counts.set(key, (counts.get(key) || 0) + 1);
  const params = [...url.searchParams.entries()].map(([key, value], index) => {
    const sensitive = isSensitiveKey(key);
    return { key, value: sensitive ? "[REDACTED]" : value, sensitive, duplicate: counts.get(key) > 1, index };
  });
  const sensitiveKeys = new Set(params.filter(item => item.sensitive).map(item => item.key));
  for (const key of sensitiveKeys) {
    issues.push({ type: "sensitive-query", key, message: "A query parameter that may contain a secret was removed: " + key + "." });
    url.searchParams.delete(key);
  }
  let fragmentRedacted = false;
  if (url.hash.includes("=")) {
    const fragment = new URLSearchParams(url.hash.slice(1));
    for (const key of fragment.keys()) {
      if (isSensitiveKey(key)) { fragmentRedacted = true; break; }
    }
  }
  if (fragmentRedacted) {
    url.hash = "";
    issues.push({ type: "sensitive-fragment", message: "The URL fragment contained a parameter that may be sensitive and was removed." });
  }
  for (const [key, count] of counts) {
    if (count > 1) issues.push({ type: "duplicate", key, message: "Query parameter appears " + count + " times: " + key + "." });
  }
  return {
    protocol: url.protocol,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    hash: url.hash,
    params,
    issues,
    hasCredentials,
    safeUrl: url.toString()
  };
}
