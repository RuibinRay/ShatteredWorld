'use strict';
// Shattered Worlds - NYRA, Thirty-One, in the Proving Hall (chapter 5, film episode 5): the first full duel.
//   { kind: 'nyra' }
//   SHE LISTENS      a dart in front of her is cut out of the air; a blow she hears coming is met with the flat of the blade.
//                    She meets three. The fourth gets through.
//   UNHEARD          from a pillar: hold W at one to climb it, K or J to kick off at her. Overcharge (S + O): her ears ring,
//                    and for five seconds she hears nothing.
//   her songs        Pulse Burst (S), Frost Steps (she is behind him: S), Winterline, three cuts (jump, or S; then she kneels),
//   part 2           Shatterline, forks of ice along the floor (jump). A pillar freezes if he hangs on it too long.
//   the last         She stops, to listen. He is beaten, as in the film: her last verse, and then her ice at his throat.
// Losing starts again at the part reached (state.tale.nyra); she tires a little after each loss.
(function () {
  const SW = window.SW, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X5 = SW.ch5, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard, I = SW.input;
  if (!C || !X4 || !X5 || !C.FilmBoss) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', ICE = '#bfefff', BLUE = '#7fd8ff', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, PIL = [372, 452, 532, 612, 692];
  // a note, and a fork of ice
  const note = (c, x, y, col) => { R(c, col, x, y - 6, 1, 7); R(c, col, x + 1, y - 6, 3, 2); R(c, col, x - 2, y, 3, 2); };
  const fork = (c, x, y, h, a) => { if (h <= 1) return; c.globalAlpha = a; R(c, '#1d4e7a', x - 5, y - h, 4, h); R(c, '#1d4e7a', x + 2, y - h, 4, h); R(c, BLUE, x - 4, y - h + 1, 2, h); R(c, BLUE, x + 3, y - h + 1, 2, h); R(c, '#ffffff', x - 4, y - h + 1, 1, h - 2); R(c, '#ffffff', x + 3, y - h + 1, 1, h - 2); R(c, BLUE, x - 4, y - Math.min(h, 7), 9, 3); c.globalAlpha = 1; };

  class Nyra extends C.FilmBoss {
    static at(st, x, part) {
      const b = C.FilmBoss.make(Nyra, 'tl_nyra', { name: W('NYRA', '妮拉'), sub: '', sheet: D.heroes.nyra.sheetArmed || D.heroes.nyra.sheet, hp: 720, dmg: 7, speed: 2, xp: 110, creds: 0, boss: 'nyra', idle: 28, w: 14, h: 32 }, x, st.g, G.state.tale.nyraLost);
      Object.assign(b, { stg: st, col: ICE, lo: st.X(362), hi: st.X(684), part: part || 1, _3: 1, open: 0, met: 0, forks: [], rings: [] }); if (b.part === 2) b.hp = Math.round(b.hpMax * 0.5); b.subs(); return b;
    }
    subs() { this.def.sub = this.last ? W('She listens', '她在听') : this.part === 2 ? W('Shatterline', '碎冰线') : W('Thirty-One', '三十一号'); }
    floor() { return Math.round(this.hpMax * (this.part === 1 ? 0.5 : 0.06)); }
    reached() { this.changing = 34; }
    onWin() { T.run.lostNyra = true; }
    deaf() { const p = G.player; return p.modeT > 300 || T.run.st.kick > 0; }
    // what she hears she meets
    parry(atk) {
      if (this.open > 0 || this.last) return false; if (this.deaf()) { if (T.run.st.kick > 0) this.fell = 1; return false; }
      if (++this.met > 3) { this.met = 0; this.open = 56; this.gen = this.stagger2(44); fx.text(this.x, this.y - 52, W('through', '打中了'), GOLD); return false; }
      atk.dealt = 0; this.meet = 12; this.face2(G.player); sfx('perfect'); fx.slash(this.x + this.face * 6, this.y - 24, this.face, 2, ICE, 20); fx.spark(this.x + this.face * 14, this.y - 22, '#ffffff', 5, 1.4); if (!this.t1) { this.t1 = 1; fx.text(this.x, this.y - 52, W('she hears it coming', '她听得见'), ICE); G.toast(W('Unheard: hold W at a pillar, then K. Or Overcharge: S + O', '让她听不见：在柱子边按住 W，再按 K。或者过载：S + O'), GOLD); } return true;
    }
    * stagger2(n) { for (let i = 0; i < n; i++) { this.vx = 0; this.forcePose = ['stagger', 0]; if (this.changing) return; yield; } this.forcePose = null; }
    pose() { return this.meet > 0 && !this.open ? ['guard', 0] : super.pose(); }
    under(c, x, y) { if (this.last || this.over) return; if (this.open <= 0 && !this.deaf()) { const t = this.t; c.globalAlpha = 0.6; note(c, Math.round(x - 13 + Math.sin(t * 0.05) * 2), Math.round(y - 34 - (t * 0.2) % 8), ICE); note(c, Math.round(x + 12 - Math.sin(t * 0.04) * 2), Math.round(y - 30 - (t * 0.25) % 10), BLUE); c.globalAlpha = 1; } else if (this.deaf() && (this.t >> 2) % 2) R(c, GOLD, Math.round(x - 7), Math.round(y - 33), 2, 2), R(c, GOLD, Math.round(x + 6), Math.round(y - 33), 2, 2); }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y; for (const f of this.forks) { if (f.n > 0) { if (f.n < 14 && (f.n >> 1) % 2) R(c, ICE, Math.round(f.x - bx) - 6, Math.round(this.stg.g - by) - 1, 13, 1); continue; } const k = -f.n, h = k < 6 ? k * 5 : k < 26 ? 30 : Math.max(0, 30 - (k - 26) * 3); fork(c, Math.round(f.x - bx), Math.round(this.stg.g - by), h, 1); }
      for (const r of this.rings) { const q = r.t / r.n; c.globalAlpha = 1 - q; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, rr = r.r * (0.3 + 0.7 * q); R(c, i % 2 ? ICE : '#ffffff', Math.round(r.x - bx + Math.cos(a) * rr), Math.round(r.y - by + Math.sin(a) * rr * 0.75), 2, q > 0.6 ? 4 : 2); } c.globalAlpha = 1; }
      if (this.line) { const L = this.line; c.globalAlpha = 0.7; R(c, ICE, Math.round(Math.min(L.a, L.b) - bx), Math.round(y - 21), Math.abs(L.b - L.a), 1); c.globalAlpha = 1; }
    }
    update(g, z) {
      if (g.busy()) { super.update(g, z); return; } if (this.meet > 0) this.meet--; for (const r of this.rings) r.t++; this.rings = this.rings.filter(r => r.t < r.n);
      if (this.over) { super.update(g, z); return; }
      for (const f of this.forks) { f.n--; if (f.n === 0) { sfx('blip', 900 + Math.random() * 300); fx.spark(f.x, this.stg.g - 10, ICE, 4, 1.4); } if (f.n < -2 && f.n > -12 && !f.hit && !g.player.dead) { const p = g.player; if (Math.abs(p.x - f.x) < 10 && p.y > this.stg.g - 24 && p.iframes <= 0 && p.invuln <= 0) { f.hit = 1; SW.strike(G, { team: 'enemy', x: f.x - 8, y: this.stg.g - 30, w: 16, h: 30, dmg: 9, kx: 2, ky: -4, hitSet: new Set(), srcX: this.x, src: this, heavy: true }); } } } this.forks = this.forks.filter(f => f.n > -40);
      if (this.changing) { this.t++; this.vx = 0; if (this.flashT > 0) this.flashT--; this.line = null; this.forcePose = ['hurt', 0]; if (--this.changing <= 0) { this.changing = 0; this.turn(g.player); } return; }
      super.update(g, z); if (this.over) return; if (this.open > 0) this.open--; if (this.open <= 0 && !this.deaf() && !g.player.dead) this.cut(z);
      if (this.fell) { this.fell = 0; this.met = 0; this.open = 86; this.line = null; this.gen = this.stagger2(80); fx.text(this.x, this.y - 54, W('she did not hear that', '这一下她没听见'), GOLD); G.hitstop = 5; }
    }
    // a dart in front of her comes apart
    cut(z) { for (const s of z.shots) if (s.team === 'player' && !s.gone && Math.abs(s.x - this.x) < 40 && Math.abs(s.y - this.y + 22) < 40) { s.gone = true; this.meet = 14; this.face = Math.sign(s.x - this.x) || this.face; sfx('perfect'); fx.slash(this.x + this.face * 6, this.y - 24, this.face, 2, ICE, 22); fx.spark(s.x, s.y - 4, GOLD, 5, 1.2); fx.spark(s.x, s.y + 4, GOLD, 5, 1.2); } }
    turn(p) {
      this.gen = null; this.flashT = 0; this.fell = 0; this.stun = 0; this.met = 0; this.open = 0; G.zone.shots.length = 0; const me = this; if (p.state === 'hurt') p.enter('idle');
      if (this.part === 1) { this.part = 2; G.state.tale.nyra = 2; this.stg.h.desk = 0; p.heal(Math.round(p.hpMax() * 0.35)); C.check(this.stg, clamp(p.x - this.stg.off, 380, 670)); G.state.energy = Math.max(G.state.energy, 100); this.gen = (function* () { yield* me.step(p, true); me.say('You are loud.', '你太吵了。', 70); yield* waitN(20); G.toast(W('Ice along the floor: jump', '冰沿地面过来：跳'), GOLD); yield* me.shatter(p); })(); this.subs(); return; }
      // the last: she stops, as if someone had said her name in another room
      this.last = 1; this.invuln = 1e9; this.subs(); T.run.st.hang = null; this.over = true; this.hittable = false; T.run.busy = true; SW.audio.track = null; let n = 0; const st = this.stg, P0 = { x: p.x };
      this.overTick = () => {
        n++; me.flashT = 0; p.vx = 0; p.invuln = 30; if (n < 60) { me.forcePose = ['idle', 0]; me.face2(p); if (n === 14) me.say('...', '……', 50); if (p.onGround) { p.state = 'hurt'; p.st = 0; X4.pose(p, 'stagger'); } return; }
        if (n === 60) { sfx('tele'); for (let i = 0; i < 3; i++) me.rings.push({ x: me.x, y: st.g - 4, t: -i * 6, n: 50, r: 150 }); fx.ring(me.x, st.g - 2, BLUE, 6, 150, 40); }
        me.verse = n > 62 && n < 110 ? n - 62 : 0; if (n < 112) { p.state = 'hurt'; p.st = 0; X4.pose(p, 'stagger'); me.forcePose = ['cast', 0]; return; }
        if (n === 112) { const d = Math.sign(p.x - me.x) || 1; for (let i = 0; i < 6; i++) fx.ghost(me.sheet, 'dash', 0, me.x + (p.x + d * 26 - me.x) * i / 6, me.y, d < 0); me.line = { a: me.x, b: p.x + d * 26 }; me.x = clamp(p.x + d * 26, st.X(340), st.X(720)); me.face = -d; p.face = d; sfx('heavy'); fx.flash('#ffffff', 10); G.hitstop = 8; fx.shake(6, 18); fx.spark(p.x, p.y - 20, ICE, 22, 3); P0.x = p.x; }
        if (n === 124) me.line = null; p.x = P0.x; p.y = st.g; p.vy = 0; p.state = 'hurt'; p.st = 0; X4.pose(p, 'fallen'); me.forcePose = ['a1', 2]; if (n === 136) me.say('Stop. This is the easy part.', '停下。这才是容易的部分。', 130);
      };
      const _t = this.overTick; this.leave(272, () => { G.addXP(110); delete G.state.tale.nyra; delete G.state.tale.nyraLost; T.run.lostNyra = false; p.enter('idle'); }); this.overTick = _t;
    }
    // ---- what she sings
    ring(r, n) { this.rings.push({ x: this.x, y: this.y - 20, t: 0, n: n || 18, r }); }
    * pulse(p) { this.face2(p); this.vx = 0; this.tele = 26; this.forcePose = ['cast', 0]; for (let i = 0; i < 26; i++) { if (i % 9 === 0) this.ring(18, 10); yield; } this.forcePose = ['cast', 1]; sfx('perfect'); this.ring(66); fx.shake(3, 10); const hs = new Set(); for (let i = 0; i < 6; i++) { SW.strike(G, { team: 'enemy', x: this.x - 58, y: this.y - 56, w: 116, h: 56, dmg: 8, kx: 6, ky: -2.6, hitSet: hs, srcX: this.x, src: this, heavy: true }); yield; } yield* waitN(20); this.forcePose = null; }
    // Frost Steps: gone, and behind him
    * step(p, calm) { this.vx = 0; this.forcePose = ['dash', 0]; sfx('tele'); fx.spark(this.x, this.y - 18, ICE, 12, 1.6); const x0 = this.x; for (let i = 0; i < 9; i++) { this.alpha = 1 - i / 9; yield; } let x1 = p.x - p.face * 30; if (x1 < this.lo || x1 > this.hi) x1 = p.x + p.face * 34; if (calm) x1 = p.x < this.stg.X(526) ? p.x + 120 : p.x - 120; this.x = clamp(x1, this.lo, this.hi); for (let i = 1; i < 6; i++) fx.spark(x0 + (this.x - x0) * i / 6, this.y - 2, ICE, 2, 0.6); this.face2(p); fx.ring(this.x, this.y - 2, ICE, 2, 20, 12); for (let i = 0; i < 6; i++) { this.alpha = i / 6; yield; } this.alpha = 1; this.forcePose = null; if (calm) return; yield* this.swing('a2', 15, 42, 8, { step: 1.4, kx: 3 }); this.face2(p); if (Math.abs(p.x - this.x) < 54) yield* this.swing('a3', 9, 44, 8, { step: 1.4, kx: 4, ky: -2 }); yield* waitN(16); }
    // three cuts so close together that the eye sees one white line; then she is on one knee
    * winter(p) {
      this.face2(p); this.vx = 0; this.tele = 34; this.forcePose = ['dash', 0]; for (let i = 0; i < 34; i++) { this.line = (i >> 2) % 2 ? { a: this.x, b: clamp(this.x + this.face * 260, this.lo, this.hi) } : null; yield; } this.line = null;
      for (let k = 0; k < 3; k++) { const hs = new Set(), a = this.x; const to = clamp(p.x + this.face * 74, this.lo, this.hi); sfx('dash'); for (let i = 0; i < 9; i++) { this.x += clamp(to - this.x, -15, 15); this.forcePose = ['a2', 1]; if (i % 2) fx.ghost(this.sheet, 'dash', 0, this.x, this.y, this.face < 0); this.strike(34, 30, 7, hs, { kx: 1.6, ky: -1.6 }); yield; } this.line = { a, b: this.x }; sfx('swing'); fx.slash(this.x, this.y - 22, this.face, 2, ICE, 26); if (k < 2) { for (let i = 0; i < 17; i++) { this.forcePose = ['dash', 0]; if (i === 5) this.face2(p); if (i === 8) this.line = null; yield; } } }
      this.line = null; this.open = 92; for (let i = 0; i < 86; i++) { this.vx = 0; this.forcePose = ['kneel', 0]; if (this.changing) return; yield; } this.forcePose = null;
    }
    // forks of ice along the floor, ringing as they rise
    * shatter(p) { this.face2(p); this.vx = 0; this.tele = 30; this.forcePose = ['special', 0]; yield* waitN(30); this.forcePose = ['special', 1]; sfx('heavy'); fx.shake(4, 14); const d = this.face; for (let i = 0; i < 16; i++) { const x = this.x + d * (24 + i * 20); if (x < this.stg.X(345) || x > this.stg.X(700)) break; this.forks.push({ x, n: 14 + i * 4 }); } yield* waitN(46); this.forcePose = null; }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.alpha = 1; this.line = null; this.face2(p); const two = this.part === 2, d = Math.abs(p.x - this.x), n = this.nn = (this.nn || 0) + 1, hang = T.run.st.hang;
        if (hang) { yield* this.near(p, 60, 60); this.forcePose = ['lookup', 0]; for (let i = 0; i < 50 && T.run.st.hang; i++) yield; if (T.run.st.hang) { this.tele = 24; this.forcePose = ['cast', 0]; yield* waitN(24); if (T.run.st.hang) { T.run.st.chill = 1; sfx('perfect'); this.ring(60); } yield* waitN(20); } continue; }
        if (n % 4 === 0) yield* this.winter(p); else if (two && n % 4 === 2) { yield* this.shatter(p); if (Math.random() < 0.5) yield* this.shatter(p); }
        else if (d < 52 && Math.random() < 0.55) yield* this.pulse(p); else if (d > 100 || Math.random() < 0.5) yield* this.step(p); else { yield* this.near(p, 40, 70); yield* this.swing('a1', 18, 42, 7, { step: 1.2 }); this.face2(p); yield* this.swing('a2', 9, 42, 7, { step: 1.4 }); this.face2(p); yield* this.swing('a4', 14, 48, 10, { step: 1.8, kx: 5, ky: -3, heavy: true }); }
        this.forcePose = null; this.face2(p); yield* waitN(two ? 22 : 32);
      }
    }
  }

  T.KINDS.nyra = {
    start(z) {
      const st = C.stage(z, 'hall'), s = T.run.st, part = clamp(G.state.tale.nyra || 1, 1, 2), p = G.player; X3.clear(z); p.invuln = 40; st.lo = st.X(350); st.hi = st.X(690); Object.assign(st.h, { doorOpen: 0, crack: 0, kite: 0, players: 0, desk: part === 1 ? 1 : 0 });
      if (T.run.lostNyra) { T.run.lostNyra = false; G.state.tale.nyraLost = (G.state.tale.nyraLost || 0) + 1; } Object.assign(s, { st, hang: null, kick: 0, chill: 0, no: 0 });
      C.place(st, 432, 1); C.check(st, 432); C.full(); X4.behind(st, X4.stand(st, 'aldric', 716, { face: -1 })); X4.behind(st, X4.stand(st, 'elixa', 742, { face: -1, pose: 'think' })); X4.behind(st, X4.stand(st, 'coda', 768, { face: -1, dy: -6, pose: 'guard' })); X4.behind(st, X4.stand(st, 'rook', 870, { face: -1, dy: -60, pose: 'sit' }));
      const b = z.add(Nyra.at(st, st.X(540), part)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music('boss'); b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(40); })();
      X4.mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) { const p = G.player, kx = p.x - st.off; if (s.hang || b.over) return; for (const x of PIL) if (Math.abs(kx - x) < 26 && p.onGround && b.t % 60 < 40 && !b.deaf()) SW.text(c, 'W', Math.round(st.X(x) - cam.x), Math.round(st.g - 70 - cam.y), GOLD, { align: 'center', raw: true }); } });
      // her last verse: the film's close-up, a slanted band across the picture
      X4.mine(st, { x: 0, y: 0, front: true, update() { }, draw(c) {
        const t = b.verse; if (!t) return; const im = art.bg.ult_nyra, k = t < 9 ? t / 9 : t > 39 ? (48 - t) / 9 : 1, h = Math.round(92 * (1 - Math.pow(1 - k, 3))), y0 = 128 - (h >> 1); if (h < 3) return;
        c.globalAlpha = 0.45 * k; R(c, '#04060e', 0, 0, SW.W, SW.H); c.globalAlpha = 1; c.save(); c.beginPath(); c.moveTo(0, y0 + 8); c.lineTo(SW.W, y0 - 8); c.lineTo(SW.W, y0 + h - 8); c.lineTo(0, y0 + h + 8); c.closePath(); c.clip(); R(c, '#0a1030', 0, y0 - 10, SW.W, h + 20);
        if (im && im.width) { const w = SW.W, hh = w * im.height / im.width; c.imageSmoothingEnabled = true; c.drawImage(im, Math.round(-t * 0.3), y0 + h / 2 - hh * 0.42, w + 16, hh * (w + 16) / w); c.imageSmoothingEnabled = false; }
        c.globalAlpha = 0.5; for (let i = 0; i < 10; i++) R(c, i % 2 ? ICE : '#ffffff', ((i * 83 + t * 23) % 600) - 80, y0 + ((i * 37) % h), 50, 1); c.globalAlpha = 1; c.restore(); window.MV.ep5.LN(c, ICE, 0, y0 + 8, SW.W, y0 - 8, 2); window.MV.ep5.LN(c, ICE, 0, y0 + h + 8, SW.W, y0 + h - 8, 2); R(c, '#04060e', 8, y0 + h - 22, 74, 13); SW.text(c, W('LAST VERSE', '绝唱'), 14, y0 + h - 19, '#ffffff', { raw: true });
      } });
      G.toast(W('She cuts what she hears', '她听得见的，都砍得掉'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, b = s.boss; if (!st || !b || b.over || p.dead) { if (s) s.hang = null; return; } const kx = p.x - st.off, g = st.g; if (s.kick > 0) { s.kick--; if (p.onGround && s.kick < 50) s.kick = 0; } if (s.no > 0) s.no--;
      if (s.hang) {
        const h = s.hang; let mv = 0; if (I.held('up')) mv = -1.5; else if (I.held('down')) mv = 1.9; h.y = clamp(h.y + mv, g - 104, g); p.x = st.X(h.x) + h.side * 9; p.y = h.y; p.vx = p.vy = 0; p.face = -h.side; p.wallT = 3; p.state = 'fall'; if (SW.frame % 9 === 0) fx.spark(st.X(h.x), h.y - 26, GOLD, 1, 0.8); const side = b.x > p.x ? 1 : -1;
        if (s.chill) { s.chill = 0; s.hang = null; s.no = 50; p.enter('hurt'); p.vy = -1; p.vx = h.side * 2; G.state.hp = Math.max(1, G.state.hp - 6); fx.spark(p.x, p.y - 20, ICE, 14, 2); return; }
        if (I.hit('jump') || I.hit('attack')) { I.consume('jump'); I.consume('attack'); s.hang = null; s.no = 24; p.wallT = 0; p.enter('fall'); p.face = side; const up = g - p.y; p.vx = side * 5; p.vy = up > 30 ? -0.6 : -3; s.kick = up > 26 ? 60 : 0; s.kx = clamp((b.x - p.x) / 16, -9, 9); s.kn = 0; sfx('dash'); fx.dust(p.x, p.y - 10, 3, -side); } else if (h.y >= g && !I.held('up')) { s.hang = null; p.enter('idle'); }
        return;
      }
      s.chill = 0;
      if (s.kick > 0) { p.vx = s.kx; if (++s.kn > 6) p.vy = Math.min(7, p.vy + 0.35); X4.pose(p, 'a4', 1); if (Math.abs(p.x - b.x) < 24 && p.y > b.y - 44 && !b.changing && !(b.invuln > 0)) { const atk = { team: 'player', dmg: 34, kx: 3, hitSet: new Set() }; b.takeHit(atk, G); b.flashT = 6; sfx('heavy'); fx.shake(5, 14); fx.spark(b.x, b.y - 26, GOLD, 18, 3); fx.text(b.x, b.y - 40, '-34', GOLD); s.kick = 0; p.vx = -Math.sign(s.kx) * 2.4; p.vy = -3; p.invuln = Math.max(p.invuln, 24); } }
      else if (!s.no && I.held('up') && p.state !== 'hurt' && p.state !== 'guard') { const x = PIL.find(q => Math.abs(q - kx) < 12); if (x) { s.hang = { x, y: Math.min(p.y, g - 3), side: kx < x ? -1 : 1 }; sfx('zap'); fx.ring(st.X(x), p.y - 24, GOLD, 2, 14, 10); if (!s.told) { s.told = 1; fx.text(p.x, p.y - 46, W('W: up.  K: kick off', 'W：往上。K：蹬出去'), GOLD); } } }
    }
  };
  SW.nyraFight = { Nyra };
})();
