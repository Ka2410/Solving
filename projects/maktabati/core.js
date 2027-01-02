var STATUSES = ['toread', 'reading', 'done'];
var STATUS_LABELS = { toread: 'سأقرأه', reading: 'أقرؤه الآن', done: 'انتهيت' };

function progress(book) {
  var total = Number(book && book.totalPages);
  var read = Number(book && book.pagesRead) || 0;
  if (!isFinite(total) || total <= 0) return 0;
  var p = Math.floor((read / total) * 100);
  if (p < 0) return 0;
  if (p > 100) return 100;
  return p;
}

function validateBook(b) {
  var errors = [];
  if (!b || typeof b !== 'object') return ['كتاب غير صحيح'];
  if (typeof b.title !== 'string' || b.title.trim() === '') errors.push('عنوان الكتاب مطلوب');
  var total = Number(b.totalPages);
  if (!Number.isInteger(total) || total < 1 || total > 20000) errors.push('عدد الصفحات عدد صحيح بين 1 و20000');
  var read = Number(b.pagesRead);
  if (!Number.isInteger(read) || read < 0) errors.push('الصفحات المقروءة عدد صحيح لا يقل عن صفر');
  if (Number.isInteger(total) && Number.isInteger(read) && read > total) errors.push('المقروء لا يتجاوز عدد الصفحات');
  if (b.rating != null) {
    var r = Number(b.rating);
    if (!Number.isInteger(r) || r < 0 || r > 5) errors.push('التقييم من 0 إلى 5 أو اتركه فارغًا');
  }
  if (STATUSES.indexOf(b.status) < 0) errors.push('حالة الكتاب غير معروفة');
  return errors;
}

function finish(book) {
  var copy = Object.assign({}, book);
  copy.pagesRead = Number(book.totalPages);
  copy.status = 'done';
  return copy;
}

function stats(books) {
  var out = { count: 0, done: 0, reading: 0, toread: 0, pagesRead: 0, rated: 0, ratingSum: 0 };
  if (!Array.isArray(books)) return out;
  for (var i = 0; i < books.length; i++) {
    var b = books[i];
    out.count++;
    if (b.status === 'done') { out.done++; out.pagesRead += Number(b.totalPages) || 0; }
    else if (b.status === 'reading') { out.reading++; out.pagesRead += Number(b.pagesRead) || 0; }
    else out.toread++;
    if (b.rating != null && b.rating !== '' && isFinite(Number(b.rating))) { out.rated++; out.ratingSum += Number(b.rating); }
  }
  out.avgRating = out.rated ? Math.round((out.ratingSum / out.rated) * 10) / 10 : null;
  return out;
}

function sortBooks(books, key) {
  var arr = (books || []).slice();
  if (key === 'title') {
    arr.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'ar'); });
  } else if (key === 'progress') {
    arr.sort(function (a, b) { return progress(b) - progress(a); });
  } else if (key === 'rating') {
    arr.sort(function (a, b) {
      var ra = (a.rating == null || a.rating === '') ? -1 : Number(a.rating);
      var rb = (b.rating == null || b.rating === '') ? -1 : Number(b.rating);
      return rb - ra;
    });
  }
  return arr;
}

function escapeCsv(v) {
  var s = String(v);
  if (/[",،]/.test(s)) s = '"' + s.split('"').join('""') + '"';
  return s;
}

function toCSV(books) {
  var nl = String.fromCharCode(10);
  var out = ['العنوان,المؤلف,الحالة,الصفحات,المقروء,التقدم,التقييم'];
  for (var i = 0; i < books.length; i++) {
    var b = books[i];
    out.push([b.title, b.author || '', STATUS_LABELS[b.status] || b.status, b.totalPages, b.pagesRead, progress(b) + '%', b.rating == null ? '' : b.rating].map(escapeCsv).join(','));
  }
  return out.join(nl);
}

export { progress, validateBook, finish, stats, sortBooks, toCSV };
