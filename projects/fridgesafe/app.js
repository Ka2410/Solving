// برادك — ربط الواجهة
const $ = (id) => document.getElementById(id);
function fillSelect(sel, items) {
  for (const [key, item] of Object.entries(items)) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = item.label;
    sel.appendChild(opt);
  }
}
function showVerdict(box, v) {
  const good = v.verdict === 'keep' || v.verdict === 'refreeze' || v.status === 'safe';
  const warn = v.status === 'caution' || v.verdict === 'cook';
  box.className = 'verdict ' + (good ? 'ok' : warn ? 'warn' : 'bad');
  box.textContent = v.headline || (v.verdict === 'keep' ? 'احتفظ به: ' : v.verdict === 'refreeze' ? 'أعد تجميده: ' : v.verdict === 'cook' ? 'اطبخه فورًا: ' : 'تخلَّص منه: ') + v.label + ' — ' + v.note;
}
function fridgeRender() {
  const hours = Number($('hours').value);
  const closed = $('closed').checked;
  try {
    showVerdict($('fridge-out'), fridgeStatus(hours, closed));
  } catch (e) {
    $('fridge-out').className = 'verdict warn';
    $('fridge-out').textContent = e.message;
  }
}
function itemRender() {
  const mode = document.querySelector('input[name="mode"]:checked').value;
  const key = $(mode === 'fridge' ? 'fridge-item' : 'freezer-item').value;
  try {
    let v;
    if (mode === 'fridge') v = fridgeItemVerdict(key, Number($('hours').value));
    else v = freezerItemVerdict(key, $('crystals').checked);
    showVerdict($('item-out'), v);
  } catch (e) {
    $('item-out').className = 'verdict warn';
    $('item-out').textContent = e.message;
  }
}
fillSelect($('fridge-item'), FRIDGE_ITEMS);
fillSelect($('freezer-item'), FREEZER_ITEMS);
$('hours').addEventListener('input', () => { fridgeRender(); itemRender(); });
$('closed').addEventListener('change', fridgeRender);
$('crystals').addEventListener('change', itemRender);
document.querySelectorAll('input[name="mode"]').forEach((el) => el.addEventListener('change', () => {
  const m = document.querySelector('input[name="mode"]:checked').value;
  $('fridge-row').hidden = m !== 'fridge';
  $('freezer-row').hidden = m !== 'freezer';
  itemRender();
}));
$('fridge-item').addEventListener('change', itemRender);
$('freezer-item').addEventListener('change', itemRender);
$('print').addEventListener('click', () => window.print());
fridgeRender();
itemRender();
