'use strict';
// Shattered Worlds - SEN under the sakura (chapter 7, film episode 7). Three times under the one tree:
//   { kind: 'sen' }     "Win against me once." Dodging only. Every stroke of his that does not cut Kael gives him one
//                       throw, by itself, and it hits the pillar, the floor, the tree or the ceiling: never Sen. The one
//                       petal sinks a little with each; after eight it has nearly landed, and he loses, as in the film.
//       Draw            a line of light the length of the platform, out of the stillness: jump it. A guard does not
//                       hold it, and a totem in its way falls in two. Later he turns round and draws again.
//       Three Breaths   three crescents: S, S, and the third is the heavy one (jump it).
//       Falling Leaf    he comes close, and then the rising cut (S, or step back).
//   { kind: 'spar' }    The day before the tournament: the old rule. Fists only. The sheath stops them, until he has swung
//                       and missed: then he is open for a moment, and three hits make him give a step of ground. Five
//                       steps, and he answers with all of it: one knee. Lightning thrown still scatters.
//   { kind: 'spar2' }   The petal is still up there. All of it, into one point: Storm Pierce (W + U), learned between the
//                       two parts, once. He steps aside from it while he stands still; when his line of light is there he
//                       has begun his own stroke and cannot. The line stays longer after every miss.
// On the floor he gets up again (his health comes back), and after three falls the story goes on: nobody is stuck here.
// Nobody dies under the tree: Kael's health stops a little above nothing.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X7 = SW.ch7, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input, MV = window.MV;
  if (!C || !X4 || !X6 || !X7 || !C.FilmBoss || !MV.ep7) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', PINK = '#ffa0c0', PHI = '#ffe6ee', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, TREE = MV.ep7.TREE;
  const totem = z => SW.Totem && z.ents.find(e => e instanceof SW.Totem && !e.gone);
  const NEED = 8, STEPS = 5;   // strokes to dodge; steps of ground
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
      return Object.assign(b, { stg: st, col: PINK, lo: st.X(350), hi: st.X(800), mode, _3: 1, cres: [], mv: 0, asideT: 0, meet: 0, hurtT: 0, openN: 0, inHit: 0, poked: 0, win: 0 });
    }
    floor() { return 1; }
    // in the duel nothing lands. In the spar the sheath meets the fists, except in the moment after a stroke that missed.
    // At the end only the one point goes through, and only once his own stroke has begun
    takeHit(atk, g) {
      if (this.over || this.invuln > 0) return 'none'; const p = g.player, s = T.run.st, close = Math.abs(p.x - this.x) < 62 && /attack|airatk/.test(p.state);
      if (this.mode === 'one' && atk.kaelPierce && s.good) { this.through(p); return 'hit'; }
      if (this.mode !== 'duel' && close) {
        this.face2(p);
        if (this.openN > 0) { this.inHit++; s.traded++; this.flashT = 5; this.hurtT = 9; atk.dealt = Math.ceil(this.hpMax / (STEPS * 3)); this.hp = Math.max(1, this.hp - atk.dealt); return 'hit'; }
        atk.dealt = 0; this.meet = 12; this.poked++; if (this.poked === 3 && s.tips < 2 && this.mode === 'spar') { s.tips++; fx.text(this.x, this.y - 52, W('the sheath stops it. Let him swing first', '刀鞘挡住了。先让他出手'), PHI); } return 'block';
      }
      this.aside(p, close); return 'none';
    }
    aside(p, close) {   // by the width of a petal
      if (this.asideT > 0) return; this.asideT = 16; fx.ghost(this.sheet, 'idle', 0, this.x, this.y, this.face < 0);
      if (close && !this.busy) { const d = this.x >= p.x ? 1 : -1, to = this.x + d * 26; this.x = to < this.lo || to > this.hi ? clamp(p.x - d * 44, this.lo, this.hi) : to; }
      else if (!close && Math.random() < 0.5) wild('tree');
    }
    pose() { return this.hurtT > 0 ? ['hurt', 0] : this.meet > 0 && !this.forcePose ? ['guard', 0] : super.pose(); }
    // ---- endings
    quiet() { this.over = true; this.openN = this.win = this.hurtT = 0; this.hittable = false; T.run.busy = true; this.cres.length = 0; this.line = null; this.tele = 0; this.gen = null; this.forcePose = null; G.zone.shots.length = 0; const tm = totem(G.zone); if (tm) tm.gone = true; }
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
        if (!p.dead && Math.abs(c.x - p.x) < (c.big ? 12 : 9) && p.y > gy - 26 && p.iframes <= 0 && p.invuln <= 0) { c.dead = 1; p.takeHit({ team: 'enemy', dmg: c.big ? T.run.st.cut : Math.ceil(T.run.st.cut * 0.6), kx: c.big ? 5 : 2, ky: c.big ? -3.4 : 0, heavy: c.big, unblockable: c.big, srcX: c.x - c.vx * 4, hitSet: new Set(), src: this }, g); fx.spark(c.x, gy - 20, PINK, c.big ? 14 : 6, 2.4); } }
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
      if (g.busy()) { super.update(g, z); return; } if (this.asideT > 0) this.asideT--; if (this.meet > 0) this.meet--; if (this.hurtT > 0) this.hurtT--; if (this.pl && --this.pl.n <= 0) this.pl = null;
      if (this.over) { super.update(g, z); return; } this.tickCres(g); super.update(g, z);
    }
    // ---- what he does
    * still(n) { for (let i = 0; i < n; i++) { this.vx = 0; yield; } }
    * iai(p, n, hold) {   // the draw, out of the stillness; n: how long the line of light is there; hold: it waits for this
      this.busy = 1; this.face2(p); const d = this.face, x0 = this.x, s = T.run.st; let to = clamp(p.x + d * 72, this.lo, this.hi); this.tele = n; for (let i = 0; i < n; i++) { this.vx = 0; this.forcePose = ['guard', 0]; this.line = { a: x0, b: to }; let w = 0; while (hold && hold() && w++ < 60) { this.tele = 2; yield; } yield; } this.line = null; sfx('dash'); sfx('swing');
      for (let i = 1; i < 7; i++) fx.ghost(this.sheet, 'dash', 0, x0 + (to - x0) * i / 7, this.y, d < 0); this.x = to; this.pl = { a: x0, b: to, n: 16 };
      const tm = totem(G.zone); if (tm && (tm.x - x0) * (tm.x - to) <= 0) { tm.gone = true; fx.spark(tm.x - 5, tm.y - 14, GOLD, 10, 2); fx.spark(tm.x + 5, tm.y - 8, GOLD, 10, 2); sfx('block'); if (!this.t1) { this.t1 = 1; fx.text(tm.x, tm.y - 40, W('the totem falls in two', '图腾断成两截'), PHI); } }
      if (!p.dead && (p.x - x0) * (p.x - to) <= 0 && p.y > this.y - 15) { const r = SW.strike(G, { team: 'enemy', x: p.x - 10, y: p.y - 32, w: 20, h: 32, dmg: s.cut, kx: 2.4, unblockable: true, hitSet: new Set(), srcX: x0, src: this }); if (r) fx.slash(p.x, p.y - 20, d, 2, PINK, 26); }
      this.face = -d; for (let i = 0; i < 20; i++) { this.vx = 0; this.forcePose = ['a2', 2]; yield; } this.forcePose = null; this.busy = 0;
    }
    * breaths(p, n, sl) {
      this.busy = 1; if (!this.t2) { this.t2 = 1; fx.text(clamp(this.x, this.stg.X(400), this.stg.X(760)), this.y - 56, W('Three Breaths: S, S, then jump', '三息：S，S，然后跳'), PHI); }
      for (let i = 0; i < n; i++) { this.face2(p); const d = this.face, big = i === 2, an = ['a1', 'a2', 'a4'][i]; this.vx = 0; const wt = Math.round((big ? 24 : 16) * (sl || 1)); this.tele = wt; this.forcePose = [an, 0]; yield* waitN(wt); this.forcePose = [an, 1]; sfx(big ? 'heavy' : 'swing'); this.cres.push({ x: this.x + d * 12, vx: d * (big ? 4.4 : 5.2), big, n: 0 }); yield* waitN(12); }
      this.forcePose = null; for (let i = 0; i < 70 && this.cres.length; i++) yield; this.busy = 0;
    }
    * leaf(p) {
      this.busy = 1; this.face2(p); this.vx = 0; this.tele = 24; this.forcePose = ['launcher', 0]; yield* waitN(24); this.forcePose = ['launcher', 1]; sfx('swing'); fx.slash(this.x + this.face * 10, this.y - 28, this.face, 3, PINK, 30);
      const hs = new Set(); for (let i = 0; i < 5; i++) { this.vx = this.face * 0.6; this.strike(40, 40, T.run.st.cut, hs, { kx: 1, ky: -7.6 }); yield; } yield* this.hop(this.x, this.y, 34, 24); this.forcePose = null; this.busy = 0;
    }
    * low(p) {   // the sheath along the floor
      this.busy = 1; this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['sweep', 0]; yield* waitN(22); this.forcePose = ['sweep', 1]; sfx('swing'); fx.slash(this.x + this.face * 14, this.y - 6, this.face, 1, PINK, 30);
      const hs = new Set(); for (let i = 0; i < 5; i++) { if (G.player.y > this.y - 12) this.strike(46, 12, T.run.st.cut, hs, { kx: 2 }); yield; } this.forcePose = ['sweep', 2]; yield* waitN(12); this.forcePose = null; this.busy = 0;
    }
    // after a stroke that did not reach Kael
    * dodged(p) {   // the duel: he throws, and it goes anywhere but into Sen
      const s = T.run.st; s.got++; s.ans = 1; sfx('blip'); yield* this.still(26);
    }
    * open(p) {   // the spar: a moment without the sheath in the way
      const s = T.run.st; this.busy = 1; this.inHit = 0; this.poked = 0; this.openN = 96 + s.falls * 20; if (s.tips < 9 && s.gave < 2) { s.tips = 9; fx.text(this.x, this.y - 54, W('he missed: now, your fists', '他打空了：现在，用拳头'), GOLD); }
      while (this.openN > 0 && this.inHit < 3) { this.openN--; this.vx = 0; this.forcePose = ['a4', 2]; yield; } this.openN = 0; this.busy = 0;
      if (this.inHit < 3) { this.forcePose = null; return; }
      s.gave++; this.hp = Math.max(1, Math.round(this.hpMax * (1 - s.gave / STEPS))); sfx('heavy'); fx.shake(3, 8); this.face2(p); const d = this.x - this.face * 46 < this.lo + 4 || this.x - this.face * 46 > this.hi - 4 ? this.face : -this.face;
      fx.text(this.x, this.y - 54, W('he gives ground: ', '他退了一步：') + s.gave + ' / ' + STEPS, GOLD); for (let i = 0; i < 16; i++) { this.vx = d * 2.9; this.invuln = 2; this.forcePose = ['guard', 0]; if (i % 5 === 0) fx.dust(this.x, this.y, 3, -d); yield; } this.vx = 0; this.forcePose = null;
    }
    * plan(z, p) {
      const s = T.run.st, slow = () => 1 + s.falls * 0.3;
      if (this.mode === 'one') {
        for (; ;) {   // still, for as long as it takes; then the line. A point thrown too soon makes him begin again
          for (let i = 0, n = 64 + Math.floor(Math.random() * 46) + (s.t < 90 ? 100 : 0); i < n; i++) { if (s.soon) { s.soon = 0; i = Math.min(i, 0); } this.vx = 0; if (!thrown(p)) this.face2(p); this.forcePose = ['guard', 0]; yield; }
          this.win = 1; sfx('tele'); yield* this.iai(p, 46 + Math.min(4, s.fails) * 10, () => { if (!(s.good && thrown(p))) return false; p.invuln = Math.max(p.invuln, 6); return true; }); this.win = 0; s.fails++; s.late = 1;
        }
      }
      yield* this.still(this.mode === 'duel' ? 60 : 40);
      const SEQ = this.mode === 'duel' ? ['iai', 'br2', 'iai', 'leaf', 'br3', 'iai2', 'leaf', 'iai2'] : ['low', 'br2', 'iai', 'low', 'br3', 'iai2'];
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.busy = 0; this.face2(p); while (s.down > 0) { this.vx = 0; yield; }
        const k = this.mode === 'duel' ? SEQ[Math.min(NEED - 1, s.got)] : this.poked > 2 ? 'low' : SEQ[this.mv++ % SEQ.length], c0 = s.cuts, tell = Math.round((this.mode === 'duel' && s.got < 3 ? 46 : 38) * slow()); this.poked = 0;
        if (k === 'leaf' || k === 'low') yield* this.near(p, 40, 70);
        if (k === 'leaf') yield* this.leaf(p); else if (k === 'low') yield* this.low(p); else if (k[0] === 'b') yield* this.breaths(p, +k[2], slow());
        else { yield* this.iai(p, tell); if (k === 'iai2' && s.cuts === c0) yield* this.iai(p, Math.round(30 * slow())); }
        yield* waitN(4); if (s.cuts === c0 && !(s.down > 0)) { if (this.mode === 'duel') yield* this.dodged(p); else yield* this.open(p); }
        for (let i = 0, n = this.mode === 'duel' ? 34 : 30; i < n && this.poked < 4; i++) { this.vx = 0; this.face2(p); yield; }
      }
    }
  }

  const thrown = p => (p._kPierce && !p._kPierce.gone && p.state === 'cast' ? p._kPierce : null);   // a Storm Pierce under way (one cut off by a scene leaves its mark on him)
  const begin = mode => function (z) {
    const st = C.stage(z, 'grove'), s = T.run.st, p = G.player, kx = mode === 'duel' ? 470 : mode === 'spar' ? 468 : 528; X3.clear(z); C.full(); p.invuln = 40; p._kPierce = null; st.lo = st.X(mode === 'duel' ? 350 : 424); st.hi = st.X(802);
    Object.assign(s, { st, t: 0, mode, hit: {}, marks: [], prev: '', k: 0, traded: 0, shower: 0, done: 0, again: 0, got: 0, gave: 0, cuts: 0, falls: 0, fails: 0, early: 0, down: 0, ans: 0, tips: 0, good: 0, soon: 0, hp0: G.state.hp, cut: Math.max(8, Math.round(p.hpMax() * 0.11)), petal: { x: st.X(mode === 'duel' ? TREE + 34 : 566), y: st.g - (mode === 'one' ? 96 : 150), y0: st.g - (mode === 'one' ? 96 : 150), t: 0 } });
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
      if (mode !== 'one' && !b.over) {   // how far: a petal for each stroke dodged, a step for each of his
        const n = mode === 'duel' ? NEED : STEPS, k = mode === 'duel' ? s.got : s.gave, w = n * 9 + 5; c.globalAlpha = 0.75; R(c, '#05060c', 240 - (w >> 1), 220, w, 11); c.globalAlpha = 1;
        for (let i = 0; i < n; i++) { const x = 240 - (w >> 1) + 5 + i * 9; R(c, i < k ? '#b44a74' : '#2a2430', x - 1, 224, 6, 4); R(c, i < k ? '#f6a8c4' : '#4a3a48', x, 223, 4, 4); if (i < k) R(c, PHI, x + 1, 223, 1, 1); } }
      if (b.win > 0 && !b.over) { const x = Math.round(b.x - cam.x), y = Math.round(b.y - cam.y) - 20, r = 12 + Math.max(0, b.tele) * 0.6; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; R(c, i % 2 ? GOLD : '#ffffff', Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); } }
    } });
    if (mode === 'duel') G.toast(W('Only dodge. Do not hit', '只管躲，不要还手'), GOLD);
    else if (mode === 'spar') G.toast(W('He misses, then J', '等他打空，再按 J'), GOLD);
    else { G.state.energy = Math.max(G.state.energy, 120); G.toast(W('His line of light: W + U', '光线一亮：W + U'), GOLD); }
  };
  const tick = function (z) {
    const s = T.run.st, st = s.st, p = G.player, b = s.boss; if (!st || !b) return; s.t++; const q = s.petal, S = G.state; q.t++; if (s.shower > 0) s.shower--;
    if (q.cut) { q.cut += 0.25; if (q.y < st.g - 3) q.y += 0.3; }
    else if (q.end) { q.x += (q.tx - q.x) * 0.04; q.y += (q.ty - q.y) * 0.035; }
    else { const T0 = 900, k = s.mode === 'duel' ? s.got / NEED * 0.8 : s.mode === 'spar' ? s.gave / STEPS * 0.55 : Math.min(1, (s.t - s.again) / T0), to = q.y0 + (st.g - 3 - q.y0) * k; q.y += clamp(to - q.y, -0.6, 0.6); }
    if (b.over) return;
    // a cut is a cut: what a raised guard lets through does not count
    if (S.hp < s.hp0 - 3.5) s.cuts++; s.hp0 = S.hp;
    const low = s.mode === 'duel' ? 14 : 22;
    if (s.mode !== 'one' && S.hp <= low && !(s.down > 0)) { s.down = 96; s.falls++; if (s.mode === 'spar') s.gave = Math.max(0, s.gave - 1); b.cres.length = 0; }
    S.hp = Math.max(S.hp, low); s.hp0 = S.hp;
    if (s.down > 0) {   // on one knee; he waits. Then up again
      if (s.falls >= 3) { if (s.mode === 'duel') b.lose(p); else b.storm(p); return; }
      s.down--; p.vx = 0; p.invuln = Math.max(p.invuln, 40); if (p.onGround) p.state = 'idle'; X4.pose(p, s.down > 24 ? 'kneel' : 'kneelup'); if (s.down === 80) b.say('On your feet.', '站起来。', 80); if (s.down < 70) S.hp = Math.min(p.hpMax(), S.hp + p.hpMax() * 0.012); s.hp0 = S.hp; return;
    }
    if (s.ans && p.onGround && !/hurt|down/.test(p.state)) { s.ans = 0; s.arm = 12; p.face = b.x >= p.x ? 1 : -1; wild(LIST[(s.got - 1) % 4]); fx.shake(2, 6); }
    if (s.arm > 0) { s.arm--; if (/idle|run/.test(p.state)) X4.pose(p, 'cast', 1); }
    // lightning thrown goes everywhere but into him
    if (p.state !== s.prev) { if ((p.state === 'cast' || p.state === 'rush') && !p._kPierce) { wild(LIST[s.k++ % 4]); if (s.mode !== 'duel' && s.k <= 2) b.say('Scattered.', '散了。', 60); } s.prev = p.state; }
    if (s.mode === 'duel') { if ((s.got >= NEED && !s.ans && !(s.arm > 0)) || s.t > 5400) { LIST.forEach(k => { if (!s.hit[k]) wild(k); }); b.lose(p); } }
    else if (s.mode === 'spar') { if (s.gave >= STEPS || s.t > 6000) b.storm(p); }
    else {
      if (s.t < 80) { p.vx = 0; p.x = st.X(528); if (p.onGround) p.state = 'idle'; X4.pose(p, s.t < 44 ? 'kneel' : 'kneelup'); if (p.cd) p.cd.wu = 20; if (s.t === 40) b.say('...', '……', 50); return; }   // he gets up off his knee
      S.energy = Math.max(S.energy, 60); if (p.cd && p.cd.wu > 40) p.cd.wu = 40;
      const m = thrown(p);   // thrown while the line is there: that is the one. Before it: he steps aside
      if (m && m !== s.kp) { s.good = b.win > 0 || s.fails >= 6 || s.early >= 16 ? 1 : 0; if (!s.good) { s.soon = 1; s.early++; fx.text(b.x, b.y - 52, W('too soon: wait for his line', '早了：等他的光线'), PHI); } } s.kp = m;
      if (s.t > 5400 && b.win > 0 && p.onGround) { p.face = b.x >= p.x ? 1 : -1; if (Math.abs(b.x - p.x) > 120) p.x = b.x - p.face * 90; b.through(p); return; }   // a minute and a half: his hand does it by itself
      if (s.late) { s.late = 0; if (s.fails < 4) fx.text(p.x, p.y - 56, W('W + U while the line is there', '光线亮着的时候，按 W + U'), GOLD); }
      if (s.t - s.again > 900 && !q.cut) { s.again = s.t; q.y = q.y0; b.say('Again.', '再来。', 70); fx.text(st.X(566), st.g - 70, W('before the petal falls', '花落之前'), PHI); }
    }
  };
  T.KINDS.sen = { start: begin('duel'), tick };
  T.KINDS.spar = { start: begin('spar'), tick };
  T.KINDS.spar2 = { start: begin('one'), tick };
  SW.senFight = { Sen };
})();
