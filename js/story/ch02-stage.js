'use strict';
// Shattered Worlds - the places of the film's second episode as places to play in (chapter 2).
// The sets are the film's own (MV.ep2 in js/film/ep02.js), drawn into the game's areas on their long flat floors, as
// js/story/yard-stage.js does for chapter 1. Places are given in film x: area x = film x + st.off.
//   SW.ch2.stage(z, id)      dress the area: 'rules' (the Crusher Yard, day 6), 'dock' (Dock Four), 'vexday' and 'vexnight'
//                            (Vex's yard, morning and evening), 'night' (the Lantern Market with its lamps out)
//   SW.ch2.place(x), .check(x), .Stand (somebody who only stands there), .pic (a character in any pose, the film's too)
// and the small jobs of the chapter:
//   { kind: 'cart' }         push Ferra's cart to the tunnel
//   { kind: 'middle' }       walk down the wharf into the middle of Bando and Mako
//   inside two of the film's scenes: hold the storm in under Nami's water (S), stand still for Sen (touch nothing)
(function () {
  const SW = window.SW, MV = window.MV, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep2 || !T || !T.KINDS || !SW.film || !Y) return;
  const E2 = MV.ep2, W = Y.W, R = art.rect, GOLD = '#ffe27a', clamp = SW.clamp;
  const C = SW.ch2 = { cur: null };
  const sfx = C.sfx = (n, a) => { try { SW.audio.sfx(n, a); } catch (e) { } };
  MV.scene('ch2_stage', function* () { });

  // ---------- the sets ----------
  const SETS = {
    rules: { zone: 'yard', ref: 600, lo: 340, hi: 890, build(S, g) { const o = E2.rules(S, g); o.ct.x = 552; S.addDraw((c, cx, cy, t) => E2.wolfDraw(c, Math.round(846 - cx), Math.round(g - cy), 16, -1, { sit: 1, t }), -0.4); return o; } },
    vexday: { zone: 'yard', ref: 1600, lo: 1370, hi: 1790, tint: ['#140a06', 0.16], build(S, g) { const o = E2.vexMorning(S, g); o.ct = E2.cart(S, { x: 1392, y: g, on: 1, full: 1, face: 1, z: -0.4 }); return o; } },
    vexnight: { zone: 'yard', ref: 1600, lo: 1370, hi: 1822, tint: ['#140a10', 0.24], build(S, g) { const o = E2.vexEvening(S, g); o.ct = E2.cart(S, { x: E2.VB + 56, y: g, on: 1, full: 1, face: 1, z: -0.4 }); return o; } },
    dock: { zone: 'slums', ref: 700, lo: 330, hi: 1040, build(S, g) { const o = E2.docks(S, g); o.arm = E2.arm(S, { on: 0 }); return o; } },
    night: { zone: 'market', ref: 300, lo: 90, hi: 690, build(S, g, st) {
      const lan = E2.darkMarket(S, g); lan.dark = 0.72; st.lit = [];   // lit: [entity, colour, size]: the cold pools of light on those who matter
      S.addDraw((c, cx, cy, t) => { const all = st.lit.concat(G.player ? [[G.player, '#a8c4ff', 30]] : []); c.globalCompositeOperation = 'lighter';
        for (const [e, col, r] of all) { if (e.gone || e.dead || e.hidden) continue; const x = e.x - st.off - cx, y = e.y - 22 - cy; E2.soft(c, x, y, r, col, 0.3); E2.soft(c, x, y - 16, 14, '#ffffff', 0.12); }
        c.globalCompositeOperation = 'source-over'; }, 4.2);
      return { lan }; } }
  };
  C.stage = function (z, id) {
    const o = SETS[id]; if (C.cur && C.cur.zone === z && C.cur.id === id) return C.cur;
    if (C.cur) C.strip();
    const set = MV.zoneSet(o.zone), S = new MV.Scene('ch2_stage'), g = set.floor(o.ref); S.set = set;
    const st = C.cur = z._film = { id, zone: z, S, g, t: 0, off: set.off, lo: o.lo + set.off, hi: o.hi + set.off, ents: [], solids: [], X: x => x + set.off, y: { crane: {} } };
    st.h = o.build(S, g, st) || {};
    const paint = front => (c, cam) => {
      const cx = Math.round(cam.x) - st.off, cy = Math.round(cam.y);
      S.draws.filter(d => (d.z >= 0) === front).sort((a, b) => a.z - b.z).forEach(d => { c.save(); d.fn(c, cx, cy, st.t, S); c.restore(); });
      if (front && o.tint) { c.globalAlpha = o.tint[1]; R(c, o.tint[0], 0, 0, SW.W, SW.H); c.globalAlpha = 1; }
      if (front) z.ents.forEach(e => { if (e.bub && !e.gone) Y.bubble(c, e, cam); });   // what they say, over the lamps and the dark
    };
    const back = { tl: true, x: 0, y: 0, film: 1, update() { st.t++; S.t = st.t; C.confine(st); }, draw: paint(false) }, fore = { tl: true, x: 0, y: 0, film: 1, front: true, update() { }, draw: paint(true) };
    z.ents.unshift(back); z.ents.push(fore); st.ents.push(back, fore);
    st.hints = z.hints; z.hints = []; G.banner = null;
    st.own = z.ents.filter(e => !e.tl && e !== back && e !== fore && e.x > st.lo - 320 && e.x < st.hi + 320); z.ents = z.ents.filter(e => !st.own.includes(e));   // the area's save point and people are not in the film (its lamps and signs are)
    return st;
  };
  // the set is struck: back to the bare area
  C.strip = function () {
    const st = C.cur; if (!st) return; C.cur = null; const z = st.zone;
    st.ents.forEach(e => { e.gone = true; }); z.ents = z.ents.filter(e => !e.gone); st.solids.forEach(s => { const i = z.solids.indexOf(s); if (i >= 0) z.solids.splice(i, 1); }); st.solids.length = 0;
    z.hints = st.hints || []; if (st.own) z.ents.push(...st.own); if (z._film === st) z._film = null;
  };
  C.confine = function (st) { const p = G.player; if (!p || G.zone !== st.zone) return; if (p.x < st.lo) { p.x = st.lo; p.vx = Math.max(0, p.vx); } if (p.x > st.hi) { p.x = st.hi; p.vx = Math.min(0, p.vx); } };
  C.solid = function (st, x, y, w, h) { const s = { x: st.X(x), y, w, h, film: 1 }; st.solids.push(s); st.zone.solids.push(s); return s; };
  C.add = function (st, e) { e.tl = true; st.ents.push(e); st.zone.ents.push(e); return e; };
  C.place = function (st, x, face) {
    const p = G.player; p.x = st.X(x); p.y = st.g; p.vx = p.vy = 0; p.safeX = p.x; p.safeY = p.y; if (face) p.face = face;
    G.cam.x = clamp(p.x - 240, 0, G.zone.pw - SW.W); G.cam.y = clamp(p.y - 172, 0, Math.max(0, G.zone.ph - SW.H));
  };
  C.check = function (st, x) { G.state.checkpoint = { zone: st.zone.id, x: st.X(x), y: st.g }; G.saveGame(); };
  C.full = function () { const p = G.player; if (p && !p.dead) { G.state.hp = p.hpMax(); G.state.energy = Math.max(G.state.energy, 100); } };

  // ---------- people ----------
  // a character in any pose: the game's own, or one of the film's (they live on a side sheet)
  C.pic = function (c, sheet, pose, f, x, y, flip, o) { const sid = (SW.mvSheet && SW.mvSheet(sheet, pose)) || sheet, sh = art.sheets[sid]; if (!sh) return; art.draw(c, sid, sh.anims[pose] ? pose : 'idle', f || 0, x, y, flip, o); };
  C.frames = (sheet, pose) => { const sid = (SW.mvSheet && SW.mvSheet(sheet, pose)) || sheet, sh = art.sheets[sid]; return sh && sh.anims[pose] ? sh.anims[pose].length : 1; };
  class Stand {
    constructor(who, x, y, o) { const h = SW.data.heroes[who]; Object.assign(this, { who, sheet: h ? h.sheet : who, x, y, t: Math.floor(Math.random() * 40), w: 12, h: 30, face: 1, pose: 'idle', rate: 28 }, o || {}); }
    say(en, z, n) { Y.say(this, W(en, z), n || 100); }
    act(pose, n, f) { this.now = { pose, n, f }; }
    update(g, z) { this.t++; if (this.bub && --this.bub.t <= 0) this.bub = null; if (this.now && --this.now.n <= 0) this.now = null; if (this.tick) this.tick(g, z); }
    draw(c, cam) {
      const p = this.now ? this.now.pose : this.pose, n = C.frames(this.sheet, p), f = this.now && this.now.f !== undefined ? this.now.f : Math.floor(this.t / this.rate) % n;
      if (this.alpha !== 0) C.pic(c, this.sheet, p, f, this.x - cam.x, this.y - cam.y, this.face < 0, { alpha: this.alpha === undefined ? 1 : this.alpha }); if (this.bub) Y.bubble(c, this, cam);
    }
  }
  C.Stand = Stand;
  C.stand = (st, who, x, o) => C.add(st, new Stand(who, st.X(x), st.g + ((o && o.dy) || 0), o));
  // a small arrow over the place to go to
  C.arrow = function (st, x, y, on) { return C.add(st, { x: 0, y: 0, front: true, t: 0, update() { this.t++; }, draw(c, cam) { if (!on()) return; const X = Math.round(st.X(x) - cam.x), Yy = Math.round(y - cam.y - Math.abs(Math.sin(this.t * 0.08)) * 5); for (let i = 0; i < 5; i++) R(c, '#05060c', X - 6 + i, Yy + i, 13 - i * 2, 2); for (let i = 0; i < 5; i++) R(c, GOLD, X - 5 + i, Yy + i, 11 - i * 2, 1); } }); };

  // ---------- push the cart to the tunnel ----------
  T.KINDS.cart = {
    start(z) {
      const st = C.stage(z, 'rules'), s = T.run.st, ct = st.h.ct; C.place(st, 520, 1); C.check(st, 520); SW.audio.music('slums');
      s.st = st; s.rook = C.stand(st, 'rook', ct.x, { pose: 'sit', dy: -10 }); s.fenn = C.stand(st, 'fenn', 826, { face: -1 }); s.step = 0; s.said = 0;
      s.arrow = C.arrow(st, 852, st.g - 78, () => true); fx.text(G.player.x, G.player.y - 44, W('D: push the cart', 'D：推车'), '#ffe27a');
    },
    tick() {
      const s = T.run.st, st = s.st, ct = st.h.ct, p = G.player; if (!st) return;
      const cx = st.X(ct.x);
      if (p.x > cx - 22) { if (p.x > cx - 21 && ct.x < 852) { const d = Math.min(1.25, p.x - (cx - 22)); ct.x += d; if (Math.floor(ct.x / 14) !== s.step) { s.step = Math.floor(ct.x / 14); sfx('blip', 1400 + (s.step % 3) * 40); fx.dust(st.X(ct.x) - 10, st.g, 1, -1); } } p.x = st.X(ct.x) - 22; if (p.vx > 1.25) p.vx = 1.25; }
      s.rook.x = st.X(ct.x);
      if (!s.said && ct.x > 640) { s.said = 1; s.rook.act('cheer', 60); s.rook.say('Rook knows the way.', '鲁克认路。'); }
      if (s.said === 1 && ct.x > 760) { s.said = 2; s.fenn.say('Fenn knows the dark.', '芬恩认黑。'); }
      if (ct.x >= 846) { s.arrow.gone = true; T.next(); }
    }
  };

  // ---------- into the middle: Bando's arm and Mako's cannon go by on both sides ----------
  T.KINDS.middle = {
    start(z) {
      const st = C.stage(z, 'dock'), s = T.run.st; s.st = st; C.full(); C.place(st, 520, 1); C.check(st, 520); SW.audio.music('slums');
      s.rook = C.stand(st, 'rook', 486, {}); s.fenn = C.stand(st, 'fenn', 560, { alpha: 1 }); s.bando = C.stand(st, 'bando', 716, {}); s.mako = C.stand(st, 'mako', 836, { face: -1 });
      s.t = 0; C.arrow(st, E2.CRX + 4, st.g - 62, () => true); s.rook.say('Don\'t get in the middle.', '千万别站中间。', 140);
    },
    tick(z) {
      const s = T.run.st, st = s.st, p = G.player, a = st && st.h.arm; if (!st) return; const g = st.g, k = s.t++ % 230;
      if (G.state.hp < 30) G.state.hp = 30;   // (a dock quarrel, not a fight)
      // Bando: the long arm, over to Mako's visor: bong
      if (k === 30) { s.bando.act('a1', 16, 0); s.bando.say('It\'s mine!', '是我的！', 60); }
      if (k >= 46 && k < 74) { s.bando.act('a1', 2, 1); a.on = 1; a.x0 = 722; a.y0 = a.y1 = g - 24; const q = k < 54 ? (k - 46) / 8 : k < 64 ? 1 : (74 - k) / 10; a.x1 = 722 + 108 * q; a.y1 = g - 24 - 8 * q; if (k === 54) { sfx('perfect'); fx.ring(st.X(830), g - 32, '#ffffff', 2, 14, 10); s.mako.act('guard', 24); fx.shake(2, 6); } } else a.on = 0;
      // Mako: the cannon, down the wharf: jump it, or guard
      if (k === 92) { s.mako.act('a4', 26, 0); s.mako.say('It\'s mine!', '是我的！', 60); sfx('charge'); }
      if (k === 118 || k === 146 || k === 174) { s.mako.act('a4', 14, 1); sfx('explode'); fx.shake(3, 8); const low = k !== 146; z.shots.push(new SW.Shot({ kind: 'orb', team: 'enemy', x: st.X(822), y: low ? g - 9 : g - 44, vx: -3.1, vy: 0, w: 9, h: 9, dmg: 4, kx: 3, life: 150, col: '#ff8a3a' })); fx.ring(st.X(822), g - 24, '#ff8a3a', 3, 18, 10); if (low) s.bando.act('jump', 18, 0); }
      if (p.x > st.X(E2.CRX - 12) && p.x < st.X(E2.CRX + 44)) { z.shots.length = 0; T.next(); }
    }
  };

  // ---------- two jobs inside the film's own shots ----------
  const say2 = (c, s, y, col, size) => MV.txt(c, s, 960, y, size || 40, col || '#ffffff');
  const anyKey = () => { const d = I.down || {}; for (const k in d) if (d[k] && k !== 'pause') return true; return false; };
  // under Nami's water: three times the storm swells and wants out. Hold S while it does; let go between, or the fists tire.
  E2.hold = function* (S, kael, g) {
    const st = { k: 0, grip: 1, ok: 0, held: false, warn: 0, t: 0 };
    const ui = c => { st.t++; const x = 960, y = 890, on = st.warn || st.k > 0.5; say2(c, W('Hold S when the storm swells', '雷涨起来时，按住 S'), 190, on ? '#ffe27a' : '#9fc8e8', 40);
      c.fillStyle = '#05080e'; c.fillRect(x - 164, y - 14, 328, 28); c.fillStyle = '#1a3048'; c.fillRect(x - 156, y - 8, 312, 16); c.fillStyle = st.grip < 0.25 ? '#ff6a5a' : '#ffe27a'; c.fillRect(x - 156, y - 8, Math.round(312 * st.grip), 16);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#05080e'; c.fillRect(x - 60 + i * 48, y + 26, 24, 24); c.fillStyle = i < st.ok ? '#ffe27a' : '#24405c'; c.fillRect(x - 54 + i * 48, y + 32, 12, 12); }
      if (st.k > 0) { c.strokeStyle = st.held ? '#ffe27a' : '#d8f4ff'; c.globalAlpha = Math.min(1, st.k); c.lineWidth = 6; c.beginPath(); c.arc(960, 560, 120 + (st.held ? 0 : 110) * st.k + Math.sin(st.t * 0.5) * 6, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; } };
    S.overs.push(ui); let tries = 0;
    while (st.ok < 3 && tries++ < 8) {
      for (let i = 0; i < 46; i++) { st.k = i / 46 * 0.5; st.warn = i > 20 && i % 8 < 4 ? 1 : 0; st.held = I.held('down') && st.grip > 0; st.grip = Math.max(0, Math.min(1, st.grip + (st.held ? -0.011 : 0.02))); yield 1; }
      let n = 0; S.sfx('charge'); st.warn = 1;
      for (let i = 0; i < 60; i++) { st.k = 0.5 + 0.5 * Math.sin(i / 60 * Math.PI); st.held = I.held('down') && st.grip > 0; if (st.held) { n++; st.grip = Math.max(0, st.grip - 0.011); if (i % 5 === 0) { fx.spark(kael.x + 5, kael.y - 20, GOLD, 2, 0.6); fx.spark(kael.x - 5, kael.y - 20, GOLD, 2, 0.6); } } else if (i % 4 === 0) { fx.spark(kael.x, kael.y - 22, '#ffffff', 5, 3); fx.spark(kael.x, kael.y - 22, GOLD, 4, 2.4); } yield 1; }
      st.warn = 0; if (n >= 40) { st.ok++; S.sfx('block'); fx.ring(kael.x, kael.y - 20, GOLD, 3, 16, 12); } else { S.sfx('zap'); S.shake(4, 12); fx.bolt(kael.x, kael.y - 20, kael.x + 60, kael.y - 60, '#d8f4ff'); fx.bolt(kael.x, kael.y - 20, kael.x - 70, kael.y - 40, '#d8f4ff'); kael.flash = 4; }
      for (let i = 0; i < 34; i++) { st.k = Math.max(0, st.k - 0.03); st.held = I.held('down') && st.grip > 0; st.grip = Math.max(0, Math.min(1, st.grip + (st.held ? -0.011 : 0.022))); yield 1; }
    }
    S.overs.splice(S.overs.indexOf(ui), 1);
  };
  // on Sen's platform: four seconds, one petal, and nothing pressed
  E2.still = function* (S, kael, sen) {
    const g = S.gy(kael.x), st = { t: 0, note: 0 }, need = 250, pet = S.addDraw((c, cx, cy, t) => { const k = st.t / need, x = Math.round(kael.x - 14 + Math.sin(k * 9) * 7 - cx), y = Math.round(g - 74 + 72 * k - cy); R(c, '#ffb0c8', x - 1, y - 1, 3, 2); R(c, '#ffe0ea', x, y - 1, 1, 1); }, 1.3);
    const ui = c => say2(c, W('Now touch nothing.', '现在，什么都别按。'), 190, '#ffc8d8', 40); S.overs.push(ui);
    for (let i = 0; i < 60 && anyKey(); i++) yield 1;
    let fails = 0;
    while (st.t < need && fails < 5) {
      if (anyKey()) { fails++; st.t = 0; S.pose(kael, 'stagger'); S.emote(kael, '!', 30); S.sfx('blip', 500); kael.tremble = 1; yield 16; kael.tremble = 0; S.pose(kael, 'idle'); yield* S.say(sen, '别动。', { shot: false, cps: 9, pose: 'kneel', keep: true, hold: -40 }); for (let i = 0; i < 90 && anyKey(); i++) yield 1; }
      st.t++; yield 1;
    }
    S.overs.splice(S.overs.indexOf(ui), 1); S.draws.splice(S.draws.indexOf(pet), 1);
  };

  // the beats that are played, their sets, and where Kael comes in. The set is up before the picture is: right after the
  // area is loaded, and again after a game over
  const AT = { cart: ['rules', 520], vexbout: ['vexday', 1490], middle: ['dock', 520], vexboss: ['vexnight', 1500], squad: ['night', 236], vesper: ['night', 290] };
  C.SETS = SETS; C.AT = AT;   // (the later chapters add theirs)
  const _zu = SW.Zone.prototype.update;
  SW.Zone.prototype.update = function () {
    if (this === G.zone && G.scene === 'play') {
      if (C.cur && C.cur.zone !== this) C.cur = null;
      const b = G.state && G.state.tale && T.beat && T.beat(), a = b && AT[b.kind];
      if (a && !C.cur && G.player && SETS[a[0]].zone === this.id && (!b.zone || b.zone === this.id)) { const st = C.stage(this, a[0]); if (G.player.x < st.lo - 4 || G.player.x > st.hi + 4) C.place(st, a[1], 1); }
    }
    return _zu.apply(this, arguments);
  };
})();
