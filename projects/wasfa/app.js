import { buildRecipe, toMl } from './core.js';

const STORE = 'wasfa';
const el = id => document.getElementById(id);

function render() {
  el('result').hidden = true;
  el('error').textContent = '';
  const raw = el('ingredients').value;
  let recipe;
  try {
    recipe = buildRecipe(raw, el('base').value, el('target').value);
  } catch (e) {
    el('error').textContent = e.message;
    save();
    return;
  }
  el('factor').textContent = 'المعامل: ×' + recipe.factor;
  const list = el('items');
  list.textContent = '';
  recipe.items.forEach(item => {
    const li = document.createElement('li');
    const main = document.createElement('span');
    main.className = 'scaled';
    main.textContent = item.scaledText;
    li.appendChild(main);
    const extra = [];
    if (item.ml !== null) extra.push('≈ ' + item.ml + ' مل');
    if (item.note) extra.push(item.note);
    if (extra.length) {
      const small = document.createElement('small');
      small.textContent = extra.join(' · ');
      li.appendChild(small);
    }
    list.appendChild(li);
  });
  const notes = el('notes');
  notes.textContent = '';
  recipe.notes.forEach(note => {
    const li = document.createElement('li');
    li.textContent = note;
    notes.appendChild(li);
  });
  el('result').hidden = false;
  save();
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({
      ingredients: el('ingredients').value,
      base: el('base').value,
      target: el('target').value,
    }));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!s || typeof s !== 'object') return;
    if (typeof s.ingredients === 'string') el('ingredients').value = s.ingredients;
    if (s.base !== undefined) el('base').value = String(s.base);
    if (s.target !== undefined) el('target').value = String(s.target);
  } catch (e) { /* تجاهل بيانات تالفة */ }
}

function init() {
  restore();
  el('scale').addEventListener('click', render);
  render();
}

init();