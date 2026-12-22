'use strict';
// Shattered Worlds - THE NIGHT WARD in the dark Lantern Market (chapter 2, film episode 2), on the film's set
// (js/story/ch02-stage.js, 'night'): the lamps are out, a pool of cold light on everybody who matters.
//   { kind: 'squad' }    the grey squad comes off the carriage roofs, three and then four, each with a cold hand-lamp.
//                        Sable's violet kunai comes out of the hut's window now and then and drops one of them.
//   { kind: 'vesper' }   Vesper: smoke where she was, and she is behind you (a red flicker shows where); three stars in a
//                        fan; up on the carriage roofs and down again. And she goes for Rook: get between them, or hit her,
//                        before the blade comes round. The fight ends when Moro has had enough of being woken.
// Losing starts the same fight again; Vesper tires a little after each loss.
(function () {
  const SW = window.SW, C = SW.ch2, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard;
  if (!C || !C.FilmBoss) return;
  const W = Y.W, R = art.rect, COLD = '#7ab8ff', VIO = '#b06aff', SMOKE = '#8a8aa0', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, rand = (a, b) => a + Math.random() * (b - a);
  const smoke = (x, y) => { fx.ring(x, y - 20, SMOKE, 3, 20, 16); for (let i = 0; i < 4; i++) fx.dust(x + (i - 1.5) * 6, y - 8 * i, 2); sfx('tele'); };
  const stamp = (x, y, r, col) => Y.under({ tl: true, x, y, t: 0, update() { if (++this.t > 30) this.gone = true; }, draw(c, cam) { const k = Math.min(1, this.t / 20); c.globalAlpha = 0.25 + 0.4 * k; R(c, '#05060c', Math.round(x - cam.x - r * k), Math.round(y - cam.y) - 1, Math.round(r * 2 * k), 2); R(c, col, Math.round(x - cam.x - r * k), Math.round(y - cam.y), 3, 1); R(c, col, Math.round(x - cam.x + r * k) - 3, Math.round(y - cam.y), 3, 1); c.globalAlpha = 1; } });

  // ---------------------------------------------------------------- a man of the squad
  const MAN = big => ({ name: W('Night Ward', '夜巡队'), sheet: big ? 'eliteenf' : 'enforcer', hp: big ? 74 : 56, dmg: big ? 9 : 7, speed: big ? 0.95 : 1.05, xp: 6, creds: 3, ai: 'melee', range: 28, aggro: 500, windup: big ? 30 : 25, w: 12, h: 30 });
  class NightMan extends SW.Enemy {
    static at(st, x, big) { const e = C.make(NightMan, 'tl_night', MAN(big), st.X(x), st.g - 62); e.tl = true; e.stg = st; e.fall = 16 + Math.floor(rand(0, 20)); e.cool = Math.floor(rand(10, 60)); e.state = 'chase'; e.face = -1; e.y0 = e.y; e.x1 = e.x - 20; return e; }
    update(g, z) {
      if (g.busy()) return;
      if (this.fall > 0) { this.t++; if (--this.fall === 0) this.jump = 0; return; }        // on the carriage roof
      if (this.jump !== undefined && this.jump < 18) { this.t++; this.jump++; const k = this.jump / 18, g0 = this.stg.g; this.x += -20 / 18; this.y = this.y0 + (g0 - this.y0) * k * k - Math.sin(k * Math.PI) * 10; this.vx = this.vy = 0; if (this.jump === 18) { this.y = g0; fx.dust(this.x, g0, 4); sfx('land'); } return; }
      super.update(g, z); this.x = clamp(this.x, this.stg.lo + 6, this.stg.hi - 6);
    }
    superArmor() { return false; }
    takeHit(atk, g) { return this.fall > 0 || this.jump < 18 ? 'none' : super.takeHit(atk, g); }
    pose() { return this.fall > 0 ? ['guard', 0] : this.jump < 18 ? ['jump', 0] : super.pose(); }
    draw(c, cam, g) {
      super.draw(c, cam, g); if (this.dead || this.lying > 0) return;
      const x = Math.round(this.x + this.face * 7 - cam.x), y = Math.round(this.y - 16 - cam.y); R(c, '#0a0c14', x - 2, y - 3, 5, 6); R(c, '#cfe6ff', x - 1, y - 2, 3, 4); if ((this.t >> 2) % 5) R(c, '#ffffff', x, y - 1, 1, 2);
    }
  }
  // the people at the hut
  function people(st, kael) {
    const o = {}; o.moro = C.stand(st, 'moro', 136, { pose: 'sit' }); o.sable = C.stand(st, 'sable', 196, { pose: 'guard' }); o.rook = C.stand(st, 'rook', 262, { pose: 'guard' }); o.fenn = C.stand(st, 'fenn', 226, { pose: 'guard' });
    Object.keys(o).forEach(k => st.lit.push([o[k], '#a8c4ff', 26])); st.who = o; return o;
  }
  const clear = z => { z.ents.forEach(e => { if (e instanceof NightMan || e instanceof C.FilmBoss) e.gone = true; }); z.ents = z.ents.filter(e => !e.gone); z.shots.length = 0; fx.clear(); G.banner = null; if (C.cur) { const w = C.cur.who; if (w) Object.keys(w).forEach(k => { w[k].gone = true; }); C.cur.lit.length = 0; } };

  T.KINDS.squad = {
    start(z) {
      const st = C.stage(z, 'night'), s = T.run.st; clear(z); C.full(); C.place(st, 250, 1); C.check(st, 250); G.player.invuln = 40; s.st = st; s.who = people(st); s.wave = 0; s.t = 10; s.men = []; s.kun = 200;
      SW.audio.music('boss'); s.who.sable.say('Stay by the hut!', '别离开小屋！', 110);
    },
    tick(z) {
      const s = T.run.st, st = s.st; if (!st) return; const alive = s.men.filter(e => !e.dead && !e.gone);
      if (!alive.length) {
        if (s.t-- > 0) return;
        if (s.wave >= 2) { G.addXP(30); clear(z); T.next(); return; }
        s.wave++; s.t = 50; const xs = s.wave === 1 ? [380, 440, 500] : [360, 420, 480, 560];
        s.men = xs.map((x, i) => { const e = NightMan.at(st, x, i % 2 === 1); z.add(e); st.lit.push([e, COLD, 28]); return e; }); sfx('roar'); G.alert(); return;
      }
      // Sable, from the window
      if (--s.kun <= 0) {
        const e = alive.filter(q => !(q.fall > 0) && !(q.jump < 18)).sort((a, b) => a.x - b.x)[0]; if (!e) { s.kun = 30; return; } s.kun = 260; const sb = s.who.sable, x0 = sb.x + 10, y0 = st.g - 26; sb.face = 1; sb.act('a1', 18, 1); sfx('zap'); let k = 0;
        C.add(st, { x: x0, y: y0, front: true, update() { k++; this.x = x0 + (e.x - x0) * k / 12; if (k >= 12) { this.gone = true; if (!e.dead) { fx.bolt(e.x, e.y - 60, e.x, e.y - 10, VIO); fx.ring(e.x, e.y - 20, VIO, 3, 18, 12); e.takeHit({ team: 'player', dmg: 10, stun: 80, kx: 1, energy: true, srcX: x0, hitSet: new Set() }, G); } } }, draw(c, cam) { const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y); art.glow(c, x, y, 9, VIO, 0.5); R(c, '#2a0a4a', x - 4, y - 1, 9, 3); R(c, '#e0c0ff', x - 3, y, 7, 1); } });
      }
    }
  };

  // ---------------------------------------------------------------- the stars
  class Star extends SW.Shot {
    constructor(o) { super(Object.assign({ kind: 'star', team: 'enemy', w: 7, h: 7, dmg: 5, life: 90, ghost: true, kx: 2 }, o)); }
    update(g, z) { super.update(g, z); if (this.y > (this.gy || 1e9)) { this.gone = true; fx.spark(this.x, this.gy, '#c0c8ff', 4, 1.4); } }
    draw(c, cam) { const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y), a = (this.t >> 1) % 2; art.glow(c, x, y, 8, '#a8c4ff', 0.25); R(c, '#0a0a10', x - 3, y - 3, 7, 7); if (a) { R(c, '#c0c8d8', x - 3, y, 7, 1); R(c, '#c0c8d8', x, y - 3, 1, 7); } else { for (let i = -2; i <= 2; i++) { R(c, '#c0c8d8', x + i, y + i, 1, 1); R(c, '#c0c8d8', x + i, y - i, 1, 1); } } R(c, '#ffffff', x, y, 1, 1); }
  }

  // ---------------------------------------------------------------- Vesper
  const DEF = () => ({ name: W('VESPER', '韦斯帕'), sub: W('Captain of the Night Ward', '夜巡队队长'), sheet: D.heroes.vesper.sheet, hp: 300, dmg: 8, speed: 1.6, xp: 90, creds: 0, boss: 'vesper', idle: 24, w: 12, h: 30 });
  class Vesper extends C.FilmBoss {
    static at(st, x) { const b = C.FilmBoss.make(Vesper, 'tl_vesper', DEF(), st.X(x), st.g, G.state.tale.vesperLost); b.stg = st; b.col = '#c0c8ff'; b.lo = st.lo + 10; b.hi = st.X(560); return b; }
    onWin() { T.run.lostVesper = true; }
    reached() { this.finish(); }
    parry() { if (this.hurtN >= 6 && !this.air && !this.forRook) { this.hurtN = 0; this.stun = 0; this.tele = 0; const p = G.player; this.gen = this.behind(p); return false; } return false; }
    under(c, x, y) { // the crimson scarf, trailing
      if (this.alpha < 0.3) return; const sp = Math.min(2, Math.abs(this.vx)); for (let k = 0; k < 14; k++) R(c, k % 3 ? '#a81a2a' : '#d8303a', Math.round(x) - this.face * (2 + k * 2), Math.round(y - 28 + Math.sin(this.t * 0.14 + k * 0.6) * (k * 0.25) + k * (0.25 - sp * 0.1)), 2, 2); }
    // out of one place in smoke, and into another; a red flicker shows where, a moment before
    * blink(x, y, wait, face) {
      smoke(this.x, this.y); this.alpha = 0; this.invuln = wait + 6; this.air = true; this.forcePose = ['idle', 0]; x = clamp(x, this.lo, this.hi);
      for (let i = 0; i < wait; i++) { this.x = x; this.y = y; if (i % 4 === 0) { fx.spark(x, y - 28, '#ff4a5a', 2, 0.8); fx.ring(x, y - 24, '#ff4a5a', 8, 2, 6); } yield; }
      this.air = false; this.alpha = 1; this.vx = this.vy = 0; if (face) this.face = face; smoke(x, y);
    }
    plan(z, p) { return this.fight(z, p); }
    * behind(p) { const x = p.x - p.face * 24, on = x < this.lo || x > this.hi ? p.x + p.face * 24 : x; yield* this.blink(on, this.stg.g, 20, on < p.x ? 1 : -1); yield* this.swing('a2', 18, 32, 8, { kx: 3 }); this.vx = 0; yield* waitN(20); }
    * stars(p, low) {
      this.face2(p); this.tele = 20; this.forcePose = ['a1', 0]; yield* waitN(20); this.forcePose = ['a1', 1]; sfx('swing'); const x0 = this.x + this.face * 10, y0 = this.y - 24, g = this.stg.g;
      for (let k = -1; k <= 1; k++) { const a = Math.atan2(p.y - 18 - y0, p.x - x0) + k * 0.2, v = 4.4; G.zone.shots.push(new Star({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: g - 1 })); }
      yield* waitN(low ? 16 : 24); this.forcePose = null;
    }
    // up on the carriage roofs, stars from there, and down on him
    * roof(p) {
      const g = this.stg.g, x = clamp(p.x + (p.x > this.stg.X(330) ? -110 : 110), this.stg.X(250), this.hi); yield* this.blink(x, g - 62, 22, x < p.x ? 1 : -1);
      this.air = true; for (let k = 0; k < 2; k++) { this.forcePose = ['kneel', 0]; yield* waitN(16); yield* this.stars(p, true); }
      this.forcePose = ['charge', 0]; const tx = clamp(p.x, this.lo, this.hi); stamp(tx, g, 22, '#ff4a5a'); this.tele = 20; yield* waitN(20); yield* this.hop(tx, g, 26, 20);
      SW.strike(G, { team: 'enemy', x: this.x - 22, y: g - 22, w: 44, h: 22, dmg: 9, kx: 3, hitSet: new Set(), srcX: this.x, src: this }); fx.shake(3, 8); this.forcePose = ['sweep', 0]; yield* waitN(34); this.forcePose = null;
    }
    // behind Rook, the short blade reversed: get between them
    * rook(p) {
      const rk = this.stg.who.rook, side = p.x < rk.x ? -1 : 1, x = rk.x - side * 20; this.forRook = true; yield* this.blink(x, this.stg.g, 16, side); this.invuln = 0; rk.face = 1; rk.say('Uh. Kael?', '呃。凯尔？', 70); fx.text(rk.x, rk.y - 58, '!', '#ff4a5a'); const h0 = this.hp; let ok = false;
      this.tele = 70; for (let i = 0; i < 70; i++) { this.forcePose = ['a2', 0]; if (this.hp < h0 || Math.abs(p.x - this.x) < 26) { ok = true; break; } yield; } this.tele = 0;
      if (ok) {
        this.face2(p); this.forcePose = ['a2', 1]; fx.spark((p.x + this.x) / 2, this.stg.g - 24, '#ffe27a', 14, 3); fx.ring((p.x + this.x) / 2, this.stg.g - 24, '#ffffff', 3, 26, 12); sfx('perfect'); G.hitstop = Math.max(G.hitstop, 7); if (!this.saidMove) { this.saidMove = 1; this.say('Move.', '让开。', 60); }
        yield* waitN(8); this.vx = -this.face * 2; for (let i = 0; i < 64; i++) { this.forcePose = ['stagger', 0]; this.vx *= 0.9; yield; }
      } else { this.face = side; this.forcePose = ['a2', 1]; sfx('heavy'); fx.slash(this.x + this.face * 8, this.y - 20, this.face, 2, '#ff4a5a', 24); fx.spark(rk.x, rk.y - 20, '#ff5a5a', 10, 3); rk.act('fallen', 150); rk.say('Ow. OW.', '哎哟。哎哟！', 90); G.state.energy = Math.max(0, G.state.energy - 40); yield* waitN(16); this.say('I\'m not here for him.', '我不是来找他的。', 80); yield* waitN(20); }
      this.forRook = false; this.forcePose = null;
    }
    * fight(z, p) {
      let n = 0;
      for (; ;) {
        const d = Math.abs(p.x - this.x), r = Math.random(); n++; this.vx = 0;
        if (n % 5 === 3 && this.hp < this.hpMax * 0.85) yield* this.rook(p);
        else if (r < 0.28) yield* this.behind(p);
        else if (r < 0.5 || d > 150) yield* this.stars(p);
        else if (r < 0.68) yield* this.roof(p);
        else { yield* this.near(p, 28, 60); if (Math.abs(p.x - this.x) < 40) { yield* this.swing('a1', 18, 30, 6); yield* this.swing('a2', 13, 32, 7, { step: 1.4 }); if (this.hp < this.hpMax * 0.5) yield* this.swing('a4', 18, 34, 9, { kx: 4, step: 1.8 }); } }
        this.forcePose = null; this.face2(p); yield* waitN(this.hp < this.hpMax * 0.5 ? 28 : 38);
      }
    }
    finish() { if (this.over) return; const st = this.stg, m = st.who.moro; this.alpha = 1; this.y = st.g; this.forcePose = ['guard', 0]; this.tele = 0; fx.flash('#c0c8ff', 10); fx.shake(4, 14); G.hitstop = 12; Y.say(m, W('...', '……唉。'), 60);
      this.leave(46, () => { G.addXP(90); delete G.state.tale.vesperLost; T.run.lostVesper = false; C.place(st, 290, 1); C.check(st, 290); }); }
  }
  T.KINDS.vesper = {
    start(z) {
      const st = C.stage(z, 'night'); clear(z); C.full(); C.place(st, 290, 1); C.check(st, 290); G.player.invuln = 40; people(st);
      if (T.run.lostVesper) { T.run.lostVesper = false; G.state.tale.vesperLost = (G.state.tale.vesperLost || 0) + 1; }
      const v = z.add(Vesper.at(st, 350)); v.face = -1; v.alpha = 1; st.lit.push([v, '#a8c4ff', 30]); G.boss = v; T.run.st.boss = v; SW.audio.music('boss'); v.gen = (function* () { v.forcePose = ['guard', 0]; yield* waitN(44); })();
      G.toast(W('She goes for Rook. Get between them.', '她会去找鲁克。挡在他们中间。'), '#ff8a9a');
    }
  };
  SW.vesperFight = { Vesper, NightMan };
})();
