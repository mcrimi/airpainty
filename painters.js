/* Painters: several children on one device, each with their own pictures, colors, stickers, masks, toys and videos. There is no server and no account: everything lies in this
   browser under the name "air-paint", and what belongs to a painter carries their mark (p2, p3 ...). The first painter has none, so all that was painted before there were
   painters is simply theirs. Clearing it all up again is here too. The first half only knows names and is there before app.js; the second half uses app.js, but only later. */
(function (root) {
  const HEAD = 'air-paint.', LIST = HEAD + 'painters', MOST = 8, MARKED = /^p\d+[./]/;
  const SHARED = /^(painters|films|lang|inside)$/;          // films says of every video whose it is; inside: old stickers were moved once, for everybody
  const FACES = ['am-s-cat', 'am-s-dog', 'am-s-bunny', 'am-s-bear', 'am-s-fox', 'am-s-panda', 'am-s-owl', 'am-s-penguin', 'am-s-frog', 'am-s-lion', 'am-s-ele', 'am-s-turtle', 'am-s-hog', 'am-s-bird', 'am-s-whale', 'am-s-fish', 'am-s-octo', 'ta-s-fly', 'ta-s-lady', 'ta-s-uni'];
  const read = () => { try { return JSON.parse(localStorage.getItem(LIST)); } catch { return null; } };
  /* Where nothing can be kept, a second painter would lose everything at the first change. Then there is one painter, and nobody is asked. */
  const keeps = (() => { try { localStorage.setItem(HEAD + 'try', 1); localStorage.removeItem(HEAD + 'try'); return true; } catch { return false; } })();
  const check = v => {
    const l = (Array.isArray(v?.list) ? v.list : []).filter((q, i, a) => q && /^(p\d+)?$/.test(q.id) && a.findIndex(w => w?.id === q.id) === i).slice(0, MOST).map(q => ({ id: q.id, pic: String(q.pic || FACES[0]) })); if (!l.length) l.push({ id: '', pic: FACES[0] });
    return { list: l, at: l.some(q => q.id === v?.at) ? v.at : l[0].id, n: Math.max(1, +v?.n || 1, ...l.map(q => +q.id.slice(1) || 1)) };      // n: marks are never used twice
  };
  let team = check(read()), id = team.at, moving = false;
  const save = () => { try { team.at = id; if (team.list.length > 1 || id) localStorage.setItem(LIST, JSON.stringify(team)); else localStorage.removeItem(LIST); } catch {} };
  const again = () => { const v = read(); if (v) team = { ...check(v), n: Math.max(team.n, +v.n || 1) }; };      // another window may have added somebody
  const mark = (q, k) => HEAD + (q && q + '.') + k, ownerOf = (k, sign = '/') => MARKED.test(k) ? k.slice(0, k.indexOf(sign)) : '';
  const t = s => (root.AirWords?.t || (s => s))(s), el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const nameOf = q => { if (q === id) return S.who.trim(); try { return String(JSON.parse(localStorage.getItem(mark(q, 'who'))) || '').trim().slice(0, 14); } catch { return ''; } };
  const painting = () => !$('app').hidden, later = (ms, p) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

  /* ---------- the round pictures ---------- */
  function face(b, pic) { const i = el('i'), c = el('canvas'); c.width = c.height = 200; stickerOn(c, pic); i.append(c); b.prepend(i); return b; }
  const kindOf = pic => STICKERS.find(s => s.id === pic)?.name || 'Painter';
  function pal(q, go) { const n = nameOf(q.id), b = face(chip({ cls: 'pal', label: n ? '' : kindOf(q.pic), slow: 1800, go }), q.pic); if (n) { b.setAttribute('aria-label', n); b.append(el('span', n)); } b.dataset.painter = q.id || 'p1'; b.setAttribute('aria-pressed', q.id === id); return b; }
  const plus = () => { const b = chip({ cls: 'pal new', label: 'New painter', slow: 1800, go: () => pickFace() }), i = el('i'); i.innerHTML = AirIcons.svg('plus'); b.append(i); return b; };
  function pals() { const d = el('div', '', 'pals'); d.append(...team.list.map(q => pal(q, () => to(q.id)))); if (team.list.length < MOST) d.append(plus()); d.classList.toggle('four', d.children.length > 6); return d; }
  /* The start page asks who is painting as soon as there is something to keep apart: after the first picture. Before that it stays as simple as it was. */
  function show(text) {
    const h = $('painters'), some = keeps && (team.list.length > 1 || (() => { try { return localStorage.getItem(mark(id, 'at')) !== null; } catch { return false; } })()); h.replaceChildren(); h.hidden = !some && !text;
    if (some) h.append(el('h2', t('Who is painting?')), pals()); if (text) { const p = el('p', text); p.setAttribute('role', 'status'); h.append(p); setTimeout(() => { if (p.isConnected) show(); }, 9000); }
    const b = $('palBtn'); if (b) { b.replaceChildren(); face(b, team.list.find(q => q.id === id).pic); }
  }

  /* ---------- the cards: they lie on the start page as well as on the picture ---------- */
  function lay(card, ...inside) {
    const app = painting(), host = $(app ? 'app' : 'poster'); if (app) { more(false); kinds(false); } if (card.parentNode !== host) host.insertBefore(card, app ? $('ghost') : null); card.replaceChildren(...inside); card.hidden = false; card.scrollTop = 0; host.classList.add('away'); spots = null;
  }
  function shut() { const was = !$('people').hidden || !$('sure').hidden; $('people').hidden = $('sure').hidden = true; if (!was) return; for (const h of ['app', 'poster']) $(h).classList.remove('away'); spots = null; (painting() ? $('palBtn') || $('app') : $('painters').querySelector('.pal[aria-pressed=true]') || $('start')).focus(); }
  const top = text => { const d = el('div', '', 'top'); d.append(el('h2', text), chip({ id: 'peopleShut', icon: 'shut', label: 'Close', go: shut })); $('people').setAttribute('aria-label', text); return d; };
  function choose() { if (busySave || moving) return; again(); lay($('people'), top(t('Who is painting?')), pals()); $('people').querySelector('[aria-pressed=true]')?.focus(); }
  function pickFace() {
    if (busySave || moving) return; again(); const free = FACES.filter(f => STICKERS.some(s => s.id === f) && !team.list.some(q => q.pic === f)).slice(0, 12), d = el('div', '', 'pals');
    d.append(...free.map(f => { const b = face(chip({ cls: 'pal', label: kindOf(f), slow: 1800, go: () => add(f) }), f); b.dataset.face = f; return b; })); lay($('people'), top(t('Choose a picture for this painter')), d); d.firstChild?.focus();
  }

  /* ---------- from one painter to the next ---------- */
  /* Whoever painted until now lets go of everything. Their picture and their video are kept, or thrown away if they are being cleared. */
  async function leave(drop) {
    for (const b of brushes.values()) b.lift(true); for (const [k, o] of fingers) { o.lost = true; letGo(o); fingers.delete(k); } if (drop) { ripple = null; rippling = false; } while (ripple) ripple(); easel.settle();
    renamed = false; more(false); kinds(false); if (!$('book').hidden) book(false); if (!$('how').hidden) how(false); if (!$('take').hidden) film.close(); if (!$('shot').hidden) closeShot();
    const cut = film.halt(drop); if (!drop) await later(3000, keepPainting()); return later(4000, cut);
  }
  /* The next one: their own things are read, and nothing of the last one is left in this page. Paint on a face belongs to that face. */
  function swap(next) {
    clearTimeout(saving); saving = 0; here = null; id = next; save(); Object.assign(S, fromStore()); fromStoreToo(); const p = obj(store.get('paint', {})); PAINT.mask = obj(p.mask); PAINT.toy = obj(p.toy); PAINT.name = Array.isArray(p.name) ? p.name.map(obj) : [];
    if (deep) { for (const q of [...stage.toys]) stage.dropToy(q); stage.wear('none', {}); spelled = ''; stage.sketch = S.sketch; stage.grow = S.grow; const K = stage.skin; if (K) { K.settle(); K.clear(); K.log.length = 0; for (const e of K.all) e.past = []; for (const w of K.who) { w.known = [0, 0]; w.mem = {}; w.toned = false; } } }      // known: how well a face is remembered that a hand covers
    trail = []; easel.past = []; $('shelf').key = ''; hands.mode = S.way; for (const h of hands.list) { h.down = false; h.since = 0; } for (const k in taught) taught[k] = 0; for (const k in turns) delete turns[k]; note = held = null; firstHand = nobody = close = 0; begun = lastHand = now(); refresh(); show();
  }
  async function to(next) {
    shut(); again(); if (moving || busySave || next === id || !team.list.some(q => q.id === next)) return; moving = true; const app = painting(); let cut = false;
    try { if (app) { still = true; cut = await leave(); } swap(next); } finally { still = moving = false; } if (!app) return $('painters').querySelector('.pal[aria-pressed=true]')?.focus(); film.mark('painter', { n: team.list.findIndex(q => q.id === id) + 1 }); if (cut) say('The recording ends here. The video is kept.', 4000); const p = openPage(S.page); for (const b of brushes.values()) b.wary = now() + 1500; return p;      // the fingers that chose the painter may still be closed: they do not paint
  }
  function add(pic) { again(); if (moving || busySave || team.list.length >= MOST) return; const q = { id: 'p' + ++team.n, pic }; team.list.push(q); save(); return to(q.id); }
  /* Back to the start page, as if nobody had come yet. */
  function home() {
    asked++; asking = 0; if (stream) stopCamera(); hands.clear(); for (const [k, b] of brushes) { b.off(); brushes.delete(k); } progress = null; for (const c of $('app').querySelectorAll('.card,#wait,#count,#ghost,#hint')) c.hidden = true; $('wait').classList.remove('gone'); lobby.state = 'new'; lobby.text = ''; guide.s = undefined; coach.hide();
    here = null; there = scene = false; hushed = flash = 0; $('app').classList.remove('away', 'quiet', 'scene'); $('poster').classList.remove('away'); $('app').hidden = true; $('poster').hidden = false; $('stage').hidden = false; $('show').prepend($('stage')); AirPoster.start(); $('start').focus();
  }

  /* ---------- deleting ---------- */
  /* A database that is still open somewhere can not go. It has been emptied before this, so nothing is lost by waiting only for a moment: it goes when the other window lets go of it. */
  const drop = name => new Promise(ok => { try { const r = indexedDB.deleteDatabase(name); r.onsuccess = r.onerror = () => ok(true); r.onblocked = () => setTimeout(ok, 700, false); } catch { ok(false); } });
  const wipe = (box, f) => { try { for (const k of Object.keys(box())) if (k.startsWith(HEAD) && f(k.slice(HEAD.length))) box().removeItem(k); } catch {} };
  async function shelves(who) {
    if (who === undefined || who === id) shelf.turn++; if (who === undefined) { shelf.mem.clear(); await shelf.run('readwrite', s => s.clear()); try { (await shelf.db)?.close(); } catch {} shelf.db = null; return drop('air-paint'); }
    for (const k of [...shelf.mem.keys()]) if (ownerOf(k) === who) shelf.mem.delete(k); for (const k of await shelf.run('readonly', s => s.getAllKeys()) || []) if (ownerOf(String(k)) === who) await shelf.run('readwrite', s => s.delete(k));
  }
  /* all: every painter, otherwise the present one. from: another window has done it, this one only has to forget. */
  async function clear(all, from) {
    if (moving) return; moving = still = true; const who = all ? undefined : id; let left = 0;
    try {
      if (painting()) await leave(true); clearTimeout(saving); saving = 0; here = null; easel.clear(); left = await film.clear(who, from); await later(6000, shelves(who)); clearTimeout(saving); saving = 0; kept.clear();
      if (all) { wipe(() => localStorage, k => !(left && k === 'films')); wipe(() => sessionStorage, () => true); team = check(null); theme = 'kpop'; kind = 'pages'; leaf = 0; cams = []; camId = null; }
      else { wipe(() => localStorage, k => !SHARED.test(k) && ownerOf(k, '.') === who); again(); team.list = team.list.filter(q => q.id !== who); team = { ...check(team), n: team.n }; }
      if (painting()) home(); shut(); swap(team.list[0].id); if (!from) tellOthers({ all: !!all, who });
    } finally { moving = still = false; }
    const rest = left ? ' ' + t('Only the videos you sent to Claude could not be deleted. They are still in My videos.') : ''; show(all ? t('Everything is cleared') + (rest && '.' + rest) : rest.trim());
  }
  async function ask(all) {
    if (busySave || moving) return; const q = team.list.find(q => q.id === id), n = nameOf(id), sent = await later(3000, film.sent(all ? undefined : id)), row = el('div', '', 'row'), p = el('p', all ? t('This deletes everything Air paint keeps in this browser: all painters, pictures, videos and settings.') : n ? t('This deletes all pictures, videos and settings of {name}.').replace('{name}', () => n) : t('This deletes all pictures, videos and settings of this painter.')), f = el('div', '', 'pals');
    f.setAttribute('aria-hidden', true); f.append(...(all ? team.list : [q]).map(q => face(el('div', '', 'pal'), q.pic))); if (sent !== null) p.append(' ' + t(sent === 'go' ? 'Videos you sent to Claude are deleted there too.' : 'Videos you sent to Claude stay there. They can not be deleted from here.'));
    const keepIt = chip({ id: 'sureNo', cls: 'red', text: 'Keep it', own: true, go: shut }); row.append(keepIt, chip({ id: 'sureYes', icon: 'bin', text: 'Yes, delete', own: true, go: () => { for (const b of row.children) b.disabled = true; clear(all); } })); $('sure').setAttribute('aria-label', t(all ? 'Clear everything' : 'Clear this painter')); lay($('sure'), f, p, row); keepIt.focus();
  }
  /* For the menu of the grown-ups. With one painter both buttons would do the same, so there is only one. */
  function menu(opt) {
    const p = el('p', t('Everything stays in this browser on this device. Nothing is sent anywhere.'), 'note'), one = team.list.length > 1 && opt('bin', 'Clear this painter', '', null, () => { more(false); ask(false); }), n = nameOf(id); if (one && n) one.append(el('small', n)); if (root.claude?.use) p.append(' ' + t('Only a video you send to Claude yourself leaves it.'));
    return [one, opt('bin', 'Clear everything', '', null, () => { more(false); ask(true); }), p].filter(Boolean);
  }
  /* Another window of the same app would put back what was deleted. It is told, and starts anew as well. */
  let line = null; try { line = new BroadcastChannel('air-paint'); line.onmessage = async ({ data: d }) => { if (!d) return; if (d.all || d.who === id) return clear(d.all, true); await film.clear(d.who, true); await shelves(d.who); again(); if (!painting()) show(); }; } catch {}
  const tellOthers = d => { try { line?.postMessage(d); } catch {} };

  root.AirWords?.on?.(() => show());
  addEventListener('DOMContentLoaded', () => { if (keeps) $('bar').append(chip({ id: 'palBtn', cls: 'pal', label: 'Painter', own: true, go: choose })); show(); $('people').addEventListener('scroll', () => { spots = null; }); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !moving) shut(); });
  root.AirPainters = {
    get id() { return id; }, get list() { return team.list; }, at: k => HEAD + (SHARED.test(k) ? '' : id && id + '.') + k, key: k => (id && id + '/') + k,
    begin() { store.set('inside', 1); $('painters').querySelector('[role=status]')?.remove(); }, show, choose, to, add, clear, ask, menu, drop,
  };
})(window);
