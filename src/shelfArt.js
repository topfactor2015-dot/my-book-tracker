import { rowSplit } from './personalShelf.js';

// Coordinates are shared by the two paintings, touch targets and printable card.
export const SIZE = 1254;
const cloth = ['#15504b', '#8e3841', '#284872', '#ac572e', '#614569', '#40634c', '#503045', '#893e29', '#276477', '#135b57'];
const serif = 'Georgia, "Times New Roman", serif';
const gilt = '#f6d393';

function seedOf(text) {
  let n = 0;
  for (const char of text) n = (Math.imul(n, 31) + char.codePointAt(0)) >>> 0;
  return n;
}

export function layoutBooks(labels, occupied = false) {
  const split = rowSplit(labels.length);
  const items = [];
  for (const [level, row] of [labels.slice(0, split), labels.slice(split)].entries()) {
    const widths = row.map((book, i) => {
      const front = i === (level ? row.length - 1 : 0);
      return front ? 285 : 81 + Math.round(book.pages / 18);
    });
    const total = widths.reduce((a, b) => a + b, 0);
    const scale = Math.min(1, (level ? 790 : occupied ? 698 : 817) / total);
    let x = level ? 1210 - Math.round(total * scale) : 44;
    row.forEach((book, i) => {
      const seed = seedOf(book.title + book.author);
      const front = widths[i] === 285;
      const w = Math.round(widths[i] * scale);
      const h = front ? 438 : 344 + seed % 87 + Math.round(book.pages / 35);
      let color = cloth[seed % cloth.length];
      if (color === items.at(-1)?.color) color = cloth[(seed + 3) % cloth.length];
      items.push({ x, y: (level ? 1153 : 582) - h, w, h, color, seed, front, level, book });
      x += w;
    });
  }
  return items;
}

function gradient(ctx, width, stops) {
  const shade = ctx.createLinearGradient(0, 0, width, 0);
  for (const [offset, color] of stops) shade.addColorStop(offset, color);
  return shade;
}

function textLines(ctx, text, width, maxSize, minSize, maxLines) {
  const words = text.slice(0, 200).split(' ');
  for (let size = maxSize; size >= minSize; size -= 2) {
    ctx.font = 'bold ' + size + 'px ' + serif;
    const lines = [''];
    for (const word of words) {
      const next = (lines.at(-1) + ' ' + word).trim();
      if (lines.at(-1) && ctx.measureText(next).width > width) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    const fits = lines.length <= maxLines && lines.every(line => ctx.measureText(line).width <= width);
    if (fits || size < minSize + 2) {
      if (lines.length > maxLines) lines.splice(maxLines - 1, Infinity, lines.slice(maxLines - 1).join(' '));
      return { size, lines };
    }
  }
}

function lettering(ctx, text, width, y, maxSize, minSize, maxLines) {
  const { size, lines } = textLines(ctx, text, width, maxSize, minSize, maxLines);
  lines.forEach((line, i) => {
    let copy = line;
    while (ctx.measureText(copy).width > width * 1.33) copy = copy.slice(0, -2) + '…';
    ctx.fillText(copy, 0, y + (i - (lines.length - 1) / 2) * size * 1.04, width);
  });
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const length = i % 2 ? r * .27 : r;
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
  }
  ctx.closePath();
  ctx.fill();
}

// Small foil illustrations, with a different landscape on each featured binding.
function cover(ctx, { w, h, book, level, color, seed }) {
  ctx.translate(w / 2 + 5, 0);
  ctx.strokeStyle = gilt;
  ctx.lineWidth = 2;
  for (const inset of [15, 21]) ctx.strokeRect(-w / 2 + inset, inset, w - inset * 2, h - inset * 2);
  ctx.fillStyle = gilt;
  for (const side of [-1, 1]) {
    star(ctx, side * (w / 2 - 20), 20, 10);
    star(ctx, side * (w / 2 - 20), h - 20, 10);
  }
  ctx.font = '23px ' + serif;
  ctx.fillText(book.author.slice(0, 60), 0, 58, w - 64);
  star(ctx, 0, 88, 8);
  ctx.fillStyle = '#fff3d4';
  lettering(ctx, book.title, w - 62, 165, 42, 26, 4);
  ctx.save();
  ctx.translate(0, 322);
  ctx.beginPath();
  ctx.arc(0, 0, 73, 0, Math.PI * 2);
  ctx.stroke();
  ctx.clip();
  ctx.fillStyle = '#160d2b45';
  ctx.fillRect(-75, -75, 150, 150);
  ctx.fillStyle = gilt;
  ctx.beginPath();
  ctx.arc(level ? -19 : 21, -28, 22, 0, Math.PI * 2);
  ctx.fill();
  if (level) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(-10, -35, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = gilt;
  for (let i = 0; i < 14; i++) star(ctx, (seed + i * 31) % 121 - 60, -8 - (i * 13) % 56, i % 3 + 1.5);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#edc586', '#bb8957', color, '#201e29'][i];
    ctx.beginPath();
    for (let x = -76; x <= 76; x += 2) {
      const y = Math.cos((x + i * 47 + seed) / 19) * 13 + Math.cos(x / 8 + i) * 4 + 16 * i;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(76, 80);
    ctx.lineTo(-76, 80);
    ctx.fill();
  }
  ctx.restore();
}

function spine(ctx, { w, h, book, seed }) {
  ctx.fillStyle = gilt;
  for (const y of [12, 19, h - 20, h - 13]) ctx.fillRect(0, y, w, 2);
  star(ctx, w / 2, h - 44, 13);
  if (seed % 2) for (const x of [w / 2 - 19, w / 2 + 19]) star(ctx, x, h - 44, 4);
  ctx.translate(w / 2, h / 2 - 18);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#fff4da';
  lettering(ctx, book.title, h - 104, 0, 35, 24, 2);
}

function paintBook(ctx, item, fabric) {
  ctx.save();
  const { x, y, w, h, color, front } = item;
  ctx.translate(x, y);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(0, 0, w, h, [7, 7, 4, 4]);
  else ctx.rect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.shadowColor = '#1c0c06ad';
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 21;
  ctx.fill();
  ctx.shadowOffsetX = 0;
  ctx.shadowBlur = 5;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.clip();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (front) cover(ctx, item);
  else spine(ctx, item);
  ctx.restore();
  ctx.fillStyle = fabric;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = gradient(ctx, w, front
    ? [[0, '#0009'], [.024, '#fffffa44'], [.045, '#170c1266'], [.06, '#ffefc624'], [.8, '#0000'], [.99, '#0002'], [1, '#0008']]
    : [[0, '#000b'], [.09, '#0002'], [.19, '#fff3b638'], [.38, '#fff9cf15'], [.6, '#0000'], [.92, '#1608034a'], [1, '#000b']]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff1c855';
  ctx.fillRect(2, 1, w - 4, 3);
  ctx.fillStyle = '#12070866';
  ctx.fillRect(0, h - 4, w, 4);
  ctx.restore();
}

function linen(ctx) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 6;
  const t = tile.getContext('2d');
  t.fillStyle = '#fff7de0a';
  t.fillRect(0, 0, 1, 6);
  t.fillRect(3, 0, 1, 6);
  t.fillStyle = '#170d180f';
  t.fillRect(0, 0, 6, 1);
  t.fillRect(0, 3, 6, 1);
  return ctx.createPattern(tile, 'repeat');
}

export function drawShelf(canvas, background, layout) {
  const ctx = canvas.getContext('2d');
  ctx.drawImage(background, 0, 0, SIZE, SIZE);
  const fabric = linen(ctx);
  // Paint from right to left so the binding highlights remain visible.
  for (const item of [...layout].reverse()) paintBook(ctx, item, fabric);
}

export function drawBinding(canvas, binding) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  paintBook(ctx, { ...binding, x: 0, y: 0 }, linen(ctx));
}

export function makePostcard(canvas, name, scene) {
  const card = document.createElement('canvas');
  card.width = 1200;
  card.height = 1500;
  const ctx = card.getContext('2d');
  const winter = scene === 'winter';
  ctx.fillStyle = winter ? '#122638' : '#f9efda';
  ctx.fillRect(0, 0, 1200, 1500);
  ctx.fillStyle = winter ? '#f1dab0' : '#563921';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(600, 129);
  lettering(ctx, name, 1040, 0, 83, 54, 2);
  ctx.restore();
  ctx.drawImage(canvas, 48, 247, 1104, 1104);
  ctx.font = 'bold 42px ' + serif;
  ctx.fillText('LibriMori', 600, 1422);
  for (const side of [-1, 1]) {
    star(ctx, 600 + side * 141, 1422, 13);
    ctx.fillRect(600 + side * 310 - 136, 1421, 272, 2);
  }
  return new Promise((resolve, reject) => card.toBlob(blob => {
    if (blob) resolve(new File([blob], 'LibriMori.png', { type: 'image/png' }));
    else reject(new Error('Не удалось создать открытку.'));
  }, 'image/png'));
}
