/* Music and names: singers, dancers, a studio, a radio, and pages and scenes made out of the child's own name. */
(function () {
  const { TAU, HEART, CLOUD, poly, star, put, starAt, flower, rays, sky, label, word } = AirArt.kit, FONT = '"Bagel Fat One",Figtree,sans-serif';

  /* ---------- shapes ---------- */
  const rr = (x, y, w, h, r) => `M${x + r},${y} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${2 * r - w} a${r},${r} 0 0 1 ${-r},${-r} v${2 * r - h} a${r},${r} 0 0 1 ${r},${-r}Z`;
  const hole = (x, y, w, h, r) => `M${x + r},${y} a${r},${r} 0 0 0 ${-r},${r} v${h - 2 * r} a${r},${r} 0 0 0 ${r},${r} h${w - 2 * r} a${r},${r} 0 0 0 ${r},${-r} v${2 * r - h} a${r},${r} 0 0 0 ${-r},${-r}Z`;      // turns the other way round, so that it stays open in a filled shape
  const band = (p, x, y, r, w, h, n = .9) => p.at(x, y, 1, r, () => p.shape(rr(-w / 2, -h / 2, w, h, Math.min(w, h) * .3), n));
  const ring = (n, f, turn = 0) => { for (let i = 0; i < n; i++) f(i / n * TAU + turn, i); };
  const wavy = (y, amp, n, x0 = -20, x1 = 1220) => { const w = (x1 - x0) / n; let d = `M${x0},${y}`; for (let i = 0; i < n; i++) d += ` Q${x0 + (i + .5) * w},${y + (i % 2 ? amp : -amp)} ${x0 + (i + 1) * w},${y}`; return d; };

  /* ---------- people: like the others in the book, with rounder chins and two colours of hair ---------- */
  const HEAD = 'M-92,-10 C-96,-106 96,-106 92,-10 C92,46 56,88 0,90 C-56,88 -92,46 -92,-10Z';
  /* small eyes are ink with a shine: too small to colour anyway. Big ones, in a close-up, have an iris to fill. */
  const peep = (p, x, y, m, big) => {
    if (big) { p.oval(x, y, 23, 28, .95); p.oval(x, y + 1, 18, 23, .8); p.dot(x, y + 2, 10, 13); p.shine(x - 5, y - 6, 5.5, 7); }
    else { p.dot(x, y, 16.5, 22); p.shine(x - 5, y - 9, 6.5, 8); p.shine(x + 6, y + 9, 2.6, 3); }
    const k = big ? 1.25 : 1; p.line(`M${x - m * 20 * k},${y - 13 * k} Q${x - m * 2},${y - 33 * k} ${x + m * 21 * k},${y - 12 * k} l${m * 10},-7`, big ? 1.9 : 1.25); if (big) p.line(`M${x + m * 26},${y - 2} l${m * 9},-2`, 1.3);
  };
  function head(p, o = {}) {
    p.both(() => p.shape('M86,2 C116,-12 116,42 80,40Z', .9)); p.shape(HEAD); const e = o.eyes || 'open', b = o.big;
    for (const m of [-1, 1]) {
      const x = 41 * m, y = 22;
      if (e === 'shut') p.line(`M${x - 21},${y} Q${x},${y + 23} ${x + 21},${y} M${x + 21 * m},${y} l${8 * m},-4`, 1.2); else if (e === 'happy' || e === 'wink' && m < 0) p.line(`M${x - 21},${y + 8} Q${x},${y - 20} ${x + 21},${y + 8}`, 1.3); else peep(p, x, y, m, b);
      if (o.brow !== false) p.line(`M${m * 24},-19 Q${m * 42},-29 ${m * 60},-19`, b ? 1.3 : .8); if (b) p.oval(m * 66, 54, 14, 8.5, .7); else p.line(`M${m * 58},54 l-3,7 M${m * 68},52 l-3,7`, .7);
    }
    p.line('M-3,38 q3,4 6,0', b ? 1.2 : .7); const m = o.mouth || 'smile';
    if (m === 'smile') p.line('M-15,56 Q0,70 15,56', b ? 1.4 : 1);
    if (m === 'sing') { p.shape('M-23,50 Q0,58 23,50 Q24,80 0,81 Q-24,80 -23,50Z', .95); if (b) p.line('M-16,72 Q0,58 16,72', .9); }
    if (m === 'oh') p.oval(0, 62, 12, 14, .95);
    if (m === 'grin') { p.shape('M-27,50 Q0,60 27,48 Q22,78 -2,78 Q-22,76 -27,50Z', .95); }
    if (m === 'cat') p.line('M-16,56 Q-8,66 0,57 Q8,66 16,56', 1);
  }
  const BACK = {
    waves: p => { p.shape('M-102,-20 C-130,-146 130,-146 102,-20 C104,14 146,38 128,84 C114,122 156,146 134,194 C112,222 70,210 58,176 L-58,176 C-70,210 -112,222 -134,194 C-156,146 -114,122 -128,84 C-146,38 -104,14 -102,-20Z'); p.both(() => p.line('M104,30 C116,56 100,82 104,108 C108,134 118,150 106,180', .75)); },
    bob: p => p.shape('M-98,-20 C-108,-130 108,-130 98,-20 C112,24 136,58 120,92 C90,112 -90,112 -120,92 C-136,58 -112,24 -104,-20Z'),
    pony: p => { p.shape('M34,-110 C70,-190 190,-160 186,-60 C184,0 160,40 190,96 C130,96 96,50 104,-10 C106,-44 90,-70 34,-76Z'); p.line('M96,-128 C148,-116 146,-50 138,-10 C134,20 140,46 150,66', .75); p.shape('M-98,-10 C-104,-126 104,-126 98,-10 L88,52 L-88,52Z'); },
    knot: p => { p.oval(0, -138, 50, 42); p.line('M-22,-146 Q0,-168 24,-146 M-10,-130 Q4,-142 18,-128', .75); p.shape('M-100,-10 C-114,-132 114,-132 100,-10 L90,54 C60,70 -60,70 -90,54Z'); },
    loops: p => { p.both(() => { p.tube('M92,4 C176,-6 190,128 118,134 C76,132 84,66 104,30', 34); }); p.shape('M-102,-10 C-116,-132 116,-132 102,-10 L90,54 L-90,54Z'); },
    short: p => p.shape('M-98,-10 C-110,-124 110,-124 98,-10 L88,46 C70,60 -70,60 -88,46Z'),
    cloud: p => p.shape('M-96,40 C-150,40 -160,-16 -130,-36 C-160,-76 -120,-120 -86,-114 C-76,-164 -14,-170 6,-142 C36,-172 92,-154 92,-110 C134,-110 154,-66 128,-34 C158,-6 140,42 96,40Z'),
  };
  /* the hair in front comes in two halves or with a streak: two colours are more fun */
  const FRINGE = {
    split: p => { p.shape('M-14,-114 C-84,-126 -120,-66 -110,34 C-104,50 -92,46 -89,30 C-86,-8 -44,-24 -14,-66Z'); p.shape('M-14,-114 C76,-134 122,-66 110,34 C104,50 92,46 89,30 C84,-14 30,-22 -14,-66Z'); p.line('M22,-96 Q66,-78 84,-34 M-44,-92 Q-76,-70 -86,-34', .7); },
    mop: p => { p.shape('M-104,20 C-128,-76 -78,-130 0,-124 C78,-130 128,-76 104,20 C94,14 88,2 86,-14 C74,0 60,0 50,-12 C38,6 20,6 8,-10 C-4,6 -26,6 -36,-10 C-48,4 -70,2 -80,-14 C-86,2 -94,14 -104,20Z'); p.line('M-14,-122 Q-40,-76 -36,-14 M34,-118 Q58,-70 50,-16', .85); },
    swoop: p => { p.shape('M-104,32 C-128,-84 -70,-132 12,-124 C92,-126 126,-72 104,32 C96,30 90,12 86,-10 C56,-12 18,-30 -4,-58 C-22,-26 -58,-10 -84,-8 C-88,12 -94,30 -104,32Z'); p.line('M-4,-58 C10,-84 34,-104 60,-108 M30,-34 C44,-58 66,-74 90,-76', .75); },
    bangs: p => { p.shape('M-104,40 C-138,-154 138,-154 104,40 C98,54 88,48 86,28 L84,-8 Q0,-26 -84,-8 L-86,28 C-88,48 -98,54 -104,40Z'); p.line('M-34,-17 Q-38,-64 -20,-104 M34,-17 Q38,-64 20,-104', .85); },
    curls: p => { p.shape('M-102,16 C-136,6 -134,-40 -108,-50 C-122,-88 -76,-116 -48,-98 C-30,-130 30,-130 46,-98 C76,-116 122,-88 108,-50 C134,-40 136,6 102,16 C88,10 84,-2 86,-16 C64,-4 44,-12 38,-28 C24,-8 -20,-8 -34,-28 C-44,-12 -64,-4 -86,-16 C-84,-2 -88,10 -102,16Z'); p.line('M-70,-62 q14,-18 30,0 M-8,-76 q16,-18 32,0 M50,-56 q14,-14 28,2', .75); },
  };
  const hand = (p, x, y, r = 0, s = 1) => p.at(x, y, s, r, () => p.shape('M-20,8 C-24,-2 -21,-8 -17,-12 C-32,-27 -15,-40 -4,-21 C14,-26 24,-10 22,4 C18,25 -14,27 -20,8Z', .95));
  const shoe = (p, x, y, r, flip) => p.at(x, y, 1, r, () => { p.shape('M-20,-16 L20,-16 C22,2 50,4 56,22 C58,34 54,38 46,38 L-20,38 C-28,22 -26,0 -20,-16Z', .95); p.ink('M-25,26 L57,26 C58,36 54,40 46,40 L-20,40Z'); p.line('M10,-2 l12,-6 M20,6 l12,-6', .7); }, flip);
  /* an arm: the hand first, then the sleeve, then its cuff. A leg: the shoe, the trouser leg, its hem */
  const arm = (p, d, w = 36, cuff = true) => { const [a, b, c, e, x, y] = d, r = Math.atan2(y - e, x - c); hand(p, x + Math.cos(r) * 15, y + Math.sin(r) * 15, r + Math.PI / 2); p.tube(`M${a},${b} Q${c},${e} ${x},${y}`, w, 'butt'); if (cuff) band(p, x, y, r, 17, w + 9); };
  const leg = (p, d, w = 46, o = {}) => { const [a, b, c, e, x, y] = d, r = Math.atan2(y - e, x - c); shoe(p, x + Math.cos(r) * 12, y + Math.sin(r) * 12, o.r ?? (r - Math.PI / 2) * .7, o.flip ?? x < 0); p.tube(`M${a},${b} Q${c},${e} ${x},${y}`, w, 'butt'); band(p, x, y, r, 16, w + 9); };
  /* o: back, fringe, face, body(p), over(p) (what comes last), lean, tilt */
  const kid = (p, x, y, s, o) => p.at(x, y, s, o.lean || 0, () => { p.at(0, 0, 1, o.tilt || 0, () => BACK[o.back]?.(p)); p.shape('M-20,76 L20,76 L22,124 L-22,124Z', .9); o.body(p); p.at(0, 0, 1, o.tilt || 0, () => { head(p, o.face); FRINGE[o.fringe]?.(p); o.hat?.(p); }); o.over?.(p); });
  const TORSO = 'M-54,110 C-22,124 22,124 54,110 C62,150 58,190 56,220 L-56,220 C-58,190 -62,150 -54,110Z';
  const bow = (p, x, y, s, r = 0) => p.at(x, y, s, r, () => { p.both(() => { p.shape('M4,0 C20,-46 70,-50 66,0 C70,50 20,46 4,0Z', .9); p.line('M20,-4 Q34,-10 44,-8', .7); }); p.oval(0, 0, 15, 17, .9); });
  const bigmic = (p, x, y, s, r) => p.at(x, y, s, r, () => { p.shape('M-22,60 L22,60 L16,330 Q0,340 -16,330Z'); p.shape('M-50,46 L50,46 L32,86 L-32,86Z'); p.oval(0, 0, 66, 68); p.inside('M0,-68 A66,68 0 1 1 -.1,-68Z', () => p.line('M-80,-14 Q0,26 80,-14 M-60,-70 Q0,-10 60,-70', .9)); });

  const tune = (p, x, y, s = 1, r = 0) => p.at(x, y, s, r, () => { p.oval(-34, 40, 27, 20, .9, -.3); p.oval(42, 26, 27, 20, .9, -.3); p.shape('M-20,-44 L64,-60 L64,24 L46,28 L46,-24 L-2,-14 L-2,40 L-20,42Z', .95); });

  /* ---------- animals of the band ---------- */
  const EARS = {
    cat: p => p.both(() => { p.shape('M34,-84 L84,-142 L98,-46Z'); p.ink('M60,-86 L80,-112 L84,-68Z'); }),
    bear: p => p.both(() => { p.oval(76, -84, 40, 38); p.dot(78, -84, 18, 17); }),
    bunny: p => p.both(() => p.at(38, -84, 1, .16, () => { p.shape('M-32,20 C-46,-70 -30,-158 0,-160 C30,-158 46,-70 32,20Z'); p.shape('M-14,10 C-24,-60 -14,-126 0,-128 C14,-126 24,-60 14,10Z', .9); })),
    dog: () => {},
  };
  const beast = (p, kind, eyes = 'happy') => {                       // a head of about 100 round 0,0
    EARS[kind](p); p.shape('M-108,-12 C-114,-114 114,-114 108,-12 C106,56 50,88 0,88 C-50,88 -106,56 -108,-12Z'); if (kind === 'bear') p.oval(0, 34, 46, 36, .95); if (kind === 'cat') p.shape('M-22,-88 L0,-36 L22,-88Z', .9);
    for (const m of [-1, 1]) { if (eyes === 'happy') p.line(`M${m * 44 - 21},-2 Q${m * 44},-28 ${m * 44 + 21},-2`, 1.4); if (eyes === 'shut') p.line(`M${m * 44 - 21},-8 Q${m * 44},16 ${m * 44 + 21},-8`, 1.3); if (eyes === 'open') { p.dot(m * 46, -8, 15, 20); p.shine(m * 46 - 5, -16, 6, 7); } if (kind === 'cat' || kind === 'bunny') p.line(`M${m * 78},22 L${m * 122},14 M${m * 78},36 L${m * 120},42`, .9); }
    snout(p, 24, 1.05); if (kind === 'dog') p.both(() => p.shape('M56,-90 C110,-120 172,-66 164,14 C156,50 114,44 106,4 C102,-32 84,-48 56,-90Z'));
  };
  const snout = (p, y, s = 1) => p.at(0, y, s, 0, () => { p.dot(0, 0, 12, 9); p.line('M0,8 L0,17 M-20,18 Q-9,30 0,17 Q9,30 20,18', 1); });

  /* the guitarist, the singer, the dancing tape and the clothes stand in a page and in a scene */
  const strummer = p => {
    p.tube('M56,250 C130,270 150,190 116,150', 30); p.both(() => { p.shape('M4,196 L62,196 L66,320 L8,320Z'); p.shape('M2,308 C0,284 80,280 82,324 L2,324Z', .95); });
    p.shape('M-62,92 C-90,150 -86,230 -72,268 C-30,284 30,284 72,268 C86,230 90,150 62,92Z');
    p.tube('M-58,126 Q-100,136 -108,124', 36);
    p.at(14, 200, 1.06, .42, () => { p.shape(rr(-136, -18, 96, 36, 6)); p.shape('M-192,-34 L-130,-28 L-130,28 L-186,24 L-200,-4Z', .95); p.shape('M-72,-36 C-60,-70 -24,-68 -8,-46 C20,-88 108,-80 108,0 C108,80 20,88 -8,46 C-24,68 -60,70 -72,36Z'); p.oval(4, 0, 27, 27, .95); p.shape(rr(56, -30, 22, 60, 8), .95); });
    p.oval(-116, 122, 26, 25); p.tube('M62,126 Q122,190 44,212', 36);
    p.both(() => { p.shape('M34,-84 L84,-142 L98,-46Z'); p.ink('M60,-86 L80,-112 L84,-68Z'); }); p.shape('M-108,-14 C-114,-114 114,-114 108,-14 C106,54 50,86 0,86 C-50,86 -106,54 -108,-14Z'); p.both(() => { p.line('M22,-4 Q42,-28 62,-4', 1.4); p.line('M78,20 L124,12 M78,34 L122,40', .9); }); snout(p, 22, 1.05); p.shape('M-22,-88 L0,-36 L22,-88Z', .9);
  };
  const crooner = p => {
    p.tube('M56,250 C130,256 156,200 142,164', 30); p.both(() => { p.shape('M4,196 L62,196 L66,320 L8,320Z'); p.shape('M2,308 C0,284 80,280 82,324 L2,324Z', .95); });
    p.tube('M56,136 Q150,128 150,40', 36); p.shape('M-62,92 C-90,150 -86,230 -72,268 C-30,284 30,284 72,268 C86,230 90,150 62,92Z'); p.shape('M-42,150 C-52,210 -36,250 0,256 C36,250 52,210 42,150Z', .9);
    p.shape('M-98,-40 C-106,-108 106,-108 98,-40 L104,14 C96,74 52,96 0,96 C-52,96 -96,74 -104,14Z'); p.both(() => p.shape('M58,-86 C110,-116 170,-66 162,10 C154,46 114,40 106,2 C102,-32 84,-46 58,-86Z')); p.shape('M-40,-84 C-44,-46 -28,4 -56,18 C-90,20 -102,-34 -72,-74Z', .95);
    p.both(() => p.line('M24,-14 Q44,-36 64,-14', 1.4)); p.dot(0, 4, 17, 12); p.shape('M-36,22 Q0,40 36,22 Q38,80 0,82 Q-38,80 -36,22Z'); p.shape('M-24,68 C-14,46 14,46 24,68 Q0,88 -24,68Z', .85);
    p.shape('M-52,94 C-20,112 20,112 52,94 L56,122 C20,138 -20,138 -56,122Z', .95);
    p.at(-76, 100, 1, .5, () => { p.shape('M-14,16 L14,16 L10,130 L-10,130Z', .95); p.oval(0, 0, 32, 33); p.line('M-31,6 Q0,18 31,6', .9); }); p.tube('M-58,136 Q-150,250 -116,184', 36); p.oval(-114, 172, 27, 25);
  };
  const tape = (p, plain) => {
    p.shape(rr(-390, -270, 780, 540, 46)); p.shape(rr(-340, -224, 680, 350, 30), .95);
    p.inside(rr(-340, -224, 680, 350, 30), () => { p.line('M-350,-150 L350,-150 M-350,46 L350,46 M-350,86 L350,86', .95); }); if (!plain) for (const [x, s] of [[-250, -1], [250, 1]]) p.at(x, -188, .62, .2 * s, () => p.shape(HEART, .9)); p.line('M-190,-188 L190,-188', .95);
    p.shape(rr(-250, -122, 500, 150, 75)); for (const x of [-158, 158]) { p.oval(x, -47, 60, 60); ring(6, a => p.at(x, -47, 1, a, () => p.ink('M-8,-60 L8,-60 L6,-44 L-6,-44Z'))); p.dot(x + 6, -42, 26, 30); p.shine(x - 3, -54, 9, 11); } p.shape(rr(-66, -92, 132, 90, 18), .95); p.line('M-34,-40 Q0,-14 34,-40', 1.5); p.both(() => p.line('M44,-60 l-6,12', .9));
    p.shape('M-230,270 L-190,150 L190,150 L230,270Z'); if (plain) { p.dot(-110, 214, 26); p.dot(110, 214, 26); } else { p.oval(-120, 220, 20, 20, .9); p.oval(120, 220, 20, 20, .9); p.shape(rr(-44, 192, 88, 48, 14), .9); } p.both(() => { p.dot(362, -242, 9); p.dot(362, 240, 9); });
  };
  const WEAR = {
    jacket(p) { p.both(() => p.shape('M48,-58 C80,-48 96,0 102,46 L70,54 C64,30 58,14 50,6Z')); p.shape('M-52,-60 L-18,-66 L18,-66 L52,-60 C58,-20 58,30 56,62 L-56,62 C-58,30 -58,-20 -52,-60Z'); p.shape('M-60,50 L60,50 L60,72 L-60,72Z', .95); p.line('M0,-34 L0,72', 1); p.shape('M-24,-70 L24,-70 L0,-30Z', .95); starAt(p, -30, 4, 20); starAt(p, 30, 4, 20); },
    dress(p) { p.both(() => p.shape('M34,-66 C66,-76 82,-44 72,-24 C60,-16 44,-20 36,-28Z', .95)); p.shape('M-28,-10 L28,-10 C50,20 84,44 96,70 C60,86 -60,86 -96,70 C-84,44 -50,20 -28,-10Z'); p.line('M-82,48 C-40,66 40,66 82,48', 1); p.shape('M-38,-66 C-20,-50 20,-50 38,-66 L36,-6 L-36,-6Z'); p.shape('M-38,-14 L38,-14 L40,6 L-40,6Z', .95); },
    tee(p) { p.shape('M-50,-52 C-20,-38 20,-38 50,-52 L104,-22 L88,18 L56,2 L58,70 L-58,70 L-56,2 L-88,18 L-104,-22Z'); p.at(0, 16, 1.05, 0, () => p.shape(HEART)); },
    pants(p) { p.shape('M-46,-58 L46,-58 L74,70 L14,74 L0,-6 L-14,74 L-74,70Z'); p.shape('M-48,-62 L48,-62 L51,-38 L-51,-38Z', .95); p.both(() => p.line('M28,-38 L44,72', 1)); },
    skirt(p) { p.shape('M-52,-46 L52,-46 L100,54 C50,74 -50,74 -100,54Z'); p.line('M-18,-28 L-36,66 M18,-28 L36,66', 1); p.shape('M-54,-52 L54,-52 L60,-26 L-60,-26Z', .95); },
    boots(p) { p.both(() => { p.shape('M14,-62 L66,-62 L68,18 C96,22 104,40 102,54 L12,54Z'); p.shape('M10,44 L104,44 L104,72 L10,72Z', .95); p.shape('M10,-68 L70,-68 L70,-44 L10,-44Z', .95); p.line('M14,-18 L67,-18 M14,8 L67,8', .95); }); },
  };

  /* ---------- names ---------- */
  const letters = who => [...(label(who) || word('Me')).toUpperCase()].slice(0, 14);
  /* a long name goes on two lines, broken at a space if there is one, else in the middle */
  const lines = (who, most) => { const L = letters(who); if (L.length <= most) return [L]; const m = L.length / 2, gaps = L.map((l, i) => l === ' ' && i ? i : 0).filter(Boolean).sort((a, b) => Math.abs(a - m) - Math.abs(b - m)), k = gaps[0] || Math.ceil(m); return [L.slice(0, k), L.slice(L[k] === ' ' ? k + 1 : k)]; };
  /* one fat letter round x,y, no wider than w, its capitals h high at most */
  const glyph = (p, l, x, y, w, h, o = {}) => p.at(x, y, 1, o.r || 0, () => {
    const c = p.c; c.save(); c.font = `200px ${FONT}`; const cap = c.measureText('H').actualBoundingBoxAscent, f = 200 * Math.min(h / cap, w / c.measureText(l).width); c.font = `${f}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const dy = cap * f / 400;
    c.strokeStyle = c.fillStyle = '#000'; c.lineWidth = 14 / p.k; if (o.deep) { c.strokeText(l, 9, dy + 9); c.fillText(l, 9, dy + 9); } c.strokeText(l, 0, dy); c.fillStyle = '#fff'; c.fillText(l, 0, dy); c.restore();
  });
  /* all the letters in one line, with air between them so that no slivers are left to colour */
  const row = (p, who, x, y, w, h, o = {}) => {
    const c = p.c, L = letters(who); c.save(); c.font = `200px ${FONT}`; const cap = c.measureText('H').actualBoundingBoxAscent, wide = L.map(l => l === ' ' ? 60 : c.measureText(l).width), air = 20, sum = wide.reduce((a, b) => a + b + air, -air), k = Math.min(h / cap, w / sum); c.restore();
    let at = x - sum * k / 2; const list = L.map((l, i) => { const q = { l, i, x: at + wide[i] * k / 2, y, w: wide[i] * k, cap: cap * k }; at += (wide[i] + air) * k; return q; }).filter(q => q.l !== ' ');
    if (!o.dry) for (const q of list) glyph(p, q.l, q.x, q.y + (o.deep ? (h - q.cap) / 2 : 0), q.w + 1, q.cap, { r: (q.i % 2 ? 1 : -1) * (o.sway || 0), deep: o.deep }); return list;
  };

  const pages = [
    { id: 'mu-singer', set: 'kpop', name: 'Big singer', draw(p) {
      rays(p, 560, 420, 0, 1100, 11, .5, .12); p.oval(560, 420, 416, 410);
      for (const [k, x, y, s, r] of [['h', 96, 150, 2, -.25], ['s', 1080, 160, 3.2, .2], ['s', 90, 640, 2.4, -.2], ['h', 1110, 520, 1.7, .25]]) sky(p, [[k, x, y, s, r]]);
      p.at(560, 400, 2.75, -.05, () => {
        BACK.waves(p); p.shape('M-24,72 L24,72 L26,130 L-26,130Z', .95); p.shape('M-124,220 C-122,142 -76,116 -34,110 L34,110 C76,116 122,142 124,220Z'); p.shape('M-34,106 C-20,128 20,128 34,106 L62,126 L22,176 L0,146 L-22,176 L-62,126Z', .95);
        head(p, { big: true, mouth: 'sing' }); FRINGE.split(p); starAt(p, 84, -66, 25, .25, 1); starAt(p, 108, -28, 17, -.1, 1); p.both(() => p.at(98, 60, .5, 0, () => p.shape(HEART, .95)));
      });
      p.at(734, 640, 1.12, -.8, () => bigmic(p, 0, 0, 1.12, 0));
      p.at(734, 640, 1.12, -.8, () => { p.shape('M-20,146 C-80,150 -86,300 10,310 L130,470 L330,330 L190,130Z'); p.shape('M150,112 L214,176 L84,330 L6,300Z', .95); }, true); 
      p.at(734, 640, 1.12, -.8, () => { p.shape('M-24,96 L24,96 L22,140 L-22,140Z'); for (let i = 0; i < 4; i++) p.shape(rr(-58, 118 + i * 42, 112 - Math.abs(i - 1) * 8, 45, 22), .95); p.shape('M-62,190 C-96,150 -70,96 -40,100 C-16,104 -18,136 -38,150', .95); });
    } },
    { id: 'mu-tape', set: 'kpop', name: 'Dancing tape', draw(p) {
      for (const [y, n] of [[130, 1], [330, 2], [530, 3]]) p.shape(`${wavy(y + 60, n % 2 ? -46 : 46, 5)} L1220,920 L-20,920Z`, .95); p.shape('M-20,770 C300,720 900,720 1220,770 L1220,920 L-20,920Z');
      p.oval(600, 826, 330, 34, .9);
      p.tube('M440,640 Q400,720 420,770', 46, 'butt'); p.tube('M740,640 Q850,690 870,740', 46, 'butt'); p.at(418, 780, 1.7, 0, () => shoe(p, 0, 0, 0, true)); p.at(884, 750, 1.7, -.35, () => shoe(p, 0, 0, 0)); band(p, 418, 750, 1.5, 24, 66); band(p, 862, 726, 1, 24, 66);
      p.tube('M250,470 Q120,460 130,300', 44); p.at(130, 270, 1.9, .1, () => hand(p, 0, 0)); p.tube('M950,420 Q1080,460 1080,560', 44); p.at(1082, 590, 1.9, 2.6, () => hand(p, 0, 0));
      p.at(600, 400, 1, -.045, () => tape(p));
      tune(p, 104, 110, 1.1, -.1); tune(p, 1096, 180, 1.15, .08); sky(p, [['s', 1120, 390, 1.2, .2], ['h', 60, 640, 1.2, -.2], ['h', 330, 70, 1, .2], ['s', 800, 60, 1.1, .1]]);
    } },
    { id: 'mu-pets', set: 'kpop', name: 'Pet band', draw(p) {
      for (const r of [600, 470, 340]) p.shape(`M${600 - r},720 A${r},${r * 1.12} 0 0 1 ${600 + r},720Z`, .95); p.shape('M-20,690 C300,650 900,650 1220,690 L1220,920 L-20,920Z'); p.shape('M-20,846 C300,806 900,806 1220,846 L1220,920 L-20,920Z');
      /* the mouse and its much too big drum */
      p.at(600, 440, 1.04, 0, () => {
        p.both(() => { p.oval(86, -214, 62, 60); p.oval(86, -210, 35, 34, .9); }); p.shape('M-104,-80 C-112,-206 112,-206 104,-80 C100,10 -100,10 -104,-80Z'); p.both(() => { p.dot(42, -108, 14, 18); p.shine(37, -115, 5.5, 6.5); p.line('M66,-76 L108,-84 M66,-64 L106,-60', .9); }); p.at(0, -80, 1, 0, () => snout(p, 0));
        for (const m of [-1, 1]) { p.tube(`M${m * 118},-32 L${m * 184},-150`, 16); p.oval(m * 188, -156, 20, 20, .95); p.oval(m * 126, -30, 28, 26); }
        p.oval(0, 150, 184, 178); ring(6, a => p.line(`M${Math.cos(a) * 146},${150 + Math.sin(a) * 141} L${Math.cos(a) * 184},${150 + Math.sin(a) * 178}`, 1), .52); p.oval(0, 150, 146, 141, 1); p.at(0, 154, 2.3, 0, () => p.shape(HEART)); p.both(() => p.shape('M100,296 L128,276 L176,336 L140,344Z', .95));
      });
      /* a cat on guitar */
      p.at(236, 440, 1.2, -.05, () => strummer(p));
      /* a dog that sings its heart out */
      p.at(962, 440, 1.2, .04, () => crooner(p));
      tune(p, 110, 130, 1.4, -.12); tune(p, 1080, 130, 1.4, .06); sky(p, [['h', 420, 110, 1.3, -.2], ['h', 790, 104, 1.3, .2]]);
    } },
    { id: 'mu-duo', set: 'kpop', name: 'Dance partners', draw(p) {
      p.shape('M-20,-20 L1220,-20 L1220,650 L-20,650Z'); for (const x of [90, 320, 880, 1110]) p.shape(`M${x - 70},-20 L${x + 70},-20 L${x + (x - 600) * .12 + 70},680 L${x + (x - 600) * .12 - 70},680Z`, .9); p.at(600, 300, 7.4, 0, () => p.shape(HEART)); p.at(600, 296, 5.5, 0, () => p.shape(HEART, .95));
      p.shape('M-20,650 C300,620 900,620 1220,650 L1220,920 L-20,920Z'); p.oval(600, 800, 520, 84);
      p.tube('M420,590 Q520,600 586,540', 48, 'butt'); p.tube('M780,590 Q680,600 614,540', 52, 'butt'); p.oval(582, 534, 32, 28); p.oval(616, 526, 32, 30);
      kid(p, 372, 372, 1.34, { lean: -.15, tilt: .08, back: 'pony', fringe: 'bangs', face: { mouth: 'sing', eyes: 'wink' }, body(p) {
        leg(p, [26, 220, 60, 270, 56, 304], 34, { flip: false, r: .15 }); leg(p, [-26, 220, -74, 250, -100, 292], 34, { r: .3 });
        arm(p, [-46, 132, -118, 140, -136, 66], 36);
        p.shape('M-50,186 L50,186 L104,262 C60,286 -60,286 -104,262Z'); p.line('M-18,196 L-36,278 M18,196 L36,278', 1); p.shape(TORSO.replace(/220/g, '194').replace('190', '170').replace('190', '170')); p.at(0, 154, .95, 0, () => p.shape(HEART, .95)); band(p, 0, 194, 0, 116, 20);
      }, over(p) { bow(p, 58, -112, .9, .4); } });
      kid(p, 828, 366, 1.34, { lean: .15, tilt: -.08, back: 'short', fringe: 'mop', face: { mouth: 'grin' }, body(p) {
        leg(p, [-30, 220, -62, 270, -58, 306], 58, { r: -.15 }); leg(p, [30, 220, 84, 250, 104, 294], 58, { r: -.3 });
        arm(p, [48, 132, 122, 140, 140, 66], 44);
        p.shape(TORSO); p.shape('M-56,204 L56,204 L58,228 L-58,228Z', .95); p.shape('M-40,104 C-22,150 22,150 40,104 C58,112 60,134 40,146 C16,164 -16,164 -40,146 C-60,134 -58,112 -40,104Z', .95); starAt(p, 0, 182, 19, 0, .95);
      } });
      sky(p, [['s', 110, 130, 1.7, .2], ['s', 1090, 130, 1.7, -.2]]);
    } },
    { id: 'mu-doll', set: 'kpop', name: 'Outfit designer', draw(p) {
      const card = (x, y, w, h, r = 0) => p.at(x, y, 1, r, () => p.shape(rr(-w / 2, -h / 2, w, h, 26), .95)), tab = (p, x, y, r) => band(p, x, y, r, 34, 44, .85);
      p.line('M-20,300 L1220,300 M-20,600 L1220,600', .95);
      card(600, 450, 390, 860); p.shape('M420,740 C520,690 680,690 780,740 L780,840 Q780,866 754,866 L446,866 Q420,866 420,840Z', .95); p.oval(600, 800, 130, 34);
      kid(p, 600, 292, 1.38, { back: 'knot', fringe: 'swoop', face: { mouth: 'smile' }, body(p) {
        p.both(() => { p.tube('M22,230 L27,340', 34, 'butt'); p.shape('M6,318 L48,318 L50,344 C72,350 74,372 62,374 L8,374Z', .95); }); p.both(() => { hand(p, 84, 222, 2.6); p.tube('M46,132 Q82,160 82,204', 32); });
        p.shape('M-52,206 L52,206 L60,268 L4,272 L0,246 L-4,272 L-60,268Z'); p.shape('M-48,110 C-22,132 22,132 48,110 L64,124 C54,150 54,186 54,218 L-54,218 C-54,186 -54,150 -64,124Z'); } });
      card(205, 156, 350, 268, -.02); p.at(205, 164, 1.4, -.02, () => { tab(p, -44, -66, -.2); tab(p, 44, -66, .2); WEAR.jacket(p); });
      card(205, 450, 350, 272, .015); p.at(205, 462, 1.4, .015, () => { tab(p, -40, -72, -.3); tab(p, 40, -72, .3); WEAR.dress(p); });
      card(205, 746, 350, 268, -.015); p.at(205, 756, 1.4, -.015, () => { tab(p, -42, -56, -.2); tab(p, 42, -56, .2); WEAR.tee(p); });
      card(995, 156, 350, 268, .02); p.at(995, 164, 1.4, .02, () => { tab(p, -36, -66, -.1); tab(p, 36, -66, .1); WEAR.pants(p); });
      card(995, 450, 350, 272, -.015); p.at(995, 464, 1.4, -.015, () => { tab(p, -40, -56, -.1); tab(p, 40, -56, .1); WEAR.skirt(p); });
      card(995, 746, 350, 268, .015); p.at(995, 756, 1.4, .015, () => WEAR.boots(p));
    } },

    { id: 'mu-album', set: 'kpop', name: 'My album cover', draw(p) {
      p.shape('M-20,-20 L1220,-20 L1220,920 L-20,920Z'); for (const x of [-300, 60, 420, 780, 1140]) p.shape(`M${x},-20 L${x + 170},-20 L${x + 470},920 L${x + 300},920Z`, .9);
      p.at(846, 452, 1, .2, () => { p.oval(0, 0, 340); p.oval(0, 0, 268, 268, .95); p.oval(0, 0, 196, 196, .95); p.oval(0, 0, 112); p.at(46, -50, .75, 0, () => p.shape(HEART, .95)); p.dot(0, 0, 13); });
      p.at(430, 452, 1, -.035, () => { p.shape(rr(-360, -372, 720, 744, 18)); p.shape(rr(-318, -330, 636, 540, 10)); p.shape(rr(-318, 238, 430, 100, 14), .95); for (const [x, w] of [[150, 14], [174, 8], [192, 20], [222, 8], [240, 14], [266, 8], [284, 20]]) p.ink(`M${x},242 h${w} v92 h${-w}Z`); });
      p.at(738, 160, 1, .12, () => { const e = []; ring(24, (a, i) => e.push([Math.cos(a) * (i % 2 ? 104 : 86), Math.sin(a) * (i % 2 ? 104 : 86)])); p.shape(poly(e)); p.at(0, 0, 1, 0, () => p.shape(star(62, .54))); });
      p.at(1010, 760, 1, -.5, () => { p.shape('M-150,-26 L70,-26 L70,26 L-150,26Z'); p.shape('M70,-24 L128,-8 L128,8 L70,24Z', .95); p.shape('M-104,-26 L-40,-26 L-40,26 L-104,26Z', .95); }); p.at(1080, 800, 1, .35, () => { p.shape('M-120,-26 L70,-26 L70,26 L-120,26Z'); p.shape('M70,-24 L128,-8 L128,8 L70,24Z', .95); p.shape('M-74,-26 L-10,-26 L-10,26 L-74,26Z', .95); });
      starAt(p, 1120, 100, 46, .2);
    } },

    /* ---------- scenes ---------- */
    { id: 'mu-mirror', set: 'kpop', name: 'Star dressing room', toys: ['star', 'heart', 'mic'], back(p) {
      p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z'); for (const x of [120, 300, 1300, 1480]) p.line(`M${x},-20 L${x},640`, .9); p.shape('M-20,640 L1620,640 L1620,920 L-20,920Z');
      /* clothes that wait for the show */
      p.tube('M-20,130 L380,130', 20); const hanger = (x, f) => p.at(x, 136, 1, 0, () => { p.line('M0,0 q16,16 0,34 L-62,66 M0,34 L62,66', 1.1); p.at(0, 126, 1.7, 0, f); });
      hanger(206, () => { p.both(() => p.shape('M46,-44 C72,-36 86,20 88,84 L60,88 L50,20Z')); p.shape('M-50,-46 L-16,-52 L16,-52 L50,-46 C56,0 56,60 54,96 L-54,96 C-56,60 -56,0 -50,-46Z'); p.line('M0,-20 L0,96', 1); p.shape('M-24,-56 L24,-56 L0,-16Z', .95); p.at(0, 0, 1, 0, () => { starAt(p, -28, 36, 19); starAt(p, 28, 36, 19); }); });
      /* hats on a shelf */
      p.shape('M1230,330 L1620,330 L1620,366 L1230,366Z'); p.at(1300, 268, 1, 0, () => { p.shape(rr(-56, -14, 112, 74, 8)); p.shape(rr(-66, -44, 132, 38, 8)); bow(p, 0, -50, .9); }); p.at(1480, 270, 1, 0, () => { p.shape('M-60,40 C-66,-60 66,-60 60,40Z'); p.shape('M-104,60 C-90,20 90,20 104,60Z'); });
      p.shape(rr(1400, 400, 190, 190, 16)); p.at(1495, 500, 1, .06, () => p.shape(star(68, .54)));
      /* the glass, with light on it */
      p.shape(rr(440, 90, 720, 720, 40)); p.inside(rr(440, 90, 720, 720, 40), () => { for (const [a, w] of [[560, 150], [900, 80], [1140, 160]]) p.shape(`M${a},90 L${a + w},90 L${a + w - 260},810 L${a - 260},810Z`, .8); });
      p.at(566, 226, 1, -.1, () => { p.shape(rr(-58, -70, 116, 140, 6)); p.shape(rr(-44, -56, 88, 86, 4), .9); p.at(0, -12, .8, 0, () => p.shape(HEART, .9)); }); p.at(1046, 214, 1.5, .15, () => p.shape(HEART));
    }, front(p) {
      p.shape(rr(376, 26, 848, 780, 70) + hole(476, 126, 648, 640, 36)); for (let i = 0; i < 6; i++) p.oval(476 + i * 129.6, 76, 34); for (let i = 1; i < 5; i++) for (const x of [426, 1174]) p.oval(x, 76 + i * 134, 34);
      p.shape('M-20,744 L1620,744 L1660,816 L-60,816Z'); p.shape('M-20,816 L1620,816 L1620,920 L-20,920Z'); for (const x of [250, 800, 1350]) { p.shape(rr(x - 230, 838, 460, 80, 12)); p.oval(x, 872, 22, 18, .95); }
      /* a puppy with curlers in its fur has a day off from combing */
      p.at(224, 560, 1.12, .03, () => {
        p.shape('M-100,214 C-120,120 -70,76 0,76 C70,76 120,120 100,214Z'); p.shape('M-40,80 L0,214 L40,80 L70,96 L36,214 L-36,214 L-70,96Z', .95); beast(p, 'dog', 'shut');
        for (const [x, y, r] of [[-62, -92, -.5], [0, -116, 0], [62, -92, .5]]) p.at(x, y, 1, r, () => { p.shape(rr(-34, -23, 68, 46, 20)); p.oval(26, 0, 11, 23, .9); });
      });
      p.at(1300, 668, 1.06, 0, () => { p.tube('M-30,-150 L-36,0', 16); p.oval(-30, -176, 26, 40); p.tube('M6,-140 L4,0', 16); p.shape('M-14,-216 L26,-216 L22,-130 L-10,-130Z'); p.tube('M46,-130 L36,0', 14); p.at(48, -146, 1, .1, () => p.shape(star(38, .52), .95)); p.shape('M-60,-60 L68,-60 L56,96 Q0,112 -48,96Z'); p.at(4, 24, 1, 0, () => p.shape(HEART, .95)); });
      p.at(1510, 712, 1.1, 0, () => { p.shape('M40,20 L78,14 L98,98 L52,98Z'); p.shape('M-104,-44 C-60,-70 20,-80 66,-60 C110,-40 110,20 66,36 C20,50 -60,34 -104,12Z'); p.shape('M-140,-52 L-104,-48 L-104,14 L-140,20Z', .95); p.oval(48, -12, 32, 32, .95); });
      p.at(640, 770, 1, -.12, () => { p.shape(rr(-90, -24, 180, 26, 12)); for (let i = 0; i < 6; i++) p.ink(rr(-80 + i * 29, 0, 13, 34, 5)); }); bow(p, 850, 776, 1.1, .1);
    } },
    { id: 'mu-dance', set: 'kpop', name: 'Dance class', toys: ['pup', 'star', 'heart'], back(p) {
      p.shape('M-20,-20 L1620,-20 L1620,660 L-20,660Z'); for (const [x, w] of [[270, 200], [800, 250], [1330, 200]]) { const a = `M${x - w},640 L${x - w},300 A${w},${w * .95} 0 0 1 ${x + w},300 L${x + w},640Z`; p.shape(a); if (x === 800) p.inside(a, () => p.line('M590,700 L925,40 M720,700 L1055,40', .8)); }
      p.line('M-20,574 L1620,574', 2.6); p.shape('M-20,640 L1620,640 L1620,920 L-20,920Z'); for (const x of [-700, -160, 140, 420, 700, 1180]) p.line(`M${800 + (x - 280) * .62},640 L${800 + (x - 280) * 1.5},920`, .85);
      const pose = m => ({ lean: .05 * m });
      kid(p, 286, 296, 1.2, { ...pose(1), back: 'bob', fringe: 'bangs', face: { mouth: 'sing' }, body(p) {
        leg(p, [-28, 220, -56, 264, -52, 308], 54, { r: 0 }); leg(p, [28, 220, 80, 240, 96, 296], 54, { r: -.2, flip: false }); arm(p, [46, 132, 124, 140, 146, 66], 38); arm(p, [-46, 132, -126, 150, -84, 200], 38);
        p.shape(TORSO); p.at(0, 166, 1.1, 0, () => p.shape(star(30, .54), .95)); p.shape('M-58,206 L58,206 L58,228 L-58,228Z', .95); }, over(p) { bow(p, -70, -92, .9, -.5); } });
      kid(p, 1300, 296, 1.2, { ...pose(1), back: 'cloud', fringe: 'curls', face: { mouth: 'grin', eyes: 'happy' }, body(p) {
        leg(p, [-28, 220, -56, 264, -52, 308], 54, { r: 0 }); leg(p, [28, 220, 80, 240, 96, 296], 54, { r: -.2, flip: false }); arm(p, [46, 132, 124, 140, 146, 66], 44); arm(p, [-46, 132, -126, 150, -84, 200], 44);
        p.shape(TORSO); p.shape('M-36,104 C-20,146 20,146 36,104 L54,110 C44,170 -44,170 -54,110Z', .95); p.shape('M-58,206 L58,206 L58,228 L-58,228Z', .95); } });
      for (const [x, y, r] of [[530, 90, 58], [1070, 90, 58]]) { p.line(`M${x},-20 L${x},${y - r}`, 1); p.oval(x, y, r); p.line(`M${x - r * .95},${y - 14} Q${x},${y + 6} ${x + r * .95},${y - 14} M${x - r * .9},${y + 22} Q${x},${y + 44} ${x + r * .9},${y + 22}`, .9); }
    }, front(p) {
      /* a mat that says where to step */
      p.shape('M496,800 L1104,800 L1160,940 L440,940Z'); p.line('M648,800 L620,920 M800,800 L800,920 M952,800 L980,920', 1); const way = (x, r) => p.at(x, 862, 1, r, () => p.shape('M-17,38 L-17,0 L-44,0 L0,-42 L44,0 L17,0 L17,38Z')); way(548, -Math.PI / 2); way(1052, Math.PI / 2); way(880, 0); p.at(716, 862, 1.15, 0, () => p.shape(star(42, .54)));
      p.at(222, 822, .96, -.03, () => { p.shape(rr(-200, -100, 400, 200, 28)); p.both(() => { p.oval(118, 14, 70); p.oval(118, 14, 40, 40, .95); }); p.shape(rr(-34, -20, 68, 76, 10), .95); p.shape(rr(-150, -84, 300, 40, 12), .95); });
      /* the cat has learnt it too */
      p.at(1270, 764, .82, .06, () => { p.tube('M-60,190 C-140,200 -150,120 -110,90', 32); p.tube('M50,120 Q140,130 146,40', 36); p.tube('M-50,120 Q-130,150 -76,186', 36); p.both(() => p.shape('M4,196 C0,170 76,166 80,212 L4,212Z')); p.shape('M-60,82 C-86,130 -80,190 -60,204 L60,204 C80,190 86,130 60,82Z'); beast(p, 'cat'); p.shape('M-104,-44 C-60,-78 60,-78 104,-44 L108,-14 C60,-48 -60,-48 -108,-14Z', .95); });
      p.at(1450, 840, 1.1, .1, () => { p.shape('M-30,-90 L30,-90 L30,-64 L-30,-64Z', .95); p.shape('M-44,-64 L44,-64 L48,80 L-48,80Z'); p.shape('M-47,-20 L47,-20 L48,36 L-48,36Z', .95); });
    } },
    { id: 'mu-moon', set: 'kpop', name: 'Moon swing video', toys: ['star', 'planet', 'heart'], back(p) {
      p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z'); p.oval(800, 900, 1010, 800); p.oval(800, 900, 800, 640); p.oval(800, 860, 560, 540);
      for (const [x, y, r, a] of [[230, 210, 62, .15], [560, 150, 46, -.2], [1040, 150, 46, .2], [1330, 200, 60, -.1]]) { p.line(`M${x},-20 L${x},${y - r}`, 1); starAt(p, x, y, r, a, 1); }
      p.tube('M430,-20 L430,420', 14); p.tube('M1170,-20 L1170,420', 14);
      for (const [x, y, s] of [[210, 760, 2.6], [1410, 760, 2.7], [560, 800, 2.2], [1040, 800, 2.2], [800, 850, 2.6]]) put(p, CLOUD, x, y, s, 0, 1);
      /* a rabbit films, a bear holds the clapper */
      p.at(224, 500, 1, 0, () => { p.shape('M-70,220 C-90,120 -60,76 0,76 C60,76 90,120 70,220Z'); beast(p, 'bunny', 'happy'); });
      p.at(236, 566, 1.05, 0, () => { p.tube('M-30,60 L-90,200', 18); p.tube('M10,60 L10,200', 18); p.tube('M40,60 L100,200', 18); p.oval(-46, -70, 44); p.oval(44, -76, 50); p.dot(-46, -70, 11); p.dot(44, -76, 12); p.shape(rr(-96, -36, 180, 104, 14)); p.shape('M80,-14 L140,-44 L140,72 L80,44Z'); p.oval(-34, 16, 26, 26, .95); });
      p.at(1326, 520, 1, 0, () => { p.shape('M-74,240 C-94,130 -64,76 0,76 C64,76 94,130 74,240Z'); beast(p, 'bear', 'happy'); });
      p.at(1316, 690, 1, -.06, () => { p.shape(rr(-110, -20, 210, 120, 10)); p.at(-108, -24, 1, -.2, () => { p.shape('M0,-34 L212,-34 L212,0 L0,0Z'); for (const x of [30, 100, 170]) p.ink(`M${x},-34 l34,0 l-18,34 l-34,0Z`); }); p.at(-4, 44, 1, 0, () => p.shape(star(38, .54), .95)); p.oval(-110, 60, 24, 23); p.oval(104, 50, 24, 23); });
    }, front(p) {
      p.shape('M430,392 C470,560 620,690 800,690 C980,690 1130,560 1170,392 C1258,690 1080,936 800,936 C520,936 342,690 430,392Z'); p.oval(500, 640, 30, 36, .95); p.oval(1096, 664, 38, 30, .95); p.oval(1140, 560, 18, 22, .95);
      p.at(800, 800, 1, 0, () => { p.both(() => { p.line('M60,-14 Q98,28 136,-24 M136,-24 l14,-4 M124,-8 l14,6', 1.6); p.oval(172, 6, 30, 19, .95); }); p.line('M-34,22 Q0,58 34,22', 1.6); });
      for (const [x, y, s] of [[90, 880, 1.8], [1510, 880, 1.8], [390, 910, 1.4], [1210, 910, 1.4]]) put(p, CLOUD, x, y, s, 0, 1);
    } },
    { id: 'mu-radio', set: 'kpop', name: 'Radio hour', toys: ['mic', 'donut', 'duck'], back(p) {
      p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z'); p.inside('M-20,-20 L1620,-20 L1620,920 L-20,920Z', () => { let d = ''; for (let i = -4; i < 10; i++) d += `M${i * 270 - 10},-20 l800,800 M${i * 270 + 60},-20 l-800,800 `; p.line(d, .85); });
      for (const r of [500, 410, 320]) p.oval(800, 470, r, r * .98);
      p.tube('M520,470 C500,40 1100,40 1080,470', 74, 'butt'); for (const t of [.2, .36, .5, .64, .8]) { const u = 1 - t, q = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d, g = (a, b, c, d) => u * u * (b - a) + 2 * u * t * (c - b) + t * t * (d - c), x = q(520, 500, 1100, 1080), y = q(470, 40, 40, 470), a = g(520, 500, 1100, 1080), b = g(470, 40, 40, 470), l = 36 / Math.hypot(a, b); p.line(`M${x - b * l},${y + a * l} L${x + b * l},${y - a * l}`, 1); } p.at(800, 0, 1, 0, () => p.both(() => { p.shape('M246,372 C350,362 392,430 392,500 C392,570 350,638 246,628Z'); p.shape(rr(192, 384, 66, 232, 32)); p.at(322, 500, 1.1, 0, () => p.shape(star(48, .54), .95)); }));
      /* the parrot reads the weather */
      p.tube('M120,690 L380,690', 26); p.tube('M250,700 L250,920', 26, 'butt');
      p.at(250, 480, 1.15, 0, () => { p.shape('M-20,120 L-34,250 L0,276 L34,250 L20,120Z'); p.shape('M-88,40 C-110,-150 110,-150 88,40 C96,130 50,180 0,180 C-50,180 -96,130 -88,40Z'); p.shape('M-44,60 C-56,130 -30,166 0,168 C30,166 56,130 44,60 C20,44 -20,44 -44,60Z', .95); p.both(() => p.shape('M84,16 C130,50 120,130 74,150 C64,110 66,60 84,16Z')); p.both(() => p.shape('M10,184 C10,160 52,160 52,186Z', .95)); p.both(() => { p.oval(40, -42, 28, 30, .95); p.dot(36, -40, 13, 16); p.shine(31, -47, 5, 6); }); p.shape('M-28,-14 C-24,-44 24,-44 28,-14 C26,12 10,28 0,38 C-10,28 -26,12 -28,-14Z', .95); p.shape('M-20,-96 C-60,-130 -30,-160 -12,-134 C-14,-180 26,-176 18,-134 C40,-156 62,-122 20,-96Z'); p.tube('M-92,-30 C-90,-134 90,-134 92,-30', 20, 'butt'); p.both(() => p.shape(rr(78, -48, 34, 64, 14))); });
      /* a radio with good news */
      p.at(1400, 602, 1.2, 0, () => { p.tube('M-70,-100 L-110,-190', 9); p.oval(-112, -196, 13, 13, .95); p.tube('M-90,-90 L-90,-126 L90,-126 L90,-90', 18); p.shape(rr(-160, -98, 320, 212, 36)); p.oval(-78, 8, 62); p.line('M-96,-6 q0,-22 0,0 M-60,-6 q0,-22 0,0', 2.6); p.line('M-104,22 Q-78,50 -52,22', 1.4); p.shape(rr(10, -66, 124, 60, 12), .95); p.line('M50,-60 L50,-24', 1.5); p.oval(42, 54, 28, 28, .95); p.oval(104, 54, 28, 28, .95); });
    }, front(p) {
      p.shape('M-20,740 L1620,740 L1620,920 L-20,920Z'); p.shape('M210,776 L1390,776 L1470,920 L130,920Z');
      for (let i = 0; i < 5; i++) { const x = 560 + i * 120; p.line(`M${x},796 L${x + (i - 2) * 4},910`, 2.2); const y = 830 + [30, -8, 40, 6, 24][i]; p.shape(rr(x - 34, y - 20, 68, 40, 12)); } for (const x of [300, 420, 1180, 1300]) { p.oval(x, 842, 44, 40); p.line(`M${x},838 l${x < 800 ? -14 : 14},-26`, 1.6); }
      p.at(470, 706, 1.05, 0, () => { p.shape('M48,-34 C100,-40 100,44 46,34 L46,14 C70,18 70,-16 48,-12Z', .95); p.shape('M-52,-56 L52,-56 L46,62 Q0,74 -46,62Z'); p.at(-2, 4, .85, 0, () => p.shape(HEART, .95)); });
      p.tube('M1110,800 L1230,706 L1178,628', 22); p.at(1088, 566, .82, -1.05, () => { p.shape('M-30,50 L30,50 L24,130 L-24,130Z'); p.shape('M-52,40 L52,40 L38,74 L-38,74Z', .95); p.oval(0, -10, 64, 72); p.line('M-62,-22 Q0,6 62,-22 M-62,14 Q0,42 62,14', .95); });
    } },

    /* ---------- a name ---------- */
    { id: 'mu-lift', set: 'name', name: 'Balloon ride', named: true, draw(p, who) {
      const rows = lines(who, 6), few = rows[0].length < 4 && !rows[1], h = rows.length > 1 ? 232 : few ? 450 : 380;
      p.shape('M-20,-20 L1220,-20 L1220,920 L-20,920Z'); p.shape('M-20,600 C200,470 380,640 600,560 C820,480 1000,610 1220,520 L1220,920 L-20,920Z'); p.shape('M-20,740 C260,640 480,790 700,730 C900,680 1060,720 1220,690 L1220,920 L-20,920Z');
      const all = rows.flatMap((r, n) => { const w = Math.min(1130 / r.length, h * .86); return r.map((l, i) => ({ l, i, x: 600 + (i - (r.length - 1) / 2) * w, y: rows.length > 1 ? 134 + n * 232 : (few ? 250 : 236) + Math.abs(i - (r.length - 1) / 2) * 14, a: w * .47, b: h * .44 })); }).filter(q => q.l !== ' '); if (all.length < 3) { put(p, CLOUD, 170, 220, 1.4); put(p, CLOUD, 1030, 300, 1.4); } if (all.length < 2) sky(p, [['s', 340, 110, 1.6, .2], ['s', 860, 110, 1.6, -.2]]);
      for (const q of all) p.line(`M${q.x},${q.y + q.b} Q${q.x},${(q.y + q.b + 560) / 2 + 24} 600,584`, .9);
      for (const q of all) p.at(q.x, q.y, 1, q.i % 2 ? .05 : -.05, () => { p.ink(`M-13,${q.b + 20} L13,${q.b + 20} L0,${q.b - 6}Z`); p.shape(`M0,${q.b} C${-q.a * .8},${q.b * .8} ${-q.a},${q.b * .2} ${-q.a},${-q.b * .2} C${-q.a},${-q.b * .75} ${-q.a * .55},${-q.b} 0,${-q.b} C${q.a * .55},${-q.b} ${q.a},${-q.b * .75} ${q.a},${-q.b * .2} C${q.a},${q.b * .2} ${q.a * .8},${q.b * .8} 0,${q.b}Z`); glyph(p, q.l, 0, -q.b * .1, q.a * 1.3, q.b * .98); });
      p.at(496, 664, .8, .05, () => { p.tube('M-34,186 Q-64,226 -50,262', 48); p.tube('M34,186 Q74,214 82,248', 48); p.shape('M-62,82 C-92,130 -86,200 -64,216 L64,216 C86,200 92,130 62,82Z'); p.shape('M-36,110 C-50,160 -36,204 0,208 C36,204 50,160 36,110Z', .95); beast(p, 'bear'); p.tube('M-54,124 Q-150,120 -158,56', 42); p.tube('M54,126 Q168,120 136,-66', 42); p.shape('M-56,82 C-20,104 20,104 56,82 L60,114 C20,132 -20,132 -60,114Z', .95); });
      p.oval(603, 600, 26, 24); put(p, CLOUD, 170, 636, 1.4); put(p, CLOUD, 1010, 640, 1.3); for (const [x, y, k] of [[130, 818, 1.9], [860, 836, 1.7], [1090, 800, 2]]) { p.tube(`M${x},${y} L${x},930`, 18); flower(p, x, y, k, 6); }
    } },
    { id: 'mu-cake', set: 'name', name: 'Birthday cake', named: true, draw(p, who) {
      p.shape('M-20,-20 L1220,-20 L1220,920 L-20,920Z'); for (const x of [150, 390, 810, 1050]) p.line(`M${x},-20 L${x},780`, .9); p.shape('M-20,760 C300,740 900,740 1220,760 L1220,920 L-20,920Z'); p.oval(600, 826, 560, 56);
      const drip = (x0, x1, y, h, n) => { const w = (x1 - x0) / n; let d = `M${x0},${y} L${x1},${y}`; for (let i = n; i > 0; i--) { const a = x0 + i * w, b = a - w, k = y + h * (i % 2 ? 1.25 : .6); d += ` L${a},${k - 14} C${a},${k + 20} ${b + 6},${k + 20} ${b},${k - 14}`; } return d + 'Z'; };
      for (const [x, k] of [[430, 1], [545, 0], [660, 1], [775, 0]]) p.at(x, 196, 1, 0, () => { p.shape(rr(-21, -78, 42, 130, 8)); if (k) p.line('M-20,-30 L20,-56 M-20,10 L20,-16', .95); else p.line('M0,-76 L0,40', .95); p.line('M0,-78 L0,-94', 1.2); p.at(0, -120, 1, 0, () => p.shape('M0,-38 C22,-10 26,4 22,16 C14,36 -14,36 -22,16 C-26,4 -22,-10 0,-38Z')); });
      p.shape('M346,240 L854,240 L854,440 L346,440Z'); p.shape(drip(346, 854, 226, 70, 6)); p.at(600, 372, 1.15, 0, () => p.shape(HEART)); for (const x of [440, 760]) p.at(x, 376, 1, 0, () => p.shape(star(32, .54)));
      p.shape('M110,424 L1090,424 L1090,804 Q600,862 110,804Z'); p.shape(drip(110, 1090, 410, 76, 9)); row(p, who, 600, 662, 900, 226);
      const berry = (x, y, s, r = 0) => p.at(x, y, s, r, () => { p.shape('M-44,-14 C-44,-44 44,-44 44,-14 C44,24 14,50 0,56 C-14,50 -44,24 -44,-14Z'); p.shape('M-40,-26 L-22,-46 L-8,-34 L0,-60 L10,-34 L24,-46 L40,-26 Q20,-8 0,-14 Q-20,-8 -40,-26Z', .95); for (const [a, b] of [[-20, 6], [0, 16], [20, 6], [-8, 34], [10, 34]]) p.dot(a, b, 3, 5); });
      berry(180, 366, 1); berry(286, 366, 1);
      /* a mouse has found the best place at the party */
      p.at(968, 316, .82, -.04, () => { p.tube('M60,96 C130,110 160,60 200,84', 15); p.both(() => { p.oval(72, -72, 48, 46); p.oval(72, -70, 26, 25, .95); }); p.shape('M-76,118 C-90,60 -60,40 0,40 C60,40 90,60 76,118Z'); p.shape('M-92,0 C-96,-92 96,-92 92,0 C88,66 40,78 0,78 C-40,78 -88,66 -92,0Z'); p.both(() => p.line('M20,-6 Q38,-30 56,-6 M66,24 L104,18 M66,36 L100,42', 1.1)); snout(p, 18, 1.05); }); berry(920, 384, .82, .1); p.oval(884, 392, 15, 14, .95); p.oval(960, 392, 15, 14, .95);
      sky(p, [['h', 150, 130, 1.3, -.2], ['h', 1050, 130, 1.3, .2], ['s', 270, 230, 1.1, .2], ['s', 930, 200, 1, -.2]]);
    } },
    { id: 'mu-night', set: 'name', name: 'Night sky', named: true, draw(p, who) {
      const rows = lines(who, 6), h = rows.length > 1 ? 178 : 330;
      p.shape('M-20,-20 L1220,-20 L1220,920 L-20,920Z'); for (const [y, a] of [[130, 60], [300, -60], [470, 56]]) p.line(wavy(y, a, 3), .95); p.oval(900, 720, 236); p.oval(742, 650, 32, 28, .95); p.oval(1062, 640, 28, 34, .95);
      const spots = rows.map((r, n) => { const list = row(p, r.join(''), 600, rows.length > 1 ? 140 + n * 222 : 296, 1080, h, { dry: true }); for (const q of list) q.y += (q.i % 2 ? 1 : -1) * h * .06; return list; });
            for (const q of spots.flat()) p.at(q.x, q.y, 1, q.i % 2 ? .06 : -.06, () => glyph(p, q.l, 0, 0, q.w + 1, q.cap));
      p.shape('M-20,740 C200,640 420,680 620,770 C800,850 1000,800 1220,750 L1220,920 L-20,920Z'); p.shape('M-20,860 C300,800 700,900 1220,840 L1220,920 L-20,920Z');
      p.at(250, 700, 1.1, -.03, () => { p.shape('M44,-166 L92,-166 L92,-60 L44,-60Z'); p.shape('M-110,-30 L110,-30 L110,100 L-110,100Z'); p.shape('M-150,-20 L-74,-116 L74,-116 L150,-20Z'); p.shape('M-28,100 L-28,30 A28,28 0 0 1 28,30 L28,100Z'); p.both(() => { p.shape(rr(46, 4, 48, 50, 8)); }); });
      /* a cat reads the sky */
      p.at(890, 700, .82, 0, () => { p.tube('M54,150 C150,170 170,70 124,40', 32); p.shape('M-60,176 C-90,80 -50,40 0,40 C50,40 90,80 66,176Z'); p.at(0, -20, 1, .08, () => beast(p, 'cat', 'happy')); p.both(() => p.shape('M4,178 C2,150 52,148 54,178Z', .95)); });
      sky(p, [['s', 64, 560, 1.4, .2], ['g', 480, 600, 1.4], ['s', 1140, 560, 1.1, -.2]]); for (const [x, y] of [[456, 800], [596, 826], [70, 800]]) { p.at(x, y, 1.15, 0, () => { p.shape('M-14,30 L14,30 L14,62 L-14,62Z', .95); p.shape('M-54,34 L0,-70 L54,34Z'); }); }
    } },
    { id: 'mu-stage', set: 'name', name: 'Name on stage', named: true, toys: ['star', 'mic', 'heart'], back(p) {
      p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z'); rays(p, 800, 440, 0, 1100, 13, .5, .24); p.oval(800, 440, 392); p.oval(800, 440, 312); 
      for (let i = 0; i < 5; i++) { const a = Math.PI * (1.18 + i * .16); p.oval(800 + Math.cos(a) * 352, 440 + Math.sin(a) * 352, 27); }
      p.shape('M-20,720 C400,690 1200,690 1620,720 L1620,920 L-20,920Z');
      for (const m of [-1, 1]) p.at(800, 0, 1, 0, () => { p.at(486, 440, 1.14, -.16, () => { p.shape('M-70,260 C-90,140 -60,80 0,80 C60,80 90,140 70,260Z'); p.tube('M-30,150 Q-100,170 -122,110', 42); beast(p, m > 0 ? 'bunny' : 'bear', 'happy'); });
        p.shape('M560,-20 L840,-20 L840,920 L566,920 C520,760 470,690 500,640 C520,610 560,600 590,560 C600,400 590,200 560,-20Z'); p.line('M650,-20 C672,240 668,440 640,620 M744,-20 C764,240 764,440 740,640 M640,700 L648,920 M744,700 L750,920', .95); p.shape('M498,628 L800,660 L800,712 L502,680 C484,668 482,640 498,628Z'); }, m < 0);
      p.shape('M-20,-20 L1620,-20 L1620,60 C1560,136 1420,136 1360,60 C1300,136 1160,136 1100,60 C1040,136 860,136 800,60 C740,136 560,136 500,60 C440,136 300,136 240,60 C180,136 40,136 -20,60Z');
    }, front(p, who) {
      p.shape('M-20,850 C400,826 1200,826 1620,850 L1620,920 L-20,920Z');
      row(p, who, 800, 752, 1060, 212, { sway: .05, deep: true });
      for (const [x, m] of [[112, 1], [1488, -1]]) p.at(x, 740, 1.25, .1 * m, () => { p.shape('M-40,20 L40,20 L16,120 L-16,120Z'); for (const [a, b, r] of [[-50, -26, -.4], [50, -26, .4], [0, -62, 0]]) p.at(a, b, 1.5, r, () => p.shape('M-28,-26 L-12,-8 L0,-34 L12,-8 L28,-26 C36,26 18,34 0,34 C-18,34 -36,26 -28,-26Z')); p.shape('M-70,10 C-30,34 30,34 70,10 L20,86 L-20,86Z'); p.shape('M-24,76 L24,76 L24,98 L-24,98Z', .95); });
    } },
    { id: 'mu-party', set: 'name', name: 'Name party', named: true, toys: ['cake', 'heart', 'star'], back(p, who) {
      p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z'); for (const x of [110, 420, 1180, 1490]) p.line(`M${x},-20 L${x},700`, .85); p.oval(800, 520, 350, 340); p.shape('M-20,690 L1620,690 L1620,920 L-20,920Z');
      const L = letters(who), n = L.length, w = Math.min(164, 1080 / n), h = Math.min(168, w * 1.42), sag = x => 96 + 56 * Math.cos((x - 800) / 700 * Math.PI / 2);
      p.line(`M-20,60 Q800,${2 * sag(800) - 60 + 4} 1620,60`, 1.2);
      const flag = (x, w, h, f) => p.at(x, 60 + (sag(800) - 58) * (1 - ((x - 800) / 820) ** 2), 1, (800 - x) / 9000, () => { p.shape(`M${-w * .46},0 L${w * .46},0 L${w * .46},${h * .82} L0,${h} L${-w * .46},${h * .82}Z`); f?.(); });
      for (const m of [-1, 1]) for (let x = 800 + m * (n / 2 * w + 74), i = 0; x > 0 && x < 1600; x += m * 140, i++) flag(x, 126, 116, () => p.at(0, 48, i % 2 ? .85 : .95, 0, () => p.shape(i % 2 ? HEART : star(34, .54), .95)));
      L.forEach((l, i) => l !== ' ' && flag(800 + (i - (n - 1) / 2) * w, w, h, () => glyph(p, l, 0, h * .43, w * .66, h * .56)));
      const hat = p => p.at(0, -92, 1, 0, () => { p.shape('M-54,14 L0,-72 L54,14 Q0,34 -54,14Z'); p.oval(0, -76, 20, 19, .95); });
      p.at(290, 506, 1.12, -.04, () => { p.tube('M-60,170 C-140,180 -150,90 -110,70', 32); p.shape('M-74,240 C-94,130 -64,76 0,76 C64,76 94,130 74,240Z'); beast(p, 'cat'); hat(p); }); 
      p.at(1290, 506, 1.12, .04, () => { p.shape('M-74,240 C-94,130 -64,76 0,76 C64,76 94,130 74,240Z'); beast(p, 'dog'); hat(p); });
      p.at(310, 716, 1, -.05, () => { p.shape(rr(-96, -56, 192, 130, 8)); p.shape('M-24,-56 L24,-56 L24,74 L-24,74Z', .95); p.shape(rr(-108, -84, 216, 44, 8)); bow(p, 0, -92, 1.15); });
    }, front(p) {
      let d = 'M-20,770 L1620,770 L1620,840'; for (let i = 8; i > 0; i--) d += ` Q${-20 + (i - .5) * 205},${900} ${-20 + (i - 1) * 205},840`; p.shape('M-20,770 L1620,770 L1620,920 L-20,920Z'); p.shape(d + 'Z');
      const cup = (x, y, s, f) => p.at(x, y, s, 0, () => { p.shape('M-52,10 L52,10 L36,80 L-36,80Z'); p.line('M-18,12 L-12,80 M18,12 L12,80', .95); p.shape('M-66,14 C-84,-20 -50,-44 -40,-40 C-36,-84 36,-84 40,-40 C50,-44 84,-20 66,14 Q0,34 -66,14Z'); f(); });
      cup(120, 742, 1.25, () => p.at(0, -82, .9, 0, () => p.shape(HEART, .95))); cup(610, 748, 1.02, () => p.at(0, -82, 1, .1, () => p.shape(star(30, .54), .95))); cup(1000, 748, 1.02, () => p.oval(0, -84, 22, 21));
      p.at(1290, 756, .95, 0, () => { p.oval(0, 60, 190, 26); p.shape('M-140,-40 L140,-40 L140,52 Q0,80 -140,52Z'); p.shape('M-140,-50 L140,-50 L140,-10 C120,20 90,20 78,-6 C60,30 20,30 6,0 C-10,30 -50,30 -66,-4 C-80,20 -120,20 -140,-10Z'); for (const x of [-84, 0, 84]) { p.shape(rr(x - 13, -122, 26, 76, 6)); p.at(x, -144, .7, 0, () => p.shape('M0,-34 C20,-8 24,4 20,16 C12,32 -12,32 -20,16 C-24,4 -20,-8 0,-34Z', .95)); } });
    } },
  ];

  const stickers = [
    { id: 'mu-k-mic', set: 'kpop', name: 'Microphone', draw(p) { p.at(26, -28, 1, .72, () => { p.shape('M-20,44 L20,44 L13,118 Q0,126 -13,118Z'); p.shape('M-40,34 L40,34 L28,60 L-28,60Z'); p.oval(0, -8, 50, 54); p.line('M-49,-18 Q0,12 49,-18 M-44,18 Q0,44 44,18', 1); }); } },
    { id: 'mu-k-phones', set: 'kpop', name: 'Headphones', draw(p) { p.tube('M-68,30 C-74,-96 74,-96 68,30', 30, 'butt'); p.line('M-14,-80 L-10,-52 M14,-80 L10,-52', 1); p.both(() => { p.shape('M56,-10 C96,-16 100,18 100,34 C100,54 94,86 56,80Z'); p.shape(rr(34, -14, 30, 98, 14)); }); } },
    { id: 'mu-k-hands', set: 'kpop', name: 'Heart hands', draw(p) { p.both(() => { p.shape('M44,20 L76,6 L98,70 L56,90Z'); p.shape('M46,60 L96,42 L98,72 L56,92Z', .95); }); p.at(0, 0, 1.75, 0, () => p.white(HEART)); p.both(() => p.tube('M19,-30 C26,-78 82,-70 76,-20 C72,12 46,30 18,60', 33)); p.both(() => p.line('M38,-84 L40,-62 M72,-68 L59,-51 M91,-38 L70,-32', .95)); } },
    { id: 'mu-k-glasses', set: 'kpop', name: 'Star glasses', draw(p) { p.both(() => p.shape('M66,-30 L97,-42 L99,-16 L72,0Z', .95)); p.shape('M-24,-28 Q0,-42 24,-28 L24,4 Q0,-10 -24,4Z', .95); for (const m of [-1, 1]) p.at(m * 49, 4, 1, m * .12, () => { p.shape(star(52, .62)); p.shape(star(32, .62), .95); }); } },
    { id: 'mu-k-light', set: 'kpop', name: 'Light stick', draw(p) { p.at(0, 0, 1, .24, () => { p.shape('M-15,42 L15,42 L13,94 Q0,102 -13,94Z'); p.shape(rr(-27, 22, 54, 24, 8)); p.at(0, -34, 1.7, 0, () => p.shape(HEART)); p.at(0, -34, .95, 0, () => p.shape(HEART, .95)); }); } },
    { id: 'mu-k-notes', set: 'kpop', name: 'Music notes', draw(p) { p.shape('M-44,-70 L74,-92 L74,46 L48,46 L48,-40 L-18,-28 L-18,62 L-44,62Z'); p.oval(-54, 64, 40, 30, 1, -.25); p.oval(38, 48, 40, 30, 1, -.25); } },
    { id: 'mu-k-tape', set: 'kpop', name: 'Cassette', draw(p) { p.shape(rr(-98, -66, 196, 132, 16)); p.shape(rr(-82, -52, 164, 76, 10), .95); p.shape(rr(-64, -34, 128, 42, 21), .95); p.both(() => { p.dot(38, -13, 13, 14); p.shine(34, -18, 4, 4); }); p.line('M-10,-8 Q0,2 10,-8', 1); p.shape('M-54,66 L-42,36 L42,36 L54,66Z', .95); } },
    { id: 'mu-k-bow', set: 'kpop', name: 'Bow', draw(p) { p.both(() => { p.shape('M4,6 L30,-2 L66,78 L42,70 L26,90Z'); p.shape('M6,-10 C28,-78 98,-80 96,-14 C98,48 28,44 6,8Z'); p.line('M32,-16 Q50,-30 66,-26 M32,0 Q48,8 62,4', .9); }); p.shape(rr(-20, -26, 40, 48, 16)); } },
    { id: 'mu-k-shoe', set: 'kpop', name: 'Sneaker', draw(p) { p.shape('M-86,50 L-86,-62 C-60,-50 -34,-52 -14,-70 L16,-16 C40,8 84,4 94,34 L94,50Z'); p.shape('M50,2 C76,8 92,16 94,36 L94,50 L40,50 C38,30 42,14 50,2Z', .95); p.shape('M-88,44 L96,44 C100,64 94,78 78,78 L-72,78 C-88,78 -92,64 -88,44Z'); p.at(-52, 2, .62, 0, () => p.shape(star(38, .54), .95)); p.line('M-14,-34 L8,-46 M-2,-14 L20,-28 M14,4 L32,-10', 1.3); } },
    { id: 'mu-k-crown', set: 'kpop', name: 'Crown', draw(p) { p.shape('M-74,74 L-92,-34 L-46,4 L0,-68 L46,4 L92,-34 L74,74 Q0,98 -74,74Z'); for (const [x, y] of [[-88, -42], [0, -78], [88, -42]]) p.oval(x > 0 ? x - 4 : x < 0 ? x + 4 : 0, y, 14, 14); p.line('M-80,40 Q0,64 80,40', 1); p.at(0, 8, .66, 0, () => p.shape(HEART, .95)); } },
    { id: 'mu-k-guitar', set: 'kpop', name: 'Guitar', draw(p) { p.at(-22, 24, 1, .74, () => { p.shape(rr(-11, -112, 22, 90, 4)); p.shape('M-20,-124 L14,-130 L22,-96 L-16,-92Z'); p.shape('M-14,-36 C-40,-60 -58,-34 -46,-6 C-78,24 -52,72 0,70 C52,72 78,24 46,-6 C58,-34 40,-60 14,-36 C8,-26 -8,-26 -14,-36Z'); p.oval(0, 8, 21, 21, .95); p.shape(rr(-26, 42, 52, 13, 5), .95); }); } },
    { id: 'mu-k-drum', set: 'kpop', name: 'Drum', draw(p) { for (const m of [-1, 1]) { p.tube(`M${m * -20},-14 L${m * 66},-74`, 14); p.oval(m * 72, -78, 16, 14); } p.shape('M-84,-12 L-78,62 C-50,96 50,96 78,62 L84,-12Z'); p.line('M-82,8 L-42,82 L0,20 L42,82 L82,8', 1); p.oval(0, -12, 86, 30); p.oval(0, -13, 62, 18, .9); } },
    { id: 'mu-k-disco', set: 'kpop', name: 'Disco ball', draw(p) { p.shape('M-14,-96 L14,-96 L18,-68 L-18,-68Z'); p.oval(0, 12, 82, 82); p.line('M-74,-22 Q0,0 74,-22 M-74,46 Q0,72 74,46 M-22,-67 Q-46,12 -22,91 M22,-67 Q46,12 22,91', 1); } },
    { id: 'mu-k-love', set: 'kpop', name: 'Love bubble', draw(p) { p.shape('M-56,-82 L56,-82 C86,-82 98,-66 98,-40 L98,14 C98,42 84,54 58,54 L2,54 L-44,92 L-36,54 L-56,54 C-84,54 -98,42 -98,14 L-98,-40 C-98,-66 -86,-82 -56,-82Z'); p.at(0, -10, 1.3, 0, () => p.shape(HEART)); } },
    { id: 'mu-n-ribbon', set: 'name', name: 'Name ribbon', draw(p) { p.both(() => { p.shape('M42,-12 L99,-24 L82,16 L99,54 L42,62Z'); p.ink('M42,64 L42,28 L67,28Z'); }); p.shape('M-66,-44 Q0,-60 66,-44 L66,36 Q0,20 -66,36Z'); } },
    { id: 'mu-n-rosette', set: 'name', name: 'Rosette', draw(p) { p.both(() => p.shape('M6,30 L50,20 L66,96 L40,82 L20,98Z')); const e = []; ring(24, (a, i) => e.push([Math.cos(a) * (i % 2 ? 74 : 60), Math.sin(a) * (i % 2 ? 74 : 60) - 22])); p.shape(poly(e)); p.oval(0, -22, 44, 44); } },
    { id: 'mu-n-talk', set: 'name', name: 'Speech bubble', draw(p) { p.shape('M0,-78 C62,-78 98,-50 98,-10 C98,34 58,56 8,56 C-2,56 -12,55 -20,54 C-34,74 -52,86 -76,90 C-64,74 -62,58 -64,42 C-86,28 -98,12 -98,-10 C-98,-50 -62,-78 0,-78Z'); } },
    { id: 'mu-n-heart', set: 'name', name: 'Heart label', draw(p) { p.at(0, 6, 2.55, 0, () => p.shape(HEART)); p.at(0, 7, 1.72, 0, () => p.shape(HEART, .95)); } },
    { id: 'mu-n-star', set: 'name', name: 'Star badge', draw(p) { const soft = r => { let d = ''; for (let i = 0; i < 5; i++) { const q = (a, k) => [Math.cos(a) * k, Math.sin(a) * k + 6].map(v => v.toFixed(1)).join(','), a = i * TAU / 5 - Math.PI / 2; d += `${i ? 'L' : 'M'}${q(a - .13, r * .94)} Q${q(a, r * 1.06)} ${q(a + .13, r * .94)} L${q(a + TAU / 10, r * .66)} `; } return d + 'Z'; }; p.shape(soft(98)); p.shape(soft(72), .95); } },
    { id: 'mu-n-ticket', set: 'name', name: 'Star ticket', draw(p) { p.at(0, 0, 1, -.1, () => { p.shape('M-94,-52 L94,-52 L94,-18 A18,18 0 0 0 94,18 L94,52 L-94,52 L-94,18 A18,18 0 0 0 -94,-18Z'); p.line('M22,-52 L22,52', 1); p.at(49, 0, .6, 0, () => p.shape(star(38, .54), .95)); }); } },
  ];
  AirArt.add({ pages, stickers });

  /* ---------- the same pages as scenes: the child stands in the middle of the story ---------- */
  const room = p => p.shape('M-20,-20 L1620,-20 L1620,920 L-20,920Z');
  BACK.tails = p => { p.both(() => { p.shape('M78,-78 C150,-136 218,-44 198,58 C190,108 164,138 142,158 C142,120 124,108 114,80 C120,30 112,-8 78,-34Z'); p.line('M132,-60 Q176,0 158,90', .75); }); p.shape('M-102,-10 C-116,-132 116,-132 102,-10 L90,54 L-90,54Z'); };
  const fist = p => { p.shape('M-24,96 L24,96 L22,140 L-22,140Z'); for (let i = 0; i < 4; i++) p.shape(rr(-58, 118 + i * 42, 112 - Math.abs(i - 1) * 8, 45, 22), .95); p.shape('M-62,190 C-96,150 -70,96 -40,100 C-16,104 -18,136 -38,150', .95); };
  const bird = (p, x, y, s, r = 0, flip) => p.at(x, y, s, r, () => {
    p.shape('M-14,-66 C-46,-104 -10,-122 2,-92 C16,-124 50,-100 18,-66Z', .95); p.oval(0, 0, 88, 80); p.shape('M-50,22 C-46,66 -24,79 0,79 C24,79 46,66 50,22 C28,4 -28,4 -50,22Z', .95); p.both(() => p.shape('M78,-30 C124,-40 134,18 88,46 C78,26 74,0 78,-30Z'));
    p.both(() => p.line('M26,-28 Q42,-48 58,-28', 1.4)); p.shape('M-22,-10 L22,-10 L0,22Z', .95); p.shape('M-24,-10 Q0,-42 24,-10 Q0,-2 -24,-10Z', .95);
  }, flip);
  const owl = p => {
    p.shape('M-88,60 C-104,-50 -96,-108 -82,-134 L-42,-104 C-16,-114 16,-114 42,-104 L82,-134 C96,-108 104,-50 88,60 C76,110 -76,110 -88,60Z'); p.shape('M-50,36 C-54,84 -30,97 0,97 C30,97 54,84 50,36 C24,20 -24,20 -50,36Z', .95);
    p.both(() => { p.shape('M86,-26 C116,10 112,64 76,84 C66,50 68,0 86,-26Z'); p.oval(39, -42, 37, 38, .95); p.dot(41, -40, 17, 20); p.shine(35, -49, 6, 7); }); p.shape('M-14,-28 L14,-28 L0,4Z', .95);
  };
  const crown = p => { p.shape('M-74,74 L-92,-34 L-46,4 L0,-68 L46,4 L92,-34 L74,74 Q0,98 -74,74Z'); for (const [x, y] of [[-88, -42], [0, -76], [88, -42]]) p.oval(x, y, 16, 16); p.at(0, 34, .9, 0, () => p.shape(HEART, .95)); };
  /* an open fan: slats round x,y from the angle a to the angle b, with a band along the edge */
  const fan = (p, x, y, r, a, b, n, r0 = r * .24, plain) => {
    const at = (t, k) => `${(x + Math.cos(t) * k).toFixed(1)},${(y + Math.sin(t) * k).toFixed(1)}`, w = (b - a) / n;
    for (let i = 0; i < n; i++) { const u = a + i * w, v = u + w; p.shape(`M${at(u, r0)} L${at(u, r)} Q${at(u + w / 2, r * 1.1)} ${at(v, r)} L${at(v, r0)}Z`, .95); if (!plain) p.line(`M${at(u, r * .7)} Q${at(u + w / 2, r * .77)} ${at(v, r * .7)}`, .95); }
  };
  /* a ribbon that waves along: every rise and every fall is a field of its own */
  const sash = (p, x0, x1, y, amp, n, h, f) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w, m = a + w / 2, u = y + (i % 2 ? amp : -amp), v = y + (i % 2 ? -amp : amp); p.shape(`M${a},${u} C${m},${u} ${m},${v} ${b},${v} l0,${h} C${m},${v + h} ${m},${u + h} ${a},${u + h}Z`); f?.(m, y + h / 2, i); } };
  const cat = (p, eyes) => { p.tube('M54,170 C150,190 170,90 124,60', 32); p.shape('M-60,196 C-90,100 -50,60 0,60 C50,60 90,100 66,196Z'); beast(p, 'cat', eyes); p.both(() => p.shape('M4,198 C2,170 52,168 54,198Z', .95)); };

  AirArt.add({ scenes: {
    /* cheek to cheek with the big star, one microphone for both */
    'mu-singer': { name: 'Big duet', toys: ['mic', 'heart', 'star'], back(p) {
      room(p); rays(p, 860, 440, 0, 1300, 10, .5, .16); p.oval(860, 440, 420, 420); sky(p, [['h', 1110, 176, 2.1, .2], ['s', 1470, 300, 3.2, .2], ['h', 1500, 620, 2.2, -.2]]);
      p.at(424, 396, 2.3, .06, () => {
        BACK.waves(p); p.shape('M-24,72 L24,72 L26,130 L-26,130Z', .95); p.shape('M-124,240 C-122,142 -76,116 -34,110 L34,110 C76,116 122,142 124,240Z'); p.shape('M-34,106 C-20,128 20,128 34,106 L62,126 L22,176 L0,146 L-22,176 L-62,126Z', .95);
        head(p, { big: true, mouth: 'sing' }); for (const m of [-1, 1]) { p.oval(m * 41, 22, 23, 28, .95); p.oval(m * 41 + 5, 23, 17, 23, .8); p.dot(m * 41 + 7, 24, 10, 13); p.shine(m * 41 + 2, 16, 5.5, 7); }      // she looks at her partner
        FRINGE.split(p); starAt(p, -84, -66, 25, -.25, 1); starAt(p, -108, -28, 17, .1, 1); p.at(-98, 60, .5, 0, () => p.shape(HEART, .95));
      });
    }, front(p) {
      p.shape('M-20,930 L-20,850 C60,700 230,690 330,790 L380,930Z'); p.at(352, 868, 1, -.42, () => p.shape(rr(-32, -92, 62, 190, 26), .95));
      p.at(556, 706, 1.02, .8, () => { bigmic(p, 0, 0, 1.12, 0); fist(p); });
      /* the third voice */
      p.tube('M1226,820 L1226,930', 24, 'butt'); p.at(1226, 740, 1, .03, () => { p.shape(rr(-160, -92, 320, 180, 14)); p.shape('M-136,-72 Q-70,-88 0,-70 L0,72 Q-70,56 -136,72Z', .95); p.shape('M136,-72 Q70,-88 0,-70 L0,72 Q70,56 136,72Z', .95); tune(p, -68, 0, .62); tune(p, 68, 0, .62); p.shape(rr(-172, 76, 344, 28, 12)); });
      bird(p, 1226, 580, .95, -.08);
    } },

    /* a ribbon of tape goes from hand to hand over her head and dances along in front */
    'mu-tape': { toys: ['mic', 'star', 'heart'], back(p) {
      room(p); [330, 210, 290, 130, 60, 110, 230, 160, 300].forEach((y, i) => { const x = -20 + i * 182; p.shape(`M${x},${y} h182 V700 h-182Z`); if (i !== 4) p.line(`M${x},${y + 56} h182`, .95); });
      p.shape('M-20,690 L1620,690 L1620,920 L-20,920Z'); for (const x of [-560, -260, 0, 260, 560]) p.line(`M${800 + x},690 L${800 + x * 1.7},920`, .95);
      p.tube('M896,196 C880,20 660,10 610,110 C580,190 500,150 458,330', 46, 'butt');
      /* the big tape */
      p.tube('M1150,480 Q1110,600 1150,712', 34, 'butt'); p.tube('M1290,490 Q1400,540 1396,640', 34, 'butt'); p.at(1152, 730, 1.45, 0, () => shoe(p, 0, 0, 0, true)); p.at(1404, 660, 1.45, -.3, () => shoe(p, 0, 0, 0)); band(p, 1147, 700, 1.4, 22, 54); band(p, 1396, 632, 1.6, 22, 54);
      p.tube('M1010,380 Q890,360 896,236', 36); p.tube('M1450,340 Q1550,340 1530,210', 36); p.at(1530, 186, 1.6, .15, () => hand(p, 0, 0)); p.at(1206, 350, .6, .07, () => tape(p, true)); p.at(896, 208, 1.6, -.1, () => hand(p, 0, 0));
      /* the little one with its pencil */
      p.tube('M250,620 L240,720', 26, 'butt'); p.tube('M350,620 Q380,670 372,724', 26, 'butt'); shoe(p, 238, 736, 0, true); shoe(p, 374, 738, 0);
      p.tube('M430,520 Q490,480 462,372', 28); p.at(460, 350, 1.2, 0, () => hand(p, 0, 0)); p.tube('M160,540 Q90,560 100,470', 28); p.at(98, 420, 1, .1, () => { p.shape('M-22,-110 L22,-110 L22,100 L-22,100Z'); p.shape('M-22,-110 L0,-164 L22,-110Z', .95); p.ink('M-8,-144 L0,-166 L8,-144Z'); p.shape(rr(-24, 76, 48, 40, 10), .95); }); hand(p, 100, 452, 0, 1.3);
      p.at(300, 530, .41, -.07, () => tape(p, true));
    }, front(p) { sash(p, -30, 1630, 776, 30, 8, 92, (x, y, i) => p.at(x, y, 1, 0, () => i % 2 ? p.shape(HEART, .95) : p.shape(star(42, .56), .95))); } },

    /* she is the drummer */
    'mu-pets': { name: 'Pet band drummer', toys: ['mic', 'star', 'pup'], back(p) {
      room(p); for (const r of [760, 610, 460]) p.shape(`M${800 - r},720 A${r},${r * .94} 0 0 1 ${800 + r},720Z`, .95); p.shape('M-20,700 C400,660 1200,660 1620,700 L1620,920 L-20,920Z'); tune(p, 560, 150, 1.2, -.1); tune(p, 1050, 150, 1.2, .1);
      p.at(300, 420, 1.28, -.04, () => strummer(p)); p.at(1210, 420, 1.28, .04, () => crooner(p));
    }, front(p) {
      const tom = (x, y, w, h, f) => { p.shape(`M${x - w},${y} L${x - w * .94},${y + h} Q${x},${y + h + 46} ${x + w * .94},${y + h} L${x + w},${y}Z`); p.oval(x, y, w, w * .27); p.oval(x, y - 2, w * .74, w * .17, .95); p.at(x, y + h * .62 + 10, 1, 0, f); };
      tom(544, 742, 122, 120, () => p.shape(star(46, .54), .95)); tom(1056, 742, 122, 120, () => p.at(0, 4, 1.2, 0, () => p.shape(HEART, .95)));
      p.oval(800, 930, 226, 226); p.oval(800, 930, 186, 186); p.oval(800, 886, 62, 50); for (const [x, y] of [[706, 838], [766, 792], [834, 792], [894, 838]]) p.oval(x, y, 27, 31, .95);
      /* the mouse has the spare sticks */
      p.at(258, 826, .84, 0, () => { p.both(() => { p.tube('M96,40 L138,-60', 15); p.oval(141, -68, 19, 19, .95); p.oval(66, -84, 50, 48); p.oval(66, -82, 28, 27, .95); }); p.shape('M-78,120 C-92,60 -60,40 0,40 C60,40 92,60 78,120Z'); p.shape('M-92,0 C-96,-92 96,-92 92,0 C88,66 40,78 0,78 C-40,78 -88,66 -92,0Z'); p.both(() => { p.line('M20,-6 Q38,-30 56,-6 M66,24 L112,16 M66,36 L108,44', 1.1); p.oval(100, 52, 24, 22); }); snout(p, 18, 1.05); });
    } },

    /* a flower of fans in front of her and a partner at each side */
    'mu-duo': { name: 'Fan dance', toys: ['heart', 'star', 'mic'], back(p) {
      room(p); for (const x of [70, 250, 1350, 1530]) p.line(`M${x},-20 L${x},720`, .9); p.at(800, 420, 9.2, 0, () => p.shape(HEART));
      p.shape('M-20,720 C400,690 1200,690 1620,720 L1620,920 L-20,920Z');
      kid(p, 322, 370, 1.24, { lean: .05, tilt: .06, back: 'short', fringe: 'bangs', face: { mouth: 'sing', eyes: 'happy' }, over(p) { bow(p, -74, -92, 1, -.5); }, body(p) {
        leg(p, [26, 220, 40, 270, 36, 306], 34, { flip: false, r: .1 }); leg(p, [-26, 220, -44, 260, -42, 306], 34, { r: -.1 }); arm(p, [-46, 132, -122, 172, -84, 212], 36); fan(p, 160, -44, 200, -2.72, -.42, 5, 40, true); arm(p, [46, 132, 148, 122, 154, 0], 36);
        p.shape('M-50,186 L50,186 L112,266 C60,290 -60,290 -112,266Z'); p.line('M-18,196 L-40,282 M18,196 L40,282', 1); p.shape(TORSO.replace(/220/g, '194').replace(/190/g, '170')); p.at(0, 154, .95, 0, () => p.shape(HEART, .95)); band(p, 0, 194, 0, 116, 20);
      } });
      kid(p, 1262, 366, 1.24, { lean: -.05, tilt: -.06, back: 'short', fringe: 'mop', face: { mouth: 'grin' }, body(p) {
        leg(p, [-30, 220, -48, 270, -46, 306], 56, { r: 0 }); leg(p, [30, 220, 48, 260, 48, 306], 56, { r: 0 }); arm(p, [48, 132, 126, 172, 88, 212], 44); fan(p, -160, -44, 200, -2.72, -.42, 5, 40, true); arm(p, [-46, 132, -148, 122, -154, 0], 44);
        p.shape(TORSO); p.shape('M-56,204 L56,204 L58,228 L-58,228Z', .95); p.shape('M-40,104 C-22,150 22,150 40,104 C58,112 60,134 40,146 C16,164 -16,164 -40,146 C-60,134 -58,112 -40,104Z', .95); starAt(p, 0, 182, 19, 0, .95);
      } });
    }, front(p) { for (const m of [-1, 1]) fan(p, 800 + m * 400, 970, 290, Math.PI * 1.02, Math.PI * 1.98, 6); fan(p, 800, 990, 292, Math.PI * 1.08, Math.PI * 1.92, 7); } },

    /* her own workshop: the model tries on what she has sewn */
    'mu-doll': { toys: ['star', 'heart', 'pup'], back(p) {
      room(p); p.line('M-20,560 L1620,560', .95); for (const x of [60, 480, 1080, 1500]) p.line(`M${x},-20 L${x},560`, .85); p.shape('M-20,640 L1620,640 L1620,920 L-20,920Z');
      for (const [x, y, r, f, dy] of [[592, 160, -.05, 'tee', -8], [804, 146, .02, 'pants', -8], [1010, 160, .05, 'skirt', 0]]) p.at(x, y, 1, r, () => { p.shape(rr(-96, -118, 192, 236, 12), .95); p.at(0, dy, .84, 0, () => WEAR[f](p)); p.dot(0, -100, 9); });
      p.tube('M300,560 L300,800', 26, 'butt'); p.shape('M262,236 L338,236 L344,300 L256,300Z'); p.oval(300, 226, 46, 22); p.at(300, 422, 1.75, 0, () => WEAR.jacket(p));
      kid(p, 1214, 350, 1.14, { lean: -.03, tilt: -.08, back: 'knot', fringe: 'swoop', face: { mouth: 'grin', eyes: 'happy' }, body(p) {
        p.both(() => p.tube('M26,270 L27,400', 38, 'butt')); arm(p, [-50, 134, -128, 130, -146, 62], 32); arm(p, [50, 134, 104, 170, 112, 222], 32);
        p.shape('M-36,186 L36,186 C60,216 104,254 122,296 C70,322 -70,322 -122,296 C-104,254 -60,216 -36,186Z'); p.line('M-103,262 C-56,286 56,286 103,262', 1); p.shape('M-50,112 C-24,132 24,132 50,112 L42,186 L-42,186Z'); p.both(() => p.shape('M38,112 C74,98 98,128 86,152 C68,160 50,150 40,138Z', .95)); p.shape('M-46,176 L46,176 L46,200 L-46,200Z', .95); p.at(0, 154, .6, 0, () => p.shape(HEART, .95));
      } });
    }, front(p) {
      p.shape('M-20,766 L1620,766 L1620,920 L-20,920Z'); p.shape('M-20,840 L1620,840 L1620,920 L-20,920Z');
      /* cloth runs out of the machine and over the edge of the table */
      p.shape('M330,766 L990,766 C1050,776 1060,820 1066,930 L610,930 C606,860 590,828 330,828Z'); for (const [x, y, s, r] of [[560, 798, .6, 0], [700, 860, 1, .15], [842, 836, 1, -.1], [976, 872, 1, .1]]) p.at(x, y, s, r, () => p.shape(HEART, .95));
      p.at(304, 700, 1.12, 0, () => { p.shape(rr(-150, 46, 310, 46, 12)); p.shape(rr(70, -80, 80, 132, 10)); p.shape(rr(-140, -110, 290, 66, 22)); p.shape(rr(-134, -56, 62, 56, 10), .95); p.line('M-103,0 L-103,44', 1.6); p.ink(rr(-124, 36, 42, 11, 4)); p.oval(168, -78, 24, 42); p.shape(rr(-6, -170, 52, 62, 10), .95); p.line('M20,-104 L20,-112', 2); p.at(-20, -77, .55, 0, () => p.shape(HEART, .95)); });
      /* a hedgehog is the pincushion */
      p.at(1120, 768, .8, 0, () => { const e = []; for (let i = 0; i < 25; i++) { const a = Math.PI * (1 - i / 24) , r = i % 2 ? 104 : 132; e.push([Math.cos(a) * r + 14, -Math.sin(a) * r + 40]); } for (const [x, y] of [[-34, -118], [34, -132], [96, -98]]) { p.line(`M${x},${y} L${x * .7},-50`, 1.2); p.oval(x, y, 17, 17, .95); } p.shape(poly(e)); p.shape('M-150,28 C-140,-14 -100,-34 -56,-26 C-20,-16 -14,24 -30,52 L-118,52 C-138,50 -152,42 -150,28Z'); p.dot(-150, 22, 11, 10); p.line('M-96,4 q12,-14 24,0', 1.4); p.line('M-124,36 q10,8 20,0', 1); p.shape('M-60,-18 C-54,-46 -22,-40 -28,-10Z', .95); });
      for (const [x, h] of [[1420, 100], [1510, 130]]) { p.shape(`M${x - 34},${790 - h} h68 v${h} h-68Z`); p.shape(rr(x - 44, 778 - h, 88, 20, 8), .95); p.shape(rr(x - 44, 782, 88, 20, 8), .95); }
    } },

    /* she is the picture on the cover, the cat holds it up */
    'mu-album': { toys: ['star', 'mic', 'heart'], back(p) {
      room(p); for (const x of [-420, -60, 300, 660, 1020, 1380]) p.shape(`M${x},-20 L${x + 180},-20 L${x + 480},920 L${x + 300},920Z`, .9);
      p.oval(1190, 430, 340); p.oval(1190, 430, 278, 278, .95); p.oval(1190, 430, 216, 216, .95);
      p.at(262, 420, 1.12, .05, () => { p.tube('M-50,250 C-140,250 -150,150 -118,130', 34); p.shape('M-84,440 C-94,130 -64,76 0,76 C64,76 94,130 84,440Z'); beast(p, 'cat', 'happy'); });
      const pic = rr(430, 64, 740, 660, 10); p.white(pic); p.inside(pic, () => { p.shape(pic); p.oval(800, 400, 296, 290); p.oval(800, 400, 226, 220, .95); put(p, CLOUD, 520, 220, 1.1); put(p, CLOUD, 1090, 300, 1.1); for (const [y, a] of [[520, 26], [610, -26]]) p.shape(`${wavy(y, a, 4, 400, 1200)} L1200,760 L400,760Z`, .95); });
    }, front(p) {
      p.at(800, 450, 1, -.022, () => { p.shape(rr(-408, -410, 816, 836, 20) + hole(-326, -340, 652, 580, 12)); p.shape(rr(-326, 280, 470, 106, 14), .95); for (const [x, w] of [[180, 14], [204, 8], [222, 20], [252, 8], [270, 14], [296, 8], [312, 14]]) p.ink(`M${x},284 h${w} v98 h${-w}Z`); });
      p.at(1184, 158, 1, .12, () => { const e = []; ring(24, (a, i) => e.push([Math.cos(a) * (i % 2 ? 112 : 92), Math.sin(a) * (i % 2 ? 112 : 92)])); p.shape(poly(e)); p.shape(star(66, .54)); });
      for (const [x, y, r] of [[396, 560, -.05], [398, 682, .05]]) p.at(x, y, 1, r, () => { p.shape('M-60,-38 C-10,-46 44,-44 48,-2 C48,36 0,42 -60,38Z'); p.line('M20,-16 L46,-14 M20,12 L46,14', .95); });
      const crayon = (x, y, r) => p.at(x, y, 1.15, r, () => { p.shape('M-150,-28 L70,-28 L70,28 L-150,28Z'); p.shape('M70,-26 L132,-9 L132,9 L70,26Z', .95); p.shape('M-104,-28 L-34,-28 L-34,28 L-104,28Z', .95); }); crayon(1330, 812, -.62); crayon(1400, 850, .3);
    } },

    /* the letters lift the sofa over the hills */
    'mu-lift': { name: 'Flying sofa', named: true, toys: ['duck', 'heart', 'star'], back(p, who) {
      room(p); p.shape('M-20,600 C200,520 420,620 700,560 C980,500 1300,600 1620,540 L1620,920 L-20,920Z'); p.shape('M-20,760 C300,680 560,800 900,740 C1200,690 1400,740 1620,720 L1620,920 L-20,920Z');
      const L = letters(who), n = L.length, w = Math.min(196, 1120 / n), a = w * .47, b = Math.min(112, w * .64 + 24), few = n < 3, all = L.map((l, i) => ({ l, i, x: 790 + (i - (n - 1) / 2) * w, y: 192 + ((i - (n - 1) / 2) / Math.max(1, n / 2)) ** 2 * 20 })).filter(q => q.l !== ' ');
      if (few) for (const m of [-1, 1]) all.push({ i: m > 0 ? 1 : 0, x: 790 + m * (n * w / 2 + 130), y: 212 });      // two more balloons for a very short name
      p.oval(130, 190, 84, 84); put(p, CLOUD, 130, 290, 1.4); put(p, CLOUD, 1480, 360, 1.5); for (const [x, y, k] of [[96, 700, 1], [1500, 660, 1]]) p.at(x, y, k, 0, () => { p.shape('M-50,0 L50,0 L50,80 L-50,80Z'); p.shape('M-70,6 L0,-60 L70,6Z'); p.shape(rr(-18, 20, 36, 36, 6), .95); });
      for (const q of all) { const e = q.x < 790 ? 246 : 1354; p.line(`M${q.x},${q.y + b} C${q.x},${q.y + b + 150} ${e + (790 - e) * .3},${520} ${e},640`, .9); }
      for (const q of all) p.at(q.x, q.y, 1, q.i % 2 ? .05 : -.05, () => { p.ink(`M-12,${b + 17} L12,${b + 17} L0,${b - 6}Z`); p.shape(`M0,${b} C${-a * .8},${b * .8} ${-a},${b * .2} ${-a},${-b * .2} C${-a},${-b * .75} ${-a * .55},${-b} 0,${-b} C${a * .55},${-b} ${a},${-b * .75} ${a},${-b * .2} C${a},${b * .2} ${a * .8},${b * .8} 0,${b}Z`); q.l ? glyph(p, q.l, 0, -b * .1, a * 1.36, b * 1.04) : p.at(0, -b * .1, b / 60, 0, () => p.shape(HEART, .95)); });
      p.shape('M230,800 L230,560 C230,470 330,450 400,480 C520,420 660,430 800,470 C940,430 1080,420 1200,480 C1270,450 1370,470 1370,560 L1370,800Z'); p.line('M610,452 L610,760 M990,452 L990,760', .95);
      p.at(384, 476, 1.02, .04, () => { p.shape('M-74,300 C-94,130 -64,76 0,76 C64,76 94,130 74,300Z'); beast(p, 'bear', 'happy'); p.shape('M-56,82 C-20,104 20,104 56,82 L60,114 C20,132 -20,132 -60,114Z', .95); });
      p.at(1216, 548, .94, -.05, () => { p.shape('M-74,300 C-94,130 -64,76 0,76 C64,76 94,130 74,300Z'); beast(p, 'bunny', 'shut'); });
    }, front(p) {
      for (const x of [330, 1270]) p.shape(`M${x - 26},838 L${x + 26},838 L${x + 16},892 L${x - 16},892Z`); p.shape(rr(236, 768, 1128, 84, 24)); for (const x of [270, 624, 978]) p.shape(rr(x, 700, 352, 82, 30));
      for (const x of [246, 1354]) { p.shape(rr(x - 66, 640, 132, 214, 40)); p.oval(x, 684, 50, 46, .95); }
      /* a blanket for the cold wind up there */
      for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const x = 604 + i * 98, y = 694 + k * 88; p.shape(`M${x},${y} h98 v${k ? 92 + (i % 2) * 8 : 88} h-98Z`, .95); if ((i + k) % 2) p.at(x + 49, y + 44, .72, 0, () => p.shape(HEART, .95)); }
      put(p, CLOUD, 90, 900, 2); put(p, CLOUD, 1520, 896, 2);
    } },

    /* she jumps out of her own cake */
    'mu-cake': { named: true, toys: ['cake', 'heart', 'star'], back(p) {
      room(p); rays(p, 800, 520, 0, 1300, 12, .5, .13); p.shape(poly(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, r = i % 2 ? 310 : 380; return [800 + Math.cos(a) * r, 400 + Math.sin(a) * r * .94]; })));
      sky(p, [['h', 640, 196, 1.4, -.2], ['s', 800, 150, 1.7, 0], ['h', 960, 196, 1.4, .2]]); put(p, HEART, 1470, 260, 3, .15); p.line('M1456,360 Q1440,480 1470,600', .9);
      p.oval(800, 644, 660, 58); p.oval(800, 640, 420, 26, .95);
      /* the baker has just iced the last letter */
      p.at(286, 440, 1.16, .05, () => { p.shape('M-84,340 C-100,130 -64,76 0,76 C64,76 100,130 84,340Z'); p.shape('M-50,120 L50,120 L64,300 L-64,300Z', .95); beast(p, 'bear', 'happy'); p.shape('M-66,-96 C-130,-110 -120,-200 -60,-190 C-46,-236 46,-236 60,-190 C120,-200 130,-110 66,-96Z'); p.shape(rr(-70, -112, 140, 40, 12), .95); });
    }, front(p, who) {
      p.shape('M140,644 A660,58 0 0 0 1460,644 L1460,930 L140,930Z'); const drips = 10, w = 1320 / drips, rim = x => 644 + 58 * Math.sqrt(Math.max(0, 1 - ((x - 800) / 660) ** 2)); let d = `M140,644 A660,58 0 0 0 1460,644`; for (let i = drips; i > 0; i--) { const a = 140 + i * w, b = a - w, k = rim((a + b) / 2) + (i % 2 ? 44 : 22); d += ` L${a},${k - 10} C${a},${k + 14} ${b + 5},${k + 14} ${b},${k - 10}`; } p.shape('M140,644 A660,58 0 0 0 1460,644 L1220,640 A420,26 0 0 1 380,640Z'); p.shape(d + 'Z'); row(p, who, 800, 822, 1080, 122);
      const candle = (x, y, k) => p.at(x, y, 1, 0, () => { p.shape(rr(-20, -110, 40, 120, 8)); p.line(k ? 'M-19,-60 L19,-86 M-19,-20 L19,-46' : 'M0,-108 L0,8', .95); p.line('M0,-110 L0,-124', 1.2); p.at(0, -152, 1, 0, () => p.shape('M0,-38 C22,-10 26,4 22,16 C14,36 -14,36 -22,16 C-26,4 -22,-10 0,-38Z')); }); candle(1080, 684, 0); candle(1376, 666, 1);
      p.tube('M340,586 Q400,630 452,566', 48); p.at(500, 560, 1, .7, () => { p.shape('M-50,-70 C-20,-90 20,-90 50,-70 L14,60 L-14,60Z'); p.shape('M-14,58 L14,58 L6,88 L-6,88Z', .95); p.shape('M-26,-80 L26,-80 L36,-110 L-36,-110Z', .95); }); p.oval(462, 570, 32, 28);
      /* and the mouse is already there */
      p.at(1218, 594, .84, -.04, () => { p.tube('M60,96 C130,110 160,60 200,84', 15); p.both(() => { p.oval(72, -72, 48, 46); p.oval(72, -70, 26, 25, .95); }); p.shape('M-76,118 C-90,60 -60,40 0,40 C60,40 90,60 76,118Z'); p.shape('M-92,0 C-96,-92 96,-92 92,0 C88,66 40,78 0,78 C-40,78 -88,66 -92,0Z'); p.both(() => p.line('M20,-6 Q38,-30 56,-6 M66,24 L104,18 M66,36 L100,42', 1.1)); snout(p, 18, 1.05); });
      const berry = (x, y, s, r) => p.at(x, y, s, r, () => { p.shape('M-44,-14 C-44,-44 44,-44 44,-14 C44,24 14,50 0,56 C-14,50 -44,24 -44,-14Z'); p.shape('M-40,-26 L-22,-46 L-8,-34 L0,-60 L10,-34 L24,-46 L40,-26 Q20,-8 0,-14 Q-20,-8 -40,-26Z', .95); for (const [a, b] of [[-20, 6], [0, 16], [20, 6], [-8, 34], [10, 34]]) p.dot(a, b, 3, 5); }); berry(1186, 664, .8, .1); berry(214, 626, 1.1, -.08); berry(326, 646, 1.1, .08); p.oval(1148, 670, 14, 13, .95); p.oval(1224, 670, 14, 13, .95);
    } },

    /* on the roof at night: her name is a sign in the stars */
    'mu-night': { name: 'Stars over the roof', named: true, toys: ['star', 'planet', 'ufo'], back(p, who) {
      room(p); for (const [y, a] of [[120, 50], [300, -56], [460, 50]]) p.line(wavy(y, a, 4, -20, 1620), .95); p.oval(1206, 500, 236); p.oval(1096, 400, 30, 26, .95); p.oval(1360, 460, 28, 36, .95);
      const list = row(p, who, 790, 204, 1060, 146, { dry: true }), dy = q => (q.i % 2 ? 12 : -12); starAt(p, Math.max(150, list[0].x - list[0].w / 2 - 90), 262, 46, .2, 1); starAt(p, Math.min(1450, list.at(-1).x + list.at(-1).w / 2 + 90), 150, 46, -.2, 1);
      for (const q of list) p.at(q.x, q.y + dy(q), 1, q.i % 2 ? .06 : -.06, () => glyph(p, q.l, 0, 0, q.w + 1, q.cap));
      p.shape('M-20,640 C160,540 380,600 620,650 C900,700 1200,560 1620,640 L1620,920 L-20,920Z'); for (const [x, y, s] of [[1500, 620, 1.5], [590, 640, 1.1]]) p.at(x, y, s, 0, () => { p.shape('M-50,0 L50,0 L50,80 L-50,80Z'); p.shape('M-70,6 L0,-60 L70,6Z'); p.shape(rr(-18, 20, 36, 36, 6), .95); });
      p.at(1206, 560, 1.06, -.04, () => cat(p, 'happy'));
    }, front(p) {
      const y0 = 748; for (const r of [1, 0]) for (let i = -1; i < 9; i++) { const w = 200, x = i * w + (r ? 0 : w / 2) - 40, y = y0 + r * 98; p.shape(`M${x},${y - 60 * r - 10} L${x},${y + 58} C${x},${y + 118} ${x + w},${y + 118} ${x + w},${y + 58} L${x + w},${y - 60 * r - 10}Z`, .95); }
      for (let i = 0; i < 6; i++) p.shape(rr(-60 + i * 290, y0 - 34, 296, 56, 26));
      p.at(72, 0, 1, 0, () => { p.shape('M80,560 L230,560 L230,760 L80,760Z'); p.shape(rr(62, 528, 186, 46, 8)); p.line('M80,650 L230,650 M155,574 L155,650', .95); p.at(154, 440, .98, .04, () => owl(p)); });
      p.at(66, 0, 1, 0, () => { p.tube('M372,600 L300,730', 16); p.tube('M372,600 L452,730', 16); p.tube('M372,600 L376,730', 16); p.at(372, 580, 1, -.62, () => { p.shape(rr(-126, -26, 90, 52, 10)); p.shape(rr(-44, -36, 120, 72, 10)); p.shape('M70,-44 L160,-54 L160,54 L70,44Z'); p.shape(rr(150, -62, 26, 124, 10), .95); }); p.oval(372, 596, 20, 20, .95); });
    } },

    /* the star of the evening hands over her crown */
    'star': { toys: ['star', 'mic', 'heart'], back(p) {
      room(p); for (const x of [150, 420, 1180, 1450]) p.line(`M${x},-20 L${x},700`, .85); p.shape('M60,-20 L200,-20 L760,760 L330,760Z', .9); p.shape('M1400,-20 L1540,-20 L1270,760 L840,760Z', .9); p.at(800, 474, 1, 0, () => p.shape(star(468, .6)));
      p.shape('M-20,700 C400,660 1200,660 1620,700 L1620,920 L-20,920Z'); p.oval(800, 790, 430, 70, .95);
      kid(p, 300, 344, 1.2, { lean: .04, tilt: .08, back: 'tails', fringe: 'bangs', face: { mouth: 'grin', eyes: 'happy' }, body(p) {
        p.both(() => { p.tube('M24,250 L27,330', 34, 'butt'); p.shape('M4,276 L50,276 L52,340 C76,346 78,372 64,374 L6,374Z', .95); }); arm(p, [-48, 132, -120, 170, -116, 226], 34);
        p.shape('M-46,190 L46,190 L104,270 C64,290 -64,290 -104,270Z'); p.line('M-18,198 L-38,284 M18,198 L38,284', 1); p.shape('M-52,112 C-20,126 20,126 52,112 L48,202 L-48,202Z'); p.at(0, 156, 1, 0, () => p.shape(star(26, .54), .95)); band(p, 0, 198, 0, 108, 20); arm(p, [48, 132, 90, 220, 132, 230], 34);
      }, over(p) { p.both(() => p.at(94, -62, .7, .2, () => p.shape(HEART, .95))); } });
    }, front(p) {
      p.at(488, 676, 1, .05, () => { p.shape('M-96,-14 C-112,-34 112,-34 96,-14 C112,10 108,34 90,44 C40,30 -40,30 -90,44 C-108,34 -112,10 -96,-14Z'); p.oval(-96, 40, 15, 15, .95); p.oval(96, 40, 15, 15, .95); p.at(0, -72, .84, 0, () => crown(p)); });
      /* broad steps with one star for her to stand on */
      for (const [y, b] of [[790, 0], [856, 1]]) { p.shape(`M-20,${y + 30} C400,${y - 10} 1200,${y - 10} 1620,${y + 30} L1620,930 L-20,930Z`); for (const x of b ? [120, 460, 800, 1140, 1480] : [290, 630, 970, 1310]) p.line(`M${x},${y + 30 - Math.sin((x + 20) / 1640 * Math.PI) * 30} L${x},${y + 90}`, .95); }
      /* the stage manager has a list with one star on it */
      p.at(1206, 548, 1.14, -.05, () => { p.shape('M-74,280 C-94,130 -64,76 0,76 C64,76 94,130 74,280Z'); beast(p, 'dog'); p.tube('M-112,0 C-112,-138 112,-138 112,0', 18, 'butt'); p.shape(rr(-134, -26, 44, 76, 18)); p.line('M-112,50 Q-110,80 -56,72', 1.6); p.dot(-48, 70, 12, 9); p.at(-50, 192, 1, -.1, () => { p.shape(rr(-66, -76, 132, 160, 10)); p.shape(rr(-28, -90, 56, 28, 8), .95); p.shape(star(44, .54), .95); }); p.oval(16, 206, 25, 23); });
    } },

    /* the whole band sits in the bus and she drives */
    'group': { name: 'Band bus', toys: ['pup', 'mic', 'star'], back(p) {
      room(p); p.shape('M-20,640 L1620,640 L1620,920 L-20,920Z'); for (const x of [40, 1560]) { p.shape(`M${x - 18},600 h36 v124 h-36Z`); p.oval(x, 540, 96, 110); } put(p, CLOUD, 40, 130, 1.1); put(p, CLOUD, 1560, 150, 1.1);
      p.shape(rr(240, 60, 1120, 760, 60)); for (const x of [470, 1130]) p.line(`M${x},230 L${x},460`, .95); p.line('M240,460 L1360,460', .95);
      for (const [x, y, w] of [[396, 430, 118], [1204, 430, 118], [800, 380, 190]]) { p.shape(rr(x - w, y, w * 2, 420, 60)); }
      kid(p, 1002, 372, .8, { tilt: .08, back: 'waves', fringe: 'split', face: { eyes: 'shut' }, body(p) { p.shape(TORSO); } }); p.at(596, 372, .82, -.08, () => { p.shape('M-74,240 C-94,130 -64,76 0,76 C64,76 94,130 74,240Z'); beast(p, 'dog'); });
      kid(p, 396, 440, 1.12, { tilt: .06, back: 'short', fringe: 'swoop', face: { mouth: 'grin', eyes: 'wink' }, body(p) { p.shape(TORSO); p.shape('M-34,110 L-10,122 L0,146 L10,122 L34,110 L26,98 L-26,98Z', .95); p.line('M0,146 L0,220', 1); } });
      kid(p, 1194, 440, 1.02, { tilt: -.06, back: 'cloud', fringe: 'curls', face: { mouth: 'sing', eyes: 'happy' }, body(p) { p.shape(TORSO); p.line('M-56,150 L56,150 M-57,180 L57,180', 1); } });
    }, front(p, who) {
      p.shape(rr(170, 40, 1260, 830, 90) + hole(262, 252, 1076, 438, 60)); p.shape(rr(300, 106, 1000, 126, 34), .95); row(p, who, 800, 170, 900, 88);
      for (const m of [-1, 1]) { p.shape(rr(800 + m * 726 - 44, 300, 88, 170, 34)); p.tube(`M${800 + m * 636},250 Q${800 + m * 700},230 ${800 + m * 722},300`, 18, 'butt'); }
      /* the wheel, and the face of the bus */
      p.tube('M664,700 C680,622 920,622 936,700', 24, 'butt'); p.shape(rr(236, 684, 1128, 34, 14));
      for (const m of [-1, 1]) { p.oval(800 + m * 470, 790, 58, 58); p.oval(800 + m * 470, 790, 34, 34, .95); p.line(`M${800 + m * 250 - 90},706 L${800 + m * 250 + 60},640`, 2.6); } p.shape('M520,752 C660,772 940,772 1080,752 C1070,820 940,842 800,842 C660,842 530,820 520,752Z'); p.line('M660,768 L668,832 M800,770 L800,842 M940,768 L932,832', .95);
      p.shape(rr(130, 852, 1340, 60, 26));
    } },

    /* the biggest fan of all holds her banner with her */
    'fankit': { name: 'My biggest fan', toys: ['heart', 'star', 'mic'], back(p) {
      room(p); rays(p, 800, 470, 0, 1300, 14, .5, .1);
      const light = (x, y, r, f) => p.at(x, y, 1.7, r, () => { p.shape('M-15,46 L15,46 L12,250 L-12,250Z', .95); p.shape('M-30,40 L30,40 L22,68 L-22,68Z', .95); p.oval(0, -14, 66, 62); f(); }); light(196, 400, -.16, () => p.at(0, -10, 1, 0, () => p.shape(HEART, .95))); light(1404, 400, .16, () => p.at(0, -12, 1, 0, () => p.shape(star(40, .54), .95)));
      p.shape('M290,930 C250,560 470,400 800,400 C1130,400 1350,560 1310,930Z'); p.oval(800, 720, 330, 300);
      p.at(800, 214, 2.55, 0, () => { p.both(() => { p.oval(76, -78, 40, 38); p.oval(77, -78, 21, 20, .95); }); p.shape('M-108,-12 C-114,-114 114,-114 108,-12 C106,56 50,88 0,88 C-50,88 -106,56 -108,-12Z'); p.oval(0, 34, 52, 36, .95); p.both(() => { p.dot(48, -6, 13, 16); p.shine(44, -12, 5, 6); p.line('M30,-34 Q46,-44 62,-34', .9); }); snout(p, 18, 1.1); p.tube('M-104,-6 C-108,-134 108,-134 104,-6', 20, 'butt'); p.both(() => p.shape('M92,-30 C134,-40 142,-16 142,10 C142,36 128,56 92,48Z')); });
    }, front(p, who) {
      for (const m of [-1, 1]) p.tube(`M${800 + m * 470},640 Q${800 + m * 580},700 ${800 + m * 560},790`, 116);
      p.shape('M226,730 Q800,690 1374,730 L1374,890 Q800,850 226,890Z'); p.line('M264,728 L264,888 M1336,728 L1336,888', .95); row(p, who, 800, 792, 960, 112);
      for (const m of [-1, 1]) p.at(800 + m * 566, 802, 1, 0, () => { p.shape('M-52,-40 C-40,-74 44,-74 54,-36 C62,24 44,56 4,56 C-40,56 -62,20 -52,-40Z'); p.line('M-22,20 L-22,50 M4,22 L4,54 M28,20 L28,48', 1); }, m < 0);
    } },

    /* somebody has painted wings on the wall, just as high as her shoulders */
    'dance': { name: 'Street wings', toys: ['heart', 'pup', 'star'], back(p) {
      room(p); for (const [y, xs] of [[180, [90, 1500]], [360, [40, 1560]], [540, [100, 1480]]]) { p.line(`M-20,${y} L1620,${y}`, .85); for (const x of xs) p.line(`M${x},${y - 180} L${x},${y}`, .85); } p.shape('M-20,700 L1620,700 L1620,920 L-20,920Z');
      p.at(800, 0, 1, 0, () => p.both(() => {
        const feather = (x, y, u, v, w) => { const l = Math.hypot(u - x, v - y); p.at(x, y, 1, Math.atan2(v - y, u - x), () => p.shape(`M0,0 C0,${-w * .7} ${l * .7},${-w * .78} ${l * .95},${-w * .34} Q${l * 1.05},0 ${l * .95},${w * .3} C${l * .7},${w * .72} 0,${w * .7} 0,0Z`)); };
        for (const q of [[110, 540, 300, 640], [120, 470, 390, 552], [130, 400, 452, 440], [150, 330, 490, 322], [170, 270, 500, 200]]) feather(...q, 112); for (const q of [[90, 520, 236, 520], [110, 420, 320, 420], [140, 320, 352, 300]]) feather(...q, 110);
        p.shape('M56,630 C44,420 80,260 180,180 C260,116 360,90 486,84 C500,84 502,98 490,106 C420,160 330,176 266,236 C190,306 184,430 136,540 C116,590 96,626 56,630Z');
      }));
      p.at(800, 270, 1, 0, () => { p.oval(0, -92, 128, 34); p.oval(0, -92, 82, 16, .95); });
      /* upside down is how she says hello */
      kid(p, 288, 612, 1.04, { lean: Math.PI + .04, back: 'cloud', fringe: 'curls', face: { mouth: 'grin' }, body(p) {
        leg(p, [28, 220, 62, 262, 112, 290], 48, { r: -.6 }); leg(p, [-28, 220, -40, 270, -26, 326], 48, { r: 0 }); arm(p, [48, 132, 150, 100, 146, -80], 38, false); arm(p, [-48, 132, -150, 100, -146, -80], 38, false);
        p.shape(TORSO); p.line('M-57,152 L57,152 M-58,180 L58,180', 1); p.shape('M-57,204 L57,204 L58,226 L-58,226Z', .95);
      } });
      kid(p, 1222, 404, 1.06, { lean: -.04, tilt: -.08, back: 'short', fringe: 'swoop', face: { mouth: 'cat', eyes: 'wink' }, body(p) {
        arm(p, [-50, 132, -136, 140, -140, 60], 42); arm(p, [50, 132, 116, 170, 96, 226], 42); p.shape(TORSO); p.shape('M-34,110 L-10,122 L0,146 L10,122 L34,110 L26,98 L-26,98Z', .95); p.line('M0,146 L0,220', 1); leg(p, [-28, 220, -36, 270, -34, 310], 52); leg(p, [28, 220, 36, 270, 34, 310], 52); p.shape('M-57,204 L57,204 L58,228 L-58,228Z', .95);
      }, over(p) { p.tube('M-98,0 C-100,-134 100,-134 98,0', 18, 'butt'); p.both(() => p.shape(rr(84, -26, 36, 74, 16))); } });
    }, front(p) {
      p.at(1226, 798, 1, .02, () => { p.shape(rr(-120, -146, 240, 80, 20)); p.shape(rr(-200, -104, 400, 212, 30)); p.both(() => { p.oval(116, 14, 74); p.oval(116, 14, 42, 42, .95); }); p.shape(rr(-32, -20, 64, 84, 10), .95); p.shape(rr(-150, -86, 300, 34, 12), .95); });
      /* the paint is still wet */
      const pot = (x, y, s, f) => p.at(x, y, s, 0, () => { p.line('M-76,-60 C-60,-150 60,-150 76,-60', 1.2); p.shape('M-80,-60 L-70,80 Q0,100 70,80 L80,-60Z'); p.oval(0, -60, 80, 22); p.shape('M-68,-44 C-72,40 -22,40 -22,-36Z', .95); p.at(14, 26, 1, 0, f); });
      p.shape('M400,910 C380,850 500,836 590,850 C700,840 760,876 730,930 L410,930Z'); p.at(596, 724, 1, .42, () => { p.shape(rr(-19, -96, 38, 170, 16)); }); pot(560, 796, 1.06, () => p.at(0, 0, 1.1, 0, () => p.shape(HEART, .95)));
    } },

    /* a shell of sound, a singing row of frogs, and she plays */
    'n-concert': { name: 'Her first concert', toys: ['mic', 'star', 'duck'], back(p, who) {
      room(p); for (const x of [90, 1510]) p.line(`M${x},-20 L${x},720`, .9); const arch = (r, k = .9) => `M${800 - r},740 L${800 - r},640 A${r},${r * k} 0 0 1 ${800 + r},640 L${800 + r},740Z`;
      p.shape(arch(690)); for (const a of [.12, .3, .7, .88]) { const t = Math.PI * (1 + a); p.line(`M${800 + Math.cos(t) * 540},${640 + Math.sin(t) * 540 * .9} L${800 + Math.cos(t) * 690},${640 + Math.sin(t) * 690 * .9}`, .95); } p.shape(arch(540)); p.shape(arch(410));
      p.shape('M-20,720 C400,690 1200,690 1620,720 L1620,920 L-20,920Z');
      const list = row(p, who, 800, 190, 1060, 126, { dry: true }), x0 = list[0].x - list[0].w / 2, x1 = list.at(-1).x + list.at(-1).w / 2; for (const x of [Math.min(x0, 700), Math.max(x1, 900)]) p.line(`M${x},-20 L${x},110`, 1.6); p.shape(rr(Math.min(x0 - 56, 640), 104, Math.max(x1 - x0 + 112, 320), 172, 46)); row(p, who, 800, 190, 1060, 126);
      /* the elephant is a whole brass section */
      p.at(312, 450, 1.02, 0, () => { p.shape('M-110,340 C-120,150 -70,84 0,84 C70,84 120,150 110,340Z'); p.both(() => { p.shape('M60,-76 C130,-140 216,-90 204,10 C194,80 130,100 76,50Z'); p.shape('M96,-54 C136,-88 176,-56 168,8 C160,48 124,60 96,34Z', .95); }); p.shape('M-100,-14 C-106,-120 106,-120 100,-14 C98,70 50,96 0,96 C-50,96 -98,70 -100,-14Z'); p.both(() => p.line('M30,-16 Q50,-40 70,-16', 1.4)); p.line('M-66,46 Q-48,66 -28,56', 1.1); p.tube('M0,14 C-6,130 120,176 166,96 C182,64 180,30 178,0', 46, 'butt'); p.shape('M150,6 L206,6 L224,-44 L132,-44Z'); p.oval(178, -44, 46, 14, .95); p.shape('M-14,118 L-56,96 L-56,146Z M14,118 L56,96 L56,146Z', .95); p.oval(0, 120, 17, 17, .95); });
      tune(p, 520, 330, .85, .1); tune(p, 1086, 350, .85, -.1);
    }, front(p) {
      p.shape('M196,716 L1404,716 L1430,800 L170,800Z'); const X = (i, y) => 800 + (i - 5) * (y > 850 ? 134 : 124); for (let i = 0; i < 10; i++) p.shape(`M${X(i, 800)},798 L${X(i + 1, 800)},798 L${X(i + 1, 920)},930 L${X(i, 920)},930Z`); for (const i of [1, 2, 4, 5, 6, 8, 9]) p.ink(`M${X(i, 800) - 27},798 h54 l${(i - 5) * 4},62 h-56Z`);
      for (const [x, f] of [[560, 1], [700, 0], [840, 1], [980, 0]]) f ? p.at(x, 760, .8, 0, () => p.shape(HEART, .95)) : p.at(x, 760, 1, 0, () => p.shape(star(32, .54), .95)); p.shape(rr(230, 736, 220, 46, 16), .95);
      const frog = (x, y, s, r) => p.at(x, y, s, r, () => { p.shape('M-60,130 C-80,80 -50,56 0,56 C50,56 80,80 60,130Z'); p.both(() => p.oval(50, -48, 38, 38)); p.shape('M-104,18 C-112,-60 112,-60 104,18 C98,70 48,88 0,88 C-48,88 -98,70 -104,18Z'); p.both(() => { p.dot(50, -50, 17, 20); p.shine(44, -58, 6, 7); }); p.oval(0, 38, 32, 34, .95); p.dot(-10, -4, 4); p.dot(10, -4, 4); });
      frog(1296, 640, .74, .06); frog(1126, 612, .9, -.04);
    } },
  } });
})();
