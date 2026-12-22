import { SYMBOLS, lookup, listByCat, scoreQuiz } from './core.js';

const $ = (id) => document.getElementById(id);

const ICONS = {
  wash30: tubIcon('30'), wash40: tubIcon('40'),
  washHand: tubIcon('', true), washNo: crossed(tubIcon('')),
  bleachYes: tri(false), bleachNon: triLines(), bleachNo: tri(true),
  tumbleLow: circleDots(1), tumbleNo: crossed(circleDots(0)),
  ironLow: ironIcon(1), ironNo: crossed(ironIcon(0)),
  dryclean: circ('P'), drycleanNo: crossed(circ(''))
};
function tubIcon(label, hand = false) {
  return '<svg viewBox="0 0 64 64" role="img" aria-label="حوض الغسيل"><path d="M6 26h52l-4 22H10z" fill="none" stroke="currentColor" stroke-width="3"/>' + (hand ? '<path d="M20 32q6 6 12 0t12 0" fill="none" stroke="currentColor" stroke-width="2"/>' : '') + (label ? '<text x="32" y="45" text-anchor="middle" font-size="13" fill="currentColor">' + label + '</text>' : '') + '</svg>';
}
function crossed(inner) { return '<svg viewBox="0 0 64 64" role="img" aria-label="ممنوع">' + '<g>' + inner.replace('<svg viewBox="0 0 64 64" role="img" aria-label="حوض الغسيل">','').replace('<svg viewBox="0 0 64 64" role="img" aria-label="دائرة">','').replace('<svg viewBox="0 0 64 64" role="img" aria-label="مكواة">','').replace('</svg>','') + '<line x1="6" y1="6" x2="58" y2="58" stroke="currentColor" stroke-width="3"/></g></svg>'; }
function tri(banned) { return '<svg viewBox="0 0 64 64" role="img" aria-label="مثلث المبيض"><path d="M32 8 58 54H6z" fill="none" stroke="currentColor" stroke-width="3"/>' + (banned ? '' : '') + '</svg>'; }
function triLines() { return '<svg viewBox="0 0 64 64" role="img" aria-label="مبيض غير كلوري"><path d="M32 8 58 54H6z" fill="none" stroke="currentColor" stroke-width="3"/><line x1="20" y1="40" x2="44" y2="40" stroke="currentColor" stroke-width="2"/></svg>'; }
function circleDots(n) { return '<svg viewBox="0 0 64 64" role="img" aria-label="مجفف"><circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/>' + (n ? '<circle cx="32" cy="32" r="6" fill="currentColor"/>' : '') + '</svg>'; }
function ironIcon(dots) { return '<svg viewBox="0 0 64 64" role="img" aria-label="مكواة"><path d="M10 42h44l-6-16H20q-2 10-10 16z" fill="none" stroke="currentColor" stroke-width="3"/>' + (dots ? '<circle cx="40" cy="36" r="2.5" fill="currentColor"/>' : '') + '</svg>'; }
function circ(letter) { return '<svg viewBox="0 0 64 64" role="img" aria-label="تنظيف جاف"><circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/>' + (letter ? '<text x="32" y="39" text-anchor="middle" font-size="18" fill="currentColor">' + letter + '</text>' : '') + '</svg>'; }

function buildPicker() {
  const box = $('grid');
  for (const id of Object.keys(SYMBOLS)) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.id = id;
    card.innerHTML = ICONS[id] + '<span>' + lookup(id).meaning + '</span>';
    card.setAttribute('aria-expanded', 'false');
    card.addEventListener('click', () => {
      const s = lookup(id);
      $('detail').innerHTML = '<h2>' + s.meaning + '</h2>' + (s.warn ? '<p class="warn">تنبيه: ' + s.warn + '</p>' : '<p>لا تنبيهات إضافية لهذا الرمز.</p>');
      for (const c of box.children) c.classList.remove('active');
      card.classList.add('active');
    });
    box.append(card);
  }
}

const QUIZ = ['wash30','washHand','washNo','bleachNon','bleachNo','tumbleNo','ironLow','ironNo','dryclean','drycleanNo'];
function buildQuiz() {
  const box = $('quiz');
  for (const id of QUIZ) {
    const q = document.createElement('div');
    q.className = 'qcard';
    const icon = document.createElement('div');
    icon.className = 'qicon';
    icon.innerHTML = ICONS[id];
    const sel = document.createElement('select');
    const opts = ['<option value="">— اختر المعنى —</option>'];
    const pool = Object.keys(SYMBOLS).map(k => lookup(k).meaning);
    for (const m of pool.sort()) opts.push('<option value="' + m + '">' + m + '</option>');
    sel.innerHTML = opts.join('');
    sel.dataset.id = id;
    q.append(icon, sel);
    box.append(q);
  }
}

buildPicker();
buildQuiz();
$('check').addEventListener('click', () => {
  const answers = {};
  for (const sel of $('quiz').querySelectorAll('select')) if (sel.value) answers[sel.dataset.id] = sel.value;
  const r = scoreQuiz(answers);
  $('score').textContent = r.total === 0 ? 'أجب عن بعض الأسئلة أولًا.' : 'نتيجتك: ' + r.ok + ' من ' + r.total + ' (' + r.pct + '%)';
});
