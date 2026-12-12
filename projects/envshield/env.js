const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const SENSITIVE_NAME = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE_KEY|API_KEY|APIKEY|ACCESS_KEY|AUTH_KEY|CREDENTIAL|DATABASE_URL|DB_URL|REDIS_URL|SMTP_URL|WEBHOOK|CONNECTION_STRING|(?:^|_)(?:KEY|PASS|PWD|DSN|SALT)(?:$|_))/i;
const SECRET_VALUES = [
  /-----BEGIN [A-Z ]*PRIVATE KEY/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{12,}/,
  /\bsk-[A-Za-z0-9_-]{16,}/,
  /\bwhsec_[A-Za-z0-9]{16,}/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\bAIza[A-Za-z0-9_-]{20,}/,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  /\bglpat-[A-Za-z0-9_-]{20,}/,
  /\bnpm_[A-Za-z0-9]{20,}/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./,
  /[a-z][a-z0-9+.-]*:\/\/[^\s/:@]*:[^\s/@]+@/i,
  /[?&](?:api_?key|token|password|secret|access_token)=[^&\s]+/i,
];
const PEM_BEGIN = /-----BEGIN [A-Z ]*-----/;
const PEM_END = /-----END [A-Z ]*-----/;

function looksLikeSecret(value) {
  return SECRET_VALUES.some(pattern => pattern.test(value));
}

/** True when a quoted value does not close on its first line. */
function closesQuote(text, quote) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\" && quote === '"') i++;
    else if (text[i] === quote) return true;
  }
  return false;
}

function riskyComment(comment) {
  if (looksLikeSecret(comment)) return true;
  const assignment = comment.match(/([A-Za-z_][A-Za-z0-9_]*)\s*[=:]\s*\S/);
  return Boolean(assignment && SENSITIVE_NAME.test(assignment[1]));
}

export function analyzeEnv(source) {
  if (typeof source !== "string") throw new TypeError("Environment content must be text.");
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const seen = new Map();
  const issues = [];
  const output = [];
  let redacted = 0;
  let variables = 0;
  let index = 0;

  // Moves past a block and reports whether its end marker was found.
  const skipUntil = test => {
    while (++index < lines.length) if (test(lines[index])) return true;
    return false;
  };
  const omit = (line, type, message) => {
    issues.push({ line, type, message });
    output.push("# REVIEW: " + type + " line omitted");
  };

  for (; index < lines.length; index++) {
    const original = lines[index];
    const lineNumber = index + 1;
    const trimmed = original.trim();
    const match = trimmed.match(/^(?:export\s+)?([^=\s#]+)\s*=(.*)$/);

    if (!match && PEM_BEGIN.test(trimmed)) {
      omit(lineNumber, "private-block", "A certificate or key block was removed.");
      if (!PEM_END.test(trimmed)) skipUntil(line => PEM_END.test(line));
      continue;
    }
    if (!trimmed) { output.push(original); continue; }
    if (trimmed.startsWith("#")) {
      if (riskyComment(trimmed)) omit(lineNumber, "comment", "Comment removed because it may contain a secret.");
      else output.push(original);
      continue;
    }
    if (!match || !KEY_PATTERN.test(match[1]) && !/^[A-Za-z_][A-Za-z0-9_.-]{0,63}$/.test(match[1])) {
      omit(lineNumber, "malformed", "Line is not a KEY=value assignment.");
      continue;
    }

    const key = match[1];
    const value = match[2].trim();
    variables++;
    if (seen.has(key)) issues.push({ line: lineNumber, type: "duplicate", key, message: "Variable is defined more than once (first seen on line " + seen.get(key) + ")." });
    else seen.set(key, lineNumber);

    let multiline = false;
    const quote = /^["'`]/.test(value) ? value[0] : "";
    if (quote && !closesQuote(value.slice(1), quote)) {
      multiline = true;
      if (!skipUntil(line => closesQuote(line, quote))) {
        issues.push({ line: lineNumber, type: "malformed", key, message: "Quoted value never closes; the rest of the file was removed." });
      }
    } else if (PEM_BEGIN.test(value) && !PEM_END.test(value)) {
      multiline = true;
      skipUntil(line => PEM_END.test(line));
    }

    if (!KEY_PATTERN.test(key)) {
      issues.push({ line: lineNumber, type: "invalid-key", key, message: "Variable name is not a valid identifier; line omitted." });
      output.push("# REVIEW: invalid-key line omitted");
      continue;
    }
    const sensitive = multiline || SENSITIVE_NAME.test(key) || looksLikeSecret(value);
    const hasValue = multiline || (value !== "" && value !== '""' && value !== "''");
    if (sensitive && hasValue) {
      redacted++;
      issues.push({ line: lineNumber, type: "redacted", key, message: "Value removed from example because it may be sensitive." });
    }
    output.push(key + "=" + (sensitive ? "" : value));
  }
  return { example: output.join("\n"), issues, variables, redacted, duplicates: issues.filter(x => x.type === "duplicate").length };
}
