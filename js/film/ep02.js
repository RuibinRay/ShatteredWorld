'use strict';
// Shattered Worlds - The Hollow Crown, episode 2: DEEPLINE, as scenes for story mode (chapter 2). The film's own scene
// scripts; the long ones are cut where a fight or a job is played (js/story/ch02-stage.js, boss-vex.js, boss-vesper.js).
// The words are the film's Chinese; the English is in js/film/ep02-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  const GOLD = '#ffe27a', VIO = '#c08aff', RED = '#ff5a48', BLUE = '#7ab8ff', ORANGE = '#ff8a3a', PINK = '#ffa0c0';
  const P = (x, y) => ({ x, y, scale: 1, pose: 'idle' });
  const R = (c, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function LN(c, col, x0, y0, x1, y1, t) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); t = t || 1; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; c.fillStyle = col; for (let i = 0; i < 2000; i++) { c.fillRect(x0 - (t >> 1), y0 - (t >> 1), t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  const rgba = (hex, a) => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + Math.max(0, a) + ')';
  const soft = (c, x, y, r, hex, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(0.5, rgba(hex, a * 0.45)); gr.addColorStop(1, rgba(hex, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // Deepline is dark: lift the set a little and pool lamp light where people stand
  const lift = (S, a, lamps, gy, col) => S.addDraw((c, cx, cy) => { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(64,84,120,' + a + ')'; c.fillRect(0, 0, 480, 270); (lamps || []).forEach(x => { soft(c, x - cx, gy - 34 - cy, 96, col || '#ffd8a0', 0.22); soft(c, x - cx, gy - 4 - cy, 60, '#fff0d8', 0.1); }); c.globalCompositeOperation = 'source-over'; }, -59);
  // a slow push-in once the line's own camera move has settled (no shot sits still)
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 520, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({}, o || {}); const n = text.length; o.hold = (o.hold || 0) - 8 - Math.round(n * 6); if (o.cps == null) o.cps = 15; if (o.gap == null) o.gap = 4; if (o.push !== 0) push(S, o.k); yield* S.say(who, text, o); };
  const sayG = function* (S, group, who, text, o) { S.frame(group, { frames: (o && o.cf) || 30, zmax: (o && o.zmax) || 2.3, margin: o && o.margin }); yield* say(S, who, text, Object.assign({ shot: false }, o || {})); };
  // a real close-up (waist up): 'close' only frames the whole body at these sprite sizes
  const face = (S, a, dx, z) => { z = z || 4.2; const s = a.scale || 1, low = /^kneel|sit/.test(a.pose) ? 9 : 0; S.camSet(a.x + (dx || 0), a.y - (30 - low) * s, z); };
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };
  const rise = function* (S, a, then) { S.pose(a, 'kneelup'); yield 16; S.pose(a, 'rise', 0); yield 10; S.pose(a, 'rise', 1); yield 10; S.pose(a, then || 'idle'); };
  const slide = function* (a, dx, n) { const x0 = a.x; for (let i = 1; i <= n; i++) { a.x = x0 + dx * (1 - (1 - i / n) * (1 - i / n)); yield 1; } };
  // hits never wash the whole frame
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.42) fx.flashT = fx.flashMax * 0.42; };
  const scene = (id, fn) => MV.scene(id, function* (S) { const f0 = S.flash; S.flash = function (col, frames) { f0.call(this, col, frames); this.flashA = Math.min(this.flashA, 0.34); }; S.impact = function () { }; S.fork(function* () { for (; ;) { capFx(); yield 1; } }); yield* fn(S); });
  const wolfDraw = (c, x, y, s, dir, o) => { if (SW.fennWolf && SW.fennWolf.wolf) SW.fennWolf.wolf(c, x, y, s, dir, o); };

  // ---- things carried in a hand: a jug, a red ledger, a torn page, a tin can, a tin jacket, a flask, a taper
  const jugAt = (c, x, y, full, clear) => { R(c, '#141820', x - 4, y - 10, 8, 10); R(c, '#6f8494', x - 3, y - 9, 6, 8); R(c, '#9fb6c4', x - 3, y - 9, 2, 7); R(c, '#3a4a56', x - 2, y - 12, 4, 2); if (full) R(c, clear ? '#bff2ff' : '#8a8a7a', x - 2, y - 9, 4, 1); };
  const hold = (S, a, st, kind) => S.addDraw((c, cx, cy, t) => {
    if (!st.on || a.hidden) return; const f = a.face, x = Math.round(a.x + f * (st.dx == null ? 8 : st.dx) - cx), y = Math.round(a.y - (st.dy == null ? 11 : st.dy) - cy);
    if (kind === 'jug') jugAt(c, x, y, st.full, st.clear);
    else if (kind === 'book') { R(c, '#1a0a0c', x - 4, y - 7, 8, 7); R(c, '#8a1a22', x - 3, y - 6, 6, 5); R(c, '#e0b050', x - 1, y - 5, 2, 2); }
    else if (kind === 'page') { R(c, '#3a3428', x - 3, y - 6, 6, 6); R(c, '#e8e0c8', x - 2, y - 5, 4, 4); R(c, '#8a7a5a', x - 2, y - 4, 3, 1); R(c, '#8a7a5a', x - 2, y - 2, 4, 1); }
    else if (kind === 'can') { R(c, '#141418', x - 3, y - 6, 6, 6); R(c, '#9aa4ae', x - 2, y - 5, 4, 4); R(c, '#bff2ff', x - 2, y - 5, 4, 1); LN(c, '#5a5a60', x - 3, y - 7, x + 2, y - 7); }
    else if (kind === 'jacket') { R(c, '#1a1a20', x - 5, y - 9, 10, 10); R(c, '#8a94a0', x - 4, y - 8, 8, 8); R(c, '#c0c8d0', x - 4, y - 8, 3, 3); R(c, '#5a626c', x, y - 4, 4, 4); R(c, '#ffe27a', x - 3, y - 7, 1, 1); }
    else if (kind === 'flask') { R(c, '#1a0a10', x - 3, y - 8, 6, 8); R(c, '#c81a2a', x - 2, y - 6, 4, 5); R(c, '#ff6a6a', x - 2, y - 6, 1, 2); R(c, '#8a8a90', x - 1, y - 9, 2, 2); if ((t >> 3) % 3 === 0) R(c, '#ffb0b0', x, y - 4, 1, 1); }
    else if (kind === 'taper') { LN(c, '#c8a04a', x, y, x + f * 6, y - 14, 1); R(c, '#ffd27a', x + f * 6 - 1, y - 16, 2, 2); soft(c, x + f * 6, y - 16, 7, '#ffcf6a', 0.5); }
    else if (kind === 'apple') { R(c, '#2a0a0a', x - 2, y - 3, 4, 4); R(c, '#c8302a', x - 1, y - 2, 3, 3); R(c, '#4a8a3a', x, y - 4, 1, 1); }
  }, st.z == null ? 0.5 : st.z);

  // ---- Ferra's handcart (st.x, st.y = ground; st.full = scrap on it; handles toward -st.face)
  function cart(S, st) {
    S.addDraw((c, cx, cy) => {
      if (!st.on) return; const x = Math.round(st.x - cx), y = Math.round(st.y - cy), f = st.face || 1, spin = Math.round(st.x / 3) % 4;
      LN(c, '#2a1a10', x - f * 12, y - 12, x - f * 24, y - 19, 2); R(c, '#9a6a3a', x - f * 24 - 1, y - 20, 2, 2);
      if (st.full) { const cols = ['#5e3a26', '#4c525e', '#704a2c', '#6a6e7a', '#3a3e4a', '#8a6a4a']; for (let i = 0; i < 9; i++) R(c, cols[i % 6], x - 12 + ((i * 7) % 22), y - 17 - (i % 3) * 2, 4 + (i % 3), 3); R(c, '#c8a060', x + 4, y - 22, 8, 6); R(c, '#e8c070', x + 5, y - 21, 6, 1); }
      R(c, '#1a1410', x - 14, y - 16, 28, 11); R(c, '#6a4a2e', x - 13, y - 15, 26, 9); R(c, '#8a6440', x - 13, y - 15, 26, 1); R(c, '#4a3220', x - 13, y - 11, 26, 1); R(c, '#4a3220', x - 13, y - 8, 26, 1);
      R(c, '#8a8a96', x - 13, y - 15, 1, 9); R(c, '#8a8a96', x + 12, y - 15, 1, 9);
      for (const wx of [x - 8, x + 8]) { R(c, '#0e0c10', wx - 3, y - 6, 7, 6); R(c, '#3a3640', wx - 2, y - 5, 5, 4); R(c, '#8a8690', wx - (spin % 2 ? 1 : 0), y - 4 + (spin > 1 ? 1 : 0), 2, 1); }
    }, st.z == null ? 0.3 : st.z);
    return st;
  }

  // ---- Vex's yard: rafts of scrap that hang in the air, the engine block, the crane with its magnet
  function vexYard(S, g, o) {
    const r = (n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; })(o.seed || 77);
    const COLS = ['#5e3a26', '#4c525e', '#704a2c', '#6a6e7a', '#3a3e4a', '#8a6a4a', '#5a4a34'];
    const pcs = []; for (let i = 0; i < (o.n || 26); i++) { const x = o.x0 + r() * (o.x1 - o.x0), y = g - 50 - r() * 36, k = Math.floor(r() * 3); pcs.push({ x, y, hx: x, hy: y, k, w: k === 0 ? 18 + Math.floor(r() * 16) : k === 1 ? 4 : 10, col: COLS[Math.floor(r() * COLS.length)], ph: r() * 6, spin: 0, a: 1, bob: 1 }); }
    const st = { pcs, mag: 0, crane: o.crane, block: o.block };
    S.addDraw((c, cx, cy, t) => {
      for (const p of pcs) { if (p.a <= 0) continue; const x = Math.round(p.x - cx), y = Math.round(p.y - cy + Math.sin(t * 0.03 + p.ph) * 2 * p.bob);
        if (p.k === 0) { R(c, '#141018', x - 1, y - 1, p.w + 2, 5); R(c, p.col, x, y, p.w, 3); for (let k = 3; k < p.w - 2; k += 6) R(c, '#141018', x + k, y + 1, 2, 1); R(c, '#9a8a7a', x, y, p.w, 1); }
        else if (p.k === 1) { for (let k = 0; k < 4; k++) { R(c, '#141018', x + (k % 2) * 4 - 1, y + (k >> 1) * 3 - 1, 4, 3); R(c, '#8a8e9a', x + (k % 2) * 4, y + (k >> 1) * 3, 2, 1); } }
        else { R(c, '#141018', x - 1, y - 1, 12, 9); R(c, p.col, x, y, 10, 7); R(c, '#0c0a10', x + 2, y + 2, 3, 3); R(c, '#9a8a7a', x, y, 10, 1); } }
    }, o.z == null ? -1.2 : o.z);
    if (o.block) S.addDraw((c, cx, cy) => { const x = Math.round(o.block - cx), y = Math.round(g - cy); R(c, '#0e0c12', x - 17, y - 19, 34, 19); R(c, '#3a3e4a', x - 16, y - 18, 32, 18); R(c, '#5a606e', x - 16, y - 18, 32, 2); for (let k = 0; k < 5; k++) R(c, '#22242c', x - 13 + k * 6, y - 14, 3, 11); R(c, '#8a4a2a', x + 9, y - 9, 5, 4); }, -0.6);
    if (o.crane) { const C = o.crane;   // C: { x (leg), ax (arm end, where the cable hangs), top, my (magnet top) }
      S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), lx = X(C.x), top = Y(C.top), ax = X(C.ax), gy = Y(g);
        R(c, '#0e0c12', lx - 4, top, 9, gy - top); R(c, '#6a4a2e', lx - 3, top, 7, gy - top); for (let y = top + 4; y < gy; y += 8) { LN(c, '#3a2a1a', lx - 3, y, lx + 3, y + 6); LN(c, '#3a2a1a', lx + 3, y, lx - 3, y + 6); } R(c, '#9a6a3a', lx - 3, top, 1, gy - top);
        const a0 = Math.min(lx, ax), a1 = Math.max(lx, ax); R(c, '#0e0c12', a0 - 6, top - 1, a1 - a0 + 12, 8); R(c, '#7a5232', a0 - 5, top, a1 - a0 + 10, 6); for (let x = a0; x < a1; x += 7) LN(c, '#3a2a1a', x, top + 1, x + 5, top + 5); R(c, '#b07a4a', a0 - 5, top, a1 - a0 + 10, 1);
        R(c, '#1a1410', lx - 7, gy - 4, 15, 4);
        const my = Y(C.my); LN(c, '#2a2a30', ax, top + 6, ax, my, 1);
        R(c, '#0a0a0e', ax - 13, my, 26, 8); R(c, '#26262e', ax - 12, my + 1, 24, 6); R(c, '#44444e', ax - 12, my + 1, 24, 1); R(c, '#16161c', ax - 12, my + 5, 24, 2);
        if (st.mag > 0) { c.globalCompositeOperation = 'lighter'; soft(c, ax, my + 4, 30 * st.mag, '#ffb040', 0.5 * st.mag); c.globalCompositeOperation = 'source-over'; const n = 24; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + t * 0.08, px = ax + Math.cos(an) * 14, py = my + 4 + Math.sin(an) * 5; if ((i + (t >> 2)) % 3) R(c, i % 4 ? GOLD : '#ffffff', px, py, 1, 1); } }
      }, -0.9); }
    return st;
  }

  // ---- the Drowned Line: black water in front of the wharf, stilts, rafts; lamp reflections
  function drowned(S, g, x0, x1, o) {
    o = o || {}; const st = { a: o.a || 0.88, top: o.top || g + 6, lamps: o.lamps || [] };
    S.addDraw((c, cx, cy) => { const X0 = Math.round(x0 - cx), X1 = Math.round(x1 - cx), y = Math.round(g - cy); R(c, '#1a120c', X0, y, X1 - X0, 6); R(c, '#5a4030', X0, y, X1 - X0, 1); for (let x = X0 + ((x0 * 3) % 11); x < X1; x += 11) R(c, '#2a1e14', x, y + 1, 1, 5); }, -0.25);
    S.addDraw((c, cx, cy, t) => {
      const X0 = Math.round(x0 - cx), X1 = Math.round(x1 - cx), Y = Math.round(st.top - cy);
      c.globalAlpha = st.a; R(c, '#081420', X0, Y, X1 - X0, 320); c.globalAlpha = 1;
      for (let i = 0; i < (X1 - X0) / 6; i++) { const xx = X0 + ((i * 37 + (t >> 2)) % Math.max(1, X1 - X0)), yy = Y + (i % 5) * 3 + 2; R(c, i % 3 ? '#1e3a52' : '#4a7698', xx, yy, 2 + (i % 4), 1); }
      R(c, '#5a86a8', X0, Y, X1 - X0, 1);
      st.lamps.forEach(lx => { for (let k = 0; k < 6; k++) R(c, '#e8c070', Math.round(lx - cx) - 2 + ((t >> 3) + k) % 3, Y + 3 + k * 4, 4 - (k >> 1), 1); });
    }, 2);
    if (o.stilts !== false) S.addDraw((c, cx, cy, t) => { const Y = Math.round(g - cy);
      for (let x = x0 + 18; x < x1; x += 46) { const X = Math.round(x - cx); R(c, '#0a0806', X - 2, Y + 5, 5, 40); R(c, '#3a2818', X - 1, Y + 5, 3, 40); }
      (o.rafts || []).forEach((rx, i) => { const X = Math.round(rx - cx), yy = Math.round(st.top - cy + 4 + Math.sin(t * 0.04 + i) * 1.5);
        if (i % 2) { R(c, '#0e0c10', X - 13, yy - 4, 26, 6); R(c, '#d8d4cc', X - 12, yy - 3, 24, 4); R(c, '#9a968e', X - 12, yy, 24, 1); }
        else { R(c, '#0e0c10', X - 15, yy - 3, 30, 5); R(c, '#7a3a24', X - 14, yy - 2, 28, 3); R(c, '#a85a34', X - 14, yy - 2, 28, 1); R(c, '#0c0a10', X - 6, yy - 6, 12, 4); } });
    }, 2.05);
    return st;
  }
  // a stretching arm (Bando): st { on, x0, y0, x1, y1 }, a fist at the end
  function arm(S, st) {
    S.addDraw((c, cx, cy) => { if (!st.on) return; const x0 = st.x0 - cx, y0 = st.y0 - cy, x1 = st.x1 - cx, y1 = st.y1 - cy;
      LN(c, '#1a120c', x0, y0, x1, y1, 4); LN(c, '#c8946a', x0, y0, x1, y1, 2); LN(c, '#2e8a7a', x0, y0, x0 + (x1 - x0) * 0.08, y0 + (y1 - y0) * 0.08, 3);
      R(c, '#1a120c', x1 - 3, y1 - 3, 7, 7); R(c, '#d8a47a', x1 - 2, y1 - 2, 5, 5); R(c, '#9a6a4a', x1 - 2, y1 + 1, 5, 1); }, 0.6);
    return st;
  }

  // ---- the furnace: boilers, the grate, and the pit far below (a region of the set painted over, x >= PIT0)
  const PIT0 = 616, AX = 812;
  function boilers(S, g, st) {
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#0c0a0e', X(40), Y(g - 160), 560, 160); c.globalCompositeOperation = 'lighter'; soft(c, X(300), Y(g - 40), 220, '#ff6a2a', 0.12); c.globalCompositeOperation = 'source-over';
      for (const bx of [110, 196, 282, 368]) { const x = X(bx), y = Y(g); R(c, '#08060a', x - 22, y - 118, 44, 118); R(c, '#2a2226', x - 21, y - 117, 42, 116); R(c, '#3e3236', x - 21, y - 117, 8, 116); R(c, '#16121a', x + 13, y - 117, 8, 116);
        for (let k = 0; k < 5; k++) { R(c, '#1a1418', x - 21, y - 104 + k * 22, 42, 3); for (let j = 0; j < 7; j++) R(c, '#6a5a50', x - 19 + j * 6, y - 103 + k * 22, 1, 1); }
        R(c, '#0c0a0e', x - 5, y - 150, 10, 33); R(c, '#3a3036', x - 4, y - 150, 8, 33);
        R(c, '#0a0a0a', x - 6, y - 72, 12, 12); R(c, '#d8d0b8', x - 5, y - 71, 10, 10); const an = Math.sin(t * 0.07 + bx) * 0.8 - 0.6; LN(c, '#a01a10', x, y - 66, x + Math.cos(an) * 4, y - 66 + Math.sin(an) * 4); R(c, '#2a1a10', x - 7, y - 30, 14, 10); R(c, '#ff7a2a', x - 5, y - 27, 10, 4); R(c, '#ffc23a', x - 3, y - 26, 6, 1); }
      R(c, '#0c0a0e', X(40), Y(g - 152), 560, 7); R(c, '#4a3a36', X(40), Y(g - 151), 560, 5); R(c, '#6a5650', X(40), Y(g - 151), 560, 1);
      // the grate in the floor and the red light that comes up through it
      const gx = X(st.gx), gy = Y(g); R(c, '#0a0606', gx - 14, gy - 1, 28, 3); for (let k = 0; k < 6; k++) R(c, '#4a3a34', gx - 13 + k * 5, gy - 1, 2, 2);
      c.globalCompositeOperation = 'lighter'; soft(c, gx, gy - 10, 30, '#ff4a1a', 0.3 + 0.05 * Math.sin(t * 0.09)); c.globalCompositeOperation = 'source-over';
      for (let k = 0; k < 4; k++) { const yy = gy - ((t * 0.4 + k * 13) % 50); R(c, '#ff8a3a', gx - 8 + k * 5 + Math.round(Math.sin(t * 0.05 + k) * 2), yy, 1, 1); }
    }, -1.4);
  }
  function pit(S, g, st) {
    const r = (n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; })(91), cracks = []; for (let i = 0; i < 70; i++) cracks.push([PIT0 + r() * 400, g - 200 + r() * 190, 3 + Math.floor(r() * 7), r() < 0.5 ? 1 : -1]);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#0a0404', X(PIT0), Y(g - 320), 600, 500);
      // the round wall: crusted black, lit from below, cracks that glow
      for (let y = g - 240; y < g; y += 2) { const k = (y - (g - 240)) / 240, inset = Math.round(40 * Math.sqrt(1 - k * 0.9)); R(c, mixC(k), X(PIT0), Y(y), inset + 30, 2); R(c, mixC(k), X(PIT0 + 400 - inset - 30), Y(y), inset + 30, 2); }
      for (const [x, y, l, d] of cracks) LN(c, (t >> 3) % 7 === (x | 0) % 7 ? '#ffb040' : '#c8501a', X(x), Y(y), X(x + d * l), Y(y + l), 1);
      c.globalCompositeOperation = 'lighter'; soft(c, X(AX), Y(g - 20), 160, '#ff5a1a', 0.35); soft(c, X(AX), Y(g - 14), 50, '#ffb040', 0.3 + 0.1 * st.heat); c.globalCompositeOperation = 'source-over';
      if (st.bridge) { R(c, '#060404', X(PIT0), Y(g - 4), AX - 24 - PIT0, 6); R(c, '#2a2220', X(PIT0), Y(g - 4), AX - 24 - PIT0, 1); }
      // the rock
      R(c, '#060404', X(AX - 26), Y(g - 6), 52, 10); R(c, '#1e1614', X(AX - 24), Y(g - 5), 48, 8); R(c, '#3a2a24', X(AX - 22), Y(g - 5), 44, 1);
    }, -2);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), ly = Y(g + 2);
      // the lake: slow orange porridge
      R(c, '#b8400e', X(PIT0), ly, 420, 200); for (let i = 0; i < 60; i++) { const x = X(PIT0) + ((i * 53 + (t * 0.15 | 0)) % 400), y = ly + (i % 6) * 4 + 1; R(c, i % 3 ? '#e8641a' : '#ffa030', x, y, 6 + (i % 5) * 3, 1); }
      R(c, '#ffc23a', X(PIT0), ly, 420, 1); if (st.heave > 0) { for (let i = 0; i < 10; i++) R(c, '#fff0a0', X(AX - 90 + i * 18), ly - 1 - Math.round(st.heave * 3 * Math.sin(t * 0.3 + i)), 8, 2); }
    }, 0.8);
    // the chains: from the dark above down to her wrists, ankles and waist
    S.addDraw((c, cx, cy, t) => { if (!st.ash || st.ash.hidden) return; const a = st.ash, X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      const ends = [[-6, -20 - st.lift], [6, -20], [-3, -6], [4, -6], [0, -14]], tops = [[-40, -190], [36, -190], [-60, -190], [56, -190], [0, -200]];
      ends.forEach((e, i) => { const x0 = a.x + tops[i][0], y0 = g + tops[i][1], x1 = a.x + e[0], y1 = a.y + e[1], n = 40; for (let k = 0; k < n; k++) { const u = k / n, sag = Math.sin(u * Math.PI) * 6; R(c, k % 2 ? '#3a2e2a' : '#5a4038', X(x0 + (x1 - x0) * u), Y(y0 + (y1 - y0) * u + sag), 2, 2); if (k % 5 === 0) R(c, '#ff8a3a', X(x0 + (x1 - x0) * u), Y(y0 + (y1 - y0) * u + sag), 1, 1); } });
      if (st.palm > 0) { c.globalCompositeOperation = 'lighter'; soft(c, X(a.x - 14), Y(g - 6), 10, '#ffb040', 0.6 * st.palm); c.globalCompositeOperation = 'source-over'; R(c, '#2a1612', X(a.x - 18), Y(g - 7), 7, 2); R(c, '#ff9a3a', X(a.x - 17), Y(g - 7), 5, 1); }
      if (st.can != null) { const x = X(a.x - 10), y = Y(st.can); LN(c, '#5a4a44', x, Y(g - 200), x, y - 6, 1); R(c, '#141418', x - 3, y - 6, 6, 6); R(c, '#9aa4ae', x - 2, y - 5, 4, 4); R(c, '#bff2ff', x - 2, y - 5, 4, 1); }
    }, 0.4);
    // looking down through the grate: iron bars round the frame
    S.overs.push(c => { if (!st.pov) return; c.globalAlpha = st.pov; c.fillStyle = '#070404'; c.fillRect(0, 0, 1920, 150); c.fillRect(0, 930, 1920, 150); c.fillRect(0, 0, 170, 1080); c.fillRect(1750, 0, 170, 1080); c.fillRect(640, 0, 64, 1080); c.fillRect(1230, 0, 64, 1080);
      c.fillStyle = '#5a2a1a'; c.fillRect(170, 150, 1580, 8); c.fillRect(170, 922, 1580, 8); c.fillRect(704, 0, 6, 1080); c.fillRect(1294, 0, 6, 1080); c.fillRect(1744, 150, 6, 780); c.fillRect(170, 150, 6, 780); c.globalAlpha = 1; });
    return st;
  }
  const mixC = k => { const a = [10, 6, 6], b = [58, 30, 22], f = Math.min(1, k * 1.1); return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')'; };

  // ---- the Lantern Market: an old train whose cars are stalls, a row of lamps (st.on[i]), the dark between them
  function lanterns(S, g, xs, st) {
    st.on = xs.map(() => 1); st.dark = 0;
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      for (let k = 0; k < 3; k++) { const x0 = X(236 + k * 168), y0 = Y(g - 62); R(c, '#08100c', x0, y0, 160, 62); R(c, '#1e3a2c', x0 + 1, y0 + 1, 158, 60); R(c, '#2e5440', x0 + 1, y0 + 1, 158, 2); R(c, '#14261c', x0 + 1, y0 + 44, 158, 17);
        for (let w = 0; w < 6; w++) { const lit = st.on[Math.min(st.on.length - 1, Math.floor((k * 168 + w * 26) / 34))]; R(c, '#0a0c0e', x0 + 8 + w * 25, y0 + 12, 16, 16); R(c, lit ? '#e8b85a' : '#1a2228', x0 + 9 + w * 25, y0 + 13, 14, 14); if (lit) R(c, '#fff0c0', x0 + 9 + w * 25, y0 + 13, 14, 2); }
        R(c, '#0a0c0e', x0 + 20, y0 + 58, 10, 5); R(c, '#0a0c0e', x0 + 130, y0 + 58, 10, 5); }
    }, -3);
    S.addDraw((c, cx, cy) => { if (st.dark <= 0) return; R(c, rgba('#02030a', 0.62 * st.dark), 0, 0, 480, 270); }, 4);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      xs.forEach((x, i) => { const lx = X(x), ly = Y(g - 52); LN(c, '#1a1410', lx, ly - 10, lx, ly - 4, 1); R(c, '#1a0e08', lx - 3, ly - 4, 7, 9); const on = st.on[i];
        R(c, on ? '#ffb040' : '#3a2a20', lx - 2, ly - 3, 5, 7); if (on) { R(c, '#fff0b0', lx - 1, ly - 1, 3, 3); c.globalCompositeOperation = 'lighter'; soft(c, lx, ly, 26 + Math.sin(t * 0.1 + i) * 1.5, '#ffb050', 0.4); soft(c, lx, Y(g) - 6, 40, '#ffc070', 0.08); c.globalCompositeOperation = 'source-over'; } });
    }, 4.5);
    return st;
  }

  // the Crusher Yard on the sixth day, with the tunnel mouth and Ferra's cart (also a place to play in: js/story/ch02-stage.js)
  function rules(S, g) {
    lift(S, 0.08, [520, 740], g);
    S.props([['cable', 330, { w: 520, h: 118, h2: 104, n: 2, sway: 1, z: -5 }], ['scrap', 340, { w: 60, h: 30, z: -2 }], ['car', 420, { col: 'rust', z: -2.2 }], ['scrap', 470, { w: 44, h: 22, z: -2, v: 3 }],
      ['sign', 650, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 58, z: -3 }], ['hanglight', 704, { top: 150, h: 84, z: -3 }], ['crate', 690, { n: 2, z: -1 }], ['barrel', 712, { col: 'rust', fire: true, z: -1 }],
      ['vent', 610, { w: 16, z: -2 }], ['puddle', 560, { w: 34 }], ['scrap', 900, { w: 50, h: 26, z: -2, v: 5 }], ['rubble', 380, { w: 22, z: 1 }], ['crate', 770, { n: 1, z: 1, mark: 'X' }]]);
    // the tunnel mouth to the next cave
    S.addDraw((c, cx, cy) => { const x = Math.round(852 - cx), y = Math.round(g - cy); R(c, '#2a1e18', x - 30, y - 62, 60, 62); R(c, '#4a3628', x - 30, y - 62, 60, 2); for (let k = 0; k < 6; k++) R(c, '#3a2a20', x - 30 + k * 11, y - 60, 1, 60); for (let dy = 0; dy < 52; dy++) { const w = dy < 14 ? Math.round(Math.sqrt(1 - Math.pow((14 - dy) / 14, 2)) * 20) : 20; R(c, '#050407', x - w, y - 52 + dy, w * 2, 1); } }, -1.6);
    const ct = cart(S, { x: 566, y: g, on: 1, full: 1, face: 1 });
    return { ct };
  }
  // ================================================================== the Crusher Yard: four rules
  scene('e2_a_rules', function* (S) {
    S.open('yard', { fade: 30 }); S.bounds(300, 920); S.music('home'); const g = S.gy(600), F = { y: g, flat: true };
    const { ct } = rules(S, g);
    const kael = S.add('kael', Object.assign({ x: 520, face: 1 }, F)), ferra = S.add('ferra', Object.assign({ x: 612, face: -1 }, F));
    const rook = S.add('rook', { x: 566, y: g - 10, flat: true, pose: 'sit', face: 1, z: 0.2 }), fenn = S.add('fenn', Object.assign({ x: 826, face: -1, z: -0.5 }, F));
    S.addDraw((c, cx, cy, t) => wolfDraw(c, Math.round(846 - cx), Math.round(g - cy), 16, -1, { sit: 1, t }), -0.4);
    S.camSet(640, g - 74, 1.25); S.camTo(570, g - 40, 1.9, 150, 'io'); S.place('粉碎场', '第六天早上', 130); yield 60;
    S.pose(ferra, 'reach'); S.sfx('swing'); yield 16; S.pose(ferra, 'idle');
    S.frame([kael, ferra], { frames: 30, zmax: 2.6 });
    yield* say(S, ferra, '废铁拿去换。隧道给我记熟。扛不动的，别往回带。', { to: kael, shot: false });
    yield* say(S, ferra, '还有——别进维克斯的废料场。', { pose: 'point', shot: 'close', dx: -8 });
    yield* say(S, kael, '维克斯是谁？', { to: ferra, cps: 15 });
    yield* say(S, ferra, '没谁。', { pose: 'cross', shot: false, cps: 15 });
    yield* say(S, kael, '没谁是谁？', { to: ferra, cps: 15, pose: 'talk2' });
    S.frame([kael, ferra, rook], { frames: 24, zmax: 2.4 });
    yield* say(S, ferra, '隧道对面的。总觉得铁该自己跑到他手里。', { shot: false });
    // she shoves the cart at him; Rook waves from the top of it
    S.pose(ferra, 'a1', 1); S.sfx('swing'); S.tween(ct, { x: 552 }, 14, 'out'); S.tween(rook, { x: 552 }, 14, 'out'); S.pose(kael, 'stagger'); yield 16; S.pose(ferra, 'idle'); S.pose(kael, 'idle');
    S.emote(rook, '!', 40); S.pose(rook, 'cheer'); S.fork(function* () { yield 40; S.pose(rook, 'sit'); });
    S.frame([kael, ferra, rook], { frames: 40, zmax: 2.4 });
    yield* say(S, ferra, '鲁克认路，芬恩认黑。你什么都不认——就这么保持，就能回家。', { shot: false });
    // she walks off; he calls after her
    S.go(ferra, 330, 0.8, 'walk'); yield 50;
    S.frame([kael, ferra], { frames: 30, zmax: 2.2 });
    yield* say(S, kael, '第四条呢？', { shot: false, pose: 'point', to: ferra });
    S.kill(S.go(ferra, ferra.x, 1)); yield 6; ferra.face = -1; S.pose(ferra, 'idle'); S.shot(ferra, 'close', 0, -6);
    yield* say(S, ferra, '回家。', { shot: false, still: true, hold: 16 });
    S.go(ferra, 300, 0.8, 'walk');
    S.shot(kael, 'mid', 0, 20); S.pose(kael, 'idle'); kael.face = 1; yield 40;
    yield* S.close(18);
  });
  // (played: the cart, pushed to the tunnel)
  scene('e2_a2_title', function* (S) {
    S.open('yard', { fade: 1 }); S.bounds(300, 920); S.fadeA = 1; yield 4;
    // the title card: bright and held, like episodes 1 and 3 (the engine's own card is dim)
    yield* S.card([{ text: '碎裂世界 · 空洞王冠', size: 40, col: '#d8c8ff', ls: 14, y: 340 }, { text: '第二集', size: 56, col: '#ffe27a', ls: 18, y: 440 }, { text: '深 线', size: 160, col: '#ffffff', ls: 30, y: 590 }, { text: 'EPISODE 2 · DEEPLINE', size: 30, col: '#bfe4ff', ls: 8, y: 730, zhOnly: true }], 270, { dim: 1, fin: 50, fout: 30 });
  });

  // ================================================================== Vex's yard: the first bout
  const VXC = { x: 1806, ax: 1716, top: 0, my: 0 };
  const VB = 1604;
  function vexMorning(S, g) {
    VXC.top = g - 132; VXC.my = g - 76;
    lift(S, 0.08, [1440, 1640], g, '#ffc890');
    S.props([['cable', 1260, { w: 600, h: 126, h2: 112, n: 2, sway: 1, z: -5 }], ['scrap', 1420, { w: 54, h: 26, z: -2, v: 7 }], ['scrap', 1690, { w: 60, h: 30, z: -2.2, v: 9 }],
      ['hanglight', 1560, { top: 150, h: 90, z: -3 }], ['crate', 1662, { n: 2, z: -1, col: 'rust' }], ['rubble', 1530, { w: 24, z: 1 }], ['vent', 1748, { w: 14, z: -2 }]]);
    // the arch of horseshoes: VEX'S YARD, and under it, smaller: FERRA'S RUBBISH NOT ACCEPTED
    S.addDraw((c, cx, cy) => { const x = Math.round(1330 - cx), y = Math.round(g - cy); R(c, '#100c0a', x - 4, y - 96, 9, 96); R(c, '#5a3a24', x - 3, y - 96, 7, 96); R(c, '#100c0a', x - 26, y - 104, 70, 12); R(c, '#6a4a2e', x - 25, y - 103, 68, 10); for (let k = 0; k < 9; k++) { R(c, '#b0b4bc', x - 22 + k * 7, y - 101, 5, 1); R(c, '#b0b4bc', x - 22 + k * 7, y - 101, 1, 4); R(c, '#b0b4bc', x - 18 + k * 7, y - 101, 1, 4); }
      R(c, '#24201c', x - 8, y - 62, 36, 40); R(c, '#3a342c', x - 7, y - 61, 34, 38); for (let k = 0; k < 6; k++) R(c, '#2a2620', x - 7 + k * 6, y - 61, 1, 38); }, -0.7);
    S.props([['sign', 1338, { text: '维克斯废料场', vert: false, fs: 12, col: '#2a1e14', tc: '#ffb07a', h: 90, post: false, z: -0.6 }], ['sign', 1338, { text: '费拉的垃圾不收', vert: false, fs: 10, col: '#1e1814', tc: '#d8d0c0', h: 70, post: false, z: -0.6 }]]);
    const vy = vexYard(S, g, { x0: 1380, x1: 1840, block: VB, crane: VXC });
    return { vy };
  }
  scene('e2_b1_bet', function* (S) {
    S.open('yard'); S.bounds(1250, 1880); S.music('tension'); const g = S.gy(1600), F = { y: g, flat: true }; S.tint('#140a06', 0.16, 1);
    const { vy } = vexMorning(S, g);
    const kael = S.add('kael', Object.assign({ x: 1270, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 1240, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 1214, face: 1 }, F));
    const vex = S.add('vex', { x: VB, y: g - 19, flat: true, pose: 'sit', face: -1 }), ap = hold(S, vex, { on: 1, dx: 6, dy: 22, z: 0.6 }, 'apple');
    const ct = cart(S, { x: 1296, y: g, on: 1, full: 1, face: 1 }); const pushCart = S.fork(function* () { for (; ;) { ct.x = kael.x + 26; yield 1; } });
    S.camSet(1560, g - 70, 1.3); S.camTo(1500, g - 56, 1.5, 200, 'lin'); S.place('维克斯废料场', '隧道对面的山洞', 140);
    S.go(rook, 1330, 0.9, 'walk'); S.go(fenn, 1300, 0.9, 'walk'); yield* S.walk(kael, 1366, 0.9, 'walk'); S.kill(pushCart);
    S.frame([kael, rook, fenn], { frames: 30, zmax: 2.6 });
    yield* say(S, rook, '第一条规矩。你正在破。我们是以朋友身份提醒你。', { shot: false, pose: 'point', cps: 15 });
    yield* say(S, kael, '我就看看。', { to: rook, cps: 15 });
    yield* say(S, rook, '你在往里走。', { to: kael, cps: 15 });
    yield* say(S, kael, '我往里走着看。', { cps: 15, shot: false });
    S.go(kael, 1490, 0.9, 'walk'); S.go(rook, 1440, 0.9, 'walk'); S.go(fenn, 1404, 0.8, 'walk'); S.shot(vex, 2.6, 60, -10); yield 40;
    yield* say(S, vex, '铁皮外套？哈。她一直觉得自己挺幽默。', { shot: false });
    yield* arrive(kael); kael.face = 1; S.frame([kael, vex], { frames: 24, zmax: 2.6 });
    yield* say(S, vex, '上一个她捡来的，后来发现她错了，走了。', { shot: false });
    yield* say(S, kael, '错在哪？', { shot: 'close', dx: 10 });
    face(S, vex, -4, 3.6);
    yield* say(S, vex, '铁。', { pose: 'sit', shot: false, cps: 8, push: 0 });
    // she hops off the block to show him: a tin plate pushed off her palm, then called back to it
    S.jumpTo(vex, VB - 34, g, 12, 18, 'idle'); yield 20; vex.face = -1; fx.dust(vex.x, g, 2, -1); S.sfx('land');
    const tp = { on: 0, x: 0, y: g - 24, col: BLUE }; S.addDraw((c, cx, cy) => { if (!tp.on) return; const x = Math.round(tp.x - cx), y = Math.round(tp.y - cy); c.globalCompositeOperation = 'lighter'; soft(c, x, y, 9, tp.col, 0.55); c.globalCompositeOperation = 'source-over'; R(c, '#141018', x - 5, y - 2, 11, 5); R(c, '#9aa4ae', x - 4, y - 1, 9, 3); R(c, '#e0e8f0', x - 4, y - 1, 9, 1); }, 1.2);
    S.frame([P(vex.x - 78, g), vex], { frames: 16, zmax: 2.9 }); S.pose(vex, 'cast'); tp.on = 1; tp.x = vex.x - 10; tp.col = BLUE; fx.ring(vex.x - 10, g - 24, BLUE, 2, 18, 12); S.sfx('tele'); S.tween(tp, { x: vex.x - 70, y: g - 30 }, 22, 'out');
    yield* say(S, vex, '她以为推和拉是两回事。', { pose: 'cast', keep: true, shot: false });
    S.pose(vex, 'a1', 1); tp.col = RED; fx.ring(vex.x - 10, g - 24, RED, 2, 18, 12); S.sfx('swing'); S.tween(tp, { x: vex.x - 10, y: g - 24 }, 16, 'in', () => { tp.on = 0; fx.spark(vex.x - 10, g - 24, '#ffffff', 6, 1.4); S.sfx('block'); }); yield 18;
    S.pose(vex, 'idle'); face(S, vex, -6, 3.8);
    yield* say(S, vex, '其实是一回事，方向不同。', { shot: false });
    yield* say(S, kael, '所以你就躲在山洞里……啃苹果。', { pose: 'cross', to: vex });
    // he stops chewing; the core goes over his shoulder and a girder dips to catch it
    S.shot(vex, 'close', 0, -6); yield 24; ap.on = 0; S.pose(vex, 'a1', 1); S.sfx('swing'); const core = vy.pcs.reduce((b, p) => (p.k === 0 && Math.abs(p.x - 1650) < Math.abs(b.x - 1650) ? p : b), vy.pcs[0]); S.tween(core, { y: core.y + 8 }, 14, 'io', () => S.tween(core, { y: core.y - 8, x: core.x + 30 }, 40, 'io')); yield 30;
    S.pose(vex, 'idle');
    S.frame([kael, vex], { frames: 20, zmax: 2.4 });
    yield* say(S, vex, '赌一把，车押上。你把我打离地面，我送你两车。你趴下，车归我。', { shot: false, pose: 'point', after: 'guard' });
    yield* say(S, kael, '成交。', { shot: 'close', pose: 'guard', keep: true, cps: 15 });
    S.music('battle');
    yield* say(S, rook, '凯尔——', { shot: false, cps: 16, hold: -40, push: 0 });
    yield* S.close(14);
  });
  // (played: the first bout, js/story/boss-vex.js; the spark dart and the red fist are in it)
  scene('e2_b2_minus', function* (S) {
    S.open('yard'); S.bounds(1250, 1880); S.music('battle'); const g = S.gy(1600), F = { y: g, flat: true }; S.tint('#140a06', 0.16, 1);
    const { vy } = vexMorning(S, g);
    const kael = S.add('kael', Object.assign({ x: 1490, face: 1, pose: 'guard' }, F)), rook = S.add('rook', Object.assign({ x: 1440, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 1404, face: 1 }, F));
    const vex = S.add('vex', { x: VB - 34, y: g, flat: true, face: -1 });
    const ct = cart(S, { x: 1392, y: g, on: 1, full: 1, face: 1 });
    // 2. the minus: every tin plate on him pulled at once, straight into the red fist
    S.shot(vex, 2.4, 0, -20); S.pose(vex, 'cast'); fx.ring(vex.x - 10, g - 22, BLUE, 2, 22, 16); S.sfx('tele');
    yield* say(S, vex, '这是负极。', { pose: 'cast', shot: false, cps: 15, hold: -20 });
    S.frame([kael, vex], { frames: 8, zmax: 2.4 }); S.pose(kael, 'hurt'); kael.face = 1;
    const drag = S.fork(function* () { for (let i = 0; ; i++) { if (i % 3 === 0) { fx.dust(kael.x - 4, g, 2, -1); fx.spark(kael.x, g - 26, BLUE, 2, 1.2); } yield 1; } });
    yield* slide(kael, vex.x - 24 - kael.x, 18); S.kill(drag);
    S.pose(vex, 'a4', 1); S.sfx('heavy'); fx.spark(kael.x + 8, g - 22, '#ffffff', 14, 3.5); fx.ring(kael.x + 8, g - 22, '#ffffff', 2, 20, 10); S.hit(kael, { col: RED, heavy: true, shake: 8, stop: 12 }); S.knock(kael, -96, 34, 36, 'fallen'); yield 40; S.pose(vex, 'idle');
    S.cut([kael, vex], { zmax: 2 }); yield 20;
    yield* say(S, vex, '异性相吸。明天才疼。', { shot: false, pose: 'point', after: 'idle' });
    // 3. he gets up and charges; Vex steps aside and opens the blue hand (his ultimate): a full circle, then the wall
    S.shot(kael, 'close', 0, 0); yield* rise(S, kael, 'charge'); S.aura(kael, GOLD, 50); fx.spark(kael.x, g - 24, GOLD, 10, 2.5); S.sfx('charge'); yield 30;
    S.frame([kael, vex], { frames: 10, zmax: 2.2 }); S.pose(kael, 'dash'); S.sfx('dash');
    const run0 = kael.x; for (let i = 1; i <= 14; i++) { kael.x = run0 + (vex.x - 20 - run0) * i / 14; if (i % 2 === 0) fx.ghost(SW.mvSheet(kael.sheet, 'dash') || kael.sheet, 'dash', 0, kael.x, kael.y, false); yield 1; }
    S.cutin('vex', 60, { art: 'ult_vex', side: 'r', col: BLUE }); S.speed = 0.4; S.speedLines(true, BLUE); S.pose(vex, 'special'); vex.x += 18; S.sfx('awaken'); fx.ring(vex.x - 6, g - 22, BLUE, 3, 30, 18);
    { const cx0 = vex.x, cy0 = g - 26; S.cut([P(cx0 - 60, g), P(cx0 + 40, g)], { zmax: 2.2 }); S.pose(kael, 'fall'); for (let i = 0; i <= 40; i++) { const an = Math.PI + i / 40 * Math.PI * 2; kael.x = cx0 + Math.cos(an) * 26; kael.y = cy0 + 20 + Math.sin(an) * 14; kael.face = Math.sin(an) > 0 ? 1 : -1; if (i % 3 === 0) fx.spark(kael.x, kael.y - 18, BLUE, 2, 1); yield 1; } }
    S.speed = 1; S.speedLines(false); S.sfx('swing');
    S.knock(kael, 1352 - kael.x, 24, 30, 'prone'); S.frame([P(1340, g), vex], { frames: 24, zmax: 1.7 }); yield 28; S.cut([P(1320, g), P(1368, g)], { zmax: 3 }); S.shake(7, 14); S.sfx('heavy'); fx.ring(1356, g - 20, '#ffffff', 3, 34, 14); fx.spark(1356, g - 20, BLUE, 14, 3); fx.debris(1356, g - 12, '#6a6e7a', 6); for (let i = 0; i < 4; i++) fx.dust(1356, g - i * 6, 2, 1); yield 40; S.frame([P(1340, g), vex], { frames: 20, zmax: 1.9 });
    S.pose(vex, 'idle'); yield* S.walk(vex, VB - 40, 1.2, 'walk'); vex.face = -1; S.pose(vex, 'idle');
    yield* say(S, vex, '穿铁皮衣，就别冲磁铁。', { shot: 'mid', cps: 14, pose: 'point', after: 'idle' });
    // the cart goes off with him, squeaking
    S.music('calm'); S.go(vex, ct.x - 26, 1.0, 'walk'); S.frame([kael, P(ct.x + 20, g)], { frames: 60, zmax: 1.8 }); yield* arrive(vex); vex.face = 1;
    S.fork(function* () { for (; ;) { ct.x = vex.x + 26; yield 1; } }); S.go(vex, 1860, 0.9, 'walk'); S.fork(function* () { for (let i = 0; i < 6; i++) { S.sfx('blip', 1400 + i * 30); yield 22; } }); yield 40;
    // the two faces above him
    S.go(rook, kael.x + 30, 1.6, 'run', 'kneel'); S.go(fenn, kael.x + 58, 1.4, 'walk', 'idle'); yield 30;
    S.shot(kael, 2.6, 30, 22); yield 20;
    yield* say(S, rook, '我们本来会帮忙的。我们忙着看。', { shot: false, pose: 'kneel', keep: true });
    S.frame([kael, fenn], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '你……就看着我输。', { shot: false, pose: 'prone', keep: true });
    yield* say(S, fenn, '嗯。', { shot: false, cps: 10, hold: 10 });
    yield* say(S, kael, '你不是该当我大哥吗？', { shot: false, pose: 'prone', keep: true });
    S.shot(fenn, 'close', 0, -6); S.pose(fenn, 'offer');
    yield* say(S, fenn, '我不是你哥。', { shot: false, pose: 'offer', keep: true });
    S.frame([kael, fenn], { frames: 20, zmax: 2.4 }); yield 10; S.pose(kael, 'kneeldown'); yield 14; yield* rise(S, kael); S.pose(fenn, 'idle'); S.pose(rook, 'idle'); yield 16;
    yield* S.close(22);
  });

  // ================================================================== the Drowned Line: a box, two partners
  const CRX = 760;
  function docks(S, g) {
    lift(S, 0.1, [460, 700, 900], g, '#ffd8a0');
    const wat = drowned(S, g, 280, 1080, { lamps: [460, 700, 900], rafts: [400, 560, 860, 1010] });
    S.props([['lights', 320, { w: 720, h: 96, h2: 90, sag: 18, z: -2.5 }], ['crate', 520, { n: 2, z: -1, col: 'teal' }], ['barrel', 548, { col: 'blue', z: -1 }], ['sign', 610, { text: '四号码头', col: '#1e2a3a', tc: '#7ff0ff', neon: true, h: 70, z: -2 }],
      ['hanglight', 700, { top: 150, h: 80, z: -1.5 }], ['crate', 940, { n: 3, z: -1, v: 4 }], ['barrel', 966, { col: 'rust', z: -1 }], ['lantern', 460, { col: 'gold', h: 44, z: -1.2 }], ['lantern', 900, { col: 'gold', h: 44, z: -1.2 }], ['cable', 420, { w: 600, h: 120, h2: 110, n: 1, z: -3 }]]);
    // the coffin-sized crate (its lid can come off)
    const box = { lid: 0, open: 0 };
    S.addDraw((c, cx, cy) => { const x = Math.round(CRX - cx), y = Math.round(g - cy); R(c, '#100c08', x - 18, y - 13, 36, 13); R(c, '#7a5a34', x - 17, y - 12, 34, 11); R(c, '#9a7448', x - 17, y - 12, 34, 1); R(c, '#4a3420', x - 17, y - 7, 34, 1);
      if (box.open) { R(c, '#c8a860', x - 15, y - 12, 30, 3); R(c, '#e8c070', x - 12, y - 14, 24, 3); R(c, '#b8902a', x - 12, y - 14, 24, 1); }
      const lx = x - 17 + box.lid * 40, ly = y - 15 - Math.sin(Math.min(1, box.lid) * Math.PI) * 18; R(c, '#100c08', lx, ly, 34, 4); R(c, '#8a6a40', lx + 1, ly + 1, 32, 2); }, -0.2);
    return { box, wat };
  }
  scene('e2_c1_docks', function* (S) {
    S.open('slums'); S.bounds(300, 1060); S.music('home'); const g = S.gy(700), F = { y: g, flat: true };
    const { box } = docks(S, g);
    const kael = S.add('kael', Object.assign({ x: 330, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 300, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 360, face: 1 }, F));
    const bando = S.add('bando', Object.assign({ x: 716, face: 1 }, F)), mako = S.add('mako', Object.assign({ x: 836, face: -1 }, F));
    const ba = arm(S, { on: 0 });
    // the walk down: banter
    S.camSet(560, g - 70, 1.3); S.camTo(600, g - 50, 1.6, 240, 'lin'); S.place('溺线 · 四号码头', '半条旧地铁，泡在水里', 130);
    S.go(fenn, 560, 0.85, 'walk'); S.go(kael, 520, 0.85, 'walk'); S.go(rook, 486, 0.85, 'walk'); yield 70;
    S.frame([rook, kael, fenn], { frames: 40, zmax: 2.2 });
    yield* say(S, rook, '她会宰了我们的。', { shot: false, cps: 15 });
    yield* say(S, kael, '车不拿回来，就不回去。', { shot: false });
    yield* say(S, rook, '从维克斯手里拿？他刚把你扔墙上。', { shot: false, cps: 15 });
    yield* arrive(kael); kael.face = -1; S.frame([rook, kael], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '我学到了：别穿铁皮，别往前冲。', { shot: false, pose: 'talk2' });
    yield* say(S, rook, '你就会这两样。', { shot: false, cps: 15 });
    S.shot(fenn, 2.4, 0, -10); fenn.face = 1; S.fork(function* () { for (let i = 0; i < 3; i++) { fenn.y = g - 1; yield 5; fenn.y = g; yield 7; } }); S.emote(fenn, '...', 40); yield 36;
    // two partners and a box
    kael.face = 1; S.frame([bando, mako], { frames: 30, zmax: 2.6 }); yield 20;
    yield* say(S, mako, '是我的！', { shot: false, cps: 16, pose: 'point' });
    yield* say(S, bando, '我先摸到的！', { shot: false, cps: 16, pose: 'point' });
    yield* say(S, mako, '你隔四十尺用胳膊摸的！不算！', { shot: 'close', cps: 16 });
    yield* say(S, bando, '那也是我的胳膊！', { shot: 'close', cps: 16 });
    // the long punch: bong
    S.cut([bando, mako], { zmax: 2.6 }); S.pose(bando, 'a1', 1); ba.on = 1; ba.x0 = bando.x + 6; ba.y0 = g - 24; ba.x1 = ba.x0; ba.y1 = g - 24; S.tween(ba, { x1: mako.x - 6, y1: g - 32 }, 8, 'out'); S.sfx('swing'); yield 8;
    S.sfx('perfect'); fx.ring(mako.x - 6, g - 32, '#ffffff', 2, 14, 10); fx.spark(mako.x - 6, g - 32, '#d8f0ff', 8, 2); S.shake(3, 8); mako.tremble = 1; S.emote(mako, 'anger', 40); yield 12; mako.tremble = 0;
    S.tween(ba, { x1: ba.x0, y1: g - 24 }, 8, 'in', () => { ba.on = 0; }); yield 12; S.pose(bando, 'idle');
    // the cannon: off the wharf into the water, and out again on his own arm
    S.pose(mako, 'a4', 0); S.sfx('charge'); yield 10; S.pose(mako, 'a4', 1); S.sfx('explode'); S.blast(bando.x + 4, g - 22, ORANGE, 34, false); S.hit(bando, { col: ORANGE, shake: 5, stop: 6 });
    bando.z = 1.9; S.jumpTo(bando, bando.x - 30, g + 26, 22, 26, 'hurt'); yield 26; S.sfx('land'); for (let i = 0; i < 8; i++) fx.spark(bando.x + (i - 4) * 2, g + 6, '#9fd0ff', 2, 2); yield 24; S.pose(mako, 'idle');
    S.cut([bando, P(bando.x + 40, g - 60)], { zmax: 2.2 }); S.pose(bando, 'reach'); ba.on = 1; ba.x0 = bando.x + 4; ba.y0 = bando.y - 30; ba.x1 = ba.x0; ba.y1 = ba.y0; S.tween(ba, { x1: bando.x + 30, y1: g - 104 }, 12, 'out'); S.sfx('swing'); yield 16; S.sfx('land');
    S.fork(function* () { for (let i = 0; i < 24; i++) { ba.x0 = bando.x + 4; ba.y0 = bando.y - 30; yield 1; } ba.on = 0; }); S.jumpTo(bando, 716, g, 30, 24, 'idle'); yield 26; bando.z = 0; fx.spark(bando.x, g - 4, '#9fd0ff', 6, 1.5);
    S.frame([kael, rook], { frames: 20, zmax: 2.6 });
    yield* say(S, rook, '班多和马科。天天打，又能为对方去死。千万别站中间。', { shot: false, cps: 16 });
    yield* S.close(16);
  });
  // (played: into the middle, js/story/ch02-stage.js)
  scene('e2_c2_middle', function* (S) {
    S.open('slums'); S.bounds(300, 1060); S.music('home'); const g = S.gy(700), F = { y: g, flat: true };
    const { box } = docks(S, g);
    const kael = S.add('kael', Object.assign({ x: CRX + 28, face: 1, pose: 'reach' }, F)), rook = S.add('rook', Object.assign({ x: 486, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 560, face: 1 }, F));
    const bando = S.add('bando', Object.assign({ x: 716, face: 1 }, F)), mako = S.add('mako', Object.assign({ x: 836, face: -1 }, F));
    const ba = arm(S, { on: 0 }); S.frame([bando, kael, mako], { frames: 0, zmax: 2.6 });
    yield* say(S, kael, '停！停！两个都住手！', { shot: false, pose: 'point', cps: 15 });
    yield* say(S, bando, '那谁？', { shot: false, cps: 15, to: kael });
    yield* say(S, mako, '不认识。', { shot: false, cps: 15, to: kael });
    // both of them at once: the long arm and the whole weight of the suit; he is the middle
    S.music('hit'); S.cutin('bando', 54, { art: 'ult_bando', side: 'l', col: '#b3ff8a' }); S.pose(bando, 'charge'); S.pose(mako, 'charge'); S.aura(mako, ORANGE, 40); S.sfx('charge'); yield 30;
    S.cut([bando, mako], { zmax: 2.4 }); S.pose(bando, 'a1', 1); ba.on = 1; ba.x0 = bando.x + 6; ba.y0 = g - 24; ba.x1 = ba.x0; ba.y1 = ba.y0; S.tween(ba, { x1: kael.x - 4, y1: g - 22 }, 6, 'out'); S.pose(mako, 'dash'); S.sfx('dash'); S.tween(mako, { x: kael.x + 16 }, 6, 'in'); yield 6;
    S.speed = 0.35; S.speedLines(true, ORANGE); S.pose(mako, 'a2', 1); fx.spark(kael.x, g - 22, '#ffffff', 16, 4); fx.ring(kael.x, g - 22, ORANGE, 3, 26, 14); S.hit(kael, { col: ORANGE, heavy: true, shake: 9, stop: 12 }); S.sfx('heavy');
    kael.z = 1.9; S.jumpTo(kael, kael.x - 16, g + 26, 44, 40, 'hurt'); S.camTo(kael.x - 8, g - 30, 2.0, 20, 'out'); yield 24; S.speed = 1; S.speedLines(false); ba.on = 0; yield 20;
    S.sfx('land'); for (let i = 0; i < 12; i++) fx.spark(kael.x + (i - 6) * 2, g + 6, '#9fd0ff', 2, 2.4); S.shake(3, 10); yield 20; S.pose(bando, 'idle'); S.pose(mako, 'idle');
    yield* say(S, bando, MV.finishLine('bando', 2), { shot: 'mid', cps: 15, pose: 'point' });
    // hanging off a stilt, the two of them leaning over the edge
    S.music('calm'); kael.x = CRX - 6; kael.y = g + 22; S.pose(kael, 'reach'); kael.face = 1; S.go(mako, CRX + 52, 0.8, 'walk', 'idle'); S.go(bando, CRX - 38, 0.8, 'walk', 'idle');
    S.cut([kael, P(CRX + 10, g)], { zmax: 2.8 }); yield 40; mako.face = -1; bando.face = 1; S.frame([bando, kael, mako], { frames: 20, zmax: 2.6, margin: 30 });
    yield* say(S, mako, '抱歉。', { shot: false, cps: 12 });
    yield* say(S, bando, '你自己走进来的。', { shot: false });
    face(S, kael, 4, 4.0); S.camTo(S.cam.x, S.cam.y, 4.3, 160, 'lin');
    yield* say(S, kael, '箱子里……是什么？', { shot: false, pose: 'reach', keep: true, push: 0 });
    face(S, bando, 4, 3.8);
    yield* say(S, bando, '不知道。', { shot: false, cps: 15, push: 0 });
    face(S, mako, -4, 3.8); bando.face = -1; S.go(bando, CRX - 70, 1.0, 'walk', 'idle');
    yield* say(S, mako, '不知道。', { shot: false, cps: 15, push: 0 });
    // he hauls himself up onto the boards between them, dripping
    yield* arrive(bando); bando.face = 1; S.frame([bando, kael, mako], { frames: 14, zmax: 2.6, margin: 30 }); S.pose(kael, 'jump'); S.sfx('swing'); S.jumpTo(kael, CRX - 22, g, 14, 20, 'idle'); yield 20; kael.z = 0; S.sfx('land'); for (let i = 0; i < 6; i++) fx.spark(kael.x + (i - 3) * 3, g - 2, '#9fd0ff', 2, 1.4); kael.face = -1; yield 10; bando.face = 1;
    S.frame([bando, kael], { frames: 16, zmax: 2.9 });
    yield* say(S, kael, '那你们打什么？', { shot: false, pose: 'armsup' });
    S.frame([bando, mako], { frames: 0, zmax: 2.8 });
    yield* say(S, bando, '因为他想要。', { shot: false, name: '班多、马科', cps: 14, hold: 10 });
    // Fenn walks past them both and pulls the lid off
    S.go(fenn, CRX + 28, 1.5, 'walk'); const ff = S.fork(function* () { for (; ;) { S.frame([fenn, P(CRX, g)], { frames: 0, zmax: 2.5 }); yield 1; } }); yield* arrive(fenn); S.kill(ff); fenn.face = -1; S.pose(fenn, 'a2', 1); S.sfx('swing'); S.tween(box, { lid: 1 }, 26, 'out'); box.open = 1; yield 30; S.pose(fenn, 'idle');
    // the insert: what was in the straw
    const ins = { a: 0 }; S.overs.push(c => { if (ins.a <= 0) return; c.globalAlpha = ins.a; c.fillStyle = '#120c06'; c.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? '#8a6a30' : '#b8903a'; c.fillRect((i * 173) % 1920, 120 + (i * 97) % 840, 160, 6); }
      c.fillStyle = '#2a1a08'; c.fillRect(260, 380, 1400, 300); c.fillStyle = '#b88a2a'; c.fillRect(270, 390, 1380, 280); c.fillStyle = '#e8c060'; c.fillRect(270, 400, 1380, 24); c.fillStyle = '#7a5a1a'; c.fillRect(270, 630, 1380, 30);
      c.fillStyle = '#5a4a3a'; c.fillRect(180, 430, 90, 200); c.fillRect(1650, 430, 90, 200); c.fillStyle = '#0a0a0a'; c.fillRect(980, 450, 360, 150); c.fillStyle = '#f0f4f8'; for (let k = 0; k < 6; k++) c.fillRect(992, 462 + k * 23, 336, 14);
      MV.txt(c, '总监署', 360, 470, 54, '#3a2408', { align: 'left', stroke: 0 }); MV.txt(c, '贵族环 · 四号进水口', 360, 540, 40, '#3a2408', { align: 'left', stroke: 0 }); MV.txt(c, '滤水器 · 禁止转卖', 360, 600, 40, '#3a2408', { align: 'left', stroke: 0 }); c.globalAlpha = 1; });
    S.tween(ins, { a: 1 }, 14, 'lin'); S.sfx('tele'); yield 110; S.tween(ins, { a: 0 }, 14, 'lin'); yield 14;
    S.frame([bando, mako, fenn], { frames: 0, zmax: 2.5 });
    yield* say(S, bando, '天梯货船上掉下来的。我捞上来的，他拿的网。', { shot: false, pose: 'point' });
    yield* say(S, mako, '我就是网。', { shot: 'close', hold: 10 });
    yield* S.close(22);
  });

  // ================================================================== the trough, the clear water, and the Red Ledger
  const TX = 452;
  scene('e2_d_ledger', function* (S) {
    S.open('slums'); S.bounds(300, 1060); S.music('calm'); const g = S.gy(700), F = { y: g, flat: true };
    lift(S, 0.1, [460, 700], g, '#ffd8a0');
    drowned(S, g, 280, 1080, { lamps: [460, 700], rafts: [560, 860, 1010] });
    S.props([['lights', 320, { w: 720, h: 96, h2: 90, sag: 18, z: -2.5 }], ['sign', 610, { text: '四号码头', col: '#1e2a3a', tc: '#7ff0ff', neon: true, h: 70, z: -2 }], ['sign', 392, { text: '配给', col: '#2a2a36', tc: '#ffd98a', h: 46, z: -1.4 }],
      ['hanglight', 700, { top: 150, h: 80, z: -1.5 }], ['crate', 940, { n: 3, z: -1, v: 4 }], ['lantern', 460, { col: 'gold', h: 44, z: -1.2 }], ['barrel', 330, { col: 'steel', z: -1 }]]);
    // the rusty pipe on the wall, the pump with the brass filter on it, the trough
    const wt = { flow: 0.35, clear: 0, filter: 1, ash: 0 };
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#141820', X(TX - 70), Y(g - 64), 80, 7); R(c, '#6a4a3a', X(TX - 69), Y(g - 63), 78, 5); R(c, '#8a6a52', X(TX - 69), Y(g - 63), 78, 1); R(c, '#141820', X(TX + 6), Y(g - 64), 7, 30); R(c, '#6a4a3a', X(TX + 7), Y(g - 63), 5, 28);
      if (wt.filter) { R(c, '#2a1a08', X(TX - 50), Y(g - 70), 34, 13); R(c, '#b88a2a', X(TX - 49), Y(g - 69), 32, 11); R(c, '#e8c060', X(TX - 49), Y(g - 69), 32, 2); R(c, '#0a0a0a', X(TX - 38), Y(g - 66), 10, 5); R(c, wt.clear ? '#f0f4f8' : '#c8c8c0', X(TX - 37), Y(g - 65), 8, 3); }
      R(c, '#1a1410', X(TX - 22), Y(g - 12), 44, 12); R(c, '#5a4a3a', X(TX - 21), Y(g - 11), 42, 10); R(c, '#7a6a52', X(TX - 21), Y(g - 11), 42, 1); R(c, wt.clear ? '#7fd4ff' : '#5a5a4a', X(TX - 19), Y(g - 9), 38, 2); if (wt.clear) R(c, '#d8f4ff', X(TX - 19 + ((t >> 2) % 30)), Y(g - 9), 4, 1);
      if (wt.flow > 0.02) { const w = Math.max(1, Math.round(wt.flow * 3)); for (let y = 0; y < 22; y++) { if (wt.flow < 0.5 && (y + (t >> 1)) % 5 > 2) continue; R(c, wt.clear ? ((y + t) % 4 ? '#9fe4ff' : '#f0fcff') : ((y + t) % 4 ? '#7a7a6a' : '#9a9a88'), X(TX + 9) - (w >> 1), Y(g - 34 + y), w, 1); } }
      if (wt.ash > 0) for (let k = 0; k < 6; k++) { const p = (wt.ash + k * 0.13) % 1; R(c, '#2a2422', X(TX + 30 + k * 3 + Math.sin(p * 9 + k) * 3), Y(g - 40 + p * 34), 1, 1); }
    }, -0.7);
    const kael = S.add('kael', Object.assign({ x: 540, face: -1 }, F)), rook = S.add('rook', Object.assign({ x: 600, face: -1 }, F)), fenn = S.add('fenn', Object.assign({ x: 630, face: -1 }, F));
    const bando = S.add('bando', Object.assign({ x: 680, face: -1 }, F)), mako = S.add('mako', Object.assign({ x: 720, face: -1 }, F));
    const q = [S.add('old', Object.assign({ sheet: 'tamsin', x: TX + 26, face: -1, name: '老婆婆' }, F)), S.add('qk', Object.assign({ sheet: 'kid', x: TX - 36, face: 1, z: -0.4 }, F)), S.add('qg', Object.assign({ sheet: 'ganger', x: TX - 64, face: 1, z: -0.5 }, F)), S.add('qt', Object.assign({ sheet: 'thug', x: 350, face: 1, z: -0.6 }, F))];
    const qj = q.map(a => hold(S, a, { on: 1, full: 0 }, 'jug'));
    // the grey dribble and the queue
    S.camSet(TX + 4, g - 40, 3.2); S.camTo(TX + 4, g - 40, 3.0, 90, 'lin'); yield 44;
    S.frame([kael, P(TX - 20, g)], { frames: 40, zmax: 2.4 });
    yield* say(S, kael, '那是……喝的水？', { shot: false, to: 'old' });
    yield* say(S, mako, '配给。天上用完，地表用完，才轮到我们。', { shot: 'mid' });
    yield* say(S, kael, '那罐子能把水洗干净。', { to: mako });
    yield* say(S, bando, '给贵族环洗。', { shot: false });
    // something very slow between them
    S.frame([bando, mako], { frames: 0, zmax: 3 }); bando.face = 1; mako.face = -1; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin'); yield 24; S.emote(mako, '...', 40); yield 18;
    yield* say(S, mako, '……可以装到水槽的泵上。', { shot: false });
    yield* say(S, bando, '可以装到水槽的泵上。……但它是我的。', { shot: false, pose: 'point' });
    yield* say(S, mako, '是我们的。', { shot: false });
    S.shot(bando, 'close', 0, 6); S.pose(bando, 'think'); yield 30;
    yield* say(S, bando, '是……码头的。', { shot: false, pose: 'headdown', hold: 10 });
    // a handshake over the box, his arm across the gap
    const ba = arm(S, { on: 0 }); S.frame([bando, mako], { frames: 0, zmax: 2.6 }); S.pose(mako, 'offer'); S.pose(bando, 'offer'); ba.on = 1; ba.x0 = bando.x + 6; ba.y0 = g - 22; ba.x1 = ba.x0; ba.y1 = ba.y0; S.tween(ba, { x1: mako.x - 8 }, 16, 'out'); yield 30;
    yield 50;
    ba.on = 0; S.pose(bando, 'idle'); S.pose(mako, 'idle');
    // an hour later: the valve, and water you can see your fingers through
    yield S.fade(1, 20); S.fadeA = 1; wt.flow = 0; mako.x = TX - 34; mako.face = 1; kael.x = TX + 34; kael.face = -1; bando.x = TX - 64; bando.face = 1; rook.x = 360; fenn.x = 334; rook.face = 1; fenn.face = 1; q[0].x = TX + 60; q[1].x = TX + 86; q[2].x = TX + 112; q[3].hidden = true; q.forEach(a => { a.face = -1; a.z = -0.4; });
    S.cut([mako, kael], { zmax: 2.6 }); yield S.fade(0, 20); S.fadeA = 0;
    S.pose(mako, 'reach'); S.sfx('gate'); yield 24; wt.clear = 1; wt.flow = 1; S.sfx('charge'); S.pose(mako, 'idle'); yield 30;
    S.cut([kael, P(TX + 9, g)], { zmax: 3.4 }); S.pose(kael, 'reach'); yield 50; S.pose(kael, 'idle');
    S.music('lore'); S.shot(q[0], 'close', 30, -8); S.pose(q[0], 'headdown'); S.emote(q[0], '...', 80); yield 70;
    // the collectors
    S.music('threat'); const cs = [['c1', 'brawler', 690], ['c2', 'brawler', 720], ['c3', 'thug', 750]].map(([id, sh, x], i) => S.add(id, Object.assign({ sheet: sh, x, face: -1, z: -0.2 - i * 0.1, name: '红账收账人' }, F)));
    const cj = cs.map(a => hold(S, a, { on: 1 }, 'jug'));
    q.forEach(a => { a.z = -0.7; }); S.go(q[0], TX + 190, 0.8, 'walk', 'idle'); S.go(q[1], TX + 218, 1.2, 'walk', 'idle'); S.go(q[2], TX + 246, 1.2, 'walk', 'idle');
    cs.forEach((a, i) => S.go(a, TX + 76 + i * 34, 1.2, 'walk', 'idle')); S.frame([kael, P(TX + 150, g)], { frames: 80, zmax: 2.0 }); yield* arrive(cs[2]); q.forEach(a => { a.face = -1; });
    S.frame([kael, cs[0]], { frames: 20, zmax: 2.6 }); kael.face = 1;
    yield* say(S, cs[0], '四号码头。水债加欠款。……改良供水，另外加钱。', { shot: false, name: '红账收账人', pose: 'point' });
    S.fork(function* () { const a = cs[1]; a.z = -0.5; S.go(a, TX - 2, 0.9, 'walk'); yield* arrive(a); a.face = -1; S.pose(a, 'reach'); yield 30; cj[1].full = 1; cj[1].clear = 1; S.pose(a, 'idle'); yield 10; S.go(a, TX + 150, 0.9, 'walk', 'idle'); });
    yield 50; kael.face = 1;
    yield* say(S, kael, '你们是什么人？', { shot: false, pose: 'angry' });
    // Vesna comes down the wharf the way the cold comes into a room
    const vesna = S.add('vesna', Object.assign({ x: 740, face: -1 }, F)), vb = hold(S, vesna, { on: 0, dx: 6 }, 'book');
    yield* say(S, 'vesna', '红账。', { shot: false, name: MV.nameOf('vesna'), cps: 10, hold: 10 });
    S.music('dread'); S.shot(vesna, 'mid', 0, -10); S.go(vesna, TX + 120, 0.7, 'walk', 'idle'); S.camTo(TX + 140, g - 40, 1.9, 200, 'lin'); yield 70;
    S.frame([kael, rook], { frames: 20, zmax: 2.4 }); rook.face = 1;
    yield* say(S, rook, '维斯娜。深线人人都欠她。维克斯欠得能单独占一章。', { shot: false, cps: 16 });
    yield* arrive(vesna); vesna.face = -1; cs[0].face = 1; S.pose(cs[0], 'offer'); yield 16; vb.on = 1; S.pose(cs[0], 'idle');
    S.frame([kael, vesna], { frames: 20, zmax: 2.4 });
    yield* say(S, vesna, '四号码头，欠水十一个月。债会滚。', { shot: false });
    S.shot(vesna, 'close', 0, -6);
    yield* say(S, vesna, '你是粉碎场那孩子。第四百零二页，费拉名下。算资产。', { shot: false });
    yield* say(S, kael, '我不是资产。', { shot: 'close', pose: 'angry' });
    yield* say(S, vesna, '万物都是资产，直到变成债。', { shot: 'close' });
    // the page comes out of the book with a long dry sound
    cs.forEach(a => { a.z = -0.65; }); S.go(cs[0], 700, 0.9, 'walk', 'idle'); S.go(cs[1], 726, 0.9, 'walk', 'idle'); S.go(cs[2], 752, 0.9, 'walk', 'idle'); S.go(vesna, kael.x + 36, 0.6, 'walk', 'idle'); S.frame([kael, P(kael.x + 36, g)], { frames: 40, zmax: 3 }); yield* arrive(vesna); vesna.face = -1; kael.face = 1;
    const pg = hold(S, kael, { on: 0, dx: 9 }, 'page'); S.pose(kael, 'reach'); yield 14; S.sfx('swing'); pg.on = 1; S.pose(kael, 'idle'); cs.forEach(a => S.emote(a, '!', 40)); yield 30;
    S.shot(kael, 'close', 0, 6); S.pose(kael, 'fist'); S.sfx('zap'); for (let i = 0; i < 4; i++) { fx.spark(kael.x + 8, g - 22, GOLD, 6, 1.6); yield 6; } pg.on = 0; S.pose(kael, 'idle'); S.tween(wt, { ash: 1.6 }, 120, 'lin'); yield 24;
    // a drop rises off her blade and hangs at his eye height
    const drop = { a: 0, y: g - 22 }; S.addDraw((c, cx, cy, t) => { if (drop.a <= 0) return; const x = Math.round((kael.x + vesna.x) / 2 - cx), y = Math.round(drop.y - cy); c.globalAlpha = drop.a; c.globalCompositeOperation = 'lighter'; soft(c, x, y, 7, '#ff2a3a', 0.35); c.globalCompositeOperation = 'source-over'; R(c, '#1a0204', x - 2, y - 3, 5, 6); R(c, '#7a0a14', x - 1, y - 2, 3, 4); R(c, '#e83a4a', x - 1, y - 2, 1, 1); R(c, '#1a0204', x, y - 4, 1, 1); c.globalAlpha = 1; }, 1);
    S.frame([kael, vesna], { frames: 0, zmax: 3.2 }); S.tween(drop, { a: 1, y: g - 34 }, 60, 'out'); S.sfx('tele'); yield 60;
    yield* say(S, vesna, '纸会烧。债不会。', { shot: false });
    face(S, kael, 6, 3.8);
    yield* say(S, kael, '那就记我身上。他们欠的，全写我那页。', { shot: false, pose: 'offer' });
    face(S, vesna, -4, 4.4); S.camTo(S.cam.x, S.cam.y, 4.8, 140, 'lin');
    yield* say(S, vesna, '你一无所有。', { shot: false, push: 0 });
    face(S, kael, 4, 4.6); S.camTo(S.cam.x, S.cam.y, 5.0, 160, 'lin');
    yield* say(S, kael, '那我谁也不欠。他们也不欠。', { shot: false, pose: 'cross', keep: true, push: 0 });
    // behind him: an arm coiling, a suit charging
    S.cut([bando, mako], { zmax: 2.6 }); bando.face = 1; mako.face = 1; bando.tremble = 1; S.pose(mako, 'guard'); S.aura(mako, ORANGE, 50); S.sfx('charge'); yield 50; bando.tremble = 0;
    S.shot(vesna, 'xclose', 0, -4); yield 30;
    yield* say(S, vesna, '你欠我一页。', { shot: false, cps: 9, hold: 30, push: 0 });
    S.camTo(S.cam.x, S.cam.y, S.cam.z * 0.85, 40, 'io'); S.tween(drop, { y: g - 18, a: 0 }, 20, 'in'); yield 20; S.sfx('blip', 1800); yield 20;
    vb.on = 0; vesna.face = 1; S.go(vesna, 1100, 0.7, 'walk'); S.frame([kael, vesna], { frames: 40, zmax: 2.2 }); yield 30;
    yield* say(S, vesna, '今天的水，记在这孩子账上。', { shot: false });
    cs.forEach((a, i) => S.go(a, 1110 + i * 20, 0.8, 'walk')); yield 50;
    S.music('home'); rook.face = -1; S.go(rook, kael.x + 36, 1.6, 'run', 'idle'); S.frame([kael, P(kael.x + 36, g)], { frames: 30, zmax: 2.8 }); kael.face = 1; yield* arrive(rook); rook.face = -1;
    S.pose(kael, 'kneeldown'); yield 24; S.pose(kael, 'idle');
    yield* say(S, rook, '所以，今天丢了两样。一辆车，一页纸。', { shot: false, pose: 'reach' });
    yield* say(S, rook, '你很擅长这个。我们很骄傲。', { shot: false, pose: 'cheer', hold: 10 });
    yield* S.close(22);
  });

  // ================================================================== the shortcut, and a woman who likes pink
  scene('e2_e_dyna', function* (S) {
    S.open('slums'); S.bounds(860, 1260); S.music('calm'); const g = S.gy(1000), F = { y: g, flat: true }; S.tint('#1a0c06', 0.22, 1);
    lift(S, 0.06, [960], g, '#ffc080');
    drowned(S, g, 840, 1290, { stilts: false });
    S.props([['pipe', 980, { w: 140, h: 46, r: 4, z: -0.8, valve: false }], ['cable', 860, { w: 400, h: 120, h2: 112, n: 1, z: -3 }], ['hanglight', 940, { top: 150, h: 84, z: -1.5 }]]);
    const WX = 1100, wall = { on: 1, hole: 0 }, bomb = { on: 0 };
    S.addDraw((c, cx, cy, t) => { const x = Math.round(WX - cx), y = Math.round(g - cy);
      if (wall.on) { for (let i = 0; i < 26; i++) { const rx = x - 18 + (i * 13) % 50, ry = y - 8 - ((i * 7) % 9) * 10; R(c, '#0c0a0c', rx - 1, ry - 1, 14, 12); R(c, ['#4a4048', '#3a3238', '#5a5058'][i % 3], rx, ry, 12, 10); R(c, '#6a6068', rx, ry, 12, 1); } LN(c, '#7a6a5a', x - 20, y - 70, x + 26, y - 40, 2); LN(c, '#7a6a5a', x - 10, y - 20, x + 30, y - 80, 2); }
      if (wall.hole) { R(c, '#0c0a0c', x - 22, y - 92, 54, 92); for (let dy = 0; dy < 64; dy++) { const w = dy < 16 ? Math.round(Math.sqrt(1 - Math.pow((16 - dy) / 16, 2)) * 20) : 20; R(c, '#020103', x + 5 - w, y - 64 + dy, w * 2, 1); } c.globalCompositeOperation = 'lighter'; soft(c, x + 5, y - 30, 30, '#ff8a3a', 0.25); c.globalCompositeOperation = 'source-over'; }
      if (bomb.on) { R(c, '#06060a', x - 21, y - 34, 7, 7); R(c, '#2a2a34', x - 20, y - 33, 4, 3); if ((t >> 1) % 2) R(c, '#ffd040', x - 15, y - 36, 2, 2); }
    }, -0.5);
    const bando = S.add('bando', Object.assign({ x: 1030, face: 1 }, F)), kael = S.add('kael', Object.assign({ x: 1000, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 972, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 944, face: 1 }, F));
    const dyna = S.add('dyna', { x: 1040, y: g - 50, flat: true, pose: 'sit', face: 1, alpha: 0, z: -0.6 });
    S.camSet(1030, g - 50, 2.0); S.camTo(1050, g - 46, 2.2, 200, 'lin'); S.place('检修旧线', '第二天早上，锅炉底下', 120); yield 40;
    yield* say(S, bando, '四十年前塌的。镐子凿不动。得用——', { shot: false, pose: 'point', hold: -20 });
    bomb.on = 1; S.sfx('swing'); fx.spark(WX - 18, g - 31, '#ffd040', 4, 1); S.emote(kael, '!', 30); yield 16;
    yield* say(S, bando, '——炸药。', { shot: false, cps: 10, gap: 0, hold: -30 });
    S.cut([kael, bando], { zmax: 2.8 }); S.sfx('zap');
    yield* say(S, kael, '趴下！', { shot: false, cps: 20, hold: -40, gap: 0, push: 0 });
    [kael, rook, fenn, bando].forEach(a => S.pose(a, 'prone')); S.frame([P(990, g), P(1130, g)], { frames: 0, zmax: 2.0 });
    // gold, then green, then a wheel of pink, then the bang
    bomb.on = 0; const cols = ['#ffd040', '#6aff8a', '#ff7ac8']; for (let k = 0; k < 3; k++) { for (let i = 0; i < 3; i++) fx.spark(WX - 10 + i * 8, g - 40 - i * 10, cols[k], 14, 3.2); fx.ring(WX, g - 44, cols[k], 4, 30 + k * 8, 18); S.sfx('zap'); yield 16; }
    S.blast(WX, g - 40, '#ffb040', 60, true); S.shake(8, 24); S.sfx('explode'); wall.on = 0; wall.hole = 1; for (let i = 0; i < 6; i++) fx.dust(WX - 20 + i * 8, g, 3, i % 2 ? 1 : -1); yield 60;
    // somebody is clapping
    S.tween(dyna, { alpha: 1 }, 10, 'lin'); S.fork(function* () { for (let i = 0; i < 6; i++) { S.pose(dyna, i % 2 ? 'sit' : 'cheer'); S.sfx('blip', 900); yield 10; } S.pose(dyna, 'sit'); });
    yield* rise(S, kael); yield* rise(S, bando); S.pose(rook, 'idle'); S.pose(fenn, 'idle');
    S.shot(dyna, 2.3, 30, 6); S.place('黛娜', '爆破手', 110); yield 30;
    yield* say(S, dyna, MV.finishLine('dyna', 0), { shot: false });
    S.frame([bando, dyna], { frames: 20, zmax: 1.9 });
    yield* say(S, bando, '黛娜！没人叫你炸！', { shot: false, pose: 'armsup' });
    S.jumpTo(dyna, 1060, g, 18, 22, 'idle'); yield 26; dyna.z = 0; dyna.face = -1;
    S.frame([kael, dyna], { frames: 20, zmax: 2.6 });
    yield* say(S, dyna, '从来没人叫。这墙我惦记六年了。看见那抹粉没？', { shot: false, cps: 16 });
    S.pose(fenn, 'idle'); S.fork(function* () { for (let i = 0; i < 5; i++) { S.pose(dyna, i % 2 ? 'idle' : 'a1'); yield 14; } S.pose(dyna, 'idle'); });
    yield* say(S, dyna, '见了芙美，说我欠他一扇门。墙炸得好。', { shot: 'mid', cps: 16 });
    S.go(kael, 1180, 1.0, 'walk'); S.go(rook, 1150, 1.0, 'walk'); S.go(fenn, 1124, 1.0, 'walk'); S.frame([P(1060, g), P(1180, g)], { frames: 60, zmax: 2 }); yield 50;
    yield* S.close(22);
  });

  // ================================================================== the boilers, and the woman in the furnace
  scene('e2_f_furnace', function* (S) {
    S.open('enginecore'); S.bounds(60, 1000); S.music('dread'); const g = S.gy(400), F = { y: g, flat: true }; S.tint('#1a0804', 0.25, 1);
    const GX = 470, bst = { gx: GX }; boilers(S, g, bst);
    const pst = pit(S, g, { heat: 0, heave: 0, lift: 0, palm: 0, can: null, pov: 0 });
    S.props([['vent', 160, { w: 18, z: -1 }], ['vent', 330, { w: 18, z: -1 }], ['pipe', 420, { vert: true, h: 60, r: 4, steam: true, z: -1.2 }], ['pipe', 540, { vert: true, h: 80, r: 4, z: -1.2 }]]);
    S.fog('#ff9a6a', 0.06);
    const kael = S.add('kael', Object.assign({ x: 90, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 64, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 40, face: 1 }, F));
    const fumi = S.add('fumi', Object.assign({ x: 300, face: -1, alpha: 0 }, F));
    const ashka = S.add('ashka', { x: AX, y: g - 6, flat: true, pose: 'kneeldown', face: -1 }); pst.ash = ashka;
    const can = hold(S, fumi, { on: 0, dx: 8, dy: 12 }, 'can');
    // into the heat
    S.camSet(220, g - 70, 1.5); S.camTo(200, g - 50, 1.8, 200, 'lin'); S.place('锅炉房', '深线的热，都从这里来', 130);
    S.go(kael, 210, 1.0, 'walk'); S.go(rook, 180, 1.0, 'walk'); S.go(fenn, 152, 1.0, 'walk'); yield 70;
    S.tween(fumi, { alpha: 1 }, 30, 'lin'); S.go(fumi, 250, 0.7, 'walk', 'idle'); yield 30;
    S.frame([kael, fumi], { frames: 30, zmax: 2.6 }); S.place('芙美', '锅炉工', 110); yield* arrive(fumi); kael.face = 1;
    yield* say(S, kael, '芙美？黛娜说她欠你一扇门。', { shot: false });
    S.shot(fumi, 'close', 30, -4); fumi.face = 1; yield 40; fumi.face = -1;
    yield* say(S, fumi, '好墙。', { shot: false, cps: 8, hold: 10 });
    // gauge to gauge; a screaming pipe laid flat under his palm
    fumi.face = 1; S.go(fumi, 360, 0.8, 'walk', 'idle'); S.go(kael, 320, 0.8, 'walk', 'idle'); S.go(rook, 290, 0.8, 'walk', 'idle'); S.go(fenn, 262, 0.8, 'walk', 'idle'); S.frame([kael, P(380, g)], { frames: 120, zmax: 2.2 }); yield* arrive(fumi);
    S.sfx('charge'); S.shake(1, 30); fx.spark(374, g - 50, '#ffffff', 6, 2); S.pose(fumi, 'reach'); S.frame([kael, fumi], { frames: 24, zmax: 2.6 }); yield 24; S.pose(fumi, 'idle');
    yield* say(S, kael, '这热是哪来的？', { shot: false, to: fumi });
    S.pose(fumi, 'point'); fumi.face = 1; yield 20;
    yield* say(S, fumi, '底下是沉井。沉井底下，是引擎。', { shot: 'close', pose: 'point', after: 'idle' });
    // no answer: the can of clean water, the chain, the grate
    S.go(fumi, GX - 12, 0.8, 'walk', 'kneel'); S.frame([fumi, P(GX + 20, g)], { frames: 90, zmax: 2.4 }); can.on = 1; yield* arrive(fumi); yield 4; fumi.face = 1; S.pose(fumi, 'kneel');
    S.go(kael, GX + 30, 0.8, 'walk', 'kneel'); yield 40; can.on = 0; S.sfx('blip', 700);
    S.shot(kael, 'close', 0, 0); yield* arrive(kael); kael.face = -1; S.pose(kael, 'kneel'); yield 20;
    // down there
    S.music('lore'); pst.pov = 1; S.camSet(AX, g - 34, 2.0); S.camTo(AX, g - 22, 2.6, 300, 'lin'); pst.can = g - 150; S.tween(pst, { can: g - 16 }, 90, 'lin'); yield 90;
    S.pose(ashka, 'kneel'); yield 24; S.pose(ashka, 'reach'); yield 20; pst.can = null; S.pose(ashka, 'kneel'); yield 50; pst.can = g - 16; S.tween(pst, { can: g - 160 }, 90, 'in'); yield 36; S.pose(ashka, 'kneeldown'); yield 20;
    pst.pov = 0; S.cut([fumi, kael], { zmax: 2.8 });
    yield* say(S, kael, '她是谁？', { shot: false, pose: 'kneel', keep: true, cps: 10 });
    yield* say(S, fumi, '哈尔西恩管她叫六十号。', { shot: false, pose: 'kneel', keep: true });
    yield* say(S, fumi, '他们拿她的火喂引擎。给她灌点东西，火更旺，热就往下走。', { shot: false, pose: 'kneel', keep: true });
    S.shot(fumi, 'close', 0, 4);
    yield* say(S, fumi, '我给她送水。我只能送水。', { shot: false, pose: 'kneel', keep: true, hold: 10 });
    // the promise
    // low over the grate, the red light on his face; he shouts it straight down
    S.pose(kael, 'kneel'); kael.face = -1; face(S, kael, -4, 4.0); S.camTo(S.cam.x, S.cam.y - 2, 4.5, 300, 'lin');
    S.fork(function* () { for (let i = 0; i < 10; i++) { fx.spark(kael.x - 8, g - 14, i % 2 ? GOLD : '#ff8a3a', 2, 0.8); yield 14; } });
    yield* say(S, kael, '喂！我叫凯尔！粉碎场来的！我会回来救你！', { shot: false, pose: 'kneel', keep: true, cps: 16, push: 0 });
    // below: her head comes up at the voice and stays up a long second, the chains ticking
    pst.pov = 1; S.camSet(AX, g - 20, 3.0); S.camTo(AX, g - 24, 3.6, 120, 'lin'); S.tween(pst, { heat: 1 }, 30, 'lin'); yield 16; S.pose(ashka, 'kneel'); S.tween(pst, { lift: 5 }, 16, 'io'); S.sfx('blip', 420); yield 70; S.tween(pst, { lift: 0 }, 20, 'io'); S.pose(ashka, 'kneeldown'); yield 18; pst.pov = 0;
    // he comes up off his knees for the rest of it, fist up over the grate
    face(S, kael, -4, 3.3); yield* rise(S, kael, 'fist'); kael.face = -1; S.camTo(S.cam.x, S.cam.y, 3.6, 160, 'lin');
    yield* say(S, kael, '还不知道怎么救！但我一定把你弄出来！', { shot: false, pose: 'fist', keep: true, cps: 16, push: 0 });
    // she lunges across, grabs his sleeve and hauls him down from the edge
    fumi.face = 1; S.cut([fumi, kael], { zmax: 3.6 }); S.pose(fumi, 'dash'); S.sfx('dash'); yield* slide(fumi, kael.x - 24 - fumi.x, 8); S.pose(fumi, 'reach'); S.sfx('swing'); S.emote(kael, '!', 30); S.pose(kael, 'stagger'); yield* slide(kael, -4, 8); yield* slide(fumi, -8, 8); S.pose(kael, 'kneel'); kael.face = -1; S.shake(1, 6);
    face(S, fumi, 4, 4.4);
    yield* say(S, fumi, '别。', { shot: false, pose: 'reach', keep: true, cps: 8, push: 0 });
    face(S, kael, -2, 4.4); S.emote(kael, '?', 40);
    yield* say(S, kael, '别什么？', { shot: false, pose: 'kneel', keep: true, push: 0 });
    // her hand on his arm, holding him back from the grate
    fumi.face = 1; face(S, fumi, 6, 4.0); S.camTo(S.cam.x, S.cam.y, 4.4, 200, 'lin');
    yield* say(S, fumi, '别跟她许诺。', { shot: false, pose: 'reach', keep: true, push: 0 });
    // below: the head comes up at the word, a second, and goes down
    pst.pov = 1; S.camSet(AX, g - 22, 3.6); S.camTo(AX, g - 23, 3.9, 90, 'lin'); S.pose(ashka, 'kneel'); S.tween(pst, { lift: 4 }, 14, 'io'); yield 60; S.tween(pst, { lift: 0 }, 16, 'io'); S.pose(ashka, 'kneeldown'); yield 16; pst.pov = 0;
    S.cut([fumi, kael], { zmax: 3.4 }); S.camTo(S.cam.x, S.cam.y, 3.8, 260, 'lin');
    yield* say(S, fumi, '哈尔西恩也许过。然后就拎着红瓶子下来了。', { shot: false, pose: 'reach', keep: true, push: 0 });
    S.pose(fumi, 'kneel');
    // he pulls his sleeve free and leans back over the edge, grinning
    face(S, kael, -4, 5.0); S.pose(kael, 'kneel'); yield 30; S.sfx('swing'); kael.face = -1; S.pose(kael, 'kneelup'); face(S, kael, -6, 4.2); S.camTo(S.cam.x, S.cam.y, 4.6, 200, 'lin');
    yield* say(S, kael, '我嗓门大！所以我来的时候，隔着好几里你都听得见！', { shot: false, pose: 'kneelup', keep: true, cps: 16, push: 0 });
    // nothing; and then the hand laid flat on the stone
    pst.pov = 1; S.camSet(AX - 4, g - 20, 3.0); S.camTo(AX - 4, g - 20, 3.3, 260, 'lin'); yield 50;
    S.pose(ashka, 'kneel'); yield 36; S.pose(ashka, 'reach'); S.sfx('land'); S.tween(pst, { palm: 1 }, 20, 'lin'); yield 90; S.pose(ashka, 'kneeldown'); yield 40;
    pst.pov = 0; S.pose(kael, 'kneel'); face(S, kael, -2, 5.0); S.emote(kael, 'sweat', 60); S.music('calm'); yield 60;
    S.go(fenn, kael.x + 24, 1.0, 'walk', 'reach'); S.frame([kael, fenn], { frames: 30, zmax: 2.6 }); yield* arrive(fenn); fenn.face = -1; S.pose(fenn, 'reach'); yield 20;
    yield* rise(S, kael); kael.face = 1; S.pose(fenn, 'idle'); S.frame([kael, fenn], { frames: 16, zmax: 2.8 });
    yield* say(S, kael, '……是热气熏的。', { shot: false, pose: 'headdown' });
    S.frame([fumi, kael, fenn], { frames: 20, zmax: 2.4 }); S.pose(fumi, 'idle'); fumi.face = 1; yield 20; S.pose(fumi, 'point');
    yield* say(S, fumi, '走索恩那边。近。', { shot: false, pose: 'point' });
    yield* S.close(22);
  });

  // ================================================================== the bone garden
  scene('e2_g_thorne', function* (S) {
    S.open('metro'); S.bounds(300, 760); S.music('lore'); const g = S.gy(500), F = { y: g, flat: true }; S.tint('#0a1418', 0.1, 1); lift(S, 0.13, [440, 520, 600, 680], g, '#e8f4ff');
    // ferns of thin bone, flowers of finger-bones, hedges of ribs, raked white gravel, small white lamps
    const r = (n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; })(23), beds = []; for (let i = 0; i < 18; i++) beds.push([310 + i * 26 + Math.floor(r() * 10), Math.floor(r() * 3), r()]);
    const bone = (c, cx, cy, t, front) => { beds.forEach(([x, k, v], i) => { if ((i % 3 === 0) !== front) return; const X = Math.round(x - cx), Y = Math.round(g - cy);
      if (k === 0) { LN(c, '#d8d4c8', X, Y, X, Y - 16 - Math.round(v * 8)); for (let j = 0; j < 5; j++) { LN(c, '#c8c4b8', X, Y - 4 - j * 3, X - 4 + (j % 2) * 8, Y - 7 - j * 3); } }
      else if (k === 1) { for (let j = 0; j < 3; j++) { LN(c, '#bcb8ac', X + j * 4 - 4, Y, X + j * 4 - 4, Y - 7 - j); R(c, '#e8e4d8', X + j * 4 - 5, Y - 9 - j, 3, 2); } }
      else { for (let j = 0; j < 4; j++) { for (let s = 0; s < 6; s++) R(c, '#d0ccc0', X - 8 + j * 5 + (j % 2 ? -1 : 1) * Math.round(Math.sin(s / 5 * Math.PI) * 2), Y - s * 2 - 2, 1, 2); } } }); };
    S.addDraw((c, cx, cy, t) => { const Y = Math.round(g - cy); for (let x = 300; x < 780; x += 3) R(c, (x * 7) % 5 ? '#8a8a80' : '#c8c8bc', Math.round(x - cx), Y + 1 + (x % 2), 1, 1); bone(c, cx, cy, t, false); }, -0.6);
    S.addDraw((c, cx, cy, t) => bone(c, cx, cy, t, true), 1);
    S.props([['lantern', 360, { col: 'white', h: 40, z: -1 }], ['lantern', 560, { col: 'white', h: 40, z: -1 }], ['lantern', 720, { col: 'white', h: 40, z: -1 }]]);
    const thorne = S.add('thorne', Object.assign({ x: 600, face: 1, pose: 'kneel' }, F));
    const rook = S.add('rook', Object.assign({ x: 340, face: 1 }, F)), kael = S.add('kael', Object.assign({ x: 370, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 312, face: 1 }, F));
    S.camSet(560, g - 50, 1.6); S.camTo(520, g - 44, 1.8, 300, 'lin'); S.place('墓窟', '灰落战争的骸骨', 120);
    S.go(kael, 500, 0.9, 'walk'); S.go(rook, 470, 0.9, 'walk'); S.go(fenn, 440, 0.9, 'walk'); yield 60;
    S.frame([rook, kael], { frames: 20, zmax: 2.6 });
    yield* say(S, rook, '墓窟。都说别来。', { shot: false, cps: 12 });
    yield* say(S, kael, '那芙美为什么让我们走这儿？', { shot: false });
    yield* say(S, rook, '因为近。这个大家也都说。', { shot: false, cps: 12 });
    yield* arrive(kael); S.pose(thorne, 'kneelup'); yield 14; yield* rise(S, thorne); thorne.face = -1;
    S.shot(thorne, 2.4, 20, -8); S.place('索恩', '墓窟的园丁', 120); yield 20;
    yield* say(S, thorne, MV.finishLine('thorne', 0), { shot: false, pose: 'offer' });
    S.frame([kael, thorne], { frames: 20, zmax: 2.4 });
    yield* say(S, thorne, '活的访客，真稀罕。你就是打着雷掉下来的那个。', { shot: false });
    yield* say(S, thorne, '死人告诉我的。他们夜里一起唱。你太吵，听不见。', { shot: false });
    S.frame([fenn, thorne], { frames: 20, zmax: 2.2 });
    yield* say(S, fenn, '唱什么？', { shot: false, to: thorne });
    // the song, drawn: nine small worlds light one by one over his head; later a tenth, dim, banded, still burning
    const nine = { n: 0, a: 0, ten: 0 }, NC = ['#9a9a90', '#4a9ae8', '#e8b64a', '#dff2f8', '#c99ae8', '#e8d87a', '#f2eee0', '#b8c0d0', '#a86a4a'];
    S.addDraw((c, cx, cy, t) => { if (nine.a <= 0) return; const ox = thorne.x - 4, oy = g - 54;
      for (let i = 0; i < Math.min(9, nine.n); i++) { const an = Math.PI * (0.08 + 0.84 * i / 8), x = Math.round(ox - Math.cos(an) * 30 - cx), y = Math.round(oy - Math.sin(an) * 13 - cy), k = nine.a * (1 - 0.55 * nine.ten);
        c.globalAlpha = k; c.globalCompositeOperation = 'lighter'; soft(c, x, y, 7, NC[i], 0.45); c.globalCompositeOperation = 'source-over'; R(c, '#0a0a10', x - 3, y - 3, 7, 7); R(c, NC[i], x - 2, y - 2, 5, 5); R(c, '#ffffff', x - 2, y - 2, 1, 1); R(c, 'rgba(0,0,0,0.35)', x + 1, y - 2, 2, 5); }
      if (nine.ten > 0) { const x = Math.round(ox - cx), y = Math.round(oy - 20 - cy), p = 0.6 + 0.4 * Math.sin(t * 0.12); c.globalAlpha = nine.ten * nine.a; c.globalCompositeOperation = 'lighter'; soft(c, x, y + 2, 10, '#ff6a2a', 0.35 * p); c.globalCompositeOperation = 'source-over';
        R(c, '#0a0812', x - 4, y - 4, 9, 9); R(c, '#f2e6b0', x - 3, y - 3, 7, 2); R(c, '#8a6a4a', x - 3, y, 7, 1); R(c, '#14403e', x - 3, y + 2, 7, 2); R(c, '#ffd27a', x - 1 + ((t >> 4) % 3), y + 3, 1, 1); }
      c.globalAlpha = 1; }, 1.5);
    S.camTo(thorne.x - 10, g - 46, 2.3, 30, 'io'); S.tween(nine, { a: 1 }, 20, 'lin'); S.fork(function* () { for (let i = 1; i <= 9; i++) { nine.n = i; S.sfx('blip', 420 + i * 40); yield 14; } });
    yield* say(S, thorne, '九个陨落的世界，一个一段。墓园果林，全是水的世界，蜂巢……', { shot: false, pose: 'think', cps: 13 });
    S.sfx('blip', 300); S.shake(1, 6); S.emote(kael, '!', 30); yield 30;
    S.camTo(thorne.x - 6, g - 42, 2.6, 24, 'io'); S.tween(nine, { ten: 1 }, 40, 'lin'); S.sfx('awaken');
    yield* say(S, thorne, '最近，他们开始哼第十个了。', { shot: false, cps: 10, push: 0 });
    S.frame([kael, thorne], { frames: 0, zmax: 2.6 });
    yield* say(S, kael, '第十个是什么？', { shot: false });
    S.shot(thorne, 'close', 30, -4); S.tween(nine, { a: 0 }, 40, 'lin'); yield 30;
    yield* say(S, thorne, '还没唱到词。出去小心碎石，刚耙过。', { shot: false, pose: 'idle' });
    S.go(kael, 780, 1.0, 'walk'); S.go(rook, 760, 1.0, 'walk'); S.go(fenn, 740, 1.0, 'walk'); S.pose(thorne, 'kneel'); S.frame([thorne, P(700, g)], { frames: 60, zmax: 1.9 }); yield 50;
    yield* S.close(22);
  });

  // ================================================================== the flooded tunnel: Nami
  scene('e2_h_nami', function* (S) {
    S.open('metro'); S.bounds(760, 1120); S.music('rain'); const g = S.gy(940), F = { y: g, flat: true }; S.tint('#061020', 0.18, 1); lift(S, 0.1, [830, 930, 1030], g, '#d8ecff');
    const wat = drowned(S, g, 740, 1140, { top: g - 3, a: 0.8, stilts: false });
    // stepping stones just under the surface
    S.addDraw((c, cx, cy) => { for (const x of [880, 930, 980, 1030]) { R(c, '#1a2a34', Math.round(x - 12 - cx), Math.round(g - 2 - cy), 24, 4); R(c, '#3a5a6a', Math.round(x - 12 - cx), Math.round(g - 2 - cy), 24, 1); } }, 1.95);
    S.addDraw((c, cx, cy) => { const Y = Math.round(g - cy); R(c, '#2a3a30', Math.round(760 - cx), Y - 1, 90, 3); R(c, '#4a5a48', Math.round(760 - cx), Y - 1, 90, 1); }, 2.1);
    const kael = S.add('kael', Object.assign({ x: 830, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 800, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 772, face: 1 }, F));
    const nami = S.add('nami', Object.assign({ x: 980, face: -1 }, F));
    const sparks = S.fork(function* () { for (; ;) { if (!kael.hidden && kael.y <= g + 2) fx.spark(kael.x + kael.face * 6, kael.y - 18, GOLD, 1, 0.6); yield 18; } });
    S.camSet(940, g - 40, 1.8); S.camTo(920, g - 40, 2.0, 200, 'lin'); S.place('淹没的隧道', '溺线东段', 120); yield 50;
    S.frame([kael, nami], { frames: 30, zmax: 2.3 }); S.place('奈美', '守着溺线的人', 120); yield 20;
    yield* say(S, nami, '不行。', { shot: false, cps: 8 });
    yield* say(S, kael, '我还什么都没说。', { shot: false });
    yield* say(S, nami, '你要问能不能过。不行。', { shot: 'close' });
    S.shot(nami, 2.2, 0, -10);
    yield* say(S, nami, '那头四十户人家住在筏子上。雷进了水，不待在你放的地方。它钻进所有人身上。', { shot: false, cps: 15 });
    S.frame([rook, kael], { frames: 20, zmax: 2.8 });
    yield* say(S, rook, '奈美。真淹死过一回。她这回不是开玩笑。', { shot: false, cps: 16 });
    S.frame([kael, nami], { frames: 20, zmax: 2.4 });
    yield* say(S, kael, '我不会伤到人。我控制得住。', { shot: false });
    S.shot(nami, 'close', 0, -6);
    yield* say(S, nami, '那个叫控制得住？……证明给我看。', { shot: false, pose: 'point' });
    // a ball of water heavy as a stone, and down he goes
    const ball = { on: 0, x: 0 }; S.addDraw((c, cx, cy) => { if (!ball.on) return; const x = Math.round(ball.x - cx), y = Math.round(g - 22 - cy); R(c, '#0a2a4a', x - 4, y - 4, 9, 9); R(c, '#4ab0ff', x - 3, y - 3, 7, 7); R(c, '#d8f4ff', x - 2, y - 2, 2, 2); }, 1);
    S.frame([kael, nami], { frames: 0, zmax: 2.2 }); S.pose(nami, 'cast'); yield 8; ball.on = 1; ball.x = nami.x - 10; S.sfx('swing'); S.tween(ball, { x: kael.x + 4 }, 10, 'lin'); yield 10; ball.on = 0;
    S.hit(kael, { col: '#4ab0ff', heavy: true, shake: 6, stop: 8 }); fx.spark(kael.x, g - 22, '#9fd8ff', 12, 3); kael.z = 1.9; S.jumpTo(kael, kael.x - 26, g + 30, 18, 24, 'fall'); yield 22; S.sfx('land'); for (let i = 0; i < 10; i++) fx.spark(kael.x + (i - 5) * 2, g - 3, '#9fd0ff', 2, 2.2); S.pose(nami, 'idle'); yield 20;
    // under: the storm wants out into all that water, and he holds it in his fists
    S.music('silence'); S.kill(sparks); wat.a = 0.55; S.tint('#02101e', 0.4, 20); S.speed = 0.6;
    S.tween(kael, { y: g + 56 }, 60, 'out'); S.camSet(kael.x, g + 20, 3.0); S.camTo(kael.x, g + 30, 3.4, 260, 'lin'); kael.tremble = 1;
    const bub = S.fork(function* () { for (let i = 0; ; i++) { fx.spark(kael.x + (i % 3 - 1) * 4, kael.y - 30, '#bfe8ff', 1, 0.5); if (i % 3 === 0) fx.spark(kael.x + (i % 2 ? 6 : -6), kael.y - 16, GOLD, 3, 1.4); yield 8; } });
    yield 50; S.pose(kael, 'brace'); S.sfx('zap'); yield 30;
    S.speed = 1; yield* MV.ep2.hold(S, kael, g); S.speed = 0.6;   // (played: S holds the storm in)
    // the memory comes in warm: the old man's voice, and his lamp-light on the boy under the water
    const fb = { a: 0 }; const fbd = S.addDraw((c, cx, cy) => { if (fb.a <= 0) return; c.globalCompositeOperation = 'lighter'; soft(c, kael.x - cx, kael.y - 24 - cy, 70, '#ffb060', 0.55 * fb.a); soft(c, kael.x - cx, kael.y - 30 - cy, 26, '#fff0d0', 0.4 * fb.a); c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba('#3a1a04', 0.25 * fb.a); c.fillRect(0, 0, 480, 270); }, 5);
    S.tween(fb, { a: 1 }, 24, 'lin'); S.tint('#2a1404', 0.35, 24);
    yield* S.say('grand', '雷在手里。别松开它！', { name: '爷爷（回忆）', shot: false, cps: 11, hold: 10 });
    S.tween(fb, { a: 0 }, 30, 'lin'); S.tint('#02101e', 0.36, 30);
    S.sfx('charge'); for (let i = 0; i < 6; i++) { fx.spark(kael.x + 5, kael.y - 20, GOLD, 4, 0.8); fx.spark(kael.x - 5, kael.y - 20, GOLD, 4, 0.8); yield 12; }
    S.kill(bub); S.speed = 1; yield 40;
    // a huge grey hand on his collar
    S.tint('#061020', 0.18, 20); wat.a = 0.8; S.music('calm'); kael.tremble = 0;
    S.tween(kael, { y: g + 22 }, 30, 'out'); S.go(nami, 930, 1.2, 'walk', 'reach'); S.frame([P(kael.x, g), P(930, g)], { frames: 30, zmax: 2.3 }); yield 40; S.pose(nami, 'reach'); yield 10;
    S.jumpTo(kael, 902, g, 20, 22, 'kneeldown'); S.sfx('land'); yield 24; kael.z = 0; S.pose(nami, 'idle');
    S.shot(kael, 'close', 0, 4); kael.tremble = 1; yield 40; kael.tremble = 0; for (let i = 0; i < 3; i++) { fx.spark(kael.x + 6, g - 10, GOLD, 2, 0.3); yield 14; }
    S.frame([kael, nami], { frames: 20, zmax: 2.8 }); nami.face = -1;
    yield* say(S, kael, '跟……你说了。', { shot: false, pose: 'kneeldown', keep: true });
    S.camSet(nami.x - 2, nami.y - 38, 4.6); S.camTo(nami.x - 2, nami.y - 39, 4.9, 300, 'lin');
    yield* say(S, nami, '你说的是控制得住。这不叫控制。这叫犟。', { shot: false, push: 0 });
    // the proof: one thin thread of thunder off his fingers, laid on the flat of her blade and nowhere near the water
    S.pose(kael, 'kneel'); face(S, kael, 14, 3.4); yield 24; S.sfx('charge'); for (let i = 0; i < 4; i++) { fx.spark(kael.x + 6, g - 16, GOLD, 2, 0.6); yield 6; }
    const bl = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (bl.a <= 0) return; const x = Math.round(nami.x - 12 - cx), y = Math.round(g - 8 - cy); c.globalAlpha = bl.a; c.globalCompositeOperation = 'lighter'; soft(c, x, y, 16, GOLD, 0.6); c.globalCompositeOperation = 'source-over'; for (let k = 0; k < 6; k++) if ((t + k * 3) % 7 < 4) R(c, k % 2 ? '#ffffff' : GOLD, x - 6 + k * 2, y - 6 + ((k * 5 + (t >> 2)) % 9), 1, 1); c.globalAlpha = 1; }, 1.6);
    S.frame([kael, nami], { frames: 0, zmax: 3.3 }); S.fork(function* () { for (let i = 0; i < 5; i++) { S.bolt(kael.x + 7, g - 15, nami.x - 12, g - 8, i % 2 ? '#ffffff' : GOLD); S.sfx('zap'); yield 8; } });
    fx.spark(nami.x - 12, g - 8, GOLD, 10, 1.6); S.tween(bl, { a: 1 }, 10, 'lin'); yield 44; S.emote(nami, '!', 40);
    face(S, nami, -8, 3.8); S.camTo(S.cam.x, S.cam.y + 6, 3.4, 90, 'io'); yield 50; S.tween(bl, { a: 0 }, 50, 'lin');
    yield* say(S, kael, '……这样呢？', { shot: false, pose: 'kneel', keep: true, cps: 10, push: 0 });
    face(S, nami, -2, 4.4);
    S.pose(nami, 'offer'); nami.face = 1; S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 0.92, 60, 'io');
    yield* say(S, nami, '我认了。靠犟能走很远。过去吧，风暴小子。要打喷嚏，找干地方打。', { shot: false, pose: 'offer', keep: true });
    yield* rise(S, kael); S.pose(nami, 'idle');
    S.go(kael, 1130, 1.0, 'walk'); S.go(rook, 1100, 1.0, 'walk'); S.go(fenn, 1076, 1.0, 'walk'); S.frame([nami, P(1060, g)], { frames: 60, zmax: 2 }); yield 50;
    yield* S.close(22);
  });

  // ================================================================== the Rust Dojo: one stroke
  scene('e2_i_sen', function* (S) {
    S.open('pit'); S.bounds(40, 440); S.music('calm'); const g = S.gy(240), F = { y: g, flat: true }; S.tint('#100810', 0.22, 1);
    // the metro car on its rusted wheels, a tree through its roof, one column of real daylight
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#0a0808', X(60), Y(g - 50), 186, 46); R(c, '#5a3a2a', X(61), Y(g - 49), 184, 44); R(c, '#7a4e36', X(61), Y(g - 49), 184, 2); R(c, '#3a2418', X(61), Y(g - 14), 184, 10);
      for (let w = 0; w < 7; w++) { R(c, '#0a0808', X(70 + w * 25), Y(g - 40), 16, 16); R(c, '#2a2a3a', X(71 + w * 25), Y(g - 39), 14, 14); R(c, '#4a4a5a', X(71 + w * 25), Y(g - 39), 14, 1); }
      for (let k = 0; k < 9; k++) R(c, '#8a4a2a', X(66 + k * 21), Y(g - 46 + (k % 3) * 9), 4, 2);
      for (const wx of [86, 220]) { R(c, '#0a0808', X(wx - 8), Y(g - 6), 17, 6); R(c, '#3a3030', X(wx - 7), Y(g - 5), 15, 4); }
      R(c, '#2a2422', X(20), Y(g - 1), 420, 2); R(c, '#6a5a50', X(20), Y(g - 1), 420, 1);
    }, -1.6);
    S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter'; const x = Math.round(190 - cx); for (let y = 0; y < 270; y += 2) { const w = 30 + y * 0.12; c.fillStyle = 'rgba(255,248,230,' + (0.08 + 0.02 * Math.sin(t * 0.02)) + ')'; c.fillRect(x - w / 2, y, w, 2); } c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 14; i++) { const yy = (i * 41 + t * 0.2) % 230, xx = 190 - 14 + ((i * 23) % 28) + Math.sin(t * 0.02 + i) * 3; R(c, 'rgba(255,250,235,0.5)', Math.round(xx - cx), Math.round(yy - cy + g - 230), 1, 1); } }, -1.4);
    S.props([['sakura', 196, { y: g - 50, h: 70, w: 70, petals: 22, wind: 0.3, z: -1.5 }], ['lantern', 24, { col: 'pink', h: 40, z: -1 }], ['rubble', 36, { w: 24, z: 1 }]]);
    const sen = S.add('sen', Object.assign({ x: 300, face: 1, pose: 'kneel' }, F));
    const kael = S.add('kael', Object.assign({ x: 440, face: -1 }, F)), rook = S.add('rook', Object.assign({ x: 470, face: -1 }, F)), fenn = S.add('fenn', Object.assign({ x: 496, face: -1 }, F));
    // a petal on the platform, and the two halves of the headband, later
    const pet = { on: 0, x: 346, y: g - 1, cut: 0, k: 0 }, band = { on: 0, k: 0, x: 0 };
    S.addDraw((c, cx, cy) => { if (pet.on) { const x = Math.round(pet.x - cx), y = Math.round(pet.y - cy); if (!pet.cut) { R(c, '#ffb0c8', x - 1, y - 1, 3, 2); R(c, '#ffe0ea', x, y - 1, 1, 1); } else { R(c, '#ffb0c8', x - 2 - pet.k * 3, y - 1 + pet.k * 1, 2, 2); R(c, '#ffb0c8', x + 1 + pet.k * 3, y - 1 + pet.k * 2, 2, 2); } }
      if (band.on) { const x = Math.round(band.x - cx), y = Math.round(g - 34 + band.k * 33 - cy); R(c, '#0a3a3a', x - 6 - band.k * 4, y, 6, 2); R(c, '#4ae0e0', x - 5 - band.k * 4, y, 4, 1); R(c, '#0a3a3a', x + 2 + band.k * 5, y + 1, 6, 2); R(c, '#4ae0e0', x + 3 + band.k * 5, y + 1, 4, 1); } }, 0.7);
    S.camSet(200, g - 70, 1.5); S.camTo(240, g - 50, 1.9, 260, 'lin'); S.place('锈道场', '一节走不了的车厢', 130); yield 60;
    S.go(kael, 380, 0.8, 'walk'); S.go(rook, 414, 0.8, 'walk'); S.go(fenn, 440, 0.8, 'walk'); S.frame([sen, kael], { frames: 80, zmax: 2.2 }); yield* arrive(kael);
    S.frame([rook, kael], { frames: 0, zmax: 2.8 });
    S.place('森恩', '锈道场的主人', 120);
    yield* say(S, rook, '森恩。锈道场的主人。没人跟森恩打。萨布尔都不打。', { shot: false, cps: 15 });
    S.go(kael, 362, 0.8, 'walk'); S.frame([sen, kael], { frames: 40, zmax: 2.6 }); yield* arrive(kael); kael.face = -1;
    yield* say(S, kael, '你是深线最能打的吗？', { shot: false, pose: 'point' });
    S.shot(sen, 'close', 0, 8); yield 40; pet.on = 1; S.sfx('blip', 1200);
    yield* say(S, sen, '站那儿。', { shot: false, pose: 'point', cps: 9 });
    S.go(kael, 350, 0.6, 'walk', 'idle'); S.frame([sen, kael], { frames: 30, zmax: 2.8 }); yield* arrive(kael); kael.face = -1;
    yield* say(S, kael, '然后呢？', { shot: false });
    yield* say(S, sen, '别动。', { shot: 'close', cps: 9 });
    // he stands still; petals come down between them
    S.frame([sen, kael], { frames: 0, zmax: 3.0 }); S.camTo(S.cam.x, S.cam.y, 3.3, 200, 'lin'); yield 50; kael.tremble = 1; yield 20; kael.tremble = 0; S.emote(kael, '...', 50); yield 20;
    yield* MV.ep2.still(S, kael, sen);   // (played: touch nothing)
    // silk tearing
    S.music('cut'); S.sfx('swing'); S.cutin('sen', 60, { art: 'ult_sen', side: 'l', col: PINK }); S.tint('#ffffff', 0.25, 6); yield 34;
    // the stroke itself: a line of petals from where she knelt to where she stands, the blade's arc through the band
    S.frame([P(296, g), P(380, g)], { frames: 0, zmax: 3.2 }); S.speed = 0.5; S.speedLines(true, PINK); S.pose(sen, 'dash'); sen.face = 1;
    for (let i = 0; i <= 8; i++) { sen.x = 300 + i * 9; fx.spark(sen.x - 6, g - 22 - (i % 3) * 5, PINK, 3, 1.2); fx.spark(sen.x - 10, g - 30 + (i % 2) * 8, '#ffe0ea', 2, 0.7); yield 2; }
    S.pose(sen, 'a3', 1); fx.slash(kael.x, g - 34, 1, 3, PINK, 44); fx.slash(kael.x, g - 26, -1, 2, '#ffffff', 30); fx.ring(kael.x, g - 34, '#ffe0ea', 3, 24, 12); S.sfx('perfect'); S.sfx('hit'); S.flash('#ffe0ea', 8); S.shake(3, 8); kael.hop = 2; S.freeze = 16; yield 4;
    // the cut held: the petal line opens across him in three white strokes, one after another
    S.cut([kael], { zmax: 4.2 }); kael.flash = 6;
    for (let i = 0; i < 3; i++) { fx.slash(kael.x + (i - 1) * 5, g - 38 + i * 6, i % 2 ? -1 : 1, 1 + i, i % 2 ? '#ffffff' : PINK, 32 + i * 6); fx.spark(kael.x, g - 34 + i * 4, i % 2 ? '#ffffff' : PINK, 10, 2); S.sfx(i === 2 ? 'perfect' : 'swing'); S.shake(2, 6); yield 10; }
    yield 16; S.speed = 1; S.speedLines(false);
    sen.x = 372; sen.face = 1; S.pose(sen, 'idle'); S.tint('#100810', 0.22, 10);
    S.cut([kael, sen], { zmax: 3.0 }); S.pose(kael, 'stagger'); yield 30; S.sfx('blip', 1600); yield 20;
    band.on = 1; band.x = kael.x; S.tween(band, { k: 1 }, 40, 'in'); pet.cut = 1; pet.y = g - 24; S.tween(pet, { y: g - 1, k: 1 }, 50, 'in'); yield 50;
    S.pose(kael, 'sit'); kael.y = g; S.sfx('land'); fx.dust(kael.x, g, 3, 1); S.shake(2, 6); yield 50;
    sen.face = -1; yield* S.walk(sen, 300, 0.7, 'walk'); sen.face = 1; S.pose(sen, 'kneel');
    // on the line, one flick of the blade: a falling petal parts in two beside her, a little pink arc and nothing more
    face(S, sen, 10, 3.6); S.camTo(S.cam.x, S.cam.y, 3.9, 200, 'lin');
    const p2 = { on: 1, x: sen.x + 18, y: g - 70, cut: 0, k: 0 }; S.addDraw((c, cx, cy) => { if (!p2.on) return; const x = Math.round(p2.x - cx), y = Math.round(p2.y - cy); if (!p2.cut) { R(c, '#ffb0c8', x - 1, y - 1, 3, 2); R(c, '#ffe0ea', x, y - 1, 1, 1); } else { R(c, '#ffb0c8', x - 2 - p2.k * 4, y + p2.k * 2, 2, 2); R(c, '#ffe0ea', x + 1 + p2.k * 4, y - 1 + p2.k * 3, 2, 2); } }, 1.4);
    S.tween(p2, { y: g - 30 }, 50, 'lin'); S.fork(function* () { yield 50; S.sfx('swing'); fx.slash(sen.x + 18, g - 30, 1, 1, PINK, 26); fx.slash(sen.x + 16, g - 28, -1, 2, '#ffffff', 16); fx.spark(sen.x + 18, g - 30, PINK, 10, 1.6); p2.cut = 1; S.tween(p2, { k: 1, y: g - 2 }, 60, 'in'); });
    yield* say(S, sen, MV.finishLine('sen', 0), { shot: false, cps: 9, pose: 'kneel', keep: true, push: 0, hold: 20 });
    p2.on = 0;
    // he picks up the two halves and laughs until his ribs hurt
    face(S, kael, 0, 4.0); band.on = 0; S.pose(kael, 'sit'); yield 40; S.music('calm'); S.emote(kael, '!', 40);
    S.fork(function* () { for (let i = 0; i < 8; i++) { kael.y = g - (i % 2); yield 6; } kael.y = g; });
    face(S, sen, 4, 4.0); sen.face = 1; yield 10;
    yield* say(S, sen, '你笑什么？', { shot: false, pose: 'kneel', keep: true, push: 0 });
    // up on his feet, arms flung wide, still laughing
    S.frame([sen, kael], { frames: 0, zmax: 3.0 }); yield* rise(S, kael, 'armsup'); kael.face = -1;
    face(S, kael, -6, 3.5); S.camTo(S.cam.x, S.cam.y, 3.8, 200, 'lin');
    yield* say(S, kael, '因为我没看见！什么都没看见！你是我这辈子见过的……最厉害的没看见！', { shot: false, pose: 'armsup', keep: true, cps: 15, push: 0 });
    // and his knees go: down he sits again
    S.frame([sen, kael], { frames: 0, zmax: 3.0 }); S.pose(kael, 'stagger'); yield 14; S.pose(kael, 'sit'); kael.y = g; S.sfx('land'); fx.dust(kael.x, g, 2, 1); S.shake(1, 6); yield 34;
    face(S, sen, 4, 4.4); S.camTo(S.cam.x, S.cam.y, 4.8, 220, 'lin'); yield 16;
    yield* say(S, sen, '能站稳了再来。', { shot: false, pose: 'kneel', keep: true, cps: 9, hold: 20, push: 0 });
    S.camTo(220, g - 60, 1.7, 140, 'io'); yield 100;
    yield* S.close(22);
  });

  // ================================================================== the rematch: no tin coat, no charging
  function vexEvening(S, g) {
    VXC.top = g - 132; VXC.my = g - 76;
    lift(S, 0.06, [1440, 1640], g, '#ffc890');
    S.props([['cable', 1260, { w: 600, h: 126, h2: 112, n: 2, sway: 1, z: -5 }], ['scrap', 1420, { w: 54, h: 26, z: -2, v: 7 }], ['scrap', 1690, { w: 60, h: 30, z: -2.2, v: 9 }],
      ['hanglight', 1560, { top: 150, h: 90, z: -3 }], ['crate', 1662, { n: 2, z: -1, col: 'rust' }], ['rubble', 1530, { w: 24, z: 1 }], ['vent', 1748, { w: 14, z: -2 }],
      ['sign', 1338, { text: '维克斯废料场', vert: false, fs: 12, col: '#2a1e14', tc: '#ffb07a', h: 90, post: false, z: -0.6 }]]);
    S.addDraw((c, cx, cy) => { const x = Math.round(1330 - cx), y = Math.round(g - cy); R(c, '#100c0a', x - 4, y - 96, 9, 96); R(c, '#5a3a24', x - 3, y - 96, 7, 96); R(c, '#100c0a', x - 26, y - 104, 70, 12); R(c, '#6a4a2e', x - 25, y - 103, 68, 10); }, -0.7);
    const vy = vexYard(S, g, { x0: 1380, x1: 1840, block: VB, crane: VXC, seed: 77 });
    return { vy };
  }
  scene('e2_j1_rules', function* (S) {
    S.open('yard'); S.bounds(1250, 1880); S.music('tension'); const g = S.gy(1600), F = { y: g, flat: true }; S.tint('#140a10', 0.24, 1);
    const { vy } = vexEvening(S, g);
    const ct = cart(S, { x: VB + 56, y: g, on: 1, full: 1, face: 1 });
    const vex = S.add('vex', { x: VB, y: g - 19, flat: true, pose: 'sit', face: -1 }); hold(S, vex, { on: 1, dx: 6, dy: 22, z: 0.6 }, 'apple');
    const kael = S.add('kael', Object.assign({ x: 1290, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 1262, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 1236, face: 1 }, F));
    const jk = hold(S, fenn, { on: 0, dx: 7, dy: 14 }, 'jacket');
    S.camSet(1340, g - 50, 1.8); S.place('维克斯废料场', '傍晚，同一个山洞', 110);
    S.go(kael, 1420, 0.9, 'walk'); S.go(rook, 1392, 0.9, 'walk'); S.go(fenn, 1366, 0.9, 'walk'); S.camTo(1420, g - 44, 2.2, 140, 'lin'); yield 60;
    yield* say(S, rook, '不。不不不。', { shot: false, cps: 15 });
    yield* arrive(kael); kael.face = -1; S.frame([kael, fenn], { frames: 20, zmax: 2.8 });
    yield* say(S, kael, '他把我扔墙上，是因为铁皮，还有往前冲。', { shot: false });
    S.pose(kael, 'offer'); S.pose(fenn, 'reach'); yield 20; jk.on = 1; S.pose(kael, 'idle'); S.pose(fenn, 'idle');
    yield* say(S, kael, '所以：不穿铁皮。不冲。', { shot: 'close', pose: 'point' });
    kael.face = 1; S.go(kael, 1530, 0.9, 'walk'); S.frame([kael, vex], { frames: 80, zmax: 2.3 }); yield* arrive(kael); S.frame([kael, vex], { frames: 20, zmax: 2.6 });
    yield* say(S, vex, '学到东西了。', { shot: false, pose: 'sit' });
    yield* say(S, kael, '两样。老规矩？', { shot: false });
    yield* say(S, vex, '老规矩。你还是会输。', { shot: false, pose: 'sit' });
    yield* say(S, kael, '大概吧。', { shot: 'close', pose: 'guard', keep: true });
    // the pull that dragged him in this morning: nothing to take hold of
    S.music('battle'); vex.y = g; vex.x = VB - 34; S.pose(vex, 'cast'); fx.ring(vex.x - 10, g - 22, BLUE, 2, 24, 16); S.sfx('tele'); S.frame([kael, vex], { frames: 10, zmax: 2.4 }); yield 40;
    S.pose(vex, 'idle'); S.emote(vex, '?', 50); S.shot(vex, 'close', 0, -6); yield 44;
    yield* S.close(14);
  });
  // (played: the rematch, js/story/boss-vex.js: the three rings of iron, the run to the crane, the climb)
  scene('e2_j2_cable', function* (S) {
    S.open('yard'); S.bounds(1250, 1880); S.music('battle'); const g = S.gy(1600), F = { y: g, flat: true }; S.tint('#140a10', 0.24, 1);
    const { vy } = vexEvening(S, g);
    const ct = cart(S, { x: VB + 56, y: g, on: 1, full: 1, face: 1 });
    const vex = S.add('vex', { x: VB - 34, y: g, flat: true, face: 1 });
    const kael = S.add('kael', { x: VXC.ax + 2, y: VXC.my, flat: true, face: -1, pose: 'kneel' }), rook = S.add('rook', Object.assign({ x: 1392, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 1366, face: 1 }, F)), jk = hold(S, fenn, { on: 1, dx: 7, dy: 14 }, 'jacket');
    vy.pcs.slice(0, 18).forEach((p, i) => { p.bob = 0; p.x = i % 3 ? vex.x + Math.cos(i * 2.1) * (28 + (i % 3) * 14) : VXC.x - 4; p.y = i % 3 ? g - 26 + Math.sin(i * 2.1) * 14 : g - 40 - (i % 5) * 12; });
    S.camSet((vex.x + VXC.ax) / 2, g - 64, 1.6); vex.face = 1;
    yield* say(S, vex, '喂！下来！别碰我的吊车！', { shot: false, pose: 'point', cps: 15 });
    // all of the storm, down the cable into the magnet, the way you plant a post: his ultimate
    S.cutin('kael', 64, { art: 'ult_kael', side: 'l', col: GOLD }); S.pose(kael, 'charge'); S.aura(kael, GOLD, 70); S.sfx('charge'); S.shot(kael, 2.6, 14, 0, 'out'); S.speed = 0.4; S.speedLines(true, GOLD); yield 26; S.speed = 1; S.speedLines(false); yield 30;
    S.camSet((vex.x + VXC.ax) / 2, g - 64, 1.6); S.pose(kael, 'special', 1); S.bolt(VXC.ax, VXC.my - 24, VXC.ax, VXC.my + 4, GOLD); S.sfx('awaken'); S.shake(5, 40); S.tween(vy, { mag: 1 }, 20, 'out');
    vy.pcs.forEach((p, i) => { p.bob = 0; S.tween(p, { x: VXC.ax - 14 + (i * 7) % 28, y: VXC.my + 8 + (i % 3) * 2 }, 16 + (i % 7) * 3, 'in'); }); yield 16;
    S.speed = 0.45; S.speedLines(true, GOLD); vex.flat = true; S.pose(vex, 'armsup'); vex.face = 1; S.sfx('heavy'); S.tween(vex, { x: VXC.ax, y: VXC.my + 52 }, 22, 'in'); S.fork(function* () { yield 22; S.cut([vex, P(VXC.ax, VXC.my)], { zmax: 3.2 }); S.sfx('perfect'); S.sfx('zap'); fx.slash(VXC.ax, VXC.my + 10, 1, 3, GOLD, 30); S.bolt(VXC.ax, VXC.my - 20, VXC.ax, VXC.my + 10, '#ffffff'); S.shake(6, 12); fx.spark(VXC.ax, VXC.my + 10, '#ffffff', 18, 3); fx.ring(VXC.ax, VXC.my + 6, GOLD, 4, 36, 16); vex.flash = 8; vex.tremble = 1; S.freeze = 18; });
    yield 40; S.speed = 1; S.speedLines(false);
    // held: her boots kicking a hand-span over the floor, stuck to her own magnet
    S.cut([vex, P(VXC.ax, g)], { zmax: 2.6 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 120, 'lin'); S.fork(function* () { for (let i = 0; i < 8; i++) { fx.spark(VXC.ax + (i % 2 ? 5 : -5), VXC.my + 8, GOLD, 3, 1.4); yield 9; } }); yield 70;
    // he drops beside the cart; the finishing line
    S.jumpTo(kael, ct.x + 24, g, 10, 26, 'idle'); kael.flat = false; S.frame([P(ct.x, g), P(VXC.ax, VXC.my)], { frames: 30, zmax: 1.8 }); yield 30; kael.face = 1;
    yield* say(S, kael, '脚，离地了。赌约就是赌约。', { shot: 'mid', cps: 14, pose: 'point', after: 'idle' });
    S.music('calm'); S.cut([vex], { zmax: 2.4 }); yield 16; S.emote(vex, '...', 40); yield 30;
    S.fork(function* () { for (let i = 0; i < 6; i++) { vex.y += i % 2 ? 1 : -1; yield 6; } });
    yield* say(S, vex, '……她教你的？', { shot: false, pose: 'armsup', keep: true });
    S.cut([kael, P(ct.x, g)], { zmax: 2.6 });
    yield* say(S, kael, '不是。', { shot: false });
    face(S, vex, 0, 3.6);
    yield* say(S, vex, '可惜。是个好招。关掉。', { shot: false, pose: 'armsup', keep: true });
    S.pose(kael, 'reach'); yield 10; S.fork(function* () { for (; ;) { ct.x = kael.x + 26; yield 1; } });
    face(S, kael, 6, 3.6);
    yield* say(S, kael, '一会儿就没电了。……大概。', { shot: false, pose: 'idle' });
    face(S, vex, 0, 4.2); S.emote(vex, 'anger', 40); S.fork(function* () { for (let i = 0; i < 6; i++) { vex.y += i % 2 ? 2 : -2; yield 5; } });
    yield* say(S, vex, '大概？', { shot: false, pose: 'armsup', keep: true, cps: 12, push: 0 });
    // at the arch he looks back
    S.go(rook, 1300, 1.2, 'walk'); S.go(fenn, 1276, 1.2, 'walk'); kael.face = -1; S.go(kael, 1350, 1.1, 'walk'); S.frame([P(1340, g), P(1480, g)], { frames: 110, zmax: 1.8 }); yield* arrive(kael); kael.face = 1; yield 10;
    S.cut([vex], { zmax: 2.2 }); yield 10;
    yield* say(S, vex, MV.finishLine('vex', 2), { shot: false, pose: 'armsup', keep: true, cps: 10, hold: 10 });
    face(S, kael, -4, 3.6);
    yield* say(S, kael, '垃圾也是。', { shot: false, hold: 10 });
    // behind him the charge runs out: the magnet lets go of everything at once, her included
    kael.face = -1; S.go(kael, 1240, 0.9, 'walk'); S.cut([vex, P(VXC.ax, g)], { zmax: 2.4 }); yield 20;
    S.tween(vy, { mag: 0 }, 10, 'lin'); S.sfx('blip', 300); fx.spark(VXC.ax, VXC.my + 6, GOLD, 6, 1); yield 14;
    vex.tremble = 0; S.pose(vex, 'fall'); S.tween(vex, { y: g }, 14, 'in'); vy.pcs.forEach((p, i) => S.tween(p, { y: g - 3 - (i % 3) * 3, x: p.x + ((i % 5) - 2) * 6 }, 12 + (i % 5) * 2, 'in')); yield 14;
    S.pose(vex, 'sit'); S.sfx('heavy'); S.shake(4, 10); fx.dust(vex.x, g, 3, 1); fx.dust(vex.x, g, 3, -1); for (let i = 0; i < 6; i++) S.sfx(i % 2 ? 'block' : 'hit'); yield 30;
    face(S, vex, 0, 4.2); S.emote(vex, 'anger', 50); yield 40;
    yield* say(S, vex, '……真没电了。', { shot: false, pose: 'sit', keep: true, cps: 9, push: 0 });
    S.frame([kael, rook, fenn], { frames: 30, zmax: 2.2 }); yield 50;
    yield* S.close(22);
  });

  // ================================================================== the Lantern Market: Sable and Moro
  const LX = [250, 284, 318, 352, 386, 420, 454, 488, 522, 556, 590, 624, 658];
  scene('e2_k_lantern', function* (S) {
    S.open('market'); S.bounds(60, 700); S.music('home'); const g = S.gy(300), F = { y: g, flat: true };
    const lan = lanterns(S, g, LX, {});
    // the stationmaster's hut, the generator purring on the brass drum, the noodles on the sill
    const bowl = { on: 1 };
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#0a0808', X(96), Y(g - 64), 120, 64); R(c, '#2a1e24', X(97), Y(g - 63), 118, 62); R(c, '#3a2a30', X(97), Y(g - 63), 118, 2); R(c, '#0a0808', X(90), Y(g - 70), 132, 8); R(c, '#5a3a2a', X(91), Y(g - 69), 130, 6);
      R(c, '#0a0808', X(176), Y(g - 46), 30, 20); R(c, lan.on[0] ? '#e8b85a' : '#1a2228', X(177), Y(g - 45), 28, 18); R(c, '#3a2a20', X(174), Y(g - 26), 34, 3);
      if (bowl.on) { R(c, '#1a1410', X(186), Y(g - 31), 12, 5); R(c, '#e8e0d0', X(187), Y(g - 30), 10, 3); R(c, '#e8c070', X(188), Y(g - 31), 8, 1); for (let k = 0; k < 3; k++) LN(c, '#8a5a2a', X(185 + k * 2), Y(g - 35 - k), X(197 + k), Y(g - 33 - k)); }
      R(c, '#0a0808', X(120), Y(g - 22), 26, 22); R(c, '#b88a2a', X(121), Y(g - 21), 24, 20); R(c, '#e8c060', X(121), Y(g - 21), 24, 2); R(c, '#7a5a1a', X(121), Y(g - 8), 24, 2); if ((t >> 3) % 2) R(c, '#6aff8a', X(142), Y(g - 18), 1, 1);
    }, -1.5);
    S.props([['stall', 300, { w: 54, col: 'red', col2: 'cream', goods: 'pots', text: '面', z: -1 }], ['stall', 400, { w: 54, col: 'teal', col2: 'cream', goods: 'scrap', text: '绳', z: -1 }], ['stall', 520, { w: 54, col: 'gold', col2: 'cream', goods: 'fruit', text: '灯', z: -1 }], ['barrel', 620, { col: 'blue', z: -0.8 }], ['crate', 650, { n: 2, z: -0.8 }]]);
    const moro = S.add('moro', { x: 136, y: g, flat: true, pose: 'sit', face: 1, z: 0.4 }), sable = S.add('sable', Object.assign({ x: 224, face: -1 }, F));
    // Moro's shadow: longer than the lamp can account for, reaching several ways at once
    S.addDraw((c, cx, cy, t) => { const x = Math.round(moro.x - cx), y = Math.round(g - cy); for (let k = 0; k < 5; k++) { const an = -0.3 + k * 0.4 + Math.sin(t * 0.01 + k) * 0.05; LN(c, 'rgba(6,4,12,0.7)', x, y, x - Math.cos(an) * (40 + k * 8), y + 1, 3); } }, -0.3);
    const kael = S.add('kael', Object.assign({ x: 640, face: -1 }, F)), rook = S.add('rook', Object.assign({ x: 610, face: -1 }, F)), fenn = S.add('fenn', Object.assign({ x: 668, face: -1 }, F));
    S.camSet(440, g - 70, 1.3); S.camTo(400, g - 50, 1.6, 200, 'lin'); S.place('灯笼集市', '三条死线交汇的旧换乘站', 130);
    S.go(rook, 264, 1.6, 'run'); S.go(kael, 294, 1.1, 'walk'); S.go(fenn, 322, 1.1, 'walk'); yield 90;
    S.frame([rook, moro, sable], { frames: 30, zmax: 2.4 }); yield* arrive(rook); rook.face = -1;
    yield* say(S, rook, '我们回来了！他丢了车又赢回来，欠了维斯娜一页，还差点被劈成两半！差点！', { shot: false, pose: 'cheer', cps: 17 });
    S.shot(moro, 'close', 0, 6); S.place('莫罗', '灯笼集市的站长', 120); yield 24;
    yield* arrive(kael); S.shot(moro, 2.6, 20, 14);
    yield* say(S, moro, '谢谢你……那个铜鼓。……两回。', { shot: false, pose: 'sit', keep: true, cps: 10 });
    S.shot(sable, 'close', 0, -6); sable.face = 1; yield 40;
    yield* say(S, sable, '原来你就是那个动静。', { shot: false });
    yield* say(S, kael, '我叫凯尔。', { shot: false, to: sable });
    yield* say(S, sable, '我知道。', { shot: 'close' });
    sable.face = -1; S.frame([sable, rook], { frames: 20, zmax: 2.6 });
    yield* say(S, sable, '鲁克。走了一天一夜。下次，派个分身回来报信。', { shot: false });
    yield* say(S, rook, '下次。（小声）萨布尔。管这个小组的。吓人。', { shot: false, cps: 16 });
    yield* say(S, sable, '我听见了。', { shot: false });
    yield* say(S, rook, '我们是夸你。', { shot: false, pose: 'cheer' });
    // the bowl, kept warm; three pairs of chopsticks
    S.pose(sable, 'reach'); S.camSet(192, g - 34, 4.4); S.camTo(192, g - 33, 4.7, 140, 'lin'); yield 90; S.pose(sable, 'idle');
    S.frame([kael, sable], { frames: 0, zmax: 3 }); kael.face = 1; S.go(kael, 196, 0.6, 'walk', 'reach'); yield 50;
    // the lamps go out, one by one, from the far end
    S.music('silence');
    for (let i = LX.length - 1; i >= 0; i--) { lan.on[i] = 0; S.sfx('blip', 300 + i * 20); if (i === LX.length - 4) S.camTo(400, g - 50, 1.5, 120, 'io'); lan.dark = Math.min(1, (LX.length - i) / LX.length); yield 12; }
    S.pose(kael, 'guard'); S.emote(kael, '!', 40); yield 50;
    yield* S.close(16);
  });

  // the market with its lamps out: the hut, the stalls, the dark, and a cold pool of light on everybody who matters
  function darkMarket(S, g) {
    const lan = lanterns(S, g, LX, {}); lan.on = LX.map(() => 0); lan.dark = 1;
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy); R(c, '#0a0808', X(96), Y(g - 64), 120, 64); R(c, '#2a1e24', X(97), Y(g - 63), 118, 62); R(c, '#0a0808', X(90), Y(g - 70), 132, 8); R(c, '#5a3a2a', X(91), Y(g - 69), 130, 6); R(c, '#1a2228', X(177), Y(g - 45), 28, 18); }, -1.5);
    S.props([['stall', 300, { w: 54, col: 'red', col2: 'cream', goods: 'pots', text: '面', z: -1 }], ['stall', 400, { w: 54, col: 'teal', col2: 'cream', goods: 'scrap', text: '绳', z: -1 }], ['stall', 520, { w: 54, col: 'gold', col2: 'cream', goods: 'fruit', text: '灯', z: -1 }], ['barrel', 620, { col: 'blue', z: -0.8 }]]);
    return lan;
  }
  function nightCast(S, g, F) {
    const lan = darkMarket(S, g);
    const kael = S.add('kael', Object.assign({ x: 236, face: 1, pose: 'guard' }, F)), rook = S.add('rook', Object.assign({ x: 262, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 292, face: 1 }, F));
    const moro = S.add('moro', { x: 136, y: g, flat: true, pose: 'sit', face: 1, z: 0.4 }), sable = S.add('sable', Object.assign({ x: 196, face: 1 }, F));
    // grey squad on the carriage roofs; Vesper on the nearest
    const RY = g - 62, sq = [['n1', 'enforcer', 380], ['n2', 'eliteenf', 440], ['n3', 'enforcer', 500], ['n4', 'eliteenf', 560], ['n5', 'enforcer', 620]].map(([id, sh, x], i) => S.add(id, { sheet: sh, x, y: RY, flat: true, face: -1, alpha: 0, z: -2.8, name: '夜巡队' }));
    const ves = S.add('vesper', { x: 330, y: RY, flat: true, face: -1, pose: 'kneel', alpha: 0, z: -2.8 });
    // her crimson scarf, trailing
    S.addDraw((c, cx, cy, t) => { if (ves.alpha < 0.3 || ves.hidden) return; const x = Math.round(ves.x - cx), y = Math.round(ves.y - 28 - cy); for (let k = 0; k < 14; k++) R(c, k % 3 ? '#a81a2a' : '#d8303a', x - ves.face * (2 + k * 2), y + Math.round(Math.sin(t * 0.12 + k * 0.6) * (k * 0.25)), 2, 2); }, -2.75);
    // the street is dark but never unreadable: each grey man carries a cold hand-lamp, and a pool of light sits on the people
    // who matter (it warms as Moro relights the lamps); a thin rim of moonlight down the street side of each body
    lan.dark = 0.72; const LT = { k: 1, w: 0 };
    S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter';
      for (const a of [kael, rook, fenn, sable, moro, ves]) { if (a.hidden || a.alpha < 0.3) continue; soft(c, a.x - cx, a.y - 22 - cy, 30, LT.w > 0.5 ? '#ffd8a0' : '#a8c4ff', 0.26 * LT.k); soft(c, a.x - cx, a.y - 40 - cy, 14, '#ffffff', 0.12 * LT.k); }
      for (const a of sq) { if (a.hidden || a.alpha < 0.3 || a.pose === 'fallen') continue; soft(c, a.x + a.face * 7 - cx, a.y - 16 - cy, 26, '#7ab8ff', 0.42 * LT.k); soft(c, a.x - cx, a.y - 24 - cy, 22, '#7ab8ff', 0.16 * LT.k); }
      c.globalCompositeOperation = 'source-over';
      for (const a of sq) { if (a.hidden || a.alpha < 0.3 || a.pose === 'fallen') continue; const lx = Math.round(a.x + a.face * 7 - cx), ly = Math.round(a.y - 16 - cy); R(c, '#0a0c14', lx - 2, ly - 3, 5, 6); R(c, '#cfe6ff', lx - 1, ly - 2, 3, 4); if ((t >> 2) % 5) R(c, '#ffffff', lx, ly - 1, 1, 2); }
    }, 4.2);
    const kun = { on: 0, x: 196, y: g - 30 }; S.addDraw((c, cx, cy) => { if (!kun.on) return; const x = Math.round(kun.x - cx), y = Math.round(kun.y - cy); R(c, '#2a0a4a', x - 4, y - 1, 9, 3); R(c, VIO, x - 3, y, 7, 1); soft(c, x, y, 6, '#c08aff', 0.6); }, 1);
    return { lan, kael, rook, fenn, moro, sable, RY, sq, ves, LT, kun };
  }
  // ================================================================== the Night Ward
  scene('e2_l1_raid', function* (S) {
    S.open('market', { fade: 10 }); S.bounds(60, 700); S.music('threat'); const g = S.gy(300), F = { y: g, flat: true };
    const { lan, kael, rook, fenn, moro, sable, RY, sq, ves, LT, kun } = nightCast(S, g, F);
    // people in the market run
    const ppl = [['p1', 'kid', 470], ['p2', 'tamsin', 520], ['p3', 'ganger', 570]].map(([id, sh, x]) => S.add(id, Object.assign({ sheet: sh, x, face: -1, z: -0.5 }, F)));
    S.frame([moro, sable, kael], { frames: 0, zmax: 2.6 }); yield 20;
    S.fork(function* () { for (const p of ppl) { p.face = 1; S.go(p, 760, 2.4, 'run'); yield 10; } });
    yield* say(S, sable, '莫罗。', { shot: false, cps: 9, hold: -10 });
    yield* rise(S, moro); moro.flat = false; moro.face = 1;
    S.music('battle'); S.shot(ves, 2.6, 0, 0); S.place('韦斯帕', '总监署夜巡队队长', 130); S.tween(ves, { alpha: 1 }, 20, 'lin'); sq.forEach(a => S.tween(a, { alpha: 1 }, 20, 'lin')); yield 30;
    yield* say(S, ves, '总监署夜巡队。来带走雷裂缝里逃出的实验体。其他人，不必受伤。', { shot: false, name: MV.nameOf('vesper') });
    // they drop off the roofs into the street
    sq.forEach((a, i) => { a.z = -0.2 - i * 0.05; S.fork(function* () { yield i * 6; S.jumpTo(a, a.x - 20, g, 14, 18, 'guard'); }); }); S.frame([kael, rook, P(430, g)], { frames: 30, zmax: 2.3 }); yield 50;
    S.frame([kael, ves], { frames: 20, zmax: 2.7 });
    yield* say(S, kael, '逃出来？从哪逃？', { shot: false, pose: 'guard', keep: true });
    yield* say(S, ves, '从哈尔西恩。', { shot: false });
    yield* say(S, kael, '我连哈尔西恩是什么都不知道！', { shot: false, pose: 'point', cps: 16 });
    S.shot(ves, 'close', 0, 0);
    yield* say(S, ves, '他们都这么说。', { shot: false });
    // three stars in a fan; the squad comes from three sides; a violet kunai from the window
    const stars = [0, 1, 2].map(k => ({ x: ves.x, y: RY - 24, on: 0 }));
    S.addDraw((c, cx, cy, t) => { for (const s of stars) { if (!s.on) continue; const x = Math.round(s.x - cx), y = Math.round(s.y - cy), a = (t >> 1) % 2; R(c, '#0a0a10', x - 2, y - 2, 5, 5); R(c, '#8a90a0', x - (a ? 2 : 0), y, a ? 5 : 1, 1); R(c, '#8a90a0', x, y - (a ? 0 : 2), 1, a ? 1 : 5); } }, 1);
    // first try: three stars in slow motion; he slaps two off his forearms, the third opens his sleeve
    S.frame([kael, ves], { frames: 0, zmax: 2.7 }); S.pose(ves, 'a1', 1); S.sfx('swing'); S.speed = 0.45; S.speedLines(true, '#c0c8ff');
    stars.forEach((s, k) => { s.on = 1; S.tween(s, { x: kael.x + 6 - k * 2, y: g - 30 + k * 7 }, 16 + k * 5, 'lin', () => { s.on = 0; }); }); S.camTo(kael.x + 30, g - 40, 3.0, 30, 'out'); yield 14;
    S.pose(kael, 'guard'); fx.spark(kael.x + 8, g - 30, GOLD, 8, 2); fx.slash(kael.x + 8, g - 30, 1, 1, GOLD, 18); S.sfx('block'); yield 5;
    fx.spark(kael.x + 7, g - 22, GOLD, 8, 2); S.sfx('block'); yield 5;
    S.speed = 1; S.speedLines(false); fx.spark(kael.x + 4, g - 16, RED, 6, 1.6); S.hit(kael, { col: RED, shake: 3, stop: 4 }); S.pose(kael, 'hurt'); yield* slide(kael, -10, 8); yield 8; S.pose(kael, 'guard');
    S.frame([kael, sq[0], sq[1]], { frames: 16, zmax: 2.6 }); sq.forEach((a, i) => S.go(a, 320 + i * 30, 1.6, 'run', 'guard')); yield 30;
    yield* S.close(14);
  });
  // (played: the grey squad in the dark street, js/story/boss-vesper.js)
  scene('e2_l2_between', function* (S) {
    S.open('market', { fade: 10 }); S.bounds(60, 700); S.music('battle'); const g = S.gy(300), F = { y: g, flat: true };
    const { lan, kael, rook, fenn, moro, sable, RY, sq, ves, LT, kun } = nightCast(S, g, F);
    lan.dark = 0.72; sq.forEach((a, i) => { a.alpha = 1; a.y = g; a.z = -0.2 - i * 0.05; a.x = 320 + i * 30; S.pose(a, 'guard'); }); ves.alpha = 1; ves.x = 330; S.pose(ves, 'kneel');
    S.frame([kael, sq[0], sq[1]], { frames: 0, zmax: 2.6 }); yield 24;
    S.frame([sable, kael, sq[0]], { frames: 8, zmax: 2.8 }); yield 8; sable.face = 1; S.pose(sable, 'a1', 1); S.sfx('zap'); kun.on = 1; S.tween(kun, { x: sq[0].x, y: g - 24 }, 10, 'lin'); yield 10; kun.on = 0; S.bolt(sq[0].x, g - 40, sq[0].x, g - 10, VIO); S.hit(sq[0], { col: VIO, shake: 3, stop: 6 }); S.knock(sq[0], 30, 12, 24, 'fallen'); sq[0].tremble = 1; yield 30; S.pose(sable, 'guard');
    // smoke where she was; she is behind Rook with the blade coming round
    S.music('silence'); fx.ring(ves.x, RY - 20, '#8a8aa0', 3, 18, 14); S.sfx('tele'); S.tween(ves, { alpha: 0 }, 6, 'lin'); yield 10;
    rook.face = 1; ves.x = rook.x + 24; ves.y = g; ves.z = 0.1; ves.face = -1; S.pose(ves, 'a2', 0); S.tween(ves, { alpha: 1 }, 6, 'lin'); fx.ring(ves.x, g - 20, '#8a8aa0', 3, 18, 14);
    S.cut([rook, ves], { zmax: 2.8 }); S.speed = 0.4; S.speedLines(true, '#c0c8ff'); rook.face = 1; S.emote(rook, '!', 30); yield 10;
    // he is between them before he knows it
    S.pose(kael, 'dash'); S.sfx('dash'); kael.face = 1; S.tween(kael, { x: ves.x - 18 }, 8, 'out'); S.tween(rook, { x: rook.x - 16 }, 8, 'out'); yield 10; rook.x = kael.x - 26; S.pose(kael, 'guard'); fx.spark(kael.x + 6, g - 24, GOLD, 8, 2); S.pose(ves, 'a2', 1); S.speed = 1; S.speedLines(false); S.sfx('perfect'); S.freeze = 10;
    S.cut([kael, ves], { zmax: 3.4 }); yield 24; S.jumpTo(ves, kael.x + 34, g, 10, 14, 'guard'); S.sfx('land'); yield 16; S.frame([kael, ves], { frames: 10, zmax: 3.2 });
    yield* say(S, ves, '让开。', { shot: false, cps: 9 });
    yield* say(S, kael, '不。', { shot: false, cps: 9 });
    yield* say(S, ves, '我不是来找他的。', { shot: false });
    S.shot(kael, 'xclose', 0, 2);
    yield* say(S, kael, '你也别想动他。', { shot: false, pose: 'guard', keep: true });
    yield* S.close(14);
  });
  // (played: Vesper, js/story/boss-vesper.js)
  scene('e2_l3_lamps', function* (S) {
    S.open('market', { fade: 10 }); S.bounds(60, 700); S.music('battle'); const g = S.gy(300), F = { y: g, flat: true };
    const { lan, kael, rook, fenn, moro, sable, RY, sq, ves, LT, kun } = nightCast(S, g, F);
    lan.dark = 0.72; sq.forEach((a, i) => { a.alpha = 1; a.y = g; a.z = -0.2 - i * 0.05; a.x = 320 + i * 30; S.pose(a, i ? 'guard' : 'fallen'); }); sq[0].x = 350; sq[0].tremble = 1;
    kael.x = 290; rook.x = 262; ves.alpha = 1; ves.x = 330; ves.y = g; ves.z = 0.1; ves.face = -1; S.pose(ves, 'guard'); S.pose(sable, 'guard'); fenn.x = 230;
    S.frame([rook, kael, ves], { frames: 0, zmax: 2.8 }); S.fork(function* () { for (let i = 0; i < 10; i++) { rook.y = g - (i % 2); yield 4; } rook.y = g; }); yield 60;
    // then Moro sighs; all down the street the shadows move and take the squad by the ankles
    S.shot(moro, 'close', 0, 4); yield 20;
    yield* say(S, moro, '……唉。', { shot: false, cps: 4, hold: 20 });
    const grab = { k: 0 }; S.addDraw((c, cx, cy, t) => { if (grab.k <= 0) return; const Y = Math.round(g - cy); for (const a of sq) { if (a.hidden || a.pose === 'fallen') continue; const X = Math.round(a.x - cx); for (let k = 0; k < 3; k++) { const sx = X - 30 - k * 18, len = Math.round((X - sx) * grab.k); LN(c, '#05030a', sx, Y + 1, sx + len, Y - (k === 1 ? 2 : 0), 2); } if (grab.k > 0.9) { R(c, '#05030a', X - 4, Y - 6, 9, 6); } } }, 0.5);
    S.music('lore'); S.frame(sq.filter(a => a.pose !== 'fallen'), { frames: 0, zmax: 2.5 }); S.tween(grab, { k: 1 }, 40, 'out'); S.sfx('tele'); sq.forEach(a => { if (a.pose !== 'fallen') { S.pose(a, 'stagger'); a.tremble = 1; } }); yield 50;
    // he walks out with a long brass taper and lights the lamps again, one and then the next: his ultimate
    const tp = hold(S, moro, { on: 1, dx: 6, dy: 20 }, 'taper');
    S.cutin('moro', 60, { art: 'ult_moro', side: 'l', col: '#9a7aff' }); S.aura(moro, '#9a7aff', 50); S.sfx('awaken'); yield 40;
    S.go(moro, 680, 1.0, 'walk'); S.fork(function* () { for (let i = 0; i < LX.length; i++) { while (moro.x < LX[i] - 4) yield 1; lan.on[i] = 1; LT.w = 1; S.sfx('blip', 600 + i * 30); lan.dark = Math.max(0, 0.72 * (1 - (i + 1) / LX.length)); fx.spark(LX[i], g - 54, '#ffcf6a', 4, 1); fx.ring(LX[i], g - 52, '#ffcf6a', 2, 14, 12); } });
    S.camSet(moro.x + 50, g - 44, 2.5); S.camTo(moro.x + 210, g - 44, 2.5, 160, 'lin'); yield 160;
    // she looks away from the boy, down the street, at the lamps coming back
    S.shot(ves, 'xclose', 0, 0); ves.face = 1; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 120, 'lin'); yield 90;
    // the wolf comes out of nowhere; she is gone in smoke, up on the roof; the lightning jumps man to man
    const wf = { on: 1, x: fenn.x, y: g, d: 1 }; S.addDraw((c, cx, cy, t) => { if (!wf.on) return; wolfDraw(c, Math.round(wf.x - cx), Math.round(wf.y - cy), 22, wf.d, { run: (t * 0.08) % 1, snarl: 1, t }); }, 0.6);
    S.cut([kael, ves], { zmax: 2.8 }); S.sfx('roar'); S.tween(wf, { x: ves.x - 10 }, 14, 'in'); yield 12; fx.ring(ves.x, g - 20, '#8a8aa0', 3, 18, 14); S.sfx('tele'); ves.x = 420; ves.y = RY; ves.z = -2.8; ves.face = -1; S.pose(ves, 'kneel');
    S.tween(wf, { x: 420, y: RY }, 18, 'out'); S.frame([P(320, g), P(500, RY)], { frames: 16, zmax: 2.4 }); yield 18;
    const up = sq.filter(a => a.pose !== 'fallen'); S.frame(up, { frames: 0, zmax: 2.4 }); S.speed = 0.4; S.speedLines(true, VIO); for (let i = 0; i < up.length - 1; i++) S.bolt(up[i].x, g - 24, up[i + 1].x, g - 24, VIO); S.sfx('zap'); S.sfx('heavy'); S.flash('#e8d8ff', 10); S.shake(5, 14);
    up.forEach((a, i) => { a.tremble = 0; S.hit(a, { col: VIO, shake: 2, stop: 3 }); fx.ring(a.x, g - 22, VIO, 3, 18, 12); if (a !== sq[1]) S.knock(a, 16 + i * 4, 14, 22, 'fallen'); }); fx.ring(ves.x, RY - 20, '#8a8aa0', 3, 18, 14); S.tween(ves, { alpha: 0 }, 8, 'lin'); S.freeze = 14; yield 30; S.speed = 1; S.speedLines(false); yield 30; wf.on = 0;
    // the squad down in the street, held; then the stationmaster's finishing line
    S.frame(sq, { frames: 0, zmax: 2.2 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin'); yield 50;
    S.shot(moro, 'close', 0, -8); S.aura(moro, '#9a7aff', 60); yield 20;
    yield* say(S, moro, MV.finishLine('moro', 1), { shot: false, cps: 10 });
    yield* say(S, sable, '鲁克！北梯！都走！', { shot: 'mid', cps: 16, pose: 'point' });
    // twenty Rooks, running every way at once
    const clones = []; for (let i = 0; i < 9; i++) { const a = S.add('rk' + i, Object.assign({ sheet: 'rook', x: rook.x + (i - 4) * 6, face: i % 2 ? 1 : -1, alpha: 0, z: 0.2 + i * 0.01, name: MV.nameOf('rook') }, F)); clones.push(a); S.tween(a, { alpha: 1 }, 10, 'lin'); }
    S.frame([P(200, g), P(360, g)], { frames: 10, zmax: 2.4 }); S.sfx('tele'); yield 12; clones.forEach((a, i) => S.go(a, i % 2 ? 700 : 60, 2.2 + (i % 3) * 0.3, 'run'));
    S.fork(function* () { yield 10; yield* S.say('rk2', '这边！不，这边！', { shot: false, name: MV.nameOf('rook'), cps: 18, hold: -20 }); });
    // Fenn's claws in the back of his shirt: round a pillar, into a black mouth in the wall
    S.go(fenn, 130, 2.4, 'run'); S.go(kael, 152, 2.4, 'run'); S.go(rook, 174, 2.4, 'run'); yield* arrive(fenn); fenn.face = 1;
    yield* say(S, fenn, '老鼠。费拉说，抓老鼠。', { shot: 'mid', cps: 13, hold: -10 });
    [fenn, kael, rook].forEach(a => S.go(a, -60, 2.6, 'run')); yield 16;
    // behind them the first grey man puts his foot down: snap
    const n2 = sq[1]; n2.tremble = 0; S.pose(n2, 'run'); n2.x = 200; S.cut([n2, P(150, g)], { zmax: 2.6 }); yield 10;
    const rope = { on: 1 }; S.addDraw((c, cx, cy) => { if (!rope.on) return; LN(c, '#c8b88a', Math.round(n2.x - cx), Math.round(n2.y - 2 - cy), Math.round(n2.x + 2 - cx), Math.round(g - 150 - cy), 1); }, 0.5);
    S.sfx('swing'); n2.flat = true; S.pose(n2, 'fall'); S.tween(n2, { y: g - 46 }, 12, 'out'); S.emote(n2, '!', 40); yield 30;
    S.fork(function* () { for (let i = 0; i < 20; i++) { n2.x = 200 + Math.sin(i * 0.5) * 4; yield 3; } }); yield 50;
    yield* S.close(16);
  });

  // ================================================================== the back gate of the Crusher Yard
  scene('e2_m_gate', function* (S) {
    S.open('yard', { fade: 16 }); S.bounds(300, 760); S.music('calm'); const g = S.gy(500), F = { y: g, flat: true }; S.tint('#04061a', 0.42, 1);
    S.props([['scrap', 340, { w: 60, h: 30, z: -2 }], ['car', 420, { col: 'rust', z: -2.2 }], ['barrel', 560, { col: 'rust', fire: true, z: -1 }], ['crate', 600, { n: 2, z: -1 }], ['scrap', 700, { w: 50, h: 26, z: -2, v: 5 }], ['sign', 640, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 58, z: -3 }]]);
    S.addDraw((c, cx, cy) => { const x = Math.round(470 - cx), y = Math.round(g - cy); R(c, '#0a0808', x - 2, y - 60, 5, 60); R(c, '#0a0808', x + 40, y - 60, 5, 60); for (let k = 0; k < 6; k++) R(c, '#3a3a44', x + 4 + k * 6, y - 56, 1, 56); R(c, '#3a3a44', x, y - 58, 44, 2); }, -0.9);
    const ct = cart(S, { x: 520, y: g, on: 1, full: 0, face: 1 });
    const rook = S.add('rook', Object.assign({ x: 560, face: -1, pose: 'cheer' }, F)), kael = S.add('kael', Object.assign({ x: 380, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 350, face: 1 }, F));
    const sable = S.add('sable', Object.assign({ x: 300, face: 1, alpha: 0 }, F)), moro = S.add('moro', Object.assign({ x: 276, face: 1, alpha: 0 }, F));
    S.camSet(470, g - 50, 1.8); S.place('粉碎场后门', '夜里', 120);
    S.fork(function* () { for (; ;) { ct.x = kael.x + 26; yield 1; } });
    S.go(kael, 494, 0.9, 'walk'); S.go(fenn, 450, 0.9, 'walk'); S.camTo(500, g - 46, 2.1, 160, 'lin'); yield 100; S.pose(rook, 'idle');
    S.tween(sable, { alpha: 1 }, 30, 'lin'); S.tween(moro, { alpha: 1 }, 30, 'lin'); S.go(sable, 420, 0.8, 'walk', 'idle'); S.go(moro, 392, 0.8, 'walk', 'idle'); yield* arrive(kael); yield* arrive(sable);
    kael.face = -1; S.frame([sable, kael], { frames: 30, zmax: 2.8 });
    yield* say(S, sable, '你。', { shot: false, cps: 8, hold: 10 });
    S.shot(kael, 'close', 0, -4); yield 40;
    S.frame([sable, kael], { frames: 0, zmax: 2.8 });
    yield* say(S, sable, '你没跑。', { shot: false });
    yield* say(S, kael, '他在我身后。', { shot: false });
    S.shot(sable, 'close', 0, 6); yield 50;
    yield* say(S, sable, '下次，跑。', { shot: false, cps: 9, hold: 10 });
    sable.face = -1; moro.face = -1; S.go(sable, 240, 0.8, 'walk'); S.go(moro, 214, 0.8, 'walk'); yield 40;
    S.frame([kael, rook, fenn], { frames: 40, zmax: 2.4 }); S.pose(kael, 'cheer'); S.fork(function* () { for (let i = 0; i < 10; i++) { kael.y = g - (i % 2); yield 6; } kael.y = g; }); yield 70; S.pose(kael, 'idle');
    yield* say(S, 'ferra', '你迟到了。', { name: MV.nameOf('ferra'), shot: false, cps: 10 });
    kael.face = 1; S.emote(kael, 'sweat', 50); S.emote(rook, 'sweat', 50); S.camTo(560, g - 46, 2.6, 60, 'io'); yield 70;
    yield* S.close(22);
  });

  // ================================================================== Vesper on a pipe above the market
  scene('e2_n_vesper', function* (S) {
    S.open('market', { fade: 20 }); S.bounds(60, 700); S.music('rain'); const g = S.gy(300);
    const lan = lanterns(S, g, LX, {});
    S.props([['stall', 300, { w: 54, col: 'red', col2: 'cream', goods: 'pots', text: '面', z: -1 }], ['stall', 400, { w: 54, col: 'teal', col2: 'cream', goods: 'scrap', text: '绳', z: -1 }], ['stall', 520, { w: 54, col: 'gold', col2: 'cream', goods: 'fruit', text: '灯', z: -1 }]]);
    const PY = g - 96; S.addDraw((c, cx, cy) => { const y = Math.round(PY - cy); R(c, '#0a0808', Math.round(60 - cx), y, 620, 8); R(c, '#3a3a44', Math.round(60 - cx), y + 1, 620, 6); R(c, '#5a5a66', Math.round(60 - cx), y + 1, 620, 1); }, 1.2);
    const ves = S.add('vesper', { x: 300, y: PY + 1, flat: true, pose: 'sit', face: 1, z: 1.3 });
    const sc = { k: 0 }; S.addDraw((c, cx, cy, t) => { const x = Math.round(ves.x - cx), y = Math.round(ves.y - 30 - cy); for (let k = 0; k < 14; k++) R(c, k % 3 ? '#a81a2a' : '#d8303a', x - 2 - k * 2 * (1 - sc.k) + k * sc.k, y + Math.round(Math.sin(t * 0.06 + k * 0.6) * (k * 0.2)) + Math.round(sc.k * k * 1.2), 2, 2); }, 1.35);
    // framed with the lit market under her, never larger than a mid shot
    S.camSet(400, g - 40, 1.6); S.camTo(ves.x + 30, g - 80, 1.9, 220, 'io'); yield 150;
    yield* say(S, ves, '报告：目标未带回。灯笼小组抵抗。目标有人护着。', { shot: false, cps: 13, push: 0 });
    S.camSet(ves.x + 10, PY - 8, 2.5); S.camTo(ves.x + 6, PY - 10, 2.65, 200, 'lin');
    yield* say(S, ves, '逃出来的，都会跑。', { shot: false, cps: 12, push: 0 });
    // below her, the street she watched: the lamps back on, the stall where the boy stood
    S.camSet(420, g - 40, 2.1); S.camTo(380, g - 52, 2.0, 200, 'lin');
    yield* say(S, ves, '丢下身边的人，跑。', { shot: false, cps: 12, push: 0 });
    S.camSet(ves.x - 20, g - 84, 2.0); S.camTo(ves.x - 14, g - 86, 2.15, 200, 'lin');
    yield* say(S, ves, '换我，我也跑。', { shot: false, cps: 10, push: 0, hold: 20 });
    S.camSet(ves.x + 40, PY + 20, 1.9); S.camTo(ves.x + 20, PY + 10, 2.1, 140, 'io'); yield 40; S.tween(sc, { k: 1 }, 50, 'io'); yield 50; S.camSet(ves.x + 6, PY - 10, 2.6); S.tween(sc, { k: 0 }, 50, 'io'); yield 40;
    yield* say(S, ves, '他没跑。', { shot: false, cps: 8, hold: 30 });
    S.tween(ves, { alpha: 0 }, 40, 'lin'); yield 40;
    yield* S.close(24);
  });

  // ================================================================== Interlude B: the furnace, the black notebook
  scene('e2_o_maren', function* (S) {
    S.open('enginecore', { fade: 24 }); S.bounds(60, 1000); S.music('lore'); const g = S.gy(400), F = { y: g, flat: true }; S.tint('#1a0804', 0.25, 1);
    const pst = pit(S, g, { heat: 0, heave: 0, lift: 0, palm: 0, can: null, pov: 0, bridge: 1 });
    const ashka = S.add('ashka', { x: AX, y: g - 6, flat: true, pose: 'kneeldown', face: -1 }); pst.ash = ashka;
    const maren = S.add('maren', { x: 700, y: g - 4, flat: true, face: 1 }), mc = hold(S, maren, { on: 1, dx: 8, dy: 12 }, 'can'), fl = hold(S, maren, { on: 0, dx: 8, dy: 18 }, 'flask');
    S.camSet(760, g - 50, 2.0); S.camTo(780, g - 40, 2.3, 220, 'lin'); S.place('熔炉底', '插曲 · 玛伦', 130);
    yield* S.walk(maren, AX - 40, 0.8, 'walk'); maren.face = 1; S.pose(maren, 'kneel'); maren.y = g - 6;
    S.frame([maren, ashka], { frames: 30, zmax: 3 });
    yield* say(S, ashka, '医生。', { shot: false, pose: 'kneeldown', keep: true, cps: 8 });
    yield* say(S, maren, '阿什卡。', { shot: false, pose: 'kneel', keep: true });
    mc.on = 0; S.pose(ashka, 'kneel'); yield 20; S.pose(ashka, 'reach'); yield 40; S.pose(ashka, 'kneel');
    yield* say(S, ashka, '清的。', { shot: false, pose: 'kneel', keep: true, cps: 8 });
    yield* say(S, maren, '码头的水。有人给水槽装了滤水器。', { shot: false, pose: 'kneel', keep: true });
    yield 16; S.shot(ashka, 'close', 0, 0);
    yield* say(S, ashka, '今天几号？', { shot: false, pose: 'kneel', keep: true });
    S.frame([maren, ashka], { frames: 0, zmax: 3.2 }); yield 30; S.pose(ashka, 'lookup'); yield 24;
    yield* say(S, ashka, '记下来。', { shot: false, pose: 'lookup', keep: true, cps: 8 });
    S.shot(ashka, 'close', 0, 0); S.pose(ashka, 'kneel');
    yield* say(S, ashka, '两天前，有个孩子朝格栅喊。嗓门大。说他会回来。为了我。', { shot: false, pose: 'kneel', keep: true, cps: 13 });
    yield* say(S, ashka, '我不信。可我想知道，他要多久才不来。', { shot: false, pose: 'kneel', keep: true, cps: 13 });
    S.frame([maren, ashka], { frames: 0, zmax: 3 }); yield 30;
    // the red flask; "Ashka. I'm sorry." She holds out her arm.
    fl.on = 1; S.shot(maren, 'close', 0, 6); yield 36;
    yield* say(S, maren, '阿什卡。对不起。', { shot: false, pose: 'kneel', keep: true, cps: 10 });
    S.frame([maren, ashka], { frames: 0, zmax: 3 }); S.pose(ashka, 'offer'); yield 50; S.pose(maren, 'reach'); yield 20; fl.on = 0; S.pose(maren, 'kneel'); S.pose(ashka, 'kneel');
    S.music('dread'); S.aura(ashka, '#ffffff', 100); S.tween(pst, { heat: 1, heave: 1 }, 30, 'lin'); S.shake(3, 60); S.sfx('awaken'); ashka.tremble = 1; yield 80;
    S.shot(ashka, 'close', 0, 0);
    yield* say(S, ashka, '两天。别数丢了。', { shot: false, pose: 'kneel', keep: true, cps: 10 });
    yield* say(S, maren, '不会。', { shot: false, pose: 'kneel', keep: true });
    ashka.tremble = 0; S.tween(pst, { heave: 0 }, 60, 'lin'); yield 30;
    // the black notebook: DOSES on one side, DAYS on the other
    const nb = { a: 0, n: 0 };
    S.overs.push(c => { if (nb.a <= 0) return; c.globalAlpha = nb.a; c.fillStyle = '#0a0808'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#e8e0cc'; c.fillRect(420, 110, 1080, 860); c.fillStyle = '#c8bca0'; for (let y = 220; y < 940; y += 64) c.fillRect(470, y, 980, 2);
      const L = ['六十号（阿什卡）。熔炉剂量，红色，双倍。', '腕、踝、腰的烧伤：已包扎。', '她问了日期。要我记下来。', '孩子许诺后的天数：2']; for (let i = 0; i < Math.min(L.length, nb.n); i++) MV.txt(c, L[i], 500, 260 + i * 128, 46, i === 3 ? '#4a1a22' : '#1a1420', { align: 'left', stroke: 0, max: 960 });
      c.globalAlpha = 1; });
    S.tween(nb, { a: 1 }, 30, 'lin'); yield 30; for (let i = 1; i <= 4; i++) { nb.n = i; S.sfx('blip', 500 + i * 80); yield i === 4 ? 150 : 80; }
    S.tween(nb, { a: 0 }, 30, 'lin'); yield 34; yield* S.close(24); yield 12;
    yield* S.toBeContinued('下一集 · 地表');
  });
  MV.ep2 = Object.assign(MV.ep2 || {}, { hold: function* () { }, still: function* () { } }, { rules, cart, wolfDraw, vexMorning, vexEvening, VXC, VB, docks, arm, CRX, darkMarket, lanterns, LX, R, LN, soft });
})();
