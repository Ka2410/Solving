import { makeOffer, monthlyValue, compareOffers, breakdown } from './core.js';

const STORE = 'mizan-offers';
const el = id => document.getElementById(id);
const FIELDS = ['net', 'allowances', 'benefits', 'commute', 'bonusMonths'];

function readOffer(prefix) {
  const data = { name: el(prefix + '-name').value };
  FIELDS.forEach(field => { data[field] = el(prefix + '-' + field).value; });
  return makeOffer(data);
}

function fillBreakdown(prefix, offer) {
  const list = el(prefix + '-breakdown');
  list.textContent = '';
  breakdown(offer).forEach(item => {
    const li = document.createElement('li');
    li.textContent = item.label + ': ' + item.value.toLocaleString('ar-EG', { maximumFractionDigits: 2 });
    list.appendChild(li);
  });
  const total = document.createElement('li');
  total.className = 'total';
  total.textContent = 'القيمة الشهرية الفعلية: ' + monthlyValue(offer).toLocaleString('ar-EG', { maximumFractionDigits: 2 });
  list.appendChild(total);
}

function render() {
  el('result').hidden = true;
  el('error').textContent = '';
  let a, b;
  try {
    a = readOffer('a');
    b = readOffer('b');
  } catch (e) {
    el('error').textContent = e.message;
    return;
  }
  fillBreakdown('a', a);
  fillBreakdown('b', b);
  const result = compareOffers(a, b);
  el('verdict').textContent = result.verdict;
  el('verdict').className = result.winner === null ? 'tie' : 'win';
  el('result').hidden = false;
  save();
}

function save() {
  try {
    const data = { a: {}, b: {} };
    ['a', 'b'].forEach(prefix => {
      data[prefix].name = el(prefix + '-name').value;
      FIELDS.forEach(field => { data[prefix][field] = el(prefix + '-' + field).value; });
    });
    localStorage.setItem(STORE, JSON.stringify(data));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function restore() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s !== 'object' || s === null) return;
    ['a', 'b'].forEach(prefix => {
      const side = s[prefix];
      if (!side || typeof side !== 'object') return;
      if (typeof side.name === 'string') el(prefix + '-name').value = side.name;
      FIELDS.forEach(field => { if (side[field] !== undefined) el(prefix + '-' + field).value = String(side[field]); });
    });
  } catch (e) { /* تجاهل بيانات تالفة */ }
}

function init() {
  restore();
  el('compute').addEventListener('click', render);
  render();
}

init();