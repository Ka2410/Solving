import test from 'node:test';
import assert from 'node:assert/strict';
import { targetLux, validateInputs, requiredLumens, ledWatts, compareTypes, plan } from '../core.js';

test('targetLux maps rooms and rejects unknown', () => {
  assert.equal(targetLux('living').lux, 150);
  assert.equal(targetLux('counter').lux, 450);
  assert.equal(targetLux('zzz'), null);
});

test('validateInputs bounds area and utilization factor', () => {
  assert.ok(validateInputs(0, 0.65).length === 1);
  assert.ok(validateInputs(600, 0.65).length === 1);
  assert.ok(validateInputs(20, 2).length === 1);
  assert.deepEqual(validateInputs(20, 0.65), []);
  assert.deepEqual(validateInputs(20, ''), []);
});

test('requiredLumens math with default utilization', () => {
  const r = requiredLumens(150, 20, '');
  assert.equal(r.net, 3000);
  assert.equal(r.practical, 4615);
  assert.equal(requiredLumens(0, 20, ''), null);
  const u = requiredLumens(150, 20, 1);
  assert.equal(u.practical, 3000);
});

test('ledWatts rounds up and compareTypes lists all types', () => {
  assert.equal(ledWatts(4615, 90), 52);
  assert.equal(ledWatts(0), null);
  const c = compareTypes(4615);
  assert.equal(c.length, 4);
  assert.ok(c.find(x => x.type === 'متوهج تقليدي').watts === 385);
  assert.ok(c.find(x => x.type === 'LED').watts === 52);
});

test('plan end to end for a 20 m2 living room', () => {
  const p = plan('living', 20, '');
  assert.equal(p.errors.length, 0);
  assert.equal(p.lux, 150);
  assert.equal(p.practicalLumens, 4615);
  assert.equal(p.ledWatts, 52);
});

test('plan rejects bad room and bad area', () => {
  assert.ok(plan('zzz', 20, '').errors.length === 1);
  assert.ok(plan('living', 0, '').errors.length === 1);
});

test('rejects inherited room keys and areas below the stated minimum', () => {
  assert.equal(targetLux('__proto__'), null);
  assert.equal(targetLux('constructor'), null);
  assert.ok(plan('living', 0.01, '').errors.length);
  assert.equal(requiredLumens(150, 20, ' ').practical, 4615);
});
