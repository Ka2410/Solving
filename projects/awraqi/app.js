import { DOC_TYPES, makeDocument, sortDocuments, summarize, statusFor, statusLabel, exportDocuments, importDocuments, daysLeft } from './core.js';
const STORE = 'awraqi-docs';
const el = id => document.getElementById(id);
const tbody = el('rows'), table = el('table'), status = el('status'), errorBox = el('error'), countsBox = el('counts');
let docs = [];
function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    docs = parsed.filter(item => item && typeof item === 'object' && Number.isFinite(item.expiry)).slice(0, 300);
  } catch (e) { docs = []; }
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(docs)); } catch (e) { /* قد يكون التخزين المحلي معطلًا */ }
}
function todayUTC() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}
function fmt(t) {
  return new Date(t).toISOString().slice(0, 10);
}
function render() {
  const today = todayUTC();
  const filter = el('filter').value;
  const sorted = sortDocuments(docs, today);
  const counts = summarize(docs, today);
  countsBox.textContent = 'الساري: ' + counts.valid + ' · قريب الانتهاء: ' + counts.soon + ' · منتهٍ: ' + counts.expired;
  tbody.textContent = '';
  const visible = sorted.filter(doc => filter === 'all' ? true : statusFor(doc, today) === filter);
  visible.forEach(doc => {
    const left = daysLeft(doc, today);
    const state = statusFor(doc, today);
    const tr = document.createElement('tr');
    tr.className = 'row-' + state;
    [doc.type, doc.holder, fmt(doc.expiry), statusLabel(state, left)].forEach(text => { const td = document.createElement('td'); td.textContent = text; tr.appendChild(td); });
    const td = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'حذف';
    btn.className = 'danger';
    btn.setAttribute('aria-label', 'حذف مستند ' + doc.type + ' لصاحبه ' + doc.holder);
    btn.addEventListener('click', () => { docs = docs.filter(item => item !== doc); save(); render(); });
    td.appendChild(btn);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });
  table.hidden = docs.length === 0;
  status.textContent = docs.length === 0 ? 'أضف أول مستند لبدء المتابعة.' : 'القائمة مرتبة: المنتهي أولًا ثم الأقرب انتهاءً.';
}
function add() {
  errorBox.textContent = '';
  try {
    const doc = makeDocument({ type: el('type').value, holder: el('holder').value, expiry: el('expiry').value, lead: Number(el('lead').value) });
    docs.push(doc);
    el('holder').value = '';
    save();
    render();
  } catch (e) {
    errorBox.textContent = e.message;
  }
}
function doExport() {
  el('transfer').value = exportDocuments(docs);
  el('transfer').select();
  status.textContent = 'انسخ النص واحفظه في ملف عندك. لا يوجد فيه أرقام مستندات.';
}
function doImport() {
  errorBox.textContent = '';
  try {
    const imported = importDocuments(el('transfer').value);
    docs = docs.concat(imported).slice(0, 300);
    save();
    render();
    status.textContent = 'تم استيراد ' + imported.length + ' مستندًا.';
  } catch (e) {
    errorBox.textContent = e.message;
  }
}
function init() {
  const type = el('type');
  DOC_TYPES.forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    type.appendChild(option);
  });
  load();
  el('add').addEventListener('click', add);
  el('filter').addEventListener('change', render);
  el('export').addEventListener('click', doExport);
  el('import').addEventListener('click', doImport);
  el('print').addEventListener('click', () => window.print());
  render();
}
init();