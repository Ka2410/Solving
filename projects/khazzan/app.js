// خزّان — ربط الواجهة
const $ = (id) => document.getElementById(id);
function render() {
  const persons = Number($('persons').value);
  const days = Number($('days').value);
  const level = document.querySelector('input[name="level"]:checked').value;
  try {
    const p = planWater({ persons, days, level });
    $('liters').textContent = p.liters + ' لتر';
    $('headline').textContent = p.headline;
    $('breakdown').innerHTML = '';
    const rows = [
      ['شرب وطهي (تقدير)', p.drinking + ' لتر'],
      ['نظافة واستحمام وتنظيف', p.hygiene + ' لتر'],
      ['عبوات 20 لترًا', p.containers20 + ' عبوة'],
      ['زجاجات 1.5 لتر', p.bottles15 + ' زجاجة'],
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
      $('breakdown').appendChild(tr);
    }
    $('err').textContent = '';
  } catch (e) {
    $('err').textContent = e.message;
    $('liters').textContent = '—';
    $('headline').textContent = '';
    $('breakdown').innerHTML = '';
  }
}
function rotateRender() {
  try {
    const r = rotateAdvice(Number($('lastfill').value) || 0);
    $('rotate-out').textContent = r.note;
    $('rotate-out').className = 'verdict ' + (r.verdict === 'ok' ? 'ok' : 'warn');
  } catch (e) {
    $('rotate-out').textContent = e.message;
    $('rotate-out').className = 'verdict warn';
  }
}
['persons', 'days'].forEach((id) => $(id).addEventListener('input', render));
document.querySelectorAll('input[name="level"]').forEach((el) => el.addEventListener('change', render));
$('lastfill').addEventListener('input', rotateRender);
$('print').addEventListener('click', () => window.print());
render();
rotateRender();
