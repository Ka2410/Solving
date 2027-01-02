import test from 'node:test';
import assert from 'node:assert/strict';
import { progress, validateBook, finish, stats, sortBooks, toCSV } from '../core.js';

test('progress clamps and handles zero total', () => {
  assert.equal(progress({ totalPages: 200, pagesRead: 50 }), 25);
  assert.equal(progress({ totalPages: 100, pagesRead: 500 }), 100);
  assert.equal(progress({ totalPages: 0, pagesRead: 10 }), 0);
  assert.equal(progress(null), 0);
});

test('validateBook catches title, pages and rating problems', () => {
  assert.ok(validateBook({ title: '', totalPages: 0, pagesRead: -1, rating: 9, status: 'zzz' }).length >= 4);
  assert.ok(validateBook({ title: 'كتاب', totalPages: 100, pagesRead: 150, status: 'reading' }).some(e => e.includes('يتجاوز')));
  assert.deepEqual(validateBook({ title: 'كتاب', totalPages: 100, pagesRead: 0, rating: null, status: 'toread' }), []);
});

test('finish marks done with full pages', () => {
  const f = finish({ title: 'أ', totalPages: 300, pagesRead: 40, status: 'reading' });
  assert.equal(f.status, 'done');
  assert.equal(f.pagesRead, 300);
});

test('stats aggregates statuses, pages and average rating', () => {
  const s = stats([
    { title: 'أ', totalPages: 100, pagesRead: 100, status: 'done', rating: 4 },
    { title: 'ب', totalPages: 200, pagesRead: 50, status: 'reading' },
    { title: 'ج', totalPages: 150, pagesRead: 0, status: 'toread', rating: 5 },
  ]);
  assert.equal(s.count, 3);
  assert.equal(s.done, 1);
  assert.equal(s.reading, 1);
  assert.equal(s.pagesRead, 150);
  assert.equal(s.avgRating, 4.5);
});

test('sortBooks by title uses Arabic collation, rating sorts nulls last', () => {
  const books = [
    { title: 'بيت', totalPages: 10, pagesRead: 0, status: 'toread', rating: null },
    { title: 'ألف ليلة', totalPages: 10, pagesRead: 0, status: 'toread', rating: 5 },
  ];
  assert.equal(sortBooks(books, 'title')[0].title, 'ألف ليلة');
  assert.equal(sortBooks(books, 'rating')[0].rating, 5);
  assert.equal(sortBooks(books, 'rating')[1].rating, null);
});

test('toCSV includes header, progress and Arabic status labels', () => {
  const csv = toCSV([{ title: 'كتاب، بعنوان فاصلة', author: 'مؤلف', status: 'reading', totalPages: 200, pagesRead: 50, rating: null }]);
  const lines = csv.split(String.fromCharCode(10));
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('العنوان,المؤلف'));
  assert.ok(lines[1].includes('أقرؤه الآن'));
  assert.ok(lines[1].includes('"كتاب، بعنوان فاصلة"'));
  assert.ok(lines[1].includes('25%'));
});
