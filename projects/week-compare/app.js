import { compareWeeks } from './core.js';
const $ = id => document.getElementById(id);
function render() {
  $('error').textContent = ''; $('results').hidden = true;
  try {
    const result = compareWeeks($('date').value);
    for (const [key, value] of Object.entries(result)) {
      $(key + '-week').textContent = 'الأسبوع ' + value.week + ' / ' + value.year;
      $(key + '-range').textContent = value.start + ' — ' + value.end;
    }
    $('results').hidden = false;
  } catch (e) { $('error').textContent = e.message; }
}
$('date').addEventListener('input', render);
const now = new Date();
$('date').value = [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
render();
