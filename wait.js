/* The wait: while everything that sees the child is on its way, the drawn hand paints a rainbow, exactly as far as the loading has come. */
(function (root) {
  const { drawPointer } = AirCoach.kit, INK = '#26282a', PAPER = '#f0efe9', HUES = ['#e2473b', '#f08a2c', '#f5cb3a', '#4fa858', '#3f6fce', '#8257c9'];
  const W = 440, H = 300, X = 220, Y = 262, R = 162, B = 17, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mid = i => R - B * (i + .5), CLOUD = (x, y, s) => { const p = new Path2D(); p.moveTo(x - 50 * s, y + 20 * s); p.bezierCurveTo(x - 72 * s, y + 20 * s, x - 72 * s, y - 10 * s, x - 48 * s, y - 9 * s); p.bezierCurveTo(x - 46 * s, y - 38 * s, x - 6 * s, y - 40 * s, x - 1 * s, y - 18 * s); p.bezierCurveTo(x + 14 * s, y - 34 * s, x + 44 * s, y - 26 * s, x + 42 * s, y - 5 * s); p.bezierCurveTo(x + 64 * s, y - 6 * s, x + 64 * s, y + 20 * s, x + 46 * s, y + 20 * s); p.closePath(); return p; };
  /* Where the brush is when the share p is done: band by band, there and back again, as one paints. */
  const spot = p => { const n = clamp(p) * 6, i = Math.min(5, n | 0), k = n - i, a = i % 2 ? -Math.PI * k : Math.PI * (k - 1); return { i, k, x: X + Math.cos(a) * mid(i), y: Y + Math.sin(a) * mid(i) }; };
  class AirWait {
    constructor(cv, tone = c => c) { this.cv = cv; this.c = cv.getContext('2d'); this.hues = HUES.map(tone); this.p = 0; this.at = spot(0); this.on = 0; this.L = CLOUD(X - R + 36, Y + 6, .95); this.R = CLOUD(X + R - 32, Y + 6, .95); }
    /* p: how much has come, 0 to 1. The painting follows softly and never jumps or goes back. Gives true when the rainbow is done. */
    step(p, ms, calm) { const far = Math.max(0, p - this.p); this.p = Math.min(1, this.p + Math.min(far, ms * (p >= 1 ? .0016 : .0007), Math.max(far * ms / 420, ms * .00006))); this.draw(ms, calm); return this.p > .999; }
    draw(ms, calm) {
      const { cv, c, p } = this, w = cv.clientWidth, d = Math.min(2, root.devicePixelRatio || 1); if (!w) return; const n = Math.round(w * d), m = Math.round(w * H / W * d); if (cv.width !== n || cv.height !== m) { cv.width = n; cv.height = m; }
      const s = spot(p), k = n / W; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, m); c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = c.lineCap = 'round';
      const arc = (r, a, b, back) => { c.beginPath(); c.arc(X, Y, r, a, b, back); c.stroke(); };
      c.save(); c.beginPath(); c.rect(0, 0, W, Y); c.clip();
      this.hues.forEach((v, i) => {                                 // the paint, with the trail of the bristles in it
        const q = i < s.i ? 1 : i === s.i ? s.k : 0; if (q < .004) return; const back = i % 2 === 1, a = back ? 0 : -Math.PI, b = back ? -Math.PI * q : -Math.PI * (1 - q); c.strokeStyle = v; c.lineWidth = B; arc(mid(i), a, b, back); c.save(); c.strokeStyle = '#fff'; c.globalAlpha = .13; c.lineWidth = 1.6; for (const o of [-5, -1.2, 3.6]) arc(mid(i) + o, a, b, back); c.restore();
      });
      c.strokeStyle = INK; c.lineWidth = 3.2; for (let i = 0; i <= 6; i++) arc(R - B * i, -Math.PI, 0); c.restore();
      for (const q of [this.L, this.R]) { c.fillStyle = PAPER; c.fill(q); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(q); }
      if (calm) return; const a = this.at, f = 1 - Math.exp(-ms / 45); a.x += (s.x - a.x) * f; a.y += (s.y - a.y) * f; const on = Math.hypot(s.x - a.x, s.y - a.y) < 46 && p < .999; this.on += (on - this.on) * f;
      drawPointer(c, { x: a.x, y: a.y, gap: 1 - this.on, press: this.on, btn: 0, ripple: 0, ringK: 0, ring: 0, fresh: 1, size: B / 2 - 1, turn: 1, tool: 'brush', color: this.hues[s.i] }, 0);
    }
  }
  root.AirWait = AirWait;
})(window);
