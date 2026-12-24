'use strict';
// Shattered Worlds - FOUR IN A ROW (chapter 9, film episode 9): the bouts Kael fights on the floor of the Stone Bowl
// (set 'bowl9', js/story/ch09-stage.js). The film stages the first and runs the other three as live duels; here all four
// are played, with what the book says each of them does (book/chapters/ch09.md), and each ends in the film's own ending.
//   { kind: 'hollis' }   THE LEDGER KEEPER. Every blow he lands is an entry. Standing still he gathers stones: at four,
//                        the grey bull crosses the floor (jump it). Hit him and the stones fall. Under two thirds he walks
//                        the swamp in under Kael's feet (frogs; get out of it). At the end he roots himself, and nothing
//                        pushes a mountain: the totem (S + U) at his roots does it, as in the film's finish.
//   { kind: 'pyra' }     FIRE. The firebird (jump or guard), the feathers when he is close, the serpent at mid range, and
//                        under half the small sun that crosses the whole floor at walking pace (over it). At the end she
//                        comes through everything, burning: Breaker Rush (I) meets her.
//   { kind: 'nyra9' }    THE BEAT. Chapter 5's Nyra on the open floor: she meets three blows and the fourth gets through;
//                        Overcharge has no time she can count. She wins the exchange, as in the film: he ends on one knee,
//                        and the film's finish (the last note, and the sky) follows.
//   { kind: 'aldric' }   STEEL. Darts do nothing; fists do half, unless he is overcharged. The sigil gives a blow back
//                        (do not hit it). Earthcleave runs along the floor (jump). Under half, the sea wall marches at
//                        Kael (break it) and three blades of light come down where he stands.
//   { kind: 'pierce' }   the knight comes in with everything on the blade: only Storm Pierce (W + U) goes through.
// Losing a bout starts that bout again; the fighter tires a little after each loss.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X9 = SW.ch9, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input;
  if (!C || !X4 || !X6 || !X9 || !C.FilmBoss || !SW.nyraFight) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', ICE = '#bfefff', FIRE = '#ff8a3a', OATH = '#ffd98a', EARTH = '#c8a878', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait;
  const LO = 108, HI = 348;
  const live = z => z.ents.find(e => e instanceof SW.Totem && !e.gone);

  class Foe extends C.FilmBoss {
    static mk(Cls, st, who, x, def, key, name, col) {
      const h = D.heroes[who], b = C.FilmBoss.make(Cls, 'tl_' + key, Object.assign({ name, sub: '', sheet: h.sheetArmed || h.sheet, xp: 60, creds: 0, boss: who, idle: 28, w: 14, h: 32 }, def), st.X(x), st.g, G.state.tale[key + 'Lost']);
      Object.assign(b, { stg: st, key, col, lo: st.X(LO), hi: st.X(HI), _3: 1 }); return b;
    }
    onWin() { T.run['lost_' + this.key] = true; }
    finish9(wait, xp) { const k = this.key; this.gen = null; this.leave(wait, () => { G.addXP(xp || 60); delete G.state.tale[k + 'Lost']; T.run['lost_' + k] = false; const p = G.player; if (p.state === 'hurt' || p.state === 'guard') p.enter('idle'); }); }
    strike(reach, h, dmg, hs, ex) { if (ex && ex.low) h = 12; const a = Object.assign({ team: 'enemy', x: this.face > 0 ? this.x - 8 : this.x + 8 - reach, y: this.y - h, w: reach, h, dmg, kx: 2.6, hitSet: hs, srcX: this.x, src: this }, ex || {}); const n = SW.strike(G, a); if (a.result === 'hit' && this.landed) this.landed(a); return n; }
    hurtBox(x, y, w, h, dmg, ex) { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: 3, hitSet: new Set(), srcX: this.x, src: this }, ex || {}); SW.strike(G, a); if (a.result === 'hit' && this.landed) this.landed(a); return a.result; }
    update(g, z) { if (!g.busy() && !this.over && g.player && !g.player.dead) this.extra(g, z, g.player); super.update(g, z); }
    extra() { }
    * hold(n, pose) { for (let i = 0; i < n; i++) { this.vx = 0; this.forcePose = [pose || 'guard', 0]; yield; } this.forcePose = null; }
  }

  // ================================================================ HOLLIS
  class Hollis extends Foe {
    static at(st) { const b = Foe.mk(Hollis, st, 'hollis', 250, { hp: 460, dmg: 8, speed: 1.3 }, 'hollis', W('HOLLIS', '霍利斯'), EARTH); Object.assign(b, { rocks: 0, calm: 0, taken: 0, entries: 0, bulls: [], frogs: 0, mud: 0, mudX: 0, mudIn: 0, mudOut: 0, rooted: 0, rootT: 0 }); b.def.sub = W('The ledger keeper', '记账的人'); return b; }
    floor() { return Math.round(this.hpMax * 0.12); }
    reached() { if (this.rooted) return; this.rooted = 1; this.gen = null; this.bulls.length = 0; this.mud = 0; this.frogs = 0; this.rocks = 0; this.def.sub = W('Rooted', '生了根'); this.say('You cannot push a mountain, boy.', '小子，山是推不动的。', 130); G.toast(W('S + U: plant the totem at his roots', 'S + U：把图腾插在他的根上'), GOLD); }
    parry(atk, g) {
      if (this.rooted) { atk.dealt = 0; if (!this.tR || this.t - this.tR > 90) { this.tR = this.t; fx.text(this.x, this.y - 50, W('rooted', '生了根'), EARTH); } return true; }
      this.rocks = Math.max(0, this.rocks - 1); this.calm = 0; this.taken++; if (this.frogs) { this.frogs = 0; fx.spark(g.player.x, g.player.y - 24, '#7ad06a', 10, 2); } return false;
    }
    landed() { const n = ++this.entries; if (n === 1) this.say('One entry.', '一笔。', 60); else if (n === 2) this.say('Two entries.', '两笔。', 60); else if (n % 3 === 0) this.say('Another entry.', '再记一笔。', 50); }
    extra(g, z, p) {
      const st = this.stg, gy = st.g;
      for (const b of this.bulls) { b.x += b.vx; b.t++; if (!b.hit) { const r = this.hurtBox(b.x - 16, gy - 24, 32, 24, 9, { kx: 6, ky: -4, heavy: true }); if (r && r !== 'none') b.hit = 1; } if (b.t % 3 === 0) fx.dust(b.x - Math.sign(b.vx) * 14, gy, 1, -Math.sign(b.vx)); }
      this.bulls = this.bulls.filter(b => b.x > this.lo - 40 && b.x < this.hi + 40);
      if (this.mud > 0) {
        this.mud--; const inMud = Math.abs(p.x - this.mudX) < 46 && p.onGround;
        if (inMud) { this.mudOut = 0; p.x -= p.vx * 0.5; if (++this.mudIn % 46 === 0 && this.frogs < 3) { this.frogs++; sfx('blip', 520 + this.frogs * 90); fx.spark(p.x, p.y - 34, '#7ad06a', 5, 1.2); if (this.frogs === 2) X6.kael('...Frogs?', '……青蛙？', 70); } if (this.frogs && this.mudIn % 50 === 25) { G.state.hp = Math.max(1, G.state.hp - this.frogs); fx.text(p.x, p.y - 44, '-' + this.frogs, '#7ad06a'); } }
        else if (++this.mudOut > 36 && this.frogs) { this.frogs = 0; fx.spark(p.x, p.y - 24, '#7ad06a', 8, 2); }
      } else if (this.frogs) this.frogs = 0;
      if (this.rooted) {
        this.rootT++; G.state.energy = Math.max(G.state.energy, 60); const tm = live(z);
        if (tm && Math.abs(tm.x - this.x) < 64) { sfx('zap'); fx.spark(tm.x, gy - 10, GOLD, 12, 2); this.finish9(30, 70); }
        else if (this.rootT > 1500 && Math.abs(p.x - this.x) < 56 && p.onGround && SW.Totem) { z.add(new SW.Totem(p.x + p.face * 14, p.y, 7)); sfx('zap'); }
        else if (this.rootT % 600 === 599) G.toast(W('S + U, close to him: the totem', 'S + U，靠近他：图腾'), GOLD);
      }
    }
    * still(p) {
      for (let i = 0; i < 170; i++) {
        this.face2(p); this.vx = 0; this.forcePose = ['cast', 0];
        if (++this.calm % 30 === 0 && this.rocks < 4) { this.rocks++; sfx('blip', 300 + this.rocks * 70); }
        if (this.rocks >= 4) { yield* this.bull(p); return; }
        if (this.taken >= 5) { this.taken = 0; yield* this.slip(p); return; }
        yield;
      }
    }
    // the old man is not where the fist arrives
    * slip(p) { const d = p.x >= this.x ? -1 : 1, x1 = this.x + d * 54, room = x1 > this.lo + 6 && x1 < this.hi - 6; yield* this.hop(room ? x1 : p.x - d * 46, this.y, 12, 14); this.face2(p); yield* this.swing('a2', 18, 44, 5, { step: 1.2, col: EARTH }); }
    * bull(p) { this.face2(p); this.vx = 0; this.tele = 24; this.forcePose = ['cast', 1]; sfx('charge'); yield* waitN(24); this.rocks = 0; this.calm = 0; sfx('heavy'); fx.shake(4, 12); this.bulls.push({ x: this.x + this.face * 22, vx: this.face * 5, t: 0 }); this.forcePose = ['a4', 1]; yield* waitN(26); this.forcePose = null; }
    * swamp(p) { this.face2(p); this.vx = 0; this.tele = 30; this.forcePose = ['special', 0]; sfx('charge'); yield* waitN(30); this.mud = 420; this.mudX = clamp(p.x, this.lo + 40, this.hi - 40); this.mudIn = 0; this.mudOut = 0; sfx('land'); if (!this.t2) { this.t2 = 1; this.say('Patience breaks all things.', '耐心，磨得穿一切。', 110); G.toast(W('The swamp slows you. Get out of it', '沼泽拖住你。走出去'), GOLD); }
      for (let i = 0; i < 150; i++) { this.face2(p); this.vx = this.face * 0.5; this.forcePose = ['walk', Math.floor(i / 9) % C.frames(this.sheet, 'walk')]; if (Math.abs(p.x - this.x) < 40) break; yield; } this.vx = 0; this.forcePose = null; if (Math.abs(p.x - this.x) < 52) yield* this.swing('a3', 18, 46, 6, { step: 1, col: EARTH, kx: 4 }); }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.face2(p); const n = this.nn = (this.nn || 0) + 1;
        if (this.rooted) { yield* this.hold(100, 'cross'); yield* this.bull(p); continue; }
        if (this.hp < this.hpMax * 0.66 && n % 3 === 0 && this.mud <= 0) yield* this.swamp(p);
        else if (n % 2) yield* this.still(p);
        else { yield* this.near(p, 42, 90); yield* this.swing('sweep', 18, 48, 5, { low: 1, ky: -3, col: EARTH }); }
        this.forcePose = null; yield* waitN(24);
      }
    }
    under(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      if (this.mud > 0) { const k = Math.min(1, this.mud / 40, (420 - this.mud) / 30), mx = Math.round(this.mudX - bx), w = Math.round(46 * k); c.globalAlpha = 0.85; R(c, '#2e3a22', mx - w, gy - 2, w * 2, 4); R(c, '#4a5a2c', mx - w + 3, gy - 3, w * 2 - 6, 2); c.globalAlpha = 1; for (let i = 0; i < 7; i++) { const rx = mx - w + 6 + ((i * 29) % Math.max(1, w * 2 - 12)); R(c, '#6a8a3a', rx, gy - 8 - (i % 3) * 2, 1, 6 + (i % 3) * 2); if ((t + i * 13) % 40 < 8) R(c, '#9ab86a', rx + 3, gy - 5 - ((t + i * 13) % 40) / 2, 2, 2); } }
      if (this.rooted) for (let i = -3; i <= 3; i++) { if (!i) continue; R(c, '#5a4630', Math.round(x + i * 5), Math.round(y - 2), 2, 3); R(c, '#3a2c1c', Math.round(x + i * 8), Math.round(y), 3, 2); }
    }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      for (let i = 0; i < this.rocks; i++) { const a = t * 0.07 + i * 1.57, rx = Math.round(x + this.face * 12 + Math.cos(a) * 8), ry = Math.round(y - 24 + Math.sin(a) * 5); R(c, '#2a2420', rx - 2, ry - 2, 5, 5); R(c, '#9a8a78', rx - 1, ry - 1, 3, 3); R(c, '#d8cab4', rx - 1, ry - 1, 1, 1); }
      for (const b of this.bulls) { const X = Math.round(b.x - bx), d = Math.sign(b.vx), a = 0.75 + 0.2 * Math.sin(b.t * 0.6); c.globalAlpha = a; R(c, '#3a3a44', X - 14, gy - 22, 28, 16); R(c, '#8a8a98', X - 13, gy - 21, 26, 13); R(c, '#c8c8d4', X - 12, gy - 21, 24, 2); R(c, '#6a6a78', X - 11, gy - 19, 14, 3); R(c, '#3a3a44', X + d * 12 - 4, gy - 18, 9, 12); R(c, '#a8a8b6', X + d * 12 - 3, gy - 17, 7, 9); R(c, '#ffffff', X + d * 16 - 1, gy - 20, 2, 4); R(c, '#ffffff', X + d * 10 - 1, gy - 21, 2, 4); R(c, '#3a3a44', X - 10, gy - 6, 4, 6); R(c, '#3a3a44', X + 6, gy - 6, 4, 6); c.globalAlpha = 1; }
      const p = G.player; if (this.frogs && p) { const px = Math.round(p.x - bx), py = Math.round(p.y - by), at = [[0, -34], [-6, -24], [5, -3]]; for (let i = 0; i < this.frogs; i++) { const h = (t + i * 9) % 26 < 6 ? 2 : 0; R(c, '#1e3a1a', px + at[i][0] - 2, py + at[i][1] - 2 - h, 5, 4); R(c, '#7ad06a', px + at[i][0] - 1, py + at[i][1] - 1 - h, 3, 2); R(c, '#ffffff', px + at[i][0] + 1, py + at[i][1] - 2 - h, 1, 1); } }
    }
  }

  // ================================================================ PYRA
  class Pyra extends Foe {
    static at(st) { const b = Foe.mk(Pyra, st, 'pyra', 262, { hp: 560, dmg: 8, speed: 2.1 }, 'pyra', W('PYRA', '派拉'), FIRE); Object.assign(b, { birds: [], sun: null, lastT: 0, rings: [] }); b.def.sub = W('Fire', '火'); return b; }
    floor() { return Math.round(this.hpMax * 0.08); }
    reached() { if (this.lastT) return; this.lastT = 1; this.gen = null; this.sun = null; this.birds.length = 0; this.def.sub = W('She comes through everything', '她什么都不管了'); G.toast(W('I: meet her', 'I：迎上去'), GOLD); G.state.energy = Math.max(G.state.energy, 100); }
    parry(atk, g) {
      const p = g.player; if (!this.lastT) return false;
      if (p.state === 'rush' || this.lastT > 480) { atk.dealt = atk.dmg; this.flashT = 8; sfx('explode'); fx.flash('#ffffff', 8); fx.shake(7, 18); G.hitstop = 9; fx.spark(this.x, this.y - 22, GOLD, 22, 3.4); fx.ring(this.x, this.y - 20, GOLD, 4, 60, 18); this.fell = 1; this.forcePose = ['fallen', 0]; X6.kael('Not quite hot enough. Yet.', '火候，还差一点。', 120); this.finish9(110, 80); this.forcePose = ['fallen', 0]; this.overTick = () => { this.forcePose = ['fallen', 0]; }; return true; }
      atk.dealt = 0; if (!this.tM || this.t - this.tM > 100) { this.tM = this.t; fx.text(this.x, this.y - 52, W('I: meet her head on', 'I：迎面撞上去'), GOLD); } return true;
    }
    landed(a) { if (a.wings && !this.t1) { this.t1 = 1; this.say('Too slow.', '太慢。', 70); } }
    extra(g, z, p) {
      const gy = this.stg.g; for (const r of this.rings) r.t++; this.rings = this.rings.filter(r => r.t < r.n);
      for (const b of this.birds) { b.x += b.vx; b.t++; if (!b.hit) { const r = this.hurtBox(b.x - 7, b.y - 5, 14, 10, 6, { kx: 4, ky: -1 }); if (r && r !== 'none') { b.hit = 1; b.gone = 1; fx.spark(b.x, b.y, FIRE, 12, 2.4); } } if (b.t % 2 === 0) fx.spark(b.x - Math.sign(b.vx) * 6, b.y, b.t % 4 ? FIRE : '#ffd24a', 1, 0.6); }
      this.birds = this.birds.filter(b => !b.gone && b.x > this.lo - 30 && b.x < this.hi + 30);
      const s = this.sun; if (s) { s.x += s.vx; s.t++; if (s.cd > 0) s.cd--; else { const r = this.hurtBox(s.x - 12, gy - 24, 24, 24, 11, { kx: 5, ky: -5, heavy: true }); if (r && r !== 'none') s.cd = 40; } if (s.t % 5 === 0) fx.spark(s.x + (s.t % 3) * 4 - 4, gy - 2, '#3a2a1a', 1, 0.4); if (s.x < this.lo - 26 || s.x > this.hi + 26) { fx.spark(s.x, gy - 16, FIRE, 24, 3); sfx('explode'); fx.shake(4, 12); this.sun = null; } }
      if (p.modeT > 0 && !this.tW) { this.tW = 1; X6.kael('Warming up.', '热身而已。', 80); }
      if (this.lastT) { this.lastT++; G.state.energy = Math.max(G.state.energy, 60); if (this.lastT % 4 === 0) fx.spark(this.x + (this.lastT % 9) - 4, this.y - 8 - (this.lastT % 5) * 6, this.lastT % 8 ? FIRE : '#ffd24a', 2, 1.2); if (Math.abs(p.x - this.x) < 20 && this.lastT % 40 === 0) this.hurtBox(this.x - 20, this.y - 34, 40, 34, 3, { kx: 5, ky: -2 }); if (this.lastT % 300 === 299) G.toast(W('I: Breaker Rush, straight into her', 'I：破阵冲，正面撞上去'), GOLD); }
    }
    * bird(p) { this.face2(p); this.vx = 0; this.tele = 20; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(20); this.forcePose = ['cast', 1]; sfx('swing'); this.birds.push({ x: this.x + this.face * 12, y: this.y - 20, vx: this.face * 4.4, t: 0 }); yield* waitN(22); this.forcePose = null; }
    * wings(p) { this.face2(p); this.vx = 0; this.tele = 28; this.forcePose = ['charge', 0]; sfx('charge'); yield* waitN(28); this.forcePose = ['special', 1]; sfx('explode'); fx.shake(3, 10); this.rings.push({ t: 0, n: 16, r: 54 }); const hs = new Set(); for (let i = 0; i < 6; i++) { const a = { team: 'enemy', x: this.x - 50, y: this.y - 52, w: 100, h: 52, dmg: 7, kx: 6, ky: -2.6, hitSet: hs, srcX: this.x, src: this, heavy: true, wings: 1 }; SW.strike(G, a); if (a.result === 'hit') this.landed(a); yield; } yield* waitN(18); this.forcePose = null; }
    * solar(p) {
      const far = p.x < (this.lo + this.hi) / 2 ? this.hi - 14 : this.lo + 14; yield* this.hop(far, this.y, 30, 22); this.face2(p); this.vx = 0; this.tele = 44; this.forcePose = ['charge', 0]; sfx('charge'); if (!this.t3) { this.t3 = 1; G.toast(W('The sun crosses the whole floor. Over it: K', '那个太阳会走完整个场子。从上面过去：K'), GOLD); }
      yield* waitN(44); this.forcePose = ['special', 1]; sfx('heavy'); fx.shake(4, 14); this.sun = { x: this.x + this.face * 24, vx: this.face * 1.15, t: 0, cd: 0 };
      for (let i = 0; i < 400 && this.sun; i++) { this.face2(p); const want = this.sun.x - this.sun.vx * 34; this.vx = clamp(want - this.x, -0.9, 0.9); this.forcePose = ['walk', Math.floor(i / 8) % C.frames(this.sheet, 'walk')]; if (i % 90 === 60) { this.vx = 0; yield* this.bird(p); } yield; } this.vx = 0; this.forcePose = null;
    }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.face2(p); const n = this.nn = (this.nn || 0) + 1, d = Math.abs(p.x - this.x);
        if (this.lastT) { this.face2(p); this.vx = this.face * 0.75; this.forcePose = ['walk', Math.floor(this.t / 8) % C.frames(this.sheet, 'walk')]; yield; continue; }
        if (this.hp < this.hpMax * 0.55 && n % 4 === 0 && !this.sun) yield* this.solar(p);
        else if (d < 54 && n % 2) yield* this.wings(p);
        else if (d > 110) { yield* this.bird(p); if (this.hp < this.hpMax * 0.7) yield* this.bird(p); }
        else if (n % 3 === 0) { yield* this.near(p, 70, 60); yield* this.swing('a3', 18, 80, 7, { col: FIRE, kx: 4, step: 1 }); }
        else { yield* this.near(p, 40, 80); yield* this.swing('a1', 16, 42, 5, { col: FIRE, step: 1.2 }); this.face2(p); yield* this.swing('a2', 10, 42, 6, { col: FIRE, step: 1.4, kx: 4 }); }
        this.forcePose = null; yield* waitN(this.hp < this.hpMax * 0.5 ? 32 : 42);
      }
    }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      for (const r of this.rings) { const q = r.t / r.n; c.globalAlpha = 1 - q; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, rr = r.r * (0.25 + 0.75 * q), fx2 = Math.round(x + Math.cos(a) * rr), fy = Math.round(y - 22 + Math.sin(a) * rr * 0.7); R(c, i % 2 ? FIRE : '#ffd24a', fx2 - 1, fy - 2, 3, 4); R(c, '#ffffff', fx2, fy - 1, 1, 1); } c.globalAlpha = 1; }
      for (const b of this.birds) { const X = Math.round(b.x - bx), Yy = Math.round(b.y - by), d = Math.sign(b.vx), f = (b.t >> 2) % 2; art.glow(c, X, Yy, 9, FIRE, 0.6); R(c, '#b0401a', X - 5, Yy - 2, 10, 5); R(c, FIRE, X - 4, Yy - 1, 8, 3); R(c, '#ffd24a', X + d * 3 - 1, Yy - 1, 3, 2); R(c, '#7fd8ff', X - 1, Yy, 2, 1); R(c, FIRE, X - d * 2 - 2, Yy - 5 + f * 6, 5, 3); R(c, '#ffd24a', X + d * 6, Yy, 2, 1); }
      const s = this.sun; if (s) { const X = Math.round(s.x - bx), k = Math.min(1, s.t / 14), rr = Math.round(13 * k); art.glow(c, X, gy - 14, 30, FIRE, 0.55); for (let i = -rr; i <= rr; i++) { const h = Math.round(Math.sqrt(rr * rr - i * i)); R(c, '#b0401a', X + i, gy - 14 - h, 1, h * 2); if (h > 2) R(c, i % 2 ? FIRE : '#ff9a4a', X + i, gy - 13 - h, 1, h * 2 - 2); if (h > 6) R(c, '#ffd24a', X + i, gy - 9 - h, 1, h * 2 - 10); } R(c, '#7fd8ff', X - 3, gy - 17, 6, 6); R(c, '#ffffff', X - 1, gy - 15, 2, 2); for (let i = 0; i < 4; i++) R(c, '#1a1010', X - 12 + i * 7 + (t >> 2) % 3, gy - 1, 4, 2); }
    }
  }

  // ================================================================ NYRA, on the open floor
  class Nyra9 extends SW.nyraFight.Nyra {
    static at(st) { const b = C.FilmBoss.make(Nyra9, 'tl_nyra9', { name: W('NYRA', '妮拉'), sub: '', sheet: D.heroes.nyra.sheetArmed || D.heroes.nyra.sheet, hp: 560, dmg: 7, speed: 2, xp: 110, creds: 0, boss: 'nyra', idle: 28, w: 14, h: 32 }, st.X(258), st.g, G.state.tale.nyra9Lost); Object.assign(b, { stg: st, key: 'nyra9', col: ICE, lo: st.X(LO), hi: st.X(HI), part: 1, _3: 1, open: 0, met: 0, forks: [], rings: [] }); b.subs(); return b; }
    subs() { this.def.sub = this.last ? W('On the beat', '拍子，对齐了') : W('She is counting him', '她在数他的拍子'); }
    floor() { return Math.round(this.hpMax * 0.3); }
    onWin() { T.run.lost_nyra9 = true; }
    parry(atk) {
      if (this.open > 0 || this.last) return false;
      if (this.deaf()) { if (!this.tD) { this.tD = 1; this.say('That does not have a time.', '这……没有拍子。', 90); X6.kael('Deepline doesn\'t have a time.', '深线，没有拍子。', 100); } return false; }
      if (++this.met > 3) { this.met = 0; this.open = 56; this.gen = this.stagger2(44); fx.text(this.x, this.y - 52, W('through', '打中了'), GOLD); return false; }
      atk.dealt = 0; this.meet = 12; this.face2(G.player); sfx('perfect'); fx.slash(this.x + this.face * 6, this.y - 24, this.face, 2, ICE, 20); fx.spark(this.x + this.face * 14, this.y - 22, '#ffffff', 5, 1.4);
      if (!this.t1) { this.t1 = 1; fx.text(this.x, this.y - 52, W('she has his time', '她数出了他的拍子'), ICE); G.toast(W('She meets three. Overcharge (S + O) has no beat to count', '她接得住三下。过载（S + O）没有拍子可数'), GOLD); } return true;
    }
    * shatter(p) { this.face2(p); this.vx = 0; this.tele = 30; this.forcePose = ['special', 0]; yield* waitN(30); this.forcePose = ['special', 1]; sfx('heavy'); fx.shake(4, 14); const d = this.face; for (let i = 0; i < 14; i++) { const x = this.x + d * (24 + i * 20); if (x < this.lo - 8 || x > this.hi + 8) break; this.forks.push({ x, n: 14 + i * 4 }); } yield* waitN(46); this.forcePose = null; }
    // the beat is found: three sung arcs of frost, and he is on one knee (the film's finish follows)
    turn(p) {
      this.gen = null; this.flashT = 0; this.fell = 0; this.stun = 0; this.met = 0; this.open = 0; G.zone.shots.length = 0; const me = this, st = this.stg; if (p.state === 'hurt') p.enter('idle');
      this.last = 1; this.invuln = 1e9; this.subs(); let n = 0; const X0 = p.x;
      const tick = () => {
        n++; me.flashT = 0; p.vx = 0; p.invuln = 30; me.face2(p);
        if (n === 8) me.say('You are on the beat now.', '拍子，对齐了。', 110);
        if (n < 40) { me.forcePose = ['guard', 0]; return; }
        if (n === 40 || n === 64 || n === 88) { sfx('tele'); me.rings.push({ x: me.x, y: st.g - 16, t: 0, n: 30, r: 90 + (n - 40) * 2 }); fx.ring(me.x, st.g - 16, ICE, 4, 90, 24); fx.shake(3, 10); if (p.onGround) { p.x = clamp(p.x + (p.x >= me.x ? 7 : -7), st.X(LO), st.X(HI)); } fx.spark(p.x, p.y - 20, ICE, 10, 2); }
        me.forcePose = ['cast', n < 100 ? 0 : 1]; p.state = 'hurt'; p.st = 0; X4.pose(p, n > 92 ? 'kneel' : 'stagger');
        if (n === 92) { G.state.hp = Math.min(G.state.hp, Math.max(12, Math.round(p.hpMax() * 0.3))); sfx('heavy'); fx.dust(p.x, p.y, 4); }
      };
      this.leave(150, () => { G.addXP(90); delete G.state.tale.nyra9Lost; T.run.lost_nyra9 = false; p.enter('idle'); }); this.overTick = tick;
    }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.alpha = 1; this.line = null; this.face2(p); const d = Math.abs(p.x - this.x), n = this.nn = (this.nn || 0) + 1, tm = live(z);
        if (tm) { this.face = tm.x >= this.x ? 1 : -1; this.tele = 20; this.forcePose = ['cast', 0]; yield* waitN(20); this.forcePose = ['cast', 1]; sfx('perfect'); this.ring(70); fx.spark(tm.x, tm.y - 14, ICE, 14, 2.4); fx.debris(tm.x, tm.y - 12, '#7c8494', 4); tm.life = 1; if (!this.tT) { this.tT = 1; this.say('It zaps every four heartbeats. Clocks are easy.', '它每四拍响一次。钟，最好数。', 130); } yield* waitN(24); continue; }
        if (n % 4 === 0) yield* this.winter(p); else if (n % 4 === 2) yield* this.shatter(p);
        else if (d < 52 && Math.random() < 0.55) yield* this.pulse(p); else if (d > 100 || Math.random() < 0.5) yield* this.step(p);
        else { yield* this.near(p, 40, 70); yield* this.swing('a1', 18, 42, 7, { step: 1.2 }); this.face2(p); yield* this.swing('a2', 9, 42, 7, { step: 1.4 }); }
        this.forcePose = null; this.face2(p); yield* waitN(28);
      }
    }
  }

  // ================================================================ ALDRIC
  class Wall {
    constructor(boss, x, dir) { Object.assign(this, { boss, x, y: boss.stg.g, dir, hp: 64, hp0: 64, t: 0, h: 0, hittable: true, tl: true, _3: 1 }); }
    box() { return { x: this.x - 9, y: this.y - 40, w: 18, h: 40 }; }
    takeHit(atk, g) { if (this.gone) return 'none'; const p = g.player, d = atk.dmg * (p.modeT > 0 ? 2 : 1); this.hp -= d; atk.dealt = d; this.flashT = 4; fx.debris(this.x, this.y - 20, '#8a8e9a', 2); sfx('block'); if (this.hp <= 0) this.fall(true); return 'hit'; }
    fall(byHand) { if (this.gone) return; this.gone = true; this.hittable = false; fx.debris(this.x, this.y - 30, '#8a8e9a', 6); fx.debris(this.x, this.y - 12, '#5a5e6a', 5); fx.spark(this.x, this.y - 20, '#ffffff', 12, 2.6); sfx('explode'); fx.shake(4, 12); this.boss.wall = null; if (byHand) fx.text(this.x, this.y - 48, W('through the wall', '墙破了'), GOLD); }
    update(g) {
      if (this.gone || g.busy()) return; this.t++; if (this.flashT > 0) this.flashT--; this.h = Math.min(40, this.h + 2); const p = g.player, b = this.boss; if (b.over) { this.fall(false); return; }
      if (this.h >= 40) this.x += this.dir * 0.5;
      if (p && !p.dead && Math.abs(p.x - this.x) < 13 && p.y > this.y - 40) { p.x = this.x + this.dir * 13; if (p.x <= b.lo + 2 || p.x >= b.hi - 2) { b.hurtBox(p.x - 10, p.y - 30, 20, 30, 8, { kx: 0, ky: -2 }); this.fall(false); } }
      if (this.t > 330 || this.x < b.lo + 8 || this.x > b.hi - 8) this.fall(false);
    }
    draw(c, cam) { const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y), h = Math.round(this.h); for (let r = 0; r < h; r += 8) { const o = (r / 8) % 2 ? 3 : 0, col = this.flashT > 0 ? '#ffffff' : '#7c8494'; R(c, '#2a2e3a', x - 9, y - r - 8, 18, 8); R(c, col, x - 8 + o, y - r - 7, 8, 6); R(c, this.flashT > 0 ? '#ffffff' : '#9aa2b4', x + o, y - r - 7, 8 - o, 6); R(c, '#c8ccd8', x - 8, y - r - 7, 16, 1); } const k = Math.max(0, this.hp / this.hp0); R(c, '#05060c', x - 9, y - h - 5, 18, 3); R(c, OATH, x - 8, y - h - 4, Math.round(16 * k), 1); }
  }
  class Aldric extends Foe {
    static at(st) { const b = Foe.mk(Aldric, st, 'aldric', 270, { hp: 480, dmg: 10, speed: 1.5 }, 'aldric', W('ALDRIC', '奥德瑞'), OATH); Object.assign(b, { sigil: 0, waves: [], blades: [], wall: null }); b.def.sub = W('The oath: nothing held back', '誓言：不留手'); return b; }
    floor() { return Math.round(this.hpMax * 0.15); }
    reached() { if (this.endT) return; this.endT = 1; this.sigil = 0; this.waves.length = 0; this.blades.length = 0; if (this.wall) this.wall.fall(false); this.say('...', '……', 60); this.finish9(46, 100); }
    parry(atk, g) {
      const p = g.player;
      if (this.sigil > 0) { atk.dealt = 0; this.sigil = 0; sfx('perfect'); fx.ring(this.x + this.face * 14, this.y - 24, OATH, 4, 40, 14); fx.flash(OATH, 4); G.hitstop = 5; this.gen = this.answer(p); return true; }
      if (G.zone.shots.some(s => s.team === 'player' && !s.gone && Math.abs(s.x - this.x) < 22)) { atk.dealt = 0; fx.spark(this.x + this.face * 6, this.y - 24, '#ffffff', 6, 2); if (!this.tS) { this.tS = 1; this.say('Steel.', '钢。', 60); X6.kael('Yeah. I noticed.', '嗯。看出来了。', 80); } return true; }
      if (!(p.modeT > 0) && !atk.heavy && p.state !== 'rush' && !atk.kaelPierce) { atk.dmg = Math.max(1, Math.round(atk.dmg * 0.65)); if (!this.tH && (this.hurtN || 0) >= 2) { this.tH = 1; X6.kael('...Ow.', '……疼。', 60); G.toast(W('Fists on steel do less. Overcharge: S + O', '拳头打在钢上要打折。过载：S + O'), GOLD); } }
      return false;
    }
    // the sigil gives it back: the whole blade
    * answer(p) { this.face2(p); this.vx = 0; this.forcePose = ['a3', 0]; yield* waitN(7); sfx('heavy'); fx.slash(this.x + this.face * 20, this.y - 22, this.face, 2, OATH, 50); const hs = new Set(); for (let i = 0; i < 6; i++) { this.forcePose = ['a3', 1]; this.strike(76, 34, 9, hs, { kx: 7, ky: -3, heavy: true }); yield; } this.forcePose = ['a3', 2]; yield* waitN(22); this.forcePose = null; }
    extra(g, z, p) {
      const gy = this.stg.g; if (this.sigil > 0) this.sigil--;
      for (const w of this.waves) { w.x += w.vx; w.t++; if (!w.hit) { const r = this.hurtBox(w.x - 7, gy - 13, 14, 13, 6, { kx: 4, ky: -5 }); if (r && r !== 'none') w.hit = 1; } if (w.t % 2 === 0) { fx.debris(w.x, gy - 3, '#8a8e9a', 1); } }
      this.waves = this.waves.filter(w => w.x > this.lo - 20 && w.x < this.hi + 20);
      for (const b of this.blades) { b.t++; if (b.t === b.at) { sfx('zap'); fx.shake(4, 10); fx.flash(OATH, 3); fx.ring(b.x, gy, OATH, 4, 34, 14); fx.debris(b.x, gy - 4, '#8a8e9a', 3); this.hurtBox(b.x - 11, gy - 80, 22, 80, 7, { kx: 3, ky: -3, heavy: true }); } }
      this.blades = this.blades.filter(b => b.t < b.at + 16);
    }
    * cleave(p) { this.face2(p); this.vx = 0; this.tele = 26; this.forcePose = ['a4', 0]; sfx('charge'); yield* waitN(26); this.forcePose = ['a4', 1]; sfx('heavy'); fx.shake(6, 14); this.waves.push({ x: this.x + this.face * 20, vx: this.face * 3.3, t: 0 }); yield* waitN(26); this.forcePose = null; }
    * ward(p) { this.face2(p); this.vx = 0; this.sigil = 84; sfx('charge'); if (!this.tG) { this.tG = 1; G.toast(W('The sigil gives a blow back. Wait it out', '金印会把打上去的还回来。等它散'), GOLD); } for (let i = 0; i < 84 && this.sigil > 0; i++) { this.face2(p); this.forcePose = ['guard', 0]; yield; } this.forcePose = null; }
    * wheel(p) { yield* this.near(p, 46, 70); for (let k = 0; k < 4; k++) { this.face2(p); yield* this.swing(['a2', 'a4', 'a1', 'a4'][k], k ? 7 : 18, 52, 4, { step: 2.4, col: OATH, kx: 3 }); } yield* waitN(26); }
    * seawall(p) {
      this.face2(p); this.vx = 0; this.tele = 30; this.forcePose = ['special', 0]; sfx('charge'); yield* waitN(30); const dir = this.face; this.wall = C.add(this.stg, new Wall(this, clamp(this.x + dir * 34, this.lo + 20, this.hi - 20), dir)); sfx('heavy'); fx.shake(4, 12);
      if (!this.tW) { this.tW = 1; G.toast(W('The sea wall: break it. Then move: three blades', '海墙：打破它。然后挪开：三道光刃'), GOLD); }
      for (let i = 0; i < 170 && this.wall; i++) { this.face2(p); this.vx = this.face * 0.5; this.forcePose = ['walk', Math.floor(i / 9) % C.frames(this.sheet, 'walk')]; yield; }
      this.vx = 0; this.forcePose = ['special', 1]; sfx('awaken'); for (let k = 0; k < 3; k++) { this.blades.push({ x: clamp(p.x + (k - 1) * 4, this.lo, this.hi), t: 0, at: 30 }); yield* waitN(24); } yield* waitN(40); this.forcePose = null;
    }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.face2(p); const n = this.nn = (this.nn || 0) + 1, d = Math.abs(p.x - this.x);
        if (p.state === 'hurt' && n % 2) { yield* this.hold(44); continue; }   // he does not cut a man who is down
        if (this.hp < this.hpMax * 0.55 && n % 5 === 0 && !this.wall) yield* this.seawall(p);
        else if (n % 4 === 1) yield* this.ward(p);
        else if (d > 96 || n % 4 === 3) yield* this.cleave(p);
        else if (n % 4 === 2) yield* this.wheel(p);
        else { yield* this.near(p, 48, 80); yield* this.swing('a1', 20, 54, 6, { col: OATH, step: 1.4 }); this.face2(p); yield* this.swing('a3', 14, 58, 8, { col: OATH, step: 1.6, kx: 5, ky: -2, heavy: true }); }
        this.forcePose = null; yield* waitN(this.hp < this.hpMax * 0.5 ? 28 : 38);
      }
    }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      if (this.sigil > 0) { const X = Math.round(x + this.face * 14), Yy = Math.round(y - 24), k = Math.min(1, this.sigil / 10, (84 - this.sigil) / 6 + 0.2); c.globalAlpha = k; art.glow(c, X, Yy, 20, OATH, 0.4); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t * 0.03; R(c, i % 3 ? OATH : '#ffffff', Math.round(X + Math.cos(a) * 12), Math.round(Yy + Math.sin(a) * 14), 2, 2); } R(c, '#ffffff', X, Yy - 9, 1, 18); R(c, OATH, X - 3, Yy - 4, 7, 1); c.globalAlpha = 1; }
      for (const w of this.waves) { const X = Math.round(w.x - bx); R(c, '#2a2e3a', X - 6, gy - 11, 12, 11); R(c, '#9aa2b4', X - 5, gy - 10, 10, 9); R(c, OATH, X - 5, gy - 11, 10, 1); R(c, '#ffffff', X - 2, gy - 13 - (w.t % 4), 3, 3); }
      for (const b of this.blades) { const X = Math.round(b.x - bx); if (b.t < b.at) { if ((b.t >> 2) % 2) { c.globalAlpha = 0.5; R(c, OATH, X, 0, 1, gy); c.globalAlpha = 1; } R(c, OATH, X - 10, gy - 1, 21, 1); } else { const q = (b.t - b.at) / 16; c.globalAlpha = 1 - q; R(c, OATH, X - 5, 0, 10, gy); R(c, '#ffffff', X - 2, 0, 4, gy); c.globalAlpha = 1; } }
    }
  }

  // ================================================================ the last of it: Storm Pierce
  class Last extends Foe {
    static at(st) { const b = Foe.mk(Last, st, 'aldric', 284, { hp: 9999, dmg: 8, speed: 1.6 }, 'pierce', W('ALDRIC', '奥德瑞'), OATH); b.def.sub = W('Everything on the blade', '全部压在这一刀上'); b.tries = 0; return b; }
    parry(atk, g) {
      if (atk.kaelPierce && !this.coming) { atk.dealt = 0; if (!this.tN || this.t - this.tN > 70) { this.tN = this.t; fx.text(this.x, this.y - 54, W('as he comes in', '等他冲过来'), GOLD); } return true; }
      if (atk.kaelPierce) { atk.dealt = 0; this.flashT = 8; G.hitstop = 10; fx.flash('#ffffff', 6); fx.shake(6, 14); sfx('zap'); this.gen = null; this.forcePose = ['a2', 0]; this.finish9(12, 120); this.overTick = () => { this.forcePose = ['a2', 0]; }; return true; }
      atk.dealt = 0; if (!this.tB || this.t - this.tB > 90) { this.tB = this.t; fx.text(this.x, this.y - 54, W('W + U: Storm Pierce', 'W + U：雷穿'), GOLD); } return true;
    }
    extra(g, z, p) { const S = g.state; S.energy = Math.max(S.energy, 60); S.hp = Math.max(S.hp, 24); if (p.cd && !p._kPierce) p.cd.wu = 0; }
    under(c, x, y) { const t = this.t; art.glow(c, Math.round(x), Math.round(y - 22), 22 + (t % 20 < 10 ? 2 : 0), OATH, 0.3); }
    * plan(z, p) {
      for (; ;) {
        this.face2(p); this.vx = 0; this.forcePose = ['charge', 0]; sfx('charge'); yield* waitN(this.tries ? 50 : 70);
        this.coming = 1; for (let i = 0; i < 200; i++) { this.face2(p); if (Math.abs(p.x - this.x) < 44) break; this.vx = this.face * 1.5; this.forcePose = ['dash', 0]; if (i % 3 === 0) fx.ghost(this.sheet, 'dash', 0, this.x, this.y, this.face < 0); yield; }
        yield* this.swing('a2', 12, 56, 8, { col: OATH, step: 2, kx: 6, ky: -3, heavy: true }); this.coming = 0; this.tries++;
        if (this.tries === 1) this.say('Stand up.', '站起来。', 70); if (this.tries % 2 === 0) G.toast(W('W + U as he comes in: all of it, into one point', '他冲过来时按 W + U：全部，放进一个尖里'), GOLD);
        yield* this.hop(p.x < (this.lo + this.hi) / 2 ? this.hi - 20 : this.lo + 20, this.y, 20, 22); yield* waitN(20);
      }
    }
  }

  // ---------------------------------------------------------------- the kinds
  const bout = (key, Cls, x0, music, en, zh) => ({
    start(z) {
      if (T.run['lost_' + key]) { T.run['lost_' + key] = false; G.state.tale[key + 'Lost'] = (G.state.tale[key + 'Lost'] || 0) + 1; }
      const st = X9.begin(z, key, x0), s = T.run.st, b = z.add(Cls.at(st)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music(music);
      b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(40); })(); if (en) G.toast(W(en, zh), GOLD);
    },
    tick() { }
  });
  T.KINDS.hollis = bout('hollis', Hollis, 160, 'boss', 'Hit him and his stones fall. Jump the bull', '打中他，石头就掉。牛冲过来就跳');
  T.KINDS.pyra = bout('pyra', Pyra, 196, 'boss', 'Jump the firebird, or guard it: S', '火鸟来了就跳，或者挡：S');
  T.KINDS.nyra9 = bout('nyra9', Nyra9, 196, 'boss', 'She cuts what she hears', '她听得见的，都砍得掉');
  T.KINDS.aldric = bout('aldric', Aldric, 200, 'boss', 'Jump the wave along the floor', '地上的石浪：跳过去');
  T.KINDS.pierce = bout('pierce', Last, 190, 'boss', 'W + U: Storm Pierce', 'W + U：雷穿');
  SW.bowlFight = { Hollis, Pyra, Nyra9, Aldric, Last, Wall };
})();
