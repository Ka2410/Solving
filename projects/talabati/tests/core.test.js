import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOrder, newOrder, setStage, summary, search, toCSV } from '../core.js';

test('newOrder defaults and validation', () => {
  const bad = newOrder(1, { customer: '', items: '', total: -3 }, '2027-01-02T10:00:00Z');
  assert.ok(bad.errors.length >= 3);
  const r = newOrder(1, { customer: ' سارة ', items: '2 فساتين', total: '600', channel: 'instagram', payment: 'cod' }, '2027-01-02T10:00:00Z');
  assert.equal(r.errors.length, 0);
  assert.equal(r.order.id, 'ORD-0001');
  assert.equal(r.order.customer, 'سارة');
  assert.equal(r.order.stage, 'new');
  assert.equal(r.order.payment, 'cod');
});

test('setStage accepts known stages and rejects others', () => {
  const o = { id: 'ORD-0001', stage: 'new' };
  assert.equal(setStage(o, 'shipped').stage, 'shipped');
  assert.throws(() => setStage(o, 'bogus'), /مرحلة غير معروفة/);
});

test('summary counts stages, revenue and overdue', () => {
  const orders = [
    { id: 'ORD-0001', total: 600, payment: 'paid', stage: 'delivered', createdAt: '2027-01-01T08:00:00Z' },
    { id: 'ORD-0002', total: 250, payment: 'cod', stage: 'confirmed', createdAt: '2027-01-01T08:00:00Z' },
    { id: 'ORD-0003', total: 100, payment: 'cod', stage: 'canceled', createdAt: '2027-01-01T08:00:00Z' },
    { id: 'ORD-0004', total: 90, payment: 'unpaid', stage: 'new', createdAt: '2027-01-01T08:00:00Z' },
  ];
  const s = summary(orders, '2027-01-03T09:00:00Z');
  assert.equal(s.counts.delivered, 1);
  assert.equal(s.revenuePaid, 600);
  assert.equal(s.cashExpected, 250);
  assert.deepEqual(s.overdueIds, ['ORD-0002', 'ORD-0004']);
});

test('isOverdue ignores delivered and canceled', () => {
  const s = summary([{ id: 'X', total: 5, payment: 'unpaid', stage: 'delivered', createdAt: '2026-01-01T00:00:00Z' }], '2027-01-03T09:00:00Z');
  assert.deepEqual(s.overdueIds, []);
});

test('search matches customer, items or id case-insensitively', () => {
  const orders = [
    { id: 'ORD-0001', customer: 'سارة', items: 'فساتين', total: 10, payment: 'unpaid', stage: 'new', createdAt: '2027-01-02T10:00:00Z' },
    { id: 'ORD-0002', customer: 'Ahmed', items: 'scarf', total: 5, payment: 'unpaid', stage: 'new', createdAt: '2027-01-02T10:00:00Z' },
  ];
  assert.equal(search(orders, 'سارة').length, 1);
  assert.equal(search(orders, 'ahmed').length, 1);
  assert.equal(search(orders, 'scarf').length, 1);
  assert.equal(search(orders, '').length, 2);
});

test('toCSV header and Arabic label mapping', () => {
  const csv = toCSV([{ id: 'ORD-0001', customer: 'سارة', items: 'قطعة، قطعتان', total: 600, channel: 'instagram', payment: 'cod', stage: 'confirmed', createdAt: '2027-01-02T10:00:00Z' }]);
  const lines = csv.split(String.fromCharCode(10));
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('الرقم,الزبون'));
  assert.ok(lines[1].includes('مؤكد'));
  assert.ok(lines[1].includes('دفع عند التسليم'));
  assert.ok(lines[1].includes('"قطعة، قطعتان"'));
});
