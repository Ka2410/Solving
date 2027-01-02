const DAY = 86400000;
const date = (y,m,d) => new Date(Date.UTC(y,m-1,d));
const shift = (d,n) => new Date(d.getTime() + n * DAY);
const monday = d => shift(d,-((d.getUTCDay()+6)%7));
const isoFirst = y => monday(date(y,1,4));
function iso(d) {
  const start = monday(d), year = shift(start,3).getUTCFullYear();
  return {year, week: 1 + Math.round((start - isoFirst(year))/(7*DAY)), start, end:shift(start,6)};
}
function sunday(d) {
  const year = d.getUTCFullYear(), first = date(year,1,1);
  const start = shift(d,-d.getUTCDay());
  const day = Math.round((d-first)/DAY);
  return {year, week:1 + Math.floor((day+first.getUTCDay())/7), start, end:shift(start,6)};
}
export function compareWeeks(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new Error('اختر تاريخًا صالحًا');
  const [y,m,day] = text.split('-').map(Number), d = date(y,m,day);
  if (y < 1900 || y > 2099 || d.getUTCFullYear() !== y || d.getUTCMonth()+1 !== m || d.getUTCDate() !== day) throw new Error('التاريخ خارج النطاق أو غير صالح');
  const format = x => x.toISOString().slice(0,10);
  const clean = x => ({year:x.year,week:x.week,start:format(x.start),end:format(x.end)});
  return {iso:clean(iso(d)), sunday:clean(sunday(d))};
}
