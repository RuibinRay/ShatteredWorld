'use strict';
// Shattered Worlds - The Hollow Crown, episode 5: THE SKY, as scenes for story mode (chapter 5). The film's own scene
// scripts; the long ones are cut where a fight or a run is played (js/story/ch05-stage.js, boss-roof.js, boss-nyra.js).
// The words are the film's Chinese; the English is in js/film/ep05-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, OW = 1920, OH = 1080;
  const GOLD = '#ffe27a', VIO = '#b48cff', WOLF = '#a78bfa', ICE = '#bfefff', FIRE = '#ff8a3a', PINK = '#ffa0c0', AMBER = '#ffb84a';
  const P = (x, y) => ({ x, y, scale: 1, pose: 'idle' });
  const N = id => MV.nameOf(id);
  const R = (c, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function LN(c, col, x0, y0, x1, y1, t) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); t = t || 1; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; c.fillStyle = col; for (let i = 0; i < 3000; i++) { c.fillRect(x0 - (t >> 1), y0 - (t >> 1), t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  // a filled triangle in hard pixels
  function TRI(c, col, ax, ay, bx, by, qx, qy) { c.fillStyle = col; const y0 = Math.round(Math.min(ay, by, qy)), y1 = Math.round(Math.max(ay, by, qy)), E = [[ax, ay, bx, by], [bx, by, qx, qy], [qx, qy, ax, ay]];
    for (let y = y0; y <= y1; y++) { let lo = 1e9, hi = -1e9; for (const [x0, yy0, x1, yy1] of E) { if (yy0 === yy1) { if (Math.round(yy0) === y) { lo = Math.min(lo, x0, x1); hi = Math.max(hi, x0, x1); } continue; } if (y < Math.min(yy0, yy1) || y > Math.max(yy0, yy1)) continue; const x = x0 + (x1 - x0) * (y - yy0) / (yy1 - yy0); lo = Math.min(lo, x); hi = Math.max(hi, x); } if (hi >= lo) c.fillRect(Math.round(lo), y, Math.round(hi) - Math.round(lo) + 1, 1); } }
  function DISC(c, col, cx, cy, r) { c.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3); c.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1); } }
  const rgba = (hex, a) => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + Math.max(0, a) + ')';
  // a slow push-in once the line's own camera move has settled (no shot sits still)
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 520, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({}, o || {}); const n = text.length; o.hold = (o.hold || 0) - 18 - Math.round(n * 6); if (o.cps == null) o.cps = 15; if (o.gap == null) o.gap = 2; if (o.push !== 0) push(S, o.k); yield* S.say(who, text, o); };
  const sayG = function* (S, group, who, text, o) { S.frame(group, { frames: (o && o.cf) || 30, zmax: (o && o.zmax) || 2.3, margin: o && o.margin }); yield* say(S, who, text, Object.assign({ shot: false }, o || {})); };
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };
  const rise = function* (S, a, then) { S.pose(a, 'kneelup'); yield 16; S.pose(a, 'rise', 0); yield 10; S.pose(a, 'rise', 1); yield 10; S.pose(a, then || 'idle'); };
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.42) fx.flashT = fx.flashMax * 0.42; };
  const scene = (id, fn) => MV.scene(id, function* (S) { const f0 = S.flash; S.flash = function (col, frames) { f0.call(this, col, frames); this.flashA = Math.min(this.flashA, 0.34); }; S.impact = function () { }; S.fork(function* () { for (; ;) { capFx(); yield 1; } }); yield* fn(S); });
  const wolfDraw = (c, x, y, s, dir, o) => { if (SW.fennWolf && SW.fennWolf.wolf) SW.fennWolf.wolf(c, x, y, s, dir, o); };
  // Rook's copies, and the smoke where one was
  const cloneOf = (S, rook, id, x, o) => S.add(id, Object.assign({ sheet: rook.sheet, x, face: -1, alpha: 0.72, team: 'h', name: N('rook') }, o || {}));
  const poof = (S, a) => { fx.ring(a.x, a.y - 20, '#e8f8f4', 3, 22, 14); fx.spark(a.x, a.y - 20, '#c8f0e8', 10, 1.6); S.sfx('tele'); S.tween(a, { alpha: 0 }, 12, 'lin', () => { a.hidden = true; }); };
  // a dash that reads as a dash: dust, afterimages
  const dashTo = function* (S, a, x1, n, col) { const x0 = a.x, side = x1 > x0 ? 1 : -1; n = n || 10; a.face = side; a.noAim = true; S.pose(a, 'dash'); S.sfx('dash'); fx.dust(a.x, a.y, 3, -side);
    for (let i = 1; i <= n; i++) { const k = i / n; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (i % 2) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); if (col) fx.spark(a.x, a.y - 18, col, 2, 1); yield 1; } fx.dust(a.x, a.y, 3, side); a.noAim = false; };
  // walk along a slope (a stair): x and feet height together, the walk cycle running
  const stairWalk = function* (S, a, x1, y1, n, pose) { const x0 = a.x, y0 = a.y, an = pose || 'walk', st = an === 'run' ? 4.4 : 2.4; a.face = x1 > x0 ? 1 : -1; S.pose(a, an); let d = 0; for (let i = 1; i <= n; i++) { const nx = x0 + (x1 - x0) * i / n, ny = y0 + (y1 - y0) * i / n; d += Math.hypot(nx - a.x, ny - a.y); a.x = nx; a.y = ny; a.pf = Math.floor(d / st) % 8; yield 1; } S.pose(a, 'idle'); };
  // a picture at full resolution drawn on a pixel grid (inserts: cards, seals, the Pact, a wrist)
  const grid = (c, px, x0, y0) => (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x0 + x * px), Math.round(y0 + y * px), Math.round((w || 1) * px), Math.round((h || 1) * px)); };
  // an insert: st.a fades it; draw(c, t) paints at 1920x1080 over a dark veil
  const nextCard = function* (S, text, frames) { yield* S.card([{ text: '下一集', size: 40, col: '#ffd27a', ls: 14, y: 470 }, { text, size: 84, col: '#ffffff', ls: 20, y: 590 }], frames || 300, { dim: 0.55, fin: 30, fout: 40 }); };
  function insert(S, draw, o) { o = o || {}; const st = { a: 0, t: 0 }; const f = c => { if (st.a <= 0) return; st.t++; c.save(); c.globalAlpha = Math.min(1, st.a); c.fillStyle = o.veil || 'rgba(6,4,12,0.86)'; c.fillRect(0, 0, OW, OH); draw(c, st.t, st); c.restore(); }; S.overs.push(f); st.off = () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; return st; }
  const show = function* (S, st, n, fin) { S.tween(st, { a: 1 }, fin || 18, 'lin'); yield n; };
  const hide = function* (S, st, n) { S.tween(st, { a: 0 }, n || 18, 'lin'); yield n || 18; st.off(); };

  // the Director's office in the Ark (as in episode 1): a desk, a wall of grey ledgers, a window down the Skylift
  function office(S, g) {
    S.addDraw((c, cx, cy, t) => { const x = Math.round(1384 - cx), y = Math.round(g - cy);
      R(c, '#0a0c18', x - 1, y - 108, 58, 80); R(c, '#08101e', x, y - 106, 56, 76); for (let k = 0; k < 6; k++) R(c, 'rgba(200,220,255,0.12)', x + 2, y - 100 + k * 12, 52, 1);
      R(c, '#c8d0e0', x + 26, y - 106, 5, 76); R(c, '#8a94a8', x + 30, y - 106, 1, 76); art.glow(c, x + 28, y - 40, 14, '#9fd8ff', 0.12 + 0.04 * Math.sin(t * 0.05));
      for (let k = 0; k < 8; k++) R(c, 'rgba(220,230,255,0.25)', x + 6 + ((k * 23 + (t >> 3)) % 46), y - 36 + (k % 3), 6, 1);
      R(c, '#3a4256', x - 1, y - 108, 58, 2); R(c, '#3a4256', x - 1, y - 30, 58, 2); R(c, '#3a4256', x + 27, y - 108, 1, 80); }, -3);
    S.addDraw((c, cx, cy) => { const x = Math.round(1300 - cx), y = Math.round(g - cy);
      for (let r = 0; r < 4; r++) { R(c, '#1a1e2a', x - 30, y - 86 + r * 18, 46, 2); for (let k = 0; k < 11; k++) { R(c, k % 3 ? '#5a6270' : '#6a7280', x - 29 + k * 4, y - 100 + r * 18, 3, 14); R(c, '#e8ecf4', x - 28 + k * 4, y - 96 + r * 18, 1, 1); } } }, -3.1);
    S.addDraw((c, cx, cy) => { const x = Math.round(1344 - cx), y = Math.round(g - cy);
      R(c, '#0c0e16', x - 20, y - 20, 42, 4); R(c, '#4a4256', x - 19, y - 19, 40, 2); R(c, '#2a2432', x - 18, y - 16, 36, 16); R(c, '#3a3444', x - 18, y - 16, 36, 1); R(c, '#1a1620', x - 2, y - 14, 1, 13);
      R(c, '#5a5a66', x - 12, y - 23, 12, 3); R(c, '#8a8a96', x - 12, y - 23, 12, 1); R(c, '#e8e4d8', x + 4, y - 22, 10, 2); R(c, '#e8e4d8', x + 13, y - 20, 2, 12); R(c, '#2a2a30', x + 6, y - 22, 6, 1); }, 0.5);
  }
  const RUE = () => (SW.data.heroes.rue && SW.data.heroes.rue.sheet) || 'rue';
  // Isolde's falcon, made of ice: perched (flap < 0) or flying; flat = pressed small and hard
  function iceBird(c, x, y, dir, flap, flat, t) { const f = dir < 0 ? -1 : 1, Q = (dx, dy, w, h, col) => R(c, col, f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h);
    art.glow(c, x, y - 3, 7, '#9ad8ff', 0.35); const fl = flat ? 1 : 0;
    Q(-4, -4 + fl, 8, 4 - fl, '#2a4a6a'); Q(-3, -4 + fl, 6, 3 - fl, '#bfefff'); Q(-3, -4 + fl, 6, 1, '#ffffff'); Q(2, -7 + fl * 2, 4, 3, '#2a4a6a'); Q(3, -7 + fl * 2, 2, 2, '#e8fbff'); Q(6, -6 + fl * 2, 1, 1, '#c8a040'); Q(4, -7 + fl * 2, 1, 1, '#1a2a4a');
    Q(-7, -3 + fl, 3, 2, '#8ac8f0'); if ((t >> 4) % 6 === 0) Q(-1, -3, 1, 1, '#ff8ab0');
    if (flap >= 0) { const up = Math.sin(flap * Math.PI * 2); Q(-3, up > 0 ? -9 : -3, 5, up > 0 ? 6 : 1, '#9ad8ff'); Q(-2, up > 0 ? -9 : 0, 3, up > 0 ? 1 : 4, '#e8fbff'); if (up <= 0) Q(-3, 0, 5, 4, '#9ad8ff'); }
    else Q(-3, -3 + fl, 5, 2, '#9ad8ff'); }
  // ------------------------------------------------------------------ things in the sky
  // the Skylift cable: braided, black, humming; off scrolls the braid (it seems to rise or fall)
  function cableDraw(c, X, y0, y1, off, w) { w = w || 12; X = Math.round(X); y0 = Math.max(-4, Math.round(y0)); y1 = Math.min(280, Math.round(y1)); if (y1 <= y0) return;
    R(c, '#08060c', X - (w >> 1) - 1, y0, w + 2, y1 - y0); R(c, '#1e1826', X - (w >> 1), y0, w, y1 - y0);
    for (let y = y0; y < y1; y++) { const k = (((y + Math.round(off)) % 10) + 10) % 10; R(c, '#3a3248', X - (w >> 1) + Math.round(k * (w - 2) / 10), y, 2, 1); R(c, '#2c2638', X + (w >> 1) - 2 - Math.round(((k + 5) % 10) * (w - 2) / 10), y, 2, 1); }
    R(c, '#5e5478', X - (w >> 1), y0, 1, y1 - y0); R(c, '#100c16', X + (w >> 1) - 1, y0, 1, y1 - y0); }
  // a gold lift car on the cable: x centre, y top; o.boy, o.wave, o.blind
  function liftCar(c, x, y, t, o) { x = Math.round(x); y = Math.round(y); o = o || {};
    R(c, '#2a1e08', x - 15, y - 1, 30, 24); R(c, '#c8962a', x - 14, y, 28, 22); R(c, '#ffe08a', x - 14, y, 28, 2); R(c, '#8a6418', x - 14, y + 20, 28, 2); R(c, '#e8b84a', x - 14, y + 2, 1, 18);
    R(c, '#2a1e08', x - 11, y + 4, 22, 12); R(c, o.blind ? '#d8d0bc' : '#bfe8ff', x - 10, y + 5, 20, 10);
    if (o.blind) { for (let i = 0; i < 5; i++) R(c, '#b8ae98', x - 10, y + 6 + i * 2, 20, 1); }
    else { R(c, '#eaf8ff', x - 10, y + 5, 20, 1); R(c, '#a8c8e0', x + 5, y + 6, 4, 8); // a woman behind, a small boy at the glass
      R(c, '#6a5a8a', x + 4, y + 9, 5, 6); R(c, '#e8c8a8', x + 5, y + 6, 3, 3);
      if (o.boy) { R(c, '#3a2a1a', x - 5, y + 8, 5, 2); R(c, '#f0c8a0', x - 5, y + 9, 5, 3); R(c, '#1a1a2a', x - 4, y + 10, 1, 1); R(c, '#1a1a2a', x - 2, y + 10, 1, 1); R(c, '#5a7ab8', x - 6, y + 12, 7, 3);
        if (o.wave) R(c, '#f0c8a0', x + 1, y + ((t >> 3) % 2 ? 6 : 8), 2, 2); } }
    R(c, '#2a1e08', x - 1, y - 5, 3, 5); art.glow(c, x, y + 10, 20, '#ffd27a', 0.14); }
  // the white and blue kite the size of a sail: (x, y) the centre of the sail; bar = crossbar this far below
  function kiteDraw(c, x, y, t, o) { o = o || {}; x = Math.round(x); y = Math.round(y); const H = 16, W = 13;
    if (o.bar) { const by = y + o.bar; LN(c, '#d8d0c0', x - W + 2, y, x - 12, by); LN(c, '#d8d0c0', x + W - 2, y, x + 12, by); LN(c, '#d8d0c0', x, y + H - 2, x, by); R(c, '#3a2a1a', x - 15, by, 30, 2); R(c, '#8a6a3a', x - 15, by, 30, 1); }
    for (let dy = -H; dy <= H; dy++) { const w = Math.round(W * (1 - Math.abs(dy) / (H + 1))); if (w <= 0) continue; R(c, '#1a2030', x - w - 1, y + dy, w * 2 + 3, 1); R(c, dy < 0 ? '#f4f2ea' : '#e4e2da', x - w, y + dy, w, 1); R(c, dy < 0 ? '#5a9ae8' : '#3a76c8', x + 1, y + dy, w, 1); }
    R(c, '#1a2030', x, y - H, 1, H * 2); R(c, '#1a2030', x - W + 1, y, W * 2 - 1, 1); R(c, '#e84a5a', x - 2, y - 2, 5, 5); R(c, '#ffffff', x - 1, y - 1, 1, 1);
    for (let i = 1; i <= 7; i++) { const tx = x - Math.round(i * 2.6) + Math.round(Math.sin(t * 0.25 + i) * 2), ty = y + H + i * 3; R(c, i % 2 ? '#5a9ae8' : '#f4f2ea', tx - 1, ty, 3, 2); } }
  // a paper crane (s = scale; flap 0..1); face 1 = beak right
  function craneDraw(c, x, y, s, flap, face, col) { const f = face || 1, X = v => x + v * s * f, Y = v => y - v * s, D = col || '#d8c8a0', SH = '#a8966a', OL = '#3a3020';
    const wl = 22 - flap * 12, t1 = Math.max(1, Math.round(s * 1.6));
    // the far wing, the body, the near wing; a long neck and a folded head; a long tail
    TRI(c, OL, X(-3), Y(9), X(6), Y(10), X(-8), Y(9 + wl)); TRI(c, SH, X(-2), Y(10), X(5), Y(10), X(-7), Y(8 + wl));
    TRI(c, OL, X(-11), Y(8), X(11), Y(9), X(0), Y(0)); TRI(c, D, X(-9), Y(8), X(9), Y(9), X(0), Y(2)); TRI(c, SH, X(-5), Y(6), X(5), Y(7), X(0), Y(2));
    LN(c, OL, X(8), Y(9), X(15), Y(24), t1 + 1); LN(c, D, X(8), Y(9), X(15), Y(24), t1); TRI(c, OL, X(14), Y(26), X(16), Y(22), X(21), Y(21)); TRI(c, D, X(15), Y(25), X(16), Y(23), X(20), Y(21));
    LN(c, OL, X(-9), Y(8), X(-18), Y(19), t1 + 1); LN(c, D, X(-9), Y(8), X(-18), Y(19), t1);
    TRI(c, OL, X(0), Y(9), X(8), Y(10), X(2), Y(11 + wl)); TRI(c, D, X(1), Y(10), X(7), Y(10), X(2), Y(10 + wl)); LN(c, SH, X(2), Y(10), X(2), Y(10 + wl * 0.8), 1);
    R(c, '#1a1410', X(16), Y(24), 1, 1); }
  // the Halcyon Ark: a white ship the length of a district, windows in its belly, its keel pointing down like a finger
  function arkDraw(c, x, y, s, t, a) { x = Math.round(x); y = Math.round(y); const L = Math.round(150 * s), HT = Math.max(4, Math.round(14 * s)), HB = Math.max(5, Math.round(18 * s)); c.globalAlpha = a == null ? 1 : a;
    art.glow(c, x, y + HB, L * 0.8, '#fff2d8', 0.12);
    // the keel, pointed down at the city like a finger
    const KL = Math.round(44 * s); for (let k = 0; k < KL; k++) { const w = Math.max(0, Math.round(9 * s * (1 - k / KL))); R(c, '#2a3044', x - w - 1, y + HB - 3 + k, w * 2 + 3, 1); R(c, k < KL * 0.5 ? '#d8dee8' : '#b8c0d0', x - w, y + HB - 3 + k, w + 1, 1); R(c, '#8a92a8', x + 1, y + HB - 3 + k, w, 1); }
    // the hull, column by column: a long stern, a bow that tapers to a point, a curved lit belly
    for (let dx = -L; dx <= L; dx++) { const u = dx / L, top = Math.round(HT * (u > 0.62 ? Math.max(0, (1 - u) / 0.38) : 1) * (u < -0.94 ? 0.7 : 1)), bot = Math.round(HB * Math.sqrt(Math.max(0, 1 - u * u)) * (u > 0.7 ? Math.max(0, 1 - (u - 0.7) / 0.3) : 1));
      if (top + bot <= 0) continue; const X = x + dx; R(c, '#2a3044', X, y - top - 1, 1, top + bot + 2);
      R(c, '#f6f8fc', X, y - top, 1, Math.max(1, Math.round(top * 0.35))); R(c, '#e2e8f2', X, y - top + Math.round(top * 0.35), 1, top - Math.round(top * 0.35)); R(c, '#c6cede', X, y, 1, Math.round(bot * 0.55)); R(c, '#9aa2b8', X, y + Math.round(bot * 0.55), 1, bot - Math.round(bot * 0.55));
      if (dx % 4 === 0 && bot > 4) { for (const k of [0.2, 0.45, 0.7]) { if (bot * k < 2) continue; const on = ((dx * 7 + Math.round(k * 10) + (t >> 5)) % 9) !== 0; R(c, on ? '#ffe9a8' : '#7a7458', X, y + Math.round(bot * k), Math.max(1, Math.round(s * 1.5)), 1); } } }
    // decks stepped up toward the stern, and a mast
    const deck = (u0, u1, h, dy) => { const X0 = x + Math.round(u0 * L), X1 = x + Math.round(u1 * L), Y = y - HT - dy; R(c, '#2a3044', X0 - 1, Y - h - 1, X1 - X0 + 2, h + 1); R(c, '#eef2f8', X0, Y - h, X1 - X0, h); R(c, '#ffffff', X0, Y - h, X1 - X0, 1); for (let k = X0 + 2; k < X1 - 2; k += 3) R(c, ((k + (t >> 6)) % 7) ? '#3a4a6a' : '#ffe9a8', k, Y - h + Math.round(h * 0.5), 2, 1); };
    deck(-0.85, 0.35, Math.round(6 * s), 0); deck(-0.7, 0.05, Math.round(6 * s), Math.round(6 * s)); deck(-0.55, -0.2, Math.round(7 * s), Math.round(12 * s));
    const mx = x - Math.round(0.38 * L); R(c, '#2a3044', mx - 1, y - HT - Math.round(34 * s), 3, Math.round(15 * s)); R(c, '#e8ecf4', mx, y - HT - Math.round(34 * s), 1, Math.round(15 * s)); R(c, (t >> 4) % 2 ? '#ff6a5a' : '#ffd0c0', mx, y - HT - Math.round(35 * s), 1, 1);
    c.globalAlpha = 1; }

  // ================================================================== the foot of the Skylift
  // the cable out of its pit, the wire fence, the gate and its clerk, the dead signal tower
  const CBX = 1271;
  function liftFoot(S, g, st) {
    S.addDraw((c, cx, cy, t) => { // heat shiver and the grit that goes up and does not come down
      const X = CBX - cx; c.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const y = ((i * 41 - t * (1.2 + (i % 3) * 0.5)) % 300 + 300) % 300 - 20, x = X + ((i * 13) % 30) - 15 + Math.sin(t * 0.07 + i) * 3; R(c, i % 3 ? '#e8c890' : '#fff0d0', x, y, 1, 2); } c.globalAlpha = 1;
      cableDraw(c, X, -10, g - cy - 2, -t * 0.6, 14); art.glow(c, X, g - cy - 4, 26, '#ffb060', 0.22);
      R(c, '#140c08', X - 22, g - cy - 2, 44, 3); R(c, '#3a2a1a', X - 26, g - cy - 4, 52, 2); R(c, '#6a4a2a', X - 26, g - cy - 4, 52, 1);
      // a car rides up every quarter hour
      if (st.car >= 0) liftCar(c, X, st.car - cy, t, {}); }, -3);
    S.addDraw((c, cx, cy) => { // the fence, wire between posts, a gate and its booth
      for (let x = 1296; x <= 1436; x += 20) { if (x > 1384 && x < 1420) continue; const X = x - cx, Y = g - cy; R(c, '#2a2420', X, Y - 26, 2, 26); R(c, '#6a5e50', X, Y - 26, 1, 26); }
      for (const h of [8, 15, 22]) { for (let x = 1296; x < 1436; x++) { if (x > 1384 && x < 1420) continue; if ((x + h) % 3) R(c, '#8a8478', x - cx, g - cy - h + Math.round(Math.sin(x * 0.3) * 0.6), 1, 1); } }
      const B = 1444 - cx, Y = g - cy; R(c, '#1a1410', B - 1, Y - 37, 28, 37); R(c, '#e8e2d0', B, Y - 36, 26, 36); R(c, '#c8962a', B, Y - 36, 26, 3); R(c, '#2a3044', B + 4, Y - 28, 18, 9); R(c, '#bfe8ff', B + 5, Y - 27, 16, 7); R(c, '#9a8a6a', B - 2, Y - 14, 30, 2);
      R(c, '#c8962a', B + 9, Y - 34, 8, 1); }, -2);
    S.addDraw((c, cx, cy) => { // the dead signal tower: a lattice, a ladder, a dark lamp on its lip
      const X = 1104 - cx, Y = g - cy, top = 82; R(c, '#1a1420', X - 9, Y - top, 2, top); R(c, '#1a1420', X + 8, Y - top, 2, top);
      for (let k = 0; k < top; k += 10) { LN(c, '#3a3040', X - 8, Y - k, X + 8, Y - k - 10); LN(c, '#3a3040', X + 8, Y - k, X - 8, Y - k - 10); R(c, '#4a4050', X - 9, Y - k, 19, 1); }
      for (let k = 2; k < top; k += 4) R(c, '#6a6070', X + 11, Y - k, 4, 1); R(c, '#4a4050', X + 11, Y - top, 1, top); R(c, '#4a4050', X + 15, Y - top, 1, top);
      R(c, '#2a2430', X - 14, Y - top - 3, 30, 3); R(c, '#6a6070', X - 14, Y - top - 3, 30, 1); R(c, '#2a2430', X - 2, Y - top - 13, 5, 10); R(c, '#5a5a4a', X - 1, Y - top - 12, 3, 4); }, -2.5);
  }
  scene('e5_a_lift', function* (S) {
    S.open('dunes', { fade: 40 }); S.bounds(1000, 1600); S.music('sky'); const g = S.gy(1300), F = { y: g, flat: true }; S.tint('#ff9a5a', 0.08, 1);
    const st = { car: -40 }; liftFoot(S, g, st);
    S.props([['crate', 1010, { n: 2, col: 'cream', z: -1.5 }], ['barrel', 1030, { col: 'rust', z: -1.4 }], ['rock', 1062, { w: 18, h: 8, z: 1 }], ['rubble', 1560, { w: 26, z: 1 }], ['sign', 1488, { text: '天梯', col: '#e8e2d0', tc: '#8a6418', h: 44, z: -2 }],
      ['flag', 1530, { col: 'gold', sym: 'sky', h: 60, z: -2.6 }], ['crate', 1580, { n: 1, col: 'cream', z: -1.2, mark: '箱' }]]);
    const kael = S.add('kael', Object.assign({ x: 1214, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 1178, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 1150, face: 1 }, F));
    const clerk = S.add('gateclerk', Object.assign({ sheet: 'guard', x: 1474, face: -1, name: '闸门书记员' }, F));
    const kiri = S.add('kiri', { x: 1100, y: g - 85, face: 1, pose: 'sit' });
    const gale = S.add('gale', { x: 1106, y: g - 85, face: 1, alpha: 0 }), sora = S.add('sora', { x: 1100, y: g - 85, face: 1, alpha: 0 });
    // Sora's kite: on her string, or (later) carrying Kael
    const kt = { on: 0, lift: 0 };
    S.addDraw((c, cx, cy, t) => { if (!kt.on || sora.hidden || sora.alpha < 0.5) return; const hx = sora.x + sora.face * 6, hy = sora.y - 26, kx = sora.x + sora.face * 10 + Math.sin(t * 0.05) * 3, ky = sora.y - 64 - kt.lift + Math.sin(t * 0.07) * 2;
      for (let i = 0; i <= 30; i++) { const p = i / 30; R(c, '#e8e2d4', hx + (kx - hx) * p - cx, hy + (ky + 16 - hy) * p + Math.sin(p * Math.PI) * 3 - cy, 1, 1); } kiteDraw(c, kx - cx, ky - cy, t, {}); }, 0.6);
    // the little crane that lands on Kael's head; the big one Kiri folds out of bread paper
    const pc = { on: 0, x: 0, y: 0, flap: 0 }, bc = { on: 0, s: 0.2, flap: 0, x: 1250 };
    S.addDraw((c, cx, cy, t) => { if (pc.on) craneDraw(c, Math.round(pc.x - cx), Math.round(pc.y - cy), 0.45, pc.on === 2 ? (Math.sin(t * 0.4) + 1) / 2 : pc.flap, -1, '#f4f2ea');
      if (bc.on) craneDraw(c, Math.round(bc.x - cx), Math.round(g - cy), bc.s, (Math.sin(t * 0.12) + 1) / 2 * 0.4, -1); }, 0.7);
    // dawn: the cable going up until the morning eats it, then down to the three at the fence
    S.camSet(CBX, 40, 1.5); S.camTo(CBX - 20, g - 60, 1.5, 160, 'io'); S.place('地表 · 天梯脚下', '黎明', 170);
    S.fork(function* () { yield 50; S.tween(st, { car: -60 }, 1, 'lin'); st.car = g - 26; S.sfx('charge'); S.tween(st, { car: -60 }, 700, 'in'); });
    yield 110;
    S.frame([fenn, kael, P(CBX, g)], { frames: 40, zmax: 1.9 }); yield 20;
    yield* say(S, rook, '这是我们见过最高的东西。', { shot: false, pose: 'lookup', keep: true });
    yield* say(S, kael, '是所有人见过最高的东西。', { shot: false, pose: 'lookup', keep: true });
    S.pose(rook, 'idle'); S.pose(kael, 'idle');
    // the gate: a pass, a seal, a face, a stamp
    S.frame([kael, clerk], { frames: 30, zmax: 2.0 }); yield 16; S.pose(clerk, 'a1', 1); S.sfx('block'); S.shake(1, 4); yield 14; S.pose(clerk, 'idle');
    yield* say(S, kael, '那就买张通行证。', { shot: false });
    S.frame([rook, kael], { frames: 24, zmax: 2.4 });
    yield* say(S, rook, '拿什么买？一颗螺栓，一截绳子，还有你这张脸。上面的人拿水洗街，你这张脸不值一桶。', { shot: false, pose: 'talk2' });
    // from above
    yield* say(S, 'kiri', '闸门那儿，你们过不去。', { shot: false, name: '？？？' });
    kael.face = -1; rook.face = -1; S.frame([kiri, kael], { frames: 30, zmax: 1.7 }); yield 10;
    pc.on = 1; pc.x = kiri.x + 6; pc.y = kiri.y - 10; S.sfx('swing'); S.tween(pc, { x: kael.x + 1, y: kael.y - 36 }, 50, 'io'); for (let i = 0; i < 50; i++) { pc.flap = (Math.sin(i * 0.5) + 1) / 2; yield 1; } pc.on = 2;
    S.shot(kael, 2.8, 20, -6); S.emote(kael, '?', 50); yield 40;
    S.fork(function* () { for (; pc.on;) { pc.x = kael.x + 1; pc.y = kael.y - 36; yield 1; } });
    S.frame([kiri, kael], { frames: 30, zmax: 1.8 });
    yield* say(S, kiri, '霍利斯的信使昨晚到了。说来三个：一个吵的，一群的，一头狼。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, kiri, '他把吵的那个说轻了。', { shot: false, pose: 'sit', keep: true });
    S.shot(kiri, 2.5, 30, 8);
    yield* say(S, kiri, '我是{kiri}，纸驿的。我们不载人，只送信。这封给贵族环“庄家边”的扎拉——揣着它，你们就是信。', { shot: false, pose: 'sit', keep: true });
    S.frame([kiri, kael], { frames: 30, zmax: 1.8 });
    yield* say(S, kiri, '环上搜信使。不搜穷得不值一搜的人。', { shot: false, pose: 'sit', keep: true });
    // two come down the ladder without most of the rungs; the kite pulls Sora off her feet and she lets it
    S.shot(kiri, 2.4, 20, 0);
    yield* say(S, kiri, '盖尔！索拉！来客人了！', { shot: false, pose: 'shout' });
    S.pose(kiri, 'sit'); S.frame([P(1104, g - 80), kael], { frames: 40, zmax: 1.7 });
    gale.alpha = sora.alpha = 1; kt.on = 1; S.jumpTo(gale, 1136, g, 30, 40); yield 12; S.jumpTo(sora, 1160, g, 40, 44); yield 48; gale.face = sora.face = 1;
    S.sfx('swing'); kt.lift = 6; S.jumpTo(sora, 1176, g, 22, 40); fx.dust(sora.x, g, 3, 1); yield 44; sora.face = 1;
    S.frame([sora, kael], { frames: 30, zmax: 2.2 }); sora.face = 1; kael.face = -1; S.pose(sora, 'cheer'); yield 20; S.pose(sora, 'idle');
    yield* say(S, sora, '瘦的这个太轻了，会飞到月亮上去。', { shot: false, to: kael });
    yield* say(S, kael, '我不瘦。我是流线型。', { shot: false, pose: 'cross', keep: true });
    yield* say(S, sora, '你是一条围巾里裹了个男孩。我叫索拉，我飞。他叫盖尔，他吹。', { shot: false }); S.pose(kael, 'idle');
    S.shot(rook, 2.6, 14, 4); S.emote(rook, '?', 40); S.pose(rook, 'lookup'); yield 36; S.pose(rook, 'idle');
    // Fenn looks at the kite, then up the cable
    S.shot(fenn, 2.6, 30, 6); S.pose(fenn, 'lookup'); yield 28;
    yield* say(S, fenn, '不。', { shot: false, cps: 6, pose: 'lookup', keep: true }); S.pose(fenn, 'idle');
    // Kiri folds a crane out of bread paper until it is the size of a cart and looks at Rook with a paper eye
    S.jumpTo(kiri, 1214, g, 40, 40); yield 40; kiri.face = 1; pc.on = 0;
    S.frame([kiri, rook, P(1262, g)], { frames: 30, zmax: 2.1 }); S.pose(kiri, 'cast'); bc.on = 1; S.sfx('swing'); fx.spark(1250, g - 8, '#e8d8b0', 8, 1.2);
    S.tween(bc, { s: 1.6 }, 50, 'out'); yield 52; S.pose(kiri, 'idle');
    yield* say(S, kiri, '你压舱。你们一共几个？', { shot: false, to: rook });
    const rc = [cloneOf(S, rook, 'rk1', rook.x, Object.assign({ alpha: 0 }, F)), cloneOf(S, rook, 'rk2', rook.x, Object.assign({ alpha: 0 }, F)), cloneOf(S, rook, 'rk3', rook.x, Object.assign({ alpha: 0 }, F))];
    S.pose(rook, 'fist'); S.sfx('tele'); rc.forEach((a, i) => { a.face = 1; S.tween(a, { alpha: 0.72 }, 10, 'lin'); S.go(a, rook.x - 22 - i * 18, 1.2, 'walk'); fx.ring(rook.x, g - 20, '#e8f8f4', 2, 18, 12); }); yield 40; S.pose(rook, 'idle');
    S.frame([kiri, rook, rc[2]], { frames: 24, zmax: 2.1 });
    yield* say(S, rook, '看我们有多害怕。', { shot: false, pose: 'cheer' });
    yield* say(S, kiri, '六个是尾巴。七个是麻烦。', { shot: false, to: rook });
    // the draught takes them the way a river takes a leaf
    S.music('arrival'); S.frame([P(1150, g - 60), P(1300, g - 60)], { frames: 40, zmax: 1.4 }); yield 20;
    S.sfx('awaken'); S.go(kael, sora.x + 14, 1.6, 'run'); yield 30; kael.face = 1; S.pose(kael, 'hoverarm'); S.pose(sora, 'hover');
    const up = (a, dy, n, d) => S.fork(function* () { yield d || 0; const y0 = a.y; S.pose(a, a === kael ? 'hoverarm' : 'hover'); for (let i = 1; i <= n; i++) { a.y = y0 - dy * (i / n) * (i / n); yield 1; } });
    up(sora, 160, 120); up(kael, 160, 120); kt.lift = 0;
    S.fork(function* () { yield 20; S.pose(gale, 'cast'); for (let i = 0; i < 70; i++) { fx.spark(gale.x + Math.sin(i) * 8, g - (i * 3) % 60, '#c8ffe0', 1, 1); yield 1; } });
    up(gale, 190, 130, 24); up(fenn, 182, 130, 24);
    S.camTo(1210, g - 140, 1.4, 110, 'in'); yield 110;
    yield* S.close(16);
    yield* S.title(5, '天空', 'EPISODE 5 · THE SKY');
  });
  // ================================================================== up the cable
  // the sky as they climb it: dawn, clouds falling past, the cable, grit; st.v = climb speed, st.cloud = inside the cloud
  function climbSky(S, st) {
    S.addDraw((c, cx, cy, t) => { if (!st.on) return; st.off += st.v;
      for (let y = 0; y < 270; y += 3) { const k = y / 270, r = Math.round(58 + 170 * k * k), g2 = Math.round(106 + 90 * k), b = Math.round(184 - 64 * k); R(c, 'rgb(' + r + ',' + g2 + ',' + b + ')', 0, y, 480, 3); }
      art.glow(c, 60, 250, 140, '#ffcf8a', 0.3);
      for (let i = 0; i < 16; i++) { const sp = 0.25 + (i % 4) * 0.18, x = ((i * 137) % 560) - 40, y = (((i * 71 + st.off * sp) % 360) + 360) % 360 - 60, w = 30 + (i % 5) * 14, h = 6 + (i % 3) * 3;
        c.globalAlpha = 0.35 + (i % 3) * 0.15; R(c, '#f8eee6', x, y, w, h); R(c, '#ffffff', x + 4, y - 2, w - 10, 2); R(c, '#d8c8d0', x + 2, y + h, w - 4, 1); c.globalAlpha = 1; }
      cableDraw(c, st.cx, -10, 280, st.off * 1.0, 14);
      c.globalAlpha = 0.5; for (let i = 0; i < 24; i++) { const x = st.cx - 30 + (i * 23) % 60, y = (((i * 37 + st.off * 2.2) % 300) + 300) % 300 - 20; R(c, '#fff2d8', x, y, 1, 3); } c.globalAlpha = 1;
      if (st.car != null) liftCar(c, st.cx, st.car, t, st.carO || {});
    }, -60);
    S.addDraw((c, cx, cy, t) => { if (st.cloud <= 0) return; c.globalAlpha = Math.min(1, st.cloud); R(c, '#eef2f6', 0, 0, 480, 270); c.globalAlpha = Math.min(1, st.cloud) * 0.6;
      for (let i = 0; i < 40; i++) { const x = (i * 53) % 480, y = (((i * 29 + st.off * 3) % 300) + 300) % 300 - 20; R(c, '#c8d4e0', x, y, 1, 6); } c.globalAlpha = 1; }, 40);
  }
  // the Surface from above, like a dropped map: dunes, the Glowwild green by day, the Crater full of glass
  function mapDraw(c, t) { const B = 12, cxm = 80, cym = 45;
    for (let j = 0; j < 90; j++) for (let i = 0; i < 160; i++) {
      const d1 = Math.hypot(i - 46, j - 60), d2 = Math.hypot(i - 118, j - 30), dc = Math.hypot(i - cxm, j - cym); let col;
      const dune = Math.sin(i * 0.16 + j * 0.07 + Math.sin(j * 0.11) * 2);
      col = dune > 0.6 ? '#b07a42' : dune > -0.2 ? '#c8925a' : '#d8a668';
      if (d1 < 15 + Math.sin(i * 0.7) * 2) col = d1 < 9 ? ((i * 7 + j * 3 + (t >> 3)) % 13 === 0 ? '#d8ffb0' : '#5ad86a') : '#3a8a3a';
      if (d2 < 11) col = d2 > 9.5 ? '#6a5a4a' : ((i * 11 + j * 5 + (t >> 2)) % 17 === 0 ? '#ffffff' : (i + j) % 3 ? '#8ad0e0' : '#b8ecf4');
      if ((i * 3 + j * 7) % 97 === 0) col = '#6a4a2a';
      if (Math.abs(j - 70 + i * 0.12) < 0.6 && i > 20) col = '#9a6a3a';
      if (dc < 2.2) col = '#100c14'; else if (dc < 3.2) col = '#4a3a2a';
      c.fillStyle = col; c.fillRect(i * B, j * B, B, B); }
    art.glow(c, 46 * B, 60 * B, 260, '#7affa0', 0.22 + 0.05 * Math.sin(t * 0.1));
    c.globalAlpha = 0.55; for (let k = 0; k < 5; k++) { const x = ((k * 520 + t * 3) % 2600) - 400, y = 120 + k * 190; c.fillStyle = '#ffffff'; c.fillRect(x, y, 380, 60); c.fillRect(x + 40, y - 24, 260, 24); } c.globalAlpha = 1; }
  scene('e5_b_climb', function* (S) {
    S.open(MV.P('aurelia'), { fade: 20 }); S.music('sky');
    const st = { on: 1, off: 0, v: 1.6, cloud: 0, cx: 300, car: null, carO: { boy: 1 } }; climbSky(S, st);
    const KX = 212, KY = 44, BAR = 26, FY = KY + BAR + 42, kp = { x: KX, y: KY };
    S.addDraw((c, cx, cy, t) => { if (!st.on) return; kiteDraw(c, kp.x - cx + Math.sin(t * 0.05) * 2, kp.y - cy, t, { bar: BAR }); }, -0.5);
    const sora = S.add('sora', { x: KX - 10, y: FY, face: 1, pose: 'hoverarm', fly: true }), kael = S.add('kael', { x: KX + 10, y: FY, face: 1, pose: 'hoverarm', fly: true });
    // above: Gale on a column of wind, Fenn holding on with his eyes shut; below: the crane, Rook, and his copies by their ankles
    const gale = S.add('gale', { x: 404, y: 70, face: -1, pose: 'cast', fly: true }), fenn = S.add('fenn', { x: 384, y: 74, face: 1, pose: 'hoverarm', fly: true });
    S.addDraw((c, cx, cy, t) => { if (!st.on) return; for (let i = 0; i < 26; i++) { const y = 70 + ((i * 11 - t * 2) % 200 + 200) % 200, w = 6 + ((i * 7) % 8), x = 396 + Math.sin(t * 0.1 + i) * w; R(c, i % 2 ? '#dafff0' : '#a8f0d0', x - cx, y - cy, 3, 1); } }, -0.6);
    const CRX = 352, CRY = 214;
    S.addDraw((c, cx, cy, t) => { if (!st.on) return; craneDraw(c, CRX - cx, CRY - cy + Math.round(Math.sin(t * 0.06) * 2), 1.5, (Math.sin(t * 0.15) + 1) / 2 * 0.7, 1); }, -0.4);
    const rook = S.add('rook', { x: CRX + 4, y: CRY - 10, face: 1, pose: 'sit', fly: true });
    const rc = [0, 1, 2].map(i => cloneOf(S, rook, 'rkc' + i, CRX - 26 - i * 4, { y: CRY + 10 + i * 30, pose: 'hoverarm', face: -1, fly: true }));
    S.camSet(240, 128, 1.02); S.camTo(236, 124, 1.1, 300, 'lin'); S.sfx('awaken'); yield 80;
    S.frame([sora, kael], { frames: 30, zmax: 2.4, margin: 30 });
    yield* say(S, sora, '别往下看！', { shot: false, pose: 'hoverarm', keep: true, cps: 16 });
    // he looks down
    S.shot(kael, 3.0, 20, 0); kael.face = -1; S.emote(kael, '!', 40); yield 30;
    const mp = insert(S, (c, t) => mapDraw(c, t), { veil: 'rgba(0,0,0,0)' }); yield* show(S, mp, 60, 24);
    yield* say(S, kael, '它看起来……是一整个东西。', { shot: false, cps: 11, push: 0 });
    yield* hide(S, mp, 20); kael.face = 1;
    S.frame([sora, kael], { frames: 0, zmax: 2.4, margin: 30 });
    yield* say(S, kael, '从上面看！它是一整个东西！', { shot: false, pose: 'hoverarm', keep: true, cps: 16 });
    S.shot(sora, 2.8, 20, 6);
    yield* say(S, sora, '本来就是一整个！只不过意见多！', { shot: false, pose: 'hoverarm', keep: true, cps: 16 });
    S.sfx('swing'); S.shake(2, 10);
    // below, seven of Rook, all screaming; above, Fenn with his eyes shut
    S.frame([rook, rc[2]], { frames: 30, zmax: 2.0, margin: 20 });
    S.emote(rook, 'sweat', 40); yield 36;
    S.frame([gale, fenn], { frames: 30, zmax: 2.6, margin: 20 }); S.emote(fenn, 'sweat', 80);
    yield* say(S, gale, '睁眼。', { shot: false, pose: 'cast', keep: true });
    yield* say(S, fenn, '不。', { shot: false, pose: 'hoverarm', keep: true, cps: 6 });
    // a lift car comes down past them; a small boy at the glass
    S.frame([kael, P(st.cx, FY)], { frames: 30, zmax: 2.0, margin: 30 }); st.car = -40; S.tween(st, { car: FY - 40 }, 120, 'out'); yield 120;
    st.carO.wave = 1; yield 30; S.pose(kael, 'cheer'); S.emote(kael, 'spark', 40); yield 50;
    st.carO.blind = 1; S.sfx('block'); yield 30; S.pose(kael, 'hoverarm'); S.tween(st, { car: 320 }, 140, 'in');
    S.frame([sora, kael], { frames: 30, zmax: 2.4, margin: 30 });
    yield* say(S, sora, '他们不爱看见我们。我们不在时刻表上。', { shot: false, pose: 'hoverarm', keep: true });
    st.car = null; yield* MV.ep5.ride(S, { st, kp, kael, sora, BAR });   // (played: the heat off the cable, js/story/ch05-stage.js)
    // the cloud, wet and white; then out of the top of it
    S.tween(st, { cloud: 1 }, 60, 'lin'); S.camTo(240, 130, 1.2, 60, 'io'); yield 90; st.on = 0;
    kael.y = 236; sora.y = 236; kael.x = 150; sora.x = 128; [gale, fenn, rook].concat(rc).forEach(a => a.hidden = true);
    const ark = { a: 1 }; S.addDraw((c, cx, cy, t) => { cableDraw(c, 300 - cx, 96 - cy, 280, -t * 0.5, 8); arkDraw(c, 300 - cx, 56 - cy + Math.sin(t * 0.01) * 1.5, 0.9, t, ark.a); }, -50);
    S.addDraw((c, cx, cy, t) => { kiteDraw(c, 140 - cx, kael.y - 70 - cy, t, { bar: 26 }); }, -0.5);
    S.camSet(240, 140, 1.0); S.music('arrival'); S.tween(st, { cloud: 0 }, 60, 'lin'); S.place('奥蕾莉亚', '天空之城', 170);
    S.fork(function* () { const y0 = kael.y; for (let i = 1; i <= 140; i++) { kael.y = sora.y = y0 - 82 * (1 - Math.pow(1 - i / 140, 2)); yield 1; } });
    S.camTo(250, 118, 1.06, 220, 'lin'); yield 160;
    S.frame([sora, kael], { frames: 40, zmax: 2.3, margin: 30 }); S.pose(kael, 'hoverarm'); kael.face = 1; yield 20;
    yield* say(S, kael, '……那是什么？', { shot: false, pose: 'hoverarm', keep: true, cps: 10 });
    S.camTo(300, 80, 1.7, 60, 'io'); yield 50;
    yield* say(S, sora, '方舟。别一直盯着看。', { shot: false, push: 0 });
    yield* say(S, sora, '在上面，它会盯回来。', { shot: false, push: 0, hold: 20 });
    yield* S.close(20);
  });

  // ================================================================== the House Edge
  // a card room cut into the noble quarter: red walls, gold pilasters, chandeliers, green felt; x0..x1 the room
  function cardRoom(S, g, x0, x1) {
    S.addDraw((c, cx, cy, t) => { const X0 = x0 - cx, W = x1 - x0, Y = g - cy;
      R(c, '#14060a', X0, -20, W, Y - 128 + 20); R(c, '#3a1016', X0, Y - 128, W, 128);
      for (let x = x0; x < x1; x += 6) R(c, '#44141c', x - cx, Y - 120, 2, 96);
      for (let x = x0; x < x1; x += 6) for (let y = 8; y < 96; y += 12) R(c, '#5a1c24', x - cx + 1, Y - 120 + y + ((x / 6) % 2) * 6, 1, 2);
      R(c, '#8a6418', X0, Y - 128, W, 8); R(c, '#e0b04a', X0, Y - 128, W, 1); R(c, '#5a3a0a', X0, Y - 121, W, 1);
      R(c, '#2a1410', X0, Y - 24, W, 24); R(c, '#c8962a', X0, Y - 25, W, 1); for (let x = x0; x < x1; x += 22) R(c, '#3a1c14', x - cx, Y - 20, 18, 16);
      for (let x = x0 + 40; x < x1; x += 110) { R(c, '#5a3a0a', x - cx - 1, Y - 120, 8, 96); R(c, '#c8962a', x - cx, Y - 120, 6, 96); R(c, '#ffe08a', x - cx, Y - 120, 1, 96); R(c, '#8a6418', x - cx + 5, Y - 120, 1, 96); }
      for (let x = x0 + 95; x < x1 - 30; x += 110) { R(c, '#c8962a', x - cx - 14, Y - 106, 30, 40); R(c, '#1a0a0c', x - cx - 12, Y - 104, 26, 36); R(c, '#3a2a3a', x - cx - 10, Y - 102, 10, 30); R(c, '#5a4a6a', x - cx - 10, Y - 102, 2, 30); }
      // the carpet
      R(c, '#4a121a', X0, Y, W, 60); R(c, '#7a2a2a', X0, Y, W, 1); for (let x = x0; x < x1; x += 10) R(c, '#6a1a22', x - cx, Y + 6 + ((x / 10) % 2) * 4, 4, 1);
    }, -5);
    // chandeliers
    S.addDraw((c, cx, cy, t) => { for (const x of [x0 + 70, x0 + 230, x0 + 390]) { if (x > x1) continue; const X = x - cx, Y = g - cy - 102; R(c, '#5a4a2a', X, Y - 30, 1, 30); art.glow(c, X, Y + 2, 30, '#ffd88a', 0.22);
      R(c, '#8a6418', X - 11, Y, 23, 3); R(c, '#e0b04a', X - 11, Y, 23, 1); R(c, '#c8962a', X - 2, Y - 6, 5, 6); for (let k = -2; k <= 2; k++) { R(c, '#f4ecd8', X + k * 5, Y - 4, 1, 4); R(c, (t >> 3) % 3 === (k + 2) % 3 ? '#ffffff' : '#ffd27a', X + k * 5, Y - 6, 1, 2); }
      for (let k = -2; k <= 2; k++) R(c, '#d8f0ff', X + k * 4, Y + 4 + Math.abs(k), 1, 2); } }, -4);
    // the other tables: nobles in high collars losing fortunes politely
    S.addDraw((c, cx, cy, t) => { for (const [x, n] of [[x0 + 60, 2], [x1 - 70, 2]]) { const X = x - cx, Y = g - cy;
      for (let k = 0; k < n; k++) { const px = X - 14 + k * 28, col = ['#2a3a5a', '#4a2a4a', '#3a4a3a'][k % 3], bob = ((t + k * 40) >> 5) % 2; R(c, '#0c0a10', px - 5, Y - 30 - bob, 11, 22); R(c, col, px - 4, Y - 29 - bob, 9, 20); R(c, '#e8e0d0', px - 4, Y - 29 - bob, 9, 3); R(c, '#e8c8a8', px - 3, Y - 36 - bob, 7, 7); R(c, '#2a1a14', px - 3, Y - 37 - bob, 7, 2); R(c, '#1a1410', px + (k ? -2 : 2), Y - 33 - bob, 1, 1); }
      R(c, '#0c0a10', X - 21, Y - 17, 43, 4); R(c, '#1e5a3a', X - 20, Y - 16, 41, 2); R(c, '#c8962a', X - 20, Y - 14, 41, 1); R(c, '#2a1410', X - 18, Y - 13, 3, 13); R(c, '#2a1410', X + 16, Y - 13, 3, 13);
      for (let k = 0; k < 3; k++) { R(c, ['#e84a4a', '#4a8ae8', '#f4f0e0'][k], X - 6 + k * 5, Y - 19, 3, 2); } } }, -1.5);
    // the cashier's cage
    S.addDraw((c, cx, cy) => { const X = x1 - 150 - cx, Y = g - cy; R(c, '#2a1410', X, Y - 50, 40, 50); R(c, '#1a0a08', X + 3, Y - 44, 34, 24); for (let k = 0; k < 9; k++) R(c, '#c8962a', X + 3 + k * 4, Y - 44, 1, 24); R(c, '#e0b04a', X, Y - 50, 40, 2); R(c, '#e0b04a', X, Y - 20, 40, 2); }, -2);
  }
  // Zara's table (in front of her): green felt, gold edge, a cloth that hangs to the floor
  function zaraTable(S, g, x, st) {
    S.addDraw((c, cx, cy, t) => { const X = x - cx, Y = g - cy; R(c, '#0c0a10', X - 23, Y - 17, 47, 5); R(c, '#1e5a3a', X - 22, Y - 16, 45, 3); R(c, '#2a7a4a', X - 22, Y - 16, 45, 1); R(c, '#c8962a', X - 22, Y - 13, 45, 1);
      R(c, '#3a0e14', X - 22, Y - 12, 45, 10); R(c, '#c8962a', X - 22, Y - 3, 45, 1); for (let k = 0; k < 5; k++) R(c, '#5a1c24', X - 18 + k * 9, Y - 11, 1, 8);
      if (st.letter) { R(c, '#2a2018', X - 15, Y - 19, 9, 4); R(c, '#efe6d0', X - 14, Y - 18, 7, 2); R(c, '#a83a2a', X - 11, Y - 18, 2, 1); }
      for (const cd of st.cards) { const k = Math.min(1, Math.max(0, (t - cd.t0) / 24)); if (k <= 0) continue; const px = cd.x0 + (cd.x - cd.x0) * k, py = cd.y0 + (cd.y - cd.y0) * k - Math.sin(k * Math.PI) * 12, flip = k < 1 ? ((t >> 2) % 2) : 0;
        R(c, '#3a2a0a', px - cx - 2, py - cy - (flip ? 1 : 2), 5, flip ? 2 : 4); R(c, flip ? '#c8962a' : '#f8f4ea', px - cx - 1, py - cy - (flip ? 1 : 1), 3, flip ? 1 : 2); }
      if (st.disc) { const px = st.disc - cx; R(c, '#5a3a0a', px - 3, Y - 19, 7, 3); R(c, '#ffd84a', px - 2, Y - 19, 5, 2); }
    }, 0.35);
  }
  // inserts: Jax's card with the hole, the two of wells, the gold seat token
  const cardFace = (q, x, y) => { q('#3a2a0a', x - 1, y - 1, 32, 44); q('#c8962a', x, y, 30, 42); q('#f8f4ea', x + 1, y + 1, 28, 40); };
  function holeCard(c, t) { const q = grid(c, 14, 960 - 15 * 14 - 200, 540 - 21 * 14); cardFace(q, 0, 0); q('#a83a2a', 3, 3, 3, 4); q('#a83a2a', 24, 35, 3, 4); q('#c8962a', 8, 8, 14, 1); q('#c8962a', 8, 33, 14, 1);
    for (let dy = -5; dy <= 5; dy++) { const dx = Math.floor(Math.sqrt(25 - dy * dy) + 0.3); q('#2a1a0a', 15 - dx - 1, 21 + dy, dx * 2 + 3, 1); q('#ffe8a0', 15 - dx, 21 + dy, dx * 2 + 1, 1); }
    art.glow(c, 960 - 200, 540, 90, '#ffd27a', 0.4); q('#fff8e0', 14, 19, 3, 3);
    c.fillStyle = '#efe6d0'; c.fillRect(1060, 420, 520, 200); c.fillStyle = '#b8ac90'; c.fillRect(1060, 612, 520, 8);
    MV.txt(c, '给那孩子的座位。', 1320, 480, 46, '#3a2a1a', {}); MV.txt(c, '这下两清。　—— 杰', 1320, 560, 46, '#3a2a1a', {}); }
  function wellsCard(c, t) { const q = grid(c, 16, 960 - 15 * 16, 540 - 21 * 16); cardFace(q, 0, 0);
    const well = (x, y) => { q('#1a3a6a', x, y, 5, 4); q('#5aa0e8', x + 1, y + 1, 3, 2); q('#3a2a1a', x - 1, y - 3, 1, 3); q('#3a2a1a', x + 5, y - 3, 1, 3); q('#3a2a1a', x - 1, y - 3, 7, 1); };
    well(2, 4); well(23, 34); const bucket = (x, y) => { q('#2a1a0a', x, y, 8, 9); q('#8a5a2a', x + 1, y + 1, 6, 7); q('#5aa0e8', x + 1, y + 1, 6, 2); q('#2a1a0a', x + 1, y - 3, 6, 1); q('#2a1a0a', x, y - 2, 1, 2); q('#2a1a0a', x + 7, y - 2, 1, 2); };
    bucket(11, 9); bucket(11, 25); MV.txt(c, '2', 960 - 15 * 16 + 70, 540 - 21 * 16 + 50, 60, '#1a3a6a', {}); }
  function goldDisc(c, t) { const X = 960, Y = 540, r = 230; for (let dy = -r; dy <= r; dy += 10) { const dx = Math.floor(Math.sqrt(r * r - dy * dy)); c.fillStyle = dy < -r * 0.4 ? '#ffe89a' : dy < r * 0.3 ? '#e0b04a' : '#a87a1a'; c.fillRect(X - dx, Y + dy, dx * 2, 10); }
    c.fillStyle = '#7a5a10'; for (let dy = -r + 30; dy <= r - 30; dy += 10) { const dx = Math.floor(Math.sqrt((r - 30) * (r - 30) - dy * dy)); c.fillRect(X - dx, Y + dy, 10, 10); c.fillRect(X + dx - 10, Y + dy, 10, 10); }
    const q = grid(c, 10, X - 100, Y - 140); q('#5a3a0a', 4, 0, 12, 10); q('#5a3a0a', 0, 10, 20, 3); q('#8a6418', 4, 7, 12, 2);
    const q2 = grid(c, 10, X - 120, Y + 20); for (let i = 0; i < 3; i++) { q2('#5a3a0a', i * 7, 2, 6, 4); q2('#e0b04a', i * 7 + 1, 3, 4, 2); } q2('#5a3a0a', 21, 0, 2, 3); q2('#5a3a0a', 24, 4, 2, 3);
    art.glow(c, X - 60, Y - 120, 120, '#fff4c8', 0.3 + 0.1 * Math.sin(t * 0.1)); }
  scene('e5_c_cards', function* (S) {
    S.open('noble', { fade: 24 }); const X0 = 500, X1 = 960; S.bounds(X0, X1); S.music('lore'); const g = S.gy(700), F = { y: g, flat: true };
    cardRoom(S, g, X0, X1); const tb = { letter: 0, cards: [], disc: 0 }; zaraTable(S, g, 700, tb);
    S.props([['crate', 946, { n: 1, col: 'wood', z: 1, mark: '庄' }], ['lantern', 920, { h: 30, col: 'gold', z: -1 }]]);
    const zara = S.add('zara', Object.assign({ x: 712, face: -1, z: -0.2 }, F)), lin = S.add('lin', Object.assign({ x: 748, face: -1, z: -0.3 }, F));
    const kael = S.add('kael', Object.assign({ x: 520, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 494, face: 1, z: -0.3 }, F)), fenn = S.add('fenn', Object.assign({ x: 470, face: 1 }, F));
    // Zara deals a hand to nobody; the cards turn in the air before they land
    const deal = S.fork(function* () { for (let i = 0; ; i++) { S.pose(zara, i % 2 ? 'cast' : 'idle'); tb.cards.push({ x0: zara.x - 8, y0: g - 24, x: 690 + (i % 4) * 5, y: g - 17, t0: S.t }); if (tb.cards.length > 5) tb.cards.shift(); S.sfx('blip', 1400); yield 46; } });
    S.camSet(700, g - 60, 1.5); S.camTo(706, g - 58, 1.6, 300, 'lin'); S.place('奥蕾莉亚 · 贵族环', '庄家边', 160); yield 40;
    S.go(rook, 622, 0.8, 'walk'); S.go(fenn, 590, 0.8, 'walk'); S.pose(lin, 'cross'); S.frame([kael, zara], { frames: 150, zmax: 2.0 }); yield* S.walk(kael, 656, 0.8, 'walk'); yield* arrive(rook);
    S.kill(deal); S.pose(zara, 'idle'); const G3 = o => S.frame([rook, kael, zara], Object.assign({ frames: 20, zmax: 2.4, margin: 30 }, o || {})); S.frame([rook, kael, zara, lin], { frames: 20, zmax: 2.4, margin: 24 });
    yield* say(S, zara, '你们不是会员。', { shot: false, to: kael });
    S.pose(kael, 'offer'); tb.letter = 1; S.sfx('blip', 900); yield 16;
    yield* say(S, kael, '我们带了封信。', { shot: false, pose: 'offer' }); S.pose(kael, 'idle');
    S.shot(zara, 3.0, 20, -6); S.emote(zara, '...', 30); yield 40; tb.letter = 0; S.pose(zara, 'a1', 1); S.sfx('swing'); yield 20; S.pose(zara, 'lookup');
    const hc = insert(S, holeCard); yield* show(S, hc, 30);
    yield* say(S, zara, '杰克斯。', { shot: false, cps: 8, push: 0 });
    yield* hide(S, hc); S.pose(zara, 'idle'); G3({ frames: 0 });
    yield* say(S, zara, '我十九岁那年，他一枪打掉了我帽子上这张牌。他说，他瞄的是我身后那个人。', { shot: false });
    S.shot(zara, 3.0, 20, -6);
    yield* say(S, zara, '“给那孩子的座位。这下两清。”', { shot: false, cps: 11 });
    yield* say(S, zara, '不清。两清，是不玩了的人才说的话。', { shot: false });
    S.shot(kael, 3.2, 16, 8);
    yield* say(S, kael, '我就是那孩子。', { shot: false, pose: 'point', after: 'idle' });
    G3();
    yield* say(S, zara, '看出来了。我是扎拉，这是我的庄。那是琳，她替我看背后。', { shot: false });
    S.frame([zara, lin], { frames: 20, zmax: 2.8 }); S.pose(lin, 'bow'); yield 30; S.pose(lin, 'guard');
    S.shot(zara, 2.6, 20, -10);
    yield* say(S, zara, '深线六年没人替它报名。我手里这个座，是深线人能坐的唯一一把椅子。', { shot: false });
    G3(); S.pose(lin, 'cross');
    yield* say(S, zara, '一人一张牌，大的赢。你赢，座位归你。你输——你欠我。', { shot: false });
    S.shot(kael, 3.2, 12, 8);
    yield* say(S, kael, '欠什么？', { shot: false });
    S.shot(zara, 3.0, 12, -6);
    yield* say(S, zara, '还没定。那是最贵的一种。', { shot: false, pose: 'cast', after: 'idle' });
    S.shot(kael, 2.8, 16, 6);
    yield* say(S, kael, '发。', { shot: false, cps: 6 });
    // one card skates across the felt and stops exactly in front of him
    tb.cards = [{ x0: zara.x - 8, y0: g - 24, x: 680, y: g - 17, t0: S.t }]; S.pose(zara, 'cast'); S.sfx('swing'); yield 30; S.pose(zara, 'idle');
    yield* MV.ep5.flip(S, kael);   // (played: he turns it over)
    const wc = insert(S, wellsCard); yield* show(S, wc, 20);
    yield* say(S, zara, '井二。整副牌里最小的一张。挺配你。', { shot: false, push: 0 });
    yield* hide(S, wc); S.shot(kael, 3.6, 0, 6); S.emote(kael, '...', 40); S.pose(lin, 'think'); yield 40;
    // hers face down under one finger; the other hand slides something across
    S.frame([kael, zara], { frames: 0, zmax: 2.8, margin: 30 }); S.pose(zara, 'offer'); tb.disc = 712; S.sfx('swing'); S.tween(tb, { disc: 684 }, 30, 'out'); yield 36;
    const gd = insert(S, goldDisc); yield* show(S, gd, 20);
    yield* say(S, zara, '你输了。', { shot: false, push: 0 });
    yield* hide(S, gd); S.pose(zara, 'idle'); S.shot(kael, 3.2, 0, 8);
    yield* say(S, kael, '你连看都没看！', { shot: false, pose: 'shock', after: 'idle' });
    S.shot(zara, 2.9, 16, -6);
    yield* say(S, zara, '不用看。这副牌我比亲姐妹还熟。你输了，座位照样归你。现在，你欠我。', { shot: false });
    yield* say(S, zara, '深线十九年都是一赔一百。一赔一百，在这儿的意思是：没人在数。', { shot: false });
    G3({ frames: 16 }); S.pose(lin, 'guard');
    yield* say(S, kael, '那就开始数。', { shot: false, pose: 'fist', after: 'idle' });
    S.shot(zara, 3.2, 12, -6);
    yield* say(S, zara, '我什么都数。', { shot: false });
    S.frame([zara, lin], { frames: 20, zmax: 2.6 }); S.pose(lin, 'idle');
    S.pose(zara, 'offer'); S.sfx('blip', 1200); fx.spark(zara.x - 10, g - 22, GOLD, 4, 0.8); yield 20; S.pose(zara, 'idle');
    yield* say(S, zara, '明天，去论证厅把名字写进册子。今晚，去歌剧院，我的包厢。他们在排大比的会歌——学学你要输给的调子。', { shot: false });
 G3(); S.pose(lin, 'cross');
    yield* say(S, kael, '我们不会输。', { shot: false });
    S.shot(zara, 3.0, 12, -6);
    yield* say(S, zara, '那就学会了，跟着唱。', { shot: false, hold: 6 });
    // on the way out
    S.go(kael, 520, 0.9, 'walk'); S.go(rook, 548, 0.9, 'walk'); S.go(fenn, 494, 0.9, 'walk'); S.frame([P(540, g), P(640, g)], { frames: 60, zmax: 2.0 }); yield 40;
    yield* say(S, rook, '她那张是三。那会儿我们有一个在她身后。', { shot: false });
    yield* say(S, kael, '你不是说都回去了？', { shot: false });
    S.shot(rook, 2.6, 20, 0); yield* arrive(rook); rook.face = -1; 
    yield* say(S, rook, '我们说回去了两个。可没说一共几个。', { shot: false, pose: 'cheer', hold: 10 });
    yield* S.close(20);
  });
  // ================================================================== the opera: the anthem goes down, and its last note goes up
  function operaHouse(S, g, x0, x1, st) {
    S.addDraw((c, cx, cy, t) => { const X0 = x0 - cx, W = x1 - x0, Y = g - cy;
      R(c, '#3a6aa8', X0, -20, W, Y - 150 + 20); for (let i = 0; i < 9; i++) { const x = X0 + ((i * 83) % W), y = Y - 210 + (i * 17) % 50; R(c, '#e8f0f8', x, y, 26 + (i % 3) * 10, 4); R(c, '#ffffff', x + 4, y - 2, 14, 2); }
      R(c, '#8a6418', X0, Y - 152, W, 6); R(c, '#e0b04a', X0, Y - 152, W, 1);
      R(c, '#4a0c14', X0, Y - 146, W, 146);
      for (const ty of [118, 88, 58]) { R(c, '#2a060a', X0, Y - ty, W, 22); for (let x = x0; x < x1; x += 34) { R(c, '#6a1420', x - cx + 2, Y - ty + 2, 28, 18); R(c, '#14040a', x - cx + 4, Y - ty + 4, 24, 10); } R(c, '#c8962a', X0, Y - ty + 20, W, 2); R(c, '#ffe08a', X0, Y - ty + 20, W, 1);
        for (let x = x0; x < x1; x += 34) R(c, '#a87a1a', x - cx, Y - ty, 2, 22); }
      R(c, '#3a0a10', X0, Y - 36, W, 36); R(c, '#5a121a', X0, Y, W, 60); for (let x = x0; x < x1; x += 8) R(c, '#4a0e16', x - cx, Y + 4 + ((x / 8) % 2) * 3, 5, 2);
    }, -5);
    // the stage: a raised floor, red curtains, a gold valance; footlights
    S.addDraw((c, cx, cy, t) => { const X0 = st.sx0 - cx, X1 = st.sx1 - cx, Y = g - cy;
      R(c, '#1a1426', X0, Y - 140, X1 - X0, 128); for (let x = X0; x < X1; x += 12) R(c, '#221a32', x, Y - 140, 6, 128);
      for (const [a, b] of [[X0, X0 + 16], [X1 - 16, X1]]) { R(c, '#5a0c14', a, Y - 146, b - a, 134); for (let x = a; x < b; x += 4) R(c, '#8a1a24', x, Y - 146, 2, 134); }
      R(c, '#8a6418', X0 - 2, Y - 150, X1 - X0 + 4, 10); R(c, '#e0b04a', X0 - 2, Y - 150, X1 - X0 + 4, 1); for (let x = X0; x < X1; x += 10) R(c, '#c8962a', x, Y - 140, 5, 3); }, -4);
    S.addDraw((c, cx, cy, t) => { const X0 = st.sx0 - cx, X1 = st.sx1 - cx, Y = g - cy;
      R(c, '#2a1408', X0, Y - 13, X1 - X0, 13); R(c, '#6a4220', X0, Y - 13, X1 - X0, 2); R(c, '#c8962a', X0, Y - 11, X1 - X0, 1); for (let x = X0 + 6; x < X1; x += 16) { R(c, '#fff2c0', x, Y - 14, 3, 1); art.glow(c, x + 1, Y - 16, 8, '#ffd88a', 0.25); } }, 0.5);
    // the pit: string players in a half ring, the thin man with the baton
    S.addDraw((c, cx, cy, t) => { const Y = g - cy; for (let i = 0; i < 7; i++) { const x = st.sx0 + 30 + i * 30 - cx, bob = st.play && ((t >> 3) + i) % 2 ? 1 : 0; R(c, '#0c0a12', x - 4, Y - 16 - bob, 9, 16); R(c, '#2a2238', x - 3, Y - 15 - bob, 7, 14); R(c, '#d8b8a0', x - 2, Y - 20 - bob, 5, 5); R(c, '#1a1410', x - 2, Y - 21 - bob, 5, 2);
        R(c, '#8a4a1a', x + 3, Y - 12, 3, 5); if (st.play) LN(c, '#e8e0d0', x - 2, Y - 13 + Math.round(Math.sin(t * 0.3 + i) * 2), x + 8, Y - 9 - Math.round(Math.sin(t * 0.3 + i) * 2)); }
      const x = st.sx0 + 10 - cx; R(c, '#0c0a12', x - 3, Y - 30, 7, 30); R(c, '#1a1a24', x - 2, Y - 29, 5, 22); R(c, '#e8d8c0', x - 2, Y - 35, 5, 5); const ba = st.baton; LN(c, '#ffffff', x + 2, Y - 24, x + 9, Y - 24 - Math.round(ba * 8)); }, 0.8);
  }
  // the box on the third tier: floor at g - BH, a curtained door at the back, a velvet front with a gold rail
  const BH = 40;
  function operaBox(S, g, x0, x1, door) {
    S.addDraw((c, cx, cy) => { const X0 = x0 - cx, W = x1 - x0, Y = g - cy - BH; R(c, '#1a0408', X0, Y - 70, W, 70); R(c, '#2a080c', X0 + 2, Y - 68, W - 4, 66);
      R(c, '#14040a', door - cx - 8, Y - 46, 16, 46); for (let k = 0; k < 4; k++) { R(c, '#8a1a24', door - cx - 10 + k, Y - 50, 2, 50 - k * 6); R(c, '#8a1a24', door - cx + 8 - k, Y - 50, 2, 50 - k * 6); }
      R(c, '#c8962a', door - cx - 11, Y - 52, 22, 2); R(c, '#2a080c', X0 + W / 2 - 4, Y, 8, BH); R(c, '#3a0e14', X0 + W / 2 - 3, Y, 6, BH); }, -1);
    S.addDraw((c, cx, cy) => { const X0 = x0 - cx, W = x1 - x0, Y = g - cy - BH; R(c, '#0c0206', X0 - 1, Y - 15, W + 2, 21); R(c, '#7a1a22', X0, Y - 14, W, 19); for (let x = X0 + 4; x < X0 + W; x += 8) R(c, '#5a1018', x, Y - 11, 4, 14);
      R(c, '#e0b04a', X0 - 2, Y - 16, W + 4, 2); R(c, '#ffe89a', X0 - 2, Y - 16, W + 4, 1); R(c, '#c8962a', X0, Y + 3, W, 2); R(c, '#2a080c', X0, Y + 5, W, 3); }, 1);
  }
  scene('e5_d_opera', function* (S) {
    S.open('noble', { fade: 24 }); const X0 = 500, X1 = 990; S.bounds(X0, X1); S.music('calm'); const g = S.gy(740), F = { y: g, flat: true }, BY = g - BH;
    const st = { sx0: 700, sx1: 980, play: 0, baton: 0, note: -1, up: 0, rib: 0 }; operaHouse(S, g, X0, X1, st); operaBox(S, g, 504, 620, 570);
    S.props([['banner', 650, { col: 'red', h: 80, z: -2.5, sym: 'sky' }], ['lantern', 640, { h: 30, col: 'gold', z: -1 }], ['lantern', 690, { h: 30, col: 'gold', z: -1 }]]);
    const rook = S.add('rook', { x: 524, y: BY, face: 1, pose: 'idle' }), kael = S.add('kael', { x: 550, y: BY, face: 1 }), fenn = S.add('fenn', { x: 606, y: BY, face: 1 });
    const coda = S.add('coda', { x: 930, y: g - 12, face: -1, flat: true }), codaBox = coda;
    // the song drawn as a line of light over the stage: down and down, one long low note, then thrown up
    S.addDraw((c, cx, cy, t) => { if (st.note < 0) return; const n = Math.min(1, st.note), x0 = 760, x1 = 950, steps = 9;
      for (let i = 0; i < steps * n; i++) { const xa = x0 + (x1 - x0) * i / steps, y = g - 118 + i * 7; R(c, '#ffe9a8', xa - cx, y - cy, (x1 - x0) / steps - 2, 2); art.glow(c, xa - cx + 8, y - cy, 8, GOLD, 0.25); }
      if (st.up > 0) { const X = coda.x - cx, top = g - 40 - (g + 40) * st.up; for (let y = g - 40; y > top; y -= 2) R(c, y % 6 ? '#fff4c8' : '#ffffff', X - 1, y - cy, 3, 2); art.glow(c, X, top - cy, 22 * st.up, '#fff4c8', 0.5); } }, 2);
    // ribbons: loops that breathe; at the last note they stand straight up off the boards
    S.addDraw((c, cx, cy, t) => { if (coda.hidden) return; const X = coda.x - cx, Y = coda.y - cy;
      for (let k = 0; k < 2; k++) { const side = k ? 1 : -1; for (let i = 0; i < 40; i++) { const p = i / 40, a = p * Math.PI * 2 + t * 0.05 + k * 3, rx = 14 + 4 * Math.sin(t * 0.03 + k), lx = X + side * (6 + Math.cos(a) * rx * (1 - st.rib)), ly = Y - 8 - p * (12 + st.rib * 70) + Math.sin(a) * 6 * (1 - st.rib);
        R(c, i % 3 ? '#ff9ac0' : '#ffd0e0', lx, ly, 2, 1); } } }, 0.6);
    S.camSet(745, g - 80, 1.0); S.camTo(745, g - 84, 1.06, 300, 'lin'); S.place('奥蕾莉亚', '歌剧院 · 彩排', 160); yield 36;
    S.frame([rook, kael], { frames: 30, zmax: 2.6 }); S.emote(rook, 'spark', 40); yield 40;
    // she does not walk to the middle of the stage; she dances to it, counting under her breath
    S.frame([coda, P(860, g - 12)], { frames: 30, zmax: 2.2 }); yield 10;
    S.fork(function* () { for (let i = 0; i < 3; i++) { S.pose(coda, i % 2 ? 'cast' : 'special'); fx.spark(coda.x, coda.y - 20, PINK, 3, 0.8); yield 18; } S.pose(coda, 'idle'); });
    yield* S.walk(coda, 860, 1.3, 'walk'); coda.face = -1; yield 8;
    st.play = 1; S.music('lore'); S.fork(function* () { for (let i = 0; i < 30; i++) { st.baton = (Math.sin(i * 0.4) + 1) / 2; yield 4; } });
    S.shot(coda, 2.6, 30, -10); S.tween(st, { note: 0.25 }, 200, 'lin');
    yield* say(S, coda, '♪ 天在上，地在中，深在下，', { shot: false, cps: 7, pose: 'cast', keep: true, push: 1.04 });
    S.tween(st, { note: 0.45 }, 100, 'lin'); yield 60;
    S.frame([coda, P(760, g - 12)], { frames: 60, zmax: 2.0 }); S.tween(st, { note: 0.7 }, 200, 'lin');
    yield* say(S, coda, '♪ 三层，同一天，同一片光，', { shot: false, cps: 7, pose: 'special', keep: true, push: 0 });
    // Kael's hands on the rail, the tune going down the way you go down the shafts
    S.shot(kael, 3.0, 20, 8); S.pose(kael, 'reach'); S.tween(st, { note: 1 }, 220, 'lin');
    yield* say(S, coda, '♪ 一样的水，一样的饼，', { shot: false, cps: 7, push: 1.05 });
    S.frame([coda, P(760, g - 12)], { frames: 40, zmax: 2.0 }); S.pose(coda, 'headdown');
    yield* say(S, coda, '♪ 夜里，同一口——', { shot: false, cps: 6, hold: 30, push: 0 });
    // the last word: up as if it had been thrown, past where it started, higher than the strings
    S.music('call'); S.pose(coda, 'lookup'); S.tween(st, { up: 1, rib: 1 }, 60, 'out'); S.sfx('awaken'); fx.ring(coda.x, coda.y - 30, '#fff4c8', 4, 60, 30);
    S.camTo(coda.x - 20, g - 74, 1.7, 90, 'io'); yield 30;
    yield* say(S, coda, '♪ ——钟。', { shot: false, cps: 3, hold: 60, push: 0 });
    S.camTo(560, BY - 30, 2.6, 40, 'io'); yield 60; S.music('silence'); st.play = 0;
    S.tween(st, { up: 0, rib: 0 }, 30, 'in'); st.note = -1; yield 20;
    // nobody claps; the baton taps; she stands breathing hard and looks straight up at their box
    S.shot(coda, 3.0, 20, -8); S.pose(coda, 'cross'); coda.face = -1; yield 20; S.pose(coda, 'lookup'); yield 36;
    // four minutes later, in the doorway of the box, a towel round her neck
    S.cut([kael, fenn], { zmax: 2.6 }); S.pose(kael, 'idle'); coda.alpha = 0; coda.x = 570; coda.y = BY; coda.z = -0.5; coda.face = 1; S.pose(coda, 'idle'); S.tween(codaBox, { alpha: 1 }, 16, 'lin'); yield 16; yield* S.walk(codaBox, 584, 0.6, 'walk'); codaBox.face = -1; kael.face = 1; codaBox.z = 0;
    S.frame([kael, codaBox], { frames: 20, zmax: 2.6 });
    yield* say(S, codaBox, '扎拉从不借钥匙。她在你们谁身上输钱？', { shot: false });
    yield* say(S, kael, '我。……歌的结尾，为什么往上走？', { shot: false });
    S.shot(codaBox, 3.0, 20, -6);
    yield* say(S, codaBox, '圣歌到最后都往下走。落定了，唱完坐下，心安理得。', { shot: false });
    S.frame([kael, codaBox], { frames: 16, zmax: 2.8 });
    yield* say(S, codaBox, '这首一路往下，到了底，却不肯待在那儿。每年总监署都来人，让我把它唱下去——唱“完整”。', { shot: false });
    S.shot(codaBox, 3.2, 14, -6);
    yield* say(S, codaBox, '然后我往上唱。整首歌就这一个音老实。公约没完——他们只是签了字，回家了。', { shot: false });
    S.shot(codaBox, 3.8, 20, -4);
    yield* say(S, codaBox, '我年年为深线唱。我想，下面从来没人听见过。', { shot: false, pose: 'headdown', after: 'idle', k: 1.1 });
    S.shot(kael, 3.0, 16, 6);
    yield* say(S, kael, '我去告诉他们。', { shot: false });
    S.frame([kael, codaBox], { frames: 0, zmax: 2.8 });
    yield* say(S, codaBox, '告诉他们什么？', { shot: false });
    S.shot(kael, 3.2, 10, 4);
    yield* say(S, kael, '它往上走。', { shot: false, cps: 8, hold: 6 });
    S.shot(codaBox, 3.2, 0, -4); S.emote(codaBox, '...', 50); yield 60;
    yield* say(S, 'conductor', '寇妲！', { name: '指挥', shot: false });
    S.frame([kael, codaBox], { frames: 20, zmax: 2.6 }); S.go(codaBox, 570, 0.7, 'walk'); yield 30; S.tween(codaBox, { alpha: 0 }, 20, 'lin'); yield 30;
    // he hums it loud, because he does everything loud; the last note cracks, and goes up
    S.frame([rook, kael, fenn], { frames: 20, zmax: 2.4 }); yield* MV.ep5.hum(S, kael);   // (played: down, down, down, and then)
    yield* say(S, kael, '♪ 嗯——嗯嗯——夜里，同一口——钟——！', { shot: false, pose: 'lookup', keep: true, cps: 9 });
    S.pose(kael, 'idle');
    S.shot(fenn, 3.0, 16, -4);
    yield* say(S, fenn, '再来。……结尾。', { shot: false, cps: 8, hold: 10 });
    S.shot(kael, 3.0, 0, 4); S.pose(kael, 'lookup'); S.emote(kael, 'spark', 50); yield 50;
    yield* S.close(20);
  });

  // ================================================================== the Archive: the Pact, and a seal re-cut with its chip copied
  function archiveHall(S, g, x0, x1, st) {
    S.addDraw((c, cx, cy, t) => { const X0 = x0 - cx, W = x1 - x0, Y = g - cy;
      R(c, '#9aa0aa', X0, -20, W, Y - 170 + 20); R(c, '#dcd8ce', X0, Y - 170, W, 170); R(c, '#b8b2a4', X0, Y - 170, W, 3);
      for (let x = x0 + 10; x < x1 - 30; x += 70) { const X = x - cx; R(c, '#5a4a38', X - 1, Y - 150, 52, 142); R(c, '#3a2e22', X, Y - 149, 50, 140);
        for (let r = 0; r < 7; r++) { R(c, '#6a5a44', X, Y - 149 + r * 20 + 18, 50, 2); for (let k = 0; k < 12; k++) { const col = ['#7a2a2a', '#2a4a6a', '#5a5a3a', '#6a4a2a', '#3a3a4a'][(k * 7 + r * 3 + x) % 5]; R(c, col, X + 2 + k * 4, Y - 149 + r * 20 + 4 + ((k + r) % 3), 3, 14 - ((k + r) % 3)); } } }
      for (let x = x0 + 65; x < x1; x += 70) { R(c, '#efece4', x - cx, Y - 170, 8, 170); R(c, '#c8c2b4', x - cx + 7, Y - 170, 1, 170); }
      // a clerk in grey on a rolling ladder, whispering
      const lx = st.lx - cx; LN(c, '#6a5a44', lx, Y, lx + 18, Y - 120, 2); LN(c, '#6a5a44', lx + 8, Y, lx + 26, Y - 120, 2); for (let k = 1; k < 12; k++) LN(c, '#8a7a5a', lx + k * 1.5, Y - k * 10, lx + 8 + k * 1.5, Y - k * 10);
      R(c, '#1a1a20', lx + 13, Y - 108, 7, 16); R(c, '#8a8a92', lx + 14, Y - 107, 5, 14); R(c, '#e0c8b0', lx + 14, Y - 113, 5, 5); R(c, '#4a4a52', lx + 14, Y - 114, 5, 2);
      R(c, '#c8c4ba', X0, Y, W, 60); R(c, '#e8e4dc', X0, Y, W, 1); for (let x = x0; x < x1; x += 24) R(c, '#b8b4aa', x - cx, Y + 1, 1, 40); }, -5);
    // the Pact under a slab of glass on a stone table; Isa's two papers on the floor, the black line that will not stay down
    S.addDraw((c, cx, cy, t) => { const X = st.tx - cx, Y = g - cy; R(c, '#3a3a44', X - 22, Y - 20, 44, 20); R(c, '#8a8a96', X - 21, Y - 19, 42, 18); R(c, '#a8a8b4', X - 21, Y - 19, 42, 2); R(c, '#6a6a76', X - 6, Y - 17, 12, 17);
      R(c, '#1a1a24', X - 24, Y - 23, 48, 4); R(c, '#d8c890', X - 18, Y - 22, 36, 2); R(c, '#bfe8ff', X - 23, Y - 23, 46, 1); R(c, '#ffffff', X - 20 + ((t >> 2) % 40), Y - 23, 3, 1); R(c, '#c8962a', X + 8, Y - 22, 3, 2); R(c, '#a8202a', X - 2, Y - 22, 3, 2); }, 0.4);
    S.addDraw((c, cx, cy, t) => { const Y = g - cy; for (const px of [st.px, st.px + 14]) { const X = px - cx; R(c, '#2a2a30', X - 5, Y - 2, 11, 2); R(c, '#f4f0e6', X - 4, Y - 2, 9, 1); R(c, '#c8202a', X, Y - 2, 2, 1); }
      const X = st.px + 7 - cx; if (!st.q) { for (let i = 0; i < 22; i++) { const p = i / 22, x = X + Math.sin(p * 6 + t * 0.05) * 3 * p, y = Y - 3 - p * 18; R(c, '#14141a', x, y, 1, 1); } }
      else { const Q = [[0, 0], [0, -1], [0, -3], [0, -4], [1, -5], [1, -6], [2, -7], [3, -8], [4, -8], [5, -8], [6, -7], [6, -6], [6, -5], [5, -4], [4, -3], [3, -2]]; const k = Math.min(Q.length, Math.round(st.q * Q.length)); R(c, '#14141a', X + 3, Y - 2, 1, 1);
        for (let i = 0; i < k; i++) R(c, '#14141a', X - 1 + Q[i][0] * 1.5, Y - 8 + Q[i][1] * 2, 2, 2); } }, 0.7);
  }
  // a seal: a crown of nine points over a closed eye; chip: 0 none, 'rough' (a break along the grain), 'clean' (cut)
  function sealDraw(c, x0, y0, px, chip, col) { const q = grid(c, px, x0, y0), C = col || '#b8202a', P = '#f2e8d4';
    for (let dy = -16; dy <= 16; dy++) { const dx = Math.floor(Math.sqrt(256 - dy * dy)); q(C, 16 - dx, 16 + dy, dx * 2 + 1, 1); }
    for (let dy = -14; dy <= 14; dy++) { const dx = Math.floor(Math.sqrt(196 - dy * dy)); q(P, 16 - dx, 16 + dy, dx * 2 + 1, 1); }
    // the crown: a band and nine separate points, tall and short in turn
    q(C, 5, 13, 23, 3); const X = v => x0 + v * px, Y = v => y0 + v * px;
    for (let i = 0; i < 9; i++) { const cx0 = 6 + i * 2.5, h = i % 2 ? 4 : 6; TRI(c, C, X(cx0 - 0.9), Y(13), X(cx0 + 0.9), Y(13), X(cx0), Y(13 - h)); }
    // the chip on the third point (i = 2, centre 11)
    if (chip === 'rough') { TRI(c, P, X(10.2), Y(6.6), X(11.9), Y(6.6), X(10.6), Y(8.6)); TRI(c, P, X(10.8), Y(6.6), X(11.9), Y(8.2), X(11.4), Y(9)); for (let k = 0; k < 6; k++) q('rgba(242,232,212,0.6)', 7 + k * 3, 13 + (k % 2), 0.4, 3); }
    if (chip === 'clean') { c.fillStyle = P; c.fillRect(X(10), Y(6.6), 2 * px, 1.6 * px); }
    // the closed eye: a lid drawn as a downward curve, a crease above it
    for (let i = 0; i <= 28; i++) { const u = i / 28, xx = 9 + u * 14, yy = 20 + Math.sin(u * Math.PI) * 2.6; q(C, xx, yy, 0.8, 1.2); }
    for (let i = 3; i <= 25; i++) { const u = i / 28, xx = 9 + u * 14, yy = 18.6 + Math.sin(u * Math.PI) * 1.2; q(C, xx, yy, 0.6, 0.5); }
    for (let i = 0; i < 24; i++) q('rgba(242,232,212,0.45)', (i * 7) % 28 + 2, (i * 11) % 28 + 2, 1, 1); }
  function pactDraw(c, t) { const X = 380, Y = 90, W = 1160, H = 750; c.fillStyle = '#2a2014'; c.fillRect(X - 8, Y - 8, W + 16, H + 16); c.fillStyle = '#e4d4a4'; c.fillRect(X, Y, W, H); c.fillStyle = '#cdbb88'; c.fillRect(X, Y + H / 2 - 4, W, 8); c.fillRect(X + W / 3, Y, 6, H); c.fillRect(X + W * 2 / 3, Y, 6, H);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 26; k++) { c.fillStyle = 'rgba(90,70,40,' + (0.35 + ((k * r) % 4) * 0.1) + ')'; c.fillRect(X + 80 + k * 38, Y + 70 + r * 44, 24 + ((k * 13 + r) % 10), 10); }
    MV.txt(c, '引擎之水与火，三层共享；', 960, Y + 432, 40, '#4a3418', {}); MV.txt(c, '三层之争，每年一次，于守约者前了结。', 960, Y + 486, 40, '#4a3418', {});
    const by = Y + 536; // the sunburst, the thumb, the drawn lamp, the bell, the Keeper's seal
    const sun = grid(c, 8, X + 120, by); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; for (let r = 7; r < 13; r++) sun('#c8962a', 12 + Math.round(Math.cos(a) * r), 12 + Math.round(Math.sin(a) * r), 1, 1); } for (let dy = -6; dy <= 6; dy++) { const dx = Math.floor(Math.sqrt(36 - dy * dy)); sun('#e0b04a', 12 - dx, 12 + dy, dx * 2 + 1, 1); }
    const th = grid(c, 8, X + 380, by); for (let r = 2; r < 12; r += 2) for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; th('#7a4a2a', 10 + Math.round(Math.cos(an) * r * 0.75), 12 + Math.round(Math.sin(an) * r), 1, 1); }
    const lp = grid(c, 8, X + 600, by); lp('#6a4a2a', 8, 2, 6, 1); lp('#6a4a2a', 7, 3, 1, 12); lp('#6a4a2a', 14, 3, 1, 12); lp('#6a4a2a', 7, 15, 8, 1); lp('#6a4a2a', 10, 6, 2, 5); lp('#6a4a2a', 10, 0, 2, 2);
    const bl = grid(c, 6, X + 760, by + 40); bl('#5a4a3a', 4, 0, 2, 2); bl('#5a4a3a', 2, 2, 6, 6); bl('#5a4a3a', 1, 8, 8, 1); bl('#5a4a3a', 4, 9, 2, 2);
    sealDraw(c, X + 880, by - 30, 7, 0); }
  function sealsDraw(c, t) { sealDraw(c, 300, 230, 18, 'rough'); sealDraw(c, 1050, 230, 18, 'clean');
    MV.txt(c, '十一年前', 300 + 16 * 18, 190, 48, '#e8e0d0', {}); MV.txt(c, '上礼拜', 1050 + 16 * 18, 190, 48, '#e8e0d0', {});
    c.strokeStyle = 'rgba(255,230,120,' + (0.5 + 0.4 * Math.sin(t * 0.15)) + ')'; c.lineWidth = 6; for (const x of [300, 1050]) { c.beginPath(); c.arc(x + 11.5 * 18, 230 + 8.5 * 18, 70, 0, Math.PI * 2); c.stroke(); } }
  scene('e5_e_archive', function* (S) {
    S.open('noble', { fade: 24 }); const X0 = 1200, X1 = 1660; S.bounds(X0, X1); S.music('lore'); const g = S.gy(1400), F = { y: g, flat: true };
    const st = { tx: 1470, px: 1406, lx: 1250, q: 0 }; archiveHall(S, g, X0, X1, st); S.fork(function* () { for (; ;) { S.tween(st, { lx: 1300 }, 600, 'io'); yield 700; S.tween(st, { lx: 1250 }, 600, 'io'); yield 700; } });
    S.props([['hanglight', 1290, { top: 190, h: 110, z: -3 }], ['hanglight', 1450, { top: 190, h: 100, z: -3 }], ['hanglight', 1600, { top: 190, h: 112, z: -3 }]]);
    const isa = S.add('isa', Object.assign({ x: 1432, face: -1, pose: 'sit', z: 0.5 }, F));
    const kael = S.add('kael', Object.assign({ x: 1210, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 1186, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 1164, face: 1 }, F));
    S.camSet(1440, g - 70, 1.4); S.camTo(1430, g - 64, 1.6, 300, 'lin'); S.place('奥蕾莉亚', '档案馆 · 次日清晨', 160);
    S.go(rook, 1352, 0.8, 'walk'); S.go(fenn, 1326, 0.8, 'walk'); yield 30; yield* S.walk(kael, 1384, 0.8, 'walk');
    S.frame([kael, isa], { frames: 30, zmax: 2.5 });
    yield* say(S, isa, '公约不许碰。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, kael, '我们只看。霍利斯说，上来看看。', { shot: false });
    yield* say(S, isa, '那你就是那个“地表来的、又不是地表的”。我是伊莎，管印的。看吧。', { shot: false, pose: 'sit', keep: true });
    const pa = insert(S, pactDraw); yield* show(S, pa, 60, 24);
    yield* say(S, kael, '那个小钟——是奥达的。', { shot: false, push: 0 });
    yield* hide(S, pa);
    S.frame([kael, isa], { frames: 20, zmax: 2.5 });
    yield* say(S, kael, '写着“共享”。没写怎么享。', { shot: false, pose: 'think', after: 'idle' });
    S.shot(isa, 2.9, 20, -6);
    yield* say(S, isa, '两道总监令，都盖了印。这张十一年前，这张上礼拜。看王冠的第三个尖。', { shot: false, pose: 'sit', keep: true });
    const se = insert(S, sealsDraw); yield* show(S, se, 50, 20);
    yield* say(S, kael, '缺了一块。两张都缺。', { shot: false, push: 0 });
    yield* MV.ep5.seal(S);   // (played: which of the two was cut)
    yield* say(S, isa, '老的这张是摔裂的：断口粗，像悬崖。', { shot: false, push: 0 });
    yield* say(S, isa, '新的这张，边是齐的——是刻出来的。', { shot: false, push: 0 });
    yield* hide(S, se); S.shot(isa, 3.0, 0, -6);
    S.shot(isa, 3.1, 16, -6);
    yield* say(S, isa, '十年前印换了，有人连缺口一起刻。印碎了，新刻的应当是整的——只有不想让人知道换了一张脸，才会连伤疤一起抄。', { shot: false, pose: 'sit', keep: true });
    S.frame([kael, isa], { frames: 16, zmax: 2.5 });
    yield* say(S, kael, '就是个章。', { shot: false, pose: 'cross', after: 'idle' });
    yield* say(S, isa, '在上面，印就是脸。三层大多数人，见过的总监，只有这一张脸。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, isa, '我给档案长写过十一次，他归档在“备注”底下。给总监写过三封，他都回了：什么也没说，盖了个印。就用这个。', { shot: false, pose: 'sit', keep: true });
    // he is mostly thinking that the Archive is freezing and that he has not eaten since the sugared fruit
    S.shot(kael, 2.9, 16, 6); S.emote(kael, 'sweat', 60); yield 40; S.pose(kael, 'idle');
    S.shot(kael, 3.6, 30, 4); S.pose(kael, 'think');
    yield* say(S, 'narr', '很久以后，在一个糟得多的地方，凯尔会想起这番话。', { name: '旁白', shot: false, push: 0, hold: 10 });
    S.pose(kael, 'idle'); S.go(kael, 1230, 0.9, 'walk'); S.go(rook, 1210, 0.9, 'walk'); S.go(fenn, 1190, 0.9, 'walk');
    S.camTo(st.px + 7, g - 20, 3.6, 70, 'io'); yield 30; S.tween(st, { q: 1 }, 70, 'lin'); yield 70;
    yield* S.close(24);
  });
  // ================================================================== the roofs: Kestra and Lin test him
  // gold plate, chimney cowls cast as birds, a laundry line, a rain cistern; a higher roof where the two of them stand
  function roofs(S, g, st) {
    S.addDraw((c, cx, cy, t) => { const Y = g - cy; // the far opera house (a drum of columns and windows under a ribbed dome, hazed by distance), the higher roof
      const dx = Math.round(250 - cx * 0.4); c.globalAlpha = 0.6;
      R(c, '#b8a67a', dx - 17, Y - 40, 34, 40); R(c, '#e2dac4', dx - 16, Y - 39, 32, 39); for (let x = dx - 14; x < dx + 14; x += 5) { R(c, '#f2ecd8', x, Y - 36, 2, 34); R(c, '#a89a7a', x + 3, Y - 32, 1, 8); }
      R(c, '#c2b48e', dx - 18, Y - 42, 36, 2); R(c, '#c2b48e', dx - 13, Y - 50, 26, 8); for (let x = dx - 12; x < dx + 12; x += 4) R(c, '#fff0c0', x, Y - 48, 1, 4);
      for (let dy = 0; dy < 12; dy++) { const w = Math.round(Math.sqrt(144 - dy * dy)); R(c, dy < 5 ? '#f4e2a8' : '#e2c886', dx - w, Y - 50 - dy, w * 2, 1); }
      for (const k of [-6, 0, 6]) { const h = Math.round(Math.sqrt(144 - k * k)); R(c, '#c8ac6a', dx + k, Y - 50 - h, 1, h); } R(c, '#e8d8a8', dx - 1, Y - 66, 2, 5); c.globalAlpha = 1;
      if (st.lidOn) { R(c, '#5a5a66', dx + 3, Y - 62, 8, 2); }
      // the higher roof: a gilded parapet on a white wall with two windows and a service door, tiles on top
      const X0 = st.r0 - cx, X1 = st.r1 - cx, RT = Y - st.rh; R(c, '#3a2e1e', X0 - 1, RT - 1, X1 - X0 + 2, st.rh + 1); R(c, '#e8e2d0', X0, RT + 5, X1 - X0, st.rh - 5); R(c, '#c8c0aa', X0, Y - 4, X1 - X0, 4);
      for (const wx of [X0 + 12, X1 - 26]) { R(c, '#3a2e1e', wx - 1, RT + 8, 15, 11); R(c, '#9ad0f4', wx, RT + 9, 13, 9); R(c, '#e8f8ff', wx, RT + 9, 13, 1); R(c, '#c8962a', wx + 6, RT + 9, 1, 9); }
      const dxd = Math.round((X0 + X1) / 2) - 6; R(c, '#3a2e1e', dxd - 1, RT + 9, 12, st.rh - 9); R(c, '#8a5a2a', dxd, RT + 10, 10, st.rh - 10); R(c, '#ffd27a', dxd + 7, RT + 17, 1, 2);
      R(c, '#8a6418', X0 - 2, RT, X1 - X0 + 4, 5); R(c, '#ffe89a', X0 - 2, RT, X1 - X0 + 4, 1); for (let x = X0; x < X1; x += 6) R(c, '#c8962a', x, RT + 1, 3, 3); R(c, '#5a3a0a', X0 - 2, RT + 4, X1 - X0 + 4, 1); }, -0.6);
    // cowls: a pipe with a bird's head hood; the heron loses its head
    const cowl = (c, x, Y, kind, headOff) => { R(c, '#3a2a0a', x - 4, Y - 26, 9, 26); R(c, '#c8962a', x - 3, Y - 25, 7, 25); R(c, '#ffe08a', x - 3, Y - 25, 1, 25);
      if (headOff) return; if (kind === 'heron') { R(c, '#3a2a0a', x - 2, Y - 42, 5, 17); R(c, '#e0b04a', x - 1, Y - 41, 3, 16); R(c, '#3a2a0a', x - 5, Y - 46, 9, 5); R(c, '#e0b04a', x - 4, Y - 45, 7, 3); R(c, '#3a2a0a', x + 4, Y - 44, 8, 2); }
      else { R(c, '#3a2a0a', x - 7, Y - 33, 15, 8); R(c, '#e0b04a', x - 6, Y - 32, 13, 6); R(c, '#3a2a0a', x + 8, Y - 30, 4, 2); R(c, '#1a1410', x + 3, Y - 31, 1, 1); } };
    S.addDraw((c, cx, cy, t) => { const Y = g - cy; cowl(c, 118 - cx, Y, 'owl'); cowl(c, st.heron - cx, Y, 'heron', st.headOff); cowl(c, 540 - cx, Y, 'owl');
      // the pylon rib at the roof's edge
      const px = st.pyl - cx; R(c, '#3a2a0a', px - 3, Y - 120, 7, 120); R(c, '#c8962a', px - 2, Y - 120, 5, 120); for (let y = Y - 118; y < Y; y += 8) R(c, '#ffe08a', px - 2, y, 5, 1);
      // laundry: a line and white sheets
      if (!st.laundry) return; LN(c, '#5a4a3a', st.l0 - cx, Y - 30, st.l0 - cx, Y); LN(c, '#5a4a3a', st.l1 - cx, Y - 30, st.l1 - cx, Y); for (let x = st.l0; x < st.l1; x++) R(c, '#d8d0c0', x - cx, Y - 30 + Math.round(Math.sin((x - st.l0) / (st.l1 - st.l0) * Math.PI) * 3), 1, 1);
      for (let k = 0; k < 3; k++) { const x = st.l0 + 8 + k * 14 - cx, sw = Math.round(Math.sin(t * 0.08 + k) * 1.5); R(c, ['#f4f0e6', '#c8d8f0', '#f0d8d8'][k], x + sw, Y - 28, 10, 12); } }, -1);
    // the rain cistern and its lid
    S.addDraw((c, cx, cy, t) => { const X = st.cis - cx, Y = g - cy; R(c, '#2a2a34', X - 19, Y - 40, 38, 40); R(c, '#6a6a7a', X - 18, Y - 39, 36, 39); R(c, '#8a8a9a', X - 18, Y - 39, 3, 39); for (let y = Y - 34; y < Y; y += 9) R(c, '#4a4a56', X - 18, y, 36, 2);
      if (st.lid != null) { const ly = st.lid - cy; R(c, '#2a2a34', X - 21, ly - 4, 42, 5); R(c, '#8a8a9a', X - 20, ly - 3, 40, 3); R(c, '#b8b8c8', X - 20, ly - 3, 40, 1); } }, -0.8);
    // fire: balls of it, and the wheel
    S.addDraw((c, cx, cy, t) => { for (const b of st.balls) { if (!b.on) continue; for (let k = 0; k < 6; k++) R(c, k < 2 ? '#ffd24a' : '#ff6a2a', b.x - b.vx * k * 0.8 - cx - 1, b.y - b.vy * k * 0.8 - cy - 1, 3 - (k >> 1), 3 - (k >> 1)); art.glow(c, b.x - cx, b.y - cy, 9, FIRE, 0.6); R(c, '#fff4c0', b.x - cx - 1, b.y - cy - 1, 2, 2); }
      if (st.scarf) { const k = S.who('kael'), x = k.x - k.face * 9 - cx, y = k.y - (k.pose === 'fallen' ? 5 : 18) - cy; for (let i = 0; i < 5; i++) R(c, i % 2 ? '#ffd24a' : '#ff6a2a', x - 2 + i, y - ((t + i * 3) % 6), 1, 3); art.glow(c, x, y, 7, FIRE, 0.5); }
      if (st.wheel) { const W = st.wheel, X = W.x - cx, Y = W.y - cy, r = 13; art.glow(c, X, Y, 30, FIRE, 0.5); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + W.x * 0.08; for (let rr = 4; rr < r + 3; rr++) R(c, rr > r ? '#ffd24a' : (i % 2 ? '#ff6a2a' : '#ff9a3a'), X + Math.cos(a) * rr, Y + Math.sin(a) * rr, 2, 2); } DISC(c, '#fff0a0', X, Y, 3); } }, 1.5);
  }
  function domeFar(c, t, st) { for (let y = 0; y < 1080; y += 12) { const k = y / 1080; c.fillStyle = 'rgb(' + Math.round(120 + 100 * k) + ',' + Math.round(170 + 50 * k) + ',' + Math.round(230 - 30 * k) + ')'; c.fillRect(0, y, OW, 12); }
    const q = grid(c, 12, 960 - 40 * 12, 300); for (let dy = 0; dy < 30; dy++) { const w = Math.round(Math.sqrt(900 - dy * dy)); q(dy < 12 ? '#ffe08a' : '#e0b04a', 40 - w, 30 - dy, w * 2, 1); } q('#8a6418', 8, 30, 64, 30); for (let k = 0; k < 8; k++) q('#5a3a0a', 12 + k * 8, 36, 3, 20); q('#c8962a', 39, -6, 2, 6);
    const ly = Math.min(1, st.k) * 20 - 30; q('#2a2a34', 44, ly, 14, 3); q('#b8b8c8', 44, ly, 14, 1); if (st.k >= 1) { for (let i = 0; i < 6; i++) q('#e8e0d0', 40 + i * 4, 22 - ((t * 2 + i * 5) % 14), 2, 2); } }
  scene('e5_f1_roof', function* (S) {
    S.open('skyport', { fade: 24 }); S.bounds(40, 640); S.music('tension'); const g = S.gy(330), F = { y: g, flat: true };
    const st = { r0: 420, r1: 520, rh: 26, heron: 300, headOff: 0, pyl: 54, laundry: 1, l0: 322, l1: 372, cis: 590, lid: g - 41, lidOn: 0, balls: [], scarf: 0, wheel: null }; roofs(S, g, st);
    S.props([['vent', 230, { w: 12, z: -1.5 }], ['crate', 620, { n: 1, col: 'cream', z: 1 }], ['flag', 470, { col: 'gold', sym: 'sky', h: 64, z: -3 }],
      ['barrel', 598, { col: 'steel', z: -1.3 }], ['pipe', 556, { vert: true, h: 22, r: 3, z: -1.2 }], ['rubble', 286, { w: 18, z: 1 }],
      ['lantern', 512, { h: 22, col: 'gold', z: -1, y: g - st.rh }], ['crate', 428, { n: 1, col: 'cream', z: -1, y: g - st.rh }]]);
    const kael = S.add('kael', Object.assign({ x: 150, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 126, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 100, face: 1 }, F));
    const kestra = S.add('kestra', { x: 440, y: g - st.rh, face: -1, alpha: 0 }), lin = S.add('lin', { x: 496, y: g - st.rh, face: -1, alpha: 0 });
    S.camSet(220, g - 60, 1.5); S.camTo(250, g - 60, 1.6, 300, 'lin'); S.place('奥蕾莉亚', '屋顶', 150);
    S.go(rook, 194, 0.9, 'walk'); S.go(fenn, 152, 0.8, 'walk', 'kneel'); yield* S.walk(kael, 256, 0.9, 'walk'); yield 10;
    // three small burning balls out of the sun, in a spread
    S.music('battle'); S.sfx('charge'); S.flash('#fff4c0', 8); S.camSet(452, g - 120, 2.4); S.fork(function* () { for (let i = 0; i < 14; i++) { fx.spark(470, g - 140, FIRE, 2, 1.4); yield 1; } });
    [[0, -20], [8, 0], [16, 8]].forEach(([d, off], i) => S.fork(function* () { yield d; const b = { on: 1, x: 470, y: g - 140, vx: 0, vy: 0 }; st.balls.push(b); const tx = kael.x + off, ty = g - (i === 2 ? 14 : 26), n = 26; b.vx = (tx - b.x) / n; b.vy = (ty - b.y) / n; S.sfx('swing');
      for (let k = 0; k < n; k++) { b.x += b.vx; b.y += b.vy; yield 1; } b.on = 0; fx.spark(b.x, b.y, FIRE, 8, 1.6); if (i === 1) { fx.ring(b.x, b.y, FIRE, 3, 16, 10); S.sfx('explode'); } }));
    S.frame([kael, P(420, g)], { frames: 16, zmax: 1.8 }); yield 6; S.jumpTo(kael, 226, g, 10, 14); yield 22;
    st.scarf = 1; S.pose(kael, 'fallen'); S.shake(2, 8); S.sfx('hit'); S.shot(kael, 2.8, 16, 0); S.emote(kael, 'sweat', 80);
    yield* say(S, kael, '别烧围巾！别烧围巾！', { shot: false, pose: 'fallen', keep: true, cps: 17 });
    st.scarf = 0; fx.spark(kael.x - 8, g - 6, '#d8d8d8', 6, 0.8);
    // on the higher roof, a fan as wide as a door; Lin from the card room beside her
    S.tween(kestra, { alpha: 1 }, 10, 'lin'); S.tween(lin, { alpha: 1 }, 10, 'lin'); S.frame([kestra, lin], { frames: 30, zmax: 2.4 }); yield 20;
    yield* say(S, kestra, '余烬吐息。烫吧？', { shot: false, pose: 'cast', after: 'idle' });
    yield* rise(S, kael); kael.face = 1;
    S.shot(kestra, 2.6, 20, -6);
    yield* say(S, kestra, '凯斯特拉，天空氏族。霍利斯顺着氏族线传话来：有个兜里揣着风暴的小子去了他村子。他说——看看他烧不烧。', { shot: false });
    S.frame([kael, kestra], { frames: 20, zmax: 2.0 });
    yield* say(S, kael, '你烧我围巾，就为看我烧不烧？', { shot: false, pose: 'point', after: 'idle' });
    yield* say(S, kestra, '不。那是看你会不会生气。', { shot: false });
    yield* say(S, kael, '我生气了。', { shot: false, pose: 'angry', keep: true });
    yield* say(S, kestra, '好。', { shot: false, cps: 8 });
    S.pose(kestra, 'special', 0); yield 16;
    yield* S.close(8);
  });
  // (played: the fire, the fan, the edge of the roof, and Lin's Turning Wall, js/story/boss-roof.js)
  scene('e5_f2_wheel', function* (S) {
    S.open('skyport', { fade: 6 }); S.bounds(40, 640); S.music('battle'); const g = S.gy(330), F = { y: g, flat: true };
    const st = { r0: 420, r1: 520, rh: 26, heron: 300, headOff: 1, pyl: 54, laundry: 0, l0: 322, l1: 372, cis: 590, lid: g - 41, lidOn: 0, balls: [], scarf: 0, wheel: null }; roofs(S, g, st);
    S.props([['vent', 230, { w: 12, z: -1.5 }], ['crate', 620, { n: 1, col: 'cream', z: 1 }], ['flag', 470, { col: 'gold', sym: 'sky', h: 64, z: -3 }],
      ['barrel', 598, { col: 'steel', z: -1.3 }], ['pipe', 556, { vert: true, h: 22, r: 3, z: -1.2 }], ['rubble', 286, { w: 18, z: 1 }],
      ['lantern', 512, { h: 22, col: 'gold', z: -1, y: g - st.rh }], ['crate', 428, { n: 1, col: 'cream', z: -1, y: g - st.rh }]]);
    const kael = S.add('kael', Object.assign({ x: 298, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 194, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 152, face: 1, pose: 'kneel' }, F));
    const kestra = S.add('kestra', { x: 440, y: g - st.rh, face: -1 }), lin = S.add('lin', { x: 324, y: g, flat: true, face: -1 });
    S.addDraw((c, cx, cy) => { R(c, '#3a2a0a', 316 - cx, g - 5 - cy, 9, 5); R(c, '#e0b04a', 317 - cx, g - 4 - cy, 7, 3); }, 1);   // the heron's head
    S.frame([kael, lin], { frames: 0, zmax: 2.6 }); yield 14;
    const AP = ['a1', 'a2', 'a3', 'special'];
    for (let i = 0; i < 4; i++) { S.pose(lin, AP[i], 1); S.sfx('hit'); fx.ring(kael.x + 4, g - 26 + (i % 3) * 4, '#e8f0ff', 2, 12 + i * 2, 10); S.pose(kael, i % 2 ? 'stagger' : 'hurt'); S.shake(1, 4); yield 14; }
    S.sfx('tele'); fx.ring(lin.x, g - 20, '#e8f0ff', 3, 16, 10); lin.x = kael.x - 24; lin.face = 1; S.pose(lin, 'a4', 1); kael.face = 1; S.speed = 0.5; S.cut([lin, kael], { zmax: 3.4 }); S.sfx('perfect'); fx.ring(kael.x - 6, g - 24, '#ffffff', 2, 22, 14); yield 20; S.speed = 1;
    // the spark that will not come: a close shot of his hand
    S.pose(kael, 'charge'); kael.face = -1; S.shot(P(kael.x - 6, g - 18), 3.8, 0, 0); S.sfx('zap'); fx.spark(kael.x - 6, g - 22, '#8a8a8a', 4, 0.5); yield 20; fx.spark(kael.x - 6, g - 22, '#6a6a6a', 3, 0.3); S.emote(kael, '?', 60); yield 30;
    S.frame([kael, lin], { frames: 16, zmax: 2.6 }); S.pose(lin, 'idle');
    yield* say(S, lin, '穴位。每第五下。你暂时用不了它。现在，你怎么办？', { shot: false });
    // with his forehead; it is what you do in the Crusher Yard when the other boy is bigger
    S.pose(kael, 'a3', 0); yield 8; kael.x -= 6; S.pose(kael, 'a3', 1); S.sfx('heavy'); S.shake(4, 10); fx.spark(lin.x + 6, g - 30, '#ffffff', 10, 2); S.freeze = 8; S.knock(lin, -16, 4, 14, 'stagger'); yield 20;
    S.pose(lin, 'headdown'); S.emote(lin, '!', 50); S.shot(lin, 3.0, 10, 4); yield 50;
    // Kestra laughs so hard she nearly falls off, and sends the Fire Wheel; the numb place wakes with a kick
    S.frame([kestra, kael], { frames: 20, zmax: 1.9 }); S.pose(kestra, 'cheer'); S.sfx('roar'); yield 30; S.shot(kestra, 2.6, 16, -10); S.pose(kestra, 'cast', 0); S.aura(kestra, FIRE, 50); S.cutin('kestra', 64, { side: 'r', art: 'ult_kestra', col: FIRE }); S.sfx('charge'); yield 56;
    S.frame([kestra, kael], { frames: 14, zmax: 1.9 }); S.pose(kestra, 'cast', 1); S.sfx('explode'); fx.ring(kestra.x - 10, g - st.rh - 13, FIRE, 4, 34, 16);
    st.wheel = { x: kestra.x - 10, y: g - st.rh - 13 }; S.tween(st.wheel, { x: st.r0 - 14, y: g - 13 }, 30, 'in'); yield 30; kael.face = 1; yield* MV.ep5.wheel(S, kael, st);   // (played: the numb place wakes)
    S.music('hit'); S.pose(kael, 'charge'); kael.tremble = 1; S.aura(kael, GOLD, 120); S.cutin('kael', 80, { side: 'l', art: 'ult_kael', col: GOLD }); S.sfx('awaken'); yield 50; kael.tremble = 0;
    S.speed = 0.4; S.speedLines(true, GOLD); S.pose(kael, 'special', 1); S.sfx('zap'); S.bolt(kael.x + 10, g - 22, st.wheel.x, g - 13, GOLD); S.bolt(st.wheel.x, g - 13, st.cis - 6, g - 30, '#ffffff'); S.lightning(st.wheel.x, GOLD);
    S.flash(GOLD, 12); S.shake(8, 26); fx.ring(st.wheel.x, g - 13, '#ffffff', 4, 50, 22); fx.spark(st.wheel.x, g - 13, GOLD, 26, 4); S.fog('#e8e8f0', 0.3); st.wheel = null; yield 14;
    S.sfx('explode'); fx.spark(st.cis, g - 40, '#d8e8ff', 20, 3); S.tween(st, { lid: g - 260 }, 40, 'out'); yield 30; S.speed = 1; S.speedLines(false);
    S.shot(kael, 'mid', 20, 8);
    yield* say(S, kael, MV.finishLine('kael', 1), { shot: false, pose: 'special', keep: true, cps: 14 });
    // fifty feet straight up, and down on the opera house
    const dm = { k: 0 }, df = insert(S, (c, t) => domeFar(c, t, dm), { veil: 'rgba(0,0,0,0)' }); yield* show(S, df, 10, 8); S.tween(dm, { k: 1 }, 40, 'in'); yield 40; S.sfx('heavy'); S.shake(3, 10); yield 50; yield* hide(S, df, 10); st.lid = null; st.lidOn = 1;
    // steam across the roof
    S.pose(kael, 'idle'); S.frame([kael, lin, kestra], { frames: 20, zmax: 1.9 }); S.pose(kestra, 'idle'); yield 20;
    yield* say(S, kestra, '行吧。他烧。', { shot: false, pose: 'cross', keep: true });
    S.shot(lin, 2.8, 16, 4);
    yield* say(S, lin, '他是打火花。不一样。', { shot: false, pose: 'headdown', keep: true });
    // Kestra jumps down beside Fenn
    S.jumpTo(kestra, fenn.x - 34, g, 30, 36); yield 38; kestra.face = 1; fenn.face = -1; S.frame([fenn, kestra], { frames: 24, zmax: 2.4 });
    yield* say(S, kestra, '你早知道。你都没起身。', { shot: false });
    yield* say(S, fenn, '不是猎。没杀意。闻得出来。', { shot: false, pose: 'kneel', keep: true, cps: 11 });
    S.shot(kestra, 2.8, 0, -4); S.emote(kestra, 'spark', 50); yield 40;
    yield* say(S, kestra, '走吧。金子底下有个人，从天亮就等着冲你吼。', { shot: false, pose: 'point', after: 'idle', hold: 6 });
    yield* S.close(14);
  });
  // ================================================================== under the gold: Pyra, "44", and the voice from the Ark
  // girders, pipe runs, hammocks among fans hung on hooks like hams, brass horns on the beams
  function undercroft(S, g, st) {
    S.addDraw((c, cx, cy, t) => { const Y = g - cy;
      for (let x = 100; x < 600; x += 90) { const X = x - cx; R(c, '#1a1210', X - 4, Y - 170, 9, 170); R(c, '#4a3a2a', X - 3, Y - 170, 2, 170); for (let y = Y - 160; y < Y; y += 14) R(c, '#6a5038', X - 3, y, 7, 1); LN(c, '#2a2018', X, Y - 150, X + 90, Y - 100, 3); LN(c, '#2a2018', X, Y - 100, X + 90, Y - 150, 3); }
      R(c, '#2a2018', 60 - cx, Y - 152, 560, 5); R(c, '#5a4430', 60 - cx, Y - 152, 560, 1);
      // the backs of the pylons, humming close enough to touch
      for (const px of [160, 470]) { const X = px - cx; R(c, '#3a2a14', X - 14, Y - 200, 28, 150); R(c, '#8a6418', X - 12, Y - 200, 24, 150); for (let y = Y - 196; y < Y - 52; y += 10) R(c, '#c8962a', X - 12, y, 24, 2); if (st.hum) art.glow(c, X, Y - 120, 30, '#ffd88a', 0.12 + 0.05 * Math.sin(t * 0.6)); }
      // hammocks with sleepers and watchers, fans on hooks
      for (const [x0, x1, y] of [[180, 260, 96], [350, 440, 110], [500, 580, 92]]) { const X0 = x0 - cx, X1 = x1 - cx; for (let x = X0; x <= X1; x++) { const p = (x - X0) / (X1 - X0), yy = Y - y + Math.round(Math.sin(p * Math.PI) * 9); R(c, '#8a3a2a', x, yy, 1, 3); }
        const mx = (X0 + X1) / 2; R(c, '#2a1a14', mx - 8, Y - y + 3, 16, 5); R(c, st.look ? '#e8c8a8' : '#3a2a20', mx + (st.look ? -2 : 4), Y - y + 1, 4, 4); }
      for (let i = 0; i < 6; i++) { const X = 130 + i * 80 - cx, y = Y - 140; R(c, '#5a5a5a', X, y, 1, 8); TRI(c, i % 2 ? '#a8202a' : '#c8962a', X - 6, y + 8, X + 6, y + 8, X, y + 20); }
      // the brass horns
      for (const hx of st.horns) { const X = hx - cx, y = Y - 130; R(c, '#3a2a0a', X - 2, y, 5, 10); TRI(c, '#5a3a0a', X - 1, y + 10, X + 2, y + 10, X - 12, y + 24); TRI(c, '#e0b04a', X, y + 11, X + 1, y + 11, X - 10, y + 22); DISC(c, '#2a1a08', X - 11, y + 23, 3); if (st.voice) art.glow(c, X - 11, y + 23, 10, '#ffe08a', 0.3 + 0.2 * Math.sin(t * 0.5)); }
      // the girder where Pyra sits
      const GX0 = st.gx0 - cx, GX1 = st.gx1 - cx, GY = Y - st.gh; R(c, '#14100c', GX0, GY, GX1 - GX0, 6); R(c, '#5a4430', GX0, GY, GX1 - GX0, 1); for (let x = GX0; x < GX1; x += 8) R(c, '#3a2a1e', x, GY + 2, 4, 2); R(c, '#1a1410', GX0 + 4, GY + 6, 4, st.gh - 6); R(c, '#1a1410', GX1 - 8, GY + 6, 4, st.gh - 6);
    }, -4);
    // her forearms on fire from the elbows down
    S.addDraw((c, cx, cy, t) => { const p = st.pyra; if (!p || p.hidden || !st.arms) return; for (const sd of st.arms === 2 ? [1] : [-1, 1]) { const x = p.x + p.face * (sd > 0 ? 7 : 2) - cx, y = p.y - (p.pose === 'sit' ? 14 : 17) - cy;
      for (let i = 0; i < 5; i++) R(c, i % 2 ? '#ffd24a' : '#ff6a2a', x - 2 + i, y - ((t + i * 5) % 7), 1, 3); art.glow(c, x, y, 9 * st.armK, FIRE, 0.45); } }, 0.6);
  }
  function wristDraw(c, t) { c.fillStyle = '#2a0e10'; c.fillRect(0, 380, OW, 340); const q = grid(c, 16, 200, 420);
    q('#8a2a1a', 0, 0, 30, 18); q('#e8b898', 30, 2, 60, 14); q('#d8a888', 30, 12, 60, 4); q('#f4c8a8', 30, 3, 60, 2); for (let k = 0; k < 6; k++) q('#c89878', 40 + k * 8, 8 + (k % 2), 4, 1);
    q('#ff6a2a', 0, 0, 3, 18); MV.txt(c, '44', 200 + 62 * 16, 420 + 9 * 16, 120, '#5a1a10', { weight: '900' }); }
  scene('e5_g_under', function* (S) {
    S.open('metro', { fade: 14 }); S.bounds(100, 600); S.music('calm'); const g = S.gy(340), F = { y: g, flat: true }; S.tint('#ff7a2a', 0.08, 1);
    // the girder lit by her own fire, so she reads before she moves
    S.addDraw((c, cx, cy, t) => { const p = st.pyra; if (!p || p.hidden) return; art.glow(c, p.x - cx, p.y - 20 - cy, 44, '#ff9a4a', 0.3 + 0.05 * Math.sin(t * 0.2)); }, -0.35);
    const st = { hum: 1, horns: [250, 420], voice: 0, gx0: 380, gx1: 480, gh: 44, arms: 1, armK: 1, look: 0, pyra: null }; undercroft(S, g, st);
    S.props([['pipe', 110, { w: 480, h: 70, r: 4, valve: 260, steam: true, z: -3 }], ['hanglight', 300, { top: 170, h: 96, z: -2 }], ['hanglight', 540, { top: 170, h: 90, z: -2 }],
      ['crate', 120, { n: 2, z: -1.5, col: 'rust' }], ['barrel', 580, { col: 'rust', fire: true, z: -1 }], ['vent', 210, { w: 12, z: -1.2 }], ['crate', 596, { n: 1, z: 1, col: 'wood' }]]);
    const pyra = S.add('pyra', { x: 430, y: g - st.gh, face: -1, pose: 'sit', z: -0.3 }); st.pyra = pyra;
    const kael = S.add('kael', Object.assign({ x: 120, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 96, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 70, face: 1 }, F));
    S.camSet(380, g - 70, 1.5); S.camTo(370, g - 66, 1.6, 300, 'lin'); S.place('贵族环底下', '天空氏族的地下层', 160);
    S.go(rook, 270, 0.9, 'walk'); S.go(fenn, 240, 0.8, 'walk'); yield* S.walk(kael, 306, 0.9, 'walk'); yield* arrive(rook);
    S.frame([kael, pyra], { frames: 30, zmax: 2.2 });
    yield* say(S, pyra, '你。打雷的那个蠢货。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, kael, '比这难听的我都听过。', { shot: false });
    yield* say(S, pyra, '还没从我嘴里听过。', { shot: false, pose: 'sit', keep: true });
    S.jumpTo(pyra, 362, g, 14, 22); yield 26; pyra.face = -1; S.pose(pyra, 'idle'); pyra.z = 0;
    S.frame([kael, pyra], { frames: 20, zmax: 2.6 });
    S.pose(pyra, 'idle'); S.shot(pyra, 2.8, 16, -6);
    yield* say(S, pyra, '你上来买座位。座位要去论证厅签字。', { shot: false });
    S.frame([kael, pyra], { frames: 16, zmax: 2.6 });
    yield* say(S, kael, '深线需要它。', { shot: false });
    yield* say(S, pyra, '深线需要你别进罐子。', { shot: false, pose: 'point', after: 'idle' });
    // she pushes up her left sleeve; the fire on that arm goes out like a shut door
    S.shot(pyra, 3.2, 16, -4); st.arms = 2; S.sfx('tele'); fx.spark(pyra.x + pyra.face * 2, g - 17, '#8a8a8a', 6, 0.6); yield 30;
    const wr = insert(S, wristDraw, { veil: 'rgba(10,4,6,0.7)' }); yield* show(S, wr, 50);
    yield* say(S, pyra, '论证厅记下你的名字。名册每晚送上方舟。然后，方舟来接它想要的名字。', { shot: false, push: 0 });
    yield* hide(S, wr); S.shot(pyra, 3.0, 0, -4); pyra.tremble = 1;
    yield* say(S, pyra, '哈尔西恩“救”从裂口掉下来的人。它救过我。', { shot: false });
    pyra.tremble = 0; st.arms = 1; st.armK = 1.6; S.sfx('charge'); S.tween(st, { armK: 1 }, 40, 'lin');
    S.frame([kael, pyra], { frames: 30, zmax: 3.0, margin: 24 }); yield* S.walk(pyra, 342, 0.7, 'walk'); pyra.face = -1;
    yield* say(S, pyra, '你不会想被救的。', { shot: false, pose: 'point', after: 'idle' });
    S.frame([kael, pyra], { frames: 16, zmax: 2.6 });
    yield* say(S, kael, '有人隔一里地朝我放箭。有人在深线把灯全灭了。', { shot: false });
    yield* say(S, pyra, '那你就是逃出来了。接着逃。', { shot: false });
    // the pylons stop humming; every hammock goes still; from every tower, three falling notes
    S.music('silence'); st.hum = 0; S.sfx('tele'); S.frame([rook, kael, pyra], { frames: 40, zmax: 2.0 }); yield 40;
    [kael, rook, fenn, pyra].forEach(a => S.pose(a, 'lookup')); st.look = 1;
    for (const f of [1100, 900, 700]) { S.sfx('blip', f); yield 26; } st.voice = 1; S.camTo(250, g - 110, 2.4, 50, 'io'); yield 40;
    yield* S.close(12);
  });
  // the voice: the Ark over the city, the desk, and the three layers listening
  scene('e5_h_voice', function* (S) {
    const VO = { name: '总监的声音', shot: false, cps: 13 };
    S.open(MV.P('aurelia'), { fade: 12 }); S.music('dread');
    const arkOn = { on: 1 }; S.addDraw((c, cx, cy, t) => { if (!arkOn.on) return; cableDraw(c, 300 - cx, 96 - cy, 280, -t * 0.5, 8); arkDraw(c, 300 - cx, 56 - cy, 0.9, t); }, -50);
    S.camSet(300, 90, 1.6); S.camTo(300, 84, 1.8, 300, 'lin'); S.place('哈尔西恩方舟', '奥蕾莉亚上空', 140); yield 30;
    yield* say(S, 'director', '三层的公民们。这里是总监，在哈尔西恩方舟上。', VO);
    // the office (as before): a desk, a wall of grey ledgers, a brass horn
    S.open('spire', { fade: 8 }); S.bounds(1150, 1520); let g = S.gy(1340); S.tint('#060a24', 0.3, 1); office(S, g);
    const pp = S.props([['hanglight', 1250, { top: 170, h: 96, z: -1 }], ['crate', 1226, { n: 2, mark: '账', z: -1.5, col: 'steel' }], ['crate', 1478, { n: 1, mark: '账', z: -1.5, col: 'steel' }]]);
    const dir = S.add('director', { sheet: 'director', x: 1336, face: 1 }); const hn = { on: 1 };
    S.addDraw((c, cx, cy) => { if (!hn.on) return; const X = 1352 - cx, Y = g - cy - 22; R(c, '#3a2a0a', X - 1, Y - 8, 3, 8); TRI(c, '#e0b04a', X, Y - 8, X + 1, Y - 8, X + 9, Y - 16); DISC(c, '#3a2a08', X + 9, Y - 16, 2); }, 0.6);
    S.shot(dir, 2.6, 0, 6); S.camTo(S.cam.x, S.cam.y, 2.8, 400, 'lin'); S.pose(dir, 'talk');
    yield* say(S, 'director', '三层大比，十六天后，按公约举行。每一层派出三人，每一笔争执，都将了结。', VO);
    yield* say(S, 'director', '账，会像每年一样，算平。', VO);
    dir.hidden = true; hn.on = 0; pp.forEach(p => p && (p.hidden = true));
    // Deepline: the Crusher Yard
    S.open('yard', { fade: 8 }); S.bounds(300, 760); g = S.gy(500); S.tint('#140a06', 0.2, 1);
    const yp = S.props([['scrap', 420, { w: 40, h: 22, z: -1.5 }], ['barrel', 560, { col: 'rust', fire: true, z: -1 }], ['crate', 600, { n: 2, z: -1.5 }]]);
    const ferra = S.add('ferra', { x: 510, face: 1, pose: 'lookup', y: g, flat: true }), yh = { on: 1 };
    S.addDraw((c, cx, cy) => { if (!yh.on) return; const X = 540 - cx, Y = g - cy; R(c, '#2a2420', X, Y - 80, 3, 80); TRI(c, '#c8962a', X + 1, Y - 80, X + 2, Y - 80, X - 9, Y - 66); DISC(c, '#3a2a08', X - 9, Y - 66, 3); }, -1);
    S.place('深线 · 粉碎场', '', 120); S.shot(ferra, 2.4, 0, 10); const r1 = S.fork(function* () { for (; ;) { fx.ring(531, g - 66, '#ffe08a', 2, 14, 16); yield 30; } }); S.fork(function* () { yield 110; S.emote(ferra, 'anger', 60); S.pose(ferra, 'angry'); }); S.camTo(S.cam.x, S.cam.y, 2.6, 300, 'lin');
    yield* say(S, 'director', '另有一事。一名实验体从雷裂中来，未及治疗，便逃离了哈尔西恩的照料。', VO);
    S.kill(r1); ferra.hidden = true; yh.on = 0; yp.forEach(p => p && (p.hidden = true));
    // the Surface: Hollis at his toll
    S.open('dunes', { fade: 8 }); S.bounds(560, 800); g = S.gy(680); S.tint('#ff9a5a', 0.06, 1);
    const dp = S.props([['tent', 620, { col: 'canvas', w: 40, h: 30, z: -1.5 }], ['crate', 742, { n: 1, z: -1, col: 'wood' }]]);
    const hollis = S.add('hollis', { x: 680, face: 1, pose: 'lookup', y: g, flat: true }), dh = { on: 1 };
    S.addDraw((c, cx, cy) => { if (!dh.on) return; const X = 712 - cx, Y = g - cy; R(c, '#3a2a1a', X, Y - 70, 3, 70); TRI(c, '#c8962a', X + 1, Y - 70, X + 2, Y - 70, X - 9, Y - 56); DISC(c, '#3a2a08', X - 9, Y - 56, 3); }, -1);
    S.place('地表', '', 120); S.shot(hollis, 2.4, 0, 10); const r2 = S.fork(function* () { for (; ;) { fx.ring(703, g - 56, '#ffe08a', 2, 14, 16); yield 30; } }); S.fork(function* () { yield 40; S.emote(hollis, '!', 50); S.pose(hollis, 'think'); }); S.camTo(S.cam.x, S.cam.y, 2.6, 160, 'lin');
    yield* say(S, 'director', '他很年轻。', VO);
    S.kill(r2); hollis.hidden = true; dh.on = 0; dp.forEach(p => p && (p.hidden = true));
    // under the gold: the horn on the beam, and the boy it is talking about
    S.open('metro', { fade: 8 }); S.bounds(100, 600); g = S.gy(340); S.tint('#ff7a2a', 0.08, 1); arkOn.on = 0;
    const ust = { hum: 0, horns: [250, 420], voice: 1, gx0: 380, gx1: 480, gh: 44, arms: 1, armK: 1, look: 1, pyra: null }; undercroft(S, g, ust);
    const uk = S.add('kael', { x: 306, face: 1, pose: 'lookup', y: g, flat: true }), ur = S.add('rook', { x: 270, face: 1, pose: 'lookup', y: g, flat: true }), uf = S.add('fenn', { x: 240, face: 1, pose: 'lookup', y: g, flat: true }), up = S.add('pyra', { x: 342, face: -1, pose: 'idle', y: g, flat: true }); ust.pyra = up;
    S.frame([uf, uk, up], { frames: 0, zmax: 2.2 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin');
    yield* say(S, 'director', '白发，系一条红围巾。', VO);
    S.shot(uk, 'close', 0, 4); S.pose(uk, 'idle'); S.pose(ur, 'idle'); ur.face = 1; S.emote(ur, '!', 40); uk.face = -1;
    yield* say(S, 'director', '他病了——对他自己，对他身边的人，都不安全。', VO);
    S.shot(up, 'close', 12, -4); S.pose(up, 'point'); yield 40;
    [uk, ur, uf, up].forEach(a => a.hidden = true); ust.voice = 0;
    // back at the desk: the price, in the only coin they pay
    S.open('spire', { fade: 8 }); S.bounds(1150, 1520); g = S.gy(1340); dir.hidden = false; hn.on = 1; pp.forEach(p => p && (p.hidden = false));
    S.shot(dir, 3.2, 0, 4); S.camTo(S.cam.x, S.cam.y, 3.4, 300, 'lin');
    yield* say(S, 'director', '哪一层将他交还，这件事，都会在账上为它记一笔。', VO);
    for (const f of [700, 900, 1100]) { S.sfx('blip', f); yield 20; } yield 20;
    yield* S.close(12);
  });
  scene('e5_i_noted', function* (S) {
    S.open('metro', { fade: 12 }); S.bounds(100, 600); S.music('tension'); const g = S.gy(340), F = { y: g, flat: true }; S.tint('#ff7a2a', 0.12, 1);
    const st = { hum: 1, horns: [250, 420], voice: 0, gx0: 380, gx1: 480, gh: 44, arms: 1, armK: 1, look: 1, pyra: null }; undercroft(S, g, st);
    S.props([['pipe', 110, { w: 480, h: 70, r: 4, valve: 260, steam: true, z: -3 }], ['hanglight', 300, { top: 170, h: 96, z: -2 }], ['hanglight', 540, { top: 170, h: 90, z: -2 }],
      ['crate', 120, { n: 2, z: -1.5, col: 'rust' }], ['barrel', 580, { col: 'rust', fire: true, z: -1 }], ['vent', 210, { w: 12, z: -1.2 }], ['crate', 596, { n: 1, z: 1, col: 'wood' }]]);
    const pyra = S.add('pyra', Object.assign({ x: 362, face: -1 }, F)); st.pyra = pyra;
    const kael = S.add('kael', Object.assign({ x: 306, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 270, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 240, face: 1 }, F));
    S.frame([kael, pyra], { frames: 0, zmax: 2.4 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin'); yield 30;
    yield* say(S, pyra, '“记一笔。”他们就是这么付钱的。什么都不给你，只记一笔。', { shot: false, pose: 'cross', keep: true });
    // Rook looking at the scarf; and slowly, everyone in every hammock
    S.shot(rook, 2.8, 20, 6); S.pose(rook, 'point'); yield 30;
    yield* say(S, rook, '……围巾。', { shot: false, cps: 8 }); S.pose(rook, 'idle');
    S.camTo(400, g - 100, 2.0, 50, 'io'); yield 60;
    S.frame([rook, kael], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '这是我的围巾。', { shot: false, pose: 'cross', keep: true });
    yield* say(S, rook, '是天上每座塔都在喊的你的围巾。', { shot: false });
    S.frame([kael, fenn], { frames: 20, zmax: 2.4 });
    yield* say(S, fenn, '怪声音。', { shot: false, pose: 'lookup', keep: true, cps: 9 });
    yield* say(S, kael, '有钱人的声音。', { shot: false });
    S.shot(fenn, 3.0, 16, 4);
    yield* say(S, fenn, '不。……怪。', { shot: false, pose: 'lookup', keep: true, cps: 8 });
    // the gold disc turned over in his fingers
    S.shot(kael, 2.8, 20, 6); S.pose(kael, 'think'); fx.spark(kael.x + 8, g - 20, GOLD, 3, 0.5); yield 30;
    yield* say(S, kael, '我明天去。', { shot: false, pose: 'think', keep: true });
    S.frame([kael, pyra], { frames: 16, zmax: 2.6 }); st.armK = 1.8;
    yield* say(S, pyra, '你这个彻头彻尾的——', { shot: false, pose: 'angry', keep: true, cps: 16 }); st.armK = 1;
    yield* say(S, kael, '深线当了六年的“礼貌”。再收走，我们连输的资格都没了。总得有人去签。我不让鲁克去。', { shot: false, pose: 'idle' });
    S.frame([rook, kael], { frames: 16, zmax: 2.6 });
    yield* say(S, rook, '我们会签的。签得飞快。签七遍。', { shot: false, pose: 'cheer', after: 'idle' });
    yield* say(S, fenn, '我守门。', { shot: false });
    S.shot(pyra, 3.0, 16, -4); S.pose(pyra, 'idle'); st.armK = 1.5; S.tween(st, { armK: 0.6 }, 60, 'lin');
    yield* say(S, pyra, '我不会来救你。他们把你放进玻璃里的时候，我不来。我不再把人从玻璃里弄出来了。', { shot: false });
    S.frame([kael, pyra], { frames: 16, zmax: 2.6 });
    yield* say(S, kael, '我没求你。', { shot: false });
    yield* say(S, pyra, '好。', { shot: false, cps: 6 });
    // up a ladder into the dark between the girders, and she does not look back; up there she stops, and does not move
    S.jumpTo(pyra, 430, g - st.gh, 30, 30); yield 32; pyra.face = 1; S.pose(pyra, 'headdown');
    S.shot(pyra, 2.8, 30, 0); S.camTo(pyra.x, pyra.y - 30, 3.0, 160, 'lin'); yield 80;
    yield* S.close(24);
  });
  // ================================================================== the Proving Hall: the trap
  // white pillars ribbed with iron, gold banners of the closed eye, a stair to a gallery, a round window high in the end wall
  const HG = { door: 334, desk: 500, st0: 700, st1: 782, sh: 6, stair0: 790, stair1: 850, gal: 60, win: 886, winY: 112 };
  function provingHall(S, g, st) {
    S.addDraw((c, cx, cy, t) => { const Y = g - cy, X0 = 300 - cx, X1 = 930 - cx;
      R(c, '#b8bcc8', X0, -20, X1 - X0, Y - 176 + 20); R(c, '#eeece6', X0, Y - 176, X1 - X0, 176); R(c, '#c8962a', X0, Y - 176, X1 - X0, 4); R(c, '#d8d6cc', X0, Y - 30, X1 - X0, 30);
      for (const px of [372, 452, 532, 612, 692]) { const X = px - cx; R(c, '#c8c6be', X - 7, Y - 172, 15, 172); R(c, '#fafaf6', X - 6, Y - 172, 12, 172); R(c, '#dcdad2', X + 4, Y - 172, 2, 172); for (let y = Y - 164; y < Y - 4; y += 18) R(c, '#5a5e6a', X - 6, y, 12, 2); R(c, '#4a4e5a', X - 8, Y - 176, 17, 5); R(c, '#4a4e5a', X - 8, Y - 5, 17, 5); }
      // the doors
      const D = HG.door - cx; R(c, '#3a3a44', D - 17, Y - 70, 34, 70); if (st.doorOpen > 0) { const w = Math.round(15 * st.doorOpen); R(c, '#ffe9b0', D - w, Y - 68, w * 2, 68); art.glow(c, D, Y - 30, 30 * st.doorOpen, '#ffe9b0', 0.3); }
      for (const sd of [-1, 1]) { const w = Math.round(15 * (1 - st.doorOpen)); if (w <= 0) continue; const x0 = sd < 0 ? D - 15 : D + 15 - w; R(c, '#e8e4da', x0, Y - 68, w, 68); for (let y = Y - 60; y < Y; y += 14) R(c, '#5a5e6a', x0, y, w, 2); } R(c, '#c8962a', D - 17, Y - 72, 34, 2);
      // the end wall, the round window and what is beyond it
      const W = HG.win - cx, WY = Y - HG.winY; R(c, '#dcdad2', 900 - cx, Y - 176, 30, 176); DISC(c, '#c8962a', W, WY, 19); DISC(c, st.winBroken ? '#7ab0e8' : '#9ad0f4', W, WY, 16);
      if (!st.winBroken) { R(c, '#c8962a', W - 16, WY, 33, 1); R(c, '#c8962a', W, WY - 16, 1, 33); R(c, '#ffffff', W - 8, WY - 9, 3, 2); }
      if (st.kite) { kiteDraw(c, W + 6 + Math.sin(t * 0.06) * 3, WY - 6, t, {}); R(c, '#ff7ab0', W - 2, WY + 8, 3, 3); R(c, '#9ad8ff', W - 2, WY + 11, 3, 4); if ((t >> 4) % 2) R(c, '#f0c8a0', W + 1, WY + 6, 1, 3); }
      // the stair and the gallery
      for (let x = HG.stair0; x < HG.stair1; x++) { const h = Math.round((x - HG.stair0) / (HG.stair1 - HG.stair0) * HG.gal); const X = x - cx; R(c, '#cfcdc4', X, Y - h, 1, h); if (x % 6 === 0) R(c, '#a8a69c', X, Y - h, 6, 1); }
      R(c, '#cfcdc4', HG.stair1 - cx, Y - HG.gal, 930 - HG.stair1, HG.gal); R(c, '#fafaf6', HG.stair1 - cx, Y - HG.gal, 930 - HG.stair1, 2);
      if (st.crack > 0) { for (const sd of [-1, 1]) { const x0 = 745 + sd * 18 - cx; for (let k = 0; k < 18 * st.crack; k++) R(c, '#3a3a44', x0 + sd * k * 0.6 + ((k * 7) % 3) - 1, Y - 2 - k * 1.6, 2, 1); } }
    }, -5);
    // the desk and its book; the little stage and its four string players
    S.addDraw((c, cx, cy, t) => { const Y = g - cy, X = HG.desk - cx; if (st.desk) { R(c, '#3a3a44', X - 15, Y - 18, 30, 18); R(c, '#8a8a96', X - 14, Y - 17, 28, 16); R(c, '#c8c8d0', X - 14, Y - 17, 28, 2); R(c, '#f4f0e6', X - 8, Y - 20, 12, 3); R(c, '#8a1a22', X - 8, Y - 20, 1, 3); }
      else { R(c, '#3a3a44', X - 22, Y - 8, 14, 8); R(c, '#8a8a96', X - 21, Y - 7, 12, 6); R(c, '#3a3a44', X + 8, Y - 10, 14, 10); R(c, '#8a8a96', X + 9, Y - 9, 12, 8); R(c, '#f4f0e6', X - 4, Y - 3, 5, 2); }
      const S0 = HG.st0 - cx, S1 = HG.st1 - cx; R(c, '#5a5e6a', S0, Y - HG.sh, S1 - S0, HG.sh); R(c, '#e8e6de', S0, Y - HG.sh, S1 - S0, 1); R(c, '#c8962a', S0, Y - 2, S1 - S0, 1); }, 0.4);
    S.addDraw((c, cx, cy, t) => { if (!st.players) return; const Y = g - cy - HG.sh; for (const [i, x] of [[0, 712], [1, 726], [2, 766], [3, 778]]) { const X = x - cx, bob = st.play && ((t >> 3) + i) % 2 ? 1 : 0; R(c, '#14141c', X - 4, Y - 14 - bob, 8, 14); R(c, '#3a3a5a', X - 3, Y - 13 - bob, 6, 12); R(c, '#e0c0a0', X - 2, Y - 18 - bob, 5, 5); R(c, '#2a2018', X - 2, Y - 19 - bob, 5, 2); R(c, '#8a4a1a', X + 2, Y - 10, 3, 5); if (st.play) LN(c, '#e8e0d0', X - 3, Y - 11, X + 6, Y - 8 + Math.round(Math.sin(t * 0.3 + i) * 2)); } }, -0.6);
  }
  const hallProps = (S) => S.props([['banner', 412, { col: 'gold', sym: 'crown', h: 92, z: -4 }], ['banner', 492, { col: 'gold', sym: 'crown', h: 92, z: -4 }], ['banner', 572, { col: 'gold', sym: 'crown', h: 92, z: -4 }], ['banner', 652, { col: 'gold', sym: 'crown', h: 92, z: -4 }],
    ['torch', 360, { h: 34, z: -2 }], ['torch', 620, { h: 34, z: -2 }], ['lantern', 680, { h: 30, col: 'gold', z: -2 }]]);
  scene('e5_j_hall', function* (S) {
    S.open('noble', { fade: 24 }); S.bounds(300, 930); S.music('tension'); const g = S.gy(600), F = { y: g, flat: true };
    const st = { doorOpen: 1, winBroken: 0, kite: 0, crack: 0, desk: 1, players: 1, play: 1 }; provingHall(S, g, st); hallProps(S);
    const clerk = S.add('hallclerk', Object.assign({ sheet: 'guard', x: 516, face: -1, z: -0.2 }, F));
    const coda = S.add('coda', { x: 745, y: g - HG.sh, face: -1, pose: 'cast', z: -0.5 });
    const kael = S.add('kael', Object.assign({ x: 334, face: 1, z: -0.7 }, F)), rook = S.add('rook', Object.assign({ x: 318, face: 1, z: -0.7 }, F)), fenn = S.add('fenn', Object.assign({ x: 304, face: 1, z: -0.7 }, F));
    const aldric = S.add('aldric', { x: 912, y: g - HG.gal, face: -1, alpha: 0 }), elixa = S.add('elixa', Object.assign({ x: 612, face: -1, alpha: 0, z: -0.4 }, F)), nyra = S.add('nyra', { x: 900, y: g - HG.gal, face: -1, alpha: 0, z: -1 });
    S.camSet(560, g - 80, 1.15); S.camTo(560, g - 84, 1.22, 300, 'lin'); S.place('奥蕾莉亚', '论证厅', 150);
    // the anthem going down, step by step, through the cold air; Fenn stops in the doorway; Rook goes up to the gallery
    yield* say(S, coda, '♪ 一样的水，一样的饼……', { shot: false, cps: 7, push: 0 });
    S.go(kael, 478, 0.8, 'walk'); yield 20; S.go(rook, 470, 1.2, 'walk'); fenn.z = -0.7; yield 60;
    S.frame([kael, clerk], { frames: 80, zmax: 1.8 });
    S.fork(function* () { yield* arrive(rook); yield* S.walk(rook, HG.stair0, 1.2, 'walk'); yield* stairWalk(S, rook, HG.stair1, g - HG.gal, 40); yield* S.walk(rook, 870, 1, 'walk'); S.pose(rook, 'sit'); rook.face = -1; });
    yield* arrive(kael); kael.face = 1;
    S.frame([kael, clerk], { frames: 20, zmax: 2.6 }); S.pose(kael, 'offer'); S.sfx('blip', 900); yield 16; S.pose(kael, 'idle');
    yield* say(S, clerk, '姓名。', { name: '书记员', shot: false });
    yield* say(S, kael, '凯尔。', { shot: false });
    yield* say(S, clerk, '哪一家？', { name: '书记员', shot: false });
    yield* say(S, kael, '粉碎场。', { shot: false });
    yield* say(S, clerk, '那不是庄号。', { name: '书记员', shot: false });
    S.shot(kael, 3.0, 10, 6);
    yield* say(S, kael, '现在是了。', { shot: false, pose: 'cross', after: 'idle' });
    // the pen writes, and stops; the clerk looks up, and Kael sees his face and knows
    S.shot(clerk, 3.0, 10, -6); S.sfx('blip', 600); yield 40; S.emote(kael, '!', 50); S.shot(kael, 3.2, 0, 4); yield 30;
    S.music('silence'); st.play = 0; S.sfx('heavy'); S.tween(st, { doorOpen: 0 }, 30, 'in'); S.frame([P(HG.door, g), kael], { frames: 20, zmax: 1.5 }); yield 32; fenn.hidden = true; S.sfx('block'); S.shake(3, 8); yield 30;
    S.sfx('heavy'); S.shake(4, 10); fx.spark(HG.door, g - 40, '#ffffff', 6, 1); S.go(clerk, 960, 1.6, 'run'); S.fork(function* () { yield 90; clerk.hidden = true; }); yield 10;
    S.go(kael, 432, 1.0, 'walk'); S.emote(kael, '!', 30); yield* arrive(kael); kael.face = 1; S.pose(kael, 'guard'); yield 10;
    // down the stair: dented plate, a visor slit glowing pale gold, a greatsword as long as a door
    S.music('threat'); aldric.alpha = 1; S.frame([aldric, P(HG.stair0, g)], { frames: 30, zmax: 2.0 });
    yield* S.walk(aldric, HG.stair1, 1.0, 'walk'); yield* stairWalk(S, aldric, HG.stair0, g, 70); yield* S.walk(aldric, 616, 1.1, 'walk'); aldric.face = -1; aldric.z = -0.3;
    S.frame([kael, aldric], { frames: 30, zmax: 2.0 });
    yield* say(S, aldric, '粉碎场的凯尔。奉总监之令、守公约之名，召你上方舟。你不会受伤。', { shot: false, cps: 11 });
    yield* say(S, kael, '人家下手之前，都这么说。', { shot: false, pose: 'guard', keep: true });
    S.shot(aldric, 3.6, 16, -6);
    yield* say(S, aldric, '我是奥德瑞，此厅之长。我不说“之前”。我说了，便是了。放下手。', { shot: false, cps: 11, pose: 'command' });
    // from behind a pillar: a white coat, three flasks, coloured smoke round her ankles
    elixa.z = -0.6; S.tween(elixa, { alpha: 1 }, 16, 'lin'); yield* S.walk(elixa, 566, 0.6, 'walk'); elixa.face = -1; S.frame([kael, elixa, aldric], { frames: 20, zmax: 2.2, margin: 26 });
    S.fork(function* () { for (let i = 0; i < 30; i++) { fx.spark(elixa.x - 6 + (i % 5) * 3, g - 2, ['#ff6a6a', '#6ab8ff', '#7aff9a'][i % 3], 1, 0.4); yield 6; } });
    yield* say(S, elixa, '我是艾莉克莎，哈尔西恩的。别怕，我要你完完整整的。能看看你的手吗？', { shot: false, pose: 'offer' });
    yield* say(S, kael, '不能。', { shot: false });
    yield* say(S, elixa, '可惜。“拒绝出示双手。”', { shot: false, pose: 'think', after: 'idle' });
    // from the gallery, over Rook's head, someone drops, without a sound
    nyra.alpha = 1; S.frame([nyra, rook], { frames: 16, zmax: 2.2 }); yield 20; S.jumpTo(nyra, 478, g, 50, 46); S.frame([kael, P(500, g)], { frames: 40, zmax: 2.0 }); yield 48; nyra.face = -1; nyra.z = 0; S.pose(nyra, 'kneel'); fx.ring(478, g - 2, ICE, 2, 20, 12); yield 16; S.pose(nyra, 'idle');
    S.frame([nyra, aldric], { frames: 20, zmax: 2.2 });
    yield* say(S, nyra, '队长。让我来。', { shot: false });
    yield* say(S, aldric, '三十一。要带回来，不要打碎。', { shot: false });
    S.shot(nyra, 3.0, 16, -6);
    yield* say(S, nyra, '那我就带他回来。我叫妮拉。你可以自己走上方舟，也可以让我扛着剩下的你上去。', { shot: false });
    yield* say(S, nyra, '反正，你跟这间屋子不在一个调上。', { shot: false });
    S.frame([kael, nyra], { frames: 16, zmax: 2.6 });
    yield* say(S, kael, '什么意思？', { shot: false });
    S.shot(nyra, 3.2, 10, -4);
    yield* say(S, nyra, '意思是，你太吵了。', { shot: false, hold: -10 });
    // a Spark Dart before he has decided to; her blade hums and cuts it out of the air
    S.music('battle'); S.frame([kael, nyra], { frames: 0, zmax: 2.4 }); S.pose(kael, 'a1', 1); S.sfx('zap'); const dt = { x: kael.x + 10 }; const dd = S.addDraw((c, cx, cy) => { if (dt.x < 0) return; R(c, '#fff4c0', dt.x - cx - 3, g - 24 - cy, 6, 2); art.glow(c, dt.x - cx, g - 23 - cy, 6, GOLD, 0.7); }, 1);
    S.tween(dt, { x: nyra.x - 12 }, 10, 'lin'); yield 10; dt.x = -1; S.pose(nyra, 'a2', 1); S.sfx('perfect'); fx.slash(nyra.x - 6, g - 24, -1, 2, ICE, 22); fx.spark(nyra.x - 16, g - 20, GOLD, 5, 1.2); fx.spark(nyra.x - 16, g - 26, GOLD, 5, 1.2); S.freeze = 6; yield 24;
    // close in: Pulse Burst, the air rings like a struck bell
    yield* dashTo(S, nyra, kael.x + 24, 8); S.pose(nyra, 'cast', 1); S.sfx('perfect'); fx.ring(nyra.x - 8, g - 22, '#e8f4ff', 4, 34, 18); fx.ring(nyra.x - 8, g - 22, ICE, 2, 22, 12); S.knock(kael, -60, 6, 26, 'fallen'); S.shake(4, 12); yield 30;
    S.flash('#fff', 6); yield 6;
  });
  // (played: the duel, js/story/boss-nyra.js)
  // the turn: her ice at his throat; then the knight's stroke, the singer, one lowered sword, the window
  scene('e5_l1_key', function* (S) {
    S.open('noble', { fade: 16, col: '#fff' }); S.bounds(300, 930); S.music('silence'); const g = S.gy(600), F = { y: g, flat: true };
    const st = { doorOpen: 0, winBroken: 0, kite: 0, crack: 0, desk: 0, players: 0, play: 0 }; provingHall(S, g, st); hallProps(S);
    const coda = S.add('coda', { x: 752, y: g - HG.sh, face: -1, pose: 'guard', z: -0.5 });
    const kael = S.add('kael', Object.assign({ x: 560, face: 1, pose: 'fallen' }, F)), nyra = S.add('nyra', Object.assign({ x: 588, face: -1, pose: 'idle' }, F));
    const aldric = S.add('aldric', Object.assign({ x: 440, face: 1 }, F)), elixa = S.add('elixa', Object.assign({ x: 646, face: -1, z: -0.4 }, F));
    const rook = S.add('rook', { x: 870, y: g - HG.gal, face: -1, pose: 'sit' }), rc = [0, 1, 2, 3, 4, 5].map(i => cloneOf(S, rook, 'rh' + i, 858 + (i % 3) * 14 - 10, { y: g - HG.gal, alpha: 0, face: -1 }));
    // the ice humming against his skin
    const hum = { on: 1 }; S.addDraw((c, cx, cy, t) => { if (!hum.on) return; const x = kael.x + 8 - cx, y = g - 6 - cy; for (let i = 0; i < 3; i++) { const r = 3 + ((t + i * 8) % 24) / 3; c.globalAlpha = 1 - ((t + i * 8) % 24) / 24; R(c, ICE, x - r, y - 1, 1, 2); R(c, ICE, x + r, y - 1, 1, 2); } c.globalAlpha = 1; LN(c, '#e8fbff', nyra.x - 4 - cx, g - 18 - cy, x + 2, y, 1); }, 0.6);
    S.pose(nyra, 'a1', 2); nyra.noAim = true; S.cut([kael, nyra], { zmax: 3.0 }); S.camTo(S.cam.x, S.cam.y, 3.2, 400, 'lin'); yield 40;
    // she stands with her head tilted, as if someone said her name in another room
    yield* say(S, nyra, '……不对。', { shot: false, cps: 6 });
    S.shot(P(kael.x + 10, g - 4), 4.0, 0, 0); S.fork(function* () { for (let i = 0; i < 4; i++) { kael.tremble = 1; fx.spark(kael.x + 10, g - 5, GOLD, 2, 0.6); yield 10; kael.tremble = 0; yield 14; } });
    yield* say(S, kael, '什么不对？', { shot: false, pose: 'fallen', keep: true });
    S.shot(nyra, 3.4, 20, -6); S.music('lore');
    yield* say(S, nyra, '你的雷。哈尔西恩唤醒的东西，都唱引擎的调。我听得见——我们每一个，我都听得见。', { shot: false, cps: 12 });
    S.shot(nyra, 4.0, 30, -4);
    yield* say(S, nyra, '你的，唱的是引擎没有的调。', { shot: false, cps: 9, hold: 20, push: 1.08 });
    // Elixa comes in close, pen already out
    S.go(elixa, 624, 0.6, 'walk', 'think'); S.frame([kael, nyra, elixa], { frames: 30, zmax: 2.6 });
    yield* say(S, nyra, '这雷，你从哪儿来的？', { shot: false });
    S.shot(kael, 3.4, 12, 0);
    yield* say(S, kael, '我爷爷。', { shot: false, pose: 'fallen', keep: true });
    S.shot(elixa, 3.0, 12, -4); S.emote(elixa, '...', 40);
    yield* say(S, nyra, '这不算回答。', { shot: false });
    S.shot(kael, 3.4, 12, 0); kael.tremble = 1;
    yield* say(S, kael, '我就这一个回答。', { shot: false, pose: 'fallen', keep: true }); kael.tremble = 0;
    S.shot(nyra, 3.6, 16, -4); yield 40;
    S.frame([aldric, nyra], { frames: 24, zmax: 2.0 });
    yield* say(S, aldric, '三十一。了结他，或者让开。', { shot: false, cps: 11 });
    S.shot(nyra, 3.4, 10, -4); yield 50;
    // she does neither; the knight lifts the greatsword over his head
    S.music('threat'); S.frame([aldric, kael], { frames: 20, zmax: 2.0 }); S.pose(aldric, 'a4', 0); S.sfx('charge'); yield 20;
    yield* say(S, nyra, '队长——', { shot: false, cps: 14, hold: -20 });
    // Earthcleave: the white stone splits and a ridge of buckling floor runs out along the ground
    S.pose(aldric, 'a4', 1); S.sfx('heavy'); S.shake(7, 20); fx.ring(aldric.x + 14, g, '#e8e0d0', 3, 30, 14); hum.on = 0;
    const wave = { x: aldric.x + 16, on: 1 }; S.addDraw((c, cx, cy, t) => { if (!wave.on) return; const X = wave.x - cx, Y = g - cy; for (let k = 0; k < 20; k++) { const h = Math.round(Math.max(0, 10 - k * 0.5) * (1 + Math.sin(k + t * 0.6) * 0.2)); R(c, k % 3 ? '#c8c6be' : '#8a8a96', X - k * 2, Y - h, 2, h); } R(c, '#3a3a44', X - 120, Y - 1, 120, 1); }, 0.8);
    const wv = S.fork(function* () { while (wave.on) { wave.x += 3.2; if (S.t % 3 === 0) fx.debris ? fx.debris(wave.x, g - 4, '#d8d6cc', 3) : fx.spark(wave.x, g - 4, '#d8d6cc', 3, 1.5); yield 1; } });
    S.frame([aldric, nyra, P(760, g)], { frames: 20, zmax: 1.6 }); S.pose(nyra, 'jump'); S.jumpTo(nyra, 620, g, 40, 34); yield 18; S.pose(kael, 'rise', 1); S.jumpTo(kael, 532, g, 8, 12); yield 22;
    // toward the stage, toward the foot of the stair where Coda stands with nowhere to go: Breaker Rush, faster than the wave
    S.shot(kael, 2.6, 0, 20); S.emote(kael, '!', 30); yield 14;
    yield* S.close(6);
  });
  // (played: faster than the wave, js/story/ch05-stage.js)
  scene('e5_l2_up', function* (S) {
    S.open('noble', { fade: 2, col: '#fff' }); S.bounds(300, 930); S.music('threat'); const g = S.gy(600), F = { y: g, flat: true };
    const st = { doorOpen: 0, winBroken: 0, kite: 0, crack: 0, desk: 0, players: 0, play: 0 }; provingHall(S, g, st); hallProps(S);
    const coda = S.add('coda', { x: 752, y: g - HG.sh, face: -1, pose: 'guard', z: -0.5 });
    const kael = S.add('kael', Object.assign({ x: 728, face: 1, pose: 'brace' }, F)), nyra = S.add('nyra', Object.assign({ x: 620, face: -1 }, F));
    const aldric = S.add('aldric', Object.assign({ x: 440, face: 1, pose: 'a4' }, F)), elixa = S.add('elixa', Object.assign({ x: 646, face: -1, z: -0.4 }, F));
    const rook = S.add('rook', { x: 870, y: g - HG.gal, face: -1, pose: 'sit' }), rc = [0, 1, 2, 3, 4, 5].map(i => cloneOf(S, rook, 'rh' + i, 858 + (i % 3) * 14 - 10, { y: g - HG.gal, alpha: 0, face: -1 }));
    kael.noAim = nyra.noAim = true; S.frame([kael, coda], { frames: 0, zmax: 2.6 }); yield 2;
    S.impact(3); S.sfx('explode'); S.shake(10, 30); fx.spark(kael.x - 4, g - 20, '#e8e0d0', 30, 4); fx.ring(kael.x, g - 18, '#ffffff', 4, 44, 20); S.tween(st, { crack: 1 }, 20, 'out'); S.freeze = 10; kael.tremble = 1; yield 40; kael.tremble = 0;
    // he stays standing; mostly, he thinks later, because he decided to
    S.shot(coda, 3.6, 0, 4); S.emote(coda, '!', 40); yield 50;
    S.cut([kael, coda], { zmax: 3.2 }); S.music('call');
    yield* say(S, kael, '嗨。它往上走。', { shot: false, pose: 'brace', keep: true, cps: 10, hold: 10 });
    // he turns his head: the sword is up again for the second stroke
    S.shot(aldric, 3.2, 10, 4); S.pose(aldric, 'a4', 0); S.music('silence'); yield 70;
    // the sword comes down. Not a stroke: point to the floor, the way men in the Crusher Yard take their caps off for a coffin
    S.pose(aldric, 'headdown'); S.sfx('land'); S.camTo(S.cam.x, S.cam.y, 3.6, 120, 'lin'); yield 70;
    yield* say(S, 'sys', '一口气。只有一口气。够了。', { shot: false, push: 0 });
    // the doors burst inward: a wolf of violet lightning as big as a horse, and Fenn behind it
    S.music('battle'); S.sfx('explode'); S.shake(6, 16); st.doorOpen = 1; S.frame([P(HG.door, g), aldric], { frames: 0, zmax: 1.6 });
    const wf = { on: 1, x: HG.door }; S.addDraw((c, cx, cy, t) => { if (!wf.on) return; wolfDraw(c, Math.round(wf.x - cx), g - cy, 24, 1, { run: (t * 0.08) % 1, snarl: 1, t }); art.glow(c, wf.x - cx, g - 14 - cy, 26, WOLF, 0.3); }, 0.7);
    const fenn = S.add('fenn', Object.assign({ x: HG.door - 20, face: 1 }, F)); S.go(fenn, 400, 2.6, 'run'); S.tween(wf, { x: 420 }, 26, 'out'); yield 26; S.pose(aldric, 'guard'); aldric.face = -1; S.sfx('perfect'); fx.spark(aldric.x - 10, g - 22, WOLF, 16, 3); S.knock(aldric, 20, 4, 14, 'guard'); yield 20;
    // seven of Rook come down out of the gallery all at once, onto Elixa
    S.frame([elixa, rook], { frames: 16, zmax: 1.7 }); rc.forEach(a => a.alpha = 0.72); yield 10;
    [rook].concat(rc).forEach((a, i) => S.fork(function* () { yield i * 3; S.jumpTo(a, 610 + i * 8 - 20, g, 40, 34); }));
    yield 20; S.frame([elixa, P(620, g)], { frames: 12, zmax: 2.4 });
    yield* say(S, elixa, '哦！', { shot: false, pose: 'shock', cps: 10, hold: -20 });
    S.pose(elixa, 'cast', 1); S.sfx('swing'); fx.ring(616, g - 20, '#9ad8ff', 3, 30, 16); S.sfx('perfect'); yield 14;
    const frozen = rc.slice(0, 3); frozen.forEach(a => { a.tremble = 0; a.glow = '#9ad8ff'; S.pose(a, 'shock'); });
    const ice = S.addDraw((c, cx, cy) => { for (const a of frozen) { if (a.hidden) continue; c.globalAlpha = 0.5; R(c, '#bfefff', a.x - 9 - cx, a.y - 38 - cy, 18, 38); c.globalAlpha = 1; R(c, '#ffffff', a.x - 8 - cx, a.y - 37 - cy, 1, 30); } }, 0.5);
    S.fork(function* () { yield 20; S.pose(elixa, 'a1', 1); S.sfx('explode'); fx.spark(612, g - 70, FIRE, 14, 2); S.fire(600, 18, -1); yield 10; S.pose(elixa, 'idle'); });
    yield 30; S.shot(rook, 2.6, 10, -10);
    yield* say(S, rook, '窗户！', { name: '四个鲁克', shot: false, pose: 'point', cps: 12, hold: -10 });
    // a white and blue kite against the gold sky, and a girl with spiky pink hair hanging from its string, waving
    st.kite = 1; S.camTo(HG.win, g - HG.winY + 10, 3.0, 30, 'io'); yield 60;
    yield* S.close(8);
  });
  // (played: the stair, the iron ribs, the round window, js/story/ch05-stage.js)
  scene('e5_l3_glass', function* (S) {
    S.open('noble', { fade: 2 }); S.bounds(300, 930); S.music('battle'); const g = S.gy(600), F = { y: g, flat: true };
    const st = { doorOpen: 1, winBroken: 0, kite: 1, crack: 1, desk: 0, players: 0, play: 0 }; provingHall(S, g, st); hallProps(S);
    const coda = S.add('coda', { x: 752, y: g - HG.sh, face: -1, pose: 'guard', z: -0.5 });
    const kael = S.add('kael', { x: 890, y: g - 84, face: -1, pose: 'jump' }), nyra = S.add('nyra', Object.assign({ x: 620, face: 1 }, F));
    const aldric = S.add('aldric', Object.assign({ x: 440, face: 1, pose: 'headdown' }, F)), elixa = S.add('elixa', Object.assign({ x: 646, face: -1, z: -0.4 }, F));
    const rook = S.add('rook', { x: 870, y: g - HG.gal, face: -1, pose: 'sit' }), rc = [0, 1, 2, 3, 4, 5].map(i => cloneOf(S, rook, 'rh' + i, 858 + (i % 3) * 14 - 10, { y: g - HG.gal, alpha: 0, face: -1 }));
    const fenn = S.add('fenn', { x: 872, y: g - HG.gal, face: 1 }), frozen = rc.slice(0, 3); frozen.forEach((a, k) => { a.x = 604 + k * 12; a.y = g; a.alpha = 0.72; a.glow = '#9ad8ff'; S.pose(a, 'shock'); });
    S.camSet(850, g - 86, 1.9); S.jumpTo(kael, HG.win, g - HG.winY + 16, 14, 8); fx.spark(900, g - 80, GOLD, 8, 1.5); S.sfx('zap'); yield 13;
    st.winBroken = 1; st.kite = 0; kael.hidden = true; S.sfx('explode'); S.shake(6, 14); fx.spark(HG.win, g - HG.winY, '#e8fbff', 30, 4); fx.ring(HG.win, g - HG.winY, GOLD, 4, 34, 16); S.flash('#fff', 8);
    frozen.forEach(a => poof(S, a)); [fenn, rook].concat(rc.slice(3)).forEach(a => a.hidden = true); yield 40;
    yield* S.close(12);
  });
  // ================================================================== down the cable
  scene('e5_m_fall', function* (S) {
    S.open(MV.P('aurelia'), { fade: 10, col: '#fff' }); S.music('battle');
    const st = { on: 1, off: 0, v: -1, cloud: 0, cx: 330, car: null }; climbSky(S, st);
    const KX = 200, KY = 70, BAR = 26, FY = KY + BAR + 42; const kp = { x: KX, y: KY };
    S.addDraw((c, cx, cy, t) => { if (!st.on) return; kiteDraw(c, kp.x - cx + Math.sin(t * 0.2) * 2, kp.y - cy, t, { bar: BAR }); }, -0.5);
    // the guide wire beside the cable
    S.addDraw((c, cx, cy) => { if (!st.on) return; R(c, '#8a8a96', st.cx - 22 - cx, -10, 1, 290); }, -59);
    const sora = S.add('sora', { x: KX - 10, y: FY, face: 1, pose: 'hoverarm', fly: true }), kael = S.add('kael', { x: KX + 12, y: -40, face: 1, pose: 'fall', fly: true });
    const rook = S.add('rook', { x: KX + 2, y: -40, face: 1, pose: 'fall', fly: true }), fenn = S.add('fenn', { x: KX + 2, y: -60, face: 1, pose: 'fall', fly: true });
    S.camSet(230, 120, 1.3);
    // Sora catches him by the collar; Rook lands on the crossbar; Fenn lands on Rook
    S.tween(kael, { y: FY }, 30, 'in'); yield 30; S.pose(kael, 'hoverarm'); S.sfx('land'); S.shake(3, 8); kp.y += 6; S.tween(kp, { y: KY }, 20, 'out');
    S.tween(rook, { y: KY + BAR }, 26, 'in'); yield 26; S.pose(rook, 'sit'); S.sfx('land'); kp.y += 6; S.tween(kp, { y: KY }, 20, 'out');
    S.tween(fenn, { y: KY + BAR - 22 }, 20, 'in'); yield 20; S.pose(fenn, 'kneel'); S.sfx('land'); S.shake(3, 8);
    S.frame([sora, kael, fenn], { frames: 20, zmax: 1.8, margin: 26 });
    yield* say(S, sora, '太重了！', { shot: false, pose: 'cheer', keep: true, cps: 16, hold: -10 });
    S.pose(sora, 'hoverarm');
    // the kite drops like a stone; she hooks her runner on the guide wire and they go down it like water down a pipe
    S.tween(st, { v: -7 }, 40, 'in'); S.speedLines(true, '#ffffff'); S.camTo(240, 130, 1.2, 40, 'io'); S.sfx('dash'); yield 40;
    S.tween(kp, { x: st.cx - 22 + 12 }, 30, 'io'); S.tween(sora, { x: st.cx - 22 + 2 }, 30, 'io'); S.tween(kael, { x: st.cx - 22 + 24 }, 30, 'io'); S.tween(rook, { x: st.cx - 22 + 14 }, 30, 'io'); S.tween(fenn, { x: st.cx - 22 + 14 }, 30, 'io'); yield 30;
    S.sfx('zap'); fx.spark(st.cx - 22, KY + 10, '#ffffff', 10, 2); S.frame([sora, kael], { frames: 20, zmax: 2.4 });
    yield* say(S, rook, '啊啊啊啊——！', { name: '鲁克', shot: false, cps: 18, hold: -12 });
    S.speedLines(false);
    // Kael looks back once before the cloud closes: three small figures in the broken window
    S.shot(kael, 3.0, 16, 0); kael.face = -1; yield 30;
    const lb = insert(S, (c, t) => { for (let y = 0; y < 1080; y += 12) { const k = y / 1080; c.fillStyle = 'rgb(' + Math.round(240 - 40 * k) + ',' + Math.round(200 - 30 * k) + ',' + Math.round(120 + 40 * k) + ')'; c.fillRect(0, y, OW, 12); }
      c.fillStyle = '#dcdad2'; c.fillRect(480, 120, 960, 840); c.fillStyle = '#c8962a'; c.fillRect(480, 120, 960, 14); const q = grid(c, 10, 960 - 36 * 10, 540 - 36 * 10);
      for (let dy = -34; dy <= 34; dy++) { const dx = Math.floor(Math.sqrt(34 * 34 - dy * dy)); q('#c8962a', 36 - dx - 2, 36 + dy, dx * 2 + 5, 1); q('#2a2a3a', 36 - dx, 36 + dy, dx * 2 + 1, 1); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; q('#bfefff', 36 + Math.round(Math.cos(a) * 32), 36 + Math.round(Math.sin(a) * 32), 2, 3); }
      // the knight, sword point down; the white coat writing on a pad; the girl with the braid, not moving, watching
      q('#14141c', 16, 30, 9, 30); q('#7a7e8a', 17, 31, 7, 28); q('#8a8e9a', 17, 22, 7, 8); q('#ffe08a', 18, 25, 5, 1); q('#8a1a22', 15, 32, 2, 24); q('#d8dce8', 26, 38, 2, 24); q('#c8962a', 25, 36, 4, 2);
      q('#14141c', 32, 32, 9, 28); q('#f4f0ea', 33, 33, 7, 26); q('#e8c8a8', 33, 25, 7, 7); q('#7a3aa8', 33, 24, 7, 2); q('#7a3aa8', 39, 26, 2, 16); q('#ffffff', 34, 40, 4, 5); q('#2a2a3a', 35, 41, 2, 1);
      q('#14141c', 48, 32, 9, 28); q('#e8e8f0', 49, 33, 7, 26); q('#e8c8a8', 49, 25, 7, 7); q('#2a3a7a', 49, 24, 7, 2); q('#2a3a7a', 48, 26, 2, 22); q('#1a1a2a', 50, 28, 1, 1); q('#1a1a2a', 53, 28, 1, 1); q('#bfefff', 57, 34, 2, 22); }, { veil: 'rgba(0,0,0,0)' });
    yield* show(S, lb, 130, 16); yield* hide(S, lb, 16);
    // then the cloud, and the wet, and the cold
    S.tween(st, { cloud: 1 }, 40, 'lin'); S.music('calm'); yield 50; S.frame([sora, kael, fenn], { frames: 0, zmax: 2.2, margin: 30 }); S.tween(st, { cloud: 0.55 }, 20, 'lin'); kael.face = 1;
    yield* say(S, rook, '我们还活着。全都活着。连那几个本来不算的。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, fenn, '险。', { shot: false, pose: 'kneel', keep: true, cps: 6 });
    S.shot(kael, 3.2, 16, 4);
    yield* say(S, kael, '她停手了。', { shot: false, pose: 'hoverarm', keep: true });
    yield* say(S, rook, '谁？', { shot: false, pose: 'sit', keep: true });
    S.shot(kael, 3.6, 16, 4);
    yield* say(S, kael, '辫子姑娘。她都把我按住了。然后，她停了。', { shot: false, pose: 'hoverarm', keep: true, cps: 11, hold: 20 });
    S.tween(st, { cloud: 1 }, 40, 'lin'); yield 50;
    yield* S.close(24, '#eef2f6');
  });

  // ================================================================== Interlude E: the falcon will not land
  scene('e5_n_ark', function* (S) {
    S.open('spire', { fade: 30 }); S.bounds(1150, 1520); S.music('dread'); let g = S.gy(1340); S.tint('#060a24', 0.32, 1); office(S, g);
    S.props([['hanglight', 1250, { top: 170, h: 96, z: -1 }], ['hanglight', 1440, { top: 170, h: 92, z: -1 }], ['crate', 1226, { n: 2, mark: '账', z: -1.5, col: 'steel' }], ['cable', 1180, { w: 320, h: 150, h2: 140, n: 2, z: -4 }]]);
    const F = { y: g, flat: true };
    const dir = S.add('director', Object.assign({ sheet: 'director', x: 1336, face: -1 }, F)), aide = S.add('aide', Object.assign({ sheet: 'guard', x: 1404, face: -1 }, F));
    const isolde = S.add('isolde', Object.assign({ x: 1198, face: 1 }, F)), aldric = S.add('aldric', Object.assign({ x: 1228, face: 1 }, F)), nyra = S.add('nyra', Object.assign({ x: 1258, face: 1 }, F)), elixa = S.add('elixa', Object.assign({ x: 1286, face: 1 }, F));
    aldric.noAim = nyra.noAim = elixa.noAim = isolde.noAim = true;
    const fal = { x: 0, y: 0, on: 'wrist', dir: 1, flat: 0 };
    S.addDraw((c, cx, cy, t) => { let x = fal.x, y = fal.y; if (fal.on === 'wrist') { x = isolde.x + isolde.face * 9; y = isolde.y - 24; fal.x = x; fal.y = y; fal.dir = isolde.face; }
      iceBird(c, Math.round(x - cx), Math.round(y - cy), fal.dir, fal.on === 'fly' ? (t % 16) / 16 : -1, fal.flat, t); }, 1);
    const vial = { on: 0 }; S.addDraw((c, cx, cy, t) => { if (!vial.on) return; const x = elixa.x + elixa.face * 8 - cx, y = g - 26 - cy; R(c, '#2a2a34', x - 1, y - 6, 4, 8); R(c, AMBER, x, y - 4, 2, 5); art.glow(c, x + 1, y - 2, 8, AMBER, 0.6 + 0.2 * Math.sin(t * 0.3)); }, 1.2);
    S.camSet(1320, g - 60, 1.5); S.camTo(1330, g - 58, 1.6, 300, 'lin'); S.place('哈尔西恩方舟', '总监室 · 当夜', 150); yield 40;
    // the falcon goes flat on her wrist: a bird making itself as small and hard as it can
    S.shot(isolde, 3.2, 20, 8); fal.flat = 2; yield 40;
    S.frame([aldric, dir], { frames: 24, zmax: 2.0 }); yield 30;
    S.pose(elixa, 'idle'); S.frame([nyra, dir], { frames: 20, zmax: 2.2 });
    yield* say(S, dir, '三十一。你按住他了。然后呢？', { shot: false });
    S.shot(nyra, 3.2, 16, 6); yield 60;
    yield* say(S, nyra, '他唱错了。', { shot: false, cps: 8 });
    S.shot(dir, 3.2, 10, -6); S.emote(aide, '...', 30);
    yield* say(S, dir, '那我们就给他调音。', { shot: false });
    // he comes round the desk and holds out his arm, crooked at the elbow, the way a falconer does
    yield* S.walk(dir, 1318, 0.6, 'walk'); dir.face = -1; S.pose(dir, 'offer'); S.frame([isolde, dir], { frames: 20, zmax: 2.2 });
    yield* say(S, dir, '伊索德。今晚，她肯来吗？', { shot: false, pose: 'offer', keep: true });
    // she lifts her wrist and lets the bird choose; it circles once over the desk and goes to the far window frame
    S.pose(isolde, 'reach'); fal.flat = 0; yield 20; fal.on = 'fly'; S.sfx('swing'); S.camTo(1340, g - 90, 1.6, 60, 'io');
    S.tween(fal, { x: 1330, y: g - 120 }, 40, 'io'); yield 40; S.tween(fal, { x: 1404, y: g - 70 }, 30, 'io'); yield 16; S.pose(aide, 'stagger'); yield 14; S.pose(aide, 'idle');
    S.tween(fal, { x: 1412, y: g - 110 }, 30, 'io', () => { fal.on = 'perch'; fal.dir = -1; fal.flat = 2; }); yield 50;
    S.shot(dir, 3.2, 10, -6); S.pose(dir, 'idle');
    yield* say(S, dir, '那就不是今晚。', { shot: false });
    S.shot(isolde, 3.2, 10, 6);
    yield* say(S, isolde, '她在换羽。', { shot: false, cps: 9 });
    // ice does not moult; everyone knows it; the aide laughs a moment after it would have been natural
    S.shot(aide, 3.4, 10, -4); yield 30; aide.sheet = RUE(); S.sfx('tele'); yield 4; aide.sheet = 'guard';
    yield* say(S, aide, '哈。', { name: '助手', shot: false, cps: 6, hold: -10 });
    S.frame([aldric, nyra, dir], { frames: 20, zmax: 2.0 });
    yield* say(S, dir, '下去吧。大比之前抓他回来。或者就在大比上。哪样都行。', { shot: false });
    yield* S.close(20);
    // the lab deck: one lamp, three flasks doing nothing, a serum list; column sixty, doubled and doubled again
    S.open('spire', { fade: 20 }); S.bounds(760, 1100); g = S.gy(900); S.tint('#060a24', 0.25, 1); S.music('lore');
    S.props([['hanglight', 905, { top: 150, h: 70, z: -1 }], ['crate', 800, { n: 1, col: 'steel', z: -1.5 }]]);
    S.addDraw((c, cx, cy, t) => { const X = 925 - cx, Y = g - cy; R(c, '#2a2a34', X - 20, Y - 18, 40, 3); R(c, '#8a8a96', X - 19, Y - 17, 38, 1); R(c, '#2a2a34', X - 18, Y - 15, 3, 15); R(c, '#2a2a34', X + 15, Y - 15, 3, 15); R(c, '#f4f0e6', X - 14, Y - 19, 12, 2);
      [['#c8302a', 4], ['#3a7ad8', 9], ['#3aa84a', 14]].forEach(([col, dx]) => { R(c, '#14141c', X + dx - 1, Y - 25, 4, 7); R(c, col, X + dx, Y - 24, 2, 5); }); R(c, AMBER, X - 18, Y - 22, 2, 4); art.glow(c, X - 17, Y - 20, 6, AMBER, 0.5); }, 0.3);
    const elx = S.add('elixa', { x: 948, face: -1, pose: 'think', y: g, flat: true });
    S.shot(elx, 2.6, 0, -16); S.camTo(S.cam.x - 4, S.cam.y, 2.8, 300, 'lin'); yield 50;
    const why = { k: 0 }; const ls = insert(S, (c, t) => { c.fillStyle = '#e8e4d8'; c.fillRect(300, 110, 1440, 860); c.fillStyle = '#b8b2a0'; for (let r = 0; r < 12; r++) c.fillRect(380, 200 + r * 60, 1160, 2); for (let k = 0; k < 7; k++) c.fillRect(560 + k * 140, 130, 2, 820);
      MV.txt(c, '血清', 460, 160, 34, '#2a2a3a', {}); ['31', '44', '52', '57', '58', '59', '60'].forEach((n, k) => MV.txt(c, n, 630 + k * 140, 160, 34, n === '60' ? '#8a1a22' : '#2a2a3a', {}));
      for (let r = 0; r < 11; r++) for (let k = 0; k < 7; k++) { const v = k === 6 ? String(Math.round(2 * Math.pow(2, r / 3))) : String(2 + ((r * 3 + k * 5) % 4)); MV.txt(c, v, 630 + k * 140, 230 + r * 60, 30, k === 6 ? '#8a1a22' : '#4a4a5a', {}); }
      c.strokeStyle = '#8a1a22'; c.lineWidth = 5; c.beginPath(); c.moveTo(1420, 830); c.lineTo(1520, 830); c.stroke();
      if (why.k > 0) MV.txt(c, '为什么', 1640, 520, 44, '#8a1a22', {}); if (why.k > 1) { c.fillStyle = '#8a1a22'; c.fillRect(1570, 516, 140, 6); } if (why.k > 2) MV.txt(c, '为什么', 1640, 600, 44, '#8a1a22', {}); }, { veil: 'rgba(6,4,12,0.9)' });
    S.shot(elx, 3.4, 30, -6);
    yield* say(S, elx, '六十号。核心坑里替引擎烧火的女人。他们要多少，我就加多少。我从来只问：再加一倍，会怎样？', { shot: false, k: 1.08 });
    yield 20; S.tween(ls, { a: 0.62 }, 20, 'lin'); yield 40;
    why.k = 1; S.sfx('blip', 500); yield 50; why.k = 2; S.sfx('swing'); yield 40; why.k = 3; S.sfx('blip', 500); yield 60;
    yield* hide(S, ls, 20); S.shot(elx, 3.6, 0, -6); S.pose(elx, 'headdown'); S.camTo(S.cam.x, S.cam.y, 3.8, 400, 'lin'); yield 60;
    yield* nextCard(S, '三层之约');
    yield* S.close(30);
  });
  // what the played parts use; the jobs inside the scenes are written in js/story/ch05-stage.js
  const none = function* () { yield 10; };
  MV.ep5 = Object.assign(MV.ep5 || {}, { ride: none, flip: none, hum: none, seal: none, wheel: none },
    { roofs, provingHall, hallProps, HG, kiteDraw, liftCar, sealDraw, wolfDraw, R, LN, TRI, DISC, rgba });
})();
