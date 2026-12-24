import { solarSize, sanityNotes } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

$('go').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const val = (id) => $(id).value.trim() === '' ? NaN : Number($(id).value);
    const r = solarSize({
      dailyKwh: val('kwh'),
      pvout: val('pvout'),
      panelW: val('panelW'),
      autonomyDays: val('auto'),
      dod: val('dod'),
      inverterEff: val('eff'),
      peakLoadKw: val('peak'),
      areaPerKwp: val('areaKwp')
    });
    $('oKwp').textContent = r.systemKwp + ' كيلوواط ذروة';
    $('oPanels').textContent = r.panels + ' لوحة × ' + val('panelW') + ' واط';
    $('oBatt').textContent = r.batteryKwh + ' ك.و.ه سعة مفيدة تقريبًا';
    $('oInv').textContent = r.inverterKw + ' كيلوواط (هامش تشغيل 25%)';
    $('oArea').textContent = r.area + ' م² تقريبًا';
    $('oAnnual').textContent = r.annualKwh + ' ك.و.ه';
    const notes = sanityNotes({ dailyKwh: val('kwh'), pvout: val('pvout') });
    const ul = $('notes');
    ul.innerHTML = '';
    if (notes.length) {
      notes.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
      $('notesWrap').hidden = false;
    } else {
      $('notesWrap').hidden = true;
    }
    $('out').hidden = false;
  } catch (e) {
    $('out').hidden = true;
    errEl.textContent = e.message;
  }
});
