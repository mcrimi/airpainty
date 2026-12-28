/* Whoever stands before the camera, as a paper cut-out in the picture. (Owner: self) */
import { PLACE, BAYER } from './look.js';
import { GLSL } from './skin.js';
export const KID = `varying vec2 vU;uniform sampler2D uCam,uSeg,uInk;uniform vec4 uFront;uniform float uGain,uDraw,uNear;uniform vec2 uStep;uniform vec3 uPen[2];${PLACE}${BAYER}${GLSL}
float lum(vec2 u){return dot(texture2D(uCam,u).rgb,vec3(.3,.59,.11));}
void main(){vec2 u=vec2(1.-vU.x,vU.y);vec2 m=texture2D(uSeg,u).rg;float ink=0.;vec3 c=vec3(1.);
  if(m.x>.5){c=texture2D(uCam,u).rgb;float l=dot(c,vec3(.3,.59,.11));
    if(uDraw>.5){vec2 q=uStep*uNear;float a=(l+lum(u+q*vec2(.36,.36))+lum(u+q*vec2(-.36,.36))+lum(u+q*vec2(.36,-.36))+lum(u-q*vec2(.36,.36)))*.2*uGain,b=0.;for(int i=0;i<8;i++){float w=float(i)*.7854;b+=lum(u+q*1.7*vec2(cos(w),sin(w)))+lum(u+q*2.7*vec2(cos(w+.393),sin(w+.393)));}b*=uGain/16.;
      float d=(b-a)/(b+.12);ink=max(smoothstep(.06,.14,d),(1.-smoothstep(.06,.15,a))*smoothstep(.012,.05,d));c=vec3(mix(.8,1.,smoothstep(.14,.42,b)));}      // a pen line where it is darker than around it; dark hair and clothes only get a light grey, so that they can be coloured
    else{c=mix(vec3(l),c,1.12)*uGain;c=(c-.5)*1.1+.51;}
    if(uSkin>.5)c=painted(uCrop.xy+vU*uCrop.zw,u,c,l,uDraw);}
  else if(m.y>.15)c=vec3(1.);else if(m.y>.085)ink=1.;else discard;
  for(int i=0;i<2;i++)if(uPen[i].z>0.&&distance(css(),uPen[i].xy)<uPen[i].z*(.72+.28*b8(floor(css()/3.))))discard;
  vec2 f=(css()-vec2(8.,9.)-uFront.xy)/uFront.zw;if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.&&texture2D(uInk,vec2(f.x,f.y*.5+.5)).a>.5)c*=.72;
  gl_FragColor=vec4(clamp(c,0.,1.),ink);}`;
export const uniforms = T => ({});
