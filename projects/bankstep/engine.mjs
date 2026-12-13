const clean = (value, max = 500) => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const validDate = value => !value || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value);

export function buildBankTimeline(input) {
  const data = {
    complaintDate: clean(input.complaintDate, 10),
    reference: clean(input.reference, 80),
    responseDate: clean(input.responseDate, 10),
    status: clean(input.status, 120),
    nextAction: clean(input.nextAction, 240),
    notes: clean(input.notes, 600),
  };
  if (!validDate(data.complaintDate) || !validDate(data.responseDate)) throw new TypeError("Enter valid calendar dates.");
  if (data.responseDate && data.complaintDate && data.responseDate < data.complaintDate) throw new RangeError("Response date cannot be before the bank complaint date.");
  if (!data.complaintDate && !data.reference && !data.status && !data.nextAction && !data.notes) throw new TypeError("Add at least one timeline detail.");
  const lines = ["Bank complaint timeline — personal notes", "", `First reported to bank: ${data.complaintDate || "Not recorded"}`, `Bank reference: ${data.reference || "Not recorded"}`, `Bank response date: ${data.responseDate || "No response recorded"}`, `Status / response: ${data.status || "Not recorded"}`, `My next action: ${data.nextAction || "Not recorded"}`, `Notes: ${data.notes || "None"}`, "", "Official process reminder", "The Central Bank of Egypt says to complain to the bank first. Check the current CBE process and your bank's response before deciding what to do. This note is not a deadline calculation or legal advice."];
  return lines.join("\n");
}

export { clean as sanitizeBankText };
