/* The paint: what the brushes leave on the page, in page units (1200 x 900). The page's lines split it into fields; a stroke that stays
   inside the lines only shows in the field where it began. No DOM apart from canvases. */
(function (root) {
  const { W, H } = AirArt, TAU = Math.PI * 2, SIZES = [13, 27, 52], BIT = 400, SLIVER = 350;
  const canvas = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (h, to, k) => { const a = rgb(h), b = rgb(to); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const HUES = ['#e2473b', '#f08a2c', '#f5cb3a', '#4fa858', '#86c5ea', '#3f6fce', '#8257c9', '#ee86b4'];
  const pigment = (c, s, z = 40) => c === 'rainbow' ? (i => mix(HUES[Math.floor(i) % 8], HUES[(Math.floor(i) + 1) % 8], Math.round(i % 1 * z) / z))((s / 90) % 8) : c;

  /* How paint takes to the sheet, as tiles that lie still on the page. The tooth is that of the paper on the screen (sheet.js).
     wax: a colour that only the high spots catch, lo says how high; wash: pale blooms and small dark grains of a watery paint; flat: the same, hardly there; dry: small spots that a stamp misses. */
  let grain = null; const tiles = new Map(), rough = () => { const n = 256, data = new Uint8Array(n * n * 4).map(() => 90 + Math.random() * 76); return { n, data }; };
  function tile(c, kind, color = '#ffffff', lo = 0) {
    const key = kind + color + lo; let t = tiles.get(key);
    if (!t) {
      grain ||= root.AirSheet?.bake() || rough(); const { n, data } = grain, d = new ImageData(n, n), o = d.data, [r, g, b] = rgb(color);
      for (let i = 0; i < n * n * 4; i += 4) {
        const j = i >> 2, h = (data[i] - 128) / 27 * (kind === 'wax' ? .55 : 1) + (kind === 'wax' ? (data[((j / n | 0) * 2 % n * n + j * 2 % n) * 4] - 128) / 27 * .85 : 0), slow = (data[i + 3] - 128) / 42, a = kind === 'wax' ? (h - lo) * 2.2 : kind === 'dry' ? (-h - 1.5) * .9 : kind === 'flat' ? .03 + slow * .03 : Math.max(.02, .16 + slow * .13) - h * .035;
        if (kind === 'wax') { const k = 1 + Math.max(-.07, Math.min(.05, (.5 - h) * .05)); o[i] = r * k; o[i + 1] = g * k; o[i + 2] = b * k; } else o[i] = o[i + 1] = o[i + 2] = a < 0 ? 60 : 255;
        o[i + 3] = Math.min(1, kind === 'wax' || kind === 'dry' ? Math.max(0, a) : Math.abs(a)) * 255;
      }
      t = canvas(n, n); t.getContext('2d').putImageData(d, 0, 0); if (tiles.size > 110) tiles.clear(); tiles.set(key, t);
    }
    return c.createPattern(t, 'repeat');
  }
  const FEEL = { water: ['source-atop', 'wash'], fill: ['source-atop', 'flat'], brush: ['source-atop', 'flat'], heart: ['destination-out', 'dry'], star: ['destination-out', 'dry'] };
  /* A wash is darkest where it ends: from the rim inwards, [share of the rim, how much white]. */
  const POOL = [[0, 0], [.16, .1], [.36, .22], [.62, .33], [1, .42]];
  const HEART = new Path2D('M0,34 C-14,20 -38,6 -38,-14 C-38,-34 -10,-40 0,-18 C10,-40 38,-34 38,-14 C38,6 14,20 0,34Z');
  const STAR = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 19 : 38; STAR.lineTo(Math.cos(a) * q, Math.sin(a) * q); } STAR.closePath();

  /* The hairs of a brush: fine lighter and darker streaks in the paint, and loose ones along both edges that come and go. */
  const hairs = () => [...Array.from({ length: 8 }, (_, i) => ({ o: (i - 3.5) / 4.6 + (Math.random() - .5) * .16, k: .05 + Math.random() * .1, t: i & 1, a: .12 + Math.random() * .2 })), ...[-1, 1].flatMap(e => [.86, .92, .97].map(o => ({ o: e * o, k: .1, t: 2, a: 1, f: .012 + Math.random() * .02, p: Math.random() * 9 })))];

  class Easel {
    constructor() {
      this.live = []; this.past = []; this.masks = new Map(); this.used = false; this.onDone = this.onKeep = null; this.size(W, H);
    }
    size(w, h, two = h === 2 * H) {                                                 // a page of another size starts with everything new
      if (this.W === w && this.H === h) return; this.W = w; this.H = h; this.half = two ? h / 2 : 0; this.live = []; this.past = []; this.spare = []; this.masks.clear(); this.paint = canvas(w, h); this.base = canvas(w, h); this.tmp = canvas(w, h);
      this.c = this.paint.getContext('2d'); this.b = this.base.getContext('2d'); this.t = this.tmp.getContext('2d'); this.s ||= canvas(BIT, BIT).getContext('2d'); this.map = new Uint16Array(w * h); this.box = [null]; this.dirty = true; this.used = false;
    }
    /* Split the page into fields. Every pixel of a line goes to the field next to it, so that paint runs under the lines and leaves no pale rim. */
    setPage(lines) {
      const W = this.W, H = this.H, d = lines.getContext('2d').getImageData(0, 0, W, H).data, m = this.map, N = W * H, todo = new Int32Array(N), wall = 65535; m.fill(0); this.box = [null]; this.masks.clear();
      for (let i = 0; i < N; i++) if (d[i * 4] < 140 && d[i * 4 + 3] > 128) m[i] = wall; if (this.half) m.fill(wall, (this.half - 1) * W, (this.half + 1) * W); this.data = d;      // the two pictures of a scene never touch
      for (let i = 0; i < N; i++) if (!m[i]) {
        const id = this.box.length; let a = 0, z = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; todo[z++] = i; m[i] = id;
        while (a < z) { const j = todo[a++], x = j % W, y = j / W | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x && !m[j - 1]) m[todo[z++] = j - 1] = id; if (x < W - 1 && !m[j + 1]) m[todo[z++] = j + 1] = id; if (y && !m[j - W]) m[todo[z++] = j - W] = id; if (y < H - 1 && !m[j + W]) m[todo[z++] = j + W] = id; }
        if (z < 40) { for (let k = 0; k < z; k++) m[todo[k]] = wall; } else this.box.push({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, n: z });
      }
      let a = 0, z = 0; for (let i = 0; i < N; i++) if (m[i] !== wall) { const x = i % W; if (x && m[i - 1] === wall || x < W - 1 && m[i + 1] === wall || i >= W && m[i - W] === wall || i < N - W && m[i + W] === wall) todo[z++] = i; }
      while (a < z) { const j = todo[a++], x = j % W, id = m[j]; for (const k of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (k >= 0 && k < N && m[k] === wall) { m[k] = id; todo[z++] = k; } }
      const g = 9; for (const b of this.box) if (b) { const x = Math.max(0, b.x - g), y = Math.max(0, b.y - g); b.w = Math.min(W, b.x + b.w + g) - x; b.h = Math.min(H, b.y + b.h + g) - y; b.x = x; b.y = y; }
    }
    at(x, y) { x |= 0; y |= 0; return x < 0 || y < 0 || x >= this.W || y >= this.H ? 0 : this.map[y * this.W + x]; }
    /* The field a hand means here. The shine in an eye or a sliver between two leaves is not what it aims at: then the nearest real field counts. */
    aim(x, y) {
      const id = this.at(x, y); if (!id || this.box[id]?.n >= SLIVER) return id; const top = this.half && y >= this.half ? this.half : 0, foot = this.half && y < this.half ? this.half : this.H;
      for (const r of [8, 16, 26]) for (let k = 0; k < 12; k++) { const Y = y + Math.sin(k * .5236) * r, q = Y >= top && Y < foot ? this.at(x + Math.cos(k * .5236) * r, Y) : 0; if (q && this.box[q].n >= SLIVER) return q; } return id;
    }
    mask(id) {
      let m = this.masks.get(id); if (m) return m;
      const b = this.box[id], d = new ImageData(b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0, i = (b.y + y) * this.W + b.x, o = y * b.w * 4 + 3; x < b.w; x++, i++, o += 4) if (this.map[i] === id) d.data[o] = 255;
      m = canvas(b.w, b.h); m.getContext('2d').putImageData(d, 0, 0); if (this.masks.size > 12) this.masks.clear(); this.masks.set(id, m); return m;
    }
    /* o: tool, color, size 0..2, inside */
    begin(o, x, y) {
      const id = this.aim(x, y), fill = o.tool === 'fill'; if (fill && !id) return null;
      // a stroke stays in the picture where it began, so its sheet is no larger than that
      const top = this.half && y >= this.half ? this.half : 0, tall = this.half || this.H, cv = this.spare.pop() || canvas(this.W, tall), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, this.W, tall); c.translate(0, -top); c.lineCap = c.lineJoin = 'round';
      const s = { ...o, cv, c, b: null, top, foot: top + tall, id: (o.inside || fill) && id ? id : 0, r: SIZES[o.size] * (o.scale || 1) * ({ water: 1.35, spray: 1.5, eraser: 1.25, heart: .95, star: .95 }[o.tool] || 1), x, y, mx: x, my: y, len: Math.random() * 720, gone: 1e9, wide: 1, t: 0, hairs: o.tool === 'brush' ? hairs() : null, tone: null, run: 0 };
      s.mode = o.tool === 'eraser' ? 'destination-out' : o.tool === 'water' ? 'multiply' : 'source-over'; s.alpha = o.tool === 'water' ? .85 : 1;
      if (!this.used) this.was = false; this.live.push(s); this.used = true;
      if (fill) { const b = this.box[id]; s.grow = 6; s.far = Math.max(...[[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(q => Math.hypot(q[0] - x, q[1] - y))); }
      else this.move(s, x + .01, y);
      return s;
    }
    move(s, x, y) {
      if (s.done || s.grow) return; const c = s.c, d = Math.hypot(x - s.x, y - s.y); if (!d) return;
      const mx = (s.x + x) / 2, my = (s.y + y) / 2, col = pigment(s.color, s.len, s.tool === 'crayon' ? 4 : 40), R = s.r, path = () => { c.beginPath(); c.moveTo(s.mx, s.my); c.quadraticCurveTo(s.x, s.y, mx, my); };
      if (s.tool === 'brush') {                                  // the body goes under what is there, so that its round end does not wipe out the streaks
        s.wide += ((1 - Math.min(.3, d / 170)) - s.wide) * .2; const w = R * s.wide, still = d < 2 && s.n, nx = still ? s.n[0] : -(y - s.y) / d, ny = still ? s.n[1] : (x - s.x) / d, [px, py, pw] = s.n || [nx, ny, w];
        c.globalCompositeOperation = 'destination-over'; path(); c.strokeStyle = col; c.lineWidth = w * 1.76; c.stroke(); c.globalCompositeOperation = 'source-over';
        if (s.tone?.[2] !== col) s.tone = [mix(col, '#fffdf4', .5), mix(col, '#1c1d1f', .4), col];
        for (const h of s.hairs) { const on = h.f ? .75 + .5 * Math.sin(s.len * h.f + h.p) + .35 * Math.sin(s.len * h.f * 2.7 + h.p * 2) : 1; if (on <= .1) continue; const o = h.f ? h.o * (.84 + .16 * Math.min(1, s.run / R)) : h.o; c.lineCap = h.f ? 'round' : 'butt'; c.beginPath(); c.moveTo(s.mx + px * o * pw, s.my + py * o * pw); c.quadraticCurveTo(s.x + (px + nx) * .5 * o * w, s.y + (py + ny) * .5 * o * w, mx + nx * o * w, my + ny * o * w); c.strokeStyle = s.tone[h.t]; c.globalAlpha = h.a; c.lineWidth = Math.max(1, w * h.k * Math.min(1.2, on)); c.stroke(); }
        c.globalAlpha = 1; c.lineCap = 'round'; s.n = [nx, ny, w]; s.run += d;
      } else if (s.tool === 'crayon') for (const [k, lo] of [[1.9, .35], [1.7, -.5], [1.3, -1.25]]) { path(); c.strokeStyle = tile(c, 'wax', col, lo); c.lineWidth = R * k; c.stroke(); }
      else if (s.tool === 'water') {                              // the lightest tone always wins, so that only the outline of the whole stroke stays dark
        c.globalCompositeOperation = 'lighten'; const rim = Math.min(20, R * .5); if (s.tone?.[5] !== col) s.tone = [...POOL.map(q => mix(col, '#ffffff', q[1])), col];
        POOL.forEach(([k], i) => { path(); c.strokeStyle = s.tone[i]; c.lineWidth = 2 * (R - rim * k); c.stroke(); }); c.globalCompositeOperation = 'source-over';
      }
      else if (s.tool === 'eraser') { path(); c.strokeStyle = '#000'; c.lineWidth = R * 2; c.stroke(); }
      else if (s.tool === 'heart' || s.tool === 'star') { s.gone += d; if (s.gone > R * 2.3) { s.gone = 0; this.stamp(s, x, y, col); } }
      else if (s.tool === 'spray') this.spit(s, x, y, 10 + d * .5);
      const g = R * 1.6 + 6; this.show(Math.min(s.mx, s.x, x) - g, Math.min(s.my, s.y, y) - g, Math.max(s.mx, s.x, x) + g, Math.max(s.my, s.y, y) + g, s);
      s.len += d; s.mx = mx; s.my = my; s.x = x; s.y = y;
    }
    stamp(s, x, y, col) {
      const c = s.c, k = s.r / 38 * (.85 + Math.random() * .4), p = s.tool === 'heart' ? HEART : STAR; c.save(); c.translate(x, y); c.rotate((Math.random() - .5) * .9); c.scale(k, k);
      c.fillStyle = col; c.fill(p); c.strokeStyle = mix(col, '#1c1d1f', .45); c.lineWidth = 5; c.stroke(p); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-13, -13, 7, 5, -.6, 0, TAU); c.fill(); c.restore();
    }
    spit(s, x, y, n) { const c = s.c; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = Math.sqrt(-2 * Math.log(1 - Math.random() * .97)) * s.r * .5; c.fillStyle = pigment(s.color, s.len); c.globalAlpha = .9; c.beginPath(); c.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, 1.4 + Math.random() * 2.6, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    creep(a, z, n) { return 1 + .06 * Math.sin(a * 3 + z) + .045 * Math.sin(a * 7 - z * 2 + n * .5) + .03 * Math.sin(a * 13 + z * 3 - n * .9); }
    /* what goes on by itself: a field filling up, a spray can held still */
    tick(ms) {
      for (const s of [...this.live]) if (!s.done) {
        if (s.grow) {
          s.t += ms; const b = this.box[s.id], c = s.c, k = Math.min(1, s.t / (380 + Math.min(620, s.far * 1.1))), q = s.grow = 10 + s.far * 1.3 * (1 - Math.pow(1 - k, 2.2)), x = Math.max(b.x, s.x - q * 1.2), y = Math.max(b.y, s.y - q * 1.2), w = Math.min(b.x + b.w, s.x + q * 1.2) - x, h = Math.min(b.y + b.h, s.y + q * 1.2) - y;
          if (s.color === 'rainbow') { const g = c.createLinearGradient(b.x, b.y, b.x + b.w * .7, b.y + b.h); HUES.forEach((h, i) => g.addColorStop(i / 7, h)); c.fillStyle = g; } else c.fillStyle = s.color;
          c.clearRect(b.x, b.y, b.w, b.h); if (k >= 1) c.fillRect(b.x, b.y, b.w, b.h);
          else for (let n = 0; n < 5; n++) { const z = q * (1 - n * .055); c.globalAlpha = [.14, .22, .34, .5, 1][n]; c.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; c.lineTo(s.x + Math.cos(a) * z * this.creep(a, s.len, n), s.y + Math.sin(a) * z * this.creep(a, s.len, n)); } c.fill(); }      // ink that soaks in: a pale front, uneven, ahead of the full colour
          c.globalAlpha = 1; if (w > 0 && h > 0) this.show(x, y, x + w, y + h, s); if (k >= 1) { this.show(b.x, b.y, b.x + b.w, b.y + b.h, s); this.end(s); }
        } else if (s.tool === 'spray') { this.spit(s, s.x, s.y, ms * .7); s.len += ms * .1; const g = s.r * 1.6 + 6; this.show(s.x - g, s.y - g, s.x + g, s.y + g, s); }
      }
    }
    end(s) {
      if (!s || s.done) return; s.done = true;
      while (this.live[0]?.done) { const q = this.live.shift(); if (q.b) { this.chain = q.chain; this.keep(...q.b); this.chain = 0; const [x, y, u, v] = q.b; this.lay(this.b, q, x, y, u - x, v - y); } if (this.spare.length < 3) this.spare.push(q.cv); }     // dry: becomes part of the ground, in the order in which they began
      if (!this.live.length) this.onDone?.();
    }
    lay(to, s, x, y, w, h) {
      let from = s.cv; { const y1 = Math.min(y + h, s.foot); y = Math.max(y, s.top); h = y1 - y; if (h <= 0) return; }
      const feel = FEEL[s.tool]; if (s.id) { const b = this.box[s.id], x1 = Math.min(x + w, b.x + b.w), y1 = Math.min(y + h, b.y + b.h); x = Math.max(x, b.x); y = Math.max(y, b.y); w = x1 - x; h = y1 - y; if (w <= 0 || h <= 0) return; }
      let u = x, v = y - s.top; if (s.id || feel) {               // cut to the field, then the feel of the paint, both on a spare sheet: a small one while the brush moves, because every canvas that is read after it was drawn on costs a copy of all of it
        const small = w <= BIT && h <= BIT, t = small ? this.s : this.t; from = t.canvas; t.save(); if (small) t.translate(-x, -y); t.beginPath(); t.rect(x, y, w, h); t.clip(); t.globalCompositeOperation = 'copy'; t.drawImage(s.cv, u, v, w, h, x, y, w, h); if (s.id) { const b = this.box[s.id]; t.globalCompositeOperation = 'destination-in'; t.drawImage(this.mask(s.id), b.x, b.y); }
        if (feel) { t.globalCompositeOperation = feel[0]; t.fillStyle = tile(t, feel[1]); t.fillRect(x, y, w, h); } t.restore(); u = small ? 0 : x; v = small ? 0 : y; }
      to.globalCompositeOperation = s.mode; to.globalAlpha = s.alpha; to.drawImage(from, u, v, w, h, x, y, w, h); to.globalCompositeOperation = 'source-over'; to.globalAlpha = 1;
    }
    show(x0, y0, x1, y1, s) {
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.W, Math.ceil(x1)); y1 = Math.min(this.H, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
      if (s) s.b = s.b ? [Math.min(s.b[0], x0), Math.min(s.b[1], y0), Math.max(s.b[2], x1), Math.max(s.b[3], y1)] : [x0, y0, x1, y1]; const c = this.c; c.clearRect(x0, y0, w, h); c.drawImage(this.base, x0, y0, w, h, x0, y0, w, h); for (const s of this.live) this.lay(c, s, x0, y0, w, h); this.dirty = true;
    }
    all() { this.c.clearRect(0, 0, this.W, this.H); this.c.drawImage(this.base, 0, 0); this.dirty = true; }
    /* For undo: what the ground looked like where something new dries. */
    keep(x0 = 0, y0 = 0, x1 = this.W, y1 = this.H) { const w = x1 - x0, h = y1 - y0, cv = canvas(w, h); cv.getContext('2d').drawImage(this.base, x0, y0, w, h, 0, 0, w, h); this.past.push({ cv, x: x0, y: y0, used: this.was ?? this.used }); this.was = undefined; let n = 0; for (let i = this.past.length - 1; i >= 0; i--) { n += this.past[i].cv.width * this.past[i].cv.height; if (n > 17e6 && i < this.past.length - 2 || this.past.length - i > 40) { this.past.splice(0, i + 1); break; } } this.onKeep?.(); }
    /* Colour a whole field at once, wet or dry; the caller keeps the old ground for undo. */
    dab(id, color) { const b = this.box[id], t = this.t; if (!b) return; t.save(); t.beginPath(); t.rect(b.x, b.y, b.w, b.h); t.clip(); t.globalCompositeOperation = 'copy'; t.drawImage(this.mask(id), b.x, b.y); t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(b.x, b.y, b.w, b.h); t.globalCompositeOperation = 'source-atop'; t.fillStyle = tile(t, 'flat'); t.fillRect(b.x, b.y, b.w, b.h); t.restore(); for (const c of [this.b, this.c]) c.drawImage(this.tmp, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); this.dirty = this.used = true; }
    /* The fields that are still (nearly) white, from the middle outwards. */
    blank() { const d = this.c.getImageData(0, 0, this.W, this.H).data, all = new Uint32Array(this.box.length), full = new Uint32Array(this.box.length); for (let y = 1; y < this.H; y += 3) for (let x = 1; x < this.W; x += 3) { const i = y * this.W + x, id = this.map[i]; if (id < all.length) { all[id]++; if (d[i * 4 + 3] > 60) full[id]++; } } const h = this.half || this.H, far = b => Math.hypot(b.x + b.w / 2 - this.W / 2, (b.y + b.h / 2) % h - h * .5); return this.box.map((b, id) => id).filter(id => this.box[id]?.n >= SLIVER && id && this.box[id] && all[id] && full[id] < all[id] * .3).sort((a, b) => far(this.box[a]) - far(this.box[b])); }
    settle() { for (const s of this.live) if (s.grow) this.tick(1e4); for (const s of [...this.live]) this.end(s); }
    undo() { this.settle(); const q = this.past.pop(); if (!q) return false; this.b.clearRect(q.x, q.y, q.cv.width, q.cv.height); this.b.drawImage(q.cv, q.x, q.y); this.used = q.used; this.all(); this.onDone?.(); return true; }
    clear() { this.settle(); if (!this.used) return false; this.keep(); this.b.clearRect(0, 0, this.W, this.H); this.used = false; this.all(); this.onDone?.(); return true; }
    load(img) { this.settle(); this.past = []; this.b.clearRect(0, 0, this.W, this.H); if (img) this.b.drawImage(img, 0, 0, this.W, this.H); this.used = !!img; this.all(); }
  }
  root.AirPaint = { Easel, SIZES, HUES, mix };
})(window);
