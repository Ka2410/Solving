import test from 'node:test';
import assert from 'node:assert/strict';
import { DOC_TYPES, makeDocument, daysLeft, statusFor, statusLabel, sortDocuments, summarize, exportDocuments, importDocuments } from '../core.js';

const TODAY = Date.UTC(2027, 0, 1);

test('creates documents from valid input and rejects bad input', () => {
  const doc = makeDocument({ type: 'جواز سفر', holder: 'أمين', expiry: '2027-06-01', lead: 60 });
  assert.equal(doc.type, 'جواز سفر');
  assert.equal(doc.expiry, Date.UTC(2027, 5, 1));
  assert.throws(() => makeDocument({ type: 'غير معروف', holder: 'أمين', expiry: '2027-06-01', lead: 60 }));
  assert.throws(() => makeDocument({ type: 'جواز سفر', holder: '', expiry: '2027-06-01', lead: 60 }));
  assert.throws(() => makeDocument({ type: 'جواز سفر', holder: 'أمين', expiry: '2027-02-30', lead: 60 }));
  assert.throws(() => makeDocument({ type: 'جواز سفر', holder: 'أمين', expiry: '2027-06-01', lead: 400 }));
});

test('classifies expired, soon and valid states with day boundaries', () => {
  const expired = makeDocument({ type: 'جواز سفر', holder: 'أ', expiry: '2026-12-31', lead: 60 });
  const today = makeDocument({ type: 'جواز سفر', holder: 'ب', expiry: '2027-01-01', lead: 60 });
  const soon = makeDocument({ type: 'جواز سفر', holder: 'ج', expiry: '2027-02-15', lead: 60 });
  const valid = makeDocument({ type: 'جواز سفر', holder: 'د', expiry: '2027-06-01', lead: 60 });
  assert.equal(statusFor(expired, TODAY), 'expired');
  assert.equal(statusFor(today, TODAY), 'soon');
  assert.equal(daysLeft(today, TODAY), 0);
  assert.equal(statusFor(soon, TODAY), 'soon');
  assert.equal(statusFor(valid, TODAY), 'valid');
  assert.ok(statusLabel('expired', -1).includes('منتهٍ'));
  assert.ok(statusLabel('soon', 0).includes('اليوم'));
});

test('sorts expired first then by expiry', () => {
  const a = makeDocument({ type: 'تأمين', holder: 'أ', expiry: '2027-09-01', lead: 30 });
  const b = makeDocument({ type: 'جواز سفر', holder: 'ب', expiry: '2026-11-01', lead: 30 });
  const c = makeDocument({ type: 'رخصة قيادة', holder: 'ج', expiry: '2027-01-31', lead: 30 });
  const sorted = sortDocuments([a, b, c], TODAY);
  assert.deepEqual(sorted.map(d => d.holder), ['ب', 'ج', 'أ']);
});

test('summarizes counts per state', () => {
  const a = makeDocument({ type: 'تأمين', holder: 'أ', expiry: '2027-09-01', lead: 30 });
  const b = makeDocument({ type: 'جواز سفر', holder: 'ب', expiry: '2026-11-01', lead: 30 });
  const c = makeDocument({ type: 'رخصة قيادة', holder: 'ج', expiry: '2027-01-31', lead: 30 });
  assert.deepEqual(summarize([a, b, c], TODAY), { valid: 1, soon: 1, expired: 1 });
});

test('export and import round-trip', () => {
  const docs = [makeDocument({ type: 'جواز سفر', holder: 'أمين', expiry: '2027-06-01', lead: 60 })];
  const text = exportDocuments(docs);
  const back = importDocuments(text);
  assert.equal(back.length, 1);
  assert.equal(back[0].holder, 'أمين');
  assert.equal(back[0].expiry, docs[0].expiry);
});

test('import rejects malformed files', () => {
  assert.throws(() => importDocuments('not json'));
  assert.throws(() => importDocuments('{"version":1}'));
  assert.throws(() => importDocuments('{"documents":[{"type":"x","holder":"y","expiry":"2027-06-01","lead":60}]}'));
});

test('doc type list covers common family documents', () => {
  assert.ok(DOC_TYPES.includes('جواز سفر'));
  assert.ok(DOC_TYPES.includes('أخرى'));
});