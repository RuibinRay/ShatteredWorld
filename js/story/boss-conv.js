'use strict';
// Shattered Worlds - THE CONVERGENCE in the Ark's Engine room (chapter 11, film episode 11). The film stages both halves of
// this by hand; here they are played, with what the book says of the fight (book/chapters/ch11.md), and each half ends
// where the film's next shot begins.
//   { kind: 'sum' }    ONE ENTRY AT A TIME. He rings the two of them in void, and he keeps a ledger of the blows that land:
//                      one entry, two entries. He throws shards of void (jump, or guard: S; a dart does not stop one), is
//                      suddenly not there and comes out of a rift behind you, and brings black columns up out of the deck,
//                      a second row in the gaps of the first. The third entry is the one he is waiting for: the Storm
//                      Pierce, W + U, thrown too early. He takes it in an open hand. Fuel.
//   { kind: 'line' }   THREE LAYERS IN ONE LINE. As his health falls the others come in one at a time and he reels from
//                      each: the Sky (Nyra, Aldric), the Surface (Brakk, Pyra), Deepline (Sen, Nami, then Ferra, Fenn and
//                      Rook at once). He answers with a ring of void along the deck (jump), lances from above, and the
//                      rift that pulls (run from it). Isolde's Absolute Zero holds him for one heartbeat: W + U.
// Losing either half starts it again at the part reached (state.tale.sum / .line); he tires a little after each loss.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X11 = SW.ch11, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, Y = SW.yard;
  if (!C || !X4 || !X6 || !X11 || !C.FilmBoss || !MV || !MV.ep11) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', VIO = '#b48cff', PALE = '#efe2ff', ICE = '#cfefff', INK = '#07040e', clamp = SW.clamp, sfx = C.sfx, waitN = C.wait, LAY = MV.ep11.LAY, LN = MV.ep11.LN;
  const SHEET = (D.enemies.convergence && D.enemies.convergence.sheet) || 'convergence';
  const TH = [0.88, 0.76, 0.64, 0.52, 0.40, 0.28, 0.16, 0.06];   // 'line': where each of them comes in
  const BACK = [0, 0, 2, 2, 4, 4, 4, 4];                          // ... and where a loss starts it again: at the layer reached
  // who comes in, with what: [who, kind, pose, colour, name]
  const HELP = [['nyra', 'ice', 'launcher', '#9ad8ff', ['Last Verse', '终章']], ['aldric', 'oath', 'a2', GOLD, ['Skysplitter', '裂空']], ['brakk', 'stone', 'sweep', '#c8a05a', ['World Breaker', '碎界']], ['pyra', 'fire', 'special', '#ff7043', ['Supernova', '超新星']],
    ['sen', 'petal', 'a3', '#ffa0c0', ['One stroke', '一刀']], ['nami', 'tide', 'a2', '#3aa0ff', ['Abyss Tide', '深渊之潮']], ['ferra', 'metal', 'cast', '#ff8a6a', ['Junkyard Comet', '废铁彗星']], ['fenn', 'wolf', 'a4', VIO, ['Pack Howl', '群狼长嚎']], ['rook', 'clones', 'a1', '#ffffff', ['A thousand of him', '一千个他']]];
  const LAYER = [['THE SKY', '天空'], ['THE SKY', '天空'], ['THE SURFACE', '地表'], ['THE SURFACE', '地表'], ['DEEPLINE', '深线'], ['DEEPLINE', '深线'], ['DEEPLINE', '深线'], ['ABSOLUTE ZERO', '绝对零度']];
  const blot = (c, x, y, f) => { R(c, INK, x - 5, y - 2, 11, 5); R(c, INK, x - 2, y - 5, 5, 11); R(c, VIO, x - 4, y - 1, 9, 1); R(c, f ? PALE : VIO, x, y - 4, 1, 9); R(c, '#ffffff', x, y, 1, 1); };

  class Conv extends C.FilmBoss {
    static at(st, mode, part) {
      const S = G.state.tale, b = C.FilmBoss.make(Conv, 'tl_conv', { name: W('THE CONVERGENCE', '交汇'), sub: '', sheet: SHEET, hp: mode === 'sum' ? 500 : 700, dmg: 7, speed: 1.7, xp: 150, creds: 0, boss: 'convergence', idle: 26, w: 14, h: 36 }, st.X(mode === 'sum' ? 690 : 664), st.g, mode === 'sum' ? S.sumLost : S.lineLost);
      Object.assign(b, { stg: st, col: VIO, lo: st.lo + 8, hi: st.hi - 8, _3: 1, mode, phase: 1, step: 0, book: 0, fuel: 0, shards: [], cols: [], lances: [], waves: [], mark: null, pull: 0, acts: [], queue: [], nn: 0, third: 0, iced: 0 });
      if (mode === 'sum') { b.phase = clamp(part || 1, 1, 2); b.book = b.phase - 1; if (b.phase === 2) b.hp = Math.round(b.hpMax * 0.66); }
      else { b.step = clamp(part || 0, 0, 7); if (b.step) b.hp = Math.round(b.hpMax * TH[b.step - 1]); }
      b.subs(); return b;
    }
    subs() { const q = this.mode === 'sum' ? (this.phase === 3 ? ['The third entry', '第三笔'] : ['One entry at a time', '一笔一笔算']) : LAYER[this.iced ? 7 : Math.min(6, this.step)]; this.def.sub = W(q[0], q[1]); }
    floor() { return Math.round(this.hpMax * (this.mode === 'sum' ? (this.phase === 1 ? 0.66 : 0.33) : TH[this.step])); }
    onWin() { T.run['lost_' + this.mode] = true; }
    reached() {
      const p = G.player, me = this, s = T.run.st;
      if (this.mode === 'sum') {
        this.shards.length = 0; this.cols.length = 0; this.mark = null; this.alpha = 1; this.forcePose = null;
        if (this.phase === 1) { this.phase = 2; this.book = 1; G.state.tale.sum = 2; this.subs(); p.heal(Math.round(p.hpMax() * 0.25)); C.check(this.stg, clamp(p.x - this.stg.off, 560, 708)); this.gen = (function* () { yield* me.reel(34); me.say('...One entry.', '……一笔。', 100); yield* waitN(40); })(); return; }
        if (this.phase === 2) { this.phase = 3; this.book = 2; this.subs(); if (s.al && s.al.rook) s.al.rook.say('Got him! Twice!', '中了！两下！', 90); this.gen = this.waits(p); }
        return;
      }
      if (this.step < 7) { this.queue.push(this.step); this.step++; G.state.tale.line = BACK[this.step]; this.subs(); if (this.step === 2 || this.step === 4) { p.heal(Math.round(p.hpMax() * 0.25)); C.check(this.stg, clamp(p.x - this.stg.off, 460, 820)); } return; }
      if (!this.iced && !this.changing) { this.changing = true; this.queue.push(7); }
    }
    parry(atk, g) {
      const p = g.player;
      if (this.mode === 'sum' && this.phase === 3) {
        atk.dealt = 0; if (this.fuel) return true;
        if (atk.kaelPierce) { this.eats(p); return true; }
        if (!this.tB || this.t - this.tB > 80) { this.tB = this.t; fx.text(this.x, this.y - 56, W('he is waiting for the third: W + U', '他在等第三笔：W + U'), GOLD); } return true;
      }
      if (this.iced) {
        atk.dealt = 0; if (this.iced > 1) return true;
        if (atk.kaelPierce || this.iced === 1 && this.t - this.tZ > 1800) { this.ends(p); return true; }
        if (!this.tB || this.t - this.tB > 80) { this.tB = this.t; fx.text(this.x, this.y - 60, W('the narrow storm: W + U', '窄的那一道雷：W + U'), GOLD); } return true;
      }
      return false;
    }
    hurtBox(x, y, w, h, dmg, ex) { const a = Object.assign({ team: 'enemy', x, y, w, h, dmg, kx: 3, hitSet: new Set(), srcX: this.x, src: this }, ex || {}); SW.strike(G, a); return a.result; }
    update(g, z) { if (!g.busy() && !this.over && g.player && !g.player.dead) this.extra(g, z, g.player); super.update(g, z); }
    extra(g, z, p) {
      const gy = this.stg.g, S = g.state;
      for (const q of this.shards) { q.x += q.vx; q.t++; if (q.t > 0) { const r = this.hurtBox(q.x - 5, q.y - 5, 10, 10, 5, { kx: Math.sign(q.vx) * 3, ky: -1 }); if (r && r !== 'none') { q.gone = 1; fx.spark(q.x, q.y, VIO, 8, 2); } } }
      this.shards = this.shards.filter(q => !q.gone && q.x > this.lo - 40 && q.x < this.hi + 40 && q.t < 200);
      for (const q of this.cols) { q.n--; if (q.n === 0) { sfx('heavy'); fx.shake(3, 8); fx.spark(q.x, gy - 16, VIO, 6, 2.2); } if (q.n < 0 && q.n > -9 && !q.hit) { const r = this.hurtBox(q.x - 7, gy - 50, 14, 50, 7, { kx: p.x < q.x ? -3 : 3, ky: -6.5, heavy: true }); if (r && r !== 'none') q.hit = 1; } }
      this.cols = this.cols.filter(q => q.n > -40);
      for (const q of this.lances) { q.n--; if (q.n === 0) { sfx('zap'); fx.shake(2, 6); fx.spark(q.x, gy - 4, PALE, 8, 2.4); } if (q.n < 0 && q.n > -7 && !q.hit) { const r = this.hurtBox(q.x - 5, gy - 130, 10, 130, 6, { kx: 0, ky: -3 }); if (r && r !== 'none') q.hit = 1; } }
      this.lances = this.lances.filter(q => q.n > -22);
      for (const q of this.waves) { q.x += q.v; q.t++; if (!q.hit) { const r = this.hurtBox(q.x - 6, gy - 13, 12, 13, 6, { kx: Math.sign(q.v) * 4, ky: -4 }); if (r && r !== 'none') q.hit = 1; } }
      this.waves = this.waves.filter(q => q.x > this.lo - 30 && q.x < this.hi + 30);
      if (this.pull > 0) { const d = this.x - p.x; if (Math.abs(d) > 10 && p.state !== 'hurt') p.x += Math.sign(d) * 0.95; if (this.t % 3 === 0) fx.spark(this.x + (Math.random() * 160 - 80), gy - Math.random() * 60, VIO, 1, 0.6); }
      // the ones who come in
      if (this.queue.length && !this.acts.length && !this.over) { const k = this.queue.shift(); this.helps(k); }
      this.acts = this.acts.filter(a => !a.next().done);
      if (this.mode === 'sum' && this.phase === 3 && !this.fuel) { S.energy = Math.max(S.energy, 60); if (p.cd && !p._kPierce) p.cd.wu = 0; if (++this.third > 1500) this.eats(p); else if (this.third % 420 === 200) G.toast(W('W + U: Storm Pierce', 'W + U：雷穿'), GOLD); }
      if (this.iced === 1) { S.energy = Math.max(S.energy, 60); S.hp = Math.max(S.hp, 16); if (p.cd && !p._kPierce) p.cd.wu = 0; if ((this.t - this.tZ) % 420 === 240) G.toast(W('W + U: Storm Pierce', 'W + U：雷穿'), GOLD); }
    }
    // ---- 'sum': the third entry
    * waits(p) {
      yield* this.reel(40); this.say('Two entries. ...It is the third I am waiting for.', '两笔。……我等的是第三笔。', 150); G.toast(W('W + U: Storm Pierce', 'W + U：雷穿'), GOLD);
      for (let i = 0; ; i++) { this.face2(p); this.vx = 0; this.forcePose = ['reach', 0]; if (i % 230 === 229) { yield* this.shard(p); } yield; }
    }
    eats(p) {
      if (this.fuel) return; this.fuel = 1; this.book = 3; const me = this, st = this.stg; this.shards.length = 0; G.hitstop = 12; fx.flash(VIO, 8); fx.shake(5, 16); sfx('perfect'); fx.ring(this.x - this.face * 6, this.y - 24, VIO, 4, 36, 16);
      st.h.door.a = 0.9; st.h.door.rays = 0.8; this.face2(p);
      this.gen = (function* () {
        me.forcePose = ['reach', 0]; for (let i = 0; i < 6; i++) { fx.bolt && fx.bolt(p.x + p.face * 10, p.y - 22, me.x - me.face * 8, me.y - 24, i % 2 ? '#ffffff' : GOLD); fx.spark(me.x + me.face * 8, me.y - 24, VIO, 4, 1.5); yield* waitN(4); }
        me.say('Fuel.', '燃料。', 110); yield* waitN(60); st.h.door.a = 0.4; st.h.door.rays = 0.3;
        // one flat blow, and he is on one knee
        me.face2(p); for (let i = 0; i < 40 && Math.abs(p.x - me.x) > 40; i++) { me.vx = me.face * 2.2; me.forcePose = ['run', (i >> 2) % C.frames(me.sheet, 'run')]; yield; } me.vx = 0;
        me.forcePose = ['a1', 0]; yield* waitN(8); me.forcePose = ['a1', 1]; sfx('heavy'); fx.slash(p.x, p.y - 24, me.face, 3, VIO, 44); me.hurtBox(p.x - 12, p.y - 36, 24, 36, Math.max(1, Math.min(20, G.state.hp - 12)), { kx: me.face * 5, ky: -3, heavy: true, unblockable: true }); G.state.hp = Math.max(G.state.hp, 10);
        yield* waitN(14); me.forcePose = ['idle', 0];
        me.leave(50, () => { const S = G.state.tale; delete S.sum; delete S.sumLost; T.run.lost_sum = false; }); me.overTick = () => { me.forcePose = ['idle', 0]; };
      })();
    }
    // ---- 'line': who comes in
    helps(k) {
      const s = T.run.st, me = this, al = s.al || {};
      if (k === 7) { this.acts.push(this.freeze(al.isolde)); return; }
      if (k === 6) { [6, 7, 8].forEach((i, n) => this.acts.push(this.comes(al[HELP[i][0]], HELP[i], n * 12, true))); return; }
      this.acts.push(this.comes(al[HELP[k][0]], HELP[k], 0, false, k));
    }
    * comes(a, def, wait, quick, k) {
      if (!a) return; yield* waitN(wait); if (this.over) return;
      const me = this, side = this.x > a.x ? 1 : -1, home = a.x, hy = a.y, col = def[3], gy = this.stg.g; a.face = side; a.busy = 1;
      fx.text(a.x, a.y - 48, W(def[4][0], def[4][1]), col); if (!quick) { a.now = { pose: 'charge', n: 16, f: 0 }; sfx('charge'); yield* waitN(14); }
      if (k === 3) a.say('Too hot for you?', '太烫了？', 80); if (k === 4) a.say('One stroke. Enough.', '一刀。够了。', 90);
      const x1 = this.x - side * 30; sfx('dash'); fx.dust(a.x, gy, 3, -side);
      for (let i = 1; i <= 8; i++) { const q = i / 8; a.x = home + (x1 - home) * (1 - (1 - q) * (1 - q)); a.y = gy; a.now = { pose: 'dash', n: 3, f: 0 }; if (i % 2) fx.ghost((SW.mvSheet && SW.mvSheet(a.sheet, 'dash')) || a.sheet, 'dash', 0, a.x, a.y, side < 0); yield; }
      a.now = { pose: def[2], n: 28, f: 1 }; const x = this.x, y = this.y;
      if (def[1] === 'ice') { fx.slash(x - side * 6, y - 24, side, 2, '#9ad8ff', 34); fx.ring(x, y - 22, '#e8f8ff', 4, 40, 18); fx.spark(x, y - 30, '#e8f8ff', 18, 3); }
      else if (def[1] === 'oath') { fx.slash(x - side * 4, y - 26, side, 3, GOLD, 44); fx.ring(x, y - 24, '#fff0b0', 4, 40, 16); fx.spark(x, y - 24, GOLD, 14, 3); }
      else if (def[1] === 'stone') { fx.debris(x, y - 4, '#c8a05a', 14); fx.dust(x, y, 5, side); fx.ring(x, y - 6, '#c8a05a', 5, 44, 16); }
      else if (def[1] === 'fire') { fx.ring(x, y - 22, '#ff7043', 5, 56, 18); fx.spark(x, y - 16, '#ffd24a', 20, 3); fx.flash('#ffd8a0', 6); }
      else if (def[1] === 'petal') { for (let i = 0; i < 3; i++) fx.slash(x - side * 4, y - 14 - i * 9, side, 1 + i, '#ffa0c0', 26); fx.spark(x, y - 24, '#ffd0e0', 22, 2.5); }
      else if (def[1] === 'tide') { fx.slash(x - side * 6, y - 20, side, 3, '#3aa0ff', 36); fx.ring(x, y - 8, '#0077b6', 6, 46, 20); fx.spark(x, y - 10, '#bfe8ff', 14, 2.5); }
      else if (def[1] === 'metal') { for (let i = 0; i < 8; i++) fx.debris(x + (i - 4) * 4, y - 60, i % 2 ? '#8a8a9a' : '#c86a4a', 2); fx.ring(x, y - 22, '#ff8a6a', 4, 40, 16); }
      else if (def[1] === 'wolf') { fx.spark(x, y - 22, VIO, 16, 3); fx.ring(x, y - 20, '#e8d8ff', 4, 36, 14); }
      else { for (let i = 0; i < 5; i++) fx.ghost((SW.mvSheet && SW.mvSheet(a.sheet, 'a1')) || a.sheet, 'a1', 1, x - side * (10 + i * 7), y, side < 0); fx.spark(x, y - 22, '#ffffff', 12, 2); }
      sfx(def[1] === 'stone' || def[1] === 'oath' || def[1] === 'metal' ? 'heavy' : 'swing'); fx.shake(quick ? 4 : 7, 14); G.hitstop = quick ? 3 : 6; this.flashT = 8; this.x = clamp(this.x + side * 6, this.lo, this.hi);
      if (!this.over && !this.iced) { this.mark = null; this.alpha = 1; this.pull = 0; this.gen = this.reel(quick ? 30 : 44); if (k === 1) this.after = 'pulse'; if (k === 3) this.after = 'lance'; }
      yield* waitN(quick ? 16 : 22);
      for (let i = 1; i <= 18; i++) { const q = i / 18; a.x = x1 + (home - x1) * q; a.y = hy - Math.sin(q * Math.PI) * 18; a.now = { pose: 'jump', n: 3, f: 0 }; yield; }
      a.x = home; a.y = hy; a.now = null; a.face = me.x > a.x ? 1 : -1; a.busy = 0;
    }
    // Isolde lays Absolute Zero over all of it: for one heartbeat the void stands iced solid
    * freeze(a) {
      const me = this; yield* waitN(10); if (this.over) return;
      if (a) { a.now = { pose: 'cast', n: 70, f: 1 }; fx.text(a.x, a.y - 50, W('Absolute Zero', '绝对零度'), ICE); }
      sfx('perfect'); fx.flash('#e8f8ff', 12); fx.ring(this.x, this.y - 24, '#e8f8ff', 6, 60, 24); G.hitstop = 8; this.shards.length = 0; this.cols.length = 0; this.lances.length = 0; this.waves.length = 0; this.mark = null; this.pull = 0; this.alpha = 1;
      this.iced = 1; this.tZ = this.t; this.changing = false; this.subs(); this.gen = (function* () { for (; ;) { me.vx = 0; me.forcePose = ['hurt', 0]; yield; } })();
      G.toast(W('It stops him. It does not finish him. W + U', '冻得住他，了结不了他。W + U'), GOLD); yield;
    }
    // the narrow storm goes in at the front and comes out of the back
    ends(p) {
      if (this.over || this.iced > 1) return; this.iced = 2; this.flashT = 10; G.hitstop = 14; fx.flash('#ffffff', 10); fx.shake(9, 26); sfx('explode'); fx.spark(this.x, this.y - 22, GOLD, 30, 3.8); fx.ring(this.x, this.y - 20, GOLD, 5, 80, 22); fx.ring(this.x, this.y - 20, '#ffffff', 4, 54, 18); fx.debris(this.x, this.y - 20, ICE, 10);
      const me = this, d = p.x < this.x ? 1 : -1; this.gen = null; this.acts.length = 0; this.queue.length = 0; this.forcePose = ['down', 0]; this.x = clamp(this.x + d * 20, this.lo, this.hi);
      this.leave(80, () => { const S = G.state.tale; delete S.line; delete S.lineLost; T.run.lost_line = false; G.addXP(150); if (p.state === 'hurt' || p.state === 'guard') p.enter('idle'); }); this.overTick = () => { me.forcePose = ['down', 0]; };
    }
    // ---- what he does
    * reel(n) { this.vx = 0; this.tele = 0; for (let i = 0; i < n; i++) { this.forcePose = ['hurt', 0]; yield; } this.forcePose = null; }
    * blow(p) { yield* this.near(p, 40, 70); yield* this.swing('a1', 16, 46, 5, { step: 1.2, col: VIO }); if (this.mode === 'line' || this.phase > 1) { this.face2(p); yield* this.swing('a4', 10, 50, 5, { step: 1.5, col: PALE, kx: 4 }); } }
    * shard(p, two) { this.face2(p); this.vx = 0; this.tele = 22; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(22); this.forcePose = ['cast', 1]; sfx('swing'); const d = this.face;
      this.shards.push({ x: this.x + d * 12, y: this.y - 22, vx: d * 3.3, t: 0 }); if (two) { yield* waitN(16); this.shards.push({ x: this.x + d * 12, y: this.y - 8, vx: d * 3.3, t: 0 }); sfx('swing'); } yield* waitN(24); this.forcePose = null; }
    // he is not there any more; a rift opens behind you and the void comes out of it cutting
    * rift(p) {
      this.vx = 0; this.forcePose = ['cast', 0]; sfx('tele'); this.invuln = 44; for (let i = 0; i < 8; i++) { this.alpha = 1 - i / 8; yield; } this.alpha = 0;
      const tx = clamp(p.x - p.face * 44, this.lo + 6, this.hi - 6); this.mark = { x: tx, t: 0 }; for (let i = 0; i < 28; i++) { this.mark.t++; yield; }
      this.x = this.mark.x; this.mark = null; this.face2(p); fx.ring(this.x, this.y - 22, VIO, 3, 26, 12); for (let i = 0; i < 4; i++) { this.alpha = (i + 1) / 4; yield; } this.alpha = 1;
      const r0 = G.state.hp; yield* this.swing('a4', 7, 48, 7, { step: 1.4, col: VIO, kx: 4 });
      if (!this.tE && G.state.hp < r0 && this.hurtN) { this.tE = 1; this.say('Entered. Both columns.', '入账了。两边都记。', 100); }
    }
    // black columns out of the deck, a row of them; and the second row comes up in the gaps of the first
    * columns(p) {
      this.face2(p); this.vx = 0; this.tele = 28; this.forcePose = ['special', 0]; sfx('charge'); if (!this.tC) { this.tC = 1; G.toast(W('Stand in a gap. Then move: the second row fills the gaps', '站进空当。然后挪开：第二排专补空当'), GOLD); }
      const a0 = this.lo + 4 + ((this.nn * 7) % 12); for (let x = a0; x < this.hi + 6; x += 44) this.cols.push({ x, n: 34 });
      yield* waitN(34); this.forcePose = ['special', 1]; for (let x = a0 + 22; x < this.hi + 6; x += 44) this.cols.push({ x, n: 30 }); yield* waitN(44); this.forcePose = null;
    }
    // a ring of void runs out along the deck both ways
    * pulse(p) {
      this.vx = 0; this.tele = 26; this.forcePose = ['cast', 0]; sfx('charge'); yield* waitN(26); this.forcePose = ['cast', 1]; sfx('awaken'); fx.flash(VIO, 6); fx.shake(6, 16); fx.ring(this.x, this.y - 22, PALE, 6, 80, 22);
      this.waves.push({ x: this.x - 10, v: -3, t: 0 }, { x: this.x + 10, v: 3, t: 0 }); this.kneel(['nyra', 'aldric']); yield* waitN(34); this.forcePose = null;
    }
    // lances of it, from above, one after another where you are standing
    * lance(p) {
      this.vx = 0; this.tele = 20; this.forcePose = ['cast', 1]; sfx('charge'); this.kneel(['brakk', 'pyra']);
      for (let i = 0; i < 4; i++) { this.lances.push({ x: clamp(p.x + p.vx * 10, this.lo, this.hi), n: 26 }); sfx('blip', 700 + i * 60); yield* waitN(17); } yield* waitN(30); this.forcePose = null;
    }
    // the middle of him opens into a rift that pulls, and then lets go
    * collapse(p) {
      this.vx = 0; this.tele = 24; this.forcePose = ['cheer', 0]; sfx('awaken'); if (!this.tP) { this.tP = 1; G.toast(W('The rift pulls. Run from it', '裂口在吸。往外跑'), GOLD); } yield* waitN(24);
      this.pull = 1; for (let i = 0; i < 84; i++) { this.forcePose = ['cheer', 0]; yield; } this.pull = 0; sfx('explode'); fx.shake(7, 18); fx.ring(this.x, this.y - 22, VIO, 6, 60, 18); fx.ring(this.x, this.y - 22, PALE, 4, 40, 14);
      this.hurtBox(this.x - 46, this.y - 60, 92, 60, 9, { kx: p.x < this.x ? -6 : 6, ky: -5, heavy: true }); yield* waitN(30); this.forcePose = null;
    }
    kneel(ids) { const al = T.run.st.al || {}; ids.forEach(id => { const a = al[id]; if (a && !a.busy) { a.now = { pose: 'kneel', n: 60, f: 0 }; fx.spark(a.x, a.y - 20, VIO, 6, 2); } }); }
    * plan(z, p) {
      for (; ;) {
        this.vx = 0; this.forcePose = null; this.alpha = 1; this.face2(p); const n = this.nn = (this.nn || 0) + 1, d = Math.abs(p.x - this.x);
        if (this.after) { const a = this.after; this.after = null; yield* (a === 'pulse' ? this.pulse(p) : this.lance(p)); }
        else if (this.mode === 'sum') {
          if (n % 4 === 0) yield* (this.phase > 1 ? this.columns(p) : this.shard(p, false));
          else if (n % 4 === 2) yield* this.rift(p);
          else if (d > 90) yield* this.shard(p, this.phase > 1);
          else yield* this.blow(p);
        } else {
          const k = n % 6;
          if (k === 0) yield* this.columns(p);
          else if (k === 2) yield* this.rift(p);
          else if (k === 4 && this.step >= 2) yield* (this.step >= 4 && n % 12 === 4 ? this.collapse(p) : this.pulse(p));
          else if (k === 5 && this.step >= 4) yield* this.lance(p);
          else if (d > 96) yield* this.shard(p, true);
          else yield* this.blow(p);
        }
        this.forcePose = null; yield* waitN(this.mode === 'sum' ? 38 : 32);
      }
    }
    under(c, x, y) { if (this.alpha === 0) return; art.glow(c, Math.round(x), Math.round(y - 22), 22 + ((this.t >> 3) % 2), VIO, 0.28 * (this.alpha === undefined ? 1 : this.alpha)); }
    over2(c, x, y) {
      const bx = this.x - x, by = this.y - y, gy = Math.round(this.stg.g - by), t = this.t;
      for (const q of this.shards) if (q.t >= 0) blot(c, Math.round(q.x - bx), Math.round(q.y - by), (q.t >> 2) % 2);
      for (const q of this.cols) { const X = Math.round(q.x - bx); if (q.n > 0) { if ((q.n >> 1) % 2) R(c, VIO, X - 7, gy - 1, 14, 2); R(c, INK, X - 3, gy - 1, 6, 1); continue; } const k = -q.n, h = k < 5 ? k * 10 : k < 22 ? 50 : Math.max(0, 50 - (k - 22) * 3); if (h <= 0) continue; R(c, INK, X - 7, gy - h, 14, h); R(c, VIO, X - 7, gy - h, 1, h); R(c, '#3a1c5a', X + 6, gy - h, 1, h); R(c, PALE, X - 7, gy - h, 14, 1); for (let yy = 6; yy < h; yy += 11) R(c, VIO, X - 3 + ((yy * 3) % 5), gy - yy, 2, 1); }
      for (const q of this.lances) { const X = Math.round(q.x - bx); if (q.n > 0) { c.globalAlpha = 0.35 + 0.3 * ((q.n >> 1) % 2); R(c, VIO, X, 0, 1, gy); c.globalAlpha = 1; R(c, PALE, X - 4, gy - 1, 9, 1); continue; } const a = Math.max(0, 1 + q.n / 22); c.globalAlpha = a; R(c, VIO, X - 4, 0, 9, gy); R(c, PALE, X - 2, 0, 5, gy); R(c, '#ffffff', X, 0, 1, gy); c.globalAlpha = 1; }
      for (const q of this.waves) { const X = Math.round(q.x - bx); for (let i = -5; i <= 5; i += 2) { const hh = 4 + ((i * 7 + t) % 9); R(c, INK, X + i, gy - hh, 2, hh); R(c, i % 4 ? VIO : PALE, X + i, gy - hh, 1, 2); } }
      const m = this.mark; if (m) { const X = Math.round(m.x - bx), Yy = gy - 24; art.glow(c, X, Yy, 12 + m.t * 0.4, VIO, 0.4); for (let i = 0; i < 10; i++) { const an = t * 0.2 + i * 0.63, r = 4 + (i * 3) % 12; LN(c, i % 3 ? VIO : PALE, X + Math.cos(an) * r, Yy + Math.sin(an) * r * 1.4, X + Math.cos(an + 0.5) * (r + 4), Yy + Math.sin(an + 0.5) * (r + 4) * 1.4); } R(c, INK, X - 2, Yy - 8, 4, 16); if ((m.t >> 2) % 2) SW.text(c, '!', X, Yy - 30, '#ffe040', { align: 'center' }); }
      if (this.pull > 0) { const X = Math.round(x - this.face * 2), Yy = Math.round(y - 26); art.glow(c, X, Yy, 40, VIO, 0.4); for (let i = 0; i < 16; i++) { const an = t * 0.09 + i * 0.39, r = 8 + (i * 5) % 34; LN(c, i % 3 ? VIO : PALE, X + Math.cos(an) * r, Yy + Math.sin(an) * r * 0.7, X + Math.cos(an + 0.5) * (r + 6), Yy + Math.sin(an + 0.5) * (r + 6) * 0.7); } art.disc ? art.disc(c, INK, X, Yy, 6) : R(c, INK, X - 5, Yy - 5, 10, 10); }
      if (this.iced === 1) { const X = Math.round(x), a = 0.8 + 0.2 * Math.sin(t * 0.3); c.globalAlpha = 0.55; R(c, ICE, X - 14, gy - 52, 28, 52); c.globalAlpha = a; for (let i = 0; i < 9; i++) LN(c, '#ffffff', X - 12 + i * 3, gy - 2, X - 14 + i * 4, gy - 46 + (i % 3) * 6); c.globalAlpha = 1; R(c, '#ffffff', X - 14, gy - 52, 28, 1); }
      // his ledger of the blows that land
      if (this.mode === 'sum' && !this.over) {
        const zh = SW.i18n && SW.i18n.lang === 'zh', x0 = 360, y0 = 44; SW.text(c, W('BOOK', '账'), x0 - 8, y0 + 3, PALE, { align: 'right', raw: true });
        for (let i = 0; i < 3; i++) { const X = x0 + i * 20, on = i < this.book, eaten = i === 2 && this.fuel; c.globalAlpha = 0.72; R(c, '#080410', X, y0, 16, 14); c.globalAlpha = 1; const col = eaten ? VIO : on ? GOLD : '#5a4a7a'; R(c, col, X, y0, 16, 1); R(c, col, X, y0 + 13, 16, 1); R(c, col, X, y0, 1, 14); R(c, col, X + 15, y0, 1, 14);
          SW.text(c, zh ? '一二三'[i] : String(i + 1), X + 8, y0 + 3, eaten ? VIO : on ? GOLD : '#7a6a98', { align: 'center', raw: true }); if (on && !eaten) LN(c, GOLD, X + 2, y0 + 11, X + 13, y0 + 2); }
        if (this.fuel) SW.text(c, W('FUEL', '燃料'), x0 + 64, y0 + 3, VIO, { raw: true });
      }
    }
  }

  // ---------------------------------------------------------------- the kinds
  const begin = (z, mode) => {
    const st = C.stage(z, 'core11'), s = T.run.st, p = G.player, h = st.h, S = G.state.tale, ring = mode === 'sum', lim = ring ? X11.RING : X11.ROOM; X3.clear(z);
    if (T.run['lost_' + mode]) { T.run['lost_' + mode] = false; S[mode + 'Lost'] = (S[mode + 'Lost'] || 0) + 1; }
    st.lo = st.X(lim[0]); st.hi = st.X(lim[1]); h.ring.a = ring ? 1 : 0; Object.assign(h.door, ring ? { a: 0.3, rays: 0.2, cold: 0.7, spin: 0.6 } : { a: 0.4, rays: 0.1, cold: 1, spin: 0.2 }); h.cs.seal = 1;
    C.full(); C.place(st, 600, 1); C.check(st, 600); p.invuln = 40; Object.assign(s, { st, t: 0, kb: null, cap: null, boss: null, al: {} });
    // the others: outside the ring he threw them out of, or where they stood when they came in
    Object.keys(LAY).forEach(id => { if (id === 'kael') return; const l = LAY[id]; let x = l[0]; if (ring) { const sd = x < 634 ? -1 : 1; x += sd * (Math.abs(x - 634) < 120 ? 48 : 24); }
      s.al[id] = X4.behind(st, X4.stand(st, id, x, { face: x < 650 ? 1 : -1, pose: ring ? (id === 'pyra' ? 'kneel' : 'brace') : 'guard', dy: l[1] ? -5 : -1 })); });
    const b = z.add(Conv.at(st, mode, ring ? S.sum : S.line)); b.face = -1; G.boss = b; s.boss = b; SW.audio.music(ring ? 'boss' : 'finale_battle'); X6.voice(st);
    // the walls of the ring he has put round the two of them
    if (ring) X4.mine(st, { x: 0, y: 0, front: true, t: 0, update() { this.t++; }, draw(c, cam) { const gy = Math.round(st.g - cam.y), t = this.t; [st.lo - 5, st.hi + 5].forEach((wx, i) => { const X = Math.round(wx - cam.x); c.globalAlpha = 0.22; R(c, VIO, X - 4, gy - 130, 9, 130); c.globalAlpha = 0.9; for (let y = 0; y < 130; y += 4) { const w = Math.round(Math.sin(y * 0.3 + t * 0.2 + i) * 2); R(c, ((y + (t >> 1)) % 12) < 4 ? PALE : VIO, X + w, gy - y - 2, 1, 3); } c.globalAlpha = 1; }); } });
    b.gen = (function* () { b.forcePose = ['guard', 0]; yield* waitN(40); })(); return b;
  };
  T.KINDS.sum = {
    start(z) { const b = begin(z, 'sum'); G.toast(b.phase === 2 ? W('Stand in a gap of the columns. Then move', '站进黑柱的空当。然后挪开') : W('Jump his shards, or guard: S. Turn round when he is gone', '黑片：跳，或者挡 S。他不见了，就回头'), GOLD); },
    tick() { }
  };
  T.KINDS.line = {
    start(z) { begin(z, 'line'); G.toast(W('Three layers. Keep hitting him: they come in one at a time', '三层。接着打：他们一个一个上'), GOLD); },
    tick() { }
  };
  SW.convFight = { Conv, TH };
})();
