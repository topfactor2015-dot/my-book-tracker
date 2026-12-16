export const SHELF_LIMIT = 12;
export const DEFAULT_SHELF = { name: 'Моя книжная полка', scene: 'oak', ids: [] };

export function validateShelf(shelf) {
  if (shelf == null) return;
  if(shelf.more!==undefined && (!Array.isArray(shelf.more)||shelf.more.some(page=>!page||page.more!==undefined)))throw Error('Некорректная книжная полка');
  for(const other of shelf.more||[])validateShelf(other);
  const all=[shelf,...(shelf.more||[])].flatMap(page=>page.ids);
  if(new Set(all).size!==all.length)throw Error('Некорректная книжная полка');
  if (!['oak', 'winter'].includes(shelf.scene) ||
      typeof shelf.name !== 'string' || !shelf.name.trim() || shelf.name.length > 40 ||
      !Array.isArray(shelf.ids) || shelf.ids.length > SHELF_LIMIT ||
      shelf.ids.some(id => typeof id !== 'string' && !Number.isFinite(id)) ||
      new Set(shelf.ids).size !== shelf.ids.length) {
    throw new Error('В файле некорректная книжная полка.');
  }
}

// The shelf owns just its presentation and ordered references, never a copy of the books.
export function shelfBooks(shelf, books) {
  const index = new Map(books.map(book => [book.id, book]));
  return (shelf?.ids ?? []).map(id => index.get(id)).filter(Boolean);
}

export function moveBook(ids, from, to) {
  if (from === to || from < 0 || from >= ids.length || to < 0 || to >= ids.length) return ids;
  const order = ids.slice();
  order.splice(to, 0, ...order.splice(from, 1));
  return order;
}

// The same limited fields feed both the interactive drawing and its PNG.
export function shelfLabels(selection) {
  return selection.map(({ title, author, totalPages }) => ({
    title: String(title || 'Без названия').trim().replace(/\s+/g, ' '),
    author: String(author || '').trim().replace(/\s+/g, ' '),
    pages: Math.min(1000, Math.max(0, Number(totalPages) || 300)),
  }));
}

export function rowSplit(count) {
  return count < 3 ? count : Math.ceil(count / 2);
}

export function shelfPages(shelf,books){
 const {more=[],...first}=shelf;
 const available=new Set(books.map(b=>b.id));
 return [first,...more].map(page=>({...page,ids:page.ids.filter(id=>available.has(id))}));
}
export function collectPages([first,...more]){
 return more.length?{...first,more}:first;
}
export function blankPage(pages){
 return {...DEFAULT_SHELF,name:'Полка '+(pages.length+1),scene:pages.at(-1).scene};
}
