/* ShotSmith module: img-gen — BYOK Gemini image generation.
   Calls the Gemini image endpoint (gemini-2.5-flash-image) directly from the browser;
   the key is held only for the session (settings.js). Mock mode draws a canvas image.
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }. */
export const MODULE = {
  id: 'img-gen',
  title: 'Image AI',
  order: 30,
  async init(ctx) {
    const api = makeImgGen(ctx.config.img, ctx);
    ctx.imgGen = api;
    return api;
  },
  render(el) {
    el.innerHTML = '<div class="panel narrow"><h2>Image AI</h2><p class="muted small">Image generation uses your own key and sends requests directly from your browser to Gemini. We are not in the middle. Manage your key in Settings.</p></div>';
  }
};

export function makeImgGen(config, ctx) {
  const cfg = config || {};
  const ENDPOINT = cfg.endpoint || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent';

  function b64ToDataUrl(b64) {
    if (!b64) return null;
    return 'data:image/png;base64,' + b64;
  }

  /* Mock: draw the source image onto a colored 512x512 canvas to simulate a variant. */
  function mockVariant(srcDataUrl, style) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const g = c.getContext('2d');
        const bg = style === 'white' ? '#ffffff' : style === 'shadow' ? '#f1f5f9' : '#e0f2fe';
        g.fillStyle = bg;
        g.fillRect(0, 0, 512, 512);
        const scale = Math.min(360 / img.width, 360 / img.height);
        const w = img.width * scale, h = img.height * scale;
        const x = (512 - w) / 2, y = (512 - h) / 2 - (style === 'shadow' ? 8 : 0);
        if (style === 'shadow') {
          g.fillStyle = 'rgba(0,0,0,0.15)';
          g.beginPath();
          g.ellipse(256, y + h + 14, w * 0.55, 18, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.drawImage(img, x, y, w, h);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => resolve(null);
      img.src = srcDataUrl;
    });
  }

  async function generate(input, opts) {
    opts = opts || {};
    const style = input.style || 'white';
    const styleText = (cfg.styles && cfg.styles[style]) || style;
    const prompt = (input.prompt || '').trim() || 'E-commerce product photo, ' + styleText;
    if (opts.mock) {
      return { ok: true, data: await mockVariant(input.srcDataUrl, style) };
    }
    const key = (ctx && ctx.settings && ctx.settings.getKey()) || '';
    if (!key) return { ok: false, error: 'No API key. Add your Gemini key in settings.' };
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] })
      });
      if (!res.ok) {
        let msg = 'Image request failed (HTTP ' + res.status + ').';
        try { const b = await res.json(); msg = (b && b.error && b.error.message) || msg; } catch (e) {}
        return { ok: false, error: msg };
      }
      const body = await res.json();
      const parts = (body && body.candidates && body.candidates[0] && body.candidates[0].content && body.candidates[0].content.parts) || [];
      let b64 = null;
      for (const p of parts) {
        if (p.inlineData && p.inlineData.data) { b64 = p.inlineData.data; break; }
      }
      if (!b64) return { ok: false, error: 'Provider returned no image data. Try again.' };
      return { ok: true, data: b64ToDataUrl(b64) };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Image generation failed.' };
    }
  }

  return { generate, endpoint: ENDPOINT };
}
