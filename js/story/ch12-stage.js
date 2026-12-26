'use strict';
// Shattered Worlds - the Ash Dunes of the film's twelfth episode as a place to play in (chapter 12), on the film's own
// set (MV.ep12 in js/film/ep12.js), and the small jobs inside the film's own shots.
//   set: 'dunes12' (the Ash Dunes under the crown-ship: the painting, three ridges of sand, the wreckage, the crown's shadow)
//   { kind: 'six' }   "Then hit me. Once. One that counts." Itsuki stands with his arms folded and does not hit back.
//                     Every blow that reaches him is answered and counted aloud: an open palm, a lean, gone and behind
//                     you, a step over, one palm that puts you back where you started. The sixth has to be everything:
//                     the Storm Pierce (W + U), and a hand closes on it. "Six. Still doesn't count." Then his one move.
//                     Nobody can lose this one, and nobody can win it.
//   jobs: jump for the kite (K), get up (W), the storm back into his hand (U)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard, D = SW.data;
  if (!MV || !MV.ep12 || !C || !C.SETS || !C.FilmBoss || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E12 = MV.ep12, W = Y.W, GOLD = '#ffe27a', VIO = '#b48cff', PALE = '#efe2ff', R = art.rect, clamp = SW.clamp, sfx = C.sfx, waitN = C.wait;
  const DX = 700;   // where the painting of the Dunes stands on the Ash Road's floor
  const X12 = SW.ch12 = { DX };

  // ---------- a one-screen painting stood on the area's floor (as chapters 4 and 11 do it) ----------
  const on = (S, st, x0, gr) => { const P = Object.create(S); P.set = { ground: gr, floor: () => gr }; P.gy = () => gr; P.fork = () => null;
    P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => fn(c, cx - x0, cy - (st.g - gr), t, s), z); return P; };
  const lock = (st, x0, gr) => {
    const z = st.zone; z._lock = { x: x0 + st.off, y: st.g - gr }; if (z._lockDraw) return; z._lockDraw = 1;
    z.draw = function (c, cam, g) { const L = this._lock; if (L) { cam.x = L.x + cam.x - Math.round(g.cam.x); cam.y = L.y + cam.y - Math.round(g.cam.y); g.cam.x = L.x; g.cam.y = L.y; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st && st.c12) { const z = st.zone; if (st.decor) { z.decor = st.decor; st.decor = null; } z._lock = null; delete z.draw; z._lockDraw = 0; } return _strip.apply(this, arguments); };
  C.SETS.dunes12 = { zone: 'dunes', ref: 900, lo: DX + 40, hi: DX + 440, build(S, g, st) {
    st.c12 = 1; st.decor = st.zone.decor; st.zone.decor = []; const im = MV.img('/assets/source/surface.png');
    S.addDraw(c => { R(c, '#05060c', 0, 0, SW.W, SW.H); if (im.complete && im.naturalWidth) { const ky = im.naturalHeight / SW.H, x0 = (im.naturalWidth - SW.W * ky) / 2; c.imageSmoothingEnabled = true; c.drawImage(im, x0, 0, SW.W * ky, SW.H * ky, 0, 0, SW.W, SW.H); c.imageSmoothingEnabled = false; } }, -90);
    const P = on(S, st, DX, 222); E12.crownOver(P); E12.sand(P); E12.dunesProps(P); E12.sandWind(P, 0.5); lock(st, DX, 222); return {}; } };
  Object.assign(C.AT, { six: ['dunes12', DX + 214] });

  // ================================================================ six blows and one move
  const SAY = [['One. Doesn\'t count.', '一。不算。'], ['Two.', '二。'], ['Three. Doesn\'t count.', '三。不算。'], ['Four.', '四。'], ['Five.', '五。']];
  const FIVE = ['#ff7a3a', '#9cf0d0', '#ffe27a', '#c89a5a', '#7ab8ff'];   // fire, wind, thunder, earth, water
  class Its extends C.FilmBoss {
    static at(st) {
      const h = D.heroes.itsuki, b = C.FilmBoss.make(Its, 'tl_its12', { name: W('ITSUKI', '一树'), sub: W('One that counts', '算数的那一下'), sheet: h.sheet, hp: 999, dmg: 1, speed: 2, xp: 0, creds: 0, boss: 'itsuki', idle: 30, w: 14, h: 34 }, st.X(DX + 262), st.g, 0);
      Object.assign(b, { stg: st, col: VIO, lo: st.lo + 4, hi: st.hi - 4, _3: 1, cnt: 0, gap: 0, quiet: 0, grip: 0, six: 0, wheel: 0, t5: 0 }); return b;
    }
    floor() { return this.hpMax; }
    parry(atk, g) {
      const p = g.player; atk.dealt = 0; if (this.six) return true;
      if (this.gap > 0) { this.palm(); return true; }
      if (this.cnt < 5) { this.cnt++; this.gap = 50; this.quiet = 0; sfx('block'); this.gen = this.answer(this.cnt, p); return true; }
      if (atk.kaelPierce || this.t - this.t5 > 1200) { this.catches(p); return true; }
      this.palm(); if (!this.tB || this.t - this.tB > 80) { this.tB = this.t; fx.text(this.x, this.y - 58, W('W + U: Storm Pierce. All of it', 'W + U：雷穿。全部'), GOLD); } return true;
    }
    palm() { fx.spark(this.x + this.face * 9, this.y - 24, '#ffffff', 5, 2); }
    hurtBox(x, y, w, h, dmg, ex) { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: 3, hitSet: new Set(), srcX: this.x, src: this }, ex || {}); SW.strike(G, a); return a.result; }
    update(g, z) { if (!g.busy() && !this.over && g.player && !g.player.dead) this.extra(g, z, g.player); super.update(g, z); }
    extra(g, z, p) {
      const S = g.state; if (this.gap > 0) this.gap--; if (this.wheel > 0) this.wheel--; S.hp = Math.max(S.hp, 1);
      if (this.grip) { p.x = this.grip + (this.t % 24 < 12 ? 1 : -1); p.vx = 0; p.vy = 0; p.face = this.x >= p.x ? 1 : -1; X4.pose(p, 'a4', 1); if (this.t % 12 === 0) { fx.spark(this.x - this.face * -17, this.y - 24, this.t % 24 ? GOLD : '#ffffff', 5, 2); sfx('zap'); fx.dust(p.x - p.face * 6, p.y, 2, -p.face); } }
      if (this.cnt === 5 && !this.six) { S.energy = Math.max(S.energy, 60); if (p.cd && !p._kPierce) p.cd.wu = 0; if ((this.t - this.t5) % 420 === 200) G.toast(W('W + U: Storm Pierce. All of it', 'W + U：雷穿。全部'), GOLD); }
      if (!this.six && !this.gen && ++this.quiet % 480 === 0) this.say('Then hit me. Once.', '那就打中我。一下就行。', 100);
    }
    // what each of the first five gets
    * answer(n, p) {
      const me = this, away = this.x >= p.x ? 1 : -1; this.vx = 0; this.face2(p); this.say(SAY[n - 1][0], SAY[n - 1][1], 84);
      if (n === 1) { this.forcePose = ['guard', 0]; fx.spark(this.x - away * 10, this.y - 24, '#ffffff', 10, 3); fx.slash(this.x - away * 8, this.y - 24, away, 1, GOLD, 24); G.hitstop = 5; p.vx = -away * 2.4; yield* waitN(22); }
      else if (n === 2) { yield* this.hop(this.x + away * 32, this.y, 12, 16); }
      else if (n === 3) { sfx('tele'); fx.ring(this.x, this.y - 22, VIO, 3, 24, 12); for (let i = 0; i < 6; i++) { this.alpha = 1 - i / 6; yield; } this.alpha = 0; this.invuln = 20; yield* waitN(10);
        this.x = clamp(p.x - p.face * 40, this.lo, this.hi); fx.ring(this.x, this.y - 22, VIO, 3, 24, 12); for (let i = 0; i < 6; i++) { this.alpha = (i + 1) / 6; yield; } this.alpha = 1; this.face2(p); }
      else if (n === 4) { const side = p.x >= this.x ? 1 : -1; yield* this.hop(clamp(p.x + side * 36, this.lo, this.hi), this.y, 34, 22); this.face2(p); }
      else { this.forcePose = ['guard', 0]; fx.spark(this.x - away * 8, this.y - 34, '#ffffff', 12, 3); fx.ring(this.x - away * 6, this.y - 30, '#ffffff', 3, 26, 12); G.hitstop = 6; fx.shake(4, 8); this.hurtBox(p.x - 12, p.y - 36, 24, 36, 1, { kx: -away * 6, ky: -3.4 });
        this.t5 = this.t; yield* waitN(50); G.toast(W('W + U: Storm Pierce. All of it', 'W + U：雷穿。全部'), GOLD); }
      this.forcePose = ['cross', 0]; yield* waitN(10); if (n === 3 && !this.t3) { this.t3 = 1; X6.kael('...!', '……！', 50); }
    }
    // the sixth: an open hand closes on the lightning and holds it there; and then the one move
    catches(p) {
      if (this.six) return; this.six = 1; const me = this; this.face2(p); G.hitstop = 12; sfx('perfect'); sfx('zap'); fx.flash('#ffffff', 10); fx.shake(8, 20); fx.ring(this.x - this.face * -8, this.y - 25, GOLD, 4, 60, 20); fx.ring(this.x, this.y - 25, '#ffffff', 4, 36, 14);
      this.gen = (function* () {
        me.vx = 0; me.forcePose = ['reach', 0]; me.grip = clamp(p.x, me.x - 44, me.x + 44); if (Math.abs(me.grip - me.x) < 30) me.grip = me.x - me.face * 34;
        yield* waitN(16); me.say('...That one. Almost.', '……这一下，差一点。', 110); yield* waitN(116);
        me.grip = 0; sfx('block'); fx.shake(4, 10); fx.ring(me.x + me.face * 17, me.y - 24, VIO, 3, 30, 12); me.hurtBox(p.x - 12, p.y - 36, 24, 36, 1, { kx: me.face * 4, ky: -2.6 }); me.forcePose = ['cross', 0]; yield* waitN(34);
        me.cnt = 6; sfx('block'); me.say('Six. Still doesn\'t count.', '六。还是不算。', 110); yield* waitN(116);
        // one palm, flat on the chest, and the five lights turn once, all together
        me.forcePose = ['guard', 0]; yield* waitN(12); me.face2(p); sfx('dash'); const x0 = me.x, x1 = p.x - me.face * 16;
        for (let i = 1; i <= 8; i++) { me.x = x0 + (x1 - x0) * i / 8; me.forcePose = ['dash', 0]; if (i % 2) fx.ghost(me.sheet, 'dash', 0, me.x, me.y, me.face < 0); yield; }
        me.forcePose = ['a1', 1]; me.wheel = 50; G.hitstop = 14; fx.flash('#ffffff', 12); fx.shake(10, 26); sfx('explode'); sfx('perfect'); FIVE.forEach((col, i) => fx.ring(p.x, p.y - 22, col, 3, 30 + i * 12, 14 + i * 3)); fx.spark(p.x, p.y - 22, '#ffffff', 24, 4);
        G.state.hp = Math.max(G.state.hp, 6); me.hurtBox(p.x - 14, p.y - 40, 28, 40, 1, { kx: me.face * 8, ky: -4.6, heavy: true, down: true }); G.state.hp = 1;
        yield* waitN(20); me.forcePose = ['idle', 0]; yield* waitN(50);
        me.leave(30, () => { if (p.state === 'guard') p.enter('idle'); }); me.overTick = () => { me.forcePose = ['idle', 0]; };
      })();
    }
    * plan(z, p) { for (; ;) { this.vx = 0; this.alpha = 1; this.face2(p); this.forcePose = ['cross', 0]; yield; } }
    under(c, x, y) { if (this.alpha === 0) return; const p = Math.sin(this.t * 0.04); for (let i = 0; i < 5; i++) { const an = this.t * (this.wheel > 0 ? 0.28 : 0.03) + i * 1.2566, r = this.wheel > 0 ? 20 + (50 - this.wheel) * 0.5 : 15 + p; art.glow(c, Math.round(x + Math.cos(an) * r), Math.round(y - 26 + Math.sin(an) * r * 0.6), 3, FIVE[i], 0.8); R(c, FIVE[i], Math.round(x + Math.cos(an) * r), Math.round(y - 26 + Math.sin(an) * r * 0.6), 1, 1); } }
    over2(c, x, y) {
      const t = this.t;
      if (this.grip) { const hx = Math.round(x + this.face * 17), hy = Math.round(y - 24); art.glow(c, hx, hy, 8, VIO, 0.45 + 0.1 * Math.sin(t * 0.4)); art.glow(c, hx, hy, 3, GOLD, 0.7);
        for (let k = 0; k < 5; k++) { let px = hx, py = hy; c.fillStyle = k % 2 ? GOLD : (k ? '#ffffff' : VIO); for (let s = 0; s < 4; s++) { px += Math.round(Math.cos(t * 1.1 + k * 1.3 + s) * 2.5); py += Math.round(Math.sin(t * 1.4 + k * 2.3 + s * 0.7) * 2.5); c.fillRect(px, py, 1, 1); } } }
      // he counts every one out loud: six boxes, struck through as he counts them
      if (this.over) return; const zh = SW.i18n && SW.i18n.lang === 'zh', x0 = 180, y0 = 66;
      for (let i = 0; i < 6; i++) { const X = x0 + i * 20, on = i < this.cnt; c.globalAlpha = 0.72; R(c, '#080410', X, y0, 16, 14); c.globalAlpha = 1; const col = on ? GOLD : '#5a4a7a'; R(c, col, X, y0, 16, 1); R(c, col, X, y0 + 13, 16, 1); R(c, col, X, y0, 1, 14); R(c, col, X + 15, y0, 1, 14);
        SW.text(c, zh ? '一二三四五六'[i] : String(i + 1), X + 8, y0 + 3, on ? GOLD : '#7a6a98', { align: 'center', raw: true }); if (on) for (let k = 0; k < 13; k++) R(c, '#ff5a6a', X + 1 + k, y0 + 1 + Math.round(k * 11 / 12), 2, 1); }
      if (this.cnt > 0) SW.text(c, W('DOESN\'T COUNT', '不算'), x0 + 126, y0 + 3, '#ff8a9a', { raw: true });
    }
  }
  X12.Its = Its;
  T.KINDS.six = {
    start(z) {
      const st = C.stage(z, 'dunes12'), s = T.run.st, p = G.player; X3.clear(z); C.full(); C.place(st, DX + 214, 1); C.check(st, DX + 214); p.invuln = 20; Object.assign(s, { st, t: 0, kb: null, cap: null });
      const b = z.add(Its.at(st)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music('boss'); X6.voice(st); b.gen = (function* () { b.forcePose = ['cross', 0]; yield* waitN(30); })();
      G.toast(W('Hit him. Once. One that counts', '打中他。一下就行——算数的那种'), GOLD);
    },
    tick() { }
  };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off2 = over(S, c => say2(c, W(en, zh), 190, GOLD)); let r = 0; for (let i = 0; i < (lim || 1500) && !(r = ok()); i++) yield 1; off2(); return r; };
  E12.kite = function* (S, kael) { yield* prompt(S, 'K: jump for the kite', 'K：跳上纸鸢', () => tap('jump') || I.held('jump')); };
  E12.up = function* (S, kael) { yield* prompt(S, 'W: get up', 'W：站起来', () => I.held('up') || tap('up')); };
  E12.spark = function* (S, kael) { yield* prompt(S, 'U: the storm, back into your hand', 'U：让雷回到手里', () => tap('skill') || I.held('skill')); };
})();
