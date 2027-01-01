import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSignature, escapeHtml, isValidEmail, isSafeSite, cleanPhone, PALETTE } from '../core.js';

test('escapes values that could carry HTML', () => {
  assert.equal(escapeHtml('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;');
  const sig = buildSignature({ name: '<script>alert(1)</script>', email: 'a@b.com' });
  assert.ok(!sig.html.includes('<script>'));
  assert.ok(sig.html.includes('&lt;script&gt;'));
});

test('validates email, phone and site strictly', () => {
  assert.ok(isValidEmail('a@b.com'));
  assert.ok(!isValidEmail('a@b'));
  assert.ok(!isValidEmail('a b@c.com'));
  assert.equal(cleanPhone('+20 100 000 0000'), '+20 100 000 0000');
  assert.equal(cleanPhone('hello'), '');
  assert.ok(isSafeSite('https://example.com'));
  assert.ok(!isSafeSite('javascript:alert(1)'));
  assert.ok(!isSafeSite('ftp://x'));
});

test('builds a signature with only the provided fields', () => {
  const sig = buildSignature({ name: 'محمد', title: 'مهندس', email: 'm@x.com', phone: '+201000000000', accent: '#7b2d26', dir: 'rtl' });
  assert.ok(sig.html.includes('محمد'));
  assert.ok(sig.html.includes('مهندس'));
  assert.ok(sig.html.includes('mailto:m@x.com'));
  assert.ok(sig.html.includes('tel:+201000000000'));
  assert.ok(sig.html.includes('#7b2d26'));
  assert.ok(!sig.html.includes('site'));
  assert.ok(sig.text.includes('محمد — مهندس'));
  assert.ok(sig.text.includes('m@x.com'));
});

test('falls back to defaults for unknown accent and direction', () => {
  const sig = buildSignature({ name: 'سارة', accent: '#ff0000', dir: 'up' });
  assert.ok(sig.html.includes(PALETTE[0].value));
  assert.ok(sig.html.includes('direction:rtl'));
});

test('rejects a signature without a name and omits unsafe links', () => {
  assert.throws(() => buildSignature({ name: '  ' }));
  const sig = buildSignature({ name: 'علي', site: 'javascript:alert(1)', email: 'bad-email', phone: 'nope' });
  assert.ok(!sig.html.includes('javascript:'));
  assert.ok(!sig.html.includes('mailto:'));
  assert.ok(!sig.html.includes('tel:'));
});

test('renders ltr direction on request', () => {
  const sig = buildSignature({ name: 'Sam', dir: 'ltr' });
  assert.ok(sig.html.includes('direction:ltr'));
});