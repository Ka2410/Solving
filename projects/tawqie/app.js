import { buildSignature, PALETTE } from './core.js';

const FIELDS = ['name', 'title', 'company', 'email', 'phone', 'site', 'tagline'];
const el = id => document.getElementById(id);
const preview = el('preview'), codeBox = el('code'), textBox = el('textout'), errorBox = el('error'), status = el('status');
let current = { html: '', text: '' };

function readData() {
  const data = { accent: el('accent').value, dir: el('dir').value };
  FIELDS.forEach(id => { data[id] = el(id).value; });
  return data;
}

function render() {
  errorBox.textContent = '';
  try {
    current = buildSignature(readData());
  } catch (e) {
    errorBox.textContent = e.message;
    preview.innerHTML = '';
    codeBox.value = '';
    textBox.value = '';
    return;
  }
  preview.innerHTML = current.html;
  codeBox.value = current.html;
  textBox.value = current.text;
  status.textContent = 'التوقيع محدث. انسخ كود HTML والصقه في إعدادات التوقيع في بريدك.';
}

async function copy(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    status.textContent = message;
  } catch (e) {
    const target = document.activeElement;
    status.textContent = 'تعذّر النسخ التلقائي. حدد النص في المربع وانسخه يدويًا.';
    return target;
  }
}

function init() {
  const accent = el('accent');
  PALETTE.forEach(item => {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = item.label;
    accent.appendChild(option);
  });
  FIELDS.forEach(id => { el(id).addEventListener('input', render); });
  accent.addEventListener('change', render);
  el('dir').addEventListener('change', render);
  el('copyHtml').addEventListener('click', () => copy(current.html, 'تم نسخ كود HTML. الصقه في محرر توقيع بريدك (وضع HTML).'));
  el('copyText').addEventListener('click', () => copy(current.text, 'تم نسخ النص البسيط.'));
  el('name').value = 'محمد أحمد';
  el('title').value = 'مهندس برمجيات';
  el('company').value = 'استوديو حلول';
  el('email').value = 'mohamed@example.com';
  el('phone').value = '+20 100 000 0000';
  el('site').value = 'https://example.com';
  render();
}

init();