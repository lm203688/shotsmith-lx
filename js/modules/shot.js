/* ShotSmith business module: e-commerce product image studio.
   Flow: upload product photo → pick a style (white / scene / shadow) → Gemini BYOK
   generates a variant → preview + download PNG → save history.
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }.
   Manual and AI limits are soft (localStorage, resettable by clearing storage). */
import { makeLimit } from './limit.js';

export const MODULE = {
  id: 'shot',
  title: 'Studio',
  order: 70,
  async init(ctx) {
    const api = makeShot(ctx.config, ctx);
    ctx.shot = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

export function makeShot(config, ctx) {
  const cfg = config || {};
  const manualLimit = makeLimit({ prefix: cfg.limitPrefix || 'shotsmith_manual_', max: cfg.manualMax || 5 });
  const aiLimit = (ctx && ctx.limit) || makeLimit({ prefix: 'shotsmith_ai_', max: 20 });
  let current = null;

  const STYLES = (cfg.img && cfg.img.styles) || {
    white: 'White background',
    scene: 'Lifestyle scene',
    shadow: 'Drop shadow'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function nowIso() { return new Date().toISOString(); }

  async function list() {
    const rows = await ctx.db.getAll('images');
    return rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  async function add(rec) {
    if (!ctx.pro.isPro() && !manualLimit.canUse()) {
      return { ok: false, error: 'Manual-entry limit reached for this month (up to ' + manualLimit.max + '). Pro removes the limit.' };
    }
    rec = Object.assign({ source: 'manual', createdAt: nowIso(), updatedAt: nowIso() }, rec);
    const id = await ctx.db.add('images', rec);
    manualLimit.recordUsage();
    return { ok: true, id };
  }

  async function remove(id) { return ctx.db.remove('images', id); }

  async function generate(input, opts) {
    opts = opts || {};
    if (!ctx.pro.isPro() && !aiLimit.canUse()) {
      return { ok: false, error: 'AI image limit reached for this month (up to ' + aiLimit.max + '). Pro removes the limit.' };
    }
    const r = await ctx.imgGen.generate(input, opts);
    if (!r.ok) return r;
    aiLimit.recordUsage();
    return r;
  }

  function download(name, dataUrl) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function render(el) {
    el.innerHTML =
      '<div class="panel narrow">' +
        '<h2>Studio</h2>' +
        '<div class="row between"><p class="muted small" data-x="limits"></p>' +
        '<button class="ghost" data-x="upgrade">Upgrade to Pro ($24)</button></div>' +
      '</div>' +
      '<div class="panel narrow add-form">' +
        '<h3>Product photo</h3>' +
        '<div class="row"><input data-x="file" type="file" accept="image/*" />' +
        '<label><span>Variant name</span><input data-x="name" placeholder="T-shirt white" /></label></div>' +
        '<label><span>Style</span><select data-x="style">' +
          Object.keys(STYLES).map((k) => '<option value="' + k + '">' + STYLES[k] + '</option>').join('') +
        '</select></label>' +
        '<div class="row"><button class="primary" data-x="gen">Generate variant</button>' +
        '<label class="inline"><input data-x="mock" type="checkbox" checked /> Mock (offline test)</label></div>' +
        '<p class="muted small" data-x="status">Upload a photo, pick a style, Generate. Image AI uses your own key (Settings). We are not in the middle.</p>' +
      '</div>' +
      '<div class="panel narrow" data-x="outBox" hidden>' +
        '<div class="row between"><h3 data-x="outTitle">Preview</h3>' +
        '<div><button class="primary" data-x="download">Download PNG</button>' +
        '<button class="ghost" data-x="save">Save to history</button></div></div>' +
        '<div class="row"><img data-x="preview" alt="Variant preview" style="max-width:100%;border:1px solid var(--line);border-radius:10px;" /></div>' +
      '</div>' +
      '<div class="panel narrow"><h3>History</h3><div data-x="list"></div></div>';

    const q = (x) => el.querySelector('[data-x="' + x + '"]');
    const upgradeBtn = el.querySelector('[data-x="upgrade"]');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => ctx.pro && ctx.pro.openCheckout());
    const renderLimits = () => {
      q('limits').textContent = 'Free limits this month — manual: ' + manualLimit.remaining() + '/' + manualLimit.max +
        ' · AI: ' + aiLimit.remaining() + '/' + aiLimit.max + '.';
    };
    const renderList = async () => {
      const rows = await list();
      const box = q('list');
      if (!rows.length) { box.innerHTML = '<p class="empty">No variants saved yet. Generate one above.</p>'; return; }
      box.innerHTML = '<div class="table-wrap"><table class="mini"><thead><tr>' +
        '<th>Name</th><th>Style</th><th>Prompt</th><th></th></tr></thead><tbody>' +
        rows.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.style) + '</td><td>' + esc(r.prompt || '') + '</td>' +
          '<td><button class="btn-inline danger" data-del="' + r.id + '">Delete</button></td></tr>').join('') +
        '</tbody></table></div>';
      box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Delete this history entry?')) return;
        await remove(Number(b.dataset.del)); renderList();
      }));
    };

    q('file').addEventListener('change', () => {
      const f = q('file').files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        current = { srcDataUrl: reader.result, name: f.name.replace(/\.[^.]+$/, '') || 'photo' };
        if (!q('name').value) q('name').value = current.name;
        q('status').textContent = 'Photo loaded (' + (current.srcDataUrl.length / 1024).toFixed(0) + ' KB). Pick a style and Generate.';
      };
      reader.readAsDataURL(f);
    });
    q('gen').addEventListener('click', async () => {
      if (!current) { q('status').textContent = 'Upload a product photo first.'; return; }
      const style = q('style').value;
      const mock = q('mock').checked;
      const name = q('name').value.trim() || current.name;
      q('status').textContent = mock ? 'Generating (mock)...' : 'Generating…';
      const r = await generate({ srcDataUrl: current.srcDataUrl, style, prompt: '' }, { mock });
      if (!r.ok) { q('status').textContent = r.error; return; }
      current.variant = r.data;
      current.style = style;
      current.name = name;
      q('preview').src = r.data;
      q('outBox').hidden = false;
      q('outTitle').textContent = 'Preview — ' + name + ' (' + STYLES[style] + ')';
      q('status').textContent = 'Variant ready. Download PNG or Save to history.';
      renderLimits();
    });
    q('download').addEventListener('click', () => {
      if (!current || !current.variant) return;
      download((current.name || 'variant') + '-' + (current.style || 'white') + '.png', current.variant);
    });
    q('save').addEventListener('click', async () => {
      if (!current || !current.variant) return;
      const res = await add({ name: current.name, variant: current.style, style: current.style, prompt: (STYLES[current.style] || current.style) });
      if (!res.ok) { q('status').textContent = res.error; return; }
      q('status').textContent = 'Saved to history.';
      renderLimits(); renderList();
    });
    renderLimits();
    renderList();
  }

  return { list, add, remove, generate, render };
}
