import { parsePairs, buildVersions } from './core.js';
const el = id => document.getElementById(id);
const out = el('out'), errorBox = el('error'), status = el('status');
function render() {
  errorBox.textContent = '';
  out.textContent = '';
  let pairs, versions;
  try {
    pairs = parsePairs(el('pairs').value);
    versions = buildVersions(pairs, Number(el('versions').value), Number(el('seed').value));
  } catch (e) {
    errorBox.textContent = e.message;
    return;
  }
  const title = el('title').value.trim() || 'ورقة تدريب';
  const subject = el('subject').value.trim();
  versions.forEach(version => {
    const section = document.createElement('section');
    section.className = 'sheet';
    const head = document.createElement('div');
    head.className = 'sheet-head';
    const h = document.createElement('h2');
    h.textContent = title + ' — نسخة ' + version.label;
    head.appendChild(h);
    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = (subject ? subject + ' · ' : '') + 'الاسم: ............................ التاريخ: ..........';
    head.appendChild(meta);
    section.appendChild(head);
    const ol = document.createElement('ol');
    version.items.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item.q;
      ol.appendChild(li);
    });
    section.appendChild(ol);
    const key = document.createElement('div');
    key.className = 'key';
    const keyTitle = document.createElement('p');
    keyTitle.className = 'key-title';
    keyTitle.textContent = 'مفتاح الإجابة — نسخة ' + version.label + ' (للمعلم)';
    key.appendChild(keyTitle);
    const keyList = document.createElement('p');
    keyList.className = 'key-list';
    keyList.textContent = version.key.map(item => item.n + ') ' + item.a).join(' · ');
    key.appendChild(keyList);
    section.appendChild(key);
    out.appendChild(section);
  });
  status.textContent = 'جاهز للطباعة: كل نسخة في صفحة، ومفتاحها أسفلها. البذرة ' + el('seed').value + ' تعطي الترتيب نفسه في كل مرة.';
}
function init() {
  el('generate').addEventListener('click', render);
  el('print').addEventListener('click', () => window.print());
  el('pairs').value = 'عاصمة مصر | القاهرة' + String.fromCharCode(10) + 'نتيجة 7 × 8 | 56' + String.fromCharCode(10) + 'أكبر كوكب في المجموعة الشمسية | المشتري' + String.fromCharCode(10) + 'من مؤلف «الأيام»؟ | طه حسين' + String.fromCharCode(10) + 'عدد أضلاع المسدس | 6';
  el('title').value = 'مراجعة الوحدة الأولى';
  el('subject').value = 'المادة: ...';
  el('versions').value = '2';
  el('seed').value = String(Math.floor(Math.random() * 2147483000) + 1);
  render();
}
init();