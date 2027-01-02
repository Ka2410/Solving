import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectNames, reportNames } from '../core.js';
test('finds normalized and case-insensitive collisions in the same directory', () => {
  const r = inspectNames(['a/café.txt','a/cafe\u0301.TXT','b/café.txt']);
  assert.ok(r[0].warnings.some(w => w.includes('تطابق'))); assert.ok(r[1].warnings.length); assert.equal(r[2].warnings.length,0);
});
test('flags Windows names and temporary shadows', () => {
  const r = inspectNames(['CON.txt','folder/a.txt','folder/a.txt.tmp','name.']);
  assert.ok(r[0].warnings.length); assert.ok(r[1].warnings.some(w => w.includes('.tmp'))); assert.ok(r[3].warnings.length);
  assert.match(reportNames(r),/CON.txt/);
});
test('rejects absolute and traversal paths', () => {
  for (const p of ['/x','C:\\x','../x','a//b','a/./b']) assert.throws(() => inspectNames([p]));
  assert.throws(() => inspectNames(Array(5001).fill('x')));
});
test('normalizes separators and scopes warnings to matching directories', () => {
  const r = inspectNames(['one\\x','one/x','two/x']); assert.ok(r[0].warnings.length); assert.equal(r[2].warnings.length,0);
});

test('flags directory spellings even when filenames differ', () => {
  const r = inspectNames(['Photos/a.jpg','photos/b.jpg','other/c.jpg']);
  assert.ok(r[0].warnings.some(w => w.includes('مجلد')));
  assert.ok(r[1].warnings.some(w => w.includes('مجلد')));
  assert.equal(r[2].warnings.length,0);
});

test('flags hidden direction controls in file names', () => {
  const [r] = inspectNames(['invoice\u202Etxt.pdf']);
  assert.ok(r.warnings.some(w => w.includes('اتجاه')));
});
