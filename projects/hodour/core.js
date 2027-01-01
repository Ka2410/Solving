export const CODES = [
  { value: 0, mark: '✓', label: 'حاضر' },
  { value: 1, mark: 'غ', label: 'غائب' },
  { value: 2, mark: 'ت', label: 'متأخر' },
  { value: 3, mark: 'ع', label: 'بعذر' },
  { value: 4, mark: '', label: 'فارغ' },
];
export const WEEK_DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

export function monthGrid(year, month, weekdays) {
  const y = Number(year), m = Number(month);
  if (!Number.isInteger(y) || y < 1900 || y > 2100) throw new Error('السنة بين 1900 و2100.');
  if (!Number.isInteger(m) || m < 1 || m > 12) throw new Error('الشهر بين 1 و12.');
  if (!Array.isArray(weekdays) || weekdays.length !== 7 || !weekdays.some(Boolean)) throw new Error('اختر يوم دراسة واحدًا على الأقل.');
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const grid = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (weekdays[dow]) grid.push({ day: d, dow });
  }
  if (grid.length > 31) throw new Error('عدد أيام غير منطقي.');
  return { year: y, month: m, daysInMonth, columns: grid };
}

export function parseRoster(text) {
  const names = String(text || '').split(String.fromCharCode(10)).map(line => line.trim()).filter(Boolean);
  if (!names.length) throw new Error('أدخل أسماء الطلاب، اسمًا في كل سطر.');
  if (names.length > 60) throw new Error('الحد 60 اسمًا في الورقة.');
  for (const name of names) {
    if (name.length > 40) throw new Error('الاسم أطول من 40 حرفًا: ' + name.slice(0, 12) + '…');
  }
  const seen = new Set();
  for (const name of names) {
    if (seen.has(name)) throw new Error('الاسم مكرر: ' + name);
    seen.add(name);
  }
  return names;
}

export function emptyMarks(students, days) {
  if (!Array.isArray(students) || !students.length || !Number.isInteger(days) || days < 1 || days > 31) throw new Error('أبعاد غير صالحة.');
  return students.map(() => new Array(days).fill(4));
}

export function cycleMark(current) {
  const c = Number(current);
  if (!Number.isInteger(c) || c < 0 || c > 4) throw new Error('رمز غير معروف.');
  return (c + 1) % 5;
}

export function studentTotals(marks) {
  if (!Array.isArray(marks) || !marks.length) throw new Error('لا توجد بيانات.');
  return marks.map(row => {
    if (!Array.isArray(row)) throw new Error('صف غير صالح.');
    const counts = { present: 0, absent: 0, late: 0, excused: 0, empty: 0 };
    row.forEach(mark => {
      if (mark === 0) counts.present += 1;
      else if (mark === 1) counts.absent += 1;
      else if (mark === 2) counts.late += 1;
      else if (mark === 3) counts.excused += 1;
      else counts.empty += 1;
    });
    return counts;
  });
}

export function dayTotals(marks) {
  if (!Array.isArray(marks) || !marks.length) throw new Error('لا توجد بيانات.');
  const days = marks[0].length;
  const out = [];
  for (let d = 0; d < days; d++) {
    const counts = { present: 0, absent: 0, late: 0, excused: 0, empty: 0 };
    marks.forEach(row => {
      const mark = row[d];
      if (mark === 0) counts.present += 1;
      else if (mark === 1) counts.absent += 1;
      else if (mark === 2) counts.late += 1;
      else if (mark === 3) counts.excused += 1;
      else counts.empty += 1;
    });
    out.push(counts);
  }
  return out;
}