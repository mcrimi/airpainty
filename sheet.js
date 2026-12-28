/* The sheet everything lies on: one small baked piece of paper (tooth, light on the tooth, fine grain, clouds) and the few lines of shader
   and arithmetic that say how a colour looks when it is printed on colour e-paper. The stage, the plain pages and the buttons all use it. (Owner: paper) */
(function (root) {
  if (root.AirSheet) return;                                      // look.js and the page may both ask for it
  const N = 256, INK = [.158, .163, .168], SHEET = [.892, .884, .850], SOFT = .9;      // black and white of the panel, and how much of a colour it can show
  /* Fine even grain without any pattern in it (void and cluster, 64 x 64), worked out beforehand. */
  const BLUE = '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';
  let seed = 77; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };      // always the same paper
  /* One blur along the rows; the result lies on its side, so that four of them blur both ways twice and stand upright again. */
  function lean(a, b, r, k, m) { for (let y = 0; y < N; y++) { const o = y * N; let s = 0, x = -r; for (; x <= r; x++) s += a[o + (x & m)]; for (x = 0; x < N; x++) { b[x * N + y] = s * k; s += a[o + (x + r + 1 & m)] - a[o + (x - r & m)]; } } }
  /* Random dots, blurred twice over the edges of the tile and brought to an even strength. */
  function cloth(r) {
    let a = new Float32Array(N * N), b = new Float32Array(N * N); let z = r * 7919 + 1; for (let i = 0; i < N * N; i++) { z ^= z << 13; z ^= z >>> 17; z ^= z << 5; a[i] = z; } const m = N - 1, k = 1 / (2 * r + 1);
    for (let turn = 0; turn < 4; turn++) { lean(a, b, r, k, m); [a, b] = [b, a]; }
    let s = 0, q = 0; for (const v of a) { s += v; q += v * v; } s /= N * N; q = 1 / Math.sqrt(q / (N * N) - s * s); for (let i = 0; i < a.length; i++) a[i] = (a[i] - s) * q; return a;
  }
  let baked = null;
  /* r: height of the tooth, g: light from the upper left on it, b: grain, a: slow clouds */
  function bake() {
    if (baked) return baked; const fine = cloth(1), mid = cloth(2), felt = cloth(5), slow = cloth(22), h = new Float32Array(N * N), m = N - 1, data = new Uint8Array(N * N * 4), to = v => v < 0 ? 0 : v > 255 ? 255 : v;
    for (let i = 0; i < h.length; i++) h[i] = fine[i] * .5 + mid[i] * .5 + felt[i] * .16;
    for (let i = 0; i < 260; i++) {                                // fibres: short soft hairs, a little above or below the rest
      let x = rnd() * N, y = rnd() * N, a = rnd() * 6.283, bend = (rnd() - .5) * .09; const len = 14 + rnd() * 34, up = (rnd() < .6 ? 1 : -1) * (.5 + rnd() * .7);
      for (let t = 0; t < len; t += .7) { const k = up * Math.sin(t / len * 3.1416) * .7, i0 = x | 0, j0 = y | 0, u = x - i0, v = y - j0, o = j0 * N, q = (j0 + 1 & m) * N, i1 = i0 + 1 & m; h[o + i0] += k * (1 - u) * (1 - v); h[o + i1] += k * u * (1 - v); h[q + i0] += k * (1 - u) * v; h[q + i1] += k * u * v; x += Math.cos(a) * .7 + N; y += Math.sin(a) * .7 + N; x %= N; y %= N; a += bend * .7; }
    }
    const blue = atob(BLUE); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, o = i * 4; data[o] = to(128 + h[i] * 38); data[o + 1] = to(128 + (h[i] - h[(y + 1 & m) * N + (x + 1 & m)]) * 34); data[o + 2] = blue.charCodeAt((y & 63) * 64 + (x & 63)); data[o + 3] = to(128 + slow[i] * 42); }
    return baked = { n: N, data };
  }

  /* What both shaders share. The including shader says which way it reads a texture: #define TEX texture  or  texture2D */
  const v = a => `vec3(${a.map(n => n.toFixed(3)).join()})`;
  const GLSL = `const vec3 INK=${v(INK)},SHEET=${v(SHEET)};
/* the baked sheet at p (css pixels); x tooth, y light, z clouds, all about 0; w the grain, right only where one css pixel is one pixel */
vec4 sheetAt(sampler2D s,vec2 p){vec4 q=TEX(s,p/${N}.);q.a=TEX(s,mat2(.31,.17,-.17,.31)*p/${N}.+.37).a;return vec4(q.rga*2.-1.,q.b);}
/* the grain of the panel: one step per dot, another one for red, green and blue */
float dotAt(sampler2D s,vec2 q){return TEX(s,(floor(q)+.5)/${N}.).b;}
/* A colour the way the panel prints it: a few steps with a fine grain between them, muted, and a little deeper in the hollows of the paper. */
vec3 printed(vec3 c,vec3 s,float b,vec2 q){vec3 d=1.-clamp(c,0.,1.);c=1.-d*(1.-s.x*.1+s.z*.025);
  c+=d*(vec3(equal(vec3(mod(q.x+q.y,3.)),vec3(0.,1.,2.)))-.333)*.12;
  c=clamp(floor(c*15.+fract(vec3(b,b+.33,b+.67)))/15.,0.,1.);float l=dot(c,vec3(.3,.59,.11));return INK+mix(vec3(l),c,${SOFT})*(SHEET-INK);}
/* Lines: ink that has crept a hair into the tooth. k: ink here, near: ink around here */
float lineAt(float k,float near,vec3 s){k=mix(k,near,.46);return max(smoothstep(.12,.88,k+s.x*.14*step(.02,k)),near*(.16-s.x*.1));}
vec3 inked(vec3 o,float line,vec3 s){return mix(o,INK*(1.-s.x*.07),line);}
/* Soft light from the upper left over the whole sheet, which is never quite even, dot by dot. u: place on it, 0..1 */
vec3 lit(vec3 o,vec3 s,vec2 u,float b){return o*(1.+(b-.5)*.016+s.y*.045+s.z*.01+.022-.05*dot(u,vec2(.4,.6)));}
/* The field under the brush: a light pencil shade, light on dark paint and dark on light paint. */
vec3 under(vec3 c,vec2 p){float l=dot(c,vec3(.3,.59,.11)),h=.5+.5*sin((p.x+p.y)*.8);return mix(c,vec3(l<.42?.95:.2),(l<.42?.2:.13)+.09*h*h);}
/* Change of page, t 1..0: how much of the old picture is left at this grain, and how much of the ghost of its lines */
float stay(float t,float b){return smoothstep(b*.5,b*.5+.5,(t-.16)/.84);}
float ghost(float t){return .2*smoothstep(0.,.45,t);}
/* The table around the sheet, with its shadow. d: css pixels outside of the sheet, e: the same for a sheet moved down and right */
vec3 table(vec3 o,float e){return o*(1.-.3*(1.-smoothstep(-10.,16.,e)));}
float outside(vec2 p,vec4 r){vec2 e=max(r.xy-p,p-r.xy-r.zw);return length(max(e,0.))+min(max(e.x,e.y),0.);}
const vec3 TRAY=vec3(.795,.785,.745);
`;

  /* ---- the same paper for the buttons and cards ---- */
  const TONE = { sheet: [230, 228, 219, 3.2], tray: [214, 211, 201, 4.2] };      // colour, and how strongly the tooth shows
  function tile(kind = 'sheet', size = 128) {
    const { data } = bake(), [r, g, b, k] = TONE[kind] || TONE.sheet, cv = Object.assign(document.createElement('canvas'), { width: size, height: size }), c = cv.getContext('2d'), d = c.createImageData(size, size), z = N / size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const o = ((y * z | 0) * N + (x * z | 0)) * 4, i = (y * size + x) * 4, s = Math.round((data[o + 1] - 128) / 34 * k * .55 - (data[o] - 128) / 38 * k * .2); d.data[i] = r + s; d.data[i + 1] = g + s; d.data[i + 2] = b + s; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0); return cv;
  }
  function css(at = document.documentElement) { for (const k of ['sheet', 'tray']) at.style.setProperty('--' + k, `url(${tile(k, N).toDataURL('image/png')})`); }
  /* How a paint (#rrggbb) looks once it is on the sheet, for the paint pots. Anything else comes back as it is. */
  function ink(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex; const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), l = c[0] * .3 + c[1] * .59 + c[2] * .11;
    return '#' + c.map((v, i) => Math.round((INK[i] + (l + (v - l) * SOFT) * (SHEET[i] - INK[i])) * 255).toString(16).padStart(2, '0')).join('');
  }
  root.AirSheet = { N, GLSL, bake, tile, css, ink };
})(window);
