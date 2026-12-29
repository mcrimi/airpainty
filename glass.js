/* A hand must never hide what it paints. While nothing is before them, head and chest are remembered as they are drawn, wrapped round the same eggs as the paint (see skin.js). When a hand comes before the
   head, the remembered head is shown with the paint on it, and it still turns with the real one. While a hand paints, it turns to glass: over the picture nothing of it is left but its outline. (Owner: self) */
import * as T from './vendor/three.module.min.js';
import { GLSL, WRAP, SHEETS } from './skin.js';
const A = SHEETS.head, B = SHEETS.body, MW = A.w + B.w, MH = B.h, SCALE = .8;
/* The drawing of whoever is there, before any paint: colour, ink, brightness. Gives 2 for herself, 1 for the white border and its line, 0 for nothing. */
export const DRAWN = `uniform sampler2D uCam,uSeg;uniform float uGain,uDraw,uNear;uniform vec2 uStep;
float lum(vec2 u){return dot(texture2D(uCam,u).rgb,vec3(.3,.59,.11));}
float drawnAt(vec2 u,out vec3 c,out float ink,out float l){vec2 m=texture2D(uSeg,u).rg;c=vec3(1.);ink=0.;l=1.;
  if(m.x>.5){c=texture2D(uCam,u).rgb;l=dot(c,vec3(.3,.59,.11));
    if(uDraw>.5){vec2 q=uStep*uNear;float a=(l+lum(u+q*vec2(.36,.36))+lum(u+q*vec2(-.36,.36))+lum(u+q*vec2(.36,-.36))+lum(u-q*vec2(.36,.36)))*.2*uGain,b=0.;for(int i=0;i<8;i++){float w=float(i)*.7854;b+=lum(u+q*1.7*vec2(cos(w),sin(w)))+lum(u+q*2.7*vec2(cos(w+.393),sin(w+.393)));}b*=uGain/16.;
      float d=(b-a)/(b+.12);ink=max(smoothstep(.06,.14,d),(1.-smoothstep(.06,.15,a))*smoothstep(.012,.05,d));c=vec3(mix(.8,1.,smoothstep(.14,.42,b)));}      // a pen line where it is darker than around it; dark hair and clothes only get a light grey, so that they can be coloured
    else{c=mix(vec3(l),c,1.12)*uGain;c=(c-.5)*1.1+.51;}
    return 2.;}
  if(m.y>.15)return 1.;if(m.y>.085){ink=1.;return 1.;}return 0.;}`;
/* Where head and chest of person o lie in the memory. What is there: how much is drawn (0 nothing, .5 a line, 1 no line) in the last number; a drawing keeps its shade, whether it is her or the border, and the brightness in the others. */
export const RECALL = `uniform sampler2D uMem,uMemK;uniform vec4 uHold;uniform float uGlass;
vec2 memAt(int o,bool head,vec2 r){return (r*(head?vec2(${A.w}.,${A.h}.):vec2(${B.w}.,${B.h}.))+vec2(head?0.:${A.w}.,float(o)*${MH}.))/vec2(${MW}.,${MH * 2}.);}
/* The edge of what is known: half of nothing would look like a line. */
bool whole(vec2 r){vec2 e=1.5/vec2(${(MW * SCALE).toFixed(1)},${(MH * 2 * SCALE).toFixed(1)});return min(min(texture2D(uMem,r+vec2(e.x,0.)).a,texture2D(uMem,r-vec2(e.x,0.)).a),min(texture2D(uMem,r+vec2(0.,e.y)).a,texture2D(uMem,r-vec2(0.,e.y)).a))>.3;}
bool recall(vec4 z,vec4 k,out vec3 c,out float ink,out float l,out float her){if(z.a<.25)return false;ink=1.-clamp(z.a*2.-1.,0.,1.);if(uDraw>.5){c=vec3(z.r);her=smoothstep(.35,.65,z.g);l=z.b;}else{c=z.rgb;l=dot(c,vec3(.3,.59,.11));her=smoothstep(.3,.6,dot(k,vec4(1.)));}return true;}`;
/* One look at her goes into the memory: for every place of a sheet, the place in the camera picture that wrap() sends there. */
/* A face is followed so well that looks can be laid over each other. Shoulders are not: there the last look counts alone, or she gets double edges. */
const LEARN = `uniform vec4 uCrop,uSave;uniform mat4 uFrom[4];uniform vec2 uFull;uniform float uWhat;uniform sampler2D uOld;${GLSL}${DRAWN}
bool look(out vec4 r){vec2 p=gl_FragCoord.xy/uFull*vec2(${MW}.,${MH * 2}.);int o=p.y>${MH}.?1:0;p.y-=float(o)*${MH}.;bool head=p.x<${A.w}.;int n=o*2+(head?0:1);if(uSave[n]<=0.||head&&p.y>${A.h}.)return false;
  vec2 e=((head?p:p-vec2(${A.w}.,0.))-(head?vec2(${A.w}.,${A.h}.):vec2(${B.w}.,${B.h}.))*.5)/(head?${A.unit}.:${B.unit}.);e.y=-e.y;vec2 a=e/(head?RH:RB);float d=length(a);if(d>2.5)return false;
  vec3 s=vec3(d>1e-4?a/d*sin(d):vec2(0.),cos(d)),eye=uTo[n][3].xyz,q=normalize(-eye),c=vec3(0.);
  for(int i=0;i<3;i++){float y=dot(s,-q),g=acos(clamp(y,-1.,1.)),f=1.-(g-${WRAP.asin.toFixed(4)})/${WRAP.over};if(f<.02)return false;float r=g<${WRAP.asin.toFixed(4)}?sin(g):${WRAP.edge}-log(f)*${(WRAP.over / WRAP.steep).toFixed(5)};if(r>1.6)return false;c=s+q*y;c=c/max(length(c),1e-4)*r;q=normalize(c-eye);}
  vec3 w=(uFrom[n]*vec4(c,1.)).xyz;vec2 at=vec2(uRay.x-w.x/w.z/uRay.z,uRay.y+w.y/w.z/uRay.z),u=vec2(1.-(at.x-uCrop.x)/uCrop.z,(at.y-uCrop.y)/uCrop.w);if(u.x<=0.||u.y<=0.||u.x>=1.||u.y>=1.)return false;
  if(!head&&uHandsOn>.5&&texture2D(uHands,u).g>.2)return false;
  if(uWhat>.5){r=texture2D(uKinds,u);return true;}
  vec3 k;float ink,l,z=drawnAt(u,k,ink,l);if(uDraw>.5)k=vec3(k.r,z>1.5?1.:0.,l);r=z<.5?vec4(k,0.):vec4(k,1.-.5*ink);return true;}
void main(){vec4 a=texture2D(uOld,gl_FragCoord.xy/uFull),b;if(!look(b)){gl_FragColor=a;return;}int n=(gl_FragCoord.y>uFull.y*.5?2:0)+(gl_FragCoord.x/uFull.x>${(A.w / MW).toFixed(6)}?1:0);float k=uSave[n];if(uWhat<.5&&(n==1||n==3||(a.a<.25)!=(b.a<.25)))k=1.;else if(uWhat>.5)k=max(k,.5);gl_FragColor=mix(a,b,k);}`;

export class Memory {
  constructor(stage) {
    this.stage = stage; const rt = (k, W = Math.round(MW * k), H = Math.round(MH * 2 * k)) => new T.WebGLRenderTarget(W, H, { depthBuffer: false, generateMipmaps: false }), u = { ...stage.kid.material.uniforms };
    this.pairs = [[rt(SCALE), rt(SCALE)], [rt(.2), rt(.2)]]; this.save = new T.Vector4(); this.from = [0, 1, 2, 3].map(() => new T.Matrix4());
    /* Everything else comes from the material of the child, so both always draw alike. */
    this.mat = new T.ShaderMaterial({ vertexShader: 'void main(){gl_Position=vec4(position,1.);}', fragmentShader: LEARN, depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { ...u, uOld: { value: null }, uSave: { value: this.save }, uFrom: { value: this.from }, uFull: { value: new T.Vector2() }, uWhat: { value: 0 } } });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat); this.quad.frustumCulled = false; this.room = new T.Scene(); this.room.add(this.quad); this.at = [u.uMem, u.uMemK]; this.show();
  }
  show() { this.pairs.forEach((p, i) => { this.at[i].value = p[0].texture; }); }
  /* list: what to look at now, as [number of the sheet, how much of the new look counts] */
  learn(list, anchors) {
    if (!list.length) return; const R = this.stage.gl, was = R.getRenderTarget(), u = this.mat.uniforms; anchors.forEach((a, i) => this.from[i].copy(a.from)); this.save.set(0, 0, 0, 0); for (const [n, s] of list) this.save.setComponent(n, s);
    this.pairs.forEach((p, i) => { u.uOld.value = p[0].texture; u.uFull.value.set(p[1].width, p[1].height); u.uWhat.value = i; R.setRenderTarget(p[1]); R.render(this.room, this.stage.camera); p.reverse(); }); this.show(); R.setRenderTarget(was);
  }
  end() { this.pairs.flat().forEach(t => t.dispose()); this.mat.dispose(); }
}
