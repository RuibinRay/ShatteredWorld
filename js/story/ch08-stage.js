'use strict';
// Shattered Worlds - the place of the film's eighth episode as a place to play in (chapter 8), on the film's own set
// (MV.ep8 in js/film/ep08.js), and the small jobs of the chapter.
//   set: 'bowl' (the Stone Bowl: Deepline's corner, the ring, the Sky's dais)
//   Kael does not fight in this episode: he is the last card. What he does is played:
//   the token at the tunnel mouth (J), a run out to Nami (D), "Me!" (J), between Nyra and Sen (D), a hand for Sen (J),
//   the walk out alone into the laugh (hold D), the fist (J);
//   and, in the second bout, the ice that flies wide at the boy in Deepline's corner (kind 'shards').
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep8 || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E8 = MV.ep8, W = Y.W, GOLD = '#ffe27a', ICE = '#bfe9ff', FIRE = '#ff8a3a', clamp = SW.clamp, lerp = (a, b, k) => a + (b - a) * k;
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const sfx = (n, a) => SW.audio.sfx(n, a), stand = X4.stand, behind = X4.behind, mine = X4.mine;
  const X8 = SW.ch8 = {};

  // ---------- the set ----------
  C.SETS.bowl = { zone: 'pit', ref: 240, lo: 72, hi: 196, build(S, g) { const pr = E8.bowlSet(S, g); return { deep: pr[0], big: pr[1] }; } };
  Object.assign(C.AT, { shards: ['bowl', 100] });

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off = over(S, c => say2(c, W(en, zh), 190, GOLD)); for (let i = 0; i < (lim || 1500) && !ok(); i++) yield 1; off(); };
  E8.token = function* (S, kael) { yield* prompt(S, 'J: hold out your token', 'J：把令牌递过去', () => tap('attack')); };
  E8.go = function* (S, kael, n) {
    if (n === 1) yield* prompt(S, 'D: go to her', 'D：到她身边去', () => I.held('right') || tap('right'));
    else if (n === 2) yield* prompt(S, 'J: "Me!"', 'J：“我去！”', () => tap('attack'));
    else yield* prompt(S, 'D: get between them', 'D：挡到他们中间', () => I.held('right') || tap('right'));
  };
  E8.hand = function* (S, kael) { yield* prompt(S, 'J: pull him up', 'J：拉他起来', () => tap('attack')); sfx('land'); };
  // the walk out, alone, into the laugh: every step of it is his
  E8.out = function* (S, kael, x) {
    const q = { idle: 0, t: 0 }, off = over(S, c => say2(c, W('Hold D: walk out. Alone', '按住 D：走出去。一个人'), 190, GOLD));
    let walking = false;
    for (; q.t < 3000 && kael.x < x - 0.5; q.t++) {
      const on = I.held('right') || q.idle > 360;
      if (on) { kael.x = Math.min(x, kael.x + 0.6); kael.face = 1; if (!walking) { S.pose(kael, 'walk'); walking = true; } }
      else { q.idle++; if (walking) { S.pose(kael, 'idle'); walking = false; } }
      if (q.t % 150 === 40) sfx('roar');
      yield 1;
    }
    kael.x = x; S.pose(kael, 'idle'); off();
  };
  E8.up = function* (S, kael) { yield* prompt(S, 'J: close your fist', 'J：握紧拳头', () => tap('attack')); sfx('zap'); fx.spark(kael.x + 8, kael.y - 19, GOLD, 12, 2); S.flash && S.flash(GOLD, 5); };

  // ---------------------------------------------------------------- the second bout, from Deepline's corner
  // A wall of ice goes up; Pyra runs into it burning; the wall goes off like a cannon, and what is left of it flies wide,
  // over the rail, at the boy. Each piece is broken with a fist, a spark, or (it costs him) with his own body.
  const WAVES = [1, 2, 2, 3, 3, 4];   // ... and then the one the film shows: high, over the rail
  class Shard {
    constructor(stg, o) { Object.assign(this, { stg, t: 0, hittable: true, tl: true, _3: 1, front: true, w: 10, h: 8, spin: 0 }, o); this.x = this.x0; this.y = this.y0; }
    box() { return { x: this.x - this.w / 2 - 3, y: this.y - this.h / 2 - 3, w: this.w + 6, h: this.h + 6 }; }
    burst(col) { const x = this.x, y = this.y; this.gone = true; this.hittable = false; fx.spark(x, y, ICE, this.big ? 16 : 9, 2.4); fx.spark(x, y, col || GOLD, this.big ? 12 : 6, 2); fx.ring(x, y, col || GOLD, 2, this.big ? 24 : 14, 10); fx.debris(x, y, ICE, this.big ? 5 : 3); }
    takeHit(atk) { if (this.gone) return 'none'; const s = T.run.st; this.burst(GOLD); sfx('zap'); s.broke++; s.byHand++; atk.dealt = 1; if (this.big) { s.last = 1; G.hitstop = Math.max(G.hitstop, 9); fx.shake(4, 12); } return 'hit'; }
    update(g) {
      if (this.gone || g.busy()) return; const s = T.run.st, p = g.player; this.t++; this.spin++;
      const k = Math.min(1, this.t / this.N); this.x = lerp(this.x0, this.x1, k); this.y = lerp(this.y0, this.y1, k) - Math.sin(k * Math.PI) * this.H;
      if (this.t % 4 === 0) fx.spark(this.x + 3, this.y, ICE, 1, 0.5);
      // on his own body: the boy is safe, and it hurts
      if (p && !p.dead) { const b = p.box(), q = this.box(); if (q.x < b.x + b.w && q.x + q.w > b.x && q.y < b.y + b.h && q.y + q.h > b.y) {
        const atk = { team: 'enemy', x: q.x, y: q.y, w: q.w, h: q.h, dmg: Math.round(p.hpMax() * (this.big ? 0.12 : 0.08)), kx: -1.6, ky: -1, stun: 10, hitSet: new Set(), srcX: this.x + 12 };
        SW.strike(g, atk); if (atk.result && atk.result !== 'none') { this.burst(atk.result === 'hit' ? '#ffffff' : GOLD); sfx(atk.result === 'hit' ? 'hit' : 'block'); s.broke++; if (atk.result === 'hit') s.body++; if (this.big) s.last = 1; return; } } }
      if (k >= 1) { s.through++; this.burst('#ffd0e4'); sfx('perfect'); if (s.sen) { s.sen.act('a2', 22, 1); fx.slash(this.x + 4, this.y, 1, 2, '#ffa0c0', 26); } }
    }
    draw(c, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y), b = this.big ? 1 : 0, f = (this.spin >> 2) % 2;
      art.glow(c, x, y, b ? 11 : 7, ICE, 0.5);
      R(c, '#2a5a80', x - 4 - b, y - 2 - b, 9 + b * 2, 5 + b * 2); R(c, '#7fc6f0', x - 3 - b, y - 1 - b, 7 + b * 2, 3 + b * 2); R(c, '#ffffff', x - 3 - b, y - 1 - b, 3, 1); R(c, '#ffffff', x + 3, y + f, 2, 1); R(c, ICE, x - 1, y - 2 - b - f, 3, 1);
    }
  }
  X8.Shard = Shard;

  // the two of them in the ring: the fight goes on whatever happens in the corner
  function* bout(s, st) {
    const g = st.g, py = s.py, is = s.is, P0 = st.X(208), I0 = st.X(284), hop = function* (a, dx, n) { const x0 = a.x; for (let i = 1; i <= n; i++) { a.x = x0 + dx * i / n; a.dy2 = -Math.sin(i / n * Math.PI) * 8; yield 1; } a.dy2 = 0; };
    yield 60;
    for (let w = 0; w <= WAVES.length;) {
      const last = w === WAVES.length, n = last ? 1 : WAVES[w], slow = 1 + 0.22 * Math.min(3, s.fails);
      s.wave = w; s.through = 0;
      py.x = P0; is.x = I0; py.face = 1; is.face = -1;
      // the wall
      is.act('special', 44); sfx('charge'); const wall = s.wall = { x: is.x - 24, h: 0 };
      for (let i = 1; i <= 30; i++) { wall.h = 38 * (1 - Math.pow(1 - i / 30, 2)); if (i % 5 === 0) fx.spark(wall.x + (i % 3) * 3 - 3, g - wall.h, ICE, 2, 1); yield 1; }
      is.pose = 'guard';
      // she burns
      py.act('charge', 30); sfx('charge'); for (let i = 0; i < 26; i++) { if (i % 3 === 0) fx.spark(py.x + (i % 5) * 3 - 6, g - 8 - (i % 4) * 6, i % 2 ? FIRE : '#ffd24a', 2, 1.2); yield 1; }
      py.act('dash', 12); sfx('dash'); { const x0 = py.x, x1 = wall.x - 12; for (let i = 1; i <= 12; i++) { py.x = lerp(x0, x1, i / 12); fx.spark(py.x - 8, g - 8 - (i % 3) * 6, i % 2 ? FIRE : '#ffd24a', 3, 1); yield 1; } }
      // ... and the wall goes off like a cannon
      py.act('a4', 18, 1); sfx('explode'); fx.shake(last ? 6 : 4, 14); fx.spark(wall.x, g - 18, ICE, 16, 3); fx.spark(wall.x, g - 18, '#ffffff', 10, 2.4); fx.debris(wall.x, g - 20, ICE, 4); fx.debris(wall.x, g - 10, '#7fc6f0', 3); fx.ring(wall.x, g - 18, '#ffffff', 3, 40, 16);
      s.steam.push({ x: wall.x, y: g - 16, t: 0, n: 110 }); const wx = wall.x; s.wall = null;
      const bx = s.boy.x;
      for (let k = 0; k < n; k++) {
        const high = last || (w + k) % 2 === 1, N = Math.round((last ? 96 : Math.max(high ? 62 : 52, (high ? 84 : 70) - w * 5)) * slow);
        s.pend.push({ at: s.t + 4 + k * Math.round(26 * slow), o: { x0: wx - 4, y0: g - 30, x1: bx + 4, y1: g - (high ? 20 : 15), N, H: last ? Math.max(14, 62 - 16 * s.fails) : high ? (s.fails >= 3 ? 18 : 46) : 5, big: last } });
      }
      if (last) { X6.cap('K, then J: up, and break it', 'K 再按 J：跳起来，打碎它', 130, GOLD); }
      yield* hop(py, -22, 18); py.pose = 'guard'; yield* hop(is, 14, 14);
      // they close and trade while the ice is in the air
      for (let q = 0; s.pend.length || st.zone.ents.some(e => e instanceof Shard && !e.gone); q++) {
        if (q % 46 === 8) { const at = (q / 46 | 0) % 2 ? is : py, df = at === py ? is : py, m = (py.x + is.x) / 2; at.act(['a1', 'a2', 'a4'][(q / 46 | 0) % 3], 18, 1); df.act('guard', 18); sfx('swing'); fx.slash(m, g - 22, at.face, 1 + (q / 46 | 0) % 3, at === py ? FIRE : ICE, 26); fx.spark(m, g - 22, '#ffffff', 6, 2.4); }
        if (q % 46 === 0 && Math.abs(py.x - is.x) > 44) { py.x += 3; is.x -= 3; }
        yield 1;
      }
      yield 26;
      if (last) { if (s.last) break; s.fails++; X6.cap('Sen: "Higher."', '森恩：“再高一点。”', 110, '#ffd0e4'); continue; }
      if (s.through) { s.fails++; X6.cap(s.fails > 1 ? 'Sen: "Again. I will not be here next time."' : 'Sen: "That one was yours."', s.fails > 1 ? '森恩：“再来。下一次，我不在。”' : '森恩：“那一块，是你的。”', 130, '#ffd0e4'); yield 40; continue; }
      w++; if (w === 2) X6.kael('They are not even looking this way.', '她们根本没往这边看。', 100);
    }
    s.won = 1;
  }

  T.KINDS.shards = {
    start(z) {
      const st = C.stage(z, 'bowl'), s = T.run.st, p = G.player, g = st.g; X3.clear(z); C.full(); C.place(st, 100, 1); C.check(st, 100); p.invuln = 30; SW.audio.music('boss');
      Object.assign(s, { st, t: 0, done: 0, won: 0, last: 0, wave: 0, fails: 0, through: 0, broke: 0, byHand: 0, body: 0, pend: [], steam: [], wall: null, end: 0, kb: null, cap: null });
      // Deepline's few at the rail, its corner, and the boy who brings the water
      [['rook', 24, -4], ['sable', 39, -7], ['ferra', 55, -4]].forEach(a => behind(st, stand(st, a[0], a[1], { dy: a[2], face: 1 })));
      s.boy = stand(st, 'boy', 62, { sheet: 'kid', face: 1 });
      s.sen = behind(st, stand(st, 'sen', 78, { face: 1, pose: 'cross' })); behind(st, stand(st, 'nami', 44, { face: 1, pose: 'cross', dy: -1 }));
      // the Surface's bench, the Sky on its dais, the herald on her stand
      behind(st, stand(st, 'hollis', E8.HOME.hollis, { face: -1 })); behind(st, stand(st, 'brakk', E8.HOME.brakk, { face: -1, pose: 'cross' }));
      behind(st, stand(st, 'aldric', E8.HOME.aldric, { face: -1, dy: -E8.DAIS.h })); behind(st, stand(st, 'nyra', E8.HOME.nyra, { face: -1, dy: -E8.DAIS.h, pose: 'cross' }));
      behind(st, stand(st, 'herald', 392, { sheet: 'guard', face: -1, dy: -2 }));
      // the bout
      const fighter = (who, x, face) => { const e = stand(st, who, x, { face, pose: 'guard', rate: 20 }); const d = e.draw; e.dy2 = 0; e.draw = function (c, cam) { const y = this.y; this.y = y + (this.dy2 || 0); d.call(this, c, cam); this.y = y; }; return e; };
      s.py = fighter('pyra', 208, 1); s.is = fighter('isolde', 284, -1);
      // the wall, the steam, the tally
      mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { const wl = s.wall; if (!wl || wl.h < 1) return; const x = Math.round(wl.x - cam.x), y = Math.round(g - cam.y), h = Math.round(wl.h); R(c, '#2a5a80', x - 5, y - h, 10, h); R(c, '#7fc6f0', x - 4, y - h + 1, 8, h - 1); R(c, ICE, x - 3, y - h + 2, 3, Math.max(0, h - 3)); R(c, '#ffffff', x - 4, y - h, 8, 1); R(c, '#ffffff', x - 3, y - h + 3, 1, Math.max(0, h - 8)); for (let r = 6; r < h - 2; r += 7) R(c, '#5aa0d0', x, y - r, 3, 1); } });
      mine(st, { x: 0, y: 0, front: true, update() { s.steam.forEach(m => m.t++); s.steam = s.steam.filter(m => m.t <= m.n); },
        draw(c, cam) {
          s.steam.forEach(m => { const k = m.t / m.n; for (let i = 0; i < 8; i++) { const a = i * 0.8; art.glow(c, m.x - cam.x + Math.cos(a) * (4 + k * 22), m.y - cam.y - k * 26 - (i % 4) * 3 + Math.sin(a) * 4, 6 + k * 9, '#e8f4ff', 0.34 * (1 - k)); } });
          if (s.done) return; const txt = W('Ice broken: ', '打碎的冰：') + s.byHand + (s.body ? W('   Taken on the body: ', '   用身体挡下：') + s.body : ''), w = SW.textW(txt) + 12; c.globalAlpha = 0.75; R(c, '#05060c', 240 - (w >> 1), 82, w, 13); c.globalAlpha = 1; SW.text(c, txt, 240, 85, GOLD, { align: 'center', raw: true });
        } });
      X6.voice(st); s.gen = bout(s, st); s.wait = 0;
      G.toast(W('J or U: break the ice before it reaches the boy', 'J 或 U：在冰碴打到那孩子之前，把它打碎'), GOLD);
    },
    tick(z) {
      const s = T.run.st, st = s.st, p = G.player; if (!st || s.done || !s.gen) return; if (p.dead) return; s.t++;
      // the boy watches the ice come; and then, the hand that broke it
      const live = z.ents.find(e => e instanceof Shard && !e.gone); if (s.boy) s.boy.pose = live ? 'hurt' : 'idle';
      for (let i = s.pend.length - 1; i >= 0; i--) if (s.t >= s.pend[i].at) { const q = s.pend.splice(i, 1)[0]; C.add(st, new Shard(st, q.o)); sfx('swing'); }
      if (!s.won) { if (s.wait > 0) s.wait--; else { const r = s.gen.next(); if (r.done) s.won = 1; else s.wait = Math.max(0, (r.value || 1) - 1); } return; }
      if (!s.end) { s.end = 1; if (st.h && st.h.deep) st.h.deep.cheer = 1; }
      if (++s.end > 46) { s.done = 1; G.addXP(20); T.next(); }
    }
  };
})();
