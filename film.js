/* Recording a video of the whole screen: the picture, the hands in the air, and the buttons and cards on top. There is no sound in it.
   A log of what the hand tracker saw, what was pressed and how smoothly it ran travels inside the video file, so that one file tells
   everything about a glitch. Players skip that part. The way of doing it comes from Air drums. */
(function (root) {
  const $ = id => document.getElementById(id), now = () => performance.now(), r1 = x => x == null ? null : Math.round(x * 10) / 10;
  const MOST = 180, ROOM = 29 * 1048576, WIDE = 1120;             // seconds; one kept file may hold 32 MB; pixels of the longer side
  const TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01F', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  /* A "free" box (mp4) or a "Void" element (webm) after the film: a mark, its length, then gzipped JSON. */
  async function pack(video, log) {
    const text = new Blob([JSON.stringify(log)]), data = new Uint8Array(await new Response(root.CompressionStream ? text.stream().pipeThrough(new CompressionStream('gzip')) : text).arrayBuffer());
    const mark = new Uint8Array(13), size = data.length + 13; mark.set(new TextEncoder().encode('AIRPAINT1')); new DataView(mark.buffer).setUint32(9, data.length); let head;
    if (/mp4/.test(video.type)) { head = new Uint8Array(8); new DataView(head.buffer).setUint32(0, size + 8); head.set(new TextEncoder().encode('free'), 4); } else { head = new Uint8Array(9); head[0] = 0xEC; head[1] = 1; new DataView(head.buffer).setUint32(5, size); }
    return new Blob([video, head, mark, data], { type: video.type });
  }

  /* The buttons and cards, drawn the way the browser shows them: boxes, borders, drawings, pictures and words. A page can not film itself, so this looks up where everything is and paints it again. */
  const icons = new Map(), last = new WeakMap();      // last: the drawing a button had before; it stays until the new one is ready
  function icon(el, st) {
    const v = n => st.getPropertyValue(n).trim(); let s = el.outerHTML.replace(/currentColor/g, st.color); s = s.replace(/var\((--[\w-]+)(?:,([^)]*))?\)/g, (_, n, d) => v(n) || d || '#000'); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"');
    let i = icons.get(s); if (!i) { i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s); if (icons.size > 200) icons.clear(); icons.set(s, i); } if (i.complete && i.naturalWidth) { last.set(el, i); return i; } return last.get(el) || null;
  }
  const solid = c => c && c !== 'transparent' && !/, 0\)$/.test(c);
  function draw(c, el, X, Y, k, a) {
    if (el.hidden || el.id === 'coach' || el.id === 'stage' || el.id === 'view' || el.tagName === 'VIDEO' && el.id === 'cam' || el.classList.contains('aloud')) return; const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden') return; a *= +st.opacity; if (a < .02) return;
    const r = el.getBoundingClientRect(), x = (r.left - X) * k, y = (r.top - Y) * k, w = r.width * k, h = r.height * k; c.globalAlpha = a;
    if (w > 0 && h > 0) {
      if (el.tagName === 'svg' || el.tagName === 'SVG') { const i = icon(el, st); if (i) c.drawImage(i, x, y, w, h); return; }
      const q = parseFloat(st.borderTopLeftRadius) || 0, rad = Math.min(/%/.test(st.borderTopLeftRadius) ? w * q / 100 : q * k, w / 2, h / 2), path = d => { c.beginPath(); c.roundRect(x + d, y + d, Math.max(0, w - 2 * d), Math.max(0, h - 2 * d), Math.max(0, rad - d)); };
      if (/conic/.test(st.backgroundImage)) { const g = c.createConicGradient(-Math.PI / 2, x + w / 2, y + h / 2), l = st.backgroundImage.match(/rgba?\([^)]*\)/g) || ['#fff']; l.forEach((v, i) => g.addColorStop(i / Math.max(1, l.length - 1), v)); path(0); c.fillStyle = g; c.fill(); } else if (solid(st.backgroundColor)) { path(0); c.fillStyle = st.backgroundColor; c.fill(); }
      const b = parseFloat(st.borderTopWidth) || 0; if (b && solid(st.borderTopColor)) { path(b * k / 2); c.lineWidth = b * k; c.strokeStyle = st.borderTopColor; c.stroke(); }
      const m = /^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset$/.exec(st.boxShadow); if (m) { const b = +m[2] * k; path(b / 2); c.lineWidth = b; c.strokeStyle = m[1]; c.stroke(); }
      if (el.tagName === 'CANVAS' || el.tagName === 'IMG' || el.tagName === 'VIDEO') { try { if (el.width || el.naturalWidth || el.videoWidth) c.drawImage(el, x, y, w, h); } catch {} return; }
      if (el.tagName === 'INPUT') { words(c, el.value, r, X, Y, k, st, true); return; }
    }
    for (const n of el.childNodes) if (n.nodeType === 1) draw(c, n, X, Y, k, a); else if (n.nodeType === 3 && n.nodeValue.trim()) {
      c.globalAlpha = a; const g = document.createRange(); for (const m of n.nodeValue.matchAll(/\S+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); words(c, m[0], g.getBoundingClientRect(), X, Y, k, st); } }
  }
  function words(c, s, r, X, Y, k, st, mid) { c.font = `${st.fontWeight} ${parseFloat(st.fontSize) * k}px ${st.fontFamily}`; c.fillStyle = st.color; c.textBaseline = 'middle'; c.textAlign = mid ? 'center' : 'left'; c.fillText(s, (mid ? (r.left + r.right) / 2 - X : r.left - X) * k, ((r.top + r.bottom) / 2 - Y) * k); }

  /* A video that has not been saved yet also lies in this browser's own database: closing the page must not cost it. */
  let base = null; const drawer = (mode, job) => (base ||= new Promise((ok, no) => { const q = indexedDB.open('air-paint-films', 1); q.onupgradeneeded = () => q.result.createObjectStore('films', { keyPath: 'at' }); q.onsuccess = () => { const d = q.result; d.onversionchange = () => { d.close(); base = null; }; ok(d); }; q.onerror = () => no(q.error); }))
    .then(d => new Promise((ok, no) => { const t = d.transaction('films', mode), q = job(t.objectStore('films')); t.oncomplete = () => ok(q.result ?? true); t.onerror = t.onabort = () => no(t.error); })).catch(e => { console.warn(e); return false; });
  const keep = ({ at, secs, video, log, note, by }) => drawer('readwrite', s => s.put({ at, secs, video, log, note, by })), forget = k => drawer('readwrite', s => s.delete(k.at));

  root.AirFilm = function (o) {
    const MARK = 'air-paint.films', read = () => { try { return JSON.parse(localStorage.getItem(MARK)) || []; } catch { return []; } }, films = [read()].flat().filter(k => k?.id).map(k => ({ id: String(k.id), at: +k.at || 0, secs: +k.secs || 0, by: String(k.by || ''), url: '/_blob/' + k.id }));
    const assets = o.use('assets'), remember = () => { try { const l = films.filter(k => k.id).map(({ id, at, secs, by }) => ({ id, at, secs, by })); if (l.length) localStorage.setItem(MARK, JSON.stringify(l)); else localStorage.removeItem(MARK); } catch {} };
    /* Every painter has their own videos. Those without a mark, or of somebody who is gone, are with the first one. */
    const whose = k => { const l = root.AirPainters.list; return (l.find(q => q.id === (k.by || '')) || l[0]).id; }, own = () => films.filter(k => whose(k) === root.AirPainters.id);
    let on = null, busy = false, pick = null, sure = null; drawer('readonly', s => s.getAll()).then(l => { for (const k of l || []) if (k.video?.size && !films.some(q => q.at === k.at)) films.push({ ...k, kept: true, url: URL.createObjectURL(k.video) }); films.sort((a, b) => a.at - b.at); });

    /* ---- recording ---- */
    async function start() {
      if (on || busy) return; busy = true; const app = $('app'), dry = document.createElement('canvas').getContext('2d'); for (const el of app.children) draw(dry, el, 0, 0, 1, 1); await new Promise(r => setTimeout(r, 150)); busy = false; try {      // the drawings on the buttons need a moment before the first picture
        const type = TYPES.find(q => root.MediaRecorder?.isTypeSupported(q)); if (!type) throw new Error('no recorder'); o.quiet(); const cv = document.createElement('canvas'), b = o.box(), k = WIDE / Math.max(b.w, b.h, WIDE); cv.width = Math.round(b.w * k / 2) * 2; cv.height = Math.round(b.h * k / 2) * 2;      // fixed for the whole video: some players trip over a change
        const c = cv.getContext('2d', { alpha: false }), film = cv.captureStream(30), rec = new MediaRecorder(film, { mimeType: type, videoBitsPerSecond: 1.25e6 }), t0 = now(), me = on = { rec, cv, c, film, t0, drawn: -1e9, top: null, seen: -1e9, bytes: 0, parts: [], at: Date.now(), by: root.AirPainters.id, log: { v: 1, ...o.facts(), picture: [cv.width, cv.height], frames: [], faces: [], events: [], pace: [] } };
        rec.ondataavailable = e => { if (!e.data.size) return; me.parts.push(e.data); me.bytes += e.data.size; if (me.bytes > ROOM) stop('That is as much as one video can hold.'); }; rec.onerror = () => stop('The browser stopped recording here.'); rec.onstop = () => finish(me); paint(t0); rec.start(1000);
      } catch (e) { console.warn(e); on = null; o.say('This browser can not record here. Try the latest Chrome or Safari.', 6000); } button();
    }
    function stop(why) { if (!on || on.ending) return; on.ending = true; on.why = why || ''; on.secs = (now() - on.t0) / 1000; if (on.rec.state === 'inactive') finish(on); else on.rec.stop(); }
    function finish(me) {
      if (on !== me) return me.after?.(); if (!me.ending) { me.secs = (now() - me.t0) / 1000; me.why = 'The browser stopped recording here.'; } on = null; me.film.getTracks().forEach(q => q.stop()); button(); if (me.drop || !me.bytes) return me.after ? me.after() : o.say('Nothing was recorded. Try again.', 5000);
      const video = new Blob(me.parts, { type: me.rec.mimeType.split(';')[0] }); me.log.secs = r1(me.secs); me.log.at = new Date(me.at).toISOString(); const k = { at: me.at, secs: me.secs, by: me.by, video, log: new Blob([JSON.stringify(me.log)]), url: URL.createObjectURL(video) }; films.push(k); if (!me.after) open(k, me.why); keep(k).then(ok => { k.kept = ok; me.after?.(true); });
    }
    function button() { const b = $('filmBtn'); if (!b) return; const s = on ? clock((now() - on.t0) / 1000) : ''; if (b.was === s) return; b.was = s; b.classList.toggle('on', !!on); AirWords.put(b, on ? 'Stop recording' : 'Record a video', 0, 'aria-label'); b.innerHTML = o.svg(on ? 'stop' : 'film') + (on ? `<span>${s}</span>` : ''); }
    function paint(t) {
      const me = on, { c, cv } = me, b = o.box(), k = Math.min(cv.width / b.w, cv.height / b.h), pic = o.picture(); c.globalAlpha = 1; if (Math.abs(b.w * k - cv.width) > 2 || Math.abs(b.h * k - cv.height) > 2) { c.fillStyle = '#dddcd5'; c.fillRect(0, 0, cv.width, cv.height); } c.imageSmoothingQuality = 'medium'; if (pic?.width) c.drawImage(pic, 0, 0, b.w * k, b.h * k);
      if (t - me.seen > 110) { me.seen = t; const l = me.top ||= document.createElement('canvas'); l.width = cv.width; l.height = cv.height; const app = $('app'), r = app.getBoundingClientRect(); for (const el of app.children) draw(l.getContext('2d'), el, r.left, r.top, k, 1); }      // looking everything up costs a few ms, and it seldom changes
      c.globalAlpha = 1; c.drawImage(me.top, 0, 0); c.save(); o.coach.paint?.(c, k); c.restore();
    }

    /* ---- watching, sending, saving, deleting ---- */
    const tell = s => { AirWords.put($('takeSay'), s); }, noted = () => { const s = $('takeNote').value.trim(); if (films.includes(pick) && !pick.id && s !== (pick.note || '')) { pick.note = s; keep(pick); } };
    const file = async k => k.video ? pack(k.video, { ...JSON.parse(await k.log.text()), note: k.note || '' }) : fetch(k.url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
    const WRONG = { declined: '', quota_or_state: 'There is no room left. Delete an older video first.', too_large: 'This video is too long to send. Download it instead.', rate_limited: 'Too many at once. Wait a moment and try again.', upstream_auth: 'Reload the page and sign in again to send it.' };
    async function during(text, job) { const all = $('take').querySelectorAll('button'), k = pick; noted(); all.forEach(b => { b.disabled = true; }); tell(text); let end; try { end = await job(k); } catch (e) { console.warn(e); end = WRONG[e?.code] ?? 'That did not work. Try again.'; } all.forEach(b => { b.disabled = false; }); if (pick === k && end != null) tell(end); }
    async function open(k = own().pop(), text = '') {
      noted(); if (!k) return o.say('No videos yet. The red button records one.', 4000); pick = k; sure = null; o.away(true); const v = $('takeVideo'); v.onloadedmetadata = () => { if (v.duration === Infinity) { v.ontimeupdate = () => { v.ontimeupdate = null; v.currentTime = 0; }; v.currentTime = 1e7; } }; v.onerror = () => { if (pick === k) tell('This video could not be opened.'); }; v.src = k.url;      // recorded files do not state their length: run to the end once to find it
      $('takeNote').value = k.note || ''; $('takeNoteBox').hidden = !!k.id; $('take').hidden = false; tell(text || (k.id ? 'Sent. Claude can open it when you ask in the chat.' : 'It stays in this browser until you delete it or send it.')); const row = $('takeRow'), l = own(), i = l.indexOf(k), B = (icon, text, go, cls = '') => o.chip({ icon, text, cls, own: true, go }); const a = await assets; if (pick !== k) return;
      row.replaceChildren(...[a && !k.id && B('back', 'Send to Claude', () => during('Sending', async k => { const a = await (await assets).upload(await file(k)); k.id = a.id; remember(); forget(k); setTimeout(() => pick === k && open(k, 'Sent. Now tell Claude in the chat that a video is ready.')); }), 'red'),
        B('save', 'Download', () => during('Preparing the file', async k => { const data = await file(k), d = new Date(k.at), n = q => String(q).padStart(2, '0'); return await o.give(data, `air-paint-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}.${/webm/.test(data.type) ? 'webm' : 'mp4'}`) ? 'Downloaded.' : 'Saving is not available in this view.'; })),
        i > 0 && B('prev', 'Older', () => open(l[i - 1])), i < l.length - 1 && B('next', 'Newer', () => open(l[i + 1])),
        B('fresh', 'Delete', e => { const t = e.currentTarget.lastChild; if (sure !== k) { sure = k; AirWords.put(t, 'Delete for good?'); setTimeout(() => { if (sure === k) sure = null; AirWords.put(t, 'Delete'); }, 4000); return; } during('Deleting', async k => { if (k.id) await (await assets).delete(k.id); else await forget(k); if (k.video) URL.revokeObjectURL(k.url); films.splice(films.indexOf(k), 1); remember(); pick = null; if (own().length) open(); else close(); }); }), B('shut', 'Close', close)].filter(Boolean));
    }
    function close() { noted(); pick = null; $('takeVideo').pause(); $('takeVideo').removeAttribute('src'); $('take').hidden = true; o.away(false); }

    /* Another painter comes, or everything is cleared: a recording ends at once and no card opens. Gives true when there is a video of it. */
    const halt = drop => new Promise(ok => { if (!on) return ok(false); on.after = v => ok(!!v); on.drop = drop; stop(); });
    const having = by => films.filter(k => by === undefined || whose(k) === by), slowly = p => Promise.race([p, new Promise((_, no) => setTimeout(no, 8000, new Error('too slow')))]);
    /* Videos that were sent lie with Claude, not in this browser. 'go': they can be deleted from here too, 'stay': they can not, null: there are none. */
    async function sent(by) { return having(by).some(k => k.id) ? (await assets)?.delete ? 'go' : 'stay' : null; }
    /* by: whose videos, undefined: all. from: another window has deleted them already. Gives how many of the sent ones are still there although they should not be. */
    async function clear(by, from) {
      const gone = having(by), left = [], a = gone.some(k => k.id) && await slowly(assets).catch(() => null); await Promise.all(gone.map(async k => { if (k.id && a?.delete && !from) try { await slowly(a.delete(k.id)); } catch (e) { console.warn(e); left.push(k); } })); pick = null;
      for (const k of gone) { if (left.includes(k)) continue; films.splice(films.indexOf(k), 1); if (k.video) URL.revokeObjectURL(k.url); }
      if (by !== undefined) { for (const k of await drawer('readonly', s => s.getAll()) || []) if (whose(k) === by) await forget(k); } else { await drawer('readwrite', s => s.clear()); try { (await base)?.close(); } catch {} base = null; await root.AirPainters.drop('air-paint-films'); } remember(); return left.length;
    }

    return {
      halt, sent, clear, get on() { return !!on; }, get busy() { return !!on || films.some(k => !k.id && !k.kept); }, open, close, toggle() { on ? stop() : start(); },
      /* once every refresh. gap: ms since the last one, own: ms this page worked on it. pace: [when, refreshes, longest wait, script middling, script longest], one row a second */
      frame(t, gap, own) {
        if (!on || on.ending) return; const n = now(), q = on.sec ||= { from: n, n: 0, wait: 0, sum: 0, most: 0 }; q.n++; q.wait = Math.max(q.wait, gap); q.sum += own; q.most = Math.max(q.most, own); if (n - q.from >= 1000) { on.log.pace.push([r1(n - on.t0), q.n, r1(q.wait), r1(q.sum / q.n), r1(q.most)]); on.sec = null; }
        if (n - on.drawn < 30) return; on.drawn = n; paint(n); button(); if (n - on.t0 > MOST * 1000) stop('Three minutes is the most one video can hold.');
      },
      /* what the hand tracker saw: [when, tracking ms, then per hand: right?, score, x y z of 21 points] and the faces: [when, how near, x, y] */
      hands(t, ms, r) { if (!on) return; const row = [r1(t - on.t0), r1(ms)]; r.landmarks.forEach((l, i) => { const h = r.handedness[i]?.[0]; row.push([h?.categoryName === 'Right' ? 1 : 0, Math.round((h?.score || 0) * 100), ...l.flatMap(q => [Math.round(q.x * 1e4), Math.round(q.y * 1e4), Math.round(q.z * 1e3)])]); }); on.log.frames.push(row); },
      face(t, ms, list) { if (on) on.log.faces.push([r1(t - on.t0), r1(ms), ...list.map(f => [r1(f.x), r1(f.y), Math.round(f.near * 100) / 100])]); },
      mark(type, d) { if (on) on.log.events.push({ t: r1(now() - on.t0), type, ...d }); },
    };
  };
})(window);
