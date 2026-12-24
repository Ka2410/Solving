import { decode, summarize, cheatSheet } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

const OPTIONS = {
  tub: [['30', 'حوض + 30'], ['40', 'حوض + 40'], ['60', 'حوض + 60'], ['95', 'حوض + 95'], ['hand', 'حوض + يد'], ['none', 'حوض مشطوب']],
  bleach: [['any', 'مثلث فارغ'], ['nonchlorine', 'مثلث بخطين'], ['none', 'مثلث مشطوب']],
  dry: [['tumbleLow', 'مربع بدائرة + نقطة'], ['tumbleNormal', 'مربع بدائرة + نقطتان'], ['noTumble', 'دائرة مشطوبة'], ['drip', 'مربع بخط أفقي'], ['flat', 'مربع بخطين/ثلاثة']],
  iron: [['iron1', 'مكواة + نقطة'], ['iron2', 'مكواة + نقطتان'], ['iron3', 'مكواة + ثلاث نقاط'], ['noIron', 'مكواة مشطوبة']],
  care: [['P', 'دائرة + P'], ['F', 'دائرة + F'], ['A', 'دائرة + A'], ['W', 'دائرة + W'], ['noDryClean', 'دائرة مشطوبة']]
};
const DEFAULTS = { tub: '40', bleach: 'none', dry: 'noTumble', iron: 'iron2', care: 'noDryClean' };

function buildOpts(fam) {
  const wrap = $('opts' + fam.charAt(0).toUpperCase() + fam.slice(1));
  wrap.innerHTML = '';
  OPTIONS[fam].forEach(([code, label], i) => {
    const l = document.createElement('label');
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = fam;
    r.value = code;
    if ((DEFAULTS[fam] === code) || (i === 0 && !DEFAULTS[fam])) r.checked = true;
    l.appendChild(r);
    l.appendChild(document.createTextNode(' ' + label));
    wrap.appendChild(l);
  });
}

function sel(fam) {
  const el = document.querySelector('input[name="' + fam + '"]:checked');
  return el ? el.value : null;
}

const STATUS_LABEL = { ok: 'مسموح', care: 'بحذر', no: 'ممنوع' };

function render() {
  errEl.textContent = '';
  try {
    const selection = {};
    for (const fam of Object.keys(OPTIONS)) {
      selection[fam] = sel(fam);
      if (!selection[fam]) { errEl.textContent = 'اختر رمزًا في كل صف.'; return; }
    }
    const decoded = decode(selection);
    const s = summarize(decoded);
    const rows = $('rows');
    rows.innerHTML = '';
    decoded.forEach((d) => {
      const tr = document.createElement('tr');
      tr.className = d.status;
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = { tub: 'الغسيل', bleach: 'التبييض', dry: 'التجفيف', iron: 'الكيّ', care: 'التنظيف المهني' }[d.family];
      const td = document.createElement('td');
      const b = document.createElement('span');
      b.className = 'badge ' + d.status;
      b.textContent = STATUS_LABEL[d.status];
      td.appendChild(b);
      td.appendChild(document.createTextNode(' ' + d.text));
      tr.appendChild(th); tr.appendChild(td);
      rows.appendChild(tr);
    });
    const fill = (id, items) => {
      const ul = $(id);
      ul.innerHTML = '';
      if (!items.length) { const li = document.createElement('li'); li.textContent = 'لا شيء في هذا القسم.'; ul.appendChild(li); return; }
      items.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    };
    fill('dos', s.dos); fill('cares', s.cares); fill('nos', s.nos);
    $('out').hidden = false;
  } catch (e) {
    $('out').hidden = true;
    errEl.textContent = 'تعذر التفسير: ' + e.message;
  }
}

function renderSheet() {
  const host = $('sheet');
  host.innerHTML = '';
  cheatSheet().forEach((f) => {
    const h3 = document.createElement('h3');
    h3.textContent = f.title;
    const ul = document.createElement('ul');
    f.lines.forEach((l) => { const li = document.createElement('li'); li.textContent = l; ul.appendChild(li); });
    host.appendChild(h3); host.appendChild(ul);
  });
}

Object.keys(OPTIONS).forEach(buildOpts);
$('go').addEventListener('click', render);
renderSheet();
render();
