import { LIMITS, DRINKS, intakeOf, dayBudget, singleDoseCheck, remainingInBody, gradeOf } from './core.js';

const $ = (id) => document.getElementById(id);
let entries = [];

const drinkSel = $('drink'), cupsEl = $('cups'), mgEl = $('mg'), addBtn = $('add');
const listEl = $('list'), listWrap = $('listWrap'), errEl = $('err');

function modeOf() {
  return document.querySelector('input[name="mode"]:checked').value;
}

function selectedDrink() {
  return DRINKS.find((d) => d.id === drinkSel.value);
}

function render() {
  errEl.textContent = '';
  try {
    const mode = modeOf();
    const b = dayBudget(entries, mode);
    const s = singleDoseCheck(entries);
    $('grade').textContent = entries.length ? gradeOf(b.total, b.limit) : '—';
    $('total').textContent = entries.length ? b.total + ' ملغ' : '—';
    $('limit').textContent = b.limit + ' ملغ/' + (mode === 'pregnant' ? 'يوم (حمل)' : 'يوم');
    $('remain').textContent = entries.length ? (b.over ? 'تجاوز بـ' + Math.abs(b.remaining) + ' ملغ' : 'متبقٍ ' + b.remaining + ' ملغ') : '—';
    $('single').textContent = entries.length ? (s.max + ' ملغ' + (s.over ? ' — تجاوز حد 200 ملغ للجرعة المفردة' : '')) : '—';
    listWrap.hidden = entries.length === 0;
    listEl.innerHTML = '';
    entries.forEach((e, i) => {
      const li = document.createElement('li');
      const d = DRINKS.find((x) => x.id === e.id);
      li.textContent = (d ? d.name : 'مشروب') + ' × ' + e.cups + ' = ' + intakeOf(e) + ' ملغ';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'حذف';
      btn.setAttribute('aria-label', 'حذف السطر ' + (i + 1));
      btn.addEventListener('click', () => { entries.splice(i, 1); render(); });
      li.appendChild(btn);
      listEl.appendChild(li);
    });
    const h = Number($('hours').value), hl = Number($('half').value);
    if (entries.length && Number.isFinite(h) && Number.isFinite(hl) && hl > 0) {
      $('bodyLeft').textContent = remainingInBody(b.total, Math.max(h, 0), hl) + ' ملغ تقريبًا';
    } else {
      $('bodyLeft').textContent = '—';
    }
  } catch (e) {
    errEl.textContent = 'تعذر الحساب: ' + e.message;
  }
}

function populate() {
  drinkSel.innerHTML = '';
  DRINKS.forEach((d) => {
    const o = document.createElement('option');
    o.value = d.id;
    o.textContent = d.name + ' — ' + d.mg + ' ملغ/' + d.unit;
    drinkSel.appendChild(o);
  });
  mgEl.value = selectedDrink().mg;
  $('drinkNote').textContent = selectedDrink().note;
}

drinkSel.addEventListener('change', () => {
  mgEl.value = selectedDrink().mg;
  $('drinkNote').textContent = selectedDrink().note;
});
addBtn.addEventListener('click', () => {
  try {
    const cups = cupsEl.value.trim() === '' ? NaN : Number(cupsEl.value);
    const mg = mgEl.value.trim() === '' ? NaN : Number(mgEl.value);
    intakeOf({ cups, mg });
    entries.push({ id: drinkSel.value, cups, mg });
    render();
  } catch (e) {
    errEl.textContent = 'أدخل عددًا وقيمة كافيين صالحتين (0 أو أكثر).';
  }
});
document.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener('change', render));
['hours', 'half'].forEach((id) => $(id).addEventListener('input', render));

populate();
render();
