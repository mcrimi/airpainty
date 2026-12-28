/* From tracked points to brushes in the air: which hand is which, where it points, and whether it is painting. No DOM, so it can be tested.
   Space: y runs 0..1 down the camera picture, x runs 0..aspect, mirrored like a looking glass. */
(function (root) {
  const T = { on: .3, off: .47, wide: .66, down: 70, up: 80, lost: 380, near: .5 };      // gaps between thumb and index in palm sizes, times in ms
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  class Hands {
    constructor() { this.list = []; this.aspect = 16 / 9; this.mode = 'pinch'; this.next = 1; this.palm = 0; }
    update(seen, t, c = t) {                                      // seen: [{p: 21 points of 0..1, side, score}]
      const A = this.aspect, dets = [];
      for (const s of seen.map(h => { const p = h.p.map(q => [(1 - q[0]) * A, q[1]]); return { p, side: h.side, score: h.score || 0, c: [(p[0][0] + p[5][0] + p[17][0]) / 3, (p[0][1] + p[5][1] + p[17][1]) / 3], size: Math.max(dist(p[0], p[9]), dist(p[5], p[17]) * 1.3, .02) }; }).sort((a, b) => b.score - a.score))
        if (!dets.some(e => e.p.reduce((q, v, i) => q + dist(v, s.p[i]), 0) / 21 < .28 * Math.max(e.size, s.size))) dets.push(s);       // one hand reported twice
      const pairs = []; for (const h of this.list) for (const d of dets) pairs.push([dist(h.c, d.c) + (d.side && h.side && d.side !== h.side ? .12 : 0), h, d]);
      pairs.sort((a, b) => a[0] - b[0]); const uh = new Set(), ud = new Set();
      for (const [q, h, d] of pairs) if (!uh.has(h) && !ud.has(d) && q < T.near) { uh.add(h); ud.add(d); this.step(h, d, t, c); }
      for (const d of dets) if (!ud.has(d)) { const h = { id: this.next++, m: new AirTrack.Motion(), down: false, since: 0, born: t, side: d.side }; this.list.push(h); this.step(h, d, t, c); }
      this.sweep(t);
    }
    sweep(t) { this.list = this.list.filter(h => t - h.t < T.lost || (h.gone = true, h.down = false)); }
    step(h, d, t, c) {
      const p = d.p, tip = p[8], thumb = p[4]; h.p = p; h.t = t; h.c = d.c; h.side = d.side || h.side; h.size = h.size ? h.size + (d.size - h.size) * (d.size > h.size ? .3 : .08) : d.size;
      const gap = dist(tip, thumb) / h.size, out = i => dist(p[i], p[0]) / Math.max(.01, dist(p[i - 2], p[0])); h.gap = gap;
      let want; if (this.mode === 'pinch') want = h.down ? gap < T.off : gap < T.on;
      else { const one = out(8) > 1.12, rest = [12, 16, 20].filter(i => out(i) < 1.06).length; want = h.down ? one && rest >= 1 : one && rest >= 2; }      // one finger out, the others folded
      if (want === h.down) h.since = 0; else { h.since ||= t; if (t - h.since >= (h.down ? T.up : T.down) || h.down && this.mode === 'pinch' && gap > T.wide) { h.down = want; h.since = 0; } }
      const w = this.mode !== 'pinch' ? 0 : h.down ? 1 : Math.max(0, Math.min(1, (.8 - gap) / .45)) , k = w * w * (3 - 2 * w) * .5;      // the brush sits on the fingertip and slides between the fingers as they close
      h.k = h.k === undefined ? k : h.k + (k - h.k) * .5; if (!(h.down && this.mode === 'pinch' && gap > T.off)) h.m.see(tip[0] + (thumb[0] - tip[0]) * h.k, tip[1] + (thumb[1] - tip[1]) * h.k, c);
    }
    clear() { for (const h of this.list) { h.gone = true; h.down = false; } this.list = []; }
  }
  root.AirHands = { Hands, T };
})(typeof self !== 'undefined' ? self : globalThis);
