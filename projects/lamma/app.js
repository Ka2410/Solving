import { planShopping, displayAmount, shoppingText, UNIT_LABELS } from './core.js';
const $ = id => document.getElementById(id);
let output = null;
function invalidate() {
  output = null; $('download').disabled = true; $('result').replaceChildren();
  $('status').textContent = 'جهّز القائمة بعد تعديل البنود.'; $('error').textContent = '';
}
function field(label, control) {
  const el = document.createElement('label'); el.append(document.createTextNode(label), control); return el;
}
function select(options, value) {
  const el = document.createElement('select');
  for (const [key, text] of Object.entries(options)) { const o = document.createElement('option'); o.value = key; o.textContent = text; el.append(o); }
  el.value = value; return el;
}
function addRow(data = {}) {
  if ($('rows').children.length >= 300) { $('error').textContent = 'الحد الأقصى 300 بند'; return; }
  const row = document.createElement('div'); row.className = 'row';
  const name = document.createElement('input'); name.maxLength = 80; name.value = data.name || ''; name.placeholder = 'مثل أرز'; name.dataset.key = 'name';
  const kind = select({need:'مطلوب للوصفات',stock:'موجود في البيت'}, data.kind || 'need'); kind.dataset.key = 'kind';
  const value = document.createElement('input'); value.inputMode = 'decimal'; value.value = data.value || ''; value.dataset.key = 'value';
  const unit = select(UNIT_LABELS, data.unit || 'g'); unit.dataset.key = 'unit';
  const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary'; remove.textContent = 'حذف';
  remove.addEventListener('click', () => { row.remove(); invalidate(); });
  row.append(field('المكون', name), field('النوع', kind), field('الكمية', value), field('الوحدة', unit), remove);
  $('rows').append(row);
}
$('rows').addEventListener('input', invalidate);
$('rows').addEventListener('change', invalidate);
$('add').addEventListener('click', () => { addRow(); invalidate(); });
$('sample').addEventListener('click', () => {
  if ($('rows').children.length && !confirm('استبدال البنود الحالية بالمثال؟')) return;
  $('rows').replaceChildren();
  for (const r of [{name:'أرز',value:'0.5',unit:'kg'},{name:'أرز',value:'300',unit:'g'},{name:'أرز',value:'200',unit:'g',kind:'stock'}]) addRow(r);
  invalidate();
});
$('calculate').addEventListener('click', () => {
  invalidate();
  const rows = [...$('rows').children].map(el => Object.fromEntries([...el.querySelectorAll('[data-key]')].map(c => [c.dataset.key, c.value])));
  try {
    if (!rows.length) throw new Error('أضف بندًا أولًا');
    const items = planShopping(rows);
    for (const item of items) {
      const li = document.createElement('li');
      li.textContent = item.name + ' — ' + (item.buy ? 'اشترِ ' + displayAmount(item.buy, item.dimension) : 'الموجود يكفي');
      $('result').append(li);
    }
    output = shoppingText(items); $('download').disabled = !output;
    $('status').textContent = 'عدد المكونات المطلوبة: ' + items.length;
  } catch (e) { $('error').textContent = e.message; }
});
$('download').addEventListener('click', () => {
  if (!output) return;
  const url = URL.createObjectURL(new Blob([output], {type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a'); a.href = url; a.download = 'lamma-shopping.txt'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
addRow(); addRow();
