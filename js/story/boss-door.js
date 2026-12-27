'use strict';
// Shattered Worlds - THE CAPTORS of chapter 13 (film episode 13): the warriors Vael sent down, each fought by Kael and the
// hero he has just freed, on the film's own set for that door. The film has the freed hero win alone; here Kael fights
// beside them, and the fight stops a breath short: the next beat is the film's own finishing move and line, the hero's.
//   { kind: 'door', who: 'hex' }   one class, Captor, with a few moves each (SW.ch13.DOORS[who].moves):
//     melee   two blows                          shot    one or two bolts (the second low: jump it)
//     blink   gone, and out behind you           marks   three marks where you stand; they close (keep moving)
//     wave    a wave along the floor (jump)      dark    the lights go out; watch for the glint he comes out of
//     twin    two crescents, one low             dive    up out of reach, then down where you stand
//     hold    three bolts hang in stopped time, then all go at once (Tessa)
//     counter arms folded: a blow now is answered from behind (Corvin)
//     stars   columns of starlight come down where you stand (Vega)
//   The hero comes in every few seconds with a blow of their own that staggers the captor (an opening).
//   Mira sends darts back (mirror). Losing starts the door again; the captor tires a little after each loss.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X13 = SW.ch13, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard;
  if (!C || !X4 || !X6 || !X13 || !C.FilmBoss || !MV) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', INK = '#07040e', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, DOORS = X13.DOORS, LN = MV.ep11 && MV.ep11.LN;
  const nameOf = id => (MV.nameOf ? MV.nameOf(id) : String(id).toUpperCase());

  class Captor extends C.FilmBoss {
    static at(st, key) {
      const d = DOORS[key], h = D.heroes[key], lost = (G.state.tale.doorLost || {})[key] || 0;
      const b = C.FilmBoss.make(Captor, 'tl_door', { name: nameOf(key), sub: W(d.sub[0], d.sub[1]), sheet: (h && (h.sheetArmed || h.sheet)) || key, hp: d.hp, dmg: 6, speed: 1.6, xp: 60, creds: 0, boss: key, idle: 26, w: 14, h: 34 }, st.X(d.x.foe), st.g, lost);
      Object.assign(b, { stg: st, key, door: d, col: d.col, lo: st.lo + 8, hi: st.hi - 8, _3: 1, bolts: [], spots: [], rolls: [], glint: null, murk: 0, up: 0, turnN: 0, helpT: 200, done13: 0, stance: 0 }); return b;
    }
    floor() { return Math.round(this.hpMax * 0.1); }
    onWin() { T.run.lost_door = this.key; }
    reached() {
      if (this.done13) return; this.done13 = 1; const p = G.player, me = this, s = T.run.st; this.bolts.length = 0; this.spots.length = 0; this.rolls.length = 0; this.glint = null; this.murk = 0; this.alpha = 1; this.y = this.stg.g; this.up = 0;
      G.hitstop = 8; fx.shake(6, 16); sfx('heavy'); fx.ring(this.x, this.y - 22, this.door.hcol, 4, 50, 18);
      this.gen = null; this.forcePose = ['hurt', 0]; this.leave(46, () => { const S = G.state.tale; if (S.doorLost) delete S.doorLost[me.key]; T.run.lost_door = null; if (p.state === 'guard') p.enter('idle'); }); this.overTick = () => { me.forcePose = ['hurt', 0]; };
    }
    // Mira's glass sends a dart home
    parry(atk, g) {
      if (this.stance > 0) { atk.dealt = 0; this.stance = -1; sfx('perfect'); fx.ring(this.x, this.y - 24, '#ffffff', 3, 26, 10); fx.spark(this.x, this.y - 30, '#05040a', 10, 2); return true; }
      if (!this.door.mirror || this.gen === null && this.stun > 0) return false; const p = g.player;
      if (atk.energy && !atk.kaelPierce && Math.abs(p.x - this.x) > 44) { atk.dealt = 0; sfx('perfect'); fx.ring(this.x - this.face * -8, this.y - 24, '#ffffff', 3, 22, 10); this.bolts.push({ x: this.x + this.face * 12, y: this.y - 22, vx: this.face * 3.6, t: 0, back: 1 });
        if (!this.tM || this.t - this.tM > 200) { this.tM = this.t; fx.text(this.x, this.y - 56, W('sent back', '照回去了'), this.col); } return true; }
      return false;
    }
    hurtBox(x, y, w, h, dmg, ex) { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: 3, hitSet: new Set(), srcX: this.x, src: this }, ex || {}); SW.strike(G, a); return a.result; }
    update(g, z) { if (!g.busy() && !this.over && g.player && !g.player.dead) this.extra(g, z, g.player); super.update(g, z); }
    extra(g, z, p) {
      const gy = this.stg.g, s = T.run.st;
      for (const q of this.bolts) { if (q.hold > 0 && --q.hold === 0) { q.vx = q.go; sfx('swing'); } q.x += q.vx; q.t++; const r = this.hurtBox(q.x - 5, q.y - 5, 10, 10, 5, { kx: Math.sign(q.vx) * 3, ky: -1 }); if (r && r !== 'none') { q.gone = 1; fx.spark(q.x, q.y, this.col, 8, 2); } }
      this.bolts = this.bolts.filter(q => !q.gone && q.x > this.lo - 40 && q.x < this.hi + 40 && q.t < 260);
      for (const q of this.spots) { q.n--; if (q.n === 0) { sfx('heavy'); fx.shake(3, 8); fx.spark(q.x, gy - 14, this.col, 8, 2.2); } if (q.n < 0 && q.n > -9 && !q.hit && !q.soft) { const r = this.hurtBox(q.x - 9, gy - (q.sky ? 140 : 44), 18, q.sky ? 140 : 44, 6, { kx: p.x < q.x ? -3 : 3, ky: -6, heavy: true }); if (r && r !== 'none') q.hit = 1; } }
      this.spots = this.spots.filter(q => q.n > -34);
      for (const q of this.rolls) { q.x += q.v; if (!q.hit) { const r = this.hurtBox(q.x - 7, gy - 13, 14, 13, 6, { kx: Math.sign(q.v) * 4, ky: -4 }); if (r && r !== 'none') q.hit = 1; } }
      this.rolls = this.rolls.filter(q => q.x > this.lo - 30 && q.x < this.hi + 30);
      if (this.murk > 0) this.murk--;
      // the one beside him
      const a = s.hero; if (a && !a.busy && !this.done13 && --this.helpT <= 0 && !this.up && this.alpha === 1 && !this.murk) { this.helpT = 330; s.acts.push(this.helps(a)); }
      s.acts = (s.acts || []).filter(q => !q.next().done);
    }
    * helps(a) {
      const me = this, side = this.x > a.x ? 1 : -1, home = a.x, gy = this.stg.g, col = this.door.hcol; a.busy = 1; a.face = side; a.now = { pose: 'charge', n: 14, f: 0 }; sfx('charge'); yield* waitN(12);
      const x1 = this.x - side * 28; sfx('dash'); fx.dust(a.x, gy, 3, -side); for (let i = 1; i <= 8; i++) { const q = i / 8; a.x = home + (x1 - home) * (1 - (1 - q) * (1 - q)); a.now = { pose: 'dash', n: 3, f: 0 }; if (i % 2) fx.ghost((SW.mvSheet && SW.mvSheet(a.sheet, 'dash')) || a.sheet, 'dash', 0, a.x, a.y, side < 0); yield; }
      a.now = { pose: 'a2', n: 24, f: 1 }; fx.slash(this.x - side * 4, this.y - 24, side, 3, col, 40); fx.ring(this.x, this.y - 22, col, 4, 40, 16); fx.spark(this.x, this.y - 24, '#ffffff', 14, 3); sfx('heavy'); fx.shake(6, 14); G.hitstop = 5;
      if (!this.over && !this.done13) { this.flashT = 8; this.hp = Math.max(this.floor() + 1, this.hp - Math.round(this.hpMax * 0.06)); this.bolts.length = 0; this.glint = null; this.alpha = 1; this.murk = 0; this.gen = this.reel(46); if (!this.tH) { this.tH = 1; G.toast(W('An opening: hit him while he reels', '破绽：趁他站不稳，打'), GOLD); } }
      yield* waitN(20); for (let i = 1; i <= 16; i++) { const q = i / 16; a.x = x1 + (home - x1) * q; a.y = gy - Math.sin(q * Math.PI) * 16; a.now = { pose: 'jump', n: 3, f: 0 }; yield; } a.x = home; a.y = gy; a.now = null; a.face = me.x > a.x ? 1 : -1; a.busy = 0;
    }
    // ---- what he does
    * reel(n) { this.vx = 0; this.tele = 0; this.y = this.stg.g; this.up = 0; for (let i = 0; i < n; i++) { this.forcePose = ['hurt', 0]; yield; } this.forcePose = null; }
    * melee(p) { yield* this.near(p, 40, 70); yield* this.swing('a1', 16, 46, 6, { step: 1.2, col: this.col }); this.face2(p); yield* this.swing('a2', 11, 48, 6, { step: 1.4, col: this.col, kx: 4 }); }
    * shot(p) { this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(22); this.forcePose = ['cast', 1]; sfx('swing'); const d = this.face;
      this.bolts.push({ x: this.x + d * 12, y: this.y - 22, vx: d * 3.3, t: 0 }); yield* waitN(18); this.bolts.push({ x: this.x + d * 12, y: this.y - 8, vx: d * 3.3, t: 0 }); sfx('swing'); yield* waitN(24); this.forcePose = null; }
    * blink(p, fast) {
      this.vx = 0; this.forcePose = ['cast', 0]; sfx('tele'); this.invuln = 40; fx.ring(this.x, this.y - 22, this.col, 3, 24, 12); for (let i = 0; i < 8; i++) { this.alpha = 1 - i / 8; yield; } this.alpha = 0;
      this.glint = { x: clamp(p.x - p.face * 44, this.lo + 6, this.hi - 6), t: 0 }; for (let i = 0; i < (fast ? 14 : 28); i++) { this.glint.t++; yield; }
      this.x = this.glint.x; this.glint = null; this.face2(p); fx.ring(this.x, this.y - 22, this.col, 3, 26, 12); for (let i = 0; i < 4; i++) { this.alpha = (i + 1) / 4; yield; } this.alpha = 1;
      yield* this.swing('a4', 7, 48, 7, { step: 1.4, col: this.col, kx: 4 });
    }
    * marks(p) {
      this.face2(p); this.vx = 0; this.tele = 24; this.forcePose = ['special', 0]; sfx('charge');
      for (let i = 0; i < 3; i++) { this.spots.push({ x: clamp(p.x + p.vx * 8, this.lo, this.hi), n: 36 }); sfx('blip', 600 + i * 80); yield* waitN(20); } this.forcePose = ['special', 1]; yield* waitN(34); this.forcePose = null;
    }
    * wave(p) {
      this.face2(p); this.vx = 0; this.tele = 26; this.forcePose = ['sweep', 0]; sfx('charge'); yield* waitN(26); this.forcePose = ['sweep', 1]; sfx('splash'); fx.shake(4, 10);
      this.rolls.push({ x: this.x + this.face * 10, v: this.face * 3 }); yield* waitN(26); this.rolls.push({ x: this.x + this.face * 10, v: this.face * 3.6 }); sfx('splash'); yield* waitN(30); this.forcePose = null;
    }
    * dark(p) {
      this.vx = 0; this.tele = 20; this.forcePose = ['cast', 1]; sfx('tele'); if (!this.tD) { this.tD = 1; if (this.door.glare) this.say('Light always finds a way.', '光总能找到路。', 80); else this.say('Lights out.', '熄灯。', 80); } yield* waitN(20); this.murk = 300; fx.flash(this.door.glare || '#000000', 8);
      yield* this.blink(p); yield* waitN(16); if (!this.over) yield* this.blink(p); this.murk = Math.min(this.murk, 30);
    }
    * hold(p) {
      this.face2(p); this.vx = 0; this.tele = 24; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(24); this.forcePose = ['cast', 1]; const d = this.face;
      for (let i = 0; i < 3; i++) { this.bolts.push({ x: this.x + d * (16 + i * 16), y: this.y - 10 - i * 9, vx: 0, t: 0, hold: 56 - i * 8, go: d * 3.8 }); sfx('blip', 500 + i * 100); yield* waitN(8); }
      yield* waitN(60); this.forcePose = null;
    }
    * counter(p) {
      this.vx = 0; this.face2(p); this.stance = 90; if (!this.tS) { this.tS = 1; this.say('Every move I counter, you had to show.', '你露一招，我接一招。', 90); }
      for (let i = 0; i < 90 && this.stance > 0; i++) { this.forcePose = ['cross', 0]; this.face2(p); this.stance = 90 - i; yield; } const hit = this.stance === -1; this.stance = 0;
      if (hit) yield* this.blink(p, true); else { this.forcePose = null; yield* waitN(8); }
    }
    * stars(p) {
      this.face2(p); this.vx = 0; this.tele = 24; this.forcePose = ['cast', 1]; sfx('charge');
      for (let i = 0; i < 4; i++) { this.spots.push({ x: clamp(p.x + p.vx * 10, this.lo, this.hi), n: 30, sky: 1 }); sfx('blip', 700 + i * 60); yield* waitN(16); } yield* waitN(30); this.forcePose = null;
    }
    * twin(p) {
      this.face2(p); this.vx = 0; this.tele = 24; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(24); this.forcePose = ['cast', 1]; sfx('swing'); const d = this.face, far = d > 0 ? this.hi + 20 : this.lo - 20;
      this.bolts.push({ x: far, y: this.y - 8, vx: -d * 3.2, t: 0, moon: 1 }); yield* waitN(22); this.bolts.push({ x: this.x + d * 12, y: this.y - 26, vx: d * 3.4, t: 0, moon: 1 }); sfx('swing'); yield* waitN(30); this.forcePose = null;
    }
    * dive(p) {
      const gy = this.stg.g; this.vx = 0; this.tele = 16; this.forcePose = ['jump', 0]; sfx('dash'); yield* waitN(10); this.up = 1; this.air = true; const x0 = this.x;
      for (let i = 1; i <= 18; i++) { this.y = gy - 70 * (1 - (1 - i / 18) * (1 - i / 18)); this.forcePose = ['jump', 0]; yield; }
      const tx = clamp(p.x, this.lo, this.hi); this.spots.push({ x: tx, n: 40, soft: 1 }); for (let i = 1; i <= 26; i++) { this.x = x0 + (tx - x0) * i / 26; this.forcePose = ['air', 0]; yield; }
      for (let i = 1; i <= 8; i++) { this.y = gy - 70 * (1 - (i / 8) * (i / 8)); this.forcePose = ['fall', 0]; yield; } this.y = gy; this.air = false; this.up = 0; sfx('explode'); fx.shake(6, 14); fx.ring(this.x, gy - 6, this.col, 5, 50, 16); fx.dust(this.x, gy, 5, 1); fx.dust(this.x, gy, 5, -1);
      this.hurtBox(this.x - 26, gy - 30, 52, 30, 7, { kx: p.x < this.x ? -5 : 5, ky: -5, heavy: true }); this.forcePose = ['kneel', 0]; yield* waitN(40); this.forcePose = null;
    }
    * plan(z, p) {
      const mv = this.door.moves;
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.alpha = 1; this.face2(p); const n = this.turnN++, k = mv[n % mv.length], d = Math.abs(p.x - this.x);
        if (k === 'melee' && d > 120) yield* (mv[0] === 'melee' ? this.melee(p) : this[mv[0]](p)); else yield* this[k](p);
        this.forcePose = null; yield* waitN(34);
      }
    }
    under(c, x, y) { if (this.alpha === 0) return; art.glow(c, Math.round(x), Math.round(y - 22), 20 + ((this.t >> 3) % 2), this.col, 0.22 * (this.alpha === undefined ? 1 : this.alpha)); }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t, col = this.col;
      const glare = this.door.glare; if (this.murk > 0) { c.globalAlpha = (glare ? 0.5 : 0.6) * Math.min(1, this.murk / 30); R(c, glare || '#020108', 0, 0, SW.W, SW.H); c.globalAlpha = 1; }
      if (this.stance > 0) { const X = Math.round(x), Yy = Math.round(y - 50); art.glow(c, X, Yy, 8, col, 0.6); R(c, '#05040a', X - 4, Yy - 2, 9, 5); R(c, '#ff3a4a', X - 1, Yy - 1, 3, 3); R(c, '#ffffff', X, Yy, 1, 1); }
      for (const q of this.bolts) { const X = Math.round(q.x - bx), Yy = Math.round(q.y - by); art.glow(c, X, Yy, 7, col, 0.5);
        if (q.moon) { const s = q.vx > 0 ? 1 : -1; for (let i = -5; i <= 5; i++) { const w = Math.round(Math.sqrt(26 - i * i)); R(c, i % 2 ? col : '#ffffff', X + s * (w - 3), Yy + i, 2, 1); } }
        else { R(c, INK, X - 5, Yy - 2, 11, 5); R(c, col, X - 4, Yy - 1, 9, 3); R(c, '#ffffff', X - (q.vx > 0 ? -1 : 3), Yy - 1, 3, 1); } }
      for (const q of this.spots) { const X = Math.round(q.x - bx); if (q.sky) { if (q.n > 0) { c.globalAlpha = 0.3 + 0.3 * ((q.n >> 1) % 2); R(c, col, X, 0, 1, gy); c.globalAlpha = 1; R(c, '#ffffff', X - 5, gy - 1, 11, 1); } else { const a = Math.max(0, 1 + q.n / 22); c.globalAlpha = a; R(c, col, X - 6, 0, 13, gy); R(c, '#ffffff', X - 2, 0, 5, gy); c.globalAlpha = 1; } continue; }
        if (q.n > 0) { const r = 9 + ((q.n >> 2) % 2); c.globalAlpha = 0.5 + 0.4 * ((q.n >> 1) % 2); for (let i = 0; i < 10; i++) { const an = i * 0.628 + t * 0.1; R(c, i % 2 ? col : '#ffffff', X + Math.round(Math.cos(an) * r), gy - 2 + Math.round(Math.sin(an) * 2), 2, 1); } c.globalAlpha = 1; continue; }
        if (q.soft) continue; const k = -q.n, h = k < 5 ? k * 9 : k < 20 ? 44 : Math.max(0, 44 - (k - 20) * 4); if (h <= 0) continue; for (let i = -7; i <= 7; i += 2) { const hh = Math.max(1, Math.round(h * (1 - Math.abs(i) / 10))); R(c, INK, X + i, gy - hh, 2, hh); R(c, i % 4 ? col : '#ffffff', X + i, gy - hh, 1, Math.min(3, hh)); } }
      for (const q of this.rolls) { const X = Math.round(q.x - bx); for (let i = -6; i <= 6; i += 2) { const hh = 5 + ((i * 7 + t) % 9); R(c, col, X + i, gy - hh, 2, hh); R(c, '#ffffff', X + i, gy - hh, 1, 2); } }
      const m = this.glint; if (m) { const X = Math.round(m.x - bx), Yy = gy - 24, gc = glare && this.murk > 0 ? '#05040a' : '#ffffff'; art.glow(c, X, Yy, 10 + m.t * 0.4, glare && this.murk > 0 ? '#3a2a10' : col, 0.5); R(c, gc, X - 1, Yy - 6, 2, 12); R(c, gc, X - 5, Yy - 1, 10, 2); if ((m.t >> 2) % 2) SW.text(c, '!', X, Yy - 30, '#ffe040', { align: 'center' }); }
    }
  }
  X13.Captor = Captor;

  T.KINDS.door = {
    start(z, b) {
      const key = (b && b.who) || 'hex', d = DOORS[key], st = C.stage(z, 'door_' + key), s = T.run.st, p = G.player, S = G.state.tale; X3.clear(z);
      if (T.run.lost_door === key) { T.run.lost_door = null; S.doorLost = S.doorLost || {}; S.doorLost[key] = (S.doorLost[key] || 0) + 1; }
      C.full(); C.place(st, d.x.kael, d.x.foe >= d.x.kael ? 1 : -1); C.check(st, d.x.kael); p.invuln = 40; Object.assign(s, { st, t: 0, kb: null, cap: null, boss: null, acts: [], key });
      s.hero = X4.stand(st, d.hero, d.x.hero, { face: d.x.foe >= d.x.hero ? 1 : -1, pose: 'guard' });
      d.cast.forEach(a => X4.behind(st, X4.stand(st, a.id, a.x, { sheet: a.sheet, face: a.face, pose: /^(kneel|sit|cross|think|idle|guard)/.test(a.pose) ? a.pose : 'idle', dy: -2 })));
      const boss = z.add(Captor.at(st, key)); boss.face = d.x.kael >= d.x.foe ? 1 : -1; G.boss = boss; s.boss = boss; SW.audio.music('boss'); X6.voice(st);
      boss.gen = (function* () { boss.forcePose = ['guard', 0]; yield* waitN(40); })(); G.toast(W(d.tip[0], d.tip[1]), GOLD);
    },
    tick() { }
  };
})();
