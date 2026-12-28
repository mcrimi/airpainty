/* The plain pages: one shader shows the sheet on its table, the paint and the lines, with the same paper and the same e-ink as the stage (sheet.js). */
(function (root) {
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `#define TEX texture2D
precision highp float;
uniform sampler2D cam,art,ink,map,sheet,old;uniform vec2 size;uniform float cell,camOn,see,flash,rim;uniform vec4 page,crop;uniform vec2 hov;
${AirSheet.GLSL}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float I(vec2 p){return 1.-texture2D(ink,(p-page.xy)/page.zw).r;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);float k=cell*.5,g=max(1.,floor(k));vec2 q=floor(p/g),m=(q+.5)*g;
  vec4 t=sheetAt(sheet,p/k);vec3 s=t.xyz,o,c=vec3(1.);float b=k==1.?t.w:dotAt(sheet,q),far=outside(p,page)/k,l=1.;
  if(camOn>.5){vec2 v=(m-crop.xy)/crop.zw;c=texture2D(cam,vec2(1.-v.x,v.y)).rgb;l=lum(c);}
  if(far<0.){
    vec2 u=(m-page.xy)/page.zw;vec4 a=texture2D(art,u);
    float who=(1.-smoothstep(.04,.62,l))*see*camOn;                            // whoever stands behind the sheet shows through as a pale shadow
    c=a.rgb*(1.-.1*who)+(1.-.17*who)*(1.-a.a);
    vec4 z=texture2D(map,u);float id=floor(z.r*255.+.5)+floor(z.g*255.+.5)*256.;if(id>.5&&(id==hov.x||id==hov.y))c=under(c,p/k);
    vec2 e=vec2(k*1.1,k*.45);float near=.25*(I(p+e)+I(p-e)+I(p+vec2(-e.y,e.x))+I(p+vec2(e.y,-e.x)));
    o=inked(printed(c,s,b,q),lineAt(I(p),near,s),s);
    if(rim>0.)o*=1.+.05*smoothstep(-2.,0.,far);
  }else o=table(camOn>.5?printed(mix(vec3(l),c,.5)*.84+.08,s,b,q):TRAY*(1.+s.x*.012),outside(p-vec2(4.,7.)*k,page)/k);
  o=lit(o,s,p/size,b);
  if(rim<=0.){vec2 h=min(p,size-p)/k;o*=1.-.07*exp(-min(h.x,h.y)*.16);}
  if(flash>0.){vec3 z=texture2D(old,gl_FragCoord.xy/size).rgb;float t=stay(flash,b);o=mix(mix(o,z,t),INK,(1.-smoothstep(.22,.5,lum(z)))*ghost(flash)*(1.-t));}
  gl_FragColor=vec4(o,1.);
}`;
  const UNITS = ['cam', 'art', 'ink', 'map', 'sheet', 'old'];
  class Panel {
    constructor(cv) { this.cv = cv; this.ok = false; this.kept = null; this.tex = {}; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); cv.addEventListener('webglcontextrestored', () => this.build()); this.build(); }
    build() {
      const g = this.g = this.cv.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!g) return;
      const p = g.createProgram(); for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); }
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('e-ink shader', g.getProgramInfoLog(p), g.getAttachedShaders(p).map(s => g.getShaderInfoLog(s)).join()); return; }
      g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      this.u = new Proxy({}, { get: (o, n) => o[n] ??= g.getUniformLocation(p, n) }); this.most = g.getParameter(g.MAX_TEXTURE_SIZE);
      UNITS.forEach((n, i) => { const t = this.tex[n] = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, n === 'map' ? g.NEAREST : g.LINEAR], [g.TEXTURE_MAG_FILTER, n === 'map' ? g.NEAREST : g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 0])); g.uniform1i(this.u[n], i); });
      const t = AirSheet.bake(); g.activeTexture(g.TEXTURE0 + 4); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.REPEAT); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, t.n, t.n, 0, g.RGBA, g.UNSIGNED_BYTE, t.data);
      this.kept = null; this.ok = true; this.onBuild?.();
    }
    put(n, from, w, h) {                                          // from: a picture, or numbers of fields for the map
      const g = this.g; if (!this.ok) return; g.activeTexture(g.TEXTURE0 + UNITS.indexOf(n));
      if (n === 'map') { const d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { d[i * 4] = from[i] & 255; d[i * 4 + 1] = from[i] >> 8; d[i * 4 + 3] = 255; } g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, d); return; }
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, n === 'art'); const f = n === 'art' ? g.RGBA : g.RGB; try { g.texImage2D(g.TEXTURE_2D, 0, f, f, g.UNSIGNED_BYTE, from); } catch {}
    }
    /* Keep the picture as it is now; while `flash` then goes from 1 to 0 it dissolves into the new one. */
    freeze() { const g = this.g, { width: w, height: h } = this.cv; if (!this.ok || !this.drawn) return; g.activeTexture(g.TEXTURE0 + 5); g.copyTexImage2D(g.TEXTURE_2D, 0, g.RGB, 0, 0, w, h, 0); this.kept = w + 'x' + h; }
    /* o: w, h, cell (two css pixels), page [x, y, w, h] and crop in pixels of the canvas, cam, see, hov, flash (1..0 after freeze(), without it nothing happens), rim (0: the page is the whole picture) */
    draw(o) {
      const g = this.g, u = this.u; if (!this.ok) return false; if (this.cv.width !== o.w || this.cv.height !== o.h) { this.cv.width = o.w; this.cv.height = o.h; }
      g.viewport(0, 0, o.w, o.h); g.uniform2f(u.size, o.w, o.h); g.uniform1f(u.cell, o.cell); g.uniform4f(u.page, ...o.page); g.uniform4f(u.crop, ...(o.crop || [0, 0, 1, 1])); g.uniform1f(u.camOn, o.cam ? 1 : 0); g.uniform1f(u.see, o.see || 0); g.uniform2f(u.hov, o.hov?.[0] || 0, o.hov?.[1] || 0); if (!o.flash || this.kept !== o.w + 'x' + o.h) this.kept = null; g.uniform1f(u.flash, this.kept ? Math.min(1, o.flash) : 0); g.uniform1f(u.rim, o.rim || 0);
      g.drawArrays(g.TRIANGLES, 0, 3); return this.drawn = true;
    }
  }
  root.AirPaper = { Panel };
})(window);
