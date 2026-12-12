const test = require("node:test");
const assert = require("node:assert/strict");
const { records, sources, search } = require("../data.js");

test("every record has bilingual copy and a source", () => {
  assert.ok(records.length >= 8);
  for (const record of records) {
    assert.ok(record.en.meaning && record.en.note, `${record.id} English copy`);
    assert.ok(record.ar.meaning && record.ar.note, `${record.id} Arabic copy`);
    assert.match(sources[record.source].url, /^https:\/\//);
  }
});

test("search is limited to the selected region and matches Arabic phrases", () => {
  assert.ok(search("eg", "تاريخ الإنتاج").some((row) => row.id === "eg-production"));
  assert.ok(search("eg", "تاريخ الإنتاج").every((row) => row.region === "eg"));
  assert.ok(search("uk", "best before").every((row) => row.region === "uk"));
  assert.equal(search("eg", "use by").some((row) => row.id === "uk-use-by"), false);
});

test("US use-by result preserves uncertainty and infant formula exception", () => {
  const record = search("us", "use by").find((row) => row.id === "us-use-by");
  assert.match(record.en.meaning, /not uniform/i);
  assert.match(record.en.note, /Infant formula is a special case/i);
  assert.match(record.ar.note, /حليب الأطفال/);
});

