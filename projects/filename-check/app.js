import { inspectNames, reportNames } from './core.js';
const $ = id => document.getElementById(id);
let report = '', version = 0;
function reset() { report = ''; $('download').disabled = true; $('results').replaceChildren(); $('error').textContent = ''; $('status').textContent = 'افحص القائمة بعد تعديلها.'; }
$('paths').addEventListener('input', () => { version++; reset(); });
$('files').addEventListener('change', () => {
  version++; reset();
  const files = [...$('files').files];
  if (files.length > 5000) { $('error').textContent = 'الحد الأقصى 5000 ملف'; return; }
  const paths = files.map(f => f.webkitRelativePath || f.name);
  if (paths.some(p => /[\r\n]/.test(p))) { $('paths').value = ''; $('error').textContent = 'اسم يحتوي سطرًا جديدًا ولا يمكن عرضه في القائمة.'; return; }
  $('paths').value = paths.join('\n');
});
$('sample').addEventListener('click', () => { version++; reset(); $('files').value = ''; $('paths').value = 'صور/رحلة.jpg\nصور/رحلة.JPG\nصور/رحلة.jpg.tmp\nمستندات/CON.txt'; });
$('inspect').addEventListener('click', () => {
  reset();
  try {
    const paths = $('paths').value.split(/\r?\n/).filter(x => x.length);
    if (!paths.length) throw new Error('أدخل مسارات أولًا');
    const entries = inspectNames(paths);
    for (const entry of entries) {
      const li = document.createElement('li'); const name = document.createElement('bdi'); name.textContent = entry.path;
      li.append(name, document.createTextNode(' — ' + (entry.warnings.join('، ') || 'لا توجد ملاحظات ضمن الفحص')));
      $('results').append(li);
    }
    report = reportNames(entries); $('download').disabled = !report;
    $('status').textContent = entries.length + ' مسار · ' + entries.filter(x => x.warnings.length).length + ' بحاجة للمراجعة';
  } catch (e) { $('error').textContent = e.message; }
});
$('download').addEventListener('click', () => {
  if (!report) return;
  const url = URL.createObjectURL(new Blob([report], {type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a'); a.href = url; a.download = 'filename-review.txt'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
