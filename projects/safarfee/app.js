import { compareCosts, dccBreakEven } from './core.js';

const $ = (id) => document.getElementById(id);

function run() {
  const err = $('err'); err.textContent = '';
  try {
    const amount = parseFloat($('amount').value);
    const foreignFee = parseFloat($('foreign').value);
    const dcc = parseFloat($('dcc').value);
    const fixed = parseFloat($('fixed').value) || 0;
    const r = compareCosts({ amount, foreignFeePct: foreignFee, dccPct: dcc, fixedFee: fixed });
    const be = dccBreakEven({ amount, foreignFeePct: foreignFee, fixedFee: fixed });
    $('local').textContent = r.local.toLocaleString('ar-EG');
    $('dcc').textContent = r.dcc.toLocaleString('ar-EG');
    $('extra').textContent = r.extraDcc.toLocaleString('ar-EG');
    $('be').textContent = be.toLocaleString('ar-EG') + '%';
    $('verdict').textContent = r.declineDcc
      ? 'افصل DCC واختر عملة المكان: هامش DCC لا يقل عن رسوم بنكك.'
      : 'هامش DCC أقل من رسوم بنكك في هذه الحالة — نادر؛ راجع الأرقام قبل الاختيار.';
    const bar = $('bar');
    bar.style.width = Math.min(100, (r.extraDcc / Math.max(r.dcc, 1)) * 100 * 4) + '%';
  } catch (e) {
    ['local','dcc','extra','be'].forEach(id => { $(id).textContent = '—'; });
    $('verdict').textContent = '';
    err.textContent = e.message;
  }
}

for (const id of ['amount','foreign','dcc','fixed']) $(id).addEventListener('input', run);
run();
