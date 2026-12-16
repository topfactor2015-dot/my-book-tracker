export async function generateCover(title, author, annotation = '') {
  const endpoint = location.hostname === 'localhost' && location.protocol === 'https:'
    ? 'https://my-book-tracker-kappa.vercel.app/api/cover-generate'
    : '/api/cover-generate';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title.trim().slice(0, 180), annotation: String(annotation ?? '').trim().replace(/\s+/g, ' ').slice(0, 1200) }),
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok || !result.image) throw new Error(result.error || 'Не удалось создать обложку.');

  const image = new Image();
  image.src = result.image;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  const scale = Math.max(512 / image.naturalWidth, 768 / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  ctx.drawImage(image, (512 - width) / 2, (768 - height) / 2, width, height);
  const gradient = ctx.createLinearGradient(0, 450, 0, 768);
  gradient.addColorStop(0, 'transparent');
  gradient.addColorStop(0.55, '#100e10d9');
  gradient.addColorStop(1, '#100e10');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 450, 512, 318);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff5df';
  ctx.font = 'bold 35px Georgia, serif';
  const lines = [''];
  for (const word of title.trim().split(/\s+/)) {
    const index = lines.length - 1;
    const candidate = [lines[index], word].filter(Boolean).join(' ');
    if (lines[index] && ctx.measureText(candidate).width > 454) lines.push(word);
    else lines[index] = candidate;
  }
  const visible = lines.slice(0, 4);
  if (lines.length > 4) visible[3] += '…';
  visible.forEach((line, i) => ctx.fillText(line, 256, 672 - (visible.length - 1 - i) * 41, 454));
  ctx.font = '21px Georgia, serif';
  ctx.fillText(author || '', 256, 719, 454);
  return canvas.toDataURL('image/jpeg', 0.86);
}


