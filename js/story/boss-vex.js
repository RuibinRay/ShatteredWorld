'use strict';
// Shattered Worlds - VEX, twice (chapter 2, film episode 2), in the yard of the film (js/story/ch02-stage.js).
//   { kind: 'vexbout' }   the morning. Kael wears the tin jacket. The red fist is the plus: it pushes his spark darts back
//                         at him. The blue fist is the minus: it pulls at every plate on him, into a punch. The bet is lost,
//                         as in the film: whatever happens, the fight ends in the film's own ending of it (no game over).
//   { kind: 'vexboss' }   the evening. No tin, no charging.
//       1  THE FISTS          the pull finds nothing. Vex fights with both fists, the scrap that hangs in the air, and the push.
//       2  THE IRON STORM     three rings of iron turn round Vex and fly outward: jump the low ones, stand still under the
//                             high ones. Nobody gets through them with fists. The crane does it: stick to its iron leg
//                             (hold toward it, W up), out along the arm to the cable (A), and the film goes on from there.
// Losing the evening starts again at the part reached (state.tale.vex); Vex tires a little after each loss.
// Also here: C.FilmBoss, what the bosses of this chapter share (js/story/boss-vesper.js uses it too).
(function () {
  const SW = window.SW, C = SW.ch2, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input, MV = window.MV;
  if (!C || !SW.Boss || !SW.film) return;
  const E2 = MV.ep2, W = Y.W, R = art.rect, RED = '#ff5a4a', BLUE = '#5aa0ff', GOLD = '#ffe27a', clamp = SW.clamp, sfx = C.sfx, rand = (a, b) => a + Math.random() * (b - a);
  const HARD = { easy: 0.75, medium: 1, hard: 1.1, nightmare: 1.2 };
  const level = () => (SW.difficulty && SW.difficulty.cur && SW.difficulty.cur() ? SW.difficulty.cur().id : 'medium');
  function make(Cls, key, def, x, y) { const E = D.enemies, had = E[key]; E[key] = def; try { return new Cls(key, x, y); } finally { if (had) E[key] = had; else delete E[key]; } }
  const waitN = function* (n) { for (let i = 0; i < n; i++) yield; };

  // ---------------------------------------------------------------- what the bosses of this chapter share
  class FilmBoss extends SW.Boss {
    static make(Cls, key, def, x, y, lost) { const b = make(Cls, key, def, x, y); b.hpMax = b.hp = Math.round(def.hp * (HARD[level()] || 1) * Math.max(0.4, 1 - 0.13 * (lost || 0))); b.tl = true; return b; }
    say(en, z, n) { Y.say(this, W(en, z), n || 90); }
    stagger() { }
    die() { }
    floor() { return 0; }                                  // his health does not go below this
    reached() { }                                          // ... and what happens when it gets there
    takeHit(atk, g) {
      if (this.over || this.changing || this.invuln > 0) return 'none';
      if (this.parry && this.parry(atk, g)) return 'block';
      const lo = this.floor(); this.flashT = 5; atk.dealt = atk.dmg; this.hp = Math.max(lo, this.hp - atk.dmg); this.hurtN = (this.hurtN || 0) + 1; this.lastHurt = this.t;
      if (!this.gen && !this.air) { this.stun = Math.max(this.stun, 9); this.vx = (atk.kx || 0) * 0.3; }
      if (this.hp <= lo && !this.changing) { this.hp = lo; this.reached(); }
      return 'hit';
    }
    update(g, z) {
      if (this.bub && --this.bub.t <= 0) this.bub = null;
      if (this.over) { this.t++; this.vx = this.vy = 0; if (this.overTick) this.overTick(); return; }
      if (g.busy()) return;
      if (this.air && g.player && !g.player.dead) { this.t++; if (this.flashT > 0) this.flashT--; if (this.tele > 0) this.tele--; if (this.invuln > 0) this.invuln--; this.think(g, z, g.player); return; }
      super.update(g, z); this.x = clamp(this.x, this.lo, this.hi);
    }
    think(g, z, p) {
      if (p.dead) { if (this.onWin) this.onWin(); this.vx = 0; this.forcePose = ['cheer', 0]; return; }
      if (!this.gen) { this.forcePose = null; this.vx = 0; this.gen = this.plan(z, p); }
      const r = this.gen.next(); if (r.done) { this.gen = null; this.forcePose = null; }
    }
    face2(p) { this.face = p.x >= this.x ? 1 : -1; }
    * near(p, reach, n) { for (let i = 0; i < n; i++) { this.face2(p); if (Math.abs(p.x - this.x) < reach) break; this.vx = this.face * this.def.speed; this.forcePose = ['run', Math.floor(this.runT / 5) % art.frames(this.sheet, 'run')]; yield; } this.vx = 0; this.forcePose = null; }
    * back(p, n, sp) { for (let i = 0; i < n; i++) { this.face2(p); this.vx = -this.face * (sp || 1.6); this.forcePose = ['run', Math.floor(this.t / 5) % art.frames(this.sheet, 'run')]; yield; } this.vx = 0; this.forcePose = null; }
    * hop(x1, y1, h, n) { const x0 = this.x, y0 = this.y; x1 = clamp(x1, this.lo, this.hi); this.air = true; for (let i = 1; i <= n; i++) { const k = i / n; this.x = x0 + (x1 - x0) * k; this.y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * h; this.vx = this.vy = 0; this.forcePose = [k < 0.5 ? 'jump' : 'fall', 0]; yield; } this.air = false; this.y = y1; fx.dust(this.x, this.y, 4); sfx('land'); this.forcePose = null; }
    strike(reach, h, dmg, hs, ex) { return SW.strike(G, Object.assign({ team: 'enemy', x: this.face > 0 ? this.x - 8 : this.x + 8 - reach, y: this.y - h, w: reach, h, dmg, kx: 2.6, hitSet: hs, srcX: this.x, src: this }, ex || {})); }
    * swing(pose, wind, reach, dmg, ex) { const hs = new Set(), col = (ex && ex.col) || this.col; this.vx = 0; this.tele = wind; this.forcePose = [pose, 0]; yield* waitN(wind); sfx(ex && ex.heavy ? 'heavy' : 'swing'); fx.slash(this.x + this.face * 8, this.y - 20, this.face, 1, col, 20); for (let i = 0; i < 6; i++) { this.forcePose = [pose, 1]; this.x += this.face * (ex && ex.step || 0.6); this.strike(reach, 32, dmg, hs, ex); yield; } this.forcePose = [pose, 2]; yield* waitN(9); this.forcePose = null; }
    pose() { return this.forcePose || super.pose(); }
    draw(ctx, cam) {
      const x = this.x - cam.x, y = this.y - cam.y, ps = this.pose();
      if (this.under) this.under(ctx, x, y);
      C.pic(ctx, this.sheet, ps[0], ps[1], x, y, this.face < 0, { alpha: this.alpha === undefined ? 1 : this.alpha, flash: this.flashT > 0 || (this.tele > 0 && (this.tele >> 2) % 2 === 0) });
      if (this.over2) this.over2(ctx, x, y);
      if (this.tele > 0) SW.text(ctx, '!', Math.round(x), Math.round(y - 46), '#ffe040', { align: 'center' });
      if (this.bub) Y.bubble(ctx, this, cam);
    }
    // a short stop, then the story goes on: the next beat is the film's scene that follows
    leave(wait, done) {
      this.over = true; this.hittable = false; T.run.busy = true; G.zone.shots.length = 0; let n = wait; const me = this;
      G.zone.add({ tl: true, x: 0, y: 0, draw() { }, update() { if (--n > 0 || G.busy()) return; this.gone = true; me.gone = true; G.boss = null; if (G.player.dead) { G.player.dead = false; G.state.hp = Math.max(1, G.state.hp); } C.full(); T.run.busy = false; if (done) done(); T.next(); } });
    }
  }
  C.FilmBoss = FilmBoss; C.make = make; C.wait = waitN;

  // ---------------------------------------------------------------- iron that flies
  class Iron extends SW.Shot {
    constructor(o) { super(Object.assign({ kind: 'iron', team: 'enemy', w: 12, h: 9, dmg: 7, life: 120, ghost: true, kx: 2.4, col: '#8a8e9a', big: 0 }, o)); this.spin = Math.floor(Math.random() * 8); }
    draw(c, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y), k = (this.t + this.spin) >> 2;
      if (this.glow) art.glow(c, x, y, 12, this.glow, 0.24);
      if (this.big) { const f = k % 2; R(c, '#141018', x - 11, y - 3 - f, 22, 7); R(c, '#704a2c', x - 10, y - 2 - f, 20, 5); R(c, '#b07a4a', x - 10, y - 2 - f, 20, 1); for (let i = 0; i < 3; i++) R(c, '#141018', x - 7 + i * 6, y - f, 2, 1); }
      else if (k % 2) { R(c, '#141018', x - 6, y - 2, 12, 5); R(c, this.col, x - 5, y - 1, 10, 3); R(c, '#d8dce4', x - 5, y - 1, 10, 1); }
      else { R(c, '#141018', x - 3, y - 5, 6, 10); R(c, this.col, x - 2, y - 4, 4, 8); R(c, '#d8dce4', x - 2, y - 4, 1, 8); }
    }
  }
  C.Iron = Iron;
  // the nearest raft in the air comes along when a piece is thrown, so that the scrap visibly comes from the yard
  const lend = (st, x) => { let b = null; for (const p of st.h.vy.pcs) if (p.a > 0 && (!b || Math.abs(p.hx + st.off - x) < Math.abs(b.hx + st.off - x))) b = p; if (!b) return null; b.a = 0; b.back = 90; return b; };

  const DEF = () => ({ name: W('VEX', '维克斯'), sub: '', sheet: D.heroes.vex.sheet, hp: 640, dmg: 8, speed: 1.15, xp: 90, creds: 0, boss: 'vex', idle: 30, w: 12, h: 30 });
  const F2 = 0.45;   // where the iron storm begins

  class Vex extends FilmBoss {
    static at(st, x, mode, part) {
      const b = FilmBoss.make(Vex, 'tl_vex', DEF(), st.X(x), st.g, mode === 'boss' ? G.state.tale.vexLost : 0); b.stg = st; b.mode = mode; b.col = RED; b.lo = st.X(1400); b.hi = st.X(1780); b.part = part || 1; b.fist = null; b.rings = [];
      if (b.part === 2) b.hp = Math.round(b.hpMax * F2); b.subs(); return b;
    }
    subs() { this.def.sub = this.mode === 'bout' ? W('Plus pushes. Minus pulls.', '正极推，负极拉。') : this.part === 2 ? W('The iron storm', '铁风暴') : W('Same deal', '老规矩'); }
    floor() { return Math.round(this.hpMax * (this.mode === 'bout' ? 0.4 : this.part === 1 ? F2 : 0.12)); }
    reached() { if (this.mode === 'bout') this.lose(); else if (this.part === 1) this.changing = 24; }
    onWin() { T.run.lostVex = true; }
    glow(col, n) { this.fist = { col, n }; }
    under(c, x, y) { if (this.fist) { const k = Math.min(1, this.fist.n / 12); art.glow(c, x + this.face * 9, y - 22, 20, this.fist.col, 0.35 * k); } }
    over2(c, x, y) { if (this.fist) { const f = this.fist, X = Math.round(x + this.face * 11), Yy = Math.round(y - 22); R(c, f.col, X - 2, Yy - 2, 5, 5); R(c, '#ffffff', X - 1, Yy - 1, 2, 2); if (--f.n <= 0) this.fist = null; } }
    update(g, z) {
      const st = this.stg; if (!g.busy()) for (const p of st.h.vy.pcs) if (p.a <= 0 && p.back > 0 && --p.back <= 0) p.a = 1;
      if (this.changing && !g.busy() && !this.over) { this.t++; this.vx = 0; this.forcePose = ['hurt', 0]; if (--this.changing <= 0) { this.changing = 0; this.storm(); } return; }
      super.update(g, z); if (this.over || g.busy()) return;
      this.repel(z);
      if (this.mode === 'bout') { this.life = (this.life || 0) + 1; if (this.life > 60 * 55 || G.state.hp <= g.player.hpMax() * 0.3) this.lose(); }
      if (this.part === 2) { this.wheel(z, g.player); this.climb(g.player); }
    }
    // the plus: his darts come back. (only what flies; a punch gets through)
    repel(z) {
      if (this.stun > 0 || this.air || (this.redCd = Math.max(0, (this.redCd || 0) - 1)) > 0) return;
      for (const s of z.shots) {
        if (s.team !== 'player' || !s.vx || s.gone || Math.abs(s.x - this.x) > 44 || Math.abs(s.y - this.y + 20) > 34 || Math.sign(s.vx) !== Math.sign(this.x - s.x)) continue;
        s.team = 'enemy'; s.vx = -s.vx * 1.05; s.vy = 0; s.hitSet = new Set(); s.dmg = 6; s.kx = 2; s.life = 60; s.col = RED; s.pierce = false; s.homing = 0;
        this.face = s.x >= this.x ? 1 : -1; this.glow(RED, 24); if (!this.gen) { this.stun = 0; this.gen = (function* (me) { me.vx = 0; for (let i = 0; i < 16; i++) { me.forcePose = ['a1', 1]; yield; } })(this); }
        fx.ring(this.x + this.face * 14, this.y - 22, RED, 2, 24, 12); sfx('perfect'); this.redCd = 40;
        if (!this.told) { this.told = 1; this.say('Repel. That\'s the plus.', '斥。这是正极。', 110); }
        break;
      }
    }
    // ---- what he does
    plan(z, p) { return this.mode === 'bout' ? this.bout(z, p) : this.part === 1 ? this.fists(z, p) : this.keep(z, p); }
    // the minus: everything tin on Kael comes along
    * pull(p, tin) {
      this.face2(p); this.vx = 0; this.glow(BLUE, 70); this.forcePose = ['cast', 0]; this.tele = 26; sfx('charge'); fx.ring(this.x + this.face * 10, this.y - 22, BLUE, 3, 26, 20); if (tin && Math.random() < 0.6) this.say('That\'s the minus.', '这是负极。', 70);
      yield* waitN(26); sfx('tele');
      if (!tin) { this.forcePose = ['cast', 1]; yield* waitN(16); this.fist = null; this.say('What ...?', '怎么……？', 70); this.forcePose = ['idle', 0]; yield* waitN(50); return; }
      for (let i = 0; i < 40; i++) {
        this.forcePose = ['cast', 1]; const dx = this.x - p.x, ad = Math.abs(dx); if (ad < 24) break;
        const s = Math.sign(dx) * (p.state === 'dash' ? 0.8 : p.state === 'guard' ? 1.7 : 3); p.x += Math.sign(dx) * Math.min(Math.abs(s), ad - 20); if (i % 3 === 0) { fx.dust(p.x, p.y, 2, -Math.sign(dx)); fx.spark(p.x, p.y - 24, BLUE, 2, 1.2); }
        if (i % 9 === 0) fx.ring(this.x + this.face * 10, this.y - 22, BLUE, 20, 3, 10); yield;
      }
      this.fist = null; this.glow(RED, 20); yield* this.swing('a4', 9, 34, 10, { kx: 5, ky: -3, heavy: true, col: RED });
    }
    * toss(p, n) {
      this.face2(p); for (let k = 0; k < n; k++) {
        const b = lend(this.stg, this.x), hi = k % 2 === 1; this.glow(BLUE, 22); this.forcePose = ['cast', 0]; this.tele = 16; const x0 = this.x + this.face * 14, y0 = this.y - (hi ? 40 : 12);
        if (b) { const s = new Iron({ x: b.hx + this.stg.off, y: b.y, dmg: 0, life: 17, w: 0, h: 0, big: 1 }); s.vx = (x0 - s.x) / 16; s.vy = (y0 - s.y) / 16; G.zone.shots.push(s); }
        yield* waitN(16); this.face2(p); this.glow(RED, 14); this.forcePose = ['a1', 1]; sfx('swing'); fx.ring(x0, y0, RED, 2, 14, 8);
        G.zone.shots.push(new Iron({ x: x0, y: y0, vx: this.face * 4.2, vy: 0, dmg: 8, w: 20, h: 8, big: 1, glow: RED })); yield* waitN(20);
      } this.forcePose = null;
    }
    // both palms out: off with you
    * push(p) { this.face2(p); this.glow(RED, 40); this.tele = 20; this.forcePose = ['a2', 0]; yield* waitN(20); sfx('tele'); fx.ring(this.x, this.y - 20, RED, 6, 54, 16); const hs = new Set(); for (let i = 0; i < 5; i++) { this.forcePose = ['a2', 1]; SW.strike(G, { team: 'enemy', x: this.x - 46, y: this.y - 40, w: 92, h: 40, dmg: 6, kx: 6, ky: -3, hitSet: hs, srcX: this.x, src: this }); yield; } yield* waitN(20); this.forcePose = null; }
    * bout(z, p) {
      for (; ;) {
        const d = Math.abs(p.x - this.x), r = Math.random();
        if (d > 60 || r < 0.45) yield* this.pull(p, true); else if (r < 0.7) { yield* this.near(p, 28, 50); yield* this.swing('a1', 18, 30, 7); } else yield* this.push(p);
        yield* waitN(22); if (Math.random() < 0.4) yield* this.toss(p, 1); this.forcePose = null; this.face2(p); yield* waitN(26);
      }
    }
    * fists(z, p) {
      if (!this.tried) { this.tried = 1; yield* this.pull(p, false); }
      for (; ;) {
        const d = Math.abs(p.x - this.x), r = Math.random(); this.vx = 0;
        if (d > 110 || r < 0.28) yield* this.toss(p, d > 110 ? 3 : 2);
        else if (r < 0.75) { yield* this.near(p, 28, 60); if (Math.abs(p.x - this.x) < 40) { yield* this.swing('a1', 17, 30, 8); yield* this.swing('a2', 12, 32, 9, { step: 1.4 }); if (Math.random() < 0.5) yield* this.swing('a4', 20, 36, 13, { kx: 5, ky: -3, heavy: true }); } }
        else yield* this.push(p);
        this.forcePose = null; this.face2(p); yield* waitN(30);
      }
    }
    // ---- 2: three rings of iron
    storm() {
      const st = this.stg, me = this; this.part = 2; this.subs(); this.gen = null; this.stun = 0; G.state.tale.vex = 2; G.zone.shots.length = 0; this.hi = st.X(1570); this.age = 0; const p = G.player;
      this.gen = (function* () { yield* me.hop(st.X(1570), st.g, 46, 34); me.face = 1; me.forcePose = ['armsup', 0];
        // the iron sweeps Kael round to the crane's side
        if (p.x < st.X(1650)) { const x0 = p.x, y0 = p.y; sfx('tele'); for (let i = 1; i <= 30; i++) { const k = i / 30; p.invuln = 40; p.x = x0 + (st.X(1662) - x0) * k; p.y = y0 + (st.g - y0) * k - Math.sin(k * Math.PI) * 44; p.vx = p.vy = 0; if (i % 3 === 0) fx.spark(p.x, p.y - 16, '#d8dce4', 3, 1.8); yield; } p.y = st.g; } me.say('Enough. All of it, then.', '够了。那就全都来。', 110); sfx('roar'); fx.shake(4, 24); C.check(st, 1680); yield* waitN(26); })();
      G.player.heal(Math.round(G.player.hpMax() * 0.35)); G.toast(W('Do not charge. The crane is iron too.', '别冲。吊车也是铁的。'), GOLD);
    }
    * keep(z, p) {
      if (!this.rings.length) this.ringUp();
      for (; ;) {
        this.face2(p); this.forcePose = ['armsup', 0]; yield* waitN(p.onCrane ? 26 : 34);
        if (p.onCrane) { yield* this.pelt(p); continue; }
        // out they go: low, high, low (or the other way round)
        const low0 = Math.random() < 0.6; this.tele = 22; sfx('charge'); yield* waitN(22);
        for (let k = 0; k < 3; k++) { const low = (k % 2 === 0) === low0; this.glow(RED, 14); this.forcePose = ['cast', 1]; sfx('swing'); fx.ring(this.x, this.y - 22, RED, 8, 40, 12); [-1, 1].forEach(s => { for (let j = 0; j < 3; j++) G.zone.shots.push(new Iron({ x: this.x + s * (30 + j * 9), y: this.y - (low ? 8 : 44) - (j === 1 ? 6 : 0), vx: s * 2.9, dmg: 8, life: 130, w: 9, h: low ? 12 : 10, col: j % 2 ? '#8a8e9a' : '#a86a3a', glow: RED })); }); yield* waitN(46); }
      }
    }
    // at a climber: a girder at the height where he hangs now; keep moving
    * pelt(p) { this.face2(p); this.tele = 20; this.glow(RED, 24); this.forcePose = ['a1', 0]; yield* waitN(20); this.forcePose = ['a1', 1]; sfx('swing'); const x0 = this.x + this.face * 14, y0 = this.y - 26, n = Math.max(20, Math.hypot(p.x - x0, p.y - 20 - y0) / 5.2), lead = Math.random() < 0.5 ? n * 1.05 : 0, tx = p.x - (p.onCrane === 2 ? lead : 0), ty = p.y - 20 - (p.onCrane === 1 ? lead : 0); G.zone.shots.push(new Iron({ x: x0, y: y0, vx: (tx - x0) / n, vy: (ty - y0) / n, dmg: 9, life: Math.round(n) + 12, w: 16, h: 10, big: 1, glow: RED })); yield* waitN(14); }
    ringUp() { this.rings = [0, 1, 2]; for (let k = 0; k < 3; k++) G.zone.shots.push(new Ring({ x: this.x, y: this.y, me: this, k })); }
    // nobody walks through it
    wheel(z, p) {
      this.age++; if (this.age > 90) { if (!this.rings.length && !this.air) this.ringUp(); }
      if (this.rings.length && Math.abs(p.x - this.x) < 44 && p.y > this.y - 50 && p.invuln <= 0 && !p.dead) { const n = SW.strike(G, { team: 'enemy', x: this.x - 44, y: this.y - 50, w: 88, h: 50, dmg: 8, kx: 6, ky: -3.4, unblockable: true, hitSet: new Set(), srcX: this.x, src: this }); if (n) sfx('heavy'); }
      if (this.age % 420 === 400 && !p.onCrane) { this.nag = (this.nag || 0) + 1; G.toast(W('The crane: hold toward its iron leg, W to climb.', '吊车：朝铁架按住方向键，按 W 往上爬。'), GOLD); }
    }
    parry(atk) { if (this.part !== 2 || !this.rings.length) return false; fx.spark(this.x + (G.player.x > this.x ? 24 : -24), this.y - 24, '#d8dce4', 8, 2.4); sfx('block'); if (this.t - (this.lastParry || 0) > 90) { this.lastParry = this.t; fx.text(this.x, this.y - 50, W('IRON', '铁'), '#d8dce4'); } return true; }
    // ---- the crane: his palms stick to the iron
    climb(p) {
      const st = this.stg, V = E2.VXC, legX = st.X(V.x), armX = st.X(V.ax), g = st.g, armY = V.top + 34; this.cranCd = Math.max(0, (this.cranCd || 0) - 1);
      if (p.onCrane) {
        if (p.dead || p.state === 'hurt' || I.held('jump')) { p.onCrane = 0; this.cranCd = 24; p.airJumps = 0; return; }
        p.vx = p.vy = 0; p.wallT = 3; p.state = 'fall'; let mv = 0;
        if (p.onCrane === 1) { p.x = legX - 8; p.face = 1; if (I.held('up')) mv = -1.15; else if (I.held('down')) mv = 1.6; p.y = p.craneY = p.craneY + mv; if (p.craneY > g) { p.y = g; p.onCrane = 0; this.cranCd = 20; return; } if (p.craneY <= armY) { p.craneY = armY; if (!p.saidArm) { p.saidArm = 1; fx.text(p.x, p.y - 44, W('A: along the arm', 'A：沿着吊臂过去'), GOLD); } if (I.held('left') || I.held('up')) p.onCrane = 2; } }
        else { p.y = armY; if (I.held('left')) mv = -1.1; else if (I.held('right')) mv = 1.1; p.x = Math.min(legX - 8, p.x + mv); p.face = mv > 0 ? 1 : -1; if (p.x >= legX - 8 && I.held('down')) { p.onCrane = 1; p.craneY = armY + 2; } if (p.x <= armX + 4) { p.x = armX + 2; this.up(p); return; } }
        if (mv && this.t % 5 === 0) { fx.spark(p.x + (p.onCrane === 1 ? 6 : 0), p.y - (p.onCrane === 1 ? 22 : 34), GOLD, 3, 1.4); if (this.t % 15 === 0) sfx('zap'); }
        return;
      }
      const d = legX - p.x; if (this.cranCd > 0 || p.dead || p.state === 'hurt') return;
      if (Math.abs(d) < 14 && (I.held('up') || (!p.onGround && I.held(d >= 0 ? 'right' : 'left')))) { p.onCrane = 1; p.craneY = Math.min(p.y, g - 6); p.saidArm = 0; sfx('zap'); fx.ring(legX, p.y - 24, GOLD, 2, 14, 10); fx.text(p.x, p.y - 44, W('W: up', 'W：往上'), GOLD); }
    }
    up(p) { p.onCrane = 0; p.vx = p.vy = 0; this.say('Oi! Get off my crane!', '喂！下来！别碰我的吊车！', 60); this.rings = []; this.forcePose = ['point', 0]; const st = this.stg; this.overTick = () => { p.x = st.X(E2.VXC.ax + 2); p.y = E2.VXC.top + 34; p.vx = p.vy = 0; p.wallT = 3; p.state = 'fall'; };
      this.leave(26, () => { G.addXP(90); delete G.state.tale.vex; delete G.state.tale.vexLost; T.run.lostVex = false; p.state = 'idle'; C.place(st, 1392, 1); C.check(st, 1392); }); }
    // the morning ends as the film has it
    lose() { if (this.over) return; const st = this.stg; this.forcePose = ['cast', 0]; this.glow(BLUE, 60); fx.ring(this.x, this.y - 22, BLUE, 4, 44, 20); sfx('charge'); G.player.onCrane = 0; this.leave(30, () => { C.place(st, 1392, 1); C.check(st, 1392); }); }
  }
  // the three rings that turn round him (drawn; the harm is in wheel() and in what flies out)
  class Ring extends SW.Shot {
    constructor(o) { super(Object.assign({ team: 'none', life: 1e9, w: 0, h: 0, dmg: 0, ghost: true }, o)); }
    update() { this.t++; const m = this.me; if (m.gone || !m.rings.length) { this.gone = true; return; } this.x = m.x; this.y = m.y; }
    draw(c, cam) {
      const m = this.me, x = m.x - cam.x, y = m.y - cam.y - 14 - this.k * 13, r = 26 + this.k * 9, n = 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + this.t * (this.k % 2 ? -0.09 : 0.1), X = Math.round(x + Math.cos(a) * r), Yy = Math.round(y + Math.sin(a) * r * 0.26), fr = Math.sin(a) > -0.2;
        c.globalAlpha = fr ? 1 : 0.55; if ((i + this.k) % 3 === 0) { R(c, '#141018', X - 5, Yy - 2, 10, 5); R(c, '#704a2c', X - 4, Yy - 1, 8, 3); R(c, '#b07a4a', X - 4, Yy - 1, 8, 1); } else { R(c, '#141018', X - 3, Yy - 3, 6, 6); R(c, '#8a8e9a', X - 2, Yy - 2, 4, 4); R(c, '#e0e4ec', X - 2, Yy - 2, 2, 1); } }
      c.globalAlpha = 1;
    }
  }
  const crowd = (st, fighting) => { const r = C.stand(st, 'rook', 1392, {}), f = C.stand(st, 'fenn', 1370, {}); r.tick = () => { if (r.t % 420 === 200) r.say(...(fighting ? ['Not the tin! He hates tin!', '别穿铁皮！他专治铁皮！'] : ['Told you. First rule.', '说了吧。第一条规矩。'])); if (r.t % 60 === 0 && Math.random() < 0.4) r.act('cheer', 30); }; return [r, f]; };
  const clear = z => { z.ents = z.ents.filter(e => !(e instanceof FilmBoss)); z.shots.length = 0; fx.clear(); G.banner = null; G.player.onCrane = 0; };

  T.KINDS.vexbout = {
    start(z) {
      const st = C.stage(z, 'vexday'); clear(z); C.full(); C.place(st, 1490, 1); C.check(st, 1490); G.player.invuln = 30; crowd(st, false);
      const v = z.add(Vex.at(st, E2.VB - 34, 'bout')); v.face = -1; G.boss = v; T.run.st.boss = v; SW.audio.music('boss'); v.gen = (function* () { v.forcePose = ['guard', 0]; yield* waitN(50); })();
    }
  };
  T.KINDS.vexboss = {
    start(z) {
      const st = C.stage(z, 'vexnight'), part = clamp(G.state.tale.vex || 1, 1, 2); clear(z); G.player.invuln = 40; crowd(st, true);
      if (T.run.lostVex) { T.run.lostVex = false; G.state.tale.vexLost = (G.state.tale.vexLost || 0) + 1; }
      const v = z.add(Vex.at(st, part === 1 ? E2.VB - 34 : 1570, 'boss', part)); v.face = part === 1 ? -1 : 1; G.boss = v; T.run.st.boss = v; SW.audio.music('boss');
      if (part === 1) { C.place(st, 1500, 1); C.check(st, 1500); } else { v.hi = st.X(1570); v.age = 0; C.place(st, 1680, -1); C.check(st, 1680); v.gen = (function* () { v.forcePose = ['armsup', 0]; yield* waitN(50); })(); G.toast(W('Do not charge. The crane is iron too.', '别冲。吊车也是铁的。'), GOLD); }
    }
  };
  SW.vexFight = { Vex, Iron };
})();
