import test from 'node:test';
import assert from 'node:assert/strict';
import { quantity, planShopping, shoppingText } from '../core.js';
const r = (name,value,unit,kind='need') => ({name,value,unit,kind});
test('adds compatible quantities and subtracts stock exactly', () => {
  const [x] = planShopping([r('أرز','٠٫٥','kg'),r('أرز','300','g'),r('أرز','200','g','stock')]);
  assert.equal(x.buy,600000);
});
test('does not infer density or equate mass and volume', () => {
  assert.throws(() => planShopping([r('زيت','1','l'),r('زيت','1','kg')]), /غير متوافقة/);
});
test('stock never produces negative shopping and stock-only items are omitted', () => {
  const items = planShopping([r('ملح','10','g'),r('ملح','30','g','stock'),r('سكر','1','kg','stock')]);
  assert.equal(items.length,1); assert.equal(items[0].buy,0); assert.equal(shoppingText(items),'');
});
test('rejects invalid amounts, units and names', () => {
  for (const value of ['0','-1','1e3','1.0001','Infinity']) assert.throws(() => quantity(value,'g'));
  assert.throws(() => quantity('1','cup'));
  assert.throws(() => planShopping([r('','1','g')]));
});
test('normalizes whitespace and decimal quantities', () => {
  assert.equal(planShopping([r(' Rice ','0.1','kg'),r('rice','0.2','kg')])[0].buy,300000);
});
test('volume and counts remain separate and export only needed items', () => {
  const items = planShopping([r('ماء','1','l'),r('ماء','250','ml','stock'),r('بيض','2','piece')]);
  assert.equal(items[0].buy,750000); assert.equal(items[1].buy,2000); assert.match(shoppingText(items),/ماء/);
});
