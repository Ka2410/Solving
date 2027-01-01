import test from 'node:test';
import assert from 'node:assert/strict';
import { makeOffer, monthlyValue, compareOffers, breakdown } from '../core.js';

test('builds offers and rejects negative or missing values', () => {
  const offer = makeOffer({ name: 'شركة أ', net: 10000, allowances: 1000, benefits: 500, commute: 300, bonusMonths: 2 });
  assert.equal(offer.name, 'شركة أ');
  assert.throws(() => makeOffer({ name: '', net: 1 }));
  assert.throws(() => makeOffer({ name: 'أ', net: -1 }));
  assert.throws(() => makeOffer({ name: 'أ', net: 'كثير' }));
  assert.throws(() => makeOffer({ name: 'أ', net: 1, bonusMonths: 13 }));
});

test('empty optional fields default to zero', () => {
  const offer = makeOffer({ name: 'ب', net: 5000 });
  assert.equal(offer.allowances, 0);
  assert.equal(offer.bonusMonths, 0);
  assert.equal(monthlyValue(offer), 5000);
});

test('monthly value combines salary, benefits, commute and bonus share', () => {
  const offer = makeOffer({ name: 'أ', net: 10000, allowances: 1000, benefits: 500, commute: 300, bonusMonths: 2 });
  const value = monthlyValue(offer);
  assert.equal(Math.round(value * 100) / 100, 12866.67);
});

test('comparison names the winner and the percentage gap', () => {
  const a = makeOffer({ name: 'أ', net: 10000, allowances: 1000, benefits: 500, commute: 300, bonusMonths: 2 });
  const b = makeOffer({ name: 'ب', net: 12000 });
  const result = compareOffers(a, b);
  assert.equal(result.winner, 'أ');
  assert.equal(result.diff, 866.67);
  assert.ok(result.verdict.includes('أ'));
});

test('equal offers produce a tie, not a fake winner', () => {
  const a = makeOffer({ name: 'أ', net: 7000 });
  const b = makeOffer({ name: 'ب', net: 7000 });
  const result = compareOffers(a, b);
  assert.equal(result.winner, null);
  assert.ok(result.verdict.includes('متكافئان'));
});

test('breakdown explains every component including the commute deduction', () => {
  const offer = makeOffer({ name: 'أ', net: 6000, allowances: 500, benefits: 200, commute: 400, bonusMonths: 1 });
  const parts = breakdown(offer);
  assert.equal(parts.length, 5);
  assert.equal(parts[3].value, -400);
  assert.equal(parts[4].value, 500);
});