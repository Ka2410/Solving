// جرعاتي — ربط الواجهة
const $ = (id) => document.getElementById(id);
const EXAMPLE = 'دواء الضغط | حبة 5 مجم | 08:00,20:00 | مع الطعام\nدواء السكر | حبة 850 مجم | 08:00,14:00,20:00';
function render() {
  const out = $('schedule');
  out.innerHTML = '';
  try {
    const s = buildSchedule($('meds').value);
    $('err').textContent = '';
    $('counts').textContent = s.medCount + ' أدوية · ' + s.doseCount + ' جرعة في اليوم';
    for (const slot of s.slots) {
      const li = document.createElement('li');
      const time = document.createElement('span');
      time.className = 'time';
      time.textContent = slot.time;
      li.appendChild(time);
      for (const it of slot.items) {
        const div = document.createElement('div');
        div.className = 'med';
        const b = document.createElement('strong');
        b.textContent = it.name + ' — ' + it.dose;
        div.appendChild(b);
        const food = document.createElement('span');
        food.className = 'food';
        food.textContent = FOOD_LABELS[it.food];
        div.appendChild(food);
        li.appendChild(div);
      }
      out.appendChild(li);
    }
  } catch (e) {
    $('err').textContent = e.message;
    $('counts').textContent = '';
  }
}
$('meds').addEventListener('input', render);
$('example').addEventListener('click', () => { $('meds').value = EXAMPLE; render(); });
$('print').addEventListener('click', () => window.print());
$('missed').textContent = missedDoseNote();
$('missed-note').textContent = missedDoseNote();
render();
