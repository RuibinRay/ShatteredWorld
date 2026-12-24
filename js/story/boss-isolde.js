'use strict';
// Shattered Worlds - ISOLDE in the Deepline square, and RUE at the night cage (chapter 10, film episode 10). The film runs
// the duel as a live duel; here it is played, with what the book says of it (book/chapters/ch10.md), and it ends in the
// film's own ending: his storm, and "This one, I did."
//   { kind: 'isolde' }
//   FIST AND CRYSTAL   she turns every fourth blow on the shaft of her staff and is a step further on, in a flurry of
//                      snow. The bird on her wrist throws three ice feathers (jump, or guard).
//   THE FALCON         a ring of ice feathers freezes the stones: he is held to the knees (jump as it closes, or break
//                      out with J, or hold W: the old iron pipes over the square take him up, and he goes hand over hand
//                      along them, A and D; S or K lets go). Up there the falcon hunts him. A spire comes up under his feet.
//   KNEEL TO THE FROST at a third of her health the cold comes out of the staff like the sea coming in, and he is held.
//                      Not the pierce. The other thing: O, Tempest Form, and then W + I. The third bolt is hers.
//   { kind: 'runs' }   Rue goes for the cage. Nobody has ever caught her, and nobody does: a hand closes on a face that is
//                      not there. She goes over his head onto the cage roof, and it goes up.
// Losing the duel starts it again at the part reached (state.tale.isolde); she tires a little after each loss.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X10 = SW.ch10, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input;
  if (!C || !X4 || !X6 || !X10 || !C.FilmBoss) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', ICE = '#bfefff', BLUE = '#7fd8ff', VIO = '#b48cff', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, IF = SW.isoldeFalcon;
  const LO = 270, HI = 600;
  const falcon = (c, x, y, s, dir, o) => { if (IF && IF.falcon) { try { IF.falcon(c, x, y, s, dir, o || {}); return; } catch (e) { } } R(c, '#2a5a80', x - 4, y - 3, 8, 6); R(c, ICE, x - 3, y - 2, 6, 4); R(c, '#ffffff', x + dir * 2, y - 2, 2, 1); };
  const shard = (c, x, y, f) => { R(c, '#2a5a80', x - 4, y - 2, 9, 5); R(c, BLUE, x - 3, y - 1, 7, 3); R(c, '#ffffff', x - 3, y - 1, 3, 1); R(c, ICE, x - 1, y - 2 - f, 3, 1); };

  class Isolde extends C.FilmBoss {
    static at(st, part) {
      const h = D.heroes.isolde, b = C.FilmBoss.make(Isolde, 'tl_isolde', { name: W('ISOLDE', '伊索德'), sub: '', sheet: h.sheetArmed || h.sheet, hp: 560, dmg: 7, speed: 2, xp: 110, creds: 0, boss: 'isolde', idle: 28, w: 14, h: 32 }, 474, st.g, G.state.tale.isoldeLost);
      Object.assign(b, { stg: st, col: ICE, lo: LO, hi: HI, _3: 1, phase: part || 1, taken: 0, shards: [], rings: [], spires: [], big: null, ice: null, coldT: 0, water: null, white: 0 }); if (b.phase === 2) b.hp = Math.round(b.hpMax * 0.66); b.subs(); return b;
    }
    subs() { this.def.sub = this.phase === 3 ? W('Kneel to the frost', '向霜跪下') : this.phase === 2 ? W('The falcon hunts', '冰隼出猎') : W('Fist and crystal', '拳头与水晶'); }
    floor() { return Math.round(this.hpMax * (this.phase === 1 ? 0.66 : 0.33)); }
    onWin() { T.run.lost_isolde = true; }
    reached() {
      const p = G.player, me = this; this.gen = null; this.forcePose = null; this.shards.length = 0;
      if (this.phase === 1) { this.phase = 2; G.state.tale.isolde = 2; this.subs(); p.heal(Math.round(p.hpMax() * 0.3)); C.check(this.stg, clamp(p.x, LO + 20, HI - 20) - this.stg.off); this.gen = (function* () { yield* me.flurry(p, true); me.say('I notice everything. That is why I am here.', '我什么都看在眼里。所以我来了。', 110); yield* waitN(30); yield* me.frost(p); })(); return; }
      if (this.phase === 2) { this.phase = 3; this.subs(); this.big = null; this.spires.length = 0; this.gen = this.cold(p); }
    }
    takeHit(atk, g) {
      const p = g.player;
      if (this.phase === 3 && !this.over) {
        if (!this.coldT) return 'none';
        if (this.coldT < 150) return 'none';
        if (p.state === 'ult' || this.coldT > 2100) { this.struck(p); return 'hit'; }
        atk.dealt = 0; if (!this.tF || this.t - this.tF > 90) { this.tF = this.t; fx.text(this.x, this.y - 52, W('the frost holds', '霜纹丝不动'), ICE); } return 'block';
      }
      return super.takeHit(atk, g);
    }
    // she turns it on the shaft, and is a step further on
    parry(atk, g) {
      if (this.phase === 3 || this.busyNow) return false;
      if (++this.taken % 4 === 0) { atk.dealt = 0; sfx('perfect'); fx.spark(this.x + this.face * 10, this.y - 24, '#ffffff', 6, 2); fx.slash(this.x + this.face * 6, this.y - 24, this.face, 2, ICE, 20); this.wasRush = g.player.state === 'rush'; this.gen = this.flurry(g.player); return true; }
      return false;
    }
    // the storm's third bolt is hers
    struck(p) {
      if (this.over) return; this.ice = null; this.flashT = 8; G.hitstop = 10; fx.flash('#fff6c8', 8); fx.shake(8, 22); sfx('explode'); fx.spark(this.x, this.y - 22, GOLD, 26, 3.6); fx.ring(this.x, this.y - 20, GOLD, 4, 70, 20); this.white = 0;
      X6.kael('Last night I was asleep. This one, I did.', '昨晚我在睡觉。这一下，才是我干的。', 150); const me = this;
      this.gen = null; this.leave(150, () => { G.addXP(110); delete G.state.tale.isolde; delete G.state.tale.isoldeLost; T.run.lost_isolde = false; if (p.state === 'hurt' || p.state === 'guard') p.enter('idle'); }); this.overTick = () => { me.forcePose = ['kneeldown', 0]; me.face2(p); };
    }
    hurtBox(x, y, w, h, dmg, ex) { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: 3, hitSet: new Set(), srcX: this.x, src: this }, ex || {}); SW.strike(G, a); return a.result; }
    update(g, z) { if (!g.busy() && !this.over && g.player && !g.player.dead) this.extra(g, z, g.player); super.update(g, z); }
    extra(g, z, p) {
      const gy = this.stg.g, s = T.run.st;
      for (const r of this.rings) r.t++; this.rings = this.rings.filter(r => r.t < r.n);
      for (const q of this.shards) { q.x += q.vx; q.y += q.vy; q.t++; if (q.y > gy - 6) { q.y = gy - 6; q.vy = 0; } const r = this.hurtBox(q.x - 6, q.y - 5, 12, 10, 4, { kx: 3, ky: -1 }); if (r && r !== 'none') { q.gone = 1; fx.spark(q.x, q.y, ICE, 8, 2); } if (q.t % 3 === 0) fx.spark(q.x, q.y, ICE, 1, 0.4); }
      this.shards = this.shards.filter(q => !q.gone && q.x > LO - 30 && q.x < HI + 30 && q.t < 140);
      for (const q of this.spires) { q.n--; if (q.n === 0) { sfx('heavy'); fx.shake(4, 10); fx.spark(q.x, gy - 20, ICE, 14, 2.6); } if (q.n < 0 && q.n > -10 && !q.hit) { const r = this.hurtBox(q.x - 9, gy - 46, 18, 46, 7, { kx: 2, ky: -7.5, heavy: true }); if (r && r !== 'none') q.hit = 1; } } this.spires = this.spires.filter(q => q.n > -54);
      // the falcon, grown, hunting along the pipes
      const b = this.big; if (b) { b.t++; const tx = s.hang ? p.x : b.tx, ty = gy - X10.PIPE + 4, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1; b.dir = dx >= 0 ? 1 : -1; if (s.hang) b.tx = p.x; b.x += dx / d * Math.min(d, 2.1); b.y += dy / d * Math.min(d, 2.1);
        if (d < 12) { if (s.hang) { s.hang = null; s.noHang = 50; this.hurtBox(p.x - 10, p.y - 34, 20, 34, 8, { kx: 3, ky: 2, heavy: true }); p.enter && p.state !== 'hurt' && p.enter('fall'); } else if (!this.tC) { this.tC = 1; this.say('Close.', '差一点。', 70); }
          sfx('explode'); fx.shake(5, 14); fx.spark(b.x, b.y, ICE, 24, 3); fx.debris(b.x, b.y, '#8a6a50', 5); this.water = { x: b.x, t: 0 }; this.big = null; } }
      if (this.water && ++this.water.t > 160) this.water = null;
      if (this.phase === 1 && !this.tH && (p.state === 'cast' || p.state === 'rush')) { this.tH = 1; this.say('Hands only. I noticed.', '只用拳头。我看出来了。', 90); X6.kael('Wanted to see if you\'d notice.', '就想看你看不看得出来。', 100); }
      // the cold
      if (this.coldT) {
        this.coldT++; this.white = Math.min(1, this.white + 0.03); const S = g.state;
        if (this.coldT === 100) G.toast(W('O: let the storm in (Tempest Form). Then W + I', 'O：把雷放进来（风暴形态）。然后 W + I'), GOLD);
        if (this.coldT === 50) X6.kael('Not again. A lot of kneeling this week.', '又来。这礼拜，跪得够多了。', 130);
        if (p.awakeT > 0) { if (this.ice) { this.ice = null; sfx('explode'); fx.spark(p.x, p.y - 14, '#ffffff', 22, 3); fx.debris(p.x, p.y - 8, ICE, 6); X6.kael('Hey. Look up.', '喂。抬头。', 100); G.toast(W('W + I: Skyfall', 'W + I：天坠'), GOLD); } if (this.coldT > 150) S.energy = Math.max(S.energy, 100); }
        else { if (this.coldT >= 100) S.awaken = 100; if (this.coldT % 50 === 0 && S.hp > 14) S.hp -= 1; if (this.coldT % 420 === 300) G.toast(W('O: let the storm in. Then W + I', 'O：把雷放进来。然后 W + I'), GOLD); }
        if (this.coldT === 2100) { this.ice = null; G.toast(W('The frost is tiring. Hit her', '霜撑不住了。打她'), GOLD); }
      }
    }
    // ---- what she does
    * staff(p) { yield* this.near(p, 42, 80); yield* this.swing('a1', 17, 46, 5, { step: 1.2, col: ICE }); this.face2(p); yield* this.swing('a2', 10, 46, 5, { step: 1.4, col: ICE, kx: 4 }); }
    * feathers(p) { this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(22); this.forcePose = ['cast', 1]; sfx('swing'); const d = this.face; [-1.1, -0.35, 0.45].forEach((vy, i) => this.shards.push({ x: this.x + d * 12, y: this.y - 24, vx: d * 3.5, vy, t: -i * 2 })); yield* waitN(26); this.forcePose = null; }
    // a blizzard in the middle of a cave: she goes through it as fast as the snow goes
    * flurry(p, calm) { this.busyNow = 1; this.vx = 0; this.forcePose = ['dash', 0]; sfx('tele'); const x0 = this.x; for (let i = 0; i < 8; i++) { this.alpha = 1 - i / 8; if (i % 2) fx.spark(this.x + (i * 7) % 20 - 10, this.y - 10 - (i * 5) % 30, '#ffffff', 3, 1.6); yield; }
      let x1 = p.x < (LO + HI) / 2 ? p.x + 120 : p.x - 120; this.x = clamp(x1, LO + 10, HI - 10); for (let i = 1; i < 7; i++) fx.spark(x0 + (this.x - x0) * i / 7, this.y - 16 - (i % 3) * 8, '#ffffff', 2, 0.8); this.face2(p); for (let i = 0; i < 6; i++) { this.alpha = i / 6; yield; } this.alpha = 1; this.forcePose = null; this.busyNow = 0;
      if (this.wasRush && !this.tC) { this.tC = 1; this.say('Close.', '差一点。', 70); } this.wasRush = 0; if (!calm) yield* waitN(14); }
    // a ring of ice feathers fans out across the square, and everything it touches freezes
    * frost(p) {
      this.face2(p); this.vx = 0; this.tele = 36; this.forcePose = ['special', 0]; sfx('charge'); if (!this.t2) { this.t2 = 1; G.toast(W('The ring freezes the stones: be in the air when it closes', '冰环会把地冻住：它合上时，人要在空中'), GOLD); }
      yield* waitN(36); this.forcePose = ['special', 1]; sfx('perfect'); fx.shake(3, 12); this.rings.push({ t: 0, n: 26, r: 150 }); yield* waitN(10);
      const s = T.run.st; if (p.onGround && Math.abs(p.x - this.x) < 160 && !s.hang) { this.ice = { x: p.x, t: 200, hp: 5 }; this.nIce = (this.nIce || 0) + 1; this.hurtBox(p.x - 8, p.y - 16, 16, 16, 3, { kx: 0, ky: 0 }); sfx('block'); if (!this.t3) { this.t3 = 1; G.toast(W('Held to the knees. Hold W: the pipes. Or J, J, J', '冻到膝盖了。按住 W：抓上面的管子。或者 J、J、J'), GOLD); } }
      yield* waitN(30); this.forcePose = null;
    }
    * spire(p) { this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['cast', 0]; yield* waitN(12); this.spires.push({ x: clamp(p.x + p.vx * 8, LO, HI), n: 26 }); sfx('blip', 900); yield* waitN(30); this.forcePose = null; }
    // the cold comes out of the staff like the sea coming in
    * cold(p) {
      this.busyNow = 1; yield* this.flurry(p, true); this.busyNow = 1; this.face2(p); this.say('Kneel to the frost.', '向霜，跪下。', 130); this.tele = 40; this.forcePose = ['special', 0]; sfx('charge'); yield* waitN(40); this.forcePose = ['special', 1]; sfx('heavy'); fx.flash('#eaf6ff', 12); fx.shake(6, 24); this.rings.push({ t: 0, n: 40, r: 260 });
      this.coldT = 1; this.ice = { x: p.x, t: 1e9, hp: 1e9, full: 1 }; T.run.st.hang = null; G.zone.shots.length = 0; if (p.state === 'hurt') p.enter('idle'); SW.audio.music('silence');
      for (; ;) { this.face2(p); if (Math.abs(p.x - this.x) > 64) { this.vx = this.face * 0.45; this.forcePose = ['walk', Math.floor(this.t / 10) % C.frames(this.sheet, 'walk')]; } else { this.vx = 0; this.forcePose = ['guard', 0]; } yield; }
    }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.alpha = 1; this.face2(p); const n = this.nn = (this.nn || 0) + 1, d = Math.abs(p.x - this.x), s = T.run.st;
        if (this.ice && !this.ice.full && d > 50) { yield* this.near(p, 44, 70); yield* this.swing('a1', 22, 46, 5, { step: 1.2, col: ICE }); yield* waitN(30); continue; }
        if (s.hang) { if (!this.big) { this.tele = 20; this.forcePose = ['cast', 0]; yield* waitN(20); sfx('swing'); this.big = { x: this.x + this.face * 8, y: this.y - 30, t: 0, tx: p.x, dir: this.face }; } this.forcePose = ['lookup', 0]; yield* waitN(30); continue; }
        if (this.phase === 2 && n % 4 === 0) yield* this.frost(p);
        else if (this.phase === 2 && n % 4 === 2) { yield* this.spire(p); if (this.hp < this.hpMax * 0.5) yield* this.spire(p); }
        else if (d > 110 || n % 3 === 0) yield* this.feathers(p);
        else yield* this.staff(p);
        this.forcePose = null; yield* waitN(this.phase === 2 ? 30 : 36);
      }
    }
    under(c, x, y) { if (this.white > 0) { c.globalAlpha = 0.14 * this.white; R(c, '#eaf6ff', 0, 0, SW.W, SW.H); c.globalAlpha = 1; const gy = Math.round(this.stg.g - (this.y - y)); c.globalAlpha = 0.5 * this.white; R(c, '#dff2ff', 0, gy - 1, SW.W, 3); c.globalAlpha = 1; } }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t, p = G.player;
      if (!this.big && !this.over) falcon(c, Math.round(x + this.face * 9), Math.round(y - 25), 10, this.face, { perch: true });
      for (const r of this.rings) { const q = r.t / r.n; c.globalAlpha = 1 - q; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + q, rr = r.r * q; shard(c, Math.round(x + Math.cos(a) * rr), Math.round(gy - 6 + Math.sin(a) * rr * 0.12), i % 2); } c.globalAlpha = 1; }
      for (const q of this.shards) if (q.t >= 0) shard(c, Math.round(q.x - bx), Math.round(q.y - by), (q.t >> 2) % 2);
      for (const q of this.spires) { const X = Math.round(q.x - bx); if (q.n > 0) { if ((q.n >> 1) % 2) R(c, ICE, X - 8, gy - 1, 17, 1); continue; } const k = -q.n, h = k < 6 ? k * 8 : k < 34 ? 46 : Math.max(0, 46 - (k - 34) * 3); for (let i = -6; i <= 6; i += 2) { const hh = Math.max(1, Math.round(h * (1 - Math.abs(i) / 9))); R(c, '#2a5a80', X + i, gy - hh, 2, hh); R(c, i % 4 ? BLUE : ICE, X + i, gy - hh + 1, 1, Math.max(0, hh - 1)); } if (h > 4) R(c, '#ffffff', X, gy - h, 1, 3); }
      const b = this.big; if (b) falcon(c, Math.round(b.x - bx), Math.round(b.y - by), 24, b.dir, { flap: (t % 10) / 10 });
      if (this.water) { const X = Math.round(this.water.x - bx), k = this.water.t / 160, top = Math.round(gy - X10.PIPE + 6); c.globalAlpha = 0.7 * (1 - k); for (let i = -8; i <= 8; i += 2) for (let yy = top + ((t * 3 + i * 5) % 9); yy < gy; yy += 9) R(c, (i + yy) % 3 ? '#7fd4ff' : '#d8f4ff', X + i, yy, 1, 5); c.globalAlpha = 1; }
      const ic = this.ice; if (ic && p && !p.dead) { const X = Math.round(p.x - bx), Yy = Math.round(p.y - by), h = ic.full ? 30 : 13; for (let i = -8; i <= 8; i += 2) { const hh = Math.max(2, Math.round(h * (0.6 + 0.4 * (((i * 7 + 24) % 9) / 8)))); R(c, '#2a5a80', X + i, Yy - hh, 2, hh); R(c, i % 4 ? BLUE : ICE, X + i, Yy - hh + 1, 1, hh - 1); R(c, '#ffffff', X + i, Yy - hh, 1, 1); } }
    }
  }

  T.KINDS.isolde = {
    start(z) {
      const st = C.stage(z, 'square'), s = T.run.st, p = G.player, o = st.off, part = clamp(G.state.tale.isolde || 1, 1, 2); X3.clear(z);
      if (T.run.lost_isolde) { T.run.lost_isolde = false; G.state.tale.isoldeLost = (G.state.tale.isoldeLost || 0) + 1; }
      C.full(); C.place(st, 418 - o, 1); C.check(st, 418 - o); p.invuln = 40; Object.assign(s, { st, t: 0, hang: null, noHang: 0, kb: null, cap: null });
      [['sable', 92, 'cross'], ['fenn', 128, 'guard'], ['rook', 160, 'guard'], ['ferra', 196, 'angry'], ['nami', 222, 'cross'], ['sen', 246, 'cross']].forEach(a => X4.behind(st, X4.stand(st, a[0], a[1] - o, { face: 1, pose: a[2], dy: -2 })));
      X4.behind(st, X4.stand(st, 'aldric', 626 - o, { face: -1, pose: 'guard', dy: -2 }));
      const b = z.add(Isolde.at(st, part)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music('boss'); b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(40); })(); X6.voice(st);
      G.toast(part === 2 ? W('The ring freezes the stones: be in the air when it closes', '冰环会把地冻住：它合上时，人要在空中') : W('She turns every fourth blow. Jump the feathers, or guard: S', '每第四下，她都接得住。冰羽：跳，或者挡 S'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, b = s.boss; if (!st || !b) return; if (b.over || p.dead) { s.hang = null; return; } const g = st.g; if (s.noHang > 0) s.noHang--;
      const ic = b.ice;
      if (ic && !s.hang) {
        p.x = ic.x; p.vx = 0; if (ic.full) return;
        if (I.hit('attack')) ic.hp--; if (--ic.t <= 0 || ic.hp <= 0 || !p.onGround && p.y < g - 20) { b.ice = null; sfx('block'); fx.spark(p.x, p.y - 8, ICE, 12, 2.4); fx.debris(p.x, p.y - 6, ICE, 4); return; }
        if (I.held('up') && !s.noHang && p.x > X10.P0 + 6 && p.x < X10.P1 - 6) { b.ice = null; s.hang = { x: p.x }; b.nHang = (b.nHang || 0) + 1; sfx('zap'); fx.spark(p.x, p.y - 8, ICE, 12, 2.4); fx.ring(p.x, g - X10.PIPE, GOLD, 2, 16, 10); if (!s.told) { s.told = 1; fx.text(p.x, g - X10.PIPE - 14, W('A, D: along the pipe.  S: let go', 'A、D：沿着管子走。S：松手'), GOLD); } }
        return;
      }
      if (s.hang) {
        const h = s.hang; if (p.state === 'hurt' || p.state === 'ult') { s.hang = null; s.noHang = 40; return; }
        if (I.held('left')) h.x -= 1.7; if (I.held('right')) h.x += 1.7; h.x = clamp(h.x, X10.P0 + 8, X10.P1 - 8); p.x = h.x; p.y = g - X10.PIPE + 34; p.vx = p.vy = 0; p.wallT = 3; p.state = 'fall'; X4.pose(p, 'hoverarm'); if (SW.frame % 9 === 0) fx.spark(p.x, g - X10.PIPE + 4, GOLD, 1, 0.8);
        if (I.hit('jump') || I.held('down') || I.hit('attack')) { I.consume('jump'); I.consume('attack'); s.hang = null; s.noHang = 30; p.wallT = 0; p.enter('fall'); p.vy = 1; }
      }
    }
  };

  // ================================================================ Rue goes for the cage
  T.KINDS.runs = {
    start(z) {
      const st = C.stage(z, 'station'), s = T.run.st, p = G.player, g = st.g; X3.clear(z); C.full(); C.place(st, 500, -1); C.check(st, 500); p.invuln = 40; SW.audio.music('boss');
      [['isolde', 266, 'guard'], ['aldric', 298, 'guard'], ['nyra', 330, 'guard'], ['nami', 362, 'cross'], ['sen', 392, 'guard']].forEach(a => X4.behind(st, X4.stand(st, a[0], a[1], { face: 1, pose: a[2], dy: -2 })));
      const CX = st.X(556), cage = st.h.cage; cage.y = g; cage.lamp = 1;
      const rue = s.rue = { x: st.X(440), y: g, face: 1, t: 0, pose: 'idle', f: 0, alpha: 1, hittable: true, tl: true, _3: 1, n: 0, ghosts: [],
        box() { return { x: this.x - 7, y: this.y - 34, w: 14, h: 34 }; },
        takeHit() { if (s.leap || s.done) return 'none'; this.blink(p.x < this.x ? 46 : -46); if (!s.told) { s.told = 1; fx.text(this.x, this.y - 50, W('a face that is not there', '抓到的，是一张不在的脸'), VIO); } return 'none'; },
        blink(dx) { this.ghosts.push({ x: this.x, y: this.y, f: this.face, t: 0 }); sfx('tele'); fx.spark(this.x, this.y - 20, VIO, 10, 2); this.x = clamp(this.x + dx, st.X(410), st.X(535)); fx.ring(this.x, this.y - 20, VIO, 2, 18, 10); this.cool = 26; },
        update() { this.t++; if (this.cool > 0) this.cool--; for (const q of this.ghosts) q.t++; this.ghosts = this.ghosts.filter(q => q.t < 22); },
        draw(c, cam) { for (const q of this.ghosts) C.pic(c, 'rue', 'idle', 0, q.x - cam.x, q.y - cam.y, q.f < 0, { alpha: 0.5 * (1 - q.t / 22) }); art.glow(c, Math.round(this.x - cam.x), Math.round(this.y - 22 - cam.y), 14, VIO, 0.25); C.pic(c, 'rue', this.pose, this.f, this.x - cam.x, this.y - cam.y, this.face < 0, { alpha: this.alpha }); } };
      C.add(st, rue); Object.assign(s, { st, t: 0, done: 0, leap: 0, kb: null, cap: null, CX }); X6.voice(st);
      G.toast(W('She is going for the cage. Stop her', '她要上笼子。拦住她'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, r = s.rue; if (!st || !r || s.done) return; s.t++; const g = st.g, cage = st.h.cage;
      G.state.hp = Math.max(G.state.hp, 40);
      if (!s.leap) {
        r.face = s.CX >= r.x ? 1 : -1; const between = (p.x - r.x) * r.face > 0 && Math.abs(p.x - r.x) < 58;
        // she feints at the cage; with him in the way she is back where she was before the hand closes
        if (!(r.cool > 0)) { if (between && Math.abs(p.x - r.x) < 30) { r.blink(-r.face * 52); r.n++; } else { if (Math.abs(s.CX - r.x) >= 26 && (s.t > 220 || r.x < st.X(470))) { r.x += r.face * 1.5; r.pose = 'run'; r.f = (s.t >> 2) % C.frames('rue', 'run'); } else { r.pose = 'idle'; r.f = 0; } } } else { r.pose = 'idle'; r.f = 0; }
        if (s.t === 150) X6.kael('Stand still!', '站住！', 70);
        if (s.t > 560 || (r.n >= 5 && s.t > 260) || (Math.abs(s.CX - r.x) < 26 && s.t > 220)) { s.leap = 1; s.x0 = r.x; s.y0 = g; sfx('dash'); fx.dust(r.x, g, 4, -1); fx.flash('#efe2ff', 8); G.hitstop = 4; }
        return;
      }
      // two quick steps, and over his head onto the roof of the cage
      const n = 46, k = Math.min(1, s.leap / n); s.leap++;
      if (k < 1) { r.x = s.x0 + (s.CX - s.x0) * k; r.y = s.y0 + (g - 34 - s.y0) * k - Math.sin(k * Math.PI) * 78; r.pose = k < 0.5 ? 'jump' : 'fall'; r.f = 0; r.face = 1; if (s.leap % 3 === 0) { r.ghosts.push({ x: r.x, y: r.y, f: 1, t: 0 }); fx.spark(r.x, r.y - 20, VIO, 2, 0.6); } return; }
      if (s.leap === n + 2) { sfx('land'); fx.shake(2, 8); r.pose = 'kneel'; r.face = -1; r.y = g - 34; X6.kael('...!', '……！', 50); }
      if (s.leap > n + 30) { if (s.leap === n + 31) { sfx('heavy'); fx.shake(3, 20); } cage.y -= 0.9; cage.off += 2; r.y = cage.y - 34; }
      if (s.leap > n + 110) { s.done = 1; r.gone = true; T.next(); }
    }
  };
  SW.isoldeFight = { Isolde };
})();
