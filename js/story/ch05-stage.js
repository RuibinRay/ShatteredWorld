'use strict';
// Shattered Worlds - the places of the film's fifth episode as places to play in (chapter 5), on the film's own paintings
// (MV.ep5 in js/film/ep05.js), and the small jobs of the chapter.
//   sets: 'roofs' (the gold roofs of Aurelia, js/story/boss-roof.js), 'hall' (the Proving Hall, js/story/boss-nyra.js)
//   { kind: 'shield' }   Aldric's Earthcleave runs at Coda: be faster than the wave, and take it
//   { kind: 'window' }   up the cracked stair, up the iron ribs of the end wall, into the round window
//   inside the film's own shots: ride the heat up the cable (A / D), turn the card (J), hum the tune (S, S, S and then),
//   find the seal that was cut (A / D, J), wake the numb arm (U, U, U)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep5 || !C || !C.SETS || !X3 || !X4 || !T.KINDS || !SW.film) return;
  const E5 = MV.ep5, HG = E5.HG, W = Y.W, R = art.rect, GOLD = '#ffe27a', ICE = '#bfefff', FIRE = '#ff8a3a', clamp = SW.clamp, sfx = C.sfx;
  const X5 = SW.ch5 = {};
  // a painting is as wide as the film made it: the camera stays on it
  const view = (st, x0, x1) => {
    const z = st.zone; z._view = { a: x0 + st.off, b: x1 + st.off - SW.W };
    z.draw = function (c, cam, g) { const v = this._view; if (v) { const d = clamp(g.cam.x, v.a, v.b) - g.cam.x; cam.x += d; g.cam.x += d; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st && st.zone._view) { st.zone._view = null; delete st.zone.draw; } return _strip.apply(this, arguments); };
  const slope = (st, f) => { st.hy = f; st.zone._slope = f && (x => f(x - st.off)); };
  const mine = X4.mine, stand = X4.stand, behind = X4.behind, clear = X3.clear;

  // ---------- the sets ----------
  C.SETS.roofs = { zone: 'skyport', ref: 330, lo: 4, hi: 404, build(S, g, st) {
    const o = { r0: 420, r1: 520, rh: 26, heron: 300, headOff: 0, pyl: 54, laundry: 1, l0: 322, l1: 372, cis: 590, lid: g - 41, lidOn: 0, balls: [], scarf: 0, wheel: null }; E5.roofs(S, g, o);
    S.props([['vent', 230, { w: 12, z: -1.5 }], ['crate', 620, { n: 1, col: 'cream', z: 1 }], ['flag', 470, { col: 'gold', sym: 'sky', h: 64, z: -3 }], ['barrel', 598, { col: 'steel', z: -1.3 }], ['pipe', 556, { vert: true, h: 22, r: 3, z: -1.2 }], ['rubble', 286, { w: 18, z: 1 }],
      ['lantern', 512, { h: 22, col: 'gold', z: -1, y: g - 26 }], ['crate', 428, { n: 1, col: 'cream', z: -1, y: g - 26 }]]);
    view(st, -40, 640); return o; } };
  C.SETS.hall = { zone: 'noble', ref: 600, lo: 350, hi: 690, build(S, g, st) {
    st.decor = st.zone.decor; st.zone.decor = [];   // (the street's lamps are not in this room)
    const o = { doorOpen: 0, winBroken: 0, kite: 0, crack: 0, desk: 1, players: 0, play: 0 }; E5.provingHall(S, g, o); E5.hallProps(S); view(st, 300, 930); return o; } };
  Object.assign(C.AT, { roof: ['roofs', 150], nyra: ['hall', 432], shield: ['hall', 532], window: ['hall', 728] });

  // ---------------------------------------------------------------- faster than the wave
  T.KINDS.shield = {
    start(z) {
      const st = C.stage(z, 'hall'), s = T.run.st; clear(z); C.full(); slope(st, null); st.lo = st.X(470); st.hi = st.X(742); Object.assign(st.h, { desk: 0, players: 0, crack: 0 }); C.place(st, 532, 1); C.check(st, 532); SW.audio.music('boss');
      Object.assign(s, { st, t: 0, wave: null, lost: 0, back: 0, done: 0 });
      s.aldric = stand(st, 'aldric', 440, {}); s.nyra = behind(st, stand(st, 'nyra', 620, { face: -1 })); behind(st, stand(st, 'elixa', 646, { face: -1 })); s.coda = behind(st, stand(st, 'coda', 758, { face: -1, dy: -HG.sh, pose: 'guard' }));
      mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) { const w = s.wave; if (!w) return; const X = Math.round(st.X(w.x) - cam.x), Yy = Math.round(st.g - cam.y), t = SW.frame; for (let k = 0; k < 22; k++) { const h = Math.round(Math.max(0, 15 - k * 0.7) * (1 + Math.sin(k + t * 0.6) * 0.2)); R(c, '#3a3a44', X - k * 2, Yy - h - 1, 2, 1); R(c, k % 3 ? '#a8a69e' : '#6a6a76', X - k * 2, Yy - h, 2, h); } R(c, '#3a3a44', X - 130, Yy - 1, 130, 1); } });
      C.arrow(st, 728, st.g - 58, () => !s.done)._3 = 1; G.toast(W('Get between the wave and Coda. I: Breaker Rush', '赶在石浪前面，挡住寇妲。I：破阵冲'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player; if (!st || s.done) return; s.t++; const kx = p.x - st.off; G.state.energy = Math.max(G.state.energy, 60); if (p.cd && s.t === 1) p.cd.i = 0;
      if (s.back) { p.vx *= 0.9; if (--s.back === 30) fx.flash('#ffffff', 10); if (s.back <= 0) { s.t = 0; s.wave = null; C.place(st, 532, 1); p.enter('idle'); C.full(); s.coda.pose = 'guard'; if (p.cd) p.cd.i = 0; } return; }
      if (s.t < 34) { s.aldric.pose = 'a4'; s.aldric.act('a4', 2, 0); if (s.t === 6) sfx('charge'); }
      if (s.t === 34) { s.aldric.act('a4', 40, 1); s.wave = { x: 458, v: 2.3 * Math.max(0.7, 1 - s.lost * 0.12) }; sfx('heavy'); fx.shake(7, 20); fx.ring(st.X(456), st.g, '#e8e0d0', 3, 30, 14); }
      const w = s.wave; if (!w) return; if (s.t > 74) s.aldric.pose = 'idle'; w.x += w.v; w.v = Math.min(4.2, w.v + 0.012); if (s.t % 3 === 0) { fx.spark(st.X(w.x), st.g - 6, '#d8d6cc', 3, 1.8); if (s.t % 12 === 0) { fx.shake(2, 5); sfx('land'); } }
      if (!w.hit && kx > 706 && p.y > st.g - 30 && w.x >= kx - 6) { s.done = 1; sfx('explode'); G.hitstop = 10; fx.flash('#ffffff', 20); fx.shake(10, 24); X4.pose(p, 'brace'); T.next(); return; }
      if (!w.hit && kx <= 706 && Math.abs(w.x - kx) < 10 && p.y > st.g - 14) { w.hit = 1; p.enter('hurt'); p.vx = 3; p.vy = -4.5; sfx('hit'); fx.spark(p.x, p.y - 10, '#e8e0d0', 12, 2.4); }
      if (w.x > 752) { s.wave = null; s.lost++; s.back = 74; s.coda.pose = 'stagger'; sfx('explode'); fx.shake(8, 20); fx.spark(st.X(752), st.g - 18, '#e8e0d0', 24, 3); fx.text(st.X(700), st.g - 60, W('Faster than the wave', '要比石浪快'), GOLD); }
    }
  };

  // ---------------------------------------------------------------- the round window
  const sl = x => x < HG.stair0 ? 320 : x < HG.stair1 ? 320 - Math.round((x - HG.stair0) / (HG.stair1 - HG.stair0) * HG.gal) : 320 - HG.gal;
  T.KINDS.window = {
    start(z) {
      const st = C.stage(z, 'hall'), s = T.run.st; clear(z); C.full(); st.lo = st.X(690); st.hi = st.X(912); Object.assign(st.h, { desk: 0, players: 0, crack: 1, doorOpen: 1, kite: 1 }); C.place(st, 728, 1); C.check(st, 728); SW.audio.music('boss');
      slope(st, x => sl(x) - 320 + st.g); if (!st.wall) st.wall = C.solid(st, 900, st.g - 230, 60, 230);
      Object.assign(s, { st, t: 0, fl: [], slow: 0, done: 0, tip: 0 }); behind(st, stand(st, 'aldric', 440, { face: -1, pose: 'guard' })); behind(st, stand(st, 'fenn', 392, {})); s.elixa = behind(st, stand(st, 'elixa', 640, {})); behind(st, stand(st, 'coda', 752, { face: 1, dy: -HG.sh }));
      const rs = SW.data.heroes.rook.sheet; for (let i = 0; i < 3; i++) behind(st, stand(st, 'rook', 604 + i * 12, { alpha: 0.72, pose: 'shock', ice: 1 })); s.rooks = [0, 1].map(i => behind(st, stand(st, 'rook', 664 + i * 14, { alpha: i ? 0.72 : 1, face: -1, pose: 'guard', sheet: rs })));
      s.rooks[0].say('Window!', '窗户！', 120);
      mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { const t = SW.frame, X = Math.round(st.X(416) - cam.x), g = Math.round(st.g - cam.y); E5.wolfDraw(c, X, g, 24, 1, { run: 0, snarl: 1, t }); art.glow(c, X, g - 14, 26, '#a78bfa', 0.3); for (let i = 0; i < 3; i++) { const x = Math.round(st.X(604 + i * 12) - cam.x); c.globalAlpha = 0.5; R(c, ICE, x - 9, g - 38, 18, 38); c.globalAlpha = 1; R(c, '#ffffff', x - 8, g - 37, 1, 30); } } });
      mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) { for (const f of s.fl) { const X = Math.round(st.X(f.x) - cam.x), Yy = Math.round(f.y - cam.y), k = f.k ? FIRE : ICE; if (f.n > 0) { const gx = Math.round(st.X(f.x1) - cam.x), gy = Math.round(f.y1 - cam.y); if ((f.n >> 2) % 2) R(c, k, gx - 8, gy - 1, 17, 1); R(c, '#14141c', X - 2, Yy - 4, 5, 7); R(c, k, X - 1, Yy - 2, 3, 4); R(c, '#a0784a', X, Yy - 5, 1, 2); art.glow(c, X, Yy, 9, k, 0.5); }
        else { const q = -f.n / 40; for (let i = 0; i < 12; i++) R(c, i % 3 ? k : '#ffffff', X - 14 + (i * 7) % 29, Yy - Math.round(((i * 5 + SW.frame) % 16) * (1 - q)), 2, 2); art.glow(c, X, Yy - 6, 18, k, 0.5 * (1 - q)); } } } });
      C.arrow(st, HG.win, st.g - HG.winY - 26, () => !s.done)._3 = 1; G.toast(W('Up the stair, then up the iron ribs: jump, hold D and W', '上台阶，再爬铁肋：跳起来，按住 D 和 W'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player; if (!st || s.done) return; s.t++; const kx = p.x - st.off, up = st.g - p.y;
      if (s.slow > 0) { s.slow--; if (Math.abs(p.vx) > 0.9) p.vx = Math.sign(p.vx) * 0.9; if (s.slow % 8 === 0) fx.spark(p.x, p.y - 14, ICE, 2, 0.6); }
      // Elixa: red, then blue
      if (s.t % 96 === 40) { s.elixa.act('a1', 24, 1); sfx('swing'); const x1 = clamp(kx + p.vx * 22, 760, 892); s.fl.push({ x0: 648, y0: st.g - 26, x: 648, y: 0, x1, y1: st.hy(x1), n: 46, k: (s.t / 96 | 0) % 2 === 0 ? 1 : 0 }); }
      for (const f of s.fl) { f.n--; if (f.n > 0) { const q = 1 - f.n / 46; f.x = f.x0 + (f.x1 - f.x0) * q; f.y = f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 74; } else { if (f.n === 0) { f.x = f.x1; f.y = f.y1; sfx('explode'); fx.ring(st.X(f.x), f.y - 4, f.k ? FIRE : ICE, 3, 24, 14); if (Math.abs(kx - f.x) < 22 && Math.abs(p.y - f.y) < 26 && p.iframes <= 0 && !p.dead) { if (f.k) { if (p.state !== 'guard') { p.enter('hurt'); p.vx = -2; p.vy = -2; G.state.hp = Math.max(12, G.state.hp - 8); } } else s.slow = 90; } } } }
      s.fl = s.fl.filter(f => f.n > -40);
      if (p.wallT > 0 && s.t % 10 === 0) { fx.spark(p.x + 6, p.y - 24, GOLD, 3, 1); }
      if (kx > 872 && up < HG.gal + 6 && !s.tip++) fx.text(p.x - 10, p.y - 50, W('K, then D + W', '按 K，再按住 D + W'), GOLD);
      if (up > HG.winY - 20 && kx > 872) { s.done = 1; sfx('zap'); T.next(); }
    }
  };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const bar = (c, k, col, y) => { const x = 960; y = y || 890; c.fillStyle = '#05080e'; c.fillRect(x - 164, y - 14, 328, 28); c.fillStyle = '#2a2430'; c.fillRect(x - 156, y - 8, 312, 16); c.fillStyle = col || GOLD; c.fillRect(x - 156, y - 8, Math.round(312 * clamp(k, 0, 1)), 16); };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };

  // the heat comes up beside the cable, and so do the lift cars; out from it the air is cold and falls
  E5.ride = function* (S, o) {
    const { st, kp, kael, sora, BAR } = o, bx = kp.x, by = kp.y, cold = [], q = { h: 0, vx: 0, warn: 0, warm: 0, hit: 0, t: 0 }; let car = null;
    S.camTo(240, 135, 1.0, 30, 'io');
    const d = S.addDraw((c, cx, cy, t) => {
      for (let i = 0; i < 34; i++) { const x = st.cx - 14 - ((i * 37) % 74), y = (((i * 53 - st.off * 0 - t * (3 + i % 3)) % 300) + 300) % 300 - 15; c.globalAlpha = 0.25 + 0.5 * (1 - (st.cx - x) / 100); R(c, i % 3 ? '#ffcf8a' : '#fff0c8', x - cx, y - cy, 1, 4); } c.globalAlpha = 1;
      for (const k of cold) { const a = Math.min(1, k.n / 30, (k.n0 - k.n) / 30); c.globalAlpha = 0.16 * a; R(c, '#dff0ff', k.x - 24 - cx, 0, 48, 270); c.globalAlpha = 0.8 * a; for (let i = 0; i < 14; i++) R(c, i % 2 ? '#ffffff' : '#bfdcf4', k.x - 22 + (i * 13) % 44 - cx, ((i * 41 + t * 5) % 300) - 15, 1, 7); c.globalAlpha = 1; }
      if (q.warn > 0 && (t >> 2) % 2) for (let i = 0; i < 6; i++) R(c, '#ff6a5a', st.cx - 6 + i - cx, 14 + i * 2, 13 - i * 2, 2);
    }, -0.55);
    const off = over(S, c => { say2(c, q.warn > 0 || car ? W('A lift car! A: lean away from the cable', '电梯厢！按 A：离开缆绳') : W('A / D: lean. The heat is beside the cable', 'A / D：侧身。热气在缆绳边上'), 860, q.warn > 0 || car ? '#ff9a8a' : GOLD);
      const x = 150, y0 = 260, H = 520; c.fillStyle = '#05080e'; c.fillRect(x - 14, y0 - 8, 28, H + 16); c.fillStyle = '#2a4a6a'; c.fillRect(x - 6, y0, 12, H); c.fillStyle = GOLD; c.fillRect(x - 6, y0 + H * (1 - q.h), 12, H * q.h); c.fillStyle = '#ffffff'; c.fillRect(x - 20, y0 + H * (1 - q.h) - 4, 40, 8); c.fillStyle = '#eef4fa'; c.fillRect(x - 40, y0 - 40, 80, 20); c.fillRect(x - 24, y0 - 56, 44, 16); });
    while (q.h < 1 && q.t++ < 60 * 80) {
      const dir = (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0); q.vx = (q.vx + dir * 0.17) * 0.94; kp.x += q.vx; if (kp.x < 60) { kp.x = 60; q.vx = 0; } if (kp.x > 266) { kp.x = 266; q.vx = Math.min(0, q.vx); }
      q.warm = clamp((kp.x - 110) / 140, 0, 1); let up = 0.00035 + 0.00105 * q.warm; for (const k of cold) if (Math.abs(kp.x - k.x) < 26 && k.n > 20 && k.n0 - k.n > 24) { up = -0.0013; if (q.t % 7 === 0) S.shake(1, 5); } for (const k of cold) k.n--; if (cold.length && cold[0].n <= 0) cold.shift();
      if (q.t % 150 === 60) cold.push({ x: q.t % 300 === 60 ? 110 + (q.t * 7) % 60 : kp.x < 220 ? kp.x : 170, n: 170, n0: 170 });
      const k = q.t % 270; if (k === 130) { q.warn = 60; S.sfx('charge'); } if (q.warn > 0) { q.warn--; if (q.warn % 20 === 10) S.sfx('blip', 1200); if (q.warn === 0) { car = { y: -40 }; } }
      if (car) { car.y += 3.4; st.car = car.y; if (!q.hit && kp.x > 236 && Math.abs(car.y + 8 - (kp.y + 26)) < 44) { q.hit = 60; q.vx = -6; q.h = Math.max(0, q.h - 0.07); S.sfx('heavy'); S.shake(6, 16); fx.spark(kp.x + 16, kp.y + 20, '#ffe08a', 14, 2.4); } if (car.y > 300) { car = null; st.car = null; } }
      if (q.hit > 0) q.hit--; q.h = clamp(q.h + up, 0, 1); st.v += (1.0 + 3.2 * q.warm * (up > 0 ? 1 : 0) - st.v) * 0.05; kp.y = by + (1 - q.warm) * 10 + (up < 0 ? 8 : 0) + Math.sin(q.t * 0.05) * 2;
      sora.x = kp.x - 10; kael.x = kp.x + 10; sora.y = kael.y = kp.y + BAR + 42; if (q.warm > 0.7 && q.t % 5 === 0) fx.spark(kp.x + 12, kp.y - 8, '#ffcf8a', 1, 0.8); yield 1;
    }
    off(); const i = S.draws.indexOf(d); if (i >= 0) S.draws.splice(i, 1); while (car) { car.y += 4; st.car = car.y; if (car.y > 300) car = null; yield 1; } st.car = null; S.sfx('awaken'); kael.y = sora.y = by + BAR + 42; for (let n = 0; n < 24; n++) { const e = (bx - kp.x) * 0.16; kp.x += e; kp.y += (by - kp.y) * 0.16; sora.x = kp.x - 10; kael.x = kp.x + 10; yield 1; } kp.x = bx; kp.y = by; sora.x = bx - 10; kael.x = bx + 10; st.v = 1.6;
  };
  // the card stops exactly in front of him
  E5.flip = function* (S, kael) { const off = over(S, c => say2(c, W('J: turn it over', 'J：翻开它'), 190, GOLD)); for (let i = 0; i < 1200 && !tap('attack'); i++) yield 1; off(); S.pose(kael, 'reach'); S.sfx('swing'); yield 10; S.pose(kael, 'idle'); };
  // the tune goes down, and down, and down. And then
  E5.hum = function* (S, kael) {
    const q = { n: 0, no: 0, last: 0, t: 0, up: 0 }, N = 5, x0 = 560, dx = 150, y0 = 300, dy = 62;
    const off = over(S, c => { q.t++; const end = q.n >= N;
      say2(c, end ? (q.no > 0 ? W('W: up', 'W：往上') : W('And the last note?', '最后一个音呢？')) : W('S: down with the tune', 'S：跟着调子往下'), 190, q.last > 0 ? '#ff8a7a' : GOLD);
      for (let i = 0; i <= N; i++) { const X = x0 + i * dx, on = i < q.n || q.up, Yy = i < N ? y0 + i * dy : q.up ? y0 - 70 : y0 + N * dy; if (i === N && !q.up && !end) continue; c.fillStyle = '#05080e'; c.fillRect(X - 6, Yy - 6, 112, 28); c.fillStyle = on ? '#ffe9a8' : i === q.n && (q.t >> 3) % 2 ? '#ffffff' : '#5a4a5a'; c.fillRect(X, Yy, 100, 16); if (i === N && end && !q.up) { c.fillStyle = q.last > 0 ? '#ff8a7a' : '#ffffff'; c.fillRect(X + 40, Yy - 60, 20, 30); } } });
    for (let i = 0; i < 3000; i++) {
      if (q.last > 0) q.last--;
      if (q.n < N) { if (tap('down')) { S.sfx('blip', 900 - q.n * 90); q.n++; S.pose(kael, q.n % 2 ? 'talk' : 'headdown'); fx.spark(kael.x + 6, kael.y - 30, GOLD, 2, 0.6); } }
      else if (tap('up')) { q.up = 1; S.sfx('blip', 1500); S.sfx('awaken'); fx.ring(kael.x, kael.y - 34, '#fff4c8', 3, 40, 24); S.pose(kael, 'lookup'); for (let k = 0; k < 14; k++) fx.spark(kael.x, kael.y - 34 - k * 4, '#fff4c8', 1, 0.6); yield 34; break; }
      else if (tap('down') || tap('attack')) { q.no++; q.last = 40; S.sfx('deny'); const r = S.who('rook'); if (r) S.emote(r, 'sweat', 40); }
      yield 1;
    } off();
  };
  // one of the two was cut. The glass over the third point
  E5.seal = function* (S) {
    const q = { i: 0, no: 0, ok: 0, t: 0 }, X = [300, 1050];
    const off = over(S, c => { q.t++; say2(c, q.no > 0 ? W('Rough, like a cliff. That one broke.', '断口粗，像悬崖。那张是摔裂的。') : W('Which one was cut?  A / D, J', '哪一张是刻出来的？A / D，J'), 905, q.no > 0 ? '#ff8a7a' : GOLD);
      const x = X[q.i], y = 230; c.fillStyle = q.ok ? '#7affa0' : '#ffffff'; c.fillRect(x, y + 33 * 18 + 14, 33 * 18, 10); c.fillRect(x, y + 33 * 18 - 10, 10, 30); c.fillRect(x + 33 * 18 - 10, y + 33 * 18 - 10, 10, 30);
      // the glass
      const gx = x + 560, gy = y + 470; c.save(); c.beginPath(); c.arc(gx, gy, 120, 0, Math.PI * 2); c.closePath(); c.fillStyle = '#f2e8d4'; c.fill(); c.clip(); E5.sealDraw(c, gx - 11 * 44, gy - 8.2 * 44, 44, q.i ? 'clean' : 'rough'); c.restore(); c.strokeStyle = '#c8962a'; c.lineWidth = 14; c.beginPath(); c.arc(gx, gy, 122, 0, Math.PI * 2); c.stroke(); });
    for (let n = 0; n < 3000; n++) { if (q.no > 0) q.no--; if (tap('left')) { q.i = 0; S.sfx('blip', 700); } if (tap('right')) { q.i = 1; S.sfx('blip', 700); } if (tap('attack')) { if (q.i) { q.ok = 1; q.no = 0; S.sfx('perfect'); yield 40; break; } q.no = 90; S.sfx('deny'); } yield 1; } off();
  };
  // the numb place wakes with a kick
  E5.wheel = function* (S, kael, st) {
    const q = { k: 0, tries: 0 }, x0 = st.wheel.x, end = kael.x + 24, off = over(S, c => { say2(c, W('U, U, U: wake the storm', '连按 U：把雷叫醒'), 190, q.k > 0.5 ? GOLD : '#ffffff'); bar(c, q.k, q.k > 0.5 ? GOLD : '#9a9aa8'); }); S.pose(kael, 'charge');
    for (let n = 0; n < 2400 && q.k < 1; n++) {
      st.wheel.x -= 0.34; if (tap('skill') || tap('attack')) { q.k += 0.085; fx.spark(kael.x + 8, kael.y - 18, q.k > 0.5 ? GOLD : '#8a8a8a', 3, 0.6 + q.k); S.sfx(q.k > 0.5 ? 'zap' : 'blip', 300 + q.k * 500); } else q.k = Math.max(0, q.k - 0.0035); kael.tremble = q.k > 0.5 ? 1 : 0;
      if (st.wheel.x < end) { S.sfx('explode'); S.shake(6, 16); fx.spark(kael.x + 10, kael.y - 16, FIRE, 20, 3); st.wheel.x = x0; q.k *= 0.6; S.pose(kael, 'hurt'); if (++q.tries >= 3) q.k = 1; yield 34; S.pose(kael, 'charge'); } yield 1;
    } kael.tremble = 0; off();
  };
})();
