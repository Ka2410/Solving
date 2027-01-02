var THEMES = ['sepia', 'light', 'dark', 'contrast'];
var DEFAULTS = { fontSize: 20, spacing: 0.12, lineHeight: 1.9, width: 70, theme: 'sepia' };

function clampSettings(s) {
  var out = Object.assign({}, DEFAULTS);
  if (!s || typeof s !== 'object') return out;
  var fs = Number(s.fontSize);
  if (isFinite(fs)) out.fontSize = Math.min(32, Math.max(14, Math.round(fs)));
  var sp = Number(s.spacing);
  if (isFinite(sp)) out.spacing = Math.min(0.3, Math.max(0, Math.round(sp * 100) / 100));
  var lh = Number(s.lineHeight);
  if (isFinite(lh)) out.lineHeight = Math.min(2.4, Math.max(1.4, Math.round(lh * 10) / 10));
  var w = Number(s.width);
  if (isFinite(w)) out.width = Math.min(100, Math.max(40, Math.round(w)));
  if (THEMES.indexOf(s.theme) >= 0) out.theme = s.theme;
  return out;
}

function buildCss(s) {
  var c = clampSettings(s);
  var themeVars = {
    sepia: { bg: '#f6efe2', ink: '#3b3122', hl: '#ffd54f' },
    light: { bg: '#ffffff', ink: '#1f2430', hl: '#ffe082' },
    dark: { bg: '#1c1c1e', ink: '#ececec', hl: '#8a6d1d' },
    contrast: { bg: '#000000', ink: '#ffffff', hl: '#ffd400' },
  }[c.theme] || { bg: '#f6efe2', ink: '#3b3122', hl: '#ffd54f' };
  var nl = String.fromCharCode(10);
  var lines = [];
  lines.push('.reader{background:' + themeVars.bg + ';color:' + themeVars.ink + ';}');
  lines.push('.reader-text{font-size:' + c.fontSize + 'px;letter-spacing:' + c.spacing + 'em;line-height:' + c.lineHeight + ';max-width:' + c.width + 'ch;}');
  lines.push('.reader .sent.focused{background:' + themeVars.hl + ';}');
  lines.push('.reader .dimmed{opacity:.25;}');
  return lines.join(nl);
}

function splitSentences(text) {
  if (typeof text !== 'string') return [];
  var out = [];
  var cur = '';
  var breaks = { '.': true, '!': true, '?': true, '؟': true };
  var nl = String.fromCharCode(10);
  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    cur += ch;
    if (breaks[ch] || ch === nl) {
      var piece = cur.trim();
      if (piece) out.push(piece);
      cur = '';
    }
  }
  var rest = cur.trim();
  if (rest) out.push(rest);
  return out;
}

function countWords(text) {
  if (typeof text !== 'string') return 0;
  var nl = String.fromCharCode(10);
  var parts = text.split(nl).join(' ').split(/[ ]+/).filter(Boolean);
  return parts.length;
}

function estimateMinutes(text, wpm) {
  var rate = Number(wpm);
  if (!isFinite(rate) || rate <= 0) rate = 160;
  return Math.max(1, Math.round(countWords(text) / rate));
}

export { clampSettings, buildCss, splitSentences, countWords, estimateMinutes };
