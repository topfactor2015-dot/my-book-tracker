import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHELF, moveBook, SHELF_LIMIT, shelfBooks, shelfLabels } from '../src/personalShelf.js';
import { layoutBooks } from '../src/shelfArt.js';
import { planSnapshot, validateLibrary } from '../src/snapshots.js';

const books = [
  { id: 8, title: 'Дюна', author: 'Фрэнк Герберт', format: 'ebook', status: 'read', totalPages: 670,
    rating: 5, summary: 'Запись', quotes: 'Цитата', coverUrl: 'data:image/png;base64,private', log: [{ pages: 10 }] },
  { id: 'book', title: 'Солярис', author: 'Станислав Лем' },
];
const shelf = { ...DEFAULT_SHELF, scene: 'winter', ids: ['book', 8] };

test('old backups work, shelf order survives JSON and safety snapshots', () => {
  const legacy = { books };
  assert.equal(validateLibrary(legacy), legacy);
  assert.deepEqual(shelfBooks(null, books), []);
  const data = { books, personalShelf: shelf };
  const record = planSnapshot([], data, 'import').record;
  const restored = validateLibrary(JSON.parse(JSON.stringify(record.data)));
  assert.deepEqual(restored.personalShelf, shelf);
  assert.deepEqual(shelfBooks(restored.personalShelf, restored.books), [books[1], books[0]]);
  assert.ok(planSnapshot([], { books: [], personalShelf: DEFAULT_SHELF }));
});

test('reject invalid shelves before replacing the library', () => {
  for (const patch of [{ name: '   ' }, { name: 'x'.repeat(41) }, { scene: '../file' },
    { ids: null }, { ids: [8, 8] }, { ids: [{}] }, { ids: [NaN] },
    { ids: Array.from({ length: SHELF_LIMIT + 1 }, (_, n) => n) }]) {
    assert.throws(() => validateLibrary({ books, personalShelf: { ...shelf, ...patch } }), /полка/);
  }
});

test('moving or taking a book off the shelf never changes the source book or library order', () => {
  const original = JSON.stringify(books);
  const next = moveBook(shelf.ids, 0, 1);
  assert.deepEqual(next, [8, 'book']);
  assert.deepEqual(moveBook(next, 0, -1), next);
  assert.deepEqual(moveBook(next, 1, 2), next);
  assert.deepEqual(shelf.ids, ['book', 8]);
  assert.deepEqual(shelfBooks(shelf, [books[0]]), [books[0]]);
  assert.deepEqual(shelfBooks({ ...shelf, ids: next.slice(1) }, books), [books[1]]);
  assert.equal(JSON.stringify(books), original);
});

test('only approved cover fields, no ratings, media, identifiers or notes, feed the postcard', () => {
  assert.deepEqual(shelfLabels([books[0]]), [{ title: 'Дюна', author: 'Фрэнк Герберт', pages: 670 }]);
});

test('the first book faces out and both rows stay clear of the plant and cat', () => {
  for (let count = 1; count <= SHELF_LIMIT; count++) {
    for (const pages of [1, 300, 9999]) {
      const row = layoutBooks(shelfLabels(Array.from({ length: count }, (_, n) => ({ title: 'Том ' + n, totalPages: pages }))));
      assert.equal(row.length, count);
      assert.equal(row[0].front, true);
      assert.equal(row[0].level, 0);
      row.forEach(({ x, y, w, h, level }, i) => {
        assert.ok(x >= (level ? 405 : 40) && x + w <= (level ? 1220 : 875));
        assert.ok(y > (level ? 640 : 35));
        assert.equal(y + h, level ? 1153 : 582);
        if (row[i-1]?.level === level) assert.ok(row[i-1].x + row[i-1].w <= x);
      });
    }
  }
});
