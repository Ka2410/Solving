import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIngredient, niceQty, toMl, scaleIngredient, buildRecipe } from '../core.js';

test('parses quantity, unit and name in Arabic and Western digits', () => {
  const a = parseIngredient('3 أكواب دقيق');
  assert.equal(a.qty, 3);
  assert.equal(a.unit, 'كوب');
  assert.equal(a.name, 'دقيق');
  const b = parseIngredient('٣ ملاعق كبيرة سكر');
  assert.equal(b.qty, 3);
  assert.equal(b.unit, 'ملعقة كبيرة');
  assert.equal(b.name, 'سكر');
  const c = parseIngredient('2 بيضة مسلوقة');
  assert.equal(c.unit, '');
  assert.equal(c.name, 'بيضة مسلوقة');
});

test('quantities render as readable fractions', () => {
  assert.equal(niceQty(0.5), '½');
  assert.equal(niceQty(1.5), '1½');
  assert.equal(niceQty(2.25), '2¼');
  assert.equal(niceQty(2), '2');
  assert.throws(() => niceQty(-1));
});

test('volume units convert to millilitres', () => {
  assert.equal(toMl(2, 'كوب'), 480);
  assert.equal(toMl(3, 'ملعقة كبيرة'), 45);
  assert.equal(toMl(1, 'ملعقة صغيرة'), 5);
  assert.equal(toMl(100, 'غرام'), null);
});

test('scaling doubles, halves and rounds eggs to whole pieces', () => {
  const doubled = scaleIngredient(parseIngredient('1.5 كوب حليب'), 2);
  assert.equal(doubled.qtyText, '3');
  const eggs = scaleIngredient(parseIngredient('2 حبات بيض'), 1.5);
  assert.equal(eggs.qtyText, '3');
  assert.ok(eggs.note.includes('البيض'));
  const oddEggs = scaleIngredient(parseIngredient('1 حبة بيض'), 1.5);
  assert.equal(oddEggs.qtyText, '2');
});

test('buildRecipe scales a full list with factor and validation', () => {
  const r = buildRecipe(['2 أكواب دقيق', '1 كوب حليب', '2 حبات بيض'], 2, 3);
  assert.equal(r.factor, 1.5);
  assert.equal(r.items[0].scaledText, '3 كوب دقيق');
  assert.equal(r.items[1].scaledText, '1½ كوب حليب');
  assert.equal(r.items[2].scaledText, '3 حبة بيض');
  assert.ok(r.notes.length >= 2);
  assert.throws(() => buildRecipe(['1 كوب دقيق'], 0, 3));
  assert.throws(() => buildRecipe(['1 كوب دقيق'], 2, 2.5));
  assert.throws(() => buildRecipe(['   '], 2, 4));
});