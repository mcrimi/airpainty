/* Whoever stands before the camera, as a paper cut-out in the picture. (Owner: self) */
import { PLACE, BAYER, DEEP } from './look.js';
import { GLSL } from './skin.js';
import { DRAWN, RECALL } from './glass.js';
export const KID = `varying vec2 vU;uniform sampler2D uInk;uniform vec4 uFront,uLies;uniform vec3 uShade[10];${PLACE}${BAYER}${GLSL}${DRAWN}${RECALL}
void main(){vec2 v=uLies.xy+vU*uLies.zw,u=vec2(1.-v.x,v.y),at=uCrop.xy+v*uCrop.zw;float ink=0.,l=1.,her=0.,what;vec3 c=vec3(1.);what=drawnAt(u,c,ink,l);if(what<.5)discard;
  if(what>1.5){Spot sp=spotAt(at);int H=sp.o*2;bool head=sp.h.z<mix(1.4,1.03,smoothstep(-6.,-10.,sp.h.y)),got=false,gone=u.y>.985||texture2D(uSeg,vec2(u.x,min(u.y/${DEEP.toFixed(2)},.998))).b>.35;      // gone: an arm is before her here, or the camera does not see so far down
    if(gone||head&&uHold[H]>b8(floor(css()/2.))){vec4 k=vec4(0.);vec3 z;float i2,l2;vec2 r;      // much of her head is hidden: then all of it stands still as it was, never half and half
      if(head){if(uKnow[H]>.5&&within(sp.rh)>.5){r=memAt(sp.o,true,sp.rh);k=texture2D(uMemK,r);got=whole(r)&&recall(texture2D(uMem,r),k,z,i2,l2,her)&&her>.5;}}
      else if(uKnow[H+1]>.5&&within(sp.rb)>.5){r=memAt(sp.o,false,sp.rb);k=texture2D(uMemK,r);got=whole(r)&&recall(texture2D(uMem,r),k,z,i2,l2,her)&&her>.5;}
      if(got){c=z;ink=i2;l=l2;gone=true;}
      else if(gone){float q=uTone[sp.o*5+(head?0:3)]*uGain;if(u.y>.985&&!head){vec4 e=texture2D(uSeg,vec2(u.x,${(.955 / DEEP).toFixed(4)}));if(e.r>.5&&e.b<.3){float w=0.;for(int i=-2;i<=2;i++)w+=lum(vec2(clamp(u.x+float(i)*.012,0.,1.),.955))*uGain*.2;q=mix(w,q,smoothstep(.985,1.1,u.y));}}
        k=head?sp.h.z<.8?vec4(0.,0.,1.,0.):sp.h.y>-4.?vec4(1.,0.,0.,0.):vec4(0.,1.,0.,0.):sp.b.y>30.?vec4(0.,1.,0.,0.):vec4(0.,0.,0.,1.);bool dark=k.x>.5||k.w>.5;c=vec3(dark?uDraw>.5?mix(.8,1.,smoothstep(.14,.42,q)):clamp(q,.1,1.):1.);ink=0.;l=dark?q:1.;
        if(uDraw<.5){c=uShade[sp.o*5+(k.x>.5?0:k.y>.5?1:k.z>.5?2:3)];l=dot(c,vec3(.3,.59,.11));c=(mix(vec3(l),c,1.12)*uGain-.5)*1.1+.51;}}      // never seen: plain paper in the grey of her hair or her clothes, or in their colour if she is shown as a photograph
      if(gone&&uSkin>.5){float oth;shares(k,oth,sp);c=coat(sp,k,oth,c,l,uDraw,1.,head?uFade[H]*(1.-smoothstep(1.3,1.55,sp.h.z)):0.,head?0.:uFade[H+1]*within(sp.rb));}}
    else gone=false;
    if(!gone&&uSkin>.5)c=painted(sp,at,u,c,l,uDraw);}
  vec2 f=(css()-vec2(8.,9.)-uFront.xy)/uFront.zw;if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.&&texture2D(uInk,vec2(f.x,f.y*.5+.5)).a>.5)c*=.72;
  gl_FragColor=vec4(clamp(c,0.,1.),ink);}`;
export const uniforms = T => ({ uMem: { value: null }, uMemK: { value: null }, uHold: { value: new T.Vector4() }, uKnow: { value: new T.Vector4() }, uShade: { value: Array.from({ length: 10 }, () => new T.Vector3(.5, .5, .5)) } });
