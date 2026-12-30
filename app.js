/* Air paint: a picture to step into and color by hand, in the air. This file is the page: a few big buttons, the shelves, the brushes and the
   hints. camera.js sees, stage.js and paper.js show, paint.js and skin.js keep the paint, coach.js draws the hands, film.js records. */
const $ = id => document.getElementById(id), now = () => performance.now(), { W, H, PAGES, SETS, STICKERS } = AirArt, { svg } = AirIcons, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, { t: tr, put } = AirWords;
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v)), pageOf = id => PAGES.find(p => p.id === id);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(AirPainters.at(k))) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(AirPainters.at(k), JSON.stringify(v)); } catch {} } };
const KINDS = [['brush', 'Brush'], ['crayon', 'Crayon'], ['water', 'Watery'], ['spray', 'Spray'], ['heart', 'Hearts'], ['star', 'Stars']], TOOLS = [...KINDS.map(k => k[0]), 'fill', 'sticker', 'eraser'];
const COLORS = [['#e2473b', 'Red'], ['#f08a2c', 'Orange'], ['#f5cb3a', 'Yellow'], ['#4fa858', 'Green'], ['#86c5ea', 'Light blue'], ['#3f6fce', 'Blue'], ['#8257c9', 'Purple'], ['#ee86b4', 'Pink'], ['#f7cdae', 'Skin'], ['#8d5a3a', 'Brown'], ['#26282a', 'Black'], ['rainbow', 'Rainbow']];
const GROW = [1, 1.35, 1.75, .6];
const onSheet = c => window.AirSheet?.ink?.(c) || c, RAIN = 'conic-gradient(' + [...AirPaint.HUES, AirPaint.HUES[0]].map(onSheet).join(',') + ')';
const pick = (k, d, ok) => { const v = store.get(k, d); return ok(v) ? v : d; }, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const fromStore = () => ({ tool: pick('tool', 'brush', v => TOOLS.includes(v) && v !== 'sticker'), kind: pick('kind', 'brush', v => KINDS.some(k => k[0] === v)), color: pick('color', '#e2473b', v => COLORS.some(c => c[0] === v)), size: pick('size', 1, v => [0, 1, 2].includes(v)), inside: !!store.get('inside', true), see: !!store.get('see', true), way: pick('way', 'pinch', v => v === 'pinch' || v === 'point'), who: String(store.get('who', '')).slice(0, 14), sticker: null, stuck: obj(store.get('stuck', {})) }), S = fromStore();      // read once more when somebody else paints, see painters.js
const easel = new AirPaint.Easel(), panel = new AirPaper.Panel($('view')), hands = new AirHands.Hands(), coach = new AirCoach($('coach')); hands.mode = S.way;
let stage = null; try { stage = new AirStage.Stage($('stage')); } catch (e) { console.warn('no stage', e); } const deep = !!stage?.ok, { MASKS, TOYS, FINISH, BASE, WHITE } = window.AirStage || { MASKS: [], TOYS: [] };
if (!deep) AirArt.flat();                                 // without 3D graphics the plain pages are left
const FIRST = deep && pageOf('an-cherry') ? 'an-cherry' : 'star', list = v => Array.isArray(v) ? v.filter(id => TOYS.some(t => t.id === id)).slice(0, 4) : [];
const fromStoreToo = () => Object.assign(S, { page: pick('at', FIRST, v => !!pageOf(v)), scene: pick('scene', FIRST, v => !!pageOf(v)?.scene), mask: pick('mask3', 'none', v => v === 'none' || MASKS.some(m => m.id === v)), toys: list(store.get('toys3', [])), letters: store.get('letters', null), sketch: store.get('sketch', true) !== false, grow: pick('grow', 1, v => GROW.includes(v)) }); fromStoreToo();
/* what colour each part of the 3D pieces has: {mask: {dragon: {horn: {c, f}}}, toy: {...}, name: [{letter: {c, f}}]} */
const PAINT = obj(store.get('paint', {})); PAINT.mask = obj(PAINT.mask); PAINT.toy = obj(PAINT.toy); PAINT.name = Array.isArray(PAINT.name) ? PAINT.name.map(obj) : []; const bag = (kind, id) => PAINT[kind][id] = obj(PAINT[kind][id]);
let scene = false, there = false, trail = [], still = false;       // still: the photo is being taken
let box = { w: 1, h: 1 }, dpr = 1, page = [0, 0, 1, 1], crop = null, thin = 1, video = null, stream = null, tracker = null, progress = null, flash = 0, stale = true, lines = null;

/* ---------- paintings stay in this browser ---------- */
const shelf = { db: null, open() { return this.db ||= new Promise((ok, no) => { const r = indexedDB.open('air-paint', 1); r.onupgradeneeded = () => r.result.createObjectStore('paintings'); r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); this.db = null; }; ok(d); }; r.onerror = () => no(r.error); }); },      // another window wants to delete it: let go
  async run(mode, f) { try { const d = await this.open(); return await new Promise((ok, no) => { const q = f(d.transaction('paintings', mode).objectStore('paintings')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); } catch { return null; } },
  turn: 0, mem: new Map(), async get(k) { const b = this.mem.get(k) || await this.run('readonly', s => s.get(k)); if (!b) return null; try { return await createImageBitmap(b); } catch { return null; } },
  put(k, b) { b ? this.mem.set(k, b) : this.mem.delete(k); return this.run('readwrite', s => b ? s.put(b, k) : s.delete(k)); } };
const keyOf = (id, who = S.who) => AirPainters.key((AirArt.usesName(id) ? id + ':' + who.toLowerCase() : id) + (pageOf(id)?.scene && pageOf(id).draw ? '~me' : ''));      // what was painted on the plain page of the same name does not fit the scene
let here = null, saving = 0;
const keepPainting = () => { clearTimeout(saving); saving = 0; const k = here; if (!k) return Promise.resolve(); if (!easel.used) return shelf.put(k, null); const n = shelf.turn; return new Promise(ok => easel.paint.toBlob(b => ok(b && n === shelf.turn && shelf.put(k, b)))); };      // turn: what was cleared meanwhile does not come back
const step = e => { trail.push(e); if (trail.length > 120) trail.shift(); };
/* k: what made this step; c: the pinch it belongs to. A pinch that went through several shapes is several strokes, but one step back. */
easel.onKeep = () => step({ k: 'paint', c: easel.chain }); if (deep && stage.skin) stage.skin.onStep = () => { step({ k: 'skin', c: stage.skin.chain }); refresh(); };
easel.onDone = () => { clearTimeout(saving); saving = setTimeout(keepPainting, 700); refresh(); };

/* ---------- pictures: plain pages, and scenes, which have a back and a front with the child between them ---------- */
let turn = 0, glyphs = false;
/* Pictures with the name at their upper edge hang a little lower, clear of the buttons. */
const LOW = new Set(['s-show', 'group', 'mu-lift', 'mu-night', 'mu-party', 'n-concert', 'n-space']);
async function openPage(id, quiet) {
  const n = ++turn; for (const b of brushes.values()) b.lift(); for (const [k, o] of fingers) { letGo(o); fingers.delete(k); } easel.settle(); if (saving) await keepPainting();
  await AirArt.fonts(S.who); if (deep && !glyphs) { glyphs = true; AirStage.fontReady(); } const img = await shelf.get(keyOf(id)); if (n !== turn) return;
  const P = pageOf(id), was = scene, now3 = !!P.scene, same = !quiet && here && was === now3; if (same) soften();
  S.page = id; store.set('at', id); here = null; scene = now3; if (scene) { S.scene = id; store.set('scene', id); stage.low = LOW.has(id); } $('stage').hidden = !scene; $('view').hidden = scene; $('app').classList.toggle('scene', scene);
  easel.size(scene ? 1600 : W, scene ? 1800 : H); easel.box.length = 1; layout(); rule(); easel.load(img); trail = trail.filter(e => e.k !== 'paint' && !e.page); here = keyOf(id); img?.close?.(); clearTimeout(saving); saving = 0;
  if (scene) { if (!there) stage.stand(AirArt.DOLL); dressUp(); if (!same) stage.open(calm); } if (!same && !quiet && !calm) $(scene ? 'stage' : 'view').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease' }); refresh(); film.mark('page', { id });
  titled();
}
const titled = () => put($(scene ? 'stage' : 'view'), 'Picture to color: {name}. Drag to paint.', { name: tr(pageOf(S.page).name) }, 'aria-label');
/* The sheet keeps what it showed and lets go of it slowly. */
function soften() { if (calm) return; if (scene) { if (!stage?.freeze) return; stage.freeze(); } else { if (!panel.freeze) return; panel.freeze(); } flash = 1; stale = true; }
/* The lines of the page, and the fields they make. A paper doll is drawn in while nobody stands before the camera. */
function rule() { AirArt.withDoll = scene && !there; easel.setPage(AirArt.render(S.page, S.who, scene ? 1600 : W)); if (scene) stage.page(easel.map, easel.data); else panel.put('map', easel.map, W, H); easel.data = null; drawLines(); }
function drawLines() {
  if (scene) { const w = Math.min(2800, Math.max(1600, Math.round(stage.layer(1)[2] * stage.dpr))); lines = AirArt.render(S.page, S.who, w, lines || undefined); stage.put('ink', lines); return; }
  const w = Math.min(panel.most || 2048, Math.max(600, Math.round(page[2] * dpr))); lines = AirArt.render(S.page, S.who, w, lines || undefined); panel.put('ink', lines); stale = true;
}
panel.onBuild = () => { if (scene) return; panel.put('map', easel.map, W, H); if (lines) panel.put('ink', lines); easel.dirty = true; };

/* ---------- stickers: small drawings that are held, let go, and are then part of the page, to be colored like everything else ---------- */
const BIG = 1.3, stuckOn = id => Array.isArray(S.stuck[id]) ? S.stuck[id] : [];
for (const id in S.stuck) { const l = stuckOn(id).filter(s => s && STICKERS.some(k => k.id === s.id) && [s.x, s.y, s.s].every(Number.isFinite)); if (l.length && pageOf(id)) S.stuck[id] = l; else delete S.stuck[id]; }
if (!store.get('inside')) { for (const id in S.stuck) if (pageOf(id).scene && pageOf(id).draw) delete S.stuck[id]; store.set('inside', 1); S.letters = null; store.set('letters', null); } AirArt.placed = stuckOn;
const keepStuck = () => store.set('stuck', S.stuck);
function stickAt(x, y) {
  const q = scene ? stage.layer(1) : page, a = scene ? 1600 : W, u = (x - q[0]) / q[2] * a, v = (y - q[1]) / q[3] * 900, id = S.page, k = STICKERS.find(s => s.id === S.sticker); if (!k || u < 0 || v < 0 || u > a || v > 900) return false;
  const s = { id: k.id, x: Math.round(u), y: Math.round(v), s: BIG, r: 0 }, r = Math.ceil(105 * BIG); easel.settle(); easel.keep(); trail.pop();
  /* It covers what was painted there: where the sticker is, the paint goes. */
  const m = document.createElement('canvas'); m.width = m.height = r * 2; const c = m.getContext('2d'); c.translate(r, r); c.scale(BIG, BIG); k.draw(new AirArt.kit.Pen(c)); const top = scene ? 900 : 0, used = easel.used; for (const b of [easel.b]) { b.save(); b.beginPath(); b.rect(0, top, a, 900); b.clip(); b.globalCompositeOperation = 'destination-out'; b.drawImage(m, u - r, v - r + top); b.restore(); } easel.all();
  S.stuck[id] = [...stuckOn(id), s]; keepStuck(); rule(); const e = () => { S.stuck[id] = stuckOn(id).filter(q => q !== s); if (!S.stuck[id].length) delete S.stuck[id]; keepStuck(); if (S.page !== id) return; easel.undo(); easel.used = used; rule(); }; e.page = true; step(e); easel.used = used; easel.onDone(); taught.sticker = true; film.mark('sticker', { id: s.id, x: s.x, y: s.y }); return true;
}
/* What is in the hand before it is let go. */
function ghost(at, held) {
  const g = $('ghost'), on = !!at && S.tool === 'sticker' && S.sticker; g.hidden = !on; if (!on) return; const q = scene ? stage.layer(1) : page, w = Math.round(210 * BIG * q[2] / (scene ? 1600 : W)), key = S.sticker + w; if (g.key !== key) { g.key = key; g.width = g.height = w * 2; g.style.width = g.style.height = w + 'px'; stickerOn(g, S.sticker, true); }
  g.classList.toggle('held', !!held); g.style.transform = `translate3d(${at[0] - w / 2}px,${at[1] - w / 2}px,0)`;
}
function stickerOn(cv, id, rim) { const k = STICKERS.find(s => s.id === id), c = cv.getContext('2d'), w = cv.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); if (!k) return; c.setTransform(w / 212, 0, 0, w / 212, w / 2, w / 2); const p = new AirArt.kit.Pen(c); p.w = rim ? 6.5 / BIG : 7.5; k.draw(p); }

/* ---------- masks, toys and the name in 3D ---------- */
let spelled = '';
const lettersOn = () => typeof S.letters === 'boolean' ? S.letters : !!pageOf(S.page).letters;
function dressUp() {
  if (!deep || !scene) return; stage.wear(S.mask, S.mask === 'none' ? {} : bag('mask', S.mask)); for (const q of [...stage.toys]) if (q.id !== 'letter' && !S.toys.includes(q.id)) stage.dropToy(q);
  for (const id of S.toys) if (!stage.toys.some(q => q.id === id)) stage.addToy(id, bag('toy', id)); const text = lettersOn() ? S.who.trim() || tr('Hello') : ''; if (text !== spelled) { spelled = text; stage.name(text, PAINT.name); }
}
const keepPaint = () => store.set('paint', PAINT);
/* Colour the part under the finger. Two people may wear the same mask, so every copy takes the colour. */
function tint(h) {
  const { model, key, at } = h, p = model.paint; if (!key) return false; const c = S.tool === 'eraser' ? null : S.color, f = FINISH[S.tool] || 0, was = p[key]; if (c ? was?.c === c && (was.f || 0) === f : !was) return false; const all = () => stage.models(p);
  if (c) p[key] = { c, f }; else delete p[key]; for (const m of all()) m.color(key, c || BASE[key] || WHITE, c ? f : 0, m === model ? at : null); keepPaint(); step(() => { if (was) p[key] = was; else delete p[key]; for (const m of all()) m.look(key, was); keepPaint(); }); taught.paint ||= now(); refresh(); return true;
}
if (deep) { stage.lively = !calm; stage.sketch = S.sketch; stage.grow = S.grow; }
function wear(id) { S.mask = S.mask === id ? 'none' : id; store.set('mask3', S.mask); if (!scene) return openPage(S.scene); dressUp(); }
function toggleToy(id) { const l = [...S.toys], i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else { l.push(id); if (l.length > 4) l.shift(); } S.toys = l; store.set('toys3', l); if (scene) dressUp(); else openPage(S.scene); }

/* ---------- layout: big tools on the left, big paint pots on the right, three buttons on top ---------- */
function layout() {
  const r = $('app').getBoundingClientRect(); if (!r.width) return; const w = r.width, h = r.height, tall = w / h < 1.12, narrow = w < 900 || h < 560, gap = narrow ? 8 : 14, n = COLORS.length, A = $('app'), set = (id, o) => { for (const k in o) $(id).style[k] = typeof o[k] === 'number' ? o[k] + 'px' : o[k]; }, vars = (id, o) => { for (const k in o) $(id).style.setProperty('--' + k, typeof o[k] === 'number' && k !== 'cols' ? o[k] + 'px' : o[k]); };
  box = { w, h }; dpr = Math.min(2, devicePixelRatio || 1) * thin; A.classList.toggle('narrow', narrow); A.classList.toggle('tight', w < 560 || h < 470); A.classList.toggle('tall', tall);
  const big = clampTo(Math.min(w / 1500, h / 850), 1, 1.5), bh = clampTo(h * .11, 48, 84 * big); vars('app', { bh }); A.style.setProperty('--z', narrow ? 1 : big); let L, R, T, B, low = 16;
  if (tall) {                                                       // everything below the picture
    const cols = w < 1000 ? 6 : 12, rows = n / cols, cell = Math.min(104, (w - 2 * gap) / cols, h * (rows > 1 ? .092 : .11)), th = clampTo(h * .085, 52, 104), foot = rows * cell + th + 3 * gap; L = R = gap; T = bh + 2 * gap; B = foot; low = foot + 12;
    set('bar', { left: gap, right: gap, top: gap }); set('right', { left: gap, right: gap, bottom: gap, top: 'auto', width: 'auto' }); vars('right', { cell, cols }); set('left', { left: gap, right: gap, bottom: rows * cell + 2 * gap, top: 'auto', width: 'auto', gridTemplateColumns: 'repeat(5,minmax(0,1fr))' }); vars('left', { th });
  } else {
    const rows = n / 2, cell = Math.min(Math.max(132, Math.min(h * .135, w * .078)), (h - 2 * gap) / rows), five = 5, tg = narrow ? 7 : 12, th = Math.min(136 * big, (h - 2 * gap - (five - 1) * tg) / five), tw = clampTo(w * .092, 64, 128 * big); L = tw + 2 * gap; R = 2 * cell + 2 * gap; T = bh + 2 * gap; B = gap;
    set('left', { left: gap, right: 'auto', width: tw, top: (h - five * th - (five - 1) * tg) / 2, bottom: 'auto', gridTemplateColumns: '1fr' }); vars('left', { th }); set('right', { right: gap, left: 'auto', width: 2 * cell, top: (h - rows * cell) / 2, bottom: 'auto' }); vars('right', { cell, cols: 2 }); set('bar', { left: L, right: R, top: gap });
  }
  const s = Math.min((w - L - R) / W, (h - T - B) / H), pw = Math.max(80, Math.floor(W * s)), ph = Math.round(pw * .75), x = Math.round(L + (w - L - R - pw) / 2), y = Math.round(T + (tall ? 0 : (h - T - B - ph) / 2)); page = [x, y, pw, ph];
  const open = scene ? tall ? [gap, T, w - 2 * gap, Math.max(80, h - T - B)] : [0, 0, w, h] : null; set('hint', { left: tall ? w / 2 : (L + w - R) / 2, bottom: low, maxWidth: tall ? w - 2 * gap : w - L - R - 16 });
  if (video) { const a = video.videoWidth / video.videoHeight || 16 / 9, z = Math.max(w / a, h) * 1.16; crop = [(w - z * a) / 2, (h - z) / 2, z * a, z]; hands.aspect = a; if (scene && !tall) crop[1] = (h - z) * .15; if (scene && tall) { const c = open[1] + open[3] / 2, k = z * .42; crop[1] = Math.min(0, Math.max(h - z, c - k)); } }       // a little larger than the window, so that a hand at the very edge is still whole for the camera
  if (scene) { stage.foot = tall ? 6 : 40; stage.size({ w, h, dpr, rect: open, crop: crop || [0, 0, 1, 1] }); } coach.size(w, h, Math.min(2, devicePixelRatio || 1)); mid = { L, R, T, B };
  bookPlace(); set('kinds', tall ? { left: gap, right: gap, bottom: B + 8, top: 'auto', width: 'auto' } : { left: L, top: gap, width: Math.min(430, w - L - R), right: 'auto', bottom: 'auto' }); const mw = Math.min(400, w - 2 * gap); set('more', { right: tall ? gap : R, width: mw, top: T, maxHeight: h - T - gap }); snug($('bar')); snug($('left'));
  if (easel.box.length > 1) drawLines(); if (!$('book').hidden) fitBook(true); spots = null; stale = true;
}
let mid = { L: 0, R: 0, T: 0, B: 0 };
/* Masks and toys are tried on, so that shelf stands beside the child like the door of a wardrobe. Everything else has the window to itself. */
const aside = () => (kind === 'mask' || kind === 'toy') && scene && box.w / box.h > 1.12 && box.w > 640;
function bookPlace() {
  const { w, h } = box, gap = w < 900 || h < 560 ? 8 : 14, side = aside(), bw = side ? clampTo(w * .36, 300, 660) : Math.min(w - 2 * gap, 1240), s = $('book').style; $('book').classList.toggle('side', side); s.left = (side ? w - gap - bw : (w - bw) / 2) + 'px'; s.width = bw + 'px'; s.top = gap + 'px'; s.height = h - 2 * gap + 'px';
}
new ResizeObserver(layout).observe($('app'));

/* ---------- buttons, all of them good for a finger in the air ---------- */
/* own: for grown-ups, a hand in the air does not press it. slow: how long a finger must rest on it. raw: the text is somebody's name and stays as it is. */
const chip = o => { const b = document.createElement('button'); b.className = 'chip ' + (o.cls || ''); b.innerHTML = o.icon ? svg(o.icon) : ''; if (o.text) { const t = document.createElement('span'); if (o.raw) t.textContent = o.text; else put(t, o.text); b.append(t); } if (o.label) put(b, o.label, 0, 'aria-label'); if (o.id) b.id = o.id; if (o.slow) b.dataset.slow = o.slow; if (o.own) b.dataset.own = 1; b.onclick = e => { o.go(e); }; return b; };
const act = {
  tool(t) { const again = S.tool === t; S.tool = t; if (KINDS.some(k => k[0] === t)) { S.kind = t; store.set('kind', t); } if (t !== 'sticker') store.set('tool', t); refresh(); return again; },
  paint() { if (KINDS.some(k => k[0] === S.tool)) kinds($('kinds').hidden); else { act.tool(S.kind); kinds(false); } },
  color(c) { S.color = c; store.set('color', c); if (S.tool === 'eraser' || S.tool === 'sticker') act.tool(S.kind); taught.color ||= now(); refresh(); },
  /* one button for her size in the picture: each press is the next one, and round again */
  grow() { S.grow = GROW[(GROW.indexOf(S.grow) + 1) % GROW.length]; store.set('grow', S.grow); stage.grow = S.grow; },
  size(n) { S.size = n; store.set('size', n); refresh(); },
  undo() { easel.settle(); stage.skin?.settle(); for (;;) { const e = trail.pop(); if (!e) return refresh(); if (e.k === 'paint') { if (!easel.undo()) continue; } else if (e.k === 'skin') { if (!stage.skin?.undo()) continue; } else e(); if (e.c && trail[trail.length - 1]?.c === e.c) continue; return refresh(); } },
  fresh() {                                                         // a clean page; one undo brings everything back
    const id = S.page, had = stuckOn(id), used = easel.used; if (!used && !had.length) return; soften(); if (used) { easel.clear(); trail.pop(); } if (had.length) { delete S.stuck[id]; keepStuck(); rule(); }
    const e = () => { if (had.length) { S.stuck[id] = had; keepStuck(); } if (S.page !== id) return; if (used) easel.undo(); if (had.length) rule(); }; e.page = true; step(e); refresh(); say('A clean page. Undo brings your painting back.', 3500);
  },
  wash() { if (stage.skin?.used) { stage.skin.clear(); refresh(); } },
  magic() {                                                         // everything that is still white takes a colour, quietly, from the middle outwards
    if (rippling) return; easel.settle(); const soft = COLORS.map(c => c[0]).filter(c => !/rainbow|#26282a|#8d5a3a/.test(c)); let prev = ''; const any = () => { let c; do c = soft[Math.random() * soft.length | 0]; while (c === prev); return prev = c; };
    const ids = easel.blank(); if (!ids.length) return say('Everything has a color already.', 3000); easel.keep(); rippling = true; const n = Math.max(1, Math.ceil(ids.length / (calm ? 1 : 150))); taught.paint ||= now();
    ripple = () => { for (const id of ids.splice(0, n)) easel.dab(id, any()); if (!ids.length) { ripple = null; rippling = false; easel.onDone(); } };
  },
};
let ripple = null, rippling = false;
const press = (b, on) => b.setAttribute('aria-pressed', !!on);
function build() {
  const tool = (id, icon, text, go) => { const b = chip({ icon, text, go }); b.id = id; $('left').append(b); return b; };
  tool('paintBtn', S.kind, 'Paint', act.paint); tool('fillBtn', 'fill', 'Fill', () => { kinds(false); act.tool('fill'); }); if (STICKERS.length) tool('stickBtn', 'sticker', 'Stickers', () => book(true, 'sticker')); tool('eraserBtn', 'eraser', 'Eraser', () => { kinds(false); act.tool('eraser'); }); tool('undoBtn', 'undo', 'Undo', act.undo);
  $('bar').append(chip({ id: 'pagesBtn', cls: 'red', icon: 'pages', text: 'Pictures', go: () => book(true, 'pages') })); if (deep) $('bar').append(chip({ id: 'dressBtn', cls: 'red', icon: 'dress', text: 'Dress up', go: () => book(true, 'mask') }), chip({ id: 'sizeBtn', cls: 'square', icon: 'size', label: 'My size', go: () => act.grow() }));
  $('bar').append(chip({ id: 'saveBtn', icon: 'camera', text: 'Photo', go: () => scene ? photo() : savePicture() }), chip({ id: 'filmBtn', cls: 'own', icon: 'film', label: 'Record a video', own: true, go: () => film.toggle() }), chip({ id: 'moreBtn', cls: 'own', icon: 'more', label: 'For grown-ups', own: true, go: () => more($('more').hidden) }));
  for (const [c, n] of COLORS) { const b = chip({ cls: 'pot', label: n, go: () => act.color(c) }), i = document.createElement('i'); b.append(i); b.dataset.color = c; i.style.setProperty('--k', c === 'rainbow' ? RAIN : onSheet(c)); $('right').append(b); }
  const a = document.createElement('div'), z = document.createElement('div'); for (const [k, n] of KINDS) { const b = chip({ icon: k, text: n, go: () => { act.tool(k); kinds(false); } }); b.dataset.kind = k; a.append(b); } ['Thin brush', 'Middle brush', 'Thick brush'].forEach((n, i) => { const b = chip({ cls: 'size', label: n, go: () => act.size(i) }), d = [14, 26, 42][i]; b.dataset.size = i; b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>`; z.append(b); }); $('kinds').append(a, z);
  $('shotRow').append(chip({ id: 'shotSave', cls: 'red', icon: 'save', text: 'Save', go: () => shotFile && keepFile(shotFile) }), chip({ id: 'shotAgain', icon: 'camera', text: 'Again', go: () => { closeShot(); photo(); } }), chip({ id: 'shotShut', icon: 'shut', text: 'Close', go: closeShot }));
}
function refresh() { if (deep) $('sizeBtn').hidden = !(scene && there);
  document.documentElement.style.setProperty('--c', S.color === 'rainbow' ? onSheet('#ee86b4') : onSheet(S.color)); const paints = KINDS.some(k => k[0] === S.tool), p = $('paintBtn'); if (p.kind !== S.kind) { p.kind = S.kind; p.innerHTML = svg(S.kind) + `<span data-w="Paint">${tr('Paint')}</span>` + '<span class="also" aria-hidden="true"><i></i><i></i><i></i></span>'; }
  press(p, paints); press($('fillBtn'), S.tool === 'fill'); press($('eraserBtn'), S.tool === 'eraser'); if ($('stickBtn')) press($('stickBtn'), S.tool === 'sticker'); for (const b of $('kinds').querySelectorAll('.chip')) press(b, b.dataset.kind ? b.dataset.kind === S.tool : +b.dataset.size === S.size); for (const b of $('right').children) press(b, b.dataset.color === S.color && S.tool !== 'eraser');
  $('undoBtn').disabled = !trail.length; spots = null; stale = true;
}
/* Words that are too long for their button get a little smaller, they are never cut. */
function snug(host) {
  const l = [...host.querySelectorAll('.chip>span:first-of-type')].filter(s => s.offsetWidth); for (const s of l) if (s.style.fontSize) { s.style.fontSize = ''; s.classList.remove('two'); }
  const g = document.createRange(), k = l.map(s => { const b = s.parentNode, c = getComputedStyle(b), room = Math.min(s.offsetWidth, b.clientWidth - Math.max(8, parseFloat(c.paddingLeft) + parseFloat(c.paddingRight))), z = parseFloat(getComputedStyle(s).fontSize); g.selectNodeContents(s); const w = g.getBoundingClientRect().width; return w > room + .5 ? Math.max(9, z * room / w * .985) : 0; }); l.forEach((s, i) => { if (k[i]) s.style.fontSize = k[i] + 'px'; if (k[i] && k[i] < 11 && host.id === 'grid' && / /.test(s.textContent)) { s.classList.add('two'); for (let z = 11.5; z >= 8.5 && (s.style.fontSize = z + 'px') && s.scrollWidth > s.offsetWidth; z -= .5); } });      // too small to read: rather two lines
}
/* Another language: what stands on the page has changed by itself by now. The words drawn in a picture and the 3D letters follow. */
AirWords.on(() => { for (const id of ['bar', 'left', 'kinds']) snug($(id)); if (!$('more').hidden) { more(true); $('more').querySelector(`[data-lang=${AirWords.lang}]`)?.focus(); } if (!$('book').hidden) fitBook(); spots = null; if (!here) return; titled(); easel.settle(); rule(); dressUp(); });
document.fonts?.ready.then(() => { snug($('bar')); snug($('left')); });
function kinds(on) { $('kinds').hidden = !on; spots = null; if (on) { more(false); snug($('kinds')); } }

/* ---------- the shelves: pictures, stickers, masks and toys. Big tiles, page by page, because a hand in the air can not scroll ---------- */
let theme = 'kpop', filling = 0, kind = 'pages', leaf = 0, items = [], per = 6;
const TITLE = { pages: 'Pictures', sticker: 'Stickers', mask: 'Dress up', toy: 'Dress up' };
function book(on, what = kind) {
  if (on) { more(false); kinds(false); kind = what; leaf = -1; theme = what === 'sticker' && S.sticker ? STICKERS.find(s => s.id === S.sticker).set : pageOf(S.page).set; if (what === 'sticker' && !STICKERS.some(s => s.set === theme)) theme = STICKERS[0].set; put($('book'), TITLE[kind], 0, 'aria-label'); bookPlace(); $('book').hidden = false; $('shelf').key = ''; fillShelf(); }
  else { if (!$('book').hidden && $('book').contains(document.activeElement)) $(kind === 'pages' ? 'pagesBtn' : kind === 'sticker' ? 'stickBtn' : 'dressBtn').focus(); $('book').hidden = true; if (renamed) { renamed = false; if (AirArt.usesName(S.page) && here !== keyOf(S.page)) openPage(S.page); else AirArt.fonts(S.who).then(dressUp); } }
  $('app').classList.toggle('away', on); spots = null; film.mark('shelf', { on, what: kind });
}
function fillShelf() {
  const head = $('head'), shut = chip({ id: 'shut', icon: 'shut', label: 'Close', go: () => book(false) }), tabs = document.createElement('div'); tabs.id = 'tabs'; head.replaceChildren(); $('spellBox').replaceChildren();
  const tab = (k, n, on, go, icon) => { const b = chip({ text: n, go }); if (icon) { const c = document.createElement('canvas'); c.width = c.height = 88; stickerOn(c, icon); b.prepend(c); } b.dataset.set = k; press(b, on); tabs.append(b); };
  if (kind === 'pages' || kind === 'sticker') {
    const from = kind === 'pages' ? PAGES : STICKERS; for (const [k, n] of SETS) if (from.some(p => p.set === k)) tab(k, n, k === theme, () => { theme = k; leaf = 0; fillShelf(); }, STICKERS.find(s => s.set === k)?.id || ICON[k]); head.append(tabs);
    items = from.filter(p => p.set === theme).sort((a, b) => !!b.easy - !!a.easy);      // large shapes first
    if (kind === 'pages') { const c = chip({ id: 'freshBtn', icon: 'fresh', label: 'Clean this page', slow: 1500, go: () => { book(false); act.fresh(); } }); c.disabled = !easel.used && !stuckOn(S.page).length; head.append(c); }
    if (kind === 'pages' && theme === 'name') $('spellBox').append(speller(() => { clearTimeout(filling); filling = setTimeout(() => fitBook(), 300); }));
  } else {
    tab('mask', 'Masks', kind === 'mask', () => { kind = 'mask'; leaf = 0; fillShelf(); }); tab('toy', 'Toys', kind === 'toy', () => { kind = 'toy'; leaf = 0; fillShelf(); }); head.append(tabs);
    if (kind === 'toy') { const b = chip({ id: 'nameBtn', text: 'My name in 3D', go: () => { S.letters = !lettersOn(); store.set('letters', S.letters); dressUp(); press(b, lettersOn()); } }); press(b, lettersOn()); head.append(b); } if (stage.skin?.used) head.append(chip({ id: 'washBtn', icon: 'wash', text: 'Wash off my paint', go: () => { act.wash(); book(false); } }));
    items = kind === 'mask' ? [{ id: 'none', name: 'No mask' }, ...MASKS] : TOYS;
  }
  head.append(shut); if (leaf < 0) { fitBook(true); const cur = kind === 'pages' ? S.page : kind === 'sticker' ? S.sticker : kind === 'mask' ? S.mask : ''; leaf = Math.max(0, Math.floor(items.findIndex(p => p.id === cur) / per)); } fitBook();
}
const ICON = { pattern: 'ta-s-shield', dream: 'an-sp-moon', size: 'ta-s-lady', wonder: 'an-sp-scope' };
/* How many tiles fit, as large as possible but never fewer than a handful. dry: only measure. */
function fitBook(dry) {
  const b = $('book'), wide = b.clientWidth - 32, small = $('app').classList.contains('narrow'), aw = small ? 40 : 72, tabs = $('tabs')?.children.length || 1, word = small ? 72 : 130 * (+$('app').style.getPropertyValue('--z') || 1); let rows = small && box.w < box.h ? 3 : 2; while ($('tabs')?.clientWidth / Math.ceil(tabs / rows) < word + 7 && rows < 5) rows++; $('tabs')?.style.setProperty('--tc', kind === 'mask' || kind === 'toy' ? 2 : Math.ceil(tabs / rows));      // as many rows as the longest word needs
  const keys = wide > 760 ? 15 : wide > 500 ? 10 : 6; b.style.setProperty('--kc', keys); b.style.setProperty('--kh', clampTo(box.h * .07, 38, 54) + 'px'); $('shelf').style.setProperty('--aw', aw + 'px'); snug($('head'));
  const top = $('head').offsetHeight + $('spellBox').offsetHeight + (small ? 40 : 64), side = b.classList.contains('side'), w = side ? wide : wide - 2 * aw - 20, h = b.clientHeight - top - (side ? aw + 24 : 14), g = small ? 8 : 14, cap = small ? 34 : 44, ratio = kind === 'pages' ? .75 : 1, least = Math.min(items.length, $('spellBox').children.length ? 3 : kind === 'pages' ? small ? 4 : 6 : side ? small ? 4 : 6 : small ? 6 : 10); let best = { t: 0, c: 1, r: 1 };
  for (let c = 1; c <= 7; c++) for (let r = 1; r <= 5; r++) if (c * r >= least) { const t = Math.min((w - (c - 1) * g) / c, ((h - (r - 1) * g) / r - cap) / ratio + 16); if (t > best.t + 2) best = { t, c, r }; }
  per = best.c * best.r; const n = Math.ceil(items.length / per); leaf = clampTo(leaf, Math.min(leaf, 0), n - 1); const s = $('shelf').style; s.setProperty('--gc', best.c); s.setProperty('--pw', best.t < 110 && kind === 'pages' ? Math.max(60, best.t) - 16 + 'px' : '100%'); s.setProperty('--tw', Math.max(60, best.t < 110 && kind === 'pages' ? Math.min(130, (w - (best.c - 1) * g) / best.c) : best.t) + 'px'); if (!dry || $('grid')) tiles(n); spots = null;      // where only tiny pictures fit, their names still get some room
}
const TILES = new WeakMap();
function tiles(n) {
  if (leaf < 0) return; const s = $('shelf'), key = [kind, theme, leaf, per, S.who, items.length, AirWords.lang].join(), was = s.key === key; if (was && $('grid')) return; s.key = key;
  const go = d => () => { leaf += d; s.key = ''; tiles(n); spots = null; }, prev = chip({ cls: 'turn', icon: 'prev', label: 'Back', go: go(-1) }), next = chip({ cls: 'turn', icon: 'next', label: 'More', go: go(1) }), grid = document.createElement('div'); grid.id = 'grid'; grid.className = kind; prev.disabled = leaf <= 0; next.disabled = leaf >= n - 1; $('book').classList.toggle('one', n < 2);
  const jobs = []; for (const m of items.slice(leaf * per, leaf * per + per)) {
    const cv = document.createElement('canvas'), b = chip({ text: m.name, go: () => take(m.id) }); cv.width = kind === 'pages' ? 4 : 3; cv.height = 3; b.prepend(cv); b.dataset.piece = m.id; if (m.scene && !deep) { const t = document.createElement('i'); t.className = 'in'; t.innerHTML = svg('child'); t.setAttribute('role', 'img'); put(t, 'You stand in this one', 0, 'aria-label'); b.append(t); } press(b, chosen(m.id)); grid.append(b); jobs.push([cv, m.id]);
  }
  s.replaceChildren(prev, grid, next); snug(grid); const mine = s.key, run = async () => { const from = now(); do { const j = jobs.shift(); if (!j || s.key !== mine || $('book').hidden) return; const [cv, id] = j; if (kind === 'pages') await thumb(cv, id); else small(cv, kind, id); cv.classList.add('made'); } while (now() - from < 12); setTimeout(run); }; run();      // a few at a time, so that the picture keeps moving
}
/* Small pictures of stickers, masks and toys are kept, and those on the first leaf of the wardrobe are made while nothing else happens: opening it shows them all at once. */
const kept = new Map();
function small(cv, kind, id) {
  const at = kind + id, sign = kind === 'sticker' ? '' : JSON.stringify(id === 'none' ? 0 : bag(kind, id)), k = kept.get(at); let from = k?.sign === sign && k.cv;
  if (!from) { from = document.createElement('canvas'); if (kind === 'sticker') { from.width = from.height = 260; stickerOn(from, id); } else { stage.thumb(kind, id, id === 'none' ? {} : bag(kind, id), from, 150); if (from.width < 10) return; } if (kept.size > 80) kept.delete(kept.keys().next().value); } else kept.delete(at); kept.set(at, { sign, cv: from });
  if (cv) { cv.width = from.width; cv.height = from.height; cv.getContext('2d').drawImage(from, 0, 0); }
}
function ahead() {      // one now and then, never while somebody paints
  const l = ['none', ...MASKS.slice(0, 9).map(m => m.id)]; const go = () => { if (!deep || !stage?.ok) return; if (fingers.size || [...brushes.values()].some(b => b.busy) || front() || document.hidden) return void setTimeout(go, 1500); const id = l.shift(); if (!id) return; if (!kept.has('mask' + id)) small(null, 'mask', id); setTimeout(go, 400); }; setTimeout(go, 1500);
}
const chosen = id => kind === 'pages' ? id === S.page : kind === 'sticker' ? id === S.sticker && S.tool === 'sticker' : kind === 'mask' ? S.mask === id : S.toys.includes(id);
function take(id) {
  film.mark('take', { kind, id }); if (kind === 'pages') { book(false); return openPage(id); } if (kind === 'sticker') { S.sticker = id; act.tool('sticker'); return book(false); }
  if (kind === 'mask') { if (id === 'none' ? S.mask !== 'none' : true) wear(id); if (!aside()) return book(false); } else toggleToy(id); for (const b of $('grid')?.children || []) press(b, chosen(b.dataset.piece));
}
async function thumb(cv, id) {
  const w = 480, P = pageOf(id); await AirArt.fonts(S.who); const k = keyOf(id), img = k === here ? easel.paint : await shelf.get(k), c = cv.getContext('2d'); cv.width = w; cv.height = w * .75; c.fillStyle = '#f0efe9'; c.fillRect(0, 0, w, w);
  if (!P.scene) { const l = AirArt.render(id, S.who, w); if (img) c.drawImage(img, 0, 0, w, w * .75); c.globalCompositeOperation = 'multiply'; c.drawImage(l, 0, 0); c.globalCompositeOperation = 'source-over'; return; }
  const was = AirArt.withDoll; AirArt.withDoll = true; const l = AirArt.render(id, S.who, 720); AirArt.withDoll = was; const W2 = 640, H2 = 360, t = Object.assign(document.createElement('canvas'), { width: W2, height: H2 }), q = t.getContext('2d'), art = i => img && q.drawImage(img, 0, i * img.height / 2, img.width, img.height / 2, 0, 0, W2, H2), ink = i => q.drawImage(l, 0, i * 405, 720, 405, 0, 0, W2, H2);
  for (const i of [0, 1]) { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W2, H2); ink(i); q.globalCompositeOperation = 'source-atop'; art(i); q.globalCompositeOperation = 'multiply'; ink(i); c.drawImage(t, (w - W2) / 2, 0); } c.globalCompositeOperation = 'multiply'; c.fillStyle = '#f0efe9'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over';
}
let renamed = false;                                                // the open page may show the old name
function speller(changed) {                                         // a name, spelled in the air or typed
  const d = document.createElement('div'); d.id = 'spell'; const i = Object.assign(document.createElement('input'), { id: 'who', maxLength: 14, autocomplete: 'off', spellcheck: false, value: S.who }); put(i, 'Spell your name', 0, 'placeholder'); put(i, 'Your name', 0, 'aria-label');
  const set = v => { S.who = v.normalize('NFC').slice(0, 14); store.set('who', S.who); if (i.value !== S.who) i.value = S.who; changed(); renamed = true; }; i.oninput = () => set(i.value); i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; const k = document.createElement('div'); k.id = 'keys';
  for (const l of 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZÇ-') k.append(chip({ cls: 'key', raw: true, text: l, go: () => set(S.who + l) })); k.append(chip({ cls: 'key', icon: 'eraser', label: 'Rub out', go: () => set(S.who.slice(0, -1)) })); d.append(i, k); return d;
}

/* ---------- for grown-ups ---------- */
function more(on) {
  $('moreBtn').setAttribute('aria-expanded', !!on); if (!on) { $('more').hidden = true; spots = null; return; } kinds(false);
  const opt = (icon, text, small, on, go) => { const b = chip({ icon, text, own: true, go: e => { go(e); if (!$('more').hidden) more(true); } }); if (small) { const s = document.createElement('small'); put(s, small); b.append(s); } if (on !== null) press(b, on); return b; }, talk = $('more').querySelector('.talk') || Object.assign(document.createElement('div'), { className: 'talk', innerHTML: '<claude-comment></claude-comment><claude-share></claude-share>' });
  const flip = (k, f) => () => { S[k] = !S[k]; store.set(k, S[k]); stale = true; f?.(); };
  $('more').replaceChildren(opt('how', 'How it works', '', null, () => { more(false); how(true); }), opt('magic', 'Color the rest', '', null, () => { more(false); act.magic(); }), opt('lines', 'Inside the lines', S.inside ? 'On' : 'Off', S.inside, flip('inside')), scene ? opt('eye', 'Draw me', S.sketch ? 'You are a drawing' : 'You are a photo', S.sketch, flip('sketch', () => { stage.sketch = S.sketch; })) : opt('eye', 'Show me', S.see ? 'Behind the page' : 'Off', S.see, flip('see')), opt('pinch', 'Pinch', 'Close two fingers to paint', S.way === 'pinch', () => way('pinch')), opt('point', 'One finger', 'Paint as you point', S.way === 'point', () => way('point')), opt('camera', stream ? 'Stop camera' : 'Start camera', '', null, () => { more(false); stream ? stopCamera() : startCamera(); }), opt('film', 'My videos', '', null, () => { more(false); film.open(); }));
  if (cams.length > 1) { const s = document.createElement('select'); s.id = 'cams'; put(s, 'Camera', 0, 'aria-label'); cams.forEach((c, i) => s.append(new Option(c.label || tr('Camera {n}', { n: i + 1 }), c.deviceId, false, c.deviceId === camId))); s.onchange = () => startCamera(s.value); $('more').append(s); }
  $('more').append(AirWords.choice(), ...AirPainters.menu(opt), talk); $('more').hidden = false; spots = null;
}
function way(w) { S.way = hands.mode = w; store.set('way', w); for (const b of brushes.values()) b.lift(); hands.list.forEach(h => { h.down = false; h.since = 0; }); say(w === 'pinch' ? 'Pinch thumb and finger to paint' : 'Point with one finger to paint, open your hand to stop', 4000); }
const CARDS = [['raise', 'Hold up your hand'], ['pinch', 'Close two fingers, and you paint'], ['paint', 'Keep them closed and move'], ['pick', 'Pinch a color to take it'], ['self', 'Paint yourself']];
function how(on) {
  $('how').hidden = !on; $('app').classList.toggle('away', on); spots = null; if (!on || $('how').children.length) return; const h = document.createElement('h2'), u = document.createElement('ul'); h.textContent = 'How it works'; h.className = 'aloud';
  for (const [k, t] of CARDS) { const l = document.createElement('li'), c = document.createElement('canvas'); c.dataset.card = k; l.append(c, t); u.append(l); } $('how').append(h, u, chip({ id: 'howShut', cls: 'red', text: 'OK', go: () => how(false) })); AirWords.page($('how'));
}
/* The small moving pictures of the gestures, wherever they are on the page. */
function playCards(host, t) { for (const c of host.querySelectorAll('canvas[data-card]')) { const w = Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(c.clientHeight * Math.min(2, devicePixelRatio || 1)); if (!w) continue; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } AirCoach.card(c, c.dataset.card, calm ? 1500 : t); } }

/* ---------- saving the picture ---------- */
const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null), downloads = use('downloads');
let shotFile = null;
const plainName = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), fileName = () => [S.who, tr(pageOf(S.page).name)].map(plainName).filter(Boolean).join('-') + '.png';
const blobOf = cv => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('no picture'))));
/* Hand a file to the person. true: saved, or they said no. */
async function give(b, name) {
  if (!window.claude?.use) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true; }      // an ordinary web page may simply download
  const d = await Promise.race([downloads, new Promise(r => setTimeout(() => r(null), 2500))]); if (!d) return false; try { await d.save({ filename: name, data: b }); return true; } catch (e) { console.warn(e); return /declin|cancel|denied|abort/i.test((e?.code || '') + (e?.name || '') + (e?.message || '')); }
}
async function keepFile(b) { if (await give(b, fileName())) { say('Your picture is saved', 3000); return true; } say('Press and hold the picture, or right-click it, to save it', 5000); return false; }
function showShot(b, ours) { if ($('shotImg').src) URL.revokeObjectURL($('shotImg').src); shotFile = b; $('shotImg').src = URL.createObjectURL(b); $('shotAgain').hidden = !ours; $('shot').hidden = false; $('app').classList.add('away'); spots = null; }
function closeShot() { $('shot').hidden = true; URL.revokeObjectURL($('shotImg').src); $('shotImg').removeAttribute('src'); shotFile = null; $('app').classList.remove('away'); spots = null; }
async function picture() {
  const cv = document.createElement('canvas'), P = new AirPaper.Panel(cv), w = 2400, h = 1800; let ok = P.ok;
  if (ok) { P.put('art', easel.paint); P.put('ink', AirArt.render(S.page, S.who, Math.min(w, P.most))); ok = P.draw({ w, h, cell: 2, page: [0, 0, w, h] }); }
  if (!ok) { cv.width = w; cv.height = h; const f = document.createElement('canvas'); f.width = w; f.height = h; flat(f.getContext('2d'), 0, 0, w, h); return blobOf(f); }
  const b = await blobOf(cv); P.g.getExtension('WEBGL_lose_context')?.loseContext(); return b;
}
let busySave = false;
async function savePicture() {
  if (busySave) return; busySave = true; easel.settle();
  try { showShot(await picture(), false); } catch (e) { console.error(e); say('The picture could not be saved. Try again.', 4000); } finally { busySave = false; }
}
/* A photo of the scene with everybody in it: three, two, one. */
async function photo() {
  if (busySave) return; busySave = true; more(false); kinds(false); const wait = ms => new Promise(r => setTimeout(r, ms)); $('app').classList.add('away');
  try {
    if (stream) for (const n of [3, 2, 1]) { $('count').textContent = n; $('count').hidden = false; $('said').textContent = n; await wait(1000); } $('count').hidden = true; still = true; for (const b of brushes.values()) { b.lift(); b.aim(null); } easel.settle(); if (easel.dirty) { stage.put('art', easel.paint); easel.dirty = false; }
    showShot(await blobOf(framed(stage.photo(2000))), true);
  } catch (e) { console.error(e); $('app').classList.remove('away'); say('The photo did not work. Try again.', 4000); } finally { $('count').hidden = true; still = false; busySave = false; }
}
function framed(pic) {                                              // an instant photo: a paper border with the name under the picture
  const m = Math.round(pic.width * .028), foot = Math.round(pic.width * .085), cv = Object.assign(document.createElement('canvas'), { width: pic.width + 2 * m, height: pic.height + m + foot }), c = cv.getContext('2d'); c.fillStyle = '#f0efe9'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(pic, m, m); c.strokeStyle = '#26282a'; c.lineWidth = m * .16; c.strokeRect(m, m, pic.width, pic.height); c.lineWidth = m * .24; c.strokeRect(m * .12, m * .12, cv.width - m * .24, cv.height - m * .24);
  c.fillStyle = '#26282a'; c.textBaseline = 'middle'; const y = pic.height + m + foot * .52, size = foot * .56; c.font = `${size}px "Bagel Fat One", sans-serif`; c.fillText(S.who || tr(pageOf(S.page).name), m * 1.2, y); c.textAlign = 'right'; c.font = `${size * .62}px "Bagel Fat One", sans-serif`; c.fillText(S.who ? tr(pageOf(S.page).name) : 'Air paint', cv.width - m * 1.2, y); return cv;
}

/* ---------- a brush per hand ---------- */
let spots = null; const HOLD = { pot: 420, left: 620, other: 900, tile: 1800 };      // a hand that is up while its owner looks at the pictures must not open one
const front = () => ['sure', 'people', 'take', 'shot', 'how', 'book', 'wait'].find(id => !$(id).hidden);      // a card that has the screen to itself
function chips() {                                                  // what a finger can pick now, with its place and how far around it still counts
  if (spots) return spots; const f = front(), from = f ? [$(f)] : [$('bar'), $('left'), $('right'), $('kinds')], o = $('app').getBoundingClientRect();
  return spots = from.flatMap(f => [...f.querySelectorAll('.chip')]).filter(b => b.offsetWidth).map(b => { let x = 0, y = 0, e = b; for (; e && e !== $('app'); e = e.offsetParent) { x += e.offsetLeft - (e.scrollLeft && e !== b ? e.scrollLeft : 0) + (e !== b ? e.clientLeft : 0); y += e.offsetTop - (e.scrollTop && e !== b ? e.scrollTop : 0) + (e !== b ? e.clientTop : 0); } const pot = b.classList.contains('pot'), side = b.parentNode === $('left'); return { b, dead: b.disabled || !!b.dataset.own, x, y, w: b.offsetWidth, h: b.offsetHeight, up: !!b.closest('.card'), far: pot ? 26 : 18, hold: +b.dataset.slow || (pot ? HOLD.pot : side ? HOLD.left : b.dataset.piece ? HOLD.tile : HOLD.other) }; });
}
for (const id of ['more', 'how', 'shot']) $(id).addEventListener('scroll', () => { spots = null; });
/* The button nearest to the finger. The one it is on already holds it a little, more so while the fingers close, because closing moves the fingertip. */
function chipAt(x, y, cur, closing) {
  const past = (v, m) => v < 0 ? v > -110 ? 2 : v : v > m ? v < m + 110 ? m - 2 : v : v; x = past(x, box.w); y = past(y, box.h);      // a little over the edge of the window still means the button at the edge
  let best = null, bd = 1e9; for (const s of chips()) if (!s.dead) { const d = Math.hypot(Math.max(s.x - x, 0, x - s.x - s.w), Math.max(s.y - y, 0, y - s.y - s.h)), k = d - (s.b === cur ? closing ? 46 : 14 : 0) - (s.up ? 4 : 0); if (d < s.far + (s.b === cur && closing ? 34 : 0) && k < bd) { bd = k; best = s; } } return best;
}
/* On a button, even one that can not be pressed now: nobody means to paint there. */
const onButton = (x, y) => chips().some(s => x > s.x && y > s.y && x < s.x + s.w && y < s.y + s.h);
const inCard = (x, y) => ['kinds', 'more', 'book', 'how', 'shot', 'take', 'people', 'sure'].some(id => { const c = $(id); return !c.hidden && x > c.offsetLeft && y > c.offsetTop && x < c.offsetLeft + c.offsetWidth && y < c.offsetTop + c.offsetHeight; });
const toPage = (x, y) => [(x - page[0]) / page[2] * W, (y - page[1]) / page[3] * H];
/* Is there something to paint here, and which field is it? only: the picture a stroke has begun in */
function place(x, y, only) {
  if (scene) { const [a, b, w, h] = stage.rect; if (only === undefined && (x < a || y < b || x > a + w || y > b + h)) return null; const q = stage.pick(x, y, only); return q && [q.x, q.y, q.layer]; }
  const p = toPage(x, y); return only !== undefined || p[0] > 0 && p[1] > 0 && p[0] < W && p[1] < H ? [...p, 0] : null;
}
/* Is this the child, and nothing in front of them? Then the paint goes on the child. */
const onMe = (x, y, p) => scene && there && p && p[2] !== 1 && stage.skin?.zone(x, y) || null;
/* A brush, a mouse or a fingertip takes hold: of a sticker, a toy, a part of a mask, of the child, or it starts a stroke on the picture. o remembers which. */
function grip(o, x, y) {
  if (rippling) return false; o.x0 = o.gx = x; o.y0 = o.gy = y; o.t0 = now(); o.far = 0; o.part = null; o.chain = ++pinches; if (S.tool === 'sticker') return S.sticker ? o.holds = true : false;
  if (scene) { const h = stage.hit(x, y); if (h?.toy && h.toy.id !== 'letter' && h.toy.state !== 'held') { o.toy = h.toy; o.was = h.toy.state; o.h = h; h.toy.state = 'held'; h.toy.hx = x; h.toy.hy = y; return true; } if (h?.key) { o.part = h.model; o.key = h.key; tint(h); return true; } }
  if (!$('kinds').hidden) kinds(false); return dab(o, x, y);
}
/* The brush comes down: on the child, or in a field of the picture. */
let pinches = 0;
function dab(o, x, y) {
  const p = place(x, y); if (!p) return false; const how = { tool: S.tool, color: S.color, size: S.size, inside: S.inside }, me = onMe(x, y, p); taught.paint ||= now(); taught.last = now(); film.mark('grip', { x: Math.round(x), y: Math.round(y), on: me || (p[2] ? 'front' : 'back'), tool: S.tool, color: S.color });
  if (me) { const s = stage.skin.begin(how, x, y); if (!s) return false; taught.self ||= now(); s.chain = o.chain; if (s.s) s.s.chain = o.chain; o.skin = s; refresh(); return true; }
  taught.page ||= now(); o.layer = p[2]; const s = easel.begin(how, p[0], p[1]); if (s && !s.grow) { o.stroke = s; s.chain = o.chain; } return !!s;
}
/* A stroke keeps inside the lines, so a slip over them does no harm. But a brush that stays in the next shape for a moment means that shape: there it goes on painting. The same between the child and the picture. */
const STAY = { field: 330, child: 650, part: 60 };
function hop(o, x, y) {
  if (S.tool === 'fill' || S.tool === 'sticker') return; const p = place(x, y), me = p && onMe(x, y, p); let on = 0;
  if (o.skin) on = p && !me ? STAY.child : me && !o.skin.grow && o.skin.zone && stage.skin.zone(x, y) !== o.skin.zone ? STAY.part : 0; else if (o.stroke && p) { if (me) on = STAY.child; else if (p[2] !== o.layer) on = STAY.field; else if (o.stroke.id) { const id = easel.aim(p[0], p[1]); on = id && id !== o.stroke.id ? STAY.field : 0; } }
  if (!on) { o.astray = 0; return; } o.astray ||= now(); if (now() - o.astray < on) return; o.astray = 0; if (o.stroke) easel.end(o.stroke); if (o.skin) stage.skin.end(o.skin); o.stroke = o.skin = null; dab(o, x, y); refresh();
}
function pull(o, x, y) {
  if (o.stroke || o.skin) hop(o, x, y); o.gx = x; o.gy = y; o.far = Math.max(o.far || 0, Math.hypot(x - o.x0, y - o.y0));
  if (o.toy) { if (o.far > 14) { o.toy.hx = x; o.toy.hy = y; } } else if (o.skin) stage.skin.move(o.skin, x, y); else if (o.part) { if (Math.hypot(x - o.x0, y - o.y0) < 16) return; const h = stage.hit(x, y); if (h?.key && (h.model !== o.part || h.key !== o.key) && (!h.toy || h.toy.id === 'letter')) { o.part = h.model; o.key = h.key; o.x0 = x; o.y0 = y; tint(h); } } else if (o.stroke) { const p = place(x, y, o.layer); if (p) easel.move(o.stroke, p[0], p[1]); }
}
function letGo(o) {
  if (o.stroke) easel.end(o.stroke); if (o.skin) { stage.skin.end(o.skin); refresh(); } if (o.holds && !o.lost && !chipAt(o.gx, o.gy)) stickAt(o.gx, o.gy); const q = o.toy; if (q) { if (o.far <= 14 && now() - o.t0 < 900) { q.state = o.was; tint(o.h); } else { q.t = 0; q.home = null; q.state = 'placed'; } } if (o.stroke || o.skin) taught.last = now(); o.astray = 0; o.stroke = o.skin = o.toy = o.part = o.h = null; o.holds = o.lost = false;
}
const brushes = new Map();
let wary = -1e9;      // when a hand was lost while it pressed a button
class Brush {
  constructor(id) { this.id = id; this.chip = null; this.t = 0; this.vx = this.vy = 0; this.shut = 0; this.wary = now() - wary < 1500 ? now() + 1500 : 0; }
  aim(b) { if (b === this.chip) return; this.chip?.classList.remove('aim'); this.chip = b; this.t = 0; this.fired = !!b && b === this.did && now() - this.didAt < 1300; b?.classList.add('aim'); }
  fire(how) { const b = this.did = this.chip; this.didAt = now(); this.fired = true; this.t = 0; this.dx = this.x; this.dy = this.y; if (b?.isConnected) { film.mark('press', { what: b.id || b.dataset.color || b.dataset.piece || b.dataset.set || b.textContent, how }); b.click(); taught.press ||= now(); } if (b && !b.isConnected) this.chip = null; }
  get busy() { return !!(this.stroke || this.skin || this.toy || this.part || this.holds); }
  lift(lost) { this.lost = lost; letGo(this); this.wasDown = false; this.taken = false; }
  step(x, y, down, ms) {
    if (this.x !== undefined) { const k = Math.min(1, ms / 50); this.vx += ((x - this.x) / ms * 1000 - this.vx) * k; this.vy += ((y - this.y) / ms * 1000 - this.vy) * k; } this.x = x; this.y = y; let fresh = down && !this.wasDown; this.wasDown = down; this.down = down; if (fresh && now() < this.wary) { this.taken = true; fresh = false; } if (down) this.wary = 0;
    if (!down) { this.taken = false; if (this.busy) letGo(this); }
    if (this.dx !== undefined && Math.hypot(x - this.dx, y - this.dy) > 60) this.dx = undefined;      // what appears under a hand that has just pressed is not what it came for: it has to move first
    const closing = S.way === 'pinch' && (down || this.hand?.gap < .62), at = this.busy || this.taken && !front() && this.t < 0 ? null : chipAt(x, y, this.chip, closing); if (this.chip && !this.chip.isConnected) this.chip = null; this.aim(at?.b || null);
    if (this.chip) { if (down && S.way === 'pinch') { if (fresh && !(this.fired && now() - this.didAt < 450)) this.fire('pinch'); else if (this.taken && !this.fired && this.chip.dataset.color && this.did?.dataset.color) { this.t += ms; if (this.t >= 260) this.fire('slide'); } this.taken = true; }      // still pinching and on to the next pot: that is the colour meant
    else if (!this.fired && this.dx === undefined) { const chosen = this.chip.getAttribute('aria-pressed') === 'true', side = this.chip.parentNode === $('left'); at.wait = chosen ? side ? HOLD.tile : 1e9 : at.hold * (this.restAt && now() - this.restAt < 2600 ? 1.8 : 1); this.t = Math.hypot(this.vx, this.vy) < 420 ? this.t + ms : Math.max(0, this.t - ms * 2); if (this.t >= at.wait) { this.restAt = now(); this.fire('rest'); } } }
    if (fresh && !this.chip && front() === 'book' && aside() && !inCard(x, y) && this.dx === undefined) { book(false); this.taken = true; }      // a pinch beside the wardrobe shuts it
    /* A sticker taken with closed fingers is in the hand at once. */
    if (down && this.taken && S.tool === 'sticker' && S.sticker && !this.chip && !front() && now() - this.didAt < 4000) this.taken = false;
    /* A colour taken with closed fingers is on the brush: it paints as soon as the hand has come to the picture and slows down there. */
    this.calm = down && this.taken && !this.chip && !front() && !inCard(x, y) && this.dx === undefined && this.did?.parentElement === $('right') && Math.hypot(this.vx, this.vy) < 260 ? (this.calm || 0) + ms : 0; if (this.calm > 260) this.taken = false;
    this.ring = this.chip && !this.fired && !down && this.t > 90 && !(at.wait > 1e8) ? Math.min(1, this.t / (at.wait || at.hold)) : null; const free = !this.chip && !inCard(x, y) && !front() && !(onButton(x, y) && !this.busy), p = free ? place(x, y) : null; this.over = p && !onMe(x, y, p) ? easel.aim(p[0], p[1]) : 0;
    if (down && !this.taken && !this.chip) { if (this.busy) pull(this, x, y); else if (p && !(this.filled && S.tool === 'fill')) { if (grip(this, x, y)) this.filled = S.tool === 'fill'; } }
    if (!down) this.filled = false; this.shut = down && this.taken && !this.chip ? this.shut + ms : 0;
    const g = this.hand?.gap ?? 1, px = scene ? stage.layer(1)[2] / 1600 : page[2] / W;
    const old = now() - (this.hand?.t ?? 0) > 260; coach.pointer(this.id, { x: clampTo(x, 4, box.w - 4), y: clampTo(y, 4, box.h - 4), gap: S.way === 'pinch' ? clampTo((g - AirHands.T.on) / .55, 0, 1) : down ? 0 : 1, down, color: S.color === 'rainbow' ? 'rainbow' : onSheet(S.color), tool: S.tool, over: this.chip ? 'button' : null, ring: this.ring, side: this.hand?.side || 'Right', size: AirPaint.SIZES[S.size] * px, faint: old || !free && !this.chip });
  }
  off() { if (this.wasDown && this.taken) wary = now(); this.lift(true); this.aim(null); coach.pointer(this.id, null); }
}

/* ---------- mouse, pen and touch ---------- */
const fingers = new Map(); let hover = null;
const spot = e => { const r = $('app').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
for (const v of [$('view'), $('stage')]) {
  v.onpointerdown = e => { if (e.button || still || $('app').hidden) return; more(false); kinds(false); const o = {}; if (grip(o, ...spot(e))) { fingers.set(e.pointerId, o); v.setPointerCapture(e.pointerId); } };
  v.onpointermove = e => { const o = fingers.get(e.pointerId); if (o) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) pull(o, ...spot(q)); if (e.pointerType === 'mouse') { hover = spot(e); stale = true; } };
  v.onpointerup = v.onpointercancel = e => { const o = fingers.get(e.pointerId); if (o) { if (e.type === 'pointercancel') o.lost = true; letGo(o); } fingers.delete(e.pointerId); };
  v.onpointerleave = () => { hover = null; stale = true; };
}
addEventListener('keydown', e => { if ($('app').hidden || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); act.undo(); } if (e.key === 'Escape') { const f = front(); if (f === 'shot') closeShot(); else if (f === 'book') book(false); else if (f === 'how') how(false); else if (f === 'take') film.close(); else if (f === 'wait') lobby.skip(); else { more(false); kinds(false); } } });

/* ---------- what to do next: one hint at a time, shown rather than told, and only when it is needed ---------- */
const taught = { paint: 0, page: 0, color: 0, self: 0, sticker: 0, press: 0, last: 0 }; let close = 0, note = null, lastHand = 0, firstHand = 0, nobody = 0, begun = 0, held = null;
const say = (text, ms = 3000) => { note = { text, till: now() + ms }; put($('said'), text); };
/* A large field that is still white and in reach, to show the first stroke in. */
function goodSpot() {
  let best = null, most = 0; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = mid.L + 70 + (box.w - mid.L - mid.R - 260) * i / 8, y = mid.T + 60 + (box.h - mid.T - mid.B - 170) * j / 6, p = place(x, y); if (!p || onMe(x, y, p) || stage?.personAt?.(x, y)) continue; const id = easel.aim(p[0], p[1]), n = easel.box[id]?.n || 0, q = place(x + 150, y + 24); if (!n || !q || easel.at(q[0], q[1]) !== id) continue; const v = Math.min(n, 9e4) - Math.hypot(x - box.w * .32, y - box.h * .45) * 40; if (v > most || !best) { most = v; best = [x, y]; } }
  return best || [box.w * .34, box.h * .5];
}
/* A hint is not a nag: it stays for a while, then it goes, and comes back only once or twice. */
/* Where the figure stands that shows how to paint oneself: beside the child, between two of them, or above her where there is no room beside her. Never before a face. */
const figure = () => clampTo(Math.min(box.h * .27, box.w * .3), 110, 220);
function beside() {
  const l = stage.skin.who.filter(p => stage.skin.t - p.head.t < 1500).map(p => stage.spot(p.head.p)), s = figure(), a = l[0], y = box.h * .5; if (!a) return [mid.L + 150, y];
  if (l[1] && Math.abs(a[0] - l[1][0]) > 300) return [(a[0] + l[1][0]) / 2, y]; const left = Math.min(...l.map(q => q[0] - 14 * q[2] * stage.skin.who[0].head.k)) - mid.L; if (left > s * 1.5) return [mid.L + Math.min(150, left / 2), y];
  return [mid.L + s * .9, Math.max(mid.T + s * .75, Math.min(...l.map(q => q[1] - 20 * q[2] * stage.skin.who[0].head.k)) - s * .6)];
}
const turns = {};
function may(key, t, times = 2, stay = 6000, rest = 30000) {
  const q = turns[key] ||= { n: 0, end: -1e9 }; if (q.on && (t - q.last > 200 || t - q.from > stay)) { q.on = false; q.end = t; if (q.last - q.from < 1200) q.n--; }      // one that was cut off at once has not been seen
  if (!q.on) { if (q.n >= times || t - q.end < rest) return false; q.on = true; q.n++; q.from = t; } q.last = t; return true;
}
function guide(t) {
  let s = '', g = null; const soon = waitingForMe() && !asking; $('load').hidden = !soon; const pinch = S.way === 'pinch', quiet = !!easel.live.length || [...brushes.values()].some(b => b.busy) || fingers.size > 0, hand = [...brushes.values()][0], idle = t - taught.last > 3500; if (scene && there && !stage.people) nobody ||= t; else nobody = 0; if (brushes.size) firstHand ||= t; begun ||= t;
  const me = scene && there && stage.skin && stage.faces.length; const color = S.color === 'rainbow' ? onSheet('#ee86b4') : onSheet(S.color), at = (key, make) => held?.key === key ? held.at : (held = { key, at: make() }).at;
  if (still || busySave || front() || !$('kinds').hidden || !$('more').hidden) s = note && t < note.till ? note.text : '';
  else if (note && t < note.till) s = note.text;
  else if (asking && t - asking > 700) s = 'Allow the camera to see yourself here';
  else if (soon && !quiet && (progress !== null || taught.paint)) { const p = howFar(); s = p < HEAVY ? 'Getting ready to see you' : 'Almost ready'; $('load').style.width = p * 100 + '%'; }
  else if (stream && scene && mirror && (!there || nobody && t - nobody > 1500)) { s = 'Step in front of the camera'; g = { do: 'back', at: [box.w / 2, box.h * .5] }; }
  else if (stream && tracker) {
    if (stage?.faces[0]?.near > 2.1) close ||= t; else close = 0; if (close && t - close > 2500) { s = 'Take a step back'; g = { do: 'back', at: [mid.L + 150, box.h * .5] }; }
    else if (t - lastHand > (taught.paint ? 9000 : 2000)) { s = 'Hold up your hand'; if (!taught.paint || t - lastHand > 20000) g = { do: 'raise', at: [mid.L + 150, box.h * .52] }; }
    else if (!quiet && (hand?.shut > 1600 || hand?.hand?.shy && t - hand.hand.shy > 2200 && t - taught.last > 6000) && may('open', t, 3, 5000, 12000)) { s = 'Open your fingers, then pinch'; g = { do: 'pinch', at: [clampTo(hand.x + 150, mid.L + 90, box.w - mid.R - 90), clampTo(hand.y, mid.T + 90, box.h - 170)] }; }
    else if (quiet) held = null;
    else if (!taught.paint && me && t - firstHand > 1500) { s = pinch ? 'Pinch and paint yourself' : 'Point and paint yourself'; g = { do: 'self', at: at('self', beside) }; }
    else if (!taught.paint && t - firstHand > 1500) { s = pinch ? 'Pinch and move to paint' : 'Point and move to paint'; const p = at('paint', goodSpot); g = { do: 'paint', at: p, to: [p[0] + 150, p[1] + 24] }; }
    else if (taught.paint && !taught.color && t - taught.paint > 9000 && idle && may('color', t)) { s = 'Pinch a color'; const b = [...$('right').children].find(b => b.dataset.color !== S.color && b.offsetTop > box.h * .2) || $('right').firstChild, c = chips().find(c => c.b === b); if (c) g = { do: 'pick', at: [c.x + c.w / 2, c.y + c.h / 2], color: b.dataset.color === 'rainbow' ? 'rainbow' : onSheet(b.dataset.color) }; }
    else if (me && taught.color && !taught.self && t - taught.color > 6000 && idle && may('self', t)) { s = 'Paint yourself too'; g = { do: 'self', at: at('self', beside) }; }
    else if (taught.self && taught.color && !taught.page && t - Math.max(taught.self, taught.color) > 12000 && idle && may('page', t)) { s = 'Now paint what is around you'; const p = at('page', goodSpot); g = { do: 'paint', at: p, to: [p[0] + 150, p[1] + 24] }; }
    else if (S.tool === 'sticker' && !taught.sticker) { s = pinch ? 'Pinch, then let go to stick it' : 'Point where it should go'; g = { do: 'place', at: at('place', goodSpot) }; }
    else if (taught.last && t - taught.last > 25000 && hand && may('again', t, 9, 8000, 40000)) { s = pinch ? 'Pinch to paint' : 'Point to paint'; const p = at('again', goodSpot); g = { do: 'paint', at: p, to: [p[0] + 150, p[1] + 24] }; }
  } else if (!stream && !taught.paint && t - begun > 1200) s = 'Drag to paint'; else if (!stream && S.tool === 'sticker' && !taught.sticker) s = 'Put it where you like';
  if (g) coach.show({ color, size: figure(), to: null, ...g }); else coach.hide(); if (guide.s !== s) { guide.s = s; put($('hintText'), s); film.mark('hint', { s }); } $('hint').hidden = !s;
}

/* ---------- the wait at the beginning ---------- */
/* It has the screen to itself once: until the child stands in the picture, or somebody would rather paint already. After that a small bar in the hint is enough. */
const lobby = { room: null, state: 'new', since: 0,
  step(t, ms) {
    if (this.state === 'over' || this.state === 'new' && !waitingForMe()) return; const el = $('wait'), on = waitingForMe();
    if (this.state === 'new') { this.state = 'on'; this.since = t; this.room = new AirWait($('waitArt'), onSheet); el.hidden = false; el.classList.remove('gone'); spots = null; more(false); kinds(false); film.mark('wait', { on: true }); }
    const failed = !on && !stream, p = on ? howFar() : 1, done = this.room.step(failed ? this.room.p : p, ms, calm); el.setAttribute('aria-valuenow', Math.round(this.room.p * 100));
    const text = asking && t - asking > 900 ? 'Allow the camera, so you can be in the picture' : p < HEAVY ? t - lastByte > 9000 ? 'The internet is slow. Still loading' : 'Getting your picture ready' : done ? 'Here you are' : 'Almost ready';
    if (text !== this.text && !failed) put($('waitText'), text), put($('said'), text), this.text = text; $('waitNote').style.visibility = asking && t - asking > 900 ? 'hidden' : ''; if (failed || !on && done) this.end();
  },
  end() { if (this.state !== 'on') return; this.state = 'over'; const el = $('wait'), s = now(); el.classList.add('gone'); film.mark('wait', { ms: Math.round(s - this.since) }); setTimeout(() => { el.hidden = true; spots = null; $('app').focus(); }, calm ? 0 : 700); lastHand = s; begun = s; },
  skip() { this.end(); $('wait').hidden = true; spots = null; } };
$('waitGo').onclick = () => lobby.skip();

/* ---------- every refresh of the screen ---------- */
function flat(c, x, y, w, h) { c.fillStyle = '#ecebe2'; c.fillRect(x, y, w, h); c.drawImage(easel.paint, x, y, w, h); c.globalCompositeOperation = 'multiply'; c.drawImage(AirArt.render(S.page, S.who, Math.min(2400, w)), x, y, w, h); c.globalCompositeOperation = 'source-over'; }
let last = 0, plain = null, camNew = false, slow = 0, odd = false, hushed = 0, worked = -1e9, pace = 0, trial = null;
function frame(t) {
  requestAnimationFrame(frame); const ms = Math.max(1, Math.min(80, t - last || 16)), gap = t - last; last = t; if ($('app').hidden || !here) return;
  hands.sweep(now()); const q = [0, 0], over = [];
  for (const h of hands.list) { let b = brushes.get(h.id); if (!b) brushes.set(h.id, b = new Brush(h.id)); b.hand = h; if (crop) { h.m.at(now(), q); b.step(crop[0] + q[0] * crop[3], crop[1] + q[1] * crop[3], h.down && !still, clampTo(gap, 1, 250));      // resting takes as long on a slow computer as on a fast one
  } if (b.over && S.tool === 'fill' && !b.busy) over.push(b.over); }      // only the bucket needs to show its field; under a brush the grey would spoil the colours
  for (const [id, b] of brushes) if (b.hand.gone) { b.off(); brushes.delete(id); }
  if (hover && S.tool === 'fill' && !fingers.size && !hands.list.length) { const p = place(...hover); if (p && !onMe(...hover, p)) over.push(easel.aim(p[0], p[1])); }
  easel.tick(ms); ripple?.(); if (flash) { flash = Math.max(0, flash - ms / 900); stale = true; }
  /* The buttons step back while a hand is painting, so that the picture has the room to itself. */
  const works = [...brushes.values()].some(b => b.busy) || fingers.size > 0; if (works) worked = t; const near = !works && [...brushes.values()].some(b => b.chip || mid.L > 60 && (b.x < mid.L + 70 || b.x > box.w - mid.R - 70) || b.y < mid.T + 30 || b.y > box.h - mid.B - (mid.B > 60 ? 50 : -999)); hushed = clampTo(hushed + (works ? ms : near ? -ms * 3 : t - worked < 1500 ? 0 : -ms * 1.4), 0, 700); $('app').classList.toggle('quiet', hushed > 260);      // between two strokes they stay back, but come at once to a hand that goes there
  const b = S.tool === 'sticker' ? [...brushes.values()].find(b => !b.chip && !front()) : null, f = fingers.size ? [...fingers.values()][0] : null; ghost(b ? [b.x, b.y] : f?.holds ? [f.gx, f.gy] : !hands.list.length ? hover : null, b?.holds || f?.holds);
  if (scene) {
    odd = !odd; if (easel.dirty && (odd || !easel.live.length)) { stage.put('art', easel.paint); easel.dirty = false; }
    stage.pointers = still ? [] : [...brushes.values()]; stage.hov = still ? [] : over; stage.flash = flash; stage.busy = works; const hidden = lobby.state === 'on' && now() - lobby.since > 600; if (!hidden || (lobby.n = (lobby.n || 0) + 1) % 6 === 0) stage.draw(ms / 1000, 2);      // nobody sees it behind the wait, and the trackers need the machine
    /* A slow graphics chip gets a coarser picture, not a slower one. If that does not help, the browser itself keeps to 30 pictures a second, as it does to save the battery: then the fine picture comes back for good. */
    if (gap < 400 && lobby.state !== 'on' && !document.hidden) { slow += ((gap > 27 ? 1 : 0) - slow) * .02; pace += (gap - pace) * (pace ? .02 : 1);
      if (trial) { if ((trial.t += gap) > 5000) { if (pace > trial.pace * .88) { thin = trial.thin; trial.no = true; layout(); film.mark('fine again', { thin, gap: Math.round(pace) }); } trial = trial.no ? { done: true, t: -1e12 } : null; slow = .2; } }
      else if (slow > .7 && thin > .7) { trial = { thin, pace, t: 0 }; thin *= .8; layout(); film.mark('coarser', { thin, gap: Math.round(pace) }); } }
  } else drawPanel(over);
  lobby.step(now(), ms); guide(now()); if (coach.busy !== false) coach.tick(now(), ms); if (!$('how').hidden) playCards($('how'), t); film.frame(t, gap, now() - t);
}
function drawPanel(over) {
  const key = over.join(); if (key !== drawPanel.key) { drawPanel.key = key; stale = true; } if (!(camNew || easel.dirty || stale)) return;
  if (panel.ok) {
    if (camNew && video) panel.put('cam', video); if (easel.dirty) panel.put('art', easel.paint); const k = n => Math.round(n * dpr);
    panel.draw({ w: k(box.w), h: k(box.h), cell: Math.max(1, Math.round(2 * dpr)), page: page.map(k), crop: crop?.map(v => v * dpr), cam: !!stream && !!video?.videoWidth, see: S.see ? 1 : 0, hov: over, flash, rim: 3 * dpr });
  } else {
    if (!plain) { const v = $('view'), n = v.cloneNode(); for (const e of ['onpointerdown', 'onpointermove', 'onpointerup', 'onpointercancel', 'onpointerleave']) n[e] = v[e]; v.replaceWith(n); plain = n.getContext('2d'); }      // no graphics chip: the same page without the grain
    const v = plain.canvas; v.width = Math.round(box.w * dpr); v.height = Math.round(box.h * dpr); plain.scale(dpr, dpr); plain.fillStyle = '#c4c3b9'; plain.fillRect(0, 0, box.w, box.h); if (stream && crop && video?.videoWidth) { plain.save(); plain.filter = 'grayscale(.7)'; plain.translate(crop[0] + crop[2], crop[1]); plain.scale(-1, 1); plain.drawImage(video, 0, 0, crop[2], crop[3]); plain.restore(); }
    plain.fillStyle = '#ecebe2'; plain.fillRect(...page); plain.drawImage(easel.paint, ...page); plain.globalCompositeOperation = 'multiply'; if (lines) plain.drawImage(lines, ...page); plain.globalCompositeOperation = 'source-over'; plain.strokeStyle = '#26282a'; plain.lineWidth = 3; plain.strokeRect(...page);
  }
  camNew = easel.dirty = stale = false;
}
const film = AirFilm({ box: () => box, picture: () => scene ? $('stage') : plain?.canvas || $('view'), coach, use, give, svg, chip, say, away: on => { $('app').classList.toggle('away', on); spots = null; }, quiet: () => { more(false); kinds(false); if (!$('book').hidden) book(false); },
  facts: () => { const q = stream?.getVideoTracks()[0]?.getSettings() || {}; return { browser: navigator.userAgent, window: [box.w, box.h, devicePixelRatio], page: S.page, who: S.who.length, mask: S.mask, way: S.way, hands: AirHands.T, camera: stream && { width: q.width, height: q.height, fps: q.frameRate }, tracker: tracker && { on: tracker.delegate, ms: Math.round(tracker.ms), thread: tracker.thread }, mirror: mirror && { on: mirror.delegate, ms: Math.round(mirror.ms) } }; } });

/* ---------- start ---------- */
function enter(cam) { AirPainters.begin(); AirPoster.stop(); $('app').insertBefore($('stage'), $('view')); $('poster').hidden = true; $('app').hidden = false; flash = 0; if (deep) stage.fold = { back: 0, front: 0, kid: 0 }; layout(); refresh(); openPage(S.page, true); $('app').focus(); if (cam) startCamera(); }
window.AirSheet?.css?.(); build(); refresh(); requestAnimationFrame(frame);
addEventListener('DOMContentLoaded', () => { $('start').onclick = () => enter(true); $('mouse').onclick = () => enter(false); if (window.early) $(window.early).click(); });      // whoever pressed before all was here is not forgotten
addEventListener('pagehide', () => { if (saving) keepPainting(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && saving) keepPainting(); });
if (navigator.mediaDevices?.getUserMedia && !navigator.connection?.saveData) setTimeout(() => download(), 600);
