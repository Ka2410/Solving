export const TYPES = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"];

export function buildCommitMessage(input) {
  const type = String(input.type || "").trim();
  const scope = String(input.scope || "").trim();
  const subject = String(input.subject || "").trim();
  const body = String(input.body || "").trim();
  const issue = String(input.issue || "").trim();
  const breaking = Boolean(input.breaking);
  const breakingNote = String(input.breakingNote || "").trim();
  const errors = [];
  if (!TYPES.includes(type)) errors.push("Choose a supported commit type.");
  if (scope && !/^[a-z0-9][a-z0-9._/-]*$/.test(scope)) errors.push("Scope must use lowercase letters, numbers, dots, underscores, slashes, or hyphens.");
  if (!subject) errors.push("Subject is required.");
  if (subject.includes("\n") || subject.includes("\r")) errors.push("Subject must be a single line.");
  if (subject.length > 72) errors.push("Subject must be 72 characters or fewer.");
  if (subject.endsWith(".")) errors.push("Subject should not end with a period.");
  if (breaking && !breakingNote) errors.push("Add a breaking-change explanation.");
  if (issue && !/^(Closes|Fixes|Resolves) #[0-9]+$/i.test(issue)) errors.push("Use an issue reference such as Closes #42.");
  if (errors.length) return { valid: false, errors, message: "" };
  const header = type + (scope ? "(" + scope + ")" : "") + (breaking ? "!" : "") + ": " + subject;
  const sections = [header];
  if (body) sections.push(body);
  if (breaking) sections.push("BREAKING CHANGE: " + breakingNote);
  if (issue) sections.push(issue);
  return { valid: true, errors: [], message: sections.join("\n\n") };
}
