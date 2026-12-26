'use strict';
// Shattered Worlds - the places of the film's eleventh episode as places to play in (chapter 11), on the film's own sets
// (MV.ep11 in js/film/ep11.js), and the small jobs inside the film's own shots.
//   sets: 'sump' (the Core Sump: the furnace pit, Ashka's rock, the chains), 'station11' (Aurelia's Skylift station at
//   night), 'core11' (the Ark's Engine room: the brass rail, the lock plate, the Gate Ring, the ring of void)
//   { kind: 'chains' }   walk into the furnace and pull the four lock-pins: hold W by her rock (the pull, not the burn).
//                        The furnace breathes a low wave of fire along the causeway (jump it), and the lake spits up
//                        between the stones.
//   { kind: 'wardens' }  extra time at Aurelia's station: two ranks of wardens, while Pyra warms up
//   jobs: the seal on the tank (U), nobody at the gate (J), the storm in one hand (U), stop her (D), sit down (S)
// The Convergence is in js/story/boss-conv.js.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep11 || !C || !C.SETS || !C.make || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E11 = MV.ep11, W = Y.W, GOLD = '#ffe27a', BLUE = '#7fd8ff', R = art.rect, LN = E11.LN, clamp = SW.clamp, sfx = C.sfx, AX = E11.AX;
  const SX = 300, TX = 620;   // where the Sump's painting stands in the Engine Core, and the station's on the Spire deck
  const X11 = SW.ch11 = { SX, TX, AX, RING: [540, 728], ROOM: [436, 846] };

  // ---------- a one-screen painting stood on an area's floor (as chapter 4 does it): left edge at x0, ground line gr ----------
  const on = (S, st, x0, gr, propGr) => { const P = Object.create(S); P.set = { ground: propGr || gr, floor: () => propGr || gr }; P.gy = () => propGr || gr; P.fork = () => null;
    P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => fn(c, cx - x0, cy - (st.g - gr), t, s), z); return P; };
  const lock = (st, x0, gr) => {
    const z = st.zone; z._lock = { x: x0 + st.off, y: st.g - gr }; if (z._lockDraw) return; z._lockDraw = 1;
    z.draw = function (c, cam, g) { const L = this._lock; if (L) { cam.x = L.x + cam.x - Math.round(g.cam.x); cam.y = L.y + cam.y - Math.round(g.cam.y); g.cam.x = L.x; g.cam.y = L.y; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const bare = st => { st.decor = st.zone.decor; st.zone.decor = []; };
  // (the area's own Engine wheel is not in the film's pictures: it is not drawn while one of these sets stands)
  const noWheel = st => { st.hid = st.zone.ents.filter(e => e && e.constructor && e.constructor.name === 'EngineWheel' && !e._d10); st.hid.forEach(e => { e._d10 = e.draw; e.draw = function () { }; }); };
  const _strip = C.strip; C.strip = function () {
    const st = C.cur; if (st && st.c11) { const z = st.zone; if (st.decor) { z.decor = st.decor; st.decor = null; } z._lock = null; delete z.draw; z._lockDraw = 0; if (st.hid) { st.hid.forEach(e => { e.draw = e._d10; delete e._d10; }); st.hid = null; } }
    return _strip.apply(this, arguments);
  };
  // the film's painting behind everything, dimmed the way the film dims it
  const paint = (S, name, dim, col) => { const im = MV.img(MV.srcOf(name)); S.addDraw(c => { R(c, '#05060c', 0, 0, SW.W, SW.H);
    if (im.complete && im.naturalWidth) { const ky = im.naturalHeight / SW.H, x0 = (im.naturalWidth - SW.W * ky) / 2; c.imageSmoothingEnabled = true; c.drawImage(im, x0, 0, SW.W * ky, SW.H * ky, 0, 0, SW.W, SW.H); c.imageSmoothingEnabled = false; }
    if (dim) { c.globalAlpha = dim; R(c, col, 0, 0, SW.W, SW.H); c.globalAlpha = 1; } }, -61); };

  // ---------- the sets ----------
  C.SETS.sump = { zone: 'enginecore', ref: 500, lo: SX + 24, hi: SX + AX - 28, tint: ['#ff6a1a', 0.08], build(S, g, st) {
    st.c11 = 1; bare(st); noWheel(st); paint(S, 'deep_violet', 0.86, '#140604'); const P = on(S, st, SX, 224);
    const h = { heat: 1, beat: 1, rate: 1, ch: [1, 1, 1, 1], anch: [[-8, 22], [8, 22], [0, 16], [3, 3]], rings: [[316, 40], [420, 36], [352, 30], [400, 56]], ashka: { x: AX, y: 224 } };
    E11.sump(P, h); lock(st, SX, 224); return h; } };
  C.SETS.station11 = { zone: 'spire', ref: 1000, lo: TX + 86, hi: TX + 468, build(S, g, st) {
    st.c11 = 1; bare(st); paint(S, 'aurelia', 0.6, '#0a1030'); const P = on(S, st, TX, 231, 224); E11.cage(P, -60, 70, 231, { still: true });
    P.props([['lantern', 150, { col: 'gold', h: 40, z: -1 }], ['lantern', 470, { col: 'gold', h: 40, z: -1 }], ['banner', 282, { col: 'gold', sym: 'sky', h: 80, z: -2 }]]); lock(st, TX, 231); return {}; } };
  C.SETS.core11 = { zone: 'enginecore', ref: 500, lo: X11.RING[0], hi: X11.RING[1], tint: ['#b48cff', 0.06], build(S, g, st) {
    st.c11 = 1; noWheel(st); const cs = { seal: 1, sealX: 640, lock: 0 }, door = { a: 0.3, rays: 0.2, beam: 0, cold: 0.7, spin: 0.6 }, ring = { a: 0, r: 98, x: 634 };
    E11.dressCore(S, g, { st: cs }); E11.hubLight(S, door, 660, g); E11.ringDraw(S, g, ring); return { cs, door, ring }; } };
  Object.assign(C.AT, { chains: ['sump', SX + 150], wardens: ['station11', TX + 236], sum: ['core11', 600], line: ['core11', 600] });

  const burn = (x, y, w, h, dmg, ex) => { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: -3, hitSet: new Set(), srcX: x + w }, ex || {}); SW.strike(G, a); return a.result; };
  const flame = (c, x, y, h, t) => { for (let i = -4; i <= 4; i += 2) { const hh = Math.max(2, Math.round(h * (1 - Math.abs(i) / 7) * (0.8 + 0.2 * Math.sin(t * 0.5 + i)))); R(c, '#c83a0c', x + i, y - hh, 2, hh); R(c, i % 4 ? '#ff8a2a' : '#ffd24a', x + i, y - hh + 2, 1, Math.max(0, hh - 3)); } R(c, '#fff0a0', x, y - Math.round(h * 0.5), 1, 2); };

  // ================================================================ the four pins
  const PINS = [[-8, 22], [8, 22], [0, 16], [3, 3]], NEED = [90, 100, 110, 140], GAPS = [250, 280, 310];
  T.KINDS.chains = {
    start(z) {
      const st = C.stage(z, 'sump'), s = T.run.st, p = G.player, h = st.h; X3.clear(z); C.full(); C.place(st, SX + 150, 1); C.check(st, SX + 150); p.invuln = 40;
      Object.assign(h, { heat: 0, beat: 0.5, rate: 0.4, ch: [1, 1, 1, 1] });
      Object.assign(s, { st, t: 0, pin: 0, k: 0, done: 0, end: 0, drop: null, wave: null, kb: null, cap: null });
      s.ash = X4.stand(st, 'ashka', SX + AX, { face: -1, pose: 'kneelup' });
      s.fumi = X4.behind(st, X4.stand(st, 'fumi', SX + 176, { face: 1 }));
      [['maren', 104], ['elixa', 68], ['nyra', 32]].forEach(a => X4.behind(st, X4.stand(st, a[0], SX + a[1], { face: 1, dy: -2 })));
      const ax = st.X(SX + AX), g = st.g;
      X4.mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) {
        const t = s.t, gy = Math.round(g - cam.y);
        GAPS.forEach((gx, i) => { const X = Math.round(st.X(SX + gx) - cam.x), k = (t + i * 50) % 150; if (k >= 96 && k < 126) { if ((k >> 2) % 2) R(c, '#fff0a0', X - 4, gy - 1, 9, 2); } else if (k >= 126 && k < 142) flame(c, X, gy, 40, t); });
        const w = s.wave; if (w) { const X = Math.round(w.x - cam.x); if (w.t < 0) { c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.6); art.glow(c, Math.round(ax - 12 - cam.x), gy - 8, 18, '#ffb060', 0.7); R(c, '#fff0a0', Math.round(ax - 20 - cam.x), gy - 2, 16, 2); c.globalAlpha = 1; } else { flame(c, X, gy, 17, t); flame(c, X + 7, gy, 12, t + 3); flame(c, X - 7, gy, 11, t + 5); } }
        if (s.pin < 4 && !s.done) { const q = PINS[s.pin], px = Math.round(ax + q[0] - cam.x), py = Math.round(g - q[1] - cam.y); art.glow(c, px, py, 5 + ((t >> 3) % 2), BLUE, 0.6); R(c, '#ffffff', px - 1, py - 1, 3, 3);
          if (s.k > 0) { const hx = Math.round(p.x + 9 - cam.x), hy = Math.round(p.y - 19 - cam.y); LN(c, (t >> 1) % 2 ? '#ffffff' : BLUE, hx, hy, px, py); art.glow(c, hx, hy, 6 + 4 * s.k / NEED[s.pin], BLUE, 0.6);
            const X = Math.round(p.x - cam.x), Yy = Math.round(p.y - 50 - cam.y); R(c, '#05060c', X - 13, Yy, 26, 4); R(c, BLUE, X - 12, Yy + 1, Math.round(24 * s.k / NEED[s.pin]), 2); } }
      } });
      X6.voice(st); SW.audio.music('resolve'); s.fumi.say('Now.', '现在。', 80);
      G.toast(W('By her rock, hold W: the pull, not the burn. Jump the fire', '到她的石头边，按住 W：是拉，不是烧。火过来就跳'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, h = st && st.h; if (!st || !h || p.dead) return; s.t++; const g = st.g, ax = st.X(SX + AX);
      G.state.hp = Math.max(G.state.hp, 14);
      if (s.t % 4 === 0) fx.list.push({ k: 'p', x: st.X(SX + 240 + Math.random() * 230), y: g - 6, vx: (Math.random() - 0.5) * 0.3, vy: -0.5 - Math.random() * 0.5, g: 0, life: 60, max: 60, col: Math.random() < 0.5 ? '#ff8a3a' : '#ffd24a', s: 1, a: 0.8 });
      const d = s.drop; if (d) { h.ch[d.i] = Math.max(0, h.ch[d.i] - 1 / 30); if (h.ch[d.i] <= 0) s.drop = null; }
      if (s.done) { if (++s.end === 20) { s.ash.pose = 'kneelup'; fx.flash('#ffb060', 8); } if (s.end === 70) T.next(); return; }
      // the lake spits up between the stones of the causeway
      GAPS.forEach((gx, i) => { const k = (s.t + i * 50) % 150; if (k === 126) sfx('swing'); if (k >= 126 && k < 140) burn(st.X(SX + gx) - 5, g - 40, 10, 40, 4, { ky: -4 }); });
      // the furnace breathes: a low wave of fire rolls out from her rock
      if (!s.wave && s.t % 180 === 90) { s.wave = { x: ax - 10, t: -44, hit: 0 }; sfx('charge'); }
      const w = s.wave; if (w) { w.t++; if (w.t === 0) { sfx('explode'); fx.shake(3, 10); } if (w.t > 0) { w.x -= 2.3; if (!w.hit) { const r = burn(w.x - 8, g - 15, 16, 15, 5, { kx: -4, ky: -3 }); if (r && r !== 'none') w.hit = 1; } if (w.x < st.X(SX + 196)) s.wave = null; } }
      // the pull
      const near = p.x > ax - 62 && p.x < ax - 22 && p.onGround, hold = near && I.held('up') && p.state !== 'hurt' && !I.held('left') && !I.held('right');
      if (hold) {
        p.vx = 0; p.face = 1; X4.pose(p, 'charge'); s.k++; if (s.t % 9 === 0) { sfx('zap'); const q = PINS[s.pin]; fx.spark(ax + q[0], g - q[1], '#ffe0a0', 3, 1.4); }
        if (s.pin === 3 && s.t % 2) p.x += (s.t % 4 < 2 ? 0.4 : -0.4);   // his hand is shaking by the last
        if (s.k >= NEED[s.pin]) {
          const q = PINS[s.pin]; sfx('heavy'); fx.shake(4, 12); G.hitstop = 4; fx.spark(ax + q[0], g - q[1], '#ffe0a0', 14, 2.6); fx.text(p.x, p.y - 52, (s.pin + 1) + ' / 4', GOLD); s.drop = { i: s.pin }; s.pin++; s.k = 0;
          if (s.pin === 2) X6.kael('The pull. Not the burn.', '是拉。不是烧。', 90);
          if (s.pin === 4) { s.done = 1; s.wave = null; h.heat = 1; SW.audio.music('awaken'); sfx('awaken'); fx.shake(4, 40); }
        }
      } else if (s.k > 0) s.k = Math.max(0, s.k - (p.state === 'hurt' ? 2 : 0.5));
      if (s.t % 600 === 420 && s.pin < 4 && !hold) G.toast(W('By her rock, hold W', '到她的石头边，按住 W'), GOLD);
    }
  };

  // ================================================================ extra time at Aurelia's station
  const MAN = big => ({ name: W('Halcyon Warden', '哈尔西恩卫兵'), sheet: big ? 'eliteenf' : 'elitegd', hp: big ? 92 : 70, dmg: big ? 8 : 6, speed: big ? 0.95 : 1.1, xp: 8, creds: 4, ai: 'melee', range: 28, aggro: 700, windup: big ? 30 : 26, w: 12, h: 30 });
  class Warden extends SW.Enemy {
    static at(st, x, big) { const e = C.make(Warden, 'tl_warden', MAN(big), st.X(x), st.g); e.tl = true; e._3 = 1; e.stg = st; e.state = 'chase'; e.face = -1; return e; }
    update(g, z) { if (g.busy()) return; super.update(g, z); this.x = clamp(this.x, this.stg.lo - 30, this.stg.hi + 130); }
    superArmor() { return false; }
  }
  X11.Warden = Warden;
  T.KINDS.wardens = {
    start(z) {
      const st = C.stage(z, 'station11'), s = T.run.st, p = G.player; X3.clear(z); z.ents.forEach(e => { if (e instanceof Warden) e.gone = true; }); z.ents = z.ents.filter(e => !e.gone);
      C.full(); C.place(st, TX + 236, 1); C.check(st, TX + 236); p.invuln = 40;
      Object.assign(s, { st, t: 0, wave: 0, men: [], done: 0, end: 0, fire: 150, kb: null, cap: null });
      s.py = X4.stand(st, 'pyra', TX + 196, { face: 1, pose: 'fist' });
      [['brakk', 140, 'idle', 0], ['nyra', 172, 'guard', -4], ['sen', 104, 'cross', -4], ['nami', 68, 'cross', -4]].forEach(a => X4.behind(st, X4.stand(st, a[0], TX + a[1], { face: 1, pose: a[2], dy: a[3] })));
      s.capt = X4.behind(st, X4.stand(st, 'cap', TX + 458, { sheet: 'elitegd', face: -1, pose: 'point', dy: -3 }));
      X6.voice(st); SW.audio.music('boss'); G.toast(W('Extra time: two ranks of wardens', '加赛：两排卫兵'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, z = G.zone; if (!st || p.dead) return; s.t++; if (s.done) { if (++s.end === 60) T.next(); return; }
      const alive = s.men.filter(e => !e.dead && !e.gone);
      const rank = big => { for (let i = 0; i < 3; i++) { const e = z.add(Warden.at(st, TX + 500 + i * 46, big ? i > 0 : i === 2)); e.stun = i * 26; s.men.push(e); } sfx('land'); };
      if (s.wave === 0 && s.t === 30) { s.wave = 1; rank(false); }
      else if (s.wave === 1 && alive.length <= 1 && s.t > 120) { s.wave = 2; rank(true); s.capt.say('Second rank!', '第二排，上！', 90); }
      else if (s.wave === 2 && (alive.length === 0 || s.t > 4200)) { s.done = 1; alive.forEach(e => { e.gone = true; }); s.py.say('...That all?', '……就这些？', 80); return; }
      // Pyra warms up
      if (--s.fire <= 0 && alive.length) { s.fire = 250; const e = alive.slice().sort((a, b) => Math.abs(a.x - s.py.x) - Math.abs(b.x - s.py.x))[0];
        s.py.act('special', 26, 1); sfx('explode'); fx.ring(e.x, e.y - 18, '#ff7043', 4, 34, 16); fx.spark(e.x, e.y - 14, '#ffd24a', 14, 2.6); SW.strike(G, { team: 'player', x: e.x - 12, y: e.y - 32, w: 24, h: 32, dmg: 12, kx: 3, hitSet: new Set(), srcX: s.py.x, quiet: true });
        if (!s.told) { s.told = 1; s.py.say('Warming up!', '热身！', 70); } }
    }
  };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off2 = over(S, c => say2(c, W(en, zh), 190, GOLD)); let r = 0; for (let i = 0; i < (lim || 1500) && !(r = ok()); i++) yield 1; off2(); return r; };
  E11.seal = function* (S, kael) { yield* prompt(S, 'U: the small hot thread. Break the seal', 'U：掌心那一丝热。崩开封条', () => tap('skill') || I.held('skill')); };
  E11.empty = function* (S, kael) {
    const hit = yield* prompt(S, 'J: hit whoever holds the gate', 'J：谁守门，就打谁', () => tap('attack'), 300); if (!hit) return;
    S.pose(kael, 'a1', 1); S.sfx('swing'); yield 14; S.pose(kael, 'guard'); const off2 = over(S, c => say2(c, W('...nobody.', '……没有人。'), 190, '#cfc4e8')); yield 60; off2();
  };
  E11.road = function* (S, kael) { yield* prompt(S, 'U: the storm, in one hand', 'U：把雷攥进一只手里', () => tap('skill') || I.held('skill')); };
  E11.reach = function* (S, kael) { yield* prompt(S, 'D: stop her!', 'D：拦住她！', () => I.held('right') || tap('right'), 240); };
  E11.count = function* (S, kael) { yield* prompt(S, 'S: sit down on the step beside him', 'S：在他旁边的台阶上坐下', () => I.held('down') || tap('down')); };
})();
