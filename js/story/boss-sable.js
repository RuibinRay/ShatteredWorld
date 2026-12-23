'use strict';
// Shattered Worlds - SABLE of the Lantern Cell (chapter 6, film episode 6): "Where's your thunder from? Show me."
//   { kind: 'sable' }    part 1, DEEPLINE'S THUNDER
//     Spark Kunai   a knife; it sticks where it lands and goes off again a moment later (get away from it). Each one
//                   that touches him leaves a charge. The fifth sets them all off at once. They fade if he is left
//                   alone, and his own Thunder Totem drinks them if he stands by it.
//     Flash Step    she goes through where he is standing, and cuts on the way (S, or jump). Then she is open.
//     She is quick  three blows land, then she is somewhere else; a dart from far off she just steps round.
//     Storm Hum     the room leans toward her hand (she does not move, and can be hit): Thunder Pierce, the length of
//                   the floor (jump it). If it misses she is on one knee for a long moment.
//     At half: all of hers in one hand, and he is on his back, looking at the lanterns.
//   { kind: 'sable2' }   part 2, THUNDERHEAD: he has let the storm in (Tempest Form, O; learned between the parts)
//     her bolts come down out of the beams (marked on the floor first). A lantern chain holds him if he grabs it (jump,
//     hold W under a lantern). Fists will not finish it: the storm builds while he fights in Tempest Form, and then
//     Skyfall (W + I) falls on everything: there is nowhere in the room for a Flash Step to go. Every lantern goes out.
// Losing starts the part again; she tires a little after each loss (state.tale.sableLost).
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input, MV = window.MV;
  if (!C || !X4 || !X6 || !C.FilmBoss) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', VIO = '#c08aff', VHI = '#ecd8ff', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, LN = MV.ep6.LN, CHAIN = X6.CHAIN;
  const totem = z => SW.Totem && z.ents.find(e => e instanceof SW.Totem && !e.gone);

  class Sable extends C.FilmBoss {
    static at(st, x, part) {
      const b = C.FilmBoss.make(Sable, 'tl_sable', { name: W('SABLE', '萨布尔'), sub: '', sheet: D.heroes.sable.sheet, hp: 600, dmg: 7, speed: 2.1, xp: 120, creds: 0, boss: 'sable', idle: 24, w: 14, h: 32 }, x, st.g, G.state.tale.sableLost);
      Object.assign(b, { stg: st, col: VIO, lo: st.X(146), hi: st.X(684), part: part || 1, _3: 1, open: 0, took: 0, knives: [], bolts: [], nn: 0, slipT: 0, hum: 0 });
      if (b.part === 2) b.hp = Math.round(b.hpMax * 0.5); b.def.sub = b.part === 2 ? W('Thunderhead', '雷暴云') : W('Deepline\'s thunder', '深线的雷'); return b;
    }
    floor() { return Math.round(this.hpMax * (this.part === 1 ? 0.5 : this.sky ? 0.05 : 0.2)); }
    reached() { if (this.part === 1) this.changing = 24; else if (this.sky) this.end(); else if (!this.told) { this.told = 1; fx.text(this.x, this.y - 56, W('fists will not finish it', '拳头放不倒她'), VIO); } }
    onWin() { T.run.lostSable = true; }
    // three blows land, then she is somewhere else; what comes from far off she steps round
    takeHit(atk, g) {
      if (this.over || this.changing || this.invuln > 0) return 'none'; const p = g.player;
      if (p.state === 'ult') { this.sky = 1; this.open = 30; return super.takeHit(Object.assign({}, atk, { dmg: Math.max(atk.dmg, Math.ceil(this.hpMax * 0.09)) }), g); }
      if (!(this.open > 0) && !(this.hum > 0)) { const close = Math.abs(p.x - this.x) < 58 && /attack|airatk|rush/.test(p.state); if (!close || this.took >= (this.part === 2 ? 2 : 3)) { this.slip(p, !close); return 'none'; } this.took++; }
      return super.takeHit(atk, g);
    }
    // she is somewhere else: the far side of him, where there is room (and not beside his totem)
    blink(p) {
      const t = totem(G.zone), room = x => Math.min(x - this.lo, this.hi - x) + (t && Math.abs(x - t.x) < 84 ? -200 : 0);
      const a = clamp(p.x - 132, this.lo, this.hi), b = clamp(p.x + 132, this.lo, this.hi), to = Math.abs(a - p.x) < 70 ? b : Math.abs(b - p.x) < 70 ? a : room(a) > room(b) ? a : b;
      for (let i = 0; i < 5; i++) fx.ghost(this.sheet, 'dash', 0, this.x + (to - this.x) * i / 5, this.y, to < this.x); fx.spark(this.x, this.y - 20, VIO, 6, 1.6); sfx('tele'); this.x = to; this.face2(p);
    }
    slip(p, far) {
      if (this.slipT > 0) return; this.blink(p); this.slipT = 16; this.took = 0; this.hum = 0; this.line = null; this.gen = this.after(p);
      if (far && !this.t1) { this.t1 = 1; this.say('You\'re loud. I hear you first.', '你太响了。我先听见你。', 100); }
    }
    * away(p) { this.blink(p); for (let i = 0; i < 6; i++) { this.vx = 0; this.forcePose = ['guard', 0]; yield; } }
    * after(p) { for (let i = 0; i < 8; i++) { this.vx = 0; this.forcePose = ['guard', 0]; yield; } yield* this.move(p); }
    end() {
      const me = this, st = this.stg, p = G.player, s = T.run.st; this.over = true; this.hittable = false; this.knives.length = 0; this.bolts.length = 0; this.hum = 0; this.line = null; this.tele = 0; s.hang = null; st.h.out = 4; s.marks = 0; let n = 0;
      this.overTick = () => { n++; me.flashT = 0; me.vx = 0; me.forcePose = ['kneel', 0]; if (n > 40) st.h.dark = Math.min(0.66, (n - 40) / 70); if (n === 110) X6.kael('A knife is fast. Thunder is faster. Crusher Yard thunder.', '刀再快，也快不过雷。粉碎场的雷。', 150); };
      const tick = this.overTick; this.leave(280, () => { G.addXP(120); delete G.state.tale.sableLost; T.run.lostSable = false; MV.e2ko = [p.x - st.off, me.x - st.off]; if (p.state === 'hurt') p.enter('idle'); }); this.overTick = tick;
    }
    // ---- the half-way mark: all of hers, in one hand
    turn(p) {
      const me = this, st = this.stg, s = T.run.st; this.gen = null; this.stun = 0; this.open = 0; this.knives.length = 0; this.line = null; this.flashT = 0; this.tele = 0; s.marks = 0; s.hang = null; G.zone.shots.length = 0;
      this.over = true; this.hittable = false; T.run.busy = true; let n = 0; const d = p.x < st.X(415) ? 1 : -1, P0 = { x: p.x };
      this.x = clamp(p.x + d * 150, this.lo, this.hi); this.face = -d; fx.spark(this.x, this.y - 20, VIO, 10, 2); sfx('tele'); if (p.state !== 'hurt') p.enter('idle');
      this.overTick = () => {
        n++; me.flashT = 0; p.vx = 0; p.invuln = 30;
        if (n < 110) { me.forcePose = ['charge', 0]; me.hum = Math.min(66, n); me.verse = n > 34 && n < 94 ? n - 34 : 0; if (n % 16 === 1) sfx('blip', 180 + n * 5); if (n === 20) sfx('charge'); X4.pose(p, n < 60 ? 'guard' : 'shock'); p.face = d; p.x = P0.x; if (p.onGround) p.state = 'idle'; return; }
        if (n === 110) { me.hum = 0; me.verse = 0; const to = clamp(p.x - d * 24, st.X(140), st.X(690)); for (let i = 0; i < 8; i++) fx.ghost(me.sheet, 'a3', 1, me.x + (to - me.x) * i / 8, me.y, d > 0); me.pl = { a: me.x, b: to, n: 26 }; me.x = to; me.face = -d;
          P0.x = clamp(p.x - d * 74, st.X(150), st.X(680)); G.state.hp = Math.max(24, G.state.hp - 22); fx.text(p.x, p.y - 44, '-22', '#ff5a5a'); sfx('heavy'); sfx('explode'); fx.flash('#ffffff', 10); fx.shake(9, 22); G.hitstop = 9; fx.ring(p.x, p.y - 20, VIO, 5, 60, 22); fx.spark(p.x, p.y - 20, VHI, 26, 3.4); }
        if (n < 136) { p.x += (P0.x - p.x) * 0.2; p.y = st.g - Math.round(Math.sin((n - 110) / 26 * Math.PI) * 16); X4.pose(p, 'hurt'); me.forcePose = ['a3', 2]; return; }
        p.x = P0.x; p.y = st.g; p.vy = 0; me.forcePose = n < 170 ? ['a3', 2] : ['idle', 0]; if (n > 170) me.face = p.x > me.x ? 1 : -1;
        if (n === 170) X6.cap('"Lightning lives in the hand, not the sky."', '“雷住在手里，不在天上。”', 170, GOLD);
        if (n === 330) me.say('Still?', '还来？', 70);
        if (n < 340) X4.pose(p, 'fallen'); else if (n < 370) X4.pose(p, 'kneelup'); else X4.pose(p, 'idle');
        if (n === 380) X6.kael('We don\'t stay down in the Crusher Yard. It\'s bad for the back.', '粉碎场出来的，不躺着。伤腰。', 130);
        if (n > 400 && n % 9 === 0) { fx.spark(p.x + (Math.random() - 0.5) * 16, p.y - 6 - Math.random() * 30, GOLD, 3, 1.4); if (n % 27 === 0) sfx('zap'); }
      };
      const tick = this.overTick; this.leave(520, () => { G.addXP(40); p.enter('idle'); T.run.lostSable = false; }); this.overTick = tick;
    }
    // ---- knives, and the bolts out of the beams
    throwKnife(p, short) { const d = this.face; this.knives.push({ x: this.x + d * 10, y: this.y - 22, vx: d * 5.6, st: 0, land: clamp(p.x + d * (short ? -30 : 46), this.stg.X(138), this.stg.X(690)) }); sfx('swing'); }
    tickKnives(g) {
      const p = g.player, gy = this.stg.g;
      for (const k of this.knives) {
        if (k.st === 0) {
          k.x += k.vx; const stick = x => { k.st = 1; k.x = x; k.y = gy - 3; k.fuse = 50; sfx('block'); fx.spark(k.x, gy - 4, VIO, 4, 1.2); };
          if (!p.dead && Math.abs(k.x - p.x) < 8 && k.y > p.y - 34 && k.y < p.y - 2 && p.iframes <= 0 && p.invuln <= 0) {
            const r = p.takeHit({ team: 'enemy', dmg: 6, kx: 1.6, srcX: k.x - k.vx * 4, hitSet: new Set(), src: this }, g);
            if (r === 'hit') { k.dead = 1; fx.spark(k.x, k.y, VIO, 8, 2); X6.mark(this); } else if (r === 'none') { if ((k.x - k.land) * k.vx >= 0) stick(k.land); } else stick(p.x + Math.sign(k.vx) * 6);
          } else if ((k.x - k.land) * k.vx >= 0) stick(k.land);
        } else if (k.st === 1) {
          if (--k.fuse <= 0) { k.st = 2; k.n = 14; sfx('zap'); sfx('explode'); fx.ring(k.x, gy - 8, VIO, 3, 34, 14); fx.bolt(k.x, gy - 60, k.x, gy, VHI); fx.spark(k.x, gy - 10, VHI, 10, 2.6);
            if (!p.dead && Math.abs(p.x - k.x) < 32 && p.y > gy - 30 && p.iframes <= 0 && p.invuln <= 0) { const r = p.takeHit({ team: 'enemy', dmg: 7, kx: 2.4, ky: -3, srcX: k.x, hitSet: new Set(), src: this }, g); if (r === 'hit') X6.mark(this); }
            if (!this.t2) { this.t2 = 1; fx.text(k.x, gy - 50, W('Spark Kunai: it goes off twice', '电光苦无：会再炸一次'), VIO); } }
        } else if (--k.n <= 0) k.dead = 1;
      }
      this.knives = this.knives.filter(k => !k.dead);
    }
    cloud(p, dx) { this.bolts.push({ x: clamp(p.x + p.vx * 16 + (dx || 0), this.stg.X(140), this.stg.X(690)), n: 44 }); }
    tickBolts(g) {
      const p = g.player, st = this.stg, gy = st.g;
      for (const b of this.bolts) { b.n--; if (b.n === 0) { sfx('zap'); sfx('explode'); fx.bolt(b.x + 14, gy - 190, b.x, gy, VHI); fx.bolt(b.x - 8, gy - 190, b.x, gy, VIO); fx.ring(b.x, gy - 4, VIO, 3, 26, 14); fx.shake(3, 8); this.bn = (this.bn || 0) + 1; if (this.bn % 3 === 0 && st.h.out < 3) { st.h.out++; const m = T.run.st.moro; if (m && st.h.out === 2) m.say('The lamps.', '……灯。', 80); }
        if (!p.dead && Math.abs(p.x - b.x) < 15 && p.y > gy - 34) SW.strike(G, { team: 'enemy', x: b.x - 15, y: gy - 40, w: 30, h: 40, dmg: 10, kx: 2, ky: -3, hitSet: new Set(), srcX: b.x, src: this }); } }
      this.bolts = this.bolts.filter(b => b.n > -12);
    }
    under(c, x, y) { if (this.open > 0 && !this.over && (this.t >> 2) % 2) { R(c, GOLD, Math.round(x - 7), Math.round(y - 40), 2, 2); R(c, GOLD, Math.round(x + 6), Math.round(y - 40), 2, 2); } }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      for (const k of this.knives) { const X = Math.round(k.x - bx), Yy = Math.round(k.y - by);
        if (k.st === 0) { const d = Math.sign(k.vx); R(c, '#1a0a2a', X - 5, Yy - 1, 10, 3); R(c, '#e0d0ff', X - 4, Yy, 8, 1); R(c, '#ffffff', X + d * 3, Yy, 2, 1); art.glow(c, X, Yy, 8, VIO, 0.5); for (let i = 1; i < 4; i++) R(c, VIO, X - d * (4 + i * 4), Yy, 2, 1); }
        else if (k.st === 1) { R(c, '#1a0a2a', X - 1, Yy - 9, 3, 10); R(c, '#e0d0ff', X, Yy - 8, 1, 8); R(c, '#5a3a7a', X - 2, Yy - 10, 5, 2); const q = 1 - k.fuse / 50; if ((k.fuse >> (k.fuse < 18 ? 1 : 2)) % 2) { c.globalAlpha = 0.5 + 0.5 * q; R(c, VIO, X - Math.round(28 * q) - 2, gy - 1, Math.round(56 * q) + 4, 1); c.globalAlpha = 1; } art.glow(c, X, Yy - 6, 6 + q * 10, VIO, 0.3 + 0.4 * q); }
        else art.glow(c, X, gy - 10, 34, VHI, 0.5 * k.n / 14); }
      for (const b of this.bolts) { if (b.n <= 0) continue; const X = Math.round(b.x - bx); c.globalAlpha = 0.3; R(c, VIO, X, gy - 200, 1, 200); c.globalAlpha = 1; if ((b.n >> 2) % 2) { R(c, VHI, X - 14, gy - 1, 29, 1); R(c, VIO, X - 9, gy - 2, 19, 1); } SW.text(c, '!', X, gy - 14, '#ffe040', { align: 'center' }); }
      if (this.line) { const L = this.line; c.globalAlpha = 0.75; R(c, VIO, Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 20), Math.abs(L.b - L.a), 1); c.globalAlpha = 1; }
      if (this.pl) { const L = this.pl; c.globalAlpha = Math.min(1, L.n / 12); R(c, '#ffffff', Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 22), Math.abs(L.b - L.a), 2); R(c, VIO, Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 24), Math.abs(L.b - L.a), 1); R(c, VIO, Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 19), Math.abs(L.b - L.a), 1); c.globalAlpha = 1; }
      // Storm Hum: it does not go round her hand, it goes into it
      if (this.hum > 0) { const k = this.hum / 66, hx = Math.round(x + this.face * 9), hy = Math.round(y - 14); for (let i = 0; i < 14; i++) { const a = i * 2.4 + t * 0.21, r = (1 - ((t * 0.035 + i / 14) % 1)) * (20 + 44 * k); R(c, i % 3 ? VIO : VHI, Math.round(hx + Math.cos(a) * r), Math.round(hy + Math.sin(a) * r * 0.7), 2, 2); }
        art.glow(c, hx, hy, 5 + 13 * k, VHI, 0.4 + 0.5 * k); R(c, '#ffffff', hx - 1, hy - 1, 3, 3); if (k > 0.25 && !this.over) { c.globalAlpha = 0.35 + 0.4 * ((t >> 2) % 2); R(c, VIO, this.face > 0 ? hx : hx - 330, hy - 4, 330, 1); c.globalAlpha = 1; } }
    }
    update(g, z) {
      if (g.busy()) { super.update(g, z); return; } if (this.slipT > 0) this.slipT--; if (this.pl && --this.pl.n <= 0) this.pl = null;
      if (this.over) { super.update(g, z); return; }
      this.tickKnives(g); this.tickBolts(g);
      if (this.changing) { this.t++; this.vx = 0; this.line = null; this.hum = 0; if (this.flashT > 0) this.flashT--; this.forcePose = ['hurt', 0]; if (--this.changing <= 0) { this.changing = 0; this.turn(g.player); } return; }
      super.update(g, z); if (this.over) return; if (this.open > 0) this.open--; this.pT = (this.pT || 0) + 1;
    }
    // ---- what she does
    * kunai(p, k) { for (let i = 0; i < k; i++) { this.face2(p); this.vx = 0; this.tele = 12; this.forcePose = ['a1', 0]; yield* waitN(12); this.forcePose = ['a1', 1]; this.throwKnife(p, i % 2 === 1); yield* waitN(10); } this.forcePose = null; yield* waitN(8); }
    * flash(p) {
      this.face2(p); this.vx = 0; const d = this.face, x0 = this.x, to = clamp(p.x + d * 46, this.lo, this.hi); this.tele = 17; this.forcePose = ['dash', 0]; for (let i = 0; i < 17; i++) { this.line = { a: x0, b: to }; yield; } this.line = null; sfx('dash');
      for (let i = 1; i < 7; i++) fx.ghost(this.sheet, 'dash', 0, x0 + (to - x0) * i / 7, this.y, d < 0); this.x = to; this.pl = { a: x0, b: to, n: 12 };
      if (!p.dead && (p.x - x0) * (p.x - to) <= 0 && p.y > this.y - 28) { SW.strike(G, { team: 'enemy', x: p.x - 10, y: p.y - 32, w: 20, h: 32, dmg: 8, kx: 2.4, hitSet: new Set(), srcX: x0, src: this }); fx.slash(p.x, p.y - 20, d, 2, VIO, 24); }
      this.face = -d; this.open = 42; for (let i = 0; i < 38; i++) { this.vx = 0; this.forcePose = ['a2', 2]; yield; } this.forcePose = null;
    }
    * pierce(p) {
      this.face2(p); this.vx = 0; const d = this.face; this.forcePose = ['charge', 0]; sfx('charge'); if (!this.t3) { this.t3 = 1; fx.text(clamp(this.x, this.stg.X(220), this.stg.X(600)), this.y - 56, W('Storm Hum: jump it (K)', '风暴低鸣：跳过去（K）'), VIO); }
      for (let i = 0; i < 66; i++) { this.vx = 0; this.hum = i + 1; this.forcePose = ['charge', 0]; if (i % 16 === 0) sfx('blip', 200 + i * 6); yield; }
      this.hum = 0; sfx('heavy'); fx.shake(5, 14); const hs = new Set(), x0 = this.x;
      for (let i = 0; i < 24; i++) { const nx = this.x + d * 15; if (nx < this.lo || nx > this.hi) break; this.x = nx; this.forcePose = ['a3', 1]; if (i % 2) fx.ghost(this.sheet, 'a3', 1, this.x, this.y, d < 0); SW.strike(G, { team: 'enemy', x: this.x - 14, y: this.y - 26, w: 28, h: 18, dmg: 17, kx: 6, ky: -4, heavy: true, hitSet: hs, srcX: this.x - d * 20, src: this }); this.pl = { a: x0, b: this.x, n: 16 }; yield; }
      this.open = 104; for (let i = 0; i < 96; i++) { this.vx = 0; this.forcePose = ['kneel', 0]; yield; } this.forcePose = null;
    }
    // one thing at a time: the long thrust when it is due, else through him, else the knives
    * move(p) {
      this.vx = 0; this.forcePose = null; this.alpha = 1; this.line = null; this.hum = 0; this.face2(p); this.took = 0; const two = this.part === 2, d = Math.abs(p.x - this.x); this.mv = (this.mv || 0) + 1;
      if (this.pT > (two ? 380 : 430) && (two || this.hp < this.hpMax * 0.92)) { this.pT = 0; yield* this.pierce(p); }
      else if (this.mv % 2 === 0) yield* this.flash(p);
      else { if (d < 100) yield* this.away(p); yield* this.kunai(p, two || this.hp < this.hpMax * 0.76 ? 3 : 2); }
      this.forcePose = null; this.face2(p); if (two && !p.dead) { this.cloud(p); if (this.hp < this.hpMax * 0.36) this.cloud(p, p.x < this.x ? -52 : 52); }
    }
    * plan(z, p) { for (; ;) { yield* this.move(p); yield* waitN(this.part === 2 ? 14 : 22); } }
  }

  // a charge on him; the fifth sets them all off
  X6.mark = function (b) {
    const s = T.run.st, p = G.player; s.marks = (s.marks || 0) + 1; s.markT = 0; if (s.marks === 3 && !s.called && s.ferra) { s.called = 1; s.ferra.say('Kael! She\'s counting you!', '凯尔！她在给你数数！', 110); }
    if (s.marks < 5) return; s.marks = 0; p.invuln = 0; p.iframes = 0; G.hitstop = 7; sfx('explode'); fx.flash('#e8d8ff', 8); fx.shake(8, 20); fx.ring(p.x, p.y - 20, VIO, 5, 56, 20); fx.ring(p.x, p.y - 20, '#ffffff', 3, 30, 14); fx.spark(p.x, p.y - 20, VHI, 24, 3.4);
    p.takeHit({ team: 'enemy', dmg: 15, kx: 6, ky: -5, heavy: true, unblockable: true, srcX: b.x, hitSet: new Set(), src: b }, G); fx.text(p.x, p.y - 58, W('the fifth: all of it, at once', '第五下：一起炸'), VIO);
  };
  const band = (c, t, im, label) => {   // her close-up, as the film cuts to it
    const k = t < 9 ? t / 9 : t > 51 ? (60 - t) / 9 : 1, h = Math.round(92 * (1 - Math.pow(1 - Math.max(0, k), 3))), y0 = 128 - (h >> 1); if (h < 3) return;
    c.globalAlpha = 0.45 * k; R(c, '#06040e', 0, 0, SW.W, SW.H); c.globalAlpha = 1; c.save(); c.beginPath(); c.moveTo(0, y0 + 8); c.lineTo(SW.W, y0 - 8); c.lineTo(SW.W, y0 + h - 8); c.lineTo(0, y0 + h + 8); c.closePath(); c.clip(); R(c, '#1a0a30', 0, y0 - 10, SW.W, h + 20);
    if (im && im.width) { const w = SW.W, hh = w * im.height / im.width; c.imageSmoothingEnabled = true; c.drawImage(im, Math.round(-t * 0.3), y0 + h / 2 - hh * 0.6, w + 18, hh * (w + 18) / w); c.imageSmoothingEnabled = false; }
    c.globalAlpha = 0.5; for (let i = 0; i < 10; i++) R(c, i % 2 ? VIO : '#ffffff', ((i * 83 + t * 23) % 600) - 80, y0 + ((i * 37) % h), 50, 1); c.globalAlpha = 1; R(c, '#06040e', 8, y0 + h - 22, SW.textW(label) + 12, 13); SW.text(c, label, 14, y0 + h - 19, '#ffffff', { raw: true }); c.restore(); LN(c, VIO, 0, y0 + 8, SW.W, y0 - 8); LN(c, VIO, 0, y0 + h + 8, SW.W, y0 + h - 8);
  };

  const begin = part => function (z) {
    const st = C.stage(z, 'cell'), s = T.run.st, p = G.player; X3.clear(z); p.invuln = 40; st.h.out = 0; st.h.dark = 0;
    if (T.run.lostSable) { T.run.lostSable = false; G.state.tale.sableLost = (G.state.tale.sableLost || 0) + 1; }
    Object.assign(s, { st, t: 0, part, marks: 0, markT: 0, hang: null, hangT: 0, noHang: 0, tip: 0, ecap: 0 }); C.place(st, 380, 1); C.check(st, 380); C.full(); X6.voice(st); SW.audio.music('boss');
    X4.behind(st, X4.stand(st, 'rook', 176, { pose: 'guard' })); s.ferra = X4.behind(st, X4.stand(st, 'ferra', 152, {})); s.moro = X4.behind(st, X4.stand(st, 'moro', 541, { face: -1, pose: 'sit', dy: -10 }));
    const b = z.add(Sable.at(st, st.X(470), part)); b.face = -1; G.boss = b; s.boss = b; b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(part === 2 ? 60 : 36); })();
    // the charges on him; her close-up; where a chain will hold him
    X4.mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) {
      const p = G.player, X = Math.round(p.x - cam.x), Yy = Math.round(p.y - cam.y), t = SW.frame; for (let i = 0; i < (s.marks || 0); i++) { const x = X - 10 + i * 5, y = Yy - 44 - ((t >> 2) + i) % 2; R(c, '#1a0a2a', x - 1, y - 1, 5, 5); R(c, i === 3 ? '#ffffff' : VIO, x, y, 3, 3); }
      if (b.verse) band(c, b.verse, art.bg.ult_sable, W('THUNDER PIERCE', '雷霆贯穿'));
      // what to press next, over his head
      if (part === 2 && !b.over && !p.dead && p.state !== 'ult' && (t >> 4) % 3) { const k = p.awakeT > 0 ? (G.state.energy >= 100 ? 'W + I' : '') : G.state.awaken >= 100 ? 'O' : ''; if (k) { const w = SW.textW(k) + 6; R(c, '#05060c', X - (w >> 1), Yy - 62, w, 11); SW.text(c, k, X, Yy - 60, GOLD, { align: 'center', raw: true }); } }
      if (part === 2 && !b.over && s.hang == null && p.awakeT > 0) for (const [x, up] of CHAIN) { if ((t >> 3) % 2) continue; const cx2 = Math.round(st.X(x) - cam.x), cy2 = Math.round(st.g - up - 14 - cam.y); R(c, GOLD, cx2 - 3, cy2, 7, 1); R(c, GOLD, cx2, cy2 - 3, 1, 7); } } });
    if (part === 1) G.toast(W('Her knives go off twice. Keep moving', '她的刀会炸两次。别站着不动'), GOLD);
    else { G.state.awaken = 100; G.state.energy = 0; G.toast(W('O: let the storm in (Tempest Form). When the bar is full, W + I: Skyfall', 'O：把雷放进来（风暴形态）。能量满了，W + I：天坠'), GOLD); }
  };
  const tick = function (z) {
    const s = T.run.st, st = s.st, p = G.player, b = s.boss; if (!st || !b) return; s.t++; if (b.over || p.dead) { s.hang = null; return; } const kx = p.x - st.off, g = st.g, S = G.state;
    // the charges fade if he is left alone; his totem drinks them
    if (s.marks > 0) { if (++s.markT > 300) { s.marks--; s.markT = 0; } const tm = totem(z); if (tm && Math.abs(tm.x - p.x) < 46 && s.t % 46 === 0) { s.marks--; s.markT = 0; fx.bolt(p.x, p.y - 20, tm.x, tm.y - 14, VIO); sfx('zap'); if (!s.dr) { s.dr = 1; fx.text(tm.x, tm.y - 40, W('the totem drinks it', '图腾把它吸走了'), GOLD); } } }
    if (s.part !== 2) return;
    // the storm is in him now: it comes back by itself
    if (!(p.awakeT > 0)) S.awaken = Math.min(100, S.awaken + 0.25); s.ecap = Math.min(300, (s.ecap || 0) + (p.awakeT > 0 ? 0.14 : 0.02)); S.energy = Math.min(S.energy + 0.1, s.ecap);   // ... and in Tempest Form it builds toward Skyfall (about twelve seconds)
    if (s.t % 420 === 300 && p.state !== 'ult') fx.text(p.x, p.y - 56, p.awakeT > 0 ? (S.energy >= 100 ? W('W + I: Skyfall', 'W + I：天坠') : W('W under a lantern: the chain holds', '灯笼下按 W：铁链吸得住')) : W('O: Tempest Form', 'O：风暴形态'), GOLD);
    if (s.noHang > 0) s.noHang--;
    if (s.hang != null) {
      if (p.state === 'ult' || p.state === 'hurt') { s.hang = null; s.noHang = 40; return; } const [x, up] = CHAIN[s.hang]; p.x = st.X(x) - 3; p.y = g - up + 26; p.vx = p.vy = 0; p.wallT = 3; p.state = 'fall'; X4.pose(p, 'hoverarm'); s.hangT++; if (s.t % 8 === 0) fx.spark(st.X(x), g - up - 6, GOLD, 2, 0.8);
      if (I.hit('jump')) { I.consume('jump'); s.hang = null; s.noHang = 30; p.vy = -1; } else if (s.hangT > 170) { s.hang = null; s.noHang = 60; sfx('zap'); fx.bolt(st.X(x), g - 200, st.X(x), g - up, VHI); p.invuln = 0; p.takeHit({ team: 'enemy', dmg: 8, kx: 2, ky: 1, heavy: true, unblockable: true, srcX: b.x, hitSet: new Set() }, G); }
      return;
    }
    if (!s.noHang && !p.onGround && I.held('up') && (p.state === 'jump' || p.state === 'fall')) { const i = CHAIN.findIndex(q => Math.abs(q[0] - kx) < 13 && p.y < g - 16); if (i >= 0) { s.hang = i; s.hangT = 0; sfx('zap'); fx.ring(st.X(CHAIN[i][0]), g - CHAIN[i][1], GOLD, 2, 14, 10); if (!s.tip++) fx.text(p.x, p.y - 30, W('W + I: Skyfall.  K: let go', 'W + I：天坠。K：松手'), GOLD); } }
  };
  T.KINDS.sable = { start: begin(1), tick };
  T.KINDS.sable2 = { start: begin(2), tick };
  SW.sableFight = { Sable };
})();
