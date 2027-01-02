import { inspectVcards, exportCards } from './core.js';
const $ = id => document.getElementById(id);
let cards = [], readVersion = 0;
function reset() {
  cards = []; $('cards').replaceChildren(); $('notices').replaceChildren(); $('error').textContent = '';
  $('status').textContent = 'افحص النص الحالي لعرض النتائج.';
  $('select').disabled = true; $('download').disabled = true;
}
function selected() { return [...$('cards').querySelectorAll('input:checked')].map(el => Number(el.value)); }
function updateSelection() { $('download').disabled = !selected().length; }
$('paste').addEventListener('input', () => { readVersion++; reset(); });
$('file').addEventListener('change', async () => {
  const version = ++readVersion;
  reset(); const file = $('file').files[0]; if (!file) return;
  $('paste').value = '';
  if (file.size > 5 * 1024 * 1024) { $('error').textContent = 'الملف أكبر من 5 ميجابايت.'; return; }
  try {
    const value = await file.text();
    if (version !== readVersion) return;
    if (value.includes('\uFFFD')) { $('error').textContent = 'يحتوي الملف على نص لم يُقرأ بترميز UTF-8. راجع ترميزه أولًا.'; return; }
    $('paste').value = value; reset();
  } catch { if (version === readVersion) $('error').textContent = 'تعذّر قراءة الملف.'; }
});
$('sample').addEventListener('click', () => {
  readVersion++;
  $('paste').value = 'BEGIN:VCARD\nVERSION:4.0\nFN:ليلى\nUID:demo-1\nEND:VCARD\nBEGIN:VCARD\nVERSION:3.0\nFN:عمر\nUID:demo-2\nEND:VCARD\nBEGIN:VCARD\nVERSION:4.0\nFN:سارة\nUID:demo-2\nEND:VCARD';
  $('file').value = ''; reset(); $('paste').focus();
});
$('inspect').addEventListener('click', () => {
  reset();
  try {
    const result = inspectVcards($('paste').value); cards = result.cards;
    const good = cards.filter(c => !c.problems.length).length;
    $('status').textContent = `${cards.length} بطاقة، ${good} بلا ملاحظات في الفحص المبدئي.` + (result.notices.length ? ` توجد ${result.noticeCount} ملاحظة خارج البطاقات.` : '');
    if (result.noticeCount > result.notices.length) $('status').textContent += ' تظهر أول ' + result.notices.length + ' ملاحظة فقط.';
    for (const notice of result.notices) {
      const li = document.createElement('li'); li.textContent = notice; $('notices').append(li);
    }
    for (const card of cards) {
      const li = document.createElement('li'), label = document.createElement('label'), box = document.createElement('input'), detail = document.createElement('span');
      box.type = 'checkbox'; box.value = String(card.index); box.disabled = !!card.problems.length;
      box.addEventListener('change', updateSelection);
      detail.textContent = `${card.name || 'بلا اسم'} · سطر ${card.line} · ${card.problems.join('، ') || 'بلا ملاحظات مبدئية'}`;
      label.append(box, detail); li.append(label); $('cards').append(li);
    }
    $('select').disabled = !good;
  } catch (error) { $('error').textContent = error.message; $('status').textContent = 'تعذّر الفحص.'; }
});
$('select').addEventListener('click', () => { for (const box of $('cards').querySelectorAll('input:not(:disabled)')) box.checked = true; updateSelection(); });
$('download').addEventListener('click', () => {
  try {
    const url = URL.createObjectURL(new Blob([exportCards(cards, selected())], { type: 'text/vcard;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'reviewed-contacts.vcf'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) { $('error').textContent = error.message; }
});
