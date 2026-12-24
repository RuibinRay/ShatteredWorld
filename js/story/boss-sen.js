'use strict';
// Shattered Worlds - SEN under the sakura (chapter 7, film episode 7). Three times under the one tree:
//   { kind: 'sen' }     "Win against me once." The duel Kael cannot win: nothing he throws touches Sen (it hits the
//                       pillar, the floor, the tree and the ceiling), and it lasts as long as one petal takes to fall.
//       Draw            a line of light the length of the platform, out of the stillness (jump it, or S). A totem in
//                       its way falls in two.
//       Three Breaths   three crescents: S, S, and the third is the heavy one (jump it).
//       Falling Leaf    the rising cut, when he stands too close (S).
//   { kind: 'spar' }    The day before the tournament: the old rule. Fists meet the sheath now, and on every fourth
//                       exchange he has to give ground; lightning thrown still scatters. It ends on one knee.
//   { kind: 'spar2' }   The petal is still up there. All of it, into one point: Storm Pierce (W + U), learned between
//                       the two parts, is the only thing that goes through his guard.
// Nobody dies under the tree: Kael's health stops a little above nothing.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X7 = SW.ch7, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input, MV = window.MV;
  if (!C || !X4 || !X6 || !X7 || !C.FilmBoss || !MV.ep7) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', PINK = '#ffa0c0', PHI = '#ffe6ee', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, TREE = MV.ep7.TREE;
  const totem = z => SW.Totem && z.ents.find(e => e instanceof SW.Totem && !e.gone);
  const LIST = ['floor', 'tree', 'pillar', 'ceil'], NAME = { floor: ['the floor', '地面'], tree: ['the tree', '树'], pillar: ['the pillar', '柱子'], ceil: ['the ceiling', '天花板'] };

  // a bolt from Kael's hand to something that is not Sen
  function wild(kind) {
    const s = T.run.st, st = s.st, p = G.player, hx = p.x + p.face * 10, hy = p.y - 22, g = st.g; let x, y;
    if (kind === 'floor') { x = clamp(p.x + p.face * (36 + Math.random() * 60), st.X(346), st.X(820)); y = g; fx.ring(x, y - 1, GOLD, 2, 18, 10); s.marks.push({ x, y }); }
    else if (kind === 'tree') { x = st.X(TREE) + (Math.random() - 0.5) * 50; y = g - 92; fx.spark(x, y, '#f6a8c4', 16, 2.4); if (st.h.tree) st.h.tree.wob = 14; s.shower = 50; }
    else if (kind === 'pillar') { x = clamp(hx - p.face * (70 + Math.random() * 40), st.X(350), st.X(830)); y = g - 78 - Math.random() * 30; if (fx.debris) fx.debris(x, y, '#3a4a48', 4); s.marks.push({ x, y, wall: 1 }); }
    else { x = hx + (Math.random() - 0.5) * 70; y = g - 176; if (fx.debris) fx.debris(x, g - 150, '#4a5a58', 7); }
    fx.bolt(hx, hy, x, y, GOLD); fx.spark(x, y, GOLD, 8, 2.2); sfx('zap'); s.hit[kind] = (s.hit[kind] || 0) + 1; if (s.marks.length > 14) s.marks.shift();
  }
  X7.wild = wild;

  class Sen extends C.FilmBoss {
    static at(st, x, mode) {
      const sub = mode === 'duel' ? W('Nine years of petals', '砍了九年的花') : mode === 'spar' ? W('The old rule', '老规矩') : W('Before the petal falls', '花落之前');
      const b = C.FilmBoss.make(Sen, 'tl_sen', { name: W('SEN', '森恩'), sub, sheet: D.heroes.sen.sheet, hp: 100, dmg: 8, speed: 2, xp: 0, creds: 0, boss: 'sen', idle: 30, w: 14, h: 32 }, x, st.g, 0);
      return Object.assign(b, { stg: st, col: PINK, lo: st.X(350), hi: st.X(800), mode, _3: 1, cres: [], mv: 0, asideT: 0, meet: 0 });
    }
    floor() { return this.hpMax; }
    // nothing lands. In the spar his sheath meets the fists; only the one point goes through
    takeHit(atk, g) {
      if (this.over || this.invuln > 0) return 'none'; const p = g.player, s = T.run.st;
      if (this.mode === 'one' && atk.kaelPierce) { this.through(p); return 'hit'; }
      const close = Math.abs(p.x - this.x) < 58 && /attack|airatk/.test(p.state);
      if (this.mode !== 'duel' && close) { atk.dealt = 0; s.traded = (s.traded || 0) + 1; this.meet = 12; this.face2(p); if (s.traded % 4 === 0 && !this.busy) { this.x = clamp(this.x + this.face * -34, this.lo, this.hi); fx.dust(this.x, this.y, 3, this.face); if (!s.gave) { s.gave = 1; fx.text(this.x, this.y - 52, W('he gives ground', '他退了一步'), GOLD); } } return 'block'; }
      this.aside(p, close); return 'none';
    }
    aside(p, close) {   // by the width of a petal
      if (this.asideT > 0) return; this.asideT = 16; fx.ghost(this.sheet, 'idle', 0, this.x, this.y, this.face < 0);
      if (close && !this.busy) { const d = this.x >= p.x ? 1 : -1, to = this.x + d * 26; this.x = to < this.lo || to > this.hi ? clamp(p.x - d * 44, this.lo, this.hi) : to; }
      else if (!close && Math.random() < 0.5) wild('tree');
    }
    pose() { return this.meet > 0 && !this.forcePose ? ['guard', 0] : super.pose(); }
    // ---- endings
    quiet() { this.over = true; this.hittable = false; T.run.busy = true; this.cres.length = 0; this.line = null; this.tele = 0; this.gen = null; this.forcePose = null; G.zone.shots.length = 0; const tm = totem(G.zone); if (tm) tm.gone = true; }
    // the duel: three breaths, and the petal lands on his nose
    lose(p) {
      this.quiet(); const me = this, st = this.stg, s = T.run.st; let n = 0; const P0 = { x: p.x }; this.x = clamp(p.x + 104, st.X(430), st.X(800)); this.face = -1; fx.ghost(this.sheet, 'dash', 0, this.x + 30, this.y, true); sfx('tele'); s.fin = [];
      this.overTick = () => {
        n++; me.flashT = 0; p.vx = 0; p.invuln = 30; p.face = 1; const hit = k => { sfx(k === 2 ? 'heavy' : 'block'); fx.spark(p.x + 8, p.y - 22, k === 2 ? PINK : '#ffffff', k === 2 ? 20 : 8, k === 2 ? 3.2 : 2.2); fx.shake(k === 2 ? 8 : 3, k === 2 ? 20 : 8); P0.x = clamp(P0.x - [12, 20, 0][k], st.X(350), st.X(800)); };
        for (const k of [0, 1, 2]) { const t0 = 16 + k * 30; if (n === t0) { me.forcePose = [['a1', 'a2', 'a4'][k], 1]; sfx('swing'); s.fin.push({ x: me.x - 12, to: p.x + 8, big: k === 2, n: 0 }); } if (n === t0 + 14) me.forcePose = [['a1', 'a2', 'a4'][k], 2]; }
        for (const c of s.fin) { c.n++; c.x += (c.to - c.x) * 0.22; if (c.n === 12) hit(c.big ? 2 : s.fin.indexOf(c)); } s.fin = s.fin.filter(c => c.n < 13);
        if (n < 88) { p.x += (P0.x - p.x) * 0.3; if (p.onGround) p.state = 'guard'; X4.pose(p, 'guard'); return; }
        if (n === 88) { P0.x = clamp(p.x - 76, st.X(352), st.X(800)); G.hitstop = 8; fx.flash('#ffffff', 8); G.state.hp = Math.max(8, G.state.hp - 10); fx.text(p.x, p.y - 44, '-10', '#ff5a5a'); }
        if (n < 112) { p.x += (P0.x - p.x) * 0.2; p.y = st.g - Math.round(Math.sin((n - 88) / 24 * Math.PI) * 18); X4.pose(p, 'hurt'); me.forcePose = ['a4', 2]; return; }
        p.x = P0.x; p.y = st.g; p.vy = 0; X4.pose(p, 'fallen'); me.forcePose = ['idle', 0]; if (n > 130 && me.x > p.x + 46) { me.x -= 0.9; me.forcePose = ['run', (n >> 3) % 2]; }
        s.petal.tx = p.x + 9; s.petal.ty = st.g - 9; s.petal.end = 1;
        if (n === 190) me.say('The petal hasn\'t touched the ground. You have already lost.', '花还没落地。你已经输了。', 170);
      };
      const tick = this.overTick; this.leave(390, () => { p.enter('idle'); }); this.overTick = tick;
    }
    // the spar: the petal storm, and one knee
    storm(p) {
      this.quiet(); const me = this, st = this.stg, s = T.run.st; let n = 0; const d = p.x <= this.x ? -1 : 1, P0 = { x: p.x }; this.face = d;
      this.overTick = () => {
        n++; me.flashT = 0; p.vx = 0; p.invuln = 30; p.face = -d;
        if (n < 20) { me.forcePose = ['cast', 0]; if (n === 2) sfx('charge'); X4.pose(p, 'guard'); p.x = P0.x; return; }
        if (n < 40) { me.forcePose = ['cast', 1]; if (n % 4 === 0) { const x = me.x + d * (12 + (n - 20) * 2.4); fx.slash(x, st.g - 16 - ((n >> 2) % 2) * 14, d, 1 + ((n >> 2) % 3), PINK, 28); fx.spark(x, st.g - 22, PHI, 6, 2.5); sfx('swing'); } X4.pose(p, 'guard'); p.x = P0.x; return; }
        if (n === 40) { P0.x = clamp(p.x + d * 40, st.X(352), st.X(800)); G.hitstop = 8; sfx('heavy'); fx.shake(7, 18); fx.spark(p.x, p.y - 22, PINK, 16, 3); G.state.hp = Math.max(16, G.state.hp - 12); fx.text(p.x, p.y - 44, '-12', '#ff5a5a'); }
        if (n < 64) { p.x += (P0.x - p.x) * 0.2; X4.pose(p, 'hurt'); me.forcePose = ['guard', 0]; return; }
        p.x = P0.x; p.y = st.g; X4.pose(p, 'kneel'); me.forcePose = ['guard', 0]; if (n === 90) me.say('Come back when you can stand still.', '能站稳了再来。', 130);
      };
      const tick = this.overTick; this.leave(250, () => { p.enter('idle'); }); this.overTick = tick;
    }
    // the one point: through the guard, before the petal lands
    through(p) {
      this.quiet(); const me = this, st = this.stg, s = T.run.st, d = p.face || 1; let n = 0; const x1 = clamp(this.x + d * 42, st.X(352), st.X(812)); s.petal.cut = 1; s.done = 1;
      G.hitstop = 12; fx.flash('#fff6c8', 10); fx.shake(10, 24); sfx('explode'); sfx('perfect'); fx.ring(this.x, this.y - 22, '#ffffff', 4, 40, 14); fx.ring(this.x, this.y - 22, GOLD, 4, 64, 20); fx.bolt(p.x, p.y - 22, this.x + d * 120, this.y - 22, GOLD);
      this.overTick = () => { n++; me.flashT = n < 8 ? 2 : 0; me.x += (x1 - me.x) * 0.2; me.face = -d; me.forcePose = [n < 22 ? 'hurt' : 'kneeldown', 0]; if (n % 6 === 0 && n < 22) fx.dust(me.x, me.y, 2, d); };
      const tick = this.overTick; this.leave(140, () => { G.addXP(120); }); this.overTick = tick;
    }
    // ---- crescents of pink light
    tickCres(g) {
      const p = g.player, gy = this.stg.g;
      for (const c of this.cres) { c.x += c.vx; c.n++; if (c.n > 80 || c.x < this.stg.X(330) || c.x > this.stg.X(850)) { c.dead = 1; continue; }
        if (!p.dead && Math.abs(c.x - p.x) < (c.big ? 12 : 9) && p.y > gy - 26 && p.iframes <= 0 && p.invuln <= 0) { c.dead = 1; p.takeHit({ team: 'enemy', dmg: c.big ? 11 : 5, kx: c.big ? 5 : 2, ky: c.big ? -3.4 : 0, heavy: c.big, unblockable: c.big, srcX: c.x - c.vx * 4, hitSet: new Set(), src: this }, g); fx.spark(c.x, gy - 20, PINK, c.big ? 14 : 6, 2.4); } }
      this.cres = this.cres.filter(c => !c.dead);
    }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), s = T.run.st;
      const arc = (X, d, big, a) => { const k = big ? 1.5 : 1; c.globalAlpha = a; for (let i = -9; i <= 9; i++) { const xx = Math.round(X + d * (7 - i * i / 12) * k), yy = Math.round(gy - 20 + i * 1.7 * k); R(c, '#b44a74', xx - d * 2, yy, 2, 2); R(c, big ? '#ffffff' : PINK, xx, yy, 2, 2); if (Math.abs(i) < 5) R(c, PHI, xx + d, yy, 1, 2); } c.globalAlpha = 1; if (big) art.glow(c, X, gy - 20, 16, PINK, 0.4 * a); };
      for (const q of this.cres) arc(q.x - bx, Math.sign(q.vx), q.big, 1); for (const q of (s.fin || [])) arc(q.x - bx, -1, q.big, 1);
      if (this.line) { const L = this.line; c.globalAlpha = 0.5 + 0.4 * ((this.t >> 2) % 2); R(c, PHI, Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 20), Math.abs(L.b - L.a), 1); c.globalAlpha = 1; }
      if (this.pl) { const L = this.pl; c.globalAlpha = Math.min(1, L.n / 10); R(c, '#ffffff', Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 22), Math.abs(L.b - L.a), 2); R(c, PINK, Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 19), Math.abs(L.b - L.a), 1); c.globalAlpha = 1; }
    }
    update(g, z) {
      if (g.busy()) { super.update(g, z); return; } if (this.asideT > 0) this.asideT--; if (this.meet > 0) this.meet--; if (this.pl && --this.pl.n <= 0) this.pl = null;
      if (this.over) { super.update(g, z); return; } this.tickCres(g); super.update(g, z);
    }
    // ---- what he does
    * still(n) { for (let i = 0; i < n; i++) { this.vx = 0; yield; } }
    * iai(p) {   // the draw, out of the stillness
      this.busy = 1; this.face2(p); const d = this.face, x0 = this.x, to = clamp(p.x + d * 72, this.lo, this.hi); this.forcePose = ['guard', 0]; this.tele = 30; for (let i = 0; i < 30; i++) { this.vx = 0; this.line = { a: x0, b: to }; yield; } this.line = null; sfx('dash'); sfx('swing');
      for (let i = 1; i < 7; i++) fx.ghost(this.sheet, 'dash', 0, x0 + (to - x0) * i / 7, this.y, d < 0); this.x = to; this.pl = { a: x0, b: to, n: 16 };
      const tm = totem(G.zone); if (tm && (tm.x - x0) * (tm.x - to) <= 0) { tm.gone = true; fx.spark(tm.x - 5, tm.y - 14, GOLD, 10, 2); fx.spark(tm.x + 5, tm.y - 8, GOLD, 10, 2); sfx('block'); if (!this.t1) { this.t1 = 1; fx.text(tm.x, tm.y - 40, W('the totem falls in two', '图腾断成两截'), PHI); } }
      if (!p.dead && (p.x - x0) * (p.x - to) <= 0 && p.y > this.y - 28) { SW.strike(G, { team: 'enemy', x: p.x - 10, y: p.y - 32, w: 20, h: 32, dmg: 10, kx: 2.4, hitSet: new Set(), srcX: x0, src: this }); fx.slash(p.x, p.y - 20, d, 2, PINK, 26); }
      this.face = -d; for (let i = 0; i < 22; i++) { this.vx = 0; this.forcePose = ['a2', 2]; yield; } this.forcePose = null; this.busy = 0;
    }
    * breaths(p, n) {
      this.busy = 1; if (!this.t2) { this.t2 = 1; fx.text(clamp(this.x, this.stg.X(400), this.stg.X(760)), this.y - 56, W('Three Breaths: S, S, then jump', '三息：S，S，然后跳'), PHI); }
      for (let i = 0; i < n; i++) { this.face2(p); const d = this.face, big = i === 2, an = ['a1', 'a2', 'a4'][i]; this.vx = 0; this.tele = big ? 20 : 12; this.forcePose = [an, 0]; yield* waitN(big ? 20 : 12); this.forcePose = [an, 1]; sfx(big ? 'heavy' : 'swing'); this.cres.push({ x: this.x + d * 12, vx: d * (big ? 4.4 : 5.2), big, n: 0 }); yield* waitN(12); }
      this.forcePose = null; yield* waitN(14); this.busy = 0;
    }
    * leaf(p) {
      this.busy = 1; this.face2(p); this.vx = 0; this.tele = 14; this.forcePose = ['launcher', 0]; yield* waitN(14); this.forcePose = ['launcher', 1]; sfx('swing'); fx.slash(this.x + this.face * 10, this.y - 28, this.face, 3, PINK, 30);
      const hs = new Set(); for (let i = 0; i < 5; i++) { this.strike(40, 40, 8, hs, { kx: 1, ky: -7.6 }); yield; } yield* this.hop(this.x, this.y, 34, 24); this.forcePose = null; this.busy = 0;
    }
    * low(p) {   // the sheath along the floor
      this.busy = 1; this.face2(p); this.vx = 0; this.tele = 14; this.forcePose = ['sweep', 0]; yield* waitN(14); this.forcePose = ['sweep', 1]; sfx('swing'); fx.slash(this.x + this.face * 14, this.y - 6, this.face, 1, PINK, 30);
      const hs = new Set(); for (let i = 0; i < 5; i++) { if (G.player.y > this.y - 12) this.strike(46, 12, 7, hs, { kx: 2 }); yield; } this.forcePose = ['sweep', 2]; yield* waitN(12); this.forcePose = null; this.busy = 0;
    }
    * plan(z, p) {
      if (this.mode === 'one') { for (let i = 0; i < 260; i++) { this.vx = 0; this.face2(p); this.forcePose = ['guard', 0]; yield; } this.forcePose = null; }
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.busy = 0; this.face2(p); yield* this.still(this.mode === 'duel' ? 44 : 30); const d = Math.abs(p.x - this.x), n = ++this.mv;
        if (d < 50 && n % 2) yield* (this.mode === 'duel' ? this.leaf(p) : this.low(p));
        else if (totem(z) || n % 3 === 0) yield* this.iai(p);
        else if (d > 90) yield* this.breaths(p, this.mode === 'duel' ? 3 : 2);
        else yield* this.iai(p);
        this.face2(p); yield* waitN(18);
      }
    }
  }

  const begin = mode => function (z) {
    const st = C.stage(z, 'grove'), s = T.run.st, p = G.player, kx = mode === 'duel' ? 470 : mode === 'spar' ? 468 : 528; X3.clear(z); C.full(); p.invuln = 40; st.lo = st.X(mode === 'duel' ? 350 : 424); st.hi = st.X(802);
    Object.assign(s, { st, t: 0, mode, hit: {}, marks: [], prev: '', k: 0, traded: 0, shower: 0, done: 0, again: 0, petal: { x: st.X(mode === 'duel' ? TREE + 34 : 566), y: st.g - (mode === 'one' ? 96 : 150), y0: st.g - (mode === 'one' ? 96 : 150), t: 0 } });
    C.place(st, kx, 1); C.check(st, kx); X6.voice(st); SW.audio.music('boss');
    if (mode !== 'duel') { X4.behind(st, X4.stand(st, 'ferra', 352, {})); X4.behind(st, X4.stand(st, 'rook', 380, {})); X4.behind(st, X4.stand(st, 'fenn', 406, { pose: 'cross' })); }
    const b = z.add(Sen.at(st, st.X(mode === 'duel' ? 594 : mode === 'spar' ? 566 : 640), mode)); b.face = -1; G.boss = b; s.boss = b;
    X4.mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { for (const m of s.marks) { const X = Math.round(m.x - cam.x), Yy = Math.round(m.y - cam.y); if (m.wall) { c.globalAlpha = 0.75; R(c, '#0a0806', X - 2, Yy, 5, 1); R(c, '#0a0806', X, Yy - 2, 1, 5); c.globalAlpha = 1; if ((SW.frame + X) % 40 < 20) R(c, '#ffb04a', X, Yy, 1, 1); } else { c.globalAlpha = 0.7; R(c, '#0c0a08', X - 4, Yy, 9, 1); R(c, '#0c0a08', X - 2, Yy - 1, 5, 1); c.globalAlpha = 1; } } } });
    X4.mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) {
      const t = SW.frame, q = s.petal, p = G.player, X = Math.round(q.x + Math.sin(q.t * 0.05) * 3 - cam.x), Yy = Math.round(q.y - cam.y);
      // the petal that times it all
      if (!q.cut) { art.glow(c, X, Yy, 7, '#ffc8dc', 0.45); R(c, '#b44a74', X - 2, Yy, 1, 2); R(c, '#f6a8c4', X - 1, Yy - 1, 3, 3); R(c, PHI, X, Yy - 1, 1, 1); }
      else { const dd = Math.min(8, q.cut); R(c, '#f6a8c4', X - 2 - dd, Yy + (dd >> 1), 2, 2); R(c, '#f6a8c4', X + 1 + dd, Yy, 2, 2); R(c, '#ffffff', X - 1 - dd, Yy + (dd >> 1), 1, 2); R(c, '#ffffff', X + 1 + dd, Yy, 1, 2); }
      if (s.shower > 0) for (let i = 0; i < 26; i++) { const x = st.X(TREE - 56 + (i * 37) % 120) - cam.x, y = st.g - 120 + ((i * 29 + (50 - s.shower) * (2 + i % 3)) % 118) - cam.y; R(c, i % 3 ? '#f6a8c4' : PHI, Math.round(x + Math.sin(t * 0.1 + i) * 3), Math.round(y), 2, 2); }
      // what the lightning has hit
      if (mode === 'duel' && !b.over) { const got = LIST.filter(k => s.hit[k]).map(k => W(NAME[k][0], NAME[k][1])), txt = W('Your lightning hit: ', '你的雷打中了：') + (got.length ? got.join(W(', ', '、')) : W('nothing yet', '还没有')) + W('.   Sen: 0', '。  森恩：0'), w = SW.textW(txt) + 12; c.globalAlpha = 0.75; R(c, '#05060c', 240 - (w >> 1), 206, w, 13); c.globalAlpha = 1; SW.text(c, txt, 240, 209, got.length ? GOLD : '#c8c8d0', { align: 'center', raw: true }); }
      if (mode === 'one' && !b.over && !p.dead && s.t > 80 && (t >> 4) % 3) { const k = 'W + U', w = SW.textW(k) + 6, PX = Math.round(p.x - cam.x), PY = Math.round(p.y - cam.y); R(c, '#05060c', PX - (w >> 1), PY - 62, w, 11); SW.text(c, k, PX, PY - 60, GOLD, { align: 'center', raw: true }); }
    } });
    if (mode === 'duel') G.toast(W('Hit him once, before the petal lands', '花落地之前，打中他一次'), GOLD);
    else if (mode === 'spar') G.toast(W('The old rule: before the petal falls. Fists first', '老规矩：花落之前。先用拳头'), GOLD);
    else { G.state.energy = Math.max(G.state.energy, 120); G.toast(W('All of it, into one point: W + U, Storm Pierce', '全部，放进一个尖里：W + U，雷穿'), GOLD); }
  };
  const tick = function (z) {
    const s = T.run.st, st = s.st, p = G.player, b = s.boss; if (!st || !b) return; s.t++; const q = s.petal, S = G.state; q.t++; if (s.shower > 0) s.shower--;
    if (q.cut) { q.cut += 0.25; if (q.y < st.g - 3) q.y += 0.3; }
    else if (q.end) { q.x += (q.tx - q.x) * 0.04; q.y += (q.ty - q.y) * 0.035; }
    else { const T0 = s.mode === 'duel' ? 1500 : s.mode === 'spar' ? 1700 : 620; q.y = Math.min(st.g - 3, q.y0 + (st.g - 3 - q.y0) * Math.min(1, (s.t - s.again) / T0)); }
    if (b.over) return;
    S.hp = Math.max(S.hp, s.mode === 'duel' ? 14 : 22);
    // lightning thrown goes everywhere but into him
    if (p.state !== s.prev) { if ((p.state === 'cast' || p.state === 'rush') && !p._kPierce) { wild(LIST[s.k++ % 4]); if (s.mode !== 'duel' && s.k <= 2) b.say('Scattered.', '散了。', 60); } s.prev = p.state; }
    if (s.mode === 'duel') {
      if (s.t === 700 && LIST.some(k => !s.hit[k])) { LIST.forEach(k => wild(k)); fx.shake(6, 16); fx.text(p.x, p.y - 56, W('everywhere but into him', '到处都是，就是没打中他'), GOLD); }
      if (s.t >= 1500 || (S.hp <= 15 && s.t > 420)) b.lose(p);
    } else if (s.mode === 'spar') {
      if ((s.traded >= 16 && s.t > 780) || s.t > 1500 || (S.hp <= 23 && s.t > 300)) b.storm(p);
    } else {
      if (s.t < 80) { p.vx = 0; p.x = st.X(528); if (p.onGround) p.state = 'idle'; X4.pose(p, s.t < 44 ? 'kneel' : 'kneelup'); if (p.cd) p.cd.wu = 20; if (s.t === 40) b.say('...', '……', 50); return; }   // he gets up off his knee
      S.energy = Math.max(S.energy, 60); if (p.cd && !p._kPierce) p.cd.wu = 0;
      if (q.y >= st.g - 4 && !q.cut) { s.again = s.t; q.y = q.y0; b.say('Again.', '再来。', 70); fx.text(st.X(566), st.g - 70, W('before the petal falls', '花落之前'), PHI); }
    }
  };
  T.KINDS.sen = { start: begin('duel'), tick };
  T.KINDS.spar = { start: begin('spar'), tick };
  T.KINDS.spar2 = { start: begin('one'), tick };
  SW.senFight = { Sen };
})();
