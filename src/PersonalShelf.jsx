import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Library, Pencil, Plus, Search, Share2, Snowflake, Sun, X } from 'lucide-react';
import { moveBook, rowSplit, SHELF_LIMIT, shelfBooks, shelfLabels } from './personalShelf.js';
import { SIZE, drawBinding, drawShelf, layoutBooks } from './shelfArt.js';
import ShelfPostcard from './ShelfPostcard.jsx';
import './personalShelf.css';

function ShelfDialog({ title, children, close }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const element = ref.current;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={ref} className="shelf-dialog" aria-label={title}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="shelf-dialog-body">
      <header><h2>{title}</h2><button className="shelf-icon" aria-label="Закрыть" onClick={close}><X/></button></header>
      {children}
    </div>
  </dialog>;
}

const normalize = value => String(value ?? '').toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
function ChooseBooks({ books, ids, save }) {
  const [picked, setPicked] = useState(ids);
  const [query, setQuery] = useState('');
  const [onlyPicked, setOnlyPicked] = useState(false);
  const [limit, setLimit] = useState(40);
  const results = books.filter(book => (!onlyPicked || picked.includes(book.id)) &&
    normalize([book.title, book.author, book.seriesName].join(' ')).includes(normalize(query)));
  const full = picked.length === SHELF_LIMIT;
  return <>
    <label className="shelf-search"><Search/><input type="search" aria-label="Поиск книг для полки" placeholder="Название, автор или серия"
      value={query} onChange={event => { setQuery(event.target.value); setLimit(40); }}/></label>
    <div className="shelf-choices">
      <button aria-pressed={!onlyPicked} onClick={() => setOnlyPicked(false)}>Библиотека</button>
      <button aria-pressed={onlyPicked} onClick={() => setOnlyPicked(true)}>На полке · {picked.length}</button>
    </div>
    <div className="shelf-results">
      {results.slice(0, limit).map(book => {
        const pos = picked.indexOf(book.id);
        return <button key={book.id} aria-pressed={pos !== -1} disabled={pos === -1 && full}
          onClick={() => setPicked(pos === -1 ? [...picked, book.id] : picked.filter(id => id !== book.id))}>
          <span>{pos < 0 ? <Plus/> : pos + 1}</span>
          <div><strong>{book.title}</strong><p>{book.author}</p></div>
        </button>;
      })}
      {!results.length && <p>{query ? 'По этому запросу книг нет.' : 'Выберите книги в библиотеке.'}</p>}
      {results.length > limit && <button className="shelf-btn" onClick={() => setLimit(limit + 40)}>Показать ещё</button>}
    </div>
    <p role="status">{full ? 'Полка заполнена. Снимите одну книгу, чтобы поставить другую.' : 'Книги встанут в порядке выбора. Их можно будет переставить.'}</p>
    <button className="shelf-btn primary" onClick={() => save(picked)}><Check/> Готово · {picked.length} из {SHELF_LIMIT}</button>
  </>;
}

function Binding({ item, coverUrl }) {
  const ref = useRef(null);
  useLayoutEffect(() => drawBinding(ref.current, item), [item]);
  return <>
    <canvas ref={ref} width={item.w} height={item.h} aria-hidden="true"/>
    {item.front && coverUrl && <span className="shelf-cover">
      <img key={coverUrl} alt="" src={coverUrl} draggable={false} onError={event => { event.currentTarget.hidden = true; }}/>
    </span>}
  </>;
}

function Bookcase({ keeper: Keeper, garden, canvas, layout, selection, scene, ready, report, selected, select, move, arrivingId, onArrived }) {
  const drag = useRef(null);
  const [target, setTarget] = useState(-1);
  const stage = useRef(null);
  useLayoutEffect(() => {
    const image = new Image();
    report('loading');
    image.onload = () => {
      try {
        drawShelf(canvas.current, image, []);
        report('ready');
      } catch { report('error'); }
    };
    image.onerror = () => report('error');
    image.src = '/shelf/' + scene + '.webp';
    return () => { image.onload = image.onerror = null; };
  }, [canvas, scene, report]);

  useLayoutEffect(() => {
    if (ready !== 'ready' || arrivingId == null) return;
    const index = selection.findIndex(book => book.id === arrivingId);
    const binding = stage.current.querySelector('[data-shelf-index="' + index + '"]');
    if (binding && document.documentElement.dataset.motion !== 'off' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      binding.animate?.([
        { transform: 'translate(140%, 55%) rotate(6deg) scale(1.65)', opacity: 0, zIndex: 2 },
        { transform: 'translate(106%, 33%) rotate(5deg) scale(1.5)', opacity: 1, offset: .26 },
        { transform: 'translate(2%, -6%) rotate(-1.5deg) scale(1.05)', opacity: 1, offset: .78 },
        { transform: 'none', opacity: 1, zIndex: 2 },
      ], { duration: 840, easing: 'cubic-bezier(.37,.08,.23,1)' });
    }
    onArrived();
  }, [arrivingId, ready, selection, onArrived]);

  function pointerDown(event, i) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, i, x: event.clientX, y: event.clientY };
  }
  function dragBook(event) {
    const start = drag.current;
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 6) return;
    start.moved = true;
    const button = event.currentTarget;
    button.classList.add('carrying');
    button.style.setProperty('--shift', 'translate(' + dx + 'px,' + dy + 'px)');
    setTarget(position(event));
  }
  function position(event) {
    const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-shelf-index]');
    return hit ? Number(hit.dataset.shelfIndex) : -1;
  }
  function endDrag(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.classList.remove('carrying');
    event.currentTarget.style.removeProperty('--shift');
    setTarget(-1);
    if (event.type === 'pointerup') {
      const end = position(event);
      if (end !== -1 && end !== start.i) move(start.i, end);
      else if (end === start.i) select(start.i);
    }
  }
  const pct = n => (100 * n / SIZE) + '%';
  return <div className="shelf-stage" ref={stage}>
    {Keeper && <Keeper garden={garden}/>}<canvas ref={canvas} width={SIZE} height={SIZE} aria-hidden="true"/>
    {ready === 'error' && <p role="alert">Фон не загрузился. Переключите оформление или обновите страницу.</p>}
    {ready === 'ready' && layout.map(({ x, y, w, h, book }, i) =>
      <button key={selection[i].id} data-shelf-index={i} className="shelf-hit" aria-pressed={selected === i}
        aria-label={book.title + ' — ' + book.author} title={book.title + ' — ' + book.author}
        style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h) }}
        data-target={target === i} onClick={event => { if (!event.detail) select(i); }}
        onPointerDown={event => pointerDown(event, i)}
        onPointerMove={dragBook}
        onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
      ><Binding item={layout[i]} coverUrl={selection[i].coverUrl}/></button>)}
  </div>;
}

export default function PersonalShelf({ pages,page,createPage,goPage,keeper, garden, books, shelf, onChange, onNew, onOpen, arrivingId, onArrived }) {
  const [dialog, setDialog] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [ready, report] = useState('loading');
  const canvas = useRef(null);
  const [postcard, setPostcard] = useState(null);
  const Group=keeper;
  const group=(garden?.residents?.length||0)>1;
  const elsewhere=new Set(pages.flatMap((item,i)=>i===page?[]:item.ids));
  const selection = useMemo(() => shelfBooks(shelf, books), [shelf.ids, books]);
  const layout = useMemo(() => layoutBooks(shelfLabels(selection), !!keeper&&!group), [selection, keeper,group]);
  const ids = selection.map(book => book.id);
  const index = ids.indexOf(selectedId);
  const selected = selection[index];
  const count = ids.length;
  const close = () => { setDialog(''); setPostcard(null); };
  const preview = async () => {
    // User-provided covers may be private photos or cross-origin. Draw a clean, offline-only edition.
    const picture = document.createElement('canvas');
    picture.width = picture.height = SIZE;
    drawShelf(picture, canvas.current, layout);
    const arts=canvas.current.closest('.personal-shelf').querySelectorAll('.keeper-seat svg');
    const ctx=picture.getContext('2d');
    if(arts.length>1){
      const copy=document.createElement('canvas');
      copy.width=copy.height=SIZE;
      copy.getContext('2d').drawImage(picture,0,0);
      ctx.fillStyle='#271915';ctx.fillRect(0,0,SIZE,SIZE);
      ctx.drawImage(copy,109,0,1036,1036);
      ctx.fillStyle='#92603c';ctx.fillRect(0,1225,SIZE,29);
      ctx.fillStyle='#d5a26c';ctx.fillRect(0,1225,SIZE,5);
    }
    for(const [i,art] of arts.entries()){
      const sprite = art.cloneNode(true);
      sprite.setAttribute('xmlns','http://www.w3.org/2000/svg');
      sprite.setAttribute('width','640'); sprite.setAttribute('height','460');
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(sprite));
      await img.decode();
      if(arts.length===1)ctx.drawImage(img,660,326,400,288);
      else ctx.drawImage(img,(SIZE-arts.length*277)/2+i*277,1046,277,199);
    }
    setPostcard(picture);
    setDialog('share');
  };
  const save = patch => { onChange({ ...shelf, ids, ...patch }); close(); };
  const select = i => setSelectedId(i === index ? null : ids[i]);
  const move = (from, to) => {
    save({ ids: moveBook(ids, from, to) });
    setSelectedId(ids[from]);
  };

  return <section className="personal-shelf" aria-label="Моя полка">
    <header>
      <button className="shelf-heading" onClick={() => setDialog('name')} aria-label="Переименовать полку">
        <h2>{shelf.name}</h2><Pencil/>
      </button>
      <span>{count} из {SHELF_LIMIT}</span>
    </header>
    {(pages.length>1||count===SHELF_LIMIT)&&<nav className="shelf-pages" aria-label="Книжные полки">
      <button disabled={!page} aria-label="Предыдущая полка" onClick={()=>goPage(page-1)}><ArrowLeft/></button>
      <span>Полка {page+1} из {pages.length}</span>
      {page<pages.length-1?<button aria-label="Следующая полка" onClick={()=>goPage(page+1)}><ArrowRight/></button>:count===SHELF_LIMIT?<button onClick={createPage}>＋ Полка {pages.length+1}</button>:<span/>}
    </nav>}
    <Bookcase keeper={group?null:keeper} {...{ garden, canvas, layout, selection, ready, report, select, move, arrivingId, onArrived }} scene={shelf.scene} selected={index}/>
    {group&&keeper&&<Group garden={garden}/>}
    <div className="shelf-tools">
      <div className="shelf-choices" role="group" aria-label="Оформление полки">
        <button aria-pressed={shelf.scene === 'oak'} onClick={() => save({ scene: 'oak' })}><Sun/> Тёплый дуб</button>
        <button aria-pressed={shelf.scene === 'winter'} onClick={() => save({ scene: 'winter' })}><Snowflake/> Зимний вечер</button>
      </div>
      {!count && <div className="shelf-invite">
        <h3>Какие книги хочется держать рядом?</h3>
        <p>{books.length ? 'Соберите подборку из библиотеки. Дайте ей имя и отправьте друзьям открытку.' : 'Добавьте первую книгу. Даже без фотографии у неё будет свой переплёт.'}</p>
      </div>}
      <div className="shelf-actions">
        {books.length > 0 && <button className={'shelf-btn' + (!count ? ' primary' : '')} onClick={() => setDialog('pick')}><Library/> Выбрать книги</button>}
        {count > 0 && <button className="shelf-btn primary" onClick={preview} disabled={ready !== 'ready'}><Share2/> Поделиться</button>}
        {!books.length && <button className="shelf-btn primary" onClick={onNew}><Plus/> Добавить первую книгу</button>}
      </div>
      {count > 0 && (selected ? <div className="shelf-current">
        <div className="shelf-meta">
          <button onClick={() => onOpen(selected)} aria-label={'Открыть книгу — ' + selected.title}>
            <BookOpen/><div><strong>{selected.title}</strong><p>{selected.author}</p></div>
          </button>
          <button className="shelf-icon" aria-label="Снять выделение" onClick={() => setSelectedId(null)}><X/></button>
        </div>
        <div className="shelf-actions">
          <button className="shelf-icon" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label="Сдвинуть влево"><ArrowLeft/></button>
          <span aria-live="polite">{index + 1} / {count}</span>
          <button className="shelf-icon" disabled={index === count - 1} onClick={() => move(index, index + 1)} aria-label="Сдвинуть вправо"><ArrowRight/></button>
          {!layout[index].front && <button className="shelf-btn" onClick={() => move(index, index < rowSplit(count) ? 0 : count - 1)}>Обложкой вперёд</button>}
        </div>
        <button className="shelf-link remove" onClick={() => { save({ ids: ids.filter(id => id !== selectedId) }); setSelectedId(null); }}>Снять с полки</button>
      </div> : <p>Нажмите на книгу, чтобы открыть или переставить её. Можно перетащить книгу на место другой.</p>)}
      {books.length > 0 && count < SHELF_LIMIT && <button className="shelf-link" onClick={onNew}><Plus/> Добавить новую книгу</button>}
    </div>

    {dialog === 'pick' && <ShelfDialog title="Выбрать книги" close={close}>
      <ChooseBooks books={books.filter(book=>!elsewhere.has(book.id))} ids={ids} save={picked => { save({ ids: picked }); setSelectedId(null); }}/>
    </ShelfDialog>}
    {dialog === 'name' && <ShelfDialog title="Название полки" close={close}>
      <form onSubmit={event => {
        event.preventDefault();
        const name = event.currentTarget.elements.shelfName.value.trim().replace(/\s+/g, ' ');
        if (name) save({ name });
      }}>
        <input aria-label="Название полки" name="shelfName" defaultValue={shelf.name} maxLength={40} required pattern=".*\S.*"/>
        <p>Это название будет видно на открытке.</p>
        <button className="shelf-btn primary">Сохранить</button>
      </form>
    </ShelfDialog>}
    {dialog === 'share' && <ShelfDialog title="Открытка для друзей" close={close}>
      <ShelfPostcard canvas={postcard} name={shelf.name} scene={shelf.scene}/>
    </ShelfDialog>}
  </section>;
}
