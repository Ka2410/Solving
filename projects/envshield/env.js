const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const SENSITIVE_NAME = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE_KEY|API_KEY|ACCESS_KEY|AUTH_KEY|CREDENTIAL|DATABASE_URL|DB_URL|REDIS_URL|SMTP_URL)/i;

function stripQuotes(value) {
  if (value.length >= 2 && ((value[0] === '"' && value.at(-1) === '"') || (value[0] === "'" && value.at(-1) === "'"))) return value.slice(1, -1);
  return value;
}
function looksLikeSecret(value) {
  const plain = stripQuotes(value.trim());
  if (!plain) return false;
  return /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(plain) ||
    /\bgh[pousr]_[A-Za-z0-9]{20,}\b/.test(plain) ||
    /\bsk_(?:live|test)_[A-Za-z0-9]{12,}\b/.test(plain) ||
    /^eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./.test(plain);
}

export function analyzeEnv(source) {
  if (typeof source !== "string") throw new TypeError("Environment content must be text.");
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const seen = new Map();
  const issues = [];
  const output = [];
  let redacted = 0;
  let variables = 0;
  lines.forEach((original, index) => {
    const lineNumber = index + 1;
    const trimmed = original.trim();
    if (!trimmed || trimmed.startsWith("#")) { output.push(original); return; }
    const match = trimmed.match(/^(?:export\s+)?([^=\s]+)\s*=(.*)$/);
    if (!match) {
      issues.push({ line: lineNumber, type: "malformed", message: "Line is not a KEY=value assignment." });
      output.push("# REVIEW: malformed line omitted");
      return;
    }
    const key = match[1];
    const value = match[2].trim();
    variables++;
    if (!KEY_PATTERN.test(key)) issues.push({ line: lineNumber, type: "invalid-key", key, message: "Variable name is not a valid identifier." });
    if (seen.has(key)) issues.push({ line: lineNumber, type: "duplicate", key, message: "Variable is defined more than once (first seen on line " + seen.get(key) + ")." });
    else seen.set(key, lineNumber);
    const sensitive = SENSITIVE_NAME.test(key) || looksLikeSecret(value);
    if (sensitive && value) redacted++;
    const safeValue = sensitive ? "" : value;
    output.push(key + "=" + safeValue);
    if (sensitive && value) issues.push({ line: lineNumber, type: "redacted", key, message: "Value removed from example because it may be sensitive." });
  });
  return { example: output.join("\n"), issues, variables, redacted, duplicates: issues.filter(x => x.type === "duplicate").length };
}
