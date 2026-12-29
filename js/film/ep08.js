'use strict';
// Shattered Worlds - The Hollow Crown, episode 8: THE TOURNAMENT, PART ONE, as scenes for story mode (chapter 8). The
// film's own scene scripts. Kael does not fight in this episode: the four bouts are watched. The film staged one of them
// by hand and ran three as live duels; here those three are staged too (same arena, same winners, same closing lines).
// The shards that fly at the boy are cut out to be played (js/story/ch08-stage.js).
// The words are the film's Chinese; the English is in js/film/ep08-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;

  // ---- small helpers
  // a slow push on whatever the camera holds once its own move has settled, so no shot stands still for a whole line
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 520, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({}, o || {}); if (o.k !== 0) push(S, o.k, o.kn); yield* S.say(who, text, o); };
  const P = (x, y) => ({ x, y, scale: 1 });
  const HER = { name: '司礼官', still: true }, BOY = { name: '侍者', still: true };
  const her = (o) => Object.assign({}, HER, o || {}), boy = (o) => Object.assign({}, BOY, o || {});
  // the drum of the arena: one heavy beat, a shiver of dust from the roof
  const drum = (S, x) => { S.sfx('heavy'); S.shake(3, 10); fx.debris(x, S.gy(x) - 150, '#6a6a7a', 2); };
  // a crackle of lightning that lives in Kael's hand (the Storm Pierce is still asleep in it)
  const handSpark = (S, a, n) => { const st = { t: 0 }; S.addDraw((c, cx, cy, t) => { if (st.t++ > n) return; const hx = Math.round(a.x + a.face * 8 - cx), hy = Math.round(a.y - 19 * a.scale - cy); art.glow(c, hx, hy, 10, '#ffe27a', 0.45 + 0.15 * Math.sin(t * 0.5)); let x = hx, y = hy; for (let i = 0; i < 4; i++) { const nx = hx + (((t * 7 + i * 13) % 9) - 4), ny = hy - 1 - (((t * 5 + i * 11) % 7) - 3); c.fillStyle = (t + i) % 3 ? '#ffe27a' : '#ffffff'; c.fillRect(Math.min(x, nx), Math.min(y, ny), Math.abs(nx - x) + 1, Math.abs(ny - y) + 1); x = nx; y = ny; } c.fillStyle = '#ffffff'; c.fillRect(hx - 1, hy - 1, 2, 2); }, 2); };

  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // the Skylift cable rising out of the ground behind the Bowl, and on it the Ark's gold glass box with a small man in it
  // (hands behind his back). Drawn behind the stands, so the crowd covers the cable's foot.
  const SKX = 338;
  const skylift = (S, g, off) => S.addDraw((c, cx, cy, t) => {
    const X = Math.round(SKX + (off || 0) - cx), top = -20, bot = Math.round(g - cy);
    R(c, '#08060c', X - 6, top, 12, bot - top); R(c, '#1e1826', X - 5, top, 10, bot - top);
    for (let y = top; y < bot; y++) { const k = (((y + (t >> 2)) % 10) + 10) % 10; R(c, '#3a3248', X - 5 + Math.round(k * 0.8), y, 2, 1); }
    R(c, '#5e5478', X - 5, top, 1, bot - top);
    const by = Math.round(g - 152 - cy), bx = X - 17;
    art.glow(c, X, by + 11, 30, '#ffd98a', 0.16 + 0.03 * Math.sin(t * 0.05));
    R(c, '#2a1e08', bx - 1, by - 1, 36, 25); R(c, '#c8962a', bx, by, 34, 23); R(c, '#ffe08a', bx, by, 34, 2); R(c, '#8a6418', bx, by + 21, 34, 2);
    R(c, '#4a3610', bx + 3, by + 4, 28, 14); R(c, 'rgba(255,214,120,0.45)', bx + 3, by + 4, 28, 14);
    R(c, '#1a1626', bx + 15, by + 10, 5, 8); R(c, '#e8c8a8', bx + 16, by + 7, 3, 3); R(c, '#b8b8c4', bx + 16, by + 6, 3, 1);
    R(c, '#fff0b8', bx + 3, by + 4, 28, 1); for (let k = 1; k < 3; k++) R(c, '#e8b84a', bx + 3 + k * 9, by + 4, 1, 14);
  }, -3.4);
  // a hummed note drifting off a singer's head: dir 1 floats up, -1 sinks (the last note of the anthem, sung wrong)
  const note = (S, x, y, dir, col, n) => { const st = { t: 0 }; n = n || 90; S.addDraw((c, cx, cy) => { if (st.t > n) return; st.t++; const k = st.t / n, X = Math.round(x - cx + k * 7), Y = Math.round(y - cy - dir * k * 16);
    c.globalAlpha = k < 0.75 ? 1 : Math.max(0, (1 - k) / 0.25); R(c, col, X, Y, 3, 2); R(c, col, X + 2, Y - 6, 1, 7); R(c, col, X + 3, Y - 6, 2, 1); R(c, col, X + 4, Y - 5, 1, 1); c.globalAlpha = 1; }, 3); };
  // a hum: two notes rise, and the last one goes DOWN
  const humDown = (S, a) => S.fork(function* () { const hx = () => a.x + a.face * 5, hy = () => a.y - 40 * (a.scale || 1); note(S, hx(), hy(), 1, '#e8ecf4', 80); yield 30; note(S, hx() + 2, hy() - 3, 1, '#e8ecf4', 80); yield 34; note(S, hx() + 4, hy() - 8, -1, '#b48cff', 110); });

  // Pell wears his mask in gold, so he never reads as the faceless spy he names
  const recol = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { if (p[i + 3] > 200 && Math.abs(p[i] - 0xf0) < 5 && Math.abs(p[i + 1] - 0xe6) < 5 && Math.abs(p[i + 2] - 0xd8) < 5) { p[i] = 0xe0; p[i + 1] = 0xa8; p[i + 2] = 0x38; } } x.putImageData(d, 0, 0); return c; };
  const pellSheet = () => { try { const s = art.sheets.pell; if (!s) return 'pell'; SW.mvSheet('pell', 'kneel'); const t = art.sheets['pell~']; if (!art.sheets.pellg || art.sheets.pellg.base !== s.img) { art.sheets.pellg = Object.assign({}, s, { img: recol(s.img), base: s.img }); if (t) art.sheets['pellg~'] = Object.assign({}, t, { img: recol(t.img), src: art.sheets.pellg.img }); } return 'pellg'; } catch (e) { return 'pell'; } };
  // steam where fire meets ice: soft white puffs that rise, spread and thin out over n frames
  const steam = (S, x, y, n) => { const st = { t: 0 }; S.addDraw((c, cx, cy) => { if (st.t++ > n) return; const k = st.t / n; for (let i = 0; i < 8; i++) { const a = i * 0.8; art.glow(c, x - cx + Math.cos(a) * (4 + k * 22), y - cy - k * 26 - (i % 4) * 3 + Math.sin(a) * 4, 7 + k * 16 + (i % 3) * 3, '#eef6ff', 0.42 * (1 - k)); } }, 2); };

  // ---- the arena (the game's fight pit, dressed as the Tournament of Three Layers)
  // Deepline's corner is the bare left end by a rusty water barrel; Surface stands on the right; the Sky stands ABOVE
  // them on a white dais (even here the Sky stands higher). The bout is fought in the middle.
  const HOME = { kael: 80, sen: 114, nami: 148, pyra: 316, hollis: 346, brakk: 376, aldric: 404, nyra: 430, isolde: 456 };
  const SKY = ['aldric', 'nyra', 'isolde'], DEEP = ['kael', 'sen', 'nami'];
  // the ring: Deepline's side of a bout at RL, the other side at RR; the herald announces at HC and steps aside to HA
  const RL = 206, RR = 268, HC = 237, HA = 298, BOYX = 170;
  const DAIS = { x0: 386, x1: 467, h: 16 };
  const dais = (S, g, off) => S.addDraw((c, cx, cy) => {
    const x0 = DAIS.x0 + (off || 0) - cx, w = DAIS.x1 - DAIS.x0, h = DAIS.h, top = g - h - cy;
    c.fillStyle = '#5a6088'; c.fillRect(x0 - 12, top + 8, 12, h - 8); c.fillStyle = '#c8cef0'; c.fillRect(x0 - 12, top + 8, 12, 1);
    c.fillStyle = '#9ca4cc'; c.fillRect(x0, top, w, h); c.fillStyle = '#eef0ff'; c.fillRect(x0, top, w, 2); c.fillStyle = '#6a7098'; c.fillRect(x0, top + h - 2, w, 2);
    c.fillStyle = '#7c84ae'; for (let x = 8; x < w; x += 16) c.fillRect(x0 + x, top + 3, 1, h - 5);
    c.fillStyle = '#2c4f8f'; c.fillRect(x0 + 22, top + 2, 36, h - 5); c.fillStyle = '#3b66ad'; c.fillRect(x0 + 23, top + 2, 34, h - 7);
    c.fillStyle = '#ffd98a'; c.fillRect(x0 + 22, top + h - 4, 36, 1); c.fillRect(x0 + 38, top + 5, 4, 4); c.fillStyle = '#fff6d8'; c.fillRect(x0 + 39, top + 6, 2, 2);
  }, -1.6);
  const bowlSet = (S, g) => { dais(S, g); skylift(S, g); return S.props([
      ['stands', 92, { w: 150, rows: 3, z: -3, fill: 0.3, cols: ['#3fb7a8', '#2a6f8a'] }],
      ['stands', 336, { w: 250, rows: 4, z: -3, fill: 1, cols: ['#3b66ad', '#e8ecff', '#d8a23a', '#b0502a'], flags: true }],
      ['barrier', 240, { w: 448, z: -2 }],
      ['lights', 22, { w: 436, h: 106, h2: 106, sag: 18, z: -2.2 }],
      ['sign', 228, { text: '三层大比', vert: false, h: 96, post: false, neon: true, col: '#1a1430', tc: '#ffd98a', z: -2.2 }],
      ['banner', 150, { col: 'teal', sym: 'deep', z: -2.4 }], ['banner', 288, { col: 'gold', sym: 'surface', z: -2.4 }], ['banner', 428, { col: '#3b66ad', sym: 'sky', z: -2.4 }],
      ['torch', 20, { z: -1.8 }], ['torch', 470, { z: -1.8 }],
      ['barrel', 186, { col: 'rust', z: -2.3 }], ['puddle', 128, { w: 22 }],
      ['crate', 6, { n: 2, z: 1 }], ['crate', 476, { n: 1, z: 1 }]
    ]); };
  function arena(S, o) {
    o = o || {}; S.open('pit', { fade: o.fade || 26 }); S.bounds(14, 466); const g = S.gy(240); S.music(o.music || 'tension');
    const pr = bowlSet(S, g);
    const c = {};
    // Deepline's few friends at the rail
    c.rook = S.add('rook', { x: 24, y: g - 4, flat: true, z: -2.5, scale: 0.88, face: 1 });
    c.sable = S.add('sable', { x: 39, y: g - 7, flat: true, z: -2.8, scale: 0.8, face: 1 });
    c.ferra = S.add('ferra', { x: 55, y: g - 4, flat: true, z: -2.5, scale: 0.88, face: 1 });
    Object.keys(HOME).forEach(id => { const sky = SKY.includes(id); c[id] = S.add(id, { x: HOME[id], y: sky ? g - DAIS.h : g, flat: true, z: sky ? -1.5 : 0, scale: sky ? 0.92 : 1, face: DEEP.includes(id) ? 1 : -1 }); });
    c.herald = S.add('herald', { sheet: 'guard', x: HC, y: g, flat: true, z: -1, face: 1, team: 'h' });
    c.boy = S.add('boy', { sheet: 'kid', x: BOYX, y: g, flat: true, z: -1, face: 1, team: 'h', pf: 0 });
    if (o.pose) Object.keys(o.pose).forEach(id => S.pose(c[id], o.pose[id]));
    return { c, g, deepStand: pr[0], bigStand: pr[1] };
  }
  // a Sky warrior leaps from the dais down to the floor (and back)
  const leap = (S, a, x, g) => { a.z = 0; S.tween(a, { scale: 1 }, 30, 'lin'); S.sfx('dash'); return S.jumpTo(a, x, g, 50, 40); };
  // back up to the dais in one high leap over everyone's heads (a short hop when already in front of the dais)
  function* toDais(S, a, g) { const d = Math.abs(HOME[a.id] - a.x), n = d < 50 ? 26 : 56; a.z = -1.5; S.tween(a, { scale: 0.92 }, n, 'lin'); S.sfx('dash'); S.jumpTo(a, HOME[a.id], g - DAIS.h, d < 50 ? 26 : 104, n); yield n + 2; a.face = -1; }
  // the back lane: a walker steps back toward the rail (higher, smaller, behind everyone), walks there and steps forward
  // again near the target, so nobody walks through the people standing on the floor
  function* lane(S, a, x, sp, pose, then, o) {
    o = o || {}; const y0 = a.y, s0 = a.scale, z0 = a.z, near = o.near || Math.max(20, (sp || 0.9) * 18);
    a.z = o.z || -1.9; S.tween(a, { y: y0 - 5, scale: s0 * 0.88 }, 18, 'io');
    S.fork(function* () { while (Math.abs(a.x - x) > near) yield 1; a.z = z0; S.tween(a, { y: y0, scale: s0 }, Math.max(8, Math.round(near / (sp || 0.9))), 'io'); });
    yield* S.walk(a, x, sp, pose); a.y = y0; a.scale = s0; a.z = z0; if (then) S.pose(a, then);
  }
  const laneGo = (S, a, x, sp, pose, then, o) => S.fork(function* () { yield* lane(S, a, x, sp, pose, then, o); });
  // the board after each bout
  const B = {
    r1: { sky: { pts: 0 }, surface: { pts: 0 }, deep: { pts: 0 }, turn: 'sky', round: 1 },
    r2: { sky: { pts: 1 }, surface: { pts: 0 }, deep: { pts: 0, out: ['nami'] }, turn: 'surface', round: 2 },
    r3: { sky: { pts: 1, out: ['isolde'] }, surface: { pts: 1 }, deep: { pts: 0, out: ['nami'] }, turn: 'deep', round: 3 },
    r4: { sky: { pts: 1, out: ['isolde'] }, surface: { pts: 1, out: ['brakk'] }, deep: { pts: 1, out: ['nami'] }, turn: 'sky', round: 4 },
    r5: { sky: { pts: 2, out: ['isolde'] }, surface: { pts: 1, out: ['brakk'] }, deep: { pts: 1, out: ['nami', 'sen'] }, turn: 'surface', round: 5 }
  };
  // the board shows on a score or a choice and goes away for the talk: board(S, k, extra, n) shows round k and hides it n frames later
  const board = (S, k, extra, n) => { const b = S.scoreboard(Object.assign(JSON.parse(JSON.stringify(B[k])), { show: true }, extra || {})); boardOff(S, n); return b; };
  const boardSet = (S, p, n) => { S.scoreboard.set(Object.assign({ show: true }, p)); boardOff(S, n); };
  const boardOff = (S, n) => { const tk = S._bt = (S._bt || 0) + 1; S.fork(function* () { yield n || 150; if (S._bt === tk) S.scoreboard.hide(); }); };

  // =================================================================== cold open: the warriors' tunnel
  MV.scene('e8_a_tunnel', function* (S) {
    S.open('metro', { fade: 50 }); S.bounds(150, 560); const g = S.gy(330); S.music('tension');
    S.props([
      ['cable', 160, { w: 400, h: 128, h2: 116, n: 2, sag: 14, z: -2 }],
      ['hanglight', 250, { top: 150, h: 84 }], ['hanglight', 420, { top: 150, h: 84, flicker: true }],
      ['crate', 184, { n: 2, z: -1 }], ['barrel', 208, { col: 'rust', z: -1 }], ['vent', 236, {}],
      ['crate', 352, { n: 1, w: 26, z: -1.5, mark: '令' }],
      ['sign', 368, { text: '候场', h: 66, col: '#2a1f14', tc: '#ffd98a', z: -1.4 }],
      ['puddle', 276, { w: 30 }], ['rubble', 196, { w: 22, z: 1 }],
      ['lights', 462, { w: 96, h: 96, h2: 96, sag: 8, z: -1.8 }],
      ['banner', 480, { col: '#3b66ad', sym: 'sky', z: -1.6 }], ['banner', 510, { col: 'gold', sym: 'surface', z: -1.6 }], ['banner', 540, { col: 'teal', sym: 'deep', z: -1.6 }],
      ['crate', 560, { n: 3, z: 1 }]
    ]);
    const boyA = S.add('boy', { sheet: 'kid', x: 330, z: -1, face: -1, pf: 0 });
    const nyra = S.add('nyra', { x: 262, y: g, flat: true, face: 1 });
    const kael = S.add('kael', { x: 118, y: g, flat: true }), sen = S.add('sen', { x: 92, y: g, flat: true }), nami = S.add('nami', { x: 66, y: g, flat: true });
    // from the hanging lamp down to a boy behind a table of tokens, humming
    S.camSet(334, g - 120, 2); S.camTo(330, g - 28, 2.6, 160, 'io'); yield 30;
    S.place('候场通道', '石碗 · 开赛那天清晨');
    yield 40;
    S.go(nyra, 374, 1.1, 'walk');
    yield* say(S, boyA, '♪ 三层，同一天，同一片光…… ♪', boy({ shot: false, cps: 11, hold: -40 }));
    humDown(S, boyA);
    yield* say(S, boyA, '♪ 嗯——嗯……同一口——钟。 ♪', boy({ shot: false, cps: 10, hold: -20 }));
    S.frame([boyA, nyra], { frames: 40, zmax: 2.5 }); while (Math.abs(nyra.x - 374) > 0.5) yield 1; yield 10;
    // she passes him and stops; on the last words she turns round to him and takes a step back toward the table
    S.shot(nyra, 2.8, 0, -16);
    yield* say(S, nyra, '最后一个音，该往上走。', { shot: false, still: true, cps: 10, k: 1.04, hold: -25 });
    nyra.face = -1; S.go(nyra, 362, 0.5, 'walk'); S.frame([boyA, nyra], { frames: 0, zmax: 2.9 });
    yield* say(S, nyra, '你唱下去了。', { pose: 'point', shot: false, cps: 9, k: 1.04 });
    S.go(kael, 262, 1.1, 'walk'); S.go(sen, 232, 1.1, 'walk'); S.go(nami, 202, 1.1, 'walk');
    S.shot(boyA, 'close', 0, -4); S.pose(boyA, 'headdown'); yield 16;
    yield* say(S, boyA, '谢谢。我会学会的。', boy({ shot: false, cps: 10, hold: -20 }));
    S.pose(boyA, 'idle', 0);
    // footsteps: Deepline
    S.frame([sen, kael, nyra], { frames: 30, zmax: 2.2 }); yield 30;
    yield* say(S, nyra, '深线今年换人了。', { shot: false, still: true, cps: 11, hold: -25 });
    S.frame([kael, nyra], { frames: 0, zmax: 2.6 });
    yield* say(S, kael, '换了个吵的。你听过。', { pose: 'talk', shot: false, cps: 12, hold: -25 });
    S.shot(nyra, 2.6, 0, -10);
    yield* say(S, nyra, '吵的，输起来也响。', { shot: false, still: true, cps: 11, hold: -15 });
    S.go(nyra, 640, 1.1, 'walk');
    // the token
    S.frame([kael, boyA], { frames: 40, zmax: 2.8 }); yield* S.walk(kael, 304, 1.0, 'walk'); yield* MV.ep8.token(S, kael); S.pose(kael, 'reach');
    const tok = { x: boyA.x - 8, y: g - 18, on: true }; S.addDraw((c, cx, cy, t) => { if (!tok.on) return; const x = Math.round(tok.x - cx), y = Math.round(tok.y - cy); c.fillStyle = '#2a6f8a'; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = '#7ff0e0'; c.fillRect(x - 1, y - 1, 3, 3); if ((t >> 3) % 3 === 0) { c.fillStyle = '#ffffff'; c.fillRect(x, y - 1, 1, 1); } }, 2);
    S.tween(tok, { x: kael.x + 9 }, 30, 'io'); yield 24;
    yield* say(S, boyA, '深线。三号。', boy({ shot: false, cps: 9, hold: -20 }));
    tok.on = false; S.pose(kael, 'idle'); fx.spark(kael.x + 6, g - 18, '#7ff0e0', 4, 1);
    // he does not let go of Kael's face
    S.shot(boyA, 3.2, 0, -2); S.camTo(S.cam.x, S.cam.y, 3.5, 120, 'lin'); yield 36;
    S.shot(kael, 2.8, 0, 4);
    yield* say(S, kael, '我脸上有东西？', { pose: 'think', shot: false, cps: 11, hold: -20 });
    S.shot(boyA, 3.6, 0, -2);
    yield* say(S, boyA, '……还没有。', boy({ shot: false, cps: 6, hold: 10 }));
    drum(S, 300); S.frame([kael, boyA], { frames: 0, zmax: 2.6 }); S.emote(kael, '?', 40); yield 24; drum(S, 360); yield 12;
    S.shot(sen, 2.6, 0, 10);
    yield* say(S, sen, '鼓响了。走。', { pose: 'cross', shot: false, cps: 10, hold: -20 });
    // they go to the gate; he turns to watch them, and nothing else on him moves
    S.go(sen, 640, 1.1, 'walk'); S.go(nami, 640, 1.1, 'walk'); yield 12; S.go(kael, 640, 1.1, 'walk');
    S.shot(boyA, 2.6, 0, 20); yield 30; boyA.face = 1; drum(S, 420); S.camTo(S.cam.x + 6, S.cam.y, 3, 160, 'lin'); yield 24;
    humDown(S, boyA);
    yield* say(S, boyA, '♪ ……夜里，同一口——钟。 ♪', boy({ shot: false, cps: 9, hold: -10 }));
    drum(S, 400);
    yield* S.close(24);
    yield* S.title(8, '大比·上', 'EPISODE 8 · THE TOURNAMENT, PART ONE');
  });

  // =================================================================== the arena fills
  MV.scene('e8_b_arena', function* (S) {
    const A = arena(S, { fade: 40, music: 'muster' }), c = A.c, g = A.g;
    const sIn = ['pyra', 'hollis', 'brakk'], dIn = ['nami', 'sen', 'kael'];
    sIn.forEach((id, i) => { c[id].x = 494 + i * 30; }); dIn.forEach((id, i) => { c[id].x = -14 - i * 30; }); c.boy.x = -110;
    A.bigStand.cheer = 1; S.pose(c.aldric, 'cross'); S.pose(c.isolde, 'cross');
    S.camSet(240, 80, 1.6); S.camTo(240, g - 60, 1, 240, 'io');
    S.place('石碗', '三层大比 · 第一日'); yield 150;
    // the hosts, already above everyone
    S.cut([c.aldric, c.nyra, c.isolde], { zmax: 2.4 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.05, 160, 'lin'); yield 100;
    // Surface strides in under them
    sIn.forEach(id => S.go(c[id], HOME[id], 0.9, 'walk'));
    S.camSet(420, g - 52, 1.7); S.camTo(340, g - 52, 1.7, 220, 'lin'); yield 175;
    sIn.forEach(id => { c[id].face = -1; });
    // Deepline: the cheering stops
    A.bigStand.cheer = 0;
    // the rail: Deepline's few friends, close, before their three come out
    c.rook.x = 36; c.sable.x = 52; c.ferra.x = 68; S.camSet(64, g - 30, 3.1); S.pose(c.rook, 'cheer'); A.deepStand.cheer = 1; push(S, 1.03, 300);
    yield* say(S, c.rook, '深线！深线！……就我们几个在喊？', { shot: false, cps: 15, k: 0 });
    yield 10;
    yield* say(S, c.ferra, '喊你的。一个人，也是声音。', { shot: false, k: 0 });
    dIn.forEach(id => S.go(c[id], HOME[id], 0.85, 'walk')); S.go(c.boy, BOYX, 0.85, 'walk');
    S.camSet(70, g - 52, 1.8); S.camTo(110, g - 52, 1.8, 200, 'lin'); yield 150;
    while (dIn.some(id => Math.abs(c[id].x - HOME[id]) > 0.5)) yield 1;
    dIn.forEach(id => { c[id].face = 1; }); c.boy.face = 1; S.pose(c.boy, 'idle', 0); yield 10;
    S.pose(c.rook, 'idle'); A.deepStand.cheer = 0;
    // up the Skylift cable: the Ark's gold glass box, and a small man in it with his hands behind his back
    c.rook.x = 24; c.sable.x = 40; c.ferra.x = 58;
    S.camSet(SKX, g - 108, 2.4); S.camTo(SKX, g - 140, 3.1, 220, 'io'); S.sfx('charge'); yield 110;
    S.cut([c.sable, c.kael], { zmax: 2.8 }); c.sable.face = 1;
    yield* say(S, c.sable, '方舟的包厢。总监在上面看。别看他。', { shot: false, cps: 11 });
    S.shot(c.kael, 2.8, 0, 6);
    yield* say(S, c.kael, '为什么？', { shot: false, cps: 9 });
    S.shot(c.sable, 3, 0, 8);
    yield* say(S, c.sable, '因为他想让你看。', { shot: false, cps: 10 });
    // Pyra's eyes go up to the box once, and come down fast, like a hand off a hot stove
    S.shot(c.pyra, 2.8, 0, -4); yield 20; S.pose(c.pyra, 'lookup'); yield 46; S.pose(c.pyra, 'headdown'); yield 40; S.pose(c.pyra, 'idle');
    S.shot(c.kael, 2.7, 0, 10); S.pose(c.kael, 'think'); yield 40;
    S.cut([c.sable, c.kael], { zmax: 2.8 }); push(S, 1.04, 300);
    yield* say(S, c.sable, '休战。大比期间，谁都不能从场上、从角落里被带走。', { pose: 'talk2', shot: false, k: 0 });
    // the law she quotes, and the knight who will have to keep it, up on his dais
    S.shot(c.aldric, 2.8, 0, -6); S.pose(c.aldric, 'idle'); S.camTo(S.cam.x, S.cam.y, 3.0, 200, 'lin');
    yield* say(S, c.sable, '公约写的。总监署，得守。', { shot: false, cps: 11, k: 0 });
    S.pose(c.aldric, 'cross');
    S.shot(c.kael, 2.9, 0, 8);
    yield* say(S, c.kael, '之后呢？', { pose: 'think', shot: false, cps: 9, k: 0 });
    S.shot(c.sable, 3, 0, 8);
    yield* say(S, c.sable, '之后，跑快点。', { shot: false, cps: 9, k: 0 });
    // Rook, who has been listening at her elbow, is already stretching his legs
    c.rook.face = 1; S.shot(c.rook, 3.2, 0, 6); S.pose(c.rook, 'cheer');
    yield* say(S, c.rook, '跑？这个我最拿手。', { shot: false, cps: 12, k: 0 });
    S.pose(c.rook, 'idle');
    // the old debts
    S.shot(c.hollis, 2.2, 0, -8); S.pose(c.hollis, 'think');
    yield* say(S, c.hollis, '深线来了。去年欠的水钱，我账上还挂着。', { shot: false, keep: true });
    S.shot(c.kael, 2.2, 0, 8);
    yield* say(S, c.kael, '挂着吧。今年连本带利，一起还。', { pose: 'point', shot: false });
    S.pose(c.hollis, 'idle');
    // the oath from above
    S.shot(c.aldric, 2.4, 0, -6); S.pose(c.aldric, 'idle');
    yield* say(S, c.aldric, '以天空层之名：今日一战，公平。', { shot: false });
    S.shot(c.nami, 2.4, 0, 8);
    yield* say(S, c.nami, '公平？你们站得比我们高一截。', { pose: 'cross', shot: false, keep: true });
    S.shot(c.aldric, 2.6, 0, -4); S.pose(c.aldric, 'headdown'); yield 20;
    yield* say(S, c.aldric, '那是台子。不是规矩。', { pose: 'talk2', shot: false, cps: 10 });
    S.pose(c.aldric, 'idle');
    S.frame([c.kael, c.nami], { frames: 0, zmax: 2.7 }); c.nami.face = -1;
    yield* say(S, c.nami, '在这儿，台子就是规矩。', { pose: 'talk', shot: false, cps: 10, to: c.kael });
    c.nami.face = 1;
    // the knight who came for him at the Proving Hall, looking down from the dais
    S.shot(c.aldric, 2.6, 0, -6);
    yield* say(S, c.aldric, '粉碎场的凯尔。日落之前，你是选手。', { shot: false });
    S.shot(c.kael, 2.5, 0, 8);
    yield* say(S, c.kael, '日落之后呢？', { pose: 'cross', shot: false, keep: true });
    S.shot(c.aldric, 2.9, 0, -4); yield 30;
    yield* say(S, c.aldric, '……之后，听命令。', { shot: false, cps: 9 });
    S.pose(c.kael, 'idle');
    yield 20;
  });

  // =================================================================== the rules, and the first choice
  MV.scene('e8_c_rules', function* (S) {
    const A = arena(S, { pose: { aldric: 'cross', isolde: 'cross' } }), c = A.c, g = A.g;
    S.frame([c.herald], { frames: 0, zmax: 2.2 }); yield 20; drum(S, 228); yield 20;
    yield* say(S, c.herald, '三层大比！每层三人。赢一场，得一分；输了，出局。', her({ pose: 'armsup', shot: false }));
    // the rest is the board: it goes up row by row while the camera passes each layer's three
    board(S, 'r1', { text: '先得五分者胜' }, 99999); S.sfx('perfect');
    S.frame([c.kael, c.sen, c.nami], { frames: 0, zmax: 2.4 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.05, 60, 'lin'); S.scoreboard.set({ turn: 'deep' }); yield 56;
    S.frame([c.pyra, c.hollis, c.brakk], { frames: 0, zmax: 2.4 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.05, 60, 'lin'); S.scoreboard.set({ turn: 'surface' }); S.sfx('swing'); yield 56;
    S.frame([c.aldric, c.nyra, c.isolde], { frames: 0, zmax: 2.5 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.05, 60, 'lin'); S.scoreboard.set({ turn: 'sky' }); S.sfx('swing'); yield 56;
    S.shot(c.herald, 2.2, 0, 0);
    yield* say(S, c.herald, '先得五分者胜。第一轮——天空层选择！', her({ pose: 'point', shot: false }));
    S.scoreboard.hide();
    // Aldric comes down off the dais
    S.frame([c.aldric, P(RR, g)], { frames: 30, zmax: 2 }); S.go(c.herald, HA, 0.8, 'walk'); c.herald.z = -1.6; yield 20;
    leap(S, c.aldric, RR, g); yield 40; c.aldric.face = -1; S.shake(2, 8); c.herald.face = -1;
    S.shot(c.aldric, 2.3, 0, -10);
    yield* say(S, c.aldric, '天空层，奥德瑞。对手——深线，奈美。', { pose: 'point', shot: false });
    boardSet(S, { bout: ['aldric', 'nami'] }, 90); yield 50;
    S.shot(c.kael, 2.4, 0, 10);
    yield* say(S, c.kael, '上来就挑我们？', { pose: 'shout', shot: false, emote: 'anger' });
    S.shot(c.aldric, 2.5, 0, -6);
    yield* say(S, c.aldric, '惯例。先清地下，再谈正事。', { shot: false });
    // she walks out to meet him
    S.frame([c.nami, c.aldric], { frames: 60, zmax: 2.2 }); yield* S.walk(c.nami, RL, 0.8, 'walk'); c.nami.face = 1;
    S.frame([c.nami, c.aldric], { frames: 0, zmax: 2.6 });
    yield* say(S, c.nami, '惯例？潮水可不认惯例。', { pose: 'talk', shot: false });
    S.scoreboard.hide(); S.shot(c.herald, 2.1, 0, -30); S.pose(c.herald, 'armsup');
    yield* say(S, c.herald, '第一轮——开始！', her({ shot: false, cps: 10, hold: -30 }));
    drum(S, 228); S.frame([c.nami, c.aldric], { frames: 0, zmax: 2.8 }); S.pose(c.nami, 'guard'); S.pose(c.aldric, 'guard'); yield 30; S.flash('#fff', 8); yield 8;
  });
  // =================================================================== the three bouts the film ran as live duels, staged
  const SEA8 = '#4fc3f7', PINK8 = '#ffa0c0', ICE8 = '#bfefff', OATH8 = '#ffd98a';
  const ghost = (a, an) => { if (fx.ghost) fx.ghost(SW.mvSheet(a.sheet, an) || a.sheet, an, 0, a.x, a.y, a.face < 0); };
  const ended = (k, a, b) => { MV._e4end = MV._e4end || {}; MV._e4end[k] = { a: Math.round(a.x), b: Math.round(b.x) }; };
  // they close, trade n blows in the middle, and step back to where they stood (nobody is driven out of the ring)
  function* trade(S, a, b, n, ca, cb, back) {
    const mid = (a.x + b.x) / 2; a.face = b.x >= a.x ? 1 : -1; b.face = -a.face; S.pose(a, 'dash'); S.pose(b, 'dash'); S.sfx('dash');
    { const ax0 = a.x, bx0 = b.x, ta = mid - a.face * 13, tb = mid + a.face * 13; for (let i = 1; i <= 10; i++) { a.x = ax0 + (ta - ax0) * i / 10; b.x = bx0 + (tb - bx0) * i / 10; yield 1; } }
    for (let i = 0; i < n; i++) { const at = i % 2 ? b : a, df = i % 2 ? a : b, col = i % 2 ? cb : ca, an = ['a1', 'a2', 'a4', 'a3'][i % 4];
      S.pose(at, an, 0); S.pose(df, 'guard'); yield 4; S.pose(at, an, 1); S.sfx('swing'); fx.slash(mid, a.y - 22, at.face, 1 + (i % 3), col, 28); yield 2;
      fx.spark(mid, a.y - 22, '#ffffff', 8, 3); fx.ring(mid, a.y - 22, col, 3, 20, 10); S.sfx(i % 3 === 2 ? 'heavy' : 'block'); S.shake(3, 8); S.freeze = 3; yield Math.max(4, 9 - i); S.pose(at, an, 2); yield 3; }
    const ax = a.x, bx = b.x, d = back == null ? 18 : back; S.pose(a, 'guard'); S.pose(b, 'guard'); for (let i = 1; i <= 12; i++) { const t = 1 - Math.pow(1 - i / 12, 2); a.x = ax - a.face * d * t; b.x = bx - b.face * d * t; yield 1; }
  }
  // the last blow: the winner's art across the frame, the charge, the blow, the fall, and the line
  function* finish(S, h, f, o) {
    const side = f.x >= h.x ? 1 : -1, col = o.col || MV.colOf2(h.id); h.face = side; f.face = -side;
    if (SW.data.heroes[h.id]) S.cutin(h.id, 54, { art: 'ult_' + h.id, side: side > 0 ? 'l' : 'r', col });
    S.pose(h, 'charge'); S.aura(h, col, 40); S.sfx('charge'); S.shot(h, 2.9, 16, side * 12); S.speed = 0.4; S.speedLines(true, col); yield 16; S.speed = 1; S.speedLines(false);
    S.frame([h, f], { frames: 8, zmax: 2.0, ease: 'out' }); S.pose(h, 'special', 1); S.impact(3); if (o.fx) o.fx();
    S.hit(f, { col, heavy: true, shake: 9, stop: 12 }); S.blast(f.x, f.y - 20, col, 70, true); S.speed = 0.45; S.knock(f, side * (o.kd == null ? 24 : o.kd), 38, 42, 'fallen'); yield 30; S.speed = 1; yield 20; S.pose(h, 'idle');
    S.frame([h, f], { frames: 0, zmax: 2.5 });
    yield* say(S, h, o.line, { shot: false, cps: 12, hold: 10 });
  }
  // ---- bout 1: the tide against the wall
  // (every bout is played in story mode, js/story/ch08.js: `last` shows only the end of it, after your own fight)
  const bout1 = function* (S, last) {
    const A = arena(S, { fade: 8, music: 'battle', pose: { sen: 'cross', isolde: 'cross' } }), c = A.c, g = A.g, na = c.nami, al = c.aldric;
    na.x = RL; na.face = 1; al.x = RR; al.y = g; al.z = 0; al.scale = 1; al.face = -1; al.team = 'e'; al.noAim = true; c.herald.x = 392; c.herald.z = -1.4; c.herald.face = -1; c.boy.x = 62;
    if (last) { S.pose(na, 'guard'); S.pose(al, 'guard'); na.x = 214; al.x = 252; }
    else {
    S.pose(na, 'guard'); S.pose(al, 'guard'); S.frame([na, al], { frames: 0, zmax: 2.5 }); S.camTo(S.cam.x, S.cam.y, 2.6, 80, 'lin'); yield 40;
    // she knows a wall when she sees one: a shark of water first, and it bursts on the gold
    S.pose(na, 'cast', 0); S.aura(na, SEA8, 26); S.sfx('charge'); yield 20; S.pose(na, 'cast', 1); S.sfx('swing');
    { const b = { x: na.x + 12, y: g - 24, on: true }; S.addDraw((cc, cx, cy, t) => { if (!b.on) return; const x = Math.round(b.x - cx), y = Math.round(b.y - cy); art.glow(cc, x, y, 9, SEA8, 0.7); R(cc, '#1a4a6a', x - 5, y - 2, 10, 5); R(cc, '#8fdcff', x - 4, y - 1, 8, 3); R(cc, '#ffffff', x + 2, y - 1, 2, 1); R(cc, '#8fdcff', x - 7, y - 3 + ((t >> 2) % 2) * 2, 3, 2); R(cc, '#8fdcff', x - 1, y - 4, 3, 2); }, 2);
      const x0 = b.x, x1 = al.x - 12; for (let i = 1; i <= 16; i++) { b.x = x0 + (x1 - x0) * i / 16; if (i % 2) fx.spark(b.x - 4, b.y, ICE8, 2, 1); yield 1; } b.on = false; }
    S.blast(al.x - 12, g - 24, OATH8, 30, false); fx.spark(al.x - 12, g - 24, ICE8, 14, 2.6); fx.ring(al.x - 10, g - 22, OATH8, 3, 22, 12); S.sfx('block'); S.shake(2, 8); yield 26; S.pose(na, 'guard');
    // a door's length of steel: they trade
    yield* trade(S, na, al, 5, SEA8, OATH8); yield 14;
    // he comes forward, and the heavy arc comes down on the floor in front of her: the flagstones come up under her feet
    S.frame([na, al], { frames: 20, zmax: 2.3 }); S.go(al, 246, 0.9, 'walk'); yield 28; al.face = -1; S.pose(al, 'a4', 0); S.aura(al, OATH8, 30); S.sfx('charge'); yield 18; S.pose(al, 'a4', 1); S.sfx('heavy'); S.shake(6, 16);
    for (let k = 0; k < 6; k++) { const x = al.x - 16 - k * 8; fx.debris(x, g - 4, '#c8c6be', 3); fx.spark(x, g - 3, OATH8, 3, 1.6); if (k === 4) { S.hit(na, { col: OATH8, heavy: true, shake: 5, stop: 6 }); S.knock(na, -22, 14, 24, 'kneeldown'); } yield 3; }
    yield 30; S.pose(al, 'guard'); A.bigStand.cheer = 1; yield 30; A.bigStand.cheer = 0;
    // she goes under, and comes up behind him with the whole blade
    S.pose(na, 'kneelup'); yield 14; S.pose(na, 'cast', 0); S.tween(na, { alpha: 0 }, 12, 'lin'); S.sfx('dash'); fx.ring(na.x, g, SEA8, 3, 26, 14);
    { const x0 = na.x, x1 = al.x + 26; for (let i = 1; i <= 20; i++) { const x = x0 + (x1 - x0) * i / 20; fx.spark(x, g - 3, SEA8, 2, 1.2); if (i % 4 === 0) fx.dust(x, g, 1, 1); yield 1; } na.x = x1; }
    na.face = -1; fx.ring(na.x, g, SEA8, 3, 26, 14); fx.spark(na.x, g - 14, ICE8, 12, 2.4); S.tween(na, { alpha: 1 }, 6, 'lin'); yield 6;
    S.pose(na, 'a3', 0); yield 5; S.pose(na, 'a3', 1); S.sfx('swing'); fx.slash(al.x + 8, g - 24, -1, 3, SEA8, 34); S.hit(al, { col: SEA8, heavy: true, shake: 6, stop: 8 }); S.pose(al, 'stagger'); A.deepStand.cheer = 1; S.pose(c.rook, 'cheer'); yield 26;
    }
    // at the rail: his knuckles are crackling
    S.shot(c.kael, 3.0, 0, 8); S.pose(c.kael, 'fist'); handSpark(S, c.kael, 50); S.sfx('zap'); yield 46; S.pose(c.kael, 'idle'); A.deepStand.cheer = 0; S.pose(c.rook, 'idle');
    // then the knight begins to turn, and does not stop: she gives ground, step, step, step
    S.pose(na, 'guard'); S.frame([na, al], { frames: 0, zmax: 2.4 }); S.jumpTo(na, 210, g, 44, 24); yield 26; na.face = 1; S.pose(na, 'guard'); al.face = -1; S.pose(al, 'guard'); yield 10;
    for (let q = 0; q < 4; q++) { const an = ['a2', 'a4', 'a1', 'a4'][q]; S.pose(al, an, 0); yield 4; S.pose(al, an, 1); S.sfx(q % 2 ? 'heavy' : 'swing'); fx.slash(al.x - 14, g - 22, -1, 1 + q % 3, OATH8, 40); fx.ring(al.x, g - 20, OATH8, 2, 26, 8); al.x -= 5;
      fx.spark(na.x + 8, g - 22, '#ffffff', 8, 2.6); S.sfx('block'); S.shake(3, 8); S.pose(na, 'guard'); na.x -= 6; fx.dust(na.x, g, 2, -1); yield 9; S.pose(al, an, 2); yield 4; }
    // the eel: low, into the wheel; on the third bite his knee goes down
    S.pose(al, 'guard'); S.pose(na, 'cast', 0); S.aura(na, SEA8, 30); S.sfx('charge'); yield 16; S.pose(na, 'cast', 1);
    for (let k = 0; k < 3; k++) { for (let i = 1; i <= 7; i++) { fx.spark(na.x + (al.x - na.x) * i / 7, g - 6 - Math.sin(i) * 3, SEA8, 2, 1); yield 1; } fx.spark(al.x - 4, g - 8, ICE8, 8, 2.2); S.sfx('hit'); S.shake(2, 6); if (k === 2) { S.pose(al, 'kneeldown'); fx.dust(al.x, g, 4, 1); S.sfx('heavy'); A.deepStand.cheer = 1; } yield 8; }
    S.pose(na, 'guard'); yield 34; A.deepStand.cheer = 0;
    // the vow: a sword of light behind him, a ring of gold under her feet
    S.pose(al, 'kneelup'); yield 16; S.pose(al, 'rise', 1); yield 12; S.pose(al, 'idle'); fx.ring(na.x, g, OATH8, 4, 34, 30); S.sfx('charge'); yield 20; fx.ring(na.x, g, OATH8, 3, 26, 24);
    yield* finish(S, al, na, { col: OATH8, kd: 18, line: '惯例，守住了。', fx: () => S.lightning(na.x, OATH8) });
    ended('namialdric', na, al); yield 20; S.flash('#fff', 8); yield 8;
  };
  MV.scene('e8_d_bout1', function* (S) { yield* bout1(S); });
  MV.scene('e8_d_bout1_end', function* (S) { yield* bout1(S, true); });

  // =================================================================== after bout 1; Surface chooses
  MV.scene('e8_e_after1', function* (S) {
    const A = arena(S, { music: 'tension', pose: { aldric: 'idle', isolde: 'cross' } }), c = A.c, g = A.g;
    S.flash('#fff', 14);
    // each starts on the side of the ring where the bout ended (the duel records it)
    const E1 = MV._e4end && MV._e4end.namialdric, nl = !E1 || E1.a <= E1.b;
    const nami = c.nami, ald = c.aldric; nami.x = nl ? RL : RR + 4; S.pose(nami, 'kneeldown'); nami.face = nl ? 1 : -1; ald.x = nl ? RR : RL; ald.y = g; ald.z = 0; ald.scale = 1; ald.face = nl ? -1 : 1; c.herald.x = HA + (nl ? 0 : 8); c.herald.z = -1.6; c.herald.face = -1; c.boy.x = 97;
    A.bigStand.cheer = 1; nami.tremble = 1;
    S.frame([nami, ald], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x, S.cam.y, 2.8, 120, 'lin'); yield 70; nami.tremble = 0;
    board(S, 'r1', null, 190); yield 20; S.scoreboard.set({ sky: { pts: 1 }, deep: { out: ['nami'] } });
    yield* say(S, c.herald, '天空层，一分。', her({ shot: false, k: 0 }));
    // Kael runs to her with his hand out; she does not take it
    yield* MV.ep8.go(S, c.kael, 1);   // (played: he runs to her)
    { const kt = nl ? nami.x - 44 : nami.x + 40; S.fork(function* () { yield* lane(S, c.kael, kt, 2.4, 'run', null, { near: 18 }); }); S.frame([c.kael, nami], { frames: 40, zmax: 2.6 }); yield 60; while (Math.abs(c.kael.x - kt) > 0.5) yield 1; c.kael.face = nami.x > c.kael.x ? 1 : -1; S.pose(c.kael, 'offer'); }
    S.frame([c.kael, nami], { frames: 0, zmax: 2.9 });
    yield* say(S, nami, '别扶。', { shot: false, cps: 8 });
    // the line that matters, on her alone, in the middle of the frame
    S.shot(nami, 3.3, 0, 0); S.camTo(S.cam.x, S.cam.y, 3.5, 200, 'lin');
    yield* say(S, nami, '……让他们看着我自己站起来。', { shot: false, cps: 10, k: 0 });
    S.pose(c.kael, 'idle'); S.frame([c.kael, nami, ald], { frames: 0, zmax: 2.3 });
    S.pose(nami, 'kneelup'); yield 30; S.pose(nami, 'rise', 1); yield 14; S.pose(nami, 'idle'); A.bigStand.cheer = 0; yield 20;
    // he passes her on his way back up
    // he looks down at his sword hand before he says it
    ald.face = nami.x > ald.x ? 1 : -1; S.shot(ald, 2.8, 0, ald.face * 14); S.pose(ald, 'headdown'); yield 30; S.pose(ald, 'fist'); yield 16;
    yield* say(S, ald, '比去年难打。', { shot: false, cps: 10, keep: true });
    S.pose(ald, 'idle');
    nami.face = ald.x > nami.x ? 1 : -1; S.shot(nami, 2.5, 0, nami.face * 12);
    yield* say(S, nami, '明年更难。', { pose: 'cross', shot: false });
    yield 30;
    // round two: a straight cut, everyone already back in their corner
    nami.x = HOME.nami; S.pose(nami, 'cross'); c.kael.x = HOME.kael; c.kael.face = 1; ald.x = HOME.aldric; ald.y = g - DAIS.h; ald.z = -1.5; ald.scale = 0.92; ald.face = -1; S.pose(ald, 'cross');
    c.herald.z = -1; c.herald.x = HC; c.herald.face = 1; S.shot(c.herald, 2.2, 0, 0); drum(S, 228); board(S, 'r2', null, 170); yield 24;
    yield* say(S, c.herald, '第二轮——地表选择。', her({ pose: 'point', shot: false }));
    // Pyra marches the whole length of the floor, straight at Deepline's corner
    laneGo(S, c.herald, 392, 0.9, 'walk');
    S.frame([c.pyra], { frames: 0, zmax: 2.2 }); S.go(c.pyra, RL - 6, 1.1, 'walk'); S.camTo(214, S.cam.y, 2.2, 150, 'lin'); yield 130;
    while (Math.abs(c.pyra.x - (RL - 6)) > 0.5) yield 1; c.pyra.face = -1;
    S.frame([c.kael, c.pyra], { frames: 0, zmax: 2.4 }); c.kael.face = 1;
    yield* say(S, c.kael, '挑我们？来啊。', { pose: 'point', shot: false });
    S.shot(c.pyra, 2.7, 0, 18);
    yield* say(S, c.pyra, '你？……明年吧。', { shot: false, cps: 10 });
    // she turns her back on the easy point
    c.pyra.face = 1; S.shot(c.pyra, 2.4, 0, 14);
    yield* say(S, c.pyra, '伊索德！冰块，下来。', { pose: 'point', shot: false, cps: 12 });
    S.shake(3, 12); A.bigStand.cheer = 1; S.pose(c.isolde, 'idle'); S.emote(c.isolde, 'anger', 50); S.cut([c.nyra, c.isolde], { zmax: 2.6 }); yield 50; A.bigStand.cheer = 0;
    S.shot(c.hollis, 2.5, 0, -8); S.pose(c.hollis, 'think');
    yield* say(S, c.hollis, '十一年。天上拿走地表的水，十一年。我一笔一笔都记着。', { shot: false, keep: true });
    S.pose(c.isolde, 'idle'); S.frame([c.isolde, P(RR, g)], { frames: 30, zmax: 1.9 }); leap(S, c.isolde, RR, g); yield 40; c.isolde.face = 1; S.shake(2, 8);
    S.frame([c.isolde, c.hollis], { frames: 0, zmax: 2.5 });
    yield* say(S, c.isolde, '记账的人，从来赢不了。', { shot: false, still: true });
    c.isolde.face = -1;
    S.frame([c.pyra, c.isolde], { frames: 0, zmax: 2.6 });
    yield* say(S, c.pyra, '那就别记了。烧了它。', { pose: 'angry', shot: false });
    boardSet(S, { bout: ['pyra', 'isolde'] }, 130);
    S.cut([c.kael, c.sen], { zmax: 2.8 }); c.kael.face = 1; c.sen.face = -1;
    yield* say(S, c.kael, '……她不屑挑我们。', { pose: 'think', shot: false });
    yield* say(S, c.sen, '她们俩的仇，比我们的老。', { shot: false, cps: 10 });
    yield* say(S, c.sen, '老柴，烧得旺。', { pose: 'cross', shot: false, cps: 9, keep: true });
  });

  // =================================================================== bout 2: fire against ice (staged)
  MV.scene('e8_f1_fight2', function* (S) {
    const A = arena(S, { music: 'battle', pose: { nami: 'cross', sen: 'cross' } }), c = A.c, g = A.g;
    const py = c.pyra, is = c.isolde; py.x = RL - 10; py.face = 1; is.x = RR - 12; is.y = g; is.z = 0; is.scale = 1; is.face = -1; is.team = 'e'; is.noAim = true;
    c.herald.x = 392; c.herald.z = -1.4; c.herald.face = -1; c.boy.x = 62; c.boy.face = 1;
    let down = true; S.fork(function* () { while (down) { if (is.pose === 'fallen' || is.pose === 'prone') S.pose(is, 'kneeldown'); yield 1; } });
    S.frame([py, is], { frames: 0, zmax: 2.4 }); S.pose(py, 'guard'); S.pose(is, 'guard'); S.camTo(S.cam.x, S.cam.y, 2.55, 120, 'lin'); yield 40; drum(S, 228); yield 40;
    // 1. ice first: a run of spikes along the floor (the camera opens up for Pyra's hop)
    S.pose(is, 'cast'); S.sfx('charge'); S.aura(is, '#bfe9ff', 34); S.camTo((py.x + is.x) / 2 - 8, g - 52, 1.9, 22, 'io'); yield 22; S.sfx('swing');
    const spikes = []; S.addDraw((cc, cx, cy) => { spikes.forEach(s => { if (s.a <= 0) return; cc.globalAlpha = Math.min(1, s.a); const x = Math.round(s.x - cx), y = Math.round(g - cy); for (let r = 0; r < s.h; r++) { const w = Math.max(1, Math.round((1 - r / s.h) * 3)); cc.fillStyle = r < 2 ? '#ffffff' : (r % 3 ? '#bfe9ff' : '#7fc6f0'); cc.fillRect(x - w, y - r, w * 2, 1); } cc.globalAlpha = 1; s.a -= 0.012; }); }, 1);
    S.fork(function* () { for (let k = 0; k < 7; k++) { const x = is.x - 14 - k * 7; spikes.push({ x, h: 6 + (k % 3) * 4 + k, a: 1.6 }); fx.spark(x, g - 4, '#bfe9ff', 3, 1); if (k === 3) S.jumpTo(py, py.x - 20, g, 34, 26); yield 3; } S.sfx('perfect'); });
    yield 34; S.pose(is, 'idle'); S.pose(py, 'guard');
    // 2. fire answers over the spikes
    S.frame([py, is], { frames: 10, zmax: 2.2 }); S.pose(py, 'cast'); S.sfx('charge'); S.aura(py, '#ff8a3a', 26); yield 20;
    const ball = { x: py.x + 12, y: g - 26, on: true }; S.addDraw((cc, cx, cy) => { if (!ball.on) return; art.glow(cc, ball.x - cx, ball.y - cy, 11, '#ff8a3a', 0.8); cc.fillStyle = '#ffd24a'; cc.fillRect(Math.round(ball.x - cx) - 3, Math.round(ball.y - cy) - 3, 6, 6); cc.fillStyle = '#ffffff'; cc.fillRect(Math.round(ball.x - cx) - 1, Math.round(ball.y - cy) - 1, 2, 2); }, 2);
    S.sfx('swing'); { const x0 = ball.x, x1 = is.x - 6; for (let i = 1; i <= 20; i++) { ball.x = x0 + (x1 - x0) * i / 20; ball.y = g - 26 - Math.sin(i / 20 * Math.PI) * 18; if (i % 2 === 0) fx.spark(ball.x, ball.y, '#ff8a3a', 2, 1); if (i === 12) S.pose(is, 'guard'); yield 1; } }
    ball.on = false; S.blast(is.x - 6, g - 24, '#ff8a3a', 40, false); spikes.forEach(s => { s.a = Math.min(s.a, 0.4); }); is.x += 8; fx.dust(is.x, g, 3, 1); yield 30; S.pose(py, 'idle');
    // 2b. a wall of ice goes up; Pyra runs into it burning, and the wall goes up in steam
    is.face = -1; S.pose(is, 'special'); S.sfx('charge'); S.aura(is, '#bfe9ff', 30);
    const wall = { x: is.x - 22, h: 0, on: true };
    S.addDraw((cc, cx, cy) => { if (!wall.on || wall.h < 1) return; const x = Math.round(wall.x - cx), y = Math.round(g - cy), h = Math.round(wall.h); cc.fillStyle = '#2a5a80'; cc.fillRect(x - 5, y - h, 10, h); cc.fillStyle = '#7fc6f0'; cc.fillRect(x - 4, y - h + 1, 8, h - 1); cc.fillStyle = '#bfe9ff'; cc.fillRect(x - 3, y - h + 2, 3, h - 3); cc.fillStyle = '#ffffff'; cc.fillRect(x - 4, y - h, 8, 1); cc.fillRect(x - 3, y - h + 3, 1, Math.max(0, h - 8)); for (let r = 6; r < h - 2; r += 7) { cc.fillStyle = '#5aa0d0'; cc.fillRect(x, y - r, 3, 1); } }, 1);
    S.tween(wall, { h: 38 }, 18, 'out'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(wall.x + (i % 3) * 3 - 3, g - 2 - i * 5, '#bfe9ff', 2, 1); yield 3; } });
    S.frame([py, is], { frames: 16, zmax: 2.3 }); yield 26; S.pose(is, 'guard');
    S.pose(py, 'charge'); S.aura(py, '#ff8a3a', 40); S.sfx('charge'); yield 26;
    S.pose(py, 'dash'); S.sfx('dash'); { const x0 = py.x, x1 = wall.x - 12; for (let i = 1; i <= 12; i++) { py.x = x0 + (x1 - x0) * i / 12; fx.spark(py.x - 8, g - 8 - (i % 3) * 6, i % 2 ? '#ff8a3a' : '#ffd24a', 3, 1); if (i % 2 === 0) fx.ghost && fx.ghost(SW.mvSheet(py.sheet, 'dash') || py.sheet, 'dash', 0, py.x, py.y, false); yield 1; } }
    S.pose(py, 'a4', 1); S.impact(2); S.sfx('explode'); S.shake(5, 14); S.blast(wall.x, g - 18, '#ffffff', 44, false); steam(S, wall.x, g - 16, 110); wall.on = false;
    fx.spark(wall.x, g - 18, '#bfe9ff', 16, 3); fx.debris(wall.x, g - 20, '#bfe9ff', 4); fx.debris(wall.x, g - 10, '#7fc6f0', 3);
    S.jumpTo(py, py.x - 20, g, 10, 18); S.jumpTo(is, is.x + 16, g, 8, 18); yield 20; S.pose(py, 'guard'); S.pose(is, 'guard'); py.face = 1; is.face = -1; yield 10;
    yield* S.close(6);
  });
  // (played: the shards that fly at the boy in Deepline's corner, js/story/ch08-stage.js)
  MV.scene('e8_f2_fight2', function* (S) {
    const A = arena(S, { fade: 8, music: 'battle', pose: { nami: 'cross', sen: 'cross' } }), c = A.c, g = A.g;
    const py = c.pyra, is = c.isolde; py.x = RL - 10; py.face = 1; is.x = RR - 12; is.y = g; is.z = 0; is.scale = 1; is.face = -1; is.team = 'e'; is.noAim = true;
    c.herald.x = 392; c.herald.z = -1.4; c.herald.face = -1; c.boy.x = 62; c.boy.face = 1;
    let down = true; S.fork(function* () { while (down) { if (is.pose === 'fallen' || is.pose === 'prone') S.pose(is, 'kneeldown'); yield 1; } });
    py.x = 210; is.x = 280; S.pose(py, 'guard'); S.pose(is, 'guard'); const spikes = [];
    { const kael = c.kael, b = c.boy; kael.x = HOME.kael + 2; kael.face = 1; steam(S, 242, g - 16, 90);
      S.frame([kael, b], { frames: 0, zmax: 3.0 }); push(S, 1.05, 300);
      yield* say(S, kael, '喂！往哪儿打呢——这儿有小孩！', { pose: 'shout', shot: false, cps: 12, k: 0 });
      // the boy does not look at the ice; he looks at the hand that broke it
      b.face = 1; S.shot(b, 3.4, 0, 8); S.camTo(S.cam.x, S.cam.y, 3.6, 90, 'lin'); yield 70;
      kael.z = 0; S.go(kael, HOME.kael, 0.9, 'walk'); }
    S.frame([py, is], { frames: 0, zmax: 2.5 }); yield 16;
    // 2c. the slow middle: through the steam they walk in, measure each other, and pass in one stroke
    S.frame([py, is], { frames: 40, zmax: 2.5 }); yield 20;
    { const px = py.x + 15, tx = px + 34; S.go(is, tx, 0.35, 'walk'); yield 40; S.go(py, px, 0.3, 'walk'); while (Math.abs(is.x - tx) > 0.5 || Math.abs(py.x - px) > 0.5) yield 1; }
    S.pose(py, 'guard'); S.pose(is, 'guard'); py.face = 1; is.face = -1;
    S.frame([py, is], { frames: 0, zmax: 2.9 }); S.camTo(S.cam.x, S.cam.y, 3.2, 90, 'lin'); yield 70;
    { const m = (py.x + is.x) / 2, p0 = py.x, i0 = is.x; py.noAim = true; S.speed = 0.4; S.speedLines(true, '#ffe0c8'); S.pose(py, 'dash'); S.pose(is, 'dash'); S.sfx('dash'); S.frame([py, is], { frames: 6, zmax: 2.4 });
      for (let i = 1; i <= 16; i++) { py.x = p0 + 50 * i / 16; is.x = i0 - 50 * i / 16; py.face = 1; is.face = -1;
        if (i === 5) { S.pose(py, 'a2', 1); S.pose(is, 'a1', 1); S.sfx('swing'); fx.slash(m, g - 24, 1, 2, '#ff8a3a', 34); fx.slash(m, g - 18, -1, 3, '#bfe9ff', 34); S.impact(2); fx.spark(m, g - 21, '#ffffff', 10, 3); }
        if (i === 9) { S.pose(py, 'dash'); S.pose(is, 'dash'); }
        if (i % 2 === 0) { fx.ghost && fx.ghost(SW.mvSheet(py.sheet, 'dash') || py.sheet, 'dash', 0, py.x, py.y, false); fx.ghost && fx.ghost(SW.mvSheet(is.sheet, 'dash') || is.sheet, 'dash', 0, is.x, is.y, true); }
        yield 1; }
      S.speed = 1; S.speedLines(false); S.pose(py, 'guard'); S.pose(is, 'guard'); py.noAim = false; }
    // back to back; then both feel it: frost on Pyra's arm, a burn on Isolde's cape
    S.frame([py, is], { frames: 20, zmax: 2.5 }); yield 50;
    S.pose(is, 'hurt'); S.aura(is, '#ff8a3a', 40); fx.spark(is.x + 4, g - 20, '#ff8a3a', 8, 1); S.sfx('hit'); yield 16;
    S.pose(py, 'stagger'); S.aura(py, '#bfe9ff', 40); fx.spark(py.x - 4, g - 22, '#bfe9ff', 8, 1); S.sfx('hit'); yield 30;
    py.face = -1; is.face = 1; S.pose(py, 'guard'); S.pose(is, 'guard'); yield 24;
    yield* S.close(6);
  });
  // (played: they close and trade, js/story/ch08.js)
  MV.scene('e8_f3_fight2', function* (S) {
    const A = arena(S, { fade: 8, music: 'battle', pose: { nami: 'cross', sen: 'cross' } }), c = A.c, g = A.g;
    const py = c.pyra, is = c.isolde; py.x = RL - 10; py.face = 1; is.x = RR - 12; is.y = g; is.z = 0; is.scale = 1; is.face = -1; is.team = 'e'; is.noAim = true;
    c.herald.x = 392; c.herald.z = -1.4; c.herald.face = -1; c.boy.x = 62; c.boy.face = 1;
    let down = true; S.fork(function* () { while (down) { if (is.pose === 'fallen' || is.pose === 'prone') S.pose(is, 'kneeldown'); yield 1; } });
    py.x = RL - 24; is.x = RL + 30; S.pose(py, 'guard'); S.pose(is, 'guard'); S.frame([py, is], { frames: 0, zmax: 2.4 }); yield 24;
    // 4. Isolde's sweep: the floor freezes under Pyra
    S.frame([py, is], { frames: 10, zmax: 2.2 }); S.pose(is, 'dash'); S.sfx('dash'); { const x0 = is.x, x1 = Math.min(is.x - 4, py.x + 36); for (let i = 1; i <= 10; i++) { is.x = x0 + (x1 - x0) * i / 10; if (i % 2 === 0) fx.ghost && fx.ghost(SW.mvSheet(is.sheet, 'dash') || is.sheet, 'dash', 0, is.x, is.y, true); yield 1; } }
    is.face = -1; S.pose(is, 'sweep', 0); yield 6; S.pose(is, 'sweep', 1); S.sfx('swing'); fx.slash(py.x + 8, g - 8, -1, 2, '#bfe9ff', 30); yield 2;
    fx.ring(py.x, g, '#bfe9ff', 4, 44, 22); S.hit(py, { col: '#bfe9ff', shake: 4 }); S.pose(py, 'stagger'); py.tremble = 1; S.aura(py, '#bfe9ff', 60); yield 14; S.pose(is, 'idle');
    // she steps back out of reach before she speaks: the staff is not in Pyra's face
    S.jumpTo(is, is.x + 22, g, 8, 16); yield 16; S.pose(is, 'idle'); is.face = -1;
    S.shot(is, 2.6, 0, -10);
    yield* say(S, is, '冷静点，派拉。', { shot: false, still: true, cps: 10 });
    // the frost steams off her
    S.shot(py, 2.8, 0, 30); py.tremble = 0; S.pose(py, 'angry'); S.aura(py, '#ff8a3a', 80); S.fork(function* () { for (let i = 0; i < 20; i++) { fx.spark(py.x + (i % 5) * 3 - 6, g - 10 - (i % 4) * 6, '#ffffff', 1, 1); yield 4; } });
    yield* say(S, py, '冷静？我这辈子，就没冷静过。', { shot: false, keep: true, emote: 'anger' });
    // 5. the finisher
    yield* S.fight(py, [is], { finisher: 'heavy', trade: 2, zmax: 2.2, line: '对你来说太烫了吗？' });
    yield 20; S.pose(py, 'cheer'); A.bigStand.cheer = 1;
    board(S, 'r2', { bout: ['pyra', 'isolde'] }, 170); yield 20; S.scoreboard.set({ surface: { pts: 1 }, sky: { out: ['isolde'] } });
    S.frame([c.herald, is], { frames: 0, zmax: 2.4 });
    yield* say(S, c.herald, '地表，一分。', her({ shot: false, k: 0 }));
    // Isolde gets up by herself and goes back up to the dais while Hollis writes it down
    down = false; S.pose(is, 'kneelup'); yield 24; S.pose(is, 'rise', 1); yield 14; S.pose(is, 'idle'); is.face = 1; yield 16;
    A.bigStand.cheer = 0; S.pose(py, 'idle'); S.go(py, HOME.pyra, 0.9, 'walk'); S.fork(function* () { yield* toDais(S, is, g); S.pose(is, 'cross'); });
    S.frame([is, c.hollis], { frames: 70, zmax: 2.3 }); yield 40; S.pose(c.hollis, 'think');
    yield* say(S, c.hollis, '一笔。……今年，先记地表的。', { shot: false, keep: true });
    S.cut([c.nami, c.kael], { zmax: 2.6 }); c.nami.face = 1;
    yield* say(S, c.nami, '天上和地表，打起来比打我们还狠。', { shot: false, to: c.kael });
    yield* say(S, c.kael, '好啊。让他们打。', { pose: 'cross', shot: false, keep: true });
    yield* S.close(26);
  });

  // =================================================================== the box above the arena
  MV.scene('e8_g_box', function* (S) {
    S.open('spire', { fade: 26 }); S.bounds(170, 480); const g = S.gy(320); S.music('dread');
    S.props([
      ['pipe', 200, { w: 90, h: 16, steam: true, z: -1 }], ['valve', 260, { z: -1 }],
      ['sign', 186, { text: '哈尔西恩', h: 78, neon: true, tc: '#7ff0ff', col: '#0e1a2a', z: -1.5 }],
      ['banner', 420, { col: '#3b66ad', sym: 'sky', z: -1.5 }], ['hanglight', 292, { top: 150, h: 92 }], ['lantern', 404, { col: 'gold', h: 30, z: -1 }],
      ['crate', 456, { n: 1, z: 1 }], ['cable', 180, { w: 300, h: 140, h2: 130, n: 1, z: -2 }]
    ]);
    // the Engine's gauge on the wall: its needle climbs while the floor below fights
    const gauge = { v: 0.35 }, GX = 374, GY = g - 52;
    S.addDraw((c, cx, cy, t) => { const x = GX - cx, y = GY - cy; c.fillStyle = '#1a2030'; c.fillRect(x - 15, y - 13, 30, 22); c.fillStyle = '#5a6a88'; c.fillRect(x - 15, y - 13, 30, 1); c.fillRect(x - 15, y + 8, 30, 1);
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8), r = 10; c.fillStyle = i > 5 ? '#ff5a4a' : '#7ff0ff'; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + 4 + Math.sin(a) * r), 1, 1); }
      const v = Math.min(1, gauge.v + Math.sin(t * 0.21) * 0.02), a = Math.PI * (1 + v); c.fillStyle = v > 0.72 ? '#ff5a4a' : '#ffd98a'; for (let r = 0; r < 9; r++) c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + 4 + Math.sin(a) * r), 1, 1);
      art.glow(c, x, y, 18, v > 0.72 ? '#ff5a4a' : '#7ff0ff', 0.25); }, -1.2);
    goldBox(S, g);
    const dir = S.add('director', { sheet: 'director', x: 340, face: 1 });
    // by the door, the Director's ears: he listens to the gaps between the words
    const pell = S.add('pell', { sheet: pellSheet(), x: 302, face: 1, pose: 'cross', z: -0.6 }); pell.noAim = true;
    S.camSet(356, g - 50, 2.4); S.camTo(350, g - 34, 2.3, 300, 'lin'); S.place('方舟包厢', '天梯索上 · 石碗之上'); yield 100;
    S.fork(function* () { yield 40; S.tween(gauge, { v: 0.6 }, 160, 'io'); });
    yield* say(S, dir, '地表赢了天空层。', { shot: false, still: true, cps: 9, k: 0 });
    // the gauge and the man who reads it, both whole in one frame
    S.camSet(364, g - 26, 2.95); S.camTo(366, g - 27, 3.02, 120, 'lin'); S.tween(gauge, { v: 0.8 }, 120, 'io'); S.sfx('charge'); yield 90;
    S.camSet(354, g - 28, 2.6); S.camTo(358, g - 28, 2.78, 400, 'lin');
    yield* say(S, dir, '三层一吵，引擎就唱。', { shot: false, still: true, cps: 9, k: 0 });
    S.tween(gauge, { v: 0.86 }, 80, 'io'); S.camTo(364, g - 26, 2.98, 200, 'lin');
    // he leans toward the glass and the singing floor below it, and opens one hand to it, away from Pell
    dir.face = 1; S.pose(dir, 'reach'); S.tween(dir, { x: dir.x + 6 }, 40, 'io'); S.camTo(S.cam.x + 6, S.cam.y, 3.1, 160, 'lin');
    yield* say(S, dir, '今年……唱得真好。', { shot: false, still: true, cps: 8, hold: 0, k: 0 });
    S.pose(dir, 'cross');
    // Pell counts something behind the porcelain, does not like the number, and puts it away
    S.shot(pell, 3.0, 0, 6); S.pose(pell, 'headdown'); S.camTo(S.cam.x, S.cam.y, 3.25, 120, 'lin'); yield 50;
    yield* S.close(20);
  });

  // the Ark's box is gold glass: gold frames over the window, a warm cast on the room
  function goldBox(S, g) {
    S.tint('#ffc860', 0.07, 1);
    S.addDraw((c, cx, cy) => { const y0 = Math.round(g - 170 - cy), y1 = Math.round(g - 8 - cy);
      for (const x of [180, 262, 344, 426]) { const X = Math.round(x - cx); R(c, '#5a3e10', X - 3, y0, 7, y1 - y0); R(c, '#c8962a', X - 2, y0, 5, y1 - y0); R(c, '#ffe08a', X - 2, y0, 1, y1 - y0); }
      R(c, '#c8962a', Math.round(170 - cx), y0, 270, 3); R(c, '#ffe08a', Math.round(170 - cx), y0, 270, 1);
      c.fillStyle = 'rgba(255,200,90,0.06)'; c.fillRect(Math.round(170 - cx), y0, 270, y1 - y0); }, -1.9);
  }

  // =================================================================== round three: Deepline chooses
  MV.scene('e8_h_pick3', function* (S) {
    const A = arena(S, { music: 'resolve', pose: { nami: 'cross', isolde: 'cross' } }), c = A.c, g = A.g;
    c.brakk.z = 0.5; c.kael.x = 66; board(S, 'r3', null, 160); S.frame([c.herald], { frames: 0, zmax: 2.2 }); drum(S, 228); yield 30;
    yield* say(S, c.herald, '第三轮——深线选择。', her({ pose: 'point', shot: false }));
    S.scoreboard.hide(); S.go(c.herald, HA, 0.8, 'walk'); c.herald.z = -1.6;
    // the huddle in the corner
    S.cut([c.kael, c.sen, c.nami], { zmax: 2.6 }); c.sen.face = -1; c.nami.face = -1; push(S, 1.04, 500);
    yield* MV.ep8.go(S, c.kael, 2);
    yield* say(S, c.kael, '我去！', { pose: 'shout', shot: false, cps: 10, k: 0 });
    S.pose(c.sen, 'reach'); S.shot(c.sen, 2.8, 0, -8);
    yield* say(S, c.sen, '你留着。', { shot: false, cps: 8, keep: true });
    S.shot(c.kael, 2.8, 0, 8);
    yield* say(S, c.kael, '留着干嘛？', { pose: 'talk', shot: false });
    S.shot(c.sen, 3, 0, -6);
    yield* say(S, c.sen, '最后一张牌，最后才翻。', { shot: false, cps: 9 });
    S.pose(c.sen, 'idle');
    // Sen walks out; he looks at the tired winner first, and passes her by
    S.frame([c.sen, P(RL, g)], { frames: 40, zmax: 2 }); yield* S.walk(c.sen, RL, 0.7, 'walk'); c.sen.face = 1; c.herald.face = -1;
    S.shot(c.sen, 2.5, 0, 10);
    yield* say(S, c.sen, '深线，森恩。', { shot: false, still: true, cps: 9 });
    S.shot(c.pyra, 2.6, 0, -6); S.pose(c.pyra, 'cross'); yield 50;
    S.shot(c.sen, 2.6, 0, 12); S.pose(c.sen, 'point');
    yield* say(S, c.sen, '对手——地表，布拉克。', { shot: false, cps: 9, keep: true });
    S.pose(c.sen, 'idle'); A.bigStand.cheer = 1; S.shake(2, 14); S.emote(c.pyra, '!', 50); S.cut([c.pyra, c.hollis, c.brakk], { zmax: 2.3 }); yield 60; A.bigStand.cheer = 0;
    S.shot(c.brakk, 2.5, 0, -8);
    yield* say(S, c.brakk, '……挑山？', { shot: false, cps: 6, hold: 10 });
    S.shot(c.sen, 2.8, 0, 8);
    yield* say(S, c.sen, '花开，要找最硬的枝。', { shot: false, still: true, cps: 9 });
    // the mountain comes down to the floor, slowly
    S.frame([c.sen, c.brakk], { frames: 40, zmax: 2 }); S.fork(function* () { for (let i = 0; i < 5; i++) { yield 32; S.sfx('land'); S.shake(1, 4); } }); yield* lane(S, c.brakk, RR + 4, 0.6, 'walk'); c.brakk.face = -1;
    S.frame([c.sen, c.brakk], { frames: 0, zmax: 2.6 });
    yield* say(S, c.brakk, '山……不躲花瓣。', { shot: false, cps: 7 });
    board(S, 'r3', { bout: ['sen', 'brakk'] }, 140); S.shot(c.herald, 2.1, 0, -30); S.pose(c.herald, 'armsup');
    yield* say(S, c.herald, '第三轮——开始！', her({ shot: false, cps: 10, hold: -30 }));
    S.scoreboard.hide(); drum(S, 228); S.frame([c.sen, c.brakk], { frames: 0, zmax: 2.8 }); S.pose(c.sen, 'guard'); S.pose(c.brakk, 'guard'); yield 30; S.flash('#fff', 8); yield 8;
  });
  // ---- bout 3: the blossom and the mountain
  const bout3 = function* (S, last) {
    const A = arena(S, { fade: 8, music: 'battle', pose: { nami: 'cross', isolde: 'cross', aldric: 'cross' } }), c = A.c, g = A.g, sen = c.sen, br = c.brakk;
    sen.x = RL; sen.face = 1; br.x = RR + 4; br.face = -1; br.team = 'e'; br.noAim = true; c.herald.x = 392; c.herald.z = -1.4; c.herald.face = -1; c.boy.x = 62;
    if (last) { sen.x = RR + 4; br.x = 212; S.pose(br, 'guard'); }
    else {
    S.pose(sen, 'guard'); S.pose(br, 'guard'); S.frame([sen, br], { frames: 0, zmax: 2.4 }); yield 40;
    // the mountain swings, and the blossom is not there: three times, all the way across the ring
    for (let k = 0; k < 3; k++) { const an = ['a1', 'a4', 'a2'][k]; S.pose(br, an, 0); S.sfx('charge'); yield 14; S.pose(br, an, 1); S.sfx('heavy'); S.shake(k ? 6 : 4, 12); fx.slash(sen.x + 6, g - 22, -1, 2, '#c8a878', 34); fx.debris(sen.x + 4, g - 4, '#8a7a66', 4);
      S.jumpTo(sen, sen.x - 16, g, 18, 16); yield 18; S.pose(sen, 'guard'); sen.face = 1; S.pose(br, an, 2); yield 8; S.go(br, br.x - 22, 0.8, 'walk', 'guard'); S.frame([sen, br], { frames: 28, zmax: 2.4 }); yield 30; br.face = -1; }
    // the whole floor: a wave of broken stone; he goes over it
    S.frame([sen, br], { frames: 10, zmax: 2.1 }); S.pose(br, 'special', 0); S.aura(br, '#c8a878', 34); S.sfx('charge'); yield 22; S.pose(br, 'special', 1); S.sfx('explode'); S.shake(8, 20);
    S.fork(function* () { for (let k = 0; k < 8; k++) { const x = br.x - 14 - k * 9; fx.debris(x, g - 6, '#8a7a66', 4); fx.spark(x, g - 4, '#e8d8b8', 4, 2); yield 2; } }); S.jumpTo(sen, sen.x, g, 46, 30); yield 32; sen.face = 1; S.pose(sen, 'idle'); S.pose(br, 'guard'); A.bigStand.cheer = 1; yield 24; A.bigStand.cheer = 0;
    // "He's standing still. On purpose. Watch his hand."
    S.shot(sen, 3.2, 0, 6); S.camTo(S.cam.x, S.cam.y, 3.5, 120, 'lin'); S.pose(sen, 'guard'); yield 80;
    // one stroke
    S.frame([sen, br], { frames: 6, zmax: 2.3, ease: 'out' }); S.speedLines(true, PINK8); { const x0 = sen.x, x1 = RR + 4; S.pose(sen, 'dash'); S.sfx('dash'); for (let i = 1; i <= 8; i++) { sen.x = x0 + (x1 - x0) * i / 8; ghost(sen, 'dash'); fx.spark(sen.x - 6, g - 20 + (i % 3) * 4, PINK8, 2, 1); yield 1; } }
    S.pose(sen, 'a2', 1); S.impact(3); S.sfx('swing'); S.sfx('perfect'); fx.slash(br.x, g - 24, 1, 2, PINK8, 46); fx.spark(br.x, g - 24, '#ffe6ee', 18, 3.2); S.speedLines(false); S.freeze = 10; yield 24;
    }
    // nothing; and then the mountain's knee
    S.frame([sen, br], { frames: 0, zmax: 2.5 }); S.pose(sen, 'a2', 2); yield 44; S.hit(br, { col: PINK8, heavy: true, shake: 8, stop: 10 }); S.pose(br, 'kneeldown'); S.sfx('heavy'); fx.dust(br.x, g, 5, 1); S.shake(5, 16); A.deepStand.cheer = 1; S.pose(c.rook, 'cheer'); yield 34;
    sen.face = -1; S.pose(sen, 'idle'); S.shot(sen, 2.8, 0, -8);
    yield* say(S, sen, '一笔，足矣。', { shot: false, cps: 9, hold: 10 });
    ended('senbrakk', sen, br); yield 10; S.flash('#fff', 8); yield 8;
  };
  MV.scene('e8_i_bout3', function* (S) { yield* bout3(S); });
  MV.scene('e8_i_bout3_end', function* (S) { yield* bout3(S, true); });

  // =================================================================== after bout 3; the Sky chooses the tired man
  MV.scene('e8_j_after3', function* (S) {
    const A = arena(S, { music: 'home', pose: { nami: 'cross', isolde: 'cross' } }), c = A.c, g = A.g;
    S.flash('#fff', 14);
    const E3 = MV._e4end && MV._e4end.senbrakk, sl = !E3 || E3.a <= E3.b;
    const sen = c.sen, br = c.brakk; sen.x = sl ? RL : RR + 4; sen.face = sl ? 1 : -1; br.x = sl ? RR + 4 : RL; br.face = -sen.face; S.pose(br, 'kneeldown'); c.herald.x = HA + 6; c.herald.z = -1.6; c.herald.face = -1; c.boy.x = -24;
    S.frame([sen, br], { frames: 0, zmax: 2.5 }); S.camTo(S.cam.x, S.cam.y, 2.7, 150, 'lin'); yield 50;
    // Deepline's corner goes up: Kael and Nami are out on the floor before the herald has said a word
    if (sl) { S.go(c.kael, RL - 52, 2.4, 'run'); S.go(c.nami, RL - 27, 2, 'run'); } else laneGo(S, c.kael, sen.x - 32, 2.4, 'run', null, { near: 16 }); S.frame([c.kael, sen, br], { frames: 30, zmax: 2.4 }); yield 40;
    A.deepStand.cheer = 1; S.pose(c.rook, 'cheer'); S.pose(c.ferra, 'cheer');
    c.rook.x = 36; c.sable.x = 52; c.ferra.x = 68; S.camSet(66, g - 44, 2.6); S.camTo(56, g - 40, 2.8, 300, 'lin');
    yield* say(S, c.rook, '我们赢了！一场！我们赢了一场！', { shot: false, cps: 16, k: 0 });
    S.pose(c.ferra, 'idle');
    yield* say(S, c.ferra, '小点声。', { shot: false, cps: 10, k: 0 });
    yield 20;
    yield* say(S, c.ferra, '……算了。大点声。', { pose: 'cheer', shot: false, cps: 10, k: 0, keep: true });
    c.kael.face = 1; c.nami.face = 1; S.pose(c.nami, 'cross');
    S.frame([c.kael, sen, br], { frames: 0, zmax: 2.4 }); push(S, 1.04, 300);
    board(S, 'r3', null, 150); yield 20; S.scoreboard.set({ deep: { pts: 1 }, surface: { out: ['brakk'] }, turn: 'sky', round: 4 }); yield 110;
    // the mountain speaks from his knee
    S.pose(br, 'kneelup'); S.camSet(br.x + br.face * 6, g - 30, 4.2); S.camTo(br.x + br.face * 6, g - 30, 4.5, 300, 'lin');
    yield* say(S, br, '……这一刀，山记住了。', { shot: false, cps: 8, keep: true });
    S.shot(sen, 2.6, 0, 8); S.pose(sen, 'bow'); yield 60; S.pose(sen, 'idle');
    S.pose(br, 'rise', 1); yield 14; S.pose(br, 'idle'); laneGo(S, br, HOME.brakk, 0.6, 'walk', null, { near: 14 });
    // back in the corner: the boy brings water, and looks at somebody else
    A.deepStand.cheer = 0; S.pose(c.rook, 'idle'); S.pose(c.ferra, 'idle');
    laneGo(S, sen, HOME.sen, 0.7, 'walk', 'headdown', { near: 14 }); if (sl) S.go(c.kael, HOME.kael, 0.7, 'walk'); else laneGo(S, c.kael, HOME.kael, 0.8, 'walk', null, { near: 14 }); S.go(c.nami, HOME.nami + 16, 0.6, 'walk', 'cross');
    S.camSet(170, g - 50, 1.7); S.camTo(122, g - 46, 1.9, 180, 'lin'); yield 150;
    while (Math.abs(sen.x - HOME.sen) > 0.5 || Math.abs(c.kael.x - HOME.kael) > 0.5) yield 1; sen.face = 1; c.kael.face = 1; c.nami.face = 1; yield 10;
    laneGo(S, c.boy, 97, 0.8, 'walk'); yield 30; while (Math.abs(c.boy.x - 97) > 0.5) yield 1; c.boy.face = -1; S.pose(c.boy, 'idle', 0);
    S.cut([c.kael, sen, c.boy], { zmax: 2.8 }); push(S, 1.04, 90);
    sen.tremble = 1; c.kael.face = sen.x > c.kael.x ? 1 : -1;
    yield* say(S, c.kael, '你的手在抖。', { shot: false, k: 0 });
    // the hand itself, close: the sword hand shaking at his side
    S.camSet(sen.x + sen.face * 7, g - 16, 5.2); S.camTo(sen.x + sen.face * 7, g - 16, 5.4, 56, 'lin'); yield 60;
    S.shot(sen, 3.6, 0, -4); S.pose(sen, 'headdown'); S.camTo(S.cam.x, S.cam.y + 4, 3.8, 120, 'lin');
    yield* say(S, sen, '是风。', { shot: false, cps: 6, hold: 10, k: 0 });
    S.pose(sen, 'idle');
    sen.tremble = 0;
    // the boy's eyes are on Kael, not on the man he serves
    S.shot(c.boy, 3.3, 0, -4); S.camTo(S.cam.x, S.cam.y, 3.6, 120, 'lin'); yield 80;
    // round four
    c.herald.z = -1; S.go(c.herald, HC, 0.9, 'walk'); S.frame([c.herald], { frames: 0, zmax: 2.2 }); yield 50; c.herald.face = 1; board(S, 'r4', null, 170);
    yield* say(S, c.herald, '第四轮——天空层选择。', her({ pose: 'point', shot: false }));
    S.go(c.herald, HA, 1.1, 'walk'); c.herald.z = -1.6; while (Math.abs(c.herald.x - HA) > 0.5) yield 1;
    S.cut([c.nyra, P(RR, g)], { zmax: 1.9 }); leap(S, c.nyra, RR, g); yield 40; c.nyra.face = -1;
    S.shot(c.nyra, 2.5, 0, -8);
    yield* say(S, c.nyra, '天空层，妮拉。对手——深线，森恩。', { pose: 'point', shot: false, cps: 11 });
    boardSet(S, { bout: ['nyra', 'sen'] }, 130);
    // Kael is on his feet before Sen is
    // Kael is out on the floor before Sen has lifted his head, and plants himself in front of her
    S.cut([c.kael, c.boy, sen], { zmax: 2.6 }); c.kael.face = 1; yield 10;
    yield* MV.ep8.go(S, c.kael, 3);   // (played: he gets between them)
    S.fork(function* () { yield* lane(S, c.kael, RL, 2.4, 'run', null, { near: 18 }); }); S.frame([c.kael, c.nyra], { frames: 40, zmax: 2.2 });
    while (Math.abs(c.kael.x - RL) > 0.5) yield 1; c.kael.face = 1; S.pose(c.kael, 'guard'); S.sfx('land'); fx.dust(c.kael.x, g, 3, 1);
    S.frame([c.kael, c.nyra], { frames: 0, zmax: 2.7 });
    yield* say(S, c.kael, '他刚打完！要打，打我。', { pose: 'shout', shot: false, emote: 'anger', keep: true });
    c.herald.face = -1; S.shot(c.herald, 2.4, 0, -6);
    yield* say(S, c.herald, '规矩没说不行。', her({ shot: false }));
    S.shot(c.nyra, 2.7, 0, -6);
    yield* say(S, c.nyra, '我不挑弱的。我挑累的。', { shot: false, still: true, cps: 10 });
    // Sen comes up behind him, and stops him with one line
    S.pose(sen, 'idle'); S.frame([sen, c.kael], { frames: 30, zmax: 2.6 }); yield* lane(S, sen, RL - 36, 0.9, 'walk', null, { near: 14 }); sen.face = 1;
    c.kael.face = -1; S.pose(c.kael, 'idle'); S.frame([sen, c.kael], { frames: 0, zmax: 2.9 });
    yield* say(S, sen, '规矩，就是规矩。', { shot: false, cps: 9, to: c.kael });
    // Kael gives the floor back, and Sen takes his place on it
    S.fork(function* () { yield* lane(S, c.kael, HOME.kael, 1.3, 'walk', null, { near: 14 }); c.kael.face = 1; });
    yield 30; S.frame([sen, c.nyra], { frames: 30, zmax: 2.2 }); yield* S.walk(sen, RL, 0.7, 'walk'); sen.face = 1;
    S.frame([sen, c.nyra], { frames: 0, zmax: 2.6 });
    yield* say(S, sen, '落花，也是花。', { pose: 'guard', shot: false, cps: 8, keep: true });
    S.shot(c.nami, 3.1, 0, -36); c.nami.face = -1;
    yield* say(S, c.nami, '她算得真准。', { shot: false, to: c.kael });
    c.nami.face = 1;
    while (Math.abs(c.kael.x - HOME.kael) > 0.5) yield 1; c.kael.face = 1;
    S.shot(c.kael, 3, 0, 4); S.pose(c.kael, 'think'); S.camTo(S.cam.x, S.cam.y, 3.3, 200, 'lin');
    yield* say(S, c.kael, '……我也在算。', { shot: false, cps: 8, hold: 10, keep: true, k: 0 });
    S.shot(c.herald, 2.1, 0, -30); S.pose(c.herald, 'armsup');
    yield* say(S, c.herald, '第四轮——开始！', her({ shot: false, cps: 10, hold: -30 }));
    S.scoreboard.hide(); drum(S, 228); S.frame([sen, c.nyra], { frames: 0, zmax: 2.8 }); S.pose(c.nyra, 'guard'); yield 30; S.flash('#fff', 8); yield 8;
  });
  // ---- bout 4: one verse, and a tired man
  const bout4 = function* (S, last) {
    const A = arena(S, { fade: 8, music: 'boss', pose: { nami: 'cross', isolde: 'cross', aldric: 'cross', brakk: 'cross' } }), c = A.c, g = A.g, sen = c.sen, ny = c.nyra;
    sen.x = RL; sen.face = 1; ny.x = RR; ny.y = g; ny.z = 0; ny.scale = 1; ny.face = -1; ny.team = 'e'; ny.noAim = true; c.herald.x = 392; c.herald.z = -1.4; c.herald.face = -1; c.boy.x = 97;
    S.pose(sen, 'guard'); S.pose(ny, 'guard'); S.frame([sen, ny], { frames: 0, zmax: 2.5 }); yield 36;
    // she sings while she fights: the blade's low note climbs
    if (!last) { yield* trade(S, sen, ny, 6, PINK8, ICE8); yield 12; }
    // his hand, before the draw
    S.shot(sen, 3.0, 0, 8); S.pose(sen, 'guard'); sen.tremble = 1; yield 40; sen.tremble = 0;
    // the draw: she has heard it before it leaves the sheath, and she is over him
    S.frame([sen, ny], { frames: 6, zmax: 2.3, ease: 'out' }); { const x0 = sen.x, x1 = RR - 6; S.pose(sen, 'dash'); S.sfx('dash'); S.jumpTo(ny, RL + 6, g, 38, 18); for (let i = 1; i <= 8; i++) { sen.x = x0 + (x1 - x0) * i / 8; ghost(sen, 'dash'); yield 1; }
      S.pose(sen, 'a2', 1); S.sfx('swing'); fx.slash(sen.x - 10, g - 24, 1, 2, PINK8, 36); yield 14; S.pose(sen, 'a2', 2); ny.face = 1; S.pose(ny, 'guard'); fx.ring(ny.x, g - 20, ICE8, 3, 26, 12); yield 16; sen.face = -1; S.pose(sen, 'guard'); }
    // Winterline: three cuts so close the eye sees one white line; he meets two
    S.frame([sen, ny], { frames: 10, zmax: 2.3 });
    for (let k = 0; k < 3; k++) { const x0 = ny.x, x1 = sen.x + (ny.x < sen.x ? 24 : -24); ny.face = x1 > x0 ? 1 : -1; S.pose(ny, 'dash'); S.sfx('dash'); for (let i = 1; i <= 6; i++) { ny.x = x0 + (x1 - x0) * i / 6; ghost(ny, 'dash'); yield 1; }
      fx.slash(sen.x, g - 22, ny.face, 1 + k, ICE8, 30); S.sfx('swing'); if (k < 2) { S.pose(sen, 'guard'); fx.spark(sen.x, g - 22, '#ffffff', 8, 2.6); S.sfx('block'); S.shake(2, 6); } else { S.hit(sen, { col: ICE8, heavy: true, shake: 6, stop: 8 }); S.pose(sen, 'stagger'); A.bigStand.cheer = 1; }
      yield 12; ny.face = -ny.face; S.pose(ny, 'guard'); sen.face = ny.x > sen.x ? 1 : -1; yield 8; }
    yield 20; A.bigStand.cheer = 0;
    // Kael at the rail
    S.shot(c.kael, 3.0, 0, 8); S.pose(c.kael, 'fist'); handSpark(S, c.kael, 40); S.sfx('zap'); yield 40; S.pose(c.kael, 'idle');
    S.frame([sen, ny], { frames: 0, zmax: 2.4 }); yield 14;
    yield* finish(S, ny, sen, { col: ICE8, kd: 26, line: '安静。诗已唱完。' });
    ended('sennyra', sen, ny); yield 20; S.flash('#fff', 8); yield 8;
  };
  MV.scene('e8_k_bout4', function* (S) { yield* bout4(S); });
  MV.scene('e8_k_bout4_end', function* (S) { yield* bout4(S, true); });

  // =================================================================== the score, the laugh, the last of Deepline
  MV.scene('e8_l_end', function* (S) {
    const A = arena(S, { music: 'tension', pose: { nami: 'cross', isolde: 'cross', brakk: 'cross' } }), c = A.c, g = A.g;
    S.flash('#fff', 14);
    // they start exactly where the bout ended (the duel records it): Sen down by the Sky's dais, Nyra standing over him
    const E = (MV._e4end && MV._e4end.sennyra) || { a: 452, b: 424 }, sen = c.sen, ny = c.nyra;
    // only the open floor is free (the ring, or the foot of the dais): each goes to the free stretch nearest where they fell,
    // keeping who is on which side
    const FR = [[180, 262], [388, 446]], reg = x => (Math.abs(x - 221) < Math.abs(x - 417) ? 0 : 1);
    let sx = E.a, nx = E.b; const rs = reg(sx), rn = reg(nx);
    sx = Math.max(FR[rs][0], Math.min(FR[rs][1], sx)); nx = Math.max(FR[rn][0], Math.min(FR[rn][1], nx));
    if (rs === rn && Math.abs(sx - nx) < 34) { const lo = FR[rs][0], hi = FR[rs][1], m = Math.max(lo + 17, Math.min(hi - 17, (sx + nx) / 2)), sl = E.a <= E.b; sx = m + (sl ? -17 : 17); nx = m + (sl ? 17 : -17); }
    sen.x = Math.round(sx); nx = Math.round(nx);
    ny.x = nx; ny.y = g; ny.z = 0; ny.scale = 1; ny.face = sen.x > nx ? 1 : -1; S.pose(sen, 'kneeldown'); sen.face = nx > sen.x ? 1 : -1;
    c.herald.x = HA + 6; c.herald.z = -1.2; c.herald.face = -1; c.boy.x = 112; c.boy.face = 1;
    S.frame([sen, ny], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x, S.cam.y, 2.8, 140, 'lin'); sen.tremble = 1; yield 70; sen.tremble = 0;
    board(S, 'r4', null, 300); yield 10; S.scoreboard.set({ sky: { pts: 2 }, deep: { out: ['nami', 'sen'] } });
    S.shot(c.herald, 2.2, 0, -10); push(S, 1.04, 300); yield 30;
    yield* say(S, c.herald, '天空层，两分。地表，一分。深线，一分。', her({ shot: false, k: 0 }));
    yield* say(S, c.herald, '深线……只剩一人。', her({ shot: false, cps: 10, k: 0, hold: -20 }));
    // the laugh: the big stand, and the floor with it; then the one man on the floor it is aimed at
    A.bigStand.cheer = 1; S.sfx('roar'); S.pose(c.pyra, 'cheer');
    S.camSet(330, g - 70, 1.3); S.camTo(316, g - 64, 1.45, 60, 'lin'); yield 36;
    c.kael.face = 1; S.shot(c.kael, 3.2, 0, 8); S.pose(c.kael, 'fist'); S.camTo(S.cam.x, S.cam.y, 3.4, 60, 'lin'); yield 34; S.pose(c.kael, 'idle');
    S.shot(c.pyra, 2.4, 0, 14);
    yield* say(S, c.pyra, '一个人？哈！今年也一样嘛。', { pose: 'cheer', shot: false, cps: 12 });
    // Nyra, over the man she has beaten, to the last of Deepline across the floor
    ny.face = -1; S.frame([sen, ny], { frames: 0, zmax: 2.7 });
    yield* say(S, ny, '只剩你一个了。你吵给谁听？', { shot: false, still: true, cps: 10 });
    c.kael.face = 1; S.shot(c.kael, 3, 0, 10);
    yield* say(S, c.kael, '给你们。', { pose: 'point', shot: false, cps: 8 });
    A.bigStand.cheer = 0; S.pose(c.pyra, 'idle');
    // she goes back up; he runs to Sen behind the line-up while the picture stays on the man left at the foot of the dais
    S.fork(function* () { yield* toDais(S, ny, g); S.pose(ny, 'cross'); });
    const kx = sen.x - 30 >= 176 ? sen.x - 30 : sen.x + 30;
    S.fork(function* () { yield 40; yield* lane(S, c.kael, kx, 2.2, 'run', null, { z: -1.55, near: 26 }); });
    S.shot(sen, 2.7, 0, (kx < sen.x ? -1 : 1) * 10); S.camTo(S.cam.x, S.cam.y, 2.85, 200, 'lin');
    while (Math.abs(c.kael.x - kx) > 0.5) yield 1; c.kael.face = sen.x > kx ? 1 : -1; S.pose(c.kael, 'offer'); yield 30;
    // this time a hand is taken
    S.frame([c.kael, sen], { frames: 0, zmax: 2.6 });
    yield* say(S, sen, '……手，借我。', { shot: false, cps: 7, hold: 10 });
    yield* MV.ep8.hand(S, c.kael);   // (played: this time a hand is taken)
    S.frame([c.kael, sen], { frames: 0, zmax: 2.8 }); S.pose(sen, 'kneelup'); yield 26; S.pose(sen, 'rise', 1); yield 16; S.pose(sen, 'idle'); S.pose(c.kael, 'idle'); sen.face = kx < sen.x ? -1 : 1;
    yield* say(S, sen, '凯尔。剩下的，你来翻。', { shot: false, cps: 9, to: c.kael });
    yield* say(S, c.kael, '嗯。', { shot: false, cps: 6, hold: 10 });
    // the two of them go back to their corner, behind the line-up
    laneGo(S, sen, 72, 0.8, 'walk', 'headdown', { z: -1.55, near: 12 }); S.fork(function* () { yield 24; yield* lane(S, c.kael, 176, 0.8, 'walk', null, { z: -1.55, near: 14 }); c.kael.face = 1; });
    // round five: Surface chooses
    board(S, 'r5', null, 170); S.shot(c.herald, 2.2, 0, 0); yield 20;
    yield* say(S, c.herald, '第五轮——地表选择。', her({ pose: 'point', shot: false }));
    S.shot(c.hollis, 2.4, 0, -8); yield* lane(S, c.hollis, RR + 6, 0.6, 'walk', null, { near: 16 }); c.hollis.face = -1; S.pose(c.hollis, 'think');
    yield* say(S, c.hollis, '地表，霍利斯。对手——', { shot: false, keep: true });
    S.pose(c.hollis, 'point'); S.shot(c.hollis, 2.7, 0, -14);
    yield* say(S, c.hollis, '深线，最后那个。', { shot: false, cps: 9, keep: true });
    boardSet(S, { bout: ['hollis', 'kael'] }, 130);
    A.bigStand.cheer = 1; S.sfx('roar'); S.cut([c.pyra, c.hollis], { zmax: 1.8 }); S.pose(c.pyra, 'cheer'); yield 70;
    while (Math.abs(c.kael.x - 176) > 0.5 || Math.abs(sen.x - 72) > 0.5) yield 1; sen.face = 1; c.kael.face = 1;
    // Kael walks out alone into the laugh
    S.scoreboard.hide(); S.frame([c.kael, P(RL, g)], { frames: 0, zmax: 2.2 }); S.camTo(RL - 10, S.cam.y, S.cam.z * 1.08, 120, 'lin'); yield* MV.ep8.out(S, c.kael, RL); c.kael.face = 1;
    S.shot(c.kael, 2.8, 0, 6); S.camTo(S.cam.x, S.cam.y, 3.2, 360, 'lin'); handSpark(S, c.kael, 1400); S.sfx('zap');
    yield* say(S, c.kael, '笑吧。', { shot: false, cps: 6, hold: 10, k: 0 });
    yield* say(S, c.kael, '粉碎场长大的。这个声音，我听了一辈子。', { shot: false, cps: 10, hold: 20, k: 0 });
    S.flash('#ffe27a', 6); S.sfx('zap'); fx.spark(c.kael.x + 8, g - 19, '#ffe27a', 10, 2); yield 30;
    // the one face in the arena that is not laughing: a real close-up on the boy, then the hand he is staring at
    c.boy.face = 1; S.pose(c.boy, 'idle', 0);
    S.shot(c.boy, 3.8, 0, 0); S.camTo(S.cam.x, S.cam.y, 4.1, 120, 'lin'); yield 80;
    // then out over the whole Bowl: the laughing stands, and one man with a spark in his hand alone in the middle of the floor
    S.shot(c.kael, 3.4, 0, 6); S.sfx('zap'); fx.spark(c.kael.x + 8, c.kael.y - 19, '#ffe27a', 6, 1); yield 40;
    A.bigStand.cheer = 1; S.camTo(240, g - 66, 1.15, 240, 'io'); humDown(S, c.boy);
    yield* say(S, c.boy, '♪ ……夜里，同一口——钟。 ♪', boy({ shot: false, cps: 8, hold: -20, k: 0 }));
    // the herald calls his name over the laugh; the laugh does not stop, and he steps up into it anyway
    c.herald.z = -1.2; c.herald.face = -1; S.pose(c.herald, 'armsup'); drum(S, 228);
    yield* say(S, c.herald, '第五轮——深线，凯尔！', her({ shot: false, cps: 11, hold: -30, k: 0 }));
    yield* MV.ep8.up(S, c.kael);
    S.shot(c.kael, 2.6, 0, 10); S.go(c.kael, RL + 10, 0.8, 'walk'); yield 30; while (Math.abs(c.kael.x - (RL + 10)) > 0.5) yield 1; c.kael.face = 1;
    S.pose(c.kael, 'guard'); S.sfx('land'); fx.dust(c.kael.x, g, 3, 1); S.shot(c.kael, 3.6, 0, 6); S.flash('#ffe27a', 6); S.sfx('zap'); fx.spark(c.kael.x + 8, g - 19, '#ffe27a', 12, 2); S.shake(3, 10); yield 26;
    // cut to black on the step
    S.sub = null; S.fadeCol = '#000'; S.fadeA = 1; S.music('silence'); yield 30;
    yield* S.card([{ text: '下一集', size: 40, col: '#cfc4e8', ls: 14, y: 400 }, { text: '大比 · 下', size: 130, col: '#ffe27a', ls: 30, y: 530 }, { text: 'NEXT · THE TOURNAMENT, PART TWO', size: 28, col: '#9a8ab8', ls: 8, y: 680 }], 200, { dim: 1, fin: 24, fout: 30 });
  });
  // what the played part uses; the jobs inside the scenes are written in js/story/ch08-stage.js
  const wait = function* () { yield 10; };
  MV.ep8 = Object.assign(MV.ep8 || {}, { token: wait, go: wait, hand: wait, up: wait, out: function* (S, kael, x) { yield* S.walk(kael, x, 0.6, 'walk'); } },
    { bowlSet, HOME, RL, RR, DAIS, SKX, steam, R });
})();
