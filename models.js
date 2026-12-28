/* The 3D pieces: masks that fit on a face, toys that float about, and letters. Everything is built here from simple solids, as white paper models
   whose pieces take a colour when they are touched. Masks are in cm with the middle of the face at 0,0,0; a toy fits a ball of radius 1. */
import * as T from './vendor/three.module.min.js';
T.ColorManagement.enabled = false;
const PI = Math.PI, TAU = PI * 2, v3 = (x, y, z) => new T.Vector3(x, y, z);
export const VIEW = { value: new T.Vector2(1280, 720) }, LINE = { value: 2.6 };
const HUES = ['#e2473b', '#f08a2c', '#f5cb3a', '#58b058', '#2fa7a4', '#3f7fd6', '#7a55c7', '#e268a8'], rgb = h => h === 'rainbow' ? v3(-1, 0, 0) : v3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
export const FINISH = { brush: 0, fill: 0, crayon: 1, water: 2, spray: 3, heart: 4, star: 5, eraser: 0 }, WHITE = '#fafaf6', BASE = { lens: '#8f949a', icing: '#dcdad0', visor: '#dcdad0', inner: '#dcdad0', tongue: '#dcdad0' };

/* ---------- solids ---------- */
function outline(d, k = 1) {                                      // an SVG path of M L Q C Z becomes a flat shape, y up
  const s = new T.Shape(), n = d.match(/[MLCQZ]|-?[\d.]+/g); let i = 0, c = ''; const p = m => Array.from({ length: m }, (_, j) => +n[i++] * (j % 2 ? -k : k));
  while (i < n.length) { if (/[A-Z]/.test(n[i])) c = n[i++]; if (c === 'Z') continue; if (c === 'M') { s.moveTo(...p(2)); c = 'L'; } else if (c === 'L') s.lineTo(...p(2)); else if (c === 'Q') s.quadraticCurveTo(...p(4)); else s.bezierCurveTo(...p(6)); }
  return s;
}
const HEART = 'M0,34 C-14,20 -38,6 -38,-14 C-38,-34 -10,-40 0,-18 C10,-40 38,-34 38,-14 C38,6 14,20 0,34Z';
const points = list => { const s = new T.Shape(); list.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); return s; };
const starShape = (r, k = .52, n = 5) => points(Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n + PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; }));
const roundRect = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
const hole = (s, h) => { s.holes.push(new T.Path(h.getPoints(10))); return s; };
const slab = (s, depth, b = .1, seg = 3, slim) => new T.ExtrudeGeometry(s, { depth, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b * (slim ? 1 : .4), bevelSegments: seg, curveSegments: 10 }).translate(0, 0, -depth / 2);
const ball = (a, b = a, c = a, n = 26) => new T.SphereGeometry(1, n, Math.round(n * .7)).scale(a, b, c);
const dome = (a, b, c, to = PI / 2, n = 30) => new T.SphereGeometry(1, n, 14, 0, TAU, 0, to).scale(a, b, c);
const cyl = (top, foot, h, n = 26) => new T.CylinderGeometry(top, foot, h, n, 1);
const cone = (r, h, n = 18) => new T.ConeGeometry(r, h, n, 3);
const ring = (R, r, arc = TAU, n = 40) => new T.TorusGeometry(R, r, 12, n, arc);
const box = (w, h, d, r = .15) => slab(roundRect(w - r, h - r, Math.min(w, h) * .18), d - 2 * r, r);
const lathe = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 30);
function tube(pts, r0, r1 = r0, n = 22, m = 12) {                 // a bent rod that gets thinner, with round ends
  const c = new T.CatmullRomCurve3(pts.map(p => v3(...p))), f = c.computeFrenetFrames(n, false), pos = [], idx = [], at = [];
  for (let i = -3; i <= n + 3; i++) { const k = Math.min(n, Math.max(0, i)), over = i < 0 ? -i : i > n ? i - n : 0, r = (r0 + (r1 - r0) * k / n), q = Math.cos(over / 3 * PI / 2), s = Math.sin(over / 3 * PI / 2) * r * (i < 0 ? -1 : 1); at.push([c.getPointAt(k / n).addScaledVector(f.tangents[k], s), f.normals[k], f.binormals[k], Math.max(r * q, r * .02)]); }
  at.forEach(([p, a, b, r]) => { for (let j = 0; j < m; j++) { const t = j / m * TAU, x = Math.cos(t) * r, y = Math.sin(t) * r; pos.push(p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y); } });
  for (let i = 0; i < at.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------- how a piece looks: paper with three tones of light, a colour that spreads from where it was touched, an ink rim ---------- */
const TONE = `uniform float uK;
const vec3 H[8]=vec3[8](${HUES.map(h => { const c = rgb(h); return `vec3(${c.x.toFixed(3)},${c.y.toFixed(3)},${c.z.toFixed(3)})`; }).join(',')});
vec3 hue(float t){t=fract(t)*8.;int i=int(t);return mix(H[i],H[(i+1)%8],fract(t));}
float h21(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 tone(vec3 k,float f,vec3 p,vec3 n){
  vec3 c=k.x<0.?hue((p.y+p.x*.5)*uK*.12):k,w=vec3(.98,.98,.965);if(f<.5)return c;
  vec3 a=abs(n);vec2 q=(a.z>=a.x&&a.z>=a.y?p.xy:a.x>a.y?p.zy:p.xz)*uK;
  if(f<1.5)return h21(floor(q*7.))>.7?w:c;
  if(f<2.5)return mix(w,c,.62+.3*sin(q.x*1.6+sin(q.y*1.9)*1.7));
  if(f<3.5){vec2 g=fract(q*2.2)-.5;return dot(g,g)<.12?c:mix(w,c,.3);}
  vec2 cell=floor(q*.8),g=fract(q*.8)-.5;bool in_;if(f<4.5){g*=3.;float e=dot(g,g)-1.;in_=e*e*e-g.x*g.x*g.y*g.y*g.y<0.;}else{float an=atan(g.x,g.y)*5./6.28318;in_=length(g)<mix(.16,.42,abs(fract(an)-.5)*2.);}
  return in_?c:mix(w,c,.28);
}`;
const VERT = `attribute vec3 rest;varying vec3 vN,vR,vO;varying float vT;
#ifdef TINTED
attribute vec3 tint;varying vec3 vC;
#endif
void main(){vR=rest;vO=normal;mat4 mv=modelViewMatrix;
#ifdef USE_INSTANCING
  mv=mv*instanceMatrix;vC=tint;
#endif
  vN=mat3(mv)*normal;gl_Position=projectionMatrix*mv*vec4(position,1.);}`;
const FRAG = `uniform vec3 uA,uB,uHit;uniform float uFa,uFb,uR,uGlow;varying vec3 vN,vR,vO;
#ifdef TINTED
varying vec3 vC;
#endif
${TONE}
void main(){vec3 n=normalize(vN);float d=dot(n,normalize(vec3(-.42,.72,.55)));
  vec3 e=vR-uHit;float w=1.+.12*sin(atan(e.y,e.x)*5.)+.07*sin(atan(e.z,e.x)*7.);vec3 c=length(e)*w<uR?tone(uB,uFb,vR,vO):tone(uA,uFa,vR,vO);
#ifdef TINTED
  c=vC;
#endif
  c*=mix(d>.3?1.:d>-.2?.86:.68,1.,uGlow);c=mix(c,vec3(1.),smoothstep(.93,.95,dot(n,normalize(vec3(-.3,.6,.72))))*.75*(1.-uGlow));
  gl_FragColor=vec4(c,0.);}`;
const RIM_V = `attribute vec3 sn;uniform vec2 uView;uniform float uPx;
void main(){mat4 mv=modelViewMatrix;
#ifdef USE_INSTANCING
  mv=mv*instanceMatrix;
#endif
  vec4 p=projectionMatrix*mv*vec4(position,1.);vec3 n=mat3(mv)*sn;p.xy+=normalize(n.xy+vec2(1e-6))*uPx*2./uView*p.w;gl_Position=p;}`;
const RIM_F = 'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}';
export const rim = c => new T.ShaderMaterial({ vertexShader: RIM_V, fragmentShader: RIM_F, side: T.BackSide, blending: T.NoBlending, uniforms: { uView: VIEW, uPx: LINE, uC: c } });
const FIXED = { _ink: '#1b1c1e', _white: '#ffffff', _dark: '#5b5f66' };
function skin(key, k) {
  const c = rgb(FIXED[key] || BASE[key] || WHITE), m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, blending: T.NoBlending, side: T.DoubleSide, uniforms: { uA: { value: c }, uB: { value: c.clone() }, uHit: { value: v3(0, 0, 0) }, uFa: { value: 0 }, uFb: { value: 0 }, uR: { value: 0 }, uK: { value: k }, uGlow: { value: key === '_ink' ? .5 : 0 } } }); return m;
}

/* Make flat triangles with the smooth normals that an unbroken rim needs. */
function prepare(g) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), key = i => Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500), sn = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = key(i), s = sum.get(k) || sum.set(k, [0, 0, 0]).get(k); s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const s = sum.get(key(i)), l = Math.hypot(...s) || 1; sn.set([s[0] / l, s[1] / l, s[2] / l], i * 3); }
  const o = new T.BufferGeometry(); o.setAttribute('position', p); o.setAttribute('normal', n); o.setAttribute('sn', new T.BufferAttribute(sn, 3)); return o;
}
const euler = new T.Euler(), quat = new T.Quaternion(), mat = new T.Matrix4();

export class Model {
  constructor(k = 1, paint = {}) { this.k = k; this.paint = paint; this.g = new T.Group(); this.nodes = { root: this.g }; this.bits = []; this.springs = []; this.skins = {}; this.grow = []; this.meshes = []; this.last = v3(0, 0, 0); this.speed = v3(0, 0, 0); this.first = true; }
  /* A joint. loose: how far it swings when the whole thing moves; it then settles like a spring. */
  node(name, at = [0, 0, 0], loose = 0, parent = 'root') { const n = new T.Group(); n.position.set(...at); this.nodes[parent].add(n); this.nodes[name] = n; if (loose) this.springs.push({ n, loose, x: 0, z: 0, vx: 0, vz: 0 }); return name; }
  put(key, geo, at = [0, 0, 0], turn = [0, 0, 0], size = 1, node = 'root') { const s = typeof size === 'number' ? [size, size, size] : size; geo.applyMatrix4(mat.compose(v3(...at), quat.setFromEuler(euler.set(...turn)), v3(...s))); this.bits.push([node, key, prepare(geo)]); return this; }
  done() {
    this.g.updateMatrixWorld(true); const sets = new Map(); for (const [node, key, g] of this.bits) { const k = node + '|' + key; (sets.get(k) || sets.set(k, []).get(k)).push(g); }
    for (const [id, list] of sets) {
      const [node, key] = id.split('|'), n = list.reduce((s, g) => s + g.attributes.position.count, 0), geo = new T.BufferGeometry(), N = this.nodes[node];
      for (const a of ['position', 'normal', 'sn']) { const d = new Float32Array(n * 3); let o = 0; for (const g of list) { d.set(g.attributes[a].array, o); o += g.attributes[a].array.length; } geo.setAttribute(a, new T.BufferAttribute(d, 3)); }
      geo.setAttribute('rest', geo.attributes.position.clone().applyMatrix4(N.matrixWorld)); const m = this.skins[key] ||= skin(key, this.k), mesh = new T.Mesh(geo, m), r = new T.Mesh(geo, rim(m.uniforms.uB)); mesh.userData = { key, model: this, rest: N.matrixWorld.clone() }; mesh.frustumCulled = r.frustumCulled = false; r.raycast = () => {}; N.add(mesh, r); this.meshes.push(mesh);
    }
    this.bits = null; for (const k in this.paint) if (this.skins[k]) this.look(k, this.paint[k]); this.keys = Object.keys(this.skins).filter(k => k[0] !== '_'); return this;
  }
  look(key, p) { const u = this.skins[key].uniforms, c = rgb(p?.c || BASE[key] || WHITE); u.uA.value.copy(c); u.uB.value.copy(c); u.uFa.value = u.uFb.value = p?.f || 0; u.uR.value = 0; this.grow = this.grow.filter(g => g.u !== u); }
  /* Colour a piece, from the point that was touched. */
  color(key, c, f, at) { const u = this.skins[key]?.uniforms; if (!u) return; const old = this.grow.find(g => g.u === u); if (old) old.t = 9; this.settle(); u.uB.value.copy(rgb(c)); u.uFb.value = f; u.uHit.value.copy(at || v3(0, 0, 0)); u.uR.value = 0; this.grow.push({ u, t: 0 }); }
  settle() { this.grow = this.grow.filter(g => { if (g.t < 1) return true; g.u.uA.value.copy(g.u.uB.value); g.u.uFa.value = g.u.uFb.value; g.u.uR.value = 0; return false; }); }
  tick(s) {
    for (const g of this.grow) { g.t += s / .55; const t = Math.min(1, g.t); g.u.uR.value = t * t * (3 - 2 * t) * 42 / this.k * .5; } this.settle();
    const p = v3(0, 0, 0).setFromMatrixPosition(this.g.matrixWorld), sc = Math.max(.01, this.g.matrixWorld.getMaxScaleOnAxis()); if (this.first) { this.last.copy(p); this.first = false; } const v = p.clone().sub(this.last).divideScalar(Math.max(.008, s) * sc); if (v.length() > 400 * 1 / this.k) v.set(0, 0, 0); this.last.copy(p);
    const ax = (v.x - this.speed.x) * this.k, ay = (v.y - this.speed.y) * this.k; this.speed.lerp(v, .5);
    for (const q of this.springs) { const h = Math.min(.03, s); for (let i = 0; i < Math.ceil(s / .03); i++) { q.vz += (ax * q.loose * .05 - q.z * 130 - q.vz * 7) * h; q.vx += (-ay * q.loose * .04 - q.x * 130 - q.vx * 7) * h; q.z += q.vz * h; q.x += q.vx * h; } q.z = Math.max(-.9, Math.min(.9, q.z)); q.x = Math.max(-.7, Math.min(.7, q.x)); q.n.rotation.z = q.z + (q.tz || 0); q.n.rotation.x = q.x + (q.tx || 0); }
  }
  free() { this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

/* ---------- masks. Eyes are at ±3.2, 2.7, 4.5; the nose ends at z 7.5; the mouth is at y -4.5, the chin at -9.4, ears at x ±7.6 ---------- */
const each = f => { f(1, 'R'); f(-1, 'L'); };
const cap = (m, key, to = 1.12, a = 8.7, b = 9.8, c = 9.6) => m.put(key, dome(a, b, c, to), [0, 3, -2.2], [.16, 0, 0]);
const drop = (r, h) => lathe([[0, -h * .5], [r * .7, -h * .42], [r, -h * .15], [r * .75, h * .15], [r * .3, h * .38], [.01, h * .5]]);
const MASK = {
  dragon: { name: 'Dragon', fx: 'fire', make(m) {
    cap(m, 'skin'); m.put('skin', ball(4.1, 2.5, 4.4), [0, -.7, 8.2]); m.put('snout', ball(3.5, 1.7, 1.9), [0, -.1, 11.4]);
    each(s => { m.put('_ink', ball(.55, .7, .4), [s * 1.4, .7, 13]); m.put('spike', ball(2.5, .8, 1.3), [s * 3.6, 5.6, 6.2], [0, s * .3, s * .28]); m.put('_white', cone(.55, 1.7), [s * 2.7, -3.2, 10.2], [PI, 0, 0]); m.put('_white', cone(.5, 1.5), [s * 1, -3, 11.6], [PI, 0, 0]);
      m.put('horn', tube([[s * 3.8, 10.4, .5], [s * 5.4, 13.6, -.8], [s * 8.6, 15.6, -.6], [s * 10.2, 18.4, .6]], 1.55, .22));
      const n = m.node('fin' + s, [s * 7.8, 3.2, -.5], 1.2); m.put('fin', slab(outline('M0,30 C10,-10 40,-44 78,-52 C70,-36 74,-26 88,-14 C72,-10 70,4 82,18 C62,16 54,26 58,42 C36,30 16,40 0,30Z', .085 ), .35, .18), [0, 0, 0], [0, s > 0 ? -.35 : PI + .35, 0], 1, n); });
    [[0, 12.4, 4.4, .8, 1.15], [0, 14, .6, .25, 1.35], [0, 13.4, -3.6, -.5, 1.2]].forEach(([x, y, z, r, k]) => m.put('spike', cone(1.15 * k, 3.4 * k), [x, y, z], [r, 0, 0]));
    m.node('jaw', [0, -3.8, 3]); m.put('belly', ball(3.4, 1.25, 4.3), [0, -2.5, 4.6], [0, 0, 0], 1, 'jaw'); each(s => { m.put('_white', cone(.5, 1.5), [s * 2.2, -1.1, 6.8], [0, 0, 0], 1, 'jaw'); m.put('_white', cone(.42, 1.2), [s * .8, -1.1, 8], [0, 0, 0], 1, 'jaw'); });
  }, move(m, f) { m.nodes.jaw.rotation.x = f.open * .62; } },
  fox: { name: 'Fox', fx: 'spark', make(m) {
    cap(m, 'fur'); m.put('muzzle', ball(2.9, 1.9, 3), [0, -1.4, 7.6]); m.put('_ink', ball(1.05, .8, .7), [0, -.3, 10.5]); 
    each((s, k) => { const n = m.node('ear' + k, [s * 5, 9.6, -.5], .9), e = 'M-32,30 C-34,-10 -16,-60 6,-88 C28,-60 40,-14 36,30 C16,40 -14,40 -32,30Z'; m.put('fur', slab(outline(e, .098), .9, .45), [0, 2.2, 0], [0, 0, -s * .16], 1, n); m.put('inner', slab(outline(e, .06), .5, .3), [s * .3, 2.6, .85], [0, 0, -s * .16], 1, n);
      m.put('muzzle', slab(outline('M0,-40 C26,-44 52,-26 74,-4 C54,-4 48,4 58,20 C40,14 30,22 30,40 C14,26 0,16 -8,0 C-12,-16 -8,-32 0,-40Z', .075), .5, .3), [s * 6, -3.2, 1.6], [0, s > 0 ? -.4 : PI + .4, 0]);
      m.put('mark', slab(outline('M-30,10 C-10,-22 20,-22 44,-12 C30,8 0,20 -30,10Z', .05), .3, .15), [s * 5.6, 5, 5.2], [-.1, s * .65, s > 0 ? .3 : PI - .3]);
      for (let i = -1; i < 2; i++) m.put('_ink', tube([[s * 2.4, -1.6 + i * .5, 8.8], [s * 5.6, -1.5 + i * 1.1, 8.2], [s * 8.8, -1.9 + i * 1.9, 7]], .13, .05, 8, 5)); });
    m.put('mark', slab(outline('M0,-40 C24,-10 22,24 0,34 C-22,24 -24,-10 0,-40Z', .062), .4, .25), [0, 9.7, 6], [-.62, 0, 0]);
  }, move(m, f) { each((s, k) => { const q = m.springs.find(q => q.n === m.nodes['ear' + k]); q.tz = s * (.05 - f.brow * .32 + f.blink * .35); }); } },
  robot: { name: 'Robot', fx: 'bolt', make(m) {
    m.put('shell', box(16.6, 5.6, 12, 1), [0, 11, -.6]); m.put('visor', slab(hole(roundRect(17, 8.6, 2.4), roundRect(13.2, 5, 1.6)), 1.4, .45), [0, 2.7, 6]);
    each(s => { m.put('bolt', cyl(2.7, 2.7, 1.9), [s * 9.1, 2.4, .8], [0, 0, PI / 2]); m.put('shell', cyl(1.5, 1.5, 1.2), [s * 10.4, 2.4, .8], [0, 0, PI / 2]); m.put('shell', box(2, 7, 6.6, .5), [s * 8.2, -3.8, 1.8]); m.put('lamp', ball(1), [s * 5.4, 11, 5.8]); m.put('_ink', ball(.42), [s * 8.2, -6, 5.2]); m.put('_ink', ball(.42), [s * 8.2, -1.8, 5.2]); });
    m.put('screen', box(6, 2.6, 1, .3), [0, 11, 5.7]); [-1.6, 0, 1.6].forEach((x, i) => m.put('_ink', box(.7, [1, 1.7, .7][i], .4, .1), [x, 11, 6.4]));
    const n = m.node('ant', [0, 13.6, -.6], 2.2); m.put('shell', cyl(1.4, 1.8, 1), [0, .4, 0], [0, 0, 0], 1, n); m.put('_ink', tube([[0, .5, 0], [0, 3, 0], [0, 5.4, 0]], .3, .3, 6, 8), [0, 0, 0], [0, 0, 0], 1, n); m.put('bulb', ball(1.7), [0, 6.6, 0], [0, 0, 0], 1, n);
    m.node('jaw', [0, -4, 0]); m.put('jaw', box(13.4, 4, 4.6, .8), [0, -4, 5], [0, 0, 0], 1, 'jaw'); for (let i = -2; i < 3; i++) m.put('_ink', box(.6, 1.9, .4, .1), [i * 1.9, -4, 7.5], [0, 0, 0], 1, 'jaw');
  }, move(m, f) { m.nodes.jaw.position.y = -3.4 - f.open * 4; m.skins.bulb.uniforms.uGlow.value = m.skins.lamp.uniforms.uGlow.value = f.blink > .45 || f.open > .3 ? 1 : 0; } },
  unicorn: { name: 'Unicorn', fx: 'rainbow', make(m) {
    m.put('horn', cone(1.75, 11), [0, 14.6, 5.3], [.32, 0, 0]); for (let i = 0; i < 5; i++) { const k = i / 5, y = -4.4 + i * 2; m.put('swirl', ring(1.7 * (1 - k * .8), .3, TAU, 22).rotateX(PI / 2 + .22), [0, 14.6 + y * Math.cos(.32), 5.3 + y * Math.sin(.32)], [.32, 0, 0]); }
    m.put('band', ring(8.35, .8), [0, 8.2, -1.6], [PI / 2 - .18, 0, 0], [1, 1.02, 1]); [-5.2, -2.7, 2.7, 5.2].forEach((x, i) => { const z = Math.sqrt(8.6 * 8.6 - x * x) - 1.4, y = 8.6 + z * .16; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; m.put('flower', ball(.75, .75, .45, 12), [x + Math.cos(a) * .95, y + Math.sin(a) * .95, z + .6]); } m.put('dot', ball(.65, .65, .6, 12), [x, y, z + .9]); });
    each((s, k) => { const n = m.node('ear' + k, [s * 5.4, 10.2, -.4], .9), e = 'M-20,30 C-34,-10 -14,-54 4,-74 C26,-50 34,-8 22,30 C10,38 -8,38 -20,30Z'; m.put('fur', slab(outline(e, .075), .8, .4), [0, 1.4, 0], [0, 0, -s * .3], 1, n); m.put('inner', slab(outline(e, .045), .4, .25), [s * .3, 1.7, .75], [0, 0, -s * .3], 1, n); });
    m.put('nose', ball(2.9, 2.5, 2.7), [0, -1.6, 7]); m.put('fur', ball(1.7, 3, 1.5), [0, 2, 6.2], [-.16, 0, 0]); each(s => m.put('_ink', ball(.3, .5, .25), [s * 1.5, -1.3, 9.2], [0, 0, s * -.5]));
    [[1.2, 12, 9.4, 7, 0], [2.6, 11.4, 11.4, 1.5, .4], [3.4, 10.4, 11.8, -4, 1], [2.2, 9.6, 10.4, -9, 1.8]].forEach(([x, y, x1, y1, z], i) => { const n = m.node('lock' + i, [x + 2, y, -2 + z], 1.1 + i * .3); m.put('mane' + i, tube([[-2, 0, 0], [x1 * .45, .6 - i * .5, .4], [x1 - 1.4 - i * .3, (y1 - y) * .45, .8], [x1 - 1.6, y1 - y, 1.2], [x1 - .2, y1 - y - 1.4, 1.8]], 1.9, .5), [0, 0, 0], [0, 0, 0], 1, n); });
  }, move(m, f) { each((s, k) => { m.springs.find(q => q.n === m.nodes['ear' + k]).tz = -s * f.brow * .3; }); } },
  star: { name: 'Pop star', fx: 'note', make(m) {
    each(s => { m.put('frame', slab(hole(starShape(4.7, .62), starShape(3.5, .62)), .8, .35), [s * 4, 2.6, 7.1], [0, s * .14, 0]); m.put('lens', slab(starShape(3.7, .62), .25, .08), [s * 4, 2.6, 7], [0, s * .14, 0]); m.put('_white', slab(outline('M-14,-20 L-4,-20 L-16,10 L-26,10Z', .04), .1, .04), [s * 4 + .2, 2.8, 7.4], [0, s * .14, 0]);
      m.put('frame', box(.7, .9, 8.4, .2), [s * 8.3, 3, 2.6]); m.put('pads', cyl(3.3, 3.3, 2.4), [s * 8.9, .6, -1.2], [0, 0, PI / 2]); m.put('frame', slab(starShape(1.9, .55), .4, .2), [s * 10.3, .6, -1.2], [0, s * PI / 2, 0]); });
    m.put('frame', cyl(.45, .45, 2), [0, 3.2, 7.5], [0, 0, PI / 2]); m.put('band', ring(9, 1, PI), [0, 3, -1.4]);
    m.put('_ink', tube([[-9, -1.6, -.4], [-8.6, -5, 3.4], [-6, -6.6, 7.6], [-3.6, -6.2, 9.4]], .38, .32, 14, 8)); m.put('mic', ball(1.35, 1.2, 1.2), [-3, -6, 9.8]);
    const n = m.node('bow', [4.6, 11.6, .6], 1.4); each(s => { m.put('bow', slab(outline('M0,0 C14,-34 54,-44 58,-20 C62,-4 62,8 58,22 C52,44 14,32 0,0Z', .078), .9, .55), [s * .3, 0, 0], [0, s > 0 ? .15 : PI - .15, -.35], 1, n); }); m.put('knot', ball(1.4, 1.5, 1.4), [0, 0, .5], [0, 0, 0], 1, n);
  }, move() {} },
  monster: { name: 'Googly', fx: 'slime', make(m) {
    cap(m, 'fur', 1.2, 9, 9.6, 9.8); for (let i = 0; i < 11; i++) { const a = -1.8 + i * .36, long = [5.6, 3.6, 4.8, 3.2, 5.2, 3.8][i % 6]; m.put('fur', ball(1.75, long * .62, 1.1, 14), [Math.sin(a) * 8.6, 7.4 - long * .42 - Math.abs(a) * .9, Math.cos(a) * 9 - 2], [-.12, a, (i % 3 - 1) * .22]); }
    [[-4.4, 10.3, 4.9, 1.2], [1, 12, 3.4, 1.5], [5, 10.4, 4.2, .9]].forEach(([x, y, z, r]) => m.put('spot', ball(r, r, r * .5), [x, y, z], [-.7, x * .09, 0]));
    each((s, k) => { const n = m.node('eye' + k, [s * 3.6, 11.6, .4], 2.4); m.put('fur', tube([[0, -.6, 0], [s * .8, 2.4, 0], [s * 1.2, 4.8, .3]], 1.3, .95, 10), [0, 0, 0], [0, 0, 0], 1, n); m.put('_white', ball(3.1), [s * 1.4, 7.3, .5], [0, 0, 0], 1, n); m.put('iris', ball(1.75, 1.75, .7), [s * 1.4, 7.2, 3.1], [0, 0, 0], 1, n); m.put('_ink', ball(.95, .95, .5), [s * 1.4, 7.2, 3.6], [0, 0, 0], 1, n); m.put('_white', ball(.36), [s * 1.4 - .5, 7.8, 4], [0, 0, 0], 1, n);
      const l = m.node('lid' + k, [s * 1.4, 7.3, .5], 0, n); m.put('lid', dome(3.35, 3.35, 3.35, PI / 2), [0, 0, 0], [0, 0, 0], 1, l); });
    m.node('lips', [0, -4.7, 6]); m.put('lip', ring(4.3, 1.15), [0, 0, 0], [0, 0, 0], [1, .62, 1], 'lips'); each(s => m.put('_white', box(1.7, 2.1, .8, .25), [s * 1.5, -1.5, .7], [0, 0, s * -.06], 1, 'lips')); 
    m.node('tongue', [0, -5.4, 6]); m.put('tongue', tube([[0, 0, -1], [0, .2, 2.6], [0, -1.6, 5.6], [0, -4.8, 6.6]], 1.55, 1.7, 14), [0, 0, 0], [0, 0, 0], [1.15, 1, 1], 'tongue');
  }, move(m, f) { each((s, k) => { m.nodes['lid' + k].rotation.x = -.95 + Math.min(1, f.blink * 1.5) * 1.55; }); m.nodes.lips.scale.y = 1 + f.open * .75; const t = Math.max(.001, Math.min(1, f.open * 1.7 - .2)); m.nodes.tongue.scale.set(t, t, t); m.nodes.tongue.visible = t > .02; } },
  shark: { name: 'Shark', fx: 'bubble', make(m) {
    m.put('skin', ball(9.9, 5, 11.4), [0, 11.2, .8], [-.1, 0, 0]); m.put('belly', ring(8.6, 1.35, PI), [0, 7, -1.2], [PI / 2, 0, 0], [1, 1, 1]);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; m.put('_white', cone(.95, 2.7, 4), [Math.sin(a) * 8.6, 5, Math.cos(a) * 8.6 - 1.2], [PI, a, 0]); }
    m.put('fin', slab(outline('M-34,30 C-30,-10 -6,-46 34,-62 C28,-30 34,4 44,30 C20,38 -14,38 -34,30Z', .1), .8, .5), [0, 18, -2.4], [0, -PI / 2, 0]); each(s => { m.put('_white', ball(1.9), [s * 7.4, 12.6, 6.6]); m.put('_ink', ball(1.05, 1.15, .7), [s * 7.9, 12.6, 8]); m.put('skin', ball(2.3, .7, 1.8), [s * 7.3, 14.5, 6.9], [0, 0, -s * .3]); m.put('_ink', ball(.45, .3, .3), [s * 2, 12.6, 12]); for (let i = 0; i < 3; i++) m.put('_ink', tube([[s * (9.9 - i * .06), 9.6, -1.5 - i * 1.3], [s * 10, 11.4, -1.7 - i * 1.3], [s * (9.4 - i * .06), 13.4, -1.7 - i * 1.3]], .18, .12, 6, 5));
      const n = m.node('side' + s, [s * 9, 1.5, -2.5], 1.2); m.put('fin', slab(outline('M0,-18 C30,-20 58,4 68,40 C44,30 20,26 0,24Z', .085), .5, .3), [0, 0, 0], [0, s > 0 ? .2 : PI - .2, 0], 1, n); });
    m.node('jaw', [0, -.6, -3]); m.put('belly', ring(7.9, 1.6, PI), [0, -7.4, 2.4], [PI / 2, 0, 0], 1, 'jaw'); for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; m.put('_white', cone(.85, 2.2, 4), [Math.sin(a) * 7.9, -5.2, Math.cos(a) * 7.9 + 2.4], [0, a, 0], 1, 'jaw'); }
  }, move(m, f) { m.nodes.jaw.rotation.x = f.open * .42; } },
  octo: { name: 'Octopus hat', fx: 'bubble', make(m) {
    m.put('skin', ball(7.8, 7, 7.4), [0, 16, -1.6]); each(s => { m.put('_white', ball(1.9, 2.1, 1.1), [s * 2.7, 15.4, 5]); m.put('_ink', ball(1, 1.25, .6), [s * 2.6, 15.2, 5.9]); m.put('_white', ball(.36), [s * 2.6 - .4, 15.8, 6.4]); m.put('cheek', ball(1.1, .7, .5), [s * 5, 13.2, 4]); }); m.put('_ink', tube([[-1.3, 12.9, 5.4], [0, 12.2, 5.7], [1.3, 12.9, 5.4]], .22, .22, 8, 6));
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .35, front = Math.cos(a), len = front > .35 ? 4.4 : front > -.2 ? 13.5 : 9, n = m.node('arm' + i, [Math.sin(a) * 6.4, 11.4, Math.cos(a) * 6.4 - 1.4], front > .35 ? 1 : 2.2), o = Math.sin(a), c = Math.cos(a), curl = i % 2 ? 1 : -1, P = [[0, 0, 0], [o * 2.4, -1.4, c * 2.4], [o * 3, -len * .55, c * 3], [o * 3.6 + curl * .6, -len * .9, c * 3], [o * 5 + curl * 1.6, -len, c * 3.6], [o * 5.4 + curl * 1.2, -len + 1.8, c * 3.8]]; m.put('skin', tube(P, 1.6, .5, 24), [0, 0, 0], [0, 0, 0], 1, n);
      const q = new T.CatmullRomCurve3(P.map(p => v3(...p))); for (let j = 2; j < (len > 6 ? 7 : 5); j++) { const p = q.getPointAt(j / 8); m.put('sucker', ball(.5 - j * .03, .5 - j * .03, .35, 10), [p.x, p.y, p.z + 1.35 - j * .12], [0, 0, 0], 1, n); } }
    const h = m.node('hat', [2.6, 22, -1.6], 1.6); m.put('hat', cyl(2.6, 2.8, 3.8), [.5, 2.2, 0], [0, 0, -.22], 1, h); m.put('hat', cyl(4.2, 4.2, .6), [0, .3, 0], [0, 0, -.22], 1, h); m.put('band', cyl(2.92, 2.96, 1), [.2, 1.2, 0], [0, 0, -.22], 1, h);
  }, move(m, f, t) { m.springs.forEach((q, i) => { if (i < 9) q.tz = Math.sin(t * 1.6 + i * 1.9) * .1 * (1 + f.open * 3); }); } },
  royal: { name: 'Royal', fx: 'heart', make(m) {
    const N = 80, P = [], I = [], up = a => 3.2 + 4.2 * Math.pow(Math.abs(Math.cos(a * 3.5)), 1.6); for (let i = 0; i <= N; i++) { const a = i / N * TAU, h = up(a), s = Math.sin(a), c = Math.cos(a), o = 1 + h * .02; P.push(s * 8.3, 0, c * 8.3, s * 8.3 * o, h, c * 8.3 * o, s * 7.7 * o, h, c * 7.7 * o, s * 7.7, 0, c * 7.7); if (i < N) for (let j = 0; j < 4; j++) { const p = i * 4 + j, q = i * 4 + (j + 1) % 4; I.push(p, p + 4, q, q, p + 4, q + 4); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const flat = g.toNonIndexed(); flat.computeVertexNormals(); m.put('gold', flat, [0, 9.4, -1.6], [-.1, 0, 0]); m.put('velvet', dome(7.4, 6.4, 7.4), [0, 9.8, -1.6]);
    m.put('trim', ring(8.4, 1.15), [0, 9.2, -1.6], [PI / 2 - .1, 0, 0]); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, h = up(a); m.put('pearl', ball(.95), [Math.sin(a) * 9.4, 17.4 + Math.cos(a) * .9, Math.cos(a) * 9.4 - 1.8]); } 
    [[0, 1.5], [.9, 1], [-.9, 1]].forEach(([a, r]) => m.put('gem', new T.OctahedronGeometry(r).scale(.85, 1.1, .6), [Math.sin(a) * 8.6, 12 + Math.cos(a) * .4, Math.cos(a) * 8.6 - 1.5], [0, a, 0])); m.put('trim', ball(1.4), [0, 16.6, -1.6]);
    m.node('stache', [0, -2.4, 7.4], 1.3); each(s => m.put('stache', tube([[0, 0, 0], [s * 1.8, .1, .5], [s * 4, -.9, .2], [s * 6.4, -.2, -.8], [s * 7, 1.8, -.9], [s * 5.9, 2.2, -.5]], 1.25, .25), [0, 0, 0], [0, 0, 0], 1, 'stache'));
  }, move(m, f) { const s = m.springs.find(q => q.n === m.nodes.stache); s.tx = -f.open * .5; m.nodes.stache.position.y = -2.4 + f.smile * .5; m.nodes.stache.scale.y = 1 + f.smile * .5; } },
};

/* ---------- toys ---------- */
const smile = (m, y, z, k = 1) => { each(s => { m.put('_ink', ball(.075 * k, .11 * k, .05), [s * .2 * k, y + .1 * k, z]); }); m.put('_ink', tube([[-.13 * k, y - .08 * k, z], [0, y - .16 * k, z + .01], [.13 * k, y - .08 * k, z]], .028 * k, .028 * k, 8, 6)); };
const TOY = {
  star: { name: 'Star', make(m) { m.put('body', slab(starShape(1.05, .55), .22, .16, 4)); smile(m, 0, .27, 1.25); each(s => m.put('cheek', ball(.1, .07, .05), [s * .42, -.02, .25])); } },
  heart: { name: 'Balloon', make(m) { m.put('heart', slab(outline(HEART, .024), .25, .24, 5), [0, .25, 0]); m.put('knot', cone(.12, .16), [0, -.72, 0]); const n = m.node('tail', [0, -.78, 0], .8); m.put('_ink', tube([[0, 0, 0], [.1, -.25, 0], [-.08, -.5, 0], [.06, -.8, 0]], .022, .022, 14, 5), [0, 0, 0], [0, 0, 0], 1, n); m.put('_white', ball(.12, .18, .05), [-.45, .62, .33], [0, 0, .5]); } },
  mic: { name: 'Microphone', make(m) { const r = [0, 0, -.6]; m.put('head', ball(.45), [.42, .62, 0], r); m.put('ring', cyl(.36, .36, .16), [.2, .3, 0], r); m.put('body', cyl(.29, .18, 1.25), [-.2, -.28, 0], r); m.put('ring', cyl(.2, .2, .1), [-.55, -.8, 0], r); m.put('_ink', ball(.06, .1, .04), [-.02, -.02, .27], r); m.put('_ink', ring(.45, .025, TAU, 30), [.42, .62, 0], [PI / 2, .6, 0]); m.put('_ink', ring(.45, .025, TAU, 30), [.42, .62, 0], [0, 0, 0]); } },
  donut: { name: 'Donut', make(m) { m.put('dough', ring(.62, .36)); m.put('icing', ring(.62, .335), [0, 0, .13], [0, 0, 0], [1.04, 1.04, 1.02]); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .62 + ((i * 7) % 5 - 2) * .07; m.put(i % 2 ? 'sprinkle' : 'candy', tube([[-.07, 0, 0], [0, 0, 0], [.07, 0, 0]], .036, .036, 4, 6), [Math.cos(a) * r, Math.sin(a) * r, .46 - Math.abs(r - .62) * .5], [0, 0, a * 1.7]); } } },
  ice: { name: 'Ice cream', make(m) { m.put('cone', cone(.42, 1.15, 22), [0, -.5, 0], [PI, 0, 0]); [-.28, -.5, -.7].forEach(y => m.put('_ink', ring(.42 * (1.075 + y) / 1.15 + .012, .014, TAU, 26), [0, y, 0], [PI / 2 + .2, 0, 0])); m.put('mint', ball(.46, .4, .46), [0, .12, 0]); m.put('berry', ball(.4, .36, .4), [.03, .52, 0]); m.put('cream', ball(.32, .3, .32), [-.02, .85, 0]); m.put('cherry', ball(.13), [.02, 1.18, 0]); smile(m, .1, .45, .9); } },
  duck: { name: 'Duck', make(m) { m.put('body', ball(.72, .5, .56), [0, -.35, -.05]); m.put('body', cone(.24, .5), [0, -.02, -.62], [-.9, 0, 0]); m.put('head', ball(.42), [0, .38, .22]); m.put('beak', ball(.2, .09, .22), [0, .3, .66]); each(s => { m.put('_ink', ball(.055, .08, .04), [s * .17, .48, .6]); m.put('wing', ball(.12, .26, .36), [s * .68, -.28, -.08], [.3, 0, s * -.25]); }); } },
  rocket: { name: 'Rocket', make(m) { m.put('body', lathe([[.26, -.6], [.4, -.3], [.44, .05], [.36, .4], [.27, .6]])); m.put('nose', lathe([[.285, .56], [.2, .78], [.09, .98], [.01, 1.08]])); m.put('ring', ring(.17, .055), [0, .12, .43], [-.08, 0, 0]); m.put('glass', ball(.16, .16, .06), [0, .12, .43]); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; m.put('fin', slab(outline('M0,-20 C22,-10 38,16 38,46 C22,34 10,30 0,30Z', .012), .05, .04), [Math.sin(a) * .34, -.38, Math.cos(a) * .34], [0, a - PI / 2, 0]); } const n = m.node('fire', [0, -.62, 0]); m.put('flame', drop(.24, .7).rotateX(PI), [0, -.2, 0], [0, 0, 0], 1, n); }, move(m, t) { m.nodes.fire.scale.y = 1 + Math.sin(t * 22) * .22; } },
  planet: { name: 'Planet', make(m) { m.put('planet', ball(.62)); m.put('ring', ring(.95, .1, TAU, 50), [0, 0, 0], [1.25, .22, 0], [1, 1, .5]); [[.3, .3, .47, .13], [-.3, .02, .54, .1], [.12, -.32, .52, .14]].forEach(([x, y, z, r]) => m.put('spot', ball(r, r, r * .5), [x, y, z], [-y, x, 0])); const n = m.node('moon'); m.put('moon', ball(.15), [.98, .52, 0], [0, 0, 0], 1, n); }, move(m, t) { m.nodes.moon.rotation.y = t * 1.4; } },
  ufo: { name: 'Saucer', make(m) { m.put('saucer', lathe([[.01, -.3], [.4, -.26], [.95, -.04], [1, .04], [.55, .2], [.01, .24]])); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; m.put('light', ball(.085), [Math.sin(a) * .8, .13, Math.cos(a) * .8]); } m.put('alien', ball(.36, .42, .34), [0, .5, 0]); each(s => { m.put('_ink', ball(.09, .13, .05), [s * .15, .54, .32], [0, 0, s * .4]); const n = m.node('a' + s, [s * .14, .86, 0], .7); m.put('_ink', tube([[0, 0, 0], [s * .06, .14, 0], [s * .1, .26, 0]], .02, .02, 6, 5), [0, 0, 0], [0, 0, 0], 1, n); m.put('light', ball(.07), [s * .11, .32, 0], [0, 0, 0], 1, n); }); } },
  pup: { name: 'Balloon pup', make(m) { const B = (k, x, y, a, b, r = 0, z = 0) => m.put(k, ball(a, b, a), [x, y, z], [0, 0, r]); B('body', .08, -.08, .21, .4, PI / 2); each(s => { m.put('leg', ball(.17, .34, .17), [.42, -.52, s * .17], [0, 0, .1]); m.put('leg', ball(.17, .34, .17), [-.36, -.52, s * .17], [0, 0, -.1]); m.put('ear', ball(.13, .3, .13), [-.42, .72, s * .18], [s * .3, 0, -.3]); }); B('neck', -.38, .24, .15, .26, .1); B('head', -.66, .48, .19, .34, PI / 2 + .12); m.put('nose', ball(.08), [-1.02, .52, 0]); const n = m.node('tail', [.5, .02, 0], 1.2); m.put('tail', ball(.09, .34, .09), [.12, .3, 0], [0, 0, -.35], 1, n); } },
  dino: { name: 'Dino', make(m) { m.put('body', ball(.46, .56, .44), [0, -.3, 0]); m.put('belly', ball(.32, .42, .2), [0, -.32, .3]); m.put('head', ball(.42, .36, .42), [0, .5, .1]); m.put('head', ball(.32, .2, .26), [0, .38, .42]); smile(m, .5, .56, .9); each(s => { m.put('leg', ball(.18, .24, .24), [s * .28, -.8, .1]); m.put('body', ball(.09, .2, .09), [s * .46, -.12, .24], [-.5, 0, s * .6]); }); m.put('body', tube([[0, -.5, -.3], [0, -.62, -.66], [.1, -.5, -.98]], .27, .05, 12)); [[.92, -.02, 0], [.72, -.3, -.7], [.28, -.44, -1.1], [-.1, -.5, -1.4]].forEach(([y, z, r]) => m.put('spike', cone(.13, .28, 10), [0, y, z], [r, 0, 0])); } },
  cake: { name: 'Cupcake', make(m) { const w = new T.CylinderGeometry(.56, .4, .62, 44, 1), p = w.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .1) { const k = 1 + .05 * Math.sign(Math.sin(Math.atan2(z, x) * 11)); p.setX(i, x * k); p.setZ(i, z * k); } } w.computeVertexNormals(); m.put('paper', w, [0, -.6, 0]); m.put('cream', ring(.36, .27), [0, -.2, 0], [PI / 2, 0, 0]); m.put('cream', ring(.24, .22), [0, .1, 0], [PI / 2, 0, 0]); m.put('cream', drop(.26, .7), [0, .42, 0]); m.put('cherry', ball(.17), [0, .84, 0]); m.put('_ink', tube([[0, .98, 0], [.05, 1.1, 0], [.14, 1.18, 0]], .02, .02, 6, 5)); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = i % 3 ? .58 : .42; m.put(i % 2 ? 'sprinkle' : 'candy', ball(.05), [Math.sin(a) * r, i % 3 ? -.06 : .2, Math.cos(a) * r]); } } },
};

/* ---------- letters: the shape of a glyph is traced from a drawing of it ---------- */
const glyphs = new Map();
function trace(l) {
  if (glyphs.has(l)) return glyphs.get(l); const n = 150, cv = Object.assign(document.createElement('canvas'), { width: n, height: n }), c = cv.getContext('2d', { willReadFrequently: true }); c.font = '108px "Bagel Fat One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, n / 2, n / 2 + 4);
  const d = c.getImageData(0, 0, n, n).data, A = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : d[(y * n + x) * 4 + 3] / 255, next = new Map(), key = p => p[0].toFixed(3) + ',' + p[1].toFixed(3), mid = (x0, y0, x1, y1) => { const a = A(x0, y0), b = A(x1, y1), t = (.5 - a) / (b - a || 1); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; };
  for (let y = -1; y < n; y++) for (let x = -1; x < n; x++) {                      // marching squares, ink on the left
    const a = A(x, y) > .5, b = A(x + 1, y) > .5, e = A(x + 1, y + 1) > .5, f = A(x, y + 1) > .5, k = a | b << 1 | e << 2 | f << 3; if (!k || k === 15) continue; const t = () => mid(x, y, x + 1, y), r = () => mid(x + 1, y, x + 1, y + 1), o = () => mid(x, y + 1, x + 1, y + 1), s = () => mid(x, y, x, y + 1);
    for (const [p, q] of { 1: [[s, t]], 2: [[t, r]], 3: [[s, r]], 4: [[r, o]], 5: [[s, t], [r, o]], 6: [[t, o]], 7: [[s, o]], 8: [[o, s]], 9: [[o, t]], 10: [[t, r], [o, s]], 11: [[o, r]], 12: [[r, s]], 13: [[r, t]], 14: [[t, s]] }[k]) { const u = p(), v = q(); next.set(key(u), [u, v]); }
  }
  const loops = []; while (next.size) { const loop = []; let k = next.keys().next().value; while (next.has(k)) { const [u, v] = next.get(k); next.delete(k); loop.push(u); k = key(v); } if (loop.length > 8) loops.push(loop); }
  const thin = pts => { const keep = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 14); for (; j > i + 1; j--) { const [x0, y0] = pts[i], [x1, y1] = pts[j], L = Math.hypot(x1 - x0, y1 - y0) || 1; let ok = true; for (let k = i + 1; k < j && ok; k++) ok = Math.abs((pts[k][0] - x0) * (y1 - y0) - (pts[k][1] - y0) * (x1 - x0)) / L < .22; if (ok) break; } keep.push(pts[j]); i = j; } const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 2, out = keep.filter((p, i) => !i || far(p, keep[i - 1])); while (out.length > 4 && !far(out[out.length - 1], out[0])) out.pop(); return out; };
  const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2, S = .0125, done = loops.map(p => ({ a: area(p), p: thin(p).map(([x, y]) => [(x - n / 2) * S, (n / 2 - y) * S]) })), big = Math.sign(done.reduce((m, q) => Math.abs(q.a) > Math.abs(m) ? q.a : m, 0));
  const shapes = done.filter(q => Math.sign(q.a) === big).map(q => ({ s: points(q.p), p: q.p })), within = ([x, y], p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  for (const q of done) if (Math.sign(q.a) !== big) shapes.find(s => within(q.p[0], s.p))?.s.holes.push(points(q.p)); const w = done.length ? Math.max(...done.flatMap(q => q.p.map(v => v[0]))) - Math.min(...done.flatMap(q => q.p.map(v => v[0]))) : .5, out = { shapes: shapes.map(s => s.s), w }; glyphs.set(l, out); return out;
}
export const fontReady = () => glyphs.clear();

export const MASKS = Object.entries(MASK).map(([id, o]) => ({ id, name: o.name, fx: o.fx })), TOYS = Object.entries(TOY).map(([id, o]) => ({ id, name: o.name }));
export function mask(id, paint) { const m = new Model(.42, paint); MASK[id].make(m); m.done(); m.id = id; m.move = (f, t) => MASK[id].move(m, f, t); return m; }
export function toy(id, paint) { const m = new Model(2.4, paint); TOY[id].make(m); m.done(); m.id = id; m.move = t => TOY[id].move?.(m, t); return m; }
export function letter(l, paint) { const m = new Model(2.4, paint), g = trace(l); for (const s of g.shapes) m.put('letter', slab(s, .46, 0)); m.done(); m.id = 'letter'; m.w = g.w; m.move = () => {}; return m; }
export function head() { const m = new Model(.42); m.put('_white', ball(7.3, 10.2, 7.6), [0, 1.2, -1.6]); each(s => { m.put('_ink', ball(.7, 1.1, .4), [s * 3.1, 2.4, 5.4]); m.put('_white', ball(1.2, 1.8, 1), [s * 7.4, 1, -1.8]); }); m.put('_ink', tube([[-1.7, -4.3, 5.1], [0, -5.1, 5.1], [1.7, -4.3, 5.1]], .28, .28, 8, 6)); return m.done(); }

/* ---------- little things that fly: made once, shown many times ---------- */
export const SHARDS = {
  fire: () => drop(.8, 2.4), spark: () => slab(outline('M0,-34 Q5,-5 34,0 Q5,5 0,34 Q-5,5 -34,0 Q-5,-5 0,-34Z', .034), .15, .08), bolt: () => slab(hole(points(Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3), Math.sin(i * PI / 3)])), points(Array.from({ length: 12 }, (_, i) => [Math.cos(i * PI / 6) * .45, Math.sin(i * PI / 6) * .45]))), .4, .1), rainbow: () => ball(1.15, 1.15, 1.15, 12), heart: () => slab(outline(HEART, .028), .3, .16), star: () => slab(starShape(1.1), .3, .14), slime: () => drop(.8, 1.9), bubble: () => ball(1, 1, 1, 16),
  note: () => { const a = prepare(ball(.55, .42, .3, 14).translate(-.3, -.9, 0)), b = prepare(new T.BoxGeometry(.2, 2, .2).translate(.18, .1, 0)), c = prepare(new T.BoxGeometry(.75, .35, .2).translate(.5, 1, 0)); const o = new T.BufferGeometry(); for (const n of ['position', 'normal', 'sn']) { const d = new Float32Array([a, b, c].reduce((s, g) => s + g.attributes[n].array.length, 0)); let i = 0; for (const g of [a, b, c]) { d.set(g.attributes[n].array, i); i += g.attributes[n].array.length; } o.setAttribute(n, new T.BufferAttribute(d, 3)); } return o; },
};
export class Shower {                                              // up to n of one kind
  constructor(kind, n = 70) {
    const made = SHARDS[kind](), g = made.attributes.sn ? made : prepare(made), m = skin('x', .5); m.defines = { TINTED: '' }; g.setAttribute('rest', g.attributes.position); this.n = n; this.list = []; this.tint = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); g.setAttribute('tint', this.tint);
    m.uniforms.uGlow.value = kind === 'fire' || kind === 'spark' ? .8 : .2; this.a = new T.InstancedMesh(g, m, n); this.b = new T.InstancedMesh(g, rim(m.uniforms.uB), n); this.b.instanceMatrix = this.a.instanceMatrix; this.a.frustumCulled = this.b.frustumCulled = false; this.a.count = this.b.count = 0; this.kind = kind;
  }
  add(o) { if (this.list.length >= this.n) this.list.shift(); this.list.push({ t: 0, spin: (Math.random() - .5) * 5, turn: Math.random() * TAU, size: 1, life: 1.4, fall: 0, ...o, c: rgb(o.c) }); }
  tick(s) {
    this.list = this.list.filter(q => (q.t += s) < q.life); this.list.forEach((q, i) => {
      q.v.y -= q.fall * s; q.v.multiplyScalar(Math.exp(-s * (q.drag || .6))); q.p.addScaledVector(q.v, s); q.turn += q.spin * s; const k = q.t / q.life, z = q.size * Math.min(1, k * 8) * (k > .7 ? (1 - k) / .3 : 1) * (1 + (q.swell || 0) * k);
      const up = this.kind === 'fire' || this.kind === 'slime' ? Math.atan2(-q.v.x, q.v.y) : q.turn; quat.setFromEuler(euler.set(0, this.kind === 'fire' || this.kind === 'slime' ? 0 : q.turn * .6, up)); mat.compose(q.p, quat, v3(z, z, z)); this.a.setMatrixAt(i, mat); this.tint.setXYZ(i, q.c.x, q.c.y, q.c.z);
    }); this.a.count = this.b.count = this.list.length; this.a.instanceMatrix.needsUpdate = this.tint.needsUpdate = true;
  }
}
