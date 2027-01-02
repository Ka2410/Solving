import { targetLux, validateInputs, requiredLumens, ledWatts, plan } from './core.js';

var msg = document.getElementById('msg');
var outBox = document.getElementById('plan-out');

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function render() {
  var p = plan(
    document.getElementById('room').value,
    document.getElementById('area').value,
    document.getElementById('uf').value
  );
  if (p.errors.length) {
    showMessage(p.errors.join('، '), true);
    outBox.innerHTML = '';
    return;
  }
  showMessage('', false);
  document.getElementById('lux-note').textContent = 'المستهدف لهذه الغرفة: ' + p.lux + ' لكس';
  var t = targetLux(document.getElementById('room').value);
  var html = '<table><tbody>' +
    '<tr><th scope="row">الغرفة</th><td>' + p.room + '</td></tr>' +
    '<tr><th scope="row">الإضاءة المستهدفة</th><td>' + p.lux + ' لكس</td></tr>' +
    '<tr><th scope="row">المساحة</th><td>' + p.area + ' م²</td></tr>' +
    '<tr><th scope="row">التدفق المطلوب (نظري)</th><td>' + p.netLumens + ' لومن</td></tr>' +
    '<tr><th scope="row">التدفق العملي المقترح</th><td><strong>' + p.practicalLumens + ' لومن</strong></td></tr>' +
    '<tr><th scope="row">لمبة LED بكفاءة 90 لومن/واط</th><td>نحو ' + p.ledWatts + ' واط (أو مجموع لمبات يعادل ذلك)</td></tr>' +
    '</tbody></table>';
  html += '<h3 class="comparison-title">مقارنة أنواع المصابيح لنفس التدفق</h3><table><thead><tr><th>النوع</th><th>الاستطاعة التقريبية</th></tr></thead><tbody>';
  p.comparison.forEach(function (c) { html += '<tr><td>' + c.type + '</td><td>' + (c.watts == null ? '—' : c.watts + ' واط') + '</td></tr>'; });
  html += '</tbody></table>';
  outBox.innerHTML = html;
}

document.getElementById('room').addEventListener('change', function () {
  var t = targetLux(document.getElementById('room').value);
  document.getElementById('lux-note').textContent = t ? 'المستهدف لهذه الغرفة: ' + t.lux + ' لكس' : '';
  render();
});
document.getElementById('area').addEventListener('input', render);
document.getElementById('uf').addEventListener('input', render);
document.getElementById('print-btn').addEventListener('click', function () { window.print(); });

render();
