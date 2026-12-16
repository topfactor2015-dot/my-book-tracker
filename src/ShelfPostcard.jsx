import { useEffect, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { makePostcard } from './shelfArt.js';

export default function ShelfPostcard({ canvas, name, scene }) {
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    let url;
    makePostcard(canvas, name, scene).then(file => {
      if (!active) return;
      url = URL.createObjectURL(file);
      setPreview({ file, url });
    }).catch(() => { if (active) setMessage('Не получилось подготовить открытку. Попробуйте ещё раз.'); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [canvas, name, scene]);

  if (!preview) return <p role="status">{message || 'Готовим открытку…'}</p>;
  const { url, file } = preview;
  const canShare = Boolean(navigator.share && navigator.canShare?.({ files: [file] }));
  async function send(action) {
    setBusy(true);
    setMessage('');
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError') setMessage(action === 'share'
        ? 'Не получилось открыть меню отправки. Сохраните PNG и отправьте его из галереи.'
        : 'Не получилось сохранить открытку. Выберите другую папку.');
    } finally { setBusy(false); }
  }
  return <>
    <img className="shelf-postcard" src={url} alt={'Открытка «' + name + '» с выбранными книгами'}/>
    <p>На открытке только название полки и выбранные книги в переплётах LibriMori. Личные фото, заметки и оценки останутся в дневнике.</p>
    <div className="shelf-actions">
      <a className={'shelf-btn' + (!canShare ? ' primary' : '')} href={url} download={file.name}><Download/> Скачать PNG</a>
      {canShare && <button className="shelf-btn primary" disabled={busy} onClick={() => send('share')}><Share2/> Отправить</button>}
    </div>
    {message && <p role="status">{message}</p>}
  </>;
}
