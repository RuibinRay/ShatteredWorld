'use strict';
// Shattered Worlds - story mode: for one fight, you are somebody else.
// The user (2026-12-27): "Play the other heroes, start with chapter 12". Kael is not in most of chapter 12's fights, so the
// story hands you the hero who is. It is a Versus duel (js/versus.js, V.duel) in front of the film's own painting, and
// Kael's save, area and place are put back as they were when it ends.
//   SW.heroPart.play(o, done)   o: { hero, rival, paint, stage, dim, secs, hp, rivalHp, task(), held(), pushed(), crown, xp }
//     (hp / rivalHp: extra health for you / the rival, to make the fight last; from: the part of your health you start
//     with; win: a fight the story wins: no clock, bring the rival down to FLOOR; big: the words of the end)
//     These are fights the story loses, so they are not won: hold out until the clock runs out (secs), or drive the rival
//     down to FLOOR of their health. The rival never falls here. If you fall: J tries again (the rival a level easier
//     each time), Esc lets the story go on. done('win' | 'lose').
//   { kind: 'parts', parts: [{ film: [scene, ...] }, { play: o }, { run: next => ..., paint }] }
//     one story step made of several: films, fights, flights. The part you are at is saved (tale.part), and the chapter's
//     steps keep their numbers, so older saves inside the chapter still open at the right place.
// Loaded after js/film/film-play.js, before the chapters.
(function () {
  const SW = window.SW, MV = window.MV, G = SW.game, V = SW.versus, T = SW.tale, D = SW.data, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!V || !V.duel || !T || !T.KINDS || !MV || !SW.film || !Y) return;
  const W = 480, H = 270, FLOOR = 0.3, L = Y.W, R = art.rect, txt = (c, s, x, y, col, o) => SW.text(c, s, x, y, col, Object.assign({ raw: true }, o)), sfx = n => { try { SW.audio.sfx(n); } catch (e) { /* no sound */ } };
  const P = SW.heroPart = { FLOOR };
  const cur = () => (G.scene === 'vs' && V.duelO && V.duelO.part) || null, name = id => MV.nameOf(id);
  const as = (f, fn) => { const k = G.state; G.state = f.state; try { return fn(); } finally { G.state = k; } };   // (a fighter's numbers are read through G.state)

  const word = o => (o.win ? L('WIN IT', '拿下') : L('HOLD OUT', '撑住'));

  // a hero with the whole kit, at the level Versus uses
  function stateOf(id) { const st = G.fresh(id); ['double_jump'].concat(D.heroes[id].kit).forEach(a => { st.abilities[a] = true; }); st.level = 10; st.flags.name_known = true; return st; }

  P.play = function (o, done) {
    const dl = SW.difficulty && SW.difficulty.cur && SW.difficulty.cur(), lv = ({ easy: 0, medium: 1, hard: 2, nightmare: 2 })[dl ? dl.id : 'medium'];
    const C = { o, max: (o.secs || 40) * 60, falls: 0, brief: 0, held: 0, low: 0, lv: lv === undefined ? 1 : lv, back: null }; C.t = C.max;
    const real = G.state, ST = SW.stages, stOn = ST ? ST.on : null; let ok = false;
    const end = r => { if (C.back) C.back(); if (ST) ST.on = stOn; if (o.crown && SW.saga && SW.saga.callLook) try { SW.saga.callLook(o.rival, false); } catch (e) { /* only a look */ } if (done) done(r); };
    if (o.crown && SW.saga && SW.saga.callLook) try { SW.saga.callLook(o.rival, true); } catch (e) { /* only a look */ }
    try { G.state = stateOf(o.hero); ok = V.duel({ rival: o.rival, stage: o.stage, diff: C.lv, hpBonus: 120, full: true, canQuit: true, title: word(o), part: C, onEnd: end }); } catch (e) { console.error(e); }
    if (V.duelSaved && ok) V.duelSaved.state = real;
    if (!ok) { G.state = real; end('win'); return; }   // the story must stay finishable even if the fight cannot start
    [o.hp || 0, o.rivalHp || 0].forEach((n, i) => { const f = V.f[i]; f.state.hpBonus = (f.state.hpBonus || 0) + n; f.state.hp = as(f, () => f.p.hpMax()); });
    if (ST) ST.on = false;   // (the bridge does not shoot at them as well)
    paint(C);
  };

  // the film's painting behind the fighters, as soon as it is there
  function paint(C) {
    if (C.back || !C.o.paint || !V.zone) return;
    const th = art.themes[V.zone.theme], im = MV.img(MV.srcOf(C.o.paint)); if (!th || !im.complete || !im.naturalWidth) return;
    const pr = SW.canvas(W, H), k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; pr[1].imageSmoothingEnabled = true; pr[1].drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    const key = th.bg, had = art.bg[key], dim = th.dim; art.bg[key] = pr[0]; th.dim = C.o.dim === undefined ? 0.08 : C.o.dim;
    C.back = () => { if (had === undefined) delete art.bg[key]; else art.bg[key] = had; th.dim = dim; };
  }

  // while you are somebody else, nothing may write them over Kael's save
  const _sg = G.saveGame; G.saveGame = function () { if (cur()) return; return _sg.apply(this, arguments); };

  // ================= the clock =================
  const _vu = V.update;
  V.update = function () {
    const C = cur(); if (!C) return _vu.apply(this, arguments);
    paint(C);
    if (C.brief >= 0) { I.keys.length = 0; C.brief++; if (C.brief > 20 && (I.ok() || I.hit('jump'))) { sfx('select'); C.brief = -1; V.phase = 'intro'; V.t = 0; } return; }
    if (C.held) { I.keys.length = 0; fx.update(); if (++C.held > 100) { V.phase = 'duelEnd'; V.t = 999; return _vu.apply(this, arguments); } return; }
    const a = V.f[0], b = V.f[1], was = V.phase, o1 = C.o;
    if (b.p !== C.bp) {   // a new round, new bodies: the rival does not fall, and once the time is up nor do you
      C.bp = b.p; const die = a.p.die; if (o1.from) a.state.hp = Math.round(as(a, () => a.p.hpMax()) * o1.from);
      b.p.die = function () { b.state.hp = Math.max(1, b.state.hp); };
      a.p.die = function () { if (C.t <= 0 || C.low) { a.state.hp = Math.max(1, a.state.hp); return; } return die.apply(this, arguments); };
    }
    const out = _vu.apply(this, arguments);
    if (cur() !== C) return out;   // (given up)
    if (V.phase === 'duelLost' && was !== 'duelLost') C.falls++;
    if (V.phase === 'intro' && was === 'duelLost') { C.t = C.max; C.low = 0; V.diff = Math.max(0, C.lv - C.falls); }
    if (V.phase === 'fight' && was === 'fight' && !V.paused) {
      if (C.t > 0 && !o1.win) { C.t--; if (C.t < 300 && C.t % 60 === 0 && C.t) sfx('move'); }
      if (!C.low && b.state.hp <= as(b, () => b.p.hpMax()) * FLOOR) C.low = 1;
      if (C.low) C.low++;
      if (C.t <= 0) C.late = (C.late || 0) + 1;
      const busy = a.p.state === 'ult' || b.p.state === 'ult' || G.hitstop > 0;   // (nobody's ultimate is cut in half)
      if ((C.t <= 0 && (!busy || C.late > 400)) || (C.low > 40 && (!busy || C.low > 400))) { C.held = 1; C.why = C.t <= 0 ? 'time' : 'push'; fx.flash('#ffffff', 12); sfx('perfect'); }
    }
    return out;
  };

  // ================= what you see =================
  const _vd = V.draw;
  V.draw = function (ctx) {
    _vd.apply(this, arguments);
    const C = cur(); if (!C) return; const o = C.o;
    if (C.brief >= 0) { briefing(ctx, C); return; }
    if (V.paused) return;
    // the clock stands where the duel's name does; in a fight to be won, how far the rival still has to go
    const s = Math.max(0, Math.ceil(C.t / 60)), near = C.t < 600; R(ctx, '#05060c', W / 2 - 36, 5, 72, 26); R(ctx, near ? '#f5c542' : '#3a3d55', W / 2 - 36, 30, 72, 1);
    R(ctx, near ? '#f5c542' : '#8fd3ff', W / 2 - 36, 30, Math.round(72 * (1 - C.t / C.max)), 1);
    if (o.win) { const f = V.f[1], q = f && f.p ? Math.max(0, Math.min(1, (f.state.hp / as(f, () => f.p.hpMax()) - FLOOR) / (1 - FLOOR))) : 1; R(ctx, '#05060c', W / 2 - 36, 5, 72, 26); R(ctx, '#3a3d55', W / 2 - 30, 11, 60, 5); R(ctx, '#f5c542', W / 2 - 30, 11, Math.round(60 * (1 - q)), 5); txt(ctx, word(o), W / 2, 20, '#f5c542', { align: 'center' }); }
    else { txt(ctx, String(s), W / 2, 6, near ? '#f5c542' : '#ffffff', { align: 'center', scale: 2 }); txt(ctx, word(o), W / 2, 22, '#8a92b8', { align: 'center' }); }
    if (V.phase === 'duelLost') { R(ctx, '#05060c', 0, 148, W, 20); txt(ctx, L('Esc: the story goes on without it', 'Esc：不打了，剧情继续'), W / 2, 154, '#8a92b8', { align: 'center' }); }
    if (C.held) {
      const k = Math.min(1, C.held / 10), h = Math.round(52 * k), l = C.why === 'push' ? o.pushed : o.held; R(ctx, '#05060c', 0, 122 - (h >> 1), W, h); R(ctx, '#f5c542', 0, 122 - (h >> 1), W, 1); R(ctx, '#f5c542', 0, 122 + (h >> 1), W, 1);
      if (k === 1) { txt(ctx, o.big ? o.big(C.why) : C.why === 'push' ? L('PUSHED BACK', '逼退') : L('YOU HELD', '撑住了'), W / 2, 104, '#f5c542', { align: 'center', scale: 3 }); if (l) txt(ctx, l(), W / 2, 134, '#ffffff', { align: 'center' }); }
    }
  };
  // who you are, what is asked, and what your keys do
  function briefing(c, C) {
    const o = C.o, h = D.heroes[o.hero], r = D.heroes[o.rival], col = h.color || '#ffffff', t = C.brief;
    c.globalAlpha = 0.95; R(c, '#05060c', 0, 0, W, H); c.globalAlpha = 1; R(c, col, 0, 32, W, 1); R(c, col, 0, 240, W, 1);
    txt(c, L('For this fight you are', '这一战，你是'), 24, 12, '#8a92b8');
    if (art.portrait) { art.portrait(c, h.sheet, 24, 46); R(c, col, 23, 45, 38, 1); R(c, col, 23, 82, 38, 1); art.portrait(c, r.sheet, 24, 170); R(c, '#b48cff', 23, 169, 38, 1); R(c, '#b48cff', 23, 206, 38, 1); }
    txt(c, name(o.hero), 70, 48, col, { scale: 2 }); SW.wrap(o.task(), 128).forEach((l, i) => txt(c, l, 70, 70 + i * 11, '#ffffff'));
    txt(c, L('against', '对手'), 70, 172, '#8a92b8'); txt(c, name(o.rival), 70, 184, '#d6c2ff', { scale: 2 });
    const x = 222; txt(c, L('YOUR MOVES', '招式'), x, 42, '#f5c542'); txt(c, L('energy', '能量'), W - 24, 42, '#8fd3ff', { align: 'right' });
    const rows = [['J', L('attack', '攻击')], ['K', L('jump, twice', '跳，可二段')], ['S', L('block (late: a perfect block)', '格挡（最后一刻：完美格挡）')], ['L', L('dash', '冲刺')]];
    h.kit.forEach((id, i) => { const a = D.abilities[id]; if (!a || (h.kit.length >= 7 && i === 3)) return; const key = String(a.input || '').replace(/\s*\(.*\)\s*/g, '').replace(/ in .*$| awakened$/, '').trim(), nm = SW.i18n ? SW.i18n.tr(a.name) : a.name; rows.push([key, nm, id === h.ultimate ? '300' : a.cost ? String(a.cost) : '']); });
    rows.forEach((q, i) => { const y = 57 + i * 14; txt(c, SW.i18n ? SW.i18n.tr(q[0]) : q[0], x, y, col); txt(c, q[1], x + 62, y, '#ffffff'); if (q[2]) txt(c, q[2], W - 24, y, '#8fd3ff', { align: 'right' }); });
    if (t > 20 && t % 40 < 28) txt(c, L('J / Enter: fight', 'J / 回车：开打'), W / 2, 248, '#ffffff', { align: 'center' });
  }

  // ================= a step in several parts =================
  T.KINDS.parts = {
    start(z, b) {
      const at = G.state.tale.ch + '.' + G.state.tale.beat, was = G.state.tale.part; T.run.busy = true;
      b.parts.forEach(q => { const n = q.paint || (q.play && q.play.paint); if (n) MV.img(MV.srcOf(n)); });   // (asked for now, there by the time it is wanted)
      const go = i => {
        const tl = G.state.tale, q = b.parts[i], next = () => go(i + 1); T.run.busy = true;
        if (!q) { delete tl.part; if (b.after) b.after(z); T.next(); return; }
        tl.part = { at, i }; G.saveGame();
        try { if (q.film) SW.film.play(q.film, next); else if (q.play) P.play(q.play, r => { if (r === 'win') G.addXP(q.play.xp || 60); next(); }); else q.run(next); } catch (e) { console.error(e); next(); }
      };
      go(was && was.at === at && was.i < b.parts.length ? was.i : 0);
    }
  };
})();
