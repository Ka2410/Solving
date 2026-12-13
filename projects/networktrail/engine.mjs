const clean = (value, max = 500) => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const validDate = value => !value || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value);

export function prepareNetworkCase(input) {
  const data = {
    provider: clean(input.provider, 70),
    service: clean(input.service, 70),
    issueDate: clean(input.issueDate, 10),
    complaintDate: clean(input.complaintDate, 10),
    reference: clean(input.reference, 90),
    issue: clean(input.issue, 400),
    lastContact: clean(input.lastContact, 300),
    request: clean(input.request, 220),
    hasContacted: input.hasContacted === true || input.hasContacted === "on",
  };
  if (!validDate(data.issueDate) || !validDate(data.complaintDate)) throw new TypeError("Enter valid calendar dates.");
  if (data.complaintDate && data.issueDate && data.complaintDate < data.issueDate) throw new RangeError("Provider complaint date cannot be before the issue began.");
  const missing = [];
  if (!data.hasContacted) missing.push("First contact the service provider and check its current complaints process.");
  if (!data.provider) missing.push("Add the provider name.");
  if (!data.issue) missing.push("Describe the issue in one or two factual sentences.");
  if (!data.complaintDate) missing.push("Record when you first reported it to the provider.");
  if (!data.reference) missing.push("Add the provider reference if one was supplied.");
  if (!data.request) missing.push("Write what practical resolution you are asking the provider for.");
  const lines = ["Telecom service complaint — personal preparation notes", "", `Provider: ${data.provider || "Not recorded"}`, `Service: ${data.service || "Not recorded"}`, `Issue began: ${data.issueDate || "Not recorded"}`, `First reported to provider: ${data.complaintDate || "Not recorded"}`, `Provider reference: ${data.reference || "Not recorded"}`, `Issue (facts only): ${data.issue || "Not recorded"}`, `Last follow-up: ${data.lastContact || "Not recorded"}`, `Requested resolution: ${data.request || "Not recorded"}`, "", "Before you escalate", ...(missing.length ? missing.map(item => `- ${item}`) : ["- Your notes include the basic details entered here; confirm the latest NTRA process directly."]), "", "This document is your own summary. It is not a regulator filing, legal assessment, or guarantee of resolution."];
  return { text: lines.join("\n"), missing, ready: missing.length === 0 };
}

export { clean as sanitizeNetworkText };
