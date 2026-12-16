const styles = {
  vintage: 'vintage book illustration, textured ink, muted jewel tones',
  mystery: 'atmospheric mystery illustration, dramatic shadows, cinematic light',
  fantasy: 'literary fantasy illustration, detailed painterly scene',
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.origin === 'https://localhost') {
    res.setHeader('Access-Control-Allow-Origin', 'https://localhost');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Используйте POST.' });
  }

  const account = process.env.CLOUDFLARE_ACCOUNT_ID || 'a5c0c785094043ccc8f8b3401e01bd76';
  const token = process.env.CLOUDFLARE_AI_TOKEN;
  if (!account || !token) {
    return res.status(503).json({ error: 'Генерация обложек пока недоступна.' });
  }

  const { title, annotation, style = 'vintage' } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || title.length > 180 || !Object.hasOwn(styles, style)) {
    return res.status(400).json({ error: 'Проверьте название книги и стиль обложки.' });
  }

  const synopsis = typeof annotation === 'string'
    ? annotation.trim().replace(/\s+/g, ' ').slice(0, 1200)
    : '';
  const subject = synopsis
    ? 'Choose one concrete scene, setting, or visual motif from this synopsis. Capture its atmosphere and genre. Synopsis: ' + JSON.stringify(synopsis)
    : 'Take visual inspiration from the meaning of the title: ' + JSON.stringify(title.trim());
  const prompt = 'Full-bleed standalone illustration for a story titled ' + JSON.stringify(title.trim())
    + '. ' + subject + '. Style: ' + styles[style]
    + '. Edge-to-edge scenery. No book, cover layout, borders, signs, labels, letters, numbers, watermarks or typography anywhere.';
  const model = '@cf/black-forest-labs/flux-1-schnell';
  try {
    const response = await fetch(
      'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(account) + '/ai/run/' + model,
      {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.slice(0, 2048),
          steps: 4,
        }),
        signal: AbortSignal.timeout(24000),
      }
    );

    if (response.status === 429) {
      return res.status(429).json({ error: 'Лимит генерации исчерпан. Попробуйте позже.' });
    }
    const result = await response.json();
    const image = result?.result?.image;
    if (!response.ok) return res.status(502).json({ error: 'Cloudflare отклонил запрос.', providerStatus: response.status, providerCode: Number(result?.errors?.[0]?.code) || null });
    if (typeof image !== 'string' || image.length > 3_000_000) {
      return res.status(502).json({ error: 'Не удалось создать обложку. Попробуйте позже.' });
    }
    return res.status(200).json({ image: 'data:image/jpeg;base64,' + image });
  } catch {
    return res.status(502).json({ error: 'Сервис генерации не ответил. Попробуйте позже.' });
  }
}



