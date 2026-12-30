/* Paint on whoever stands there. Each of the two nearest people has two sheets of paint wrapped round them: one round the head, that turns with the face, and one round the chest, that goes with the shoulders.
   A sheet is an Easel of its own. Whether a finger paints her or the scene is decided by where head and chest are, never by the outline: her own arm is part of that. What of the paint is seen is decided by what
   the camera shows there: paint on a face lies on face and hair, so a hand before it stays clean. The bucket dyes hair, face, skin or clothes as a whole. (Owner: self) */
import * as T from './vendor/three.module.min.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, v3 = (x, y, z) => new T.Vector3(x, y, z), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const HUES = ['#e2473b', '#f08a2c', '#f5cb3a', '#58b058', '#2fa7a4', '#3f7fd6', '#7a55c7', '#e268a8'];
/* C, R: middle and radii of the egg a sheet is wrapped round, in cm of the face model (its origin sits inside the head, between the cheeks) and of the chest (origin between the shoulder joints, 32 apart).
   The egg of the head was fitted to the face model: painted spots miss the skin by 4 mm on average when the head turns by 25 degrees. unit: dots of the sheet in a cm. */
export const SHEETS = { head: { C: v3(0, 0, -11), R: v3(10.5, 14.5, 17), w: 800, h: 1008, unit: 18 }, body: { C: v3(0, -20, 0), R: v3(24, 34, 11), w: 768, h: 984, unit: 12 } }, ZONES = ['head', 'body'], KINDS = ['hair', 'skin', 'face', 'clothes', 'other'];
const EDGE = .95, OVER = .8, RUB = 8, STEPS = 30, KEEP = 1200;
export const WRAP = { edge: EDGE, over: OVER, asin: Math.asin(EDGE) };
export const GLSL = `uniform sampler2D uKinds,uPaint0,uPaint1,uPaint2,uPaint3,uRub;uniform mat4 uTo[4];uniform vec4 uThen[4],uWho[2],uTint[10],uArm[4],uTip[2];uniform float uTone[10],uArmR,uArmOf,uSkin,uLate,uFade[4];uniform vec3 uRay,uHues[8];uniform sampler2D uHands;uniform float uHandsOn;
const vec2 SH=vec2(${SHEETS.head.unit / SHEETS.head.w},${SHEETS.head.unit / SHEETS.head.h}),SB=vec2(${SHEETS.body.unit / SHEETS.body.w},${SHEETS.body.unit / SHEETS.body.h}),RH=vec2(${SHEETS.head.R.x.toFixed(1)},${SHEETS.head.R.y.toFixed(1)}),RB=vec2(${SHEETS.body.R.x.toFixed(1)},${SHEETS.body.R.y.toFixed(1)});
/* where a line of sight meets the egg: xy in cm on its sheet, z how far from the middle of the egg, 1 at its rim. Past the rim it goes on round the back. */
vec3 wrap(mat4 A,vec3 d,vec2 R){vec3 p=A[3].xyz,q=mat3(A)*d;float n=dot(q,q);vec3 c=p-q*(dot(p,q)/n);float r=length(c),a=min(2.6,r<${EDGE}?asin(r):${Math.asin(EDGE).toFixed(4)}+${OVER}*(r-${EDGE}));
  vec3 s=c/max(r,1e-4)*sin(a)-q/sqrt(n)*cos(a);float l=length(s.xy);return vec3(s.xy*R*(l>1e-4?acos(clamp(s.z,-1.,1.))/l:1.),r);}
/* Paint covers the grey that is under it; only what is really dark, such as an eye or a fold, still shows through. */
vec3 dye(vec3 pig,float s){return s<1.?pig*mix(.16,1.,smoothstep(.1,.6,s)):mix(pig,vec3(1.),min(.4,(s-1.)*.3));}
float within(vec2 r){vec2 q=abs(r-.5);return 1.-smoothstep(.485,.498,max(q.x,q.y));}      // past its rim a sheet has nothing
vec3 pigment(vec4 t,float at){if(t.r>=0.)return t.rgb;at=mod(at,8.);int i=int(at);return mix(uHues[i],uHues[(i+1)%8],fract(at));}
float limb(vec2 p,vec4 l){vec2 a=p-l.xy,b=l.zw-l.xy;return length(a-b*clamp(dot(a,b)/max(dot(b,b),1.),0.,1.));}
/* Which of the two people a place belongs to, and where it lies on their two sheets. at: css pixels */
struct Spot{int o;vec3 h,b;vec2 rh,rb;};
Spot spotAt(vec2 at){Spot s;vec2 far=vec2(1e6);for(int i=0;i<2;i++)if(uWho[i].x>-1e4){vec4 w=uWho[i];far[i]=abs(at.x-mix(w.x,w.z,clamp((at.y-w.y)/(w.w*22.),0.,1.)))/w.w;}
  s.o=far.y<far.x?1:0;vec3 d=vec3((at.x-uRay.x)*uRay.z,(uRay.y-at.y)*uRay.z,-1.);s.h=wrap(uTo[s.o*2],d,RH);s.b=wrap(uTo[s.o*2+1],d,RB);s.rh=.5+vec2(s.h.x,-s.h.y)*SH;s.rb=.5+vec2(s.b.x,-s.b.y)*SB;return s;}
/* Shares of hair, skin, face and clothes, and of anything else, out of what the network said about a place. */
void shares(inout vec4 k,out float oth,Spot q){float all=dot(k,vec4(1.));oth=min(min(k.x,k.y),min(k.z,k.w));k-=oth;oth*=4.;
  if(all<.12){k=length(vec2(q.h.x/7.,(q.h.y+1.)/9.))<1.?vec4(0.,0.,1.,0.):q.h.z<.95?vec4(1.,0.,0.,0.):q.b.y>17.&&abs(q.b.x)<7.?vec4(0.,1.,0.,0.):vec4(0.,0.,0.,1.);oth=0.;all=1.;}      // nothing known: go by the shape of a person
  k=smoothstep(.2,.8,k/all);oth=smoothstep(.2,.8,oth/all);all=max(dot(k,vec4(1.))+oth,.01);k/=all;oth/=all;}
/* Dye and paint on her. c: her colour so far; l: brightness of the camera picture there; front: 0 where a hand is; onH, onB: how much of the paint of the two sheets lies here */
vec3 coat(Spot q,vec4 k,float oth,vec3 c,float l,float drawn,float front,float onH,float onB){int o=q.o;vec3 h=q.h,b=q.b;
  float ref=k.x*uTone[o*5]+k.y*uTone[o*5+1]+k.z*uTone[o*5+2]+k.w*uTone[o*5+3]+oth*uTone[o*5+4],s=drawn>.5?1.:(l+.07)/(ref+.07);vec3 base=drawn>.5?mix(vec3(1.),c,.3):vec3(1.);
  vec4 rub=texture2D(uRub,q.rh),rub2=texture2D(uRub,q.rb);float keepH=1.-smoothstep(.35,.65,o>0?rub.b:rub.r),keepB=1.-smoothstep(.35,.65,o>0?rub2.a:rub2.g);
  vec4 w=vec4(k.x*front,k.y,k.z*front,k.w);vec3 z=vec3(0.);float sum=0.;for(int i=0;i<5;i++){vec4 t=uTint[o*5+i];bool top=i==0||i==2||i==4;float a=(i<4?w[i]:oth)*t.a*(i==0?(h.z<1.1?keepH:keepB):top?keepH:keepB);if(a>.003){z+=pigment(t,top?(h.x*.5+h.y)*.22:(b.x*.4+b.y)*.14)*a;sum+=a;}}
  if(sum>.003)c=mix(c,dye(z/sum,s)*base,min(1.,sum));
  vec4 pb=o>0?texture2D(uPaint3,q.rb):texture2D(uPaint1,q.rb),ph=o>0?texture2D(uPaint2,q.rh):texture2D(uPaint0,q.rh);
  if(pb.a*onB>.004)c=mix(c,dye(pb.rgb/pb.a,s)*base,min(1.,pb.a*1.04)*onB);
  if(ph.a*onH>.004)c=mix(c,dye(ph.rgb/ph.a,s)*base,min(1.,ph.a*1.04)*onH);
  return c;}
/* The paint on what the camera shows now. u: place in the camera picture */
vec3 painted(Spot sp,vec2 at,vec2 u,vec3 c,float l,float drawn){
  int o=sp.o,H=o*2,B=H+1;vec3 h=sp.h,b=sp.b;vec2 rh=sp.rh,rb=sp.rb;
  vec4 k=texture2D(uKinds,u),q=h.z<1.05?uThen[H]:uThen[B];
  if(uLate>.5)for(int i=0;i<4;i++){vec4 w=uWho[o];vec2 a=vec2(mix(at.x,mix(w.x,w.z,clamp((at.y-w.y)/(w.w*22.),0.,1.)),float(i)*.12),at.y),e=vec2(q.x*a.x-q.y*a.y,q.y*a.x+q.x*a.y)+q.zw;k=texture2D(uKinds,vec2(1.-(e.x-uCrop.x)/uCrop.z,(e.y-uCrop.y)/uCrop.w));if(dot(k,vec4(1.))>.5)break;}      // nobody was there then: what is a little further in goes on to here
  float oth;shares(k,oth,sp);
  float hnd=uHandsOn*smoothstep(.3,.7,texture2D(uHands,u).r),front=1.-hnd,mine=clamp(k.x+k.z+max(oth*(1.-smoothstep(1.,1.2,h.z)),k.y*uHandsOn*(1.-smoothstep(.92,1.02,h.z))),0.,1.)*(1.-smoothstep(1.3,1.55,h.z));      // near her hand the face is often taken for skin of the hand: where the hand is not, it is still her face
  float tip=0.;for(int i=0;i<2;i++)if(uTip[i].z>0.)tip=max(tip,1.-smoothstep(.55,1.,distance(at,uTip[i].xy)/uTip[i].z));      // round the brush itself wet paint shows on her finger too
  float arm=1.,hand=1.;if(float(o)==uArmOf)for(int i=0;i<4;i++)if(uArm[i].x>-1e4){float a=smoothstep(.8,1.15,limb(at,uArm[i])/uArmR);if(i<2)arm=min(arm,a);else hand=min(hand,a);}      // a sleeve before the chest, and hands before the neck
  float nape=smoothstep(12.,17.,b.y)*(1.-smoothstep(8.,11.,abs(b.x)))*hand,onB=clamp(k.w*arm+k.x+k.y*nape,0.,1.)*(1.-hnd)*uFade[B],onH=mine*(1.-hnd)*uFade[H];onB=max(onB,tip*uFade[B])*within(rb);onH=max(onH,tip*uFade[H])*within(rh);
  return coat(sp,k,oth,c,l,drawn,front,onH,onB);}`;

/* A place, a direction and a size that are seen again and again with some shaking: calm at rest, at once when it really moves. */
class Anchor {
  constructor() { this.p = v3(0, 0, -50); this.q = new T.Quaternion(); this.k = 1; this.v = v3(0, 0, 0); this.t = this.sure = -1e9; this.to = new T.Matrix4(); this.from = new T.Matrix4(); this.past = []; }
  see(p, q, k, t, calm, led, shy) {                               // calm: how slowly turning and growing are believed; led: something else moves it already, this only corrects; shy: a hand is near, so glide
    if (t - this.t > KEEP) { this.p.copy(p); this.q.copy(q); this.k = k; } else if (shy) { const g = 1 - Math.exp((this.t - t) / 150); this.p.lerp(p, g); this.q.slerp(q, g * .8); this.k = lerp(this.k, k, g * .6); } else { const e = this.p.distanceTo(p); this.p.lerp(p, led ? clamp(.2 + e * .2, 0, 1) : clamp(.35 + e * 1.3, 0, 1)); const a = this.q.angleTo(q) * 180 / Math.PI; this.q.slerp(q, clamp(.3 + a / 8, 0, 1) * calm); this.k = lerp(this.k, k, clamp(.25 + Math.abs(k / this.k - 1) * 10, 0, 1) * calm); }
    this.t = this.sure = t; this.odd = null;
  }
  /* With a hand before her, the networks still find a face, but beside the real one and of another size, for one look or for ten. A jump is only believed when it goes on from there; how far she can have moved depends on how long ago the last look was. */
  sane(p, q, k, t) {
    const far = (b, s) => p.distanceTo(b.p) > (1.5 + 14 * s) * b.k || Math.abs(k / b.k - 1) > .07 + .05 * s || q.angleTo(b.q) > .3 + s; if (t - this.t > KEEP || !far(this, Math.min(1, (t - this.sure) / 1000))) return true;
    const o = this.odd, now = { p: p.clone(), q: q.clone(), k, t, last: t }; if (!o || t - o.last > 700 || far(o, (t - o.last) / 1000)) { this.odd = now; return false; } this.odd = { ...now, t: o.t }; return t - o.t > 450;
  }
  set(S, t) { this.from.compose(this.p, this.q, v3(this.k, this.k, this.k)).multiply(new T.Matrix4().compose(S.C, new T.Quaternion(), S.R)); this.to.copy(this.from).invert(); const x = v3(1, 0, 0).applyQuaternion(this.q); this.past.push({ t, from: this.from.clone(), mid: v3(0, S.C.y ? 0 : 1.5, S.C.y ? 0 : -3).multiplyScalar(this.k).applyQuaternion(this.q).add(this.p), k: this.k, roll: Math.atan2(x.y, x.x) }); if (this.past.length > 60) this.past.shift(); }
  at(t) { let b = null; for (const q of this.past) if (!b || Math.abs(q.t - t) < Math.abs(b.t - t)) b = q; return b; }
}

export class Skin {
  constructor(stage) {
    this.stage = stage; this.log = []; this.strokes = []; this.late = false; this.odd = false; this.gw = Math.ceil(Math.max(SHEETS.head.w, SHEETS.body.w) / RUB); this.gh = Math.ceil(Math.max(SHEETS.head.h, SHEETS.body.h) / RUB); this.rub = new Uint8Array(this.gw * this.gh * 4);
    this.who = [0, 1].map(i => ({ i, head: new Anchor(), body: new Anchor(), easel: {}, tint: {}, tone: [.25, .55, .55, .4, .4], shade: [[.25, .25, .25], null, [.8, .62, .5], [.5, .5, .5], [.5, .5, .5]].map(c => c || [.8, .62, .5]), mem: {}, below: v3(0, -20, 0), wide: .88, posed: -1e9, known: [0, 0], faced: -1e9, covered: -1e9, nigh: -1e9, since: 9, veil: 0, held: 0, still: false, lost: false, calm: 9 })); this.sheets = this.who.flatMap(p => [p.head, p.body]);
  }
  /* what the shader needs; made together with the material of the child */
  uniforms() {
    const blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true; const f = [0, 1, 2, 3], rub = new T.DataTexture(this.rub, this.gw, this.gh); rub.minFilter = rub.magFilter = T.LinearFilter; rub.needsUpdate = true;
    const pad = this.pad = Object.assign(document.createElement('canvas'), { width: 256, height: 144 }); this.palm = new T.CanvasTexture(pad); this.palm.flipY = false; this.palm.generateMipmaps = false; this.palm.minFilter = this.palm.magFilter = T.LinearFilter;
    this.kinds = new T.DataTexture(new Uint8Array(4), 1, 1); this.kinds.minFilter = this.kinds.magFilter = T.LinearFilter; this.kinds.needsUpdate = true;
    return this.u = { uKinds: { value: this.kinds }, ...Object.fromEntries(f.map(i => ['uPaint' + i, { value: blank }])), uRub: { value: rub }, uHands: { value: this.palm }, uHandsOn: { value: 0 }, uTo: { value: f.map(() => new T.Matrix4()) }, uThen: { value: f.map(() => new T.Vector4(1, 0, 0, 0)) }, uWho: { value: [new T.Vector4(), new T.Vector4()] }, uTint: { value: Array.from({ length: 10 }, () => new T.Vector4()) },
      uTone: { value: Array(10).fill(.4) }, uArm: { value: f.map(() => new T.Vector4(-1e5, 0, 0, 0)) }, uArmR: { value: 1 }, uArmOf: { value: 0 }, uTip: { value: [new T.Vector4(), new T.Vector4()] }, uSkin: { value: 0 }, uLate: { value: 0 }, uFade: { value: [0, 0, 0, 0] }, uRay: { value: new T.Vector3(640, 360, .001) }, uHues: { value: HUES.map(h => v3(...rgb(h))) } };
  }
  /* ---- where she is ---- */
  /* faces: matrices of the faces in this very picture, in the space of the stage; x: { t, kinds, body, tiny } as the mirror sends them */
  see(faces, x) {
    this.before = this.t; this.wall = performance.now(); const t = this.t = x.t ?? this.wall, live = p => t - p.head.t < KEEP, used = new Set(), m4 = new T.Matrix4(), list = faces.slice(0, 2).map(f => { const p = v3(0, 0, 0), q = new T.Quaternion(), k = v3(1, 1, 1); m4.fromArray(f.m).decompose(p, q, k); return { p, q, k: (k.x + k.y + k.z) / 3 }; }).filter((f, i, all) => !all.slice(0, i).some(g => g.p.distanceTo(f.p) < 9 * g.k));      // one face reported twice
    this.hand = null; for (const q of this.shown || []) if (Math.abs(q.t - t) < 600 && !(Math.abs(this.hand?.t - t) <= Math.abs(q.t - t))) this.hand = q; const still = (p, f) => p.faced > 0 && t - p.faced < 6000 && f.p.distanceTo(p.head.p) < 12 ? 1 : 0;      // still: whoever was at that place a moment ago is there again
    const free = [...list]; const here = this.who.filter(live); for (const p of here) { const f = free.sort((a, b) => a.p.distanceTo(p.head.p) - b.p.distanceTo(p.head.p))[0]; if (f && (f.p.distanceTo(p.head.p) < 16 || here.length === 1 && list.length === 1 && !this.near(p))) { free.shift(); used.add(p); this.face(p, f, t); } }
    if (free.length && here.length) { const e = this.extra ||= { n: 0, t }; if (++e.n < 3 || t - e.t < 600) free.length = 0; } else this.extra = null;      // a second child is believed after a moment, a ghost never lasts so long
    for (const f of free) { const p = this.who.filter(p => !used.has(p) && !live(p)).sort((a, b) => still(b, f) - still(a, f) || this.owns(b) - this.owns(a) || a.head.p.distanceTo(f.p) - b.head.p.distanceTo(f.p) + (a.faced < 0) * 30 - (b.faced < 0) * 30 || a.i - b.i)[0]; if (p) { used.add(p); if (t - p.head.t > KEEP && p.head.t < this.before) { p.known = [0, 0]; p.since = 9; p.covered = -1e9; p.still = p.lost = false; p.shape = null; }      // somebody else may sit there now: nothing of the first face must show in the second
      p.head.t = -1e9; if (t - p.body.t > KEEP) p.body.t = -1e9; this.face(p, f, t); } }
    if (x.body !== undefined) this.pose(x.body, t, used);
    for (const p of this.who) if (!used.has(p) && p.known[0] > (this.late ? 0 : 2) && this.hidden(p) && t - p.faced < 5000 && t - p.head.t < 5000) p.head.t = t;      // a hand hides the face from the network as well: the head is still there
    for (const p of this.who) { if (live(p)) p.head.set(SHEETS.head, t); if (t - p.posed > 600 && live(p)) { const h = p.head; p.body.see(v3(p.below.x, p.below.y, 0).multiplyScalar(h.k).add(h.p).setZ(-50), new T.Quaternion(), h.k * p.wide, t, .3); } if (t - p.body.t < KEEP) p.body.set(SHEETS.body, t); }
    if (x.kinds) { const k = x.kinds, q = this.kinds; if (q.image.width !== k.w || q.image.height !== k.h) q.dispose(); q.image = { data: k.d, width: k.w, height: k.h }; q.needsUpdate = true; if (!this.seen) for (const p of this.who) p.known = [0, 0]; this.seen = k; this.late = k.t !== undefined && k.t !== t; this.seenAt = k.t ?? t; this.judge(k); if (!(t - this.learnt < 100)) { this.learnt = t; this.remember(k); } }
    else if (this.seen) this.late = true; this.slow = !!x.late; if (x.sent) this.sent = t;
    if (x.kinds?.tiny) this.tones(x.kinds.tiny); this.palms(t);
  }
  /* Where the hand tracker sees her hands: l holds lists of 21 points in the camera picture. The parts network takes a hand that is close to the camera, and the arm behind it, for hair or face now and then. */
  hands(l, t) { const a = this.shown ||= []; a.push({ l, t }); while (a.length > 90 || a.length > 1 && t - a[0].t > 4000) a.shift(); }
  palms(t) {
    this.fresh = true; if (!this.u || !this.shown?.length) return; let b = null; for (const q of this.shown) if (!b || Math.abs(q.t - t) < Math.abs(b.t - t)) b = q; const c = this.pad.getContext('2d'), W = this.pad.width, H = this.pad.height, on = Math.abs(b.t - t) < 260; const i = this.shown.indexOf(b); /* no look at the hands at that very moment, and one before the face a little earlier or later */ this.unsure = !on && t - b.t < 4000 && [i - 1, i, i + 1].some(n => this.shown[n] && this.who.some(p => t - p.head.t < KEEP && this.reach(p, this.shown[n].l) < 1.3));
    if (!on && t - this.laid < 600 && this.who.some(p => this.hidden(p) && t - p.head.t < KEEP)) { this.cover({ l: [] }, t); return; }      // the tracker lost a hand before her face: most likely it is still there
    if (on) this.laid = t; if (on || t - b.t > 1500) this.cover(on ? b : { l: [] }, t); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); this.u.uHandsOn.value = on ? 1 : 0; this.palm.needsUpdate = true; if (!on) return;
    c.lineCap = c.lineJoin = 'round'; for (const wide of [1, 0]) for (const h of b.l) {      // red: the hand; green: a good deal round it, for its white border and whatever the points miss
      c.globalCompositeOperation = 'lighter'; c.fillStyle = c.strokeStyle = wide ? '#0f0' : '#f00';
      const p = h.map(q => [q[0] * W, q[1] * H]), far = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]), s = Math.max(far(0, 9), far(0, 5), far(5, 17) * 1.25), line = l => { c.beginPath(); l.forEach((i, n) => n ? c.lineTo(...p[i]) : c.moveTo(...p[i])); c.stroke(); };
      const more = wide * s * .5; c.lineWidth = s * .27 + more; for (let f = 1; f < 21; f += 4) line([f, f + 1, f + 2, f + 3]); c.beginPath(); [0, 1, 5, 9, 13, 17].forEach((i, n) => n ? c.lineTo(...p[i]) : c.moveTo(...p[i])); c.closePath(); c.fill(); c.stroke();
      const m = [(p[5][0] + p[17][0] + p[9][0]) / 3, (p[5][1] + p[17][1] + p[9][1]) / 3]; let dx = p[0][0] - m[0], dy = p[0][1] - m[1], n = Math.hypot(dx, dy) || 1, len = s * 4.8; const e = this.elbows?.filter(q => Math.hypot(q.w[0] * W - p[0][0], q.w[1] * H - p[0][1]) < s * 1.2 && t - q.t < 700)[0]; if (e) { const X = (e.e[0] - e.w[0]) * W, Y = (e.e[1] - e.w[1]) * H, L = Math.hypot(X, Y); if (L > s * .8 && (X * dx + Y * dy) / L / n > -.2) { dx = X; dy = Y; n = L; len = L * 1.15; } }      // the forearm: towards the elbow, or straight on from the hand
      dx /= n; dy /= n; const a = s * .36 + more * .5, z = s * .5 + more * .7, [x, y] = p[0], X = x + dx * len, Y = y + dy * len; c.beginPath(); c.moveTo(x - dy * a, y + dx * a); c.lineTo(X - dy * z, Y + dx * z); c.lineTo(X + dy * z, Y - dx * z); c.lineTo(x + dy * a, y - dx * a); c.closePath(); c.fill();
    }
  }
  /* Is a hand, or the arm behind it, before a head? Then that head is shown as it was before. When the tracker loses a hand that was just there, it is most likely still there. */
  reach(p, l) {      // how near they come to a head: under 1 is before it
    let least = 9; for (const h of l) { const q = h.map(v => this.css(v[0], v[1])), m = [5, 9, 17].reduce((a, i) => [a[0] + q[i][0] / 3, a[1] + q[i][1] / 3], [0, 0]), arm = [.6, 1.2, 1.8, 2.4, 3, 3.6, 4.2].map(k => [q[0][0] + (q[0][0] - m[0]) * k, q[0][1] + (q[0][1] - m[1]) * k]); for (const [x, y] of [...q, m, ...arm]) { const [a, c] = this.flat(p, 'head', x, y, -2.5); least = Math.min(least, Math.hypot(a / 11.4, (c - 1.4) / 14.4)); } } return least;
  }
  cover(b, t) {
    for (const p of this.who) {
      if (!(t - p.head.t < KEEP)) continue; const least = this.reach(p, b.l), over = least < 1; if (least < 1.7) p.nigh = t;
      /* A hand that was right at her and is gone from one look to the next has not left: the tracker has lost it. */
      if (least < 1.4) p.had = { t, n: b.l.length }; p.lost = least >= 1.4 && !!p.had && t - p.had.t < 650 && b.l.length < p.had.n;
     
      p.since = over ? 0 : p.since + 1; if (over) { p.covered = t; p.gone = 0; } else if (!b.l.length && t - p.covered < 260 && !p.gone) p.gone = t; else if (b.l.length) p.gone = 0;
    }
  }
  near(p) { return this.t - p.nigh < 500 || this.hidden(p) || !!this.hand && this.reach(p, this.hand.l) < 1.7; }
  hidden(p) { return !p.since || this.t - p.covered < (p.gone ? 1400 : 320); }
  /* What the memory should look at now, once for every picture: a head that nothing is before, and the chest wherever no hand is. The last look counts alone: what is laid over each other gets pale and double. */
  learn(M) {
    const look = this.stage.sketch ? 1 : 0; if (this.look !== look) { this.look = look; for (const p of this.who) p.known = [0, 0]; }
    const old = this.who.filter(p => !p.known.clean); if (old.length) { M.wipe(old.flatMap(p => [[p.i * 2, 1], [p.i * 2 + 1, 1]])); for (const p of old) p.known.clean = true; }
    if (this.sure) { M.settle(this.sure.list, this.sure.from); this.sure = null; } if (!this.fresh) return; this.fresh = false;
    const wait = this.slow && !this.seen && this.t - (this.first ??= this.t) < 12000, late = this.late && !!this.seen; if (wait || late && this.sent !== this.t || this.unsure) return; const l = [];
    for (const p of this.who) if (!p.lost) {      // a hand that was near her and is lost may still be there
      if (p.faced === this.t && !p.still && !((late || !this.seen) && this.near(p))) l.push({ p, z: 0, known: p.known });
      /* only one person's shoulders are looked for; the chest of the other goes along with the head */
      if (this.t - p.body.t < KEEP && (this.t - p.posed < 200 || this.t - p.posed > 600 && p.faced === this.t)) l.push({ p, z: 1, known: p.known });
    }
    const list = l.map(q => [q.p.i * 2 + q.z, 1]); if (late) { this.trial = { t: this.t, l, from: this.sheets.map(a => a.from.clone()) }; M.attempt(list, this.sheets); } else { l.forEach(q => q.known[q.z]++); M.learn(list, this.sheets); }
  }
  /* The parts of the picture that was only tried are here. */
  judge(k) {
    const q = this.trial; this.trial = null; if (!q || q.t !== k.t) return; const b = (this.shown || []).reduce((a, s) => !a || Math.abs(s.t - q.t) < Math.abs(a.t - q.t) ? s : a, null), l = q.l.filter(({ p, z, known }) => {
      if (p.known !== known) return false; if (z) return true; if (b && Math.abs(b.t - q.t) < 260 && this.reach(p, b.l) < 1.05) return false;
      let all = 0, arm = 0; const E = SHEETS.head, c = this.stage.crop; for (let y = -7; y <= 11; y += 1.5) for (let x = -7.5; x <= 7.5; x += 1.5) { if (Math.hypot(x / 8, (y - 2) / 10) > 1) continue; const { at, seen } = this.unwrap(q.from[p.i * 2], 'head', x, y), u = 1 - (at[0] - c[0]) / c[2], v = (at[1] - c[1]) / c[3]; if (seen < .3 || u <= 0 || v <= 0 || u >= 1 || v >= 1) continue; const d = ((v * k.h | 0) * k.w + (u * k.w | 0)) * 4; all++; if (Math.max(k.d[d + 1], k.d[d + 3]) > Math.max(k.d[d], k.d[d + 2])) arm++; }
      return all > 20 && arm / all < .1;
    }); l.forEach(q => q.known[q.z]++); this.sure = { list: l.map(q => [q.p.i * 2 + q.z, 1]), from: q.from };
  }
  /* Parts of her that were found in an earlier picture: from a place in the window now to the same place on her then. Moving, tilting and growing are enough, since the parts are mostly outlines. */
  then(a, out) { const o = a.at(this.seenAt), n = a.past[a.past.length - 1]; if (!o || o === n) return out.set(1, 0, 0, 0); const [x, y] = this.stage.screen(n.mid), [X, Y] = this.stage.screen(o.mid), k = o.k / n.k, d = n.roll - o.roll, c = Math.cos(d) * k, s = Math.sin(d) * k; out.set(c, s, X - c * x + s * y, Y - s * x - c * y); }
  owns(p) { return ZONES.some(z => p.easel[z]?.used) || KINDS.some(k => p.tint[k]?.c) ? 1 : 0; }
  /* The chest goes along with the head until the shoulders are looked at again; what differs is put right then. */
  face(p, f, t) {
    const was = p.head.p.clone(), known = t - p.head.t < KEEP, shy = known && this.near(p);
    if (known && this.hidden(p)) { const a = p.head.q.angleTo(f.q), most = .2 * Math.min(.3, (t - p.head.t) / 1000 + .02); if (a > most) f.q = p.head.q.clone().slerp(f.q, most / a); f.k = clamp(f.k, p.head.k * .985, p.head.k * 1.015); }      // a hand before a face spoils which way it seems to look, by 10 to 40 degrees, but hardly where it is
    if (shy && !p.head.sane(f.p, f.q, f.k, t)) { p.head.t = t; p.faced = t - 1; p.doubt = t; return; }
    p.head.see(f.p, f.q, f.k, t, 1, false, shy); if (known) p.body.p.add(p.head.p).sub(was); p.hold = null; p.faced = t;
  }
  /* A hand before the face often hides it from the face network. The one for the shoulders still knows eyes and ears, so the head is carried on with them. */
  pose(b, t, used) {
    const S = this.stage, D = 50; this.arms = null; if (!b) return; this.elbows = [[13, 15], [14, 16]].filter(([e, w]) => b.p[e * 4 + 3] > .4 && b.p[w * 4 + 3] > .4).map(([e, w]) => ({ e: [b.p[e * 4], b.p[e * 4 + 1]], w: [b.p[w * 4], b.p[w * 4 + 1]], t })); const at = i => { const [x, y] = this.css(b.p[i * 4], b.p[i * 4 + 1]); return S.world(x, y, D); }, sure = i => b.p[i * 4 + 3], eye = at(2).add(at(5)).multiplyScalar(.5), span = at(5).sub(at(2));
    const p = this.who.filter(p => t - p.head.t < KEEP || t - p.body.t < KEEP).sort((a, c) => a.head.p.distanceTo(eye) - c.head.p.distanceTo(eye))[0]; if (!p || p.head.p.distanceTo(eye) > 25 * p.head.k) return;
    if (p.faced === t) p.mark = { eye, span, p: p.head.p.clone(), q: p.head.q.clone(), k: p.head.k }; else if (p.mark && !used.has(p) && t - p.faced < 5000 && Math.min(sure(2), sure(5)) > .5) { const m = p.mark, turn = new T.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.atan2(span.y, span.x) - Math.atan2(m.span.y, m.span.x)), k = clamp(span.length() / Math.max(.5, m.span.length()), .93, 1.07), P = m.p.clone().sub(m.eye).multiplyScalar(k).applyQuaternion(turn).add(eye).setZ(-D), Q = turn.clone().multiply(m.q); if (p.head.sane(P, Q, m.k * k, t)) p.head.see(P, Q, m.k * k, t, .5, false, true); else p.head.t = t; }
    if (Math.min(sure(11), sure(12)) > .4) {
      const l = at(11), r = at(12), w = i => v3(-b.w[i * 3], -b.w[i * 3 + 1], -b.w[i * 3 + 2]), X = w(12).sub(w(11)); X.z = clamp(X.z, -1.2 * Math.abs(X.x), 1.2 * Math.abs(X.x)); X.x = Math.abs(X.x); X.normalize(); const flat = Math.hypot(X.x, X.y), len = Math.hypot(r.x - l.x, r.y - l.y) / Math.max(.6, flat); const roll = clamp(Math.atan2(r.y - l.y, r.x - l.x), -.45, .45); X.set(Math.cos(roll) * flat, Math.sin(roll) * flat, X.z).normalize();
      const hip = clamp((Math.min(sure(23), sure(24)) - .3) * 1.6, 0, .8), Y = w(11).add(w(12)).sub(w(23)).sub(w(24)); Y.z *= .3; Y.normalize().multiplyScalar(hip).add(v3(-Math.sin(roll) * .5, 1, 0).multiplyScalar(1 - hip)); Y.addScaledVector(X, -Y.dot(X)).normalize(); const Z = X.clone().cross(Y), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)), mid = l.add(r).multiplyScalar(.5), k = clamp(len / 32, .62 * p.head.k, 1.35 * p.head.k), h = p.head; mid.x = h.p.x + clamp((mid.x - h.p.x) / h.k, -9, 9) * h.k; mid.y = h.p.y - clamp((h.p.y - mid.y) / h.k, 12, 28) * h.k;      // with arms before her, shoulders are seen in the oddest places
      const shy = this.near(p) && p.body.t > 0; if (shy && p.known[1] > 5) { p.body.p.lerp(v3(p.below.x, p.below.y, 0).multiplyScalar(p.head.k).add(p.head.p).setZ(-50), .1); p.body.t = t; }      // a lifted arm takes the shoulder with it, and what is painted on the chest should stay: it hangs on the head then
      else if (shy && !p.body.sane(mid, q, k, t)) p.body.t = t; else p.body.see(mid, q, k, t, p.body.t < 0 ? 1 : .35, used.has(p), shy); p.posed = t; if (p.faced === t && !shy) { p.below.lerp(mid.clone().sub(h.p).divideScalar(h.k), .05); p.wide = lerp(p.wide, k / h.k, .05); }
      /* her arms: what is painted on the chest must not lie on a sleeve that passes before it, or on a hand before the neck. A bare arm is seen to be skin, so nothing has to be left out round it. */
      this.arms = { p, list: [[13, 15, 19, 11], [14, 16, 20, 12]].flatMap(([e, w, f]) => { if (sure(w) < .6 || b.p[w * 4 + 1] > 1.05) return [null, null]; const E = at(e), W = at(w), F = at(f).sub(W).multiplyScalar(1.6).add(W), bare = [.35, .6, .85].filter(k => this.kindAt(lerp(b.p[e * 4], b.p[w * 4], k), lerp(b.p[e * 4 + 1], b.p[w * 4 + 1], k)) === 1).length > 1; return [bare ? null : [E, W], [W, F]].map(l => l && l.map(q => q.clone().sub(mid))); }) };
    }
  }
  kindAt(u, v) { const k = this.seen; if (!k || u <= 0 || v <= 0 || u >= 1 || v >= 1) return -1; const d = ((v * k.h | 0) * k.w + (u * k.w | 0)) * 4, a = [0, 1, 2, 3].map(i => k.d[d + i]), m = Math.max(...a); return m > 90 ? a.indexOf(m) : -1; }
  css(u, v) { const c = this.stage.crop; return [c[0] + (1 - u) * c[2], c[1] + v * c[3]]; }
  /* how bright her hair, skin and clothes are on the whole: folds and shadows are what differs from that */
  tones(q) {
    const k = this.seen, sum = this.who.map(() => new Float32Array(25)), spots = this.spots(), two = spots[0] && spots[1], one = spots[1] && !spots[0] ? 1 : 0; if (!k) return;
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const i = ((y + .5) / q.h * k.h | 0) * k.w + ((x + .5) / q.w * k.w | 0), j = (y * q.w + x) * 4, l = (q.d[j] * .3 + q.d[j + 1] * .59 + q.d[j + 2] * .11) / 255, o = (Math.min(k.d[i * 4], k.d[i * 4 + 1], k.d[i * 4 + 2], k.d[i * 4 + 3])) / 255; for (let n = 0; n < 5; n++) { const w = n < 4 ? k.d[i * 4 + n] / 255 - o : o * 4; if (w > .8) { const s = sum[two ? this.nearer(...this.css((x + .5) / q.w, (y + .5) / q.h), spots) : one]; s[n * 2] += l * w; s[n * 2 + 1] += w; for (let c = 0; c < 3; c++) s[10 + n * 3 + c] += q.d[j + c] / 255 * w; } } }
    for (const p of this.who) for (let n = 0; n < 5; n++) if (sum[p.i][n * 2 + 1] > 2) { const l = sum[p.i][n * 2] / sum[p.i][n * 2 + 1]; p.tone[n] = p.toned ? lerp(p.tone[n], l, .3) : l; for (let c = 0; c < 3; c++) p.shade[n][c] = sum[p.i][10 + n * 3 + c] / sum[p.i][n * 2 + 1]; } for (const p of this.who) if (sum[p.i][7] > 2) p.toned = true;
  }
  spots() { return this.who.map(p => { if (!(this.t - p.head.t < KEEP)) return null; const [x, y, k] = this.stage.screen(p.head.p), b = this.t - p.body.t < KEEP ? this.stage.screen(p.body.p) : [x]; return [x, y, b[0], k * p.head.k]; }); }
  nearer(x, y, spots) { let n = 0, d = 1e9; spots.forEach((w, i) => { if (!w) return; const e = Math.abs(x - lerp(w[0], w[2], clamp((y - w[1]) / (w[3] * 22), 0, 1))) / w[3]; if (e < d) { d = e; n = i; } }); return n; }
  /* ---- from a place in the window to a place on a sheet, and back ---- */
  wrap(p, zone, x, y) {
    const S = this.stage, k = S.tan / (S.h / 2), A = p[zone].to, E = SHEETS[zone], o = v3(0, 0, 0).applyMatrix4(A), q = v3((x - S.w / 2) * k, (S.h / 2 - y) * k, -1).applyMatrix4(A).sub(o), c = o.addScaledVector(q, -o.dot(q) / q.lengthSq()), r = c.length(), a = Math.min(2.6, r < EDGE ? Math.asin(r) : Math.asin(EDGE) + OVER * (r - EDGE));
    const s = c.multiplyScalar(Math.sin(a) / Math.max(r, 1e-4)).addScaledVector(q.normalize(), -Math.cos(a)), l = Math.hypot(s.x, s.y), g = l > 1e-4 ? Math.acos(clamp(s.z, -1, 1)) / l : 1, cx = s.x * E.R.x * g, cy = s.y * E.R.y * g; return { x: E.w / 2 + cx * E.unit, y: E.h / 2 - cy * E.unit, cx, cy, r };
  }
  unwrap(from, zone, cx, cy) { const E = SHEETS[zone], a = cx / E.R.x, b = cy / E.R.y, l = Math.hypot(a, b), g = l > 1e-4 ? Math.sin(l) / l : 1, w = v3(a * g, b * g, Math.cos(l)), n = w.clone().transformDirection(from), P = w.applyMatrix4(from); return { at: this.stage.screen(P), seen: n.z }; }
  /* Heads that stand there for sure, for whoever wants to know how large she is and where: x, y in cm, n how near */
  /* Where they stand, for the frame. While a hand is before one of them the frame stays where it is: it must not go to the other one. */
  standing() { const l = this.who.filter(p => this.t - p.head.t < KEEP); return (l.every(p => p.faced === this.t && !this.near(p)) ? l : []).map(p => ({ x: p.head.p.x, y: p.head.p.y, n: p.head.k })); }
  /* ---- zones ---- */
  live(p, zone) { return this.stage.kid.visible && !this.stage.doll && performance.now() - (this.wall || 0) < 3000 && this.t - p[zone].t < KEEP * 3; }      // longer than paint is shown: a stroke on a face that is lost for a moment must not land on the scene behind it
  flat(p, zone, x, y, z) { const S = this.stage, k = S.tan / (S.h / 2), a = p[zone], q = a.q.clone().invert(), o = a.p.clone().negate().applyQuaternion(q).divideScalar(a.k), d = v3((x - S.w / 2) * k, (S.h / 2 - y) * k, -1).applyQuaternion(q).divideScalar(a.k), s = Math.abs(d.z) > 1e-3 ? (z - o.z) / d.z : 1e3; return [o.x + d.x * s, o.y + d.y * s]; }
  find(x, y) {
    if (!this.stage.ok || !this.who.some(p => this.live(p, 'head') || this.live(p, 'body')) || this.stage.pick(x, y)?.layer === 1) return null; [x, y] = this.stage.inner(x, y); const list = [...this.who].sort((a, b) => b.head.k - a.head.k);
    for (const p of list) if (this.live(p, 'head')) { const [a, b] = this.flat(p, 'head', x, y, -2.5); if (Math.hypot(a / 8.6, (b - 1.4) / 11.2) < 1.08) return [p, 'head']; }
    for (const p of list) if (this.live(p, 'body')) { const [a, b] = this.flat(p, 'body', x, y, 4), w = b > 14 || b < -75 ? 0 : b > 4 ? 6.5 : b > -3 ? lerp(20.5, 6.5, (b + 3) / 7) : b > -22 ? lerp(17, 20.5, (b + 22) / 19) : 17; if (Math.abs(a) < w * 1.08) return [p, 'body']; } return null;
  }
  zone(x, y) { return this.find(x, y)?.[1] || null; }
  /* What lies at each place of a sheet while no hand is before it, so that the bucket knows what the finger points at although the finger hides it. */
  remember(k) {
    const N = 24, M = 32; for (const p of this.who) for (const zone of ZONES) if (this.t - p[zone].t < KEEP) {
      const E = SHEETS[zone], m = p.mem[zone] ||= new Float32Array(N * M * 5), from = (p[zone].at(this.seenAt) || p[zone]).from, c = this.stage.crop; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
        const cx = ((i + .5) / N - .5) * E.w / E.unit, cy = (.5 - (j + .5) / M) * E.h / E.unit; if (Math.hypot(cx / E.R.x, cy / E.R.y) > 1.35) continue; const { at, seen } = this.unwrap(from, zone, cx, cy), u = 1 - (at[0] - c[0]) / c[2], v = (at[1] - c[1]) / c[3]; if (seen < .15 || u <= 0 || v <= 0 || u >= 1 || v >= 1) continue;
        const d = ((v * k.h | 0) * k.w + (u * k.w | 0)) * 4, o = Math.min(k.d[d], k.d[d + 1], k.d[d + 2], k.d[d + 3]), hand = (k.d[d + 1] - o) / 255, n = (j * N + i) * 5; if (hand > .25 && (zone === 'head' || cy < 24 || Math.abs(cx) > 4.5 + (cy - 24) * .65)) continue; for (let z = 0; z < 5; z++) m[n + z] += ((z < 4 ? k.d[d + z] - o : o * 4) / 255 - m[n + z]) * .3;
      }
    }
  }
  /* the part of her the bucket dyes when it is tapped here */
  part(p, zone, x, y) {
    const q = this.wrap(p, zone, x, y), m = p.mem[zone], E = SHEETS[zone], N = 24, M = 32, sum = [0, 0, 0, 0, 0]; if (m) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(((i + .5) / N - .5) * E.w / E.unit - q.cx, (.5 - (j + .5) / M) * E.h / E.unit - q.cy); if (d < 4.5) for (let z = 0; z < 5; z++) sum[z] += m[(j * N + i) * 5 + z] * Math.exp(-d * d / 3); }
    const b = sum.indexOf(Math.max(...sum)); if (sum[b] > .15) return KINDS[b]; const [a, c] = this.flat(p, zone, x, y, zone === 'head' ? 3 : 4); return zone === 'head' ? Math.hypot(a / 6.8, (c + 1) / 8.6) < 1 ? 'face' : 'hair' : c > 5 ? 'skin' : 'clothes';
  }
  /* ---- painting ---- */
  easel(p, zone) { return p.easel[zone] ||= (() => { const E = SHEETS[zone], e = new window.AirPaint.Easel(); e.size(E.w, E.h); e.onKeep = () => { this.chain = e.chain; if (!this.hush) this.step(() => e.undo()); this.chain = 0; }; const t = e.tex = new T.CanvasTexture(e.paint); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.premultiplyAlpha = true; this.u['uPaint' + (p.i * 2 + ZONES.indexOf(zone))].value = t; return e; })(); }
  step(f, quiet) { this.log.push(f); if (this.log.length > STEPS) this.log.shift(); if (!quiet) this.onStep?.(); }      // onStep: for a list of steps kept elsewhere; its undo is undo() here
  /* o: tool, color ('#rrggbb' or 'rainbow'), size 0..2. What it gives goes to move() and end(); null: there is nobody to paint here. */
  begin(o, x, y) {
    const q = this.find(x, y); if (!q) return null; [x, y] = this.stage.inner(x, y); const [p, zone] = q, s = { who: p, zone, tool: o.tool, x, y }, scale = this.stage.brush(SHEETS[zone].unit / p[zone].k); window.AirPaint.HUES.forEach((h, i) => this.u.uHues.value[i % 8].set(...rgb(h)));
    if (o.tool === 'fill') { s.grow = 1; this.dip(p, zone, this.part(p, zone, x, y), o.color); return s; }
    if (o.tool === 'eraser') { s.was = this.keep(); s.r = [13, 27, 52][o.size] * 1.25 * scale; this.scrub(s, x, y); if (!p.easel[zone]?.used) { this.strokes.push(s); return s; } }
    const at = this.wrap(p, zone, x, y); s.easel = this.easel(p, zone); s.s = s.easel.begin({ tool: o.tool, color: o.color, size: o.size, scale, inside: false }, at.x, at.y); if (!s.s) return null; this.strokes.push(s); return s;
  }
  move(s, x, y) { if (!s || s.done || s.grow) return; [x, y] = this.stage.inner(x, y); if (s.tool === 'eraser') this.scrub(s, x, y); s.x = x; s.y = y; if (s.s) { const at = this.wrap(s.who, s.zone, x, y); s.easel.move(s.s, at.x, at.y); } }
  end(s) {
    if (!s || s.done || s.grow) return; s.done = true; this.strokes = this.strokes.filter(q => q !== s); const n = this.log.length, last = this.log[n - 1]; if (s.s) s.easel.end(s.s);
    if (s.rubbed) { this.chain = s.chain; this.worn(s.who, s.zone); const was = s.was, top = this.log[this.log.length - 1]; if (top && top !== last) { this.log.pop(); this.step(() => { this.restore(was); return top(); }, true); } else this.step(() => { this.restore(was); return true; }); this.chain = 0; }
  }
  /* ---- the bucket, and rubbing its dye off again ---- */
  keep() { return { tint: this.who.map(p => ({ ...p.tint })), rub: this.rub.slice() }; }
  restore(k) { this.who.forEach((p, i) => { for (const n of KINDS) if (p.tint[n]?.c !== k.tint[i][n]?.c) p.tint[n] = { ...k.tint[i][n], from: p.tint[n]?.now, a: 0 }; }); this.rub.set(k.rub); this.u.uRub.value.needsUpdate = true; }
  layer(p, zone) { return p.i * 2 + ZONES.indexOf(zone); }
  dip(p, zone, kind, color) {
    const old = p.tint[kind], was = this.keep(), n = this.layer(p, zone); let worn = false; for (let i = n; i < this.rub.length; i += 4) if (this.rub[i]) { this.rub[i] = 0; worn = true; } if (worn) this.u.uRub.value.needsUpdate = true; if (old?.c === color && !worn) return;
    p.tint[kind] = { c: color, a: 0, from: old?.now }; this.step(() => { this.restore(was); return true; });
  }
  scrub(s, x, y) {
    const p = s.who, zone = s.zone; if (!KINDS.some(k => p.tint[k]?.c)) return; const a = this.wrap(p, zone, s.x, s.y), b = this.wrap(p, zone, x, y), R = s.r / RUB, n = this.layer(p, zone), L = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / s.r * 2)); s.rubbed = true;
    for (let i = 0; i <= L; i++) { const cx = lerp(a.x, b.x, i / L) / RUB, cy = lerp(a.y, b.y, i / L) / RUB, E = SHEETS[zone], fx = this.gw * RUB / E.w, fy = this.gh * RUB / E.h; for (let v = Math.max(0, Math.floor((cy - R - 1) * fy)); v < Math.min(this.gh, (cy + R + 1) * fy); v++) for (let u = Math.max(0, Math.floor((cx - R - 1) * fx)); u < Math.min(this.gw, (cx + R + 1) * fx); u++) { const w = clamp((R + .5 - Math.hypot((u + .5) / fx - cx, (v + .5) / fy - cy)) * 255, 0, 255), j = (v * this.gw + u) * 4 + n; if (w > this.rub[j]) this.rub[j] = w; } }
    this.u.uRub.value.needsUpdate = true;
  }
  worn(p, zone) {                                                 // most of it is gone: then the rest that no eraser reaches, such as a sleeve, goes too
    const m = p.mem[zone], n = this.layer(p, zone), N = 24, M = 32; if (!m) return; KINDS.forEach((k, z) => { if (!p.tint[k]?.c || zone === 'head' && z === 3 || zone === 'body' && (z === 2 || z === 0)) return; let all = 0, off = 0; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) if (m[(j * N + i) * 5 + z] > .5) { all++; if (this.rub[(((j + .5) / M * this.gh | 0) * this.gw + ((i + .5) / N * this.gw | 0)) * 4 + n] > 128) off++; } if (all > 4 && off > all * .5) p.tint[k] = { c: null, a: 0, from: p.tint[k].now }; });
  }
  get all() { return this.who.flatMap(p => ZONES.map(z => p.easel[z]).filter(Boolean)); }
  get used() { return this.who.some(p => this.owns(p)); }
  get count() { return this.log.length; }
  settle() { for (const s of [...this.strokes]) this.end(s); for (const e of this.all) e.settle(); }
  undo() { this.settle(); while (this.log.length) if (this.log.pop()() !== false) return true; return false; }
  clear() {
    this.settle(); if (!this.used) return false; const was = this.keep(), list = this.all.filter(e => e.used); this.hush = true; for (const e of list) e.clear(); this.hush = false; for (const p of this.who) for (const k of KINDS) if (p.tint[k]?.c) p.tint[k] = { c: null, a: 0, from: p.tint[k].now }; this.rub.fill(0); this.u.uRub.value.needsUpdate = true;
    this.step(() => { for (const e of list) e.undo(); this.restore(was); return true; }); return true;
  }
  /* ---- once before every picture ---- */
  tick(s) {
    const u = this.u, S = this.stage; if (!u) return; const spots = this.spots(), n = spots[1] ? 2 : spots[0] ? 1 : 0; this.odd = !this.odd;
    for (const p of this.who) for (const z of ZONES) { const i = this.layer(p, z), e = p.easel[z], a = p[z], on = this.t - a.t < KEEP * .8 ? 1 : 0; u.uFade.value[i] = clamp(u.uFade.value[i] + (on ? s : -s) * 4, 0, 1); u.uTo.value[i].copy(a.to); this.then(a, u.uThen.value[i]); if (e) { e.tick(s * 1000); if (e.dirty && (this.odd || !e.live.length)) { e.tex.image = e.paint; e.tex.needsUpdate = true; e.dirty = false; } } }
    this.who.forEach((p, i) => { const w = spots[i]; u.uWho.value[i].set(...(w || [-1e5, 0, -1e5, 1])); KINDS.forEach((k, z) => {                 // dye soaks in slowly, also over another one
      const t = p.tint[k], o = u.uTint.value[i * 5 + z]; u.uTone.value[i * 5 + z] = p.tone[z]; S.kid.material.uniforms.uShade.value[i * 5 + z].fromArray(p.shade[z]); if (!t || !t.c && !t.from) { o.w = 0; return; } t.a = Math.min(1, t.a + s / .7); const e = t.a * t.a * (3 - 2 * t.a), f = t.from, c = t.c === 'rainbow' ? [-1, 0, 0] : t.c ? rgb(t.c) : f; const same = !f || f[0] < 0 || c[0] < 0; o.set(...(same ? c : c.map((v, j) => lerp(f[j], v, e))), t.c ? f && !same ? lerp(f[3], 1, e) : e : f[3] * (1 - e)); t.now = [o.x, o.y, o.z, o.w]; if (!t.c && t.a >= 1) p.tint[k] = null; }); });
    const few = this.late ? 0 : 2; this.who.forEach((p, i) => { const K = S.kid.material.uniforms; p.veil = clamp(p.veil + (p.known[0] > few && p.still && this.t - p.head.t < KEEP ? s : -s) / .15, 0, 1); K.uHold.value.setComponent(i * 2, p.veil); K.uKnow.value.setComponent(i * 2, p.known[0] > few ? 1 : 0).setComponent(i * 2 + 1, p.known[1] > few ? 1 : 0); });
    const arms = this.arms, me = arms?.p || this.who[0]; u.uArmOf.value = me.i; [0, 2, 1, 3].forEach((n, i) => { const l = arms?.list[n], o = u.uArm.value[i]; if (!l) { o.x = -1e5; return; } const [a, b] = l.map(q => S.screen(q.clone().add(me.body.p).setZ(-50))); o.set(a[0], a[1], b[0], b[1]); }); u.uArmR.value = 5 * me.body.k * S.h / 2 / (50 * S.tan);
    u.uTip.value.forEach((q, i) => { const s = this.strokes[i]; if (s && s.s && s.tool !== 'eraser') { q.x = s.x; q.y = s.y; q.z = S.h * .05; } else q.z = 0; });
    u.uSkin.value = this.used && S.kid.visible && !S.doll ? Math.max(n, 1) : 0; u.uLate.value = this.late ? 1 : 0; u.uRay.value.set(S.w / 2, S.h / 2, S.tan / (S.h / 2));
  }
}
