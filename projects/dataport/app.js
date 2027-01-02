function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false, closedQuote = false;
  const source = String(text ?? "");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') { cell += '"'; index += 1; }
      else if (char === '"') { quoted = false; closedQuote = true; }
      else cell += char;
    } else if (closedQuote && char !== "," && char !== "\n" && char !== "\r") throw new Error("Unexpected text after a quoted field.");
    else if (char === '"' && cell === "") quoted = true;
    else if (char === '"') throw new Error("Unexpected quote in an unquoted field.");
    else if (char === ",") { row.push(cell); cell = ""; closedQuote = false; }
    else if (char === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; closedQuote = false; }
    else cell += char;
  }
  if (quoted) throw new Error("Unclosed quoted field.");
  row.push(cell.replace(/\r$/, ""));
  if (row.length > 1 || row[0] !== "") rows.push(row);
  if (!rows.length) return [];
  const headers = rows.shift();
  if (new Set(headers).size !== headers.length) throw new Error("Duplicate column names are not supported.");
  return rows.map((values, index) => {
    if (values.length !== headers.length) throw new Error(`Row ${index + 2} has ${values.length} fields; expected ${headers.length}.`);
    return Object.fromEntries(headers.map((header, column) => [header, values[column]]));
  });
}

function toCsv(records) {
  if (!Array.isArray(records) || records.some(value => !value || typeof value !== "object" || Array.isArray(value))) {
    throw new Error("Expected an array of JSON objects.");
  }
  const headers = [...new Set(records.flatMap(Object.keys))];
  const quote = value => {
    const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  return [headers.map(quote).join(","), ...records.map(record => headers.map(header => quote(Object.hasOwn(record, header) ? record[header] : null)).join(","))].join("\r\n");
}

function convertData(mode, input) {
  if (mode === "csv-json") return JSON.stringify(parseCsv(input), null, 2);
  if (mode === "json-csv") return toCsv(JSON.parse(input));
  throw new Error("Unknown conversion direction.");
}

if (typeof module !== "undefined" && module.exports) module.exports = { parseCsv, toCsv, convertData };

if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  let result = "";
  let resultMode = "csv-json";
  const convert = () => {
    const mode = $("mode").value;
    try {
      result = convertData(mode, $("input").value);
      resultMode = mode;
      $("output").textContent = result;
      $("download").disabled = false;
      $("status").textContent = "Conversion ready. Review the result before downloading.";
    } catch (error) {
      result = "";
      $("output").textContent = "Conversion error: " + error.message;
      $("download").disabled = true;
      $("status").textContent = "Check the format and try again.";
    }
  };
  const syncRoute = () => {
    const csvToJson = $("mode").value === "csv-json";
    $("fromFormat").textContent = csvToJson ? "CSV" : "JSON";
    $("toFormat").textContent = csvToJson ? "JSON" : "CSV";
    $("route")?.setAttribute("aria-label", `Convert from ${csvToJson ? "CSV" : "JSON"} to ${csvToJson ? "JSON" : "CSV"}`);
  };
  $("mode").addEventListener("change", () => {
    syncRoute(); result = ""; $("output").textContent = "Converted result appears here.";
    $("download").disabled = true; $("status").textContent = "Direction changed. Convert again to create a fresh result.";
  });
  $("input").addEventListener("input", () => {
    result = ""; $("output").textContent = "Convert the edited source to see a fresh result.";
    $("download").disabled = true; $("status").textContent = "Source changed. Convert again before downloading.";
  });
  $("convert").addEventListener("click", convert);
  $("sample").addEventListener("click", () => {
    $("mode").value = "csv-json"; syncRoute(); $("input").value = 'name,notes\nKaram,"Developer, student"\nAda,"Uses ""quotes"""'; convert();
  });
  $("download").addEventListener("click", () => {
    if (!result) return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([result], { type: "text/plain;charset=utf-8" }));
    link.href = url;
    link.download = resultMode === "csv-json" ? "data.json" : "data.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  syncRoute();
}
