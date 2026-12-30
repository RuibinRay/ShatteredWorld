// Shattered Worlds - tests for Hero Stories (js/lore/*). Paste into the console of a running game, or load with:
//   await import('/tools/lore-test.js')
// Saves of this tab stay in memory and the game stands still, so reload the page afterwards.
//   await LT.all()         everything below (about three minutes); returns the list of complaints (empty = all right).
//                          await LT.all(['es'], ['thorn'])   only these languages, only the people of these realms
//   LT.paper('thorn')      the stories as data: a page for every hero, whole, plain letters, ties only to people who have a page
//   await LT.words('es')   fetches a language's file (the game itself does so when somebody chooses it); once is enough, before LT.pages
//   LT.pages('es', 'sky')  every page of a realm drawn in a language: nothing cut off, nothing sticking out of its box
//   LT.realms('es')        the texts about the realms, page by page with L: all of them told, every page ending with a sentence
//   LT.book('es')          the tab of the book: every chapter as after the end of the story mode, and as before it
//   LT.keys()              the way there and back: M in hero select, the tabs, the ring of faces, Esc
//   LT.over('es')          a page opened with M lies over everything of hero select, in every mode
(function () {
  if (window.LT) return; const SW = window.SW, G = SW.game, mem = {}, P = Storage.prototype;
  P.setItem = function (k, v) { mem[k] = String(v); }; P.getItem = (g => function (k) { return k in mem ? mem[k] : g.call(this, k); })(P.getItem); P.removeItem = function (k) { delete mem[k]; }; P.clear = function () {};
  window.requestAnimationFrame = () => 0; G.manual = true; SW.audio.sfx = () => {}; SW.audio.music = () => {}; G.saveGame = () => {}; if (SW.store) SW.store.save = () => {};

  const V = SW.versus, I = SW.input, D = SW.data, HR = D.heroes, L = SW.lore, ui = SW.ui, S = SW.stories, F = SW.font;
  const LT = window.LT = { bad: [], drawn: 0 }, no = (...a) => { const s = a.join(' '); if (LT.bad.indexOf(s) < 0) LT.bad.push(s); };
  const flat = s => String(s).replace(/\s+/g, ''), short = s => { s = String(s); return '"' + (s.length > 60 ? s.slice(0, 57) + '...' : s) + '"'; };
  const tabOf = r => (r === 'book' ? L.order.length : L.order.indexOf(r)), people = r => (L.ui.list ? L.ui.list(r) : []);
  const setLang = l => { if (l !== 'en' && !LT.has[l]) no('the words of', l, 'are not loaded: await LT.words first'); SW.i18n.lang = l; SW.i18n.cache.clear(); };
  LT.has = {}; LT.words = l => (l === 'en' || LT.has[l] ? Promise.resolve() : new Promise((ok, bad) => { const c = document.createElement('script'); c.src = 'js/lang/' + l + '.js'; c.onload = () => { LT.has[l] = true; ok(); }; c.onerror = () => bad(new Error(c.src)); document.head.appendChild(c); }));
  // how wide a text is that is drawn exactly like this (SW.textW would translate it first)
  const wide = s => { const l = SW.i18n.lang; SW.i18n.lang = 'en'; try { return SW.textW(s); } finally { SW.i18n.lang = l; } };

  // draws the screen once and notes every text and every box
  const cv = document.createElement('canvas'); cv.width = SW.W; cv.height = SW.H; const ctx = cv.getContext('2d');
  function look(o) {
    Object.assign(S, o); const T = [], B = [], R = [], wraps = [], art = SW.art, t0 = SW.text, p0 = ui.panel, r0 = art.rect, w0 = SW.wrap, e0 = console.error; LT.drawn++;
    art.rect = function (c, col, x, y, w, h) { R.push({ x, y, w, h }); return r0.apply(this, arguments); };
    SW.wrap = function () { const r = w0.apply(this, arguments); wraps.push(r.slice()); return r; };
    SW.text = function (c, s, x, y, col, q) {
      q = q || {}; const u = q.raw ? String(s) : SW.i18n.tr(String(s)), k = q.scale || 1, w = wide(u) * k;
      const X = q.align === 'center' ? x - w / 2 : q.align === 'right' ? x - w : x; if (u.trim()) T.push({ s: u, x: X, y, w, h: 7 * k, n: T.length + B.length });
      // and where its first letter really lands
      let at = Infinity; const d0 = c.drawImage, f0 = c.fillText, land = v => { const m = c.getTransform(); at = Math.min(at, m.a * v + m.e); };
      c.drawImage = function (img, a, b, w1, h1, dx) { land(dx); return d0.apply(this, arguments); }; c.fillText = function (str, dx) { land(dx); return f0.apply(this, arguments); };
      try { return t0.apply(this, arguments); } finally { c.drawImage = d0; c.fillText = f0; const lead = k * (F.pos[u[0]] === undefined && u[0] === ' ' ? 4 : 0); if (u.trim() && Math.abs(at - lead - X) > 2) no(SW.i18n.lang, 'stands', Math.round(at - lead - X), 'points beside its place:', short(u)); }
    };
    ui.panel = function (c, x, y, w, h) { B.push({ x, y, w, h, n: T.length + B.length }); return p0.apply(this, arguments); };
    console.error = e => { no('drawing', S.hero || '', String(e && e.stack || e).slice(0, 200)); };
    S.open = true; try { S.draw(ctx); } finally { SW.text = t0; ui.panel = p0; art.rect = r0; SW.wrap = w0; console.error = e0; }
    if (!S.open) no('the screen closed itself while drawing', JSON.stringify(o));
    // a text broken into lines is drawn with all of its lines or not at all: a line whose text is nowhere complete was cut off
    const seen = new Set(T.map(t => t.s)), all = wraps.map(r => r.every(l => !l.trim() || seen.has(l)));
    const cut = T.filter(t => { let mine = false; for (let i = 0; i < wraps.length; i++) if (wraps[i].indexOf(t.s) >= 0) { if (all[i]) return false; mine = true; } return mine; });
    return { T, B, R, cut };
  }
  const whole = (where, cut) => { if (cut.length) no(where, 'is cut off after:', short(cut[cut.length - 1].s)); };
  // no text lies on another one
  const clear = (where, T) => T.forEach((a, i) => T.forEach((b, k) => { if (k > i && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) no(where, 'lies on another text:', short(a.s), short(b.s)); }));
  // a text is inside every box it touches, and inside the screen
  function boxed(where, T, B, loose) {   // (loose: may lie across the edge of a box that was there before)
    T.forEach(t => {
      if (t.x < 0 || t.x + t.w > SW.W || t.y + t.h > SW.H) no(where, 'leaves the screen:', short(t.s));
      B.forEach(b => {
        if (t.x + t.w <= b.x || t.x >= b.x + b.w || t.y + t.h <= b.y || t.y >= b.y + b.h) return;
        if (b.n > t.n) no(where, 'is covered by something drawn later:', short(t.s));
        else if (!loose && (t.x < b.x || t.x + t.w > b.x + b.w || t.y < b.y || t.y + t.h > b.y + b.h)) no(where, 'sticks out of its box:', short(t.s));
      });
    });
    if (SW.i18n.lang !== 'zh') T.forEach(t => { const c = [...t.s].find(ch => ch !== ' ' && F.pos[ch] === undefined); if (c) no(where, 'a letter the font lacks:', c, short(t.s)); });
  }
  // the whole of s stands there: as it was written, or translated as a whole. (A rule for short messages, like "{0} beat {1} {2}", must not
  // change single words in an English sentence.) Only labels may be put together from translated pieces, if no English word is left between them
  const has = (where, what, T, s, label) => {
    const all = flat(T.map(t => t.s).join('')), d = SW.i18n.dict[SW.i18n.lang], p = label ? SW.i18n.tr(s) : '', own = p && (p === s || !/\b(of|the|and|in)\b/i.test(p)) ? p : (d && d.get(s)) || s;
    if (all.indexOf(flat(s)) < 0 && all.indexOf(flat(own)) < 0) no(where, what, 'is cut or half translated:', short(s));
  };

  // ================= on paper =================
  LT.paper = function (realm) {
    const R = L.realms[realm]; if (!R || L.order.indexOf(realm) < 0) no('no realm', realm);
    else if (!R.name || !R.sub || !R.col || !R.hi || !(R.desc && R.desc[0])) no('realm', realm, 'is not complete');
    const ids = realm === 'thorn' ? D.heroOrder.filter(id => HR[id].thorn) : people(realm);
    ids.forEach(id => {
      const h = L.heroes[id]; if (!h) { no(id, 'has no page'); return; }
      if (h.realm !== realm) no(id, 'stands in', h.realm);
      ['name', 'title', 'place', 'element', 'side', 'origin', 'quote'].forEach(k => { if (!h[k]) no(id, 'has no', k); });
      const all = [h.title, h.place, h.element, h.side, h.origin, h.quote].concat(h.story), words = h.story.join(' ').split(/\s+/).length;
      if (words < 700) no(id, 'story of only', words, 'words');
      all.forEach(s => { if (/[^\x20-\x7e]/.test(s)) no(id, 'not plain letters:', short(s)); if (/\*|#|^(Age|Look|Kit|Origin|Story|Quote):|^- /.test(s)) no(id, 'a working line of the book:', short(s)); });
      // where the face is in the portrait (96 x 128): the grid cuts a window of 46 x 45 around it, which must lie inside the picture
      const f = h.face; if (realm === 'thorn' && !(f && f[0] >= 23 && f[0] <= 73 && f[1] >= 22 && f[1] <= 105)) no(id, 'has no place for the face');
      const t = L.ties[id] || []; if (t.length < 5) no(id, 'has only', t.length, 'ties');
      t.forEach((q, i) => { if (!L.heroes[q.to]) no(id, 'a tie to nobody:', q.name); if (q.to === id || t.findIndex(z => z.to === q.to) !== i) no(id, 'a tie twice or to himself:', q.name); if (!q.rel || !q.line) no(id, 'an empty tie:', q.name); });
    });
    const none = Object.keys(HR).filter(id => (HR[id].clan || D.heroOrder.indexOf(id) >= 0) && !L.heroes[id] && !/^itsuki/.test(id)); if (none.length) no('heroes without a page:', none.join(' '));
    return ids.length;
  };

  // ================= drawn =================
  LT.pages = function (lang, realm) {
    setLang(lang); const tab = tabOf(realm), ids = people(realm), R = L.realms[realm]; if (!R) { no('no realm', realm); return 0; } const f0 = SW.frame;
    // the faces of the realm, the one under the cursor told about below
    ids.forEach((id, i) => {
      const h = L.heroes[id], w = lang + ' grid ' + id, { T, B, cut } = look({ view: 'grid', tab, focus: 'grid', idx: i, hero: null });
      boxed(w, T, B); whole(w, cut); clear(w, T); has(w, 'title', T, h.title.split(',')[0], true); has(w, 'element', T, h.world ? '' : h.element, true); has(w, 'side', T, h.world ? '' : h.side.split(/[;,]/)[0], true); has(w, 'quote', T, h.quote);
      // (the Convergence has the short name that hero select gives him too)
      if (!T.some(t => (t.s === L.ui.nameOf(id) || (id === 'convergence' && t.s === 'Conv.')) && t.y < 162)) no(w, 'the name under the face is cut'); if (!i) has(w, 'name of the realm', T, R.sub, true);
    });
    // the tabs: every name whole, and room for the arrows beside the chosen one
    SW.frame = 0; for (let i = 0; i <= L.order.length; i++) {
      const w = lang + ' tab ' + i, { T, B } = look({ view: 'grid', tab: i, focus: 'tabs', idx: 0, chap: 0 }), row = T.filter(t => t.y === 28), a = row.filter(t => t.s === '<' || t.s === '>'), n = row.filter(t => a.indexOf(t) < 0);
      boxed(w, row, B); L.order.map(r => L.realms[r].name).concat('THE BOOK').forEach(s => { if (!n.some(t => t.s === SW.i18n.tr(s))) no(w, 'is cut:', s); });
      if (a.length !== 2) no(w, 'has', a.length, 'arrows'); a.forEach(t => n.forEach(q => { if (t.x < q.x + q.w + 1 && t.x + t.w + 1 > q.x) no(w, 'an arrow lies on', q.s); }));
    }
    SW.frame = f0;
    ids.forEach(id => {
      const h = L.heroes[id], w = lang + ' story ' + id, rows = new Map(); let last = -1;
      // the story, read from top to bottom
      for (let y = 0; y < 9000; y += 200) {
        const { T, B, cut } = look({ view: 'hero', hero: id, tab, page: 'story', scroll: y, tie: 0, trail: [] }), col = T.filter(t => t.x >= 118 && t.y > 36 && t.y < 252);
        if (!y) { const side = T.filter(t => col.indexOf(t) < 0); boxed(w, side, B); clear(w, side); whole(w, cut.filter(t => t.x < 116)); if (!T.some(t => t.s === L.ui.nameOf(id) && t.x < 116)) no(w, 'the name is cut'); has(w, 'title', T, h.title, true); has(w, 'element', T, h.element, true); }
        col.forEach(t => { rows.set((t.y + y) * 1000 + Math.round(t.x), t.s); if (t.x + t.w > 466) no(w, 'too wide:', short(t.s)); }); if (rows.size === last) break; last = rows.size;
      }
      const all = [...rows.keys()].sort((a, b) => a - b).map(k => ({ s: rows.get(k) }));
      has(w, 'side', all, h.side.split(' ').slice(-2).join(' ')); [h.origin].concat(h.story, h.quote).forEach(p => has(w, 'a part of the story', all, p));
      // the map: every tie, the ones who name this hero too
      const n = L.ui.ties(id).length; SW.frame = 15;   // (a frame in which the blinking name in the ring is drawn)
      for (let k = 0; k < 90; k++) {
        const m = lang + ' map ' + id + ' ' + k, { T, B, R, cut } = look({ page: 'map', scroll: 0, tie: k }), c = T.map(t => /^(\d+) \/ (\d+)$/.exec(t.s)).find(q => q && T.some(t => t.s === q[0] && t.y >= 170)); if (!c) { no(m, 'no tie shown'); break; }
        const all2 = L.ui.ties(id).concat(L.ui.namedBy(id)), t = all2[k], low = T.filter(q => q.y >= 170 && q.y < 258), strip = T.find(q => q.s === SW.i18n.tr('NAMED BY')); if (+c[2] !== all2.length || +c[1] !== k + 1) no(m, 'counts', c[0], 'of', all2.length);
        const ring = T.filter(q => q.y > 60 && q.y < 170); if (k < n && !ring.some(q => q.s === L.ui.nameOf(t.to))) no(m, 'no name in the ring');
        boxed(m, low, B); boxed(m, ring, B, true); whole(m, cut); clear(m, low); has(m, 'the line', low, t.line); if (!low.some(q => q.s === t.rel.toUpperCase())) no(m, 'the word for the tie is cut:', t.rel); if (!low.some(q => q.s === L.ui.nameOf(t.to))) no(m, 'no name', t.to);
        // the word for the tie is dark: only on its coloured field can it be read
        const tag = low.find(q => q.s === t.rel.toUpperCase()); if (tag && !R.some(q => q.y <= tag.y && q.y + q.h >= tag.y + tag.h && q.x < tag.x && q.x + q.w > tag.x + tag.w && q.w <= tag.w + 8)) no(m, 'the field does not fit the word for the tie:', t.rel);
        if (k >= n) { if (!strip) no(m, 'no words before the strip'); else if (strip.x < 118) no(m, 'NAMED BY is cut'); }
        if (k + 1 >= all2.length) break;
      }
    });
    SW.frame = f0; S.open = false; setLang('en'); return ids.length;
  };

  // ================= the texts about the realms =================
  // told beside the faces, in pages that L turns, on the faces and on the tabs alike; every page ends with a sentence, and nothing is left out
  LT.realms = function (lang) {
    setLang(lang); I.down = {}; I.raw = {};
    L.order.forEach(r => ['grid', 'tabs'].forEach(focus => {
      const w = [lang, 'realm', r, 'on the', focus === 'grid' ? 'faces' : 'tabs'].join(' '), pages = []; Object.assign(S, { open: true, from: 'title', view: 'grid', tab: tabOf(r), focus, idx: 0, hero: null, trail: [], skip: false, held: null });
      for (let k = 0; k < 40; k++) {
        const { T, B, cut } = look({}), box = T.filter(t => t.x >= 10 && t.x < 282 && t.y >= 162 && t.y < 256), s = box.filter(t => t.y >= 176).map(t => t.s).join(' '), num = box.map(t => /^(\d+)\/(\d+)$/.exec(t.s)).find(Boolean); if (pages.some(q => q.s === s)) break;
        boxed(w, T, B); whole(w, cut); clear(w, T); pages.push({ s, num, key: box.some(t => t.s === SW.i18n.tr('L: page')) }); if (!/[.!?]["')]*$/.test(s)) no(w, 'page', pages.length, 'ends in the middle of a sentence:', '"...' + s.slice(-40) + '"'); press('dash');
      }
      if (S.focus !== focus || S.view !== 'grid') no(w, 'L leads away from the text'); L.realms[r].desc.forEach(p => has(w, 'the text', pages, p));
      pages.forEach((q, k) => { if (pages.length > 1 && !(q.key && q.num && +q.num[1] === k + 1 && +q.num[2] === pages.length)) no(w, 'page', k + 1, 'of', pages.length, 'does not say which it is and that L turns it'); if (pages.length < 2 && (q.key || q.num)) no(w, 'speaks of pages, but has one'); });
    }));
    S.open = false; setLang('en'); return L.order.length;
  };

  // ================= the tab of the book =================
  LT.book = function (lang) {
    setLang(lang); const tab = tabOf('book'), tale = SW.tale, b0 = tale && tale.bookOpen; if (!b0) { no('no story mode'); return 0; } const name = c => (c.n ? c.n + '. ' : '') + c.title;
    try {
      [true, false].forEach(open => L.book.forEach((c, i) => {
        tale.bookOpen = () => open; const w = [lang, 'chapter', c.n, open ? 'open' : 'closed'].join(' '), rows = new Map(); let last = -1;
        for (let y = 0; y < 6000; y += 150) {
          const { T, B, cut } = look({ view: 'grid', tab, focus: open ? 'read' : 'list', chap: i, cscroll: y, hero: null }), col = open ? T.filter(t => t.x >= 168 && t.y > 82 && t.y < 254) : [];
          if (!y) { const rest = T.filter(t => col.indexOf(t) < 0); boxed(w, rest, B); clear(w, rest); whole(w, cut.filter(t => col.indexOf(t) < 0)); if (open) L.book.forEach(q => { if (!T.some(t => t.s === name(q) && t.x < 160)) no(w, 'a title in the list is cut:', q.title); }); if (open) has(w, 'the head', T, c.title); }
          col.forEach(t => { rows.set((t.y + y) * 1000 + Math.round(t.x), t.s); if (t.x + t.w > 465) no(w, 'too wide:', short(t.s)); }); if (rows.size === last) break; last = rows.size;
        }
        if (open) { const all = [...rows.keys()].sort((a, b) => a - b).map(k => ({ s: rows.get(k) })); c.text.forEach(p => has(w, 'a part of the text', all, p)); }
      }));
    } finally { tale.bookOpen = b0; S.open = false; setLang('en'); } return L.book.length;
  };

  // ================= by keys =================
  const press = k => { I.down[k] = true; G.tick(); G.tick(); I.down[k] = false; G.tick(); G.tick(); };
  LT.keys = function () {
    setLang('en'); const ids = D.heroOrder.filter(id => HR[id].thorn), shut = SW.lockedVs || (() => false), before = ids.map(shut).join(); I.down = {}; I.raw = {};
    // the title menu, then I to the tab, then along the faces
    if (G.scene === 'title') {
      const at = ui.titleItems(G).findIndex(x => x[1] === 'stories'); ui.title.sel = at; S.open = false; S.view = 'grid'; S.tab = 0; S.focus = 'grid'; press('confirm');
      if (!S.open) no('Hero Stories does not open from the title menu'); else {
        for (let i = 0; i < tabOf('thorn'); i++) press('special'); if (S.tab !== tabOf('thorn') || S.view !== 'grid') no('I does not lead to the tab of The Thorn King');
        S.idx = 0; const seen = []; ids.forEach((id, i) => { press('confirm'); if (S.view === 'hero') seen.push(S.hero); if (S.view === 'hero') press('pause'); if (i < ids.length - 1) press('right'); }); if (seen.join() !== ids.join()) no('along the faces came', seen.join(' '));
        press('pause'); press('pause'); if (S.open || G.scene !== 'title') no('Esc does not lead back to the title menu');
      }
    }
    // M in hero select, on both sides of the choice
    [0, 1].forEach(step => ids.forEach(id => {
      const ix = D.heroOrder.indexOf(id); V.open(G); V.mode = 'pvp'; V.fmt = 0; V.phase = 'pick'; V.step = step; V.pick = step ? [3, ix] : [ix, 3]; V.t = 99; G.tick(); G.tick();
      press('map'); if (!S.open || S.hero !== id || S.page !== 'story') { no('M on', id, 'does not open the page'); S.open = false; return; }
      press('confirm'); if (S.page !== 'map') no(id, 'J does not open the map'); press('pause'); if (!S.open || S.page !== 'story') no(id, 'Esc on the map does not lead back to the story'); press('pause');
      if (S.open || V.phase !== 'pick' || V.step !== step || V.pick[step] !== ix) no(id, 'Esc does not lead back to hero select');
    }));
    if (ids.map(shut).join() !== before) no('reading has opened a hero'); return ids.length;
  };

  // ================= over hero select =================
  // A page opened with M is the only thing on the screen, so drawing it once more changes nothing. What later files draw on hero select (the
  // marks of the skill kinds, js/clash-ui.js) has to wait until the page is closed, and is there again then.
  LT.over = function (lang) {
    setLang(lang); I.down = {}; I.raw = {}; const c = G.ctx.canvas, ids = D.heroOrder.filter(id => HR[id].thorn).concat('kael', 'itsuki'), CU = SW.clashUI; let n = 0;
    const shot = () => G.ctx.getImageData(0, 0, c.width, c.height).data;
    const apart = (a, b) => {   // where two pictures differ, in points of the game's 480 x 270; '' = nowhere. (The painting behind the page lets 1 or 2 of 255 through: not counted.)
      const k = c.width / SW.W, w = c.width, far = i => Math.abs(a[i] - b[i]) > 8; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let i = 0; i < a.length; i += 4) if (far(i) || far(i + 1) || far(i + 2)) { const x = (i / 4) % w, y = Math.floor(i / 4 / w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return x1 < 0 ? '' : [x0, y0, x1, y1].map(v => Math.round(v / k)).join(' ');
    };
    const page = (where) => { G.render(); const a = shot(); S.draw(G.ctx); const d = apart(a, shot()); n++; if (d) no(where, 'something lies over the page, in the field', d); };
    // the modes, as the game's own menu goes through them; in those with two choices the second one too, and in fights the teams of three
    const modes = []; V.open(G); V.mode = 'pvb'; for (G.tick(); modes.indexOf(V.mode) < 0 && modes.length < 40; press('right')) modes.push(V.mode); if (modes.length < 8) no('the menu shows only these modes:', modes.join(' '));
    const ways = []; modes.forEach(m => (/^(pvb|pvp|bvb)$/.test(m) ? [[0, 0], [0, 1], [1, 0], [1, 1]] : m === 'train' ? [[0, 0], [0, 1]] : [[0, 0]]).forEach(([fmt, step]) => ways.push([m, fmt, step])));
    ways.forEach(([mode, fmt, step], k) => ids.forEach((id, i) => {
      if (k && i % 5) return; const ix = D.heroOrder.indexOf(id), w = [lang, mode, fmt ? '3 vs 3' : '1 vs 1', step ? 'second choice' : 'first choice', id].join(' ');
      V.open(G); V.mode = mode; V.fmt = fmt; V.entry = 0; G.tick(); G.tick(); press('confirm'); if (V.phase !== 'pick') { no(w, 'J does not lead to hero select but to', V.phase); return; }
      V.step = step; V.pick = step ? [3, ix] : [ix, 3]; G.tick(); press('map'); if (!S.open || S.from !== 'vs' || S.hero !== id) { no(w, 'M does not open the page'); S.open = false; return; }
      page(w + ' story'); press('confirm'); page(w + ' map'); press('pause'); press('pause'); if (S.open || V.phase !== 'pick') { no(w, 'Esc does not lead back to hero select'); S.open = false; return; }
      if (CU && CU.on) { G.render(); const a = shot(); CU.on = false; G.render(); CU.on = true; if (!apart(a, shot())) no(w, 'hero select has lost the marks of the skill kinds'); }
    }));
    LT.modes = modes; V.fmt = 0; V.mode = 'pvb'; V.phase = 'menu';
    setLang('en'); return n;
  };

  LT.all = async function (langs, realms) {
    LT.bad.length = 0; LT.keys(); (realms || L.order).forEach(r => LT.paper(r));
    for (const l of langs || ['en', 'es', 'zh']) { await LT.words(l); LT.realms(l); LT.book(l); (realms || L.order).forEach(r => LT.pages(l, r)); LT.over(l); } return LT.bad;
  };
})();
