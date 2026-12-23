'use strict';
// Shattered Worlds - the roofs of Aurelia (chapter 5, film episode 5): KESTRA and LIN find out whether he burns.
//   { kind: 'roof' }
//   part 1  KESTRA   from the higher roof: three balls of fire (S, or jump), and the fan. The first gust carries him to the
//                    edge whatever he does: the brass pylon is there, and the iron takes hold of the lightning (hold W).
//                    After that S stands against the wind. Get across to her.
//   part 2  LIN      Turning Wall: everything that hits it is spun off sideways (wait it out). Air Palm: quick touches that
//                    hardly hurt, and every fifth one puts the storm to sleep for a while. After her palms she is open.
// It ends in the film's own ending of it. Losing starts again at the part reached (state.tale.roof).
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X5 = SW.ch5, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input;
  if (!C || !X4 || !X5 || !C.FilmBoss) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', FIRE = '#ff8a3a', AIR = '#e8f0ff', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait;

  class Lin extends C.FilmBoss {
    static at(st, x) {
      const b = C.FilmBoss.make(Lin, 'tl_lin', { name: W('LIN', '琳'), sub: W('The open palm', '开掌'), sheet: D.heroes.lin.sheet, hp: 500, dmg: 5, speed: 1.7, xp: 60, creds: 0, boss: 'lin', idle: 26, w: 14, h: 32 }, x, st.g, G.state.tale.roofLost);
      return Object.assign(b, { stg: st, col: AIR, lo: st.X(150), hi: st.X(400), wall: 0, touch: 0, open: 0, _3: 1 });
    }
    floor() { return Math.round(this.hpMax * 0.05); }
    reached() { const me = this; this.wall = 0; this.forcePose = ['stagger', 0]; sfx('perfect'); fx.ring(this.x, this.y - 20, AIR, 4, 40, 18); this.leave(46, () => { G.addXP(60); delete G.state.tale.roof; delete G.state.tale.roofLost; T.run.lostRoof = false; }); this.overTick = () => { me.forcePose = ['headdown', 0]; }; }
    onWin() { T.run.lostRoof = true; }
    parry(atk) { if (!(this.wall > 0)) return false; atk.dealt = 0; this.spin(G.player); return true; }
    // spun off sideways: through the washing, into the heron
    spin(p) {
      if (this.spun > 0) return; this.spun = 26; const st = this.stg, d = Math.sign(p.x - this.x) || -1, hard = p.state === 'rush'; sfx('perfect'); fx.ring(this.x, this.y - 20, AIR, 4, 34, 16); fx.ring(this.x, this.y - 20, '#ffffff', 2, 18, 10); G.hitstop = 4;
      if (Math.abs(p.x - this.x) < 70 && !p.dead) { p.enter('hurt'); p.vy = -3.4; this.push = { d, n: hard ? 26 : 13, v: hard ? 4.2 : 3 }; p.invuln = Math.max(p.invuln, 24); }
      if (!this.tw) { this.tw = 1; fx.text(this.x, this.y - 54, W('Turning Wall: wait it out', '回旋壁：等它停'), AIR); }
    }
    over2(c, x, y) {
      if (this.wall > 0) { const a = Math.min(1, this.wall / 12), t = this.t; for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const u = i / 26 * Math.PI * 2 + t * (0.16 + k * 0.03), rx = 24 - k * 3, X = x + Math.cos(u) * rx, Yy = y - 9 - k * 11 + Math.sin(u) * 5; if (Math.sin(u) < -0.6 && k) continue; c.globalAlpha = a * (0.35 + 0.5 * (i % 13) / 13); R(c, i % 3 ? AIR : '#ffffff', Math.round(X), Math.round(Yy), 3, 1); } c.globalAlpha = 1; art.glow(c, x, y - 20, 26, '#cfe8ff', 0.25 * a); }
    }
    update(g, z) {
      super.update(g, z); if (g.busy() || this.over) return; if (this.wall > 0) this.wall--; if (this.spun > 0) this.spun--; if (this.open > 0) this.open--; const p = g.player;
      if (this.push) { const q = this.push; p.x += q.d * q.v; p.vx = 0; const st = this.stg, kx = p.x - st.off; if (st.h.laundry && kx > 326 && kx < 366) { st.h.laundry = 0; fx.spark(p.x, p.y - 24, '#f4f0e6', 14, 1.6); fx.spark(p.x, p.y - 20, '#c8d8f0', 8, 1.4); sfx('swing'); } if (!st.h.headOff && Math.abs(kx - st.h.heron) < 8) { st.h.headOff = 1; st.h.head = { x: st.h.heron, y: st.g - 44, vy: -2 }; sfx('block'); fx.shake(3, 8); this.push = null; return; } if (--q.n <= 0) this.push = null; }
      if (this.wall > 0) for (const s of z.shots) if (s.team === 'player' && !s.gone && Math.abs(s.x - this.x) < 30) { s.gone = true; sfx('perfect'); fx.spark(s.x, s.y, GOLD, 6, 1.6); fx.ring(this.x, this.y - 20, AIR, 3, 26, 12); }
    }
    * guard(n) { this.vx = 0; this.wall = n; sfx('tele'); fx.ring(this.x, this.y - 20, AIR, 3, 26, 14); for (let i = 0; i < n; i++) { this.vx = 0; this.forcePose = ['guard', 0]; if (this.changing) return; yield; } this.forcePose = null; }
    // four, five quick touches: chest, shoulder, ribs, arm, and the middle of the back
    * palms(p, n) {
      this.face2(p); this.tele = 20; this.forcePose = ['cast', 0]; this.vx = 0; yield* waitN(20); const AP = ['a1', 'a2', 'a3', 'special'];
      for (let i = 0; i < n; i++) {
        if (i < 4) this.face2(p); this.forcePose = [AP[i % 4], 0]; yield* waitN(i ? 5 : 2); this.forcePose = [AP[i % 4], 1]; this.x += this.face * 4; sfx('swing'); fx.ring(this.x + this.face * 16, this.y - 22 - (i % 3) * 3, AIR, 2, 11 + i * 2, 10);
        if (!p.dead && Math.abs(p.x - this.x) < 34 && (p.x - this.x) * this.face > -8 && p.y > this.y - 26 && p.iframes <= 0 && p.invuln <= 0) { if (p.state === 'guard') { sfx('block'); } else { this.strike(36, 32, 6, new Set(), { kx: 0.8, stun: 10 }); this.count(p); } }
        yield* waitN(6);
      }
      this.open = 74; this.forcePose = ['idle', 0]; for (let i = 0; i < 66; i++) { this.vx = 0; yield; } this.forcePose = null;
    }
    count(p) { this.touch++; if (this.touch % 5) { fx.text(p.x + 8, p.y - 44, String(this.touch % 5), AIR); return; } T.run.st.numb = 260; sfx('perfect'); G.hitstop = 5; fx.ring(p.x, p.y - 24, '#ffffff', 2, 28, 16); if (this.t5) fx.text(p.x, p.y - 50, W('the fifth: no storm', '第五下：没雷了'), '#c8c8d0'); if (!this.t5) { this.t5 = 1; this.say('What do you do now?', '现在，你怎么办？', 100); G.toast(W('No storm for a moment. You still have fists: J', '暂时没有雷。你还有拳头：J'), GOLD); } }
    * plan(z, p) {
      for (let n = 0; ; n++) {
        this.vx = 0; this.forcePose = null; this.face2(p); const d = Math.abs(p.x - this.x);
        if (n === 0 || d > 90 && n % 2 === 0 || Math.random() < 0.24) yield* this.guard(n ? 70 : 96);
        yield* this.near(p, 28, 90); if (Math.abs(p.x - this.x) < 60) yield* this.palms(p, Math.random() < 0.4 ? 5 : 4); if (this.hp < this.hpMax * 0.5 && Math.random() < 0.5) yield* this.palms(p, 3);
        if (Math.random() < 0.4) yield* this.back(p, 20, 1.9); yield* waitN(14);
      }
    }
  }

  // ---------- Kestra, on the higher roof ----------
  const ember = (st, s, p) => { const k = s.kestra; k.act('cast', 40, 1); sfx('charge'); fx.spark(k.x - 8, k.y - 26, FIRE, 10, 1.6); s.fire = 34; };
  const throwOne = (st, s, p, i) => { const k = s.kestra, x = k.x - 10, y = k.y - 26, tx = p.x + [-26, 0, 26][i] + p.vx * 14, ty = p.y - [10, 20, 14][i], n = 44; G.zone.shots.push(new SW.Shot({ kind: 'orb', team: 'enemy', x, y, vx: (tx - x) / n, vy: (ty - y) / n, w: 9, h: 9, dmg: 9, kx: 2, life: 90, col: FIRE })); sfx('swing'); };
  T.KINDS.roof = {
    start(z) {
      const st = C.stage(z, 'roofs'), s = T.run.st, part = clamp(G.state.tale.roof || 1, 1, 2), p = G.player; X3.clear(z); p.invuln = 40; if (T.run.lostRoof) { T.run.lostRoof = false; G.state.tale.roofLost = (G.state.tale.roofLost || 0) + 1; }
      Object.assign(s, { st, t: 0, part, wind: 0, blown: 0, fire: 0, hang: 0, numb: 0, gusts: part - 1, cyc: part === 2 ? 200 : 0 }); const x = part === 2 ? 236 : 150; C.place(st, x, 1); C.check(st, x); C.full(); SW.audio.music('boss');
      X4.behind(st, X4.stand(st, 'rook', part === 2 ? 194 : 120, {})); X4.behind(st, X4.stand(st, 'fenn', part === 2 ? 168 : 92, { pose: 'kneel' })); s.kestra = X4.stand(st, 'kestra', 440, { face: -1, dy: -26 }); if (part === 1) s.lin = X4.stand(st, 'lin', 496, { face: -1, dy: -26 }); else { s.lin = null; this.enter(s, st, z); }
      X4.mine(st, { x: 0, y: 0, update() { const h = st.h.head; if (h && h.y < st.g - 4) { h.y += h.vy; h.vy += 0.3; h.x += 0.6; } }, draw(c, cam) { const h = st.h.head; if (h) { const X = Math.round(st.X(h.x) - cam.x), Yy = Math.round(Math.min(h.y, st.g - 5) - cam.y); R(c, '#3a2a0a', X + 4, Yy, 9, 5); R(c, '#e0b04a', X + 5, Yy + 1, 7, 3); } } });
      X4.mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) {
        const t = SW.frame, p = G.player; if (s.wind > 0) { c.globalAlpha = 0.7; for (let i = 0; i < 30; i++) { const w = 18 + (i % 4) * 12, x = 480 - ((i * 71 + t * 9) % 560); R(c, i % 3 ? '#f0f4ff' : '#ffffff', x, Math.round(st.g - 8 - (i * 23) % 92 - cam.y), w, 1); } c.globalAlpha = 1; }
        const k = s.kestra; if (s.wind < 0 && (t >> 2) % 2) SW.text(c, '!', Math.round(k.x - cam.x), Math.round(k.y - 50 - cam.y), '#ffe040', { align: 'center' });
        if (s.wind < 0 || s.wind > 0) { const X = Math.round(k.x - 16 - cam.x), Yy = Math.round(k.y - 22 - cam.y); const E = window.MV.ep5, q = i => { const a = Math.PI + i * 0.2; return [X + Math.cos(a) * 27, Yy + Math.sin(a) * 27]; }; for (let i = -5; i < 5; i++) { const a = q(i), b = q(i + 1); E.TRI(c, i % 2 ? '#c8302a' : '#a01c24', X, Yy, a[0], a[1], b[0], b[1]); E.LN(c, '#ffb84a', a[0], a[1], b[0], b[1], 2); } for (let i = -5; i <= 5; i++) { const a = q(i); E.LN(c, '#5a1014', X, Yy, a[0], a[1], 1); } }
        if (s.numb > 0 && (t >> 2) % 3 === 0) R(c, '#8a8a92', Math.round(p.x - 6 + (t * 7) % 12 - cam.x), Math.round(p.y - 12 - (t * 5) % 16 - cam.y), 2, 2);
        const x54 = Math.round(st.X(54) - cam.x); if (s.wind !== 0 && !s.hang && (t >> 3) % 2) { c.globalAlpha = 0.8; R(c, GOLD, x54 - 5, Math.round(st.g - 44 - cam.y), 11, 1); R(c, GOLD, x54 - 5, Math.round(st.g - 24 - cam.y), 11, 1); c.globalAlpha = 1; }
      } });
      if (part === 1) { C.arrow(st, 380, st.g - 60, () => s.part === 1)._3 = 1; G.toast(W('Get across the roof to her', '穿过屋顶，去她那儿'), GOLD); }
    },
    enter(s, st, z) { const b = z.add(Lin.at(st, st.X(388))); b.face = -1; G.boss = b; s.boss = b; b.gen = (function* () { b.forcePose = ['bow', 0]; yield* waitN(30); })(); G.state.tale.roof = 2; G.saveGame(); },
    tick(z) {
      const s = T.run.st, st = s.st, p = G.player, k = s.kestra; if (!st || !k) return; s.t++; const kx = p.x - st.off; p.safeX = st.X(110); p.safeY = st.g; if (s.boss && s.boss.over) { s.wind = 0; return; }
      // the storm asleep
      if (s.numb > 0) { s.numb--; G.state.energy = 0; p.denyT = 50; if (I.hit('skill') || I.hit('special') || I.hit('awaken')) { sfx('deny'); fx.spark(p.x + p.face * 8, p.y - 20, '#8a8a8a', 5, 0.6); } if (!s.numb) { G.state.energy = 60; fx.ring(p.x, p.y - 20, GOLD, 3, 22, 14); sfx('zap'); } }
      // fire and wind, by turns
      const two = s.part === 2; if (!s.wind && !s.fire) s.cyc++;
      if (!two && !s.gusts && !s.wind && !s.fire && kx > 330 && s.cyc < 270) s.cyc = 270;   // near her: now the fan
      const E = two ? 330 : 170, Gu = two ? 760 : 300; if (!s.wind && !s.fire && s.cyc % Gu % E === (two ? 210 : 70)) ember(st, s, p); if (s.fire > 0) { s.fire--; if (s.fire === 26 || s.fire === 16 || s.fire === 6) throwOne(st, s, p, s.fire === 26 ? 0 : s.fire === 16 ? 1 : 2); }
      if (!s.wind && !s.fire && s.cyc % Gu === Gu - 1) { s.wind = -44; k.act('special', 44, 0); sfx('charge'); if (s.gusts) fx.text(p.x, p.y - 46, W('S: stand against it', 'S：顶住风'), GOLD); }
      if (s.wind < 0 && ++s.wind === 0) { s.first = !s.gusts; s.gusts++; s.wind = s.first ? 150 : 84; k.act('special', s.wind, 1); sfx('roar'); fx.shake(5, 24); if (s.first) k.say('Up you go.', '走你！', 80); }
      if (s.wind > 0) {
        s.wind--; if (s.wind % 16 === 0) fx.shake(1, 4);
        if (!s.hang && !p.dead) { const f = s.first ? 3.7 : p.state === 'guard' ? 0.35 : 2.9; p.x -= f; if (s.first && p.state !== 'hurt') p.vx = Math.min(p.vx, 0.4); if (s.wind % 6 === 0 && p.onGround) fx.dust(p.x + 8, p.y, 1, 1); }
        if (s.first && kx < 190 && !s.tip) { s.tip = 1; fx.text(clamp(p.x, st.X(90), st.X(400)), p.y - 50, W('hold W: grab the pylon', '按住 W：抓住铁架'), GOLD); }
        if (!s.hang && Math.abs(kx - 60) < 13 && p.y > st.g - 60 && I.held('up') && !p.dead) { s.hang = 1; sfx('zap'); fx.spark(st.X(56), st.g - 34, GOLD, 14, 2); fx.ring(st.X(56), st.g - 34, GOLD, 2, 18, 12); }
      }
      if (s.hang) { p.x = st.X(66); p.y = st.g - (s.wind > 0 ? 4 : 0); p.vx = p.vy = 0; p.face = -1; p.invuln = Math.max(p.invuln, 6); X4.pose(p, 'reach'); if (s.t % 7 === 0) fx.spark(st.X(56), st.g - 34, GOLD, 2, 0.8); if (s.wind <= 0) { s.hang = 0; p.face = 1; p.enter('idle'); if (!s.said) { s.said = 1; k.say('He climbs!', '他还会爬！', 100); } } }
      if (p.dead) s.hang = 0;
      if (s.wind > 0 && !s.hang && p.y > st.g + 14) { s.wind = 0; if (s.first && (s.falls = (s.falls || 0) + 1) < 3) { s.gusts = 0; s.tip = 0; s.cyc = 0; } }   // off the edge: that gust is over, and she tries it again
      // across: Lin comes down
      if (!two && s.gusts && !s.wind && kx > 326) { s.part = 2; s.cyc = 0; z.shots.length = 0; if (s.lin) { s.lin.gone = true; s.lin = null; } const X = st.X(388); fx.dust(X, st.g, 5, 1); sfx('land'); T.KINDS.roof.enter(s, st, z); C.check(st, 236); if (p.x > st.X(350)) p.x = st.X(350); }
    }
  };
  SW.roofFight = { Lin };
})();
