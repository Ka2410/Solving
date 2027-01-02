const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../core.js");
test("parses quoted delimiters, escaped quotes and multiline cells", () => {
 const p = core.parseCSV('name,note\r\nA,"one, two"\r\nB,"say ""hi""\nagain"');
 assert.deepEqual(p.rows, [["name","note"],["A","one, two"],["B",'say "hi"\nagain']]);
});
test("detects semicolon and tab delimiters", () => {
 assert.equal(core.parseCSV("a;b\n1;2").delimiter, ";");
 assert.equal(core.parseCSV("a\tb\n1\t2").delimiter, "\t");
});
test("rejects malformed quoting", () => {
 assert.throws(() => core.parseCSV('a,"broken'), /Unclosed/);
 assert.throws(() => core.parseCSV('"x"oops,y'), /Unexpected/);
});

test("rejects quotes inside unquoted fields", () => {
 assert.throws(() => core.parseCSV('name,value\nA,ab"cd'), /Unexpected quote/);
 assert.deepEqual(core.parseCSV('name,value\nA,"ab""cd"').rows[1], ["A", 'ab"cd']);
});
test("finds formula prefixes after whitespace and full-width variants", () => {
 assert.equal(core.inspectCell(" =1+1").kind, "formula-prefix");
 assert.equal(core.inspectCell("＝1+1").kind, "unicode-formula-prefix");
 assert.equal(core.inspectCell("\t=1+1").prefix, "=");
});
test("does not flag ordinary text or negative numeric values", () => {
 assert.equal(core.inspectCell("hello"), null);
 assert.equal(core.inspectCell("-125.50"), null);
 assert.equal(core.inspectCell("plain - text"), null);
});
test("reports accurate cell coordinates without mutating input", () => {
 const rows = [["id","note"],["1","ok"],["2","=1+1"]];
 const f = core.analyze(rows);
 assert.equal(f.length, 1); assert.equal(f[0].cell, "B3"); assert.equal(rows[2][1], "=1+1");
});
test("exports all fields quoted and applies mitigation only to findings", () => {
 const rows = [["name","note"],["A","=1+1"],["B","ordinary"]];
 assert.match(core.exportSafe(rows,"excel-tab"), /"\t=1\+1"/);
 assert.match(core.exportSafe(rows,"excel-tab"), /"ordinary"/);
 assert.match(core.exportSafe(rows,"apostrophe"), /"'=1\+1"/);
});
test("quotes embedded separators and quotes", () => {
 const out = core.exportSafe([["x", '=1+1";=2+2']], "apostrophe");
 assert.match(out, /""/);
 assert.equal(core.parseCSV(out).rows[0][1], "'=1+1\";=2+2");
});
test("supports column labels beyond Z and rejects unknown profiles", () => {
 assert.equal(core.columnLabel(25),"Z"); assert.equal(core.columnLabel(26),"AA"); assert.equal(core.columnLabel(701),"ZZ");
 assert.throws(() => core.exportSafe([["x"]],"unknown"), /supported/);
});

test("delimiter detection ignores punctuation inside multiline quoted fields", () => {
  const csv = 'a;b\n1;"one, two, three\nmore, commas, here"\n2;ok';
  assert.equal(core.detectDelimiter(csv), ";");
  assert.equal(core.parseCSV(csv).rows[1][1], "one, two, three\nmore, commas, here");
});
