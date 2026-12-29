// حوّلت — ربط الواجهة
const $ = (id) => document.getElementById(id);
function num(id) { return Number($(id).value); }
function render() {
  try {
    const r = transferCost({ sentAmount: num('sent'), flatFee: num('flat'), pctFeePct: num('pct'), appliedRate: num('applied'), midRate: num('mid') });
    $('out').className = 'verdict ' + (r.verdict === 'good' ? 'ok' : r.verdict === 'moderate' ? 'warn' : 'bad');
    $('out').textContent = r.headline;
    $('table').innerHTML = '';
    const rows = [
      ['يستلم المستفيد فعليًا', r.received],
      ['ما كان سيصله بالسعر المرجعي', r.benchmark],
      ['الكلفة الكلية', r.costPct + '%'],
      ['ما تدفعه فوق مستهدف الـ3%', r.excessOverTarget || 'لا شيء'],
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
      $('table').appendChild(tr);
    }
    $('err').textContent = '';
  } catch (e) {
    $('err').textContent = e.message;
    $('out').textContent = '';
    $('table').innerHTML = '';
  }
}
['sent', 'flat', 'pct', 'applied', 'mid'].forEach((id) => $(id).addEventListener('input', render));
render();
