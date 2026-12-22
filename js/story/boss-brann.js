'use strict';
// Shattered Worlds - BRANN, of the north (chapter 4, film episode 4), weighed in the snow. The camera keeps the film's frame.
//   { kind: 'brann' }
//   THE ROAR       darts go out in the air in front of him. A long roar locks the legs: hold S through it.
//   THE PAWS       left, right. S, or away.
//   THE BEAR       down on all fours and across the whole snow. Nothing stops it: jump it (K, K), or plant a Thunder Totem
//                  (S + U) in its way. It goes straight through the totem, and is hit four times doing it; then he is on one knee.
//   THE HUG        (from half his health) both arms up: get away, or be squeezed. J, J, J - or Overcharge (S + O).
//   the last       nothing hurts him any more. Both of them put a shoulder down: Breaker Rush (I) as he comes. Nobody wins.
// Losing starts again at the half reached (state.tale.brann); he tires a little after each loss.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input;
  if (!C || !X4 || !C.FilmBoss) return;
  const W = Y.W, GOLD = '#ffe27a', AMBER = '#ffb040', RED = '#ff5a4a', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, SX = X4.SX;
  const DEF = () => ({ name: W('BRANN', '布兰'), sub: '', sheet: D.heroes.brann.sheet, hp: 640, dmg: 8, speed: 0.95, xp: 90, creds: 0, boss: 'brann', idle: 30, w: 16, h: 32 });

  class Brann extends C.FilmBoss {
    static at(st, x, part) {
      const b = C.FilmBoss.make(Brann, 'tl_brann', DEF(), x, st.g, G.state.tale.brannLost); Object.assign(b, { stg: st, col: '#e8eef8', lo: SX + 84, hi: SX + 440, part: part || 1, _3: 1, bear: { a: 0, to: 0, run: 0, r: 0, raise: 0, reach: 0, roar: 0 }, open: 0 });
      if (b.part === 2) b.hp = Math.round(b.hpMax * 0.5); b.subs(); return b;
    }
    subs() { this.def.sub = this.last ? W('Two doors slamming', '两扇门撞在一起') : this.part === 2 ? W('How bears hug', '熊的拥抱') : W('Of the north', '北方人'); }
    floor() { return Math.round(this.hpMax * (this.part === 1 ? 0.5 : 0.08)); }
    reached() { if (this.part === 1 || !this.last) this.changing = 34; }
    onWin() { T.run.lostBrann = true; }
    // ---- the bear that is and is not there
    over2(c, x, y) {
      const b = this.bear, BB = SW.brannBear; if (b.a < 0.03 || !BB) return;
      BB.bear(c, Math.round(x - this.face * (b.reach ? 6 : 4)), Math.round(y), 44, this.face, { run: b.run, r: b.r, raise: b.raise, reach: b.reach, roar: b.roar, t: this.t, a: b.a });
    }
    under(c, x, y) { if (this.head > 0) { const BB = SW.brannBear; if (BB && BB.head) BB.head(c, Math.round(x - this.face * 4), Math.round(y - 46), 30, this.face, { roar: 1, t: this.t, a: 0.9 * Math.min(1, this.head / 8) }); } }
    calm() { Object.assign(this.bear, { to: 0, run: 0, r: 0, raise: 0, reach: 0, roar: 0 }); }
    update(g, z) {
      if (g.busy()) { super.update(g, z); return; } if (this.head > 0) this.head--; this.bear.a += (this.bear.to - this.bear.a) * 0.16; if (this.over) { super.update(g, z); return; }
      if (this.changing) { this.t++; this.vx = 0; this.calm(); this.held = 0; this.forcePose = ['hurt', 0]; if (--this.changing <= 0) { this.changing = 0; this.turn(g.player); } return; }
      super.update(g, z); if (this.over) return; if (this.open > 0) this.open--;
      if (!this.held && !this.open && !g.player.dead) this.put(z);
    }
    // a dart in front of him goes out
    put(z) { for (const s of z.shots) if (s.team === 'player' && !s.gone && Math.abs(s.x - this.x) < 46 && Math.abs(s.y - this.y + 22) < 40) { s.gone = true; this.head = 26; sfx('roar'); fx.spark(s.x, s.y, GOLD, 8, 1.4); fx.ring(this.x + this.face * 8, this.y - 30, '#ffffff', 6, 46, 16); if (this.t - (this.lastOut || -200) > 150) { this.lastOut = this.t; fx.text(s.x, s.y - 22, W('it goes out', '灭了'), '#e8eef8'); } } }
    turn(p) {
      this.gen = null; this.stun = 0; G.zone.shots.length = 0; const me = this; if (p.state === 'hurt') p.enter('idle');
      if (this.part === 1) { this.part = 2; G.state.tale.brann = 2; p.heal(Math.round(p.hpMax() * 0.35)); C.check(this.stg, clamp(p.x, SX + 100, SX + 420)); this.gen = (function* () { yield* me.back(p, 24, 1.8); yield* me.roar(p, 40); G.toast(W('Both arms up: keep away. Caught: J, J, J, or S + O.', '双臂举起：躲开。被抱住：连按 J，或 S + O。'), GOLD); yield* waitN(20); })(); }
      else { this.last = 1; this.invuln = 1e9; this.gen = (function* () { me.forcePose = ['kneel', 0]; yield* waitN(50); G.toast(W('One rush left in both of you. I, when he comes.', '两个人都只剩一冲。等他冲来，按 I。'), GOLD); })(); }
      this.subs();
    }
    // ---- what he does
    * roar(p, wind) {
      this.face2(p); this.vx = 0; this.tele = wind; this.forcePose = ['guard', 0]; if (!this.t1) { this.t1 = 1; fx.text(this.x, this.y - 58, W('S: brace', 'S：撑住'), GOLD); } yield* waitN(wind);
      this.forcePose = ['shout', 0]; this.head = 46; sfx('roar'); fx.shake(7, 34); for (let i = 0; i < 3; i++) fx.ring(this.x + this.face * 8, this.y - 30, '#ffffff', 6, 80 + i * 26, 26); G.zone.shots.length = 0;
      for (let i = 0; i < 26; i++) { if (i % 2 === 0) fx.spark(this.x + this.face * (20 + i * 7), this.y - 4 - (i % 5) * 9, '#ffffff', 2, 1.6); if (i === 4 && !p.dead && Math.abs(p.x - this.x) < 210 && p.iframes <= 0) { if (p.state === 'guard') { sfx('block'); p.vx = this.face * 1.6; fx.ring(p.x, p.y - 18, GOLD, 3, 20, 12); } else { this.locked = 58; fx.text(p.x, p.y - 46, W('legs locked', '腿动不了'), '#e8eef8'); } } this.lockTick(p); yield; }
      this.forcePose = null; if (this.locked > 0) { while (this.locked > 0 && Math.abs(p.x - this.x) > 30) { this.face2(p); this.vx = this.face * 1.5; this.forcePose = ['run', Math.floor(this.t / 6) % art.frames(this.sheet, 'run')]; this.lockTick(p); yield; } this.vx = 0; this.locked = 0; if (p.state === 'hurt') p.enter('idle'); yield* this.paws(p, 10); }
    }
    lockTick(p) { if (!(this.locked > 0)) return; if (p.dead || p.invuln > 8) { this.locked = 0; return; } this.locked--; if (p.onGround) { p.state = 'hurt'; p.st = 0; p.vx = 0; } }
    * paws(p, wind) { this.face2(p); yield* this.swing('a2', wind || 20, 40, 9, { heavy: true, kx: 2.2, step: 1.2 }); this.face2(p); yield* this.swing('a1', 13, 44, 11, { heavy: true, kx: 5, ky: -3.4, step: 1.8 }); }
    // on all fours, from one side of the snow to the other
    * charge(p) {
      const side = this.x > SX + 262 ? 1 : -1, edge = side > 0 ? this.hi : this.lo; for (let i = 0; i < 90 && Math.abs(this.x - edge) > 3; i++) { this.face = side; this.vx = side * 2.6; this.forcePose = ['run', Math.floor(this.t / 5) % art.frames(this.sheet, 'run')]; yield; }
      this.vx = 0; this.face = -side; if (G.state.energy < 60) G.state.energy = 60; if (p.cd) p.cd.su = 0; if (!this.t2 || this.part === 1 && this.runs < 2) { this.t2 = 1; fx.text(clamp(p.x, SX + 95, SX + 385), p.y - 46, W('S + U: a totem in his way', 'S + U：在它的路上立图腾'), GOLD); }
      this.runs = (this.runs || 0) + 1; this.tele = 62; Object.assign(this.bear, { to: 0.85, run: 0, r: 0.12, roar: 0.5, raise: 0, reach: 0 }); this.forcePose = ['dash', 0]; for (let i = 0; i < 62; i++) { if (i === 12) sfx('roar'); if (i % 14 === 0) fx.dust(this.x + side * 8, this.y, 2, side); this.bear.roar = i < 40 ? 0.6 : 0.2; yield; }
      const hs = new Set(), dir = -side, end = side > 0 ? this.lo : this.hi; let zaps = 0, zt = 0; this.bear.r = 0; sfx('heavy');
      for (let i = 0; i < 130; i++) {
        const sp = Math.min(this.part === 2 ? 5 : 4.4, 1.4 + i * 0.28); this.x += dir * sp; this.vx = 0; this.bear.run = (i % 18) / 18; this.forcePose = ['dash', 0]; if (i % 5 === 0) { fx.dust(this.x - dir * 14, this.y, 2, -dir); fx.shake(1, 3); }
        for (const e of G.zone.ents) if (e instanceof SW.Totem && !e.gone && !e._hit && Math.abs(e.x - this.x) < 26) { e._hit = 1; zaps = 4; zt = 0; e.life = Math.min(e.life, 70); }
        if (zaps > 0 && zt-- <= 0) { zaps--; zt = 5; this.shock(11); this.zapped = 1; }
        this.strike(34, 30, 16, hs, { kx: 6, ky: -4.6, heavy: true, unblockable: true }); if (this.changing) return;
        if ((this.x - end) * dir >= 0) break; yield;
      }
      while (zaps-- > 0) this.shock(11); this.x = clamp(this.x, this.lo, this.hi); fx.dust(this.x, this.y, 6, dir); fx.shake(3, 10); this.bear.to = 0; if (this.changing) return;
      if (this.zapped) { this.zapped = 0; this.open = 120; if (!this.t3) { this.t3 = 1; fx.text(this.x, this.y - 54, W('his beard is smoking', '胡子在冒烟'), GOLD); } for (let i = 0; i < 116; i++) { this.vx = 0; this.forcePose = ['kneel', 0]; if (i % 8 === 0) fx.spark(this.x + this.face * 5, this.y - 26, i % 16 ? '#c8ccd8' : GOLD, 2, 0.8); if (this.changing) return; yield; } }
      else { this.forcePose = ['run', 0]; yield* waitN(22); } this.forcePose = null; this.face2(p); this.calm();
    }
    shock(n) { sfx('zap'); fx.bolt(this.x - 8, this.y - 34, this.x + 10, this.y - 4, GOLD); fx.spark(this.x, this.y - 22, AMBER, 8, 2.4); this.flashT = 5; this.hp = Math.max(this.floor(), this.hp - n); fx.text(this.x, this.y - 50 - (this.t % 3) * 6, '-' + n, GOLD); if (this.hp <= this.floor() && !this.changing && !this.last) this.reached(); }
    // this is how bears hug
    * hug(p) {
      this.face2(p); this.tele = 34; Object.assign(this.bear, { to: 0.8, r: 1, raise: 1, roar: 0.8, reach: 0, run: 0 }); this.forcePose = ['armsup', 0]; sfx('roar'); yield* waitN(34); let got = false;
      for (let i = 0; i < 74; i++) { this.face2(p); this.vx = this.face * 1.9; this.forcePose = ['armsup', 0]; if (!p.dead && Math.abs(p.x - this.x) < 22 && p.y > this.y - 22 && p.iframes <= 0 && p.invuln <= 0) { got = true; break; } yield; } this.vx = 0;
      if (!got) { this.calm(); this.open = 60; this.forcePose = ['stagger', 0]; yield* waitN(46); this.forcePose = null; return; }
      Object.assign(this.bear, { raise: 0, r: 0.35, reach: 1, roar: 0.2 }); this.held = 1; let pull = 0; const side = this.face; sfx('block'); p.enter('hurt'); G.state.energy = Math.max(G.state.energy, 100); fx.text(clamp(p.x, SX + 95, SX + 385), p.y - 58, W('J, J, J - or S + O: OVERCHARGE', '连按 J，或 S + O：过载'), GOLD);
      for (let i = 0; i < 168; i++) {
        if (p.dead) break; p.x = this.x + side * 13; p.y = this.y - 4; p.vx = p.vy = 0; p.state = 'hurt'; p.st = 0; p.iframes = 4; X4.pose(p, 'hurt'); this.forcePose = ['reach', 0];
        if (I.hit('attack')) { I.consume('attack'); pull++; fx.spark(p.x, p.y - 18, GOLD, 4, 1.6); sfx('blip', 500 + pull * 40); }
        if (I.held('down') && I.hit('awaken')) { I.consume('awaken'); pull = 99; G.state.energy = Math.max(0, G.state.energy - 100); }
        if (pull >= 11) break;
        if (i % 52 === 48) { sfx('heavy'); fx.shake(4, 12); G.state.hp = Math.max(0, G.state.hp - 10); fx.text(p.x, p.y - 42, '-10', '#ff5a5a'); this.bear.roar = 0.9; if (G.state.hp <= 0) p.die(); } else if (i % 52 === 20) this.bear.roar = 0.2; yield;
      }
      this.held = 0; this.calm(); if (p.dead) return; p.y = this.y; p.enter('idle');
      // everything at once: his arms jerk open
      if (pull >= 11) { sfx('awaken'); sfx('zap'); G.hitstop = 5; fx.flash('#fff6c8', 6); fx.shake(6, 18); fx.ring(this.x + side * 8, this.y - 18, GOLD, 6, 74, 22); for (let i = 0; i < 5; i++) fx.bolt(p.x, p.y - 18, p.x + Math.cos(i * 1.3) * 50, p.y - 18 - Math.abs(Math.sin(i * 1.3)) * 50, GOLD); if (pull >= 99) p.modeT = Math.max(p.modeT || 0, 600); p.invuln = 40; p.vx = side * 3; this.x = clamp(this.x - side * 12, this.lo, this.hi); this.shock(pull >= 99 ? 40 : 26); if (this.changing) return; this.open = 100; for (let i = 0; i < 84; i++) { this.vx = 0; this.forcePose = i < 26 ? ['hurt', 0] : ['stagger', 0]; if (this.changing) return; yield; } }
      else { p.invuln = 50; p.enter('hurt'); p.vx = side * 5; p.vy = -4; sfx('land'); yield* waitN(24); } this.forcePose = null;
    }
    // a shoulder down, from three paces
    * meet(p) {
      const st = this.stg; G.state.energy = Math.max(G.state.energy, 100); if (p.cd) p.cd.i = 0; const side = p.x < SX + 262 ? 1 : -1, x1 = clamp(p.x + side * 150, this.lo, this.hi); this.calm();
      for (let i = 0; i < 120 && Math.abs(this.x - x1) > 3; i++) { this.vx = 0; const d = Math.sign(x1 - this.x); this.x += d * 2; this.face = d; this.forcePose = ['walk', Math.floor(this.t / 7) % C.frames(this.sheet, 'walk')]; yield; }
      this.face2(p); this.tele = 50; this.forcePose = ['dash', 0]; for (let i = 0; i < 50; i++) { if (i % 16 === 0) { fx.dust(this.x - this.face * 6, this.y, 3, -this.face); sfx('swing'); } if (i === 30) fx.text(p.x, p.y - 48, W('I: BREAKER RUSH', 'I：破阵冲'), GOLD); yield; }
      const dir = this.face; let hit = false; sfx('dash');
      for (let i = 0; i < 70; i++) {
        this.x += dir * 3.4; this.forcePose = ['dash', 0]; if (i % 4 === 0) fx.dust(this.x - dir * 8, this.y, 1, -dir); const d = Math.abs(p.x - this.x);
        if (p.state === 'rush' && d < 34 && p.y > this.y - 24) { this.clash(p); while (true) yield; }
        if (!hit && d < 16 && p.iframes <= 0 && p.invuln <= 0 && p.y > this.y - 24) { hit = true; this.strike(26, 32, 9, new Set(), { kx: 6, ky: -4, heavy: true, unblockable: true }); if (G.state.hp < 12 && !p.dead) G.state.hp = 12; break; }
        if (this.x <= this.lo || this.x >= this.hi) break; yield;
      }
      this.x = clamp(this.x, this.lo, this.hi); this.forcePose = ['stagger', 0]; yield* waitN(50); this.forcePose = null;
    }
    clash(p) {
      const me = this, mid = (p.x + this.x) / 2, side = Math.sign(this.x - p.x) || 1; this.hp = Math.round(this.hpMax * 0.04); sfx('explode'); sfx('heavy'); G.hitstop = 10; fx.flash('#ffffff', 26); fx.shake(9, 30); for (let i = 0; i < 4; i++) fx.ring(mid, p.y - 24, i % 2 ? GOLD : RED, 4, 40 + i * 18, 20 + i * 5); fx.spark(mid, p.y - 24, '#ffffff', 18, 4); p.enter('idle'); p.vx = 0; G.state.hp = Math.max(G.state.hp, 20); let n = 0;
      this.overTick = () => { n++; p.x = mid - side * 11; me.x = mid + side * 11; p.vx = 0; p.vy = 0; p.face = side; me.face = -side; p.invuln = 30; p.state = 'idle'; X4.pose(p, 'a3', 1); me.forcePose = ['a3', 1]; if (n % 9 === 0 && n < 36) fx.ring(mid, p.y - 24, n % 2 ? GOLD : RED, 4, 40, 16); };
      this.leave(54, () => { G.addXP(90); delete G.state.tale.brann; delete G.state.tale.brannLost; T.run.lostBrann = false; fx.flash('#ffffff', 10); });
    }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.calm(); this.face2(p); const d = Math.abs(p.x - this.x), r = Math.random(), two = this.part === 2;
        if (this.last) { yield* waitN(16); yield* this.meet(p); continue; }
        this.turnN = (this.turnN || 0) + 1;
        if (this.turnN === 1) yield* this.roar(p, 44); else if (this.turnN % (two ? 4 : 3) === 2) yield* this.charge(p);
        else if (two && this.turnN % 4 === 0) yield* this.hug(p);
        else if (d > 120 || r < 0.22) yield* this.roar(p, two ? 34 : 42);
        else { yield* this.near(p, 40, 90); yield* this.paws(p, two ? 16 : 22); if (two && Math.random() < 0.5) yield* this.paws(p, 14); }
        this.forcePose = null; this.face2(p); yield* waitN(two ? 26 : 34);
      }
    }
  }

  T.KINDS.brann = {
    start(z) {
      const st = C.stage(z, 'snow'), s = T.run.st, part = clamp(G.state.tale.brann || 1, 1, 2); X3.clear(z); G.player.invuln = 40;
      if (T.run.lostBrann) { T.run.lostBrann = false; G.state.tale.brannLost = (G.state.tale.brannLost || 0) + 1; }
      C.place(st, SX + 200, 1); C.check(st, SX + 200); C.full(); const rk = X4.behind(st, X4.stand(st, 'rook', SX + 44, {})); X4.behind(st, X4.stand(st, 'fenn', SX + 18, {}));
      const v = z.add(Brann.at(st, SX + 320, part)); v.face = -1; G.boss = v; s.boss = v; SW.audio.music('boss'); st.S.addDraw((c, cx, cy, t) => { if (rk.gone) return; const x = Math.round(rk.x + 9 - cx), y = Math.round(rk.y - 14 - cy); art.rect(c, '#2a0a0a', x - 3, y - 4, 7, 8); art.rect(c, '#c8302a', x - 2, y - 3, 5, 6); art.rect(c, '#e85a4a', x - 2, y - 3, 5, 1);
        if (!v.gone) { const k = ((t + 23) % 100) / 60; if (k <= 1) { c.globalAlpha = 0.6 * (1 - k); window.MV.ep4.disc(c, '#eef3fa', Math.round(v.x + v.face * (7 + k * 12) - cx), Math.round(v.y - 33 - k * 5 - cy), 1 + Math.round(k * 3)); c.globalAlpha = 1; } } }, 0.5);
      v.gen = (function* () { v.forcePose = ['guard', 0]; yield* waitN(40); })();
      G.toast(W('Paws: S. The bear: jump it, or a Thunder Totem (S + U) in its way.', '熊掌：按 S。熊冲来：跳过去，或在它路上立雷图腾（S + U）。'), GOLD);
    }
  };
  SW.brannFight = { Brann };
})();
