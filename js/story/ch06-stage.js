'use strict';
// Shattered Worlds - the places of the film's sixth episode as places to play in (chapter 6), on the film's own sets
// (MV.ep6 in js/film/ep06.js), and the small jobs of the chapter.
//   sets: 'lane' (Fish Lane), 'cell' (the Lantern Cell, js/story/boss-sable.js), 'oldline' (the end of the old line)
//   { kind: 'lane' }      the Surface's collectors: the slate on the forearm, the cudgel; the big one thinks again
//   { kind: 'oldline' }   past the last lamp, along the dead rails, to the light that is not lamplight
//   inside the film's own shots: start for the gate (D), turn the red wheel (J), show the seat (J), bow (S)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep6 || !C || !C.SETS || !X3 || !X4 || !T.KINDS || !SW.film || !SW.Enemy) return;
  const E6 = MV.ep6, W = Y.W, R = art.rect, GOLD = '#ffe27a', VIO = E6.VIO, PINK = '#ffc8e0', clamp = SW.clamp, sfx = C.sfx;
  const X6 = SW.ch6 = {};
  const mine = X4.mine, stand = X4.stand, behind = X4.behind, clear = X3.clear;

  // ---------- the sets ----------
  C.SETS.lane = { zone: 'slums', ref: 1080, lo: 910, hi: 1250, build(S, g) { E6.lift(S, 0.14, [1000, 1120], g, '#ffd8a8'); E6.laneSet(S, g); return {}; } };
  // the Lantern Cell: h.out lanterns have gone out, h.dark is how dark the room is
  const CHAIN = X6.CHAIN = [[262, 62], [408, 72], [520, 58], [600, 68]];
  C.SETS.cell = { zone: 'market', ref: 440, lo: 134, hi: 694, tint: ['#10061e', 0.2], build(S, g) {
    E6.cellSet(S, g); const h = { out: 0, dark: 0 };
    S.addDraw((c, cx, cy) => { for (let i = 0; i < h.out && i < 4; i++) { const x = Math.round(CHAIN[i][0] - cx), y = Math.round(g - CHAIN[i][1] - cy); R(c, '#0c0816', x - 6, y - 2, 13, 15); R(c, '#241a30', x - 4, y, 9, 11); }
      if (h.dark > 0) { c.globalAlpha = Math.min(0.8, h.dark); R(c, '#020108', 0, 0, SW.W, SW.H); c.globalAlpha = 1; } }, 3.5);
    return h; } };
  // the old line: the film's dojo at the far end, and before it the dark where the lamps stop
  const dk = document.createElement('canvas'); dk.width = 480; dk.height = 270; const dc = dk.getContext('2d');
  C.SETS.oldline = { zone: 'metro', ref: 740, lo: 70, hi: 566, build(S, g, st) {
    E6.lift(S, 0.16, [740, 610], g, PINK); E6.dojoSet(S, g); const h = { r: 44, fl: 0 };
    S.props([['sign', 150, { text: '……', col: '#2a2420', tc: '#6a6460', h: 46, z: -1.6 }], ['rubble', 110, { w: 30, z: 1 }], ['crate', 196, { n: 1, z: -1, v: 4 }], ['scrap', 330, { w: 46, h: 20, z: -1.4, v: 2 }], ['rubble', 470, { w: 34, z: 1 }], ['puddle', 430, { w: 26 }]]);
    // the fallen platform (two slabs to get over) and the heap of old seats
    S.addDraw((c, cx, cy) => { const slab = (x, w, hh) => { const X = Math.round(x - cx), Yy = Math.round(g - hh - cy); R(c, '#0c0a10', X - 1, Yy - 1, w + 2, hh + 1); R(c, '#3a3640', X, Yy, w, hh); R(c, '#5a5662', X, Yy, w, 2); for (let i = 6; i < w; i += 11) R(c, '#2a2630', X + i, Yy + 3, 1, hh - 3); R(c, '#c8b060', X + 2, Yy + 2, w - 4, 1); };
      slab(236, 56, 30); slab(372, 44, 50); slab(416, 30, 24);
      for (let i = 0; i < 5; i++) { const X = Math.round(296 + i * 9 - cx), Yy = Math.round(g - 8 - (i % 2) * 5 - cy); R(c, '#16121c', X - 1, Yy - 9, 9, 10); R(c, '#5a3a3a', X, Yy - 8, 7, 5); R(c, '#3a2a2e', X, Yy - 3, 7, 3); } }, -0.5);
    // the dark: a little light off his own hands, more when he throws a spark; the light of the tree at the far end
    S.addDraw((c, cx, cy, t) => { const p = G.player; if (!p) return; dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, 480, 270); dc.fillStyle = 'rgba(3,2,8,0.89)'; dc.fillRect(0, 0, 480, 270); dc.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a) => { const gr = dc.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(0.55, 'rgba(0,0,0,' + a * 0.7 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = gr; dc.fillRect(x - r, y - r, r * 2, r * 2); };
      hole(p.x - st.off - cx, p.y - 20 - cy, h.r + h.fl * 1.6 + Math.sin(t * 0.3) * 2, 1); hole(790 - cx, g - 60 - cy, 250, 1); hole(790 - cx, g - 200 - cy, 150, 0.9);
      for (const s of st.zone.shots) if (s.team === 'player' && !s.gone) hole(s.x - st.off - cx, s.y - cy, 50, 0.9);
      c.drawImage(dk, 0, 0);
      // petals, further than the light reaches
      for (let i = 0; i < 16; i++) { const x = 790 - ((i * 61 + t * (0.5 + (i % 3) * 0.2)) % 420), y = g - 150 + ((i * 37 + t * 0.4) % 150); c.globalAlpha = 0.25 + 0.6 * clamp((x - 380) / 300, 0, 1); R(c, i % 3 ? '#ff9cc8' : '#ffd0e4', x - cx + Math.sin(t * 0.05 + i) * 4, y - cy, 2, 2); } c.globalAlpha = 1; }, 4.5);
    return h; } };
  Object.assign(C.AT, { lane: ['lane', 1000], sable: ['cell', 380], sable2: ['cell', 380], oldline: ['oldline', 96] });

  // what Kael says in a played part (a bubble over him), and a line of someone who is not there (st.cap)
  X6.voice = st => { const s = T.run.st; return mine(st, { x: 0, y: 0, front: true, update() { if (s.kb && --s.kb.t <= 0) s.kb = null; if (s.cap && --s.cap.t <= 0) s.cap = null; },
    draw(c, cam) { const p = G.player; if (s.kb && p) Y.bubble(c, { x: p.x, y: p.y, bub: s.kb }, cam);
      if (s.cap) { const a = Math.min(1, s.cap.t / 20, (s.cap.n - s.cap.t) / 20), w = SW.textW(s.cap.s) + 16; c.globalAlpha = Math.max(0, a) * 0.8; R(c, '#05060c', 240 - (w >> 1), 62, w, 15); c.globalAlpha = Math.max(0, a); SW.text(c, s.cap.s, 240, 66, s.cap.col || '#ffe7a8', { align: 'center', raw: true }); c.globalAlpha = 1; } } }); };
  X6.kael = (en, zh, n) => { T.run.st.kb = { s: W(en, zh), t: n || 110 }; };
  X6.cap = (en, zh, n, col) => { T.run.st.cap = { s: W(en, zh), t: n || 150, n: n || 150, col }; };

  // ---------------------------------------------------------------- Fish Lane
  const MAN = { slate: () => ({ name: W('Collector', '收水人'), sheet: 'enforcer', hp: 72, dmg: 7, speed: 1.0, xp: 8, creds: 4, ai: 'melee', range: 28, aggro: 500, windup: 28, w: 12, h: 30 }),
    cudgel: () => ({ name: W('Cudgel', '拿棍的'), sheet: 'thug', hp: 58, dmg: 6, speed: 1.25, xp: 8, creds: 4, ai: 'melee', range: 30, aggro: 500, windup: 20, w: 12, h: 30 }) };
  class LaneMan extends SW.Enemy {
    static at(st, x, kind) { const e = C.make(LaneMan, 'tl_lane_' + kind, MAN[kind](), st.X(x), st.g); e.tl = true; e._3 = 1; e.stg = st; e.state = 'chase'; e.face = -1; e.hp0 = e.hp; return e; }
    update(g, z) { if (g.busy()) return; super.update(g, z); this.x = clamp(this.x, this.stg.lo + 6, this.stg.hi - 6); }
  }
  T.KINDS.lane = {
    start(z) {
      const st = C.stage(z, 'lane'), s = T.run.st, p = G.player; clear(z); C.full(); C.place(st, 1000, 1); C.check(st, 1000); p.invuln = 40; SW.audio.music('boss');
      Object.assign(s, { st, t: 0, men: [], done: 0 }); X6.voice(st);
      behind(st, stand(st, 'ferra', 936, {})); s.rook = behind(st, stand(st, 'rook', 962, { pose: 'guard' })); behind(st, stand(st, 'bando', 918, { pose: 'guard', face: 1 }));
      s.thug = stand(st, 'thug', 1104, { face: -1, pose: 'guard' }); s.big = behind(st, stand(st, 'brawler', 1156, { face: -1, pose: 'guard' }));
      s.men.push(z.add(LaneMan.at(st, 1034, 'slate'))); G.alert && G.alert();
      G.toast(W('S: take the slate on your arm. Then hit back', 'S：用前臂挡住石板。然后还手'), GOLD);
    },
    tick(z) {
      const s = T.run.st, st = s.st; if (!st || s.done) return; s.t++; const c1 = s.men[0];
      // the thug comes in low when the collector is in trouble
      if (s.thug && (s.t > 420 || !c1 || c1.dead || c1.gone || c1.hp < c1.hp0 * 0.45)) { const x = s.thug.x - st.off; s.thug.gone = true; s.thug = null; s.men.push(z.add(LaneMan.at(st, x, 'cudgel'))); sfx('roar'); s.rook.say('Behind you! The stick!', '后面！拿棍的！', 90); }
      if (!s.thug && s.men.every(e => e.dead || e.gone)) { if (!s.end) { s.end = 1; s.big.pose = 'hurt'; s.big.say('...', '……', 60); sfx('zap'); fx.spark(G.player.x + G.player.face * 8, G.player.y - 22, GOLD, 10, 2); } if (++s.end > 50) { s.done = 1; G.addXP(20); T.next(); } }
    }
  };

  // ---------------------------------------------------------------- the old line
  T.KINDS.oldline = {
    start(z) {
      const st = C.stage(z, 'oldline'), s = T.run.st; clear(z); C.full(); C.place(st, 96, 1); C.check(st, 96); SW.audio.music('metro');
      Object.assign(s, { st, t: 0, done: 0 }); X6.voice(st);
      if (!st.slabs) st.slabs = [C.solid(st, 236, st.g - 30, 56, 30), C.solid(st, 372, st.g - 50, 44, 50), C.solid(st, 416, st.g - 24, 30, 24)];
      C.arrow(st, 540, st.g - 50, () => !s.done && G.player.x - st.off > 330)._3 = 1;
      G.toast(W('The lamps stop here. U: a spark to see by', '灯到这儿就没了。U：打个火花照路'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player; if (!st || s.done) return; s.t++; const h = st.h, kx = p.x - st.off;
      if (I.hit('skill') || I.hit('special')) h.fl = 40; if (h.fl > 0) h.fl--;
      if (p.wallT > 0 && s.t % 10 === 0) fx.spark(p.x + p.face * 6, p.y - 22, GOLD, 2, 0.8);
      if (kx > 150 && !s.a) { s.a = 1; X6.kael('...a collapsed platform. Up and over.', '……塌了的站台。翻过去。', 110); }
      if (kx > 460 && !s.b) { s.b = 1; X6.kael('That is not lamplight.', '那不是灯光。', 100); }
      if (kx > 536) { s.done = 1; T.next(); }
    }
  };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  // Brann's hand is going to come down on his shoulder, but he starts for the gate himself
  E6.gate = function* (S, kael) { const off = over(S, c => say2(c, W('D: go to the gate', 'D：去货门'), 190, GOLD)); for (let i = 0; i < 1500 && !I.held('right'); i++) yield 1; off(); };
  E6.show = function* (S, kael) { const off = over(S, c => say2(c, W('J: show her', 'J：给她看'), 190, GOLD)); for (let i = 0; i < 1500 && !tap('attack'); i++) yield 1; off(); };
  E6.bow = function* (S, kael) { const off = over(S, c => say2(c, W('S: bow', 'S：鞠躬'), 190, GOLD)); for (let i = 0; i < 1500 && !I.held('down'); i++) yield 1; off(); };
  // the red wheel: the water comes for about as long as it takes to say a name
  E6.tap = function* (S, kael, st, kj) {
    const q = { fill: 0, dead: 0, dt: 0, dry: 0 }; kj.full = 0; st.drip = 0; st.flow = 0;
    const off = over(S, c => { say2(c, q.dead ? W('J: turn it again', 'J：再拧') : W('J: turn the red wheel', 'J：拧那个红轮子'), 190, q.dead ? '#c8c8d0' : GOLD);
      const x = 1560, y = 330, w = 120, hh = 380; c.fillStyle = '#05080e'; c.fillRect(x - 12, y - 12, w + 24, hh + 24); c.fillStyle = '#3a4a56'; c.fillRect(x, y, w, hh); c.fillStyle = '#7fd4ff'; c.fillRect(x, y + hh * (1 - q.fill), w, hh * q.fill);
      c.fillStyle = '#ffd98a'; c.fillRect(x - 24, y + hh * 0.5 - 3, w + 48, 6); say2(c, W('half', '半壶'), y + hh * 0.5 - 30, '#ffd98a', 30, x + w + 90); });
    for (let n = 0; n < 2400; n++) {
      if (tap('attack')) { st.wheel = (st.wheel || 0) + 0.7; S.sfx('gate'); if (!q.dead) st.flow = 1; else { q.dry++; S.sfx('deny'); S.shake(1, 4); } }
      if (!q.dead) { st.flow = Math.max(0, st.flow - 0.022); if (st.flow > 0.05) { q.fill += 0.0026 * (0.4 + st.flow); if (n % 9 === 0) fx.spark(st.tx || kael.x - 16, kael.y - 14, '#bfe8ff', 2, 0.8); } if (q.fill >= 0.33) { q.dead = 1; S.sfx('heavy'); S.shake(3, 10); } }
      else { q.dt++; st.flow = Math.max(0, 0.6 - q.dt / 50); if (q.dt === 50) S.sfx('land'); if (q.dt > 60 && (q.dry >= 2 || q.dt > 240)) break; }
      yield 1;
    } st.flow = 0; st.drip = 1; kj.full = 1; off();
  };
})();
