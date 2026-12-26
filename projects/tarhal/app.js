// ترحال — ربط الواجهة
const $ = (id) => document.getElementById(id);
let boxes = [];
function render() {
  const s = summary(boxes);
  $('counts').textContent = s.total + ' صندوقًا · ' + s.fragileCount + ' هش · ' + s.unpackedCount + ' لم يُفرَّغ';
  const tbody = $('manifest');
  tbody.innerHTML = '';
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
render();
