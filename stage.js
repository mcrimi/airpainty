/* The pop-up stage: a painted back, whoever stands before the camera cut out like paper, a painted front, and 3D pieces around and on them.
   All of it is drawn once as plain colour plus ink, and then shown the way a colour e-ink panel would. Lengths are in cm; the cut-out stands D away. */
import * as T from './vendor/three.module.min.js';
import { VIEW, LINE, FINISH, BASE, WHITE, MASKS, TOYS, mask, toy, letter, head, Shower, SHARDS, fontReady } from './models.js';
const D = 50, AW = 1600, AH = 900, LENS = Math.tan(31.5 * Math.PI / 180), v3 = (x, y, z) => new T.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HEAD = 285, HIGH = 440;      // how wide her head is in the picture, and how high the middle of it lies, in units of the drawings; larger or smaller, her chin stays where it is, clear of what is before her
const HUES = ['#e2473b', '#f08a2c', '#f5cb3a', '#58b058', '#2fa7a4', '#3f7fd6', '#7a55c7', '#e268a8'];
const plane = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
import * as look from './look.js';
import * as kidLook from './kid.js';
import { Skin } from './skin.js';
import { Memory } from './glass.js';
import { Shape } from './shape.js';
const { VERT, LAYER, POST, DEEP } = look, { KID } = kidLook;
/* From the network's rough mask: how surely it is a person, and a wide soft copy whose slopes make the white border and its rim. calm: the mask has been steadied already */
const spare = {};
function blur(a, o, w, h, r) {                                    // mean over a square, edges repeated; runs along rows only, so that it is quick
  const n = w * h, k = 1 / (2 * r + 1), t = spare.t?.length === n ? spare.t : spare.t = new Float32Array(n), s = spare.s?.length === w ? spare.s : spare.s = new Float32Array(w);
  for (let y = 0, i = 0; y < h; y++, i += w) { let q = a[i] * (r + 1); for (let x = 1; x <= r; x++) q += a[i + x]; const z = i + w - 1; for (let x = 0; x < w; x++) { t[i + x] = q * k; q += a[x + r + 1 < w ? i + x + r + 1 : z] - a[x > r ? i + x - r : i]; } }
  for (let x = 0; x < w; x++) s[x] = t[x] * (r + 1); for (let y = 1; y <= r; y++) for (let x = 0, i = y * w; x < w; x++) s[x] += t[i + x];
  for (let y = 0; y < h; y++) { const i = y * w, u = Math.min(h - 1, y + r + 1) * w, v = Math.max(0, y - r) * w; for (let x = 0; x < w; x++) { o[i + x] = s[x] * k; s[x] += t[u + x] - t[v + x]; } } return o;
}
/* What is hardly there comes and goes with every look: a patch of a chair, a hole as big as a thumb. Small patches away from her are left out, small holes in her are filled. */
function tidy(on, w, h) {
  const n = w * h, seen = spare.seen?.length === n ? spare.seen.fill(0) : spare.seen = new Uint8Array(n), q = spare.q?.length === n ? spare.q : spare.q = new Int32Array(n);
  for (let i = 0; i < n; i++) if (!seen[i]) {
    const v = on[i]; let a = 0, b = 0; q[b++] = i; seen[i] = 1; const add = j => { if (!seen[j] && on[j] === v) { seen[j] = 1; q[b++] = j; } }; while (a < b) { const j = q[a++], x = j % w; if (x) add(j - 1); if (x < w - 1) add(j + 1); if (j >= w) add(j - w); if (j < n - w) add(j + w); }
    if (b < n * (v ? .006 : .0012)) for (a = 0; a < b; a++) on[q[a]] = 1 - v;
  }
}
function soften(src, w, h, prev, out, calm, r) {      // r: how far the white border reaches, in dots of the mask
  const n = w * h, fresh = !prev || prev.length !== n, now = fresh ? new Float32Array(n) : prev; if (spare.a?.length !== n) { spare.a = new Float32Array(n); spare.b = new Float32Array(n); }
  if (fresh || calm) for (let i = 0; i < n; i++) now[i] = src[i] / 255; else for (let i = 0; i < n; i++) { const e = src[i] / 255 - now[i]; now[i] += e * (.35 + .6 * Math.abs(e)); }      // small changes are shaking, large ones are her moving
  const fine = blur(now, spare.a, w, h, 1), wide = spare.b, had = !fresh && now.on, on = now.on = had || new Uint8Array(n); let sum = 0; if (had) { for (let i = 0; i < n; i++) wide[i] = on[i]; blur(wide, wide, w, h, 2); for (let i = 0; i < n; i++) fine[i] += (wide[i] - .5) * .2; }      // where she was a moment ago she is still, unless it is clear
  for (let i = 0; i < n; i++) on[i] = fine[i] > .5 ? 1 : 0; tidy(on, w, h); for (let i = 0; i < n; i++) { const f = fine[i]; out[i * 2] = clamp(on[i] ? Math.max(f, .502) : Math.min(f, .498), 0, 1) * 255; wide[i] = on[i]; sum += on[i]; }
  blur(blur(wide, wide, w, h, r), wide, w, h, r); for (let i = 0; i < n; i++) out[i * 2 + 1] = wide[i] * 255; return [now, sum / n];
}

class Stage {
  constructor(cv) {
    this.cv = cv; this.ok = false; this.w = 1280; this.h = 720; this.dpr = 1; this.rect = [0, 0, 1280, 720]; this.crop = [0, 0, 1, 1]; this.tan = LENS / 1.16; this.time = 0; this.par = [0, 0]; this.fold = { back: 0, front: 0, kid: 0 }; this.flash = 0; this.people = 0; this.toys = []; this.masks = []; this.faces = []; this.kind = 'none'; this.maskPaint = {}; this.on = {}; this.pointers = []; this.hov = [0, 0]; this.showers = {}; this.lively = true; this.grow = 1; this.me = [0, 0, 1, 1];
    try { this.gl = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch (e) { console.warn('no 3D here', e); return; }
    const R = this.gl; R.outputColorSpace = T.LinearSRGBColorSpace; R.setPixelRatio(1); R.setClearColor(0xffffff, 0); R.autoClear = true; this.ok = true; R.debug.onShaderError = (g, p, v, f) => console.error('shader', g.getShaderInfoLog(v), g.getShaderInfoLog(f));
    this.rt = new T.WebGLRenderTarget(4, 4, { samples: 4, generateMipmaps: false }); this.old = new T.WebGLRenderTarget(4, 4, { samples: 4, generateMipmaps: false }); /* old: the picture before the last change of page */ this.camera = new T.PerspectiveCamera(50, 1, 1, 400); this.scene = new T.Scene();
    const tex = (f = T.LinearFilter) => { const t = new T.Texture(); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = f; t.colorSpace = T.NoColorSpace; return t; };
    this.tex = { ink: tex(), art: tex(), cam: tex() }; this.tex.ink.premultiplyAlpha = this.tex.art.premultiplyAlpha = true; this.tex.map = new T.DataTexture(new Uint8Array(2), 1, 1, T.RGFormat); this.tex.seg = new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); this.tex.map.needsUpdate = this.tex.seg.needsUpdate = true;
    const s = this.share = { uSize: { value: new T.Vector2() }, uCrop: { value: new T.Vector4(0, 0, 1, 1) }, uMe: { value: new T.Vector4(0, 0, 1, 1) }, uDpr: { value: 1 }, uInk: { value: this.tex.ink }, uArt: { value: this.tex.art }, uMap: { value: this.tex.map }, uSeg: { value: this.tex.seg }, uHov: { value: new T.Vector2() }, uKid: { value: 0 } };
    const extra = look.uniforms(T); const layer = half => new T.Mesh(plane(), new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: LAYER, blending: T.NoBlending, side: T.DoubleSide, uniforms: { ...s, ...extra.layer, uHalf: { value: half }, uFold: { value: 0 } } }));
    this.skin = new Skin(this); this.back = layer(0); this.front = layer(.5); this.kid = new T.Mesh(plane(), new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: KID, blending: T.NoBlending, side: T.DoubleSide, uniforms: { ...s, ...kidLook.uniforms(T), ...this.skin.uniforms(), uCam: { value: this.tex.cam }, uFront: { value: new T.Vector4() }, uLies: { value: new T.Vector4(0, 0, 1, 1) }, uGain: { value: 1 }, uDraw: { value: 0 }, uNear: { value: 1 }, uStep: { value: new T.Vector2(.002, .003) } } })); this.kid.visible = false; this.memory = new Memory(this);
    for (const m of [this.back, this.front, this.kid]) { m.frustumCulled = false; m.renderOrder = -2; this.scene.add(m); } this.pit = new T.Group(); this.scene.add(this.pit);
    this.post = new T.Mesh(new T.PlaneGeometry(2, 2), new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position,1.);}', fragmentShader: POST, depthTest: false, uniforms: { ...extra.post, uRt: { value: this.rt.texture }, uOld: { value: this.old.texture }, uSize: s.uSize, uCell: { value: 2 }, uFlash: { value: 0 }, uRim: { value: 0 }, uRect: { value: new T.Vector4() } } })); this.post.frustumCulled = false; this.flat = new T.Scene(); this.flat.add(this.post);
    this.ray = new T.Raycaster(); this.ball = new T.SphereGeometry(1, 20, 14); this.shade = new T.ShaderMaterial({ colorWrite: false, vertexShader: VERT, fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' });
  }
  /* o: w, h of the window, dpr, rect of the stage in it, crop: where the camera picture lies, all in css pixels */
  size(o) { Object.assign(this, o); if (!this.ok) return; const W = Math.round(this.w * this.dpr), H = Math.round(this.h * this.dpr); this.want = [W, H]; if (this.crop?.[2] > 1) this.crop = [(this.w - this.crop[2]) / 2, (this.h - this.crop[3]) / 2, this.crop[2], this.crop[3]]; this.tan = this.crop && this.crop[2] > 1 ? LENS * this.h / this.crop[3] : LENS / 1.16; this.camera.fov = Math.atan(this.tan) * 360 / Math.PI; this.camera.aspect = this.w / this.h; this.camera.updateProjectionMatrix(); this.share.uSize.value.set(W, H); this.share.uDpr.value = this.dpr; VIEW.value.set(W, H); LINE.value = clamp(this.h / 330, 1.5, 3.2) * this.dpr; if (this.crop) { this.share.uCrop.value.set(...this.crop); this.frame(0); } }
  /* How large she is in the picture: head and shoulders are about 41 cm wide and 43 high, and that is a quarter of what is to be seen of the picture, times what she has chosen (grow). Everything about her is worked out as if the camera picture filled the window (crop); it is shown smaller, at me, so that her head comes to the place the picture has for it, however near she sits.
     She can move about freely there. Only when she has really gone elsewhere, nearer or further away, the frame follows, slowly, and never while a brush is on her. */
  frame(s) {
    const [cx, cy, cw, ch] = this.crop, [x, y, w, h] = this.rect, S = Math.max(w / AW, h / AH) * 1.07, v = this.h / 2 / (D * this.tan), g = this.shown = s ? lerp(this.shown || 1, this.grow, 1 - Math.exp(-s / .25)) : this.grow, H = Math.min(HEAD * S, 21 * Math.sqrt(w * h / 4 / 1760)) * g, l = cw > 1 ? this.skin.standing() : [];
    if (l.length) {
      const mean = f => l.reduce((a, p) => a + f(p), 0) / l.length, a = this.at, wide = l[1] ? Math.abs(l[0].x - l[1].x) : 0, k = a => H / (21 * a.n), m = { x: mean(p => p.x), y: mean(p => p.y), n: mean(p => p.n) }; m.n = Math.max(m.n, wide * HEAD / 21 / 620);      // two of them have to fit in
      if (!a) this.at = m; else { const off = Math.abs(m.x - a.x) * k(a) / S > 150 || Math.abs(m.y - a.y) * k(a) / S > 60 || Math.abs(Math.log(m.n / a.n)) > .15; this.away = off ? (this.away || 0) + s : 0; if (this.away > .5) this.go = true; if (this.go && !this.skin.strokes.length) { const j = 1 - Math.exp(-s / .5); for (const q in m) a[q] = lerp(a[q], m[q], j); if (Math.abs(m.x - a.x) + Math.abs(m.y - a.y) < 1.2 && Math.abs(m.n / a.n - 1) < .03) this.go = false; } }
    }
    const a = this.at || { x: 0, y: 2, n: 1.1 }, z = Math.min(H / (21 * a.n) / v, 2.4 * h / ch), G = H / HEAD / S, X = x + w / 2, Y = y + (h - AH * S) * (this.low ? .2 : .62) + Math.max(HIGH + (1 - G) * 192, G * 192 - 20) * S; this.zoom = z; this.me = [X - (this.w / 2 + a.x * v - cx) * z, Y - (this.h / 2 - (a.y + 1.5 * a.n) * v - cy) * z, cw * z, ch * z];
    this.share.uMe.value.set(...this.me); this.kid.material.uniforms.uStep.value.set(3.1 / this.me[2], 3.1 / this.me[3]);
  }
  /* The border is as wide in the window whatever her size is. */
  rim(w) { const r = clamp(12 * w / this.me[2], 1.6, 7); if (!(Math.abs(r - this.wideRim) < .8)) this.wideRim = Math.round(r); return this.wideRim; }
  /* From a place in the window to the same place in the camera picture that fills it, and for something in 3D that belongs to her the other way round: it moves with her, is as small as she is, and is still seen from where the camera saw it. */
  brush(unit) { return clamp(this.layer(1)[2] / AW * unit * D * this.tan / (this.h / 2) / this.zoom * .92, .7, 2.4); }      // a brush is as wide on her as on the picture; unit: dots of the sheet in a cm
  inner(x, y) { const m = this.me, c = this.crop; return this.doll ? [x, y] : [c[0] + (x - m[0]) / m[2] * c[2], c[1] + (y - m[1]) / m[3] * c[3]]; }
  onto(x, y) { const m = this.me, c = this.crop; return this.doll ? [x, y] : [m[0] + (x - c[0]) / c[2] * m[2], m[1] + (y - c[1]) / c[3] * m[3]]; }
  spot(p) { const [x, y, k] = this.screen(p); return this.doll ? [x, y, k] : [...this.onto(x, y), k * this.zoom]; }
  outer(f) {
    if (this.doll) return f.m; const m = this.me, z = this.zoom, k = D * this.tan / (this.h / 2), o = new T.Matrix4().fromArray(f.m), p = v3(o.elements[12], o.elements[13], o.elements[14]), d = p.z / -D, to = v3((m[0] + m[2] / 2 - this.w / 2) * k * d + p.x * z, (this.h / 2 - m[1] - m[3] / 2) * k * d + p.y * z, p.z), turn = new T.Quaternion().setFromUnitVectors(p.clone().normalize(), to.clone().normalize());
    return new T.Matrix4().compose(to, turn, v3(z, z, z)).multiply(o.setPosition(0, 0, 0)).elements.slice();
  }
  put(name, from) { const t = this.tex[name], k = from.width + 'x' + from.height; if (t.dim && t.dim !== k) t.dispose(); t.dim = k; t.image = from; t.needsUpdate = true; }
  /* Every camera trembles a little, and a pen line that is only just there would come and go with it. What hardly differs from the last picture is taken over slowly, what moves at once. */
  still(w, h) {
    if (!this.sketch) { this.kid.material.uniforms.uCam.value = this.tex.cam; if (this.steady) this.steady.t = -1e9; return; } const f = Math.min(1, 960 / Math.max(w, h)); w = Math.round(w * f); h = Math.round(h * f);
    const R = this.gl, was = R.getRenderTarget(), now = performance.now(), s = this.steady ||= (() => { const rt = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false }), mat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { uNew: { value: this.tex.cam }, uOld: { value: null }, uSeg: { value: this.tex.seg }, uSize: { value: new T.Vector2() }, uLeast: { value: 1 } }, vertexShader: 'void main(){gl_Position=vec4(position,1.);}',
      fragmentShader: `uniform sampler2D uNew,uOld,uSeg;uniform vec2 uSize;uniform float uLeast;void main(){vec2 u=gl_FragCoord.xy/uSize,e=1.5/uSize;vec3 a=texture2D(uNew,u).rgb;if(uLeast>=1.||texture2D(uSeg,vec2(u.x,u.y/${DEEP.toFixed(2)})).g<.05){gl_FragColor=vec4(a,1.);return;}vec3 b=texture2D(uOld,u).rgb,d=a-b;for(int i=0;i<4;i++){vec2 q=u+e*vec2(i<2?1.:-1.,i==1||i==2?1.:-1.);d+=texture2D(uNew,q).rgb-texture2D(uOld,q).rgb;}float m=abs(dot(d,vec3(.3,.59,.11)))*.2;gl_FragColor=vec4(mix(b,a,max(uLeast,smoothstep(.012,.045,m))),1.);}` }), q = new T.Mesh(new T.PlaneGeometry(2, 2), mat), room = new T.Scene(); q.frustumCulled = false; room.add(q); return { pair: [rt(), rt()], mat, room, t: -1e9 }; })();
    const [old, next] = s.pair, fresh = old.width !== w || old.height !== h || now - s.t > 2000, u = s.mat.uniforms; if (next.width !== w || next.height !== h) next.setSize(w, h); u.uOld.value = old.texture; u.uSize.value.set(w, h); u.uLeast.value = fresh ? 1 : 1 - Math.exp((s.t - now) / 220); s.t = now; R.setRenderTarget(next); R.render(s.room, this.camera); R.setRenderTarget(was); s.pair.reverse(); this.kid.material.uniforms.uCam.value = next.texture;
  }
  /* A new picture: its fields (numbers), and where the front layer has something. */
  page(ids, data) {
    const w = AW, h = AH * 2, d = new Uint8Array(w * h * 2); for (let i = 0; i < w * h; i++) { d[i * 2] = ids[i] & 255; d[i * 2 + 1] = ids[i] >> 8; } this.tex.map.dispose(); this.tex.map.image = { data: d, width: w, height: h }; this.tex.map.unpackAlignment = 1; this.tex.map.needsUpdate = true;
    this.there = new Uint8Array(400 * 225); for (let y = 0; y < 225; y++) for (let x = 0; x < 400; x++) this.there[y * 400 + x] = data[((AH + y * 4 + 2) * w + x * 4 + 2) * 4 + 3] > 128 ? 1 : 0;
  }
  /* Keep the present picture as the old one, for a soft change to the next. */
  freeze() { if (!this.ok) return; [this.rt, this.old] = [this.old, this.rt]; this.post.material.uniforms.uOld.value = this.old.texture; }
  open(calm) { if (calm) { this.fold = { back: 0, front: 0, kid: this.fold.kid }; return; } this.fold.back = 1; this.fold.front = 1.35; this.born = this.time; }
  /* ---- places ---- */
  layer(i) { const [x, y, w, h] = this.rect, s = Math.max(w / AW, h / AH) * 1.07, W = AW * s, H = AH * s, k = i ? 1 : -.7, bob = i && this.lively && !this.busy ? Math.sin(this.time * .8) * h * .003 : 0; if (i) this.bob = lerp(this.bob || 0, bob, .1); return [x + (w - W) / 2 + this.par[0] * k * w * .03, y + (h - H) * (this.low ? .2 : .62) + this.par[1] * k * h * .012 + (i ? this.bob : 0), W, H]; }
  pick(x, y, only) { for (const i of only === undefined ? [1, 0] : [only]) { const r = this.layer(i), u = (x - r[0]) / r[2], v = (y - r[1]) / r[3]; if (only !== undefined || !i || u >= 0 && v >= 0 && u < 1 && v < 1 && this.there?.[(v * 225 | 0) * 400 + (u * 400 | 0)]) return { layer: i, x: u * AW, y: clamp(v * AH, only === undefined ? 0 : 2, AH - 1) + i * AH }; } }
  world(x, y, z) { const k = z * this.tan / (this.h / 2); return v3((x - this.w / 2) * k, (this.h / 2 - y) * k, -z); }
  screen(p) { const k = this.h / 2 / (-p.z * this.tan); return [this.w / 2 + p.x * k, this.h / 2 - p.y * k, k]; }
  lay(mesh, r, z, fold) { const k = z * this.tan / (this.h / 2); mesh.position.set((r[0] + r[2] / 2 - this.w / 2) * k, (this.h / 2 - r[1] - r[3]) * k, -z); mesh.scale.set(r[2] * k, r[3] * k, 1); mesh.rotation.x = -Math.min(1, fold) * Math.PI / 2; }
  personAt(x, y) { if (!this.kid.visible || !this.seg) return false; const u = 1 - (x - this.me[0]) / this.me[2], v = Math.min(.995, (y - this.me[1]) / this.me[3] / DEEP), { w, h, d } = this.seg; return u > 0 && v > 0 && u < 1 && v < 1 && d[((v * h | 0) * w + (u * w | 0)) * 2] > 128; }
  /* ---- who is there ---- */
  /* extra: what else the mirror sent with this picture: { t, kinds, body, tiny }, all of it for painting on her; each may be missing */
  see(img, m, w, h, faces, extra = {}) {
    if (this.bmp && this.bmp !== img) this.bmp.close?.(); this.bmp = img; this.put('cam', img);
    const seen = faces.map(f => { const m = [...f.m]; for (const i of [1, 2, 4, 8, 12]) m[i] = -m[i]; const k = D / Math.max(8, -m[14]); for (let i = 0; i < 15; i++) if (i % 4 < 3) m[i] *= k; return { ...f, m, x: m[12], y: m[13], near: k }; }).sort((a, b) => b.near - a.near); this.skin.see(seen, extra);
    const rows = Math.round(h * DEEP), n = w * rows, q = this.shaped(m, w, h, rows, extra), out = new Uint8Array(n * 2), [now, part] = soften(q.m, w, rows, this.soft, out, q.sure || extra.kinds && extra.kinds.t === extra.t, this.rim(w)), all = new Uint8Array(n * 4); this.soft = now; this.seg = { w, h: rows, d: out };
    for (let i = 0; i < n; i++) { all[i * 4] = out[i * 2]; all[i * 4 + 1] = out[i * 2 + 1]; all[i * 4 + 2] = q.o[i] === 2 ? 255 : 0; } const t = this.tex.seg; if (t.image.width !== w || t.image.height !== rows) { t.dispose(); t.minFilter = t.magFilter = T.LinearFilter; } t.image = { data: all, width: w, height: rows }; t.needsUpdate = true; this.still(img.width, img.height);
    this.people = part; const here = part > .012; if (!here) { this.kid.visible = false; this.came = 0; } else if (!this.kid.visible) { this.came ||= performance.now(); if (performance.now() - this.came > 1800 || !this.skin.who.some(p => p.faced === this.skin.t) || this.skin.who.some(p => p.faced === this.skin.t && p.held < .1)) { this.kid.visible = true; this.fold.kid = 1; } }      // with a hand before the face she waits a moment: she should come up whole
    this.doll = false;
    if (!this.skin.who.some(p => p.held > .1) && (extra.tiny || !this.tinyOnce) && (extra.tiny || !this.metered || this.time - this.metered > .7)) {
      this.metered = this.time || .01; let q = extra.tiny; if (q) this.tinyOnce = true; else { const c = this.meter ||= Object.assign(document.createElement('canvas'), { width: 32, height: 18 }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 32, 18); q = { w: 32, h: 18, d: g.getImageData(0, 0, 32, 18).data }; }
      const p = q.d, all = []; let s = 0; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (out[((y + .5) / q.h * h | 0) * w * 2 + ((x + .5) / q.w * w | 0) * 2] > 128) { const i = (y * q.w + x) * 4, l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; s += l; all.push(l); }
      if (all.length > 3) { all.sort((a, b) => a - b); this.gain = clamp(Math.min(.56 / (s / all.length + .05), .8 / (all[Math.floor(all.length * .85)] + .02)), .8, 1.9); }
    }
    const used = new Set();
    for (const f of this.faces) { const n = seen.filter(s => !used.has(s)).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (n && Math.hypot(n.x - f.x, n.y - f.y) < 14) { used.add(n); const j = Math.hypot(n.x - f.x, n.y - f.y) > 1.2 ? .9 : .6; f.m = f.m.map((v, i) => lerp(v, n.m[i], j)); f.x = n.x; f.y = n.y; f.near = n.near; for (const k of ['open', 'blink', 'smile', 'brow']) f[k] = lerp(f[k] || 0, n[k] || 0, .6); f.t = this.time; } }
    for (const s of seen) if (!used.has(s)) this.faces.push({ ...s, t: this.time, open: s.open || 0, blink: s.blink || 0, smile: s.smile || 0, brow: s.brow || 0 }); /* A mask sits on the head as it is followed for the paint: calmer, and it stays on while a hand is before the face. */
    for (const p of this.skin.who) if (this.skin.t - p.head.t < 1200 && p.faced > 0) {
      const h = p.head, m = new T.Matrix4().compose(h.p, h.q, v3(h.k, h.k, h.k)).elements.slice(); let f = this.faces.filter(f => Math.hypot(f.x - h.p.x, f.y - h.p.y) < 14 * h.k).sort((a, b) => b.t - a.t)[0]; if (!f) { if (this.faces.length > 1) continue; this.faces.push(f = { open: 0, blink: 0, smile: 0, brow: 0 }); } if (p.faced !== this.skin.t) for (const k of ['open', 'blink', 'smile', 'brow']) f[k] *= .7;
      Object.assign(f, { m, x: h.p.x, y: h.p.y, near: h.k, t: this.time });
    } this.faces = this.faces.filter(f => this.time - f.t < .45).slice(0, 2);
  }
  /* Head, neck and trunk of everybody who is there, without arms (see shape.js). m: the new mask, o: 2 where something stands in for what an arm hides. sure: worked out from a head, not only taken from the network */
  shaped(m, w, h, rows, x) {
    const K = this.skin, t = K.t, c = this.crop, n = w * h, o = new Uint8Array(w * rows), q = new Uint8Array(w * rows), live = K.who.filter(p => t - p.head.t < 1200), kinds = x.kinds?.t === x.t ? x.kinds : K.seen, d = kinds?.w === w && kinds.h === h ? kinds.d : null; let hands = null; for (const a of K.shown || []) if (Math.abs(a.t - t) < 600 && !(Math.abs(hands?.t - t) <= Math.abs(a.t - t))) hands = a;
    const bare = () => { for (let i = 0; i < n; i++) { const j = i * 4; q[i] = d && d[j + 1] > 110 && d[j + 1] > d[j] + d[j + 2] + d[j + 3] ? 0 : m[i]; o[i] = q[i] > 127 ? 1 : 0; } return { m: q, o }; }; if (!d) return bare();
    const px = w / c[2], place = (a, v) => { const s = this.screen(v.clone().multiplyScalar(a.k).applyQuaternion(a.q).add(a.p)), r = v3(1, 0, 0).applyQuaternion(a.q); return { x: (1 - (s[0] - c[0]) / c[2]) * w, y: (s[1] - c[1]) / c[3] * h, k: s[2] * a.k * px, roll: Math.atan2(r.y, r.x) }; };
    const L = live.map(p => ({ p, head: place(p.head, v3(0, 1.5, -3)), chest: place(p.body, v3(0, 0, 0)) }));
    if (L.length < 2) { const a = this.rough(m, d, w, h, L[0]?.head); if (a) L.push({ ...a, p: K.who.find(p => !live.includes(p)) }); } if (!L.length) return bare(); const limbs = (K.elbows || []).filter(e => t - e.t < 700).map(e => [[e.e[0] * w, e.e[1] * h], [e.w[0] * w, e.w[1] * h], 4.6 * L[0].head.k]);
    const was = a => { const e = new T.Vector4(); K.then(a, e); const f = (x, y) => { const X = c[0] + (1 - x / w) * c[2], Y = c[1] + y / h * c[3]; return [(1 - (e.x * X - e.y * Y + e.z - c[0]) / c[2]) * w, (e.y * X + e.x * Y + e.w - c[1]) / c[3] * h]; }, a0 = f(0, 0), ax = f(w, 0), ay = f(0, h); return [(ax[0] - a0[0]) / w, (ay[0] - a0[0]) / h, a0[0], (ax[1] - a0[1]) / w, (ay[1] - a0[1]) / h, a0[1]]; };      // the parts come late on a slow machine: they are looked up where they were then
    L.forEach((a, i) => {
      const p = a.p, S = p.shape ||= new Shape;
      S.see({ mask: m, d, w, h, H: rows, head: a.head, chest: a.chest, hands: hands?.l || [], limbs, other: L[1 - i]?.head, was: K.late && !a.rough ? [was(p.head), was(p.body)] : null, t, out: o }); p.held = a.rough ? 0 : S.held; if (a.rough) { p.still = false; return; }
      const lost = p.faced !== t; if (p.lost || p.held > .28 || lost && p.held > .08) { p.still = true; p.calm = 0; } else if (p.held < .17 && !lost && ++p.calm > 1 || lost && !p.held) p.still = false;      // much of her head is hidden, or no face is found behind a hand: all of it stands still as it was, and moves again a moment after
    });
    for (let i = 0; i < w * rows; i++) q[i] = o[i] === 2 ? 255 : o[i] ? Math.max(130, m[i]) : 0; return { m: q, o, sure: true };
  }
  /* Somebody whose face is not found: a child who looks down, or one who has just come. A patch of hair and face that belongs to no head yet gets a rough one, from its middle and its size, so that nobody ever vanishes. */
  rough(m, d, w, h, other) {
    let s = 0, X = 0, Y = 0, l = w, r = 0; const own = (x, y) => other && Math.hypot((x - other.x) / 17, (y - other.y) / 23) < other.k; const list = []; for (let y = 1; y < h; y += 2) for (let x = 1; x < w; x += 2) { const i = y * w + x, j = i * 4; if (m[i] > 127 && d[j] + d[j + 2] > 1.4 * (d[j + 1] + d[j + 3]) && d[j] + d[j + 2] > 120 && !own(x, y)) { list.push([x, y]); s++; X += x; Y += y; } }
    if (s < 12) return null; X /= s; Y /= s; for (let n = 0; n < 3; n++) { let a = 0, b = 0, c = 0; const R = 1.5 * Math.sqrt(s * 4 / Math.PI); for (const [x, y] of list) if (Math.hypot(x - X, y - Y) < R) { a += x; b += y; c++; } if (!c) return null; X = a / c; Y = b / c; s = c; }      // its middle, without what lies far away
    const k = Math.sqrt(s * 4 / 330); if (s < 12 || other && k < other.k * .4) return null; return { rough: true, head: { x: X, y: Y, k, roll: 0 }, chest: { x: X, y: Y + 21 * k, k: k * .9, roll: 0 } };
  }
  /* No camera: a paper doll stands in; o: x, y of the middle of its head in the picture and the width of the head there. */
  stand(o) { this.doll = o; this.kid.visible = false; this.seg = null; this.soft = null; this.faces = []; this.gain = 1; }
  dollFace() { const o = this.doll, r = this.layer(1), z = D, x = r[0] + o.x / AW * r[2], y = r[1] + o.y / AH * r[3], p = this.world(x, y, z - 2), k = o.w / AW * r[2] * z * this.tan / (this.h / 2) / 15.2, t = this.time, e = new T.Euler(Math.sin(t * .9) * .05, Math.sin(t * .7) * .16, Math.sin(t * 1.1) * .05), m = new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(e), v3(k, k, k)), c = t % 5; return { m: m.elements.slice(), x: p.x, y: p.y, near: k, open: c > 3.2 && c < 4.5 ? .75 : 0, blink: t % 3.1 < .16 ? 1 : 0, smile: .4, brow: c < .5 ? .7 : 0, t }; }
  /* ---- masks ---- */
  wear(kind, paint) { if (kind === this.kind && paint === this.maskPaint) return; this.kind = kind; this.maskPaint = paint || {}; for (const m of this.masks) { m.free(); m.lid?.removeFromParent(); } this.masks = []; }
  dress(s) {
    const F = this.doll ? [this.dollFace()] : this.faces; if (this.doll) this.faces = F; for (const f of F) { f.r = this.outer(f); f.X = f.r[12]; f.Y = f.r[13]; } const want = this.kind === 'none' ? 0 : F.length;
    while (this.masks.length < want) { const m = mask(this.kind, this.maskPaint); m.g.matrixAutoUpdate = false; m.lid = new T.Mesh(this.ball, this.shade); m.lid.matrixAutoUpdate = false; m.lid.renderOrder = -1; this.pit.add(m.g, m.lid); m.age = 0; this.masks.push(m); }
    this.masks.forEach((m, i) => {
      const f = F[i]; m.g.visible = m.lid.visible = !!f && !(this.fold.front > .3 && this.doll); if (!f) return; m.age += s; const pop = this.lively ? Math.min(1, m.age / .5) : 1, z = pop < 1 ? 1 + Math.sin(pop * Math.PI * 2.2) * .28 * (1 - pop) - Math.pow(1 - pop, 3) : 1;
      m.g.matrix.fromArray(f.r).scale(v3(z, z, z)); m.g.updateMatrixWorld(true); m.lid.matrix.fromArray(f.r).multiply(new T.Matrix4().compose(v3(0, 1.2, -2.6), new T.Quaternion(), v3(6.9, 9.3, 7.2))); m.move(f, this.time); m.tick(s);
      const fx = MASKS.find(q => q.id === m.id).fx, open = f.open > (f.was ? .2 : .32); if (open && !f.was) this.on.mouth?.(m.id, fx, i); f.was = open; if (this.masks[i]) { m.due = open ? (m.due || 0) - s : 0; while (open && m.due <= 0) { m.due += fx === 'fire' || fx === 'rainbow' ? .04 : .16; this.puff(fx, f, i); } }
    });
  }
  puff(fx, f, n) {
    const M = new T.Matrix4().fromArray(f.r), p = v3(0, -4.6, 9.5).applyMatrix4(M), k = M.getMaxScaleOnAxis(), dir = v3(0, -4.6, 30).applyMatrix4(M).sub(p).normalize(), r = () => Math.random() - .5, i = (this.n = (this.n || 0) + 1);
    const col = { fire: ['#e2473b', '#f08a2c', '#f5cb3a'], spark: ['#f5cb3a', '#8ec9ea', '#ffffff'], bolt: ['#8ec9ea', '#c4c3b9', '#f5cb3a'], rainbow: HUES, note: HUES, slime: ['#a9d66a', '#3f9e58'], bubble: ['#8ec9ea', '#ffffff', '#b79be6'], heart: ['#e2473b', '#e268a8', '#f4a6bd'] }[fx], side = Math.sign(dir.x + r() * .5) || 1;
    const o = { p, c: col[i % col.length], v: v3(dir.x * 20 + side * 9 + r() * 12, dir.y * 18 - 5 + r() * 12, dir.z * 10 + r() * 4).multiplyScalar(k), size: 1.3 * k, life: 1.3 }; if (fx === 'fire') Object.assign(o, { size: 1.5 * k, swell: 1.3, life: .8, fall: -26, v: v3(dir.x * 40 + side * 15 + r() * 9, dir.y * 30 + r() * 9, 6).multiplyScalar(k) }); if (fx === 'rainbow') { const j = i % 7; Object.assign(o, { c: HUES[j], size: .95 * k, life: 1.5, fall: 16, drag: .3, spin: 0 }); o.p.add(v3(0, (3 - j) * .8 * k, 0)); o.v = v3(side0(this, n, dir) * 27, 13 + (3 - j) * .9, 5).multiplyScalar(k); } if (fx === 'bubble') Object.assign(o, { fall: -14, life: 2.2, drag: 1.4, size: (.6 + Math.random() * 1.5) * k }); if (fx === 'bolt' || fx === 'slime') o.fall = 38; if (fx === 'heart' || fx === 'note') Object.assign(o, { fall: -8, life: 1.9, size: 1.7 * k });
    this.shower(fx).add(o);
  }
  shower(k) { if (!SHARDS[k]) k = 'star'; const s = this.showers[k] ||= new Shower(k, k === 'fire' || k === 'rainbow' ? 90 : 60); if (!s.a.parent) this.pit.add(s.b, s.a); return s; }
  party() { for (let i = 0; i < 26; i++) { const l = i % 2 ? 1 : -1, x = l * D * this.tan * this.w / this.h * .92; this.shower(['star', 'heart', 'spark'][i % 3]).add({ p: v3(x, -D * this.tan * .9, -D + 8), v: v3(-l * (6 + Math.random() * 18), 26 + Math.random() * 18, (Math.random() - .5) * 6), fall: 14, life: 3 + Math.random(), size: 1 + Math.random(), c: HUES[i % 8] }); } }
  /* ---- toys ---- */
  addToy(id, paint, o = {}) { const m = id === 'letter' ? letter(o.l, paint) : toy(id, paint), n = this.toys.filter(q => q.id !== 'letter').length, q = { id, m, r: id === 'letter' ? 3.3 : 3.9, a: n * 2.399 + .6, n: [0, 1, 2, 3, 4, 5].find(k => !this.toys.some(q => q.n === k && q.id !== 'letter')) ?? n, state: 'orbit', p: v3((n % 2 ? 1 : -1) * 70, 10, -D), v: v3(0, 0, 0), spin: 0, t: 0, ...o }; if (o.at) { q.state = 'placed'; q.p.copy(this.world(...o.at)); } this.pit.add(m.g); this.toys.push(q); return q; }
  dropToy(q) { q.m.free(); this.toys = this.toys.filter(t => t !== q); }
  name(text, paint) {                                             // the name in 3D letters, in an arc above the head
    for (const q of this.toys.filter(q => q.id === 'letter')) this.dropToy(q); const list = [...text.toUpperCase()].filter(l => l.trim()).slice(0, 14); let at = 0; const made = list.map((l, i) => { const q = this.addToy('letter', paint[i] ||= {}, { l, i }); q.at0 = at + q.m.w / 2; at += q.m.w + .16; return q; }); for (const q of made) { q.arc = q.at0 - at / 2; q.len = at; }
  }
  wants(q, s) {
    const f = this.faces[0], half = D * this.tan, wide = half * Math.min(this.rect[2] / this.rect[3], this.w / this.h) * Math.min(1, this.rect[3] / this.h);
    if (q.id === 'letter') { const z = D * .66, W = wide * .66, k = Math.min(3.1, W * 1.3 / q.len), low = this.world(this.w / 2, this.rect[1] + this.rect[3] - (this.foot || 0), z).y + k * .72; q.r = k; return v3(q.arc * k, low + Math.pow(q.arc * k / W, 2) * 3 + Math.sin(this.time * 2 + q.i * .7) * .35, -z); }
    /* Each toy has a place of its own beside whoever stands there, never before the face, and only breathes a little. */
    const n = q.n, side = n % 2 ? -1 : 1, R = Math.min(wide * .66, 23) * (n > 3 ? .8 : 1), cx = clamp(f?.X || 0, -wide * .22, wide * .22), cy = clamp(f?.Y || 0, -8, 8);
    return v3(clamp(cx + side * R, -wide * .8, wide * .8), cy + [7, 3, -7, -10, 14, 13][n % 6] + Math.sin(this.time * .7 + q.a) * .55, -D * .94);
  }
  move(s) {
    const lim = z => [z * this.tan * this.w / this.h, z * this.tan];
    for (const q of this.toys) {
      q.t += s; const held = q.state === 'held';
      if (held) { const p = this.world(q.hx, q.hy, 36); q.v.lerp(p.clone().sub(q.p).divideScalar(Math.max(.012, s)), .35); q.p.lerp(p, 1 - Math.exp(-s * 26)); }
      else if (q.state === 'fly') { q.v.multiplyScalar(Math.exp(-s * .7)); q.p.addScaledVector(q.v, s); const [X, Y] = lim(-q.p.z); if (Math.abs(q.p.x) > X - q.r * .8) { q.p.x = Math.sign(q.p.x) * (X - q.r * .8); q.v.x *= -.8; } if (Math.abs(q.p.y) > Y - q.r * .8) { q.p.y = Math.sign(q.p.y) * (Y - q.r * .8); q.v.y *= -.8; } if (q.t > 2.4) { q.state = 'orbit'; q.t = 0; } }
      else if (q.state === 'placed') { q.home ||= q.p.clone(); q.p.y = q.home.y + Math.sin(this.time * 1.4 + q.a) * .5; }
      else { const w = this.wants(q, s); q.p.lerp(w, 1 - Math.exp(-s * (q.id === 'letter' ? 3 : 1.4))); }
      if (!held && q.id !== 'letter') for (const p of this.pointers) if (!p.down && !(p.hand?.gap < .5) && Math.hypot(p.vx, p.vy) > 1300 && !(q.hit > this.time)) { const [x, y, k] = this.screen(q.p); if (Math.hypot(p.x - x, p.y - y) < q.r * k + 26) { q.hit = this.time + .5; q.state = 'fly'; q.home = null; q.t = 0; q.v.set(clamp(p.vx / k, -60, 60) * .4, clamp(-p.vy / k, -60, 60) * .4, 0); q.spin = Math.sign(p.vx || 1) * 5; this.on.bonk?.(q); } }
      q.spin *= Math.exp(-s * 1.5); q.turn = (q.turn || 0) + q.spin * s; if (Math.abs(q.spin) < .6) q.turn = lerp(q.turn, Math.round(q.turn / (Math.PI * 2)) * Math.PI * 2, .06);
      const g = q.m.g, a = Math.min(1, (q.age = (q.age || 0) + s) / .45), z = q.r * (q.id === 'letter' ? 1 : clamp(D * this.tan * Math.min(this.w, this.rect[2]) / this.h / 21, .62, 1)) * (a < 1 ? a * (1 + Math.sin(a * Math.PI) * .5) : 1) * (held ? 1.12 : 1), l = q.id === 'letter'; g.position.copy(q.p); g.scale.setScalar(z); g.rotation.set(Math.sin(this.time * .8 + q.a) * .12, q.turn + Math.sin(this.time * (l ? 1.1 : .75) + (l ? q.i * .5 : q.a)) * (l ? .3 : .55), clamp(-q.v.x * .012, -.5, .5) * (held || q.state === 'fly' ? 1 : 0) + (l ? q.arc * .03 : 0)); g.visible = this.fold.front < .5; g.updateMatrixWorld(true); q.m.move(this.time); q.m.tick(s);
    }
  }
  /* The piece under a finger: {model, key, at, toy?} */
  hit(x, y) {
    if (!this.ok) return null; this.ray.setFromCamera(new T.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.camera); const near = this.toys.filter(q => { const [a, b, k] = this.screen(q.p); return Math.hypot(a - x, b - y) < q.r * k * 1.7; });
    const list = [...near.flatMap(q => q.m.g.visible ? q.m.meshes : []), ...this.masks.flatMap(m => m.g.visible ? m.meshes : [])]; if (!list.length) return null;
    const hits = this.ray.intersectObjects(list, false).filter(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; }); let h = hits[0], q = h && near.find(q => q.m === h.object.userData.model); if (!h) return null; if (q && (q.p.z < -D * 1.06 && this.personAt(x, y) || q.p.z < -D * (this.doll ? 1.06 : .8) && this.pick(x, y)?.layer === 1)) return null;          // it is hidden there
    let { key, model, rest } = h.object.userData; if (key[0] === '_') { const n = hits.find(k => k.object.userData.model === model && k.object.userData.key[0] !== '_'); if (n) { h = n; key = n.object.userData.key; rest = n.object.userData.rest; } else key = null; } return { model, key, toy: q || null, at: h.object.worldToLocal(h.point.clone()).applyMatrix4(rest) };
  }
  /* ---- one picture ---- */
  draw(s, cell = 2) {
    if (!this.ok) return; s = Math.min(.08, s); this.time += s; const f = this.faces[0], half = D * this.tan; this.par[0] = lerp(this.par[0], f && !this.doll ? clamp(f.x / (half * 1.4), -1, 1) : Math.sin(this.time * .35) * (this.doll && this.lively ? .4 : 0), 1 - Math.exp(-s * 3)); this.par[1] = lerp(this.par[1], f && !this.doll ? clamp(-f.y / half, -1, 1) : 0, 1 - Math.exp(-s * 3));
    for (const k in this.fold) if (this.fold[k] > 0) this.fold[k] = Math.max(0, this.fold[k] - s / 1.1); const up = t => { const k = 1 - clamp(t, 0, 1); return k >= 1 ? 0 : 1 - (1 - Math.pow(1 - k, 3) ); };
    const b = up(this.fold.back), fr = up(this.fold.front), r1 = this.layer(1); this.lay(this.back, this.layer(0), D * 1.75, b); this.back.material.uniforms.uFold.value = clamp(b, 0, 1); this.lay(this.front, r1, this.doll ? D : D * .75, fr); this.front.material.uniforms.uFold.value = clamp(fr, 0, 1); this.frame(s); { const [x, y, w, h] = this.me, e = w * .04, low = Math.min(h * DEEP, Math.max(h, this.h * 1.02 - y)); this.lay(this.kid, [x - e, y, w + 2 * e, low], D * 1.06, up(this.fold.kid)); this.kid.material.uniforms.uLies.value.set(-e / w, 0, 1 + 2 * e / w, low / h); }
    const K = this.kid.material.uniforms; K.uFront.value.set(...r1); K.uGain.value = lerp(K.uGain.value, this.gain || 1, .06); K.uDraw.value = this.sketch ? 1 : 0; K.uNear.value = lerp(K.uNear.value, clamp(this.faces[0]?.near || 1, .8, 1.7), .05); this.share.uKid.value = this.kid.visible && !this.fold.kid ? 1 : 0; this.share.uHov.value.set(this.hov[0] || 0, this.hov[1] || 0);
    this.skin.tick(s); if (this.kid.visible) this.skin.learn(this.memory); this.dress(s); this.move(s); for (const k in this.showers) this.showers[k].tick(s); this.show(cell);
  }
  /* A canvas that changes its size is empty: so it changes only right before it is painted again. */
  fit() { const [W, H] = this.want || []; if (W && (this.cv.width !== W || this.cv.height !== H || this.rt.width !== W)) { this.gl.setSize(W, H, false); this.rt.setSize(W, H); this.old.setSize(W, H); } }
  show(cell = 2) { this.fit(); const R = this.gl, u = this.post.material.uniforms; u.uRt.value = this.rt.texture; u.uCell.value = Math.max(1, Math.round(cell * this.dpr)); u.uFlash.value = this.flash; const k = this.rect[2] >= this.w && this.rect[3] >= this.h; u.uRect.value.set(...this.rect.map((v, i) => k ? [-9, -9, 1e5, 1e5][i] : v * this.dpr)); u.uRim.value = k ? 0 : 3 * this.dpr; look.tick(u, { time: this.time, dpr: this.dpr, cell, w: this.w, h: this.h }); R.setRenderTarget(this.rt); R.render(this.scene, this.camera); R.setRenderTarget(null); R.render(this.flat, this.camera); }
  /* A small picture of a mask or a toy, for the shelf. */
  thumb(kind, id, paint, cv, n = 220) {
    if (!this.ok) return; const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 400), rt = this.small ||= new T.WebGLRenderTarget(n * 2, n * 2, { samples: 4 }), to = this.small2 ||= new T.WebGLRenderTarget(n * 2, n * 2), view = VIEW.value.clone(), line = LINE.value, gone = []; VIEW.value.set(n * 2, n * 2); LINE.value = 3.4;
    if (kind === 'mask') { const h = head(); gone.push(h); S.add(h.g); if (id !== 'none') { const m = mask(id, paint || {}); m.move({ open: .22, blink: 0, smile: .5, brow: 0 }, 0); gone.push(m); S.add(m.g); } S.rotation.set(.05, -.36, 0); cam.position.set(0, 7.2, 84); } else { const m = id === 'letter' ? letter(paint.l, paint.p) : toy(id, paint || {}); gone.push(m); S.add(m.g); S.rotation.set(.12, -.4, 0); cam.position.set(0, .05, id === 'letter' ? 3.2 : 5.4); cam.near = .1; }
    cam.updateProjectionMatrix(); const R = this.gl, u = this.post.material.uniforms, keep = [u.uRt.value, u.uSize.value.clone(), u.uCell.value, u.uFlash.value, u.uRect.value.clone(), u.uRim.value]; R.setRenderTarget(rt); R.render(S, cam); u.uRt.value = rt.texture; u.uSize.value.set(n * 2, n * 2); u.uCell.value = 3; u.uFlash.value = 0; u.uRect.value.set(-9, -9, 1e5, 1e5); u.uRim.value = 0; R.setRenderTarget(to); R.render(this.flat, cam);
    const px = new Uint8Array(n * n * 16); R.readRenderTargetPixels(to, 0, 0, n * 2, n * 2, px); R.setRenderTarget(null); [u.uRt.value, , u.uCell.value, u.uFlash.value, , u.uRim.value] = keep; u.uSize.value.copy(keep[1]); u.uRect.value.copy(keep[4]); VIEW.value.copy(view); LINE.value = line; gone.forEach(m => m.free());
    cv.width = cv.height = n * 2; const c = cv.getContext('2d'), d = c.createImageData(n * 2, n * 2), row = n * 8; for (let y = 0; y < n * 2; y++) d.data.set(px.subarray((n * 2 - 1 - y) * row, (n * 2 - y) * row), y * row); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; c.putImageData(d, 0, 0);
  }
  /* The picture as it stands, w pixels wide, without anything else of the window. */
  photo(w) {
    const { dpr, rect } = this, k = Math.min(3, w / rect[2]), cv = document.createElement('canvas'); this.size({ dpr: k }); const f = this.flash; this.flash = 0; this.show(2); this.flash = f;
    cv.width = Math.round(rect[2] * k); cv.height = Math.round(rect[3] * k); cv.getContext('2d').drawImage(this.cv, -rect[0] * k, -rect[1] * k); this.size({ dpr }); this.show(2); return cv;
  }
  models(paint) { return [...this.masks, ...this.toys.map(q => q.m)].filter(m => m.paint === paint); }
  end() { if (!this.ok) return; this.ok = false; this.memory.end(); this.gl.dispose(); this.gl.forceContextLoss(); }
}
const side0 = (s, n, dir) => { const q = s.masks[n]; if (q.side === undefined || s.time - (q.sideT || 0) > .6) q.side = dir.x < -.05 ? -1 : dir.x > .05 ? 1 : Math.random() < .5 ? -1 : 1; q.sideT = s.time; return q.side; };
window.AirStage = { Stage, MASKS, TOYS, FINISH, BASE, WHITE, AW, AH, fontReady };
