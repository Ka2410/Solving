import { planFromCourse, planFromPacks } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

const todayISO = new Date().toISOString().slice(0, 10);
$('cStart').value = todayISO;
$('pStart').value = todayISO;

function fmt(iso) {
  return iso ? iso : '—';
}

function showCourse() {
  errEl.textContent = '';
  try {
    const r = planFromCourse({
      courseDays: $('cDays').value,
      dosesPerDay: $('cDoses').value,
      packQty: $('cPack').value,
      startDate: $('cStart').value,
      packsHave: $('cHave').value
    });
    $('oPacks').textContent = r.packsNeeded;
    $('oTablets').textContent = r.totalTablets;
    $('oEnd').textContent = fmt(r.endDate);
    $('oBuy').textContent = fmt(r.buyBy);
    $('oShort').textContent = r.shortfallTablets > 0
      ? 'ينقص ' + r.shortfallTablets + ' قرصًا ≈ ' + r.shortfallDays + ' يومًا'
      : 'لا نقص';
    $('outCourse').hidden = false;
  } catch (e) {
    $('outCourse').hidden = true;
    errEl.textContent = 'تعذر الحساب: ' + e.message;
  }
}

function showPacks() {
  errEl.textContent = '';
  try {
    const r = planFromPacks({
      packs: $('pPacks').value,
      packQty: $('pPack').value,
      dosesPerDay: $('pDoses').value,
      startDate: $('pStart').value
    });
    if (!r.endDate) {
      $('o2End').textContent = '—';
      $('o2Days').textContent = '0';
      $('o2Tot').textContent = r.totalTablets;
      $('o2Buy').textContent = '—';
      $('o2Note').textContent = r.note;
    } else {
      $('o2End').textContent = fmt(r.endDate);
      $('o2Days').textContent = r.fullDays;
      $('o2Tot').textContent = r.totalTablets;
      $('o2Buy').textContent = fmt(r.buyBy);
      $('o2Note').textContent = r.partialDay
        ? 'آخر يوم جزئي: ستفتقر لجرعة كاملة فيه — اشترِ التالية قبل ذلك.'
        : 'الأقراص تكفي أيامًا كاملة بالضبط.';
    }
    $('outPacks').hidden = false;
  } catch (e) {
    $('outPacks').hidden = true;
    errEl.textContent = 'تعذر الحساب: ' + e.message;
  }
}

function switchTab(which) {
  const course = which === 'course';
  $('panelCourse').hidden = !course;
  $('panelPacks').hidden = course;
  $('tabCourse').classList.toggle('active', course);
  $('tabPacks').classList.toggle('active', !course);
  $('tabCourse').setAttribute('aria-selected', String(course));
  $('tabPacks').setAttribute('aria-selected', String(!course));
}

$('tabCourse').addEventListener('click', () => switchTab('course'));
$('tabPacks').addEventListener('click', () => switchTab('packs'));
$('goCourse').addEventListener('click', showCourse);
$('goPacks').addEventListener('click', showPacks);
