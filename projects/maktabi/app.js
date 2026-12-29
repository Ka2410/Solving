// مكتبي — ربط الواجهة
const $ = (id) => document.getElementById(id);
function render() {
  const answers = {};
  let missing = false;
  for (const c of CHECKS) {
    const sel = document.querySelector('input[name="check-' + c.key + '"]:checked');
    if (!sel) { missing = true; break; }
    answers[c.key] = sel.value;
  }
  const out = $('result');
  const list = $('fixes');
  list.innerHTML = '';
  if (missing) {
    out.className = 'verdict warn';
    out.textContent = 'أجب عن كل البنود لتحصل على التقييم.';
    return;
  }
  try {
    const r = evaluate({ answers, screenDistanceCm: Number($('distance').value), breakMinutes: Number($('break').value) });
    out.className = 'verdict ' + (r.verdict === 'good' ? 'ok' : r.verdict === 'needs-work' ? 'warn' : 'bad');
    out.textContent = r.headline + ' (' + r.score + '/' + r.total + ' بندًا سليمًا)';
    for (const f of r.fixes) {
      const li = document.createElement('li');
      const b = document.createElement('strong');
      b.textContent = f.label + ' — ';
      li.appendChild(b);
      li.appendChild(document.createTextNode(f.advice));
      list.appendChild(li);
    }
  } catch (e) {
    out.className = 'verdict warn';
    out.textContent = e.message;
  }
}
for (const c of CHECKS) {
  const wrap = document.createElement('fieldset');
  wrap.className = 'field';
  const legend = document.createElement('legend');
  legend.textContent = c.label;
  wrap.appendChild(legend);
  const yes = document.createElement('label');
  yes.innerHTML = '<input type="radio" name="check-' + c.key + '" value="yes"> نعم';
  const no = document.createElement('label');
  no.innerHTML = '<input type="radio" name="check-' + c.key + '" value="no"> لا';
  wrap.appendChild(yes);
  wrap.appendChild(no);
  $('checks').appendChild(wrap);
}
document.querySelectorAll('input').forEach((el) => el.addEventListener('change', render));
$('print').addEventListener('click', () => window.print());
render();
