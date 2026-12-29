/* Whoever stands before the camera, as a paper cut-out in the picture. (Owner: self) */
import { PLACE, BAYER } from './look.js';
import { GLSL } from './skin.js';
import { DRAWN, RECALL } from './glass.js';
export const KID = `varying vec2 vU;uniform sampler2D uInk;uniform vec4 uFront;${PLACE}${BAYER}${GLSL}${DRAWN}${RECALL}
void main(){vec2 u=vec2(1.-vU.x,vU.y),at=uCrop.xy+vU*uCrop.zw;float ink=0.,l=1.,her=0.,what=0.;vec3 c=vec3(1.);bool known=uHold.x+uHold.z>0.||uGlass>0.;
  vec2 pad=uHandsOn>.5?texture2D(uHands,u).rg:vec2(0.);float grain=b8(floor(css()/2.));Spot sp;if(known||uSkin>.5)sp=spotAt(at);
  bool shown=false;if(known){int H=sp.o*2;vec4 z,k;
    if(uHold[H]*smoothstep(.1,.45,pad.g)>grain&&sp.h.z<mix(1.4,1.03,smoothstep(-6.,-10.,sp.h.y))&&within(sp.rh)>.5){vec2 r=memAt(sp.o,true,sp.rh);k=texture2D(uMemK,r);if(whole(r)&&recall(texture2D(uMem,r),k,c,ink,l,her)){shown=true;if(uSkin>.5&&her>0.){float oth;shares(k,oth,sp);c=mix(c,coat(sp,k,oth,c,l,uDraw,1.,uFade[H]*(1.-smoothstep(1.3,1.55,sp.h.z)),0.),her);}}}      // her head behind a hand or an arm, as it was before that came; all the rest of her stays as the camera shows it
    if(!shown&&uGlass>grain&&pad.g>.4){vec2 m=texture2D(uSeg,u).rg;vec4 w=texture2D(uKinds,u);bool cloth=pad.r<.5&&m.x>.5&&(w.w>.5||sp.h.z<1.1||sp.h.z<1.8&&w.x>.35);
      float ax=abs(sp.b.x);bool chest=uFade[H+1]>.5&&sp.b.z<1.14&&sp.b.y<50.&&ax<mix(26.,9.5,smoothstep(33.,41.,sp.b.y));      // on this sheet the shoulders lie at 28 to 38, the neck at 35 to 47
     
      if(uHold[H+1]>.5&&chest){vec2 r=memAt(sp.o,false,sp.rb);k=texture2D(uMemK,r);if(whole(r)&&recall(texture2D(uMem,r),k,c,ink,l,her)&&her>.5&&(ax<17.||k.w>.4)){shown=true;if(uSkin>.5){float oth;shares(k,oth,sp);c=coat(sp,k,oth,c,l,uDraw,1.,0.,uFade[H+1]*within(sp.rb));}}}      // and her chest
      if(!shown&&!cloth&&!(chest&&ax<mix(18.,8.5,smoothstep(30.,37.,sp.b.y))&&m.x>.5)){      // what of her chest has never been seen stays as the camera shows it, with the arm before it: better than a hole in her
        discard;}}}
  if(!shown){what=drawnAt(u,c,ink,l);if(what<.5)discard;if(what>1.5&&uSkin>.5)c=painted(sp,at,u,c,l,uDraw);}
  vec2 f=(css()-vec2(8.,9.)-uFront.xy)/uFront.zw;if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.&&texture2D(uInk,vec2(f.x,f.y*.5+.5)).a>.5)c*=.72;
  gl_FragColor=vec4(clamp(c,0.,1.),ink);}`;
export const uniforms = T => ({ uMem: { value: null }, uMemK: { value: null }, uHold: { value: new T.Vector4() }, uGlass: { value: 0 } });
