import { clampSettings, buildCss, splitSentences, countWords, estimateMinutes } from './core.js';

var KEY = 'mureeh.settings.v1';
var settings = clampSettings(null);
try { settings = clampSettings(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { settings = clampSettings(null); }

var textArea = document.getElementById('source');
var reader = document.getElementById('reader');
var readerText = document.getElementById('reader-text');
var styleTag = document.getElementById('dynamic-style');
var msg = document.getElementById('msg');
var focusMode = false;
var sentences = [];
var activeIdx = -1;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* تجاهل */ }
}

function renderStyle() {
  styleTag.textContent = buildCss(settings);
  reader.className = 'reader reader-' + settings.theme;
  document.getElementById('fs-val').textContent = settings.fontSize;
  document.getElementById('sp-val').textContent = settings.spacing.toFixed(2);
  document.getElementById('lh-val').textContent = settings.lineHeight.toFixed(1);
  document.getElementById('wd-val').textContent = settings.width;
}

function renderText() {
  var text = textArea.value;
  sentences = splitSentences(text);
  activeIdx = -1;
  if (!text.trim()) {
    readerText.innerHTML = '<p class="empty">الصق نصًا في الأعلى ليظهر هنا مقروءًا بإعداداتك.</p>';
    document.getElementById('stats').textContent = '';
    return;
  }
  var html = '';
  sentences.forEach(function (s, i) {
    var d = document.createElement('div');
    d.textContent = s;
    html += '<span class="sent" data-i="' + i + '" tabindex="0">' + d.innerHTML + '</span> ';
  });
  readerText.innerHTML = html;
  document.getElementById('stats').textContent = 'كلمات: ' + countWords(text) + ' · زمن قراءة تقريبي: ' + estimateMinutes(text) + ' دقيقة (بمعدل 160 كلمة/دقيقة، تقدير وليس وعدًا).';
}

function applyFocus() {
  var spans = readerText.querySelectorAll('.sent');
  spans.forEach(function (el, i) {
    var isDim = focusMode && activeIdx >= 0 && i !== activeIdx;
    el.classList.toggle('dimmed', isDim);
    el.classList.toggle('focused', focusMode && i === activeIdx);
  });
}

function moveFocus(step) {
  if (!sentences.length) return;
  activeIdx = Math.min(sentences.length - 1, Math.max(0, activeIdx + step));
  applyFocus();
  var el = readerText.querySelectorAll('.sent')[activeIdx];
  if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

['fs', 'sp', 'lh', 'wd'].forEach(function (k) {
  document.getElementById(k).addEventListener('input', function (ev) {
    var v = parseFloat(ev.target.value);
    if (k === 'fs') settings.fontSize = v;
    if (k === 'sp') settings.spacing = v;
    if (k === 'lh') settings.lineHeight = v;
    if (k === 'wd') settings.width = v;
    settings = clampSettings(settings);
    save();
    renderStyle();
  });
});

document.getElementById('theme').addEventListener('change', function (ev) {
  settings.theme = ev.target.value;
  save();
  renderStyle();
});

document.getElementById('focus-toggle').addEventListener('click', function () {
  focusMode = !focusMode;
  this.setAttribute('aria-pressed', String(focusMode));
  this.textContent = focusMode ? 'أوقف التركيز على الجملة' : 'ركّز على جملة واحدة';
  applyFocus();
  if (focusMode) moveFocus(0);
});

document.getElementById('prev-s').addEventListener('click', function () { moveFocus(-1); });
document.getElementById('next-s').addEventListener('click', function () { moveFocus(1); });

document.getElementById('clear-btn').addEventListener('click', function () {
  textArea.value = '';
  renderText();
  msg.textContent = '';
});

textArea.addEventListener('input', function () {
  renderText();
  if (focusMode) moveFocus(0);
});

readerText.addEventListener('click', function (ev) {
  var s = ev.target.closest('.sent');
  if (!s) return;
  activeIdx = parseInt(s.getAttribute('data-i'), 10);
  applyFocus();
});

renderStyle();
renderText();
