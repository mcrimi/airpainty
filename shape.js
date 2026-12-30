/* The shape of a person without arms: head with hair, neck and trunk, worked out afresh at every look, so that hands never get into the drawing, nor a chair or a lamp behind her. (Owner: self)
   What the parts network calls bare skin away from face and neck is an arm, whether the hand tracker saw it or not. The outline of the head is learned as 72 lengths round its middle while nothing is before it,
   the line of the shoulders in 24 steps; what an arm hides keeps the learned outline. Below the shoulders she is as wide as a tailor's dummy.
   Numbers in cm of the head model (X right, Y up, from a point 1.5 over and 3 behind the root of the nose) and of the chest (A, B; the shoulder joints at A = 16 and -16, B = 0). */
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, N = 72, M = 24;
const DUMMY = [[14, 6.6], [10, 7.6], [7.5, 11.5], [5, 17], [2.5, 19.6], [0, 20.6], [-4, 20.4], [-9, 18.6], [-15, 16.8], [-30, 16.4], [-60, 19], [-90, 21]];
const half = y => { if (y >= 14) return 0; for (let i = 1; i < DUMMY.length; i++) if (y >= DUMMY[i][0]) { const [a, p] = DUMMY[i - 1], [b, q] = DUMMY[i]; return lerp(p, q, (a - y) / (a - b)); } return 16; };
const HALF = Float32Array.from({ length: 256 }, (_, i) => half(16 - i * .25)), wide = B => B >= 16 ? 0 : HALF[Math.min(255, (16 - B) * 4 | 0)];
const COL = a => (a + M) / 2, TOP0 = Array.from({ length: M }, (_, i) => { const a = Math.abs(i * 2 + 1 - M); for (let y = 13; y > -20; y -= .25) if (half(y) >= a) return y - 1.2; return -20; });
const EGG = Array.from({ length: N }, (_, a) => { const f = a / N * TAU, X = Math.sin(f), Y = Math.cos(f); return 1 / Math.hypot(X / 9.4, Y / (Y > 0 ? 14.5 : 10.8)); });
class Shape {
  constructor() { this.r = null; this.top = null; this.low = []; this.sum = 0; }
  /* mask, d: person and parts, w by h; H: rows with those below the camera picture; head, chest: middle, dots per cm, roll; hands: lists of 21 points; limbs: forearms; other: the head of a second person, whose half is left alone;
     was: where the parts were found in an earlier picture, the way from a dot now to the dot then, for head and chest. out: 0 nothing, 1 she, 2 something stands in for what is hidden */
  see({ mask, d, w, h, H = h, head, chest, hands, limbs = [], other = null, was: then = null, t, out = new Uint8Array(w * H) }) {
    const n = w * h, cls = this.cls ||= new Uint8Array(w * H), hk = head.k, ck = chest.k, ch = Math.cos(head.roll) / hk, sh = Math.sin(head.roll) / hk, cb = Math.cos(chest.roll) / ck, sb = Math.sin(chest.roll) / ck, pad = this.pad(hands, limbs, w, h), near = hands.length > 0; cls.fill(0);
    const x0 = Math.max(0, Math.floor(Math.min(head.x - 22 * hk, chest.x - 24 * ck))), x1 = Math.min(w, Math.ceil(Math.max(head.x + 22 * hk, chest.x + 24 * ck))), y0 = Math.max(0, Math.floor(head.y - 24 * hk));
    /* 1 hair, 2 bare skin, 3 face, 4 clothes, 5 other; + 8 what is a hand or an arm */
    for (let y = y0; y < h; y++) for (let x = x0; x < x1; x++) {
      const i = y * w + x, p = pad[i]; if (other && Math.abs(x - other.x) * hk < Math.abs(x - head.x) * other.k) continue; if (mask[i] < 118) { if (p > 2) cls[i] = 8; continue; } let j = i * 4; if (then) { const m = y < head.y + 14 * hk ? then[0] : then[1], X = Math.round(m[0] * x + m[1] * y + m[2]), Y = Math.round(m[3] * x + m[4] * y + m[5]); j = (clamp(Y, 0, h - 1) * w + clamp(X, 0, w - 1)) * 4; } const a = d[j], q = d[j + 1], f = d[j + 2], g = d[j + 3], o = Math.min(a, q, f, g); let b = 5, m = o * 4; if (a - o > m) { m = a - o; b = 1; } if (q - o > m) { m = q - o; b = 2; } if (f - o > m) { m = f - o; b = 3; } if (g - o > m) b = 4;
      const dx = x - head.x, dy = head.y - y, X = dx * ch - dy * sh, Y = dx * sh + dy * ch, u = x - chest.x, v = chest.y - y, A = u * cb - v * sb, B = u * sb + v * cb, e = X * X / 90 + Y * Y / 150; let arm = p > (then ? 0 : 2);      // parts that come late do not know where the hand is now: then all round it counts
      if (b === 2) { const own = p < 1 && (e < 1.5 && (Math.abs(X) > 6.2 && Y < 5 || Y < -7) || B > 1 && Y < -5 && Math.abs(A) < 8.5 || B > -7 && B < 8 && Math.abs(A) < 4.5 + (B + 7) * .65); if (!own) arm = true; }           // skin of the body: her ears, neck and open collar, but only where no hand is near; the rest is arm, whether the hand tracker saw it or not
      else if (b === 4 && p && Y > -9 && Math.abs(X) < 14) arm = true;           // a sleeve before the head
      cls[i] = arm ? b + 8 : b;
    }
    /* Something is before her chin: then the skin below it is most likely the wrist or the arm, and all of the neck is taken from before, so that no seam runs through it. */
    let some = 0; for (let y = Math.max(0, Math.ceil(head.y - 2 * hk)); y < Math.min(h, head.y + 12 * hk); y++) for (let x = Math.max(0, Math.ceil(head.x - 9 * hk)); x < Math.min(w, head.x + 9 * hk); x++) if (cls[y * w + x] & 8) some++;
    if (some > 14 * hk * hk) for (let y = Math.max(0, Math.ceil(head.y + 7 * hk)); y < Math.min(h, chest.y + 7 * ck); y++) for (let x = Math.max(0, Math.ceil(chest.x - 13 * ck)); x < Math.min(w, chest.x + 13 * ck); x++) if (cls[y * w + x] === 2) cls[y * w + x] = 10;
    this.grow(cls, w, h, x0, x1, y0, Math.max(1, Math.round(hk * 1.1)));           // the shadow and the edge of the hand too
    /* most: no head is larger than that; and where the camera picture cuts the top of her hair, it ends round, not straight */
    const r = new Float32Array(N), cov = new Uint8Array(N), dirX = this.dx ||= Float32Array.from({ length: N }, (_, a) => Math.sin(a / N * TAU)), dirY = this.dy ||= Float32Array.from({ length: N }, (_, a) => Math.cos(a / N * TAU)), C = Math.cos(head.roll) * hk, S = Math.sin(head.roll) * hk;
    for (let a = 0; a < N; a++) {
      const X = dirX[a], Y = dirY[a], dx = X * C + Y * S, dy = X * S - Y * C, most = 1 / Math.hypot(X / 14, Y / (Y > 0 ? Math.min(21, Math.max(6, head.y / hk - 1)) : 13)); let last = 4, gap = 0, end = 0, seen = 0;
      for (let s = 4; s < most; s += .25) { const px = Math.round(head.x + dx * s), py = Math.round(head.y + dy * s); if (px < 0 || py < 0 || px >= w || py >= h) { end = 1; break; } const c = cls[py * w + px], b = c & 7; if (c && !(c & 8) && (b === 1 || b === 3 || (b !== 4 || Y > -.35) && s < EGG[a] * (Y > .35 ? 1.35 : 1) + 2)) { last = s; gap = seen = 0; } else if (c & 8) seen ||= s; else if ((gap += .25) > 1) break; }
      r[a] = last; cov[a] = end ? 2 : seen && seen - last < 1.5 ? 1 : 0;
    }
    /* A thin thing that sticks out more than 1.2 cm and is narrower than 40 degrees: hers only as far as it has been there for two seconds. */
    const at = (l, a) => l[(a + N) % N], lo = r.map((_, a) => { let m = 99; for (let i = -4; i <= 4; i++) m = Math.min(m, at(r, a + i)); return m; }), op = lo.map((_, a) => { let m = 0; for (let i = -4; i <= 4; i++) m = Math.max(m, at(lo, a + i)); return m; }), ex = r.map((v, a) => v - op[a]);
    this.low.push({ t, ex }); while (t - this.low[0].t > 2000) this.low.shift(); const long = t - this.low[0].t > 1500;
    for (let a = 0; a < N; a++) if (ex[a] > 1.2) { let k = 99; if (long) for (const q of this.low) k = Math.min(k, Math.max(at(q.ex, a - 1), q.ex[a], at(q.ex, a + 1))); else k = 0; r[a] = op[a] + Math.min(ex[a], Math.max(1.2, k)); }
    /* What an arm hides stays as it was, a little larger or smaller as its neighbours are now. */
    const was = this.r || EGG, R = new Float32Array(N);
    for (let a = 0; a < N; a++) { if (!cov[a]) { R[a] = r[a]; continue; } let s = 0, q = .15; for (let i = -14; i <= 14; i++) { const b = (a + i + N) % N; if (!cov[b]) { const e = Math.exp(-i * i / 40); s += e * (clamp(r[b] / was[b], .88, 1.12) - 1); q += e; } } R[a] = was[a] * (1 + s / q); }
    if (near) for (let a = 0; a < N; a++) if (!cov[a] && r[a] < was[a] * .9) { cov[a] = 1; R[a] = was[a]; }      // a hand is about: heads do not shrink
    for (let k = 0; k < 2; k++) { const q = R.slice(); for (let a = 0; a < N; a++) if (cov[a] || at(cov, a - 1) || at(cov, a + 1)) R[a] = (at(q, a - 1) + 2 * q[a] + at(q, a + 1)) / 4; }
    if (!this.r) this.r = Float32Array.from(r, (v, a) => cov[a] ? EGG[a] : v); else for (let a = 0; a < N; a++) if (!cov[a]) this.r[a] += (r[a] - this.r[a]) * (this.sum < 6 ? .5 : .12); this.sum++;
    /* The line of the shoulders, 2 cm a step, learned where no arm is. */
    const top = this.top ||= Float32Array.from(TOP0), much = this.much ||= new Uint8Array(M), live = new Float32Array(M); for (let c = 0; c < M; c++) { const A = c * 2 + 1 - M; let b = -99, clean = true; live[c] = NaN; for (let B = 11; B > -9; B -= .5) { const x = Math.round(chest.x + (A * Math.cos(chest.roll) + B * Math.sin(chest.roll)) * ck), y = Math.round(chest.y + (A * Math.sin(chest.roll) - B * Math.cos(chest.roll)) * ck); if (x < 0 || y < 0 || x >= w || y >= h) { clean = b > -99; break; } const q = cls[y * w + x]; if (q & 8 || pad[y * w + x] && (q & 7) === 2) { clean = false; break; } if ((q & 7) === 4 || (q & 7) === 2) { b = B; break; } } if (clean && b > -99) { live[c] = b; top[c] += (b - top[c]) * (much[c] < 6 ? 1 / (1 + much[c]) : .08); much[c] = Math.min(200, much[c] + 1); } }
    const tops = top.map((v, c) => { if (much[c] > 2) return v; let i = c, j = c; while (i >= 0 && much[i] < 3) i--; while (j < M && much[j] < 3) j++; return i >= 0 && j < M && j - i < 6 ? lerp(top[i], top[j], (c - i) / (j - i)) : much[M - 1 - c] > 2 ? top[M - 1 - c] : v; }); for (let c = 0; c < M; c++) if (isNaN(live[c])) { let e = 0, q = .3; for (let i = 0; i < M; i++) if (!isNaN(live[i])) { const z = Math.exp(-(i - c) * (i - c) / 14); e += z * clamp(live[i] - tops[i], -3, 3); q += z; } tops[c] += e / q; } this.tops = tops;
    const line = A => { const c = clamp((A + M - 1) / 2, 0, M - 1.001), i = c | 0; return lerp(tops[i], tops[i + 1], c - i); };
    const age = this.age ||= new Uint8Array(w * H); let all = 0, hid = 0;
    for (let y = y0; y < H; y++) for (let x = x0; x < x1; x++) {
      if (other && Math.abs(x - other.x) * hk < Math.abs(x - head.x) * other.k) continue; const i = y * w + x, dx = x - head.x, dy = head.y - y, X = dx * ch - dy * sh, Y = dx * sh + dy * ch, l = X * X + Y * Y, c = y < h ? cls[i] : 0, b = c & 7, arm = c & 8;
      if (l < 480) { let f = Math.atan2(X, Y) / TAU * N; if (f < 0) f += N; const a = f | 0, m = lerp(R[a % N], R[(a + 1) % N], f - a) + .3, q = Math.sqrt(l); if (q < m) { out[i] = arm ? 2 : c ? 1 : q < m - 1.2 ? y >= h || pad[i] ? 2 : 1 : 0; all++; if (out[i] === 2) hid++; if (out[i]) continue; } }
      const u = x - chest.x, v = chest.y - y, A = u * cb - v * sb, B = u * sb + v * cb, H = wide(B), z = Math.abs(A);
      if (Y < -4 && B > 3) { const p = clamp((-6 - Y) / Math.max(1, B - 14 - Y), 0, 1), g = Math.abs(lerp(X, A, p)); if (g < 4.8 + p) { out[i] = arm || y >= h || !c && pad[i] ? 2 : c || g < 3.5 ? 1 : 0; continue; } if (g < 7.6 && c && !arm) { out[i] = 1; continue; } }
      if (z < H) { const T = line(A); if (B < T + 1.5 && c && !arm) out[i] = 1; else if (B < T && (arm || B < T - 1.5)) out[i] = 2; if (out[i]) continue; }
      const far = b === 1 && !arm && dy > -45 * hk && dy < -2 * hk && Math.abs(dx) < 20 * hk; if (far && (Math.abs(dx) < 11 * hk || (age[i] = Math.min(20, age[i] + 1)) > 6)) out[i] = 3; else if (!far && age[i]) age[i] = age[i] > 3 ? age[i] - 4 : 0;      // hair that hangs down: hers if it hangs together with the head
    }
    this.join(out, w, H); this.held = all ? hid / all : 0; this.info = { r, R, cov, cls }; return out;
  }
  grow(c, w, h, x0, x1, y0, r) { const s = this.s ||= new Uint8Array(c.length); s.set(c); for (let y = y0; y < h; y++) { let k = 0; for (let x = x0; x < x1; x++) { const i = y * w + x; if (s[i] & 8) k = r; else if (k) { k--; if (c[i]) c[i] |= 8; } } k = 0; for (let x = x1 - 1; x >= x0; x--) { const i = y * w + x; if (s[i] & 8) k = r; else if (k) { k--; if (c[i]) c[i] |= 8; } } } s.set(c); for (let x = x0; x < x1; x++) { let k = 0; for (let y = y0; y < h; y++) { const i = y * w + x; if (s[i] & 8) k = r; else if (k) { k--; if (c[i]) c[i] |= 8; } } k = 0; for (let y = h - 1; y >= y0; y--) { const i = y * w + x; if (s[i] & 8) k = r; else if (k) { k--; if (c[i]) c[i] |= 8; } } } }
  join(o, w, h) { const n = w * h, q = this.q ||= new Int32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) if (o[i] === 3 && (o[i + 1] === 1 || o[i - 1] === 1 || o[i + w] === 1 || o[i - w] === 1)) { q[b++] = i; o[i] = 1; } while (a < b) { const i = q[a++]; for (const j of [i - 1, i + 1, i - w, i + w]) if (o[j] === 3) { o[j] = 1; q[b++] = j; } } for (let i = 0; i < n; i++) if (o[i] === 3) o[i] = 0; }
  /* hands and forearms from the points: 3 on the hand, 2 on the forearm (roughly), 1 round both */
  pad(hands, limbs, w, h) {
    const p = this.p ||= new Uint8Array(w * h); p.fill(0);
    const cap = (ax, ay, bx, by, r0, r1, v) => { const R = Math.max(r0, r1), X0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), X1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + R)), Y0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), Y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + R)), ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const s = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1), ex = x - ax - ux * s, ey = y - ay - uy * s, e = lerp(r0, r1, s), i = y * w + x; if (ex * ex + ey * ey < e * e && p[i] < v) p[i] = v; } };
    for (const H of hands) { const q = H.map(a => [a[0] * w, a[1] * h]), far = (a, b) => Math.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1]), s = Math.max(far(0, 9), far(0, 5), far(5, 17) * 1.25), m = [0, 1].map(i => (q[5][i] + q[9][i] + q[17][i]) / 3); let dx = q[0][0] - m[0], dy = q[0][1] - m[1], n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
      for (const [v, e] of [[1, s * .25], [3, 0]]) { for (let f = 1; f < 21; f += 4) for (let i = 0; i < 3; i++) cap(...q[f + i], ...q[f + i + 1], s * .14 + e, s * .14 + e, v); for (const [a, b] of [[0, 1], [1, 5], [5, 9], [9, 13], [13, 17], [17, 0], [0, 9], [0, 13]]) cap(...q[a], ...q[b], s * .2 + e, s * .2 + e, v); }
      cap(...q[0], q[0][0] + dx * s * 4.5, q[0][1] + dy * s * 4.5, s * .5, s * 1.1, 1); }
    for (const [a, b, r] of limbs) cap(...a, ...b, r, r * 1.2, 2); return p;
  }
}
export { Shape };
