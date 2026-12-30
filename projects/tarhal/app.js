// ترحال — ربط الواجهة
import { createBox, summary, manifest, labelText, backupBoxes, restoreBoxes } from './core.js';
const $ = (id) => document.getElementById(id);
let boxes = [];
function render() {
  const s = summary(boxes);
  $('labels').disabled = $('print').disabled = $('backup').disabled = !boxes.length;
  $('counts').textContent = s.total + ' صندوقًا · ' + s.fragileCount + ' هش · ' + s.unpackedCount + ' لم يُفرَّغ';
  const tbody = $('manifest');
  tbody.replaceChildren();
  for (const b of manifest(boxes)) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.textContent = b.id;
    const td2 = document.createElement('td');
    td2.textContent = b.room;
    const td3 = document.createElement('td');
    td3.textContent = b.contents || '—';
    const td4 = document.createElement('td');
    td4.textContent = b.fragile ? 'هش' : '';
    const td5 = document.createElement('td');
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = Boolean(b.unpacked);
    chk.setAttribute('aria-label', 'فُرِّغ ' + b.id);
    chk.addEventListener('change', () => { b.unpacked = chk.checked; render(); });
    td5.appendChild(chk);
    const printed = document.createElement('span'); printed.className = 'print-state'; printed.textContent = b.unpacked ? 'نعم' : 'لا'; td5.appendChild(printed);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4);
    tr.appendChild(td5);
    tbody.appendChild(tr);
  }
}
$('add').addEventListener('click', () => {
  $('err').textContent = '';
  try {
    boxes = createBox(boxes, { room: $('room').value, contents: $('contents').value, fragile: $('fragile').checked });
    $('contents').value = '';
    render();
  } catch (e) {
    $('err').textContent = e.message;
  }
});
$('print').addEventListener('click', () => window.print());
$('labels').addEventListener('click', () => {
  const sheet = $('label-sheet'); sheet.replaceChildren();
  for (const box of manifest(boxes)) {
    const label = document.createElement('article'); label.className = 'box-label'; label.textContent = labelText(box); sheet.append(label);
  }
  sheet.hidden = false; document.body.classList.add('print-labels'); window.print();
});
window.addEventListener('afterprint', () => {
  document.body.classList.remove('print-labels'); $('label-sheet').hidden = true; $('label-sheet').replaceChildren();
});
$('backup').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([backupBoxes(boxes)], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = 'tarhal-inventory.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('restore').addEventListener('change', async () => {
  const input = $('restore'), file = input.files[0];
  if (!file) return;
  try {
    if (file.size > 1000000) throw new RangeError('ملف النسخة كبير جدًا');
    const restored = restoreBoxes(await file.text());
    if (!boxes.length || confirm('استبدال القائمة الحالية بالنسخة المختارة؟')) { boxes = restored; render(); $('err').textContent = ''; }
  } catch (error) { $('err').textContent = error.message; }
  finally { input.value = ''; }
});
render();
