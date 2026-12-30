/* Dreamland: places that can not exist, calm and full of wonder. Scenes only, all original. The child sits rather small in the middle, so the world around her is large:
   something big close by, cut by the edge, and small things far away. Lines are thicker in front and thinner far off. */
(function () {
  const { TAU, HEART, DROP, poly, star, starAt } = AirArt.kit;

  /* ---------- the hand that draws ---------- */
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), f1 = v => +v.toFixed(1), mix = (a, b, t) => a + (b - a) * t;
  /* A soft line through points. A point with a third number is a corner. */
  function curves(pts, open) {
    const n = pts.length, P = i => open ? pts[Math.max(0, Math.min(n - 1, i))] : pts[(i + n) % n], out = [];
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), l = len(b, c) * .37, go = (u, v) => { const q = len(u, v) || 1; return [(v[0] - u[0]) / q * l, (v[1] - u[1]) / q * l]; };
      const s = b[2] ? go(b, c) : go(a, c), t = c[2] ? go(b, c) : go(b, e); out.push([b, [b[0] + s[0], b[1] + s[1]], [c[0] - t[0], c[1] - t[1]], c]);
    }
    return out;
  }
  const soft = (pts, open) => `M${pts[0][0]},${pts[0][1]}` + curves(pts, open).map(q => 'C' + q.slice(1).map(v => f1(v[0]) + ',' + f1(v[1])).join(' ')).join('') + (open ? '' : 'Z');
  const even = half => soft([...half, ...half.filter(q => q[0]).map(q => [-q[0], q[1], q[2]]).reverse()]);        // the right half is given, from the top to the bottom
  /* A trunk, a river, a rope: a line with a width that changes. */
  function limb(pts, w, o = {}) {
    const mid = []; curves(pts, true).forEach(([a, b, c, d], i) => { for (let k = i ? 1 : 0; k <= 14; k++) { const t = k / 14, u = 1 - t; mid.push([0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j])); } });
    const n = mid.length - 1, W = Array.isArray(w) ? w : [w, w], wide = t => { const q = t * (W.length - 1), i = Math.min(W.length - 2, Math.floor(q)); return mix(W[i], W[i + 1], q - i) / 2; };
    const side = (i, s) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], l = len(a, b) || 1, h = wide(i / n) * s; return [mid[i][0] - (b[1] - a[1]) / l * h, mid[i][1] + (b[0] - a[0]) / l * h]; };
    const cap = i => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]), h = wide(i / n), r = []; for (let k = 1; k < 9; k++) { const q = g + Math.PI / 2 - k / 9 * Math.PI; r.push([mid[i][0] + Math.cos(q) * h, mid[i][1] + Math.sin(q) * h]); } return r; };
    const ids = mid.map((_, i) => i), d = [...ids.map(i => side(i, 1)), ...(o.flat ? [] : cap(n)), ...ids.reverse().map(i => side(i, -1))];
    return { d: poly(d), open: poly(d).slice(0, -1), at: t => mid[Math.round(t * n)], edge: (s, a = 0, b = 1) => 'M' + mid.map((_, i) => side(i, s)).slice(Math.round(a * n), Math.round(b * n) + 1).map(q => q.map(f1)).join('L') };
  }
  const arm = (p, pts, w, n = 1) => { const t = limb(pts, w); p.white(t.d); p.line(t.open, n); return t; };       // no line where it grows out of a body
  const disc = (x, y, a, b = a) => `M${x - a},${y} a${a},${b} 0 1 1 ${2 * a},0 a${a},${b} 0 1 1 ${-2 * a},0Z`;
  /* Shapes that grow together: one outline around all of them. */
  const merge = (p, list, n = 1) => { const c = p.c, q = list.map(d => p.path(d)); p.lw(n * 2); c.strokeStyle = '#000'; for (const d of q) c.stroke(d); c.fillStyle = '#fff'; for (const d of q) c.fill(d); };
  const puff = (p, list, n = 1) => merge(p, list.map(q => disc(...q)), n);
  const cloud = (p, x, y, s, n = .85, turn) => p.at(x, y, s, 0, () => merge(p, [disc(-78, 0, 40), disc(-24, -28, 54), disc(46, -14, 46), disc(92, 8, 30), 'M-78,2 L96,2 L96,38 L-78,38Z', disc(-78, 6, 34), disc(94, 10, 28)], n), turn);
  const clip = (p, d, f) => { p.c.save(); p.c.clip(p.path(d)); f(); p.c.restore(); };

  /* ---------- faces: eyes are ink, so that no tiny fields arise ---------- */
  const bead = (p, x, y, s = 1) => { p.dot(x, y, 15 * s, 19 * s); p.shine(x - 4.5 * s, y - 7 * s, 5.4 * s, 6.4 * s); p.shine(x + 5 * s, y + 7 * s, 2.7 * s); };
  const nap = (p, x, y, w = 20, n = 1.1) => p.line(`M${x - w},${y - w * .2} Q${x},${y + w * .8} ${x + w},${y - w * .2}`, n);
  const mouth = (p, x, y, w = 18, n = 1) => p.line(`M${x - w},${y} Q${x - w * .5},${y + w * .8} ${x},${y} Q${x + w * .5},${y + w * .8} ${x + w},${y}`, n);
  const smile = (p, x, y, w = 18, n = 1) => p.line(`M${x - w},${y} Q${x},${y + w * .9} ${x + w},${y}`, n);
  const nose = (p, x, y, s = 1) => p.ink(`M${x - 17 * s},${y - 6 * s} Q${x},${y - 15 * s} ${x + 17 * s},${y - 6 * s} Q${x + 15 * s},${y + 7 * s} ${x},${y + 11 * s} Q${x - 15 * s},${y + 7 * s} ${x - 17 * s},${y - 6 * s}Z`);
  const cheek = (p, x, y, a = 26, b = 17) => p.oval(x, y, a, b, .65);

  /* ---------- who and what comes back ---------- */
  /* a mouse, about 200 high, its feet at 0,96. o: eyes, hat(p), hold(p), arms */
  const mouse = (p, x, y, s, o = {}, turn) => p.at(x, y, s, o.lean || 0, () => {
    o.behind?.(p); if (o.tail !== false) p.tube('M30,78 C74,92 92,60 78,30', 12); p.shape(even([[0, 0], [30, 12], [46, 60], [38, 92], [0, 96]])); p.both(() => { p.oval(46, -72, 33, 33); p.line('M36,-60 A16,16 0 0 1 60,-84', .7); });
    p.shape(even([[0, -80], [44, -66], [58, -26], [36, 8], [0, 22]])); if (o.eyes) o.eyes(p); else { bead(p, -24, -28, .62); bead(p, 24, -28, .62); } p.dot(0, -4, 9, 7); smile(p, 0, 4, 9, .85); o.hat?.(p); o.hold?.(p);
  }, turn);
  const nightcap = (p, x, y, s, r, n = 1) => p.at(x, y, s, r, () => { p.shape(soft([[-50, 4, 1], [-50, -44], [-16, -88], [38, -90], [88, -52], [112, 10, 1], [82, -14], [58, -18], [48, 4, 1]]), n); p.line('M-46,-46 Q-2,-52 30,-26 M-14,-86 Q36,-76 62,-32', n * .8); p.shape('M-56,-10 C-20,4 24,4 58,-10 L60,16 C24,28 -22,28 -58,16Z', n); p.oval(114, 24, 19, 19, n); });
  const glyph = (p, l, x, y, h, r = 0, n = 1) => p.at(x, y, h / 100, r, () => { const c = p.c; c.font = '138px "Bagel Fat One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = 13 * n / p.k; c.strokeText(l, 0, 50); c.fillStyle = '#fff'; c.fillText(l, 0, 50); });
  /* a small sheep far away: only wool and face are fields. no: the number it was counted with */
  const lamb = (p, x, y, s, no, n = .9) => p.at(x, y, s, 0, () => {
    p.line('M-50,40 L-50,78 M-20,44 L-20,82 M34,44 L34,82 M62,40 L62,78', 2.6 * s + .5); puff(p, [[-94, -4, 22], [-58, -24, 46], [-10, -46, 50], [48, -32, 48], [58, 14, 42], [0, 26, 50], [-56, 22, 42]], n);
    p.shape('M66,-84 C94,-94 126,-78 138,-48 C148,-24 138,-6 118,-6 C88,-6 62,-28 58,-52 C58,-68 58,-78 66,-84Z', n); puff(p, [[70, -84, 20], [94, -94, 20]], n); p.ink('M66,-66 C40,-84 18,-70 26,-52 C40,-46 58,-52 66,-60Z'); nap(p, 102, -46, 12, n * 1.1);
    const c = p.c; c.font = '92px "Bagel Fat One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000'; c.fillText(no, -10, 28);
  });
  /* a pillow with four corners */
  const cushion = (p, x, y, w, h, r = 0, look = '', n = 1) => p.at(x, y, 1, r, () => {
    const a = w / 2, b = h / 2, d = `M${-a},${-b * .74} C${-a * .7},${-b * 1.1} ${a * .7},${-b * 1.1} ${a},${-b * .74} C${a * .92},${-b * .3} ${a * .92},${b * .3} ${a},${b * .74} C${a * .7},${b * 1.1} ${-a * .7},${b * 1.1} ${-a},${b * .74} C${-a * .92},${b * .3} ${-a * .92},${-b * .3} ${-a},${-b * .74}Z`; p.shape(d, n);
    clip(p, d, () => {
      if (look === 'stripe') for (let i = -3; i < 4; i++) p.line(`M${(i - .5) * a * .3},${-h} Q${(i - .5) * a * .34},0 ${(i - .5) * a * .3},${h}`, n * .9);
      if (look === 'dot') for (const [u, v] of [[-.66, -.1], [-.33, .3], [0, -.2], [.33, .3], [.66, -.1]]) p.oval(u * a, v * b, h * .16, h * .16, n * .85);
      if (look === 'star') for (const u of [-.55, 0, .55]) p.at(u * a, 0, h / 100, u, () => p.shape(star(34, .54), n * .85));
      if (look === 'heart') for (const u of [-.55, 0, .55]) p.at(u * a, 0, h / 130, u * .3, () => p.shape(HEART, n * .85));
    });
    const q = Math.min(a * .16, b * .5); if (look !== 'stripe') p.both(() => p.line(`M${a},${-b * .74} q${-q * .5},${q * .3} ${-q},${q * .9} M${a},${b * .74} q${-q * .5},${-q * .3} ${-q},${-q * .9}`, n * .75));
  });

  const fir = (p, x, y, s, n = .85) => p.at(x, y, s, 0, () => { p.line('M0,0 L0,28', 3 * s); for (const [y, w] of [[0, 78], [-54, 62], [-104, 44]]) p.shape(`M0,${y - 84} Q${w * .4},${y - 30} ${w},${y - 4} Q${w * .5},${y + 14} 0,${y + 6} Q${-w * .5},${y + 14} ${-w},${y - 4} Q${-w * .4},${y - 30} 0,${y - 84}Z`, n); });

  const pages = [];
  const page = (id, name, back, front, toys = []) => pages.push({ id, set: 'dream', name, toys, back, front });

  /* ---------- 1. A frame in a frame: somebody holds the snow globe and looks in ---------- */
  page('dr-globe', 'In the snow globe', p => {
    for (let i = 0; i < 9; i++) p.shape(`M${i * 200 - 60},-20 h100 v400 h-100Z`, .7);
    const X = 800, Y = 445, R = 360;
    p.at(X, 0, 1, 0, () => {                                       // a kitten as large as the room
      p.both(() => { p.shape(soft([[330, 150, 1], [470, 70], [648, -14, 1], [716, 130], [748, 330, 1]]), 1.2); p.shape(soft([[470, 170, 1], [540, 110], [630, 60, 1], [668, 170], [680, 300, 1]]), .95); });
      const head = even([[0, 24], [250, 40], [520, 130], [720, 330], [790, 560], [740, 760], [560, 960]]); p.shape(head, 1.2); clip(p, head, () => { p.shape('M-34,10 L34,10 L0,150Z'); p.both(() => p.shape('M100,10 L172,14 L136,170Z', 1)); }); p.line(head, 1.2); p.both(() => { p.shape('M776,452 Q690,452 628,486 Q700,508 790,500Z', 1); p.shape('M784,574 Q700,566 640,590 Q700,626 774,620Z', 1); });
      p.both(m => { p.oval(474, 330, 78, 94, 1.1); }); for (const s of [-1, 1]) { const x = s * 474; p.dot(x - s * 16, 336, 50, 66); p.shine(x - s * 16 - 18, 304, 18, 21); p.shine(x - s * 16 + 18, 370, 9, 10); } p.both(() => { p.line('M394,284 Q466,196 566,286', 2); p.line('M404,192 Q470,154 538,182', 1.2); cheek(p, 520, 496, 58, 36); p.line('M432,560 Q520,556 600,540 M440,596 Q520,604 590,598', 1.1); });
    });
    p.shape('M-20,790 C200,730 320,760 420,800 L1180,800 C1280,760 1400,730 1620,790 L1620,920 L-20,920Z', 1.2);
    p.shape(disc(X, Y, R), 1.3); clip(p, disc(X, Y, 338), () => {
      p.oval(960, 212, 58, 58, .8); p.shape(soft([[430, 520], [560, 420], [700, 500], [860, 440], [1010, 500], [1180, 420]], true) + 'L1180,900 L430,900Z', .85); p.shape(soft([[430, 610], [560, 590], [800, 570], [1000, 560], [1180, 600]], true) + 'L1180,900 L430,900Z', .9);
      fir(p, 966, 566, .8); fir(p, 1112, 604, .9);
      p.shape('M992,500 h84 v104 h-84Z', .9); p.shape('M1048,452 h22 v-50 h-22Z', .8); p.shape('M970,506 L1034,424 L1098,506 Q1034,490 970,506Z', .9); p.shape('M1020,604 v-44 a15,15 0 0 1 30,0 v44Z', .8);
      p.at(552, 0, 1, 0, () => {                                    // the snowman has a globe too, and somebody looks into that one as well
        p.shape(disc(0, 590, 74, 70)); p.shape(disc(0, 484, 50, 47)); p.shape('M-44,452 Q0,470 44,452 L40,436 L-40,436Z', .9); p.shape('M-28,440 L-24,376 L24,376 L28,440Z', .9); p.dot(-18, 478, 6, 8); p.dot(18, 478, 6, 8); p.shape('M-2,488 L40,498 L0,504Z', .75); smile(p, -2, 510, 14, .9); p.shape('M-46,520 Q0,546 46,520 L48,540 Q0,568 -48,540Z', .9);
        p.shape('M-30,640 L30,640 L36,662 L-36,662Z', .9); p.oval(0, 606, 42, 42, .9); p.shape('M-24,602 L-26,576 L-10,586 L10,586 L26,576 L24,602 Q22,626 0,628 Q-22,626 -24,602Z', .75); p.dot(-10, 602, 4, 5.5); p.dot(10, 602, 4, 5.5); p.line('M-60,560 Q-74,600 -40,622 M60,560 Q74,600 40,622', 1.6); });
      for (const [x, y, r] of [[506, 366, 20], [640, 250, 21], [742, 176, 20], [860, 142, 20], [1062, 270, 21], [1098, 392, 20], [992, 366, 20], [622, 366, 19]]) p.oval(x, y, r, r, .7);
      p.shape('M510,300 C536,226 584,176 640,146 L656,172 C606,200 564,244 542,312Z', .8);
    });
  }, p => {
    clip(p, disc(800, 445, 340), () => { p.shape(soft([[440, 600], [520, 640], [660, 652], [800, 642], [940, 654], [1080, 640], [1180, 590]], true) + 'L1180,860 L440,860Z', 1.1); p.line(soft([[440, 720], [620, 706], [820, 736], [1000, 704], [1180, 730]], true), 1); });
    p.shape('M440,445 a360,360 0 1 1 720,0 a360,360 0 1 1 -720,0Z M462,445 a338,338 0 1 0 676,0 a338,338 0 1 0 -676,0Z', 1.25);
    p.shape('M552,768 L1048,768 Q1064,768 1068,784 L1078,818 L522,818 L532,784 Q536,768 552,768Z', 1.25); p.shape('M536,818 L1064,818 L1092,920 L508,920Z', 1.25); starAt(p, 800, 868, 34, 0, 1); for (const q of [-1, 1]) starAt(p, 800 + q * 130, 868, 26, 0, .9);
    p.at(800, 0, 1, 0, () => p.both(() => {                          // two warm mittens
      p.shape(soft([[430, 960, 1], [330, 906], [236, 850], [186, 776], [194, 706], [244, 668], [304, 672], [340, 654], [322, 596], [352, 542], [420, 540], [470, 590], [496, 660], [560, 714], [650, 780, 1]]), 1.3); p.line('M232,766 q32,-30 66,-2 M246,814 q30,-28 62,0', .95); p.at(446, 762, 1.45, .62, () => p.shape(HEART, 1));
      p.shape(soft([[404, 960, 1], [470, 850], [600, 716, 1], [660, 752], [716, 822, 1], [600, 940], [540, 1010, 1]]), 1.3); p.line('M452,872 L560,980 M532,780 L650,896', 1);
    })); mouse(p, 232, 670, .88, { lean: -.05, tail: false });
  }, ['star']);

  /* ---------- 2. The cuckoo goes on holiday, and every room of the clock has its own season ---------- */
  const blossom = (p, x, y, s, r = 0) => p.at(x, y, s, r, () => { merge(p, Array.from({ length: 5 }, (_, i) => disc(Math.sin(i / 5 * TAU) * 21, -Math.cos(i / 5 * TAU) * 21, 18)), .8); p.dot(0, 0, 9); });
  const tree = (p, x, y, s, f, n = .9) => p.at(x, y, s, 0, () => { p.shape('M-22,170 C-10,110 -12,70 -16,20 L16,20 C12,70 10,110 26,170Z', n); puff(p, [[-62, -20, 50], [0, -62, 62], [62, -20, 50], [0, 4, 54]], n); f?.(); });
  const maple = (p, x, y, s, r, n = .9, stem = 1) => p.at(x, y, s, r, () => { if (stem) p.line('M0,40 Q4,74 -8,96', 1.3); p.shape(even([[0, -92, 1], [18, -48], [54, -66, 1], [52, -26], [96, -18, 1], [62, 16], [66, 52, 1], [28, 44], [0, 52, 1]]), n); p.line('M0,40 L0,-50 M0,22 L46,-12 M0,22 L-46,-12', .75); });
  page('dr-clock', 'Cuckoo for a day', p => {
    for (let i = 0; i < 8; i++) p.shape(`M${i * 230 - 60},-20 h115 v940 h-115Z`, .7);
    p.shape('M110,330 L800,-20 L1490,330 L1490,920 L110,920Z', 1.2);
    const room = (d, f) => { p.shape(d, 1); clip(p, d, f); p.line(d, 1.1); };
    room('M150,354 L520,166 L520,590 L150,590Z', () => {            // spring
      p.shape('M130,540 Q340,496 540,546 L540,620 L130,620Z', .9); tree(p, 404, 386, 1.12, () => { blossom(p, -62, -22, 1); blossom(p, 4, -74, 1.05, .4); blossom(p, 40, -4, 1, .2); });
      mouse(p, 252, 486, .98, { hold: p => { p.tube('M58,94 L62,10', 10); p.shape('M30,-16 L34,-52 L50,-32 L62,-56 L74,-32 L90,-50 L92,-14 C88,22 36,22 30,-16Z', .95); arm(p, [[34, 40], [48, 48], [62, 44]], 24, .9); }, tail: false });
    });
    room('M1080,166 L1450,354 L1450,590 L1080,590Z', () => {        // summer
      p.at(1196, 338, 1, .1, () => p.shape(star(98, .74, 10), .9)); p.oval(1196, 338, 54, 54, .9);
      p.shape('M1060,486 Q1120,462 1180,486 T1300,486 T1460,486 L1460,620 L1060,620Z', .9);
      p.at(1290, 476, 1, 0, () => { mouse(p, 0, 0, .98, { eyes: p => { p.ink('M-48,-42 L48,-42 Q50,-8 24,-10 Q6,-12 0,-28 Q-6,-12 -24,-10 Q-50,-8 -48,-42Z'); p.shine(-28, -32, 9, 4, -.4); p.shine(20, -32, 9, 4, -.4); }, tail: false }); p.shape('M-114,74 a114,46 0 1 1 228,0 a114,46 0 1 1 -228,0Z', 1); p.white('M-50,66 a50,14 0 1 0 100,0 a50,14 0 1 0 -100,0Z'); p.shape('M-50,62 L50,62 L46,72 Q0,86 -46,72Z', .9); p.line('M-52,86 L-66,112 M52,86 L66,112', .85); });
      p.shape('M1060,556 Q1120,532 1180,556 T1300,556 T1460,556 L1460,640 L1060,640Z', .95);
    });
    room('M1080,618 L1450,618 L1450,900 L1080,900Z', () => {        // autumn
      p.shape('M1060,846 Q1260,812 1470,846 L1470,920 L1060,920Z', .9);
      p.tube('M1364,870 L1348,720', 13); mouse(p, 1290, 806, 1, { tail: false, hold: p => arm(p, [[34, 42], [54, 50], [66, 36]], 24, .9) }); maple(p, 1322, 688, 1.12, .3, 1, 0);
    });
    room('M150,618 L520,618 L520,900 L150,900Z', () => {            // winter
      p.shape('M130,842 Q340,804 540,846 L540,920 L130,920Z', .9); fir(p, 392, 838, .94, .9); for (const [x, y] of [[184, 664], [336, 662]]) p.oval(x, y, 22, 22, .8);
      mouse(p, 266, 800, 1, { hat: p => { p.shape('M-50,-46 C-50,-112 50,-112 50,-46Z', .95); p.shape('M-56,-60 Q0,-78 56,-60 L54,-40 Q0,-58 -54,-40Z', .9); p.oval(0, -106, 19, 19, .9); }, hold: p => { p.shape('M-40,8 Q0,34 40,8 L46,30 Q0,56 -46,30Z', .9); p.shape('M8,32 L36,24 L46,80 L16,88Z', .9); }, tail: false });
    });
    p.shape('M30,372 L18,300 L800,-90 L1582,300 L1570,372 L800,8Z', 1.3);
    p.oval(800, 440, 312, 312, 1.3); p.oval(800, 440, 238, 238, 1); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.at(800 + Math.sin(a) * 275, 440 - Math.cos(a) * 275, 1, a, () => { if (i % 3) { if (i < 4 || i > 8) p.oval(0, 0, 21, 21, .85); } else p.shape(star(36, .56), .9); }); }
    p.at(800, 440, 1, .52, () => p.shape('M-12,0 L-12,-176 L-30,-176 L0,-228 L30,-176 L12,-176 L12,0Z', 1)); p.at(800, 440, 1, -.95, () => p.shape('M-12,0 L-12,-166 L-32,-166 L0,-222 L32,-166 L12,-166 L12,0Z', 1));
  }, p => {
    p.shape('M480,690 H1120 V930 H480Z', 1.1); p.shape('M452,648 L1148,648 Q1166,648 1166,666 L1166,704 L434,704 L434,666 Q434,648 452,648Z', 1.3);
    for (let i = 0; i < 5; i++) { p.shape(`M${450 + i * 140},704 h140 v128 q-70,76 -140,0Z`, 1.2); p.at(520 + i * 140, 784, 1.35, 0, () => i % 2 ? p.shape(star(34, .55), 1) : p.shape(HEART, 1)); }
    p.at(494, 566, 1, 0, () => {                                     // the cuckoo, packed and ready
      p.shape('M-54,14 L-124,38 L-116,56 L-48,46Z', 1); p.shape(soft([[-8, -96], [40, -78], [58, -20], [54, 40], [22, 74], [-28, 72], [-58, 34], [-56, -40]]), 1.2); p.shape(soft([[-30, -10], [14, 4], [18, 46], [-20, 60], [-62, 40]]), 1); p.shape('M-24,-92 C-36,-120 -24,-136 -14,-140 C-4,-126 0,-118 0,-98Z', 1);
      p.ink('M-26,-62 L56,-62 Q56,-30 36,-32 Q20,-34 14,-50 Q8,-32 -8,-32 Q-26,-32 -26,-62Z'); p.shine(-10, -54, 7, 4, -.4); p.shine(34, -54, 7, 4, -.4); p.shape('M54,-40 L94,-26 L52,-16Z', 1); p.line('M-14,74 l0,10 M18,74 l0,10', 1.6);
    });
    p.at(1112, 588, 1, 0, () => { p.tube('M-20,-34 L-20,-54 L20,-54 L20,-34', 12); p.shape('M-66,-36 L66,-36 Q74,-36 74,-28 L74,58 L-74,58 L-74,-28 Q-74,-36 -66,-36Z', 1.2); p.line('M-44,-36 L-44,58 M44,-36 L44,58', .9); p.at(0, 12, .72, 0, () => p.shape(HEART, .95)); });
  }, ['heart']);

  /* ---------- 3. The blanket is a land, and somebody has already climbed the teddy ---------- */
  const top = x => 662 - 70 * Math.exp(-(((x - 210) / 190) ** 2)) - 104 * Math.exp(-(((x - 1392) / 210) ** 2));
  const spot = (u, v) => { const x = 800 + (u - 800) * (1 + .55 * v); return [x, mix(top(x), 930, v) + Math.sin(u / 170 + v * 4) * 12 * v]; };      // where a place of the blanket lies in the picture
  const patch = (u0, u1, v0, v1) => { const e = []; for (let i = 0; i <= 12; i++) e.push(spot(mix(u0, u1, i / 12), v0)); for (let i = 0; i <= 8; i++) e.push(spot(u1, mix(v0, v1, i / 8))); for (let i = 12; i >= 0; i--) e.push(spot(mix(u0, u1, i / 12), v1)); for (let i = 8; i >= 0; i--) e.push(spot(u0, mix(v0, v1, i / 8))); return poly(e); };
  const hut = (p, x, y, s, n = .9, r = 0) => p.at(x, y, s, r, () => { p.shape('M-40,0 L-40,-56 L40,-56 L40,0Z', n); p.shape('M20,-92 L20,-118 L38,-118 L38,-76Z', n); p.shape('M-54,-52 L0,-108 L54,-52Z', n); p.shape('M-14,0 L-14,-26 A14,14 0 0 1 14,-26 L14,0Z', n); });
  const lollytree = (p, x, y, s, n = .9) => p.at(x, y, s, 0, () => { p.line('M0,0 L0,-40', 2 * s + .3); p.oval(0, -68, 32, 38, n); });
  page('dr-blanket', 'Blanket land', p => {
    p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z', .7); p.shape(soft([[-40, 210], [300, 150], [640, 90], [1000, 130], [1300, 330], [1640, 300]], true) + 'L1640,920 L-40,920Z', .8); p.shape(soft([[-40, 390], [250, 330], [560, 330], [1000, 330], [1300, 470], [1640, 460]], true) + 'L1640,920 L-40,920Z', .8);
    starAt(p, 110, 90, 38, .2); starAt(p, 560, 90, 36, -.2); starAt(p, 1010, 80, 36, .1); starAt(p, 70, 290, 36, .1); starAt(p, 1510, 90, 38, .2); starAt(p, 1530, 390, 36, -.1); cloud(p, 330, 130, .95);
    /* the moon is the lamp beside the bed */
    p.line('M1236,270 L1236,350', 1.4); p.at(1236, 172, 1, 0, () => { p.oval(0, 0, 108, 108, 1.1); nap(p, -42, -8, 24, 1.3); nap(p, 42, -8, 24, 1.3); smile(p, 0, 26, 20, 1.2); cheek(p, -66, 30, 28, 19); cheek(p, 66, 30, 28, 19); }); p.at(1236, 416, .7, .1, () => { p.both(() => p.tube('M30,30 C86,10 78,-80 6,-112', 22)); mouse(p, 0, 0, 1); p.oval(0, -116, 24, 20, 1.1); });
    /* the bed */
    p.shape('M480,660 L480,320 C560,180 1040,180 1120,320 L1120,660Z', 1.1); p.shape('M524,660 L524,346 C594,240 1006,240 1076,346 L1076,660Z', .95); for (const q of [-1, 1]) { p.shape(`M${800 + q * 322 - 26},680 V312 h52 V680Z`, 1.1); p.oval(800 + q * 322, 288, 38, 38, 1.1); }
    p.shape('M552,392 C620,372 980,372 1048,392 C1068,398 1072,410 1066,424 C1052,500 1052,580 1070,664 L530,664 C548,580 548,500 534,424 C528,410 532,398 552,392Z', 1.1); p.line('M566,424 Q592,440 612,470 M1034,424 Q1008,440 988,470', .9);
    p.shape(soft([[1160, 640], [1240, 540], [1420, 460], [1640, 470]], true) + 'L1640,900 L1160,900Z', .85);
    /* the teddy lies there like a mountain */
    p.at(284, 508, 1, -.1, () => { p.both(() => { p.oval(104, -104, 50, 50, 1.2); p.oval(104, -104, 26, 26, .9); }); p.shape(even([[0, -132], [94, -110], [150, -20], [130, 90], [60, 150], [0, 160]]), 1.2); p.oval(0, 40, 66, 52, 1); nose(p, 0, 14, 1.35); p.line('M0,28 L0,48', 1); mouth(p, 0, 48, 20, 1.05); p.both(() => { nap(p, 72, -18, 25, 1.35); cheek(p, 104, 36, 27, 19); }); p.line('M-40,-132 Q-30,-104 -10,-96', .9); });
    p.at(258, 378, 1, -.04, () => { p.tube('M0,0 L0,-132', 11); p.shape('M5,-128 C40,-144 62,-114 108,-128 L108,-60 C62,-46 40,-76 5,-60Z', 1); });
  }, p => {
    const cols = [-190, 60, 290, 510, 700, 900, 1090, 1290, 1530, 1790], rows = [0, .34, .7, 1.12];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
      const d = patch(cols[c], cols[c + 1], rows[r], rows[r + 1]); p.shape(d, 1); const look = [[6, 'dots'], [12, 'rows'], [18, 'rows'], [20, 'dots']].find(q => q[0] === r * 9 + c)?.[1];
      clip(p, d, () => { if (look === 'rows') for (let k = 1; k < 4; k++) { const e = []; for (let i = 0; i <= 8; i++) e.push(spot(mix(cols[c], cols[c + 1], k / 4), mix(rows[r], rows[r + 1], i / 8))); p.line('M' + e.map(q => q.map(f1)).join('L'), .85); } if (look === 'dots') for (const [a, b] of [[.3, .3], [.68, .68]]) { const q = spot(mix(cols[c], cols[c + 1], a), mix(rows[r], rows[r + 1], b)); p.oval(q[0], q[1], 27, 18, .85); } });
    }
    const e = []; for (let x = -20; x <= 1620; x += 40) e.push([x, top(x)]); p.line('M' + e.map(q => q.map(f1)).join('L'), 1.4);
    /* small people live here: a road, a lake, a village and a train */
    const land = 'M' + e.map(q => q.map(f1)).join('L') + ' L1620,940 L-20,940Z', road = limb([[560, 980], [680, 862], [900, 800], [1090, 750], [1180, 690], [1230, 610], [1240, 540]], [190, 130, 96, 74, 56, 40, 30], { flat: 1 }); clip(p, land, () => { p.shape(road.d, 1.15); p.line('M604,912 Q630,884 664,866 M840,812 Q890,798 940,786 M1010,770 Q1060,756 1094,738', 1.7); }); p.line('M' + e.map(q => q.map(f1)).join('L'), 1.4);
    p.shape(soft([[1130, 838], [1250, 794], [1400, 802], [1456, 848], [1340, 892], [1190, 886]]), 1.1); p.at(1290, 848, 1.05, 0, () => { p.shape('M-8,-14 L-8,-108 C-62,-84 -74,-50 -74,-14Z', 1); p.shape('M4,-14 L4,-124 C52,-94 70,-52 68,-14Z', 1); p.shape('M-84,-14 L84,-14 Q66,24 34,24 L-38,24 Q-70,24 -84,-14Z', 1.1); });
    lollytree(p, 268, 760, 1.35, 1.05); hut(p, 392, 762, 1.35, 1.05); lollytree(p, 500, 762, 1.05, 1.05);
    const ride = (x, f) => p.at(x, top(x), 1.3, Math.atan2(top(x + 20) - top(x - 20), 40), f), wheel = x => p.dot(x, -8, 11);
    ride(1370, () => { p.shape('M-44,-18 V-54 H2 V-18Z', 1); p.shape('M2,-14 V-88 H46 V-14Z', 1); p.shape('M-36,-54 L-42,-82 L-10,-82 L-16,-54Z', 1); wheel(-26); wheel(8); wheel(34); }); ride(1504, () => { p.shape(disc(0, -46, 32, 26), 1); p.shape('M-44,-14 V-46 H44 V-14Z', 1); wheel(-24); wheel(24); });
    lamb(p, 1010, 690, .52, '', 1); lamb(p, 1420, 720, .82, '', 1.05);
    p.at(764, 846, 1.05, -.3, () => { p.shape('M-44,-34 C-40,-78 34,-78 42,-34Z', 1.1); p.shape('M-76,-4 C-76,-34 -60,-38 -44,-38 L44,-38 C70,-36 78,-26 78,-4Z', 1.15); p.dot(-42, -2, 17); p.dot(42, -2, 17); p.shine(-42, -2, 6); p.shine(42, -2, 6); });
  }, ['heart']);

  /* ---------- 4. A stair of pillows up to the door where the counted sheep go ---------- */
  const STEPS = [[112, 770, 372, 128, 'dot'], [160, 664, 326, 114, ''], [222, 574, 286, 100, 'stripe'], [302, 498, 250, 88, ''], [392, 434, 220, 77, 'stripe'], [486, 382, 194, 67, ''], [580, 341, 172, 59, ''], [672, 309, 154, 52, ''], [760, 285, 140, 46, ''], [846, 267, 128, 41, ''], [928, 254, 118, 37, ''], [1006, 245, 110, 34, ''], [1080, 240, 104, 32, '']];
  page('dr-stairs', 'Counting sheep', p => {
    const X = 1238, Y = 150; p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z', .7);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .16, b = a + TAU / 18; p.shape(poly([[X, Y], [X + Math.cos(a) * 1900, Y + Math.sin(a) * 1900], [X + Math.cos(b) * 1900, Y + Math.sin(b) * 1900]]), .75); }
    p.oval(X, Y, 270, 270, .85); p.oval(X, Y, 196, 196, .85);
    cloud(p, 1240, 296, 1.3, .95); p.shape('M1166,254 L1166,92 A76,76 0 0 1 1318,92 L1318,254Z', 1.05); const way = 'M1186,254 L1186,94 A56,56 0 0 1 1298,94 L1298,254Z'; p.shape(way, .9);
    clip(p, way, () => { p.at(1264, 84, .8, .1, () => p.shape(star(32, .54), .8)); puff(p, [[1212, 196, 40], [1244, 184, 36], [1236, 214, 40]], .95); p.line('M1206,230 l0,22 M1246,230 l0,22', 2.2); }); p.line(way, 1);     // the first one is just going in
    p.shape('M1166,254 L1166,92 Q1168,34 1206,18 L1128,-2 Q1088,26 1088,86 L1088,284Z', 1.05); p.dot(1104, 168, 7);
    cloud(p, 330, 170, 1.35, .9); cloud(p, 690, 120, .9, .85); cloud(p, 1500, 450, 1.25, .9, true); starAt(p, 100, 260, 36, .2); starAt(p, 1070, 440, 36, .15);
    STEPS.map((q, i) => [q, i]).reverse().forEach(([[x, y, w, h, look], i]) => { cushion(p, x, y, w, h, i % 2 ? .03 : -.04, look, i < 4 ? 1.15 : i < 8 ? 1 : .85); const s = { 2: .98, 5: .66, 8: .47, 11: .34 }[i]; if (s) lamb(p, x + (i < 3 ? 40 : 0), y - h / 2 - 78 * s, s, { 2: 5, 5: 4, 8: 3, 11: 2 }[i], i < 4 ? 1.1 : .9); });
  }, p => {
    cushion(p, 160, 850, 500, 170, .05, 'star', 1.3);
    p.at(1402, 600, 1.75, 0, () => {                                 // number six is too tired
      puff(p, [[-100, 34, 26]], 1.25); puff(p, [[-74, -20, 46], [-22, -46, 54], [38, -26, 50], [70, 30, 46], [10, 56, 50], [-58, 44, 46]], 1.25); p.at(-22, 0, 1, 0, () => glyph(p, '6', 0, 0, 84, 0, 1.1), true);
      p.at(92, 30, 1.1, .1, () => { p.shape('M-20,-26 C-58,-34 -66,-4 -52,8 C-38,10 -24,2 -16,-6Z', 1.15); p.shape('M-24,-34 C0,-48 36,-38 50,-12 C64,14 54,36 32,38 C4,40 -30,22 -34,-6 C-34,-18 -32,-28 -24,-34Z', 1.15); nap(p, 8, -2, 14, 1.4); p.dot(46, 14, 5, 4); p.line('M44,26 Q34,31 26,25', 1.1); nightcap(p, 0, -40, .62, -.08); });
      mouse(p, -34, -138, .42, { tail: false, eyes: p => { nap(p, -24, -26, 15, 1.1); nap(p, 24, -26, 15, 1.1); } });
    }, true);
    cushion(p, 1400, 850, 560, 190, -.04, 'dot', 1.3); cushion(p, 800, 738, 670, 196, 0, 'stripe', 1.35); cushion(p, 440, 866, 480, 176, -.05, 'heart', 1.35); cushion(p, 950, 880, 600, 176, .03, '', 1.35);
  }, ['star']);

  /* ---------- 5. A river runs out of the book, and the letters swim ---------- */
  page('dr-river', 'River from a book', p => {
    p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z', .7); p.shape(soft([[-40, 190], [240, 150], [560, 190], [900, 140], [1240, 190], [1640, 150]], true) + 'L1640,920 L-40,920Z', .75); cloud(p, 300, 130, 1.2, .8); cloud(p, 700, 96, 1, .8); p.shape('M-20,340 L1620,340 L1620,920 L-20,920Z', .8);
    /* the open book: cover, block of paper, two pages that are the land */
    const L = [[800, 300, 1], [640, 232], [440, 214], [190, 262, 1]], R = L.map(q => [1600 - q[0], q[1], q[2]]).reverse();
    p.shape('M160,262 L1440,262 L1600,706 L1040,706 Q800,770 560,706 L0,706Z', 1.15);
    for (const y of [44, 22, 0]) p.shape(soft([...L.slice().reverse(), ...R.slice().reverse().slice(1), [1568 + y * .2, 628 + y, 1], [1330, 566 + y], [1050, 574 + y], [800, 668 + y, 1], [550, 574 + y], [270, 566 + y], [32 - y * .2, 628 + y, 1]]), y ? .85 : 1.15);
    p.line('M800,300 L800,668', 1);
    /* a mountain that pops up, and the river out of it */
    p.shape('M1030,268 L1130,120 L1196,196 L1276,66 L1424,284 Q1220,232 1030,268Z', 1); p.shape('M1276,66 L1322,132 L1294,152 L1270,132 L1240,156 L1224,150Z', .9); p.shape('M1130,120 L1164,160 L1138,176 L1118,160 L1094,172Z', .9);
    const river = limb([[1244, 254], [1204, 300], [1240, 352], [1120, 408], [800, 450], [520, 468], [350, 520], [308, 650]], [14, 26, 42, 78, 118, 150, 184, 212], { flat: 1 }); p.shape(river.d, 1.05); p.line('M590,456 Q530,460 480,476 M1040,428 Q1090,420 1130,404 M400,520 Q370,536 356,560', .95);
    p.shape('M200,584 C196,650 192,720 180,800 L416,800 C414,700 412,640 414,564 C340,562 262,568 200,584Z', 1.1); p.line('M270,622 L262,740 M344,606 L346,720', .95);
    glyph(p, 'A', 258, 318, 80, -.05, .95); glyph(p, 'B', 366, 296, 80, .04, .95); glyph(p, 'C', 470, 292, 80, -.04, .95); glyph(p, 'D', 196, 446, 100, -.04); glyph(p, 'E', 306, 440, 100, .2);
    fir(p, 1420, 366, .78); fir(p, 1346, 342, .58);
    p.shape('M800,150 L1030,668 L570,668Z', 1.15); p.line('M800,150 L800,668', .9);
  }, p => {
    const wave = (y, w, h, n) => { let d = `M-40,${y}`; for (let x = -40; x < 1640; x += w) d += ` q${w * .5},${-h} ${w},0`; p.shape(d + ' L1660,940 L-40,940Z', n); };
    wave(752, 140, 46, 1.2); 
    p.at(1118, 560, 1, 0, () => { p.tube('M20,66 Q96,-10 152,-150', 12, 'round', 1.1); mouse(p, 0, 0, 1.02, { tail: false, hold: p => { arm(p, [[-34, 40], [-10, 60], [14, 62]], 24, 1); arm(p, [[34, 36], [52, 42], [50, 30]], 24, 1); } }); }); p.line('M1270,412 L1274,524', 1.3); glyph(p, 'M', 1282, 568, 112, .1, 1.2);
    puff(p, [[180, 806, 34], [336, 786, 42], [400, 800, 34]], 1.15);
    p.at(232, 796, 1, -.06, () => { glyph(p, 'S', 0, 0, 196, 0, 1.25); p.dot(23, -58, 9, 12); p.shine(20, -63, 3.4, 4); });
    p.at(1336, 760, 1, .06, () => { glyph(p, 'U', 0, 8, 150, 0, 1.25); p.both(() => { p.shape(disc(44, -74, 34), 1.25); p.dot(38, -72, 14, 17); p.shine(33, -80, 5.5, 6.5); }); });
    p.shape('M392,588 L560,664 L1040,664 L1208,588 L1050,866 L550,866Z', 1.35); p.line('M560,664 L684,866 M1040,664 L916,866', 1.05); p.line('M704,714 h192 M722,750 h156 M740,786 h120', 2.3);
    wave(834, 184, 56, 1.3); wave(892, 150, 40, 1.3);
  }, ['duck']);

  /* ---------- 6. One huge sleeper: the library in the whale ---------- */
  page('dr-whale', 'Whale library', p => {
    p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z', .7); p.shape(soft([[-40, 330], [260, 200], [700, 40], [1100, 40], [1640, 330]], true) + 'L1640,920 L-40,920Z', .8); starAt(p, 84, 120, 40, .2); starAt(p, 1170, 74, 38, .2); starAt(p, 990, 40, 34, -.2); cloud(p, 1540, 560, 1.4, .85); cloud(p, 60, 640, 1.1, .85); 
    /* body and tail, one line */
    p.shape(soft([[52, 610], [50, 470], [120, 310], [290, 180], [540, 112], [820, 98], [1080, 136], [1270, 236], [1384, 318], [1440, 290], [1448, 210, 1], [1376, 196], [1296, 120], [1280, 44, 1], [1380, 36], [1474, 118, 1], [1530, 30], [1640, 20, 1], [1640, 120], [1570, 196], [1512, 214, 1], [1540, 360], [1490, 530], [1360, 700], [1160, 860], [700, 940], [240, 860]]), 1.35);
    p.line('M1396,96 Q1440,130 1456,180 M1580,84 Q1530,130 1510,180', .9);
    p.at(64, -4, 1, 0, () => { nap(p, 268, 440, 54, 2.3); p.line('M206,452 l-18,16 M236,474 l-12,22 M270,484 l0,24', 1.5); cheek(p, 192, 552, 48, 30); }); for (const [x, y, r] of [[1230, 330, 34], [1296, 420, 44], [1220, 520, 30], [404, 290, 34], [250, 330, 28]]) p.oval(x, y, r, r, .85); p.line('M500,160 Q640,126 800,126 Q980,126 1120,176', .9);
    /* the opening, and the shelves in it */
    const hole = 'M432,700 L432,430 C432,240 560,168 800,168 C1040,168 1168,240 1168,430 L1168,700Z', inner = 'M474,700 L474,440 C474,270 590,208 800,208 C1010,208 1126,270 1126,440 L1126,700Z'; p.shape(hole, 1.2); p.shape(inner, 1);
    clip(p, inner, () => {
      const row = (x, y, list) => { for (const [w, h, k] of list) { p.shape(`M${x},${y} v${-h} h${w} v${h}Z`, .9); if (k === 1) p.line(`M${x},${y - h * .74} h${w}`, .85); if (k === 2) p.at(x + w / 2, y - h * .5, .52, 0, () => p.shape(star(38, .54), .8)); x += w; } };
      row(474, 344, [[52, 70], [54, 88], [50, 108, 1], [58, 94], [70, 80]]); row(474, 484, [[56, 104, 1], [62, 118], [50, 98], [60, 112]]); row(474, 624, [[60, 110], [52, 98, 1], [62, 118, 2], [54, 104]]);
      row(894, 344, [[60, 92], [54, 110, 1], [58, 86], [62, 60]]); row(904, 484, [[52, 100], [60, 118, 1], [56, 106], [60, 96]]); row(904, 624, [[52, 100], [56, 112], [62, 118, 2], [52, 104, 1]]);
      for (const y of [344, 484, 624]) p.shape(`M460,${y} h680 v20 h-680Z`, .95);
      p.line('M800,200 L800,226', 1.2); p.at(800, 254, 1, 0, () => p.shape(star(44, .6), .95));
    });
    p.line(inner, 1.1); p.at(352, 178, 2.2, -.42, () => nightcap(p, 0, 0, 1, 0));
  }, p => {
    p.shape(soft([[47, 602, 1], [180, 636], [420, 652], [800, 658], [1140, 648], [1350, 560], [1500, 330, 1], [1524, 440], [1440, 620], [1290, 780], [1080, 900], [800, 950], [400, 940], [100, 790]]), 1.35);
    for (const [q, k] of [[74, 0], [148, 60], [222, 130]]) p.line(soft([[80 + q * .3, 610 + q * .8], [300, 648 + q * .96], [800, 660 + q], [1130, 646 + q * .94], [1330 - k * .5, 572 + q * .84 + k * .1], [1500 - k * .7, 380 + q * .6 + k]], true), 1.05);
    p.shape(soft([[330, 716, 1], [430, 700], [500, 750], [470, 850], [360, 930], [250, 960, 1], [290, 830]]), 1.3); p.line('M330,900 Q400,850 430,780', .95);
    cloud(p, 60, 880, 1.8, 1.35); cloud(p, 1310, 888, 2.2, 1.35);
    /* too many books for one mouse */
    p.at(1276, 694, 1.12, 0, () => { mouse(p, 0, 0, 1, { tail: false, lean: .06 }); let y = 92; for (const [x, w, h] of [[-82, 128, 38], [-76, 108, 32], [-88, 118, 40], [-78, 96, 32], [-86, 112, 36]]) { y -= h; p.shape(`M${x - w / 2},${y} h${w} v${h} h${-w}Z`, 1.1); p.line(`M${x - w / 2 + 20},${y} v${h}`, .85); } arm(p, [[-30, 38], [-44, 52], [-58, 48]], 26, 1.1); arm(p, [[34, 40], [14, 66], [-34, 74]], 26, 1.1); });
  }, ['star']);

  /* ---------- 7. The town above hangs head down ---------- */
  const house = (p, w, h, o = {}) => {                               // stands on 0,0
    const a = w / 2, n = o.n || 1, t = o.roof || 90; if (o.chimney) p.shape(`M${a * .3},${-h} v${-t * .98} h${Math.max(30, w * .17)} v${t}Z`, n); const loft = o.loft; p.shape(`M${-a},10 V${-h} H${a} V10Z`, n);
    if (o.dome) p.shape(`M${-a - 14},${-h} C${-a - 14},${-h - t * 1.3} ${a + 14},${-h - t * 1.3} ${a + 14},${-h}Z`, n); else p.shape(`M${-a - 22},${-h} L${o.flat ? -a * .5 : 0},${-h - t} L${o.flat ? a * .5 : 0},${-h - t} L${a + 22},${-h}Z`, n); if (loft) p.oval(0, -h - t * .36, 22, 22, n * .9); if (o.dome) p.line(`M-26,${-h} Q-30,${-h - t * .6} -8,${-h - t * .96} M26,${-h} Q30,${-h - t * .6} 8,${-h - t * .96}`, n * .85);
    for (const [x, y, u, v] of o.win || []) { p.shape(`M${x - u / 2},${y} v${-v} h${u} v${v}Z`, n * .9); if (u > 72) p.line(`M${x},${y} v${-v}`, .85); }
    if (o.door !== undefined) p.shape(`M${o.door - 30},10 v-74 a30,30 0 0 1 60,0 v74Z`, n * .9); o.more?.();
  };
  page('dr-upside', 'Upside down town', p => {
    p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z', .7); p.shape(soft([[-40, 430], [360, 500], [800, 440], [1200, 500], [1640, 430]], true) + 'L1640,920 L-40,920Z', .8); p.shape(soft([[-40, 610], [400, 570], [800, 610], [1200, 570], [1640, 620]], true) + 'L1640,920 L-40,920Z', .8);
    const up = (x, y, f) => p.at(x, y, 1, Math.PI, f);
    up(512, 86, () => house(p, 140, 96, { roof: 74, door: 0, n: .95 }));
    up(645, 80, () => { p.tube('M0,0 L0,-90', 22, 'butt', .95); p.oval(0, -142, 58, 62, .95); });
    up(800, 80, () => house(p, 170, 104, { roof: 72, win: [[-40, -48, 50, 44], [40, -48, 50, 44]], n: .95 }));
    up(985, 80, () => house(p, 160, 150, { roof: 100, door: 34, win: [[-40, -60, 52, 60]], n: .95 }));
    up(1190, 84, () => { p.line('M0,-330 L0,-426', 1.6); p.shape('M4,-424 L78,-400 L4,-376Z', 1); house(p, 186, 236, { roof: 122, dome: 1, door: 0, win: [[-38, -136, 54, 64], [38, -136, 54, 64]] }); });
    up(1440, 90, () => house(p, 260, 240, { roof: 140, chimney: 1, door: -66, win: [[62, -46, 88, 78], [0, -148, 110, 70]], loft: 1, n: 1.15 }));
    cloud(p, 1384, 500, .34, .9); cloud(p, 1352, 556, .52, .95, true); cloud(p, 1396, 636, .8, 1);        // their smoke falls
    hut(p, 118, 640, 1.25, .9); hut(p, 300, 646, 1.1, .9); hut(p, 1520, 640, 1.2, .9); p.shape(soft([[-40, 640], [220, 620], [520, 690], [1000, 700], [1300, 650], [1640, 630]], true) + 'L1640,920 L-40,920Z', .9);
    /* the neighbour lets a balloon rise, which for us is down */
    up(282, 90, () => { p.shape('M50,-262 L50,-424 L94,-424 L94,-262Z', 1.1); house(p, 290, 256, { roof: 126, flat: 1, door: -84, win: [[66, -26, 92, 84], [0, -140, 160, 104]], n: 1.2, more: () => { clip(p, 'M-80,-140 V-244 H80 V-140Z', () => mouse(p, 10, -168, .94, {})); p.shape('M-96,-122 H96 V-146 H-96Z', 1.1); arm(p, [[-52, -176], [-92, -176], [-112, -206]], 24, 1.1); } }); });
    p.line('M398,304 C430,330 492,290 520,328', 1.2); p.at(522, 398, 1, -.06, () => { p.shape('M-13,-74 L13,-74 L0,-52Z', 1); p.oval(0, 0, 54, 60, 1.15); p.line('M-34,14 Q-28,36 -10,42', .9); });
    merge(p, ['M-40,-40 H1640 V84 H-40Z', ...Array.from({ length: 11 }, (_, i) => disc(-10 + i * 164, 74 + (i % 2) * 14, 98, 46))], 1.2); merge(p, ['M-40,-40 H1640 V10 H-40Z', ...Array.from({ length: 8 }, (_, i) => disc(60 + i * 220, 10, 130, 44))], .9);
  }, p => {
    /* our own roof */
    p.shape('M1090,700 L1090,586 L1206,586 L1206,820Z', 1.25); p.shape('M1072,556 L1224,556 L1224,598 L1072,598Z', 1.25);
    const roof = 'M400,652 L1200,652 L1460,930 L140,930Z'; p.shape(roof, 1.3); clip(p, roof, () => { for (let r = 3; r >= 0; r--) for (let c = -7; c < 8; c++) { const w = 122 + r * 10, x = 800 + (c + (r % 2) * .5) * w, y = 640 + r * 72; p.shape(`M${x - w / 2},${y - 40} L${x + w / 2},${y - 40} L${x + w / 2},${y + 50} Q${x + w / 2 - 6},${y + 92} ${x},${y + 92} Q${x - w / 2 + 6},${y + 92} ${x - w / 2},${y + 50}Z`, 1.05); } }); p.line(roof, 1.3); p.shape('M380,640 L1220,640 Q1232,640 1232,654 L1232,676 L368,676 L368,654 Q368,640 380,640Z', 1.35);
    p.at(446, 586, .84, 0, () => {                                     // our cat has seen the balloon
      p.tube('M-44,62 C-110,80 -120,130 -90,170', 26, 'round', 1.2); p.shape(even([[0, -10], [40, 6], [60, 58], [54, 84], [0, 86]]), 1.25); p.at(-6, -44, 1, -.32, () => { p.both(() => p.shape('M14,-36 L48,-74 L56,-18Z', 1.15)); p.shape(even([[0, -44], [44, -34], [60, 0], [40, 30], [0, 40]]), 1.25); bead(p, -26, -12, .68); bead(p, 22, -12, .68); p.dot(-2, 6, 8, 6); mouth(p, -2, 10, 12, 1); }); arm(p, [[-34, 32], [-66, 6], [-62, -46]], 26, 1.2);
    }, true);
  }, ['heart']);

  /* ---------- 8. Umbrellas grow here, and the rain falls upwards ---------- */
  const brolly = (p, x, y, w, o = {}) => p.at(x, y, w / 200, o.r || 0, () => {       // a flower of a rainy land; its rim is at 0
    const n = o.n || 1, z = o.stem; if (z) { p.tube(`M0,-10 L0,${z}`, 14, 'butt', n); if (o.leaf !== false) { const q = z * (o.at || .7); p.both(() => p.shape(`M6,${q} C20,${q - 46} 70,${q - 58} 100,${q - 46} C92,${q} 44,${q + 22} 6,${q}Z`, n * .9)); } }
    p.shape('M-6,-92 L6,-92 L3,-118 L-3,-118Z', n); p.shape('M-100,0 C-98,-66 -48,-96 0,-96 C48,-96 98,-66 100,0 Q80,-20 60,0 Q30,-22 0,0 Q-30,-22 -60,0 Q-80,-20 -100,0Z', n); p.line('M0,-96 L0,0 M0,-96 C-34,-84 -56,-46 -60,0 M0,-96 C34,-84 56,-46 60,0', n * .85);
  });
  const bowl = 'M-428,-24 Q-360,12 -292,-8 Q-220,24 -144,0 Q-72,32 0,4 Q72,32 144,0 Q220,24 292,-8 Q360,12 428,-24 C400,128 200,216 12,220 L6,248 L-6,248 L-12,220 C-200,216 -400,128 -428,-24Z', ribs = 'M-292,-8 C-260,108 -140,198 -6,220 M-144,0 C-120,108 -60,188 -2,220 M144,0 C120,108 60,188 2,220 M292,-8 C260,108 140,198 6,220';
  const bud = (p, x, y, s, r, n = 1) => p.at(x, y, s, r, () => { p.tube('M0,0 L0,170', 14, 'butt', n); p.shape('M0,-150 C34,-110 52,-40 46,10 L24,-4 L0,16 L-24,-4 L-46,10 C-52,-40 -34,-110 0,-150Z', n); p.line('M0,-150 Q-16,-100 -18,-50 M0,-150 Q16,-100 18,-50 M0,-24 L0,14', n * .85); p.shape('M-40,-54 Q0,-36 40,-54 L46,-22 Q0,-4 -46,-22Z', n); });      // still closed
  const rise = (p, x, y, s, n = .9) => p.at(x, y, s, Math.PI, () => p.shape(DROP, n));
  page('dr-rain', 'Umbrella garden', p => {
    cloud(p, 800, 92, 1.35, .9);
    const H = [[[-40, 330], [300, 300], [800, 330], [1250, 270], [1640, 300]], [[-40, 470], [400, 420], [800, 460], [1200, 400], [1640, 440]], [[-40, 650], [400, 590], [800, 620], [1200, 560], [1640, 620]]], land = i => p.shape(soft(H[i], true) + 'L1640,920 L-40,920Z', .8 + i * .1);
    land(0); for (const [x, y, w, z] of [[1130, 262, 190, 90]]) brolly(p, x, y, w, { stem: z * 2.2, leaf: false, n: .8 }); land(1);
    bud(p, 1130, 486, 1.05, .05, .95); land(2);
    p.at(1360, 118, 1.7, 0, () => { cloud(p, 0, 0, 1, 1); bead(p, -20, -10, .6); bead(p, 32, -10, .6); p.shape('M-14,8 Q6,14 26,8 Q24,32 6,32 Q-12,32 -14,8Z', 1); cheek(p, -48, 8, 16, 11); cheek(p, 60, 8, 16, 11); });
    for (const [x, y, s] of [[650, 214, 1.1], [1040, 130, 1.1], [1274, 296, 1.1], [1510, 290, 1.2], [600, 440, 1.2]]) rise(p, x, y, s);
    brolly(p, 1410, 500, 380, { stem: 260, leaf: false, n: 1.1 });
    brolly(p, 240, 336, 760, { stem: 190, at: .54, n: 1.3 });
    p.tube('M860,700 L1010,300 Q1034,236 984,214 Q936,200 920,246', 24, 'round', 1.1);
  }, p => {
    p.shape(soft([[-40, 806], [240, 774], [520, 786], [800, 800], [1300, 776], [1640, 800]], true) + 'L1640,940 L-40,940Z', 1.2);
    p.at(800, 656, .95, -.03, () => { p.shape(bowl, 1.35); p.line(ribs, 1.05); });
    /* the gardener waters upwards */
    p.at(1330, 738, 1.12, 0, () => mouse(p, 0, 0, 1, { tail: false })); p.at(1150, 812, 1.02, -.2, () => { p.tube('M56,-44 C130,-66 130,42 62,34', 17, 'round', 1.2); p.shape('M-56,34 L-122,-54 L-102,-70 L-40,-16Z', 1.2); p.at(-118, -68, 1, -.72, () => p.shape('M-36,-13 L36,-13 L24,13 L-24,13Z', 1.2)); p.shape('M-56,-56 L56,-56 L66,58 Q0,72 -66,58Z', 1.3); p.at(0, 6, .9, 0, () => p.shape(HEART, 1.05)); }); arm(p, [[1304, 780], [1284, 794], [1264, 784]], 28, 1.2);
    for (const [x, y, s] of [[118, 850, 1.4], [400, 860, 1.4], [1010, 700, 1.05], [1440, 850, 1.3]]) rise(p, x, y, s, 1.25);
  }, ['duck']);

  AirArt.SETS.splice(0, 0, ['dream', 'Dreamland']);
  const order = ['whale', 'stairs', 'globe', 'upside', 'blanket', 'river', 'rain', 'clock']; AirArt.add({ pages: pages.sort((a, b) => order.indexOf(a.id.slice(3)) - order.indexOf(b.id.slice(3))) });
})();
