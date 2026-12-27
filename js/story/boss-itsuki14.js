'use strict';
// Shattered Worlds - ITSUKI in chapter 14 (film episode 14), twice, on the film's own ring under the crown-ship.
//   { kind: 'alone' }   "The rest, I count with you alone." The first form, and nobody else in the ring. The film runs this
//                       as a real duel that Itsuki wins; here it is fought. One element at a time, each in its own colour:
//                         thunder  gone, and out behind you: the Thunder Palm      fire   columns where you stand
//                         wind     two crescents, the second one low (jump)        earth  spikes run along the floor at you
//                         water    a wave from him, then one from the far side (jump both)
//                       Nobody loses this one: when Kael is nearly down Itsuki steps back ("Count again.").
//                       At a little under half his health he stops and waits: Breaker Rush (I) is the move from the
//                       dunes, taken back ("The dunes. There. Returned." "...Two."). Then the Thunder Palm breaks Kael's
//                       guard and the earth and the sea put him on his knees, as the film has it.
//   { kind: 'two' }     The second form: he has seen how it is done. The film gives Sen this duel alone; here Kael stands
//                       beside him (as chapter 13 does at every door), and the blade that ends it is still the film's.
//                       Nothing marks him. He runs through his five combinations, one after another, and the part is to
//                       be standing after all five:
//                         steam (fire + water)       half the ring boils: get to the other half
//                         twister (wind + fire)      it follows you: keep away from it
//                         thornwood (water + earth)  thorn trees come up where you stand: keep moving
//                         frost gale (wind + water)  it pushes you back, and ice comes along the floor (jump)
//                         phoenix (thunder + fire)   it dives where you stand: do not be there
//                       This one can be lost; he eases a little after each loss.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X14 = SW.ch14, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard;
  if (!C || !X4 || !X6 || !X14 || !C.FilmBoss || !MV) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', INK = '#07040e', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, PX = X14.PX, A = X14.AT;
  const FIRE = '#ff6a3a', WIND = '#9dffb0', THU = '#ffe27a', EARTH = '#c9a36a', WATER = '#6ac8ff', SING = '#9d4edd', PETAL = '#ffb0cc';

  // ================================================================ what both forms share: things in the ring that hurt
  class Its extends C.FilmBoss {
    dm(n) { return Math.max(1, Math.round(n * (this.softK || 1))); }
    hurtBox(x, y, w, h, dmg, ex) { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: 3, hitSet: new Set(), srcX: this.x, src: this }, ex || {}); if (this.keep) this.keep(dmg); SW.strike(G, a); return a.result; }
    strike(reach, h, dmg, hs, ex) { if (this.keep) this.keep(dmg); return super.strike(reach, h, dmg, hs, ex); }
    update(g, z) { if (!g.busy() && !this.over && g.player && !g.player.dead) this.extra(g, z, g.player); super.update(g, z); }
    clearAll() { this.bolts.length = 0; this.spots.length = 0; this.rolls.length = 0; }
    things(p) {
      const gy = this.stg.g;
      for (const q of this.bolts) { q.x += q.vx; q.t++; const r = this.hurtBox(q.x - 5, q.y - 5, 10, 10, this.dm(q.dmg || 5), { kx: Math.sign(q.vx) * 3, ky: -1 }); if (r && r !== 'none') { q.gone = 1; fx.spark(q.x, q.y, q.col, 8, 2); } }
      this.bolts = this.bolts.filter(q => !q.gone && q.x > this.lo - 40 && q.x < this.hi + 40 && q.t < 260);
      for (const q of this.spots) { q.n--; if (q.n === 0) { sfx('heavy'); fx.shake(3, 8); fx.spark(q.x, gy - 14, q.col, 8, 2.2); } if (q.n < 0 && q.n > -9 && !q.hit && !q.soft) { const r = this.hurtBox(q.x - 9, gy - 46, 18, 46, this.dm(q.dmg || 6), { kx: p.x < q.x ? -3 : 3, ky: -6, heavy: true }); if (r && r !== 'none') q.hit = 1; } }
      this.spots = this.spots.filter(q => q.n > -34);
      for (const q of this.rolls) { q.x += q.v; if (!q.hit && !q.soft) { const r = this.hurtBox(q.x - 7, gy - 13, 14, 13, this.dm(6), { kx: Math.sign(q.v) * 4, ky: -4 }); if (r && r !== 'none') q.hit = 1; } }
      this.rolls = this.rolls.filter(q => q.x > this.lo - 30 && q.x < this.hi + 30);
    }
    drawThings(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      for (const q of this.bolts) { const X = Math.round(q.x - bx), Yy = Math.round(q.y - by), col = q.col; art.glow(c, X, Yy, 7, col, 0.5);
        if (q.moon) { const s = q.vx > 0 ? 1 : -1; for (let i = -5; i <= 5; i++) { const w = Math.round(Math.sqrt(26 - i * i)); R(c, i % 2 ? col : '#ffffff', X + s * (w - 3), Yy + i, 2, 1); } }
        else { R(c, INK, X - 5, Yy - 2, 11, 5); R(c, col, X - 4, Yy - 1, 9, 3); R(c, '#ffffff', X - (q.vx > 0 ? -1 : 3), Yy - 1, 3, 1); } }
      for (const q of this.spots) { const X = Math.round(q.x - bx), col = q.col;
        if (q.n > 0) { const r = 9 + ((q.n >> 2) % 2); c.globalAlpha = 0.5 + 0.4 * ((q.n >> 1) % 2); for (let i = 0; i < 10; i++) { const an = i * 0.628 + t * 0.1; R(c, i % 2 ? col : '#ffffff', X + Math.round(Math.cos(an) * r), gy - 2 + Math.round(Math.sin(an) * 2), 2, 1); } c.globalAlpha = 1; continue; }
        const k = -q.n, top = q.tree ? 56 : 46, h = k < 5 ? k * (top / 5) : k < 20 ? top : Math.max(0, top - (k - 20) * 4); if (h <= 0) continue;
        if (q.tree) { R(c, INK, X - 2, gy - h, 5, h); R(c, '#5a3a22', X - 1, gy - h, 3, h); for (let i = 0; i < 5; i++) { const yy = gy - Math.round(h * (0.3 + i * 0.16)), s = i % 2 ? 1 : -1, len = Math.round(h * 0.2); R(c, '#3a8a4a', X + (s > 0 ? 1 : -len), yy, len, 1); R(c, '#e8ffd0', X + s * len, yy - 1, 1, 2); } continue; }
        for (let i = -7; i <= 7; i += 2) { const hh = Math.max(1, Math.round(h * (1 - Math.abs(i) / 10))); R(c, INK, X + i, gy - hh, 2, hh); R(c, i % 4 ? col : '#ffffff', X + i, gy - hh, 1, Math.min(3, hh)); } }
      for (const q of this.rolls) { const X = Math.round(q.x - bx); for (let i = -6; i <= 6; i += 2) { const hh = 5 + ((i * 7 + t) % 9); R(c, q.col, X + i, gy - hh, 2, hh); R(c, '#ffffff', X + i, gy - hh, 1, 2); } }
    }
    // an element is called: its own light flares at his shoulder
    light(col) { this.lightT = 26; this.lightC = col; fx.ring(this.x, this.y - 30, col, 3, 26, 12); }
  }

  // ================================================================ the first form, alone
  class Its1 extends Its {
    static at(st) {
      const h = D.heroes.itsuki, b = C.FilmBoss.make(Its1, 'tl_its14', { name: W('ITSUKI', '一树'), sub: W('I count with you alone', '只跟你一个人数'), sheet: h.sheet, hp: 900, dmg: 6, speed: 1.9, xp: 0, creds: 0, boss: 'itsuki', idle: 30, w: 14, h: 34 }, st.X(PX + A.alone.foe), st.g);
      Object.assign(b, { stg: st, col: '#b48cff', lo: st.lo + 8, hi: st.hi - 8, _3: 1, bolts: [], spots: [], rolls: [], part: 0, openT: 0, turnN: 0, said: 0, resting: 0, fightT: 0, glint: null }); return b;
    }
    floor() { return Math.round(this.hpMax * 0.45); }
    // nobody loses this one: a blow never takes the last of him
    keep(dmg) { const S = G.state; S.hp = Math.max(S.hp, dmg * 3 + 2); }
    reached() { if (this.part) return; this.part = 1; this.openT = 0; this.clearAll(); this.glint = null; this.alpha = 1; this.def.sub = W('Take it back', '收回来'); this.gen = null; this.vx = 0; G.state.energy = Math.max(G.state.energy, 100); G.toast(W('I: Breaker Rush. Take the dunes back', 'I：破阵冲。把沙丘那一招收回来'), GOLD); }
    parry(atk, g) {
      const p = g.player; if (!this.part) return false; atk.dealt = 0; if (this.part === 2) return true;
      if (p.state === 'rush' || this.openT > 600) { this.ending(p, false); return true; }
      fx.spark(this.x - this.face * -9, this.y - 24, '#ffffff', 5, 2); if (!this.tB || this.t - this.tB > 90) { this.tB = this.t; fx.text(this.x, this.y - 58, W('I: Breaker Rush', 'I：破阵冲'), GOLD); } return true;
    }
    extra(g, z, p) {
      const S = g.state; this.things(p); if (this.lightT > 0) this.lightT--;
      if (this.part === 0) {
        this.fightT++; if (!this.said && this.hp <= this.hpMax * 0.8) { this.said = 1; this.say('One.', '一。', 70); }
        if (this.fightT > 9000) { this.hp = this.floor(); this.reached(); return; }   // (nobody is left standing here for ever)
        if (!this.resting && S.hp <= Math.max(14, Math.round(p.hpMax() * 0.16))) this.gen = this.again(p);
      } else if (this.part === 1) {
        this.openT++; S.energy = Math.max(S.energy, 60); if (this.openT % 300 === 180) G.toast(W('I: Breaker Rush. Take the dunes back', 'I：破阵冲。把沙丘那一招收回来'), GOLD);
        if (this.openT > 1500) this.ending(p, true);
      }
    }
    * again(p) {
      this.resting = 1; this.clearAll(); this.glint = null; this.alpha = 1; this.tele = 0; p.invuln = Math.max(p.invuln, 120); yield* this.back(p, 26, 1.8); this.forcePose = ['guard', 0]; this.say('Count again.', '重数。', 80); yield* waitN(46);
      p.heal(Math.round(p.hpMax() * 0.5)); sfx('heal'); fx.ring(p.x, p.y - 18, GOLD, 3, 30, 14); G.toast(W('On your feet. He is still counting', '站起来。他还在数'), GOLD); yield* waitN(40); this.forcePose = null; this.resting = 0;
    }
    // ---- what he does: one element at a time
    * melee(p) { yield* this.near(p, 40, 70); yield* this.swing('a1', 15, 46, this.dm(6), { step: 1.2, col: THU }); this.face2(p); yield* this.swing('a2', 10, 48, this.dm(6), { step: 1.4, col: THU, kx: 4 }); }
    * palm(p) {
      this.light(THU); this.vx = 0; this.forcePose = ['cast', 0]; sfx('tele'); this.invuln = 40; for (let i = 0; i < 8; i++) { this.alpha = 1 - i / 8; yield; } this.alpha = 0;
      this.glint = { x: clamp(p.x - p.face * 44, this.lo + 6, this.hi - 6), t: 0 }; for (let i = 0; i < 26; i++) { this.glint.t++; yield; }
      this.x = this.glint.x; this.glint = null; this.face2(p); fx.ring(this.x, this.y - 22, THU, 3, 26, 12); for (let i = 0; i < 4; i++) { this.alpha = (i + 1) / 4; yield; } this.alpha = 1;
      yield* this.swing('a4', 8, 48, this.dm(8), { step: 1.4, col: THU, kx: 4, heavy: true });
    }
    * fire(p) { this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['cast', 1]; this.light(FIRE); sfx('charge');
      for (let i = 0; i < 3; i++) { this.spots.push({ x: clamp(p.x + p.vx * 8, this.lo, this.hi), n: 34, col: FIRE }); sfx('blip', 600 + i * 80); yield* waitN(20); } yield* waitN(30); this.forcePose = null; }
    * wind(p) { this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['cast', 0]; this.light(WIND); sfx('charge'); yield* waitN(22); this.forcePose = ['cast', 1]; sfx('swing'); const d = this.face;
      this.bolts.push({ x: this.x + d * 12, y: this.y - 26, vx: d * 3.4, t: 0, moon: 1, col: WIND }); yield* waitN(24); this.bolts.push({ x: this.x + d * 12, y: this.y - 8, vx: d * 3.4, t: 0, moon: 1, col: WIND }); sfx('swing'); yield* waitN(30); this.forcePose = null; }
    * earth(p) { this.face2(p); this.vx = 0; this.tele = 26; this.forcePose = ['special', 0]; this.light(EARTH); sfx('charge'); yield* waitN(26); this.forcePose = ['special', 1]; sfx('heavy'); fx.shake(4, 12); const d = this.face;
      for (let i = 0; i < 9; i++) { const x = this.x + d * (28 + i * 22); if (x > this.lo - 4 && x < this.hi + 4) this.spots.push({ x, n: 12 + i * 5, col: EARTH }); } yield* waitN(86); this.forcePose = null; }
    * water(p) { this.face2(p); this.vx = 0; this.tele = 26; this.forcePose = ['sweep', 0]; this.light(WATER); sfx('charge'); yield* waitN(26); this.forcePose = ['sweep', 1]; sfx('splash'); fx.shake(4, 10); const d = this.face;
      this.rolls.push({ x: this.x + d * 10, v: d * 3, col: WATER }); yield* waitN(44); this.rolls.push({ x: d > 0 ? this.hi + 20 : this.lo - 20, v: -d * 3.2, col: WATER }); sfx('splash'); yield* waitN(40); this.forcePose = null; }
    * plan(z, p) {
      const mv = ['melee', 'fire', 'palm', 'wind', 'melee', 'earth', 'water'];
      for (; ;) {
        this.vx = 0; this.alpha = 1; this.face2(p);
        if (this.part) { this.forcePose = ['guard', 0]; yield; continue; }
        this.forcePose = null; const k = mv[this.turnN++ % mv.length]; yield* this[k === 'melee' && Math.abs(p.x - this.x) > 130 ? 'wind' : k](p); this.forcePose = null; yield* waitN(30);
      }
    }
    // ---- "The dunes. There. Returned." "...Two." And then his own
    ending(p, auto) {
      if (this.part === 2) return; this.part = 2; const me = this, S = G.state, gy = this.stg.g; this.clearAll(); this.glint = null; this.alpha = 1; this.tele = 0;
      this.gen = (function* () {
        if (auto) { const d = me.x >= p.x ? 1 : -1, x0 = p.x, x1 = me.x - d * 18; p.face = d; sfx('dash'); for (let i = 1; i <= 10; i++) { p.x = x0 + (x1 - x0) * i / 10; p.vx = 0; X4.pose(p, 'special', 1); yield; } }
        const away = me.x >= p.x ? 1 : -1; G.hitstop = 10; fx.flash('#ffffff', 8); fx.shake(8, 20); sfx('explode'); fx.ring(me.x, me.y - 22, GOLD, 4, 60, 18); fx.spark(me.x, me.y - 24, GOLD, 22, 3.4); X6.kael('The dunes. There. Returned.', '沙丘那一招——还你。', 120);
        for (let i = 0; i < 26; i++) { me.x = clamp(me.x + away * Math.max(0, 2.6 - i * 0.1), me.lo, me.hi); me.forcePose = ['hurt', 0]; if (i % 4 === 0) fx.dust(me.x, gy, 2, -away); yield; }
        me.forcePose = ['guard', 0]; yield* waitN(56); me.face2(p); me.say('...Two.', '……二。', 80); yield* waitN(70);
        // the Thunder Palm: his guard goes
        me.light(THU); me.face2(p); sfx('dash'); const a0 = me.x, a1 = clamp(p.x - me.face * 18, me.lo, me.hi);
        for (let i = 1; i <= 8; i++) { me.x = a0 + (a1 - a0) * i / 8; me.forcePose = ['dash', 0]; if (i % 2) fx.ghost(me.sheet, 'dash', 0, me.x, me.y, me.face < 0); yield; }
        me.forcePose = ['a1', 1]; G.hitstop = 12; fx.flash(THU, 8); fx.shake(9, 22); sfx('explode'); sfx('perfect'); fx.ring(p.x, p.y - 22, THU, 4, 50, 16); fx.spark(p.x, p.y - 22, '#ffffff', 22, 4); fx.text(p.x, p.y - 52, W('GUARD BROKEN', '破防'), THU);
        me.hurtBox(p.x - 14, p.y - 40, 28, 40, 2, { kx: me.face * 5, ky: -3.4, heavy: true }); yield* waitN(18);
        // the earth, and the sea: on his knees
        me.forcePose = ['special', 1]; me.light(EARTH); sfx('heavy'); fx.shake(6, 14); me.spots.push({ x: p.x, n: 1, col: EARTH, soft: 1 }); yield* waitN(16);
        me.forcePose = ['sweep', 1]; me.light(WATER); sfx('splash'); me.rolls.push({ x: me.x + me.face * 10, v: me.face * 3.4, col: WATER, soft: 1 }); yield* waitN(30); S.hp = 1;
        me.forcePose = ['idle', 0]; yield* waitN(20); me.say('You said you would take it back yourself.', '你说过，要自己收回来。', 130); yield* waitN(130);
        me.leave(30, () => { if (p.state === 'guard') p.enter('idle'); }); me.overTick = () => { me.forcePose = ['idle', 0]; };
      })();
    }
    under(c, x, y) { if (this.alpha === 0) return; art.glow(c, Math.round(x), Math.round(y - 22), 20 + ((this.t >> 3) % 2), this.col, 0.2 * (this.alpha === undefined ? 1 : this.alpha)); if (this.lightT > 0) art.glow(c, Math.round(x - this.face * 9), Math.round(y - 34), 4 + (this.lightT >> 2), this.lightC, 0.8); }
    over2(c, x, y) {
      this.drawThings(c, x, y); const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), m = this.glint;
      if (m) { const X = Math.round(m.x - bx), Yy = gy - 24; art.glow(c, X, Yy, 10 + m.t * 0.4, THU, 0.5); R(c, '#ffffff', X - 1, Yy - 6, 2, 12); R(c, '#ffffff', X - 5, Yy - 1, 10, 2); if ((m.t >> 2) % 2) SW.text(c, '!', X, Yy - 30, '#ffe040', { align: 'center' }); }
    }
  }

  // ================================================================ the second form
  const COMBO = [['steam', FIRE, WATER], ['twister', WIND, FIRE], ['thorn', WATER, EARTH], ['gale', WIND, WATER], ['phoenix', THU, FIRE]];
  class Its2 extends Its {
    static at(st, lost) {
      const h = D.heroes.itsuki2 || D.heroes.itsuki, b = C.FilmBoss.make(Its2, 'tl_its14b', { name: W('ITSUKI', '一树'), sub: W('Second time. From zero', '第二遍。从零数'), sheet: h.sheet, hp: 999, dmg: 6, speed: 1.6, xp: 0, creds: 0, boss: 'itsuki2', idle: 30, w: 16, h: 40 }, st.X(PX + A.two.foe), st.g);
      Object.assign(b, { stg: st, col: SING, lo: st.lo + 8, hi: st.hi - 8, _3: 1, bolts: [], spots: [], rolls: [], cnt: 0, softK: Math.max(0.5, 1 - 0.15 * (lost || 0)), cloud: null, tw: null, gale: null, bird: null, endT: 0 }); return b;
    }
    floor() { return this.hpMax; }
    onWin() { T.run.lost_two = 1; }
    parry(atk, g) { atk.dealt = 0; fx.spark(this.x - this.face * -10, this.y - 28, '#ffffff', 5, 2); if (!this.tB || this.t - this.tB > 150) { this.tB = this.t; sfx('block'); fx.text(this.x, this.y - 66, W('caught', '接住了'), '#d8c8ff'); } return true; }
    clearAll() { super.clearAll(); this.cloud = this.tw = this.gale = this.bird = null; }
    extra(g, z, p) {
      const gy = this.stg.g, s = T.run.st; this.things(p); if (this.lightT > 0) this.lightT--;
      const q = this.cloud; if (q) { if (q.n > 0) { if (--q.n === 0) { sfx('splash'); fx.shake(3, 10); } } else { q.live--; if (q.live % 16 === 0 && p.x > q.x0 && p.x < q.x1) this.hurtBox(q.x0, gy - 64, q.x1 - q.x0, 64, this.dm(4), { kx: 0, ky: -1 }); if (q.live <= 0) this.cloud = null; } }
      const w = this.tw; if (w) { w.t++; if (w.t > 30) w.x = clamp(w.x + Math.sign(p.x - w.x) * 1.1, this.lo - 10, this.hi + 10); if (w.rest > 0) w.rest--; else if (w.t > 30 && Math.abs(p.x - w.x) < 13) { const r = this.hurtBox(w.x - 11, gy - 74, 22, 74, this.dm(6), { kx: p.x < w.x ? -4 : 4, ky: -6, heavy: true }); if (r && r !== 'none') w.rest = 50; } if (w.t > 270) { this.tw = null; fx.spark(w.x, gy - 30, FIRE, 16, 3); sfx('explode'); } }
      const ga = this.gale; if (ga) { ga.n--; p.x = clamp(p.x + ga.dir * 0.45, this.lo, this.hi); if (ga.n === 150 || ga.n === 100 || ga.n === 50) { this.bolts.push({ x: ga.dir > 0 ? this.lo - 20 : this.hi + 20, y: gy - 8, vx: ga.dir * 3.6, t: 0, col: '#d8f4ff', dmg: 6 }); sfx('swing'); } if (ga.n <= 0) this.gale = null; }
      const b = this.bird; if (b) { b.n--; if (b.n > 14) b.tx = clamp(p.x, this.lo, this.hi); if (b.n === 0) { sfx('explode'); fx.flash(THU, 5); fx.shake(7, 16); fx.ring(b.tx, gy - 8, FIRE, 5, 50, 16); fx.spark(b.tx, gy - 20, THU, 18, 3.4); this.hurtBox(b.tx - 15, gy - 50, 30, 50, this.dm(8), { kx: p.x < b.tx ? -5 : 5, ky: -6, heavy: true }); } if (b.n < -24) this.bird = null; }
      // the blade beside him
      const a = s.hero; if (a && !a.busy && !this.endT && s.cutT > 0 && --s.cutT === 0) s.acts.push(this.senCut(a));
      s.acts = (s.acts || []).filter(k => !k.next().done);
    }
    * senCut(a) {
      const side = this.x > a.x ? 1 : -1, x0 = a.x, gy = this.stg.g; a.busy = 1; a.face = side; a.now = { pose: 'charge', n: 14, f: 0 }; sfx('charge'); yield* waitN(12);
      const x1 = this.x - side * 30; sfx('dash'); fx.dust(a.x, gy, 3, -side); for (let i = 1; i <= 8; i++) { const k = i / 8; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); a.now = { pose: 'dash', n: 3, f: 0 }; yield; }
      for (let i = 0; i < 3; i++) { a.now = { pose: ['a1', 'a2', 'a3'][i], n: 10, f: 1 }; fx.slash(this.x - side * 6, this.y - 18 - i * 9, side, 1 + i, PETAL, 26); fx.spark(this.x - side * 10, this.y - 20 - i * 9, '#ffffff', 7, 2.4); sfx(i < 2 ? 'swing' : 'block'); yield* waitN(8); }
      fx.text(this.x, this.y - 66, W('caught', '接住了'), '#d8c8ff'); yield* waitN(14); for (let i = 1; i <= 14; i++) { const k = i / 14; a.x = x1 + (x0 - x1) * k; a.y = gy - Math.sin(k * Math.PI) * 14; a.now = { pose: 'jump', n: 3, f: 0 }; yield; } a.x = x0; a.y = gy; a.now = null; a.face = this.x > a.x ? 1 : -1; a.busy = 0;
    }
    // ---- his five combinations
    * call(k) { const c = COMBO[k]; this.vx = 0; this.tele = 30; this.forcePose = ['cast', 0]; sfx('charge'); fx.ring(this.x - 8, this.y - 34, c[1], 3, 26, 12); fx.ring(this.x + 8, this.y - 34, c[2], 3, 26, 12); this.lightT = 30; this.lightC = c[1]; yield* waitN(30); this.forcePose = ['cast', 1]; }
    * steam(p) { const mid = (this.lo + this.hi) / 2, left = p.x < mid; this.cloud = { x0: left ? this.lo - 12 : mid, x1: left ? mid : this.hi + 12, n: 70, live: 170 }; sfx('tele'); while (this.cloud) yield; }
    * twister(p) { this.tw = { x: this.x + this.face * 20, t: 0, rest: 0 }; sfx('awaken'); while (this.tw) yield; }
    * thorn(p) { for (let i = 0; i < 6; i++) { this.spots.push({ x: clamp(p.x + p.vx * 6, this.lo, this.hi), n: 32, col: '#7ad88a', tree: 1 }); sfx('blip', 500 + i * 60); yield* waitN(22); } yield* waitN(50); }
    * frost(p) { const dir = p.x < this.x ? -1 : 1; this.gale = { dir, n: 190 }; sfx('awaken'); while (this.gale) yield; yield* waitN(20); }
    * phoenix(p) { for (let i = 0; i < 2; i++) { this.bird = { n: 52, tx: p.x, x0: this.x, up: 0 }; sfx('zap'); while (this.bird) yield; yield* waitN(14); } }
    * plan(z, p) {
      const mv = ['steam', 'twister', 'thorn', 'frost', 'phoenix'], s = T.run.st;
      for (; ;) {
        this.vx = 0; this.alpha = 1; this.face2(p); if (this.endT) { this.forcePose = ['guard', 0]; yield; continue; }
        const k = this.cnt; this.face2(p); yield* this.call(k); yield* this[mv[k]](p); this.forcePose = ['guard', 0]; this.cnt = k + 1; sfx('blip', 880); fx.text(this.x, this.y - 78, (k + 1) + ' / 5', GOLD);
        if (this.cnt >= 5) { this.finish(p); continue; }
        s.cutT = 6; yield* waitN(76); this.face2(p);
      }
    }
    finish(p) {
      if (this.endT) return; this.endT = 1; const me = this, S = G.state.tale; this.clearAll(); if (S.twoLost) delete S.twoLost; T.run.lost_two = null;
      G.toast(W('All five. Not a mark on him', '五遍了。他身上，一道印子都没有'), GOLD);
      this.gen = (function* () { me.forcePose = ['guard', 0]; yield* waitN(70); me.leave(30, () => { if (p.state === 'guard') p.enter('idle'); }); me.overTick = () => { me.forcePose = ['guard', 0]; }; })();
    }
    // (he is his own sprite, a fifth larger, as in Versus)
    draw(ctx, cam) {
      const x = this.x - cam.x, y = this.y - cam.y, ps = this.pose(); this.under(ctx, x, y);
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(1.2, 1.2); C.pic(ctx, this.sheet, ps[0], ps[1], 0, 0, this.face < 0, { flash: this.flashT > 0 || (this.tele > 0 && (this.tele >> 2) % 2 === 0) }); ctx.restore();
      this.over2(ctx, x, y); if (this.tele > 0) SW.text(ctx, '!', Math.round(x), Math.round(y - 70), '#ffe040', { align: 'center' }); if (this.bub) Y.bubble(ctx, this, cam);
    }
    under(c, x, y) { const X = Math.round(x), Yy = Math.round(y); art.glow(c, X, Yy - 30, 34, SING, 0.2 + 0.04 * Math.sin(this.t * 0.1)); if (this.lightT > 0) { const k = COMBO[Math.min(4, this.cnt)]; art.glow(c, X - 9, Yy - 40, 4 + (this.lightT >> 2), k[1], 0.8); art.glow(c, X + 9, Yy - 40, 4 + (this.lightT >> 2), k[2], 0.8); } }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t, X = Math.round(x), Yy = Math.round(y);
      // the dark point over his head
      { const hx = X, hy = Yy - 64, r = 4; art.glow(c, hx, hy, 9, SING, 0.5); for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); R(c, '#05020c', hx - w, hy + i, w * 2 + 1, 1); } for (let i = 0; i < 6; i++) { const an = t * 0.12 + i * 1.047; R(c, i % 2 ? '#f0d6ff' : SING, hx + Math.round(Math.cos(an) * 6), hy + Math.round(Math.sin(an) * 3), 1, 1); } }
      this.drawThings(c, x, y);
      const q = this.cloud; if (q) { const x0 = Math.round(q.x0 - bx), w = Math.round(q.x1 - q.x0);
        if (q.n > 0) { for (let i = 0; i < 18; i++) { const px = x0 + ((i * 53 + t * 2) % Math.max(1, w)), ph = (t * 1.2 + i * 17) % 22; R(c, i % 2 ? '#ffffff' : '#ffb090', px, gy - 2 - Math.round(ph), 1, 2); } c.globalAlpha = 0.25 + 0.2 * ((q.n >> 2) % 2); R(c, '#ff8a6a', x0, gy - 1, w, 2); c.globalAlpha = 1; }
        else { const a = Math.min(1, q.live / 24);   // a bank of scalding steam: billows along the top, hot at the floor
          for (let i = 0; i * 6 < w; i++) { const hh = Math.round(48 + 12 * Math.sin(i * 0.9 + t * 0.05) + 6 * Math.sin(i * 2.3 - t * 0.08)), px = x0 + i * 6; c.globalAlpha = 0.4 * a; R(c, '#f4f8ff', px, gy - hh, 6, hh); c.globalAlpha = 0.5 * a; R(c, '#ffffff', px, gy - hh, 6, 3); c.globalAlpha = 0.3 * a; R(c, '#ffb090', px, gy - 9, 6, 9); }
          c.globalAlpha = 0.55 * a; for (let i = 0; i < 16; i++) { const px = x0 + ((i * 47 + t) % Math.max(1, w)), py = gy - 8 - ((i * 29 + t * 0.7) % 36), r = 4 + (i % 3) * 2; R(c, '#ffffff', Math.round(px - r), Math.round(py - 1), r * 2, 3); } c.globalAlpha = 1; } }
      const w = this.tw; if (w) { const tx = Math.round(w.x - bx), k = Math.min(1, w.t / 30); art.glow(c, tx, gy - 34, 24, FIRE, 0.35 * k);   // a burning twister: a funnel of turning bands
        for (let i = 0; i < 24; i++) { const yy = gy - 2 - i * 3, wd = Math.round((3 + i * 0.75) * k), off = Math.round(Math.sin(t * 0.45 + i * 0.6) * (2 + i * 0.25)), col = (i + (t >> 2)) % 4 === 0 ? '#ffffff' : (i + (t >> 2)) % 2 ? FIRE : '#ffd24a';
          R(c, INK, tx + off - wd - 1, yy - 1, wd * 2 + 3, 3); R(c, col, tx + off - wd, yy - 1, wd * 2 + 1, 2); if (i % 3 === 0) R(c, WIND, tx + off + (i % 2 ? wd : -wd - 2), yy - 1, 3, 1); } }
      const ga = this.gale; if (ga) { c.globalAlpha = 0.5; for (let i = 0; i < 40; i++) { const px = ((i * 71 + t * 9 * ga.dir) % 480 + 480) % 480, py = 60 + ((i * 37) % 166); R(c, i % 3 ? '#d8f4ff' : '#ffffff', px, py, 14 + (i % 3) * 8, i % 5 ? 1 : 2); } c.globalAlpha = 1; }
      const b = this.bird; if (b) { const tx = Math.round(b.tx - bx);
        if (b.n > 0) { c.globalAlpha = 0.4 + 0.4 * ((b.n >> 1) % 2); R(c, THU, tx - 12, gy - 1, 25, 2); R(c, FIRE, tx, gy - 6, 1, 6); c.globalAlpha = 1; const k = 1 - b.n / 52, sx = X + (tx - X) * Math.max(0, (k - 0.7) / 0.3), sy = k < 0.7 ? Yy - 60 - k * 80 : (Yy - 116) + (gy - 10 - (Yy - 116)) * ((k - 0.7) / 0.3), fl = (t >> 2) % 2;
          art.glow(c, Math.round(sx), Math.round(sy), 12, FIRE, 0.6); R(c, THU, Math.round(sx) - 2, Math.round(sy) - 2, 5, 5); R(c, '#ffffff', Math.round(sx) - 1, Math.round(sy) - 1, 3, 3); for (let i = 1; i <= 7; i++) { R(c, i % 2 ? FIRE : THU, Math.round(sx) - i * 2, Math.round(sy) - (fl ? i : Math.round(i / 2)), 2, 1); R(c, i % 2 ? THU : FIRE, Math.round(sx) + i * 2, Math.round(sy) - (fl ? i : Math.round(i / 2)), 2, 1); } }
        else { const a = Math.max(0, 1 + b.n / 24); c.globalAlpha = a; R(c, FIRE, tx - 7, 0, 15, gy); R(c, THU, tx - 3, 0, 7, gy); R(c, '#ffffff', tx - 1, 0, 3, gy); c.globalAlpha = 1; } }
      // five combinations, struck off as they pass
      if (this.over) return; const x0 = 190, y0 = 66;
      for (let i = 0; i < 5; i++) { const Xb = x0 + i * 20, on = i < this.cnt, now = i === this.cnt; c.globalAlpha = 0.72; R(c, '#080410', Xb, y0, 16, 14); c.globalAlpha = on ? 0.35 : 1; R(c, COMBO[i][1], Xb + 2, y0 + 2, 6, 10); R(c, COMBO[i][2], Xb + 8, y0 + 2, 6, 10); c.globalAlpha = 1;
        const col = now ? GOLD : on ? '#5a4a7a' : '#8a7ab0'; R(c, col, Xb, y0, 16, 1); R(c, col, Xb, y0 + 13, 16, 1); R(c, col, Xb, y0, 1, 14); R(c, col, Xb + 15, y0, 1, 14); if (on) for (let k = 0; k < 13; k++) R(c, '#ffffff', Xb + 1 + k, y0 + 1 + Math.round(k * 11 / 12), 2, 1); }
    }
  }
  X14.Its1 = Its1; X14.Its2 = Its2;

  const begin = (z, set, at) => { const st = C.stage(z, set), s = T.run.st, p = G.player; X3.clear(z); C.full(); C.place(st, PX + at.kael, 1); C.check(st, PX + at.kael); p.invuln = 40; Object.assign(s, { st, t: 0, kb: null, cap: null, boss: null, acts: [], hero: null, cutT: 0 }); return st; };
  T.KINDS.alone = {
    start(z) {
      const st = begin(z, 'rim14a', A.alone), s = T.run.st, b = z.add(Its1.at(st)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music('boss'); X6.voice(st);
      b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(40); })(); G.toast(W('Alone. One element at a time: watch the colour', '一个人。他一次只用一种元素：看颜色'), GOLD);
    },
    tick() { }
  };
  T.KINDS.two = {
    start(z) {
      const st = begin(z, 'rim14b', A.two), s = T.run.st, S = G.state.tale;
      if (T.run.lost_two) { T.run.lost_two = null; S.twoLost = (S.twoLost || 0) + 1; }
      X14.muster(st); s.hero = X4.stand(st, 'sen', PX + A.two.hero, { face: -1, pose: 'guard' });
      const b = z.add(Its2.at(st, S.twoLost || 0)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music('boss'); X6.voice(st);
      b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(50); })(); G.toast(W('Nothing marks him. Be standing after all five', '什么都伤不到他。五遍之后，还站着就行'), GOLD);
    },
    tick() { }
  };
})();
