/* The coach: a drawn hand that shows what to do, and the brush in the air. It draws on a clear canvas over the whole window and knows nothing of the app.
   Sides are as in a looking glass: her right hand is on the right of the screen, with the thumb towards the middle. */
(function (root) {
  const INK = '#26282a', PAPER = '#f0efe9', RED = '#b5452f', GREY = '#c4c3b9', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const RAINBOW = ['#e2473b', '#f08a2c', '#f5cb3a', '#3f9e58', '#3f7fd6', '#7a55c7'];
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, soft = k => (k = clamp(k), k * k * k * (k * (k * 6 - 15) + 10));
  const LINE = 3, RIM = 4;                                          // css px, the same at every size

  /* ---------- the hand ---------- */
  /* A right hand, 200 units high with its cuff, wrist at 0,0, fingers up. Every finger is a chain of three bones: where it starts, how long they are, how thick it is at the root, the middle and the tip.
     A pose gives the three angles from straight up (minus = towards the thumb) and how long the finger looks (one that is bent towards us looks short). */
  const BONES = {
    thumb: { x: -19, y: -27, l: [32, 26, 18], r: [16, 14.5, 14] },
    index: { x: -29, y: -76, l: [25, 19, 13], r: [13.5, 12.6, 12.6] },
    middle: { x: -8, y: -83, l: [28, 20, 14], r: [13.5, 12.8, 12.6] },
    ring: { x: 14, y: -80, l: [25, 19, 13], r: [13.3, 12.4, 12.2] },
    pinky: { x: 34, y: -69, l: [18, 14, 12], r: [12, 11, 11] },
  };
  const NAMES = Object.keys(BONES), UP = ['pinky', 'ring', 'middle', 'index'];
  const POSES = {
    open:  { thumb: [-64, -50, -42, 1], index: [-18, -16, -13, 1], middle: [-4, -2, 0, 1], ring: [11, 11, 9, 1], pinky: [28, 26, 22, 1] },
    flat:  { thumb: [-60, -42, -26, 1], index: [-10, -7, -4, 1], middle: [-2, -1, 0, 1], ring: [7, 6, 4, 1], pinky: [18, 14, 9, 1] },
    ready: { thumb: [-90, -66, -48, 1.08], index: [-9, -24, -44, 1.1], middle: [-3, 2, 10, .84], ring: [9, 14, 22, .8], pinky: [23, 28, 35, .84] },
    pinch: { thumb: [-77, -36, -5, 1.15], index: [-20, -62, -112, 1.2], middle: [-4, 3, 14, .74], ring: [8, 17, 28, .7], pinky: [22, 31, 42, .76] },
  };
  const TIP = [-103, -99];                                          // just before the closed fingertips: this point is put on the place that is meant
  const blend = (a, b, k) => { const o = {}; for (const n of NAMES) o[n] = a[n].map((v, i) => mix(v, b[n][i], k)); return o; };
  /* a soft shape round a bent chain of four points: walk along it and step out to both sides */
  function limb(P, r0, r1, r2) {
    const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], C = [P[0]], N = 8, turn = (a, b, c) => { for (let i = C.length > 1 ? 1 : 0; i <= N; i++) { const t = i / N, s = 1 - t; C.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]); } };
    turn(m(P[0], P[1]), P[1], m(P[1], P[2])); turn(C[C.length - 1], P[2], P[3]);
    const L = [], R = [], E = C.length - 1; let dx = 0, dy = -1, a0;
    for (let i = 0; i <= E; i++) { const u = C[Math.max(0, i - 1)], v = C[Math.min(E, i + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; dx = (v[0] - u[0]) / d; dy = (v[1] - u[1]) / d; a0 ??= Math.atan2(dy, dx); const t = i / E, r = t < .5 ? mix(r0, r1, t * 2) : mix(r1, r2, t * 2 - 1); L.push([C[i][0] + dy * r, C[i][1] - dx * r]); R.push([C[i][0] - dy * r, C[i][1] + dx * r]); }
    const p = new Path2D(), e = C[E], a = Math.atan2(dy, dx); L.forEach((v, i) => i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1])); p.arc(e[0], e[1], r2, a - Math.PI / 2, a + Math.PI / 2); for (let i = E; i >= 0; i--) p.lineTo(R[i][0], R[i][1]); p.arc(P[0][0], P[0][1], r0, a0 + Math.PI / 2, a0 + Math.PI * 1.5); p.closePath();
    return { p, L, R, C, tip: e, a, r: r2 };
  }
  const finger = (n, q) => { const b = BONES[n], P = [[b.x, b.y]]; for (let i = 0; i < 3; i++) { const a = q[i] * RAD, l = b.l[i] * q[3]; P.push([P[i][0] + Math.sin(a) * l, P[i][1] - Math.cos(a) * l]); } return limb(P, ...b.r); };
  const nail = (c, f, lw) => { const r = f.r * .5; c.save(); c.translate(f.tip[0], f.tip[1]); c.rotate(f.a + Math.PI / 2); c.lineWidth = lw; c.strokeStyle = INK; c.beginPath(); c.moveTo(-r, -f.r * .55); c.quadraticCurveTo(-r, r * .45, 0, r * .5); c.quadraticCurveTo(r, r * .45, r, -f.r * .55); c.stroke(); c.restore(); };
  const along = (a, b, l) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (b[0] - a[0]) / d * l, b[1] + (b[1] - a[1]) / d * l]; };      // from a through b and l further
  const PALM = new Path2D('M-22,4 C-23,-6 -27,-18 -28,-40 C-28,-56 -34,-68 -39,-80 C-22,-96 24,-94 44,-74 C46,-62 44,-42 40,-27 C35,-14 24,-8 22,4Z');
  const sleeve = l => new Path2D(`M-27,4 L27,4 L32,${l} Q32,${l + 4} 28,${l + 5} Q0,${l + 11} -28,${l + 5} Q-32,${l + 4} -32,${l}Z`), SLEEVE = sleeve(58), LONG = sleeve(130), CUFF = new Path2D('M-27,-8 Q0,-14 27,-8 Q31,-7 31,-3 L32,9 Q32,13 28,14 Q0,20 -28,14 Q-32,13 -32,9 L-31,-3 Q-31,-7 -27,-8Z');

  function hand(c, x, y, o = {}) {
    const s = (o.size || 200) / 200, pose = o.pose || POSES.open, ink = Math.min(LINE, 1.3 + s * 2) / s, rim = RIM / s, at = o.anchor || TIP;
    c.save(); c.translate(x, y); c.scale(o.side === 'Left' ? -s : s, s); c.rotate((o.rot ?? -6) * RAD); c.translate(-at[0], -at[1]); c.lineJoin = c.lineCap = 'round';
    const F = {}, SL = o.long ? LONG : SLEEVE, st = (p, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); }, fl = (p, col) => { c.fillStyle = col; c.fill(p); }, arm = f => { c.save(); c.translate(0, 8); c.rotate((o.arm ?? -24) * RAD); f(); c.restore(); };
    for (const n of NAMES) F[n] = finger(n, pose[n]);
    // skin between the thumb and the finger, and a soft bend from the wrist into the thumb
    const T = F.thumb, web = new Path2D(), heel = new Path2D(), side = new Path2D();
    { const g = T.R[8], h = F.index.L[3], l = Math.hypot(g[0] - h[0], g[1] - h[1]) * .46; web.moveTo(...g); web.bezierCurveTo(...along(T.R[9], g, l), ...along(F.index.L[4], h, l), ...h); web.lineTo(-29, -76); web.lineTo(-10, -60); web.lineTo(-19, -27); web.closePath(); }
    { const e = T.L[8]; heel.moveTo(-22, 8); heel.bezierCurveTo(-23, -3, ...along(T.L[10], e, 13), ...e); heel.lineTo(-19, -27); heel.lineTo(0, 0); heel.closePath(); }
    { const r = F.pinky.R[7]; side.moveTo(...r); side.bezierCurveTo(...along(F.pinky.R[9], r, 12), 47, -45, 40, -27); side.lineTo(20, -40); side.lineTo(34, -69); side.closePath(); }
    const w = (ink + rim) * 2, body = [PALM, web, heel, side, ...UP.map(n => F[n].p)]; for (const p of [T.p, ...body]) st(p, w, PAPER); arm(() => { st(SL, w, PAPER); st(CUFF, w, PAPER); });
    arm(() => { st(SL, ink * 2, INK); fl(SL, RED); });
    // all but the thumb as one shape, then the thumb over it, then the palm once more so that the thumb grows out of it
    for (const p of body) st(p, ink * 2, INK); for (const p of body) fl(p, PAPER);
    st(T.p, ink * 2, INK); for (const p of [T.p, PALM, web, heel]) fl(p, PAPER);
    // the lines between the fingers, with soft ends
    c.lineWidth = ink; c.strokeStyle = INK; c.beginPath();
    for (const n of ['index', 'middle', 'ring']) { const { R, C, tip, a, r } = F[n], k = 1 + ink / 2 / r; for (let i = 0; i < R.length; i++) { const e = i ? i : 1, q = i ? 1 : n === 'ring' ? .35 : .85, x = mix(C[0][0] + (R[0][0] - C[0][0]) * k, C[e][0] + (R[e][0] - C[e][0]) * k, q), y = mix(C[0][1] + (R[0][1] - C[0][1]) * k, C[e][1] + (R[e][1] - C[e][1]) * k, q); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.arc(tip[0], tip[1], r * k, a + Math.PI / 2, a + .3, true); } c.stroke();
    if (s > .55) for (const n of NAMES) nail(c, F[n], ink * .6);
    arm(() => { st(CUFF, ink * 2, INK); fl(CUFF, PAPER); if (s > .55) { c.lineWidth = ink * .6; c.strokeStyle = INK; c.beginPath(); for (const x of [-16, 0, 16]) { c.moveTo(x, -2); c.lineTo(x * 1.03, 7); } c.stroke(); } });
    c.restore();
  }

  /* ---------- small drawings ---------- */
  const rainbow = v => v === 'rainbow';
  /* A pencil for flat shapes: first all white rims, then ink and fill. k is the scale it draws in, so that lines keep their width. */
  class Pencil {
    constructor(c, k = 1) { this.c = c; this.k = k; c.lineJoin = c.lineCap = 'round'; }
    rim(...ps) { const c = this.c; c.strokeStyle = PAPER; c.lineWidth = (LINE + RIM * 2) / this.k; for (const p of ps) c.stroke(p); return this; }
    fill(p, v, box = [-40, -40, 40, 40]) {                          // a rainbow is flat stripes, never a gradient
      const c = this.c; if (!rainbow(v)) { c.fillStyle = v; c.fill(p); return this; }
      c.save(); c.clip(p); const w = (box[2] - box[0]) / 6; RAINBOW.forEach((q, i) => { c.fillStyle = q; c.fillRect(box[0] + i * w - .3, box[1], w + .6, box[3] - box[1]); }); c.restore(); return this;
    }
    shape(p, v = PAPER, box, n = 1) { this.fill(p, v, box); return this.line(p, n); }
    line(p, n = 1, v = INK) { const c = this.c; c.strokeStyle = v; c.lineWidth = LINE * n / this.k; c.stroke(p); return this; }
  }
  const P2 = d => new Path2D(d), circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
  const HEART = P2('M0,30 C-12,18 -33,6 -33,-12 C-33,-30 -9,-35 0,-16 C9,-35 33,-30 33,-12 C33,6 12,18 0,30Z');
  const STAR = (() => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 18 : 33; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); return p; })();

  /* The tools, standing on their tip at 0,0. rim: the outlines that need white around them; draw(p, v, u): v is the colour, u the seconds that go by (for the spray). hold: where the fingers close, how thick the tool is there. */
  const light = v => { if (rainbow(v)) return v; const n = parseInt(v.slice(1), 16), f = i => Math.round(mix(n >> i & 255, 240, .45)); return `rgb(${f(16)},${f(8)},${f(0)})`; };
  const B = { hair: P2('M0,0 C-2,-5 -9.5,-10 -9.5,-19 C-9.5,-24 -7,-26 -7,-29 L7,-29 C7,-26 9.5,-24 9.5,-19 C9.5,-10 2,-5 0,0Z'), band: P2('M-7,-29 L7,-29 L6.5,-39 L-6.5,-39Z'), stick: P2('M-5.5,-39 L5.5,-39 C7.5,-52 5,-70 3,-84 Q0,-89 -3,-84 C-5,-70 -7.5,-52 -5.5,-39Z') };
  const W = { mop: P2('M0,0 C-3,-3 -14,-9 -14,-20 C-14,-27 -8,-29 -7,-33 L7,-33 C8,-29 14,-27 14,-20 C14,-9 3,-3 0,0Z'), band: P2('M-7,-33 L7,-33 L6,-42 L-6,-42Z'), stick: P2('M-5,-42 L5,-42 L4,-84 Q0,-89 -4,-84Z'), drop: P2('M-22,-22 C-17,-14 -16,-11 -16,-8.500 A6.500,6.500 0 0 1 -29,-8.500 C-29,-11 -27,-14 -22,-22Z') };
  const C = { tip: P2('M0,0 Q-2,0 -3,-3 L-9,-20 L9,-20 L3,-3 Q2,0 0,0Z'), body: P2('M-9,-20 L9,-20 L9,-78 Q9,-82 5,-82 L-5,-82 Q-9,-82 -9,-78Z'), wrap: P2('M-9,-30 L9,-30 L9,-72 L-9,-72Z') };
  const S = { can: P2('M-14,-34 L14,-34 L14,-80 Q14,-84 10,-84 L-10,-84 Q-14,-84 -14,-80Z'), neck: P2('M-14,-34 Q-13,-27 -6,-26 L6,-26 Q13,-27 14,-34Z'), nose: P2('M-5,-26 L5,-26 L5,-18 L-5,-18Z'), label: P2('M-14,-46 L14,-46 L14,-68 L-14,-68Z') };
  const F = { pail: P2('M-19,-46 L17,-34 L25,-68 Q8,-84 -17,-79Z'), lip: P2('M-19,-46 L17,-34 L18,-38 L-18,-50Z'), pour: P2('M0,0 C-7,-2 -9,-10 -8,-20 C-8,-32 -14,-38 -18,-46 L4,-39 C8,-30 8,-10 0,0Z') };
  const E = { block: P2('M-5,-1 Q0,2 5,-1 L15,-8 Q17,-10 17,-13 L17,-74 Q17,-78 13,-78 L-13,-78 Q-17,-78 -17,-74 L-17,-13 Q-17,-10 -15,-8Z'), sleeve: P2('M-17,-28 L17,-28 L17,-74 Q17,-78 13,-78 L-13,-78 Q-17,-78 -17,-74Z') };
  const K = { sheet: P2('M-21,-2 L8,-2 L21,-15 L21,-40 Q21,-44 17,-44 L-17,-44 Q-21,-44 -21,-40Z'), curl: P2('M8,-2 L9,-14 L21,-15Z') };
  const TOOLS = {
    brush: { hold: [36, 7], rim: [B.hair, B.band, B.stick], draw: (p, v) => p.shape(B.stick, PAPER).shape(B.band, GREY).shape(B.hair, v, [-9.5, -30, 9.5, 0]) },
    crayon: { hold: [30, 9], rim: [C.tip, C.body], draw: (p, v) => p.shape(C.body, v, [-9, -90, 9, 0]).shape(C.wrap, PAPER).line(P2('M-9,-36 L9,-36 M-9,-66 L9,-66'), .7).shape(C.tip, v, [-9, -30, 9, 0]) },
    water: { hold: [38, 7], rim: [W.mop, W.band, W.stick, W.drop], draw: (p, v) => p.shape(W.stick, PAPER).shape(W.band, GREY).shape(W.mop, light(v), [-14, -30, 14, 0]).shape(W.drop, light(v), [-29, -22, -16, 0], .8).line(P2('M-7,-24 Q-9,-19 -6,-14'), .7, PAPER) },
    spray: { hold: [52, 14], rim: [S.can, S.neck, S.nose], draw(p, v, u, on) {
      p.shape(S.can, v, [-14, -84, 14, -30]).shape(S.label, PAPER).shape(S.neck, GREY).shape(S.nose, PAPER); const c = p.c;
      for (let i = 0; i < 7; i++) { const f = ((on ? u * .9 : 0) + i / 7) % 1, a = ((i * 2.4) % 1 - .5) * 1.3, y = -15 + f * 15, x = a * (5 + f * 12), d = circle(x, y, 1.7); c.strokeStyle = PAPER; c.lineWidth = 3; c.stroke(d); c.fillStyle = rainbow(v) ? RAINBOW[i % 6] : v; c.fill(d); }
    } },
    heart: { hold: [24, 17], rim: [], stamp: HEART }, star: { hold: [24, 17], rim: [], stamp: STAR },
    fill: { hold: [58, 21], rim: [F.pail, F.pour], draw: (p, v) => p.shape(F.pour, v, [-18, -46, 8, 0]).shape(F.pail, PAPER).shape(F.lip, v, [-19, -50, 18, -34], .8) },
    eraser: { hold: [40, 17], rim: [E.block], draw: p => p.shape(E.block, '#dba9a4').shape(E.sleeve, PAPER).line(P2('M-17,-40 L17,-40'), .8) },
    sticker: { hold: [26, 21], rim: [K.sheet], draw(p, v) { p.shape(K.sheet, PAPER).shape(K.curl, GREY, 0, .8); const c = p.c; c.save(); c.translate(-2, -25); c.scale(.42, .42); p.k *= .42; p.shape(STAR, v, [-33, -33, 33, 33], .8); p.k /= .42; c.restore(); } },
  };

  /* ---------- the brush in the air ---------- */
  const LEAN = 40 * RAD, SMALL = .9;                                // how far the tool leans back, and its scale
  function drawPointer(c, q, u) {
    const flip = q.turn, on = q.press, tool = TOOLS[q.tool] || TOOLS.brush, v = q.tool === 'eraser' ? PAPER : q.color, btn = q.btn, p = new Pencil(c), full = clamp(1 - q.gap);
    c.save(); c.translate(q.x, q.y);
    // where the paint goes: a small ring that fills while the fingers close, then the size of the brush
    const r = mix(mix(8, Math.max(5, q.size), on), 7, btn), ring = circle(0, 0, r);
    if (q.ripple > 0 && q.ripple < 1 && btn < .5) { const w = circle(0, 0, r + 3 + soft(q.ripple) * 13), k = c.globalAlpha; c.globalAlpha = k * (1 - soft(q.ripple)); c.strokeStyle = PAPER; c.lineWidth = 5; c.stroke(w); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(w); c.globalAlpha = k; }
    c.strokeStyle = PAPER; c.lineWidth = mix(6.4, 4.6, on); c.stroke(ring); c.strokeStyle = INK; c.lineWidth = mix(2.4, 1.6, on); c.stroke(ring);
    { const f = r * soft(full * 1.05) * (1 - on) - 1; if (f > .6) p.fill(circle(0, 0, f), btn > .5 ? INK : v, [-r, -r, r, r]); }
    // thumb and finger come from behind the tool and close on it; the tool sinks on to the paper with them
    const lift = mix(12, 0, Math.max(on, full * .7)), [hy, hw] = tool.hold, y = mix(hy, mix(15, 54, q.ringK), btn), w = mix(hw, 1.5, btn), open = 20 * q.gap, k = (1 - btn) * q.fresh;
    c.scale(flip * SMALL, SMALL); c.rotate(LEAN - on * .1); c.translate(0, -lift); p.k = SMALL;
    const F = [-1, 1].map(d => { const t = d < 0 ? 8.6 : 7.8; return limb([[d * 5, -y - 49], [d * (w + 11 + open * .75), -y - 38], [d * (w + 11 + open * 1.05), -y - 13], [d * (w + t + 1 + open * .8), -y]], t + 1, t, t); });
    const t = -y - 58, h = new Path2D(); { const l = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * .5, [f, g] = F, i = f.L[9], j = g.R[9], m = l(i, j), n = l(f.R[5], [-13, t]); h.moveTo(-13, t); h.bezierCurveTo(-14, t + n * .6, ...along(f.R[7], f.R[5], n), ...f.R[5]); h.lineTo(...i); h.bezierCurveTo(...along(f.L[11], i, m), ...along(g.R[11], j, m), ...j); h.lineTo(...g.L[5]); h.bezierCurveTo(...along(g.L[7], g.L[5], n), 14, t + n * .6, 13, t); h.closePath(); }
    const cuff = P2(`M-14,${t} L14,${t} Q17,${t} 17,${t - 4} L17,${t - 9} Q17,${t - 13} 14,${t - 13} L-14,${t - 13} Q-17,${t - 13} -17,${t - 9} L-17,${t - 4} Q-17,${t} -14,${t}Z`), body = [h, F[0].p, F[1].p];
    const held = f => { if (k < .03) return; c.save(); const z = tool.stamp ? k * .78 : k; c.scale(k, k); if (tool.stamp) { c.translate(0, -28); c.scale(.78, .78); } p.k = SMALL * z; f(); c.restore(); p.k = SMALL; };
    p.rim(cuff, ...body); held(() => p.rim(...tool.stamp ? [tool.stamp] : tool.rim)); held(() => tool.stamp ? p.shape(tool.stamp, v, [-33, -33, 33, 33]) : tool.draw(p, v, u, on > .5));
    for (const f of body) p.line(f, 1.9); for (const f of body) p.fill(f, PAPER); p.shape(cuff, RED); nail(c, F[0], 1.7); nail(c, F[1], 1.7);
    c.restore();
    if (q.ringK > .02) { const R = 34, k = c.globalAlpha; c.save(); c.globalAlpha = k * q.ringK; c.translate(q.x, q.y); const a = circle(0, 0, R); c.strokeStyle = PAPER; c.lineWidth = 14; c.stroke(a); c.strokeStyle = GREY; c.lineWidth = 6; c.stroke(a); if (q.ring > 0) { c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(q.ring)); c.lineCap = 'round'; c.strokeStyle = RED; c.lineWidth = 6; c.stroke(); } c.restore(); }
  }

  /* ---------- the child in the hints, the same red jumper as the hand ---------- */
  const KID = {
    hair: P2('M-43,-2 C-50,-62 50,-62 43,-2 C45,14 47,30 42,40 C34,48 -34,48 -42,40 C-47,30 -45,14 -43,-2Z'), knot: P2('M-13,-44 C-24,-72 24,-72 13,-44Z'), tie: P2('M-13,-46 Q0,-40 13,-46 L12,-39 Q0,-34 -12,-39Z'),
    face: P2('M-34,2 C-36,-34 36,-34 34,2 C34,26 17,37 0,37 C-17,37 -34,26 -34,2Z'), fringe: P2('M-37,2 C-40,-42 40,-42 37,2 C32,-10 25,-17 15,-20 C6,-10 -14,-4 -30,-7 C-34,-6 -36,-2 -37,2Z'),
    top: P2('M-42,84 C-44,60 -30,46 0,44 C30,46 44,60 42,84Z'), neck: P2('M-9,30 L9,30 L10,48 Q0,55 -10,48Z'),
    side: { hair: P2('M-20,-68 C6,-96 46,-78 42,-40 C41,-26 44,-18 36,-14 C22,-10 8,-14 4,-24Z'), knot: P2('M14,-80 C14,-104 46,-98 36,-72Z'), face: P2('M-26,-46 C-28,-66 -14,-78 4,-76 C24,-74 32,-56 28,-40 C24,-24 6,-18 -10,-20 C-20,-22 -25,-28 -25,-35 Q-32,-38 -31,-41 Q-30,-43 -26,-46Z'), fringe: P2('M-27,-52 C-28,-80 10,-88 26,-70 C36,-58 34,-40 24,-34 C20,-44 14,-52 6,-60 C-4,-54 -16,-50 -27,-52Z'), top: P2('M-12,-16 C-22,6 -26,24 -28,42 Q0,50 28,42 C24,20 20,0 12,-16Z') },
  };
  function face(c, x, y, s, smile = 0, body = true) {
    c.save(); c.translate(x, y); c.scale(s, s); const p = new Pencil(c, s); p.rim(KID.hair, KID.knot, ...body ? [KID.top] : []); if (body) p.shape(KID.neck).shape(KID.top, RED);
    p.shape(KID.knot, INK).shape(KID.hair, INK); if (body) { c.save(); c.beginPath(); c.rect(-20, 20, 40, 60); c.clip(); p.shape(KID.neck); c.restore(); p.shape(KID.top, RED); } p.shape(KID.face).shape(KID.tie, RED, 0, .6).fill(KID.fringe, INK);
    p.line(P2('M-22,-34 Q-10,-42 4,-42'), .8, PAPER).fill(circle(-13, 5, 3.8), INK).fill(circle(13, 5, 3.8), INK).line(P2(`M${-7 - smile * 3},${19 - smile * 1.5} Q0,${23 + smile * 8} ${7 + smile * 3},${19 - smile * 1.5}`), .9); c.restore();
  }

  /* ---------- the hints ---------- */
  /* Every hint draws one moment u (seconds) of its loop. Those that do not end as they began have a time (out) in which the whole of it fades, so that no loop jumps. */
  const seg = (u, a, b) => soft((u - a) / (b - a)), pop = (u, a, b, c, d) => seg(u, a, b) * (1 - seg(u, c, d));
  const seen = (N, u) => N.out ? seg(u, 0, .4) * (1 - seg(u, ...N.out)) : 1;
  const grip = k => k < 0 ? blend(POSES.ready, POSES.open, -k) : blend(POSES.ready, POSES.pinch, k);
  const hold = (c, o, x, y, k, more) => hand(c, x, y, { size: o.size, side: o.side, pose: grip(k), rot: mix(-1, -7, clamp(k)), ...more });
  const dir = o => o.side === 'Left' ? -1 : 1;
  /* the place where the paint comes: the same ring as at the brush in the air, empty while the fingers are open */
  const place = (c, o, x, y, k, v = o.color, r = mix(.045, .07, Math.min(1, k)) * o.size) => { const p = new Pencil(c), q = circle(x, y, r); p.rim(q).shape(q); if (k > .03) p.fill(circle(x, y, (r - 1) * Math.min(1, k)), v, [x - r, y - r, x + r, y + r]).line(q); };
  const ticks = (c, o, x, y, k) => { if (k < .02) return; const p = new Path2D(), f = dir(o), g = c.globalAlpha; for (const a of [150, 188, 226]) { const s = Math.sin(a * RAD), q = Math.cos(a * RAD) * f; p.moveTo(x + q * o.size * .125, y + s * o.size * .125); p.lineTo(x + q * o.size * (.125 + .055 * k), y + s * o.size * (.125 + .055 * k)); } c.globalAlpha = g * k; new Pencil(c).rim(p).line(p); c.globalAlpha = g; };
  /* box: all that a loop can touch, so that only this is wiped */
  const near = (o, x = o.x, y = o.y, z = o.size) => { const f = dir(o), a = x - f * .3 * z, b = x + f * 1.15 * z; return [Math.min(a, b), y - .68 * z, Math.max(a, b), y + 1.02 * z]; };
  const round = (x, y, r, q = r) => [x - r, y - q, x + r, y + q], join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  const goal = o => o.do === 'paint' ? [o.tx ?? o.x + dir(o) * o.size * .9, o.ty ?? o.y] : [o.tx ?? o.x + dir(o) * o.size * .75, o.ty ?? o.y + o.size * .35];
  const HINTS = {
    pinch: { len: 3.6, box: o => near(o), draw(c, u, o) {
      const k = pop(u, .7, 1.4, 2.2, 2.9), wet = seg(u, 1.15, 1.7) * (1 - seg(u, 3, 3.5));
      hold(c, o, o.x, o.y, k); place(c, o, o.x, o.y, wet); ticks(c, o, o.x, o.y, pop(u, 1.35, 1.6, 1.9, 2.3));
    } },
    paint: { len: 4.6, out: [4.1, 4.5], box(o) { const [x, y] = goal(o), b = join(near(o), near(o, x, y)), m = o.size * .14; return [b[0] - m, b[1] - m, b[2] + m, b[3] + m]; }, draw(c, u, o) {
      const { x, y } = o, [tx, ty] = goal(o), d = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / d, ny = (tx - x) / d, a = Math.min(d * .11, o.size * .11);
      const at = t => { const w = Math.sin(t * TAU * 1.5) * a * Math.sin(Math.PI * clamp(t * 1.02)); return [mix(x, tx, t) + nx * w, mix(y, ty, t) + ny * w]; };
      const go = seg(u, 1.15, 2.95), k = pop(u, .5, 1.05, 3.05, 3.55), wet = pop(u, .85, 1.15, 3.15, 3.6), [hx, hy] = at(go), w = o.size * .105;
      if (u > .9) { const p = new Path2D(); p.moveTo(x, y); const n = Math.max(1, Math.round(44 * go)); for (let i = 1; i <= n; i++) p.lineTo(...at(go * i / n)); c.lineCap = c.lineJoin = 'round'; const q = seg(u, .9, 1.15); c.strokeStyle = PAPER; c.lineWidth = (w + RIM * 2) * q; c.stroke(p); c.lineWidth = w * q;
        if (!rainbow(o.color)) { c.strokeStyle = o.color; c.stroke(p); } else for (let j = 0; j < 6; j++) { if (go * 6 < j) break; const e = new Path2D(), m = Math.min(go, (j + 1) / 6); e.moveTo(...at(j / 6)); for (let i = 1; i <= 9; i++) e.lineTo(...at(mix(j / 6, m, i / 9))); c.lineCap = j ? 'butt' : 'round'; c.strokeStyle = RAINBOW[j]; c.stroke(e); } }
      hold(c, o, hx, hy, k); place(c, o, hx, hy, wet);
    } },
    pick: { len: 4.4, out: [4, 4.4], box: o => join(join(near(o), near(o, ...goal(o))), round(o.x, o.y, (o.r || 50) + 24)), draw(c, u, o) {
      const { x, y } = o, [tx, ty] = goal(o), m = seg(u, .4, 1.35) * (1 - seg(u, 2.75, 3.65)), k = pop(u, 1.4, 1.95, 2.3, 2.8), wet = seg(u, 1.75, 2.2), hx = mix(tx, x, m), hy = mix(ty, y, m) - Math.sin(Math.PI * m) * o.size * .06;
      const r = (o.r || 50) * 1.18 - 3 * k, q = circle(x, y, r), g = c.globalAlpha; c.globalAlpha = g * seg(u, .7, 1.2) * (1 - seg(u, 3, 3.5)); new Pencil(c).rim(q).line(q, 1.4); c.globalAlpha = g;
      hold(c, o, hx, hy, k); place(c, o, hx, hy, wet);
    } },
    fill: { len: 4, out: [3.5, 3.95], box: o => join(near(o), round(o.x, o.y, o.size * .66)), draw(c, u, o) {
      const k = pop(u, .5, 1.1, 1.6, 2.2), f = seg(u, 1.15, 2.6), R = o.size * .56 * f, g = c.globalAlpha;
      if (f > 0) { const p = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = R * (1 + .045 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 5)); p[i ? 'lineTo' : 'moveTo'](o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); } p.closePath(); c.strokeStyle = PAPER; c.lineWidth = RIM * 2; c.stroke(p); c.globalAlpha = g * .9; new Pencil(c).fill(p, o.color, [o.x - R * 1.1, o.y - R * 1.1, o.x + R * 1.1, o.y + R * 1.1]); c.globalAlpha = g; }
      hold(c, o, o.x, o.y, k); place(c, o, o.x, o.y, seg(u, .9, 1.2)); ticks(c, o, o.x, o.y, pop(u, 1, 1.2, 1.4, 1.7));
    } },
    self: { len: 4.4, box: o => join(round(o.x, o.y, o.size * .68, o.size * .8), near(o, o.x + dir(o) * o.size * .5, o.y + o.size * .34, o.size * .74)), draw(c, u, o) {
      const f = dir(o), s = o.size / 140, cx = o.x + f * 23 * s, cy = o.y + 23.5 * s, m = seg(u, .3, 1.3) * (1 - seg(u, 2.6, 3.4)), k = pop(u, 1.3, 1.8, 2.15, 2.6), got = seg(u, 1.95, 2.45), g = c.globalAlpha, hx = cx + (1 - m) * f * o.size * .34, hy = cy + (1 - m) * o.size * .22;
      face(c, o.x, o.y, s, pop(u, 1.8, 2.5, 3.8, 4.35)); if (got > .02) { c.save(); c.translate(cx, cy); c.rotate(f * .12); const z = s * .34 * got; c.scale(z, z); c.globalAlpha = g * (1 - seg(u, 3.8, 4.3)); new Pencil(c, z).shape(HEART, o.color, [-33, -33, 33, 33]); c.restore(); }
      hold(c, { ...o, size: o.size * .72 }, hx, hy, k); const ring = u < 3 ? 1 - seg(u, 2.05, 2.3) : seg(u, 3.7, 4.3); if (ring > .02) { c.globalAlpha = g * ring; place(c, { ...o, size: o.size * .72 }, hx, hy, u < 3 ? seg(u, 1.45, 1.8) : 0); c.globalAlpha = g; }
    } },
    place: { len: 4.2, out: [3.7, 4.15], box: o => join(join(near(o), near(o, o.x + dir(o) * o.size * .56, o.y - o.size * .3)), near(o, o.x + dir(o) * o.size * .3, o.y + o.size * .15)), draw(c, u, o) {
      const f = dir(o), r = o.size * .17, m = seg(u, .6, 1.7), away = seg(u, 2.35, 3), k = 1 - seg(u, 1.9, 2.4), x = o.x + (1 - m) * f * o.size * .5, y = o.y - (1 - m) * o.size * .28, z = r / 33 * mix(1.08, 1, seg(u, 1.6, 2.1));
      c.save(); c.translate(x, y); c.rotate((1 - m) * f * .25); c.scale(z, z); new Pencil(c, z).rim(STAR).shape(STAR, o.color, [-33, -33, 33, 33]); c.restore();
      hold(c, o, x + f * (r * .3 + away * o.size * .2), y + r * .1 + away * o.size * .12, k);
    } },
    raise: { len: 4.6, box: o => [o.x - o.size * 1.15, o.y - o.size * .62, o.x + o.size * 1.15, o.y + o.size * 1.75], draw(c, u, o) {
      const f = dir(o), s = o.size / 200, m = pop(u, .4, 1.6, 3.4, 4.4), see = pop(u, 1.4, 1.9, 3.3, 3.8), sway = Math.sin((u - 1.6) * 2.4) * 4 * m; c.save(); c.translate(o.x - f * 52 * s, o.y); c.scale(s, s); const p = new Pencil(c, s);
      const lid = P2('M-96,-88 Q-96,-98 -86,-98 L86,-98 Q96,-98 96,-88 L96,44 L-96,44Z'), glass = P2('M-86,-78 L86,-78 L86,34 L-86,34Z'), base = P2('M-96,44 L96,44 L112,64 Q113,70 106,70 L-106,70 Q-113,70 -112,64Z');
      p.rim(lid, base).shape(base, GREY).line(P2('M-22,55 L22,55'), 1).shape(lid, INK).shape(glass); c.save(); c.clip(glass); face(c, -f * 34, -4, .82, see); if (m > .05) hand(c, f * 26, mix(74, -2, m), { size: 66, side: o.side, pose: POSES.open, anchor: [0, -50], rot: sway * .6, arm: -4 }); c.restore(); p.line(glass, .8);
      p.fill(circle(0, -88, 5), PAPER); if (see > .02) p.fill(circle(0, -88, 5 * see), RED); c.restore();
      hand(c, o.x + f * o.size * .5, o.y + mix(.66, .2, m) * o.size, { size: o.size * .86, side: o.side, pose: blend(POSES.flat, POSES.open, m), anchor: [0, -50], rot: sway, arm: -5 - sway, long: true });
    } },
    back: { len: 4.2, out: [3.75, 4.15], box: o => round(o.x, o.y, o.size * .86, o.size * .62), draw: (c, u, o) => step(c, u, o, 1) }, closer: { len: 4.2, out: [3.75, 4.15], box: o => round(o.x, o.y, o.size * .86, o.size * .62), draw: (c, u, o) => step(c, u, o, -1) },
  };
  /* from the side: a laptop with its camera, and the child who takes two small steps */
  function step(c, u, o, way) {
    const s = o.size / 200, m = seg(u, .7, 2.5), g = way > 0 ? mix(-38, 72, m) : mix(112, 34, m), walk = Math.sin(m * TAU * 1.5) * Math.min(1, m * 8, (1 - m) * 8), p = new Pencil(c, s); c.save(); c.translate(o.x, o.y); c.scale(s, s);
    const card = P2('M-160,-96 Q-160,-112 -144,-112 L144,-112 Q160,-112 160,-96 L160,96 Q160,112 144,112 L-144,112 Q-160,112 -160,96Z'); p.rim(card).shape(card).line(P2('M-146,84 L146,84'), .8);
    p.shape(P2('M-160,26 L-78,26 Q-74,26 -74,30 L-74,33 Q-74,37 -78,37 L-160,37Z'), GREY).line(P2('M-86,37 L-86,84')).shape(P2('M-138,18 L-90,20 Q-86,20 -86,23 L-86,26 L-138,26Z'), PAPER).shape(P2('M-136,22 L-153,-33 Q-154,-39 -149,-40 L-146,-41 L-128,20 Q-128,24 -132,24Z'), INK); const see = seg(u, 2.4, 2.9); p.shape(circle(-144, -32, 6.5), PAPER, 0, .9); if (see > 0) p.fill(circle(-144, -32, 5 * see), RED);
    c.save(); c.setLineDash([1, 9]); p.line(P2('M-128,-38 L146,-104 M-128,-26 L146,78'), .8, '#8d8c84'); c.restore();
    const ar = way > 0 ? P2('M-10,98 L46,98 M36,91 L46,98 L36,105') : P2('M46,98 L-10,98 M0,91 L-10,98 L0,105'); c.save(); c.globalAlpha *= pop(u, .3, .8, 2.6, 3.1); p.line(ar, 1.5, RED); c.restore();
    c.translate(g, 84); c.scale(.88, .88); c.translate(0, -78 - Math.abs(walk) * 3); const leg = a => { c.save(); c.translate(0, 40); c.rotate(a); p.line(P2('M0,0 L0,32'), 3.6).line(P2('M0,0 L0,32'), 1.7, PAPER); p.shape(P2('M7,30 L7,38 L-13,38 Q-14,30 -5,30Z'), INK); c.restore(); }; leg(walk * .38); leg(-walk * .38);
    const K = KID.side; p.shape(K.knot, INK).shape(K.hair, INK).shape(K.top, RED).shape(K.face).fill(K.fringe, INK).fill(circle(-15, -44, 3.6), INK).line(P2(`M-19,-31 Q-13,${-29 + see * 4} -8,${-32 - see}`), .9);
    c.save(); c.translate(2, -2); c.rotate(walk * .4); p.line(P2('M0,0 Q4,14 -2,26'), 5.4).line(P2('M0,0 Q4,14 -2,24'), 3.4, RED); p.shape(circle(-3, 29, 6)); c.restore(); c.restore();
  }

  /* ---------- the overlay ---------- */
  const wash = (c, b, k) => { if (k > .995) return; c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1 - clamp(k); c.fillStyle = '#000'; c.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); c.restore(); };      // makes all that is drawn in the box fainter, as one thing
  const touch = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const sideOf = (o, w) => o.side || (o.to && (o.do === 'paint' || o.do === 'pick') ? (o.to[0] < o.at[0] ? 'Left' : 'Right') : o.do !== 'raise' && o.at[0] > w / 2 && o.at[0] + o.size > w ? 'Left' : 'Right');
  const PTR = 128;                                                  // half the width of what a pointer can touch

  class AirCoach {
    constructor(canvas) { this.cv = canvas; this.c = canvas.getContext('2d'); canvas.style.pointerEvents = 'none'; canvas.setAttribute('aria-hidden', 'true'); this.w = this.h = 0; this.dpr = 1; this.list = new Map(); this.hint = null; this.next = null; this.drawn = []; }
    size(w, h, dpr = 1) { if (w === this.w && h === this.h && dpr === this.dpr) return; this.w = w; this.h = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.drawn = []; }
    get busy() { return this.list.size > 0 || !!this.hint || !!this.next || this.drawn.length > 0; }

    pointer(id, o) {
      let q = this.list.get(id); if (!o) { if (q) q.gone = true; return; }
      if (!q) this.list.set(id, q = { gap: clamp(o.gap ?? 1), press: 0, btn: o.over ? 1 : 0, ripple: 0, ringK: 0, ring: 0, alpha: 0, fresh: 1, size: o.size || 12, turn: o.side === 'Left' ? -1 : 1, side: o.side, odd: 0, down: false });
      if (o.down && !q.down && !o.over) q.ripple = .001; if (q.tool && o.tool !== q.tool) q.fresh = .7;
      q.to = o; q.gone = false; q.x = o.x; q.y = o.y; q.down = !!o.down; q.tool = o.tool || 'brush'; q.color = o.color || '#e2473b';      // the place is never late, only the looks are soft
    }
    show(o) {
      const n = { ...o, at: o.at || [this.w / 2, this.h / 2], size: o.size || 200, color: o.color || '#e2473b' }; if (!HINTS[n.do]) return;
      const h = this.hint; if (h && h.o.do === n.do) { h.o = n; h.out = false; this.next = null; } else if (h) { h.out = true; this.next = n; } else this.next = n;      // the same hint again only moves; another one waits until this one is gone
    }
    hide() { this.next = null; if (this.hint) this.hint.out = true; }

    tick(t, dt) {
      dt = clamp(dt ?? t - (this.last ?? t), 0, 100); this.last = t; const { c, dpr } = this, near = q => 1 - Math.exp(-dt / q);
      c.setTransform(1, 0, 0, 1, 0, 0); for (const b of this.drawn) c.clearRect(b[0] * dpr, b[1] * dpr, (b[2] - b[0]) * dpr, (b[3] - b[1]) * dpr);
      const box = []; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
      if (!this.hint && this.next) { const o = this.next; this.next = null; this.hint = { o, t0: t, a: 0, x: o.at[0], y: o.at[1], tx: o.to?.[0], ty: o.to?.[1], size: o.size }; }
      const h = this.hint; let draw = () => {}, clear = 1; if (h) {
        h.a = clamp(h.a + (h.out ? -dt : dt) / 400); if (h.out && !h.a) this.hint = null; else {
          const o = h.o, k = near(160), N = HINTS[o.do], u = (t - h.t0) / 1000 % N.len; h.x += (o.at[0] - h.x) * k; h.y += (o.at[1] - h.y) * k; h.size += (o.size - h.size) * k;
          if (o.to) { h.tx ??= o.to[0]; h.ty ??= o.to[1]; h.tx += (o.to[0] - h.tx) * k; h.ty += (o.to[1] - h.ty) * k; } else h.tx = h.ty = undefined;
          const p = { do: o.do, x: h.x, y: h.y, tx: h.tx, ty: h.ty, size: h.size, color: o.color, r: o.r, side: sideOf(o, this.w) }, b = N.box(p); clear = seen(N, u) * soft(h.a); draw = () => { if (clear > .004) N.draw(c, u, p); wash(c, b, clear); box.push(b); };
        }
      }
      const faint = [], full = []; for (const [id, q] of this.list) {
        const o = q.to, on = q.down && !o.over; q.gap += ((q.down ? 0 : clamp(o.gap ?? 1, .06)) - q.gap) * near(50); q.press += (on - q.press) * near(65); q.btn += (!!o.over - q.btn) * near(80); q.fresh += (1 - q.fresh) * near(90); q.size += ((o.size || 12) - q.size) * near(90);
        if (q.ripple) q.ripple = q.ripple >= 1 ? 0 : q.ripple + dt / 600; const r = o.ring ?? null; if (r !== null) q.ring = r; q.ringK += ((r !== null) - q.ringK) * near(90);
        if (o.side && o.side !== q.side) { if ((q.odd += dt) > 200) { q.side = o.side; q.odd = 0; } } else q.odd = 0; q.turn += ((q.side === 'Left' ? -1 : 1) - q.turn) * near(80);      // turns over like a piece of paper, and only when the tracker means it
        q.alpha += ((q.gone ? 0 : o.faint ? .45 : 1) - q.alpha) * near(q.gone ? 110 : 90); if (q.gone && q.alpha < .02) this.list.delete(id); else (q.alpha > .985 ? full : faint).push(q);
      }
      // a see-through one is drawn whole and then washed out, which only works where nothing else lies; else it gets a sheet of its own
      const soften = () => { for (const q of faint) {
        const R = Math.max(PTR, q.size + 24), b = round(q.x, q.y, R); if (!box.some(a => touch(a, b))) { drawPointer(c, q, t / 1000); wash(c, b, q.alpha); }
        else { const n = Math.ceil(R * 2 * dpr), s = this.sheet ||= document.createElement('canvas'); if (s.width < n) s.width = s.height = n; const e = s.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, n, n); e.setTransform(dpr, 0, 0, dpr, (R - q.x) * dpr, (R - q.y) * dpr); drawPointer(e, q, t / 1000); c.globalAlpha = q.alpha; c.drawImage(s, 0, 0, n, n, q.x - R, q.y - R, n / dpr, n / dpr); c.globalAlpha = 1; }
        box.push(b);
      } };
      if (clear > .995) { soften(); draw(); } else { draw(); soften(); }
      for (const q of full) { drawPointer(c, q, t / 1000); box.push(round(q.x, q.y, Math.max(PTR, q.size + 24))); }
      // boxes that touch become one, on whole pixels and inside the window: these are wiped next time and copied for the video
      const all = []; for (let b of box) { b = [Math.floor(Math.max(0, b[0] - 1) * dpr) / dpr, Math.floor(Math.max(0, b[1] - 1) * dpr) / dpr, Math.ceil(Math.min(this.w, b[2] + 1) * dpr) / dpr, Math.ceil(Math.min(this.h, b[3] + 1) * dpr) / dpr]; if (b[2] <= b[0] || b[3] <= b[1]) continue; for (let i = all.length; i--;) { const a = all[i]; if (touch(a, b)) { b = join(a, b); all.splice(i, 1); i = all.length; } } all.push(b); }
      this.drawn = all;
    }
    paint(ctx, scale = 1) { const d = this.dpr; for (const b of this.drawn) { const w = b[2] - b[0], h = b[3] - b[1]; ctx.drawImage(this.cv, b[0] * d, b[1] * d, w * d, h * d, b[0] * scale, b[1] * scale, w * scale, h * scale); } }

    /* one moment of a loop as a small picture, 220 x 160 */
    static card(cv, what, t, more = {}) {
      const d = CARDS[what] || CARDS.pinch, N = HINTS[CARDS[what] ? what : 'pinch'], c = cv.getContext('2d'), k = Math.min(cv.width / 220, cv.height / 160); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, (cv.width - 220 * k) / 2, (cv.height - 160 * k) / 2);
      const u = t / 1000 % N.len, o = { do: what, side: 'Right', color: '#3f7fd6', ...d, ...more }; N.draw(c, u, o); wash(c, [-400, -400, 800, 800], seen(N, u));
      if (d.pots) { c.save(); c.globalCompositeOperation = 'destination-over'; const p = new Pencil(c); d.pots.forEach(([x, y, v]) => { const q = circle(x, y, d.r - 1.5); p.line(q).fill(q, v === 'color' ? o.color : v, [x - d.r, y - d.r, x + d.r, y + d.r]); }); c.restore(); }
    }
  }
  const CARDS = {
    raise: { x: 100, y: 78, size: 112 }, pinch: { x: 66, y: 66, size: 106 }, paint: { x: 24, y: 72, tx: 110, ty: 60, size: 92 },
    pick: { x: 38, y: 80, tx: 104, ty: 92, size: 92, r: 21, pots: [[38, 24, '#e2473b'], [38, 80, 'color'], [38, 136, '#f5cb3a']] },
    self: { x: 82, y: 78, size: 118 }, fill: { x: 62, y: 68, size: 100 }, place: { x: 48, y: 78, size: 100 }, back: { x: 110, y: 80, size: 128 }, closer: { x: 110, y: 80, size: 128 },
  };
  AirCoach.kit = { hand, POSES, blend, drawPointer, TOOLS, HINTS, face };
  root.AirCoach = AirCoach;
})(window);
