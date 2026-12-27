'use strict';
// Shattered Worlds - the played parts of chapter 15 (film episode 15, the finale), on the film's own ring.
//   { kind: 'legion' }  The last note goes up and everybody goes. Kael and Nyra hold the middle of the line: three ranks
//                       of the Legion's soldiers out of the crack. Nyra's ice comes in every few seconds.
//   { kind: 'vael' }    LORD VAEL himself. Nobody fights him alone: Rook, Brakk, Sen and Nami, then Nyra's ice and Pyra's
//                       fire strike in one after another as his health comes down (the film's four exchanges), and each
//                       leaves him open. He glides, never walks:
//                         cut      two blows of violet               sweep   a ring round him: stand back
//                         leap     up, and down where you stand      rush    straight through you: jump it
//                         grab     his hand closes on the air: be off the ground, or behind him
//                       At two fifths of his health Kael's own blow lands ("Touched you."), and he answers with the
//                       weight of the Crown: the film goes on from there.
//   { kind: 'three' }   Extra time: three layers against Lord Vael, one score each. The Sky's arrow from a mile away,
//                       the Surface's fist, Deepline's leap for the Crown itself; Rook keeps the count. He adds the
//                       weight: a crown-ring forms over a stretch of the floor and falls (get out from under it).
//                       After the third score the film takes the Storm Pierce.
//   Both fights with him can be lost; he eases a little after each loss.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X14 = SW.ch14, X15 = SW.ch15, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard;
  if (!C || !X4 || !X6 || !X14 || !X14.Its1 || !X15 || !C.FilmBoss || !MV || !MV.ep15) return;
  const Base = Object.getPrototypeOf(X14.Its1);   // the things in a ring that hurt (bolts, spots, waves) and how they are drawn
  const E15 = MV.ep15, W = Y.W, R = art.rect, GOLD = '#ffe27a', INK = '#07040e', VIO = '#b48cff', ICE = '#bfe9ff', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, PX = X15.PX;
  const NAME = () => W('LORD VAEL', '君主维尔'), SC = 0.78;   // (the film's sheet of him is baked large)

  // ================================================================ the Legion
  const MAN = k => ({ name: W(k === 2 ? 'Legion Vanguard' : 'Legion Soldier', k === 2 ? '军团先锋' : '军团士兵'), sheet: E15.sol(k), hp: [80, 96, 240][k], dmg: [7, 8, 10][k], speed: [1.15, 1.0, 0.85][k], xp: 6, creds: 0, ai: 'melee', range: [28, 36, 32][k], aggro: 900, windup: [26, 30, 34][k], w: 12, h: 30 });
  class Sol extends SW.Enemy {
    static at(st, x, k) { const e = C.make(Sol, 'tl_sol15', MAN(k), st.X(x), st.g); e.tl = true; e._3 = 1; e.stg = st; e.state = 'chase'; e.face = -1; return e; }
    update(g, z) { if (g.busy()) return; super.update(g, z); this.x = clamp(this.x, this.stg.lo - 30, this.stg.hi + 130); }
    superArmor() { return false; }
  }
  X15.Sol = Sol;
  T.KINDS.legion = {
    start(z) {
      const st = C.stage(z, 'rim15'), s = T.run.st, p = G.player; X3.clear(z); z.ents.forEach(e => { if (e instanceof Sol) e.gone = true; }); z.ents = z.ents.filter(e => !e.gone);
      C.full(); C.place(st, PX + 150, 1); C.check(st, PX + 150); p.invuln = 40; Object.assign(s, { st, t: 0, wave: 0, men: [], done: 0, end: 0, ice: 200, kb: null, cap: null });
      s.ny = X4.stand(st, 'nyra', PX + 118, { face: 1, pose: 'guard' }); ['pyra', 'brakk', 'sen', 'rook'].forEach((id, i) => { const e = X4.behind(st, X4.stand(st, id, PX + 20 + i * 22, { face: 1, pose: 'guard', dy: i % 2 ? -8 : -3 })); e.alpha = 0.8; });
      X6.voice(st); SW.audio.music('boss'); G.toast(W('Hold the middle of the line: three ranks', '守住中间：三排'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, z = G.zone; if (!st || p.dead) return; s.t++; if (s.done) { if (++s.end === 70) T.next(); return; }
      const alive = s.men.filter(e => !e.dead && !e.gone);
      const rank = ks => { ks.forEach((k, i) => { const e = z.add(Sol.at(st, 500 + PX + i * 44, k)); e.stun = i * 24; s.men.push(e); }); sfx('land'); fx.flash(VIO, 4); };
      if (s.wave === 0 && s.t === 30) { s.wave = 1; rank([0, 0, 1]); }
      else if (s.wave === 1 && alive.length <= 1 && s.t > 150) { s.wave = 2; rank([1, 0, 1, 0]); G.toast(W('Second rank', '第二排'), GOLD); }
      else if (s.wave === 2 && alive.length <= 1 && s.t > 400) { s.wave = 3; rank([0, 2, 1, 1]); G.toast(W('The last rank, and their vanguard', '最后一排，还有先锋'), GOLD); }
      else if (s.wave === 3 && (alive.length === 0 || s.t > 6000)) { s.done = 1; alive.forEach(e => { e.gone = true; }); s.ny.say('...The verse is over.', '……这一段，唱完了。', 80); return; }
      // Nyra's ice, on the nearest of them
      if (--s.ice <= 0 && alive.length) { s.ice = 260; const a = s.ny, e = alive.slice().sort((q, r) => Math.abs(q.x - a.x) - Math.abs(r.x - a.x))[0];
        a.face = e.x >= a.x ? 1 : -1; a.act('cast', 30, 1); sfx('zap'); fx.ring(e.x, e.y - 18, ICE, 3, 30, 14); fx.spark(e.x, e.y - 20, '#ffffff', 12, 2.6); for (let i = 0; i < 4; i++) fx.debris(e.x - 9 + i * 6, e.y - 4, ICE, 2);
        e.takeHit({ dmg: 26, kx: a.face * 2, ky: -2, team: 'player', hitSet: new Set(), srcX: a.x }, G); e.stun = Math.max(e.stun || 0, 70); }
    }
  };

  // ================================================================ Lord Vael
  // who strikes in, and when (his health as a share), in the first fight: [hero, colour, pose, share]
  const INS = [['rook', '#5fe0d0', 'launcher', 0.88], ['brakk', '#c9a36a', 'a3', 0.76], ['sen', '#ffa0c0', 'launcher', 0.64], ['nyra', ICE, 'cast', 0.52]];
  const SCORE = [['Sky', '天空层', '#bff0ff', 0.7, 'ONE! Sky!', '一分！天空层！'], ['Surface', '地表', '#c9a36a', 0.4, 'TWO! Surface!', '两分！地表！'], ['Deepline', '深线', '#ffa0c0', 0.1, 'THREE! Deepline! That\'s us!', '三分！深线！是我们！']];
  class Vael extends Base {
    static at(st, mode, lost) {
      if (MV.crispVael) MV.crispVael(); const sheet = (E15.solidVael && E15.solidVael()) || (art.sheets.mv_vael ? 'mv_vael' : 'sg_vael');
      const b = C.FilmBoss.make(Vael, 'tl_vael15', { name: NAME(), sub: mode === 1 ? W('He blew out nine lamps', '他吹灭过九盏灯') : W('Extra time: three layers, one score', '加赛：三层，记一样的分'), sheet, hp: mode === 1 ? 1000 : 560, dmg: 8, speed: 1.5, xp: 0, creds: 0, boss: 'vael', idle: 30, w: 18, h: 64 }, st.X(PX + 372), st.g);
      Object.assign(b, { stg: st, mode, col: VIO, lo: st.lo + 10, hi: st.hi - 10, _3: 1, bolts: [], spots: [], rolls: [], softK: Math.max(0.5, 1 - 0.15 * (lost || 0)), turnN: 0, nIn: 0, score: 0, busyIn: 0, iced: 0, grab: null, ringT: null, arrow: null, wave2: null, endT: 0, lit: 0 }); return b;
    }
    say(en, z, n) { this.vb = { s: W(en, z), t: n || 90 }; }   // (his words go over his horns, not across his chest)
    floor() { return Math.round(this.hpMax * (this.mode === 1 ? 0.4 : 0.1)); }
    onWin() { T.run.lost_vael = this.mode; }
    reached() { this.lit = 1; }
    clearAll() { super.clearAll(); this.grab = null; this.ringT = null; }
    extra(g, z, p) {
      const s = T.run.st, gy = this.stg.g; this.things(p); if (this.vb && --this.vb.t <= 0) this.vb = null; if (this.endT) { s.acts = (s.acts || []).filter(k => !k.next().done); return; }
      // the weight: a crown-ring over a stretch of the floor
      const q = this.ringT; if (q) { q.n--; if (q.n === 0) { sfx('explode'); fx.shake(9, 20); fx.flash(VIO, 5); fx.ring(q.x, gy - 4, VIO, 5, 70, 18); this.hurtBox(q.x - q.w / 2, gy - 60, q.w, 60, this.dm(10), { kx: p.x < q.x ? -4 : 4, ky: -5, heavy: true }); } if (q.n < -26) this.ringT = null; }
      // the hand that closes on the air
      const gb = this.grab; if (gb) { gb.n--; if (gb.n === 0) { const ahead = (p.x - this.x) * this.face > 0 && Math.abs(p.x - this.x) < 170; sfx('tele');
          if (ahead && p.onGround) { fx.ring(p.x, p.y - 20, VIO, 4, 40, 14); this.hurtBox(p.x - 12, p.y - 40, 24, 40, this.dm(10), { kx: -this.face * 6, ky: -8, heavy: true, down: true }); fx.text(p.x, p.y - 54, W('the Crown has him', '王冠抓住了他'), VIO); }
          else fx.text(this.x, this.y - 84, W('closed on air', '抓了个空'), '#d8c8ff'); } if (gb.n < -14) this.grab = null; }
      if (this.iced > 0) { this.iced--; this.vx = 0; this.forcePose = ['hurt', 0]; if (this.iced % 10 === 0) fx.spark(this.x - 16 + (this.iced % 32), gy - 6 - (this.iced % 18), ICE, 2, 1); }
      // who strikes in next
      if (!this.busyIn && !this.air && this.alpha !== 0) {
        if (this.mode === 1) { if (this.nIn < INS.length && this.hp <= this.hpMax * INS[this.nIn][3]) s.acts.push(this.strikeIn(this.nIn++)); else if (this.lit && this.nIn >= INS.length && !this.iced) this.touched(p); }
        else if (this.score < 3 && (this.hp <= this.hpMax * SCORE[this.score][3] + 1 || (this.lit && this.score === 2))) s.acts.push(this.scores(this.score));
      }
      s.acts = (s.acts || []).filter(k => !k.next().done);
    }
    // ---- the film's four exchanges: one of them comes in, lands it, and leaves him open
    * strikeIn(k) {
      const me = this, s = T.run.st, [id, col, pose] = INS[k], a = s.line[id], gy = this.stg.g; if (!a) return; this.busyIn = 1;
      const side = this.x > a.x ? 1 : -1, x0 = a.x0; a.alpha = 1; a.face = side; a.now = { pose: 'charge', n: 14, f: 0 }; sfx('charge'); yield* waitN(12);
      if (k === 3) {   // Nyra's ice locks his feet to the floor; Pyra's fire breaks the ice and him with it
        a.now = { pose: 'cast', n: 40, f: 1 }; a.say('Pyra. Burn my ice.', '派拉。烧我的冰。', 80); sfx('zap'); this.clearAll(); this.gen = this.reel(150); this.iced = 150; this.y = gy; this.alpha = 1; fx.ring(this.x, gy - 6, ICE, 4, 50, 16); G.toast(W('His feet are locked: everything you have', '他的脚冻住了：全力打'), GOLD); yield* waitN(110);
        const py = s.line.pyra; if (py) { py.alpha = 1; py.now = { pose: 'a4', n: 30, f: 1 }; py.say('Sky ice? My pleasure.', '天空层的冰？乐意之至。', 80); } sfx('swing'); yield* waitN(36);
        sfx('explode'); fx.shake(7, 18); fx.flash('#ff7a3a', 6); fx.ring(this.x, gy - 18, '#ff7a3a', 5, 60, 18); fx.debris(this.x, gy - 10, ICE, 12); fx.spark(this.x, gy - 24, '#ffd24a', 20, 3.4); this.iced = 0; this.flashT = 8; this.hp = Math.max(this.floor(), this.hp - Math.round(this.hpMax * 0.07)); if (this.hp <= this.floor()) this.lit = 1;
        yield* waitN(30); a.alpha = 0.8; a.now = null; if (py) { py.alpha = 0.8; py.now = null; } this.busyIn = 0; return; }
      const x1 = this.x - side * 34; sfx('dash'); fx.dust(a.x, gy, 3, -side); for (let i = 1; i <= 9; i++) { const t = i / 9; a.x = x0 + (x1 - x0) * (1 - (1 - t) * (1 - t)); a.now = { pose: 'dash', n: 3, f: 0 }; yield; }
      a.now = { pose, n: 26, f: 1 }; fx.slash(this.x - side * 4, this.y - 30, side, 3, col, 44); fx.ring(this.x, this.y - 30, col, 4, 44, 16); fx.spark(this.x, this.y - 32, '#ffffff', 16, 3); sfx('heavy'); fx.shake(6, 14); G.hitstop = 6;
      if (k === 2) { this.rolls.push({ x: a.x, v: side * 3.2, col: '#6ac8ff', soft: 1 }); sfx('splash'); }   // and Nami's wave breaks over him
      this.clearAll(); this.flashT = 8; this.y = gy; this.alpha = 1; this.hp = Math.max(this.floor() + 1, this.hp - Math.round(this.hpMax * 0.05)); this.gen = this.reel(54);
      if (!this.tH) { this.tH = 1; G.toast(W('An opening: hit him while he reels', '破绽：趁他站不稳，打'), GOLD); }
      yield* waitN(22); for (let i = 1; i <= 18; i++) { const t = i / 18; a.x = x1 + (x0 - x1) * t; a.y = gy + (a.dy || 0) - Math.sin(t * Math.PI) * 18; a.now = { pose: 'jump', n: 3, f: 0 }; yield; } a.x = x0; a.y = gy + (a.dy || 0); a.now = null; a.face = 1; a.alpha = 0.8; this.busyIn = 0;
    }
    // "Touched you." And the weight of the Crown
    touched(p) {
      if (this.endT) return; this.endT = 1; const me = this, S = G.state.tale; this.clearAll(); if (S.vaelLost) delete S.vaelLost; T.run.lost_vael = null; this.iced = 0;
      this.gen = (function* () {
        G.hitstop = 9; fx.flash(GOLD, 6); fx.shake(7, 16); sfx('explode'); fx.ring(me.x, me.y - 30, GOLD, 4, 60, 18); X6.kael('Touched you.', '碰到了。', 110); for (let i = 0; i < 40; i++) { me.forcePose = ['hurt', 0]; yield; }
        me.forcePose = ['special', 0]; sfx('charge'); fx.ring(me.x, me.y - 40, VIO, 6, 90, 24); yield* waitN(50); me.say('THE WEIGHT OF THE CROWN', '王冠之重', 100); me.forcePose = ['special', 1]; sfx('roar'); fx.shake(5, 60); yield* waitN(70);
        me.leave(24, () => { if (p.state === 'guard') p.enter('idle'); }); me.overTick = () => { me.forcePose = ['special', 1]; };
      })();
    }
    // ---- extra time: one score for each layer; Rook keeps the count
    * scores(k) {
      const me = this, s = T.run.st, sc = SCORE[k], gy = this.stg.g, rook = s.line.rook; this.busyIn = 1; this.clearAll();
      const land = () => { me.flashT = 10; me.y = gy; me.alpha = 1; G.hitstop = 8; fx.shake(8, 18); sfx('heavy'); sfx('perfect'); fx.ring(me.x, me.y - 30, sc[2], 5, 60, 18); fx.spark(me.x, me.y - 34, '#ffffff', 20, 3.4); me.score = k + 1; me.gen = me.reel(k === 2 ? 200 : 60); if (k < 2 && !G.player.dead) G.player.heal(Math.round(G.player.hpMax() * 0.2)); /* a score puts heart into all of them */ if (rook) rook.say(sc[4], sc[5], 100); };
      if (k === 0) {   // the Sky: from the top of Aurelia's highest spire, a mile away, one arrow with the falcon beside it
        this.arrow = { t: 0, x: this.x - 4, y: this.y - 40 }; sfx('swing'); yield* waitN(16); this.arrow = null; land(); }
      else { const id = k === 1 ? 'brakk' : 'sen', a = s.line[id], side = 1, x0 = a.x0, x1 = this.x - 36; a.alpha = 1; a.face = 1; a.now = { pose: 'charge', n: 12, f: 0 }; sfx('charge'); yield* waitN(10); sfx('dash');
        for (let i = 1; i <= 9; i++) { const t = i / 9; a.x = x0 + (x1 - x0) * (1 - (1 - t) * (1 - t)); a.now = { pose: 'dash', n: 3, f: 0 }; yield; }
        if (k === 1) { a.now = { pose: 'a2', n: 30, f: 1 }; fx.debris(this.x, gy, sc[2], 12); fx.slash(this.x - 4, this.y - 26, 1, 2, sc[2], 44); land(); }
        else { for (let i = 1; i <= 10; i++) { a.y = gy - 4 * i; a.now = { pose: 'air', n: 3, f: 0 }; yield; } a.now = { pose: 'air', n: 30, f: 1 }; fx.slash(this.x, this.y - 66, 1, 3, sc[2], 44); for (let i = 0; i < 10; i++) fx.spark(this.x - 12 + i * 3, this.y - 70 + (i % 4) * 3, i % 2 ? '#ffb7d0' : '#ffffff', 2, 1.4); land(); }
        yield* waitN(24); for (let i = 1; i <= 18; i++) { const t = i / 18; a.x = x1 + (x0 - x1) * t; a.y = gy + (a.dy || 0) - Math.sin(t * Math.PI) * 18; a.now = { pose: 'jump', n: 3, f: 0 }; yield; } a.x = x0; a.y = gy + (a.dy || 0); a.now = null; a.alpha = 0.8; }
      if (k === 2) { const S = G.state.tale, p = G.player; this.endT = 1; if (S.vaelLost) delete S.vaelLost; T.run.lost_vael = null; G.toast(W('Three layers. One score', '三层。记一样的分'), GOLD); yield* waitN(80); this.leave(24, () => { if (p.state === 'guard') p.enter('idle'); }); this.overTick = () => { me.forcePose = ['hurt', 0]; }; }
      this.busyIn = 0;
    }
    // ---- what he does
    * reel(n) { this.vx = 0; this.tele = 0; this.y = this.stg.g; this.air = false; for (let i = 0; i < n; i++) { this.forcePose = ['hurt', 0]; yield; } this.forcePose = null; }
    * glide(p, reach, n) { for (let i = 0; i < n; i++) { this.face2(p); if (Math.abs(p.x - this.x) < reach) break; this.vx = this.face * this.def.speed; this.forcePose = ['guard', 0]; yield; } this.vx = 0; }
    * cut(p) { yield* this.glide(p, 50, 80); yield* this.swing('a1', 16, 56, this.dm(7), { step: 1.2, col: VIO }); this.face2(p); yield* this.swing('a4', 12, 60, this.dm(9), { step: 1.5, col: VIO, kx: 4, heavy: true }); }
    * sweep(p) { yield* this.glide(p, 70, 50); this.vx = 0; this.tele = 46; this.forcePose = ['sweep', 0]; sfx('charge'); fx.ring(this.x, this.y - 30, VIO, 2, 30, 30); yield* waitN(46); this.forcePose = ['sweep', 1]; sfx('heavy'); fx.shake(6, 16); fx.ring(this.x, this.y - 30, VIO, 6, 74, 18); fx.ring(this.x, this.y - 30, '#ffffff', 4, 50, 14);
      this.hurtBox(this.x - 72, this.y - 56, 144, 56, this.dm(9), { kx: p.x < this.x ? -6 : 6, ky: -4, heavy: true }); yield* waitN(36); this.forcePose = null; }
    * leap(p) { const gy = this.stg.g, x0 = this.x; this.vx = 0; this.tele = 16; this.forcePose = ['jump', 0]; sfx('dash'); yield* waitN(12); this.air = true;
      for (let i = 1; i <= 16; i++) { this.y = gy - 64 * (1 - (1 - i / 16) * (1 - i / 16)); this.forcePose = ['jump', 0]; yield; }
      const tx = clamp(p.x, this.lo, this.hi); this.spots.push({ x: tx, n: 34, col: VIO, soft: 1 }); for (let i = 1; i <= 22; i++) { this.x = x0 + (tx - x0) * i / 22; this.forcePose = ['jump', 0]; yield; }
      for (let i = 1; i <= 8; i++) { this.y = gy - 64 * (1 - (i / 8) * (i / 8)); this.forcePose = ['fall', 0]; yield; } this.y = gy; this.air = false; sfx('explode'); fx.shake(7, 16); fx.ring(this.x, gy - 6, VIO, 5, 70, 18); fx.dust(this.x, gy, 5, 1); fx.dust(this.x, gy, 5, -1);
      this.hurtBox(this.x - 30, gy - 34, 60, 34, this.dm(9), { kx: p.x < this.x ? -5 : 5, ky: -5, heavy: true }); this.forcePose = ['guard', 0]; yield* waitN(40); this.forcePose = null; }
    * rush(p) { this.face2(p); this.vx = 0; this.tele = 26; this.forcePose = ['dash', 0]; sfx('charge'); yield* waitN(26); sfx('dash'); const d = this.face, hs = new Set();
      for (let i = 0; i < 22; i++) { this.x = clamp(this.x + d * 6.4, this.lo, this.hi); this.forcePose = ['dash', 0]; if (i % 2) fx.ghost((SW.mvSheet && SW.mvSheet(this.sheet, 'dash')) || this.sheet, 'dash', 0, this.x, this.y, d < 0); SW.strike(G, { team: 'enemy', x: this.x - 12, y: this.y - 26, w: 24, h: 26, dmg: this.dm(8), kx: d * 5, ky: -3, hitSet: hs, srcX: this.x - d * 8, src: this }); yield; }
      this.forcePose = ['guard', 0]; yield* waitN(34); this.forcePose = null; }
    * hand(p) { this.face2(p); this.vx = 0; this.tele = 40; this.forcePose = ['cast', 0]; sfx('tele'); this.grab = { n: 40 }; yield* waitN(40); this.forcePose = ['cast', 1]; yield* waitN(40); this.forcePose = null; }
    * weight(p) { this.face2(p); this.vx = 0; this.tele = 30; this.forcePose = ['special', 0]; sfx('charge'); this.ringT = { x: clamp(p.x, this.lo + 30, this.hi - 30), w: 96, n: 64 }; yield* waitN(64); this.forcePose = ['special', 1]; yield* waitN(40); this.forcePose = null; }
    * plan(z, p) {
      const mv = this.mode === 1 ? ['cut', 'sweep', 'leap', 'hand', 'cut', 'rush'] : ['cut', 'weight', 'rush', 'sweep', 'hand', 'weight', 'leap'];
      for (; ;) {
        this.vx = 0; this.alpha = 1; this.face2(p); if (this.endT || this.iced > 0) { this.forcePose = this.endT ? this.forcePose : ['hurt', 0]; yield; continue; }
        this.forcePose = null; yield* this[mv[this.turnN++ % mv.length]](p); this.forcePose = null; yield* waitN(30);
      }
    }
    // (he is his own sprite from the film, drawn large, as the film draws him)
    draw(ctx, cam) {
      const x = this.x - cam.x, y = this.y - cam.y, ps = this.pose(); this.under(ctx, x, y);
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(SC, SC); C.pic(ctx, this.sheet, ps[0], ps[1], 0, 0, this.face < 0, { flash: this.flashT > 0 || (this.tele > 0 && (this.tele >> 2) % 2 === 0) }); ctx.restore();
      this.over2(ctx, x, y); if (this.tele > 0) SW.text(ctx, '!', Math.round(x), Math.round(y - 112), '#ffe040', { align: 'center' }); if (this.vb) Y.bubble(ctx, { x: this.x, y: this.y - 50, bub: this.vb }, cam);
    }
    under(c, x, y) { art.glow(c, Math.round(x), Math.round(y - 40), 44, VIO, 0.2 + 0.04 * Math.sin(this.t * 0.1)); }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t, X = Math.round(x), Yy = Math.round(y), p = G.player;
      this.drawThings(c, x, y);
      if (this.iced > 0) { const k = Math.min(1, (150 - this.iced) / 14 + 0.3), Cc = [[-26, 14], [-18, 24], [-9, 30], [-2, 20], [6, 28], [14, 22], [22, 16], [28, 10]]; Cc.forEach((q, i) => { const h = Math.round(q[1] * k); for (let yy = 0; yy < h; yy++) { const w = Math.max(1, Math.round(4 * (1 - yy / h))); R(c, '#123a5a', X + q[0] - w - 1, gy - yy, w * 2 + 2, 1); R(c, yy > h - 3 ? '#ffffff' : (yy + i) % 5 ? '#bfe9ff' : '#8fd0f0', X + q[0] - w, gy - yy, w * 2, 1); } }); }
      const gb = this.grab; if (gb && gb.n > 0 && p) { const hx = X + this.face * 24, hy = Yy - 50, px = Math.round(p.x - bx), py = Math.round(p.y - by) - 22; art.glow(c, hx, hy, 8, VIO, 0.7); c.globalAlpha = 0.4 + 0.5 * (1 - gb.n / 40); for (let i = 0; i <= 24; i++) { if ((i + (t >> 1)) % 3 === 0) continue; const k = i / 24; R(c, i % 2 ? VIO : '#ffffff', Math.round(hx + (px - hx) * k), Math.round(hy + (py - hy) * k + Math.sin(k * Math.PI) * -10), 2, 1); } c.globalAlpha = 1; if ((gb.n >> 2) % 2) SW.text(c, W('K: jump', 'K：跳'), px, py - 40, '#ffe040', { align: 'center', raw: true }); }
      const q = this.ringT; if (q) { const cx = Math.round(q.x - bx), k = q.n > 0 ? q.n / 64 : 0, ry = gy - 6 - Math.round(110 * k * k), a = q.n > 0 ? 1 : Math.max(0, 1 + q.n / 26); c.globalAlpha = a;
        for (let i = 0; i < 28; i++) { const an = i / 28 * 6.283 + t * 0.05, ex = cx + Math.round(Math.cos(an) * q.w / 2), ey = ry + Math.round(Math.sin(an) * 7); R(c, INK, ex - 1, ey - 1, 4, 4); R(c, i % 4 === 0 ? '#ffffff' : VIO, ex, ey, 2, 2); if (i % 4 === 0) R(c, VIO, ex, ey - 5, 2, 4); }
        if (q.n > 0) { c.globalAlpha = 0.25 + 0.2 * ((q.n >> 2) % 2); R(c, VIO, cx - q.w / 2, gy - 1, q.w, 2); } c.globalAlpha = 1; }
      const ar = this.arrow; if (ar) { ar.t++; const k = Math.min(1, ar.t / 16), x1 = Math.round(ar.x - bx), y1 = Math.round(ar.y - by), x0 = x1 - 330, y0 = y1 - 230, ax = x0 + (x1 - x0) * k, ay = y0 + (y1 - y0) * k; for (let i = 0; i < 30; i++) R(c, i < 3 ? '#ffffff' : i % 3 ? '#bff0ff' : '#6ac8ff', Math.round(ax - (x1 - x0) / 300 * i * 4), Math.round(ay - (y1 - y0) / 300 * i * 4), 2, 2); art.glow(c, Math.round(ax), Math.round(ay), 8, '#bff0ff', 0.6); }
      // the board of the Tournament of Three Layers: this time all three play on one side
      if (this.mode !== 2 || this.over) return; const zh = SW.i18n && SW.i18n.lang === 'zh', x0 = 178, y0 = 62;
      SCORE.forEach((sc, i) => { const Xb = x0 + i * 62, on = i < this.score; c.globalAlpha = 0.78; R(c, '#080410', Xb, y0, 58, 15); c.globalAlpha = 1; const col = on ? sc[2] : '#5a4a7a'; R(c, col, Xb, y0, 58, 1); R(c, col, Xb, y0 + 14, 58, 1); R(c, col, Xb, y0, 1, 15); R(c, col, Xb + 57, y0, 1, 15);
        SW.text(c, zh ? sc[1] : sc[0].toUpperCase(), Xb + 5, y0 + 4, on ? '#ffffff' : '#8a7ab0', { raw: true }); R(c, on ? GOLD : '#2a2040', Xb + 47, y0 + 4, 6, 7); });
    }
  }
  X15.Vael = Vael;

  const begin = (z, kind, mode, ids) => {
    const st = C.stage(z, 'rim15b'), s = T.run.st, p = G.player, S = G.state.tale; X3.clear(z); C.full(); C.place(st, PX + 220, 1); C.check(st, PX + 220); p.invuln = 40; Object.assign(s, { st, t: 0, kb: null, cap: null, boss: null, acts: [] });
    if (T.run.lost_vael === mode) { T.run.lost_vael = null; S.vaelLost = (S.vaelLost || 0) + 1; }
    s.line = X15.line(st, ids); const b = z.add(Vael.at(st, mode, S.vaelLost || 0)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music('boss'); X6.voice(st);
    b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(50); })(); return b;
  };
  T.KINDS.vael = { start(z) { begin(z, 'vael', 1, ['pyra', 'nyra', 'nami', 'brakk', 'rook', 'sen']); G.toast(W('Nobody fights him alone: keep him busy, they strike in', '没有人单打他：缠住他，他们会杀进来'), GOLD); }, tick() { } };
  T.KINDS.three = { start(z) { begin(z, 'three', 2, ['pyra', 'ferra', 'nami', 'nyra', 'rook', 'brakk', 'sen', 'hollis']); G.toast(W('Extra time: one score for each layer', '加赛：每一层，记一分'), GOLD); }, tick() { } };
})();
