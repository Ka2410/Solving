import test from 'node:test';
import assert from 'node:assert/strict';
import { clampSettings, buildCss, splitSentences, countWords, estimateMinutes } from '../core.js';

test('clampSettings bounds every knob and rejects unknown themes', () => {
  const s = clampSettings({ fontSize: 99, spacing: 2, lineHeight: 9, width: 5, theme: 'zzz' });
  assert.deepEqual(s, { fontSize: 32, spacing: 0.3, lineHeight: 2.4, width: 40, theme: 'sepia' });
  const lo = clampSettings({ fontSize: 5, spacing: -1, lineHeight: 0, width: 1, theme: 'dark' });
  assert.deepEqual(lo, { fontSize: 14, spacing: 0, lineHeight: 1.4, width: 40, theme: 'dark' });
  assert.deepEqual(clampSettings(null).theme, 'sepia');
});

test('buildCss emits numeric rules and theme colors', () => {
  const css = buildCss({ fontSize: 24, spacing: 0.1, lineHeight: 2, width: 60, theme: 'dark' });
  assert.ok(css.includes('font-size:24px'));
  assert.ok(css.includes('letter-spacing:0.1em'));
  assert.ok(css.includes('#1c1c1e'));
  assert.ok(css.includes('max-width:60ch'));
});

test('splitSentences breaks on . ! ? ؟ and newlines', () => {
  const s = splitSentences('الجملة الأولى. والثانية! سؤال؟ أمر.');
  assert.deepEqual(s, ['الجملة الأولى.', 'والثانية!', 'سؤال؟', 'أمر.']);
  assert.deepEqual(splitSentences('سطر أول' + String.fromCharCode(10) + 'سطر ثانٍ'), ['سطر أول', 'سطر ثانٍ']);
  assert.deepEqual(splitSentences(''), []);
});

test('countWords counts Arabic words across newlines', () => {
  assert.equal(countWords('كلمة كلمتان'), 2);
  assert.equal(countWords('سطر' + String.fromCharCode(10) + 'كلمات كثيرة هنا'), 4);
  assert.equal(countWords(''), 0);
});

test('estimateMinutes uses default and custom rates with a floor of 1', () => {
  assert.equal(estimateMinutes('كلمة '.repeat(160).trim()), 1);
  assert.equal(estimateMinutes('كلمة '.repeat(320).trim(), 160), 2);
  assert.equal(estimateMinutes('كلمة', 0), 1);
});
