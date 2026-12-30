/* How the stage looks: the shaders that turn colour and ink into a sheet of colour e-ink. What it shares with the plain pages is in sheet.js. (Owner: paper) */
import './sheet.js';
const { GLSL, bake } = window.AirSheet;
/* She goes on below the camera picture, as plain paper: her outline is this many times as high as the picture. */
export const DEEP = 1.5;
export const VERT = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
export const BAYER = 'float b2(vec2 p){p=floor(p);return fract(p.x*.5+p.y*p.y*.75);}float b8(vec2 p){return (b2(p*.25)*.0625+b2(p*.5)*.25+b2(p))+.0078;}';
/* pixels of the window with y down, and the place in the camera picture that is shown there (uMe: where it lies in the window) */
export const PLACE = 'uniform vec2 uSize;uniform vec4 uCrop,uMe;uniform float uDpr;vec2 css(){return vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y)/uDpr;}vec2 cam(vec2 p){vec2 v=(p-uMe.xy)/uMe.zw;return vec2(1.-v.x,v.y);}';
/* The painted back and front. A cut-out standing before the back throws a soft shadow on it; the field under a brush gets a light shade. */
export const LAYER = `#define TEX texture2D
varying vec2 vU;uniform sampler2D uInk,uArt,uMap,uSeg;uniform float uHalf,uKid,uFold;uniform vec2 uHov;${PLACE}${GLSL}
void main(){vec2 u=vec2(vU.x,vU.y*.5+uHalf);vec4 l=texture2D(uInk,u);if(uHalf>.1&&l.a<.5)discard;float ink=1.-clamp(l.r/max(l.a,.01),0.,1.);
  vec4 a=texture2D(uArt,u);vec3 c=a.rgb+vec3(1.)*(1.-a.a);
  vec4 z=texture2D(uMap,u);float id=floor(z.r*255.+.5)+floor(z.g*255.+.5)*256.;if(id>.5&&(id==uHov.x||id==uHov.y))c=under(c,css());
  if(uHalf<.1&&uKid>.5){vec2 q=cam(css()-vec2(15.,17.));if(q.x>0.&&q.x<1.&&q.y>0.)c*=1.-.3*smoothstep(.04,.5,texture2D(uSeg,vec2(q.x,q.y/${DEEP.toFixed(2)})).g);}
  gl_FragColor=vec4(c*(1.-.35*uFold),ink);}`;
/* The last pass: one sheet of e-paper out of everything. uCell is two css pixels in pixels of the picture, also for the small pictures and for photos. */
export const POST = `#define TEX texture
precision highp float;precision highp sampler2D;uniform sampler2D uRt,uOld,uSheet;uniform vec2 uSize,uFull;uniform float uCell,uFlash,uRim;uniform vec4 uRect;out vec4 o4;
${GLSL}
vec4 at(sampler2D s,vec2 p){return texture(s,vec2(p.x,uSize.y-p.y)/uSize);}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y);float k=uCell*.5,g=max(1.,floor(k));vec2 q=floor(p/g),m=(q+.5)*g,w=p/k;
  vec4 t=sheetAt(uSheet,w);vec3 s=t.xyz,o;float b=k==1.?t.w:dotAt(uSheet,q),far=outside(p,uRect)/k;
  if(far<0.){
    vec4 r=at(uRt,p),a=g>1.?at(uRt,m):r;vec2 e=vec2(k*1.1,k*.45);float near=.25*(at(uRt,p+e).a+at(uRt,p-e).a+at(uRt,p+vec2(-e.y,e.x)).a+at(uRt,p+vec2(e.y,-e.x)).a),line=lineAt(r.a,near,s);
    if(uFlash>0.){vec4 z=at(uOld,m);if(dot(z,vec4(1.))>.004){float t=stay(uFlash,b),was=smoothstep(.1,.9,at(uOld,p).a);a=mix(a,z,t);line=max(mix(line,was,t),was*ghost(uFlash));}}
    o=inked(printed(a.rgb,s,b,q),line,s);
    if(uRim>0.)o*=1.+.05*smoothstep(-2.,0.,far);
  }else o=table(TRAY*(1.+s.x*.012),outside(p-vec2(4.,7.)*k,uRect)/k);
  o=lit(o,s,p/uSize,b);
  if(uRim<=0.&&uSize==uFull){vec2 h=min(p,uSize-p)/k;float d=min(h.x,h.y);o*=1.-.07*exp(-d*.16);}      // the edge of the sheet lies at the edge of the window
  o4=vec4(o,1.);}`;
/* What the shaders above need beyond what stage.js gives them. layer: for the painted back and front, post: for the last pass. */
export const uniforms = T => { const { n, data } = bake(), t = new T.DataTexture(data, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return { layer: {}, post: { uSheet: { value: t }, uFull: { value: new T.Vector2() } } }; };
/* Once before every picture. u: the uniforms of the last pass; o: { time, dpr, cell, w, h } */
export const tick = (u, o) => { u.uFull.value.copy(u.uSize.value); };
