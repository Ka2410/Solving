import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectVcards, exportCards } from '../core.js';
const card = (name, uid = '', version = '4.0') => `BEGIN:VCARD\nVERSION:${version}\nFN:${name}\n${uid ? `UID:${uid}\n` : ''}END:VCARD`;

test('reads multiple cards, BOM and CRLF without requiring UID', () => {
  const r = inspectVcards('\uFEFF' + [card('ليلى'), card('Omar', 'urn:uuid:123', '3.0')].join('\n').replaceAll('\n', '\r\n'));
  assert.equal(r.cards.length, 2); assert.deepEqual(r.cards.map(c => c.problems), [[], []]);
  assert.equal(r.cards[0].name, 'ليلى');
});
test('unfolds properties and respects quoted parameter separators', () => {
  const r = inspectVcards('BEGIN:VCARD\nVERSION:4.0\nFN:Le\n ila\nitem1.EMAIL;TYPE="x:y":a@example.test\nEND:VCARD');
  assert.equal(r.cards[0].name, 'Leila'); assert.deepEqual(r.cards[0].problems, []);
  assert.ok(exportCards(r.cards, [0]).includes('FN:Le\r\n ila'));
});
test('marks every duplicate UID and refuses their export', () => {
  const r = inspectVcards([card('A', 'same'), card('B', 'same'), card('C', 'other')].join('\n'));
  assert.ok(r.cards[0].problems.length); assert.ok(r.cards[1].problems.length);
  assert.throws(() => exportCards(r.cards, [0]));
  assert.ok(exportCards(r.cards, [2]).includes('FN:C'));
});
test('reports missing boundaries, unsupported versions and missing names', () => {
  const r = inspectVcards('outside\nEND:VCARD\nBEGIN:VCARD\nVERSION:2.1\nN:Test;;;;');
  assert.equal(r.notices.length, 2); assert.ok(r.cards[0].problems.length >= 3);
  assert.throws(() => exportCards(r.cards, [0]));
});
test('does not silently export legacy encodings or invalid selections', () => {
  const r = inspectVcards('BEGIN:VCARD\nVERSION:3.0\nFN;ENCODING=QUOTED-PRINTABLE:ABC\nEND:VCARD');
  assert.ok(r.cards[0].problems.length);
  assert.throws(() => exportCards(r.cards, [])); assert.throws(() => exportCards(r.cards, [99]));
});
test('separates nested cards and retains only selected originals', () => {
  const r = inspectVcards('BEGIN:VCARD\nVERSION:4.0\nFN:broken\n' + card('Good'));
  assert.ok(r.cards[0].problems.length); assert.deepEqual(r.cards[1].problems, []);
  const out = exportCards(r.cards, [1]); assert.ok(out.includes('FN:Good')); assert.ok(!out.includes('broken'));
});
test('rejects empty and oversized input', () => {
  assert.throws(() => inspectVcards('')); assert.throws(() => inspectVcards('x'.repeat(5 * 1024 * 1024 + 1)));
});

test('keeps outside-card notices with source line numbers and bounds their count', () => {
  const r = inspectVcards('outside\n'.repeat(120) + card('Good'));
  assert.equal(r.notices.length, 100); assert.equal(r.noticeCount, 120);
  assert.match(r.notices[0], /1/);
  assert.deepEqual(r.cards[0].problems, []);
});
