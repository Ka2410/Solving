import { parseAvailability, sharedWindows, calendarEvent } from './core.js';
const $ = id => document.getElementById(id);
const example = 'ليلى | 2026-12-30T10:00+02:00 | 2026-12-30T12:00+02:00\nعمر | 2026-12-30T09:30+01:00 | 2026-12-30T11:00+01:00';
const fmt = new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' });
function download(start, minutes) {
  const url = URL.createObjectURL(new Blob([calendarEvent(start, minutes)], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'shared-meeting.ics'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function clear() { $('results').replaceChildren(); $('error').textContent = ''; $('status').textContent = 'أعد الحساب بعد تعديل الفترات.'; }
$('input').addEventListener('input', clear); $('duration').addEventListener('input', clear);
$('example').addEventListener('click', () => { $('input').value = example; clear(); $('input').focus(); });
$('calculate').addEventListener('click', () => {
  clear();
  try {
    const minutes = Number($('duration').value), people = parseAvailability($('input').value);
    const windows = sharedWindows(people, minutes);
    $('status').textContent = windows.length ? `وجدنا ${windows.length} فترة تناسب الجميع.` : 'لا توجد فترة مشتركة تكفي للمدة المطلوبة.';
    for (const [start, end] of windows) {
      const item = document.createElement('li'), label = document.createElement('span'), button = document.createElement('button');
      label.textContent = `${fmt.format(start)} إلى ${fmt.format(end)}`;
      button.type = 'button'; button.textContent = 'تقويم لأول موعد'; button.addEventListener('click', () => download(start, minutes));
      item.append(label, button); $('results').append(item);
    }
  } catch (error) { $('error').textContent = error.message; $('status').textContent = 'تعذّر الحساب.'; }
});
