// ضغطتي — ربط الواجهة
const $ = (id) => document.getElementById(id);
let entries = [];
function readEntry() {
  const period = document.querySelector('input[name="period"]:checked').value;
  return {
    period,
    sys1: Number($('sys1').value), dia1: Number($('dia1').value),
    sys2: Number($('sys2').value), dia2: Number($('dia2').value),
  };
}
function render() {
  const tbody = $('log');
  tbody.innerHTML = '';
  try {
    for (const e of entries) {
      const a = entryAvg(e.sys1, e.dia1, e.sys2, e.dia2);
      const tr = document.createElement('tr');
      const cells = [e.period === 'am' ? 'صباحًا' : 'مساءً', a.sys + '/' + a.dia, categorize(a.sys, a.dia).label];
      for (const c of cells) {
        const td = document.createElement('td');
        td.textContent = c;
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    const w = weekSummary(entries);
    if (w.count === 0) {
      $('summary').textContent = 'سجّل جلسة واحدة على الأقل ليظهر ملخص الأسبوع.';
      $('summary').className = 'verdict warn';
    } else {
      $('summary').className = 'verdict ' + (w.category.key === 'crisis' ? 'bad' : w.category.key === 'stage2' || w.category.key === 'stage1' ? 'warn' : 'ok');
      $('summary').textContent = 'متوسط ' + w.count + ' جلسة: ' + w.avgSys + '/' + w.avgDia + ' — ' + w.category.label;
      $('doctor').hidden = false;
      $('doctor').textContent = 'تقرير للطبيب: ' + w.count + ' جلسة قياس (صباحًا ' + w.byPeriod.am + '، مساءً ' + w.byPeriod.pm + ')، متوسط القراءتين في كل جلسة ثم متوسط الجلسات = ' + w.avgSys + '/' + w.avgDia + ' (' + w.category.label + ').';
    }
    $('err').textContent = '';
  } catch (e) {
    $('err').textContent = e.message;
  }
}
$('add').addEventListener('click', () => {
  $('err').textContent = '';
  try {
    entries.push(readEntry());
    render();
  } catch (e) {
    $('err').textContent = e.message;
  }
});
$('print').addEventListener('click', () => window.print());
$('missed').textContent = 'المنهج من إرشادات AHA: اجلس مستريحًا 5 دقائق، ظهرك مدعوم وقدماك مستويتان، بلا قهوة أو تدخين 30 دقيقة قبل القياس، ثم قياسان بينهما دقيقة واحسب متوسطهما.';
render();
