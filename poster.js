/* The start screen: a drawn hand quietly paints a pop-up picture and the paper child in it, with the same brush and on the same sheet as the app. */
(function (root) {
  const PLACE = ['an-cherry', 's-reef', 'star'], SOFT = ['#86c5ea', '#f5cb3a', '#ee86b4', '#4fa858', '#f08a2c', '#8257c9', '#3f6fce', '#e2473b'];
  const box = document.getElementById('show'), cv = document.getElementById('stage'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let run = true, turn = 0, e = null, air = null, watch = null, flat = null;      // turn: the start page can come back, and then only its newest showing goes on
  const size = () => { const r = box.getBoundingClientRect(); if (!r.width) return r; stage.size({ w: r.width, h: r.height, dpr: Math.min(2, devicePixelRatio || 1), rect: [0, 0, r.width, r.height], crop: [0, 0, 1, 1], foot: 0 }); air.size(r.width, r.height, Math.min(2, devicePixelRatio || 1)); return r; };
  /* The fields to paint, large ones first, each with a point well inside it. The front picture lies from 900 down. */
  function plan() {
    const all = e.box.map((b, id) => ({ b, id })).filter(q => q.id && q.b.n > 2600 && q.b.n < 5e5).sort((a, b) => b.b.n - a.b.n).slice(0, 34), out = [];
    const d = AirArt.DOLL, face = e.at(d.x, 900 + d.y + d.w * .22 | 0); all.forEach(({ b, id }, i) => { let best = null, far = 0; for (let k = 0; k < 60; k++) { const x = b.x + Math.random() * b.w | 0, y = b.y + Math.random() * b.h | 0; if (e.at(x, y) !== id) continue; let d = 0; while (d < 60 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([p, q]) => e.at(x + p * d, y + q * d) === id)) d += 6; if (d > far) { far = d; best = [x, y]; } } if (best) out.push({ at: best, color: id === face ? '#f7cdae' : SOFT[(i * 3 + (i >> 2)) % SOFT.length] }); });
    return out.sort((a, b) => Math.hypot(a.at[0] - 800, a.at[1] % 900 - 450) - Math.hypot(b.at[0] - 800, b.at[1] % 900 - 450));
  }
  async function play() {
    const mine = ++turn; if (!deep) { const c = document.createElement('canvas'); await AirArt.fonts(''); if (run && mine === turn) { AirArt.render('star', '', 1200, c); c.style.cssText = 'object-fit:cover'; cv.hidden = true; flat?.remove(); box.append(flat = c); } return cards(); }
    await AirArt.fonts(''); if (!run || mine !== turn) return; stage.low = false; stage.pointers = []; stage.hov = []; stage.busy = false; air = new AirCoach(document.getElementById('air')); e = new AirPaint.Easel(); e.size(1600, 1800); AirArt.withDoll = true; const id = PLACE.find(id => pageOf(id)), was = AirArt.placed; AirArt.placed = () => []; const ink = AirArt.render(id, '', 1600); AirArt.placed = was; e.setPage(ink); stage.page(e.map, e.data); stage.put('ink', ink); stage.stand(AirArt.DOLL); const r = size(); stage.open(still); watch ||= new ResizeObserver(() => run && size()); watch.observe(box);
    const list = plan(), dab = p => { const s = e.begin({ tool: 'fill', color: p.color, size: 2, inside: true }, ...p.at); if (s) e.tick(9e3); }; list.slice(0, still ? 99 : 3).forEach(dab); if (still) { stage.put('art', e.paint); stage.lively = false; for (let i = 0; i < 30; i++) stage.draw(.05); stage.lively = true; return cards(); }
    let pos = [r.width * .8, r.height * .75], i = 3, wait = 1200, last = performance.now(), down = 0;
    const tick = t => {
      if (!run || mine !== turn) return; requestAnimationFrame(tick); const ms = Math.min(60, t - last); last = t; if (document.hidden || !box.offsetWidth) return; e.tick(ms); playCards(document.getElementById('cards'), t); down = Math.max(0, down - ms); const p = list[i]; let gap = Math.min(1, Math.max(0, (420 - down) / 420));
      if (wait > 0) wait -= ms; else if (!p) { i = 0; stage.freeze?.(); fade = stage.freeze ? 1 : 0; e.clear(); e.past = []; wait = 2600; } else {
        const L = p.at[1] >= 900 ? 1 : 0, q = stage.layer(L), go = [q[0] + p.at[0] / 1600 * q[2], q[1] + (p.at[1] - L * 900) / 900 * q[3]], d = Math.hypot(go[0] - pos[0], go[1] - pos[1]), v = ms * Math.min(.42, .06 + d * .0032);
        if (go[0] < 10 || go[1] < 10 || go[0] > stage.w - 10 || go[1] > stage.h - 10) i++; else if (d > v + .5) { pos = [pos[0] + (go[0] - pos[0]) / d * v, pos[1] + (go[1] - pos[1]) / d * v]; gap = Math.min(gap, .25 + Math.min(1, d / 120) * .75); } else { pos = go; e.begin({ tool: 'fill', color: p.color, size: 2, inside: true }, ...p.at); down = 520; wait = ++i < list.length ? 1300 : 7000; } }
      if (fade) fade = Math.max(0, fade - ms / 900); stage.flash = fade; if (e.dirty) { stage.put('art', e.paint); e.dirty = false; } stage.draw(ms / 1000, 2); air.pointer('hand', { x: pos[0], y: pos[1], gap: down > 180 ? 0 : gap, down: down > 180, color: onSheet((p || list[0])?.color || '#ee86b4'), tool: 'brush', over: null, ring: null, side: 'Right', size: 14 }); air.tick(t, ms);
    }; let fade = 0; requestAnimationFrame(tick);
  }
  /* without the big picture the small ones still move */
  function cards() { const mine = turn, go = t => { if (!run || mine !== turn) return; playCards(document.getElementById('cards'), t); if (!still) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  root.AirPoster = { start() { if (run) return; run = true; play(); }, stop() { if (!run) return; run = false; if (deep) { stage.flash = 0; stage.wear('none', {}); for (const q of [...stage.toys]) stage.dropToy(q); } e = null; } };
  play();
})(window);
