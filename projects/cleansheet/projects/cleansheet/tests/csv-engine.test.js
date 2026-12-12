import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, detectDelimiter, profileData, trimWhitespace, removeEmptyRows, removeExactDuplicates, serializeCSV } from '../src/csv-engine.js';

test('parses quoted delimiters, escaped quotes and embedded newlines', () => {
  const parsed = parseCSV('id,note\r\n001,"hello, world"\r\n002,"say ""hi"""\r\n003,"two\nlines"');
  assert.deepEqual(parsed.headers, ['id', 'note']);
  assert.deepEqual(parsed.rows, [['001', 'hello, world'], ['002', 'say "hi"'], ['003', 'two\nlines']]);
});
test('detects semicolon and tab delimiters', () => {
  assert.equal(detectDelimiter('a;b\n1;2\n3;4'), ';');
  assert.equal(detectDelimiter('a\tb\n1\t2'), '\t');
});
test('handles BOM, CRLF, duplicate headers and uneven row widths', () => {
  const parsed = parseCSV('\uFEFFname,name\r\nAda\r\nLin,extra,value');
  assert.deepEqual(parsed.headers, ['name', 'name (2)', 'Column 3']);
  assert.deepEqual(parsed.rows, [['Ada', '', ''], ['Lin', 'extra', 'value']]);
});
test('rejects unclosed and malformed quoted fields', () => {
  assert.throws(() => parseCSV('a,b\n1,"oops'), /unclosed quoted field/i);
  assert.throws(() => parseCSV('a,b\n"x"z,y'), /unexpected character/i);
});
test('profiles missing cells and exact duplicates', () => {
  const result = profileData(['a', 'b'], [['1', ''], ['1', ''], ['2', '3']]);
  assert.equal(result.rowCount, 3); assert.equal(result.columnCount, 2);
  assert.equal(result.emptyCells, 2); assert.equal(result.duplicateCount, 1);
  assert.equal(result.score, 56);
});
test('trims normal, non-breaking and zero-width whitespace', () => {
  const result = trimWhitespace(['a'], [['  value  '], ['x\u00A0'], ['\u200Bhidden']]);
  assert.deepEqual(result.rows, [['value'], ['x'], ['hidden']]); assert.equal(result.changed, 3);
});
test('removes only completely empty rows', () => {
  const result = removeEmptyRows([['', ' '], ['0', ''], ['', 'x']]);
  assert.deepEqual(result.rows, [['0', ''], ['', 'x']]); assert.equal(result.removed, 1);
});
test('removes exact duplicates and keeps the first row', () => {
  const result = removeExactDuplicates([['a', '1'], ['b', '2'], ['a', '1']]);
  assert.deepEqual(result.rows, [['a', '1'], ['b', '2']]); assert.equal(result.removed, 1);
});
test('serializes and round-trips commas, quotes, newlines and spaces', () => {
  const csv = serializeCSV(['id', 'note'], [['001', 'a, b'], ['002', 'say "hi"'], ['003', ' two ']]);
  assert.equal(csv, 'id,note\r\n001,"a, b"\r\n002,"say ""hi"""\r\n003," two "');
  assert.deepEqual(parseCSV(csv).rows, [['001', 'a, b'], ['002', 'say "hi"'], ['003', ' two ']]);
});