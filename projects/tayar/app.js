import { parseSize, geometry, compareSizes, safetyCheck } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

$('go').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const p = parseSize($('codeA').value);
    const g = geometry(p);
    $('oRaw').textContent = p.raw;
    $('oDims').textContent = p.width + ' مم × ' + p.profile + '% × R' + p.rim;
    $('oSw').textContent = g.sidewall + ' مم';
    $('oDia').textContent = g.diameter + ' مم';
    $('oLoad').textContent = p.loadIndex ? p.loadIndex + ' = ' + p.loadKg + ' كجم للإطار' : 'غير مكتوب في رمزك';
    $('oSpeed').textContent = p.speedRating ? p.speedRating + ' = ' + p.speedKmh + ' كم/س' : 'غير مكتوب في رمزك';
    $('oRevs').textContent = g.revsPerKm + ' دورة';
    const s = safetyCheck(p);
    $('safety').innerHTML = s.notes.map((n) => '<li>' + n + '</li>').join('');
    const b = $('codeB').value.trim();
    if (b) {
      const c = compareSizes($('codeA').value, b);
      $('oDiff').textContent = c.diffPct + '%';
      $('oWithin').textContent = c.within3 ? 'داخل النطاق الشائع (±3%)' : 'خارج النطاق الشائع — راجع مختصًا';
      $('oWithin').className = c.within3 ? 'good' : 'bad';
      $('cmpNotes').innerHTML = c.notes.map((n) => '<li>' + n + '</li>').join('');
      $('cmpWrap').hidden = false;
    } else {
      $('cmpWrap').hidden = true;
    }
    $('out').hidden = false;
  } catch (e) {
    $('out').hidden = true;
    $('cmpWrap').hidden = true;
    errEl.textContent = e.message;
  }
});
