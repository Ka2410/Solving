import { RATE_TABLE, RATE_LABELS, dailyMB, requiredDaily, daysLasts, verdict } from './core.js';

const acts = ['videoSd','videoHd','videoUhd','social','music','browse','call','game','cloud'];
const $ = (id) => document.getElementById(id);

function buildInputs() {
  const box = $('acts');
  for (const a of acts) {
    const row = document.createElement('div');
    row.className = 'row';
    const lab = document.createElement('label');
    lab.htmlFor = 'h-' + a;
    lab.textContent = RATE_LABELS[a].replace(' (MB/ساعة)', '') + ' — ساعات/يوم';
    const inp = document.createElement('input');
    inp.type = 'number'; inp.min = '0'; inp.step = '0.25'; inp.value = '0'; inp.id = 'h-' + a;
    inp.addEventListener('input', run);
    row.append(lab, inp);
    box.append(row);
  }
}

function readProfile() {
  const p = {};
  for (const a of acts) {
    const v = parseFloat($('h-' + a).value);
    if (v > 0) p[a] = v;
  }
  return p;
}

function run() {
  const err = $('err'); err.textContent = '';
  try {
    const bundle = parseFloat($('bundle').value);
    const days = parseFloat($('days').value);
    const profile = readProfile();
    const daily = dailyMB(profile);
    const v = verdict(bundle, days, daily);
    $('daily').textContent = daily.toLocaleString('ar-EG') + ' ميجابايت/يوم';
    $('budget').textContent = v.need.toLocaleString('ar-EG') + ' ميجابايت/يوم';
    $('lasts').textContent = v.lasts === Infinity ? 'بلا استهلاك' : v.lasts.toLocaleString('ar-EG') + ' يومًا';
    $('pct').textContent = v.pct + '% من ميزانيتك اليومية';
    const bar = $('bar'); bar.style.width = Math.min(100, v.pct) + '%';
    bar.className = v.enough ? 'ok' : 'over';
    $('verdict').textContent = v.enough
      ? 'باقتك تكفي حتى نهاية المدة بهذا الاستخدام.'
      : 'باقتك ستنتهي قبل المدة. قلّل الفيديو عالي الدقة أو اعتمد ميزانية ' + v.need.toLocaleString('ar-EG') + ' ميجابايت يوميًا.';
  } catch (e) {
    ['daily','budget','lasts','pct'].forEach(id => { $(id).textContent = '—'; });
    $('verdict').textContent = '';
    $('bar').style.width = '0%';
    err.textContent = e.message;
  }
}

buildInputs();
run();
