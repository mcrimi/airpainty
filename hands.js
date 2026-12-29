/* From tracked points to brushes in the air: which hand is which, where it points, and whether it is painting. No DOM, so it can be tested.
   Space: y runs 0..1 down the camera picture, x runs 0..aspect, mirrored like a looking glass. */
(function (root) {
  const T = { on: .3, off: .47, wide: .66, down: 70, up: 80, lost: 380, near: .5, firm: .25, fresh: 1200, rush: 1.05, drop: .5, edge: 150 };      // gaps between thumb and index in palm sizes, times in ms, rush: heights of the picture in a second
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  class Hands {
    constructor() { this.list = []; this.aspect = 16 / 9; this.mode = 'pinch'; this.next = 1; this.palm = 0; this.left = []; }
    update(seen, t, c = t) {                                      // seen: [{p: 21 points of 0..1, side, score}]
      const A = this.aspect, dets = [];
      for (const s of seen.map(h => { const p = h.p.map(q => [(1 - q[0]) * A, q[1]]); return { p, side: h.side, score: h.score || 0, c: [(p[0][0] + p[5][0] + p[17][0]) / 3, (p[0][1] + p[5][1] + p[17][1]) / 3], size: Math.max(dist(p[0], p[9]), dist(p[5], p[17]) * 1.3, .02) }; }).sort((a, b) => b.score - a.score))
        if (!dets.some(e => e.p.reduce((q, v, i) => q + dist(v, s.p[i]), 0) / 21 < .28 * Math.max(e.size, s.size))) dets.push(s);       // one hand reported twice
      const pairs = []; for (const h of this.list) for (const d of dets) pairs.push([dist(h.c, d.c) + (d.side && h.side && d.side !== h.side ? .12 : 0), h, d]);
      pairs.sort((a, b) => a[0] - b[0]); const uh = new Set(), ud = new Set();
      for (const [q, h, d] of pairs) if (!uh.has(h) && !ud.has(d) && q < T.near) { uh.add(h); ud.add(d); this.step(h, d, t, c); }
      for (const d of dets) if (!ud.has(d)) { const h = { id: this.next++, m: new AirTrack.Motion(), down: false, since: 0, born: t, side: d.side, v: 0, vy: 0 }; h.open = this.left.some(q => t - q.t < 1100 && dist(q.c, d.c) < .4) ? t : -1e9; for (const o of this.list) if (!uh.has(o)) o.old = true; uh.add(h); this.list.push(h); this.step(h, d, t, c); }      // one that was lost for a moment in the middle of a stroke goes on; the old one leaves at once when a new one is there
      for (const h of this.list) if (uh.has(h)) h.miss = 0; else h.miss ||= t;
      this.sweep(t);
    }
    sweep(t) { this.list = this.list.filter(h => { const [x, y] = h.c, rim = x < .08 || y < .08 || y > .9 || x > this.aspect - .08; if (t - h.t < (!h.miss ? 1500 : h.old ? 110 : rim ? T.edge : T.lost)) return true;      // one that leaves over the edge is gone, one in the middle comes back most of the time; and while the tracker has not looked again, nobody is lost
      if (h.down) { this.left.push({ c: h.c, t: h.t }); if (this.left.length > 4) this.left.shift(); } h.gone = true; h.down = false; return false; }); }
    step(h, d, t, c) {
      const p = d.p, tip = p[8], thumb = p[4]; if (h.t !== undefined && t > h.t) { const s = (t - h.t) / 1000, k = Math.min(1, s / .06); h.v += (dist(h.c, d.c) / s - h.v) * k; h.vy += ((d.c[1] - h.c[1]) / s - h.vy) * k; } h.old = false; h.p = p; h.t = t; h.c = d.c; h.side = d.side || h.side; h.size = h.size ? h.size + (d.size - h.size) * (d.size > h.size ? .3 : .08) : d.size;
      const gap = dist(tip, thumb) / h.size, out = i => dist(p[i], p[0]) / Math.max(.01, dist(p[i - 2], p[0])); h.gap = gap;
      let want; if (this.mode === 'pinch') want = h.down ? gap < T.off : gap < T.on;
      else { const one = out(8) > 1.12, rest = [12, 16, 20].filter(i => out(i) < 1.06).length; want = h.down ? one && rest >= 1 : one && rest >= 2; }      // one finger out, the others folded
      /* A hand that only hovers has its fingers loosely together (.27 to .36). So a firm pinch always counts, and a loose one only right after the fingers were wide apart, as children with small hands do it. */
      if (this.mode === 'pinch' ? gap > T.off : !want) h.open = t; const loose = this.mode === 'pinch' && gap >= T.firm && t - h.open > T.fresh; if (!h.down && loose) { h.shy = want ? h.shy || t : 0; want = false; } else h.shy = 0;
      if (want === h.down) h.since = 0; else { h.since ||= t; const hasty = want && (h.v > T.rush || h.vy > T.drop) && t - h.since < 320;      // fingers fall together when an arm drops
        if (!hasty && t - h.since >= (h.down ? T.up : h.open < 0 ? 240 : T.down) || h.down && this.mode === 'pinch' && gap > T.wide) { h.down = want; h.since = 0; } }
      const w = this.mode !== 'pinch' ? 0 : h.down ? 1 : Math.max(0, Math.min(1, (.8 - gap) / .45)) , k = w * w * (3 - 2 * w) * .5;      // the brush sits on the fingertip and slides between the fingers as they close
      h.k = h.k === undefined ? k : h.k + (k - h.k) * .5; if (!(h.down && this.mode === 'pinch' && gap > T.off)) h.m.see(tip[0] + (thumb[0] - tip[0]) * h.k, tip[1] + (thumb[1] - tip[1]) * h.k, c);
    }
    clear() { for (const h of this.list) { h.gone = true; h.down = false; } this.list = []; }
  }
  root.AirHands = { Hands, T };
})(typeof self !== 'undefined' ? self : globalThis);
