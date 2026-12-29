// طيرتي — ربط الواجهة
const $ = (id) => document.getElementById(id);
function num(id) { return Number($(id).value); }
function bool(id) { return $(id).checked; }
function render() {
  try {
    const r = eu261Compensation({
      scope: document.querySelector('input[name="scope"]:checked').value,
      distanceKm: num('distance'),
      delayMinutes: num('delay') * 60 + num('delayMin'),
      cancelled: bool('cancelled'),
      cancellationNoticeDays: bool('cancelled') ? num('notice') : null,
      extraordinary: bool('extraordinary'),
    });
    $('out').className = 'verdict ' + (r.eligible ? 'ok' : 'warn');
    $('out').textContent = r.eligible
      ? 'مؤهل تقديريًا لتعويض ' + r.amountEur + ' يورو — ' + r.reason
      : 'غير مؤهل تقديريًا: ' + r.reason;
    $('err').textContent = '';
  } catch (e) {
    $('err').textContent = e.message;
    $('out').textContent = '';
  }
  try {
    $('baggage-out').textContent = baggageStatus(num('bagDays')).note;
    $('baggage-out').className = 'verdict ' + (baggageStatus(num('bagDays')).status === 'lost' ? 'warn' : 'ok');
    $('bag-err').textContent = '';
  } catch (e) {
    $('bag-err').textContent = e.message;
    $('baggage-out').textContent = '';
  }
}
['distance', 'delay', 'delayMin', 'notice', 'bagDays'].forEach((id) => $(id).addEventListener('input', render));
document.querySelectorAll('input[name="scope"]').forEach((el) => el.addEventListener('change', render));
['cancelled', 'extraordinary'].forEach((id) => $(id).addEventListener('change', render));
render();
