'use strict';
// Shattered Worlds - the places of the film's fourth episode as places to play in (chapter 4). The film painted these sets
// in code, one screen each (MV.ep4 in js/film/ep04.js); here the same paintings stand on the long flat floor of the dunes,
// and where the film kept one frame (the snow rim, the ring) the camera keeps it too.
//   sets: 'snow' (the northern rim), 'ring' (the salt ring at dusk), 'steps' (the 212 steps up to the bell),
//   'wood' (the Glowwild, down to the gully)
//   { kind: 'ring' }     Taro, and no lightning. Nobody has pushed him out since he was nine, and nobody does now
//   { kind: 'steps' }    up the 212 steps before it gets light, with Ivo going past
//   { kind: 'glow' }     after Ume through the Glowwild, and touch nothing
//   inside the film's own shots: do not reach for the lightning (press nothing), let it run into the arm guard (hold J)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep4 || !C || !C.SETS || !X3 || !T.KINDS || !SW.film) return;
  const E4 = MV.ep4, W = Y.W, R = art.rect, GOLD = '#ffe27a', AMBER = '#ffb040', SALT = '#f4f0e4', VIO = '#c08aff', clamp = SW.clamp, sfx = C.sfx, FL = 320;
  const X4 = SW.ch4 = {};

  // ---------- a one-screen painting, stood on the area's floor with its left edge at x0 (gr: its ground line) ----------
  const on = (S, x0, gr, hy) => { const P = Object.create(S); P.set = { ground: gr, floor: () => gr }; P.gy = hy || (() => gr); P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => fn(c, cx - x0, cy - (FL - gr), t, s), z); return P; };
  // ... and the camera on it: the painting fills the screen, as in the film
  const lock = (st, x0, gr) => {
    const z = st.zone; z._lock = { x: x0, y: FL - gr }; if (z._lockDraw) return; z._lockDraw = 1;
    z.draw = function (c, cam, g) { const L = this._lock; if (L) { cam.x = L.x + cam.x - Math.round(g.cam.x); cam.y = L.y + cam.y - Math.round(g.cam.y); g.cam.x = L.x; g.cam.y = L.y; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st) { if (st.decor) st.zone.decor = st.decor; st.zone._lock = null; delete st.zone.draw; st.zone._lockDraw = 0; } return _strip.apply(this, arguments); };
  const bare = st => { st.decor = st.zone.decor; st.zone.decor = []; };   // the dunes' own turbines and fires are not in these pictures
  const slope = (st, f) => { st.hy = f; st.zone._slope = x => f(x - st.off); };
  // the painting of the clans' mountain, dimmed the way the film dims it
  const clans = (S, dim, col, o) => { const im = MV.img('/assets/source/bg_vs_clans.png'); o = o || {}; S.addDraw((c, cx, cy) => { R(c, '#05070c', 0, 0, SW.W, SW.H); const w = o.w || 480, h = w * 270 / 480, x = o.w ? -Math.round((w - 480) * clamp((cx - o.x0) / o.span, 0, 1)) : Math.round(-cx + (o.x0 || 0)), y = o.w ? -Math.round((h - 270) * clamp(cy / 98, 0, 1)) : Math.round(FL - 226 - cy); if (im.complete && im.naturalWidth) { c.imageSmoothingEnabled = true; c.drawImage(im, x, y, w, h); c.imageSmoothingEnabled = false; } const k = typeof dim === 'function' ? dim() : dim; if (k > 0) { c.globalAlpha = k; R(c, col, 0, 0, SW.W, SW.H); c.globalAlpha = 1; } }, -61); };

  // ---------- the sets ----------
  const SX = X4.SX = 660, RX0 = X4.RX = 700, CX = RX0 + 250, RR = 62;   // where the snow rim and the ring stand; the ring's middle and half width
  C.SETS.snow = { zone: 'dunes', ref: 900, lo: SX + 62, hi: SX + 456, build(S, g, st) { bare(st); const P = on(S, SX, 224); E4.snowRim(P, {}); E4.drift(P, 186, 14, 7, 0.6); E4.drift(P, 440, 22, 9, 0.6); lock(st, SX, 224); return {}; } };
  C.SETS.ring = { zone: 'dunes', ref: 900, lo: RX0 + 150, hi: RX0 + 350, tint: ['#ff8a3a', 0.06], build(S, g, st) { bare(st);
    clans(S, 0.18, '#2a1006', { x0: RX0 }); const P = on(S, RX0, 226); E4.ring(P, { cx: 250, rx: RR });
    const pr = P.props([['stands', 70, { w: 120, rows: 2, step: 9, col: 'stone', cols: ['earth', 'green', 'red'], fill: 0.85, z: -2 }], ['stands', 420, { w: 110, rows: 2, step: 9, col: 'stone', cols: ['earth', 'teal', 'gold'], fill: 0.85, z: -2 }], ['lantern', 372, { h: 34, col: 'red', z: -1.5 }], ['lights', 160, { w: 200, h: 40, h2: 34, sag: 10, z: -1.6 }]]);
    lock(st, RX0, 226); return { stands: [pr[0], pr[1]] }; } };
  // four flights of fifty-three, and three landings with a lantern on each
  const S0 = 400, FW = 86, LW = 92, RISE = 160, TOP = S0 + FW * 4 + LW * 3, BY = FL - RISE;
  const stairs = X4.stairs = x => { let y = FL, a = x - S0; for (let i = 0; i < 4; i++) { if (a <= 0) return y; y -= Math.min(a, FW) / FW * 40; a -= FW + LW; } return y; };
  C.SETS.steps = { zone: 'dunes', ref: 900, lo: 250, hi: TOP + 300, build(S, g, st) { bare(st);
    const h = { light: 0, bl: { sw: 0, ring: 0, held: 1 } }; slope(st, stairs);
    clans(S, () => 0.66 - 0.2 * h.light, '#060a1e', { w: 600, x0: 200, span: 900 });
    S.addDraw((c, cx, cy, t) => { c.globalAlpha = 1 - h.light * 0.8; for (let i = 0; i < 34; i++) if ((t + i * 19) % 140 > 6) R(c, i % 4 ? '#cfd8ff' : '#ffffff', (i * 97) % 480, (i * 41) % 110, 1, 1); c.globalAlpha = 1; if (h.light > 0) { const gr = c.createLinearGradient(0, 60, 0, 200); gr.addColorStop(0, 'rgba(120,130,170,0)'); gr.addColorStop(1, 'rgba(170,160,180,' + (0.34 * h.light).toFixed(3) + ')'); c.fillStyle = gr; c.fillRect(0, 60, 480, 140); } }, -60);
    // the mountain under the steps, the steps themselves (each one two pixels high: a hundred and six drawn, for 212)
    const tread = x => { let a = x - S0, y = FL; for (let i = 0; i < 4; i++) { if (a <= 0) return Math.round(y); if (a < FW) return Math.round(y - Math.ceil((a + 1) / 8.6) * 4 + 2); y -= 40; a -= FW + LW; } return Math.round(y); };   // ten great steps to a flight, as the film cuts them
    S.addDraw((c, cx, cy) => { for (let sx = 0; sx < 480; sx++) { const x = Math.round(sx + cx), y = tread(x) - cy, up = tread(x + 1) - cy < y; if (y > 270) continue; R(c, '#14181c', sx, y, 1, 270 - y); R(c, up ? '#2a3036' : '#5a626c', sx, y, 1, 1); R(c, '#2e353c', sx, y + 1, 1, 2); if (x % 53 < 1) R(c, '#20272d', sx, y + 10 + (x % 5) * 6, 1, 22); }
      for (let k = 0; k < 26; k++) { const x = 250 + k * 47, y = tread(x) - cy; R(c, '#20272d', Math.round(x - cx), y + 16 + (k % 4) * 17, 24, 1); }
      for (let i = 0; i < 9; i++) { const x = S0 + 30 + i * 74, y = tread(x) - cy; R(c, '#dfe6f0', Math.round(x - cx), y, 5, 1); } }, -2.2);
    const lan = on(S, 0, FL, stairs); for (let i = 0; i < 3; i++) lan.props([['lantern', S0 + FW * (i + 1) + LW * i + 46, { h: 30, col: 'red', z: -1 }]]); lan.props([['lantern', S0 - 60, { h: 30, col: 'red', z: -1 }]]);
    // the bell, at the top: the film's own, its platform at the head of the last flight
    const P = Object.create(S); P.set = { ground: BY }; P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => { c.save(); c.beginPath(); c.rect(Math.round(TOP - cx), -10, 700, 300); c.clip(); fn(c, cx - (TOP - 150), cy, t, s); c.restore(); }, z); E4.bellTop(P, h.bl);
    return h; } };
  // the Glowwild: the film's bank and gully at the far end, and the wood that leads down to it
  const WX = 900, WOOD0 = 40;
  const TR = []; for (let x = WOOD0; x < WX + 10; x += 58 + (x * 7) % 31) TR.push([x, 5 + (x * 13) % 5, ((x * 11) % 13 - 6) / 10]);
  C.SETS.wood = { zone: 'dunes', ref: 900, lo: 296, hi: WX + 300, build(S, g, st) { bare(st);
    const r = E4.rnd(77), fl = [], motes = [], far = []; for (let i = 0; i < 120; i++) fl.push([WOOD0 + r() * (WX - WOOD0), 150 + r() * 70, r() < 0.62 ? 0 : r() < 0.5 ? 1 : 2, r() * 6]); for (let i = 0; i < 70; i++) motes.push([r() * 480, r() * 270, 0.1 + r() * 0.3, r() * 6]); for (let i = 0; i < 44; i++) far.push([r() * 700, 2 + Math.floor(r() * 4), r() * 6]);
    S.addDraw((c) => R(c, '#02060a', 0, 0, SW.W, SW.H), -62);
    E4.glowwild(on(S, WX, 224), {});
    S.addDraw((c, cx, cy, t) => { const edge = Math.round(WX - cx); if (edge <= 0) return; c.save(); c.beginPath(); c.rect(0, 0, edge, SW.H); c.clip(); const X = x => Math.round(x - cx), Yy = y => Math.round(y - cy);
      ['#02060a', '#040c10', '#061216', '#08181c', '#0a1e22', '#0c2428'].forEach((k, i) => R(c, k, 0, Yy(FL - 224 + i * 40 - 10), 480, 41)); for (const [x, w, ph] of far) { const fxx = Math.round(x - cx * 0.5); if (fxx < -10 || fxx > 490) continue; for (let y = 60; y < FL; y += 2) R(c, '#0a1c20', fxx + Math.round(Math.sin(y * 0.04 + ph) * 3), Yy(y), w, 2); } const ga = 0.2 * clamp((WX - cx - 470) / 220, 0, 1); if (ga > 0.004) { const gr = c.createRadialGradient(240, Yy(FL - 60), 10, 240, Yy(FL - 60), 230); gr.addColorStop(0, 'rgba(42,138,106,' + ga.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(42,138,106,0)'); c.fillStyle = gr; c.fillRect(0, 0, 480, 270); }
      for (const [x, w, lean] of TR) { if (X(x) < -60 || X(x) > 540) continue; for (let y = 40; y < FL; y++) { const u = y - 96, ox = Math.round(Math.sin(u * 0.045 + x) * 4 * lean + (FL - y) * lean * 0.08); R(c, '#030506', X(x + ox), Yy(y), w, 1); if ((y + Math.round(t * 0.4)) % 26 < 14) R(c, (y + x) % 5 ? '#3acc8a' : '#aaffd8', X(x + ox + (y % 3 === 0 ? 1 : 2)), Yy(y), 1, 1); } }
      for (let i = 0; i < 9; i++) { const x = WOOD0 + 20 + i * 104, y = FL - 104 - (i % 3) * 12; E4.LN(c, '#030506', X(x), Yy(y + 8), X(x + 74), Yy(y), 3); E4.LN(c, '#3acc8a', X(x + 6), Yy(y + 7), X(x + 70), Yy(y), 1); }
      for (const [x, y, k, ph] of fl) { const sx = X(x + Math.round(Math.sin(t * 0.03 + ph))); if (sx < -6 || sx > 486) continue; const col = k === 0 ? '#eef4ff' : k === 1 ? '#7ab8ff' : '#c08aff'; R(c, '#020405', sx - 1, Yy(y) - 1, 4, 6); R(c, col, sx, Yy(y), 2, 4); R(c, col, sx - 1, Yy(y) + 4, 4, 1); }
      R(c, '#060e0c', 0, Yy(FL), 480, 60); for (let i = 0; i < 90; i++) { const x = WOOD0 + (i * 47) % (WX - WOOD0); R(c, i % 4 ? '#1e6a46' : '#5affb0', X(x), Yy(FL + 1 + (i % 3) * 3), 5 + (i % 3) * 3, 1); } for (let x = WOOD0; x < WX; x += 31) { R(c, '#7a4aaa', X(x), Yy(FL - 3), 2, 3); R(c, '#c08aff', X(x - 1), Yy(FL - 4), 4, 1); }
      c.restore(); }, -59);
    S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter'; for (const [x0, y0, v, ph] of motes) { const y = ((y0 - t * v - cy) % 280 + 280) % 280, x = (((x0 + Math.sin(t * 0.02 + ph) * 6 - cx) % 480) + 480) % 480; if (x + cx > WX) continue; R(c, (ph | 0) % 3 ? 'rgba(170,255,210,0.55)' : 'rgba(255,255,255,0.7)', Math.round(x), Math.round(y), 1, 1); } c.globalCompositeOperation = 'source-over'; }, 2.5);
    return {}; } };
  Object.assign(C.AT, { brann: ['snow', SX + 200], ring: ['ring', CX - 28], steps: ['steps', 330], glow: ['wood', 310] });

  // ---------- small helpers ----------
  const mine = X4.mine = (st, e) => { e._3 = 1; return C.add(st, e); };
  const stand = X4.stand = (st, who, x, o) => { const e = C.stand(st, who, x, o); e._3 = 1; e.y = (st.hy ? st.hy(x) : st.g) + ((o && o.dy) || 0); return e; };
  const clear = X3.clear;
  // people behind the player: they are put in front of the back painting, not on top of everybody
  const behind = X4.behind = (st, e) => { const z = st.zone, i = z.ents.indexOf(e); if (i > 1) { z.ents.splice(i, 1); z.ents.splice(1, 0, e); } return e; };

  // the player held in one of the film's poses for this tick (asleep, in the bear's arms, fist to fist)
  X4.pose = (p, pose, f) => { p._as = { pose, f: f || 0, till: SW.frame + 1 }; };
  const _pd = SW.Player.prototype.draw; SW.Player.prototype.draw = function (c, cam) { const a = this._as; if (a && a.till >= SW.frame && !this.dead) { C.pic(c, this.sheet(), a.pose, a.f, this.x - cam.x, this.y - cam.y, this.face < 0); return; } return _pd.apply(this, arguments); };

  // ---------------------------------------------------------------- the ring
  // Three shoves from palms like gates; whoever is over the salt is out. J at close range leans on him: he gives a little, and
  // then the leg goes up by his ear. The bout is lost, as in the film; it ends after three times out (or after the stamps).
  class Taro extends C.FilmBoss {
    static at(st, x) { const b = C.FilmBoss.make(Taro, 'tl_taro', { name: '', sub: '', sheet: SW.data.heroes.taro.sheet, hp: 9999, dmg: 1, speed: 0.8, xp: 0, creds: 0, idle: 30, w: 16, h: 32 }, x, st.g, 0); return Object.assign(b, { stg: st, col: '#e9c46a', lo: CX - RR + 6, hi: CX + RR - 6, out: 0, lean: 0, stamps: 0, palm: 0, _3: 1 }); }
    takeHit(atk) { if (this.over || this.calm) return 'none'; const d = Math.sign(this.x - G.player.x) || 1; atk.dealt = 0; if (this.palm > 0 || this.stamping) return 'block'; this.lean++; this.x = clamp(this.x + d * 1.5, this.lo, this.hi); fx.dust(this.x + d * 6, this.y, 1, d); fx.spark(this.x - d * 8, this.y - 20, SALT, 3, 1.2); return 'block'; }
    over2(c, x, y) { if (this.palm > 0) { const k = this.palm / 14, TR = SW.taroRing; if (TR && TR.palm) TR.palm(c, Math.round(x + this.face * (14 + (1 - k) * 12)), Math.round(y - 22), 17, { a: Math.min(1, k * 2) }); } }
    under(c, x, y) { if (this.lean > 2 && !this.calm) { for (let i = 0; i < 6; i++) R(c, i < this.lean - 2 ? '#e9c46a' : '#4a2a1c', Math.round(x - 9 + i * 3), Math.round(y + 4), 2, 2); } }
    * shove(p, n) {
      for (let i = 0; i < n; i++) {
        this.face2(p); this.tele = i ? 13 : 24; this.forcePose = ['a1', 0]; for (let k = 0; k < (i ? 13 : 24); k++) { this.vx = Math.abs(p.x - this.x) > 26 ? this.face * 0.5 : 0; yield; } this.vx = 0; this.palm = 14; sfx('swing');
        const hs = new Set(); for (let k = 0; k < 6; k++) { this.forcePose = ['a1', 1]; this.x = clamp(this.x + this.face * 1.1, this.lo, this.hi); if (!hs.size && !p.dead && Math.abs(p.x - this.x) < 38 && (p.x - this.x) * this.face > -6 && p.y > this.y - 26 && p.iframes <= 0) { hs.add(1); const gd = p.state === 'guard'; this.push = { d: this.face, n: gd ? 7 : 12, v: gd ? 1.7 : 3.0 }; sfx(gd ? 'block' : 'heavy'); fx.ring(p.x, p.y - 20, SALT, 3, 20, 12); fx.shake(gd ? 1 : 3, 8); if (!gd) { p.enter('hurt'); p.vy = -1.4; } } yield; }
        yield* C.wait(9);
      }
      this.forcePose = null;
    }
    // the leg goes up by his ear, and he stamps
    * stamp(p) {
      this.stamping = 1; this.vx = 0; this.forcePose = ['a3', 0]; sfx('charge'); this.tele = 34; yield* C.wait(34); this.forcePose = ['sweep', 1]; sfx('explode'); fx.shake(8, 18); fx.ring(this.x, this.y - 2, '#e9c46a', 6, 90, 16); fx.dust(this.x - 20, this.y, 6, -1); fx.dust(this.x + 20, this.y, 6, 1);
      this.stamps++; this.lean = 0; if (!p.dead && p.iframes <= 0) { const d = Math.sign(p.x - this.x) || -1; p.enter('hurt'); p.vy = -4; this.push = { d, n: p.onGround ? 20 : 12, v: 2.6 }; } yield* C.wait(30); this.stamping = 0; this.forcePose = null;
    }
    * plan(z, p) { for (; ;) { this.forcePose = null; if (this.lean >= 8) { yield* this.stamp(p); continue; } const d = Math.abs(p.x - this.x); if (d > 40) { yield* this.near(p, 34, 70); yield* C.wait(8); } else { yield* this.shove(p, this.out ? 3 : 2); this.face2(p); yield* C.wait(34); } } }
    update(g, z) { super.update(g, z); if (this.palm > 0 && !g.busy()) this.palm--; { const p = g.player, dx = p.x - this.x; if (!g.busy() && !p.dead && Math.abs(dx) < 14 && p.y > this.y - 22) p.x = this.x + (Math.sign(dx) || -this.face) * 14; }   /* nobody walks through him */ if (this.push && !g.busy()) { const p = g.player, q = this.push; p.x += q.d * q.v; if (p.state === 'hurt') p.vx = 0; if (--q.n <= 0) this.push = null; } }
  }
  T.KINDS.ring = {
    start(z) {
      const st = C.stage(z, 'ring'), s = T.run.st; clear(z); C.full(); C.place(st, CX - 28, 1); C.check(st, CX - 28); SW.audio.music('boss');
      Object.assign(s, { st, t: 0, wait: 0, zap: 0 }); behind(st, stand(st, 'rook', RX0 + 62, {})); behind(st, stand(st, 'fenn', RX0 + 40, {})); behind(st, stand(st, 'kid', RX0 + 104, {})); const h = s.hollis = behind(st, stand(st, 'hollis', RX0 + 350, { face: -1, pose: 'sit', dy: -6 }));
      E4.hollisKit(on(st.S, 0, FL), Object.assign(h, { hidden: 0, scale: 1 }), { stool: RX0 + 350, rocks: 1, stop: 0 });
      const b = s.taro = z.add(Taro.at(st, CX + 20)); b.face = -1; b.gen = (function* () { b.calm = 1; b.forcePose = ['bow', 0]; yield* C.wait(40); b.forcePose = null; b.calm = 0; })(); T.run.st.boss = b;
      G.toast(W('Stay inside the salt. J: push him. S: stand your ground.', '别出盐圈。J：推他。S：顶住。'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, b = s.taro, p = G.player; if (!st || !b) return; s.t++; G.state.hp = Math.max(G.state.hp, 40); G.state.awaken = 0;
      // the storm: put out under his palm, every time
      G.state.energy = 0; p.denyT = 50; if (s.zap > 0) s.zap--; if (!s.zap && !s.wait && (I.hit('skill') || I.hit('special') || I.hit('awaken'))) { s.zap = 70; fx.spark(p.x + p.face * 8, p.y - 20, GOLD, 6, 1.4); fx.ring(p.x + p.face * 8, p.y - 20, SALT, 2, 16, 12); sfx('block'); s.hollis.say('No lightning.', '不许用雷。', 80); }
      if (s.wait) { if (p.onGround && s.wait < 96) p.vx = 0; if (--s.wait === 56) { p.x = CX - 28; p.y = st.g; p.face = 1; p.enter('idle'); b.x = CX + 20; b.face = -1; b.push = null; b.forcePose = ['bow', 0]; } if (s.wait <= 0) { b.calm = 0; b.gen = null; b.lean = 0; if (b.out >= 3 || b.stamps >= 3 || s.t > 60 * 75) { b.over = true; T.next(); } } return; }
      if (Math.abs(p.x - CX) > RR + 3 && p.y > st.g - 30) { b.out++; b.calm = 1; b.push = null; b.gen = (function* () { b.forcePose = null; for (; ;) { b.vx = 0; yield; } })(); s.wait = 116; sfx('blip', 700); st.h.stands.forEach(q => { q.cheer = 1; }); fx.text(p.x, p.y - 46, W('OUT', '出界'), SALT); for (let i = 0; i < 8; i++) fx.spark(p.x, p.y - 2, SALT, 2, 1.4); if (b.out < 3) b.say('Again.', '再来。', 80); }
      else if (!s.wait) { st.h.stands.forEach(q => { q.cheer = 0; }); if (b.stamps >= 3 && !b.stamping || s.t > 60 * 75) { b.over = true; T.next(); } }
    }
  };

  // ---------------------------------------------------------------- the 212 steps
  T.KINDS.steps = {
    start(z) {
      const st = C.stage(z, 'steps'), s = T.run.st; clear(z); C.full(); C.place(st, 330, 1); C.check(st, 330); SW.audio.music('glow');
      Object.assign(s, { st, t: 0, n: 0, dir: 1, done: 0, slow: 0 }); const v = s.ivo = stand(st, 'ivo', 470, {}); v.pose = 'run'; v.rate = 5; const o = s.oda = stand(st, 'oda', TOP - 150 + 350, { face: -1 }); st.h.bl.holder = Object.assign(o, { hidden: 0 }); behind(st, o);
      mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { const t = SW.frame; for (let i = 0; i < 3; i++) { const k = ((t + i * 20) % 60) / 60; c.globalAlpha = 0.5 * (1 - k); E4.disc(c, '#ffe8b0', Math.round(v.x - 4 + i * 4 - cam.x), Math.round(v.y - 30 - k * 14 - cam.y), 1 + Math.round(k * 2)); } c.globalAlpha = 1; } });
      mine(st, { x: 0, y: 0, front: true, update() { }, draw(c) { const n = Math.round(212 * clamp((FL - G.player.y) / RISE, 0, 1)); s.top = Math.max(s.top || 0, n); SW.text(c, W('Step {n} of 212', '第 {n} 级 / 共 212 级').replace('{n}', s.top), SW.W / 2, 34, '#ffd98a', { align: 'center', raw: true }); } });
      C.arrow(st, TOP + 60, BY - 60, () => true)._3 = 1; G.toast(W('Two at a time: K on the steps', '一步两级：在台阶上按 K'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, v = s.ivo; if (!st) return; s.t++; const kx = p.x - st.off;
      // on the flights the legs get heavy; a hop takes two at a time and keeps his pace
      const steep = Math.abs(stairs(kx + 3) - stairs(kx - 3)) > 1; if (steep && p.onGround && p.state !== 'dash') { if (p.vx > 0) p.vx = Math.min(p.vx, 1.15); if (Math.abs(p.vx) > 0.5 && s.t % 26 === 0) fx.dust(p.x - 4, p.y, 1, -1); }
      // up, down, up
      v.x += s.dir * 2.5; if (v.x > TOP + 46) { v.x = TOP + 46; s.dir = -1; } if (v.x < 372) { v.x = 372; s.dir = 1; } v.face = s.dir; v.y = stairs(v.x) - (Math.abs(stairs(v.x + 3) - stairs(v.x - 3)) > 1 ? Math.abs(Math.sin(v.x * 0.16)) * 7 : 0); if (s.t % 10 === 0) fx.dust(v.x, stairs(v.x), 1, -s.dir);
      if (Math.abs(v.x - p.x) < 5 && s.t - s.slow > 60) { s.slow = s.t; s.n++; sfx('dash'); fx.text(v.x, v.y - 44, String(s.n), '#ffe8b0'); }
      st.h.light = clamp(Math.max(s.t / (60 * 60), (kx - S0) / (TOP - S0) * 0.55), 0, 1);
      if (kx > TOP + 54) { s.done++; p.vx = Math.min(p.vx, 0.4); if (s.done > 24) T.next(); }
    }
  };

  // ---------------------------------------------------------------- the Glowwild
  // low: a trumpet flower in the moss (jump it). high: a cluster that hangs over the path (do not jump under it).
  // puff: breathes its dust down to the ground, and stops (wait). blue blinds, white sleeps
  const FLOWERS = [['low', 'w', 404], ['high', 'b', 482], ['low', 'b', 566], ['puff', 'w', 652], ['high', 'w', 728], ['low', 'w', 790], ['puff', 'b', 868], ['puff', 'w', 938], ['low', 'b', 1016]];
  X4.FLOWERS = FLOWERS; const COL = { w: '#eef4ff', b: '#7ab8ff' };
  const cyc = (i, t) => (t + i * 70) % 220, blows = (i, t) => { const k = cyc(i, t); return k > 110 ? 1 : k > 80 ? -1 : 0; };   // -1: it opens
  function trumpet(c, x, y, col, up, open, t) { const d = up ? 1 : -1; R(c, '#020405', x - 2, y - (up ? 13 : 0), 5, 13); R(c, '#2a8a5a', x, up ? y - 6 : y, 1, 6); for (let k = 0; k < 7; k++) { const w = 1 + (k >> 1) + (k > 5 ? 1 + open : 0), yy = up ? y - 6 - k : y + 6 + k; R(c, '#020405', x - w - 1, yy, w * 2 + 3, 1); R(c, col, x - w, yy, w * 2 + 1, 1); } R(c, '#ffffff', x, up ? y - 12 : y + 12, 1, 1); art.glow(c, x, y - d * 9, 13 + Math.sin(t * 0.08) * 2, col, 0.4); }
  T.KINDS.glow = {
    start(z) {
      const st = C.stage(z, 'wood'), s = T.run.st; clear(z); C.full(); C.place(st, 310, 1); C.check(st, 310); SW.audio.music('glow');
      Object.assign(s, { st, t: 0, blind: 0, sleep: 0, pull: 0, safe: 0, back: 310, told: {}, done: 0 });
      s.fenn = stand(st, 'fenn', 236, {}); s.rook = stand(st, 'rook', 266, {}); s.ume = stand(st, 'ume', 352, {}); s.ume.at = 352; const eg = s.eg = { x: 300, y: FL - 120, perch: 0, d: 1 };
      mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { E4.eagleAt(c, Math.round(eg.x - cam.x), Math.round(eg.y - cam.y), eg.d, SW.frame, { perch: eg.perch }); } });
      mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) {
        const t = s.t; FLOWERS.forEach(([k, col, fx0], i) => { const x = Math.round(st.X(fx0) - cam.x), g = Math.round(FL - cam.y); if (x < -40 || x > 520) return;
          if (k === 'low') { trumpet(c, x - 6, g, COL[col], true, 0, t + i * 9); trumpet(c, x + 5, g, COL[col], true, 0, t + i * 9 + 30); return; }
          const y0 = g - (k === 'high' ? 92 : 110), n = k === 'high' ? 38 : 26; for (let q = -24; q < n; q++) R(c, q % 4 ? '#0c2a20' : '#3acc8a', x + Math.round(Math.sin(q * 0.2 + t * 0.02) * 2), y0 + q, 1, 1);
          if (k === 'high') { for (let q = 0; q < 3; q++) trumpet(c, x - 10 + q * 10, y0 + 24 + (q % 2) * 6, COL[col], false, 0, t + q * 20); return; }
          const b = blows(i, t); trumpet(c, x, y0 + 22, COL[col], false, b ? 1 : 0, t); if (b < 0 && (t >> 2) % 2) art.glow(c, x, y0 + 36, 12, COL[col], 0.6);
          if (b > 0) { const u = Math.min(1, (cyc(i, t) - 110) / 26), h = Math.round((g - y0 - 36) * u); c.globalAlpha = 0.16; R(c, COL[col], x - 13, y0 + 36, 27, h); c.globalAlpha = 1; for (let q = 0; q < 26; q++) { const v = (q * 17 + t * 1.6) % Math.max(1, h); R(c, COL[col], x - 12 + (q * 7) % 25, Math.round(y0 + 36 + v), 1 + q % 2, 1); } }
        });
        // what they do to him
        const p = G.player, px = Math.round(p.x - cam.x), py = Math.round(p.y - 18 - cam.y);
        if (s.blind > 0) { const a = Math.min(1, s.blind / 40), gr = c.createRadialGradient(px, py, 20, px, py, 58); gr.addColorStop(0, 'rgba(190,220,255,0)'); gr.addColorStop(1, 'rgba(190,220,255,' + (0.97 * a).toFixed(2) + ')'); c.fillStyle = gr; c.fillRect(0, 0, SW.W, SW.H); }
        if (s.sleep > 0) { const a = clamp(1 - s.pull / 6, 0, 1), h = Math.round(118 * a * Math.min(1, (400 - s.sleep) / 20)); R(c, '#020306', 0, 0, SW.W, h); R(c, '#020306', 0, SW.H - h, SW.W, h); SW.text(c, W('J, J, J: wake up', '连按 J：醒过来'), SW.W / 2, 128, GOLD, { align: 'center', raw: true }); }
      } });
      G.toast(W('Follow Ume. Touch nothing.', '跟着梅走。什么都别碰。'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player; if (!st) return; s.t++; const kx = p.x - st.off; G.state.energy = Math.min(G.state.energy, 300);
      if (s.blind > 0) s.blind--; if (s.safe > 0) s.safe--;
      if (s.sleep > 0) { p.vx = 0; p.state = 'hurt'; p.st = 0; p.iframes = 4; X4.pose(p, 'fallen'); if (I.hit('attack')) { s.pull++; sfx('block'); I.consume('attack'); } if (--s.sleep <= 0 || s.pull >= 6) { s.sleep = 0; s.safe = 60; p.x = st.X(s.back); p.y = st.g; p.enter('idle'); p.vx = 0; sfx('perfect'); fx.ring(p.x, p.y - 16, '#eef4ff', 3, 24, 14); s.ume.say('I said the white ones.', '我说过，白的。', 90); } }
      else for (let i = 0; i < FLOWERS.length; i++) {
        const [k, col, x] = FLOWERS[i], d = Math.abs(kx - x); if (d > 40) continue; const top = p.y - 30;
        const hit = k === 'low' ? d < 13 && p.y > FL - 12 : k === 'high' ? d < 18 && top < FL - 48 : d < 15 && blows(i, s.t) > 0 && cyc(i, s.t) > 128;
        if (!hit || s.safe || s.blind > 110) continue; fx.spark(p.x, p.y - 18, COL[col], 14, 2); fx.flash(COL[col], 5); s.hits = (s.hits || 0) + 1;
        if (col === 'b') { s.blind = 170; s.safe = 50; sfx('tele'); p.vx = -p.face * 2; if (!s.told.b) { s.told.b = 1; s.ume.say('Blue. It passes. Stand still.', '蓝的。会过去的，站着别动。', 110); } } else { s.sleep = 400; s.pull = 0; s.back = clamp(x - 44, 300, 1100); p.enter('idle'); sfx('tele'); } break; }
      // Ume, a flower or two ahead; the others where he has been
      const u = s.ume; if (kx > u.at - 60 && u.at < WX + 246) { const nx = FLOWERS.find(f => f[2] > u.at); u.at = nx ? nx[2] + 34 : WX + 262; if (nx && !s.told[nx[0]]) { s.told[nx[0]] = 1; u.say(...(nx[0] === 'low' ? ['Over that one.', '从那朵上面过。', 90] : nx[0] === 'high' ? ['Under. Keep your feet down.', '从下面过。脚别离地。', 100] : ['Wait till it has breathed.', '等它喷完再走。', 100])); } }
      const go = (e, to, v) => { const d = st.X(to) - e.x; if (Math.abs(d) < 3) { e.pose = 'idle'; e.rate = 28; e.y = st.g; return; } e.face = Math.sign(d); e.x += e.face * Math.min(v, Math.abs(d)); e.pose = 'run'; e.rate = 5; const fx1 = e.x - st.off; let up = 0; for (const [k, , x] of FLOWERS) if (k === 'low') { const q = Math.abs(fx1 - x) / 28; if (q < 1) up = 24 * (1 - q * q); } e.y = st.g - up; };
      go(u, u.at, 2.1); if (u.pose === 'idle') u.face = kx < u.x - st.off ? -1 : 1; go(s.rook, Math.min(kx - 34, s.rook.x - st.off > kx - 34 ? s.rook.x - st.off : kx - 34), 1.7); go(s.fenn, Math.min(kx - 62, s.fenn.x - st.off > kx - 62 ? s.fenn.x - st.off : kx - 62), 1.6);
      // the eagle, from branch to branch over them
      const e = s.eg, ex = Math.max(e.to || 0, Math.round((kx + 90) / 104) * 104), ey = FL - 128; e.to = ex; const dx = ex - e.x; if (Math.abs(dx) > 3) { e.d = Math.sign(dx); e.x += dx * 0.03 + e.d * 0.6; e.perch = 0; e.y = ey - 10 + Math.sin(s.t * 0.1) * 3; } else { e.perch = 1; e.y = ey; }
      if (kx > WX + 206 && !s.sleep) { s.done++; p.vx = Math.min(p.vx, 0.4); if (s.done > 16) { s.blind = 0; T.next(); } }
    }
  };

  // ---------------------------------------------------------------- two jobs inside the film's own shots
  const say2 = (c, t, y, col, size) => MV.txt(c, t, 960, y, size || 40, col || '#ffffff');
  const bar = (c, k, col) => { const x = 960, y = 890; c.fillStyle = '#05080e'; c.fillRect(x - 164, y - 14, 328, 28); c.fillStyle = '#3a2616'; c.fillRect(x - 156, y - 8, 312, 16); c.fillStyle = col || '#ffe27a'; c.fillRect(x - 156, y - 8, Math.round(312 * clamp(k, 0, 1)), 16); };
  const anyKey = () => { const d = I.down || {}; for (const k in d) if (d[k] && k !== 'pause') return true; return false; };
  const job = (S, en, z, st, col) => { const ui = c => { say2(c, W(en, z), 190, col || '#ffe27a', 40); bar(c, st.k, col); }; S.overs.push(ui); return () => S.overs.splice(S.overs.indexOf(ui), 1); };
  // the sand is at his chest and the storm wants out of his hands. He does not reach for it
  E4.sink = function* (S, kael, dune, grip) {
    const st = { k: 0 }, off = job(S, 'Do not reach for the lightning. Touch nothing.', '别去碰雷。什么都别按。', st, '#f0d090'); for (let i = 0; i < 60 && anyKey(); i++) yield 1; let n = 0;
    while (st.k < 1 && n++ < 900) {
      if (anyKey()) { st.k = Math.max(0, st.k - 0.012); grip.h = Math.min(30, grip.h + 0.16); if (n % 5 === 0) { fx.spark(kael.x + 8, kael.y - 20, GOLD, 3, 1.2); fx.dust(kael.x, kael.y - grip.h, 1, n % 2 ? 1 : -1); S.shake(1, 4); } if (n % 20 === 0) S.sfx('zap'); }
      else { st.k += 0.0052; grip.h += (22 - grip.h) * 0.01; if (n % 24 === 0) fx.spark(kael.x + (n % 48 ? 8 : -8), kael.y - 18, GOLD, 1, 0.5); }
      yield 1;
    } off();
  };
  // the thread of amber: out of the hand, into the ridge of Sky steel
  E4.house = function* (S, kael, ag) {
    const st = { k: 0 }, off = job(S, 'Hold J: let the storm into it', '按住 J：让雷住进去', st), d = S.addDraw((c, cx, cy, t) => { if (st.k <= 0) return; const x0 = kael.x + 12 - cx, y0 = kael.y - 12 - cy, n = Math.round(9 * Math.min(1, st.k * 1.3)); for (let i = 0; i < n; i++) R(c, (i + (t >> 1)) % 3 ? AMBER : '#fff6c8', Math.round(x0 - i), Math.round(y0 + 2 + Math.sin(i * 1.3 + t * 0.4)), 1, 1); }, 0.9);
    for (let i = 0; i < 480 && st.k < 1; i++) { const h = I.held('attack'); st.k = Math.max(0, st.k + (h ? 0.011 : -0.012)); ag.lit = st.k > 0.3 ? st.k * 0.6 : 0; if (h && i % 7 === 0) { fx.spark(kael.x + 10, kael.y - 10, GOLD, 2, 0.5); if (i % 21 === 0) S.sfx('blip', 500 + st.k * 500); } yield 1; } off(); const k = S.draws.indexOf(d); if (k >= 0) S.draws.splice(k, 1);
  };
})();
