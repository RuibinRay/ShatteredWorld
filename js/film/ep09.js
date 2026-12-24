'use strict';
// Shattered Worlds - The Hollow Crown, episode 9: THE TOURNAMENT, PART TWO, as scenes for story mode (chapter 9). The
// film's own scene scripts. Kael's four bouts (Hollis, Pyra, Nyra, Aldric) are played (js/story/boss-bowl.js), so the
// film's staged Hollis fight and its three live duels are cut out; what the film shows at the end of each bout stays.
// The words are the film's Chinese; the English is in js/film/ep09-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  const YEL = '#ffe27a', VIO = '#b48cff', ICE = '#bfe9ff', FIRE = '#ff8a3a', GOLD = '#ffd98a';

  // ---- small helpers (as in episode 4)
  // a slow push on whatever the camera holds once its own move has settled, so no shot stands still for a whole line
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 520, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({}, o || {}); if (o.k !== 0) push(S, o.k, o.kn); yield* S.say(who, text, o); };
  const her = (o) => Object.assign({ name: '司礼官', still: true }, o || {}), boy = (o) => Object.assign({ name: '侍者', still: true }, o || {});
  const stands = (o) => Object.assign({ name: '看台', shot: false, cps: 14, k: 0 }, o || {});
  const P = (x, y) => ({ x, y, scale: 1 });
  // the drum of the arena: one heavy beat, a shiver of dust from the roof
  const drum = (S, x) => { S.sfx('heavy'); S.shake(3, 10); fx.debris(x, S.gy(x) - 150, '#6a6a7a', 2); };
  // a dash that reads as a dash: crouch, dust, afterimages, dust where the feet bite again
  const dashTo = function* (S, a, x1, n) {
    const x0 = a.x, side = x1 > x0 ? 1 : -1; n = n || 10; a.face = side; S.pose(a, 'dash'); S.sfx('dash'); fx.dust(a.x, a.y, 3, -side);
    for (let i = 1; i <= n; i++) { const k = i / n; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (i % 2 === 1) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; }
    fx.dust(a.x, a.y, 3, side);
  };
  // one blow: wind-up, contact, follow-through. o: col, kind (slash), heavy, dx (push on the target), hurt (target pose)
  const blow = function* (S, at, df, anim, o) {
    o = o || {}; const side = df.x >= at.x ? 1 : -1; at.face = side; df.face = -side; S.pose(at, anim, 0); yield o.wind || 7; S.pose(at, anim, 1); S.sfx('swing');
    fx.slash((at.x + df.x) / 2, at.y - 22, side, o.kind || 1, o.col || '#ffffff', o.size || 28); yield 2;
    S.hit(df, { col: o.col || '#ffffff', heavy: !!o.heavy, shake: o.heavy ? 6 : 3, stop: o.heavy ? 8 : 4 }); S.pose(df, o.hurt || 'hurt'); df.x += side * (o.dx || 6); fx.dust(df.x, df.y, 2, side);
    yield o.hold || 12; S.pose(at, anim, 2); yield 6; S.pose(at, o.after || 'guard');
  };
  // little arcs crackling round a hand (the Storm Pierce asleep in Kael's hand). st.on = false stops it; st.k scales it
  const sparkHand = (S, a, o) => { o = o || {}; const st = { on: true, k: o.k || 1 }; S.addDraw((c, cx, cy, t) => { if (!st.on || a.hidden) return; const hx = Math.round(a.x + a.face * (o.dx == null ? 9 : o.dx) - cx), hy = Math.round(a.y - (o.dy == null ? 22 : o.dy) - cy);
      art.glow(c, hx, hy, 9 * st.k, o.col || YEL, 0.55); for (let i = 0; i < 5; i++) { if ((t + i * 3) % 7 > 3) continue; let x = hx, y = hy; const ang = (i * 1.3 + t * 0.37) % 6.28; c.fillStyle = i % 2 ? '#ffffff' : (o.col || YEL); for (let s = 0; s < 4 + i % 3; s++) { x += Math.round(Math.cos(ang + (s % 2 ? 0.7 : -0.7)) * 2 * st.k); y += Math.round(Math.sin(ang + (s % 2 ? 0.7 : -0.7)) * 2 * st.k); c.fillRect(x, y, 1, 1); } }
      c.fillStyle = '#ffffff'; c.fillRect(hx - 1, hy - 1, 2, 2); }, 6); return st; };
  // the champion's wreath: laurel leaves round the head, gold berries (episode 6 remembers it: 戴上花环的冠军)
  const wreath = (S, a, o) => { o = o || {}; const st = { on: true, a: o.a == null ? 1 : o.a }; S.addDraw((c, cx, cy, t) => { if (!st.on || a.hidden || st.a <= 0) return;
      c.save(); c.globalAlpha = st.a; const x = Math.round(a.x - a.face * 1 - cx), y = Math.round(a.y - (o.h || 38) * a.scale - cy);
      for (let i = 0; i < 14; i++) { const ang = Math.PI * (i / 13); const px = x + Math.round(-Math.cos(ang) * 6), py = y + Math.round(Math.sin(ang) * 1.5) - (i % 2);
        c.fillStyle = i % 2 ? '#3f8a34' : '#6cc04a'; c.fillRect(px - 1, py - 1, 2, 2); if (i % 4 === 1) { c.fillStyle = GOLD; c.fillRect(px, py - 2, 1, 1); } }
      c.restore(); }, 0.5); return st; };

  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // a waist-up close-up (S.shot 'close' frames the whole body at these sprite sizes); kneeling and seated actors sit lower
  const fc = (S, a, dx, z) => { const s = a.scale || 1, low = /^kneel|sit/.test(a.pose || '') ? 9 : 0; S.camSet(a.x + (dx || 0), a.y - (30 - low) * s, z || 5.2); };
  // a hand in close-up (the crackle in Kael's fist)
  const handShot = (S, a, z) => S.camSet(a.x + a.face * 7, a.y - 15, z || 6.4);
  // cherry petals drifting down past someone (st.on)
  const petals = (S, a) => { const st = { on: false, n: 0 }; S.addDraw((c, cx, cy, t) => { if (!st.on) return; for (let i = 0; i < 14; i++) { const k = ((t * 0.35 + i * 23) % 80) / 80, x = Math.round(a.x - 30 + ((i * 37) % 64) + Math.sin(t * 0.04 + i) * 4 - cx), y = Math.round(a.y - 64 + k * 70 - cy);
      R(c, i % 3 ? '#ffb7d0' : '#ffe0ec', x, y, 2, 1); if (i % 2) R(c, '#e88aa8', x + 1, y + 1, 1, 1); } }, 1.4); return st; };
  // the ledger in close-up, full screen: Hollis's columns; o.rows [[text, col]]; st.n rows shown, st.a alpha
  const ledger = (S, rows, title) => { const st = { a: 0, n: 0 }; S.overs.push(c => { if (st.a <= 0) return; c.save(); c.globalAlpha = st.a; c.fillStyle = '#120c08'; c.fillRect(0, 0, 1920, 1080);
      c.fillStyle = '#3a2414'; c.fillRect(300, 80, 1320, 920); c.fillStyle = '#e4d6b4'; c.fillRect(330, 110, 1260, 860); c.fillStyle = '#cdbd98'; for (let y = 250; y < 940; y += 90) c.fillRect(380, y, 1160, 3); c.fillStyle = '#b02a2a'; c.fillRect(560, 130, 3, 820);
      MV.txt(c, title || '账', 960, 200, 70, '#3a2414', { ls: 12 }); rows.forEach((r, i) => { if (i >= st.n) return; MV.txt(c, r[0], r[2] || 1000, 340 + i * 150, r[3] || 64, r[1] || '#2a1a10', { ls: 6 }); }); c.restore(); }); return st; };
  // the Skylift cable rising behind the Bowl, and on it the Ark's gold glass box with a small man in it (as in episode 8)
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
  // a hummed note drifting off a singer: dir 1 floats up, -1 sinks (the anthem's last note, sung wrong)
  const note = (S, x, y, dir, col, n) => { const st = { t: 0 }; n = n || 90; S.addDraw((c, cx, cy) => { if (st.t > n) return; st.t++; const k = st.t / n, X = Math.round(x - cx + k * 7), Y = Math.round(y - cy - dir * k * 16);
    c.globalAlpha = k < 0.75 ? 1 : Math.max(0, (1 - k) / 0.25); R(c, col, X, Y, 3, 2); R(c, col, X + 2, Y - 6, 1, 7); R(c, col, X + 3, Y - 6, 2, 1); R(c, col, X + 4, Y - 5, 1, 1); c.globalAlpha = 1; }, 3); };
  const humDown = (S, a, col) => S.fork(function* () { const hx = () => a.x + a.face * 5, hy = () => a.y - 40 * (a.scale || 1); note(S, hx(), hy(), 1, '#e8ecf4', 80); yield 30; note(S, hx() + 2, hy() - 3, 1, '#e8ecf4', 80); yield 34; note(S, hx() + 4, hy() - 8, -1, col || VIO, 110); });
  // the whole Bowl singing: gold notes rising out of the stands, the last ones climbing highest
  const anthemUp = (S, x0, x1, y, n) => S.fork(function* () { for (let i = 0; i < n; i++) { note(S, x0 + ((i * 53) % Math.max(1, x1 - x0)), y - (i % 3) * 6, 1, i % 4 ? GOLD : '#ffffff', 100 + (i % 3) * 20); yield 7; } });
  // the Ark's box is gold glass: gold frames over the window, a warm cast on the room
  function goldBox(S, g) {
    S.tint('#ffc860', 0.07, 1);
    S.addDraw((c, cx, cy) => { const y0 = Math.round(g - 170 - cy), y1 = Math.round(g - 8 - cy);
      for (const x of [180, 262, 344, 426]) { const X = Math.round(x - cx); R(c, '#5a3e10', X - 3, y0, 7, y1 - y0); R(c, '#c8962a', X - 2, y0, 5, y1 - y0); R(c, '#ffe08a', X - 2, y0, 1, y1 - y0); }
      R(c, '#c8962a', Math.round(170 - cx), y0, 270, 3); R(c, '#ffe08a', Math.round(170 - cx), y0, 270, 1);
      c.fillStyle = 'rgba(255,200,90,0.06)'; c.fillRect(Math.round(170 - cx), y0, 270, y1 - y0); }, -1.9);
  }

  // Pell wears his mask in gold, so he never reads as the faceless spy he names
  const recol = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { if (p[i + 3] > 200 && Math.abs(p[i] - 0xf0) < 5 && Math.abs(p[i + 1] - 0xe6) < 5 && Math.abs(p[i + 2] - 0xd8) < 5) { p[i] = 0xe0; p[i + 1] = 0xa8; p[i + 2] = 0x38; } } x.putImageData(d, 0, 0); return c; };
  const pellSheet = () => { try { const s = art.sheets.pell; if (!s) return 'pell'; SW.mvSheet('pell', 'kneel'); const t = art.sheets['pell~']; if (!art.sheets.pellg || art.sheets.pellg.base !== s.img) { art.sheets.pellg = Object.assign({}, s, { img: recol(s.img), base: s.img }); if (t) art.sheets['pellg~'] = Object.assign({}, t, { img: recol(t.img), src: art.sheets.pellg.img }); } return 'pellg'; } catch (e) { return 'pell'; } };
  // ---- the arena (episode 4's set): Deepline's bare corner on the left by a rusty water barrel; Surface on the right; the Sky
  // stands ABOVE them on a white dais. The bouts are fought in the middle.
  const HOME = { kael: 40, sen: 76, nami: 112, pyra: 310, hollis: 340, brakk: 370, aldric: 402, nyra: 428, isolde: 454 };
  const SKY = ['aldric', 'nyra', 'isolde'], DEEP = ['kael', 'sen', 'nami'];
  const DAIS = { x0: 386, x1: 467, h: 16 };
  const dais = (S, g, off) => S.addDraw((c, cx, cy) => {
    const x0 = DAIS.x0 + (off || 0) - cx, w = DAIS.x1 - DAIS.x0, h = DAIS.h, top = g - h - cy;
    c.fillStyle = '#5a6088'; c.fillRect(x0 - 12, top + 8, 12, h - 8); c.fillStyle = '#c8cef0'; c.fillRect(x0 - 12, top + 8, 12, 1);
    c.fillStyle = '#9ca4cc'; c.fillRect(x0, top, w, h); c.fillStyle = '#eef0ff'; c.fillRect(x0, top, w, 2); c.fillStyle = '#6a7098'; c.fillRect(x0, top + h - 2, w, 2);
    c.fillStyle = '#7c84ae'; for (let x = 8; x < w; x += 16) c.fillRect(x0 + x, top + 3, 1, h - 5);
    c.fillStyle = '#2c4f8f'; c.fillRect(x0 + 22, top + 2, 36, h - 5); c.fillStyle = '#3b66ad'; c.fillRect(x0 + 23, top + 2, 34, h - 7);
    c.fillStyle = '#ffd98a'; c.fillRect(x0 + 22, top + h - 4, 36, 1); c.fillRect(x0 + 38, top + 5, 4, 4); c.fillStyle = '#fff6d8'; c.fillRect(x0 + 39, top + 6, 2, 2);
  }, -1.6);
  const bowlSet = (S, g, o) => { o = o || {}; dais(S, g); skylift(S, g); return S.props([
      ['stands', 92, { w: 150, rows: 3, z: -3, fill: o.deepFill || 0.3, cols: ['#3fb7a8', '#2a6f8a'] }],
      ['stands', 336, { w: 250, rows: 4, z: -3, fill: 1, cols: ['#3b66ad', '#e8ecff', '#d8a23a', '#b0502a'], flags: true }],
      ['barrier', 240, { w: 448, z: -2 }],
      ['lights', 22, { w: 436, h: 106, h2: 106, sag: 18, z: -2.2 }],
      ['sign', 228, { text: '三层大比', vert: false, h: 96, post: false, neon: true, col: '#1a1430', tc: '#ffd98a', z: -2.2 }],
      ['banner', 150, { col: 'teal', sym: 'deep', z: -2.4 }], ['banner', 288, { col: 'gold', sym: 'surface', z: -2.4 }], ['banner', 428, { col: '#3b66ad', sym: 'sky', z: -2.4 }],
      ['torch', 20, { z: -1.8 }], ['torch', 470, { z: -1.8 }],
      ['barrel', 152, { col: 'rust', z: -1.2 }], ['puddle', 158, { w: 20 }],
      ['rack', 286, { w: 28, z: -1.7, weapons: ['spear', 'axe'] }], ['barrel', 168, { col: 'steel', z: -1.3, v: 2 }],
      ['crate', 6, { n: 2, z: 1 }], ['crate', 476, { n: 1, z: 1 }]
    ]); };
  function arena(S, o) {
    o = o || {}; S.open('pit', { fade: o.fade || 26 }); S.bounds(14, 466); const g = S.gy(240); S.music(o.music || 'tension');
    const pr = bowlSet(S, g, o);
    const c = {};
    // Deepline's few friends at the rail
    c.rook = S.add('rook', { x: 22, y: g - 4, flat: true, z: -2.5, scale: 0.88, face: 1 });
    c.ferra = S.add('ferra', { x: 58, y: g - 4, flat: true, z: -2.5, scale: 0.88, face: 1 });
    c.sable = S.add('sable', { x: 94, y: g - 4, flat: true, z: -2.5, scale: 0.88, face: 1 });
    Object.keys(HOME).forEach(id => { const sky = SKY.includes(id); c[id] = S.add(id, { x: HOME[id], y: sky ? g - DAIS.h : g, flat: true, z: sky ? -1.5 : 0, scale: sky ? 0.92 : 1, face: DEEP.includes(id) ? 1 : -1 }); });
    c.herald = S.add('herald', { sheet: 'guard', x: 228, z: -1, face: 1, team: 'h' });
    c.boy = S.add('boy', { sheet: 'kid', x: 134, z: -1, face: 1, team: 'h', pf: 0 });
    if (o.pose) Object.keys(o.pose).forEach(id => S.pose(c[id], o.pose[id]));
    if (o.out) o.out.forEach(id => { c[id].hidden = true; });
    const A = { c, g, deepStand: pr[0], bigStand: pr[1] }; if (c.sen.pose === 'sit') seat(S, A, c.sen);
    return A;
  }
  // put a warrior on the arena floor (Sky warriors come down off the dais)
  const floor = (A, id, x, face, pose) => { const a = A.c[id]; a.x = x; a.y = A.g; a.z = 0; a.scale = 1; a.face = face; return a; };
  const leap = (S, a, x, g) => { a.z = 0; S.tween(a, { scale: 1 }, 30, 'lin'); S.sfx('dash'); return S.jumpTo(a, x, g, 50, 40); };
  // the board after each bout
  const B = {
    r5: { sky: { pts: 2, out: ['isolde'] }, surface: { pts: 1, out: ['brakk'] }, deep: { pts: 1, out: ['nami', 'sen'] }, turn: 'surface', round: 5 },
    r6: { sky: { pts: 2, out: ['isolde'] }, surface: { pts: 1, out: ['brakk', 'hollis'] }, deep: { pts: 2, out: ['nami', 'sen'] }, turn: 'deep', round: 6 },
    r7: { sky: { pts: 2, out: ['isolde'] }, surface: { pts: 1, out: ['brakk', 'hollis', 'pyra'] }, deep: { pts: 3, out: ['nami', 'sen'] }, turn: 'sky', round: 7 },
    r8: { sky: { pts: 2, out: ['isolde', 'nyra'] }, surface: { pts: 1, out: ['brakk', 'hollis', 'pyra'] }, deep: { pts: 4, out: ['nami', 'sen'] }, turn: 'deep', round: 8 }
  };
  const board = (S, k, extra) => S.scoreboard(Object.assign(JSON.parse(JSON.stringify(B[k])), extra || {}));
  const noClinch = (S, A, Bb, gap) => { gap = gap || 22; const pa = A.p, pb = Bb.p; if (pa && pb && !pa.held && !pb.held && pa.state !== 'ult' && pb.state !== 'ult' && pa.onGround && pb.onGround) { const d = pb.x - pa.x; if (Math.abs(d) < gap) { const s = d >= 0 ? 1 : -1, q = Math.min(2.5, (gap - Math.abs(d)) / 2); pa.x -= s * q; pb.x += s * q; } } };

  // ---- the Director's box above the stands (episode 4's set): the Engine's gauge on the wall
  function box(S, v0) {
    S.open('spire', { fade: 24 }); S.bounds(170, 480); const g = S.gy(320); S.music('dread');
    S.props([
      ['pipe', 200, { w: 90, h: 16, steam: true, z: -1 }], ['valve', 260, { z: -1 }],
      ['sign', 186, { text: '哈尔西恩', h: 78, neon: true, tc: '#7ff0ff', col: '#0e1a2a', z: -1.5 }],
      ['banner', 420, { col: '#3b66ad', sym: 'sky', z: -1.5 }], ['hanglight', 320, { top: 150, h: 92 }],
      ['crate', 456, { n: 1, z: 1 }], ['cable', 180, { w: 300, h: 140, h2: 130, n: 1, z: -2 }]
    ]);
    const gauge = { v: v0 }, GX = 372, GY = g - 62;
    S.addDraw((c, cx, cy, t) => { const x = GX - cx, y = GY - cy; c.fillStyle = '#1a2030'; c.fillRect(x - 15, y - 13, 30, 22); c.fillStyle = '#5a6a88'; c.fillRect(x - 15, y - 13, 30, 1); c.fillRect(x - 15, y + 8, 30, 1);
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8), r = 10; c.fillStyle = i > 5 ? '#ff5a4a' : '#7ff0ff'; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + 4 + Math.sin(a) * r), 1, 1); }
      const v = Math.min(1, gauge.v + Math.sin(t * 0.21) * 0.02), a = Math.PI * (1 + v); c.fillStyle = v > 0.72 ? '#ff5a4a' : '#ffd98a'; for (let r = 0; r < 9; r++) c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + 4 + Math.sin(a) * r), 1, 1);
      art.glow(c, x, y, 18, v > 0.72 ? '#ff5a4a' : '#7ff0ff', 0.25); }, -1.2);
    goldBox(S, g);
    const dir = S.add('director', { sheet: 'director', x: 330, face: 1, team: 'h' });
    // by the door, Pell: the Director's ears
    const pell = S.add('pell', { sheet: pellSheet(), x: 286, face: 1, pose: 'cross', z: -0.6 }); pell.noAim = true;
    return { g, gauge, dir, GX, GY, pell };
  }

  // ======================================================================== cold open: one left, and the laugh
  MV.scene('e9_a_open', function* (S) {
    const A = arena(S, { fade: 40, music: 'tension', pose: { isolde: 'cross', brakk: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, hol = c.hollis; kael.x = 160; kael.face = 1; hol.x = 292; hol.face = -1; S.pose(hol, 'point'); c.herald.x = 316; c.boy.x = 96;
    seat(S, A, c.sen);
    board(S, 'r5', { bout: ['hollis', 'kael'] });
    A.bigStand.cheer = 1; S.sfx('roar'); S.pose(c.pyra, 'cheer');
    S.camSet(330, g - 78, 1.25); S.camTo(300, g - 64, 1.42, 320, 'lin'); S.place('石碗', '第五轮 · 地表霍利斯 对 深线凯尔'); yield 100;
    S.fork(function* () { yield 60; S.scoreboard.hide(); });
    yield* say(S, 'crowd', '深线，滚回你的管子里去！', stands());
    // the corner: Nami, arms folded; Kael does not turn round
    S.cut([c.nami, kael], { zmax: 2.6 }); push(S, 1.05, 400); S.pose(c.nami, 'cross');
    yield* say(S, c.nami, '四个，对你一个。', { pose: 'cross', shot: false, keep: true, to: kael });
    S.shot(kael, 3.4, 0, 4); push(S, 1.06, 300);
    yield* say(S, kael, '嗯。他们人少，吃亏。', { shot: false, cps: 11 });
    S.emote(c.nami, '...', 50); S.cut([c.sen, c.nami], { zmax: 2.8, margin: 30 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 90, 'lin'); yield 60;
    // the ledger keeper walks down to him, counting on his fingers
    A.bigStand.cheer = 0; S.pose(c.pyra, 'idle');
    S.cut([kael, hol], { zmax: 2.0 }); S.pose(hol, 'idle'); yield* S.walk(hol, 222, 0.6, 'walk'); hol.face = -1;
    fc(S, hol, -6, 5.0); push(S, 1.04, 300);
    yield* say(S, hol, '地表两个，天上两个。', { pose: 'think', shot: false });
    // the board, big: four names still standing between him and five
    const bd = { a: 0 }; S.overs.push(c => { if (bd.a <= 0) return; c.save(); c.globalAlpha = bd.a; c.fillStyle = '#0a0814'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#1a1430'; c.fillRect(260, 140, 1400, 800); c.fillStyle = '#ffd98a'; c.fillRect(260, 140, 1400, 6);
      MV.txt(c, '三层大比 · 第五轮', 960, 230, 56, '#ffd98a', { ls: 10 }); [['地表 ', '霍利斯', '派拉'], ['天空', '妮拉', '奥德瑞']].forEach((r, i) => { MV.txt(c, r[0], 520, 400 + i * 200, 64, i ? '#bcd0ff' : '#ffc890', { ls: 8 }); MV.txt(c, r[1], 900, 400 + i * 200, 72, '#ffffff', { ls: 8 }); MV.txt(c, r[2], 1300, 400 + i * 200, 72, '#ffffff', { ls: 8 }); });
      MV.txt(c, '深线 · 凯尔  —  还要连赢四场', 960, 850, 50, '#7affd8', { ls: 6 }); c.restore(); });
    S.tween(bd, { a: 1 }, 10, 'lin');
    yield* say(S, hol, '你得连赢四场。', { shot: false, cps: 10, k: 0 });
    S.tween(bd, { a: 0 }, 10, 'lin'); yield 10;
    fc(S, kael, 6, 5.4); push(S, 1.04, 300); S.emote(kael, '?', 40);
    yield* say(S, kael, '才四个？我还以为得打九个。', { pose: 'talk2', shot: false });
    // the ledger: ninety-six years, and the Deepline column never shows two wins in a row
    const lg = ledger(S, [['第一年 …… 深线 输', '#2a1a10'], ['第四十年 …… 深线 赢一场', '#2a1a10'], ['第九十六年 …… 深线 连胜：零', '#8a1a1a']], '九十六年 · 三层大比');
    S.tween(lg, { a: 1 }, 12, 'lin'); S.fork(function* () { for (let i = 1; i <= 3; i++) { yield 26; lg.n = i; S.sfx('blip', 500 + i * 80); } });
    yield* say(S, hol, '九十六年的账上，深线从没连赢过两场。账本，不骗人。', { shot: false, k: 0 });
    S.tween(lg, { a: 0 }, 12, 'lin'); yield 12;
    fc(S, kael, 4, 5.8); S.camTo(S.cam.x, S.cam.y, 6.2, 200, 'lin');
    yield* say(S, kael, '那它还没见过我。', { shot: false, cps: 10 });
    // the herald's drum; they square up
    S.shot(c.herald, 2.1, 0, 0); S.pose(c.herald, 'armsup'); c.herald.face = -1;
    yield* say(S, c.herald, '第五轮——开始！', her({ shot: false, cps: 10, hold: -30 }));
    drum(S, 228); S.pose(hol, 'guard'); S.pose(kael, 'guard'); S.cut([kael, hol], { zmax: 2.2 }); yield 30; S.flash('#fff', 8); yield 10;
    yield* S.close(24);
    yield* S.title(9, '大比·下', 'EPISODE 9 · THE TOURNAMENT, PART TWO');
  });

  // ======================================================================== bout 5 (staged): the ledger keeper counts
  MV.scene('e9_b2_floor', function* (S) {
    const A = arena(S, { fade: 8, music: 'battle', pose: { isolde: 'cross', brakk: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, hol = c.hollis; kael.x = 262; kael.face = -1; hol.x = 226; hol.face = 1; S.pose(kael, 'guard'); S.pose(hol, 'stagger'); c.boy.x = 96;
    c.herald.x = 334; c.herald.z = -1.4; c.pyra.x = 360; c.pyra.z = -0.6; c.brakk.x = 386; c.brakk.z = -0.7;
    const HC = MV.colOf2('hollis'), KC = YEL;
    // the junk totem with the storm-eye on the car-door plate, driven into a crack in the floor between the old man's roots
    S.addDraw((cc, cx, cy, t) => { const x = Math.round(kael.x - 11 - cx), y = Math.round(g - cy); R(cc, '#2a2420', x - 1, y - 20, 3, 20); R(cc, '#6a5a48', x, y - 20, 1, 20); R(cc, '#3a3f4a', x - 5, y - 27, 11, 8); R(cc, '#7c8494', x - 4, y - 26, 9, 6); R(cc, (t >> 3) % 2 ? YEL : '#ffffff', x - 2, y - 24, 5, 1); R(cc, '#1a1408', x, y - 24, 1, 1); art.glow(cc, x, y - 23, 8, YEL, 0.3); }, 0.4);
    S.cut([kael, hol], { zmax: 2.3 }); yield 16;
    // the finish (his ultimate, Thunder Floor): no lightning from the sky; the fist goes into the boards and the floor itself
    // carries the thunder to the old man's feet, then throws him
    S.pose(kael, 'charge'); S.aura(kael, KC, 50); S.sfx('charge'); const hd = sparkHand(S, kael, { k: 1.2 });
    S.shot(kael, 'close', 18, -10, 'out'); S.speed = 0.4; S.speedLines(true, KC); yield 22; S.speed = 1; S.speedLines(false);
    S.cutin('kael', 56, { side: 'r' }); S.tint('#1a1408', 0.4, 10); yield 40;
    S.cut([kael, hol], { zmax: 2.7 }); S.pose(hol, 'guard'); S.pose(kael, 'a4', 0); yield 5; S.pose(kael, 'a4', 1); hd.on = false; S.impact(3); S.sfx('heavy'); S.shake(5, 12);
    const X0 = kael.x - 10, X1 = hol.x, crack = { k: 0, a: 1 };
    S.addDraw((cc, cx, cy, t) => { if (crack.a <= 0) return; cc.save(); cc.globalAlpha = crack.a; const n = Math.max(1, Math.round(Math.abs(X1 - X0) / 3)), m = Math.round(n * crack.k);
      for (let i = 0; i <= m; i++) { const x = Math.round(X0 + (X1 - X0) * i / n - cx), y = Math.round(g - cy + ((i * 5) % 3) - 1); cc.fillStyle = (i + (t >> 1)) % 3 ? YEL : '#ffffff'; cc.fillRect(x, y, 3, 1); if (i % 4 === 0) { cc.fillRect(x + 1, y - 1 - (i % 3), 1, 1 + (i % 3)); art.glow(cc, x, y, 5, YEL, 0.35); } }
      cc.restore(); }, 0.6);
    S.speed = 0.35; S.speedLines(true, KC); S.tween(crack, { k: 1 }, 12, 'lin');
    for (let i = 0; i < 4; i++) { const x = X0 + (X1 - X0) * (i + 1) / 4; fx.ring(x, g - 2, KC, 2, 14, 10); fx.debris(x, g - 2, '#6a6a7a', 1); yield 3; }
    S.blast(hol.x, g - 8, KC, 64, true); fx.ring(hol.x, g, KC, 4, 56, 18); fx.spark(hol.x, g - 10, '#ffffff', 16, 3); fx.debris(hol.x, g - 4, '#7a6a5a', 3);
    S.hit(hol, { col: KC, heavy: true, shake: 10, stop: 12 }); S.camTo(S.cam.x - 14, S.cam.y, S.cam.z * 1.12, 40, 'out');
    S.knock(hol, -52, 22, 36, 'fallen'); yield 30; S.speed = 1; S.speedLines(false); S.tint('#1a1408', 0, 24); S.tween(crack, { a: 0 }, 50, 'lin'); yield 24; S.pose(kael, 'idle');
    S.cut([hol, kael], { zmax: 2.4 }); push(S, 1.05, 260);
    yield* say(S, kael, '老头，这一笔——记深线。', { shot: false, cps: 12 });
    yield 20;
  });

  // ======================================================================== after bout 5; Deepline chooses Pyra
  MV.scene('e9_c_pick6', function* (S) {
    const A = arena(S, { fade: 16, music: 'calm', pose: { isolde: 'cross', brakk: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, hol = c.hollis; kael.x = 258; kael.face = -1; hol.x = 158; hol.face = 1; S.pose(hol, 'fallen'); c.herald.x = 300; c.boy.x = 230; c.boy.z = -1.4; c.boy.face = -1;
    board(S, 'r5', { bout: ['hollis', 'kael'] });
    S.camSet(240, g - 64, 1); S.camTo(236, g - 60, 1.08, 200, 'lin'); yield 30;
    S.scoreboard.set({ deep: { pts: 2 }, surface: { out: ['brakk', 'hollis'] }, bout: null, turn: 'deep', round: 6 });
    yield* say(S, c.herald, '深线，得一分。', her({ shot: false }));
    S.scoreboard.hide();
    // he offers a hand; the old man gets up on his own
    S.cut([hol, kael], { zmax: 2.6 }); push(S, 1.03, 300); yield* S.walk(kael, 194, 0.7, 'walk'); kael.face = -1; S.pose(kael, 'offer'); yield 40;
    S.shot(hol, 'close', 0, 10); yield 20; S.pose(hol, 'kneel'); yield 26; S.pose(hol, 'rise', 1); yield 14; S.pose(hol, 'idle'); hol.face = 1;
    yield* say(S, hol, '欠的，我自己记。用不着你扶。', { shot: false, cps: 11 });
    S.cut([hol, kael], { zmax: 2.4 }); S.pose(kael, 'idle'); S.go(hol, HOME.hollis, 0.6, 'walk'); around(S, hol, [kael, c.boy], g); yield 70;
    // the stands, a little less sure of themselves; he shows them his corner
    S.camSet(330, g - 78, 1.3); S.camTo(320, g - 70, 1.36, 200, 'lin');
    yield* say(S, 'crowd', '……运气。', stands({ cps: 8 }));
    S.shot(kael, 'mid', 0, 10); kael.face = 1; S.pose(kael, 'point'); S.sfx('swing'); yield 70; S.pose(kael, 'idle');
    // at the barrier, the arena boy lifts the same hand the same way
    S.music('threat'); S.shot(c.boy, 3.2, 0, 0); S.camTo(S.cam.x, S.cam.y, 3.5, 220, 'lin'); yield 60;
    c.boy.face = 1; S.pose(c.boy, 'point'); yield 60; S.pose(c.boy, 'idle', 0); yield 30;
    // round six: Deepline chooses
    S.music('tension'); board(S, 'r6'); c.boy.hidden = true;
    S.cut([kael, c.sable, c.ferra], { zmax: 2.2, margin: 30 }); S.go(kael, 172, 0.9, 'walk'); yield 60; kael.face = -1;
    S.cut([kael, c.sable], { zmax: 2.6, margin: 30 }); push(S, 1.04, 300);
    yield* say(S, c.sable, '深线就剩你了。选谁，你定。', { pose: 'cross', shot: false, keep: true });
    S.scoreboard.hide();
    // he looks across: the Sky on its dais, quiet; the Surface bench, not quiet at all
    kael.face = 1; S.cut([c.aldric, c.nyra, c.isolde], { zmax: 2.5, margin: 24 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 70;
    S.cut([c.pyra, hol, c.brakk], { zmax: 2.5, margin: 24 }); push(S, 1.04, 300);
    yield* say(S, c.pyra, '看什么看？选我啊！', { pose: 'shout', shot: false, cps: 14 });
    S.shot(kael, 'close', 0, 8); push(S, 1.05, 200);
    yield* say(S, kael, '深线，凯尔。对手——地表，派拉。', { pose: 'point', shot: false, cps: 11 });
    S.scoreboard.set({ show: true, bout: ['kael', 'pyra'] });
    S.cut([hol, c.brakk], { zmax: 2.6, margin: 24 }); push(S, 1.04, 300);
    yield* say(S, hol, '先清地表，再算天上。……这小子，会算账。', { pose: 'think', shot: false, cps: 11 });
    // she takes the floor in one jump; he walks out to meet her
    S.scoreboard.hide(); S.camSet(232, g - 60, 1.3); S.jumpTo(c.pyra, 256, g, 40, 30); S.sfx('dash'); yield 16; S.go(kael, 196, 1.0, 'walk'); yield 90; c.pyra.face = -1; yield 20; kael.face = 1;
    // face to face, one at a time
    fc(S, c.pyra, -6, 5.0); push(S, 1.04, 300);
    yield* say(S, c.pyra, '我烧了伊索德的羽毛。你的头发，够我烧多久？', { pose: 'talk2', shot: false });
    fc(S, kael, 6, 5.2); push(S, 1.05, 260); S.pose(kael, 'cross');
    yield* say(S, kael, '试试。粉碎场的东西，都在火里滚过。', { shot: false }); S.pose(kael, 'idle');
    // even now her eyes go up to the gold box on the cable, the way you check a door somebody is about to come through
    fc(S, c.pyra, -6, 5.4); yield 10; S.pose(c.pyra, 'lookup'); yield 30;
    S.camSet(SKX, g - 140, 4.2); S.camTo(SKX, g - 142, 4.5, 60, 'lin'); yield 50;
    fc(S, c.pyra, -6, 5.4); S.pose(c.pyra, 'headdown'); yield 24; S.pose(c.pyra, 'idle');
    // he takes a step in and says it quietly
    S.cut([kael, c.pyra], { zmax: 3.0 }); S.fork(function* () { yield* S.walk(kael, 206, 0.5, 'walk'); S.pose(kael, 'idle'); }); yield 30;
    fc(S, kael, 6, 5.6); push(S, 1.04, 300);
    yield* say(S, kael, '嘿。它碰不了你。在这儿不行——休战。', { pose: 'talk', shot: false });
    // her hand: the fire comes up in it before her face does
    const fl = S.fork(function* () { for (let i = 0; i < 40; i++) { fx.spark(c.pyra.x + c.pyra.face * 8, c.pyra.y - 20, i % 3 ? FIRE : '#ffd24a', 2, 1); yield 4; } });
    handShot(S, c.pyra, 6.0); S.pose(c.pyra, 'charge'); S.sfx('charge'); yield 36;
    fc(S, c.pyra, -6, 5.8); S.emote(c.pyra, 'anger', 40);
    yield* say(S, c.pyra, '……闭嘴。打。', { shot: false, cps: 8, pose: 'charge', keep: true });
    S.aura(c.pyra, FIRE, 40); S.pose(kael, 'guard'); S.cut([kael, c.pyra], { zmax: 2.4 }); yield 30; S.flash(FIRE, 10); yield 8;
  });
  // ======================================================================== after bout 6: the Surface is out; the Sky chooses
  MV.scene('e9_e_surfout', function* (S) {
    const A = arena(S, { fade: 14, music: 'calm', pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, py = c.pyra; kael.x = 200; kael.face = 1; py.x = 252; py.face = -1; S.pose(py, 'kneel'); c.herald.x = 290; c.boy.x = 96;
    board(S, 'r6', { bout: ['kael', 'pyra'] });
    // he won, and it cost him: both are down on one knee, and his sleeve is still smoking
    S.pose(kael, 'kneel'); kael.face = 1; py.tremble = 1;
    const burn = { on: true }; S.addDraw((cc, cx, cy, t) => { if (!burn.on) return; const x = Math.round(kael.x - 4 * kael.face - cx), y = Math.round(kael.y - 20 - cy);
      for (let i = 0; i < 6; i++) { const k = ((t * 0.6 + i * 9) % 40) / 40; art.glow(cc, x + Math.sin(i * 2 + t * 0.05) * 3, y - k * 22, 3 + k * 6, '#9a9aa6', 0.35 * (1 - k)); }
      if ((t >> 2) % 3) { cc.fillStyle = (t >> 3) % 2 ? FIRE : '#ffd24a'; cc.fillRect(x - 1, y + 1, 2, 2); } }, 1);
    S.cut([kael, py], { zmax: 2.6 }); push(S, 1.04, 260); yield 30;
    S.shot(kael, 3.2, 0, 6); kael.tremble = 1; S.sfx('hit'); fx.spark(kael.x - 4, kael.y - 20, FIRE, 6, 1); yield 50; kael.tremble = 0; py.tremble = 0;
    S.scoreboard.set({ deep: { pts: 3 }, surface: { out: ['brakk', 'hollis', 'pyra'] }, bout: null, turn: 'sky', round: 7 });
    S.camSet(240, g - 64, 1); S.camTo(240, g - 62, 1.08, 240, 'lin');
    yield* say(S, c.herald, '深线，三分。地表——全员出局。', her({ shot: false }));
    yield* say(S, 'crowd', '……深线，三分？', stands({ cps: 9 }));
    S.scoreboard.hide();
    // she gets up
    S.cut([kael, py], { zmax: 2.6 }); push(S, 1.04, 300); S.pose(py, 'rise', 1); S.pose(kael, 'rise', 1); yield 14; S.pose(py, 'idle'); S.pose(kael, 'idle');
    S.shot(py, 3.4, 0, -2); push(S, 1.05, 240);
    yield* say(S, py, '下回，我烧旺一点。', { shot: false });
    S.shot(kael, 3.4, 0, 4); push(S, 1.05, 240);
    yield* say(S, kael, '下回我带水。', { pose: 'think', shot: false, cps: 10 });
    burn.on = false;
    S.cut([kael, py], { zmax: 2.4 }); S.go(py, HOME.pyra, 0.8, 'walk'); yield 60;
    // the mountain takes notice
    S.shot(c.brakk, 3.3, 0, 2); push(S, 1.05, 300);
    yield* say(S, c.brakk, '山被雷劈过一回，就记得雷长什么样。', { pose: 'cross', shot: false, cps: 10, keep: true });
    // round seven: the Sky chooses, and on the dais they do not agree
    S.music('tension'); S.scoreboard.set({ show: true });
    S.shot(c.herald, 2.1, 0, 0); c.herald.face = 1;
    yield* say(S, c.herald, '第七轮——天空层选择！', her({ pose: 'point', shot: false }));
    S.scoreboard.hide(); yield 22; S.shot(c.aldric, 3.4, 0, 2); push(S, 1.04, 300); c.aldric.face = 1;
    yield* say(S, c.aldric, '按誓约，该我先上。', { shot: false, to: c.nyra });
    c.nyra.face = -1; S.shot(c.nyra, 3.4, 0, -2); push(S, 1.04, 260);
    yield* say(S, c.nyra, '誓约里没写顺序。', { shot: false, still: true, cps: 11 });
    S.shot(kael, 3.4, 0, 4); S.pose(kael, 'lookup'); yield 50; S.pose(kael, 'idle');
    c.nyra.face = -1; S.shot(c.nyra, 3.6, 0, -2); push(S, 1.05, 260);
    yield* say(S, c.nyra, '他的雷，拍子是乱的。我去把它对齐。', { shot: false, still: true, cps: 11 });
    // she steps off the dais
    S.cut([c.nyra, P(258, g)], { zmax: 1.9 }); leap(S, c.nyra, 258, g); yield 44; c.nyra.face = -1; S.shake(2, 8);
    S.shot(c.nyra, 3.0, 0, -6); push(S, 1.05, 260);
    yield* say(S, c.nyra, '天空层，妮拉。对手——深线，凯尔。', { pose: 'point', shot: false, still: true });
    S.scoreboard.set({ show: true, bout: ['nyra', 'kael'] }); yield 60;
  });

  // ======================================================================== the box: the needle climbs
  MV.scene('e9_f_box', function* (S) {
    const X = box(S, 0.62), g = X.g, dir = X.dir;
    S.camSet(356, g - 46, 2.0); S.camTo(350, g - 42, 2.1, 260, 'lin'); yield 26; S.place('方舟包厢', '天梯索上 · 石碗之上'); yield 24;
    S.fork(function* () { yield 30; S.tween(X.gauge, { v: 0.74 }, 140, 'io'); });
    yield* say(S, dir, '地表出局了。', { shot: false, still: true, cps: 9 });
    // the gauge and the man who reads it, both in one frame
    dir.face = 1; S.camSet(354, X.GY + 14, 2.9); S.camTo(358, X.GY + 12, 3.1, 200, 'lin'); S.sfx('charge'); yield 30;
    yield* say(S, 'crowd', '深线的老鼠！耍诈！', stands({ shot: false, cps: 15 }));
    S.tween(X.gauge, { v: 0.84 }, 100, 'io'); S.camSet(X.GX + 2, X.GY + 2, 4.4); S.camTo(X.GX + 2, X.GY + 2, 4.7, 90, 'lin'); yield 90;
    fc(S, dir, 6, 4.6); push(S, 1.06, 400);
    yield* say(S, dir, '输的在骂，赢的在吼。账面，很漂亮。', { shot: false, still: true, cps: 10 });
    // his hand goes to the valve under the gauge and opens it a quarter turn; the needle answers into the red
    S.go(dir, 352, 0.6, 'walk', 'reach'); yield 30; dir.face = 1; S.pose(dir, 'reach');
    S.tween(X.gauge, { v: 0.92 }, 90, 'io'); S.camSet(X.GX, X.GY + 2, 5.0); S.camTo(X.GX, X.GY + 2, 5.6, 140, 'lin'); S.sfx('charge');
    yield* say(S, dir, '……再响一点。', { shot: false, still: true, cps: 7, hold: 20, k: 0 }); S.pose(dir, 'idle');
    // Pell, by the door, has not said a word all day: he sees the red, and looks away from it
    fc(S, X.pell, 4, 4.8); S.camTo(S.cam.x, S.cam.y, 5.2, 200, 'lin'); X.pell.face = 1; yield 20; S.emote(X.pell, '!', 30); yield 40; X.pell.face = -1; S.pose(X.pell, 'headdown'); yield 50;
    yield* S.close(24);
  });

  // ======================================================================== bout 7: Sky chooses Nyra vs Kael
  MV.scene('e9_g_nyra', function* (S) {
    const A = arena(S, { fade: 16, music: 'tension', pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', pyra: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, ny = floor(A, 'nyra', 258, -1); kael.x = 196; kael.face = 1; c.herald.x = 290; c.boy.x = 96;
    S.cut([kael, ny], { zmax: 2.4 }); push(S, 1.04, 300); yield 20;
    yield* say(S, kael, '你赢了森恩。', { shot: false });
    yield* say(S, ny, '他的刀很干净。你的雷……太吵。', { shot: false, still: true, cps: 11 });
    S.shot(kael, 'close', 0, 8); push(S, 1.05, 300);
    yield* say(S, kael, '深线的人，说话都得喊。不喊，上面听不见。', { pose: 'talk', shot: false });
    // the turn: she hears it
    S.shot(ny, 'xclose', 0, 10); S.camTo(S.cam.x, S.cam.y, 4.0, 240, 'lin'); yield 30;
    yield* say(S, ny, '……那就喊吧。我听着。', { shot: false, cps: 9, still: true });
    S.shot(c.herald, 2.1, 0, 0); S.pose(c.herald, 'armsup'); c.herald.face = -1;
    yield* say(S, c.herald, '第七轮——开始！', her({ shot: false, cps: 10, hold: -30 }));
    drum(S, 228); S.pose(ny, 'charge'); S.aura(ny, ICE, 40); S.pose(kael, 'guard'); S.cut([kael, ny], { zmax: 2.1 }); S.sfx('charge'); yield 36; S.flash(ICE, 10); yield 8;
  });
  // the finish, back on the arena floor: her last note against lightning from above
  MV.scene('e9_i_nyrafin', function* (S) {
    const A = arena(S, { fade: 10, music: 'boss', pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', pyra: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, ny = floor(A, 'nyra', 220, -1); kael.x = 146; kael.face = 1; S.pose(kael, 'kneel'); S.pose(ny, 'guard'); c.herald.x = 300; c.boy.x = 96;
    S.cut([kael, ny], { zmax: 2.3 }); push(S, 1.03, 200); kael.tremble = 1; yield 40; kael.tremble = 0;
    S.shot(ny, 'close', 0, -6);
    yield* say(S, ny, '最后一个音。', { pose: 'charge', shot: false, cps: 9, keep: true });
    // her ice comes across the floor in a line of spikes
    S.cut([kael, ny], { zmax: 2.0 }); S.sfx('charge'); S.aura(ny, ICE, 30); yield 10; S.pose(ny, 'special'); yield 6;
    for (let i = 0; i < 5; i++) { const x = ny.x - 18 - i * 12; fx.ring(x, g - 4, ICE, 2, 12, 12); fx.spark(x, g - 6, ICE, 6, 2); S.sfx('swing'); yield 4; }
    // the last spike does not throw him: it closes round his knee and shin and holds him to the floor
    S.hit(kael, { col: ICE, shake: 5, stop: 6 }); S.sfx('perfect');
    const ice = { h: 0, on: true }; S.addDraw((cc, cx, cy) => { if (!ice.on || ice.h < 1) return; const x = Math.round(kael.x - cx), y = Math.round(g - cy), h = Math.round(ice.h);
      for (let i = -10; i <= 10; i += 2) { const hh = Math.max(1, Math.round(h * (0.55 + 0.45 * (((i * 7 + 20) % 9) / 8)))); cc.fillStyle = '#2a5a80'; cc.fillRect(x + i, y - hh, 2, hh); cc.fillStyle = (i % 4) ? '#7fc6f0' : '#bfe9ff'; cc.fillRect(x + i, y - hh + 1, 1, hh - 1); cc.fillStyle = '#ffffff'; cc.fillRect(x + i, y - hh, 1, 1); } }, 0.7);
    S.tween(ice, { h: 11 }, 16, 'out'); fx.spark(kael.x, g - 6, ICE, 10, 1); yield 30;
    // he cannot get up, so he does not try: from his knee he looks up, and the sky answers (his ultimate, Sky Thunder)
    S.shot(kael, 3.4, 0, 10); kael.face = 1; S.pose(kael, 'kneelup'); const hd = sparkHand(S, kael, { k: 1.4, dx: 6, dy: 16 }); S.aura(kael, YEL, 60); S.sfx('awaken'); S.tint('#1a1840', 0.35, 30);
    S.camTo(kael.x + 4, kael.y - 30, 3.8, 30, 'out'); yield* MV.ep9.sky(S, kael); S.speed = 0.4; S.speedLines(true, YEL); yield 30; S.speed = 1; S.speedLines(false); hd.on = false;
    // three strokes from above, each nearer, the last on her
    S.cut([kael, ny], { zmax: 1.7 }); S.lightning(ny.x + 34, YEL); yield 12; S.lightning(ny.x + 16, '#ffffff'); S.pose(ny, 'guard'); yield 12;
    S.impact(3); S.lightning(ny.x, YEL); S.bolt(ny.x - 8, g - 260, ny.x, g - 20, '#ffffff'); S.hit(ny, { col: YEL, heavy: true, shake: 10, stop: 12 }); S.blast(ny.x, g - 20, YEL, 70, true);
    ice.on = false; fx.spark(kael.x, g - 6, ICE, 14, 2); fx.debris(kael.x, g - 6, '#bfe9ff', 4);
    S.speed = 0.45; S.knock(ny, 36, 30, 36, 'kneeldown'); yield 26; S.speed = 1; S.tint('#1a1840', 0, 30); yield 24; ny.face = -1; S.pose(ny, 'kneeldown'); S.pose(kael, 'idle');
    S.cut([kael, ny], { zmax: 2.2 }); push(S, 1.04, 300);
    yield* say(S, kael, '这一声，听见了吧？', { shot: false, cps: 12 });
    // on one knee, she says the thing that will matter later
    S.shot(ny, 'close', 0, -8); push(S, 1.05, 260);
    yield* say(S, ny, '……很乱。可是，不假。', { pose: 'kneeldown', shot: false, cps: 9, keep: true, still: true });
    board(S, 'r7', { bout: ['nyra', 'kael'] });
    S.camSet(240, g - 64, 1); S.camTo(240, g - 64, 1.06, 300, 'lin'); yield 30;
    S.scoreboard.set({ deep: { pts: 4 }, sky: { out: ['isolde', 'nyra'] }, bout: null, turn: 'deep', round: 8 });
    A.deepStand.cheer = 1; S.pose(c.rook, 'cheer');
    yield* say(S, c.herald, '深线，四分！地表无人——第八轮，深线选择！', her({ shot: false, cps: 13 }));
    A.deepStand.cheer = 0; yield 10;
  });

  // ======================================================================== the corner: one breath before the last bout
  MV.scene('e9_j_corner', function* (S) {
    const A = arena(S, { fade: 30, music: 'calm', deepFill: 0.55, pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', pyra: 'cross', sen: 'sit' } }), c = A.c, g = A.g;
    const kael = c.kael; kael.x = 134; kael.face = -1; S.pose(kael, 'kneel'); c.sen.x = 56; c.sen.face = 1; seat(S, A, c.sen); c.nami.x = 200; c.nami.face = -1; S.pose(c.nami, 'cross'); c.boy.x = 236; c.boy.face = -1; c.herald.x = 300;
    // Nyra is back up on the dais, apart from the others, at the end of it
    const ny = c.nyra; S.pose(ny, 'cross'); ny.x = 450; c.isolde.x = 422; c.aldric.x = 396;
    S.cut([c.isolde, ny], { zmax: 2.6, margin: 24 }); S.place('深线角落', '第八轮之前'); c.isolde.face = 1; ny.face = -1; yield 60;
    // she looks up, not at Isolde: at the gold box on the cable, the way you look at a clock you have started to think is wrong
    S.pose(ny, 'lookup'); yield 50; S.pose(c.isolde, 'lookup'); yield 30; S.emote(c.isolde, '...', 50); S.camTo(S.cam.x, S.cam.y - 6, S.cam.z * 1.05, 120, 'lin'); yield 80;
    S.pose(ny, 'cross'); S.pose(c.isolde, 'cross');
    // his hand will not keep still: in close on the hand, the crackle jumping in it
    const hd = sparkHand(S, kael, { k: 0.7, dx: 7, dy: 14 }); kael.face = -1; handShot(S, kael, 6.6); S.camTo(S.cam.x, S.cam.y, 7.0, 200, 'lin');
    S.fork(function* () { for (let i = 0; i < 12; i++) { hd.k = 0.6 + (i % 3) * 0.25; kael.x += i % 2 ? -0.5 : 0.5; yield 7; } hd.k = 0.7; }); yield 30;
    yield* say(S, c.sen, '手在抖。', { name: MV.nameOf('sen'), shot: false, cps: 9, k: 0 });
    // he closes the hand over it and looks at the floor
    fc(S, kael, -6, 5.4); S.pose(kael, 'headdown'); S.tween(hd, { k: 0.35 }, 20, 'lin'); yield 16;
    yield* say(S, kael, '是风。', { pose: 'headdown', shot: false, cps: 8, keep: true });
    fc(S, c.sen, 6, 5.4); S.camTo(S.cam.x, S.cam.y, 5.8, 200, 'lin'); yield 14; S.emote(c.sen, '...', 40);
    yield* say(S, c.sen, '……这话，是我的。', { pose: 'sit', shot: false, cps: 8 });
    // the sea comes over from the barrel with her arms folded
    S.cut([kael, c.nami], { zmax: 3.2, margin: 20 }); S.go(c.nami, 190, 0.6, 'walk', 'cross'); yield* arrive(S, c.nami); c.nami.face = -1; S.pose(c.nami, 'cross');
    fc(S, c.nami, -6, 5.0); push(S, 1.04, 300);
    yield* say(S, c.nami, '海上的规矩：最后一个浪最大。别等它，迎上去。', { pose: 'talk', shot: false });
    // the cherry lines: petals come down past the swordsman
    const pt = petals(S, c.sen); pt.on = true;
    fc(S, c.sen, 6, 5.6); S.camTo(S.cam.x, S.cam.y, 6.0, 260, 'lin');
    yield* say(S, c.sen, '樱树下，你刺中过我一次。', { pose: 'sit', shot: false, cps: 10, k: 0 });
    // he looks up
    fc(S, kael, -6, 5.6); S.pose(kael, 'kneelup'); kael.face = -1; yield 20;
    yield* say(S, kael, '就一次。', { pose: 'kneelup', shot: false, cps: 9, keep: true, k: 0 });
    fc(S, c.sen, 6, 6.0); S.camTo(S.cam.x, S.cam.y, 6.4, 240, 'lin');
    yield* say(S, c.sen, '樱花，也是一下子开的。', { pose: 'sit', shot: false, cps: 9, k: 0 });
    // and the hand closes: the crackle flares once and is held still in the fist
    handShot(S, kael, 6.2); yield* MV.ep9.fist(S, kael); S.tween(hd, { k: 1.8 }, 14, 'out'); S.sfx('zap'); yield 18; S.tween(hd, { k: 0.2 }, 16, 'in'); S.sfx('block'); yield 18; pt.on = false;
    hd.on = false;
    // the arena boy brings water again; he looks a long time at the face
    S.cut([kael, c.boy], { zmax: 2.4 }); around(S, c.boy, [c.nami], g); yield* S.walk(c.boy, 167, 0.7, 'walk'); c.boy.face = -1; S.pose(c.boy, 'idle', 0); yield 20;
    S.pose(kael, 'rise', 1); yield 12; S.pose(kael, 'idle'); kael.face = 1; yield 10;
    S.shot(c.boy, 3.0, 0, 0); S.camTo(S.cam.x, S.cam.y, 3.2, 200, 'lin'); yield 90;
    S.cut([kael, c.boy], { zmax: 3.2 });
    yield* say(S, kael, '早上你说我脸上“还没有”。现在呢？', { pose: 'think', shot: false, cps: 11 });
    // he looks away before he answers, and his hand goes up to his own cheek
    S.shot(c.boy, 3.4, 0, 0); c.boy.face = 1; yield 12; S.pose(c.boy, 'headdown');
    yield* say(S, c.boy, '……快了。', boy({ shot: false, cps: 5, hold: 20 }));
    S.pose(c.boy, 'idle', 0);
    S.cut([kael, c.boy, c.nami], { zmax: 2.3 }); c.boy.face = 1; S.go(c.boy, 236, 0.6, 'walk'); around(S, c.boy, [c.nami], g); yield 40; S.emote(c.nami, '?', 50); yield 40;
    // walking away, his hand closes the way Kael's did; what crackles there is not yellow
    S.shot(c.boy, 'close', 0, 0); yield 30; S.pose(c.boy, 'charge'); fx.spark(c.boy.x + 6, c.boy.y - 14, VIO, 4, 1); S.sfx('tele'); yield 40; S.pose(c.boy, 'idle', 0); yield 20; S.go(c.boy, 346, 0.7, 'walk');
    // the last of the Sky comes down; Kael walks out to meet him
    S.music('resolve'); const al = c.aldric; S.camSet(330, g - 46, 2.3); S.camTo(290, g - 40, 2.4, 160, 'io'); leap(S, al, 270, g); yield 44; al.face = -1;
    around(S, kael, [c.nami, c.boy], g); yield* S.walk(kael, 230, 1.0, 'walk'); kael.face = 1; yield 10;
    S.cut([kael, al], { zmax: 2.4 }); push(S, 1.04, 300);
    yield* say(S, al, '我以天空层之名立誓：这一场，不留手。', { pose: 'guard', shot: false, keep: true });
    S.shot(kael, 'close', 0, 6); push(S, 1.05, 300);
    yield* say(S, kael, '我也立一个——', { shot: false, cps: 10, hold: -10 });
    S.shot(kael, 'xclose', 0, 4); yield* MV.ep9.oath(S, kael);
    yield* say(S, kael, '不躲。', { shot: false, cps: 8 });
    board(S, 'r8', { bout: ['kael', 'aldric'] }); S.shot(c.herald, 2.1, 0, 0); S.pose(c.herald, 'armsup'); c.herald.face = -1;
    yield* say(S, c.herald, '第八轮——深线凯尔，对，天空层奥德瑞！', her({ shot: false, cps: 12 }));
    drum(S, 228); S.scoreboard.hide(); S.cut([kael, al], { zmax: 2.1 }); S.pose(al, 'guard'); S.pose(kael, 'guard'); S.sfx('charge'); yield 30; S.flash('#ffffff', 10); yield 8;
  });

  // ======================================================================== bout 8: the centrepiece
  // the Storm Pierce: a charge in the hand, a dash, a strike that goes through
  MV.scene('e9_l1_down', function* (S) {
    const A = arena(S, { fade: 10, music: 'finale_battle', pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', pyra: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, al = floor(A, 'aldric', 262, -1); kael.x = 212; kael.face = 1; S.pose(kael, 'guard'); S.pose(al, 'guard'); c.herald.x = 334; c.herald.z = -1.4; c.boy.x = 96;
    const sen = seat(S, A, c.sen);
    // straight on from the duel: the knight's heaviest cut goes through Kael's guard and puts him down
    S.cut([kael, al], { zmax: 2.4 }); S.pose(al, 'charge'); S.aura(al, GOLD, 30); S.sfx('charge'); yield 22;
    yield* dashTo(S, al, 238, 8); al.face = -1;
    S.pose(al, 'a3', 0); yield 6; S.pose(al, 'a3', 1); S.sfx('swing'); fx.slash(226, g - 24, -1, 2, GOLD, 40); yield 2;
    S.impact(2); S.hit(kael, { col: GOLD, heavy: true, shake: 9, stop: 10 }); fx.ring(kael.x, g - 22, GOLD, 4, 40, 14); fx.spark(kael.x, g - 22, '#ffffff', 12, 3);
    S.speed = 0.5; S.knock(kael, -24, 16, 26, 'fallen'); yield 26; S.speed = 1; S.pose(al, 'a3', 2); fx.dust(kael.x, g, 3, -1); yield 26;
    S.pose(kael, 'kneel'); kael.face = 1; S.pose(al, 'guard'); yield 10;
    // he steps back and waits: the oath does not cut a kneeling man
    al.face = 1; yield* S.walk(al, 262, 0.8, 'walk'); al.face = -1; S.pose(al, 'guard');
    S.cut([kael, al], { zmax: 2.3 }); push(S, 1.03, 240); kael.tremble = 1; yield 40; kael.tremble = 0;
    S.shot(al, 'close', 0, -8); push(S, 1.05, 260);
    yield* say(S, al, '站起来。誓约里，不砍跪着的人。', { pose: 'guard', shot: false, keep: true });
    // he stands; the hand fills with light
    S.shot(kael, 'close', 0, 8); S.pose(kael, 'rise', 1); yield 14; S.pose(kael, 'charge'); S.sfx('charge');
    const hd = sparkHand(S, kael, { k: 0.8 }); S.camTo(kael.x + 10, kael.y - 24, 3.2, 120, 'io'); yield* MV.ep9.gather(S, kael, hd);
    // in the corner the swordsman stands up: he knows that light
    stand(S, sen); sen.face = 1; S.cut([sen, kael], { zmax: 2.8, margin: 26 });
    yield* say(S, sen, '……开了。', { shot: false, cps: 8, hold: -10 });
    yield 20; yield* S.close(6);
  });
  // (played: the Storm Pierce, js/story/boss-bowl.js)
  MV.scene('e9_l2_pierce', function* (S) {
    const A = arena(S, { fade: 6, music: 'finale_battle', pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', pyra: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, al = floor(A, 'aldric', 262, -1); kael.x = 212; kael.face = 1; S.pose(kael, 'guard'); S.pose(al, 'guard'); c.herald.x = 334; c.herald.z = -1.4; c.boy.x = 96;
    const sen = seat(S, A, c.sen);
    S.pose(kael, 'charge'); const hd = sparkHand(S, kael, { k: 2.2 }); stand(S, sen); sen.face = 1;
    // Aldric comes in with everything on the blade
    S.cut([kael, al], { zmax: 2.0 }); S.pose(al, 'charge'); S.aura(al, GOLD, 50); S.sfx('awaken'); yield 30;
    S.fork(function* () { yield* dashTo(S, al, 228, 12); S.pose(al, 'a2', 0); });
    // 雷穿, his ultimate: the portrait, then the name on black, and he goes as the name leaves
    S.cutin('kael', 64, { side: 'l' }); S.speed = 0.35; S.speedLines(true, YEL); S.tint('#0c0a20', 0.45, 10); yield 26;
    S.speed = 1; S.fork(function* () { yield* S.card([{ text: '雷 穿', size: 300, col: YEL, ls: 80, y: 520 }, { text: '凯尔 · 终极技', size: 60, col: '#ffffff', ls: 18, y: 740 }], 58, { dim: 0.92, fin: 6, fout: 14 }); });
    yield 48;
    hd.on = false; const x0 = kael.x; yield* dashTo(S, kael, 276, 8); S.pose(kael, 'a3', 1); kael.face = 1;
    S.impact(4); S.sfx('zap'); S.sfx('heavy'); S.bolt(x0, g - 24, 290, g - 24, YEL); S.bolt(x0, g - 23, 290, g - 22, '#ffffff'); fx.ring(al.x, g - 24, YEL, 4, 70, 20); fx.ring(al.x, g - 24, '#ffffff', 4, 40, 14);
    S.hit(al, { col: YEL, heavy: true, shake: 12, stop: 16 }); S.blast(al.x, g - 24, YEL, 80, true);
    S.speed = 0.3; S.knock(al, -18, 30, 40, 'hurt'); yield 40; al.face = 1; S.speed = 1; S.speedLines(false); S.tint('#0c0a20', 0, 30);
    yield 24; S.pose(kael, 'idle'); kael.face = 1;
    // back to back; the finishing line
    S.cut([al, kael], { zmax: 2.2 }); push(S, 1.04, 300);
    yield* say(S, kael, '从最底下打上来的雷——最响。', { shot: false, cps: 11 });
    S.pose(al, 'kneeldown'); S.sfx('land'); fx.dust(al.x, g, 3, -1); S.shot(al, 'close', 0, 6); S.music('silence'); yield 90;
  });

  // ======================================================================== the champion
  MV.scene('e9_m_champion', function* (S) {
    const A = arena(S, { fade: 12, music: 'silence', pose: { isolde: 'cross', brakk: 'cross', hollis: 'cross', pyra: 'cross', sen: 'sit', nami: 'cross' } }), c = A.c, g = A.g;
    const kael = c.kael, al = floor(A, 'aldric', 176, 1); kael.x = 282; kael.face = -1; S.pose(al, 'kneeldown'); c.herald.x = 326; c.herald.z = -1.2; c.boy.x = 142; c.boy.z = -1.4;
    const ny = c.nyra; S.pose(ny, 'cross');
    board(S, 'r8', { bout: ['kael', 'aldric'] });
    S.camSet(240, g - 64, 1); S.camTo(240, g - 64, 1.05, 200, 'lin'); yield 30;
    S.scoreboard.set({ deep: { pts: 5 }, sky: { out: ['isolde', 'nyra', 'aldric'] }, bout: null, win: 'deep' });
    yield 24;
    // the number lands on his face: he breathes out, and only then believes it
    fc(S, kael, -4, 5.4); S.camTo(S.cam.x, S.cam.y, 5.9, 200, 'lin'); c.herald.face = -1;
    yield* say(S, c.herald, '深线……五分。', her({ shot: false, cps: 8, k: 0 }));
    S.pose(kael, 'headdown'); yield 30; S.pose(kael, 'lookup'); yield 24; S.pose(kael, 'idle');
    // nobody makes a sound
    S.scoreboard.hide(); S.cut([c.isolde, c.nyra], { zmax: 2.6, margin: 22 }); S.camTo(S.cam.x + 4, S.cam.y, S.cam.z * 1.03, 80, 'lin'); yield 70;
    S.cut([c.pyra, c.hollis, c.brakk], { zmax: 2.5, margin: 22 }); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.03, 80, 'lin'); yield 70;
    S.music('resolve'); S.camSet(240, g - 64, 1); S.camTo(250, g - 60, 1.1, 300, 'lin'); S.scoreboard.set({ show: true });
    yield* say(S, c.herald, '本届三层大比——胜者，深线！', her({ shot: false, cps: 11 }));
    A.deepStand.cheer = 1; S.sfx('awaken'); S.flash(GOLD, 14); S.scoreboard.hide();
    // his people come over the rail and across the floor
    const rook = c.rook, ferra = c.ferra; [rook, ferra].forEach(a => { a.z = 0.6; a.scale = 1; });
    S.jumpTo(rook, 70, g, 24, 22); yield 8; S.jumpTo(ferra, 96, g, 20, 24); yield 26;
    S.go(ferra, 240, 1.2, 'walk'); around(S, ferra, [al, rook], g); S.frame([P(150, g), kael], { frames: 0, zmax: 2 }); around(S, rook, [al], g); yield* S.walk(rook, 205, 2.6, 'run'); rook.face = 1; kael.face = -1;
    S.cut([rook, kael], { zmax: 2.5 }); push(S, 1.04, 260);
    yield* say(S, rook, '赢了！扎拉开的四十赔一！我们押了全部家当，连灯都押上了——全赢回来了！', { pose: 'cheer', shot: false, cps: 16, emote: '!' });
    // Ferra has the wreath from the herald's table; Deepline crowns its own
    yield* arrive(S, ferra); ferra.face = 1; kael.face = -1; S.cut([ferra, kael, rook], { zmax: 2.4, margin: 22 }); push(S, 1.04, 300); S.pose(ferra, 'offer'); yield 30;
    yield* MV.ep9.bow(S, kael);
    const wr = wreath(S, kael, { a: 0 }); S.tween(wr, { a: 1 }, 20, 'lin'); fx.spark(kael.x, kael.y - 34, GOLD, 10, 1); S.sfx('perfect'); yield 30;
    S.shot(ferra, 3.4, 0, 4);
    yield* say(S, ferra, '粉碎场捡回来的，就是经摔。', { pose: 'cross', shot: false, keep: true });
    A.bigStand.cheer = 1; c.herald.face = -1; S.pose(c.herald, 'armsup'); kael.face = 1; S.shot(kael, 3.6, 0, -2); S.camTo(S.cam.x, S.cam.y, 3.9, 260, 'lin'); S.fork(function* () { yield 70; S.pose(kael, 'cheer'); S.sfx('awaken'); });
    yield* say(S, c.herald, '冠军——深线，凯尔！', her({ shot: false, cps: 9 }));
    S.camSet(240, g - 64, 1.05); S.camTo(258, g - 56, 1.3, 200, 'lin'); yield 90; S.pose(kael, 'idle'); A.bigStand.cheer = 0;
    // they run back to tell the corner; the floor is left to the two of them
    S.go(rook, 34, 2.4, 'run'); S.go(ferra, 112, 1.4, 'walk'); around(S, rook, [al, c.boy], g); around(S, ferra, [al], g);
    // the beaten get up
    S.cut([al, kael], { zmax: 2.3 }); push(S, 1.04, 300); kael.face = -1; S.pose(al, 'rise', 1); yield 14; S.pose(al, 'bow');
    yield* say(S, al, '誓言兑现了，我没留手。……你赢得干净。', { pose: 'bow', shot: false, keep: true });
    S.pose(al, 'idle');
    yield* say(S, kael, '你也是。就是盔甲太硬，手疼。', { shot: false });
    // he looks up at the gold box once, and lowers his voice
    S.pose(al, 'lookup'); fc(S, al, 6, 5.0); yield 40; S.pose(al, 'idle');
    // the truce line is heard on Kael's face; the order on Aldric's
    fc(S, kael, -6, 5.2); push(S, 1.04, 300);
    yield* say(S, al, '大比一结束，休战也就结束。日落。', { shot: false, cps: 11, k: 0 });
    fc(S, al, 6, 5.4); push(S, 1.04, 300);
    yield* say(S, al, '很久以前我就接了令：休战一过，把雷裂里逃出来的实验体带回去。', { shot: false, k: 0 });
    fc(S, kael, -6, 5.6); push(S, 1.05, 200);
    yield* say(S, kael, '……然后呢？', { shot: false, cps: 8 });
    S.shot(al, 3.4, 0, 4); S.pose(al, 'headdown'); S.camTo(S.cam.x, S.cam.y, 3.7, 420, 'lin');
    yield* say(S, al, '今天，没有命令来。一条都没有。……我不知道为什么。', { shot: false, cps: 10, keep: true, hold: 30 });
    S.shot(kael, 3.6, 0, -2); S.pose(kael, 'think'); S.camTo(S.cam.x, S.cam.y, 3.9, 120, 'lin'); yield 80; S.pose(kael, 'idle');
    S.pose(al, 'idle');
    S.fork(function* () { around(S, al, [kael, c.pyra, c.hollis, c.brakk, c.herald], g); yield* S.walk(al, 378, 0.8, 'walk'); yield 8; al.z = -1.5; S.tween(al, { scale: 0.92 }, 20, 'lin'); S.jumpTo(al, HOME.aldric, g - DAIS.h, 12, 22); yield 24; al.face = -1; S.pose(al, 'cross'); });
    fc(S, c.hollis, -4, 4.6); push(S, 1.05, 300);
    yield* say(S, c.hollis, '九十六年的账，记的都是谁欠谁。', { pose: 'think', shot: false, cps: 11 });
    // the pen, in close: one character, written slowly at the bottom of the page
    const lg2 = ledger(S, [['天空 欠 地表 …… 水 三桶', '#2a1a10'], ['地表 欠 深线 …… 一场', '#2a1a10'], ['服', '#b02a2a', 1300, 180]], '第九十六年 · 三层大比'); lg2.n = 2;
    S.tween(lg2, { a: 1 }, 12, 'lin'); S.fork(function* () { yield 70; lg2.n = 3; S.sfx('perfect'); });
    yield* say(S, c.hollis, '今天头一回，我写下一个“服”字。', { shot: false, cps: 9, hold: 20, k: 0 });
    S.tween(lg2, { a: 0 }, 12, 'lin'); yield 12;
    // at the foot of the white stair, Nyra is waiting: she comes down to him
    kael.face = -1; S.frame([kael, P(244, g)], { frames: 0, zmax: 2.4 }); ny.z = 0; S.tween(ny, { scale: 1 }, 50, 'lin'); S.sfx('dash'); S.jumpTo(ny, 244, g, 70, 50); yield 52; ny.face = 1;
    S.cut([ny, kael], { zmax: 2.7 }); push(S, 1.04, 300);
    yield* say(S, ny, '……吵。不难听。', { shot: false, cps: 9, still: true });
    yield* say(S, kael, '这算夸我？', { pose: 'talk', shot: false, cps: 10 });
    yield* say(S, ny, '算我听见了。', { shot: false, cps: 9, still: true });
    S.pose(ny, 'lookup'); yield 30; S.pose(ny, 'idle'); S.shot(ny, 'close', 0, -6);
    yield* say(S, ny, '他们说你是哈尔西恩的。逃掉的实验体。还给我看过档案。', { shot: false, cps: 13, still: true });
    S.shot(kael, 'close', 0, 6);
    yield* say(S, kael, '我是瓦拉一座山上下来的。还有一个垃圾堆。', { shot: false });
    S.shot(ny, 'close', 0, -6);
    yield* say(S, ny, '我知道。我听见了。', { shot: false, cps: 9, still: true });
    // and back up the white stair to the end of the dais
    ny.z = -1.5; S.tween(ny, { scale: 0.92 }, 56, 'lin'); S.sfx('dash'); S.jumpTo(ny, 450, g - DAIS.h, 104, 56); S.frame([kael, c.hollis], { frames: 40, zmax: 2.2 }); yield 58; ny.face = -1; S.pose(ny, 'cross');
    // the anthem: the whole arena, for once, the same song
    S.music('ending'); c.boy.x = 226; S.camSet(300, g - 82, 1.2); S.camTo(240, g - 66, 1.05, 400, 'lin'); A.bigStand.cheer = 1; A.deepStand.cheer = 1;
    anthemUp(S, 30, 450, g - 40, 40);
    yield* say(S, 'crowd', '♪ 三层，同一天，同一片光，一样的水，一样的饼…… ♪', { name: '全场', shot: false, cps: 9, hold: 10, k: 0 });
    // the last line: in close on the boy, the whole Bowl's notes climb past him
    c.boy.face = 1; S.pose(c.boy, 'lookup'); S.camSet(c.boy.x + 2, c.boy.y - 24, 4.0); S.camTo(c.boy.x + 2, c.boy.y - 26, 4.3, 300, 'lin'); anthemUp(S, c.boy.x - 30, c.boy.x + 30, g - 30, 18);
    yield* say(S, 'crowd', '♪ 夜里，同一口——钟——！ ♪', { name: '全场', shot: false, cps: 6, hold: 20, k: 0 });
    // one voice in it half a note low, and his note goes down; up on the dais, one head turns
    humDown(S, c.boy); S.camTo(S.cam.x, S.cam.y, 4.6, 200, 'lin');
    yield* say(S, c.boy, '♪ ……同一口——钟。 ♪', boy({ shot: false, cps: 6, hold: 30 }));
    S.shot(ny, 2.9, 0, -4); ny.face = -1; S.camTo(S.cam.x, S.cam.y, 3.05, 130, 'lin'); yield 14; S.emote(ny, '?', 100); yield 106;
    S.shot(c.boy, 3.0, 0, 0); yield 50;
    yield* S.close(30);
  });

  // ======================================================================== the box again: the needle falls; he smiles anyway
  MV.scene('e9_n_face', function* (S) {
    const X = box(S, 0.86), g = X.g, dir = X.dir;
    dir.face = 1; S.camSet(354, X.GY + 14, 2.9); S.camTo(358, X.GY + 12, 3.1, 200, 'lin'); yield 20;
    S.tween(X.gauge, { v: 0.4 }, 260, 'io');
    yield* say(S, 'crowd', '♪ ……夜里，同一口——钟——！ ♪', { name: '全场', shot: false, cps: 7, hold: 10, k: 0 });
    S.shot(dir, 2.6, 0, 10); push(S, 1.05, 400); dir.face = 1; yield 30;
    yield* say(S, dir, '……唱齐了？', { shot: false, still: true, cps: 8 });
    // Pell, by the door, has lifted his head: for the first time all day he listens to the crowd, not to the man
    S.shot(X.pell, 3.0, 0, 6); S.pose(X.pell, 'lookup'); S.camTo(S.cam.x, S.cam.y, 3.15, 100, 'lin'); yield 80;
    S.camSet(X.GX + 4, X.GY + 2, 4.0); S.camTo(X.GX + 4, X.GY + 2, 4.3, 60, 'lin'); S.tween(X.gauge, { v: 0.32 }, 60, 'io'); yield 50;
    S.shot(dir, 'close', 0, 6); dir.face = -1; S.camTo(S.cam.x, S.cam.y, 3.1, 260, 'lin');
    yield* say(S, dir, '账面亏了一行。不要紧。', { shot: false, still: true, cps: 9 });
    yield* say(S, dir, '冠军这张脸——明天，全城都认得。', { shot: false, still: true, cps: 9, hold: 30 });
    yield* S.close(40);
  });

  // ======================================================================== Interlude F: a face of one's own
  // A room low in the Ark's keel that nobody uses: one wall is black glass over Aurelia, and when the city goes dark it is a
  // mirror. Rue takes the attendant boy's face off, tries on the champion's, and cannot take what is in his hand. The Convergence
  // (in Sayle's face) brings the violet ampoule and the promise again.
  MV.scene('e9_o_mirror', function* (S) {
    S.open('spire', { fade: 40 }); S.bounds(1150, 1520); S.music('lore'); const g = S.gy(1340), F = { y: g, flat: true }; S.tint('#060a24', 0.42, 1);
    // the black glass: Aurelia's lamps below it, going out ward by ward
    const win = { lit: 1 };
    S.addDraw((c, cx, cy, t) => { const x0 = Math.round(1236 - cx), y0 = Math.round(g - 132 - cy), w = 196, h = 112;
      R(c, '#1a1e2a', x0 - 3, y0 - 3, w + 6, h + 6); R(c, '#05060c', x0, y0, w, h);
      for (let i = 0; i < 60; i++) { const lx = x0 + 4 + ((i * 61) % (w - 8)), ly = y0 + h - 6 - ((i * 37) % 30); if ((i % 60) / 60 > win.lit) continue; R(c, i % 5 ? '#ffd98a' : '#fff4d0', lx, ly, 1 + (i % 2), 1); }
      for (let k = 0; k < 5; k++) R(c, 'rgba(160,180,220,0.06)', x0 + 10 + k * 40, y0 + 4, 18, h - 8);
      R(c, '#3a4256', x0 - 3, y0 + h + 2, w + 6, 2); }, -3);
    const amp = { on: 0, who: null };
    S.addDraw((c, cx, cy, t) => { if (!amp.on || !amp.who) return; const a = amp.who, x = Math.round(a.x + a.face * 8 - cx), y = Math.round(a.y - 22 - cy);
      R(c, '#2a2a34', x - 1, y - 5, 3, 7); R(c, VIO, x, y - 3, 1, 4); art.glow(c, x, y - 1, 8, VIO, 0.5 + 0.2 * Math.sin(t * 0.2)); }, 1.2);
    const rue = S.add('rue', Object.assign({ sheet: 'kid', x: 1262, face: 1, pose: 'walk', noAim: true }, F));
    rue.x = 1240; S.camSet(1330, g - 60, 1.6); S.camTo(1320, g - 52, 1.8, 300, 'lin'); yield 40; S.place('哈尔西恩方舟 · 龙骨下层', '同一夜 · 午夜之后', 170);
    yield* S.walk(rue, 1318, 0.7, 'walk'); rue.face = 1; S.pose(rue, 'idle', 0);
    S.fork(function* () { S.tween(win, { lit: 0.35 }, 900, 'lin'); });
    // a face changing is shown slowly: a violet line runs down the body and the new face comes up under it as the old one goes
    const swap = function* (sheet, n) {
      const tw = S.add('ruetw', Object.assign({ sheet, x: rue.x, face: rue.face, alpha: 0, noAim: true, z: 0.1 }, F)); S.pose(tw, 'idle');
      const ln = { k: 0 }; S.addDraw((c, cx, cy, t) => { if (ln.k <= 0 || ln.k >= 1) return; const y = Math.round(rue.y - 46 + ln.k * 46 - cy), x = Math.round(rue.x - cx);
        art.glow(c, x, y, 14, VIO, 0.35); R(c, VIO, x - 11, y, 22, 1); R(c, '#ffffff', x - 7 + ((t >> 1) % 6), y, 3, 1); }, 2);
      S.sfx('tele'); S.tween(ln, { k: 0.999 }, n, 'lin'); S.tween(rue, { alpha: 0 }, n, 'io'); S.tween(tw, { alpha: 1 }, n, 'io');
      for (let i = 0; i < n; i += 6) { fx.spark(rue.x + ((i * 7) % 15) - 7, rue.y - 46 + 46 * i / n, VIO, 1, 0.4); yield 6; }
      ln.k = 1; rue.sheet = sheet; rue.alpha = 1; tw.hidden = true; fx.ring(rue.x, rue.y - 22, VIO, 3, 22, 12); };
    // in close: the attendant boy, alone, looking at himself in the black glass
    S.camSet(rue.x + 2, rue.y - 28, 3.6); S.camTo(rue.x + 2, rue.y - 30, 3.9, 120, 'lin'); yield 50;
    // the boy's face goes off her like water off a stone; what is left is the egg: Rue's own face, which is no face
    S.camSet(rue.x + 2, rue.y - 30, 4.4); yield 10; yield* swap('rue', 66); S.pose(rue, 'headdown'); S.camTo(S.cam.x, S.cam.y, 4.7, 220, 'lin'); yield 90; S.pose(rue, 'idle'); rue.face = -1; yield 40; rue.face = 1; yield 50;
    // then the champion: it comes up into her like water into a footprint, and the egg shows through it now and then
    S.camTo(rue.x + 2, rue.y - 32, 4.8, 90, 'io'); yield* swap('kael', 110); S.pose(rue, 'idle');
    const ruse = { on: true }; S.addDraw((c, cx, cy, t) => { if (!ruse.on || rue.hidden || rue.sheet !== 'kael' && !ruse.fl) return; art.glow(c, Math.round(rue.x - cx), Math.round(rue.y - 40 - cy), 16, '#ff7ab8', 0.18 + 0.06 * Math.sin(t * 0.09)); }, -0.2);
    const flick = function* () { if (rue.sheet !== 'kael') return; ruse.fl = 1; rue.sheet = 'rue'; S.sfx('tele'); fx.spark(rue.x, rue.y - 40, '#ff7ab8', 4, 0.6); yield 4; rue.sheet = 'kael'; yield 3; rue.sheet = 'rue'; yield 5; rue.sheet = 'kael'; ruse.fl = 0; };
    S.fork(function* () { yield 30; for (let i = 0; i < 40 && ruse.on; i++) { yield* flick(); yield 150 + (i * 37) % 90; } });
    yield* flick(); yield 40;
    S.shot(rue, 3.2, 0, 4);
    yield* say(S, rue, '……我脸上有东西？', { name: '露', shot: false, cps: 10 });
    S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin');
    yield* say(S, rue, '……还没有。', { name: '露', shot: false, cps: 5, hold: 16 });
    // his hand, his fingers, his thumb, exactly: and what comes is violet, without a sound
    S.shot(rue, 4.2, 6, 6); S.pose(rue, 'charge'); yield 30;
    const fl = S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(rue.x + rue.face * 9, g - 22, VIO, 3, 0.6); yield 9; } }); yield 60; S.pose(rue, 'idle');
    yield* say(S, rue, '……空的。', { name: '露', shot: false, cps: 6, hold: 16 });
    // the door opens without a knock
    const dir = S.add('director', Object.assign({ sheet: 'director', x: 1470, face: -1 }, F)); dir.noAim = true;
    S.frame([rue, P(1420, g)], { frames: 0, zmax: 2.0 }); yield 10; S.sfx('swing'); rue.face = 1; yield* S.walk(dir, 1372, 0.9, 'walk'); dir.face = -1;
    S.frame([rue, dir], { frames: 0, zmax: 2.5 }); push(S, 1.04, 400);
    yield* say(S, dir, '已经戴上了。好。今晚深线生火、唱歌，他会睡着。你在火边。然后，上去。', { name: '塞尔总监', shot: false });
    // the ampoule: something violet moves in it, slowly, as if it were thinking
    amp.who = dir; amp.on = 1; S.pose(dir, 'reach'); S.shot(dir, 3.4, 0, -6); S.camTo(S.cam.x - 3, S.cam.y, 3.6, 200, 'lin'); S.sfx('charge'); yield 50;
    yield* say(S, dir, '倒进空中花园的雾里。让人看见这张脸。', { name: '塞尔总监', shot: false });
    S.frame([rue, dir], { frames: 0, zmax: 2.6 }); amp.who = rue; S.pose(dir, 'idle'); S.pose(rue, 'reach'); yield 26; S.pose(rue, 'idle');
    // he goes past her to the glass and talks to the city, not to her
    S.frame([rue, P(1420, g)], { frames: 0, zmax: 2.3 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.05, 300, 'lin'); S.go(dir, 1418, 0.6, 'walk', 'idle'); S.fork(function* () { yield 90; dir.face = 1; });
    yield* say(S, dir, '天上会下来抓冠军，深线会挡着他。引擎会唱得比今天还响。', { name: '塞尔总监', shot: false, k: 0 });
    yield* arrive(S, dir); dir.face = 1;
    // in on the borrowed eyes
    S.camSet(rue.x + 2, rue.y - 32, 4.6); S.pose(rue, 'charge'); S.camTo(rue.x + 2, rue.y - 34, 5.0, 200, 'lin');
    yield* say(S, rue, '他的雷有声音。我的没有。', { name: '露', shot: false, k: 0 });
    S.pose(rue, 'idle');
    // the hand that holds the ampoule out to her again
    dir.face = -1; S.frame([rue, dir], { frames: 0, zmax: 2.8 }); S.go(dir, rue.x + 40, 0.7, 'walk', 'reach'); amp.who = dir;
    yield* say(S, dir, '没人会查。九个世界，没人查过。', { name: '塞尔总监', shot: false, k: 0 });
    yield* arrive(S, dir); dir.face = -1; S.pose(dir, 'idle'); amp.who = rue;
    // in her own voice, a breath with words in it, from inside the champion's mouth: she steps back from him
    S.shot(rue, 3.6, 0, 4); S.pose(rue, 'headdown'); rue.face = 1; S.fork(function* () { for (let i = 0; i < 14; i++) { rue.x -= 0.6; yield 1; } });
    yield* say(S, rue, '……这之后。你说过的。', { name: '露', shot: false, cps: 8 });
    S.shot(dir, 3.4, 0, -6);
    yield* say(S, dir, '你自己的脸。账上记着。', { name: '塞尔总监', shot: false });
    // she turns her back on him and walks along the glass; he does not follow
    rue.face = -1; S.frame([rue, dir], { frames: 0, zmax: 2.4 }); S.camTo(S.cam.x - 14, S.cam.y, S.cam.z * 1.08, 300, 'lin'); S.go(rue, 1286, 0.45, 'walk', 'idle');
    yield* say(S, rue, '君主也这么说。说了九次。', { name: '露', shot: false, k: 0 });
    yield* arrive(S, rue); rue.face = -1;
    // the hand with the ampoule in it, held out, patient: the ledger's last entry
    amp.who = dir; S.pose(dir, 'reach'); S.camSet(dir.x + dir.face * 8, dir.y - 24, 4.2); S.camTo(dir.x + dir.face * 8, dir.y - 26, 4.5, 200, 'lin');
    yield* say(S, dir, '这是第十个。再记一笔。', { name: '塞尔总监', shot: false, k: 0 });
    S.pose(dir, 'idle'); amp.who = rue;
    dir.face = 1; S.go(dir, 1540, 0.9, 'walk'); S.frame([rue, dir], { frames: 60, zmax: 2.2 }); yield 90; dir.hidden = true;
    // alone at the black glass: she reaches for the last note the way the whole Bowl did, and it goes down
    ruse.on = false; S.pose(rue, 'idle'); rue.face = 1; S.shot(rue, 3.4, 0, 4); S.music('silence'); yield 30;
    humDown(S, rue); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin');
    yield* say(S, rue, '♪ 三层，同一天……夜里，同一口——钟。 ♪', { name: '露', shot: false, cps: 8, hold: 24 });
    S.camSet(rue.x + 2, rue.y - 32, 4.8); S.camTo(rue.x + 2, rue.y - 33, 5.2, 300, 'lin');
    yield* say(S, rue, '……只有这个音，没人教过我。', { name: '露', shot: false, cps: 9, hold: 10, k: 0 });
    const ring = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (ring.a <= 0) return; const x = Math.round(rue.x - cx), y = Math.round(rue.y - 30 - cy); c.save(); c.globalAlpha = ring.a; art.glow(c, x, y, 26, VIO, 0.35 + 0.08 * Math.sin(t * 0.08));
      for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2 + t * 0.01; R(c, i % 4 ? VIO : '#ffffff', Math.round(x + Math.cos(an) * 20), Math.round(y + Math.sin(an) * 22), 1, 1); } c.restore(); }, -0.3);
    S.tween(ring, { a: 1 }, 30, 'lin'); yield* swap('rue', 56); S.pose(rue, 'idle'); rue.face = 1;
    S.camSet(rue.x + 2, rue.y - 30, 5.0); S.camTo(rue.x + 2, rue.y - 31, 5.4, 300, 'lin');
    yield* say(S, rue, '是错的。是我的。', { name: '露', shot: false, cps: 7, hold: 60, k: 0 });
    S.music('dread'); yield 30;
    yield* S.close(40);
    yield* S.card([{ text: '下一集', size: 60, col: '#e4dcff', ls: 18, y: 360 }, { text: '毒', size: 230, col: '#d8b4ff', ls: 40, y: 545 }, { text: 'NEXT · POISON', size: 40, col: '#c8bce8', ls: 10, y: 740 }], 240, { dim: 1, fin: 20, fout: 30 });
  });

  // the swordsman sits on a crate in the corner (never on the air): A.seat is the crate, lifted actor sits on its lid
  function seat(S, A, a) { const x = a.x; let p = A.seat; if (!p) { p = A.seat = S.prop('crate', x, { w: 20, h: 12, z: -0.5, col: 'wood' }); } p.x = x; p.hidden = false; a.y = A.g - 9; S.pose(a, 'sit'); return a; }
  function stand(S, a) { a.y += 9; S.pose(a, 'idle'); }
  // a walker passes BEHIND anyone standing in the way: feet lift a few pixels up the floor and it drops back a layer while it
  // passes, then steps back down to the line (so nobody walks through anybody)
  function around(S, a, list, g) { const z0 = a.z || 0; S.fork(function* () { yield 2; let n = 0; while (/walk|run/.test(a.pose) && n++ < 900) {
      const near = list.some(b => b && !b.hidden && b !== a && Math.abs(b.x - a.x) < 30), ty = near ? g - 6 : g; if (a.y !== ty) a.y += Math.sign(ty - a.y) * Math.min(0.75, Math.abs(ty - a.y));
      a.z = a.y < g - 0.5 ? -0.9 : z0; yield 1; }
    while (a.y < g) { a.y = Math.min(g, a.y + 0.75); yield 1; } a.z = z0; }); }
  // wait until an actor's current walk has finished
  function* arrive(S, a) { let n = 0; while (/walk|run/.test(a.pose) && n++ < 600) yield 1; }
  // what the played parts use; the jobs inside the scenes are written in js/story/ch09-stage.js
  const wait = function* () { yield 10; };
  MV.ep9 = Object.assign(MV.ep9 || {}, { sky: wait, fist: wait, oath: wait, bow: wait, gather: function* (S, kael, hd) { S.tween(hd, { k: 2.2 }, 120, 'lin'); S.shake(1, 120); yield 80; } },
    { bowlSet, HOME, DAIS, SKX, R, sparkHand });
})();
