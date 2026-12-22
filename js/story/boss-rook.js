'use strict';
// Shattered Worlds - THE FIRST FIGHT: Rook, all of him (chapter 1, film episode 1). A boss of its own, in the yard of the
// film (js/story/yard-stage.js), following the film's fight beat for beat, with the film's own scenes between its parts:
//   1  ALL OF US       on the wall of doors: Rook and two copies, one on either side. They swing in turn; hurt him and he
//                      swaps out: a puff of smoke, and he is behind Kael with a kick.
//      (film)          the nail knocks the drum out of his hands; the pile-on; Kael goes off the stack.
//   2  PILE ON         at the foot of the doors: copies drop off the stack (their landing spots darken first), then Rook
//                      himself comes down with the big uppercut.
//      (film)          five boys, four shadows.
//   3  FOUR SHADOWS    five of him on the doors under the swinging lamp. The lamp gives four shadows: the one without is a
//                      fake. The real one sweats and has a red knuckle. A wrong guess pops and they jump on Kael.
//      (film)          "Got you.": through the bottom of the stack, one arc through all five.
// A copy that pops hurts Rook a little ("all five of us hurt"). Losing starts again at the part reached (state.tale.rook).
//   { kind: 'rookboss', goal }   the story beat
// He is drawn with his own sheet; the copies are the same sheet, see-through, as in the film.
(function () {
  const SW = window.SW, T = SW.tale, Y = SW.yard, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data;
  if (!Y || !T || !T.KINDS || !SW.Boss || !SW.film) return;
  const W = Y.W, TEAL = '#7fe0c0', TOP = () => Y.floor - Y.SH, SHEET = () => D.heroes.rook.sheet, rand = (a, b) => a + Math.random() * (b - a), clamp = SW.clamp;
  const sfx = (n, a) => { try { SW.audio.sfx(n, a); } catch (e) { } };
  const HP = 600, F2 = 0.66, F3 = 0.36, HARD = { easy: 0.75, medium: 1, hard: 1.1, nightmare: 1.2 };   // his health, and where parts 2 and 3 begin
  const DEF = () => ({ name: W('ROOK', '鲁克'), sub: '', sheet: SHEET(), hp: HP, dmg: 7, speed: 1.35, xp: 80, creds: 0, boss: 'rook', idle: 26, w: 12, h: 30 });
  const COPY = () => ({ name: 'Rook', sheet: SHEET(), hp: 30, dmg: 8, speed: 1.35, xp: 0, creds: 0, ai: 'melee', range: 24, aggro: 400, windup: 22, w: 12, h: 30 });
  const SUBS = [null, ['All of us!', '全是！'], ['Lads, pile on!', '兄弟们，压上！'], ['Five boys. Four shadows.', '五个人。四个影子。']];
  function make(Cls, key, def, x, y) { const E = D.enemies, had = E[key]; E[key] = def; try { return new Cls(key, x, y); } finally { if (had) E[key] = had; else delete E[key]; } }
  // smoke where one of him was (the film's puff)
  function poof(x, y) { fx.ring(x, y - 20, '#e8f8f4', 3, 22, 14); fx.spark(x, y - 20, '#c8f0e8', 10, 1.6); for (let i = 0; i < 3; i++) fx.dust(x + (i - 1) * 6, y - 10 * i, 2); sfx('tele'); }
  const stamp = (z, x, y, r) => Y.under({ tl: true, x, y, t: 0, update() { if (++this.t > 34) this.gone = true; }, draw(c, cam) { const k = Math.min(1, this.t / 24); c.globalAlpha = 0.2 + 0.4 * k; art.rect(c, '#05060c', Math.round(x - cam.x - r * k), Math.round(y - cam.y) - 1, Math.round(r * 2 * k), 2); art.rect(c, TEAL, Math.round(x - cam.x - r * k), Math.round(y - cam.y), 2, 1); art.rect(c, TEAL, Math.round(x - cam.x + r * k) - 2, Math.round(y - cam.y), 2, 1); c.globalAlpha = 1; } });
  // a leap that comes down on a spot: x and y are driven along an arc
  function* leap(e, x1, y1, h, n) { const x0 = e.x, y0 = e.y; e.air = true; e.face = x1 >= x0 ? 1 : -1; for (let i = 1; i <= n; i++) { const k = i / n; e.x = x0 + (x1 - x0) * k; e.y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * h; e.vx = e.vy = 0; e.forcePose = [k < 0.5 ? 'jump' : 'air', 0]; yield; } e.air = false; e.y = y1; fx.dust(e.x, e.y, 4); sfx('land'); }
  const waitN = function* (n) { for (let i = 0; i < n; i++) yield; };
  const strike = (e, reach, h, dmg, hs, ex) => SW.strike(G, Object.assign({ team: 'enemy', x: e.face > 0 ? e.x - 8 : e.x + 8 - reach, y: e.y - h, w: reach, h, dmg, kx: 2.4, hitSet: hs, srcX: e.x, src: e }, ex || {}));
  function* swing(e, pose, wind, reach, dmg, ex) { const hs = new Set(); e.vx = 0; e.tele = wind; e.forcePose = [pose, 0]; yield* waitN(wind); sfx('swing'); fx.slash(e.x + e.face * 8, e.y - 20, e.face, 1, TEAL, 20); for (let i = 0; i < 6; i++) { e.forcePose = [pose, 1]; strike(e, reach, 32, dmg, hs, ex); yield; } e.forcePose = [pose, 2]; yield* waitN(8); }

  // ---------------------------------------------------------------- a copy
  class RookCopy extends SW.Enemy {
    static at(x, y) { const c = make(RookCopy, 'tl_rookcopy', COPY(), x, y); c.tl = true; c.alpha = 0.72; c.state = 'chase'; c.cool = rand(20, 60); return c; }
    superArmor() { return this.air; }
    update(g, z) { if (this.bub && --this.bub.t <= 0) this.bub = null; if (this.air && !g.busy() && this.gen) { this.t++; if (this.flashT > 0) this.flashT--; if (this.tele > 0) this.tele--; this.think(g, z, g.player); return; } super.update(g, z); if (!this.dead) this.x = clamp(this.x, this.lo || -1e9, this.hi || 1e9); }
    think(g, z, p) { if (this.gen) { const r = this.gen.next(); if (r.done) { this.gen = null; this.forcePose = null; } return; } if (this.stay) { this.vx = 0; return; } super.think(g, z, p); }
    takeHit(atk, g) { if (this.dead || this.invuln > 0) return 'none'; if (this.oneHit) { this.hp = 0; this.flashT = 4; atk.dealt = Math.min(atk.dmg, 9); this.die(g, atk); return 'hit'; } return super.takeHit(atk, g); }
    die(g) { if (this.dead) return; this.dead = true; this.hittable = false; this.gone = true; poof(this.x, this.y); if (this.owner) this.owner.felt(this); }
    pose() { return this.forcePose && this.stun <= 0 ? this.forcePose : super.pose(); }
    draw(ctx, cam, g) {
      const x = this.x - cam.x, y = this.y - cam.y, ps = this.pose(); art.draw(ctx, this.sheet, ps[0], ps[1], x, y, this.face < 0, { alpha: this.alpha, flash: this.flashT > 0 || (this.tele > 0 && (this.tele >> 2) % 2 === 0) });
      if (this.tele > 0 || this.state === 'windup') SW.text(ctx, '!', Math.round(x), Math.round(y - 46), '#ffe040', { align: 'center' });
      if (this.bub) Y.bubble(ctx, this, cam);
    }
  }

  // ---------------------------------------------------------------- Rook
  class RookBoss extends SW.Boss {
    static at(x, y, part) {
      const b = make(RookBoss, 'tl_rook', DEF(), x, y), l = SW.difficulty && SW.difficulty.cur ? SW.difficulty.cur().id : 'medium', lost = G.state.tale.rookLost || 0;
      b.hpMax = Math.round(HP * (HARD[l] || 1) * Math.max(0.55, 1 - 0.1 * Math.max(0, lost - 1)));   // the first boss of the story: he tires if he keeps winning
     b.hp = Math.round(b.hpMax * [0, 1, F2, F3][part]); b.tl = true; b.copies = []; b.hurtN = 0; b.lo = Y.X(900); b.hi = Y.X(1420); b.drum = part === 1; b.setPart(part); return b;
    }
    setPart(n) { this.part = n; this.phase = n > 1 ? 2 : 1; this.def.sub = W(SUBS[n][0], SUBS[n][1]); this.gen = null; this.forcePose = null; this.tele = 0; this.stun = 0; this.air = this.swapping = this.came = false; this.idleT = 30; }
    floorHp() { return Math.round(this.hpMax * [0, F2, F3, 0][this.part]); }
    onTop(e) { return e.y <= TOP() + 6 && e.x > Y.X(Y.SX0) - 6 && e.x < Y.X(Y.SX1) + 6; }
    say(en, z, n) { Y.say(this, W(en, z), n || 90); }
    // a copy popped: he feels it
    felt(c) { this.copies = this.copies.filter(q => q !== c); if (this.over) return; this.lose(this.part === 3 ? 2 : 9); if (this.part === 3) this.wrong = 1; }
    lose(n) { this.hp = Math.max(this.floorHp() + (this.part === 3 ? 1 : 0), this.hp - n); this.gate(); }
    gate() { if (this.over || this.changing) return; if (this.part < 3 && this.hp <= this.floorHp()) { this.hp = this.floorHp(); this.changing = 26; } }
    takeHit(atk, g) {
      if (this.over || this.changing || this.invuln > 0 || this.up) return 'none';
      const d = this.part === 3 ? Math.round(atk.dmg * 1.5) : atk.dmg; this.flashT = 5; atk.dealt = d; this.hp = Math.max(this.floorHp(), this.hp - d); this.hurtN++; this.lastHurt = this.t;
      if (!this.air && !this.gen) { this.stun = Math.max(this.stun, 10); this.vx = (atk.kx || 0) * 0.3; }
      // hit him five times running and he is not there any more
      if (this.part < 3 && this.hurtN >= 5 && !this.air && !this.swapping && this.hp > this.floorHp()) { this.hurtN = 0; this.stun = 0; this.tele = 0; this.gen = this.kickFromBehind(g.player); }
      if (this.part === 3 && this.gen && !this.air && !this.real) { this.real = 1; this.gen = this.caught(); }
      if (this.part === 3 && this.hp <= 0) { this.hp = 0; this.finish(); return 'hit'; }
      this.gate(); return 'hit';
    }
    stagger() { }
    die() { }
    copy(x, y) { const c = RookCopy.at(x, y); c.owner = this; c.lo = this.lo; c.hi = this.hi; this.copies.push(c); G.zone.add(c); return c; }
    update(g, z) {
      if (this.bub && --this.bub.t <= 0) this.bub = null;
      if (this.over) return;
      if (this.changing && !g.busy()) { this.t++; this.vx = 0; this.forcePose = ['hurt', 0]; if (--this.changing <= 0) { this.changing = 0; this.nextPart(); } return; }
      if (this.air && !g.busy() && g.player && !g.player.dead) { this.t++; if (this.flashT > 0) this.flashT--; if (this.tele > 0) this.tele--; this.think(g, z, g.player); return; }
      super.update(g, z); this.x = clamp(this.x, this.lo, this.hi);
      const p = g.player; if (p) p.x = clamp(p.x, Y.X(880), Y.X(1440));
    }
    think(g, z, p) {
      if (p.dead) { T.run.lostRook = true; this.vx = 0; this.forcePose = ['cheer', 0]; return; }
      if (!this.gen) { this.forcePose = null; this.vx = 0; this.gen = this['part' + this.part](z, p); }
      const r = this.gen.next(); if (r.done) { this.gen = null; this.forcePose = null; }
    }
    // go up to him, hands low
    * near(p, reach, n) { for (let i = 0; i < n; i++) { const dx = p.x - this.x; this.face = dx >= 0 ? 1 : -1; if (Math.abs(dx) < reach) break; this.vx = this.face * this.spd(); this.forcePose = ['run', Math.floor(this.runT / 5) % art.frames(this.sheet, 'run')]; yield; } this.vx = 0; this.forcePose = null; }
    // out of one place and into another in a puff of smoke; if a copy stands near, they trade places
    swap(x, y, c) { const ox = this.x, oy = this.y; poof(ox, oy); if (c && !c.dead) { c.x = ox; c.y = oy; c.vx = 0; } this.x = clamp(x, this.lo, this.hi); this.y = y; this.vx = this.vy = 0; fx.ring(this.x, this.y - 20, TEAL, 3, 18, 10); }
    * kickFromBehind(p) {
      this.swapping = true; this.invuln = 12;
      const c = this.copies.find(q => !q.dead), top = this.onTop(p), side = -p.face, x = p.x + side * 20, on = top ? clamp(x, Y.X(Y.SX0) + 6, Y.X(Y.SX1) - 6) : x;
      this.swap(on, top ? TOP() : Y.floor, c); this.face = p.x >= this.x ? 1 : -1; this.invuln = 10; if (Math.random() < 0.5) this.say('Swap out. Sorry!', '换位。抱歉！');
      yield* swing(this, 'a2', 20, 30, 11, { kx: 3 }); this.swapping = false; yield* waitN(24);
    }
    // ---- 1: on the doors
    * part1(z, p) {
      while (this.part === 1) {
        // two copies beside him, always
        if (this.copies.length < 2 && this.t - (this.lastCopy || -999) > 260) { this.lastCopy = this.t; this.forcePose = ['cast', 1]; this.say('Lads?', '兄弟们？', 50); while (this.copies.length < 2) { const s = this.copies.length ? 1 : -1, x = clamp(this.x + s * 26, Y.X(Y.SX0) + 8, Y.X(Y.SX1) - 8); this.copy(x, this.onTop(this) ? TOP() : Y.floor); fx.ring(x, this.y - 20, TEAL, 3, 18, 12); sfx('tele'); } yield* waitN(16); }
        // he stays where Kael is: up on the doors, or down after him
        if (this.onTop(p) !== this.onTop(this) && p.onGround) { this.awayT = (this.awayT || 0) + 1; if (this.awayT > 50) { this.awayT = 0; if (this.onTop(p)) { this.swap(clamp(p.x + (p.x > Y.X(1172) ? -46 : 46), Y.X(Y.SX0) + 8, Y.X(Y.SX1) - 8), TOP()); } else { this.tele = 14; yield* waitN(14); yield* leap(this, clamp(p.x + (p.x < Y.X(1172) ? -30 : 30), this.lo, this.hi), Y.floor, 26, 26); } } else { this.forcePose = ['cheer', 0]; this.face = p.x >= this.x ? 1 : -1; } yield; continue; }
        this.awayT = 0;
        yield* this.near(p, 24, 70);
        if (Math.abs(p.x - this.x) < 34) { yield* swing(this, 'a1', 18, 28, 8); if (Math.random() < 0.7) yield* swing(this, 'a2', 12, 30, 9, { kx: 3.2 }); }
        this.forcePose = null; yield* waitN(26);
      }
    }
    // ---- 2: at the foot of the doors
    * part2(z, p) {
      const g0 = Y.floor;
      if (!this.came) {
      this.up = true; this.x = Y.X(Y.SX0 + 34); this.y = TOP(); this.face = -1; yield* waitN(30);
      for (const n of [2, 3]) {
        this.forcePose = ['cast', 1]; this.say(n === 2 ? 'You stay down there!' : 'Lads, pile on!', n === 2 ? '你待在下面！' : '兄弟们，压上！'); sfx('roar');
        for (let i = 0; i < n; i++) { const x = clamp(p.x + (i % 2 ? -1 : 1) * (14 + i * 8), this.lo, this.hi), c = this.copy(this.x + (i - 1) * 16, TOP()); c.hp = c.hpMax = 20; c.gen = drop(c, x, g0, i * 14); c.air = true; }
        yield* waitN(20); this.forcePose = ['cheer', 0];
        for (let i = 0; i < 900 && this.copies.length; i++) { this.face = p.x >= this.x ? 1 : -1; this.forcePose = ['cheer', 0]; yield; }
        yield* waitN(24);
      }
      // and the big one himself
      this.came = true; this.up = false; this.say('Right. RIGHT.', '行。行吧！');
      }
      while (this.part === 2) {
        const x = clamp(p.x + (p.vx || 0) * 8, this.lo, this.hi); stamp(z, x, g0, 24); this.tele = 20; this.forcePose = ['charge', 0]; yield* waitN(20);
        yield* leap(this, x - (x > this.x ? 1 : -1) * 12, g0, this.y < g0 - 10 ? 26 : 46, 24); { const hs = new Set(); SW.strike(G, { team: 'enemy', x: this.x - 22, y: g0 - 20, w: 44, h: 20, dmg: 10, kx: 2.5, hitSet: hs, srcX: this.x, src: this }); fx.shake(3, 8); }
        this.face = p.x >= this.x ? 1 : -1; yield* swing(this, 'launcher', 24, 30, 15, { kx: 2, ky: -6, heavy: true }); this.forcePose = ['guard', 0]; yield* waitN(16);
        yield* this.near(p, 24, 50); yield* swing(this, 'a1', 16, 28, 8); this.forcePose = null; yield* waitN(30);
      }
    }
    // ---- 3: five boys, four shadows
    lineup() {
      this.copies.forEach(c => { c.gone = c.dead = true; }); this.copies = []; this.real = this.wrong = 0; this.up = false;
      const at = [1124, 1148, 1172, 1196, 1220], slot = Math.floor(rand(0, 5)); this.slot = slot; this.x = Y.X(at[slot]); this.y = TOP(); this.vx = this.vy = 0; this.face = -1; this.noShadow = false;
      const fakes = []; at.forEach((x, i) => { fx.ring(Y.X(x), TOP() - 20, TEAL, 3, 14, 10); if (i === slot) return; const c = this.copy(Y.X(x), TOP()); c.alpha = 0.95; c.oneHit = c.stay = true; c.slot = i; c.face = -1; c.home0 = c.x; fakes.push(c); });
      fakes[Math.floor(rand(0, fakes.length))].noShadow = true; this.home0 = this.x; G.zone._film.shadow = fakes.concat([this]); sfx('tele');
    }
    * part3(z, p) {
      const st = z._film, g0 = Y.floor; st.lamp.on = 1;
      while (this.part === 3) {
        this.lineup(); const all = this.copies.concat([this]).sort((a, b) => a.slot - b.slot); if (Math.random() < 0.6) all[2].bub = { s: W('Which one?', '哪一个？'), t: 70 };
        // the lamp swings; he sweats
        for (let i = 0; i < 100 && !this.wrong; i++) { st.lamp.k += (1 - st.lamp.k) * 0.06; const f = p.x >= Y.X(1172) ? 1 : -1; all.forEach(e => { if (!e.dead) { e.face = f; e.forcePose = ['idle', Math.floor(this.t / 28) % 2]; } }); yield; }
        // then they come down on him one after another, and he among them
        const order = all.slice().sort(() => Math.random() - 0.5);
        for (const e of order) {
          if (e.dead || e.gone) continue;
          const x = clamp(p.x + rand(-10, 10), this.lo, this.hi), y = this.onTop(p) ? TOP() : g0; stamp(z, x, y, 18);
          const jump = function* () { e.tele = 20; e.forcePose = ['charge', 0]; for (let i = 0; i < 20; i++) yield; yield* leap(e, x, y, 34, 24); const hs = new Set(); SW.strike(G, { team: 'enemy', x: e.x - 18, y: e.y - 24, w: 36, h: 24, dmg: 10, kx: 2.4, hitSet: hs, srcX: e.x, src: e }); for (let i = 0; i < 44; i++) { e.forcePose = [i < 10 ? 'sweep' : 'guard', 0]; yield; } };
          const back = function* () { if (!e.dead) { fx.ring(e.x, e.y - 20, TEAL, 3, 16, 10); e.x = e.home0; e.y = TOP(); e.vx = e.vy = 0; fx.ring(e.x, e.y - 20, TEAL, 3, 14, 10); sfx('dash'); } };
          if (e === this) { yield* jump(); yield* back(); } else { e.air = false; e.gen = (function* () { yield* jump(); yield* back(); })(); yield* waitN(this.wrong ? 26 : 44); this.wrong = 0; }
          yield* waitN(8);
        }
        yield* waitN(50); poof(this.x, this.y); yield* waitN(4);
      }
    }
    // found: a moment when he cannot hide
    * caught() {
      this.say('That was the REAL one!', '那个是真的！'); this.air = false; this.invuln = 0; fx.ring(this.x, this.y - 20, '#ffe27a', 3, 26, 14); sfx('perfect'); G.hitstop = Math.max(G.hitstop, 6);
      this.copies.slice().forEach(c => { c.owner = null; c.die(G); }); this.copies = []; if (G.zone._film) G.zone._film.shadow = [this];
      for (let i = 0; i < 96; i++) { this.forcePose = [this.t - this.lastHurt < 12 ? 'hurt' : 'guard', 0]; yield; }
      poof(this.x, this.y);
    }
    // ---- from one part to the next: the film, then the fight goes on where it leaves them
    nextPart() {
      const n = this.part + 1, me = this; this.copies.forEach(c => { c.owner = null; c.gone = c.dead = true; }); this.copies = [];
      G.state.tale.rook = n; G.zone.shots.length = 0; T.run.busy = true;
      SW.film.play([n === 2 ? 'e1_f3_pile' : 'e1_f4_shadows'], () => { T.run.busy = false; Y.place(1066); G.player.face = 1; G.player.invuln = 50; me.drum = false; me.hurtN = 0; me.setPart(n); me.x = Y.X(1172); me.y = TOP(); G.player.heal(Math.round(G.player.hpMax() * 0.35)); Y.check(1066); SW.audio.music('boss'); G.toast(W(['', '', 'Watch where they land.', 'One of them is real. He is sweating.'][n], ['', '', '看他们落在哪儿。', '有一个是真的。他在冒汗。'][n]), TEAL); });
    }
    finish() {
      this.over = true; this.hittable = false; this.forcePose = ['hurt', 0]; const z = G.zone, me = this; this.copies.forEach(c => { c.owner = null; c.gone = c.dead = true; }); this.copies = [];
      fx.flash('#fff6c8', 14); fx.shake(8, 24); G.hitstop = 18; sfx('explode'); T.run.busy = true; z.shots.length = 0; let n = 40;
      z.add({ tl: true, x: 0, y: 0, draw() { }, update() { if (--n > 0 || G.busy()) return; this.gone = true; me.gone = true; G.boss = null; if (G.player.dead) { G.player.dead = false; G.state.hp = Math.max(1, G.state.hp); }
        SW.film.play(['e1_f5_storm'], () => { G.addXP(80); delete G.state.tale.rook; delete G.state.tale.rookLost; T.run.lostRook = false; if (z._film) { z._film.shadow = []; z._film.lamp.k = 0.3; } Y.doors(false); Y.place(1150); G.state.hp = G.player.hpMax(); Y.check(1150); T.next(); }); } });
    }
    pose() { return this.forcePose || super.pose(); }
    draw(ctx, cam, g) {
      const x = this.x - cam.x, y = this.y - cam.y, ps = this.pose();
      art.draw(ctx, this.sheet, ps[0], ps[1], x, y, this.face < 0, { flash: this.flashT > 0 || (this.tele > 0 && (this.tele >> 2) % 2 === 0) });
      if (this.drum && ps[0] !== 'hurt') Y.drum(ctx, x + this.face * 6, y - 21);
      if (this.part === 3) {   // sweat on his forehead and a stung knuckle
        const k = this.t % 64; if (k < 44) { const dy = Math.floor(k / 5); ctx.globalAlpha = 1 - k / 60; art.rect(ctx, '#9fe0ff', Math.round(x - this.face * 7), Math.round(y - 36 + dy), 2, 3); art.rect(ctx, '#ffffff', Math.round(x - this.face * 7), Math.round(y - 36 + dy), 1, 1); ctx.globalAlpha = 1; }
        art.rect(ctx, '#d8283a', Math.round(x + this.face * 6), Math.round(y - 19), 2, 2);
      }
      if (this.tele > 0) SW.text(ctx, '!', Math.round(x), Math.round(y - 46), '#ffe040', { align: 'center' });
      if (this.bub) Y.bubble(ctx, this, cam);
    }
  }
  function* drop(c, x, y, wait) { c.air = true; for (let i = 0; i < wait; i++) { c.forcePose = ['idle', 0]; yield; } stamp(G.zone, x, y, 18); c.tele = 24; for (let i = 0; i < 24; i++) { c.forcePose = ['charge', 0]; yield; } yield* leap(c, x, y, 30, 26); const hs = new Set(); SW.strike(G, { team: 'enemy', x: c.x - 16, y: y - 24, w: 32, h: 24, dmg: 9, kx: 2.4, hitSet: hs, srcX: c.x, src: c }); c.cool = 40; c.state = 'chase'; }

  T.KINDS.rookboss = {
    start(z, b) {
      const part = clamp(G.state.tale.rook || 1, 1, 3); Y.stage(z); Y.doors(true); z._film.y.crane.on = 0; z._film.lamp.on = 1;
      z.ents = z.ents.filter(e => !(e instanceof RookBoss || e instanceof RookCopy)); fx.clear();
      if (part === 1) { Y.place(1150, true); G.player.face = 1; } else { Y.place(1066); G.player.face = 1; }
      Y.check(1066); G.player.invuln = 40;
      const k = z.add(RookBoss.at(Y.X(part === 1 ? 1200 : 1172), TOP(), part)); k.face = -1; G.boss = k; T.run.st.boss = k; if (T.run.lostRook) { G.state.tale.rookLost = (G.state.tale.rookLost || 0) + 1; k.say('We like you! Don\'t break your face!', '我们喜欢你！你这张脸别打坏了！', 130); }
      if (part === 1) [1124, 1226].forEach(x => k.copy(Y.X(x), TOP())); k.lastCopy = k.t; SW.audio.music('boss'); G.banner = null;
    }
  };
  SW.rookFight = { RookBoss, RookCopy, HP };
})();
