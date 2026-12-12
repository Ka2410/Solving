import test from "node:test";
import assert from "node:assert/strict";
import { parseDelimited, toMarkdownTable } from "../table.js";

test("parses basic CSV and CRLF rows", () => {
  assert.deepEqual(parseDelimited("name,age\r\nAda,36\r\nLin,28\r\n"), [["name","age"],["Ada","36"],["Lin","28"]]);
});
test("supports quoted delimiters, escaped quotes and embedded newlines", () => {
  assert.deepEqual(parseDelimited('name,note\nAda,"likes, commas"\nLin,"said ""hello"""'), [["name","note"],["Ada","likes, commas"],["Lin",'said "hello"']]);
  assert.deepEqual(parseDelimited('name,note\nAda,"line one\nline two"'), [["name","note"],["Ada","line one\nline two"]]);
});
test("parses TSV and empty input", () => {
  assert.deepEqual(parseDelimited("a\tb\n1\t2", "\t"), [["a","b"],["1","2"]]);
  assert.deepEqual(parseDelimited(""), []);
});
test("rejects invalid delimiters, input types and unclosed quotes", () => {
  assert.throws(() => parseDelimited("a;b", ";"));
  assert.throws(() => parseDelimited(null), TypeError);
  assert.throws(() => parseDelimited('a,"unfinished'));
});
test("builds Markdown with a header and padded uneven rows", () => {
  assert.equal(toMarkdownTable([["Name","City"],["Ada","London"],["Lin"]]), "| Name | City |\n| --- | --- |\n| Ada | London |\n| Lin |  |");
});
test("can generate automatic headers when first row is data", () => {
  assert.equal(toMarkdownTable([["Ada","36"],["Lin","28"]], { firstRowHeader: false }), "| Column 1 | Column 2 |\n| --- | --- |\n| Ada | 36 |\n| Lin | 28 |");
});
test("escapes pipes, backslashes, HTML brackets and line breaks", () => {
  assert.equal(toMarkdownTable([["value"],["a|b\\c<d>\ne"]]), "| value |\n| --- |\n| a\\|b\\\\c&lt;d&gt; e |");
});
test("returns an empty string for no rows and rejects malformed structures", () => {
  assert.equal(toMarkdownTable([]), "");
  assert.throws(() => toMarkdownTable("not rows"), TypeError);
});
