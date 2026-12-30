/* Hand tracking, and the mirror (who stands there, and which way each face looks), each on a thread of its own, so that the picture and the pointer never wait for it, and Motion, which knows where a finger
   is between two tracked pictures. The page loads this file as a script and starts it a second time as the worker. */
(function (root) {
  /* The tracking library reports usage metrics to Google by default. Nothing here should leave the device, so refuse that call. */
  if (root.fetch) {
    const net = root.fetch.bind(root);
    root.fetch = (url, opts) => /^https:\/\/odml\.pa\.googleapis\.com\//.test(url?.url || url) ? Promise.reject(new TypeError('metrics are off')) : net(url, opts);
  }
  const now = () => performance.now(), page = typeof document !== 'undefined';

  /* o: {at: folder of the library, wasm: Blob, data: the networks}. look(picture, t) gives {landmarks, handedness} */
  const build = o => o.mirror ? mirror(o) : o.kinds ? kinds(o) : handsOf(o), QUICK = 18;                 // ms that the large network may take to run on every picture
  async function handsOf(o) {
    const lib = await import(o.at + 'vision_bundle.js');
    let url = URL.createObjectURL(o.wasm);
    try { await fetch(url); } catch { url = o.at + 'vision_wasm_internal.wasm'; }
    const canvas = (w, h) => page ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h), blank = canvas(640, 360); blank.getContext('2d').fillRect(0, 0, 640, 360);
    const make = async delegate => {
      const own = canvas(1, 1), q = { delegate, ms: 1e9, lost: false }; own.addEventListener('webglcontextlost', () => { q.lost = true; });      // the library itself finds no hands from then on and says nothing
      q.m = await lib.HandLandmarker.createFromOptions({ wasmLoaderPath: o.at + 'vision_wasm_internal.js', wasmBinaryPath: url }, {
        canvas: own, baseOptions: { modelAssetBuffer: o.data.slice(), delegate }, runningMode: 'VIDEO', numHands: 2,                  // exactly two: with a slot free the slow hand search runs on every frame
        minHandDetectionConfidence: .5, minHandPresenceConfidence: .4,
        minTrackingConfidence: .85 });                           // really an overlap limit: lower values drop a hand when two meet on one drum
      for (let i = 0; i < 5; i++) { const t = now(); q.m.detectForVideo(blank, i + 1); if (i > 1) q.ms = Math.min(q.ms, now() - t); await new Promise(r => setTimeout(r)); }      // first runs compile shaders; judge it by the later ones
      return q;
    };
    let best = null;
    try { best = await make('GPU'); } catch (e) { console.warn('GPU tracking unavailable, using the processor', e); }
    if (!best || best.ms > 45) { const cpu = await make('CPU'); if (!best || cpu.ms < best.ms) { best?.m.close(); best = cpu; } else cpu.m.close(); }
    let last = 10;
    return { ms: best.ms, delegate: best.delegate, close: () => best.m.close(),
      look(img, t) { if (best.lost) throw new Error('the graphics chip was taken away'); const r = best.m.detectForVideo(img, last = Math.max(last + 1, t)); return { landmarks: r.landmarks, handedness: r.handedness }; } };
  }

  /* Networks travel as base64 in a JSON file, the weights of the largest one as half floats. Here they become what they were. */
  async function unpack(blob) {
    const J = JSON.parse(await blob.text()), b = atob(J.data || J.task), raw = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) raw[i] = b.charCodeAt(i); if (!J.halves) return raw;
    const wide = new Uint32Array(65536); for (let i = 0; i < 65536; i++) { const sign = (i & 32768) << 16 >>> 0; let e = i >> 10 & 31, m = i & 1023; if (!e && m) { e = 1; while (!(m & 1024)) { m <<= 1; e--; } m &= 1023; } else if (!e) { wide[i] = sign; continue; } wide[i] = (sign | (e + 112) << 23 | m << 13) >>> 0; }
    const out = new Uint8Array(J.size), v = new DataView(out.buffer); let from = 0, to = 0; for (let k = 0; k <= J.halves.length; k += 2) { const at = J.halves[k] ?? J.size, n = J.halves[k + 1] || 0; out.set(raw.subarray(from, from + at - to), to); from += at - to; to = at; for (let i = 0; i < n; i++, from += 2, to += 4) v.setUint32(to, wide[raw[from] | raw[from + 1] << 8], true); } return out;
  }
  const kit = async o => {
    const lib = await import(o.at + 'vision_bundle.js'); let url = URL.createObjectURL(o.wasm); try { await fetch(url); } catch { url = o.at + 'vision_wasm_internal.wasm'; }
    const canvas = (w, h) => page ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h);
    return { lib, canvas, files: { wasmLoaderPath: o.at + 'vision_wasm_internal.js', wasmBinaryPath: url },
      /* On the graphics chip if that is fast, else on the processor. The first runs compile shaders, so the later ones count, unless the chip turns out to be none.
         A browser gives a worker four connections to the chip and takes away the oldest when it needs a fifth, so whoever loses hands its own back at once. */
      best: async (make, use, blank, only) => {
        const drop = q => { q.m?.close(); q.own.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); };
        let win = null; for (const delegate of only || ['GPU', 'CPU']) {
          if (win && win.ms < 30) break; const own = canvas(1, 1), q = { delegate, ms: 1e9, lost: false, own, drop: () => drop(q) }; own.addEventListener('webglcontextlost', () => { q.lost = true; });
          try { q.m = await make(own, delegate); for (let i = 0; i < 5; i++) { const t = now(); use(q.m, blank, i + 1); const ms = now() - t; if (i) q.ms = Math.min(q.ms, ms); if (i && ms > 250) break; await new Promise(r => setTimeout(r)); } } catch (e) { console.warn(delegate + ' mirror unavailable', e); drop(q); continue; }
          if (!win || q.ms < win.ms) { win?.drop(); win = q; } else drop(q);
        } if (!win) throw new Error('the mirror did not start'); return win;
      } };
  };
  /* A very small copy of the picture, a few times a second, for measuring how bright things are. */
  const glance = canvas => { const cv = canvas(64, 36), c = cv.getContext('2d'); let at = -1e9; return img => { if (now() - at < 400) return null; at = now(); c.drawImage(img, 0, 0, 64, 36); return { w: 64, h: 36, d: c.getImageData(0, 0, 64, 36).data }; }; };
  /* What every part of a person is: hair, bare skin, face or clothes, from the large network. look(picture, t) gives {mask, d: four numbers for each place (hair, skin, face, clothes; anything else she wears or holds counts a quarter in each), w, h, tiny, ms}.
     Every number follows its new value slowly when the two are close and at once when they are far apart, so that borders stand still and hands are still followed. */
  async function kinds(o, k) {
    k ||= await kit(o); const { lib, canvas } = k, N = 256, sq = canvas(N, N), c = sq.getContext('2d'), data = await unpack(o.looks); c.fillRect(0, 0, N, N); c.imageSmoothingQuality = 'high'; let soft = null, W = 0, H = 0; const tiny = glance(canvas);
    const net = await k.best((canvas, delegate) => lib.ImageSegmenter.createFromOptions(k.files, { canvas, baseOptions: { modelAssetBuffer: data.slice(), delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false }), (m, img, t) => m.segmentForVideo(img, t, r => r.confidenceMasks[0].getAsFloat32Array()), sq, o.sync ? ['CPU'] : o.mirror ? ['GPU'] : null); let last = 10;
    return { ms: net.ms, delegate: net.delegate, late: false, drop: () => net.drop(), get lost() { return net.lost; },
      look(img, t, how) {
        if (net.lost) throw new Error('the graphics chip was taken away'); const t0 = now(), w = N, h = Math.round(N * (how?.form || img.height / img.width)); c.drawImage(img, 0, 0, N, N); let out = null; if (w !== W || h !== H) { W = w; H = h; soft = null; } const fresh = !soft; soft ||= new Float32Array(w * h * 5);
        net.m.segmentForVideo(sq, last = Math.max(last + 1, t), r => {
          const M = r.confidenceMasks, L = [0, 1, 2, 3, 4].map(i => M[i].getAsFloat32Array()), kw = M[0].width, kh = M[0].height, d = new Uint8Array(w * h * 4), mask = new Uint8Array(w * h);
          for (let y = 0; y < h; y++) { const fy = Math.max(0, Math.min(kh - 1.001, (y + .5) * kh / h - .5)), y0 = fy | 0, p = fy - y0; for (let x = 0; x < w; x++) { const j = y0 * kw + Math.min(kw - 1, (x + .5) * kw / w | 0), i = y * w + x; let rest = 1; for (let n = 0; n < 5; n++) { const a = L[n], v = a[j] * (1 - p) + a[j + kw] * p, s = i * 5 + n, e = v - soft[s], q = soft[s] = fresh ? v : soft[s] + e * Math.min(1, .3 + .9 * Math.abs(e)); if (n) { d[i * 4 + n - 1] = q * 255; rest -= q; } else { mask[i] = 255 - q * 255; rest -= q; } } if (rest > .02) for (let n = 0; n < 4; n++) d[i * 4 + n] = Math.min(255, d[i * 4 + n] + rest * 64); } }
          out = { d, mask, w, h };
        }); out.tiny = tiny(sq); out.ms = now() - t0; return out;
      } };
  }
  /* o.face: bundle of networks, o.person: the quick cut-out network, o.looks and o.body (may be missing): files with the large networks for the parts of a person and for the shoulders.
     look(picture, t) gives {mask, w, h, faces: [{m: 4x4 matrix in cm, open, blink, smile, brow}], ms} and, as far as there is any, kinds (see above), body {p: 33 points x, y, z, how sure, w: the same in metres}, tiny (a small copy of the picture) and
     late: true if the large network is too slow here to run on every picture; then it needs a thread of its own, see start() */
  async function mirror(o) {
    const k = await kit(o), { lib, canvas, files } = k, blank = canvas(640, 360); blank.getContext('2d').fillRect(0, 0, 640, 360);
    const cut = (m, img, t) => {                                    // the mask comes back as large as the picture; a fifth of it holds all there is to know
      let out = null; m.segmentForVideo(img, t, r => { const k = r.confidenceMasks[r.confidenceMasks.length - 1], a = k.getAsFloat32Array(), W = k.width, H = k.height, s = Math.max(1, Math.max(W, H) / 256), w = Math.round(W / s), h = Math.round(H / s), mask = new Uint8Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0, j = Math.min(H - 1, (y + .5) * s | 0) * W; x < w; x++, i++) mask[i] = a[j + Math.min(W - 1, (x + .5) * s | 0)] * 255; out = { mask, w, h }; }); return out;
    };
    const maybe = async (blob, what, make) => { if (blob) try { return await make(); } catch (e) { console.warn('no ' + what, e); } return null; };
    const face = await k.best((canvas, delegate) => lib.FaceLandmarker.createFromOptions(files, { canvas, baseOptions: { modelAssetBuffer: o.face.slice(), delegate }, runningMode: 'VIDEO', numFaces: 2, minFaceDetectionConfidence: .5, minFacePresenceConfidence: .4, minTrackingConfidence: .5, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true }), (m, img, t) => m.detectForVideo(img, t), blank);
    const person = await k.best((canvas, delegate) => lib.ImageSegmenter.createFromOptions(files, { canvas, baseOptions: { modelAssetBuffer: o.person.slice(), delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false }), cut, blank);
    const body = await maybe(o.body, 'shoulders', async () => { const data = await unpack(o.body); return k.best((canvas, delegate) => lib.PoseLandmarker.createFromOptions(files, { canvas, baseOptions: { modelAssetBuffer: data.slice(), delegate }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 }), (m, img, t) => m.detectForVideo(img, t), blank); });
    let big = person.delegate === 'GPU' || o.sync ? await maybe(o.looks, 'parts', () => kinds(o, k)) : null, late = !!o.looks && !big; if (big && big.ms > QUICK && !o.sync) { big.drop(); big = null; late = true; } let pace = 0;
    let last = 10, turn = 0; const small = canvas(16, 9), sc = small.getContext('2d'), tiny = glance(canvas), want = { jawOpen: 'open', eyeBlinkLeft: 'bl', eyeBlinkRight: 'br', mouthSmileLeft: 'smile', browInnerUp: 'brow' }, often = ms => !body ? 0 : ms < 9 ? 1 : ms < 25 ? 2 : 3; let rest = often(body?.ms), took = body?.ms || 0;      // shoulders move less than faces: a slow machine, or one that has become slow, looks at them less often
    return { ms: (big || person).ms + face.ms + (body ? body.ms / rest : 0), delegate: [(big || person).delegate, face.delegate, body?.delegate].join('+'), late, close() { for (const q of [person, face, body, big]) q?.drop(); },
      look(img, t) {
        if (person.lost || face.lost || body?.lost || big?.lost) throw new Error('the graphics chip was taken away'); last = Math.max(last + 1, t); const t0 = now(), s = Math.min(1, 640 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s); if (small.width !== w || small.height !== h) { small.width = w; small.height = h; } sc.drawImage(img, 0, 0, w, h);
        let out; if (big) { const q = big.look(small, last); out = { mask: q.mask, w: q.w, h: q.h, kinds: { d: q.d, w: q.w, h: q.h, t, tiny: q.tiny, ms: q.ms } }; pace += (q.ms - pace) * .05; if (pace > QUICK * 2 && !o.sync) { big.drop(); big = null; late = true; } } else out = cut(person.m, small, last);
        const r = face.m.detectForVideo(small, last), parts = [now() - t0];
        out.faces = r.facialTransformationMatrixes.map((m, i) => { const f = { m: Array.from(m.data) }; for (const c of r.faceBlendshapes[i]?.categories || []) if (want[c.categoryName]) f[want[c.categoryName]] = c.score; f.blink = Math.min(f.bl || 0, f.br || 0); return f; });
        if (rest && turn++ % rest === 0) { const t1 = now(), q = body.m.detectForVideo(small, last); took += (now() - t1 - took) * .1; rest = often(took); const p = q.landmarks[0], m = q.worldLandmarks[0]; out.body = p ? { p: p.flatMap(a => [a.x, a.y, a.z, a.visibility ?? 1]), w: m.flatMap(a => [a.x, a.y, a.z]) } : null; }
        out.tiny = tiny(small);
        out.late = late; out.t = t; out.ms = now() - t0; out.parts = [...parts, out.ms]; return out;
      } };
  }

  if (!page) {                                                  // this is the worker
    let eye = null;
    root.onmessage = async ({ data: d }) => {
      try {
        if (d.start) { eye = await build(d.start); root.postMessage({ ready: { ms: eye.ms, delegate: eye.delegate, late: eye.late } }); }
        else { const seen = eye.look(d.img, d.t, d.how); if (seen.mask) { root.postMessage({ seen: { ...seen, img: d.img } }, [seen.mask.buffer, d.img, ...[seen.d, seen.kinds?.d].filter(Boolean).map(a => a.buffer)]); return; } root.postMessage({ seen }); }
      } catch (e) { root.postMessage({ error: String(e?.message || e) }); }
      d.img?.close?.();
    };
    root.postMessage({ hello: true });
    return;
  }

  function away(src, o) {                                       // the tracker in a worker, or a failure that says whether another way in is worth trying
    return new Promise((done, fail) => {
      const w = new Worker(src); let wait = null, met = false;
      const quit = e => { clearTimeout(clock); w.terminate(); const f = wait; wait = null; f ? f.fail(e) : fail(Object.assign(e, { met })); };
      let clock = setTimeout(() => quit(new Error('the worker does not answer')), 5000);
      w.onerror = e => { e.preventDefault?.(); quit(new Error(e.message || 'the worker did not load')); };
      w.onmessage = ({ data: d }) => {
        if (d.hello) { met = true; clearTimeout(clock); clock = setTimeout(() => quit(new Error('the worker is stuck')), 45000); w.postMessage({ start: o }); }
        else if (d.ready) { clearTimeout(clock); done({ ...d.ready, thread: 'worker', close: () => w.terminate(), look: (img, t, how) => new Promise((done, fail) => { wait = { done, fail }; w.postMessage({ img, t, how }, [img]); }) }); }
        else if (d.error) quit(new Error(d.error));
        else if (wait) { const f = wait; wait = null; f.done(d.seen); }
      };
    });
  }
  async function begin(o) {
    const own = new URL('track.js', document.baseURI).href;
    if (root.Worker && root.OffscreenCanvas && (root.VideoFrame || root.createImageBitmap)) for (const via of [() => own, () => URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(own)})`], { type: 'text/javascript' }))]) {
      try { return await away(via(), o); } catch (e) { console.warn('Tracking cannot run on its own thread:', e.message); if (e.met) break; }
    }
    const eye = await build(o);
    return { ms: eye.ms, delegate: eye.delegate, late: eye.late, close: eye.close || eye.drop, thread: 'page', look: async (img, t, how) => { const seen = eye.look(img, t, how); return seen.mask ? { ...seen, img } : seen; } };
  }
  /* The tracker, or the mirror. Where the large network of the mirror is too slow for every picture it gets a thread of its own and works at its own pace, a third of the time at most; what it found comes along with
     a later picture, marked with the time t of the picture it belongs to. The outline and the face never wait for it. */
  async function start(o) {
    const eye = await begin(o); if (!o.mirror || !o.looks || eye.thread === 'page') return eye;
    let side = null, tried = false, busy = false, free = 0, got = null, shut = false; const sq = new OffscreenCanvas(256, 256), c = sq.getContext('2d'); c.imageSmoothingQuality = 'high';
    const help = async () => { tried = true; try { side = await begin({ kinds: true, at: o.at, wasm: o.wasm, looks: o.looks }); if (shut || side.thread === 'page') { side.close(); side = null; } } catch (e) { console.warn('no parts', e); } }; if (eye.late) help();
    return { ...eye, close() { shut = true; eye.close(); side?.close(); },
      async look(img, t) {
        let sent = false; if (side && !busy && now() > free) { busy = sent = true; const form = img.height / img.width; c.drawImage(img, 0, 0, 256, 256); side.look(sq.transferToImageBitmap(), t, { form }).then(r => { r.img?.close(); got = { d: r.d, w: r.w, h: r.h, t, tiny: r.tiny, ms: r.ms }; free = now() + r.ms * 2; }, e => { console.warn(e); side = null; }).finally(() => { busy = false; }); }
        const seen = await eye.look(img, t); if (seen.late && !tried) help(); if (got) { seen.kinds = got; got = null; } seen.sent = sent; return seen;      // sent: this very picture is what the parts will be told of
      } };
  }

  /* A point that is seen some 30 times a second and always a little late. see() takes each sighting with the time the camera took it;
     at() says where the point is at any later moment. Fitted to real hands: follows at once when moving, calms the shaking at rest,
     and carries on along the motion with some braking. Lengths are in picture heights, times in ms. */
  const M = { rest: .1, move: .949, slow: .347, quick: .942, brake: 107, calm: .448, lively: .262, most: 130 };
  class Motion {
    see(x, y, c) {
      const s = this.p ? (c - this.c) / 1000 : 0;
      if (!this.p || s > .15 || s < 0) { this.p = [x, y]; this.c = c; this.x = x; this.y = y; this.vx = this.vy = 0; return; }
      if (!s) return;
      const ux = (x - this.p[0]) / s, uy = (y - this.p[1]) / s, m = Math.min(1, Math.hypot(ux, uy) / M.lively), a = M.rest + (M.move - M.rest) * m, b = M.slow + (M.quick - M.slow) * m;
      this.vx += (ux - this.vx) * b; this.vy += (uy - this.vy) * b; this.x += (x - this.x) * a; this.y += (y - this.y) * a;
      this.p[0] = x; this.p[1] = y; this.c = c;
    }
    at(t, out = [0, 0]) {                                        // out: a list to fill again, for those who ask for many points in every refresh
      const h = Math.min(M.most, Math.max(0, t - this.c)), e = M.brake * (1 - Math.exp(-h / M.brake)) / 1000 * Math.min(1, (Math.hypot(this.vx, this.vy) / M.calm) ** 2);
      out[0] = this.x + this.vx * e; out[1] = this.y + this.vy * e; return out;
    }
  }
  root.AirTrack = { start, Motion, unpack };
})(typeof self !== 'undefined' ? self : globalThis);
