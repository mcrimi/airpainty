/* The camera and the two trackers: the one that follows hands, and the mirror, which cuts out whoever stands there and follows faces. */
async function bytes(url, type, onData) { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); if (!r.body) { const b = await r.arrayBuffer(); onData(b.byteLength); return new Blob([b], { type }); } const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); onData(value.length); } return new Blob(parts, { type }); }
/* The tracker wants its two networks in one uncompressed zip. The page host only serves common file types, so they travel as base64 in a JSON file and the bundle is put together here. */
function bundle(files) {
  const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const parts = [], dir = []; let at = 0; const put = (list, spec) => { const v = new DataView(new ArrayBuffer(spec.reduce((n, [s]) => n + s, 0))); let o = 0; for (const [s, x] of spec) { s === 4 ? v.setUint32(o, x, true) : v.setUint16(o, x, true); o += s; } list.push(new Uint8Array(v.buffer)); return v.byteLength; };
  for (const [name, data] of files) {
    const id = new TextEncoder().encode(name), sum = crc(data), pad = (4 - (at + 30 + id.length) % 4) % 4 + 4, start = at;       // networks must sit on 4-byte boundaries
    at += put(parts, [[4, 0x04034b50], [2, 20], [2, 0], [2, 0], [2, 0], [2, 33], [4, sum], [4, data.length], [4, data.length], [2, id.length], [2, pad]]); const extra = new Uint8Array(pad); extra[0] = extra[1] = 0xFF; extra[2] = pad - 4; parts.push(id, extra, data); at += id.length + pad + data.length;
    put(dir, [[4, 0x02014b50], [2, 20], [2, 20], [2, 0], [2, 0], [2, 0], [2, 33], [4, sum], [4, data.length], [4, data.length], [2, id.length], [2, 0], [2, 0], [2, 0], [2, 0], [4, 0], [4, start]]); dir.push(id);
  }
  const size = dir.reduce((n, b) => n + b.length, 0); put(dir, [[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]]);
  const out = new Uint8Array(at + size + 22); let o = 0; for (const b of [...parts, ...dir]) { out.set(b, o); o += b.length; } return out;
}
const unbase64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, at = f => new URL('vendor/' + f, document.baseURI).href;
/* What the hands need comes first, so that painting can begin; what cuts the child out and tells hair from face and clothes follows while they already paint. */
let files = null, making = null, coming = false, asking = 0, lastByte = 0, mirrorAt = 0;
/* What has to come: its size, and what that is on the way (MB, compressed). */
const PARTS = { 'vision_wasm_internal.wasm': [14936533, 4.3], 'hand_model.json': [10425157, 6.3], 'face_model.json': [5677164, 4], 'person_model.json': [10978151, 8.1], 'body_model.json': [7703675, 5.3] }, came = {};
const load = n => { came[n] = 0; lastByte = now(); return bytes(at(n), /wasm$/.test(n) ? 'application/wasm' : 'application/json', k => { came[n] += k; lastByte = now(); }).then(b => { came[n] = PARTS[n][0]; return b; }); };
/* How far everything is, 0 to 1. The last bit is the time the trackers need to warm up. */
const HEAVY = .86; let warm = 0;
function howFar() {
  let all = 0, have = 0; for (const n in PARTS) { if (!deep && !/wasm|hand/.test(n)) continue; const [size, mb] = PARTS[n]; all += mb; have += mb * Math.min(1, (came[n] || 0) / size); }
  const p = have / all; if (p < .999) { warm = 0; return p * HEAVY; } warm ||= now(); const steps = (tracker ? 1 : 0) + (deep && mirror ? 1 : 0), of = deep ? 2 : 1, rest = 1 - HEAVY; return steps === of ? 1 : HEAVY + rest * (steps + .9 * (1 - Math.exp((warm - now()) / 6000))) / (of + 1);
}
/* True from the moment the camera is asked for until the child stands in the picture (or it is clear that this will not happen now). */
const waitingForMe = () => !!asking || progress !== null || !!stream && deep && scene && !there && (coming || mirrorOn && !mirror || !!mirror && now() - mirrorAt < 2500);
function download() {
  if (files) return files; const mine = files = {};
  mine.hands = Promise.all([load('vision_wasm_internal.wasm'), load('hand_model.json')]); mine.hands.catch(() => { if (files === mine) files = null; });
  mine.child = mine.hands.then(() => Promise.all(['face', 'person', 'body'].map(n => deep ? load(n + '_model.json').catch(e => (console.warn(e), mine.child = null)) : null))); mine.child.catch(() => {}); return files;
}
const makeTracker = () => making ||= (async () => { if (tracker) return; progress = 0; const [wasm, model] = await download().hands; progress = 1; const data = bundle(Object.entries(JSON.parse(await model.text())).map(([n, b]) => [n + '.tflite', unbase64(b)])); tracker = await AirTrack.start({ at: at(''), wasm, data }); })().finally(() => { making = null; });
async function seeChild() {
  if (!deep || mirror || mirrorOn || coming) return; coming = true; let f = download(), l = await f.child; if (!l?.[0]) { files = null; f = download(); l = await f.child.catch(() => null); }      // once more after a hiccup
  coming = false; if (l?.[0]) makeMirror((await f.hands)[0], ...l); else if (stream && scene) say('You can paint, but the picture of you did not load. Reload the page to try again.', 7000);
}
/* The mirror: who stands there, cut out, and where their faces are. The picture that comes back is the very one it looked at, so mask, outline and child never drift apart. */
let mirror = null, mirrorOn = false, looking = false, lastLook = 0, fell = 0;
async function makeMirror(wasm, face, looks, body) {
  if (mirror || mirrorOn) return; mirrorOn = true;
  try { const J = JSON.parse(await face.text()), wide = (video?.videoWidth || 16) / (video?.videoHeight || 9) > 1.2; mirror = await AirTrack.start({ mirror: true, at: at(''), wasm, face: bundle(Object.keys(J).filter(n => n.includes('.')).map(n => [n, unbase64(J[n])])), person: unbase64(J[wide ? 'selfie_wide' : 'selfie']), looks, body }); mirrorAt = now(); }
  catch (e) { console.error(e); mirrorOn = false; if (stream && scene) say('You can paint, but the picture of you did not load. Reload the page to try again.', 7000); }
}
async function reflect(v, s, t) {
  looking = true; const eye = mirror; let r = null, img = null; lastLook = t; try { img = await createImageBitmap(v); r = await eye.look(img, t); } catch (e) { if (mirror === eye) { console.error(e); mirror = null; mirrorOn = false; eye.close(); if (fell++ < 2) seeChild(); } } looking = false; rested = now() + (late > 70 ? Math.min(90, late - 40) : 0);
  if (!r) return; if (s !== stream || !scene || still) { r.img?.close?.(); return; } if (!there) { let n = 0; for (const a of r.mask) if (a > 128) n++; if (n / r.mask.length < .012) { r.img?.close?.(); return; } there = true; ahead(); rule(); stage.open(calm); refresh(); }
  stage.see(r.img, r.mask, r.w, r.h, r.faces, r); film.face(t, now() - t, stage.faces);
}
let late = 0, rested = 0;      // how old a hand is when it is known; until when the mirror leaves the machine to the hands
let busy = null, waiting = null, lastTs = 0, shot = null, cams = [], camId = null, asked = 0;
const drop = job => { if (job) Promise.resolve(job.img).then(i => i.close?.(), () => {}); };
function grab(v) {
  const w = v.videoWidth, h = v.videoHeight;
  if (tracker.thread === 'page') { shot ||= document.createElement('canvas'); if (shot.width !== w || shot.height !== h) { shot.width = w; shot.height = h; } shot.getContext('2d').drawImage(v, 0, 0, w, h); return shot; }
  if (window.VideoFrame) try { const f = new VideoFrame(v); if (f.displayWidth === w && f.displayHeight === h && !f.rotation) return f; f.close(); } catch {} return createImageBitmap(v);
}
function onFrame(v, s, meta) {
  if (stream !== s) return; next(v, s); camNew = true; const t = Math.max(now(), lastTs + 1); lastTs = t; if (mirror && scene && !looking && !still && v.videoWidth && t - lastLook > 24 && t > rested) reflect(v, s, t);
  if (tracker && v.videoWidth) { if (Math.abs(v.videoWidth / v.videoHeight - hands.aspect) > .01) layout(); const job = { s, t, c: Math.min(t, meta?.captureTime || t - 6), img: grab(v) }; if (busy) { drop(waiting); waiting = job; } else track(job); }
}
async function track(job) {
  busy = job; let r = null; const eye = tracker;
  try { r = await eye.look(job.img.then ? await job.img : job.img, job.t); } catch (e) { if (tracker === eye) { console.error(e); tracker = null; eye.close(); makeTracker().catch(e => { console.error(e); say('Hand tracking stopped. Reload the page to start it again.', 9000); }).finally(() => { progress = null; }); } }
  busy = null; const q = waiting; waiting = null; if (q) q.s === stream && tracker ? track(q) : drop(q); if (!r || job.s !== stream) return;
  if (deep) stage.skin.hands(r.landmarks.map(l => l.map(q => [q.x, q.y])), job.t); film.hands(job.t, now() - job.t, r); late += (now() - job.t - late) * .08; if (r.landmarks.length) lastHand = now();
  hands.update(r.landmarks.map((l, i) => ({ p: l.map(q => [q.x, q.y]), score: r.handedness[i]?.[0]?.score, side: r.handedness[i]?.[0]?.categoryName })), job.t, job.c);
}
const next = (v, s) => v.requestVideoFrameCallback ? v.requestVideoFrameCallback((_, meta) => onFrame(v, s, meta)) : requestAnimationFrame(function wait() { if (stream !== s) return; if (v.currentTime !== v.seen) { v.seen = v.currentTime; onFrame(v, s); } else requestAnimationFrame(wait); });
function stopCamera() { stream?.getTracks().forEach(k => k.stop()); stream = null; video = null; crop = null; drop(waiting); waiting = null; hands.clear(); $('cam').srcObject = null; progress = null; stale = true; if (deep) stage.stand(AirArt.DOLL); if (there) { there = false; refresh(); if (scene) { rule(); stage.open(calm); } } layout(); }
async function startCamera(deviceId) {
  const n = ++asked; asking = now();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotAllowedError' }); try { sessionStorage.setItem('air-paint.asked', Date.now()); } catch {}
    const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 }, ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }) }, audio: false }); try { sessionStorage.removeItem('air-paint.asked'); } catch {}
    if (n !== asked) return s.getTracks().forEach(k => k.stop()); if (stream) stopCamera(); stream = s; asking = 0; progress = tracker ? null : 0; s.getVideoTracks()[0].onended = () => { if (stream === s) stopCamera(), say('The camera was disconnected. You can paint with a mouse or touch.', 7000); };
    const v = $('cam'); v.srcObject = s; await v.play(); video = v; layout(); cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId); camId = s.getVideoTracks()[0].getSettings().deviceId;
    next(v, s); await makeTracker(); seeChild(); progress = null; if (stream === s) lastHand = now();
  } catch (e) {
    if (n !== asked) return; asking = 0; progress = null; console.warn(e); const N = e.name; if (stream) { stopCamera(); }
    say(N === 'NotAllowedError' ? 'The camera is blocked here. Allow it for this page, or open the page in Chrome or Safari. Painting with a mouse or touch works too.' : N === 'NotFoundError' || N === 'OverconstrainedError' ? 'No camera found. You can paint with a mouse or touch.' : N === 'NotReadableError' ? 'Another app is using the camera. Close it, then choose More and Start camera.' : 'Hand tracking did not load. Check the connection, then choose More and Start camera.', 10000);
  }
}

