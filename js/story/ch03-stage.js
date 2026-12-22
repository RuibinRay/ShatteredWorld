'use strict';
// Shattered Worlds - the places of the film's third episode as places to play in (chapter 3). The sets are the film's own
// (MV.ep3 in js/film/ep03.js), drawn into the dunes on their long flat floor, as js/story/ch02-stage.js does for chapter 2
// (its helpers, SW.ch2, are used here too).
//   sets: 'raid' (the caravan and the ridge), 'water' (the same, after the fight), 'flats' (the duel), 'road' (the last
//   four miles to Jax's porch)
//   { kind: 'rush' }     down to the boy on the end of the chain, before he is over the ridge
//   { kind: 'gang' }     the chain gang, with Rook, Fenn, Hart and Tor round him
//   { kind: 'cask' }     a cask off the wagon, and up the slope to the girl
//   { kind: 'race' }     four miles against Tarn. The race is lost, as in the film (nobody can win it)
//   inside the film's own shots: fill the lungs (hold J), pull the arrow out (J, J, J), a hand on the girder (hold J)
// The ridge is a slope to walk on: SW.move is wrapped, and does nothing unless the area has one (zone._slope).
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep3 || !C || !C.SETS || !T.KINDS || !SW.film) return;
  const E3 = MV.ep3, W = Y.W, R = art.rect, GOLD = '#ffe27a', VIO = '#c08aff', TEAL = '#7affd8', SAND = '#d8b48a', clamp = SW.clamp, sfx = C.sfx, rand = (a, b) => a + Math.random() * (b - a);
  const X3 = SW.ch3 = {};

  // ---------- the ridge under his feet ----------
  const _mv = SW.move;
  SW.move = function (a, z) {
    const sl = z && z._slope; if (!sl) return _mv.apply(this, arguments);
    const was = a.onGround; _mv.apply(this, arguments);
    const top = sl(a.x); if (a.vy >= 0 && !a.onGround && (a.y >= top || (was && a.y >= top - 6))) { a.y = top; a.vy = 0; a.onGround = true; }
    else if (a.onGround && a.y > top) { a.y = top; a.vy = 0; }
  };
  const slope = (st, f) => { st.hy = f; st.zone._slope = x => f(x - st.off); };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st) st.zone._slope = null; return _strip.apply(this, arguments); };

  // ---------- the sets ----------
  function ridge(S, g, st, o) {
    const h = { wags: E3.raidSet(S, g) }; h.wags[1].gone = new Set([4]); h.wags[2].gone.add(4);
    h.casks = E3.looseCasks(S, [{ on: 1, x: 790, y: g, side: true }, { on: 1, x: 960, y: g, side: true }]);
    h.pool = E3.wet(S, Object.assign({ on: 0, x: 1204, y: E3.hy(g, 1204), w: 0 }, o)); slope(st, x => E3.hy(g, x)); return h;
  }
  C.SETS.raid = { zone: 'dunes', ref: 900, lo: 440, hi: 1284, build: (S, g, st) => ridge(S, g, st) };
  C.SETS.water = { zone: 'dunes', ref: 900, lo: 690, hi: 1270, build(S, g, st) { const h = ridge(S, g, st, { on: 1, burst: 1, w: 0.25 }); h.casks[1].on = 0; return h; } };
  // the rust flats of the duel: the painting the film used, its ground line on the area's floor
  C.SETS.flats = { zone: 'dunes', ref: 900, lo: 700, hi: 1180, build(S, g, st) {
    const im = MV.img('/assets/source/surface.png');
    S.addDraw((c, cx, cy) => {
      const GY = g - cy, w = 620, h = 310, y = Math.round(GY - h * 222 / 270), x = -Math.round((w - 480) * clamp((cx - 560) / 760, 0, 1));
      R(c, '#d88a4a', 0, 0, SW.W, SW.H); if (im.complete && im.naturalWidth) { c.imageSmoothingEnabled = true; c.drawImage(im, x, y, w, h); c.imageSmoothingEnabled = false; }
      R(c, '#7a3a20', 0, GY + 1, SW.W, 60); R(c, '#e8a45a', 0, GY, SW.W, 1); R(c, '#9a4e2a', 0, GY + 1, SW.W, 3); for (let k = -(cx % 23); k < SW.W; k += 23) { R(c, '#94492a', k, GY + 8, 9, 1); R(c, '#5e2c1a', k + 11, GY + 19, 12, 1); }
    }, -60);
    E3.wind(S, { a: 0.55, dir: 1 }); return {}; } };
  const PX0 = E3.PX0, ROCKS = [[372, 18, 12], [452, 22, 15], [560, 20, 12], [628, 24, 17], [742, 18, 12], [790, 22, 16], [866, 20, 13], [968, 24, 17]];
  C.SETS.road = { zone: 'dunes', ref: 700, lo: 170, hi: PX0 + 60, build(S, g, st) {
    E3.roadSet(S, g); S.props(ROCKS.map(([x, w, h], i) => ['rock', x, { w: w + 4, h, z: -0.2, v: i % 4 }])); S.fog('#e0b888', 0.06); E3.wind(S, { a: 0.4, dir: 1 });
    slope(st, x => g - clamp((x - PX0 + 26) * 0.27, 0, E3.PH)); return {}; } };
  Object.assign(C.AT, { rush: ['raid', 534], gang: ['raid', 1036], tarek: ['flats', 880], cask: ['water', 1104], race: ['road', 280] });

  // ---------- small helpers ----------
  const mine = (st, e) => { e._3 = 1; return C.add(st, e); };
  const stand = (st, who, x, o) => { const e = C.stand(st, who, x, o); e._3 = 1; e.y = st.hy ? st.hy(x) : st.g; if (o && o.dy) e.y += o.dy; return e; };
  const clear = X3.clear = z => { z.ents.forEach(e => { if (e._3 || e instanceof ChainMan || e instanceof C.FilmBoss) e.gone = true; }); z.ents = z.ents.filter(e => !e.gone); z.shots.length = 0; fx.clear(); G.banner = null; G.boss = null; };
  // a chain from (x0, y0) to its weight, on the screen: the film's own links
  X3.links = function (c, x0, y0, x1, y1, o) {
    o = o || {}; const t = SW.frame, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 3)), sag = o.taut ? 0 : Math.min(10, d * 0.06);
    for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag), lit = o.lit > 0 && u <= o.lit; R(c, lit ? ((i + (t >> 1)) % 3 ? '#fff6c8' : '#ffb040') : i % 2 ? '#5a5a66' : '#8a8a96', x, y, 2, i % 2 ? 1 : 2); }
    if (o.lit > 0) art.glow(c, Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), Math.round(d * 0.5 + 12), '#ffb040', 0.3);
    x1 = Math.round(x1); y1 = Math.round(y1); R(c, '#1a1008', x1 - 3, y1 - 3, 6, 6); R(c, o.lit >= 1 ? '#ffe27a' : '#c8902a', x1 - 2, y1 - 2, 4, 4); R(c, '#ffe0a0', x1 - 2, y1 - 2, 1, 1);
  };

  // ---------------------------------------------------------------- a man of the chain gang
  const MAN = (sheet, big) => ({ name: W('Chain gang', '链子帮'), sheet, hp: big ? 62 : 46, dmg: big ? 8 : 6, speed: big ? 0.9 : 1.05, xp: 6, creds: 3, ai: 'melee', range: 62, aggro: 900, windup: big ? 40 : 34, w: 12, h: 30 });
  class ChainMan extends SW.Enemy {
    static at(st, x, sheet, o) { const e = C.make(ChainMan, 'tl_chain', MAN(sheet, o && o.big), st.X(x), st.hy(x)); Object.assign(e, { tl: true, stg: st, state: 'chase', cool: Math.floor(rand(20, 80)), len: 0 }, o || {}); if (o && o.hp) e.hpMax = o.hp; return e; }
    groundAhead() { return true; }
    superArmor() { return false; }
    think(g, z, p) {
      const dx = p.x - this.x, ad = Math.abs(dx), d = this.def; this.len = 0;
      if (p.dead) { this.vx = 0; this.state = 'chase'; return; }
      if (this.haul) { this.face = -1; this.vx = 0; return; }
      if (this.state === 'windup') { this.vx = 0; if (++this.st >= d.windup) { this.state = 'strike'; this.st = 0; this.hs = new Set(); sfx('swing'); } }
      else if (this.state === 'strike') {
        this.st++; this.vx = 0; const k = this.st < 7 ? this.st / 7 : this.st < 11 ? 1 : Math.max(0, 1 - (this.st - 11) / 9); this.len = 78 * k;
        if (this.st < 11) SW.strike(g, { team: 'enemy', x: this.face > 0 ? this.x : this.x - this.len - 4, y: this.y - 27, w: this.len + 4, h: 14, dmg: d.dmg, kx: 2.6, hitSet: this.hs, srcX: this.x, src: this });
        if (this.st > 30) { this.state = 'chase'; this.st = 0; this.cool = 60 + rand(0, 60); }
      } else {
        this.face = dx >= 0 ? 1 : -1; const go = ad > 58 ? 1 : ad < 34 ? -0.8 : 0; this.vx = this.face * go * d.speed;
        const busy = z.ents.filter(e => e instanceof ChainMan && !e.dead && (e.state === 'windup' || e.state === 'strike')).length;
        if (this.cool <= 0 && ad < 72 && Math.abs(p.y - this.y) < 44 && busy < 2) { this.state = 'windup'; this.st = 0; }
      }
    }
    update(g, z) { super.update(g, z); if (this.dead) return; const st = this.stg; const lo = st.lo + 8, hi = st.hi - 8; if (this.came) this.x = clamp(this.x, lo, hi); else if (this.x >= lo && this.x <= hi) this.came = 1; else { this.x += (this.x < lo ? 1 : -1) * 0.5; if (this.state !== 'chase') { this.state = 'chase'; this.cool = 30; } } }   // once in the ring, he stays in it: never where Kael cannot reach him
    pose() {
      if (this.dead || this.lying > 0) return [this.onGround ? 'fallen' : 'hurt', 0]; if (this.stun > 0) return ['hurt', 0];
      if (this.haul) return [(this.t >> 4) % 2 ? 'a1' : 'guard', 0];
      if (this.state === 'windup') return ['a1', 0]; if (this.state === 'strike') return ['a1', this.st < 14 ? 1 : 2];
      return Math.abs(this.vx) > 0.15 ? ['run', Math.floor(this.runT / 5) % C.frames(this.def.sheet, 'run')] : ['guard', 0];
    }
    draw(c, cam) {
      const x = this.x - cam.x, y = this.y - cam.y; if (x < -140 || x > SW.W + 140) return; const ps = this.pose(), w = this.def.windup - this.st;
      const o = { flash: this.flashT > 0 || (this.state === 'windup' && w < 14 && (w >> 1) % 2 === 0) }; if (this.dead) o.alpha = clamp(1 - (this.deadT - 34) / 24, 0, 1);
      C.pic(c, this.def.sheet, ps[0], ps[1], x, y, this.face < 0, o); if (this.dead || this.lying > 0) return;
      const hx = x + this.face * 8, hy = y - 21;
      if (this.haul) { const k = this.stg.h.casks[1]; X3.links(c, hx, hy, this.stg.X(k.x) - cam.x + 6, k.y - 6 - cam.y, { taut: 1 }); }
      else if (this.state === 'windup') { const a = this.st * 0.5; X3.links(c, hx, hy, hx + Math.cos(a) * 15, hy - 3 + Math.sin(a) * 9); }
      else if (this.len > 6) X3.links(c, hx, hy, x + this.face * this.len, y - 20, { taut: 1 });
      else X3.links(c, hx, hy, hx + this.face * 2 + Math.sin(this.t * 0.12) * 2, y - 7);
      if (this.state === 'windup') SW.text(c, '!', Math.round(x), Math.round(y - 46), '#ffe040', { align: 'center' });
      if (this.showHp > 0) { R(c, '#0a0c14', Math.round(x) - 13, Math.round(y) - 41, 26, 4); R(c, '#ff5a5a', Math.round(x) - 12, Math.round(y) - 40, Math.round(24 * clamp(this.hp / this.hpMax, 0, 1)), 2); }
    }
  }
  X3.ChainMan = ChainMan;

  // ---------------------------------------------------------------- down to the boy
  const BOY0 = 962, BOY1 = 1034;
  T.KINDS.rush = {
    start(z) {
      const st = C.stage(z, 'raid'), s = T.run.st; clear(z); C.full(); st.lo = st.X(440); st.hi = st.X(1284); C.place(st, 534, 1); C.check(st, 534); G.player.invuln = 40; SW.audio.music('boss');
      Object.assign(s, { st, t: 0, won: 0, k: st.h.casks[1] }); st.h.pool.on = 0; Object.assign(s.k, { on: 1, x: BOY0 + 10, y: st.g });
      stand(st, 'tor', 624, { pose: 'guard' }); stand(st, 'hart', 862, { pose: 'guard' }); stand(st, 'scavenger', 928, { pose: 'fallen' }); stand(st, 'tarek', 1150, { face: -1 });
      s.rook = stand(st, 'rook', 484, {}); s.fenn = stand(st, 'fenn', 506, {}); s.boy = stand(st, 'kid', BOY0, { pose: 'prone' });
      s.men = [ChainMan.at(st, 768, 'bandit', { cool: 40 }), ChainMan.at(st, 900, 'juniper', {})]; s.pull = ChainMan.at(st, 1062, 'scavenger', { haul: 1, hp: 30 }); s.men.concat(s.pull).forEach(e => z.add(e));
      s.arrow = mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) { if (s.won) return; const x = Math.round(s.pull.x - cam.x), y = Math.round(s.pull.y - 62 - cam.y - Math.abs(Math.sin(SW.frame * 0.08)) * 5); if (x > SW.W - 14) { SW.text(c, '>', SW.W - 14, 120, GOLD); return; } for (let i = 0; i < 5; i++) { R(c, '#05060c', x - 6 + i, y + i, 13 - i * 2, 2); R(c, GOLD, x - 5 + i, y + i, 11 - i * 2, 1); } } });
      G.toast(W('Breaker Rush: hold S, press U', '破阵冲：按住 S，再按 U'), GOLD);
    },
    tick(z) {
      const s = T.run.st, st = s.st; if (!st) return; const k = s.k;
      if (s.won) { if (++s.won > 50) { G.addXP(20); T.next(); } return; }
      if (s.pull.dead || s.pull.gone) { s.won = 1; s.boy.pose = 'kneel'; fx.ring(st.X(k.x), k.y - 6, GOLD, 3, 24, 14); s.men.forEach(e => { if (!e.dead) e.stagger(90); }); return; }
      if (s.pull.stun <= 0) { k.x += 0.062; if (s.t++ % 8 === 0) fx.dust(st.X(k.x - 10), st.hy(k.x), 1, -1); if (s.t === 50) s.boy.say('Let go! Let GO!', '松手！松手！', 80); }
      k.y = st.hy(k.x); s.boy.x = st.X(k.x - 10); s.boy.y = st.hy(k.x - 10);
      if (k.x > BOY1) { k.x = BOY0 + 10; s.pull.hp = s.pull.hpMax; sfx('back'); fx.dust(st.X(BOY0), st.g, 6); G.toast(W('Too slow: the chain takes him again. Down the road (D)!', '太慢了：链子又把他拖住了。快过去（D）！'), '#ff8a6a'); }
    }
  };

  // ---------------------------------------------------------------- the four round him
  // a friend who stands by and steps in now and then: e.go(generator)
  function friend(st, who, x, o) { const e = stand(st, who, x, Object.assign({ pose: 'guard' }, o)); e.home = e.x; e.tick = function () { if (this.gen && !G.busy()) { if (this.gen.next().done) { this.gen = null; this.face = 1; } } this.y = st.hy(this.x - st.off); }; return e; }
  const hurt = (e, dmg, o) => { if (e.dead || e.gone) return; e.takeHit(Object.assign({ team: 'player', dmg, stun: 50, kx: 1.5, energy: true, srcX: e.x - 10, hitSet: new Set() }, o), G); };
  const HELP = {
    * hart(e, t) { const x0 = e.x, n = 16, x1 = t.x - 26; e.face = x1 > x0 ? 1 : -1; for (let i = 1; i <= n; i++) { e.pose = 'run'; e.x = x0 + (x1 - x0) * i / n; yield; } e.face = t.x > e.x ? 1 : -1; e.pose = 'a1'; sfx('swing'); fx.slash(e.x + e.face * 14, e.y - 22, e.face, 2, '#cfe8ff', 24); hurt(t, 16, { kx: 3 * e.face, ky: -2.4, down: true }); for (let i = 0; i < 26; i++) yield; e.face = e.home > e.x ? 1 : -1; e.pose = 'run'; while (Math.abs(e.x - e.home) > 3) { e.x += e.face * 2.4; yield; } e.pose = 'guard'; },
    * tor(e, t, st) { e.face = 1; e.pose = 'charge'; sfx('charge'); fx.ring(e.x + 10, e.y - 22, '#7aa8e8', 2, 22, 16); for (let i = 0; i < 30; i++) yield; e.pose = 'a4'; sfx('swing'); const hs = new Set(), sh = mine(st, { x: e.x + 14, y: e.y - 20, front: true, n: 0, update() { }, draw(c, cam) { const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y), w = 4 + Math.abs(Math.round(Math.sin(this.n * 0.6) * 8)); R(c, '#0a0a12', x - w - 1, y - 9, w * 2 + 2, 18); R(c, '#4a6a9a', x - w, y - 8, w * 2, 16); R(c, '#9ab8e0', x - w, y - 8, w * 2, 2); R(c, '#e0c060', x - 1, y - 2, 3, 3); } });
      const x0 = sh.x, x1 = Math.max(x0 + 60, t.x + 30); for (let i = 1; i <= 60; i++) { sh.n = i; const k = i <= 30 ? i / 30 : (60 - i) / 30; sh.x = x0 + (x1 - x0) * k; sh.y = Math.min(e.y, st.hy(sh.x - st.off)) - 20; if (i <= 30) for (const m of (T.run.st.men || [])) if (!m.dead && !hs.has(m) && Math.abs(m.x - sh.x) < 14 && Math.abs(m.y - 18 - sh.y) < 24) { hs.add(m); hurt(m, 14, { kx: 3, ky: -2, down: true }); sfx('heavy'); fx.shake(3, 8); } yield; } sh.gone = true; sfx('block'); e.pose = 'guard'; },
    * fenn(e, t) { e.pose = 'cast'; e.face = t.x > e.x ? 1 : -1; sfx('charge'); for (let i = 0; i < 26; i++) { if (i % 6 === 0) fx.spark(e.x + e.face * 8, e.y - 24, VIO, 3, 1.4); yield; } let a = { x: e.x + e.face * 8, y: e.y }; const l = (T.run.st.men || []).filter(m => !m.dead).sort((p, q) => Math.abs(p.x - e.x) - Math.abs(q.x - e.x)).slice(0, 3); for (const m of l) { fx.bolt(a.x, a.y - 24, m.x, m.y - 22, VIO); sfx('zap'); hurt(m, 8, { stun: 80, kx: 0 }); a = m; for (let i = 0; i < 6; i++) yield; } for (let i = 0; i < 16; i++) yield; e.pose = 'guard'; },
    * rook(e, t, st) { e.act('point', 60); for (let i = 0; i < 2; i++) { const d = i ? -1 : 1, a = stand(st, 'rook', t.x - st.off - d * 24, { face: d, alpha: 0.62 }); a.y = t.y; sfx('tele'); fx.spark(a.x, a.y - 16, TEAL, 8, 1.5); for (let k = 0; k < 10; k++) { a.x = t.x - d * 22; yield; } a.pose = 'a1'; a.now = null; sfx('hit'); hurt(t, 7, { kx: d * 1.2 }); fx.spark(t.x, t.y - 22, TEAL, 6, 2); for (let k = 0; k < 14; k++) yield; fx.spark(a.x, a.y - 18, TEAL, 6, 1.5); a.gone = true; } e.say('Sorry! Sorry!', '对不起！对不起！', 70); }
  };
  T.KINDS.gang = {
    start(z) {
      const st = C.stage(z, 'raid'), s = T.run.st; clear(z); C.full(); st.lo = st.X(850); st.hi = st.X(1270); C.place(st, 1036, 1); C.check(st, 1036); G.player.invuln = 50; SW.audio.music('boss');
      Object.assign(st.h.casks[1], { on: 1, x: 1018, y: st.hy(1018) }); Object.assign(st.h.pool, { on: 1, burst: 1, w: 1 });
      Object.assign(s, { st, wave: 0, t: 20, men: [], cd: 150, turn: 0 }); s.who = { rook: friend(st, 'rook', 940), fenn: friend(st, 'fenn', 878), hart: friend(st, 'hart', 910), tor: friend(st, 'tor', 850) };
      const tk = stand(st, 'tarek', 1130, { face: -1, pose: 'cross' }); mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { X3.links(c, tk.x - 6 - cam.x, tk.y - 18 - cam.y, tk.x - 9 + Math.sin(SW.frame * 0.06) * 3 - cam.x, tk.y - 5 - cam.y); } });
    },
    tick(z) {
      const s = T.run.st, st = s.st; if (!st || G.player.dead) return; const live = s.men.filter(e => !e.dead && !e.gone);
      if (!live.length) {
        if (s.t-- > 0) return; if (s.wave >= 2) { if (Object.keys(s.who).some(k => s.who[k].gen)) return; G.addXP(30); T.next(); return; }
        s.wave++; s.t = 50; s.cd = Math.max(s.cd, 110); const w = s.wave === 1 ? [['bandit', 1190], ['juniper', 1240], ['scavenger', 830]] : [['ganger', 1230, 1], ['juniper', 1290], ['bandit', 820], ['scavenger', 790]];
        s.men = w.map(([sh, x, big]) => { const e = ChainMan.at(st, x, sh, { big: !!big, y: st.hy(x) }); z.add(e); return e; }); sfx('roar'); G.alert(); return;
      }
      if (--s.cd <= 0) { const who = ['rook', 'fenn', 'hart', 'tor'][s.turn++ % 4], e = s.who[who], near = live.filter(m => m.x > st.lo - 10 && m.x < st.hi + 10).sort((a, b) => Math.abs(b.x - G.player.x) - Math.abs(a.x - G.player.x))[0]; if (!near) { s.cd = 20; return; } e.gen = HELP[who](e, near, st); s.cd = 190; }
    }
  };

  // ---------------------------------------------------------------- one cask, up the slope
  T.KINDS.cask = {
    start(z) {
      const st = C.stage(z, 'water'), s = T.run.st; clear(z); C.full(); C.place(st, 1104, -1); C.check(st, 1104); SW.audio.music('slums');
      Object.assign(s, { st, k: null, done: 0 }); st.h.wags[2].gone.delete(0); st.h.casks[0].on = 0;
      s.boy = stand(st, 'kid', 912, {}); stand(st, 'hart', 1000, { pose: 'guard' }); stand(st, 'tor', 730, {}); stand(st, 'rook', 1060, {}); stand(st, 'fenn', 850, {}); s.tarek = stand(st, 'tarek', 1236, { face: -1 }); s.girl = stand(st, 'pip', 1196, { pose: 'kneel' });
      s.arrow = mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) { if (s.done) return; const X = Math.round(st.X(s.k ? s.girl.x - st.off : 966) - cam.x), y = Math.round((s.k ? s.girl.y - 54 : st.g - 66) - cam.y - Math.abs(Math.sin(SW.frame * 0.08)) * 5); for (let i = 0; i < 5; i++) { R(c, '#05060c', X - 6 + i, y + i, 13 - i * 2, 2); R(c, GOLD, X - 5 + i, y + i, 11 - i * 2, 1); } if (!s.k && Math.abs(G.player.x - st.X(966)) < 30) SW.text(c, W('E: take one', 'E：搬一桶'), X, y - 12, GOLD, { align: 'center', raw: true }); } });
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player; if (!st) return;
      if (s.done) { if (++s.done > 60) T.next(); return; }
      if (!s.k) { if (Math.abs(p.x - st.X(966)) < 30 && I.hit('interact')) { I.consume && I.consume('interact'); st.h.wags[2].gone.add(0); s.k = st.h.casks[0]; Object.assign(s.k, { on: 1, x: 986, y: st.g, side: true, vx: 0.9 }); sfx('land'); fx.dust(st.X(986), st.g, 5); s.boy.say('Hey ...', '喂……', 90); fx.text(p.x, p.y - 46, W('J: kick it', 'J：踢'), GOLD); } return; }
      const k = s.k, kx = st.X(k.x), dx = kx - p.x, near = Math.abs(dx) < 28 && Math.abs(p.y - k.y) < 24;
      if (near && I.hit('attack') && Math.sign(dx || 1) === p.face) { k.vx = p.face * Math.max(2.9, Math.abs(k.vx)); sfx('hit'); fx.dust(kx, k.y, 4, -p.face); fx.shake(1, 4); }
      else if (Math.abs(dx) < 13 && Math.abs(p.y - k.y) < 16 && Math.sign(dx) === Math.sign(p.vx) && Math.abs(p.vx) > 0.3) k.vx = Math.sign(p.vx) * Math.max(Math.abs(k.vx), 0.75);   // pushing it: slower than the slope
      const d = clamp((st.hy(k.x + 3) - st.hy(k.x - 3)) / 6, -0.45, 0.45); k.vx = clamp((k.vx + d * 0.34) * 0.985, -3, 3.2); if (Math.abs(k.vx) < 0.05 && Math.abs(d) < 0.02) k.vx = 0;
      k.x = clamp(k.x + k.vx, 960, 1262); k.y = st.hy(k.x); if (Math.abs(k.vx) > 0.4 && SW.frame % 9 === 0) fx.dust(st.X(k.x), k.y, 1, -Math.sign(k.vx));
      if (k.x >= 1180) { k.x = 1182; k.y = st.hy(1182); k.vx = 0; s.done = 1; s.girl.face = -1; s.girl.pose = 'reach'; sfx('perfect'); fx.ring(st.X(1190), k.y - 8, '#bfe8ff', 3, 22, 16); }
    }
  };

  // ---------------------------------------------------------------- four miles to Jax's porch
  T.KINDS.race = {
    start(z) {
      const st = C.stage(z, 'road'), s = T.run.st; clear(z); C.full(); st.solids.slice().forEach(o => { const i = z.solids.indexOf(o); if (i >= 0) z.solids.splice(i, 1); }); st.solids.length = 0; ROCKS.forEach(([x, w, h]) => C.solid(st, x - w / 2 + 2, st.g - h + 1, w - 4, h - 1));
      C.place(st, 280, 1); C.check(st, 280); SW.audio.music('glow'); Object.assign(s, { st, on: 0, t: 0, air: 1, gasp: 0, done: 0, idle: 0 });
      s.tarn = stand(st, 'tarn', 250, {}); s.tarn.v = 0; s.tarn.r = 0; stand(st, 'fenn', 196, {}); s.rk = stand(st, 'rook', 222, {}); for (let i = 0; i < 3; i++) stand(st, 'rook', 130 + i * 24, { alpha: 0.62 });
      mine(st, { x: 0, y: 0, front: true, update() { }, draw(c, cam) { const p = G.player, x = Math.round(p.x - cam.x), y = Math.round(p.y - 46 - cam.y); if (s.on && !s.done) { R(c, '#05080e', x - 16, y, 32, 4); R(c, s.gasp ? '#ff6a5a' : '#ffe27a', x - 15, y + 1, Math.round(30 * clamp(s.air, 0, 1)), 2); }
        const left = Math.max(0, (PX0 - (p.x - st.off)) / 207); SW.text(c, W('Mile Zero: {n} miles', '零里：还有 {n} 里').replace('{n}', left.toFixed(1)), SW.W / 2, 34, '#ffd98a', { align: 'center', raw: true }); } });
      G.toast(W('Run (D). Jump the rocks (K). A dash (L) costs breath.', '跑（D）。跳过石头（K）。冲刺（L）费气。'), GOLD);
    },
    tick() {
      const s = T.run.st, st = s.st, p = G.player, n = s.tarn; if (!st) return; const kx = p.x - st.off;
      if (!s.on) { if (kx > 284) { s.on = 1; s.rk.say('Run, Kael!', '凯尔，快跑！', 90); sfx('dash'); } else return; }
      s.t++;
      // his lungs
      const run = Math.abs(p.vx) > 0.6; if (p.state === 'dash') { if (!s.dsh) { s.dsh = 1; s.air -= 0.2; fx.bolt(p.x - 4, p.y - 2, p.x - p.face * 34, p.y - 1, GOLD); fx.spark(p.x, p.y - 2, GOLD, 8, 2); sfx('zap'); } } else s.dsh = 0;
      s.air = clamp(s.air + (run ? -0.0011 : 0.006), 0, 1); if (s.air <= 0 && !s.gasp) { s.gasp = 110; fx.text(p.x, p.y - 52, W('no breath', '喘不上气'), '#ff8a6a'); }
      if (s.gasp > 0) { s.gasp--; s.air = Math.max(s.air, (110 - s.gasp) / 220); p.vx = clamp(p.vx, -0.9, 0.9); if (s.gasp % 20 === 0) fx.dust(p.x, p.y - 26, 1, p.face); }
      // the man who runs the post: at his shoulder to the second stone, then past him, and always there first
      const tx = n.x - st.off, lead = kx < 700 ? -44 + (kx - 280) * 0.03 : -31 + (kx - 700) * 0.42, want = kx + Math.min(lead, 118), end = PX0 + 66; s.idle = run ? 0 : s.idle + 1;
      let v = clamp((want - tx) * 0.09 + (tx < want ? 1.1 : 0.5), s.idle > 70 && tx < kx + 120 ? 1.7 : 0, 5.4); if (kx > 960) v = Math.max(v, 3.4); if (s.up) v = Math.max(v, 2);   // (he never stops on top of a rock)
      n.v += (v - n.v) * 0.16; n.x = Math.min(st.X(end), n.x + n.v); n.r += Math.max(n.v, 0.9); n.pose = 'run'; n.now = null;
      const fnx = n.x - st.off; let up = 0; for (const [x, w, h] of ROCKS) { const d = Math.abs(fnx - x) / (w / 2 + 20); if (d < 1) up = Math.max(up, (h + 9) * (1 - d * d)); } s.up = up; n.y = st.hy(fnx) - up; n.t = Math.floor(n.r / 6) * n.rate;
      if (n.v > 2.2 && s.t % 6 === 0 && !up) fx.dust(n.x, n.y, 1, -1); if (fnx > kx + 20 && !s.by) { s.by = 1; n.say('Keep up.', '跟上。', 70); sfx('dash'); }
      if (fnx >= end) n.face = -1;
      if (!s.done && kx > PX0 - 34) { if (fnx < end) n.v = 5.4; s.done = 1; }
      if (s.done) { p.vx = Math.min(p.vx, 0.8); if (++s.done > 46 && fnx >= end) { T.next(); } if (fnx < end) n.x += 4; }
    }
  };

  // ---------------------------------------------------------------- three jobs inside the film's own shots
  const say2 = (c, t, y, col, size) => MV.txt(c, t, 960, y, size || 40, col || '#ffffff');
  const bar = (c, k, col) => { const x = 960, y = 890; c.fillStyle = '#05080e'; c.fillRect(x - 164, y - 14, 328, 28); c.fillStyle = '#3a2616'; c.fillRect(x - 156, y - 8, 312, 16); c.fillStyle = col || '#ffe27a'; c.fillRect(x - 156, y - 8, Math.round(312 * clamp(k, 0, 1)), 16); };
  const job = (S, en, z, st) => { const ui = c => { say2(c, W(en, z), 190, '#ffe27a', 40); bar(c, st.k); }; S.overs.push(ui); return () => S.overs.splice(S.overs.indexOf(ui), 1); };
  // he fills his chest
  E3.breath = function* (S, kael) { const st = { k: 0 }, off = job(S, 'Hold J: fill your chest', '按住 J：吸满一口气', st); for (let i = 0; i < 480 && st.k < 1; i++) { const h = I.held('attack'); st.k = Math.max(0, st.k + (h ? 0.013 : -0.012)); if (h && i % 6 === 0) fx.spark(kael.x + 8 - 16 * Math.random(), kael.y - 30, GOLD, 2, 0.8); kael.tremble = st.k > 0.75 ? 1 : 0; yield 1; } kael.tremble = 0; off(); S.sfx('perfect'); };
  // it fights him all the way out
  E3.pull = function* (S, kael) { const st = { k: 0 }, x0 = kael.x, off = job(S, 'J, J, J: pull it out', '连按 J：把箭拔出来', st); for (let i = 0; i < 600 && st.k < 1; i++) { if (I.hit('attack')) { st.k += 0.12; S.sfx('block'); fx.spark(kael.x - 8, kael.y - 30, '#d8b48a', 4, 1.4); S.shake(1, 5); } else st.k = Math.max(0, st.k - 0.004); kael.x = x0 + st.k * 5 + (i % 4 < 2 && st.k > 0.05 ? 0.5 : 0); yield 1; } off(); };
  // the girder is cold, and it runs the whole length of the bar
  E3.girder = function* (S, kael) { const st = { k: 0 }, off = job(S, 'Hold J: your hand on the iron', '按住 J：把手放在铁梁上', st); for (let i = 0; i < 480 && st.k < 1; i++) { const h = I.held('attack'); st.k = Math.max(0, st.k + (h ? 0.012 : -0.02)); if (h && i % 5 === 0) fx.spark(kael.x - 9, kael.y - 20, GOLD, 2, 0.5 + st.k); yield 1; } off(); };
})();
