'use strict';
// Shattered Worlds - the Crusher Yard of the film (The Hollow Crown, episode 1) as a place to play in (chapter 1).
// The set is the film's own (MV.ep1.yard in js/film/ep01.js: heaps, the crusher, the crane and its shed, Ferra's bench, the
// lights, the wall of car doors, the tunnel), drawn into the game's yard area on its long flat floor. Places are given in
// film x: area x = film x + OFF. The wall of doors is solid, and the storm in Kael's palms sticks to it (hold toward it,
// W to climb), as in the film. This file also holds the two small jobs of the yard:
//   { kind: 'glass', n, goal }   sort glass: pick up the pieces; the yard's rats come for the wiring
//   { kind: 'doors', goal }      three Rooks run for it: get up on the wall of doors
// SW.yard: X(filmX), stage(z), place(filmX, top), W(en, zh)
(function () {
  const SW = window.SW, MV = window.MV, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, L = SW.i18n;
  if (!MV || !MV.ep1 || !T || !T.KINDS || !SW.film) return;
  const E1 = MV.ep1, SX0 = E1.SX0, SX1 = E1.SX1, SH = E1.SH, GLASS = ['#bfe8ff', '#9fd8e8', '#d8f4ff', '#a8e0c8'];
  const zh = () => L.lang === 'zh', W = (en, z) => (zh() ? z : en);
  const Y = SW.yard = { W, OFF: 1080, SX0, SX1, SH, floor: 320 };
  Y.X = fx0 => fx0 + Y.OFF;
  const sfx = (n, a) => { try { SW.audio.sfx(n, a); } catch (e) { } };
  const mine = () => !!(G.state && G.state.tale && G.state.tale.ch === 1 && G.scene === 'play' && G.zone && G.zone.id === 'yard');
  MV.scene('yard_stage', function* () { });

  // ---------- the set, drawn by two things that live in the area: one behind everybody, one in front ----------
  function stage(z) {
    if (z._film) return z._film;
    const set = MV.zoneSet('yard'); Y.OFF = set.off; Y.floor = set.floor(1000);
    const S = new MV.Scene('yard_stage'); S.set = set;
    const y = E1.yard(S), st = z._film = { S, y, solid: null, lamp: { k: 0, on: 0 }, shadow: [], zone: z, t: 0 };
    y.crane.on = 1;
    const paint = front => (ctx, cam) => {
      const cx = Math.round(cam.x) - Y.OFF, cy = Math.round(cam.y);
      if (!front) lampLight(ctx, st, cx, cy);
      S.draws.filter(d => (d.z >= 0) === front).sort((a, b) => a.z - b.z).forEach(d => { ctx.save(); d.fn(ctx, cx, cy, st.t, S); ctx.restore(); });
      if (!front) lampWire(ctx, st, cx, cy);
    };
    z.ents.unshift({ tl: true, x: 0, y: 0, film: 1, update() { st.t++; S.t = st.t; cling(z, st); }, draw: paint(false) });
    z.ents.push({ tl: true, x: 0, y: 0, film: 1, front: true, update() { }, draw: paint(true) });
    // the area's own boxes and barrels are not in the film's yard
    z.decor = z.decor.filter(d => { const x = d.x - Y.OFF; return x < 280 || x > 1800; });
    z.hints = z.hints.filter(h => h.x < Y.X(280));
    z.hints.push({ x: Y.X(420), y: 208, w: 230, h: 120, text: W('A / D: move    K: jump\nJ: attack    L: dash    S: guard', 'A / D：移动    K：跳\nJ：攻击    L：冲刺    S：格挡') });
    z.hints.push({ x: Y.X(1030), y: 208, w: 82, h: 120, text: W('The storm in his palms sticks to steel:\nhold D against the doors, W to climb.', '手心里的雷，能吸住钢铁：\n贴着车门按住 D，按 W 往上爬。'), film: 1 });
    doors(z, st, true);
    return st;
  }
  Y.stage = stage;
  // the wall of car doors, standing or a pile
  function doors(z, st, up) {
    st.y.stack.on = up ? 1 : 0; st.y.stack.pile = up ? 0 : 1;
    if (st.solid) { const i = z.solids.indexOf(st.solid); if (i >= 0) z.solids.splice(i, 1); st.solid = null; }
    if (up) { st.solid = { x: Y.X(SX0), y: Y.floor - SH, w: SX1 - SX0, h: SH, film: 1 }; z.solids.push(st.solid); }
    else z.hints = z.hints.filter(h => !h.film);
  }
  Y.doors = up => doors(G.zone, stage(G.zone), up);
  // the storm in his palms bites into the steel: the game's own wall climb, on this wall only
  const nearDoors = () => { const z = G.zone, p = G.player; if (!mine() || !z._film || !z._film.solid || !p) return false; const s = z._film.solid; return p.y > s.y + 2 && (Math.abs(p.x - s.x) < 14 || Math.abs(p.x - s.x - s.w) < 14); };
  const _has = G.has; G.has = function (id) { return (id === 'magnet_grip' && nearDoors()) || _has.apply(this, arguments); };
  let stuck = 0;
  function cling(z, st) {
    const p = G.player; if (!p || !nearDoors()) { stuck = 0; return; }
    if (p.wallT > 0 && !p.onGround) { if (stuck++ % 6 === 0) { const s = st.solid, x = p.x < s.x + s.w / 2 ? s.x : s.x + s.w; fx.spark(x, p.y - 26, '#ffe27a', 4, 1.6); if (stuck % 18 === 1) { fx.ring(x, p.y - 26, '#ffe27a', 2, 10, 8); sfx('zap'); } } } else stuck = 0;
  }

  // ---------- the lamp on its wire over the doors, and the shadows it throws on the cave wall ----------
  const LX = 1172;
  function lampAt(st) { const an = 0.5 * Math.sin(st.t * 0.055) * st.lamp.k; return [LX + Math.sin(an) * 64, Y.floor - 150 + Math.cos(an) * 64]; }
  Y.lampAt = lampAt;
  const dark = {};
  function shadowOf(sheet, anim, fi, flip) {
    const s = art.sheets[sheet]; if (!s) return null; const list = s.anims[anim] || s.anims.idle, f = list[Math.min(list.length - 1, fi | 0)], key = sheet + f + (flip ? 'f' : '');
    if (dark[key] && dark[key].src === art.ver(s)) return dark[key];
    const c = document.createElement('canvas'); c.width = s.fw; c.height = s.fh; const x = c.getContext('2d');
    if (flip) { x.translate(s.fw, 0); x.scale(-1, 1); }
    x.drawImage(art.frame(s, f), (f % s.cols) * s.fw, Math.floor(f / s.cols) * s.fh, s.fw, s.fh, 0, 0, s.fw, s.fh);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05040a'; x.fillRect(0, 0, s.fw, s.fh); c.src = art.ver(s); return (dark[key] = c);
  }
  function lampLight(c, st, cx, cy) {
    const k = st.lamp.k; if (k <= 0) return; const [lx] = lampAt(st), TY = Y.floor - SH;
    art.glow(c, Math.round(lx - cx), Math.round(TY - 60 - cy), 150, '#ffc070', 0.22 * k); art.glow(c, Math.round(lx - cx), Math.round(TY - 70 - cy), 80, '#ffd27a', 0.3 * k); art.glow(c, Math.round(lx - cx), Math.round(TY - 70 - cy), 40, '#fff2c8', 0.16 * k);
    for (const e of st.shadow) {
      if (e.gone || e.dead || e.noShadow || e.hidden) continue; const ps = e.pose(), cv = shadowOf(e.sheet, ps[0], ps[1], e.face < 0); if (!cv) continue;
      const x = e.x - Y.OFF, sx = x + (x - lx) * 0.5, q = 1.25; c.globalAlpha = 0.7 * k; c.drawImage(cv, Math.round(sx - cv.width / 2 * q - cx), Math.round(e.y - 30 - 70 * q - cy), Math.round(cv.width * q), Math.round(cv.height * q)); c.globalAlpha = 1;
    }
  }
  function lampWire(c, st, cx, cy) {
    if (!st.lamp.on) return; const [x, y] = lampAt(st), y0 = Y.floor - 150;
    for (let i = 0; i <= 64; i += 2) art.rect(c, '#2a2a30', Math.round(LX + (x - LX) * i / 64 - cx), Math.round(y0 + (y - y0) * i / 64 - cy), 1, 2);
    art.glow(c, Math.round(x - cx), Math.round(y - cy + 3), 18, '#ffd27a', 0.3); art.rect(c, '#2a2a30', Math.round(x - cx) - 3, Math.round(y - cy) - 1, 7, 3); art.rect(c, '#fff2b0', Math.round(x - cx) - 2, Math.round(y - cy) + 2, 5, 2);
  }

  // something drawn on the floor, under everybody (put in between two updates: the area walks its list backwards)
  const below = []; Y.under = e => { below.push(e); return e; };

  // ---------- putting people in their places ----------
  Y.place = function (x, top) {
    const p = G.player; p.x = Y.X(x); p.y = Y.floor - (top ? SH : 0); p.vx = p.vy = 0; p.safeX = p.x; p.safeY = p.y;
    G.cam.x = SW.clamp(p.x - 240, 0, G.zone.pw - SW.W); G.cam.y = SW.clamp(p.y - 172, 0, Math.max(0, G.zone.ph - SW.H));
  };
  Y.check = function (x) { G.state.checkpoint = { zone: 'yard', x: Y.X(x), y: Y.floor }; G.saveGame(); };
  const inside = () => { const x = G.player.x - Y.OFF; return x > 290 && x < 1700; };
  Y.enter = function (x, face) { stage(G.zone); if (!inside()) Y.place(x); if (face) G.player.face = face; Y.check(x); };

  // ---------- the drum: a brass regulator the size of a loaf of bread ----------
  Y.drum = function (c, x, y) { x = Math.round(x); y = Math.round(y); art.rect(c, '#3a2a0a', x - 4, y - 4, 8, 8); art.rect(c, '#c89a3a', x - 3, y - 3, 6, 6); art.rect(c, '#f2d27a', x - 3, y - 3, 6, 1); art.rect(c, '#8a6a1a', x - 3, y, 6, 1); art.rect(c, '#fff2b0', x - 2, y - 2, 1, 1); };

  // ---------- sort glass ----------
  class Glass {
    constructor(x, y, i) { Object.assign(this, { x, y, i, w: 10, h: 10, t: i * 23, tl: true, front: true }); }
    update(g) { this.t++; const p = g.player; if (p && !p.dead && Math.abs(p.x - this.x) < 13 && this.y > p.y - 40 && this.y < p.y + 6) { this.gone = true; Y.got = (Y.got || 0) + 1; sfx('blip', 700 + Y.got * 90); fx.spark(this.x, this.y - 4, '#d8f4ff', 8, 2); fx.ring(this.x, this.y - 4, '#bfe8ff', 2, 12, 10); } }
    draw(c, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y + Math.sin(this.t * 0.06) * 1.5), col = GLASS[this.i % 4], f = this.i % 3;
      art.glow(c, x, y - 4, 11, '#bfe8ff', 0.16 + 0.05 * Math.sin(this.t * 0.1));
      if (f === 0) { art.rect(c, '#2a4a5a', x - 4, y - 8, 7, 8); art.rect(c, col, x - 3, y - 7, 5, 6); art.rect(c, '#ffffff', x - 2, y - 6, 1, 3); }
      else if (f === 1) { art.rect(c, '#2a4a5a', x - 3, y - 6, 6, 6); art.rect(c, '#2a4a5a', x - 1, y - 9, 3, 3); art.rect(c, col, x - 2, y - 5, 4, 4); art.rect(c, col, x, y - 8, 1, 3); art.rect(c, '#ffffff', x - 1, y - 4, 1, 2); }
      else { for (let k = 0; k < 7; k++) art.rect(c, k % 6 ? col : '#2a4a5a', x - 4 + k, y - 1 - k, 7 - k, 1); art.rect(c, '#ffffff', x - 1, y - 3, 2, 1); }
      if (this.t % 90 < 6) { art.rect(c, '#ffffff', x + 3, y - 9, 1, 3); art.rect(c, '#ffffff', x + 2, y - 8, 3, 1); }
    }
  }
  const PIECES = [[560, 0], [640, 38], [705, 0], [766, 26], [850, 52], [905, 0]];
  T.KINDS.glass = {
    start(z, b) {
      Y.enter(520, 1); Y.got = 0; z._film.y.crane.on = 1;
      z.ents = z.ents.filter(e => !(e instanceof Glass));
      PIECES.forEach(([x, up], i) => z.add(new Glass(Y.X(x), Y.floor - 2 - up, i)));
      const st0 = T.run.st; st0.rats = 0;
      const kid = new SW.NPC('kid', Y.X(604), Y.floor, { tl: true, prompt: 'Talk', name: '' }); kid.talk = () => { T.run.busy = true; T.say([['girl', 'Sparks!'], ['hero', 'Kael.'], ['girl', 'Sparks.']], () => { T.run.busy = false; }); return null; }; z.add(kid); T.run.st.kid = kid;
      const fer = new SW.NPC(SW.data.heroes.ferra.sheet, Y.X(436), Y.floor, { tl: true, prompt: 'Talk' }); fer.talk = () => { T.run.busy = true; T.say([['ferra', 'Go and sort glass.']], () => { T.run.busy = false; }); return null; }; z.add(fer); st0.fer = fer;
      fx.text(G.player.x, G.player.y - 44, W('Sort glass.', '去分玻璃。'), '#a8b4c8');
    },
    tick(z, b) {
      const st = T.run.st;
      if (!st.rats && Y.got >= 2) { st.rats = 1; [830, 930].forEach((x, i) => { const e = z.add(SW.spawnEnemy('rat', Y.X(x), Y.floor)) || z.ents[z.ents.length - 1]; e.tl = true; }); sfx('roar'); G.toast(W('Rats. They eat Ferra\'s wiring.', '老鼠。它们啃费拉的电线。'), '#ffb060'); }
      if (Y.got >= PIECES.length && !z.ents.some(e => e.type === 'rat' && !e.dead && !e.gone)) { G.addXP(20); [st.kid, st.fer].forEach(e => { if (e) e.gone = true; }); T.next(); }
    }
  };
  Y.pieces = PIECES.length;

  // ---------- after the thief: up on the wall of doors ----------
  // Rook as the film leaves him: on top of the doors with the drum under his arm, laughing
  class Thief {
    constructor(x, y) { Object.assign(this, { x, y, t: 0, tl: true, w: 12, h: 30, face: -1 }); }
    update(g) { this.t++; if (this.t % 200 === 60) Y.say(this, W('Can\'t hear you!', '听不见！')); if (this.bub && --this.bub.t <= 0) this.bub = null; }
    draw(c, cam) { const x = this.x - cam.x, y = this.y - cam.y; art.draw(c, SW.data.heroes.rook.sheet, this.t % 200 > 60 && this.t % 200 < 150 ? 'cheer' : 'idle', Math.floor(this.t / 28) % 2, x, y, true); Y.drum(c, x - 6, y - 21); if (this.bub) Y.bubble(c, this, cam); }
  }
  Y.say = (e, s, n) => { e.bub = { s, t: n || 100 }; };
  Y.bubble = function (c, e, cam) {
    const b = e.bub; if (!b) return; const w = SW.textW(b.s) + 8, x = Math.round(SW.clamp(e.x - cam.x - w / 2, 3, SW.W - w - 3)), y = Math.round(Math.max(24, e.y - cam.y - 58)), tx = Math.round(SW.clamp(e.x - cam.x, x + 4, x + w - 4));
    c.globalAlpha = Math.min(1, b.t / 10); art.rect(c, '#05060c', x - 1, y - 1, w + 2, 14); art.rect(c, '#e8f8f4', x, y, w, 12); art.rect(c, '#e8f8f4', tx - 1, y + 12, 3, 2); art.rect(c, '#e8f8f4', tx, y + 14, 1, 1); SW.text(c, b.s, x + 4, y + 2, '#0a3a36', { shadow: false }); c.globalAlpha = 1;
  };
  T.KINDS.doors = {
    start(z, b) {
      Y.enter(1000, 1); z._film.y.crane.on = 0;
      const go = () => { T.run.busy = false; Y.place(1062); G.player.face = 1; Y.check(1062); T.run.st.th = z.add(new Thief(Y.X(1196), Y.floor - SH)) || z.ents[z.ents.length - 1]; };
      if (b.scenes) { T.run.busy = true; SW.film.play(b.scenes, go); } else go();
    },
    tick(z, b) { const p = G.player; if (p.onGround && p.y <= Y.floor - SH + 1 && p.x > Y.X(SX0) - 4 && p.x < Y.X(SX1) + 4) { z.ents.forEach(e => { if (e instanceof Thief) e.gone = true; }); T.next(); } }
  };

  // the yard keeps the film's dress for the whole chapter once Kael is out from under the car door, also after loading
  const _zu = SW.Zone.prototype.update;
  SW.Zone.prototype.update = function (g) {
    if (this === G.zone && this.id === 'yard' && mine() && G.state.tale.beat >= 4 && !this._film) { try { const st = stage(this); if (G.state.tale.beat > 8) doors(this, st, false); if (G.state.tale.beat > 4) st.y.crane.on = 0; } catch (e) { console.error(e); this._film = this._film || { y: {}, S: null }; } }
    if (this === G.zone && below.length) { if (this._film) this.ents.splice(1, 0, ...below); below.length = 0; }
    return _zu.apply(this, arguments);
  };
})();
