import { ACTIVITY, ACTIVITY_LABELS, requiredMbps, verdict } from './core.js';

const $ = (id) => document.getElementById(id);
const acts = Object.keys(ACTIVITY);

function buildInputs() {
  const box = $('acts');
  for (const a of acts) {
    const row = document.createElement('div');
    row.className = 'row';
    const lab = document.createElement('label');
    lab.htmlFor = 'n-' + a;
    lab.textContent = ACTIVITY_LABELS[a];
    const inp = document.createElement('input');
    inp.type = 'number'; inp.min = '0'; inp.step = '1'; inp.value = '0'; inp.id = 'n-' + a;
    inp.addEventListener('input', run);
    row.append(lab, inp);
    box.append(row);
  }
}

function run() {
  const err = $('err'); err.textContent = '';
  try {
    const plan = parseFloat($('plan').value);
    const devices = {};
    for (const a of acts) {
      const n = parseInt($('n-' + a).value, 10);
      if (n > 0) devices[a] = n;
    }
    const v = verdict(plan, devices);
    $('need').textContent = v.need + ' ميجابت/ثانية';
    $('target').textContent = v.target + ' ميجابت/ثانية (مع هامش 25%)';
    $('verdict').textContent = v.ok
      ? 'باقتك تكفي لاستخدامك المتزامن المعلن مع هامش مريح.'
      : 'باقتك أقل من احتياجك المتزامن + هامش 25%. قلّل الشاشات المتزامنة أو فكّر في باقة أعلى.';
    const bar = $('bar');
    const pct = v.target > 0 ? Math.min(100, (plan / v.target) * 100) : 100;
    bar.style.width = pct + '%';
    bar.className = v.ok ? 'ok' : 'over';
  } catch (e) {
    ['need','target'].forEach(id => { $(id).textContent = '—'; });
    $('verdict').textContent = '';
    bar.style.width = '0%';
    err.textContent = e.message;
  }
}

buildInputs();
run();
