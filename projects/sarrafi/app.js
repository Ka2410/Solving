// صرّافي — ربط الواجهة
const $ = (id) => document.getElementById(id);
function num(id) { return Number($(id).value); }
function renderDcc() {
  try {
    const r = dccCheck({ localAmount: num('local'), offeredHome: num('offered'), marketRate: num('rate') });
    $('dcc-out').className = 'verdict ' + (r.verdict === 'accept' ? 'ok' : 'bad');
    $('dcc-out').textContent = r.headline;
    $('dcc-table').innerHTML = '';
    const rows = [
      ['المبلغ العادل بعملتك', r.fairHome],
      ['السعر الفعلي المعروض', r.effectiveRate],
      ['هامش التحويل', r.markupPct + '%'],
      ['ما تدفعه زيادة', r.extraCost],
    ];
    for (const [k, v] of rows) {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = k;
      const td = document.createElement('td');
      td.textContent = v;
      tr.appendChild(th);
      tr.appendChild(td);
      $('dcc-table').appendChild(tr);
    }
    $('dcc-err').textContent = '';
  } catch (e) {
    $('dcc-err').textContent = e.message;
    $('dcc-out').className = 'verdict warn';
    $('dcc-out').textContent = '';
    $('dcc-table').innerHTML = '';
  }
}
function renderFees() {
  try {
    const c = cashConvert({ amount: num('amount'), pctFee: num('pct'), flatFee: num('flat') });
    $('fee-out').className = 'verdict ok';
    $('fee-out').textContent = 'الرسوم ' + c.totalFee + ' (' + c.costPct + '% من المبلغ) — يصل ' + c.net;
    $('fee-err').textContent = '';
  } catch (e) {
    $('fee-err').textContent = e.message;
    $('fee-out').className = 'verdict warn';
    $('fee-out').textContent = '';
  }
}
['local', 'offered', 'rate'].forEach((id) => $(id).addEventListener('input', renderDcc));
['amount', 'pct', 'flat'].forEach((id) => $(id).addEventListener('input', renderFees));
renderDcc();
renderFees();
