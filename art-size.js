/* Big and tiny: scenes that play with size, all original. In four of them she is a friendly giant, in four she is as small as a ladybird. */
(function () {
  const { TAU, HEART, poly, star, starAt, sign, label } = AirArt.kit;

  /* ---------- the hand that draws ---------- */
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), f1 = v => +v.toFixed(1);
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
  /* A tail, a neck, a stem: a line with a width that changes. at(t) is a point on it, cut(t) a line across it. */
  function limb(pts, w, o = {}) {
    const mid = []; curves(pts, true).forEach(([a, b, c, d], i) => { for (let k = i ? 1 : 0; k <= 14; k++) { const t = k / 14, u = 1 - t; mid.push([0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j])); } });
    const n = mid.length - 1, W = Array.isArray(w) ? w : [w, w], wide = t => { const q = t * (W.length - 1), i = Math.min(W.length - 2, Math.floor(q)); return (W[i] + (W[i + 1] - W[i]) * (q - i)) / 2; };
    const side = (i, s) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], l = len(a, b) || 1, h = wide(i / n) * s; return [mid[i][0] - (b[1] - a[1]) / l * h, mid[i][1] + (b[0] - a[0]) / l * h]; };
    const cap = (i, turn) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]) + turn, h = wide(i / n), r = []; for (let k = 1; k < 9; k++) { const q = g + Math.PI / 2 - k / 9 * Math.PI; r.push([mid[i][0] + Math.cos(q) * h, mid[i][1] + Math.sin(q) * h]); } return r; };
    const ids = mid.map((_, i) => i), d = [...ids.map(i => side(i, 1)), ...(o.flat ? [] : cap(n, 0)), ...ids.reverse().map(i => side(i, -1)), ...(o.round ? cap(0, Math.PI) : [])];
    return { d: poly(d), open: poly(d).slice(0, -1), at: t => mid[Math.round(t * n)], cut: (t, bow = 0) => { const i = Math.round(t * n), a = side(i, 1), b = side(i, -1), j = Math.min(n, i + 1), g = Math.atan2(mid[j][1] - mid[Math.max(0, i - 1)][1], mid[j][0] - mid[Math.max(0, i - 1)][0]); return `M${a.map(f1)} Q${f1(mid[i][0] + Math.cos(g) * bow)},${f1(mid[i][1] + Math.sin(g) * bow)} ${b.map(f1)}`; } };
  }
  /* an arm or a leg that grows out of a body: no line where it begins */
  const arm = (p, pts, w, n = 1) => { const t = limb(pts, w); p.white(t.d); p.line(t.open, n); return t; };
  /* a round thing with a soft edge of n bumps */
  const bumps = (x, y, a, b, n, deep = .16, turn = 0) => { let d = ''; for (let i = 0; i <= n; i++) { const q = i / n * TAU + turn, m = q - TAU / n / 2, g = 1 + deep * 1.7; d += i ? ` Q${f1(x + Math.cos(m) * a * g)},${f1(y + Math.sin(m) * b * g)} ${f1(x + Math.cos(q) * a)},${f1(y + Math.sin(q) * b)}` : `M${f1(x + Math.cos(q) * a)},${f1(y + Math.sin(q) * b)}`; } return d + 'Z'; };
  const within = (p, d, f) => { p.c.save(); p.c.clip(new Path2D(d)); f(); p.c.restore(); };
  const ring = (x, y, a, b = a) => `M${x - a},${y} A${a},${b} 0 1 1 ${x + a},${y} A${a},${b} 0 1 1 ${x - a},${y}Z`;
  /* Shapes that grow together: one outline around all of them. */
  const merge = (p, list, n = 1) => { const c = p.c, q = list.map(d => p.path(d)); p.lw(n * 2); c.strokeStyle = '#000'; for (const d of q) c.stroke(d); c.fillStyle = '#fff'; for (const d of q) c.fill(d); };
  /* a cloud, foam, a treetop: round puffs in one outline, with a few curls inside */
  const puffs = (p, list, n = 1, curls = []) => { merge(p, list.map(([x, y, a, b]) => ring(x, y, a, b)), n); for (const [x, y, r, a = 0] of curls) p.line(`M${f1(x + Math.cos(a) * r)},${f1(y + Math.sin(a) * r)} A${r},${r} 0 0 1 ${f1(x + Math.cos(a + 1.9) * r)},${f1(y + Math.sin(a + 1.9) * r)}`, n * .75); };

  /* ---------- faces: eyes are ink, so that no tiny fields arise ---------- */
  const bead = (p, x, y, s = 1, dx = 0, dy = 0) => { p.dot(x, y, 15 * s, 19 * s); p.shine(x - 4.5 * s + dx, y - 7 * s + dy, 5.4 * s, 6.4 * s); p.shine(x + 5 * s + dx, y + 7 * s + dy, 2.7 * s); };
  const beads = (p, x, y, gap, s, dx, dy) => { bead(p, x - gap, y, s, dx, dy); bead(p, x + gap, y, s, dx, dy); };
  const nap = (p, x, y, w = 20, n = 1.1) => p.line(`M${x - w},${y - w * .2} Q${x},${y + w * .8} ${x + w},${y - w * .2}`, n);
  const smile = (p, x, y, w = 16, n = 1) => p.line(`M${x - w},${y} Q${x},${y + w * .95} ${x + w},${y}`, n);
  const cheek = (p, x, y, a = 26, b = 17) => p.oval(x, y, a, b, .65);

  /* A tiny person, feet at 0,0 and about 118 high. l and r say where the arms go: up, down, out. hat: cap, wool, brim, cook; back: seen from behind. */
  const REACH = { up: [[17, -54], [36, -70], [44, -98]], out: [[17, -54], [38, -52], [58, -58]], down: [[17, -54], [32, -40], [34, -20]] };
  const mini = (p, x, y, s, o = {}) => p.at(x, y, s, o.lean || 0, () => {
    p.line('M-10,-20 L-11,-2 l-6,0 M10,-20 L11,-2 l6,0', 1.5 * s ** .3);
    merge(p, ['M-27,-16 C-29,-48 -20,-68 0,-68 C20,-68 29,-48 27,-16Z', limb(REACH[o.l || 'down'].map(q => [-q[0], q[1]]), 15).d, limb(REACH[o.r || 'down'], 15).d], .8 * s);
    if (o.belt) p.line('M-27,-34 L27,-34', .7 * s); p.oval(0, -88, 25, 24, .8 * s); if (!o.back) { p.dot(-9, -86, 3.4, 4.6); p.dot(9, -86, 3.4, 4.6); o.oh ? p.dot(0, -76, 4, 5) : p.line('M-6,-78 Q0,-72 6,-78', .55 * s); } else p.ink('M-25,-92 L25,-92 C28,-70 14,-64 0,-64 C-14,-64 -28,-70 -25,-92Z');
    const h = o.hat; if (!h || o.hair) p.ink('M-25,-86 C-30,-122 30,-122 25,-86 C20,-98 12,-102 0,-102 C-12,-102 -20,-98 -25,-86Z');
    if (h === 'cap') { p.shape('M-25,-96 C-26,-122 26,-122 25,-96Z', .8 * s); p.line('M-25,-96 L38,-95', 1.3 * s); }
    if (h === 'wool') { p.shape('M-28,-95 C-32,-130 32,-130 28,-95Z', .8 * s); p.line('M-29,-95 L29,-95', 1.7 * s ** .3); p.dot(0, -125, 8); }
    if (h === 'brim') { p.shape('M-20,-100 C-18,-128 18,-128 20,-100Z', .8 * s); p.shape('M-40,-100 Q0,-112 40,-100 Q0,-88 -40,-100Z', .8 * s); }
    if (h === 'cook') { p.shape('M-20,-98 L-21,-112 C-40,-116 -28,-140 -13,-132 C-8,-144 10,-144 14,-132 C30,-140 40,-116 21,-112 L20,-98Z', .8 * s); }
  }, o.flip);

  /* a face at a dark window */
  const peep = (p, x, y, s, hat, oh) => p.at(x, y, s, 0, () => { p.oval(0, 0, 25, 26, .95); p.dot(-9, 3, 3.6, 4.8); p.dot(9, 3, 3.6, 4.8); oh ? p.dot(0, 14, 4, 5) : p.line('M-6,12 Q0,18 6,12', .7); if (hat) { p.shape('M-27,-7 C-31,-40 31,-40 27,-7Z', .95); p.line('M-29,-7 L29,-7', 1.4); } else p.ink('M-25,0 C-30,-36 30,-36 25,0 C20,-12 12,-16 0,-16 C-12,-16 -20,-12 -25,0Z'); });

  /* ---------- the giant in town ---------- */
  /* a small bird that travels: it flies to the right, w says whether the wing is up or down */
  const swift = (p, x, y, s, r = 0, w = 1, flip) => p.at(x, y, s, r, () => {
    p.shape(soft([[-52, 4, 1], [-104, -18, 1], [-90, 6, 1], [-100, 28, 1], [-46, 26, 1]]), .85); p.shape(soft([[-60, 10], [-20, -30], [34, -38], [66, -10], [52, 28], [0, 40]]), .95); p.ink('M62,-20 L94,-6 L62,8Z');
    p.shape(w > 0 ? 'M-26,-6 C-60,-50 -56,-92 -40,-108 C-6,-92 24,-44 22,-4 C8,8 -14,8 -26,-6Z' : 'M-24,0 C-50,30 -56,70 -44,92 C-8,80 22,40 24,4 C8,-10 -12,-10 -24,0Z', .95); p.dot(46, -14, 5.5, 7);
  }, flip);
  const trunk = (p, x, y, s = 1) => p.at(x, y, s, 0, () => { p.line('M0,-44 L0,-80', .8); p.ink('M-19,-28 Q-19,-49 0,-49 Q19,-49 19,-28Z'); p.shape('M-40,-28 L40,-28 L40,30 L-40,30Z', .9); p.line('M-20,-14 L-20,16 M20,-14 L20,16', 1.3); });
  /* a dark window of four panes; the bars belong to the wall, so that they are no fields of their own */
  const pane = (p, x, y, w, h, g = 6) => { const a = (w - g) / 2, b = (h - g) / 2; for (const i of [0, 1]) for (const j of [0, 1]) p.ink(`M${x - w / 2 + i * (a + g)},${y + j * (b + g)} h${a} v${b} h${-a}Z`); };
  const arch = (p, x, y, w, h) => p.ink(`M${x - w / 2},${y + h} v${-h + w / 2} a${w / 2},${w / 2} 0 0 1 ${w},0 v${h - w / 2}Z`);
  const tiles = (p, list, s = 1, n = .75) => { for (const [x, y] of list) p.line(`M${x},${y} q${10 * s},${16 * s} ${20 * s},0 q${10 * s},${16 * s} ${20 * s},0`, n); };
  const chimney = (p, x, y, w, h) => { p.shape(`M${x - w / 2},${y - h} h${w} v${h} h${-w}Z`, .95); p.shape(`M${x - w / 2 - 9},${y - h - 16} h${w + 18} v22 h${-w - 18}Z`, .95); };
  /* the front of a town house from x, w wide, its top at y */
  const facade = (p, x, w, y, kind, n = 1) => {
    const m = x + w / 2, r = x + w, h = w * .5; p.shape({
      peak: `M${x},940 V${y + h} L${m},${y} L${r},${y + h} V940Z`,
      step: `M${x},940 V${y + h} h${w * .16} v${-h * .36} h${w * .17} v${-h * .36} h${w * .12} v${-h * .28} h${w * .1} v${h * .28} h${w * .12} v${h * .36} h${w * .17} v${h * .36} H${r} V940Z`,
      bell: `M${x},940 V${y + h} C${x + w * .3},${y + h} ${x + w * .2},${y + h * .2} ${m},${y} C${r - w * .2},${y + h * .2} ${r - w * .3},${y + h} ${r},${y + h} V940Z`,
      flat: `M${x},940 V${y} H${r} V940Z` }[kind], n);
    if (kind === 'peak') p.line(`M${x - 14},${y + h + 12} L${m},${y - 4} L${r + 14},${y + h + 12}`, 2.6 * n); if (kind === 'flat') p.shape(`M${x - 10},${y - 14} H${r + 10} V${y + 14} H${x - 10}Z`, n);
  };
  const cat = (p, x, y, s, flip) => p.at(x, y, s, 0, () => {        // sits with its back to us and looks up at her
    p.shape(limb([[34, -12], [78, 0], [92, 40], [70, 76]], [24, 22, 18]).d, .95); merge(p, [even([[0, -100], [30, -84], [52, -34], [50, 4], [0, 10]]), 'M-38,-130 L-38,-174 L-12,-152 Q0,-154 12,-152 L38,-174 L38,-130 C44,-78 -44,-78 -38,-130Z']); p.line('M-14,-60 Q0,-52 14,-60 M-18,-38 Q0,-28 18,-38 M-10,-128 Q0,-122 10,-128', .95);
  }, flip);

  const town = {
    back(p) {
      p.oval(500, 420, 112); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.06 + i * .11); p.line(`M${f1(500 + Math.cos(a) * 138)},${f1(420 + Math.sin(a) * 138)} L${f1(500 + Math.cos(a) * 176)},${f1(420 + Math.sin(a) * 176)}`, 1.3); }
      puffs(p, [[70, 236, 56], [140, 204, 64], [206, 236, 50], [140, 256, 90, 36]], .8, [[140, 208, 38, -2.6]]); puffs(p, [[1456, 330, 50], [1516, 300, 62], [1590, 330, 56], [1516, 350, 92, 34]], .8, [[1516, 302, 36, -2.6]]);
      p.shape(soft([[-30, 520, 1], [120, 440], [330, 430], [560, 500], [800, 520], [1000, 470], [1240, 430], [1460, 470], [1640, 520, 1]], true) + 'L1640,920 L-30,920Z', .8);
      p.line('M90,452 Q200,540 170,700 M-20,590 Q220,540 540,590 M1070,456 Q1040,540 1080,640 M1370,446 Q1470,540 1450,700 M1060,570 Q1300,520 1620,600', .75);
      /* the post comes by balloon and brings what a giant needs in the morning */
      p.at(1200, 0, 1, 0, () => {
        p.shape('M-34,322 C-168,244 -158,90 0,86 C158,90 168,244 34,322Z'); p.line('M-34,322 C-84,244 -80,120 0,86 C80,120 84,244 34,322', .9); p.line('M-34,322 L-50,412 M34,322 L50,412', .8);
        mini(p, 0, 470, .96, { hat: 'cap', l: 'up', r: 'up' }); p.shape('M-60,408 L60,408 L50,474 Q0,486 -50,474Z');
        p.line('M-48,478 L-74,552 M48,478 L74,552', .9); p.at(4, 578, 1, -.04, () => { p.shape('M-166,-16 C-90,-26 -60,-18 0,-20 C60,-22 110,-32 146,-20 C170,-8 170,14 146,20 C100,28 60,16 0,16 C-60,16 -90,22 -166,16 C-180,8 -180,-10 -166,-16Z'); p.shape('M-164,-18 L-82,-20 L-82,-64 L-164,-62Z', .95); p.line('M-144,-30 L-144,-50 M-123,-30 L-123,-50 M-102,-30 L-102,-50', 1.1); p.shape('M-172,-62 C-176,-84 -150,-92 -138,-82 C-130,-98 -104,-98 -96,-84 C-78,-92 -66,-72 -78,-60Z', .95); });
      });
      /* one family of birds asks the way */
      trunk(p, 984, 222, .86); swift(p, 984, 138, .8, .1, 1, true); swift(p, 838, 156, .8, .06, -1, true); trunk(p, 690, 230, .86); swift(p, 690, 142, .84, .06, 1, true);
    }, front(p) {
      facade(p, 128, 150, 520, 'peak'); p.dot(203, 598, 17);
      /* the church tower, as tall as she is */
      p.shape('M262,940 L262,392 L410,392 L410,940Z'); p.shape('M240,392 C250,330 316,300 336,196 C356,300 422,330 432,392Z'); tiles(p, [[316, 316], [290, 352], [346, 352]]); p.line('M336,196 L336,172', 1.3); p.oval(336, 184, 15, 15, .95); p.shape('M250,384 L422,384 L422,412 L250,412Z', .95); p.oval(336, 484, 58); p.line('M336,436 l0,8 M336,524 l0,8 M288,484 l8,0 M376,484 l8,0', 1.2); p.line('M336,484 L336,456 M336,484 L356,496', 1.4); p.dot(336, 484, 7);
      p.ink('M296,664 L296,610 Q296,570 336,570 Q376,570 376,610 L376,664Z'); mini(p, 336, 712, 1.02, { r: 'up', hat: 'cap' }); p.shape('M270,656 L402,656 L394,720 L278,720Z'); p.line('M304,670 L306,708 M336,670 L336,708 M368,670 L366,708', 1);
      /* the bird with the map on the tip of the tower */
      p.at(326, 96, 1, 0, () => { p.shape(soft([[-30, 18, 1], [-104, 40, 1], [-96, 62, 1], [-30, 48, 1]]), .9); p.shape(soft([[2, -66], [40, -44], [50, 0], [44, 38], [8, 58], [-34, 40], [-48, 4], [-36, -44]])); p.line('M-14,60 L-14,74 M18,60 L18,74', 1.2); beads(p, 10, -24, 19, .56); p.ink('M0,-14 Q12,-20 24,-14 L12,4Z'); p.shape('M-36,0 C-50,30 -20,56 26,44 C10,30 -4,14 -8,-2 C-16,-10 -30,-8 -36,0Z', .9); });
      p.at(424, 142, 1, .1, () => { p.shape('M-66,-40 L-22,-52 L22,-40 L66,-52 L66,38 L22,50 L-22,38 L-66,50Z'); p.line('M-22,-52 L-22,38 M22,-40 L22,50', .75); p.line('M-52,24 Q-40,-10 -30,0 M-12,8 Q0,16 10,-4', 1.1); p.line('M36,-28 l18,16 M54,-28 l-18,16', 1.2); });
      p.shape('M430,940 V680 H1180 V940Z', .9);
      /* a cloud for a scarf */
      const band = [[480, 672, 44], [548, 660, 50], [622, 682, 48], [700, 694, 52], [782, 700, 50], [862, 698, 52], [942, 686, 50], [1016, 668, 50]];
      puffs(p, [[1110, 730, 48], [1150, 772, 44], [1122, 822, 52], [1160, 862, 48], [1104, 880, 48], [1124, 760, 40, 90]], 1.05, [[1150, 772, 26, -.6], [1118, 826, 32, 1.2]]);
      puffs(p, [...band, [780, 690, 300, 24], [980, 670, 60, 20], [560, 672, 60, 20]], 1.05, [[622, 686, 28, .9], [782, 694, 32, -2.6], [942, 688, 30, .7], [548, 656, 30, -2.6]]);
      puffs(p, [[1078, 640, 40], [1112, 664, 42], [1084, 696, 42], [1056, 668, 40]], 1.05, [[1086, 668, 22, -2.6]]);
      /* two rows of houses below her chin */
      facade(p, 440, 120, 712, 'peak'); facade(p, 560, 130, 724, 'step'); facade(p, 690, 124, 716, 'peak'); facade(p, 814, 130, 728, 'step'); facade(p, 944, 120, 712, 'peak');
      facade(p, 386, 124, 776, 'step'); pane(p, 448, 830, 36, 50); facade(p, 510, 140, 792, 'peak'); p.oval(580, 862, 24, 24, .95); facade(p, 650, 146, 768, 'bell'); pane(p, 700, 852, 34, 48); pane(p, 748, 852, 34, 48); p.dot(723, 816, 10);
      facade(p, 796, 130, 792, 'step'); arch(p, 861, 846, 44, 66); facade(p, 926, 138, 780, 'peak'); pane(p, 995, 846, 36, 48);
      facade(p, 1206, 140, 640, 'bell'); pane(p, 1242, 726, 30, 48); p.dot(1276, 686, 11);
      /* big roofs close to us */
      p.shape('M1130,940 L1238,776 L1660,776 L1660,940Z', 1.15); p.line('M1224,776 L1660,776', 2.4); tiles(p, [[1250, 830], [1330, 870], [1420, 826], [1200, 884], [1500, 868]], 1.3, .9); chimney(p, 1390, 778, 92, 96);
      chimney(p, 80, 850, 84, 110); p.shape('M-30,940 L-30,812 L300,812 L400,940Z', 1.15); p.line('M-30,812 L314,812', 2.4); cat(p, 214, 808, .92, true); tiles(p, [[40, 866], [150, 880], [236, 852], [300, 896]], 1.3, .9);
    },
  };

  /* ---------- the harbour is her bathtub ---------- */
  const gull = (p, x, y, s, n = 1.1) => p.line(`M${x - 40 * s},${y - 6 * s} Q${x - 22 * s},${y - 26 * s} ${x},${y} Q${x + 22 * s},${y - 26 * s} ${x + 40 * s},${y - 6 * s}`, n);
  const ringed = (p, x, y, r) => { p.oval(x, y, r, r, .9); p.line(`M${x - r * .55},${y - r * .1} A${r * .6},${r * .6} 0 0 1 ${x - r * .05},${y - r * .58}`, .8); };
  const bath = {
    back(p) {
      p.shape('M-20,-20 H1620 V262 H-20Z', .7); puffs(p, [[640, 236, 44], [708, 206, 60], [786, 190, 70], [870, 214, 58], [936, 240, 40], [780, 246, 150, 26]], .8, [[786, 190, 44, -2.6]]); 
      p.shape('M-20,262 H1620 V920 H-20Z', .8);
      /* rings in the water, she is their middle */
      p.line('M960,300 q30,-12 60,0 t60,0 M560,330 q30,-12 60,0 t60,0 M1430,320 q30,-12 60,0 t60,0', .8); for (const [a, b] of [[760, 250], [560, 184], [380, 122]]) p.oval(800, 670, a, b, .9);
      /* the town at the left and its crane, which holds the towel */
      p.shape(soft([[-30, 230, 1], [90, 190], [220, 220], [330, 300], [400, 372, 1]], true) + 'L-30,470Z', .8); for (const [x, w, y, k] of [[-20, 84, 300, 'step'], [64, 80, 270, 'peak'], [290, 76, 320, 'step']]) { within(p, `M${x - 20},100 H${x + w + 20} V452 H${x - 20}Z`, () => facade(p, x, w, y, k, .9)); pane(p, x + w / 2, y + 66, 28, 40); }
      p.shape(soft([[-30, 440, 1], [180, 436], [400, 424, 1], [430, 470, 1], [200, 494], [-30, 500, 1]]), .95);
      p.shape('M186,446 L206,110 L250,110 L270,446Z'); p.line('M204,400 L256,336 L212,276 L250,216 L216,166', 1); p.shape('M120,92 H560 V122 H120Z'); p.shape('M120,84 H176 V156 H120Z', .95); p.line('M228,92 L228,44 L520,92 M228,44 L150,84', 1); p.ink('M186,122 H270 V200 H186Z'); peep(p, 228, 170, 1, 1); p.shape('M180,192 H276 V212 H180Z', .95);
      p.line('M486,122 L486,176', 1.2); p.line('M486,176 L424,214 M486,176 L546,214', .9); p.shape(soft([[420, 212, 1], [484, 220], [550, 212, 1], [556, 330], [546, 452, 1], [510, 440], [470, 456], [426, 444, 1], [416, 330]])); p.line('M418,372 Q486,386 554,372 M420,404 Q486,418 551,404', .9); p.at(486, 296, 1.1, 0, () => p.shape(HEART, .85)); p.line('M432,452 l-2,18 M456,456 l-2,18 M484,454 l0,18 M512,446 l2,18 M538,452 l2,18', 1);
      /* the lighthouse, far out on its rock */
      p.at(270, 88, .7, 0, () => { p.shape(soft([[1090, 430, 1], [1130, 376], [1210, 350], [1300, 362], [1390, 400], [1440, 430, 1], [1280, 452]])); p.shape('M1200,372 L1218,150 L1282,150 L1300,372 Q1250,390 1200,372Z'); p.line('M1213,210 Q1250,222 1287,210 M1207,286 Q1250,300 1293,286', 1); p.shape('M1206,136 H1294 V158 H1206Z', .95); p.shape('M1222,92 H1278 V136 H1222Z', .95); p.shape('M1212,94 Q1250,36 1288,94Z', .95); p.ink('M1240,372 v-34 a11,11 0 0 1 22,0 v36Z'); p.dot(1250, 114, 12, 15); });
      gull(p, 1030, 150, 1); gull(p, 1350, 190, .9); gull(p, 600, 130, .8);
      /* the ferry: everybody wants to see her */
      p.at(1296, 590, .96, 0, () => { p.shape('M58,-128 L64,-196 L112,-196 L116,-128Z', .95); p.line('M62,-172 L114,-172', 2.2); ringed(p, 104, -232, 21); ringed(p, 146, -272, 28); ringed(p, 92, -292, 19);
        mini(p, -92, -126, .84, { l: 'up', r: 'down', hat: 'wool' }); mini(p, -14, -126, .84, { l: 'up', r: 'up' }); p.shape('M-124,-136 H128 V-66 H-124Z', .95); for (const x of [-84, -30, 24, 78]) p.dot(x, -98, 14);
        p.shape(soft([[-206, -84, 1], [-80, -66], [60, -66], [166, -78, 1], [152, -20], [134, 20, 1], [-132, 20, 1], [-176, -24]])); p.line('M-188,-46 Q0,-22 158,-46', .9); p.dot(-150, -26, 8); });
      p.line('M1130,640 q22,12 44,0 t44,0 M1290,652 q22,12 44,0 t44,0', 1);
    }, front(p) {
      p.oval(800, 802, 530, 156, .95);
      /* a tug brings the soap, its funnel blows bubbles */
      ringed(p, 250, 482, 22); ringed(p, 206, 436, 30); ringed(p, 272, 408, 19); ringed(p, 154, 496, 20);
      p.at(300, 700, 1, 0, () => { p.shape('M-78,-104 L-74,-176 L-24,-176 L-20,-104Z'); p.line('M-77,-150 L-21,-150', 2.2); p.shape('M-20,-148 H78 V-60 H-20Z'); p.shape('M-34,-166 H94 V-144 H-34Z', .95); p.ink('M-4,-136 H64 V-76 H-4Z'); peep(p, 30, -98, .92, 1);
        p.shape(soft([[-150, -92, 1], [-60, -70], [60, -70], [140, -104, 1], [136, -20], [104, 40, 1], [-104, 40, 1], [-140, -20]]), 1.05); p.line('M-146,-52 Q0,-26 138,-62', .95); for (const x of [-84, -10, 64]) { p.oval(x, -2, 23, 23, .95); p.dot(x, -2, 9); } });
      p.at(520, 676, 1.1, -.08, () => { p.shape(soft([[-86, -40], [0, -54], [86, -40], [96, 6], [86, 50], [0, 60], [-86, 50], [-96, 6]]), 1.05); p.shape(soft([[-54, -22], [0, -30], [54, -22], [60, 6], [54, 30], [0, 36], [-54, 30], [-60, 6]]), .85); p.at(0, 4, .62, 0, () => p.ink(HEART)); });
      /* somebody looks out of the foam */
      p.shape(limb([[1090, 760], [1090, 660], [1088, 612], [1056, 590]], 40).d); p.oval(1056, 590, 27, 30); bead(p, 1050, 590, .85); p.line('M1071,650 L1110,650', .9);
      puffs(p, [[640, 706, 48], [706, 690, 52], [776, 702, 48], [846, 690, 54], [920, 704, 50], [988, 692, 52], [1052, 712, 46], [1110, 734, 36], [590, 736, 38], [840, 740, 280, 46]], 1.05, [[706, 690, 32, -2.6], [848, 690, 34, -2.6], [988, 694, 32, -2.6]]); ringed(p, 700, 634, 20); ringed(p, 1006, 628, 19);
      p.shape(soft([[-30, 748, 1], [120, 734], [260, 746], [420, 736], [600, 752], [800, 740], [1000, 754], [1200, 740], [1400, 752], [1640, 738, 1]], true) + 'L1640,940 L-30,940Z', 1.05); p.line('M330,784 q26,-12 52,0 t52,0 M640,790 q26,-12 52,0 t52,0 M940,786 q26,-12 52,0 t52,0', .9);
      /* we stand on the quay with the others */
      p.shape(soft([[-30, 838, 1], [400, 822], [800, 818], [1200, 822], [1640, 838, 1]], true) + 'L1640,940 L-30,940Z', 1.15); p.line('M-30,872 Q800,846 1640,872', .9); p.line('M170,866 L168,900 M430,858 L429,900 M690,854 L690,900 M950,854 L950,900 M1210,858 L1211,900 M1450,864 L1452,900', .9);
      for (const x of [560, 1020]) { p.shape(`M${x - 24},836 C${x - 18},800 ${x - 18},790 ${x - 20},780 L${x + 20},780 C${x + 18},790 ${x + 18},800 ${x + 24},836 Q${x},846 ${x - 24},836Z`); p.shape(`M${x - 34},770 Q${x},758 ${x + 34},770 V784 Q${x},796 ${x - 34},784Z`, .95); } p.tube('M582,796 Q790,836 998,796', 17); for (const [x, s, o] of [[1196, 1.42, { hat: 'wool', l: 'up' }], [1286, 1.12, { hat: 'cap', l: 'down', r: 'up' }]]) mini(p, x, 872, s, { ...o, back: 1 });
    },
  };

  /* ---------- she looks through the open back of a doll's house ---------- */
  /* A mouse in clothes, feet at 0,0, about 176 high with its ears. hold(p) is drawn over it. */
  const mouse = (p, x, y, s, o = {}) => p.at(x, y, s, o.lean || 0, () => {
    if (!o.bust) { p.line('M22,-14 C70,0 84,-30 66,-52', 1.5); p.both(() => p.dot(15, -5, 15, 8)); }
    if (!o.bust) merge(p, ['M-36,-10 C-38,-48 -26,-76 0,-76 C26,-76 38,-48 36,-10Z', limb(REACH[o.l || 'down'].map(q => [-q[0] * 1.15, q[1] * 1.08]), 19).d, limb(REACH[o.r || 'down'].map(q => [q[0] * 1.15, q[1] * 1.08]), 19).d], .95); o.dress?.(p);
    p.both(() => { p.oval(42, -146, 31, 32, .95); p.line('M30,-146 A14,15 0 0 1 54,-150', .7); });
    p.shape(even([[0, -146], [38, -136], [52, -106], [32, -80], [0, -70]])); o.shut ? (nap(p, -22, -108, 9), nap(p, 22, -108, 9)) : beads(p, 0, -110, 22, .5, o.look || 0, o.up || 0); p.dot(0, -92, 8, 6); o.oh ? p.dot(0, -79, 5, 5) : smile(p, 0, -84, 9, .8); o.hat?.(p); o.hold?.(p);
  }, o.flip);
  const dolls = {
    back(p) {
      p.shape('M-20,-20 H1620 V920 H-20Z'); for (const x of [70, 330, 800, 1270, 1530]) p.line(`M${x},-20 V640`, .75); p.shape('M-20,640 H1620 V920 H-20Z', .85);
      p.shape('M560,60 H1040 V420 H560Z', .9); p.line('M800,60 V420 M560,240 H1040', .9); p.shape('M530,30 H1070 V62 H530Z', .9);
      p.both(() => {}); p.shape(soft([[520, 40, 1], [650, 40, 1], [640, 200], [590, 330], [530, 440, 1], [500, 250]]), .9); p.shape(soft([[1080, 40, 1], [950, 40, 1], [960, 200], [1010, 330], [1070, 440, 1], [1100, 250]]), .9);
    }, front(p) {
      /* both halves of the front stand open like doors */
      for (const m of [0, 1]) p.at(m * 1600, 0, 1, 0, () => { p.shape('M142,214 L-40,140 V960 L142,892Z', 1.1); p.ink('M104,300 L67,291 V356 L104,362Z M57,289 L20,280 V348 L57,354Z M104,372 L67,367 V433 L104,436Z M57,365 L20,360 V430 L57,433Z'); p.shape('M112,436 L10,428 V470 L112,476Z', .95); p.ink('M104,600 L67,597 V673 L104,673Z M57,597 L20,594 V672 L57,673Z M104,684 L67,684 V757 L104,756Z M57,684 L20,684 V760 L57,758Z'); }, !!m);
      p.shape('M-20,884 H1620 V940 H-20Z');
      const L = 172, R = 1072, W = 356, H1 = 244, B1 = 466, H2 = 492, B2 = 862;
      /* upstairs left: too early for the smallest */
      within(p, `M${L},${H1} h${W} V${B1} h${-W}Z`, () => {
        p.shape(`M${L - 9},${H1 - 9} h${W + 18} V${B1 + 9} h${-W - 18}Z`); p.oval(440, 316, 38, 38, .9); p.line('M424,302 A22,22 0 1 0 456,332 A20,20 0 0 1 424,302', .9);
        p.shape('M196,480 V330 Q196,300 226,300 Q256,300 256,330 V480Z'); p.shape(soft([[250, 392], [262, 356], [330, 352], [350, 380], [344, 420, 1], [250, 420, 1]]), .95); mouse(p, 304, 454, .92, { r: 'up', oh: 1, up: -2, hat: p => { p.shape(soft([[-40, -128, 1], [-10, -176], [44, -186], [82, -150, 1], [44, -152], [38, -130, 1]]), .95); p.oval(84, -142, 14, 14, .9); } });
        p.shape(soft([[250, 420, 1], [340, 398], [440, 404], [500, 420, 1], [508, 480, 1], [250, 480, 1]])); p.line('M330,401 L322,470 M412,402 L418,470', .9); p.shape('M492,480 V390 Q492,370 508,370 Q524,370 524,390 V480Z', .95);
      });
      /* downstairs left: soup for a very big guest */
      within(p, `M${L},${H2} h${W} V${B2} h${-W}Z`, () => {
        p.shape(`M${L - 9},${H2 - 9} h${W + 18} V${B2 + 9} h${-W - 18}Z`); p.shape(`M${L - 9},824 h${W + 18} v60 h${-W - 18}Z`, .9);
        p.shape('M180,598 H352 V616 H180Z', .95); p.shape('M196,598 L196,556 L262,538 L284,598Z', .95); p.dot(222, 574, 7); p.dot(250, 584, 6); p.shape('M302,598 V548 H342 V598Z', .95); p.line('M302,564 H342', 1);
        p.shape('M368,700 H540 V850 H368Z'); p.shape('M392,744 H512 V826 H392Z', .9); p.line('M392,722 H512', 1.4); p.shape('M382,700 V628 H526 V700 Q454,716 382,700Z'); p.shape('M372,612 H536 V634 H372Z', .95); p.line('M420,588 q-14,-18 0,-34 t0,-34 M476,588 q-14,-18 0,-34 t0,-34', .9);
        p.shape('M210,806 H326 V832 H210Z', .95); p.line('M224,832 V850 M312,832 V850', 1.4); mouse(p, 268, 806, 1, { l: 'down', r: 'out', dress: p => p.line('M-20,-66 Q0,-44 20,-66 M-32,-34 Q0,-22 32,-34', .9), hat: p => p.shape('M-24,-138 L-26,-156 C-54,-162 -38,-200 -16,-190 C-8,-208 14,-206 18,-190 C40,-200 54,-162 26,-156 L24,-138 Q0,-132 -24,-138Z', .95), hold: p => { p.line('M66,-62 L96,-104', 1.8); p.shape(ring(104, -118, 21, 15), .95); } });
      });
      /* upstairs right: not a good moment */
      within(p, `M${R},${H1} h${W} V${B1} h${-W}Z`, () => {
        p.shape(`M${R - 9},${H1 - 9} h${W + 18} V${B1 + 9} h${-W - 18}Z`); p.line(`M${R},408 H1430`, .8); mouse(p, 1206, 436, .96, { oh: 1, up: -2, look: -2, bust: 1, hat: p => { p.shape('M-44,-124 C-62,-190 62,-190 44,-124 Q0,-140 -44,-124Z', .95); p.line('M-14,-160 l6,8 M12,-160 l-4,9', 1); } });
        p.tube('M1370,250 V300 Q1370,320 1346,320', 14); p.shape('M1306,344 Q1330,304 1360,344Z', .95); p.line('M1318,358 l-4,14 M1334,358 l0,16 M1350,358 l4,14', 1);
        p.shape('M1110,400 H1360 C1362,460 1330,480 1300,480 H1170 C1140,480 1108,460 1110,400Z'); puffs(p, [[1130, 406, 26], [1166, 398, 30], [1212, 408, 28], [1256, 398, 31], [1302, 402, 28], [1340, 410, 24], [1230, 414, 110, 18]], .95, [[1166, 398, 18, -2.6], [1256, 400, 18, -2.6]]); ringed(p, 1290, 330, 15); ringed(p, 1118, 326, 17);
      });
      /* downstairs right: her portrait */
      within(p, `M${R},${H2} h${W} V${B2} h${-W}Z`, () => {
        p.shape(`M${R - 9},${H2 - 9} h${W + 18} V${B2 + 9} h${-W - 18}Z`); p.shape(`M${R - 9},824 h${W + 18} v60 h${-W - 18}Z`, .9);
        p.line('M1130,730 L1104,852 M1250,730 L1276,852 M1190,560 L1190,530', 1.8); p.shape('M1096,556 H1284 V744 H1096Z'); p.at(1190, 656, 1, 0, () => { p.shape('M-60,64 C-84,-90 84,-90 60,64Z', .95); p.shape(even([[0, -42], [40, -30], [42, 12], [22, 44], [0, 52]]), .95); p.dot(-17, 6, 6, 8); p.dot(17, 6, 6, 8); smile(p, 0, 24, 13, 1); }); p.shape('M1086,744 H1294 V764 H1086Z', .95);
        mouse(p, 1356, 852, 1.04, { l: 'out', look: -2, dress: p => p.line('M-34,-22 L34,-22 M-36,-40 L36,-40', .9), hat: p => { p.shape(soft([[-44, -134, 1], [-30, -166], [20, -176], [56, -150], [40, -132, 1]]), .95); p.line('M4,-174 L8,-188', 1.4); }, hold: p => { p.line('M-58,-60 L-98,-88', 1.7); p.ink('M-92,-90 Q-116,-94 -122,-108 Q-104,-110 -92,-90Z'); } });
      });
      /* tea in the middle, right under her chin */
      const mid = 'M546,676 H1054 V862 H546Z'; within(p, mid, () => {
        p.shape('M530,660 H1070 V880 H530Z'); p.shape('M530,838 H1070 V890 H530Z', .9);
                p.shape('M668,776 H932 L956,868 H644Z'); p.line('M712,790 L700,868 M888,790 L900,868', .85); p.shape('M738,776 V720 Q800,704 862,720 V776Z'); p.shape('M738,744 C738,700 862,700 862,744 Q846,762 832,744 Q816,764 800,744 Q784,764 768,744 Q754,762 738,744Z', .95); p.oval(800, 702, 17, 17, .95);
        const cup = p => p.shape('M50,-92 H86 L80,-60 H56Z', .95); mouse(p, 616, 852, .96, { r: 'out', up: -2, hold: cup }); mouse(p, 984, 852, .96, { r: 'out', up: -2, flip: 1, dress: p => p.line('M-34,-30 Q0,-18 34,-30', .9), hold: cup });
      });
      /* the walls and floors are one single piece with holes */
      const hole = (x, y, w, b, q = 0) => `M${x + q},${y} Q${x},${y} ${x},${y + q} V${b} H${x + w} V${y + q} Q${x + w},${y} ${x + w - q},${y}Z`;
      p.shape(`M142,204 H1458 V892 H142Z ${hole(L, H1, W, B1, 26)} ${hole(L, H2, W, B2, 26)} ${hole(R, H1, W, B1, 26)} ${hole(R, H2, W, B2, 26)} ${hole(546, 230, 508, 646, 120)} ${hole(546, 676, 508, 862)}`, 1.1);
      p.shape('M1130,60 V-20 H1210 V60Z'); p.shape('M84,214 L330,18 H1270 L1516,214Z', 1.15); p.line('M330,18 H1270', 2.2); p.oval(800, 118, 54, 54); p.at(800, 122, .92, 0, () => p.shape(HEART, .9)); tiles(p, [[380, 80], [300, 146], [470, 150], [560, 86], [1010, 84], [1100, 150], [1220, 92], [1290, 160], [640, 168], [920, 168]], 1.3, .9);
      /* what lies about on the floor of a big room */
      p.shape('M1440,760 L1560,730 L1680,760 V940 H1440Z', 1.2); p.line('M1440,762 L1560,796 L1680,762 M1560,796 V940', 1); p.at(1500, 852, 1, .1, () => p.shape(star(38, .54), .95)); p.oval(56, 838, 116, 116, 1.2); p.line('M-40,776 Q50,880 170,816 M10,730 Q-20,850 40,952', 1);
    },
  };

  /* ---------- as tall as the mountains ---------- */
  const fir = (p, x, y, s, n = .95) => p.at(x, y, s, 0, () => { p.shape('M-12,0 V-30 H12 V0Z', n); p.shape('M0,-190 L34,-130 L20,-132 L52,-80 L34,-82 L70,-22 Q0,-8 -70,-22 L-34,-82 L-52,-80 L-20,-132 L-34,-130Z', n); });
  const tent = (p, x, y, s, flip) => p.at(x, y, s, 0, () => { p.shape('M-20,-118 L64,-112 L132,0 L78,4Z'); p.shape('M-20,-118 L78,4 L-112,4Z'); p.ink('M-20,-84 L16,2 L-52,2Z'); p.line('M20,-114 L104,2', .9); p.line('M-20,-118 L-26,-134', 1.4); }, flip);
  const peak = (p, x, y, w, h, cap, n = .9) => {                  // a mountain with snow on it; its foot is far below
    p.shape(`M${x - w * .5},${y + h} L${x - w * .22},${y + h * .42} L${x - w * .15},${y + h * .36} L${x},${y} L${x + w * .13},${y + h * .28} L${x + w * .2},${y + h * .34} L${x + w * .5},${y + h}Z`, n);
    const a = [x - w * .22 * cap / .42, y + h * cap], b = [x + w * .24 * cap / .42, y + h * cap], v = (b[0] - a[0]) / 6; p.shape(`M${x},${y} L${b[0]},${b[1]} L${b[0] - v},${b[1] - v * .5} L${b[0] - v * 2},${b[1] + v * .9} L${b[0] - v * 3},${b[1] - v * .5} L${b[0] - v * 4},${b[1] + v * .7} L${b[0] - v * 5},${b[1] - v * .6} L${a[0]},${a[1]}Z`, n);
  };
  /* the goat that knits, sits at 0,0, looks to the right and up */
  const goat = p => {
    p.shape(limb([[-70, -30], [-120, -50], [-140, -86]], [46, 40, 26]).d); p.shape(soft([[-10, -236], [54, -214], [92, -120], [100, -30], [70, 0], [-70, 0], [-104, -34], [-94, -130], [-60, -214]])); p.both(() => p.shape(soft([[30, -44], [86, -52], [124, -26], [120, 4, 1], [30, 4, 1]]), .95)); p.both(() => p.ink('M92,4 L88,-22 Q110,-34 122,-14 L121,4Z'));
    p.at(4, -262, 1, .1, () => {
      p.both(() => { const t = limb([[20, -52], [34, -106], [78, -134], [120, -116], [130, -72]], [38, 36, 30, 22, 8]); p.shape(t.d); for (const q of [.2, .36, .52, .68]) { const e = t.cut(q).split(/[ MQ]+/); p.line(`M${e[3]} L${t.at(q).map(f1)}`, 1); } }); p.both(() => p.shape(soft([[44, -24, 1], [84, -44], [122, -20, 1], [92, 2], [50, 0, 1]]), .95));
      p.shape('M-20,70 C-24,110 -10,128 2,146 C12,126 24,108 20,70Z', .95); p.shape(even([[0, -72], [44, -62], [58, -16], [42, 42], [26, 76], [0, 86]])); p.shape(soft([[-34, -60, 1], [-26, -88], [0, -74], [22, -92], [36, -60, 1], [16, -40], [2, -56], [-18, -38]]), .95);
      p.both(() => p.oval(28, 0, 25, 25, 1)); p.line('M-5,-2 Q0,-8 5,-2', 1); p.dot(33, -4, 8, 11); p.dot(-23, -4, 8, 11); p.shine(30, -9, 3); p.shine(-26, -9, 3); p.dot(-10, 54, 4, 6, .4); p.dot(10, 54, 4, 6, -.4); smile(p, 0, 66, 12);
    });
  };
  const peaks = {
    back(p) {
      p.oval(1062, 312, 70); puffs(p, [[1420, 330, 50], [1486, 296, 64], [1560, 326, 54], [1480, 346, 92, 32]], .8, [[1486, 298, 38, -2.6]]); puffs(p, [[430, 210, 38], [484, 190, 48], [538, 214, 38], [484, 226, 70, 24]], .8, [[484, 192, 28, -2.6]]);
      peak(p, 160, 130, 700, 620, .3, .8); peak(p, 1400, 250, 760, 560, .32, .8); peak(p, 560, 330, 560, 480, .3, .85); peak(p, 1130, 380, 520, 440, .3, .85);
      p.shape(soft([[-30, 640, 1], [300, 560], [800, 620], [1200, 560], [1640, 640, 1]], true) + 'L1640,920 L-30,920Z', .9);
      /* the cable railway: a cabin, and the hat that has just been finished */
      p.line('M-20,92 Q800,40 1620,96', 1.3); p.line('M-20,70 Q800,18 1620,74', .8);
      p.at(1220, 74, 1, 0, () => { p.shape('M-30,-20 H30 V6 H-30Z', .95); p.line('M0,6 V52', 1.6); p.shape(soft([[-92, 60], [0, 46], [92, 60], [102, 120], [88, 190], [0, 200], [-88, 190], [-102, 120]])); p.ink('M-84,70 H-4 V142 H-84Z M8,70 H86 V142 H8Z'); peep(p, -43, 112, 1, 1); peep(p, 46, 114, 1, 0, 1); p.line('M-96,152 Q0,164 96,152', .9); });
      p.at(800, 0, 1, 0, () => { p.shape('M-28,30 H28 V58 H-28Z', .95); p.line('M0,58 V80', 1.6);
        p.shape('M-158,214 C-170,110 -90,72 0,72 C90,72 170,110 158,214Z'); p.line('M-150,166 L-120,142 L-90,166 L-60,142 L-30,166 L0,142 L30,166 L60,142 L90,166 L120,142 L150,166 M-157,190 Q0,204 157,190 M-132,116 Q0,134 132,116', .95);
        p.shape(soft([[-172, 204], [-90, 216], [0, 220], [90, 216], [172, 204], [182, 232], [166, 254], [80, 264], [0, 266], [-80, 264], [-166, 254], [-182, 232]])); p.line('M-136,222 l-2,24 M-96,228 l-2,24 M-52,232 l0,24 M0,232 l0,24 M52,232 l0,24 M96,228 l2,24 M136,222 l2,24', 1); p.shape(bumps(0, 76, 36, 33, 9, .16)); });
      p.line('M628,240 C590,300 520,262 492,320 C462,392 520,440 470,486 C440,512 400,500 386,520', 1.3);
    }, front(p) {
      /* on the left the goat on its rock, on the right the camp */
      p.shape(soft([[-30, 560, 1], [60, 600], [150, 640, 1], [250, 628], [420, 636], [500, 660, 1], [520, 720], [580, 800], [640, 940, 1]], true) + 'L-30,940Z', 1.05); p.shape(soft([[-30, 560, 1], [60, 600], [150, 640, 1], [250, 628], [420, 636], [500, 660, 1], [470, 700, 1], [420, 676, 1], [370, 716, 1], [310, 680, 1], [240, 728, 1], [170, 690, 1], [100, 720, 1], [40, 660, 1], [-30, 690, 1]]), .95);
      p.at(296, 660, 1.02, 0, () => goat(p));
      p.at(296, 660, 1.02, 0, () => {
        p.shape(soft([[-24, -140, 1], [36, -140, 1], [40, -104], [34, -72, 1], [4, -78], [-24, -72, 1], [-30, -104]]), .95); p.line('M-12,-122 l8,10 l8,-10 l8,10 l8,-10 M-12,-100 l8,10 l8,-10 l8,10 l8,-10', .9);
        p.line('M40,-160 L-86,-92 M-28,-160 L98,-92', 1.9); p.dot(-88, -91, 9); p.dot(100, -91, 9); p.line('M6,-142 C40,-170 60,-130 92,-142', 1.2); arm(p, [[-82, -176], [-102, -126], [-84, -96], [-46, -112]], [44, 44, 40, 34], .95); arm(p, [[84, -176], [112, -130], [96, -96], [58, -112]], [44, 44, 40, 34], .95); });
      p.oval(470, 640, 46); p.line('M442,620 Q470,604 496,618 M436,644 Q470,622 504,644 M448,666 Q474,650 496,664', 1);
      p.shape(soft([[960, 940, 1], [1010, 780], [1056, 700], [1070, 610, 1], [1130, 590], [1200, 606, 1], [1240, 650], [1340, 646], [1470, 600], [1640, 560, 1]], true) + 'L1640,940Z', 1.05); p.shape(soft([[1056, 700, 1], [1070, 610, 1], [1130, 590], [1200, 606, 1], [1240, 650], [1340, 646], [1470, 600], [1640, 560, 1], [1640, 690, 1], [1540, 670, 1], [1480, 710, 1], [1390, 690, 1], [1320, 730, 1], [1240, 696, 1], [1170, 726, 1], [1110, 676, 1]]), .95);
      tent(p, 1330, 668, .98); mini(p, 1130, 612, 1.06, { l: 'out', hat: 'wool', oh: 1 }); p.at(1130, 612, 1.06, 0, () => p.shape('M-56,-74 L-104,-100 L-104,-36 L-56,-58Z', .95));
      mini(p, 1218, 660, .9, { hat: 'wool', r: 'up', l: 'down' });
      /* the hills below her chin, with a hut */
      const hill = soft([[380, 940, 1], [424, 760], [500, 684], [640, 664], [800, 656], [960, 664], [1100, 684], [1180, 760], [1220, 940, 1]], true) + 'Z'; p.shape(hill, 1.05); within(p, hill, () => p.line('M400,776 L480,742 L540,780 L606,740 L670,780 L740,738 L806,776 L876,738 L944,778 L1010,740 L1080,780 L1140,744 L1220,780', 1)); p.line(hill, 1.05);
      fir(p, 640, 876, .66); fir(p, 712, 850, .5); fir(p, 968, 884, .7); p.shape('M782,884 V812 H906 V884Z'); p.shape('M762,822 L790,764 H898 L926,822Z'); p.shape('M866,772 V738 H890 V772Z', .9); p.ink('M800,884 V840 H826 V884Z'); pane(p, 868, 838, 34, 28); p.line('M878,722 q-12,-14 0,-28', 1); p.line('M740,884 H950', 1);
      /* one more climber on the way up to her shoulder */
      p.line('M1078,618 C1050,690 1052,730 1062,790 S1050,880 1056,920', 1.2); mini(p, 1092, 868, .96, { hat: 'wool', l: 'up', r: 'up', back: 1, lean: -.12 });
      fir(p, 292, 934, .92, .9); fir(p, 104, 972, 1.6, .8); fir(p, 1262, 926, .92, .9); fir(p, 1466, 984, 1.7, .8);
    },
  };

  /* ---------- a bed in a matchbox ---------- */
  /* a ladybird from the side, looks to the right, about 150 long; its feet are at y 0 */
  const lady = (p, x, y, s, o = {}) => p.at(x, y, s, o.r || 0, () => {
    if (!o.bed) p.line('M-34,-10 L-42,0 M0,-8 L-2,2 M34,-10 L40,0', 1.5); p.shape(soft([[36, -12], [74, -16], [88, -44], [72, -74], [42, -72]]), .95); p.line('M66,-74 Q70,-98 86,-104 M54,-76 Q50,-98 60,-110', .95); p.dot(87, -105, 5); p.dot(61, -111, 5);
    p.shape('M-82,-8 C-86,-112 54,-120 58,-8 Q-10,4 -82,-8Z', 1); p.line('M-14,-88 Q8,-50 4,-4', .9); p.dot(-44, -34, 10); p.dot(-20, -62, 9); p.dot(24, -56, 9); p.dot(32, -26, 9); p.dot(-22, -22, 8);
    o.shut ? nap(p, 70, -46, 9) : bead(p, 70, -46, .52); smile(p, 74, -30, 6, .8); o.hold?.(p);
  }, o.flip);
  const nightcap = (p, x, y, s, r = 0, flip) => p.at(x, y, s, r, () => { p.shape(soft([[-44, 0, 1], [-20, -56], [36, -72], [86, -34, 1], [48, -30], [42, 0, 1]]), .95); p.shape(soft([[-50, -8], [0, -18], [50, -8], [48, 12], [0, 4], [-48, 12]]), .95); p.oval(88, -28, 15, 15, .95); }, flip);
  /* a table lamp, 0,0 is the middle of the lower rim of its shade */
  const shade = (p, n = 1) => { p.shape('M-150,-210 H150 L250,0 Q0,46 -250,0Z', n); p.line('M-172,-164 Q0,-130 172,-164 M-232,-38 Q0,8 232,-38', .9 * n); };
  const bed = {
    back(p) {
      p.shape('M-20,-20 H1620 V660 H-20Z'); for (const x of [520, 1090, 1480]) p.line(`M${x},-20 V640`, .7);
      /* the big lamp, and who puts it out */
      p.shape('M10,220 L-160,660 H640 L450,220Z', .85); p.shape('M196,230 H264 V640 H196Z', .95); p.at(230, 214, 1.06, 0, () => shade(p, 1.05)); p.line('M430,222 L430,470', 1.1); p.dot(430, 246, 8); lady(p, 430, 398, .74, { r: 1.571, flip: 1 });
      /* books as stairs, a snail sleeps on the landing */
      p.shape('M40,566 H420 V640 H40Z'); p.shape('M420,566 Q396,602 420,640 H456 V566Z', .9);  p.shape('M70,500 H380 V566 H70Z'); p.line('M112,500 V566 M136,500 V566', .9); p.shape('M20,446 H330 V500 H20Z'); p.line('M20,464 H330 M20,482 H330', .7);
      p.at(186, 446, 1, 0, () => { p.shape(soft([[-84, 0, 1], [-40, -26], [40, -30], [60, -70], [96, -74], [112, -44], [100, -10], [80, 0, 1]])); p.oval(-2, -58, 56, 54); p.line('M46,-30 A44,42 0 1 1 26,-92 A34,32 0 1 0 22,-34 A22,20 0 1 1 14,-74', .95); nap(p, 92, -46, 10); smile(p, 96, -26, 7, .8); nightcap(p, 84, -70, .62, .1); });
      /* the box itself stands upright: the head of the bed */
      p.shape('M520,650 V176 H1080 V650Z', 1.1); p.shape('M1080,176 L1116,152 V650 H1080Z', .95); p.shape('M520,176 L556,152 H1116 L1080,176Z', .95); p.shape('M552,208 H1048 V640 H552Z', .9);
      p.shape('M642,240 A58,58 0 1 0 668,342 A48,48 0 1 1 642,240Z', .95); starAt(p, 990, 300, 44, .2, .95); for (const [x, y, r, a] of [[716, 246, 21, -.2], [884, 246, 21, .2], [800, 238, 15, 0]]) p.at(x, y, 1, a, () => p.ink(star(r, .52)));
      p.shape(soft([[560, 650, 1], [566, 480], [640, 420], [800, 404], [960, 420], [1034, 480], [1040, 650, 1]]), 1); p.line('M600,520 Q616,500 640,496 M1000,520 Q984,500 960,496', .8);
      /* the clock sleeps as well */
      p.at(1226, 432, 1, 0, () => { p.both(() => { p.shape(limb([[92, 150], [132, 216]], [44, 34]).d); p.at(104, -178, 1, .55, () => { p.shape('M-66,24 C-66,-52 66,-52 66,24Z'); p.ink('M-12,-34 V-54 H12 V-34Z'); }); }); p.line('M0,-180 V-214', 1.6); p.shape('M-24,-240 H24 V-212 H-24Z', .95); p.oval(0, 0, 192); p.oval(0, 0, 156, 156, .9);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 134 : 128; p.line(`M${f1(Math.cos(a) * r)},${f1(Math.sin(a) * r)} L${f1(Math.cos(a) * 144)},${f1(Math.sin(a) * 144)}`, i % 3 ? 1 : 1.8); } nap(p, -56, 14, 26, 1.4); nap(p, 56, 14, 26, 1.4); p.line('M0,0 L-52,-72 M0,0 L64,-52', 1.9); p.dot(0, 0, 11); cheek(p, -84, 56, 24, 15); cheek(p, 84, 56, 24, 15); p.oval(0, 66, 15, 18, .95); });
      for (const [x, y, s] of [[1140, 142, .62], [1186, 78, .86]]) p.at(x, y, s, -.14, () => p.shape('M-30,-32 H32 V-12 L-2,16 H32 V38 H-34 V16 L2,-12 H-30Z', .95));
      p.shape('M-20,636 H1620 V920 H-20Z', 1.05);
    }, front(p) {
      p.shape('M-20,804 Q800,776 1620,804 V920 H-20Z', 1.05); p.shape('M-20,862 Q800,836 1620,862 V920 H-20Z', .95);
      /* a reel of thread is the bedside table on the bedside table */
      p.shape('M262,664 H418 V806 H262Z'); p.line('M262,694 L418,682 M262,722 L418,710 M262,750 L418,738 M262,778 L418,766', .9); p.shape('M240,790 Q340,776 440,790 V822 Q340,838 240,822Z'); p.shape('M240,642 Q340,628 440,642 V672 Q340,688 240,672Z');
      p.at(330, 560, .3, 0, () => { p.shape('M-22,20 H22 V216 H-22Z', .45); p.shape('M-90,216 H90 V262 H-90Z', .45); shade(p, .45); }); p.shape('M382,642 V600 H426 V642 Q404,650 382,642Z', .9); p.line('M426,610 q22,8 0,24', 1.1);
      /* drawer and quilt */
      p.shape('M520,646 H1080 L1196,800 H404Z'); p.shape(soft([[536, 652, 1], [660, 636], [800, 632], [940, 636], [1064, 652, 1], [1130, 730], [1176, 806, 1], [990, 822], [800, 826], [610, 822], [424, 806, 1], [470, 730]]), 1.05);
      p.line('M500,694 Q800,664 1100,694', 1); p.line('M462,752 Q800,732 1138,752 M622,680 L548,818 M742,673 L716,826 M858,673 L884,826 M978,680 L1052,818', .95); p.at(800, 712, .66, 0, () => p.shape(HEART, .95)); p.at(666, 786, 1, 0, () => p.shape(star(26, .54), .95)); p.at(934, 786, 1, 0, () => p.shape(star(26, .54), .95)); p.oval(600, 716, 20, 15, .95); p.oval(1000, 716, 20, 15, .95);
      p.shape('M396,800 H1204 L1182,940 H418Z', 1.15); p.shape('M396,800 H1204 L1200,824 H400Z', .95); p.shape('M740,824 A60,44 0 0 0 860,824Z', .95); p.at(560, 868, 1, .1, () => p.shape(star(28, .54), .95)); p.at(1040, 868, 1, -.1, () => p.shape(star(28, .54), .95));
      /* the neighbour in the walnut, and a biscuit for the night */
      p.at(262, 846, 1.12, 0, () => { p.shape(soft([[-100, 0, 1], [-96, -44], [-60, -66], [-22, -46], [-14, 0, 1]]), 1); nap(p, -74, -24, 9); nap(p, -40, -24, 9); smile(p, -57, -12, 7, .85); nightcap(p, -58, -52, .84, -.06, true);
        p.shape(soft([[-34, 4, 1], [-22, -44], [40, -58], [96, -34], [112, 4, 1]]), 1); p.line('M8,-54 Q24,-26 18,2 M62,-52 Q76,-24 70,2', .9); p.shape(soft([[-124, -4, 1], [0, 10], [124, -4, 1], [108, 44], [50, 72], [-50, 72], [-108, 44]]), 1.05); p.line('M-86,20 Q-70,34 -76,50 M-40,22 Q-20,38 -30,60 M10,24 Q30,36 16,60 M58,20 Q76,30 66,52', .95); });
      p.at(1396, 822, 1, 0, () => { p.oval(0, 40, 216, 60, 1.1); p.oval(0, 30, 160, 40, .9); p.shape(soft([[-130, 16], [-108, -46], [-20, -76], [40, -70, 1], [48, -44], [78, -36], [92, -10, 1], [132, 0], [128, 30], [60, 56], [-50, 58], [-116, 44]]), 1.1); for (const [x, y] of [[-70, -14], [-20, -40], [-10, 14], [-56, 28], [48, 22], [92, 18]]) p.dot(x, y, 12, 9); });
    },
  };

  /* ---------- under the daisies ---------- */
  /* a daisy from below: k makes it flatter */
  const daisy = (p, x, y, r, k, n = 13, w = 1, turn = 0) => p.at(x, y, 1, turn, () => {
    const all = Array.from({ length: n }, (_, i) => i / n * TAU - Math.PI / 2 + .12).sort((a, b) => Math.sin(a) - Math.sin(b));
    for (const a of all) { const c = Math.cos(a), s = Math.sin(a) * k, t = [-s, c], l = Math.hypot(...t), q = r * .19, u = [t[0] / l * q, t[1] / l * q]; p.shape(soft([[c * r * .2, s * r * .2], [c * r * .6 + u[0], s * r * .6 + u[1]], [c * r * .94 + u[0] * .7, s * r * .94 + u[1] * .7], [c * r * 1.02, s * r * 1.02], [c * r * .94 - u[0] * .7, s * r * .94 - u[1] * .7], [c * r * .6 - u[0], s * r * .6 - u[1]]]), w); }
    p.shape(soft([[-r * .3, -r * .04], [0, -r * .16], [r * .3, -r * .04], [r * .2, r * .14], [0, r * .22], [-r * .2, r * .14]]), w); });
  const blade = (p, pts, w, n = 1, rib = 1) => { const t = limb(pts, [w, w * .96, w * .8, w * .5, 4], { flat: 1 }); p.shape(t.d, n); if (rib) p.line(soft(pts.map((q, i) => i === pts.length - 1 ? [q[0] * .3 + pts[i - 1][0] * .7, q[1] * .3 + pts[i - 1][1] * .7] : q), true), n * .7); };
  /* An ant that walks on its hind legs, feet at 0,0, about 210 high; l and r as for the tiny people. */
  const ant = (p, x, y, s, o = {}) => p.at(x, y, s, o.lean || 0, () => {
    if (!o.bust) p.line('M-12,-50 L-26,-22 L-20,-2 l-12,0 M12,-50 L26,-22 L20,-2 l12,0', 1.7);
    p.shape(soft([[-10, -64], [-34, -84], [-72, -66], [-80, -30], [-50, -10], [-16, -30]]), 1); p.line('M-66,-62 Q-52,-44 -54,-16', .9);
    const A = { up: [[16, -104], [64, -108], [84, -168]], out: [[16, -104], [48, -96], [78, -112]], down: [[16, -100], [44, -82], [38, -56]] };
    p.shape(even([[0, -124], [26, -112], [30, -78], [18, -50], [0, -46]]), 1); o.dress?.(p); p.line(soft(A[o.l || 'down'].map(q => [-q[0], q[1]]), true), 1.9); p.line(soft(A[o.r || 'down'], true), 1.9);
    p.line('M-18,-188 Q-28,-222 -50,-226 M18,-188 Q28,-222 50,-226', 1.1); p.dot(-52, -226, 7); p.dot(52, -226, 7);
    p.shape(even([[0, -200], [44, -188], [58, -152], [36, -120], [0, -112]]), 1); beads(p, 0, -154, 25, .66, o.look || 0, o.up || 0); smile(p, 0, -134, 12, .95); o.hat?.(p); o.hold?.(p);
  }, o.flip);
  const berry = (p, x, y, s, r) => p.at(x, y, s, r, () => { p.shape(soft([[0, -84], [66, -82], [100, -30], [64, 60], [0, 108], [-64, 60], [-100, -30], [-66, -82]]), 1); for (const [a, b] of [[-54, -26], [0, -20], [54, -26], [-28, 22], [28, 22], [0, 62]]) p.ink(`M${a},${b - 11} q9,12 0,19 q-9,-7 0,-19Z`); p.shape(soft([[-78, -88, 1], [-36, -100], [-10, -128, 1], [8, -100], [44, -112], [82, -84, 1], [44, -76], [30, -48, 1], [4, -72], [-26, -46, 1], [-40, -74]]), .95); p.line('M-4,-104 Q-2,-130 18,-142', 1.8); });
  const picnic = {
    back(p) {
      p.oval(752, 164, 66); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.line(`M${f1(752 + Math.cos(a) * 86)},${f1(164 + Math.sin(a) * 86)} L${f1(752 + Math.cos(a) * 114)},${f1(164 + Math.sin(a) * 114)}`, 1.3); }
      puffs(p, [[560, 330, 38], [606, 308, 46], [656, 330, 36], [606, 344, 66, 24]], .8, [[606, 310, 28, -2.6]]);
      p.shape(soft([[-30, 560, 1], [300, 500], [700, 540], [1100, 500], [1640, 570, 1]], true) + 'L1640,920 L-30,920Z', .8);
      for (const [x, y, r] of [[486, 430, 64], [1108, 410, 60]]) { p.tube(`M${x + 6},660 Q${x + 14},540 ${x},${y}`, 20, 'butt', .85); p.shape(bumps(x, y, r * .8, r * .58, 9, .2), .85); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p.line(`M${f1(x + Math.cos(a) * r * .44)},${f1(y + Math.sin(a) * r * .32)} L${f1(x + Math.cos(a) * r * .7)},${f1(y + Math.sin(a) * r * .5)}`, .7); } p.oval(x, y, r * .32, r * .24, .85); }
      for (const [a, b, c, w] of [[560, 590, 640, 46], [1030, 1010, 960, 46], [60, 40, 110, 60], [1500, 1520, 1450, 64], [660, 650, 620, 40], [950, 960, 1000, 40]]) blade(p, [[a, 740], [b, 560], [c, 430 + (a % 7) * 9]], w, .85, 0);
      p.shape(soft([[-30, 660, 1], [400, 610], [800, 630], [1200, 606], [1640, 660, 1]], true) + 'L1640,920 L-30,920Z', .9);
      /* the big daisies: their stems are trunks */
      p.shape(limb([[262, 940], [246, 620], [300, 380], [330, 130]], [66, 58, 48, 40]).d, 1.05); leafy(p, 254, 520, 1, -1.05, 1); daisy(p, 330, 120, 250, .5, 13, 1.05, .1);
      p.shape(limb([[1290, 940], [1310, 640], [1270, 360], [1276, 60]], [70, 60, 50, 40]).d, 1.05); daisy(p, 1280, 36, 270, .5, 13, 1.05, -.08);
      lady(p, 1262, 440, .86, { r: -1.52 });
    }, front(p) {
      p.shape(soft([[-30, 770, 1], [200, 744], [800, 760], [1400, 740], [1640, 770, 1]], true) + 'L1640,940 L-30,940Z', 1.05);
      /* the table is a toadstool with a cloth */
      p.shape('M700,790 C712,850 700,890 676,940 H924 C900,890 888,850 900,790Z');
      const n = 10, x0 = 486, w = 628 / n, top = 'M486,690 C520,650 640,644 800,644 C960,644 1080,650 1114,690'; let d = top; for (let i = n; i > 0; i--) d += ` L${f1(x0 + i * w + (i - 5) * 3)},790 L${f1(x0 + (i - .5) * w + (i - 5.5) * 3)},832`; p.shape(d + ` L${x0 - 15},790Z`, 1.05);
      p.line('M486,690 C560,722 1040,722 1114,690', .95); for (let i = 1; i < n; i++) if (i % 2 === 0) p.line(`M${f1(x0 + i * w)},${f1(700 + Math.sin(i / n * Math.PI) * 14)} L${f1(x0 + i * w + (i - 5) * 3)},790`, .95); p.line('M480,748 C620,772 980,772 1120,748', .95);
      p.shape('M560,676 Q640,660 716,676 Q700,712 636,712 Q574,712 560,676Z', .95); for (const [x, y] of [[598, 664], [638, 656], [678, 664]]) p.oval(x, y, 24, 22, .95); p.shape('M560,674 Q640,690 716,674 Q700,714 636,714 Q574,714 560,674Z', .95);
      p.shape('M866,706 L1010,690 L1000,650 L880,668Z', .95); p.line('M866,706 L880,668 M874,688 L1005,671', .95); p.oval(944, 648, 17, 16, .95);
      ant(p, 430, 872, 1.12, { r: 'out', up: -2, hold: p => p.shape('M74,-136 H112 L106,-102 H80Z', .95) }); ant(p, 1206, 872, 1.12, { flip: 1, r: 'out', up: -2, hat: p => p.shape('M-24,-184 L-26,-204 C-54,-210 -38,-250 -16,-238 C-8,-256 14,-254 18,-238 C40,-250 54,-210 26,-204 L24,-184 Q0,-178 -24,-184Z', .95), hold: p => { p.shape('M50,-132 H146 V-116 H50Z', .95); p.shape('M62,-132 Q60,-178 98,-180 Q136,-178 134,-132Z', .95); p.dot(98, -184, 7); } });
      /* here come the strawberries, and the grass is a wood */
      berry(p, 212, 664, 1, -1.32); ant(p, 142, 910, .8, { l: 'up', r: 'up', up: -2 }); ant(p, 280, 912, .8, { l: 'up', r: 'up', up: -2 });
      blade(p, [[-10, 960], [-6, 740], [20, 520], [120, 330]], 110, 1.15); blade(p, [[1640, 960], [1600, 720], [1520, 500], [1380, 360]], 120, 1.15); blade(p, [[1490, 960], [1470, 820], [1420, 700], [1330, 620]], 90, 1.15);
      p.at(1392, 412, 1.5, .1, () => { p.shape('M0,-30 C16,-6 22,4 22,14 A22,22 0 0 1 -22,14 C-22,4 -16,-6 0,-30Z', 1); p.line('M-10,14 A11,11 0 0 0 0,24', .8); });
    },
  };

  /* ---------- the third egg ---------- */
  const leafy = (p, x, y, s, r, n = 1) => p.at(x, y, s, r, () => { p.shape(soft([[0, 0, 1], [-54, -60], [-48, -150], [0, -220, 1], [48, -150], [54, -60]]), n); p.line('M0,20 L0,-170 M0,-50 L-30,-84 M0,-50 L30,-84 M0,-104 L-26,-134 M0,-104 L26,-134', .85 * n); });
  const twig = (p, x, y, l, w, r, bow) => { const t = limb([[-l / 2, bow], [0, 0], [l / 2, bow]], [w * .8, w, w * .8], { round: 1 }); p.at(x, y, 1, r, () => { p.shape(t.d, 1.1); p.line(`M${f1(-l * .3)},${f1(bow * .5 - 4)} Q${f1(-l * .1)},-6 ${f1(l * .08)},-2`, .85); }); };
  const nest = {
    back(p) {
      /* far below: the valley */
      p.oval(556, 176, 74); puffs(p, [[180, 150, 54], [246, 116, 66], [316, 146, 54], [246, 170, 100, 34]], .8, [[246, 118, 40, -2.6]]); puffs(p, [[760, 190, 40], [816, 168, 50], [872, 192, 40], [816, 206, 74, 26]], .8, [[816, 170, 30, -2.6]]);
      p.shape(soft([[-30, 330, 1], [160, 270], [330, 320], [520, 262], [720, 330], [900, 290], [1100, 330], [1640, 300, 1]], true) + 'L1640,920 L-30,920Z', .75);
      p.shape(soft([[-30, 400, 1], [240, 370], [560, 392], [900, 366], [1640, 400, 1]], true) + 'L1640,920 L-30,920Z', .75); p.line('M640,388 C560,430 700,450 620,500 C520,560 380,540 330,640 M700,380 C640,430 780,460 700,520 C620,590 500,580 470,660', .8); p.line('M-20,500 Q180,470 420,556 M170,378 Q120,430 150,486 M60,494 Q10,600 60,700', .75);
      for (const [x, y, s] of [[96, 440, .5], [250, 440, .42], [520, 452, .36]]) p.at(x, y, s, 0, () => { p.shape('M-56,60 V0 L0,-54 L56,0 V60Z', .5); p.line('M-68,8 L0,-56 L68,8', 1.1); p.ink('M-14,60 V18 H14 V60Z'); });
      /* the mother has brought cherries and counts again */
      p.at(-52, 0, 1, 0, () => {
        p.shape(soft([[1130, 300], [1100, 420], [1090, 560], [1110, 800, 1], [1700, 920, 1], [1700, 420, 1], [1540, 330], [1440, 250]]), 1.1);
        p.shape(limb([[1240, 130], [1226, 70], [1180, 44]], [30, 34, 18]).d); p.shape(limb([[1280, 124], [1290, 52], [1262, 10]], [30, 36, 18]).d); p.shape(limb([[1316, 136], [1352, 78], [1350, 36]], [30, 34, 18]).d);
        p.shape(soft([[1100, 270], [1130, 160], [1250, 106], [1380, 140], [1450, 250], [1440, 370], [1340, 450], [1210, 450], [1120, 390]]), 1.1); p.white('M1140,380 L1440,300 L1560,520 L1140,560Z'); p.line('M1200,470 q18,20 36,0 M1270,476 q18,20 36,0 M1236,520 q18,20 36,0 M1306,530 q18,20 36,0 M1190,600 q18,20 36,0 M1262,592 q18,20 36,0', 1);
        p.shape(soft([[1420, 420], [1520, 400], [1700, 480, 1], [1700, 860, 1], [1500, 800], [1420, 620], [1396, 500]]), 1.05); p.line('M1450,560 Q1540,640 1640,650 M1436,480 Q1530,560 1640,560', .95);
        p.oval(1196, 262, 50, 54); p.dot(1182, 272, 27, 33); p.shine(1174, 258, 10, 12); p.shine(1192, 288, 5); p.oval(1330, 262, 50, 54); p.dot(1312, 272, 27, 33); p.shine(1304, 258, 10, 12); p.shine(1322, 288, 5); p.line('M1150,196 Q1180,168 1216,184 M1300,174 Q1340,160 1372,190', 1.4); cheek(p, 1384, 340, 34, 20);
        p.line('M1212,372 C1160,420 1130,440 1118,492 M1212,372 C1200,430 1196,450 1200,508', 1.4); p.oval(1110, 530, 44, 42); p.oval(1200, 548, 44, 42); p.line('M1086,522 A26,26 0 0 1 1102,506 M1176,540 A26,26 0 0 1 1192,524', .95);
        p.shape(soft([[1180, 326, 1], [1220, 310], [1290, 322, 1], [1262, 366], [1206, 398, 1]]), 1.05); p.line('M1186,346 Q1232,340 1280,336', .95);
      });
      /* the bough, the back rim of the nest, an egg, and the first of the family */
      p.shape(soft([[-30, 700, 1], [120, 640], [420, 600], [1200, 600], [1640, 700, 1], [1640, 940, 1], [-30, 940, 1]]), .95); p.ink('M-20,690 L400,720 L800,740 L1200,720 L1620,690 V940 H-20Z');
      for (const [x, y, l, r] of [[120, 690, 380, .1], [1490, 690, 420, -.1], [420, 726, 360, .03], [1200, 726, 380, -.03], [800, 740, 460, 0], [90, 750, 420, .04], [1520, 750, 420, -.04]]) twig(p, x, y, l, 60, r, -8);
      p.at(280, 560, 1, -.12, () => { p.shape(even([[0, -190], [76, -140], [126, 0], [108, 110], [0, 160]]), 1.05); for (const [x, y, r] of [[-30, -110, 22], [50, -60, 26], [-60, -20, 30], [30, 30, 24], [-40, 80, 24], [84, 60, 20]]) p.oval(x, y, r, r * .9, .95); });
      p.at(470, 566, 1, .06, () => { p.shape(even([[0, -110], [84, -80], [112, 10], [90, 120], [0, 150]]), 1.05); beads(p, 6, -20, 40, 1.05, 2, -2); p.shape(soft([[-20, 4, 1], [6, -8], [32, 4, 1], [20, 30], [6, 38, 1], [-8, 30]]), .95); p.line('M-16,12 Q6,20 28,12', .95); cheek(p, -62, 22, 18, 12); cheek(p, 72, 22, 18, 12);
        p.shape('M-96,-64 L-62,-44 L-30,-74 L4,-46 L40,-76 L66,-46 L98,-70 C96,-150 50,-196 0,-196 C-50,-196 -96,-150 -96,-64Z', 1.05); p.oval(-30, -130, 20, 18, .95); p.oval(34, -118, 24, 22, .95);
        p.shape('M-118,70 L-84,44 L-50,78 L-14,46 L24,80 L58,46 L94,76 L118,54 C124,170 60,200 0,200 C-60,200 -124,170 -118,70Z', 1.05); p.oval(-46, 128, 24, 22, .95); p.oval(40, 122, 22, 20, .95); });
    }, front(p) {
      /* she has just hatched as well */
      p.shape('M470,664 L524,640 L578,676 L636,640 L692,678 L748,642 L804,680 L860,642 L914,678 L968,640 L1026,676 L1078,636 L1130,664 C1130,830 1000,960 800,960 C600,960 470,830 470,664Z', 1.1); for (const [x, y, r] of [[560, 742, 30], [668, 768, 24], [790, 748, 32], [920, 770, 26], [1040, 738, 28]]) p.oval(x, y, r, r * .9, .95);
      /* the nest is woven from whatever was at hand */
      p.ink('M-20,790 L200,800 L460,830 L800,850 L1140,830 L1400,800 L1620,790 V940 H-20Z');
      for (const [x, y, l, r] of [[170, 776, 380, .14], [1440, 776, 380, -.14], [420, 818, 330, -.05], [1180, 818, 330, .05], [800, 838, 460, .01]]) twig(p, x, y, l, 58, r, -8);
      for (const [x, y, l, r] of [[70, 850, 300, .06], [1540, 850, 300, -.06], [250, 880, 330, -.05], [1360, 880, 330, .05], [590, 892, 380, .03], [1010, 894, 400, -.03]]) twig(p, x, y, l, 60, r, -6);
      p.at(1130, 838, 1.05, -.2, () => { p.oval(0, 0, 56); p.oval(0, 0, 38, 38, .9); for (const [a, b] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) p.dot(a, b, 6.5); });
      p.at(372, 852, .9, .55, () => { p.shape(soft([[0, 40, 1], [-40, -30], [-34, -110], [10, -176, 1], [46, -100], [38, -20]]), 1); p.line('M0,74 L6,-130 M-10,-86 L-30,-104 M-14,-40 L-38,-58 M18,-60 L42,-78', .95); });
      leafy(p, 60, 960, 1.5, .5, .8); leafy(p, -40, 860, 1.35, .9, .8); leafy(p, 1560, 980, 1.5, -.5, .8); leafy(p, 1640, 860, 1.3, -.95, .8);
    },
  };

  /* ---------- crayons like towers ---------- */
  /* A crayon as a house: x is its middle, its tip is at y, and it is w wide. */
  const crayon = (p, x, y, w, o = {}) => { const h = w / 2, n = o.n || 1, t = y + w * .92; p.shape(`M${x - w * .17},${y + 8} Q${x},${y - 10} ${x + w * .17},${y + 8} L${x + h * .82},${t} H${x - h * .82}Z`, n); p.shape(`M${x - h},${t} H${x + h} V940 H${x - h}Z`, n); p.line(`M${x - h},${t + w * .24} H${x + h} M${x - h},${t + w * .4} H${x + h}`, n * .9); return t + w * .4; };
  const pencil = (p, x, y, w, n = 1) => { const h = w / 2, t = y + w * 1.15; p.shape(`M${x - h},${t} L${x},${y} L${x + h},${t} V940 H${x - h}Z`, n); p.shape(`M${x - h},${t} Q${x - h * .66},${t - 26} ${x - h * .34},${t} Q${x},${t - 28} ${x + h * .34},${t} Q${x + h * .66},${t - 26} ${x + h},${t} V940 H${x - h}Z`, n); p.ink(`M${x},${y} L${x + h * .3},${y + w * .345} Q${x},${y + w * .26} ${x - h * .3},${y + w * .345}Z`); p.line(`M${x - h * .34},${t} V940 M${x + h * .34},${t} V940`, n * .85); };
  const wax = {
    back(p) {
      p.shape('M-20,-20 H1620 V920 H-20Z'); p.shape('M-20,560 H1620 V920 H-20Z', .8);
      /* the sun of this town is a desk lamp */
      p.shape('M868,118 L560,940 H1480 L1060,146Z', .8); p.tube('M1010,-30 L980,24', 26, 'butt'); p.at(962, 104, .94, .1, () => { p.shape('M-46,-92 H46 L70,-54 H-70Z'); p.shape('M-66,-58 H66 L146,36 Q0,78 -146,36Z', 1.05); p.line('M-114,14 Q0,48 114,14', .9); });
      crayon(p, 640, 360, 100, { n: .85 }); pencil(p, 968, 330, 96, .85); crayon(p, 1078, 420, 104, { n: .85 }); crayon(p, 524, 470, 104, { n: .85 });
      /* washing day: paper clips are pegs, and somebody has to cross the street */
      p.line('M392,232 Q800,300 1216,232', 1.1); ant(p, 716, 265, .58, { l: 'out', r: 'up', hold: p => { p.line('M82,-150 L82,-250', 1.6); p.at(14, 0, 1, 0, () => p.shape(soft([[-20, -236, 1], [10, -290], [70, -312], [128, -286], [150, -230, 1], [122, -244, 1], [94, -230, 1], [66, -244, 1], [38, -230, 1], [10, -246, 1]]), .95)); } });
      const wash = [[474, 250, .04, () => p.shape(soft([[-22, 0, 1], [22, 0, 1], [22, 56], [58, 82], [44, 108], [-4, 102], [-22, 70]]), .95)], [586, 262, -.04, () => p.shape('M-30,0 L-62,34 L-42,56 L-32,46 V96 H32 V46 L42,56 L62,34 L30,0 Q0,18 -30,0Z', .95)], [1020, 262, .04, () => { p.shape('M-34,0 H34 L46,92 H8 L0,40 L-8,92 H-46Z', .95); }], [1126, 246, -.04, () => p.shape('M-26,0 H26 L20,34 L54,100 Q0,114 -54,100 L-20,34Z', .95)]];
      for (const [x, y, r, f] of wash) p.at(x, y, 1, r, () => { f(); p.line('M-12,-12 V14 M12,-12 V14', 2); });
      /* the towers, and who lives there */
      const win = (x, y, w = 46, h = 62, n = 1) => { p.shape(`M${x - w / 2},${y + h} V${y + w / 2} a${w / 2},${w / 2} 0 0 1 ${w},0 V${y + h}Z`, n); };
      crayon(p, 226, 250, 150); crayon(p, 376, 96, 156, { n: 1.05 }); crayon(p, 62, 60, 170, { n: 1.1 }); crayon(p, 1234, 140, 152, { n: 1.05 }); pencil(p, 1390, 260, 146); crayon(p, 1546, 80, 170, { n: 1.1 });
      win(376, 356); win(376, 470); win(226, 500); win(1234, 400); win(1234, 510);
    }, front(p, who) {
      p.shape('M-20,690 Q800,622 1620,690 V940 H-20Z', 1.1);
      for (let i = 0; i < 27; i++) { const x = 20 + i * 60, y = 690 - (1 - ((x - 800) / 820) ** 2) * 34; p.at(x, y, 1, (x - 800) / 820 * .083, () => p.ink('M-15,-20 H15 V14 H-15Z')); }
      p.line('M-20,732 Q800,664 1620,732', 1);
      /* its fabric, with her name if there is one */
      const t = label(who); p.shape('M560,752 H1040 Q1066,752 1066,778 V868 Q1066,894 1040,894 H560 Q534,894 534,868 V778 Q534,752 560,752Z'); if (t) sign(p, t, 800, 824, 440, 92); else for (const x of [640, 800, 960]) starAt(p, x, 826, 50, .1);
      for (const [x, y, r] of [[460, 780, 36], [1140, 850, 36], [1560, 780, 40]]) p.oval(x, y, r, r, .95);
      /* the slider of the zip */
      p.at(1168, 676, 1, .04, () => { p.shape('M-30,-34 H30 L40,30 Q0,48 -40,30Z', 1.05); p.shape('M-13,8 C-13,-14 13,-14 13,8 L24,96 Q0,116 -24,96Z', 1.05); p.dot(0, 82, 8); });
      /* on the desk in front: a rubber with a painter on it, a sharpener with a frill of wood */
      p.at(256, 846, 1, -.06, () => { p.shape(soft([[-170, -60, 1], [130, -60], [160, -40], [164, 40], [140, 64, 1], [-170, 64, 1]]), 1.15); p.shape('M-176,-66 H40 V70 H-176Z', 1.15); p.line('M-176,-24 H40 M-176,28 H40', 1); }); lady(p, 316, 782, .94, { hold: p => { p.line('M78,-30 L128,-84', 1.9); p.shape(soft([[118, -76, 1], [116, -104], [146, -128, 1], [148, -98], [132, -70, 1]]), .95); } });
      p.at(1330, 838, 1, .05, () => { p.shape(bumps(-6, -96, 116, 84, 11, .12), 1.1); for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * TAU; p.line(`M${f1(-6 + Math.cos(a) * 46)},${f1(-92 + Math.sin(a) * 32)} L${f1(-6 + Math.cos(a) * 92)},${f1(-95 + Math.sin(a) * 66)}`, .95); } p.oval(-6, -92, 26, 17, .95); p.shape('M-120,-46 H120 L148,80 H-148Z', 1.15); p.shape('M-84,-22 H60 L74,44 H-92Z', 1); p.oval(-10, 10, 17, 17, 1); p.line('M-20,18 L0,2', 1.1); p.line('M96,-26 L118,60', 1); });
    },
  };


  /* ---------- the pages: first the giant, then the tiny one ---------- */
  const S = [
    { id: 'bt-town', name: 'Good morning, town', toys: ['heart', 'rocket', 'duck'], ...town },
    { id: 'bt-bath', name: 'Harbour bath', toys: ['duck', 'heart', 'star'], ...bath },
    { id: 'bt-doll', name: 'The mouse house', toys: ['cake', 'heart', 'star'], ...dolls },
    { id: 'bt-hat', name: 'Hat for a giant', toys: ['heart', 'star', 'rocket'], ...peaks },
    { id: 'bt-match', name: 'Matchbox bed', toys: ['star', 'heart', 'duck'], ...bed },
    { id: 'bt-picnic', name: 'Picnic with the ants', toys: ['donut', 'cake', 'heart'], ...picnic },
    { id: 'bt-egg', name: 'The third egg', toys: ['heart', 'star', 'duck'], ...nest },
    { id: 'bt-wax', name: 'Crayon town', named: true, toys: ['star', 'heart', 'rocket'], ...wax },
  ];
  AirArt.SETS.splice(1, 0, ['size', 'Big and tiny']);
  AirArt.add({ pages: S.map(s => ({ set: 'size', ...s })) });
})();
