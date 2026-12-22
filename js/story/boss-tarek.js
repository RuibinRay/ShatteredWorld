'use strict';
// Shattered Worlds - TAREK, of the chain (chapter 3, film episode 3), on the rust flats of the film's duel.
//   { kind: 'tarek' }
//   THE CHAIN      thrown high: hold S toward it and it stops in Kael's palm (Magnet Grip); then J sends the storm down it.
//                  thrown low, for the ankle: jump it, or be dragged in to the sickle and the knee (J, J, J: tear loose).
//   THE WHEEL      the iron whirls round him: fists do not get through, but iron loves lightning: a dart (U) or a Breaker
//                  Rush (S + U) lights the whole chain, and him.
//   half his health down: both throws one after the other, quicker, and the wheel walks.
//   the last throw: nothing hurts him any more; the chain has to be caught. Then the sky comes down on it.
// Losing starts again at the half reached (state.tale.tarek); he tires a little after each loss.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input;
  if (!C || !X3 || !C.FilmBoss) return;
  const W = Y.W, GOLD = '#ffe27a', AMBER = '#ffb040', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait;
  const DEF = () => ({ name: W('TAREK', '塔里克'), sub: '', sheet: D.heroes.tarek.sheet, hp: 620, dmg: 8, speed: 1.05, xp: 90, creds: 0, boss: 'tarek', idle: 30, w: 12, h: 30 });

  class Tarek extends C.FilmBoss {
    static at(st, x, part) {
      const b = C.FilmBoss.make(Tarek, 'tl_tarek', DEF(), st.X(x), st.g, G.state.tale.tarekLost); Object.assign(b, { stg: st, col: '#e8a060', lo: st.X(724), hi: st.X(1156), part: part || 1, m: 'hand', cx: 0, cy: 0, lit: 0, an: 0, rad: 0 });
      if (b.part === 2) b.hp = Math.round(b.hpMax * 0.5); b.subs(); return b;
    }
    subs() { this.def.sub = this.last ? W('Everybody comes to me', '谁都会到我这儿来') : this.part === 2 ? W('Both ends of it', '链子的两头') : W('Of the chain', '链子的塔里克'); }
    floor() { return Math.round(this.hpMax * (this.part === 1 ? 0.5 : 0.08)); }
    reached() { if (this.part === 1 || !this.last) this.changing = 34; }
    onWin() { T.run.lostTarek = true; }
    // ---- the chain, drawn from his hand to its weight
    hand() { return [this.x + this.face * 8, this.y - 22]; }
    over2(c, x, y) {
      const hx = x + this.face * 8, hy = y - 22;
      if (this.m === 'wheel') {
        const r = this.rad, ex = x + Math.cos(this.an) * r, ey = y - 24 + Math.sin(this.an) * r * 0.62; X3.links(c, hx, hy, ex, ey, { taut: 1, lit: this.lit });
        for (let k = 1; k < 14; k++) { const a = this.an - k * 0.2; c.globalAlpha = 0.55 - k * 0.036; art.rect(c, this.lit ? GOLD : '#c8c8d0', Math.round(x + Math.cos(a) * r), Math.round(y - 24 + Math.sin(a) * r * 0.62), 3, 2); } c.globalAlpha = 1;
      } else if (this.m === 'hand') X3.links(c, hx, hy, hx + this.face * 3 + Math.sin(this.t * 0.1) * 3, y - 7);
      else if (this.m === 'spin') { const a = this.t * 0.55, yy = this.low ? y - 9 : y - 36; X3.links(c, hx, hy, hx + this.face * 6 + Math.cos(a) * 14, yy + Math.sin(a) * 6); }
      else X3.links(c, hx, hy, x + this.cx - this.x, y + this.cy - this.y, { taut: this.m === 'taut' || this.m === 'lit', lit: this.lit });
    }
    update(g, z) {
      if (this.over) { super.update(g, z); return; }
      if (g.busy()) return;
      if (this.changing) { this.t++; this.vx = 0; this.lit = 0; this.m = 'hand'; this.forcePose = ['hurt', 0]; if (--this.changing <= 0) { this.changing = 0; this.turn(g.player); } return; }
      super.update(g, z); if (this.over) return;
      if (this.m === 'wheel') this.iron(z);
      if (this.push) { const p = g.player, q = this.push, room = q.d > 0 ? this.hi - p.x : p.x - this.lo; if (room > 4) p.x += q.d * 4.4; else this.x = clamp(this.x - q.d * 4.4, this.lo, this.hi); p.vx = 0; if (--q.n <= 0) this.push = null; }
      if (this.last && !this.push && (this.m === 'hand' || this.m === 'spin') && Math.abs(g.player.x - this.x) < 34 && g.player.y > this.y - 40) { this.shove(g.player); fx.text(this.x, this.y - 50, W('CATCH IT', '接住链子'), GOLD); }
      if (this.last && this.m === 'spin' && !g.player.dead && this.t % 24 === 0) fx.text(g.player.x, g.player.y - 46, W('HOLD S', '按住 S'), GOLD);
    }
    // the next part of the fight
    turn(p) {
      this.gen = null; this.stun = 0; G.zone.shots.length = 0; const me = this;
      if (p.state === 'hurt' && this.dragging) p.enter('idle'); this.dragging = 0;
      if (this.part === 1) { this.part = 2; G.state.tale.tarek = 2; p.heal(Math.round(p.hpMax() * 0.35)); C.check(this.stg, clamp(p.x - this.stg.off, 760, 1120)); this.gen = (function* () { yield* me.back(p, 26, 2); me.say('Let\'s see if you keep them.', '看你留不留得住。', 100); me.forcePose = ['cross', 0]; yield* waitN(50); })(); }
      else { this.last = 1; this.invuln = 1e9; this.gen = (function* () { yield* me.back(p, 20, 2.2); me.say('Everybody comes to me.', '谁都会到我这儿来。', 110); me.forcePose = ['cross', 0]; G.toast(W('Hold S: catch the chain. Then J.', '按住 S：接住链子，再按 J。'), GOLD); yield* waitN(50); })(); }
      this.subs();
    }
    // fists on the wheel: nothing. The storm: everything
    parry(atk) {
      if (this.last) return true;
      if (this.m !== 'wheel') return false; if (atk.energy) { this.light(26); return true; }
      fx.spark(this.x + (G.player.x > this.x ? 22 : -22), this.y - 24, '#d8dce4', 8, 2.4); if (this.t - (this.lastParry || 0) > 80) { this.lastParry = this.t; fx.text(this.x, this.y - 58, W('IRON', '铁'), '#d8dce4'); } return true;
    }
    // too close to catch anything: he is put back to the chain's length
    shove(p) { if (p.dead || this.held || this.over) return; const d = p.x >= this.x ? 1 : -1; p.enter('idle'); p.vx = 0; this.push = { d, n: 16 }; p.invuln = Math.max(p.invuln, 16); fx.dust(p.x, p.y, 3, d); sfx('block'); }
    iron(z) { if (this.lit) return; for (const s of z.shots) if (s.team === 'player' && !s.gone && Math.abs(s.x - this.x) < this.rad + 8 && Math.abs(s.y - this.y + 24) < 34) { s.gone = true; sfx('block'); this.light(26); return; } }
    // the storm runs down the chain into him
    light(dmg) {
      const me = this; this.lit = 1; this.dragging = 0; sfx('zap'); sfx('perfect'); fx.shake(5, 16); fx.flash('#ffffff', 5); fx.ring(this.x, this.y - 22, GOLD, 4, 40, 16); fx.text(this.x, this.y - 54, '-' + dmg, GOLD); this.flashT = 8;
      this.gen = (function* () { for (let i = 0; i < 96; i++) { me.vx = 0; me.forcePose = i < 26 ? ['hurt', 0] : ['kneel', 0]; if (i < 34 && i % 5 === 0) { fx.bolt(me.x - 14, me.y - 40, me.x + 12, me.y - 4, AMBER); fx.spark(me.x, me.y - 24, GOLD, 5, 2.2); } if (i === 30) { me.lit = 0; me.m = 'hand'; } yield; } me.m = 'hand'; me.lit = 0; })();
      this.hp = Math.max(this.floor(), this.hp - dmg); if (this.hp <= this.floor() && !this.last) this.reached();
      if (!this.told) { this.told = 1; this.say('... Iron.', '……铁。', 70); }
    }
    // ---- what he does
    * whirl(p, low, wind) { this.face2(p); this.vx = 0; this.low = low; this.m = 'spin'; this.tele = wind; for (let i = 0; i < wind; i++) { this.forcePose = ['a4', 0]; if (i % 9 === 0) sfx('swing'); if (i < wind - 10) this.face2(p); yield; } }
    // thrown high: a hand that is open (S, toward him) stops it
    * high(p, wind) {
      yield* this.whirl(p, false, wind); this.forcePose = ['a4', 1]; this.m = 'fly'; sfx('swing'); const hs = new Set(), x0 = this.x + this.face * 10;
      for (let i = 1; i <= 12; i++) {
        this.cx = x0 + this.face * 186 * Math.sin(i / 12 * Math.PI / 2); this.cy = this.y - 25; const lo = Math.min(x0, this.cx), hi = Math.max(x0, this.cx), hit = p.x + 8 > lo && p.x - 8 < hi && p.y > this.y - 14 && !p.dead;
        if (hit && !hs.size) { if (p.state === 'guard' && ((this.x - p.x) * p.face > 0 || Math.abs(this.x - p.x) < 16)) { yield* this.gripped(p); return; } SW.strike(G, { team: 'enemy', x: lo, y: this.y - 32, w: hi - lo, h: 14, dmg: 9, kx: 3, hitSet: hs, srcX: this.x, src: this }); }
        yield;
      }
      for (let i = 0; i < 12; i++) { const h = this.hand(); this.cx += (h[0] - this.cx) * 0.25; this.cy += (this.y - 10 - this.cy) * 0.2; this.forcePose = ['a4', 2]; yield; } this.m = 'hand';
    }
    // Magnet Grip
    * gripped(p) {
      this.m = 'taut'; sfx('perfect'); G.hitstop = 8; fx.ring(p.x + p.face * 9, p.y - 22, GOLD, 2, 18, 12); fx.shake(3, 10); this.forcePose = ['stagger', 0]; this.held = 1; fx.text(p.x, p.y - 48, W('MAGNET GRIP', '磁力之握'), GOLD); if (!this.oh) { this.oh = 1; this.say('Oh.', '哦。', 60); }
      for (let i = 0; i < 110; i++) {
        if (p.dead || p.state === 'hurt') break;
        this.cx = p.x + p.face * 9; this.cy = p.y - 22; const hit = i > 3 && (I.hit('attack') || p.state === 'attack' || I.held('attack')); p.vx = 0; p.invuln = Math.max(p.invuln, 6); p.face = this.x >= p.x ? 1 : -1; if (p.state !== 'guard') p.enter('guard');
        if (i % 7 === 0) fx.spark(this.cx, this.cy, GOLD, 3, 1.4); if (i % 26 === 8) fx.text(p.x, p.y - 48, W('J: light it', 'J：点亮它'), GOLD);
        if (hit) { I.consume('attack'); this.lit = 0.02; for (let k = 1; k <= 8; k++) { this.lit = 1; this.cx = p.x + p.face * 9; this.cy = p.y - 22; p.vx = 0; p.enter('guard'); const u = k / 8; fx.spark(this.cx + (this.x - this.cx) * u, this.cy, '#fff6c8', 4, 1.6); if (k === 3) sfx('zap'); yield; } p.enter('idle'); this.held = 0; if (this.last) { this.sky(p); while (true) yield; } fx.bolt(this.cx, this.cy, this.x, this.y - 22, GOLD); this.light(44); while (true) yield; }
        yield;
      }
      this.held = 0; this.m = 'hand'; if (p.state === 'guard') p.vx = -p.face * 2;
    }
    // thrown low, round the ankle: off the ground, or along the ground
    * hook(p, wind) {
      yield* this.whirl(p, true, wind); this.forcePose = ['a2', 1]; this.m = 'fly'; sfx('swing'); const x0 = this.x + this.face * 10; let got = false;
      for (let i = 1; i <= 13; i++) { this.cx = x0 + this.face * 176 * Math.sin(i / 13 * Math.PI / 2); this.cy = this.y - 4; const lo = Math.min(x0, this.cx), hi = Math.max(x0, this.cx); if (!p.dead && p.x + 6 > lo && p.x - 6 < hi && p.y > this.y - 10 && p.iframes <= 0 && p.invuln <= 0 && p.state !== 'dash') { got = true; break; } if (i % 3 === 0) fx.dust(this.cx, this.y, 1, this.face); yield; }
      if (!got) { for (let i = 0; i < 12; i++) { const h = this.hand(); this.cx += (h[0] - this.cx) * 0.25; this.forcePose = ['a2', 2]; yield; } this.m = 'hand'; return; }
      // dragged over the sand
      sfx('hit'); this.dragging = 1; let pull = 0; p.enter('hurt'); p.vx = p.vy = 0; fx.text(p.x, p.y - 44, W('J, J, J: tear loose', '连按 J：挣脱'), GOLD); this.forcePose = ['a2', 1];
      for (let i = 0; i < 90; i++) {
        if (p.dead) { this.dragging = 0; this.m = 'hand'; return; }
        if (I.hit('attack') || I.hit('jump')) { pull++; I.consume('attack'); I.consume('jump'); fx.spark(p.x, p.y - 4, GOLD, 4, 1.6); sfx('block'); }
        if (pull >= 7) { this.dragging = 0; p.enter('idle'); p.invuln = 40; p.vx = -this.face * -2; sfx('zap'); fx.ring(p.x, p.y - 8, GOLD, 3, 22, 12); this.m = 'hand'; this.stun = 40; return; }
        const d = this.x - p.x; p.st = 0; p.state = 'hurt'; p.vy = 0; p.vx = 0; if (Math.abs(d) < 26) break; p.x += Math.sign(d) * (this.part === 2 ? 2.1 : 1.7); this.cx = p.x; this.cy = p.y - 4; if (i % 4 === 0) fx.dust(p.x, p.y, 2, Math.sign(d)); yield;
      }
      // the sickle by the collar, and a knee
      this.m = 'hand'; this.forcePose = ['a3', 1]; sfx('swing'); fx.slash(this.x + this.face * 10, this.y - 22, this.face, 1, this.col, 22); for (let i = 0; i < 12; i++) { p.state = 'hurt'; p.st = 0; p.vx = 0; yield; }
      this.dragging = 0; this.forcePose = ['launcher', 1]; sfx('heavy'); this.strike(40, 40, 13, new Set(), { kx: 3.4, ky: -6, heavy: true, unblockable: true }); yield* waitN(26); this.forcePose = null;
    }
    // the wheel of iron, as tall as a man
    * wheel(p, n) {
      this.face2(p); this.vx = 0; this.m = 'wheel'; this.rad = 8; this.an = 0; this.lit = 0; this.tele = 24; if (!this.hinted) { this.hinted = 1; G.toast(W('Iron loves lightning: a dart (U)', '铁最爱雷：掷出雷镖（U）'), GOLD); }
      let hs = new Set();
      for (let i = 0; i < n; i++) {
        this.an += 0.34; this.rad = Math.min(38, this.rad + 1.2); if (i % 11 === 0) sfx('swing'); this.forcePose = ['armsup', 0]; this.face2(p); if (i > 24) this.vx = this.face * (this.part === 2 ? 1.15 : 0.62); if (Math.abs(p.x - this.x) < 20) this.vx = 0;
        if (i > 20) { if (i % 34 === 0) hs = new Set(); SW.strike(G, { team: 'enemy', x: this.x - this.rad, y: this.y - 46, w: this.rad * 2, h: 44, dmg: 7, kx: 4.6, ky: -2.6, hitSet: hs, srcX: this.x, src: this }); }
        yield;
      }
      this.vx = 0; this.m = 'hand'; yield* waitN(14);
    }
    * plan(z, p) {
      for (; ;) {
        const d = Math.abs(p.x - this.x), r = Math.random(), two = this.part === 2; this.vx = 0; this.m = 'hand'; this.forcePose = null;
        if (this.last) { if (d < 60) yield* this.back(p, 24, 2.2); else if (d > 170) yield* this.near(p, 150, 90); yield* this.high(p, 46); yield* waitN(40); continue; }
        if (d > 176) yield* this.near(p, 150, 80);
        else if (d > 56) { if (r < 0.4) { yield* this.high(p, two ? 30 : 38); if (two) { yield* waitN(6); yield* this.hook(p, 24); } } else if (r < 0.74) { yield* this.hook(p, two ? 28 : 36); if (two && Math.random() < 0.6) { yield* waitN(6); yield* this.high(p, 26); } } else yield* this.wheel(p, two ? 150 : 120); }
        else if (r < 0.5) { yield* this.swing('a3', 18, 34, 8); if (Math.random() < (two ? 0.8 : 0.45)) yield* this.swing('launcher', 14, 32, 10, { kx: 4, ky: -4, heavy: true }); }
        else if (r < 0.74) yield* this.wheel(p, two ? 130 : 100);
        else { yield* this.back(p, 30, 2); yield* this.high(p, two ? 28 : 36); }
        this.forcePose = null; this.face2(p); yield* waitN(two ? 24 : 32);
      }
    }
    // end to end: and the sky comes down on it (the film's own: his face across the picture, then the eye in the clouds)
    sky(p) {
      const st = this.stg, me = this, KS = SW.kaelStorm, im = window.MV.img('/assets/source/ult_kael.png'), side = p.face, far = clamp(p.x + side * 78, this.lo, this.hi), px0 = p.x, bx0 = this.x, px1 = Math.abs(far - p.x) < 70 ? far - side * 78 : p.x; let n = 0;
      this.m = 'lit'; this.lit = 1; this.invuln = 1e9; this.hp = Math.round(this.hpMax * 0.04); sfx('awaken'); p.vx = 0;
      const top = { tl: true, x: 0, y: 0, front: true, _3: 1, update() { }, draw(c, cam) {
        const bx = Math.round(me.x - cam.x), by = Math.round(me.y - cam.y);
        if (n > 40) { const q = clamp((n - 40) / 18, 0, 1), a = clamp((128 - n) / 16, 0, 1); art.rect(c, 'rgba(20,10,30,' + (0.45 * q * a).toFixed(2) + ')', 0, 0, SW.W, SW.H); if (KS && KS.eye) KS.eye(c, bx, by - 150, 130, { open: q, t: n, a, glare: n > 62 && n < 84 }); if (KS && KS.bolt && n > 62 && n < 84) KS.bolt(c, bx, by - 128, bx, by, n >> 1, n < 68 ? 7 : 5); }
        if (n < 46 && im.complete && im.naturalWidth) { const k = Math.min(1, n / 6, (46 - n) / 6), h = Math.round(96 * k), y = 118 - (h >> 1); if (h > 2) { art.rect(c, '#0a0614', 0, y - 3, SW.W, h + 6); art.rect(c, '#ffb040', 0, y - 2, SW.W, 1); art.rect(c, '#ffb040', 0, y + h + 1, SW.W, 1); const sw = im.naturalWidth, sh = sw * h / SW.W; c.drawImage(im, 0, im.naturalHeight * 0.42 - sh / 2 + n * 0.6, sw, sh, 0, y, SW.W, h); if (k === 1) SW.text(c, W('SKYFALL', '天坠'), 24, y + h - 26, '#ffffff', { scale: 2, raw: true }); } }
      } };
      G.zone.add(top);
      this.overTick = () => {
        n++; const q = clamp(n / 30, 0, 1); me.x = bx0 + (far - bx0) * q; p.x = px0 + (px1 - px0) * q; p.vx = 0; p.invuln = 30; if (p.onGround) p.enter('guard'); p.face = side; me.face = -side; me.cx = p.x + side * 9; me.cy = p.y - 22; me.forcePose = n < 62 ? ['stagger', 0] : n < 90 ? ['hurt', 0] : ['kneel', 0];
        if (n < 60 && n % 5 === 0) fx.spark(me.cx, me.cy, GOLD, 5, 2);
        if (n === 46) sfx('charge'); if (n === 62) { fx.flash('#ffffff', 8); fx.shake(10, 34); sfx('explode'); sfx('zap'); fx.ring(me.x, me.y - 14, GOLD, 6, 74, 22); fx.spark(me.x, me.y - 24, '#ffffff', 16, 4); } if (n === 72) { sfx('explode'); fx.ring(me.x, me.y - 6, AMBER, 6, 100, 26); }
        if (n === 88) { me.m = 'none'; me.lit = 0; }
      };
      this.leave(142, () => { top.gone = true; G.addXP(90); delete G.state.tale.tarek; delete G.state.tale.tarekLost; T.run.lostTarek = false; });
    }
  }
  const _o2 = Tarek.prototype.over2; Tarek.prototype.over2 = function (c, x, y) { if (this.m === 'none') return; return _o2.apply(this, arguments); };

  T.KINDS.tarek = {
    start(z) {
      const st = C.stage(z, 'flats'), part = clamp(G.state.tale.tarek || 1, 1, 2); X3.clear(z); G.player.invuln = 40;
      if (T.run.lostTarek) { T.run.lostTarek = false; G.state.tale.tarekLost = (G.state.tale.tarekLost || 0) + 1; C.full(); }
      C.place(st, 880, 1); C.check(st, 880); C.full(); const v = z.add(Tarek.at(st, 990, part)); v.face = -1; G.boss = v; T.run.st.boss = v; SW.audio.music('boss');
      v.gen = (function* () { v.forcePose = ['cross', 0]; yield* waitN(44); })();
      G.toast(W('The chain. High: hold S, catch it, then J. Low: jump.', '链子。高的：按住 S 接住，再按 J。低的：跳。'), GOLD);
    }
  };
  SW.tarekFight = { Tarek };
})();
