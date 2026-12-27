'use strict';
// Shattered Worlds - THE HOLLOW CROWN, the story mode from the book (game2 world/book). Approved by the user 2026-12-04
// (game2 world/STORY-MODE-v4-DESIGN.md): 15 chapters = the book's 15 chapters, played ONLY as Kael, with 3 save slots.
// It replaces the one-campaign story mode of js/saga/ (no longer loaded; its browser save is left untouched).
//
// A chapter (js/story/chNN.js, registered with SW.tale.chapter(n, def)) is a chain of BEATS, saved one by one:
//   card    the chapter's title card                     scene  a drawn scene with dialogue (js/story/tale-scene.js)
//   page    a reading page: an interlude (pages.js)      say    lines spoken in the area, with the cast standing by
//   talk    find someone (E) and hear them out           goto   walk on to a place (dx tiles east of where the beat starts)
//   chase   catch someone who keeps slipping away         duel   one-on-one, Versus style (mayLose: the book has it lost)
//   fight   waves of enemies in the area                  learn  Kael learns moves (as the book has him earn them)
//   end     the chapter is finished
// A beat may set cast: { heroId: { dx, face } } (who stands in the area from then on), zone (the area it happens in),
// goal (the HUD line). The game saves at the start of every beat; Continue starts the beat again.
//
// Saves: slots 1-3 in localStorage 'shattered-worlds-story-slot<n>', meta (last slot, finished chapters) in
// 'shattered-worlds-story-meta'. Nothing else is touched.
// Loaded after the game; only wraps: SW.store.save/load, G.fresh, G.say, G.memory, G.minorShard, G.toTitle, every zone's
// build, SW.Zone.prototype.update, I.update, ui.titleItems / drawTitle / drawCard / drawPause / pauseUpdate.
(function () {
  const SW = window.SW, G = SW.game, D = SW.data, ui = SW.ui, I = SW.input, art = SW.art, fx = SW.fx, W = SW.W, H = SW.H, TS = 16;
  if (!G || !ui || !D || !D.heroes || !SW.store || !SW.Zone) return;
  const T = SW.tale = SW.tale || {}, HR = D.heroes, V = SW.versus;
  T.chapters = T.chapters || {};
  T.chapter = (n, def) => { def.n = n; T.chapters[n] = def; };
  const txt = (ctx, s, x, y, c, o) => SW.text(ctx, s, x, y, c, o);
  const tw = s => SW.textW(s);
  const sfx = n => { try { SW.audio.sfx(n); } catch (e) { /* no audio yet */ } };
  const on = () => !!(G.state && G.state.tale);
  T.on = on;
  const HERO = 'kael';
  const nm = id => (HR[id] ? HR[id].name : id);

  // ================= the save slots =================
  const SLOTS = 3, KEY = i => 'shattered-worlds-story-slot' + i, MKEY = 'shattered-worlds-story-meta';
  const ls = {
    get(k) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
    set(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };
  T.slot = i => { const s = ls.get(KEY(i)); return s && s.tale && HR[s.hero] ? s : null; };
  T.meta = () => ls.get(MKEY) || { last: 0, done: {} };
  const setMeta = m => ls.set(MKEY, m);
  T.used = () => { const a = []; for (let i = 1; i <= SLOTS; i++) if (T.slot(i)) a.push(i); return a; };
  T.lastSlot = () => { const m = T.meta(), u = T.used(); if (u.indexOf(m.last) >= 0) return m.last; let best = 0, at = -1; u.forEach(i => { const t = T.slot(i).tale.saved || 0; if (t > at) { at = t; best = i; } }); return best; };
  T.bookOpen = n => !!(T.meta().done || {})[n];
  const _save = SW.store.save, _load = SW.store.load;
  SW.store.save = function (o) {
    if (o && o.tale) { o.tale.saved = Date.now(); const ok = ls.set(KEY(o.tale.slot), o); const m = T.meta(); m.last = o.tale.slot; setMeta(m); return ok; }
    return _save.apply(this, arguments);
  };
  // the game's own Continue reads this: the slot saved last (the old story modes' saves are no longer loaded)
  SW.store.load = function () { const i = T.lastSlot(); return i ? T.slot(i) : null; };
  T.deleteSlot = i => { ls.del(KEY(i)); const m = T.meta(); if (m.last === i) { m.last = 0; setMeta(m); } };

  // ================= speakers and lines =================
  // a line: [speaker, text] or [speaker, text, { fx, ... }] (fx is for scenes). speaker: a hero id, 'hero' (Kael),
  // 'sys' (narration), or one of these people who are not heroes
  T.PEOPLE = Object.assign({
    vael: { name: 'Vael', sheet: 'sg_vael', col: '#b48cff' },
    conv: { name: 'The Convergence', sheet: 'conv_p', col: '#9a7cff' },
    director: { name: 'The Director', sheet: 'director', col: '#c8ccd8' },
    clerk: { name: 'The Clerk', sheet: 'clerk', col: '#a8b0c8' },
    granddad: { name: 'Grandfather', sheet: 'anvil', col: '#e0a060' },
    girl: { name: 'Yard girl', sheet: 'kid', col: '#f0c080' }
  }, T.PEOPLE || {});
  function speaker(s) {
    if (s === 'hero' || s === HERO) return 'hero';
    if (s === 'sys') return 'sys';
    if (HR[s]) { const k = 'h:' + s; if (!D.speakers[k]) { const h = HR[s]; D.speakers[k] = { name: h.name, sheet: h.sheet, pitch: h.pitch || 480, col: h.color }; } return k; }
    const p = T.PEOPLE[s];
    if (p) { const k = 't:' + s; if (!D.speakers[k]) D.speakers[k] = { name: p.name, sheet: art.sheets[p.sheet] ? p.sheet : 'citizen', pitch: 300, col: p.col }; return k; }
    return 'sys';
  }
  T.speakerInfo = s => { const k = speaker(s); if (k === 'hero') { const h = HR[HERO]; return { name: h.name, sheet: h.sheet, col: h.color }; } return k === 'sys' ? { name: '', sheet: null, col: '#5a7a9a' } : D.speakers[k]; };
  // dialogue in the area (the game's own box)
  let sayN = 0;
  function say(lines, cb) {
    if (!lines || !lines.length) { if (cb) cb(); return; }
    const id = 'tl:' + (++sayN);
    D.dialogue[id] = lines.map(l => ({ s: speaker(l[0]), t: l[1], raw: true }));
    G.say(id, () => { delete D.dialogue[id]; if (cb) cb(); });
  }
  T.say = say;
  // while a story game runs, no other system starts its own scenes, memories or shards
  const _gs = G.say; G.say = function (id) { if (on() && String(id).indexOf('tl:') !== 0) return; return _gs.apply(this, arguments); };
  const _mem = G.memory; G.memory = function () { if (on()) return; return _mem.apply(this, arguments); };
  const _ms = G.minorShard; if (_ms) G.minorShard = function () { if (on()) return; return _ms.apply(this, arguments); };
  const dlg = ui.dlg, _next = dlg.next;
  dlg.next = function (g) { _next.call(dlg, g); const ln = dlg.active && dlg.lines[dlg.i]; if (ln && ln.raw) dlg.wrapped = SW.wrap(ln.t, ln.s === 'sys' ? 420 : 372); };

  // ================= the clean map =================
  // the story plays on the game's map, cleared of what other modes put there: their people, triggers, bosses, shards,
  // locked doors and roaming enemies (a chapter brings its own)
  function keepEnt(e) {
    if (e.tl) return true;
    if (e instanceof SW.NPC || e instanceof SW.Shard || e instanceof SW.Target || e instanceof SW.Arena || e instanceof SW.Gate) return false;
    if (e instanceof SW.SavePoint || e instanceof SW.Pickup || e instanceof SW.Breakable) return true;
    if (e instanceof SW.Thing) return !e.use || /gotoZone/.test(String(e.use));
    if (e.def) return false;
    return !e.talk;
  }
  function clean(z) {
    z.triggers.length = 0;
    const late = (G.state.tale.ch > 1) || (G.state.tale.beat > 4), tip = /(^|\n)(A \/ D|[A-Z]|Hold [A-Z]( \+ [A-Z])?|[A-Z] \+ [A-Z]): /;
    z.hints = z.hints.filter(h => !/memor|shard|terminal|Sawback|skill/i.test(h.text || '') && !(late && tip.test(h.text || '')));
    z.exits.forEach(e => { delete e.need; });
    z.ents = z.ents.filter(keepEnt);
  }
  function wrapZones() {
    Object.keys(SW.zones).forEach(id => {
      const d = SW.zones[id];
      if (!d || d._tl || id === 'versus' || typeof d.build !== 'function') return;
      const b = d.build;
      d.build = function (z) { b.apply(this, arguments); if (on()) { try { clean(z); } catch (e) { console.error(e); } } };
      d._tl = true;
    });
  }
  window.addEventListener('load', wrapZones);

  // ================= places in an area =================
  const solid = c => c === '#' || c === '=';
  const standable = (z, tx, ty) => solid(z.tile(tx, ty + 1)) && z.tile(tx, ty + 1) !== '^' && !solid(z.tile(tx, ty)) && !solid(z.tile(tx, ty - 1)) && z.tile(tx, ty) !== '~' && z.tile(tx, ty - 1) !== '~';
  function groundNear(z, tx, ty0) {
    for (const dy of [0, -1, 1, -2, 2, -3, 3, 4, -4, 5, 6, -5, 7, 8, -6]) { const ty = ty0 + dy; if (ty >= 1 && ty < z.h - 1 && standable(z, tx, ty)) return ty; }
    let best = -1; for (let ty = 1; ty < z.h - 1; ty++) if (standable(z, tx, ty) && (best < 0 || Math.abs(ty - ty0) < Math.abs(best - ty0))) best = ty;   // (anywhere in the column)
    return best;
  }
  function spotNear(z, x, y, dist, dir) {
    const tx0 = Math.floor(x / TS), ty0 = Math.floor((y - 1) / TS);
    for (const d of [dist, dist + 2, dist - 2, dist + 4, dist - 4, dist + 7, dist - 6, 3]) for (const s of [dir, -dir]) {
      const tx = tx0 + s * Math.max(2, d);
      if (tx < 2 || tx > z.w - 3) continue;
      const ty = groundNear(z, tx, ty0);
      if (ty >= 0) return { tx, ty };
    }
    return { tx: Math.max(2, Math.min(z.w - 3, tx0)), ty: Math.max(1, Math.min(z.h - 3, ty0)) };
  }
  function floorSpot(z, x, y, dist, dir) {
    const ty0 = Math.floor((y - 1) / TS);
    for (const d of [dist, dist + 3, dist - 3, dist + 6, dist - 5]) { const s = spotNear(z, x, y, d, dir); if (Math.abs(s.ty - ty0) <= 2) return s; }
    return spotNear(z, x, y, dist, dir);
  }
  T.spotNear = spotNear; T.floorSpot = floorSpot;

  // ================= the running beat (rebuilt whenever an area loads) =================
  const R = T.run = { zone: null, started: -1, cast: {}, st: {}, foes: [], wave: -1, waves: null, t: 0, busy: false };
  const chap = () => T.chapters[G.state.tale.ch];
  const beat = () => { const c = chap(); return c && c.beats[G.state.tale.beat]; };
  T.chap = chap; T.beat = beat;
  // who stands in the area at this beat: the nearest beat at or before it that says so
  function castSpec() { const c = chap(); if (!c) return {}; for (let i = G.state.tale.beat; i >= 0; i--) if (c.beats[i] && c.beats[i].cast) return c.beats[i].cast; return {}; }
  function placeCast(z, spec, quiet) {
    Object.keys(R.cast).forEach(who => { if (!spec[who]) dropNpc(who, quiet); });
    Object.keys(spec).forEach(who => {
      const o = spec[who], p = G.player, have = R.cast[who];
      if (!HR[who] || (have && !o.move)) return;
      // a spot of their own: not on Kael, not on anyone else standing here
      const taken = [Math.floor(p.x / TS)].concat(Object.keys(R.cast).filter(k => k !== who).map(k => Math.floor(R.cast[k].x / TS)));
      const d0 = Math.abs(o.dx || 4), dir = (o.dx || 4) < 0 ? -1 : 1;
      let s = null;
      for (const d of [d0, d0 + 2, d0 + 4, d0 - 1, d0 + 6, d0 + 8, d0 + 11]) { const c = spotNear(z, p.x, p.y, Math.max(2, d), dir); if (taken.every(t => Math.abs(t - c.tx) > 1)) { s = c; break; } }
      if (!s) s = spotNear(z, p.x, p.y, d0, dir);
      if (have) {   // move: they come over to where Kael is now
        if (Math.abs(have.x - p.x) < 7 * TS) return;
        if (!quiet) fx.ring(have.x, have.y - 16, HR[who].color, 4, 30, 16);
        have.x = s.tx * TS + 8; have.y = (s.ty + 1) * TS; have.face = have.x < p.x ? 1 : -1;
        if (!quiet) fx.ring(have.x, have.y - 16, HR[who].color, 4, 30, 16);
        return;
      }
      const npc = new SW.NPC(HR[who].sheet, s.tx * TS + 8, (s.ty + 1) * TS, { tl: true, tlWho: who, prompt: 'Talk', talk: null });
      npc.face = o.face || (npc.x < p.x ? 1 : -1);
      z.add(npc); R.cast[who] = npc;
      if (!quiet) fx.ring(npc.x, npc.y - 16, HR[who].color, 4, 30, 16);
    });
  }
  function dropNpc(who, quiet) {
    const e = R.cast[who], z = G.zone; delete R.cast[who];
    if (!e || !z) return;
    const i = z.ents.indexOf(e); if (i >= 0) z.ents.splice(i, 1);
    if (!quiet) fx.ring(e.x, e.y - 16, HR[who] ? HR[who].color : '#ffffff', 4, 30, 16);
  }
  T.npc = who => R.cast[who];
  function newZone(z) {
    Object.assign(R, { zone: z, started: -1, cast: {}, st: {}, foes: [], wave: -1, waves: null, t: 30, busy: false });
    if (!chap()) return;
    placeCast(z, castSpec(), true);
  }
  // the beat is over: on to the next, saved
  function next() {
    const tl = G.state.tale; tl.beat++; R.started = -1; R.st = {}; R.busy = false;
    const b = beat();
    if (b && b.zone && G.zone && b.zone !== G.zone.id) { G.gotoZone(b.zone, b.spawn); return; }   // (gotoZone saves)
    G.saveGame();
  }
  T.next = next;
  // a beat in another area: go there first
  function startBeat(z, b) {
    R.started = G.state.tale.beat; R.st = {}; R.busy = false;
    if (b.cast) placeCast(z, b.cast);
    const K = KINDS[b.kind];
    if (!K) { console.warn('story: unknown beat kind', b.kind); next(); return; }
    try { K.start(z, b); } catch (e) { console.error(e); next(); }
  }
  function tick(z) {
    if (R.zone !== z) newZone(z);
    const tl = G.state.tale; tl.play = (tl.play || 0) + 1;
    const c = chap();
    if (!c) return;
    const b = beat();
    if (!b) return;
    if (T.ov || G.busy() || !G.player || G.player.dead || R.busy) return;
    if (b.zone && b.zone !== z.id) { if (R.t > 0) { R.t--; return; } R.t = 60; G.gotoZone(b.zone, b.spawn); return; }
    if (R.started !== tl.beat) { startBeat(z, b); return; }
    const K = KINDS[b.kind];
    if (K && K.tick) K.tick(z, b);
  }
  const _zu = SW.Zone.prototype.update;
  SW.Zone.prototype.update = function (g) {
    const out = _zu.apply(this, arguments);
    if (on() && G.scene === 'play' && this === G.zone && this.id !== 'versus' && G.player) { try { tick(this); } catch (e) { console.error(e); } }
    return out;
  };
  // while a beat leads, the area's exits hold Kael in (the story takes him where he needs to go)
  // (exits are checked in game.js world(); the need() below answers there)
  function lockExits(z) {
    if (z._tlLock === z) return; z._tlLock = z;
    z.exits.forEach(e => { e.need = () => !(on() && chap() && beat()); e.msg = 'Not now: the story is here.'; });
  }

  // ================= the overlay: cards, scenes and pages (drawn by js/story/tale-scene.js) =================
  // T.ov = { kind: 'card' | 'scene' | 'page' | 'end', ... }; while it is up, its keys are its own
  function openOv(o) { T.ov = Object.assign({ t: 0, i: 0, chars: 0 }, o); G.overlay = 'card'; G.card = 'tale'; }
  function closeOv() { const o = T.ov; T.ov = null; if (G.overlay === 'card' && G.card === 'tale') { G.overlay = null; G.card = null; } if (o && o.done) o.done(); }
  T.openOv = openOv; T.closeOv = closeOv;
  function sceneLine(o) { return o.lines[o.i]; }
  function ovUpdate() {
    const o = T.ov; o.t++;
    if (T.OV && T.OV[o.kind]) { T.OV[o.kind].update(o); return; }   // (js/film/film-play.js)
    const okk = I.ok() || I.hit('jump'), up = I.held('up'), down = I.held('down');
    if (o.kind === 'card' || o.kind === 'end') { if (o.t > 20 && okk) { sfx('select'); closeOv(); } return; }
    if (o.kind === 'page') {
      o.scroll = o.scroll || 0;
      if (up) o.scroll = Math.max(0, o.scroll - 3);
      if (down) o.scroll = Math.min(o.max || 0, o.scroll + 3);
      if (I.hit('left')) o.scroll = Math.max(0, o.scroll - 150);
      if (I.hit('right')) o.scroll = Math.min(o.max || 0, o.scroll + 150);
      if ((I.hit('pause') || I.ok()) && o.t > 20) { sfx('select'); closeOv(); }
      return;
    }
    if (o.kind === 'scene') {
      const ln = sceneLine(o); if (!ln) { closeOv(); return; }
      const full = (o.wrapped || []).join('').length + (o.wrapped || []).length;
      if (o.chars < full) o.chars += 1.4;
      if (I.hit('pause') && o.t > 20) { o.i = o.lines.length; sfx('back'); closeOv(); return; }   // Esc: skip the scene
      if (okk && o.t > 8) {
        if (o.chars < full) { o.chars = full; return; }
        sfx('select'); o.i++; o.chars = 0; o.t = 0;
        if (o.i >= o.lines.length) { closeOv(); return; }
        enterLine(o);
      }
    }
  }
  // a scene line may carry fx (js/story/tale-scene.js reads o.fx): flash, shake, and per-stage cues
  function enterLine(o) {
    const ln = sceneLine(o); if (!ln) return;
    const sp = T.speakerInfo(ln[0]), sys = ln[0] === 'sys';
    o.wrapped = SW.wrap(ln[1], sys ? 420 : 372); o.sp = sp; o.sys = sys;
    const f = ln[2] || {};
    o.fx = Object.assign(o.fx || {}, f.set || {});
    if (f.flash) { o.flashT = 14; o.flashCol = f.flash; }
    if (f.shake) o.shakeT = f.shake;
    if (f.sfx) sfx(f.sfx);
    if ('cue' in f) o.cue = f.cue;
  }
  T.playScene = function (stage, lines, cast, done, extra) {
    openOv(Object.assign({ kind: 'scene', stage, lines, cast: cast || [], done, fx: {} }, extra || {}));
    enterLine(T.ov);
  };
  T.showPage = function (id, done) {
    const p = (T.pages || []).find(x => x.id === id);
    if (!p) { if (done) done(); return; }
    G.state.tale.pages = G.state.tale.pages || {}; G.state.tale.pages[id] = true;
    openOv({ kind: 'page', page: p, done });
  };

  // ================= the beats =================
  const goalOf = b => {
    if (!b) return '';
    if (typeof b.goal === 'function') return b.goal();
    if (b.goal) return b.goal;
    if (b.kind === 'talk') return 'Talk to ' + nm(b.who) + ' (E)';
    if (b.kind === 'duel') return 'Beat ' + nm(b.who);
    if (b.kind === 'fight') return 'Win the fight';
    if (b.kind === 'chase') return 'Catch ' + nm(b.who);
    return '';
  };
  T.goal = function () {
    const b = beat(); let g = goalOf(b);
    if (b && b.kind === 'goto' && R.st.tx !== undefined && G.player) { const m = Math.max(0, Math.round((R.st.tx - G.player.x) / TS)); g += m > 0 ? '  (' + m + ' m east)' : ''; }
    if (b && b.kind === 'fight' && R.waves) g += '  (wave ' + Math.max(1, R.wave + 1) + ' / ' + R.waves.length + ')';
    return g;
  };
  const KINDS = T.KINDS = {
    card: { start(z, b) { R.busy = true; openOv({ kind: 'card', chap: chap(), done: next }); } },
    scene: { start(z, b) { R.busy = true; T.playScene(b.stage, b.lines, b.castScene, next); } },
    page: { start(z, b) { R.busy = true; T.showPage(b.page, next); } },
    say: { start(z, b) { R.busy = true; say(b.lines, next); } },
    learn: { start(z, b) { (b.ids || []).forEach(id => { if (D.abilities[id]) G.unlock(id); }); if (b.toast) G.toast(b.toast, '#f5c542'); next(); } },
    talk: {
      start(z, b) {
        const e = R.cast[b.who] || (placeCast(z, Object.assign({}, castSpec(), { [b.who]: { dx: b.dx || 6 } })), R.cast[b.who]);
        if (!e) { next(); return; }
        e.prompt = b.prompt || 'Talk';
        e.talk = () => { e.talk = null; R.busy = true; say(b.lines, next); return null; };
      }
    },
    goto: {
      start(z, b) { const p = G.player; R.st.tx = b.tx !== undefined ? b.tx * TS + 8 : p.x + (b.dx || 20) * TS; R.st.tx = Math.min(R.st.tx, z.pw - 3 * TS); },
      tick(z, b) { if (G.player.x >= R.st.tx - 8) { G.state.checkpoint = { zone: z.id, x: G.player.x, y: G.player.y }; if (b.lines) { R.busy = true; say(b.lines, next); } else next(); } }
    },
    // the one being chased waits ahead and slips away (b.hops: how far each time) when Kael gets close
    chase: {
      start(z, b) {
        R.st.k = 0;
        if (!R.cast[b.who]) placeCast(z, Object.assign({}, castSpec(), { [b.who]: { dx: b.hops[0] } }));
        if (b.intro) { R.busy = true; say(b.intro, () => { R.busy = false; }); }
      },
      tick(z, b) {
        const e = R.cast[b.who], p = G.player; if (!e) { next(); return; }
        e.face = -1;
        if (Math.abs(p.x - e.x) > 44 || Math.abs(p.y - e.y) > 56) return;
        const k = R.st.k, quip = (b.lines || [])[k];
        R.st.k++;
        const hop = () => {
          R.busy = false;
          if (R.st.k >= b.hops.length) { next(); return; }
          const s = spotNear(z, e.x, e.y, b.hops[R.st.k], 1);
          fx.ring(e.x, e.y - 14, HR[b.who].color, 5, 36, 18); sfx('dash');
          e.x = s.tx * TS + 8; e.y = (s.ty + 1) * TS;
          fx.ring(e.x, e.y - 14, HR[b.who].color, 4, 24, 14);
          G.state.checkpoint = { zone: z.id, x: p.x, y: p.y };
        };
        if (quip) { R.busy = true; say(quip, hop); } else hop();
      }
    },
    duel: {
      start(z, b) {
        const e = R.cast[b.who] || (placeCast(z, Object.assign({}, castSpec(), { [b.who]: { dx: 5 } })), R.cast[b.who]);
        const go = () => duel(b, e);
        if (b.intro && !R.st.tried) { R.busy = true; say(b.intro, () => { R.busy = false; go(); }); } else go();
      }
    },
    fight: {
      start(z, b) { R.wave = -1; R.waves = b.waves.map(w => { const out = []; w.forEach(([type, n]) => { for (let i = 0; i < n; i++) if (D.enemies[type]) out.push(type); }); return out; }); R.t = 40; R.foes = []; },
      tick(z, b) {
        const p = G.player;
        if (R.wave >= 0 && !R.foes.every(e => e.dead || e.gone || z.ents.indexOf(e) < 0)) return;
        if (R.t > 0) { R.t--; return; }
        R.wave++;
        if (R.wave >= R.waves.length) { R.waves = null; R.foes = []; G.addXP(b.xp || 40); if (b.win) { R.busy = true; say(b.win, next); } else next(); return; }
        R.foes = R.waves[R.wave].map((type, i) => {
          const side = (i % 2 ? -1 : 1) * (p.face || 1), s = floorSpot(z, p.x, p.y, 9 + (i >> 1) * 3, side), fly = D.enemies[type].fly;
          const e = z.enemy(type, s.tx, fly ? Math.max(1, s.ty - 3) : s.ty); e.state = 'chase'; e.tl = true;
          fx.ring(e.x, e.y - 14, '#ff3ea5', 4, 30, 16); return e;
        });
        R.t = 80; G.alert(); sfx('roar');
        G.toast('WAVE ' + (R.wave + 1) + ' / ' + R.waves.length, '#ff3ea5');
      }
    },
    end: { start(z, b) { R.busy = true; finishChapter(b); } }
  };

  // ================= duels =================
  // the rules of the old story's duels: the rival mirrors Kael's progress (js/versus.js V.duel), Versus' own balance
  // table is set aside for the fight, and the difficulty setting sets the rival's bot level and edge
  let tuned = null;
  const untune = ids => { if (!V || !V.tune) return; tuned = {}; ids.forEach(id => { tuned[id] = V.tune[id]; V.tune[id] = 1; }); };
  const retune = () => { if (!tuned) return; Object.keys(tuned).forEach(id => { if (tuned[id] === undefined) delete V.tune[id]; else V.tune[id] = tuned[id]; }); tuned = null; };
  function duel(b, e) {
    const who = b.who, dl = SW.difficulty && SW.difficulty.cur && SW.difficulty.cur(), lv = dl ? dl.id : 'medium';
    const base = b.diff || {}, d0 = base[lv] !== undefined ? base[lv] : ({ easy: 0, medium: 1, hard: 1, nightmare: 2 })[lv];
    const o = { rival: who, stage: b.stage || (SW.saga && SW.saga.stageFor ? SW.saga.stageFor(G.zone.id) : 'vs_crater'), diff: d0, hpBonus: 100,
      title: b.title || 'DUEL', rivalName: b.rivalName || nm(who).toUpperCase(), canQuit: true, full: !!b.full };
    untune([HERO, who]);
    R.busy = true; R.st.tried = true;
    let ok = false;
    try { ok = !!(V && V.duel && V.duel(Object.assign({}, o, { onEnd(result) { retune(); afterDuel(b, e, result); } }))); } catch (er) { console.error(er); }
    if (!ok) { retune(); afterDuel(b, e, 'win'); return; }   // the story must stay finishable even if Versus cannot start the fight
    // the rival's extra edge on the harder settings (power and health), as the old story duels had it
    const edge = (b.edge || 0) * (dl && dl.duelEdge !== undefined ? dl.duelEdge : 1);
    if (edge && V.f && V.f[1]) { const r = V.f[1].state; r.stats.power = (r.stats.power || 0) + Math.round(edge); }
  }
  function afterDuel(b, e, result) {
    if (result === 'win' || b.mayLose) {
      if (result === 'win') G.addXP(b.xp || 60);
      const lines = result === 'win' ? b.win : (b.lost || b.win);
      say(lines, next);
      return;
    }
    // lost a duel the story needs won: say so, and face them again (E)
    say(b.lose || [['sys', 'Get up. Try again.']], () => {
      R.busy = false;
      const npc = R.cast[b.who];
      if (npc) { npc.prompt = 'Fight'; npc.talk = () => { npc.talk = null; duel(b, npc); return null; }; }
      else duel(b, null);
    });
  }

  // ================= chapters: start, finish =================
  function setupMission(n) {
    const c = T.chapters[n];
    if (!c && n > 15) { D.missions['TL' + n] = { id: 'TL' + n, title: 'The Hollow Crown', xp: 0, creds: 0, next: null, steps: [{ id: 'goal', t: 'The story is finished. Free roam.' }] }; G.state.mission = 'TL' + n; return; }   // after the last chapter
    if (!c) { D.missions['TL' + n] = { id: 'TL' + n, title: 'Chapter ' + n, xp: 0, creds: 0, next: null, steps: [{ id: 'goal', t: 'Chapter ' + n + ' comes in a later build. Free roam.' }] }; G.state.mission = 'TL' + n; return; }
    D.missions['TL' + n] = { id: 'TL' + n, title: 'Chapter ' + n + ': ' + c.title, xp: 0, creds: 0, next: null, steps: [{ id: 'goal', get t() { return T.goal(); } }] };
    G.state.mission = 'TL' + n;
  }
  function finishChapter(b) {
    const tl = G.state.tale, n = tl.ch, c = chap();
    const m = T.meta(); m.done = m.done || {}; m.done[n] = true; setMeta(m);
    tl.done = tl.done || {}; tl.done[n] = true;
    G.addXP(c.xp || 150); G.state.creds += c.creds || 50;
    let opened = [];
    try { if (T.onChapterDone) opened = T.onChapterDone(n) || []; } catch (e) { console.error(e); }
    tl.ch = n + 1; tl.beat = 0; R.started = -1;
    setupMission(tl.ch);
    if (T.chapters[tl.ch]) { const nb = T.chapters[tl.ch].beats[0]; if (nb && nb.zone && nb.zone !== G.zone.id) { /* the next chapter takes Kael there after its card */ } }
    G.saveGame();
    openOv({ kind: 'end', n, chap: c, opened, done: () => { R.busy = false; } });
  }

  // ================= new, continue =================
  let starting = 0;
  const _fresh = G.fresh;
  G.fresh = function (hero) {
    const s = _fresh.apply(this, arguments);
    if (starting && hero === HERO) {
      s.tale = { v: 1, slot: starting, ch: 1, beat: 0, play: 0, pages: {}, done: {} };
      s.flags.name_known = true; s.mission = 'TL1';
      const c = T.chapters[1], start = (c && c.abilities) || [];
      start.forEach(id => { s.abilities[id] = true; });
    }
    return s;
  };
  function newTale(slot) {
    const c = T.chapters[1]; if (!c) return;
    wrapZones();
    const h = HR[HERO], keep = h.start;
    h.start = { zone: c.zone, spawn: c.spawn || 'start' };
    starting = slot;
    T.ov = null; Object.assign(R, { zone: null, started: -1, cast: {} });
    try { G.newGame(HERO); } finally { starting = 0; h.start = keep; }
    if (!on()) return;
    setupMission(1);
    G.saveGame();
  }
  function continueSlot(slot) {
    const s = T.slot(slot); if (!s) return;
    s.tale.slot = slot;
    wrapZones();
    T.ov = null; Object.assign(R, { zone: null, started: -1, cast: {} });
    const keep = SW.store.load; SW.store.load = () => s;
    try { G.continueGame(); } finally { SW.store.load = keep; }
    if (!on()) return;
    setupMission(G.state.tale.ch);
    if (!chap()) G.toast(G.state.tale.ch > 15 ? 'The story is finished. Free roam.' : 'Chapter ' + G.state.tale.ch + ' comes in a later build. Free roam.', '#22d3ee');
    const m = T.meta(); m.last = slot; setMeta(m);
  }
  T.newTale = newTale; T.continueSlot = continueSlot;
  const _tt = G.toTitle; G.toTitle = function () { T.ov = null; return _tt.apply(this, arguments); };

  // ================= the slot screen (title menu: New Game / Continue) =================
  const SL = T.slots = { open: false, mode: 'load', sel: 0, ask: null, t: 0, held: null, skip: false };
  T.menuOpen = () => SL.open;
  function openSlots(mode) {
    Object.assign(SL, { open: true, mode, ask: null, t: 0, skip: true });
    const u = T.used();
    if (mode === 'load') SL.sel = Math.max(0, (T.lastSlot() || u[0] || 1) - 1);
    else { let e = 0; for (let i = 1; i <= SLOTS; i++) if (!T.slot(i)) { e = i; break; } SL.sel = (e || 1) - 1; }
    sfx('select');
  }
  function slotsUpdate() {
    if (SL.skip) { SL.skip = false; return; }
    SL.t++;
    const i = SL.sel + 1, s = T.slot(i);
    if (SL.ask) {
      if (I.ok()) {
        const a = SL.ask; SL.ask = null; sfx('select');
        if (a.what === 'delete') { if (a.step === 1) { SL.ask = { what: 'delete', step: 2 }; return; } T.deleteSlot(i); sfx('back'); return; }
        if (a.what === 'over') { SL.open = false; newTale(i); }
      } else if (I.back() || I.hit('special')) { SL.ask = null; sfx('back'); }
      return;
    }
    if (I.hit('up')) { SL.sel = (SL.sel + SLOTS - 1) % SLOTS; sfx('move'); }
    if (I.hit('down')) { SL.sel = (SL.sel + 1) % SLOTS; sfx('move'); }
    if (I.hit('left') || I.hit('right')) { SL.mode = SL.mode === 'load' ? 'new' : 'load'; sfx('move'); }
    if (I.hit('special') && s) { SL.ask = { what: 'delete', step: 1 }; sfx('select'); return; }
    if (I.ok()) {
      if (SL.mode === 'load') { if (s) { SL.open = false; sfx('select'); continueSlot(i); } else sfx('deny'); return; }
      if (s) { SL.ask = { what: 'over' }; sfx('select'); return; }
      SL.open = false; sfx('select'); newTale(i); return;
    }
    if (I.back()) { SL.open = false; sfx('back'); }
  }
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const when = ms => { if (!ms) return ''; const d = new Date(ms), p = n => (n < 10 ? '0' : '') + n; return MON[d.getMonth()] + ' ' + d.getDate() + ', ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const played = f => { const m = Math.floor((f || 0) / 3600); return Math.floor(m / 60) + 'h ' + (m % 60 < 10 ? '0' : '') + (m % 60) + 'm'; };
  T.slotInfo = function (s) {
    const tl = s.tale, c = T.chapters[tl.ch], z = SW.zones[(s.checkpoint && s.checkpoint.zone) || s.zone];
    return { chap: c ? 'Chapter ' + tl.ch + ': ' + c.title : (tl.ch > 15 ? 'The story is finished' : 'Chapter ' + tl.ch + ' (coming in a later build)'),
      place: z ? z.name : '', level: 'LV ' + (s.level || 1), time: played(tl.play), saved: when(tl.saved) };
  };
  function drawSlots(ctx) {
    const L = SW.lore, col = '#b48cff';
    if (L && L.ui) L.ui.backdrop(ctx, col); else art.rect(ctx, '#05060c', 0, 0, W, H);
    txt(ctx, 'THE HOLLOW CROWN', W / 2, 10, '#e8d8ff', { align: 'center', scale: 2 });
    txt(ctx, 'The story of Kael, from the book', W / 2, 30, '#8a92b8', { align: 'center' });
    [['load', 'CONTINUE A STORY'], ['new', 'NEW STORY']].forEach(([m, lab], k) => {
      const x = W / 2 - 150 + k * 152, onT = SL.mode === m;
      ui.panel(ctx, x, 44, 148, 15, onT ? col : '#3a3d55', onT ? 0.95 : 0.7);
      txt(ctx, lab, x + 74, 47, onT ? '#ffffff' : '#8a92b8', { align: 'center' });
    });
    for (let k = 0; k < SLOTS; k++) {
      const i = k + 1, s = T.slot(i), y = 66 + k * 52, sel = SL.sel === k;
      ui.panel(ctx, 40, y, W - 80, 48, sel ? (s ? HR[HERO].color : '#8a92b8') : '#3a3d55', sel ? 0.95 : 0.7);
      txt(ctx, 'SLOT ' + i, 48, y + 5, sel ? '#f5c542' : '#8a92b8');
      if (!s) { txt(ctx, 'Empty', 48, y + 20, '#5a6078'); if (sel && SL.mode === 'new') txt(ctx, 'J: start the story here', W - 48, y + 20, '#7dffa0', { align: 'right' }); continue; }
      const f = T.slotInfo(s);
      if (L && L.ui) { ui.panel(ctx, 96, y + 4, 34, 40, HR[HERO].color, 0.9); L.ui.face(ctx, HERO, 97, y + 5, 32, 38); }
      txt(ctx, f.chap, 138, y + 6, '#ffffff', { raw: true });
      txt(ctx, f.place, 138, y + 18, '#c8ccd8', { raw: true });
      txt(ctx, f.level + '    ' + SW.i18n.tr('Played') + ' ' + f.time, 138, y + 30, '#8a92b8', { raw: true });
      txt(ctx, SW.i18n.tr('Saved') + ' ' + f.saved, W - 48, y + 6, '#5a6078', { align: 'right', raw: true });
    }
    const s = T.slot(SL.sel + 1);
    if (SL.ask) {
      ui.panel(ctx, 90, 112, 300, 56, '#ff8a8a', 0.97);
      const q = SL.ask.what === 'over' ? ['Slot ' + (SL.sel + 1) + ' already has a story.', 'Start over and erase it?']
        : SL.ask.step === 1 ? ['Delete the story in slot ' + (SL.sel + 1) + '?', ''] : ['Really delete it? This cannot be undone.', ''];
      txt(ctx, q[0], W / 2, 120, '#ffffff', { align: 'center' }); if (q[1]) txt(ctx, q[1], W / 2, 132, '#ffffff', { align: 'center' });
      txt(ctx, 'J: yes    Esc: no', W / 2, 150, '#f5c542', { align: 'center' });
    }
    txt(ctx, SL.mode === 'load' ? 'W / S: slot    J: continue    A / D: new story    ' + (s ? 'I: delete    ' : '') + 'Esc: back'
      : 'W / S: slot    J: start here    A / D: continue    ' + (s ? 'I: delete    ' : '') + 'Esc: back', W / 2, 238, '#8a92b8', { align: 'center' });
    txt(ctx, 'Saved at every step of the story.', W / 2, 250, '#5a6078', { align: 'center' });
  }

  // ================= keys =================
  const _iu = I.update;
  I.update = function () {
    const mine = SL.open || (T.ov && G.scene === 'play' && G.overlay === 'card' && G.card === 'tale');
    if (SL.held) I.now = SL.held;
    const out = _iu.apply(this, arguments);
    SL.held = null;
    if (!SL.open && G.scene === 'title' && !G.overlay && !(SW.stories && SW.stories.open) && I.ok()) {
      const it = ui.titleItems(G)[ui.title.sel], a = it && it[1];
      if (a === 'new' || a === 'continue') { openSlots(a === 'new' ? 'new' : 'load'); SL.held = I.now; I.now = {}; return out; }
    }
    // nothing reaches the old hero select or prologue any more; if anything still tries, it gets the slot screen
    if (!SL.open && (G.scene === 'select' || G.scene === 'prologue')) { G.scene = 'title'; openSlots('new'); }
    if (SL.open && G.scene === 'title') { try { slotsUpdate(); } catch (e) { console.error(e); SL.open = false; } SL.held = I.now; I.now = {}; return out; }
    if (mine && T.ov) { try { ovUpdate(); } catch (e) { console.error(e); closeOv(); } SL.held = I.now; I.now = {}; }
    return out;
  };

  // ================= drawing hooks =================
  const _dt = ui.drawTitle;
  ui.drawTitle = function (ctx, g) { _dt.apply(this, arguments); if (SL.open) drawSlots(ctx); };
  const _dc = ui.drawCard;
  ui.drawCard = function (ctx, g) {
    if (g.card !== 'tale' || !T.ov) return _dc.apply(this, arguments);
    try { if (T.draw) T.draw(ctx, T.ov); } catch (e) { console.error(e); }
  };
  // the HUD: no exits out of the story's area, and the chapter's goal on the mission line (setupMission)
  const _hud = ui.hud;
  ui.hud = function (ctx, g) { if (on() && g.zone) lockExits(g.zone); return _hud.apply(this, arguments); };

  // Esc > JOURNAL: the story so far, and the pages read (J reads one again)
  const PT = { sel: 0 };
  const pagesSeen = () => (T.pages || []).filter(p => G.state.tale.pages && G.state.tale.pages[p.id]);
  const _dp = ui.drawPause;
  ui.drawPause = function (ctx, g) {
    _dp.apply(this, arguments);
    if (!on() || ui.pm.tab !== 2) return;
    art.rect(ctx, '#0b0c18', 16, 32, W - 32, 210);
    const tl = g.state.tale; let y = 40;
    txt(ctx, 'THE STORY SO FAR', 26, y, '#f5c542'); y += 14;
    for (let n = 1; n <= 15; n++) {
      const c = T.chapters[n], done = tl.done && tl.done[n], now = n === tl.ch;
      if (!done && !now) continue;
      txt(ctx, n + '.  ' + (c ? c.title : 'Chapter ' + n) + (done ? '' : '  (now)'), 26, y, done ? '#7dffa0' : '#ffffff'); y += 11;
    }
    const ps = pagesSeen(); y += 6;
    txt(ctx, 'PAGES', 26, y, '#8a92b8'); y += 12;
    if (!ps.length) txt(ctx, 'None yet. The interludes of the book open between chapters.', 26, y, '#5a6078');
    ps.forEach((p, k) => { txt(ctx, (k === PT.sel ? '> ' : '  ') + p.title, 26, y, k === PT.sel ? '#f5c542' : '#c8ccd8'); y += 11; });
    if (ps.length) txt(ctx, 'W / S: page    J: read it again', W - 26, 230, '#8a92b8', { align: 'right' });
  };
  const _pu = ui.pauseUpdate;
  ui.pauseUpdate = function (g) {
    if (on() && ui.pm.tab === 2) {
      const ps = pagesSeen();
      if (ps.length && I.hit('down')) { PT.sel = (PT.sel + 1) % ps.length; sfx('move'); }
      if (ps.length && I.hit('up')) { PT.sel = (PT.sel + ps.length - 1) % ps.length; sfx('move'); }
      if (ps.length && I.ok()) { g.overlay = null; T.showPage(ps[PT.sel].id, null); sfx('select'); return; }
    }
    return _pu.apply(this, arguments);
  };
})();
