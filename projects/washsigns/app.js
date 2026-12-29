// رَموز — ربط الواجهة
const $ = (id) => document.getElementById(id);
function readSel() {
  const v = (n) => document.querySelector('input[name="' + n + '"]:checked').value;
  return {
    wash: { type: v('wash-type'), temp: Number(v('wash-temp')), extra: v('wash-extra') },
    bleach: v('bleach'), tumble: v('tumble'), iron: v('iron'), dry: v('dry'),
  };
}
function render() {
  const out = $('output');
  try {
    const r = interpretCareLabel(readSel());
    out.innerHTML = '';
    r.lines.forEach((l) => {
      const li = document.createElement('li');
      li.textContent = l.text;
      out.appendChild(li);
    });
    const warnBox = $('warnings');
    warnBox.innerHTML = '';
    r.warnings.forEach((w) => {
      const p = document.createElement('p');
      p.className = 'err';
      p.textContent = w;
      warnBox.appendChild(p);
    });
    $('summary').hidden = false;
    $('summary').textContent = r.lines.map((l) => '• ' + l.text).join('\n') + (r.warnings.length ? '\n' + r.warnings.join('\n') : '');
  } catch (e) {
    out.innerHTML = '';
    const li = document.createElement('li');
    li.className = 'err';
    li.textContent = 'تعذّر الفهم: ' + e.message;
    out.appendChild(li);
  }
}
document.querySelectorAll('input[type="radio"]').forEach((el) => el.addEventListener('change', render));
$('copy').addEventListener('click', async () => {
  const btn = $('copy');
  try { await navigator.clipboard.writeText($('summary').textContent); btn.textContent = 'نُسخ ✓'; }
  catch { btn.textContent = 'تعذّر النسخ'; }
  setTimeout(() => { btn.textContent = 'نسخ الملخص'; }, 1500);
});
$('print').addEventListener('click', () => window.print());
render();
