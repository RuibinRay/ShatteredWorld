'use strict';
// Shattered Worlds - The Hollow Crown, episode 6: THE THREE-LAYER PACT, as scenes for story mode (chapter 6). The film's
// own scene scripts; Fish Lane and the duel in the Lantern Cell are cut out to be played (js/story/ch06-stage.js,
// boss-sable.js). The words are the film's Chinese; the English is in js/film/ep06-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  // shared with the other episodes
  MV.SKY = ['isolde', 'gale', 'aldric', 'pyra', 'yara', 'kiri', 'kestra', 'sora', 'coda', 'zara', 'maren', 'elixa', 'isa', 'lin', 'vesper'];
  MV.LAND = ['fenn', 'brakk', 'jax', 'tarn', 'brann', 'dune', 'hollis', 'ume', 'kova', 'hart', 'taro', 'tarek', 'oda', 'garo', 'ivo', 'tor'];
  MV.DEEP = ['ferra', 'rook', 'sable', 'nami', 'ashka', 'dyna', 'bando', 'sen', 'moro', 'thorne', 'vex', 'vesna', 'fumi', 'mako'];
  // a crowd of heroes: ids spread from x0 to x1
  MV.crowd = (S, ids, x0, x1, o) => ids.map((id, i) => S.add(id, Object.assign({ x: x0 + (x1 - x0) * (ids.length === 1 ? 0 : i / (ids.length - 1)), face: 1, z: -1 - (i % 2) }, o || {})));

  const P = (x, y) => ({ x, y, scale: 1 });
  // a slow push-in once the line's own camera move has settled (no shot sits still)
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; const z = Math.min(S.cam.z * (k || 1.06), Math.max(S.cam.z, 3.9)); if (z > S.cam.z) S.tween(S.cam, { z }, n || 520, 'lin'); });
  const nextCard = function* (S, text, frames) { yield* S.card([{ text: '下一集', size: 40, col: '#ffd27a', ls: 14, y: 470 }, { text, size: 84, col: '#ffffff', ls: 20, y: 590 }], frames || 300, { dim: 0.5, fin: 30, fout: 40 }); };
  const say = function* (S, who, text, o) { o = Object.assign({}, o || {}); const n = text.length; o.hold = (o.hold || 0) - 4 - Math.round(Math.max(0, n - 8) * 1.5); if (o.gap == null) o.gap = 6; push(S, o.k); yield* S.say(who, text, o); };
  const rgba = (hex, a) => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + Math.max(0, a) + ')';
  const soft = (c, x, y, r, hex, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(0.5, rgba(hex, a * 0.45)); gr.addColorStop(1, rgba(hex, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // Deepline is dark: lift the set a little and pool lamp light where people stand
  const lift = (S, a, lamps, gy, col) => S.addDraw((c, cx, cy) => { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(64,104,140,' + a + ')'; c.fillRect(0, 0, 480, 270); (lamps || []).forEach(x => { soft(c, x - cx, gy - 34 - cy, 96, col || '#9fd0ff', 0.26); soft(c, x - cx, gy - 4 - cy, 60, '#d8ecff', 0.12); }); c.globalCompositeOperation = 'source-over'; }, -59);
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };
  const rise = function* (S, a, then) { S.pose(a, 'kneelup'); yield 20; S.pose(a, 'rise', 0); yield 11; S.pose(a, 'rise', 1); yield 11; S.pose(a, then || 'idle'); };
  // hits never wash the whole frame
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.42) fx.flashT = fx.flashMax * 0.42; };
  const scene = (id, fn) => MV.scene(id, function* (S) { const f0 = S.flash; S.flash = function (col, frames) { f0.call(this, col, frames); this.flashA = Math.min(this.flashA, 0.34); }; S.impact = function () { }; S.fork(function* () { for (; ;) { capFx(); yield 1; } });
    // a close-up is a close-up: the film's own 'close' (2.7x) still holds three people at this spacing
    const sh0 = S.shot; S.shot = function (a, shot, frames, dx, ease) { if (shot === 'close') shot = 4.0; else if (shot === 'xclose') shot = 4.8; const who = this.who(a); if (who && (who.id === 'aldric' || who.id === 'brann' || who.id === 'brakk') && typeof shot === 'number') shot = Math.min(shot, 3.8); const r = sh0.call(this, a, shot, frames, dx, ease);
      // tall heroes: lift a cut-in close-up so the head stays in frame (head near the top fifth)
      if (who && typeof shot === 'number' && shot >= 3.4 && frames === 0) { const sh = art.sheets[who.sheet], HY = { kneel: 35, kneeldown: 27, kneelup: 37, sit: 31, bow: 34, headdown: 44, stagger: 44, hurt: 44 }; if (sh) { const H = (HY[who.pose] || 46) * (sh.fh / 72) * (who.scale || 1), vh = 270 / this.cam.z, y = who.y - H + 0.32 * vh; if (y < this.cam.y) this.cam.y = y; } }
      return r; };
    yield* fn(S); });
  // something carried in the hands: a crate (Brann) or a dented water jug
  const hold = (S, a, st, kind) => S.addDraw((c, cx, cy) => {
    if (!st.on || a.hidden) return; const x = Math.round(a.x + a.face * (kind === 'crate' ? 5 : 8) - cx), y = Math.round(a.y - cy);
    if (kind === 'crate') { c.fillStyle = '#1c1420'; c.fillRect(x - 9, y - 35, 18, 15); c.fillStyle = '#8a6440'; c.fillRect(x - 8, y - 34, 16, 13); c.fillStyle = '#a87c50'; c.fillRect(x - 8, y - 34, 16, 2); c.fillStyle = '#5a3a22'; c.fillRect(x - 8, y - 28, 16, 1); c.fillRect(x - 1, y - 33, 2, 12); }
    else jugAt(c, x, y - 11, st.full);
  }, 4);
  // a dented water jug standing with its base at (x, y)
  const jugAt = (c, x, y, full) => { c.fillStyle = '#141820'; c.fillRect(x - 4, y - 10, 8, 10); c.fillStyle = '#6f8494'; c.fillRect(x - 3, y - 9, 6, 8); c.fillStyle = '#9fb6c4'; c.fillRect(x - 3, y - 9, 2, 7); c.fillStyle = '#3a4a56'; c.fillRect(x - 2, y - 12, 4, 2); if (full) { c.fillStyle = '#7fd4ff'; c.fillRect(x - 2, y - 9, 4, 1); } };
  // Sable's thunder: violet sparks off her blades (Kael's is gold)
  const VIO = '#c08aff', GOLD = '#ffe27a';
  // hard-pixel drawing helpers (the Skylift cable and Sora's kite, as episode 5 drew them)
  const R = (c, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function LN(c, col, x0, y0, x1, y1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); c.fillStyle = col; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
  function cableDraw(c, X, y0, y1, off, w) { w = w || 12; X = Math.round(X); y0 = Math.max(-4, Math.round(y0)); y1 = Math.min(280, Math.round(y1)); if (y1 <= y0) return;
    R(c, '#08060c', X - (w >> 1) - 1, y0, w + 2, y1 - y0); R(c, '#1e1826', X - (w >> 1), y0, w, y1 - y0);
    for (let y = y0; y < y1; y++) { const k = (((y + Math.round(off)) % 10) + 10) % 10; R(c, '#3a3248', X - (w >> 1) + Math.round(k * (w - 2) / 10), y, 2, 1); R(c, '#2c2638', X + (w >> 1) - 2 - Math.round(((k + 5) % 10) * (w - 2) / 10), y, 2, 1); }
    R(c, '#5e5478', X - (w >> 1), y0, 1, y1 - y0); R(c, '#100c16', X + (w >> 1) - 1, y0, 1, y1 - y0); }
  function kiteDraw(c, x, y, t, o) { o = o || {}; x = Math.round(x); y = Math.round(y); const H = 16, W = 13;
    if (o.bar) { const by = y + o.bar; LN(c, '#d8d0c0', x - W + 2, y, x - 12, by); LN(c, '#d8d0c0', x + W - 2, y, x + 12, by); LN(c, '#d8d0c0', x, y + H - 2, x, by); R(c, '#3a2a1a', x - 15, by, 30, 2); R(c, '#8a6a3a', x - 15, by, 30, 1); }
    for (let dy = -H; dy <= H; dy++) { const w = Math.round(W * (1 - Math.abs(dy) / (H + 1))); if (w <= 0) continue; R(c, '#1a2030', x - w - 1, y + dy, w * 2 + 3, 1); R(c, dy < 0 ? '#f4f2ea' : '#e4e2da', x - w, y + dy, w, 1); R(c, dy < 0 ? '#5a9ae8' : '#3a76c8', x + 1, y + dy, w, 1); }
    R(c, '#1a2030', x, y - H, 1, H * 2); R(c, '#1a2030', x - W + 1, y, W * 2 - 1, 1); R(c, '#e84a5a', x - 2, y - 2, 5, 5); R(c, '#ffffff', x - 1, y - 1, 1, 1);
    for (let i = 1; i <= 7; i++) { const tx = x - Math.round(i * 2.6) + Math.round(Math.sin(t * 0.25 + i) * 2), ty = y + H + i * 3; R(c, i % 2 ? '#5a9ae8' : '#f4f2ea', tx - 1, ty, 3, 2); } }
  // Zara's seat token: a gold disc stamped with a top hat and a broken chain, in whoever holds it (st.who)
  const token = (S, st) => S.addDraw((c, cx, cy, t) => { const a = st.who; if (!a || a.hidden) return; const x = Math.round(a.x + a.face * (st.dx || 8) - cx), y = Math.round(a.y - (st.dy || 23) - cy);
    art.glow(c, x, y, 7, '#ffd870', 0.35 + 0.1 * Math.sin(t * 0.1)); R(c, '#3a2a08', x - 3, y - 2, 7, 5); R(c, '#3a2a08', x - 2, y - 3, 5, 7); R(c, '#e8b84a', x - 2, y - 2, 5, 5); R(c, '#fff0b0', x - 2, y - 2, 2, 1); R(c, '#3a2a08', x - 1, y - 1, 3, 1); R(c, '#3a2a08', x, y - 2, 1, 1); R(c, '#8a6418', x - 1, y + 1, 1, 1); R(c, '#8a6418', x + 1, y + 1, 1, 1); }, 5);

  // ================================================================== cold open: the foot of the Skylift, at dusk
  // Sora's kite sets the three down by the fence; at the Sky's freight gate a man from the north brings the wicks they ordered
  const CBX = 1271;
  const liftFoot = (S, g) => {
    S.addDraw((c, cx, cy, t) => { const X = CBX - cx; cableDraw(c, X, -10, g - cy - 2, -t * 0.6, 14); art.glow(c, X, g - cy - 4, 26, '#ffb060', 0.22);
      R(c, '#140c08', X - 22, g - cy - 2, 44, 3); R(c, '#3a2a1a', X - 26, g - cy - 4, 52, 2); R(c, '#6a4a2a', X - 26, g - cy - 4, 52, 1); }, -3);
    // the fence, wire between posts, the freight gate and its booth
    S.addDraw((c, cx, cy) => {
      for (let x = 1296; x <= 1436; x += 20) { if (x > 1384 && x < 1420) continue; const X = x - cx, Y = g - cy; R(c, '#2a2420', X, Y - 26, 2, 26); R(c, '#6a5e50', X, Y - 26, 1, 26); }
      for (const h of [8, 15, 22]) { for (let x = 1296; x < 1436; x++) { if (x > 1384 && x < 1420) continue; if ((x + h) % 3) R(c, '#8a8478', x - cx, g - cy - h + Math.round(Math.sin(x * 0.3) * 0.6), 1, 1); } }
      const B = 1444 - cx, Y = g - cy; R(c, '#1a1410', B - 1, Y - 37, 28, 37); R(c, '#e8e2d0', B, Y - 36, 26, 36); R(c, '#c8962a', B, Y - 36, 26, 3); R(c, '#2a3044', B + 4, Y - 28, 18, 9); R(c, '#ffe9a8', B + 5, Y - 27, 16, 7); R(c, '#9a8a6a', B - 2, Y - 14, 30, 2);
      R(c, '#c8962a', B + 9, Y - 34, 8, 1); art.glow(c, B + 13, Y - 23, 22, '#ffd98a', 0.25); }, -2);
  };
  scene('e6_a_gate', function* (S) {
    S.open('dunes', { fade: 40 }); S.bounds(1000, 1600); S.music('sky'); const g = S.gy(1300), F = { y: g, flat: true }; S.tint('#6a2a4a', 0.2, 1);
    liftFoot(S, g);
    S.props([['crate', 1010, { n: 2, col: 'cream', z: -1.5 }], ['barrel', 1030, { col: 'rust', z: -1.4 }], ['rock', 1062, { w: 18, h: 8, z: 1 }], ['rubble', 1560, { w: 26, z: 1 }], ['sign', 1520, { text: '货门', col: '#e8e2d0', tc: '#8a6418', h: 44, z: -2 }],
      ['flag', 1548, { col: 'gold', sym: 'sky', h: 60, z: -2.6 }], ['lantern', 1430, { col: 'gold', h: 40, z: -1.2 }], ['crate', 1584, { n: 1, col: 'cream', z: -1.2, mark: '箱' }]]);
    const down = S.prop('crate', 1384, { n: 1, z: 0.5, v: 7 }); down.hidden = true;
    const g1 = S.add('sg1', Object.assign({ sheet: 'elitegd', x: 1410, face: -1, pose: 'guard' }, F)), g2 = S.add('sg2', Object.assign({ sheet: 'guard', x: 1492, face: -1, pose: 'idle', z: -0.5 }, F));
    const brann = S.add('brann', Object.assign({ x: 1352, face: 1, z: 0.3 }, F)), box = { on: 1 }; hold(S, brann, box, 'crate');
    // the kite: Sora and Kael hang under the crossbar, Rook sits on it, Fenn on Rook
    const BAR = 26, kp = { x: 1200, y: g - 330, on: 1 };
    S.addDraw((c, cx, cy, t) => { if (kp.on) kiteDraw(c, kp.x - cx + Math.sin(t * 0.2) * 2, kp.y - cy, t, { bar: BAR }); }, -0.5);
    const sora = S.add('sora', { x: kp.x - 10, y: kp.y + BAR + 42, face: 1, pose: 'hoverarm', fly: true }), kael = S.add('kael', { x: kp.x + 12, y: kp.y + BAR + 42, face: 1, pose: 'hoverarm', fly: true });
    const rook = S.add('rook', { x: kp.x + 2, y: kp.y + BAR, face: 1, pose: 'sit', fly: true }), fenn = S.add('fenn', { x: kp.x - 4, y: kp.y + BAR - 22, face: 1, pose: 'kneel', fly: true });
    const on = new Set([sora, kael, rook, fenn]), off0 = new Map([[sora, [-10, BAR + 42]], [kael, [12, BAR + 42]], [rook, [2, BAR]], [fenn, [-4, BAR - 22]]]);
    S.fork(function* () { while (kp.on) { on.forEach(a => { const o = off0.get(a); a.x = kp.x + o[0]; a.y = kp.y + o[1]; }); yield 1; } });
    const land = (a, x) => { on.delete(a); S.jumpTo(a, x, g, 12, 26); S.fork(function* () { yield 27; a.fly = false; a.flat = true; }); };
    // down the cable in the last light, and the three let go
    S.camSet(1230, g - 190, 1.5); S.camTo(1214, g - 76, 1.75, 200, 'io'); S.place('地表 · 天梯脚下', '黄昏', 150);
    S.tween(kp, { y: g - 112 }, 170, 'io'); yield 166;
    land(kael, 1214); yield 8; land(rook, 1182); yield 6; land(fenn, 1156); yield 30; S.sfx('land');
    // she is gone back up the draught before he can thank her, laughing
    S.pose(sora, 'cheer'); S.tween(kp, { y: g - 420, x: 1236 }, 150, 'in'); S.sfx('dash');
    kael.face = 1; S.frame([kael, rook, fenn], { frames: 20, zmax: 2.3 }); yield 26;
    yield* say(S, kael, '喂！谢——', { pose: 'lookup', keep: true, shot: false, hold: -14 });
    S.camTo(S.cam.x + 6, S.cam.y - 30, S.cam.z, 80, 'io'); yield 70; kp.on = 0; sora.hidden = true; S.pose(kael, 'idle');
    S.frame([kael, fenn], { frames: 20, zmax: 2.4 }); yield 10;
    yield* say(S, fenn, '等等。', { pose: 'point', to: kael, shot: false, cps: 8 });
    // the freight gate: a man from the north with a crate on his shoulder
    S.frame([brann, g1], { frames: 50, zmax: 2.3 }); yield 50; S.pose(g1, 'point'); S.sfx('swing');
    yield* say(S, g1, '站住。地表的货，走货梯。', { name: '货门守卫', pose: 'point', to: brann, shot: false, after: 'guard' });
    yield* say(S, brann, '货梯断了三天。这箱灯芯，是你们自己订的。', { to: g1 });
    S.shot(g1, 'close', 0, -6);
    yield* say(S, g1, '那就放下。会有人来收。人，回你的灰里去。', { name: '货门守卫', shot: false, pose: 'point', after: 'guard' });
    S.fork(function* () { yield 20; S.pose(g2, 'cheer'); yield 50; S.pose(g2, 'idle'); });
    // he sets it down where the baton pointed, square and neat
    S.frame([brann, g1], { frames: 0, zmax: 2.4 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin'); yield 16;
    S.pose(brann, 'kneel'); yield 14; box.on = 0; down.hidden = false; S.sfx('land'); fx.dust(down.x, g, 2, 1); yield 30;
    S.pose(brann, 'kneelup'); yield 14; S.pose(brann, 'idle');
    S.shot(brann, 'close', 0, 6); S.pose(brann, 'headdown'); yield 30; S.pose(brann, 'idle');
    yield* say(S, brann, '灯芯是灰里做的。点的时候，别嫌呛。', { shot: false, k: 1.05 });
    // he walks away along the fence; passing the boy, one nod, the way he nodded across the fire in the snow
    brann.face = -1; S.go(brann, 1272, 0.8, 'walk', 'idle'); S.frame([kael, P(1350, g)], { frames: 60, zmax: 2.2 }); yield* arrive(brann);
    S.cut([kael, brann], { zmax: 2.8 }); yield 10; S.pose(brann, 'headdown'); yield 22; S.pose(brann, 'idle'); S.emote(kael, '...', 30); yield 30;
    // Kael starts for the gate; the big hand comes down on his shoulder
    yield* MV.ep6.gate(S, kael);   // (played: he starts for the gate)
    kael.face = 1; S.go(kael, 1240, 0.9, 'walk'); yield 18; S.pose(brann, 'reach'); S.sfx('block'); kael.mv = (kael.mv || 0) + 1; S.pose(kael, 'stagger'); kael.x = Math.min(kael.x, 1234); yield 16; S.pose(kael, 'idle');
    S.shot(brann, 'close', 0, -4);
    yield* say(S, brann, '不。', { shot: false, pose: 'reach', keep: true, cps: 6 });
    S.cut([kael, brann], { zmax: 3.0 });
    yield* say(S, kael, '他没给你钱。', { shot: false, pose: 'point', to: brann });
    yield* say(S, brann, '没给。', { shot: false, pose: 'reach', keep: true, cps: 8 });
    yield* say(S, kael, '那你就这么——', { shot: false, pose: 'talk2', hold: -14 });
    S.shot(brann, 'close', 0, -4); S.pose(brann, 'idle');
    yield* say(S, brann, '走。', { shot: false, cps: 6, hold: 6 });
    // and they walk with him
    S.frame([fenn, rook, kael, brann], { frames: 0, zmax: 1.9 }); [fenn, rook, kael].forEach(a => { a.face = -1; });
    S.go(brann, 980, 0.8, 'walk'); S.fork(function* () { yield 24; S.go(fenn, 950, 0.8, 'walk'); yield 10; S.go(kael, 960, 0.8, 'walk'); yield 12; S.go(rook, 970, 0.8, 'walk'); });
    S.camTo(S.cam.x - 60, S.cam.y, S.cam.z * 0.96, 130, 'lin'); yield 96;
    yield* S.close(22);
    yield* S.title(6, '三层之约', 'EPISODE 6 · THE PACT OF THREE LAYERS');
  });

  // ---- the head of Fumi's boiler lift: Hollis charges a jug for the way home, and writes Brann's wicks down
  const surface = () => MV.paintSet({ id: 'dunes_stage', layers: [{ src: '/assets/source/surface.png' }], ground: 222 });
  scene('e6_a_toll', function* (S) {
    S.open(surface(), { fade: 18 }); S.music('lore'); const g = S.set.ground, F = { y: g, flat: true }; S.tint('#0a1030', 0.55, 1);
    // the lift head: girders, a chain to nowhere, a platform level with the sand
    S.addDraw((c, cx, cy, t) => {
      const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      c.fillStyle = '#1a1418'; c.fillRect(X(394), Y(g - 78), 4, 78); c.fillRect(X(466), Y(g - 78), 4, 78); c.fillRect(X(390), Y(g - 80), 84, 4);
      c.fillStyle = '#6a5440'; c.fillRect(X(395), Y(g - 77), 2, 76); c.fillRect(X(467), Y(g - 77), 2, 76); c.fillRect(X(391), Y(g - 79), 82, 2);
      c.fillStyle = '#2a2224'; c.fillRect(X(431), Y(g - 200), 2, 120);
    }, -1.5);
    // the cage on its chains (cg.y = its floor) and, in front, the ring of old brick round the hole it sinks into
    const cg = { y: g };
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), y = Math.round(cg.y - cy);
      R(c, '#2a2224', X(430), Math.round(g - 80 - cy), 1, y - 46 - Math.round(g - 80 - cy)); R(c, '#2a2224', X(433), Math.round(g - 80 - cy), 1, y - 46 - Math.round(g - 80 - cy));
      R(c, '#3a2c24', X(402), y - 47, 60, 3); R(c, '#8a6a4a', X(402), y - 47, 60, 1);
      for (let x = 402; x <= 460; x += 7) R(c, '#5a4636', X(x), y - 44, 1, 44); R(c, '#3a2c24', X(402), y - 1, 60, 3); }, 1.2);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = Math.round(g - cy);
      R(c, '#0a0806', X(398), Y + 1, 68, 70); for (let i = 0; i < 8; i++) { const yy = ((i * 23 - t * 0.5) % 60 + 60) % 60; c.globalAlpha = 0.25; R(c, '#e8e4dc', X(402 + (i * 17) % 60), Y + 60 - yy, 6, 2); c.globalAlpha = 1; }
      R(c, '#4a2a20', X(392), Y - 3, 80, 5); for (let x = 392; x < 472; x += 8) R(c, '#7a4a34', X(x), Y - 3, 7, 2); R(c, '#2a1810', X(392), Y + 1, 80, 1); }, 2);
    S.props([
      ['rock', 40, { w: 30, h: 14, z: -2 }], ['scrap', 96, { w: 40, h: 18, z: -2 }], ['barrel', 150, { col: 'rust', z: -1 }], ['crate', 172, { n: 2, z: -1 }],
      ['stall', 262, { w: 62, col: 'gold', col2: 'cream', goods: 'pots', text: '过路', z: -1 }], ['lantern', 230, { col: 'gold', h: 44, z: -1.3 }], ['vent', 486, { w: 14, z: -1.4 }],
      ['sign', 500, { text: '下行深线', col: '#3a2a1a', tc: '#ffd98a', h: 54, z: -1.2 }], ['cable', 300, { w: 140, h: 96, h2: 120, n: 1, z: -2 }],
      ['crate', 18, { n: 1, z: 1 }], ['rubble', 120, { w: 26, z: 1 }]
    ]);
    // lamp light on the table, the ledger open on it
    S.addDraw((c, cx, cy) => { c.globalCompositeOperation = 'lighter'; soft(c, 250 - cx, g - 40 - cy, 90, '#ffc070', 0.32); c.globalCompositeOperation = 'source-over';
      const x = Math.round(262 - cx), y = Math.round(g - 23 - cy); R(c, '#1a1410', x - 9, y - 1, 19, 4); R(c, '#e8dcc0', x - 8, y - 1, 8, 2); R(c, '#2a2420', x + 1, y - 1, 8, 2); R(c, '#8a7a60', x - 7, y, 6, 1); R(c, '#4a3a28', x, y - 1, 1, 3); }, -0.8);
    const hollis = S.add('hollis', Object.assign({ x: 300, face: 1, pose: 'think' }, F));
    const paid = { n: 2 }, hj = { on: 0 }; hold(S, hollis, hj, 'jug');
    S.addDraw((c, cx, cy) => { for (let i = 0; i < paid.n; i++) jugAt(c, Math.round(286 - i * 10 - cx), Math.round(g - 14 - cy), i < 2); }, -0.9);
    // Fumi, a jug in each hand
    const fumi = S.add('fumi', Object.assign({ x: 376, face: -1 }, F)), j1 = { on: 1 }, j2 = { on: 1 }; hold(S, fumi, j1, 'jug');
    S.addDraw((c, cx, cy) => { if (j2.on && !fumi.hidden && fumi.alpha > 0.5) jugAt(c, Math.round(fumi.x - fumi.face * 6 - cx), Math.round(fumi.y - 11 - cy), 1); }, 4);
    const brann = S.add('brann', Object.assign({ x: -24, face: 1 }, F)), kael = S.add('kael', Object.assign({ x: -56, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: -84, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: -108, face: 1 }, F));
    const strap = { on: 0 }; S.addDraw((c, cx, cy) => { if (!strap.on) return; const x = Math.round(240 - cx), y = Math.round(g - 22 - cy); R(c, '#3a2410', x - 6, y, 12, 2); R(c, '#7a5230', x - 6, y, 12, 1); R(c, '#c8a060', x + 4, y, 2, 2); }, -0.7);
    S.camSet(330, g - 70, 1.3); S.camTo(340, g - 50, 1.8, 200, 'io'); S.place('锅炉升降口', '地表 · 夜里', 150); yield 50;
    S.frame([hollis, fumi], { frames: 40, zmax: 2.5 }); yield 30;
    yield* say(S, hollis, '从深线上来，走村里的地。一人一壶水，你知道的。', { pose: 'point', to: fumi, shot: false });
    yield* say(S, fumi, '上个月还是半壶。', { to: hollis });
    // the four come in out of the dark while he answers
    S.go(brann, 206, 0.8, 'walk', 'idle'); S.go(kael, 172, 0.8, 'walk', 'idle'); S.go(rook, 144, 0.8, 'walk', 'idle'); S.go(fenn, 118, 0.8, 'walk', 'idle');
    S.shot(hollis, 'close', 0, 4); S.pose(hollis, 'think'); yield 20;
    yield* say(S, hollis, '上个月，你爹旱年欠的三壶还没上账。现在上了。你看，他的手印。', { shot: false, pose: 'think', keep: true, k: 1.05 });
    // Fumi pays: Hollis stands one jug on the counter with the others
    S.frame([hollis, fumi, P(262, g)], { frames: 0, zmax: 2.4 }); S.pose(fumi, 'offer'); yield 22; S.pose(hollis, 'reach'); yield 8; j1.on = 0; hj.on = 1; S.pose(fumi, 'headdown'); S.pose(hollis, 'idle'); yield 14;
    hollis.face = -1; S.pose(hollis, 'offer'); yield 12; hj.on = 0; paid.n = 3; S.sfx('land'); yield 18; S.pose(hollis, 'idle'); hollis.face = 1; yield 6;
    // Kael is across the ground before Rook can grab his scarf
    yield* arrive(kael); S.pose(rook, 'reach'); S.emote(rook, '!', 30); S.go(kael, 338, 1.8, 'run', 'idle'); S.frame([hollis, P(338, g), fumi], { frames: 30, zmax: 2.5 }); yield* arrive(kael); kael.face = -1; S.pose(rook, 'idle');
    yield* say(S, kael, '你收他的水，让人走回家？', { pose: 'point', to: hollis, shot: false });
    S.shot(hollis, 'close', 0, 4);
    yield* say(S, hollis, '凯尔。从天上回来了。还算完整。', { shot: false });
    S.frame([hollis, kael], { frames: 0, zmax: 2.8 });
    yield* say(S, kael, '他给火里那个女人送水。我亲眼看见的。他就两壶，你拿走一壶。', { pose: 'angry', shot: false, to: hollis });
    // Brann puts the empty crate strap down on the table by the ledger
    S.go(brann, 212, 0.8, 'walk', 'idle'); S.frame([brann, hollis], { frames: 40, zmax: 2.5 }); yield* arrive(brann); brann.face = 1; S.pose(brann, 'offer'); yield 14; strap.on = 1; S.sfx('land'); S.pose(brann, 'idle');
    yield* say(S, brann, '天上也拿了我的灯芯。', { shot: false, to: hollis });
    hollis.face = -1; S.cut([brann, hollis], { zmax: 2.8 });
    yield* say(S, hollis, '给钱了？', { shot: false });
    yield* say(S, brann, '没有。', { shot: false, cps: 8 });
    // a page near the front, so full it is nearly black: one more line at the bottom
    S.shot(hollis, 'close', 0, -6); S.pose(hollis, 'reach'); S.sfx('swing'); yield 30; S.pose(hollis, 'think');
    yield* say(S, hollis, '……记上。', { shot: false, pose: 'think', keep: true, hold: 10 });
    hollis.face = 1; S.shot(kael, 4.2, 0, -8); S.emote(kael, 'anger', 40);
    yield* say(S, kael, '就这样？记上？', { pose: 'talk2', shot: false });
    S.frame([hollis, kael], { frames: 0, zmax: 2.8 });
    yield* say(S, hollis, '账本就是干这个的。你上去了。我让你去看看，你在跟什么打。看见了吗？', { to: kael, pose: 'think' });
    yield* say(S, kael, '看见了。', { to: hollis });
    yield* say(S, hollis, '然后？', { to: kael, cps: 8 });
    // what he sees: Fumi with one jug, Brann with an empty strap, the ledger
    S.shot(fumi, 2.8, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 50, 'lin'); yield 46; S.shot(brann, 2.8, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 50, 'lin'); yield 46;
    S.shot(kael, 'close', 0, -6);
    yield* say(S, kael, '……我现在，就在看其中一块。', { shot: false, hold: 8 });
    S.shot(hollis, 'close', 0, 6);
    yield* say(S, hollis, '那你学得比多数人快。多数人从不低头，看看自己坐的这张桌子。', { shot: false });
    yield* say(S, hollis, '壶留下，凯尔。欠的就是欠的。这儿每样东西，都欠着谁。', { shot: false, pose: 'think' });
    S.frame([hollis, kael], { frames: 0, zmax: 2.9 });
    yield* say(S, kael, '那芙美这壶，欠谁的？记在谁的账上？', { pose: 'point', shot: false, to: hollis });
    S.shot(hollis, 'close', 0, 6); S.pose(hollis, 'headdown'); yield 34; S.pose(hollis, 'idle');
    yield* say(S, hollis, '……芙美自己的吧。我想。', { shot: false, hold: 10 });
    // Fumi steps into the cage; the three get in after him; it goes down into the steam with a long shriek of iron
    fumi.face = 1; S.go(fumi, 450, 0.8, 'walk', 'idle'); S.frame([kael, P(440, g)], { frames: 40, zmax: 2.4 }); yield* arrive(fumi); fumi.face = -1;
    kael.face = 1; S.go(kael, 430, 0.9, 'walk', 'idle'); yield 20; S.go(rook, 414, 1.6, 'run', 'idle'); S.go(fenn, 404, 1.4, 'run', 'idle'); yield* arrive(kael); yield* arrive(rook); yield* arrive(fenn); kael.face = rook.face = fenn.face = -1;
    S.frame([kael, brann], { frames: 0, zmax: 2.4 });
    yield* say(S, kael, '布兰，你不下来？', { shot: false, to: brann });
    yield* say(S, brann, '往北。灯芯还得有人做。', { shot: false, pose: 'headdown', to: kael });
    S.pose(fumi, 'reach'); S.sfx('gate'); S.shake(2, 20); yield 16; S.pose(fumi, 'idle');
    const riders = [fumi, kael, rook, fenn]; S.tween(cg, { y: g + 64 }, 200, 'in'); S.fork(function* () { while (cg.y < g + 63) { riders.forEach(a => { a.y = cg.y; }); yield 1; } });
    // the last of the Surface: two old men and a closed book, the stars coming out over the dunes
    S.frame([kael, fumi], { frames: 0, zmax: 2.8 }); S.camTo(S.cam.x, S.cam.y + 12, S.cam.z, 70, 'in'); yield 56;
    S.frame([brann, hollis, P(330, g)], { frames: 0, zmax: 2.3 }); S.camTo(S.cam.x - 10, S.cam.y - 8, S.cam.z * 0.95, 90, 'lin'); hollis.face = -1; yield 64;
    yield* S.close(30);
  });

  // ---- the Crusher Yard: Ferra's fire is still burning
  scene('e6_a_fire', function* (S) {
    S.open('yard', { fade: 26 }); S.bounds(300, 920); S.music('home'); const g = S.gy(600), F = { y: g, flat: true }; S.tint('#0a1030', 0.3, 1);
    S.props([['cable', 330, { w: 520, h: 118, h2: 104, n: 2, sway: 1, z: -5 }], ['scrap', 340, { w: 60, h: 30, z: -2 }], ['car', 430, { col: 'rust', z: -2.2 }], ['scrap', 480, { w: 44, h: 22, z: -2, v: 3 }],
      ['sign', 560, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 58, z: -3 }], ['barrel', 700, { col: 'rust', fire: true, z: -1 }], ['crate', 740, { n: 2, z: -1 }],
      ['scrap', 880, { w: 50, h: 26, z: -2, v: 5 }], ['rubble', 380, { w: 22, z: 1 }], ['crate', 800, { n: 1, z: 1, mark: 'X' }]]);
    S.addDraw((c, cx, cy, t) => { const fl = 0.9 + 0.1 * Math.sin(t * 0.21) * Math.sin(t * 0.07); c.globalCompositeOperation = 'lighter'; soft(c, 700 - cx, g - 30 - cy, 110, '#ff9a48', 0.3 * fl); c.globalCompositeOperation = 'source-over'; }, 0.9);
    const ferra = S.add('ferra', Object.assign({ x: 660, face: -1, pose: 'sit' }, F)); S.prop('rock', 663, { w: 15, h: 6, z: -0.3, v: 5 });
    // the saw blade across her knees, a spark when she draws the file
    const saw = { on: 1 }; S.addDraw((c, cx, cy, t) => { if (!saw.on) return; const x = Math.round(ferra.x + ferra.face * 7 - cx), y = Math.round(g - 13 - cy); R(c, '#2a2a30', x - 5, y - 2, 11, 5); R(c, '#9aa0aa', x - 4, y - 1, 9, 3); R(c, '#dde2ea', x - 4, y - 1, 9, 1); for (let k = -4; k <= 4; k += 2) R(c, '#5a5e66', x + k, y - 3, 1, 1); }, 4);
    const file = S.fork(function* () { for (let i = 0; ; i++) { yield 34 + (i % 3) * 9; fx.spark(ferra.x + ferra.face * 7, g - 15, '#ffd08a', 3, 1.2); S.sfx('block'); } });
    const kael = S.add('kael', Object.assign({ x: 330, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 304, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 280, face: 1 }, F));
    S.camSet(640, g - 60, 1.6); S.camTo(620, g - 40, 2.1, 160, 'io'); S.place('粉碎场', '半夜', 120);
    S.go(kael, 600, 1.0, 'walk', 'idle'); S.go(rook, 566, 1.0, 'walk', 'idle'); S.go(fenn, 538, 1.0, 'walk', 'idle'); yield 120;
    S.frame([kael, ferra], { frames: 60, zmax: 2.6 }); yield* arrive(kael); kael.face = 1;
    yield* say(S, ferra, '你们上了天梯。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, kael, '嗯。', { shot: false, cps: 8 });
    yield* say(S, ferra, '坐风筝上去的。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, kael, '嗯。', { shot: false, cps: 8 });
    S.shot(ferra, 'close', 0, -4);
    yield* say(S, ferra, '然后从窗户掉了下来。', { shot: false, pose: 'sit', keep: true });
    S.shot(kael, 'close', 0, 4);
    yield* say(S, kael, '……你怎么知道？', { shot: false, pose: 'shock' });
    S.frame([rook, kael, ferra], { frames: 0, zmax: 2.5 });
    yield* say(S, ferra, '整个深线都知道。', { shot: false, pose: 'sit', keep: true });
    // she puts the blade down, reaches up with the blue gauntlet and takes the burned end of his scarf; then lets it go
    S.kill(file); saw.on = 0; S.go(kael, 625, 0.6, 'walk', 'idle'); yield* arrive(kael); kael.face = 1;
    S.cut([kael, ferra], { zmax: 3.2 }); S.pose(ferra, 'reach'); yield 50; S.pose(ferra, 'sit'); yield 16;
    yield* say(S, kael, '我在上面弄到一个座位。大比的。', { shot: false, pose: 'talk' });
    S.shot(ferra, 'close', 0, -4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 80, 'lin'); yield 50;
    yield* say(S, ferra, '坐下。别等摔倒了再坐。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, ferra, '水，明早才有。', { shot: false, pose: 'sit', keep: true, hold: 6 });
    // the wolf guy does not sit: he goes back up to where the sky is
    S.shot(fenn, 3.4, 0, 0); S.pose(fenn, 'cross');
    yield* say(S, fenn, '我回地表。狼不下井。', { shot: false, pose: 'cross', keep: true });
    S.frame([fenn, rook, kael, ferra], { frames: 0, zmax: 2.2 }); S.pose(kael, 'sit'); yield 10; S.pose(rook, 'sit'); fenn.face = -1; S.go(fenn, 300, 0.9, 'walk'); S.tween(fenn, { alpha: 0 }, 110, 'lin');
    S.camTo(S.cam.x + 20, S.cam.y, S.cam.z * 1.05, 140, 'lin'); yield 100;
    yield* S.close(30);
  });

  // ================================================================== Deepline: the water queue
  // the station, shared by the queue and the return from the memory
  const TAP = 512;
  const station = (S, g, st) => {
    S.props([
      ['scrap', 300, { w: 50, h: 24, z: -2 }], ['crate', 350, { n: 2, z: -1 }], ['barrel', 372, { col: 'rust', z: -1 }],
      ['sign', 400, { text: '深线水站', neon: true, tc: '#7ff0ff', col: '#1e2a3a', h: 82, z: -2 }], ['barrel', TAP + 1, { col: 'blue', z: -0.8 }],
      ['puddle', TAP + 6, { w: 34, z: -0.6 }], ['sign', 474, { text: '今日半壶', col: '#2a2a36', tc: '#ffd98a', h: 44, z: -1.4 }],
      ['lights', 330, { w: 330, h: 92, h2: 84, sag: 16, z: -2.5 }], ['cable', 560, { w: 260, h: 110, h2: 96, n: 2, z: -2.6 }],
      ['hanglight', TAP, { top: 160, h: 76, z: -1 }], ['vent', 640, { z: -1.5 }], ['crate', 804, { n: 3, z: -1, v: 4 }], ['scrap', 850, { w: 60, h: 28, z: -1.5, v: 2 }],
      ['rubble', 420, { w: 30, z: 1 }], ['barrel', 872, { col: 'steel', z: 1 }]
    ]);
    // the tap: a pipe out of the wall, a wheel, a spout over the barrel; st.flow = how much water comes out
    S.addDraw((c, cx, cy, t) => {
      const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      c.fillStyle = '#141820'; c.fillRect(X(430), Y(g - 63), 86, 8); c.fillRect(X(TAP - 2), Y(g - 63), 8, 26);
      c.fillStyle = '#5a6a76'; c.fillRect(X(430), Y(g - 62), 85, 6); c.fillRect(X(TAP - 1), Y(g - 62), 6, 24); c.fillStyle = '#8aa0ae'; c.fillRect(X(430), Y(g - 62), 85, 1); c.fillRect(X(TAP - 1), Y(g - 62), 1, 24);
      c.fillStyle = '#3a4650'; c.fillRect(X(TAP - 2), Y(g - 39), 8, 3);
      // the wheel
      const wx = X(488), wy = Y(g - 59), a = (st.wheel || 0); c.fillStyle = '#9a2a24'; for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2; c.fillRect(Math.round(wx + Math.cos(an) * 4) - 1, Math.round(wy + Math.sin(an) * 4) - 1, 2, 2); } c.fillStyle = '#c84a3a'; c.fillRect(wx - 1, wy - 1, 2, 2);
      // water
      if (st.flow > 0.02) { const w = Math.max(1, Math.round(st.flow * 3)), top = Y(g - 36); for (let y = 0; y < 20; y++) { if (st.flow < 0.4 && (y + (t >> 1)) % 5 > 2) continue; c.fillStyle = (y + t) % 4 ? '#7fd4ff' : '#d8f4ff'; c.fillRect(X(TAP + 2) - (w >> 1), top + y, w, 1); } }
      else if (st.drip) { const k = (t % 70) / 70; if (k < 0.5) { c.fillStyle = '#9fe0ff'; c.fillRect(X(TAP + 2), Y(g - 36 + k * 36), 1, 2); } }
    }, -0.7);
  };
  scene('e6_b_queue', function* (S) {
    S.open('slums', { fade: 26 }); S.bounds(270, 900); S.music('home'); const g = S.gy(600), F = { y: g, flat: true }; lift(S, 0.12, [TAP, 690], g);
    const st = { flow: 0, drip: 1, wheel: 0 }; station(S, g, st);
    const q = [S.add('qk', Object.assign({ sheet: 'kid', x: 584, face: -1 }, F)), S.add('qw', Object.assign({ sheet: 'tamsin', x: 618, face: -1 }, F)), S.add('bando', Object.assign({ x: 652, face: -1, z: -0.3 }, F))];
    const kael = S.add('kael', Object.assign({ x: 694, face: -1 }, F)), ferra = S.add('ferra', Object.assign({ x: 730, face: -1 }, F)), rook = S.add('rook', Object.assign({ x: 766, face: -1, z: 0.4 }, F));
    const qj = q.map(a => { const s = { on: 1 }; hold(S, a, s, 'jug'); return s; }), kj = { on: 0 }; hold(S, kael, kj, 'jug');
    // first light down here is a drip
    S.camSet(532, g - 30, 3.5); S.camTo(530, g - 30, 3.3, 70, 'lin'); S.place('深线 · 水站', '第二天清早'); yield 66;
    S.camTo(566, g - 40, 2.0, 120, 'io'); yield 90;
    S.frame([kael, ferra, rook], { frames: 50, zmax: 2.5 }); yield 50;
    // the queue moves on: whoever is at the front fills a little and goes
    const step = S.fork(function* () { for (let i = 0; i < q.length; i++) { yield 90; const a = q[i]; a.face = -1; st.flow = 0.5; st.drip = 0; yield 36; st.flow = 0; st.drip = 1; S.go(a, 150, 0.9, 'walk'); for (let k = i + 1; k < q.length; k++) S.go(q[k], q[k].x - 34, 0.7, 'walk', 'idle'); } });
    S.pose(ferra, 'offer'); kael.face = 1; yield 14; kj.on = 1; S.pose(ferra, 'idle');
    yield* say(S, ferra, '拿稳。今天一人半壶，洒了没得补。', { to: kael, shot: false });
    yield* say(S, kael, '半壶？我上去之前还是一壶。', { to: ferra });
    S.shot(rook, 2.6, 0, -6);
    yield* say(S, rook, '昨天是昨天！我们算过了，一天少一口。到年底，就剩一口。一小口。', { pose: 'talk2', shot: false, to: kael });
    S.kill(step); st.flow = 0; st.drip = 1; q.forEach(a => { if (a.x > 160) S.go(a, 150, 1.0, 'walk'); });
    // their turn: Kael holds the jug under the spout and turns the wheel himself
    kael.face = -1; S.go(kael, TAP + 18, 0.9, 'walk'); S.go(ferra, TAP + 54, 0.9, 'walk'); S.go(rook, TAP + 90, 0.9, 'walk');
    S.frame([P(TAP - 20, g), P(TAP + 100, g)], { frames: 80, zmax: 2.3 }); yield* arrive(kael); kael.face = -1; yield* arrive(rook); rook.face = -1; ferra.face = -1;
    S.pose(kael, 'reach'); S.cut([kael, P(TAP, g)], { zmax: 3.0 }); yield* MV.ep6.tap(S, kael, st, kj);   // (played: the red wheel, js/story/ch06-stage.js)
    S.pose(kael, 'idle'); S.emote(kael, '?', 50); S.tween(st, { wheel: 6 }, 20, 'lin'); yield 30;
    S.frame([kael, ferra], { frames: 0, zmax: 2.5 });
    yield* say(S, kael, '喂，我还没接满呢！', { pose: 'angry', shot: false, after: 'idle' });
    yield* say(S, ferra, '上面关的。天空层管阀门，地表管水管，咱们管排队。', { to: kael, pose: 'headdown', after: 'idle' });
    S.shot(kael, 'close', 0, 4);
    yield* say(S, kael, '凭什么？', { shot: false, pose: 'angry', to: ferra });
    S.shot(ferra, 'close', 0, -2); S.pose(ferra, 'headdown'); yield 30; S.pose(ferra, 'idle');
    S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 120, 'lin');
    yield* say(S, ferra, '凭去年。', { shot: false, hold: 20 });
    yield* S.close(30, '#e8d8b8');
  });

  // ================================================================== a year ago: the tournament in brief
  scene('e6_c_lastyear', function* (S) {
    S.open(MV.P('crater'), { fade: 30, col: '#e8d8b8' }); S.music('lore'); const g = S.set.ground, F = { y: g, flat: true };
    // a memory: warm, worn at the edges
    // the grade is drawn last of the picture layers, so portrait cut-ins played during the memory are sepia too
    const grade = (c) => { const w = c.canvas.width, h = c.canvas.height; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(0,0,0,0.85)'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(160,112,60,0.6)'; c.fillRect(0, 0, w, h); c.restore(); };
    S.tops.push(grade); S.fork(function* () { for (; ;) { const i = S.tops.indexOf(grade); if (i !== S.tops.length - 1) { if (i >= 0) S.tops.splice(i, 1); S.tops.push(grade); } yield 1; } });
    // during the bout the stands fall dark and the two fighters stand in the light
    const spot = { a: 0 }; S.addDraw((c, cx, cy) => { if (spot.a <= 0) return; c.fillStyle = 'rgba(16,10,4,' + (0.42 * spot.a) + ')'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); const mx = (moro.x + aldric.x) / 2 - cx; c.globalCompositeOperation = 'lighter'; soft(c, mx, g - 24 - cy, 90, '#fff0d8', 0.45 * spot.a); c.globalCompositeOperation = 'source-over'; }, -0.6);
    // the fight's own cameras never open wider than a medium two-shot here
    const f0 = S.frame; S.frame = function (list, o) { return f0.call(this, list, Object.assign({}, o || {}, { zmax: Math.max((o && o.zmax) || 0, 2.5) })); };
    S.addDraw((c) => { c.fillStyle = 'rgba(140,96,48,0.2)'; c.fillRect(0, 0, 480, 270); const gr = c.createRadialGradient(240, 135, 120, 240, 135, 300); gr.addColorStop(0, 'rgba(30,18,8,0)'); gr.addColorStop(1, 'rgba(30,18,8,0.55)'); c.fillStyle = gr; c.fillRect(0, 0, 480, 270); }, 60);
    const stands = S.prop('stands', 240, { w: 500, rows: 4, z: -3, flags: true }); S.prop('barrier', 240, { w: 500, z: -2 });
    S.props([['banner', 96, { col: '#3b66ad', sym: 'sky', z: -2.5 }], ['banner', 240, { col: 'gold', sym: 'surface', z: -2.5 }], ['torch', 30, { z: -1 }], ['torch', 454, { z: -1 }], ['rubble', 150, { w: 24, z: 1 }], ['rock', 420, { w: 26, h: 10, z: 1 }]]);
    const deepB = S.prop('banner', 384, { col: 'teal', sym: 'deep', z: -2.5 });
    const aldric = S.add('aldric', Object.assign({ x: 300, face: -1, pose: 'guard' }, F)), moro = S.add('moro', Object.assign({ x: 214, face: 1, pose: 'guard' }, F));
    const sable = S.add('sable', Object.assign({ x: 70, face: 1, z: 1 }, F)), pool = { a: 0 };
    S.addDraw((c, cx, cy) => { if (pool.a <= 0) return; c.fillStyle = 'rgba(16,10,4,' + (0.5 * pool.a) + ')'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'lighter'; soft(c, moro.x - 14 - cx, g - 20 - cy, 64, '#fff0d8', 0.7 * pool.a); soft(c, moro.x - 14 - cx, g - 20 - cy, 30, '#ffffff', 0.25 * pool.a); c.globalCompositeOperation = 'source-over'; }, -0.5);
    S.scoreboard({ sky: { pts: 4, team: ['aldric', 'isolde', 'gale'], out: ['isolde', 'gale'] }, surface: { pts: 3, team: ['brakk', 'hollis', 'tarn'], out: ['brakk', 'hollis', 'tarn'] }, deep: { pts: 0, team: ['moro', 'sable', 'thorne'], out: ['sable', 'thorne'] }, turn: 'deep', round: 8, bout: ['moro', 'aldric'] });
    S.camSet(240, 96, 1.3); S.camTo(250, 166, 1.7, 230, 'io'); S.place('石碗 · 三层大比', '一年前'); yield 70;
    yield* S.say('ferra', '每年一次，每层出三个人。赢的那层，拿水，拿电，拿说话的份。', { name: '费拉', cps: 14 });
    S.scoreboard.hide(); S.frame([moro, aldric], { frames: 40, zmax: 2.6 }); yield 30;
    yield* S.say('ferra', '去年，深线最后站在场上的，是莫罗。', { name: '费拉', cps: 14 });
    // Moro goes in hard; the knight takes every blow on the blade (the board steps aside so the bout fills the frame)
    S.tween(spot, { a: 1 }, 30, 'lin'); S.cut([moro, aldric], { zmax: 3.0 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 90, 'lin');
    yield* S.clash(moro, aldric, 5, { colA: VIO, colB: '#ffd98a', endA: 'guard', endB: 'guard' }); yield 10;
    S.shot(sable, 'close', 0, 6); S.pose(sable, 'idle'); sable.tremble = 1; yield 50; sable.tremble = 0;
    yield* S.fight(aldric, [moro], { zmax: 2.8, finisher: 'heavy', col: '#ffd98a', line: false });
    S.frame([sable, moro, aldric], { frames: 16, zmax: 2.6 }); yield 16;
    yield* S.say(aldric, '起来吧。明年，别再派人来送了。', { shot: false, cps: 15, hold: -4 });
    S.tween(spot, { a: 0 }, 30, 'lin');
    S.scoreboard.set({ show: true, sky: { pts: 5 }, deep: { out: ['moro', 'sable', 'thorne'] }, win: 'sky' }); stands.cheer = 1; S.sfx('perfect');
    S.camSet(250, 150, 1.32); S.camTo(250, 156, 1.4, 120, 'lin'); deepB.wob = 40; yield 70;
    S.scoreboard.hide(); S.tween(deepB, { alpha: 0 }, 40, 'lin'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.debris(moro.x - 20 + i * 9, g - 90, '#8a7a66', 2); yield 12; } });
    // she runs out to him; nobody else does
    S.tween(pool, { a: 1 }, 30, 'lin'); S.go(sable, moro.x - 26, 2.4, 'run'); S.frame([sable, moro], { frames: 50, zmax: 3.0 }); yield* arrive(sable); S.pose(sable, 'kneel'); yield 20;
    yield* S.say('ferra', '那天，深线一句话也没说上。', { name: '费拉', cps: 13, hold: 10 });
    S.shot(sable, 'close', 0, 10); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 90, 'lin'); yield 90;
    yield* S.close(10, '#3a2a1a');
  });

  // ================================================================== back at the dry tap
  scene('e6_d_back', function* (S) {
    S.open('slums', { fade: 10, col: '#3a2a1a' }); S.bounds(270, 900); S.music('tension'); const g = S.gy(600), F = { y: g, flat: true }; lift(S, 0.12, [TAP, 690], g);
    const st = { flow: 0, drip: 1, wheel: 6 }; station(S, g, st);
    const kael = S.add('kael', Object.assign({ x: TAP + 18, face: 1 }, F)), ferra = S.add('ferra', Object.assign({ x: TAP + 56, face: -1 }, F)), rook = S.add('rook', Object.assign({ x: TAP + 94, face: -1, z: 0.4 }, F));
    const kj = { on: 1, full: 1 }; hold(S, kael, kj, 'jug');
    S.shot(kael, 'close', 0, 6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 100, 'lin'); S.pose(kael, 'headdown'); yield 50; S.pose(kael, 'idle');
    yield* say(S, kael, '奥德瑞。', { shot: false, to: ferra, cps: 8 });
    S.frame([kael, ferra], { frames: 0, zmax: 2.6 });
    yield* say(S, ferra, '你见过他。', { to: kael, shot: false });
    yield* say(S, kael, '他为我放下过剑。就在上面。我身后有个唱歌的，我挡在她前面，他就放下了。', { to: ferra, shot: false, pose: 'talk2' });
    // she tries the wheel herself, slowly, not looking at him: nothing comes
    ferra.face = -1; S.pose(ferra, 'reach'); S.tween(st, { wheel: 9 }, 40, 'lin'); S.sfx('gate'); S.shot(ferra, 'close', 0, -2); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 160, 'lin');
    yield* say(S, ferra, '他为唱歌的放下剑。', { shot: false, pose: 'reach', keep: true });
    S.pose(ferra, 'idle');
    yield* say(S, ferra, '没为莫罗放下。', { shot: false, pose: 'headdown', hold: 10 });
    // the hatred has faces now: the ones he met on the way
    S.shot(kael, 3.2, 0, 6); S.pose(kael, 'headdown'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.1, 600, 'lin');
    ['brann', 'hollis', 'zara', 'brakk', 'aldric'].forEach(id => MV.img('/assets/source/hero_' + id + '.png'));
    yield* say(S, kael, '我以为三层互相恨，就像天气恨人。又大，又蠢，又远。', { shot: false, pose: 'headdown', keep: true });
    S.pose(kael, 'idle');
    S.shot(kael, 'close', 0, 4);
    yield* say(S, kael, '……不是。它有脸。好几张，我都见过。', { shot: false });
    // the faces, each one named on screen as it comes
    const FACES = [['brann', '布兰'], ['hollis', '霍利斯'], ['zara', '扎拉'], ['brakk', '布拉克'], ['aldric', '奥德瑞']];
    for (let i = 0; i < FACES.length; i++) { const [id, nm] = FACES[i], side = i % 2 ? 'r' : 'l', n = 64; S.cutin(id, n, { side });
      const lab = { t: 0 }, f = c => { lab.t++; const k = Math.min(1, lab.t / 10, (n - lab.t) / 10); if (k <= 0) return; c.save(); c.globalAlpha = k; MV.txt(c, nm, side === 'r' ? 360 : 1560, 300, 76, '#ffffff', { weight: '900', ls: 10, stroke: 8, sc: '#000000' }); c.restore(); };
      S.tops.push(f); S.fork(function* () { yield n; const j = S.tops.indexOf(f); if (j >= 0) S.tops.splice(j, 1); }); S.sfx('swing'); yield n - 8; }
    S.shot(kael, 'close', 0, 4);
    yield* say(S, kael, '有几张，我还挺喜欢。', { shot: false, hold: 4 });
    // he walks round to the far side of the tap; she follows with the empty jug
    kael.face = -1; S.go(kael, TAP - 22, 0.8, 'walk', 'idle'); S.fork(function* () { yield 30; S.go(ferra, TAP + 14, 0.7, 'walk', 'idle'); }); S.frame([P(TAP - 30, g), P(TAP + 30, g)], { frames: 60, zmax: 2.6 }); yield* arrive(kael); yield* arrive(ferra); kael.face = 1; ferra.face = -1;
    yield* say(S, kael, '公约我也看了。在上面，压在玻璃底下。上面写着：分享。', { to: ferra, shot: false, pose: 'talk2' });
    S.shot(ferra, 3.0, 0, -2);
    yield* say(S, ferra, '上面的人读它。', { shot: false });
    yield* say(S, ferra, '下面的人喝它。', { shot: false, hold: 12 });
    S.frame([kael, ferra], { frames: 0, zmax: 2.6 }); yield 10;
    yield* say(S, kael, '所以今年，深线又要派三个人去挨揍。', { shot: false, to: ferra });
    S.shot(rook, 2.6, 0, -6);
    yield* say(S, rook, '哪还有三个！莫罗肋骨没长好，索恩守着墓窟不上来。萨布尔姐找人都找疯了。', { pose: 'talk2', shot: false, to: kael });
    // he looks at his hand: it crackles
    S.shot(kael, 2.8, 0, 4); S.pose(kael, 'charge'); S.sfx('zap');
    const crackle = S.fork(function* () { for (let i = 0; ; i++) { yield 12; fx.spark(kael.x + kael.face * 8, g - 24 - (i % 2) * 3, GOLD, 4 + (i % 3) * 2, 2); if (i % 2) fx.ring(kael.x + kael.face * 8, g - 24, GOLD, 2, 9, 8); if (i % 3 === 0) S.sfx('zap'); } });
    yield 24;
    yield* say(S, kael, '带我去见她。', { shot: false, pose: 'charge', keep: true });
    S.kill(crackle); S.pose(kael, 'idle'); kael.face = 1;
    S.frame([kael, ferra], { frames: 0, zmax: 2.5 });
    yield* say(S, ferra, '你？你连深线的路都没认全。', { emote: '?', to: kael, shot: false });
    S.shot(kael, 'close', 0, 4);
    yield* say(S, kael, '我是从粉碎场爬出来的。那儿的铁都没压住我。几条路，算什么。', { shot: false, pose: 'point' });
    S.shot(ferra, 'close', 0, -4); S.pose(ferra, 'headdown'); yield 20; S.emote(ferra, '...', 40); yield 20;
    yield* say(S, ferra, '……把壶放下。跟上。', { shot: false, pose: 'idle' });
    S.frame([P(TAP - 40, g), P(TAP + 140, g)], { frames: 0, zmax: 2.0 }); ferra.face = 1; rook.face = 1;
    S.pose(kael, 'kneel'); yield 12; kj.on = 0; S.sfx('land'); yield 12; S.pose(kael, 'idle'); kael.face = 1;
    S.go(ferra, 980, 1.0, 'walk'); S.fork(function* () { yield 12; S.pose(rook, 'cheer'); yield 20; S.go(rook, 1000, 1.6, 'run'); yield 14; S.go(kael, 1000, 1.0, 'walk'); });
    S.camTo(S.cam.x + 70, S.cam.y, S.cam.z, 110, 'lin'); yield 74;
    yield* S.close(12);
  });

  // ================================================================== on the way: the Surface's collectors
  const laneSet = (S, g) => {
    S.props([
      ['stall', 906, { w: 50, col: 'teal', col2: 'cream', goods: 'fish', text: '鱼干', z: -1 }], ['stall', 1240, { w: 52, col: 'red', col2: 'cream', goods: 'scrap', text: '五金', z: -1 }],
      ['barrel', 940, { col: 'blue', z: -1.2 }], ['lights', 930, { w: 330, h: 96, h2: 90, sag: 18, z: -2.5 }],
      ['lantern', 1062, { col: 'red', hang: true, len: 30, y: g - 76, z: -0.8 }], ['lantern', 1150, { col: 'gold', hang: true, len: 38, y: g - 70, z: -0.8 }], ['puddle', 1180, { w: 30 }], ['rubble', 916, { w: 22, z: 1 }], ['crate', 1268, { n: 1, z: 1, v: 6 }]
    ]);
  };
  scene('e6_d2a_street', function* (S) {
    S.open('slums', { fade: 10 }); S.bounds(900, 1272); S.music('tension'); const g = S.gy(1080), F = { y: g, flat: true }; lift(S, 0.14, [1000, 1120], g, '#ffd8a8');
    MV.img('/assets/source/hero_kael.png'); MV.img('/assets/source/ult_rook.png');
    // the stalls stand at both ends of the lane; the middle of the street is open floor
    laneSet(S, g);
    const keeper = S.add('bando', Object.assign({ x: 1020, face: 1, pose: 'bow' }, F));
    const c1 = S.add('col1', Object.assign({ sheet: 'enforcer', x: 1064, face: -1, pose: 'point' }, F)), t1 = S.add('col2', Object.assign({ sheet: 'thug', x: 1104, face: -1, pose: 'idle' }, F)), t2 = S.add('col3', Object.assign({ sheet: 'brawler', x: 1150, face: -1, pose: 'idle' }, F));
    const kael = S.add('kael', Object.assign({ x: 890, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 860, face: 1 }, F)), ferra = S.add('ferra', Object.assign({ x: 830, face: 1 }, F));
    S.frame([keeper, c1], { frames: 0, zmax: 2.4 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); S.place('深线 · 鱼干巷', '去灯笼市的路上'); yield 40;
    yield* say(S, c1, '这个月的路钱。三壶。', { name: '地表收水人', shot: false, pose: 'point', after: 'idle' });
    yield* say(S, keeper, '上个月才收过！', { shot: false, pose: 'bow', keep: true });
    S.shot(c1, 'close', 0, -4);
    yield* say(S, c1, '上个月是上个月。', { name: '地表收水人', shot: false });
    // the three of them walk into it
    S.go(kael, 1000, 1.0, 'walk'); S.go(rook, 972, 1.0, 'walk'); S.go(ferra, 946, 0.9, 'walk');
    S.frame([P(950, g), c1], { frames: 60, zmax: 2.2 }); yield* arrive(kael);
    S.shot(rook, 2.6, 0, 8);
    yield* say(S, rook, '喂！这话是我们的！', { pose: 'point', shot: false, to: c1 });
    S.frame([kael, c1], { frames: 0, zmax: 2.6 });
    yield* say(S, kael, '放下。', { shot: false, pose: 'talk', to: c1, hold: 6 });
    yield* say(S, c1, '深线的，也配说"放下"？', { name: '地表收水人', to: kael, pose: 'point', after: 'guard' });
    yield* say(S, c1, '你们喝的每一滴水，都从我们地底下过。路钱，就是放你们过的钱。', { name: '地表收水人', to: kael, pose: 'talk' });
    S.shot(kael, 'close', 0, 6);
    yield* say(S, kael, '我知道。我刚从地表下来。霍利斯拿了我朋友一壶水，就为让人走回家。', { shot: false, to: c1 });
    yield* say(S, kael, '那会儿，我就不爽。', { shot: false, pose: 'guard', keep: true });
    S.music('battle'); S.pose(t1, 'guard'); S.pose(t2, 'guard'); keeper.z = -0.6; S.go(keeper, 872, 1.4, 'run', 'idle'); yield 20;
    S.frame([kael, c1], { frames: 14, zmax: 2.7, ease: 'out' }); S.go(c1, 1030, 1.6, 'run', 'guard'); yield* arrive(c1); S.pose(c1, 'a1', 0); S.pose(kael, 'guard'); yield 8;
    yield* S.close(6);
  });
  // (played: the slate, the cudgel, js/story/ch06-stage.js)
  scene('e6_d2b_street', function* (S) {
    S.open('slums', { fade: 6 }); S.bounds(900, 1272); S.music('battle'); const g = S.gy(1080), F = { y: g, flat: true }; lift(S, 0.14, [1000, 1120], g, '#ffd8a8');
    MV.img('/assets/source/hero_kael.png'); MV.img('/assets/source/ult_rook.png');
    // the stalls stand at both ends of the lane; the middle of the street is open floor
    laneSet(S, g);
    const keeper = S.add('bando', Object.assign({ x: 872, face: 1 }, F));
    const c1 = S.add('col1', Object.assign({ sheet: 'enforcer', x: 1046, face: -1, pose: 'prone' }, F)), t1 = S.add('col2', Object.assign({ sheet: 'thug', x: 1092, face: -1, pose: 'fallen' }, F)), t2 = S.add('col3', Object.assign({ sheet: 'brawler', x: 1150, face: -1, pose: 'idle' }, F));
    const kael = S.add('kael', Object.assign({ x: 1010, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 972, face: 1 }, F)), ferra = S.add('ferra', Object.assign({ x: 946, face: 1 }, F));
    keeper.z = -0.6; S.frame([ferra, rook, kael, t1], { frames: 0, zmax: 2.5 }); yield 16;
    yield* S.say(kael, '上个月是上个月。今天，轮到你交。', { shot: false, cps: 15, hold: -6 });
    // the big one looks at the two on the ground, then at the boy with the thunder, and backs off down the lane
    S.frame([kael, t2], { frames: 0, zmax: 2.6 }); t2.face = -1; S.pose(t2, 'guard'); S.emote(t2, 'sweat', 60); yield 30;
    S.pose(kael, 'guard'); S.aura(kael, GOLD, 30); S.sfx('zap'); fx.spark(kael.x + 8, g - 24, GOLD, 8, 2); yield 20;
    t2.face = 1; S.go(t2, 1330, 2.4, 'run'); S.pose(rook, 'cheer'); S.emote(rook, '!', 30); yield 30;
    S.frame([rook, kael], { frames: 0, zmax: 2.6 });
    yield* S.say(rook, '我们，一个都不少！', { shot: false, cps: 15, hold: -6 });
    S.go(ferra, 970, 1.0, 'walk', 'idle'); yield 30; S.frame([kael, rook, ferra], { frames: 30, zmax: 2.4 }); S.pose(rook, 'cheer'); yield 40; S.pose(rook, 'idle');
    S.shot(ferra, 'close', 0, 0);
    yield* say(S, ferra, '好了。这下，整条巷子都替你作证了。', { shot: false });
    yield* S.close(12);
  });

  // ================================================================== the Lantern Cell
  const cellSet = (S, g) => {
    S.props([
      ['crate', 150, { n: 3, z: -1, mark: 'X' }], ['barrel', 176, { col: 'rust', fire: true, z: -1 }], ['rack', 226, { w: 34, weapons: ['spear', 'staff', 'sword'], z: -1.4 }],
      ['sign', 300, { text: '灯笼组', neon: true, tc: '#ff9ad8', col: '#2a1a36', h: 92, z: -2 }], ['banner', 352, { col: 'teal', sym: 'deep', z: -2.2 }],
      ['lantern', 262, { col: 'red', hang: true, len: 40, y: g - 62, z: -0.8 }], ['lantern', 408, { col: 'gold', hang: true, len: 30, y: g - 72, z: -0.8 }], ['lantern', 520, { col: 'red', hang: true, len: 46, y: g - 58, z: -0.8 }], ['lantern', 600, { col: 'gold', hang: true, len: 34, y: g - 68, z: -0.8 }],
      ['crate', 560, { n: 1, z: -1 }], ['crate', 586, { n: 2, z: -1, v: 5 }], ['barrel', 640, { col: 'steel', z: -1 }], ['scrap', 676, { w: 40, h: 20, z: -1.5 }],
      ['cable', 140, { w: 560, h: 120, h2: 112, n: 2, z: -2.6 }], ['puddle', 460, { w: 30 }], ['crate', 120, { n: 1, z: 1, v: 2 }]
    ]);
  };
  scene('e6_e_cell', function* (S) {
    S.open('market', { fade: 12 }); S.bounds(110, 712); S.music('tension'); const g = S.gy(440), F = { y: g, flat: true }; S.tint('#10061e', 0.2, 1); cellSet(S, g);
    const sable = S.add('sable', Object.assign({ x: 470, face: 1 }, F)), moro = S.add('moro', Object.assign({ x: 540, face: -1, pose: 'sit', z: -0.4 }, F, { y: g - 10 })); S.prop('crate', 541, { w: 22, h: 11, z: -0.6, v: 3 });
    S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter'; soft(c, sable.x - cx, sable.y - 46 - cy, 30, '#b080ff', 0.32); soft(c, sable.x - cx, sable.y - 32 - cy, 22, '#ffc890', 0.26 + 0.03 * Math.sin(t * 0.2)); c.globalCompositeOperation = 'source-over'; }, -0.1);
    const rook = S.add('rook', Object.assign({ x: 120, face: 1 }, F)), ferra = S.add('ferra', Object.assign({ x: 90, face: 1 }, F)), kael = S.add('kael', Object.assign({ x: 60, face: 1 }, F));
    // lanterns first, then the woman under them, her back to the door
    S.camSet(470, g - 90, 2.2); S.camTo(480, g - 40, 2.4, 150, 'io'); S.place('深线 · 灯笼市', '灯笼组的旧据点'); yield 60;
    S.go(rook, 386, 2.2, 'run'); S.go(ferra, 296, 1.0, 'walk'); S.go(kael, 300, 1.0, 'walk');
    S.frame([P(300, g), sable], { frames: 80, zmax: 1.9 }); yield* arrive(rook); yield 4;
    yield* say(S, rook, '萨布尔姐！我们给你带来一个会打雷的！', { pose: 'talk2', to: sable, shot: false });
    // she does not turn: violet sparks crawl along her blade
    S.shot(sable, 3.4, 0, 10); S.fork(function* () { for (let i = 0; i < 8; i++) { fx.spark(sable.x + 10, g - 20, VIO, 4, 1.6); if (i % 3 === 0) S.sfx('zap'); yield 10; } }); yield 24; S.frame([rook, sable], { frames: 20, zmax: 2.6 });
    yield* say(S, sable, '深线已经有一个会打雷的了。', { shot: false, still: true, k: 1.05 });
    rook.z = -0.7; rook.y = g - 3; S.go(rook, 330, 0.9, 'walk', 'idle'); yield 20; yield* S.walk(kael, 380, 0.9, 'walk'); rook.face = 1; S.frame([kael, sable], { frames: 30, zmax: 2.3 });
    yield* say(S, kael, '那正好，凑一对。', { to: sable, shot: false, pose: 'talk2' });
    // she turns, looks at him, and closes the distance before she answers
    sable.face = -1; S.shot(sable, 'close', 0, -10); yield 30; S.frame([kael, sable], { frames: 40, zmax: 2.9 }); yield* S.walk(sable, 428, 0.6, 'walk'); sable.face = -1; S.pose(sable, 'idle'); yield 10;
    yield* say(S, sable, '大比不是凑数。去年凑数的，现在还躺着。', { shot: false, pose: 'talk', k: 1.1 });
    S.shot(moro, 2.6, 0, 0); S.emote(moro, '...', 40); yield 20;
    yield* say(S, moro, '……坐着。我坐着呢。', { shot: false, still: true, hold: 6 });
    S.frame([ferra, kael, sable], { frames: 0, zmax: 2.2 });
    yield* say(S, ferra, '鱼干巷刚才那一架，半个灯笼市都在传。', { to: sable, shot: false });
    S.shot(sable, 3.0, 0, -14);
    yield* say(S, sable, '传的，不算。', { shot: false, pose: 'cross', keep: true, k: 1.06 });
    // he takes a gold disc out of his jacket: a little top hat, a broken chain
    const tk = { who: null, dx: 12, dy: 22 }; token(S, tk); S.shot(kael, 'close', 0, 8); yield* MV.ep6.show(S, kael); S.pose(kael, 'offer'); yield 14; tk.who = kael; S.sfx('perfect'); yield 20;
    yield* say(S, kael, '这个算。', { shot: false, pose: 'offer', keep: true });
    S.frame([kael, sable], { frames: 0, zmax: 2.9 });
    yield* say(S, kael, '一个座位。扎拉的，庄家边。论证厅的名册上，写着：粉碎场的凯尔。', { shot: false, pose: 'offer', keep: true });
    // she takes it, turns it over, runs her thumb over the little hat
    S.pose(sable, 'reach'); yield 12; tk.who = sable; tk.dx = 6; S.pose(kael, 'idle'); S.pose(sable, 'idle'); yield 10;
    S.shot(sable, 'close', 0, -8); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 160, 'lin'); yield 40;
    yield* say(S, sable, '……六年了。', { shot: false, cps: 8, hold: 12 });
    S.frame([kael, sable], { frames: 0, zmax: 2.7 });
    yield* say(S, kael, '那份公约上，深线那一格，画的是一盏灯。像是谁没有印章，就画了一个。', { shot: false, pose: 'talk2' });
    S.go(sable, 452, 0.5, 'walk', 'idle'); S.frame([kael, sable, moro], { frames: 40, zmax: 2.4 }); yield* arrive(sable); sable.face = 1;
    yield* say(S, sable, '是没有。灯笼组的人画的，九十六年前。我们一直替深线签字。也一直替深线输。', { shot: false, pose: 'headdown', keep: true });
    sable.face = -1; S.pose(sable, 'idle'); S.shot(sable, 'close', 16, -8);
    yield* say(S, sable, '座位只是把椅子，粉碎场的。椅子我有。我缺的，是三个能在石碗里站住的人。', { shot: false, pose: 'cross', keep: true });
    tk.who = null; S.pose(sable, 'idle');
    // the reverse: Kael, over her blade, as it lights
    S.shot(kael, 3.2, 0, 18); yield 10; S.pose(sable, 'guard'); S.sfx('swing'); fx.spark(sable.x - 10, g - 22, VIO, 10, 2.4); S.emote(kael, '!', 30); yield 26;
    S.shot(sable, 3.3, 0, -8);
    yield* say(S, sable, '你的雷是哪儿来的，打给我看。', { shot: false, pose: 'guard', keep: true });
    // he grins; the room clears for them
    S.shot(kael, 'close', 0, 4); S.pose(kael, 'charge'); S.aura(kael, GOLD, 30); S.sfx('charge'); yield 20;
    yield* say(S, kael, '那你站稳。', { shot: false, pose: 'guard', keep: true, hold: -6 });
    rook.y = g; S.go(rook, 250, 2.2, 'run'); S.go(ferra, 220, 1.4, 'walk');
    S.frame([kael, sable], { frames: 0, zmax: 1.8 }); S.pose(kael, 'guard'); S.pose(sable, 'guard'); S.aura(kael, GOLD, 40); S.aura(sable, VIO, 40); S.speedLines(true, '#ffffff'); yield 34;
    S.speedLines(false); S.pose(kael, 'dash'); S.pose(sable, 'dash'); S.sfx('dash'); for (let i = 0; i < 6; i++) { kael.x += 2; sable.x -= 2; yield 1; }
    S.flash('#fff', 8); S.shake(6, 10); S.sfx('heavy'); yield 6;
  });
  // (played: the duel, js/story/boss-sable.js)

  // ---- after: she names the one she cannot get
  scene('e6_g_name', function* (S) {
    S.open('market', { fade: 18, col: '#fff' }); S.bounds(110, 712); S.music('calm'); const g = S.gy(440), F = { y: g, flat: true }; S.tint('#10061e', 0.2, 1); cellSet(S, g);
    const ko = MV.e2ko, d = ko && ko[0] > ko[1] ? -1 : 1;   // d = 1: Kael on the left of her
    const kael = S.add('kael', Object.assign({ x: 420 - 17 * d, face: d, pose: 'idle' }, F)), sable = S.add('sable', Object.assign({ x: 420 + 17 * d, face: -d, pose: 'kneel' }, F));
    const rook = S.add('rook', Object.assign({ x: 252, face: 1 }, F)), ferra = S.add('ferra', Object.assign({ x: 216, face: 1, pose: 'idle' }, F)), moro = S.add('moro', Object.assign({ x: 540, face: -1, pose: 'sit', z: -0.4 }, F, { y: g - 10 })); S.prop('crate', 541, { w: 22, h: 11, z: -0.6, v: 3 });
    const lamp = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (lamp.a <= 0) return; c.globalCompositeOperation = 'lighter'; for (const a of [sable, kael]) soft(c, a.x - cx, a.y - 34 - cy, 24, '#ffc890', lamp.a * (0.28 + 0.03 * Math.sin(t * 0.2))); c.globalCompositeOperation = 'source-over'; }, 0.2);
    S.tint('#020108', 0.7, 1);
    S.shot(sable, 3.8, 0, 12 * d); sable.tremble = 1; fx.dust(sable.x, g, 3, 1); yield 40; sable.tremble = 0;
    // every lantern in the room went out; a match scrapes by the wall
    S.sfx('zap'); fx.spark(moro.x - 6, g - 18, '#ffd08a', 5, 1); moro.y = g; S.pose(moro, 'idle'); moro.face = -1;
    S.frame([moro, P(500, g)], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.04, 200, 'lin'); yield 20;
    S.go(moro, 510, 0.5, 'walk', 'idle'); yield* arrive(moro); moro.face = 1; S.pose(moro, 'reach'); yield 14; fx.spark(520, g - 58, '#ffb060', 8, 1.4); S.sfx('blip', 900); S.tint('#020108', 0.42, 24); yield 30; S.pose(moro, 'idle');
    S.go(moro, 590, 0.5, 'walk', 'idle'); yield* arrive(moro); moro.face = 1; S.pose(moro, 'reach'); yield 14; fx.spark(600, g - 68, '#ffd060', 8, 1.4); S.sfx('blip', 1100); S.tint('#10061e', 0.2, 30); S.tween(lamp, { a: 1 }, 30, 'lin'); yield 30; S.pose(moro, 'idle');
    S.shot(sable, 3.8, 0, 12 * d);
    yield* say(S, sable, '……没人教过你。这雷，是野的。', { shot: false, still: true });
    S.frame([kael, sable], { frames: 0, zmax: 3.0 });
    yield* say(S, kael, '粉碎场教的。学费挺贵。', { shot: false, pose: 'talk2', k: 1.1 });
    S.frame([kael, sable], { frames: 0, zmax: 2.6 }); yield 20;
    yield* say(S, sable, '名单上三行。给你一行。', { to: kael, shot: false, still: true });
    S.pose(kael, 'offer'); yield 16; yield* rise(S, sable, 'idle'); S.pose(kael, 'idle');
    S.frame([rook, P(rook.x + 60, g)], { frames: 0, zmax: 2.4 }); S.pose(rook, 'cheer'); S.emote(rook, '!', 40); yield 30; S.pose(rook, 'idle');
    S.frame([kael, sable], { frames: 0, zmax: 2.3 });
    yield* say(S, kael, '另外两行呢？你一行，再……', { to: sable, pose: 'talk2' });
    // the turn: the one she cannot get
    S.shot(sable, 3.8, 0, 12 * d); sable.face = -d; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin'); yield 24;
    yield* say(S, sable, '去年输了。今天又输了。两回，够了。', { shot: false, still: true });
    S.shot(kael, 3.8, 0, -12 * d); S.pose(kael, 'headdown'); yield 40; S.pose(kael, 'idle');
    S.shot(sable, 4.1, 0, 10 * d); S.pose(sable, 'lookup');
    yield* say(S, sable, '深线最好的，从来不是我。是森恩。', { shot: false, pose: 'lookup', keep: true, hold: 16 });
    // his hand goes, without his meaning it to, to the knot in his headband
    S.shot(kael, 3.8, 0, -12 * d); S.pose(kael, 'think'); yield 30;
    yield* say(S, kael, '森恩。拿刀的。树底下，不说话的那个。', { shot: false, pose: 'think', keep: true });
    S.frame([kael, sable], { frames: 0, zmax: 2.6 });
    yield* say(S, sable, '你们见过。', { shot: false, still: true });
    yield* say(S, kael, '他把我的头带劈成了两半。我连他站起来都没看见。', { shot: false, pose: 'talk2' });
    rook.z = -0.7; S.go(rook, kael.x - 40 * d, 1.6, 'run'); yield* arrive(rook); rook.face = d; rook.z = 0;   // behind the two of them, not through them
    yield* say(S, rook, '旧线尽头，树底下那个！一刀就完事。我们都怕他。全体。', { pose: 'talk2', to: kael });
    S.frame([kael, sable], { frames: 30, zmax: 2.3 });
    yield* say(S, sable, '他三年没为大比拔过刀。谁请，都不去。', { to: kael, still: true });
    S.frame([kael, sable], { frames: 0, zmax: 3.0 });
    yield* say(S, kael, '那我去请。', { shot: false, pose: 'point', k: 1.1 });
    yield* say(S, sable, '他会说不。', { shot: false, still: true });
    yield* say(S, kael, '那我再请。', { shot: false, pose: 'point' });
    S.shot(sable, 3.8, 0, 12 * d);
    yield* say(S, sable, '请得动他……深线今年，就不只是去送。', { shot: false, still: true, k: 1.06 });
    // he is gone before Ferra finishes
    S.frame([ferra, kael], { frames: 0, zmax: 1.9 }); kael.face = -1; kael.z = 0.8; S.go(kael, -40, 2.6, 'run'); S.sfx('dash'); yield 30;
    ferra.face = -1;
    yield* say(S, ferra, '车厢在旧线尽头！别吵醒他——', { pose: 'point', shot: false, after: 'idle', hold: -10 });
    S.shot(ferra, 'close', 0, -4); S.pose(ferra, 'headdown'); yield 26;
    yield* say(S, ferra, '……算了。', { shot: false, still: true, hold: 4 });
    yield* S.close(22);
  });

  // ================================================================== the end of the old line: a tree that should not grow here
  const dojoSet = (S, g) => {
    S.props([
      ['rack', 640, { w: 30, weapons: ['sword', 'staff'], z: -1.4 }], ['sakura', 790, { h: 104, w: 70, petals: 22, wind: 0.3, petalZ: 2, z: -1.5 }],
      ['dummy', 880, { h: 34, z: -1 }], ['lantern', 676, { col: 'red', hang: true, len: 36, y: g - 66, z: -0.8 }], ['rock', 930, { w: 24, h: 12, moss: true, z: -1 }],
      ['puddle', 600, { w: 30 }], ['sign', 840, { text: '锈道场', col: '#3a2418', tc: '#ffd0e0', h: 52, z: -1.3 }], ['rubble', 572, { w: 26, z: 1 }]
    ]);
  };
  scene('e6_h_dojo', function* (S) {
    S.open('metro', { fade: 26 }); S.bounds(540, 1000); S.music('calm'); const g = S.gy(740), F = { y: g, flat: true }; lift(S, 0.16, [740, 610], g, '#ffc8e0');
    dojoSet(S, g);
    const sen = S.add('sen', Object.assign({ x: 782, face: -1, pose: 'kneel' }, F)), kael = S.add('kael', Object.assign({ x: 540, face: 1 }, F));
    S.camSet(780, g - 52, 2.0); S.camTo(760, g - 38, 2.4, 200, 'io'); S.place('锈道场', '旧线尽头'); yield 80;
    S.go(kael, 680, 0.85, 'walk'); S.frame([kael, sen], { frames: 140, zmax: 2.3 }); yield* arrive(kael); yield 10;
    yield* say(S, kael, '是我。上回那个。被你一刀放倒，坐地上笑的那个。', { to: sen, shot: false });
    S.shot(sen, 'close', 0, 0); S.emote(sen, '...', 60); yield 70;
    S.frame([kael, sen], { frames: 0, zmax: 2.4 });
    yield* say(S, kael, '凯尔。粉碎场的。大比缺人，跟我走。', { to: sen, shot: false, pose: 'talk2' });
    S.shot(sen, 'close', 0, 0); yield 30;
    yield* say(S, sen, '……你很吵。', { shot: false, still: true, hold: 14 });
    S.frame([kael, sen], { frames: 0, zmax: 2.8 });
    yield* say(S, kael, '大家都这么说。', { shot: false });
    // a petal falls between them; he stands, and it is in two halves before it lands
    S.frame([kael, sen], { frames: 0, zmax: 2.6 }); yield* rise(S, sen, 'idle'); yield 10;
    const pet = { y: g - 62, on: 1, cut: 0, ins: 0, tr: 0 };
    // a petal drawn twice the size: dark rim, pink, a pale vein; cut, two halves with bright cut edges drift apart
    const petal = (c, x, y) => { c.fillStyle = '#5a1430'; c.fillRect(x - 6, y - 2, 13, 9); c.fillRect(x - 4, y - 4, 9, 13); c.fillStyle = '#ff8cc0'; c.fillRect(x - 5, y - 1, 11, 7); c.fillRect(x - 3, y - 3, 7, 11); c.fillStyle = '#ffc4de'; c.fillRect(x - 4, y - 1, 3, 3); c.fillStyle = '#ffe8f2'; c.fillRect(x, y - 2, 1, 9); c.fillStyle = '#5a1430'; c.fillRect(x, y - 4, 1, 2); };
    S.addDraw((c, cx, cy, t) => { if (!pet.on) return; const x = Math.round(733 - cx + Math.sin(t * 0.06) * 3), y = Math.round(pet.y - cy);
      // in the inserts: a dark backing so the petal does not melt into the pink windows
      if (pet.ins > 0) { const gr = c.createRadialGradient(x, y + 2, 0, x, y + 2, 58); gr.addColorStop(0, 'rgba(10,4,16,' + 0.92 * pet.ins + ')'); gr.addColorStop(0.62, 'rgba(10,4,16,' + 0.86 * pet.ins + ')'); gr.addColorStop(1, 'rgba(10,4,16,0)'); c.fillStyle = gr; c.fillRect(x - 58, y - 56, 116, 116); }
      if (!pet.cut) petal(c, x, y);
      else { const o = Math.round(pet.cut), tl = Math.round(o / 2);
        c.save(); c.beginPath(); c.rect(x - 9 - o, y - 9, 9, 22); c.clip(); petal(c, x - o, y + tl); c.restore(); c.fillStyle = '#ffffff'; c.fillRect(x - 1 - o, y - 3 + tl, 1, 10);
        c.save(); c.beginPath(); c.rect(x + 1 + o, y - 9, 9, 22); c.clip(); petal(c, x + 1 + o, y - tl); c.restore(); c.fillStyle = '#ffffff'; c.fillRect(x + 1 + o, y - 3 - tl, 1, 10); }
      // the stroke that did it: a thin bright line through where the petal was, fading
      if (pet.tr > 0) { c.globalAlpha = Math.min(1, pet.tr); for (let k = -26; k <= 26; k++) { const yy = Math.round(pet.ty - cy) + 3 - Math.round(k * 0.18); c.fillStyle = Math.abs(k) < 18 ? '#ffffff' : '#ffc4de'; c.fillRect(x + k, yy, 1, Math.abs(k) < 10 ? 2 : 1); } c.globalAlpha = 1; } }, 5);
    S.fork(function* () { for (let i = 0; i < 160; i++) { pet.y += 0.3; if (pet.cut) pet.cut = Math.min(7, pet.cut + 0.12); if (pet.tr > 0) pet.tr -= 0.025; yield 1; } pet.on = 0; });
    // insert: the petal drifts down between them
    pet.ins = 0.35; S.camSet(738, pet.y + 14, 4.0); S.camTo(738, pet.y + 22, 4.2, 34, 'lin'); yield 34; pet.ins = 0;
    S.cut([kael, sen], { zmax: 3.0 }); yield 14;
    // one step in, the cut, one step back
    S.pose(sen, 'dash'); for (let i = 0; i < 6; i++) { sen.x -= 2; sen.face = -1; yield 1; }
    S.pose(sen, 'a1', 1); S.sfx('swing'); fx.slash(733, pet.y, -1, 1, '#ffd0e0', 18); pet.cut = 1; pet.tr = 1.6; pet.ty = pet.y; S.emote(kael, '!', 40); yield 10;
    S.pose(sen, 'dash'); for (let i = 0; i < 6; i++) { sen.x += 2; sen.face = -1; yield 1; } S.pose(sen, 'idle');
    // insert: the two halves, still falling
    pet.ins = 0.35; S.camSet(734, pet.y + 14, 4.2); S.camTo(734, pet.y + 20, 4.4, 42, 'lin'); yield 42; pet.ins = 0;
    S.shot(sen, 'close', 0, 0);
    yield* say(S, sen, '明天，日出之前。上回，你一刀就倒了。', { shot: false, still: true, k: 1.05 });
    yield* say(S, sen, '这回，站着接一刀。然后再谈。', { shot: false, still: true });
    // he turns his back and walks off under the tree, into the dark of the old line
    sen.face = 1; S.go(sen, 960, 0.7, 'walk'); S.frame([kael, sen], { frames: 60, zmax: 2.4 }); yield 50;
    S.shot(kael, 'close', 0, 6); S.pose(kael, 'idle'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 120, 'lin'); yield 30;
    yield* say(S, kael, '……日出？深线哪来的日出。', { shot: false, hold: 4 });
    // and then, to the empty doorway, a bow: the first time he asks for anything properly
    S.kill(S.go(sen, sen.x, 1)); S.pose(sen, 'idle'); sen.face = 1; S.frame([kael, sen], { frames: 0, zmax: 2.2 }); yield 20; yield* MV.ep6.bow(S, kael); S.pose(kael, 'bow'); S.sfx('swing'); yield 60;
    S.pose(kael, 'idle'); S.camTo(S.cam.x + 20, S.cam.y - 14, S.cam.z * 0.92, 300, 'io'); S.tint('#000000', 0.35, 60); yield 30;
    yield* nextCard(S, '樱下');
    yield* S.close(30);
  });
  // what the played parts use; the jobs inside the scenes are written in js/story/ch06-stage.js
  const wait = function* () { yield 10; };
  MV.ep6 = Object.assign(MV.ep6 || {}, { gate: wait, show: wait, bow: wait,
    tap: function* (S, kael, st, kj) { S.sfx('gate'); S.tween(st, { wheel: 3 }, 30, 'lin'); yield 20; st.flow = 1; st.drip = 0; kj.full = 0; S.sfx('charge'); yield 60; st.flow = 0.6; yield 24; st.flow = 0.3; yield 24; st.flow = 0.1; yield 16; st.flow = 0; S.sfx('land'); yield 16; kj.full = 1; } },
    { laneSet, cellSet, dojoSet, lift, soft, jugAt, R, LN, rgba, VIO, GOLD });
})();
