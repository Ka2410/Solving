import { INGREDIENTS, INGREDIENT_LABELS, grams, tablespoons, fractionCups } from './core.js';

const $ = (id) => document.getElementById(id);
const FRACTIONS = [['1', '1'], ['1', '2'], ['1', '3'], ['2', '3'], ['1', '4'], ['3', '4']];

function build() {
  const sel = $('ing');
  for (const [k, v] of Object.entries(INGREDIENTS)) {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = INGREDIENT_LABELS[k] + ' (' + v + ' جم/كوب)';
    sel.append(o);
  }
}

function fmt(n) { return n.toLocaleString('ar-EG'); }

function run() {
  const err = $('err'); err.textContent = '';
  try {
    const ing = $('ing').value;
    const mode = $('mode').value;
    let result = 0, label = '';
    if (mode === 'whole') {
      const cups = parseFloat($('cups').value);
      result = grams(ing, cups); label = fmt(cups) + ' كوب';
    } else if (mode === 'fraction') {
      const f = $('frac').value.split('/');
      result = fractionCups(ing, Number(f[0]), Number(f[1]));
      label = 'كوب ' + $('frac').selectedOptions[0].textContent;
    } else {
      const n = parseFloat($('tbsp').value);
      result = tablespoons(ing, n); label = fmt(n) + ' ملعقة كبيرة';
    }
    $('answer').textContent = label + ' من ' + INGREDIENT_LABELS[ing] + ' = ' + fmt(result) + ' جرام';
    const tsp = Math.round(result / 5);
    $('tsp').textContent = 'أي ما يعادل تقريبًا ' + fmt(tsp) + ' ملعقة صغيرة مملوءة.';
  } catch (e) {
    $('answer').textContent = '';
    $('tsp').textContent = '';
    err.textContent = e.message;
  }
}

for (const id of ['ing','mode','cups','frac','tbsp']) $(id).addEventListener('input', run);
$('mode').addEventListener('change', () => {
  const m = $('mode').value;
  $('blockWhole').style.display = m === 'whole' ? '' : 'none';
  $('blockFrac').style.display = m === 'fraction' ? '' : 'none';
  $('blockTbsp').style.display = m === 'tbsp' ? '' : 'none';
  run();
});
build();
run();
