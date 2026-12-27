'use strict';
// Shattered Worlds — more crazy Versus stages (2026-12-26, the user: "create more fighting maps that are crazy, like dragons or
// voltage rotation or etc."). Built on js/crazy/crazy-core.js, whose first lines say how a stage is made; loaded after the
// first fifteen. Here: The Voltage Wheel, The Dragon Dance, Twister Alley. The rest are in crazy-titans.js.
(function () {
  const SW = window.SW, CZ = SW.crazy;
  if (!CZ) return;
  const V = SW.versus, art = SW.art, fx = SW.fx, FLOOR = CZ.FLOOR, T = CZ.T, W = CZ.W, H = CZ.H;
  // a zone only learns its width after its floor is baked (js/world.js), so every floor of the crazy stages that is painted
  // "from 0 to z.pw" came out empty: the gold, the tablecloth, the ice of the first fifteen as well. Told in time here.
  const _bake = art.bakeTiles; art.bakeTiles = function (z) { if (z && z.w && z.pw === undefined) { z.pw = z.w * T; z.ph = z.h * T; } return _bake.apply(this, arguments); };
  const R = CZ.rect, D = CZ.disc, E = CZ.ellipse, L = CZ.line, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor;
  const rnd = (a, b) => a + Math.random() * (b - a), h2 = (i, j) => CZ.hash(i, j, 3), c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), sign = v => (v < 0 ? -1 : 1);
  const above = (ctx, y, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, -40, W, y + 40); ctx.clip(); try { fn(); } finally { ctx.restore(); } };   // (nothing of it shows below the floor line)
  // a bolt between two points, thrown again every third frame; k: how bright
  function bolt(ctx, x0, y0, x1, y1, seed, amp, cols, wide) {
    const n = max(3, round(Math.hypot(x1 - x0, y1 - y0) / 13)), f = floor(SW.frame / 3), P = [[x0, y0]], nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < n; i++) { const u = i / n, a = (h2(i * 7 + seed, f) - 0.5) * 2 * amp * (1 - abs(u - 0.5) * 0.8); P.push([x0 + (x1 - x0) * u + nx / l * a, y0 + (y1 - y0) * u + ny / l * a]); }
    P.push([x1, y1]); (cols || ['#2a4ad8', '#6ac8ff', '#ffffff']).forEach((c, j) => { const w = [5, 3, 1][j] * (wide || 1); for (let i = 1; i < P.length; i++) L(ctx, c, round(P[i - 1][0]), round(P[i - 1][1]), round(P[i][0]), round(P[i][1]), round(w)); });
    return P;
  }

  // ======================================================================================================
  // 16. THE VOLTAGE WHEEL
  // ======================================================================================================
  const HUB = [304, FLOOR - 92], R0 = 62, R1 = 146, ARMS = 3, VOLT = ['#2a3ae0', '#5ac8ff', '#ffffff'];
  const COP = ['#2a1208', '#6a3014', '#a85a24', '#e09448', '#ffd89a'], STL = ['#0c1220', '#1e2a40', '#3a4c6a', '#647c9c', '#a8c0d8'];
  function sphere(ctx, x, y, r, C) { D(ctx, C[0], x, y, r + 1); D(ctx, C[1], x, y, r); D(ctx, C[2], x - r * 0.12, y - r * 0.15, r * 0.82); D(ctx, C[3], x - r * 0.25, y - r * 0.3, r * 0.52); D(ctx, C[4], x - r * 0.35, y - r * 0.42, max(1, r * 0.22)); }
  // one steel arm of the rotor: a lattice boom, ribbed insulators, a copper ball at R0 and one at R1
  function boom(ctx, hx, hy, a, live) {
    const c = cos(a), s = sin(a), at = (r, o) => [round(hx + c * r - s * o), round(hy + s * r + c * o)], ln = (col, r, o, r2, o2, w) => { const p = at(r, o), q = at(r2, o2); L(ctx, col, p[0], p[1], q[0], q[1], w); };
    ln(STL[0], 12, 0, R1, 0, 9); ln(STL[1], 12, 3, R1 - 6, 2, 2); ln(STL[3], 12, -3, R1 - 6, -2, 2);
    for (let r = 16; r < R1 - 10; r += 10) { ln(STL[2], r, -3, r + 9, 3, 1); ln(STL[2], r + 9, 3, r + 10, -3, 1); }
    ln(STL[4], 12, -4, R1 - 6, -3, 1);
    for (let i = 0; i < 4; i++) { ln(COP[0], R0 - 16 + i * 4, -6, R0 - 16 + i * 4, 6, 3); ln('#d8c8b0', R0 - 16 + i * 4, -5, R0 - 16 + i * 4, 4, 2); ln('#ffffff', R0 - 16 + i * 4, -5, R0 - 16 + i * 4, -3, 1); }
    const p = at(R0, 0), q = at(R1, 0); sphere(ctx, p[0], p[1], 6, COP); sphere(ctx, q[0], q[1], 9, COP); if (live) { D(ctx, '#bfeaff', q[0], q[1], 5); D(ctx, '#ffffff', q[0], q[1], 3); }
    return [p, q];
  }
  // what stands still, painted once: the stator (a ring of iron with copper windings) and the mast that carries the hub
  let STAT = null;
  function stator() {
    if (STAT) return STAT; const [c, x] = SW.canvas(360, 360), hx = 180, hy = 180, fy = 180 + FLOOR - HUB[1];
    for (const [rr, col] of [[27, STL[0]], [26, STL[2]], [25, STL[3]], [24, STL[2]], [23, STL[1]], [22, STL[1]], [21, STL[1]], [20, STL[0]]]) art.ring(x, col, hx, hy, R1 + rr);
    for (let i = 0; i < 48; i++) { const a = i * TAU / 48; D(x, STL[0], hx + cos(a) * (R1 + 23.5), hy + sin(a) * (R1 + 23.5), 1); }
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + 0.06; for (let k = -2; k <= 2; k++) { const q = a + k * 0.026, p = r => [hx + cos(q) * (R1 + r), hy + sin(q) * (R1 + r)], u = p(15), v = p(31); L(x, COP[0], u[0], u[1], v[0], v[1], 4); } for (let k = -2; k <= 2; k++) { const q = a + k * 0.026, p = r => [hx + cos(q) * (R1 + r), hy + sin(q) * (R1 + r)], u = p(16), v = p(30), m = p(27); L(x, COP[k < 0 ? 3 : k ? 1 : 2], u[0], u[1], v[0], v[1], 2); if (k === -1) L(x, COP[4], m[0], m[1], v[0], v[1], 1); } }
    for (const k of [-1, 1]) { L(x, STL[0], hx + k * 8, hy, hx + k * 34, fy, 7); L(x, STL[2], hx + k * 8, hy, hx + k * 34, fy, 4); L(x, STL[3], hx + k * 8 - 1, hy, hx + k * 34 - 1, fy, 1); }
    for (let i = 1; i < 5; i++) { const u = i / 5, w = 8 + 26 * u, y = hy + (fy - hy) * u; L(x, STL[2], hx - w, y, hx + w, y, 2); if (i < 4) { const w2 = 8 + 26 * (i + 1) / 5, y2 = hy + (fy - hy) * (i + 1) / 5; L(x, STL[1], hx - w, y, hx + w2, y2, 1); L(x, STL[1], hx + w, y, hx - w2, y2, 1); } }
    return (STAT = c);
  }
  CZ.add('cz_voltage', {
    name: 'The Voltage Wheel',
    twist: 'A giant rotor turns in the middle. When its arms go live, lightning sweeps round: jump inside it or keep clear.',
    theme: { style: 'plate', a: '#3a4458', b: '#2c3548', top: '#647c9c', hi: '#a8c0d8', deep: '#101624', plat: '#4a5a78', sky: ['#070a1c', '#3a2a6a'], haz: '#5ac8ff', win: ['#5ac8ff', '#ffd89a'] },
    es: { 'The Voltage Wheel': 'La Rueda de Voltaje', 'A giant rotor turns in the middle. When its arms go live, lightning sweeps round: jump inside it or keep clear.': 'Un rotor gigante gira en el centro. Cuando sus brazos se cargan, el rayo barre el lugar: salta hacia dentro o apártate.', 'HIGH VOLTAGE': 'ALTO VOLTAJE' },
    zh: { 'The Voltage Wheel': '电压巨轮', 'A giant rotor turns in the middle. When its arms go live, lightning sweeps round: jump inside it or keep clear.': '巨大的转子在中央旋转。转臂通电时，闪电横扫全场：跳进内圈，或者躲开。', 'HIGH VOLTAGE': '高压警告' },
    tiles(z) { z.plat(1, 10, 5); z.plat(32, 10, 5); },
    plats: () => [CZ.plat(HUB[0] - 28, HUB[1] - 13, 56, 'hub')],
    paint(x, r) {
      CZ.sky(x, [[0, '#05071a'], [60, '#0c1030'], [120, '#1c1a4c'], [170, '#36286c'], [206, '#5a3c84'], [236, '#7a5290'], [300, '#8a6494']]);
      CZ.stars(x, r, 60, 512, 70, ['#ffffff', '#a8c0f0']);
      // the storm turns round the wheel: rings of cloud, lit violet from inside
      CZ.pixels(x, 0, 0, 512, 214, (px, py) => {
        const dx = (px - 256) / 1.9, dy = py - 78, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = CZ.fbm(d / 26 + a * 1.4, a * 2.2 + d / 70, 5, 4), k = n * 1.25 - 0.36 - abs(d - 74) / 190;
        if (k < 0.1) return null; const lit = c1((74 - d) / 74) * 0.5 + (dy < 0 ? 0.12 : 0) + (n - 0.5) * 0.9;
        return CZ.ramp(['#0e1034', '#1e1c50', '#3a2e78', '#5e4a9c', '#9a82c8', '#d8c8f0'], 0.16 + k * 0.5 + lit * 0.45, px, py);
      });
      // mountains, and pylons marching along them with their cables
      const hill = (b, a, f, p, col, top) => { const fn = xx => b - a * CZ.noise(xx * f, p, 2) - a * 0.4 * CZ.noise(xx * f * 3.1, p + 4, 2); CZ.ridge(x, col, fn, 300); for (let xx = 0; xx < 512; xx++) R(x, top, xx, round(fn(xx)), 1, 1); return fn; };
      const f1 = hill(212, 46, 0.012, 1, '#1a1c48', '#34346e');
      const pylon = (px, py, s, col, lit) => { const w = 9 * s, h = 58 * s; L(x, col, px - w, py, px - 1.5 * s, py - h, 1); L(x, col, px + w, py, px + 1.5 * s, py - h, 1); for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, a = w * (1 - u) + 1.5 * s * u, b = w * (1 - v) + 1.5 * s * v; L(x, col, px - a, py - h * u, px + b, py - h * v, 1); L(x, col, px + a, py - h * u, px - b, py - h * v, 1); } for (const [yy, ww] of [[0.98, 10], [0.84, 14], [0.7, 11]]) { L(x, col, px - ww * s, py - h * yy, px + ww * s, py - h * yy, 1); R(x, lit, px - ww * s, py - h * yy + 1, 1, 2 * s); R(x, lit, px + ww * s, py - h * yy + 1, 1, 2 * s); } R(x, '#ff5a5a', px, py - h - 1, 1, 1); return [px, py - h * 0.84, 14 * s]; };
      const cable = (a, b, col, sag) => { for (const s of [-1, 1]) { let ox = a[0] + s * a[2], oy = a[1]; for (let i = 1; i <= 24; i++) { const u = i / 24, nx = a[0] + s * a[2] + (b[0] + s * b[2] - a[0] - s * a[2]) * u, ny = a[1] + (b[1] - a[1]) * u + sin(u * PI) * sag; L(x, col, ox, oy, nx, ny, 1); ox = nx; oy = ny; } } };
      const P1 = [-20, 60, 142, 224, 306, 388, 470, 540].map(px => pylon(px, f1(max(0, min(511, px))) + 3, 0.6, '#2a2c62', '#8a9ad8')); for (let i = 1; i < P1.length; i++) cable(P1[i - 1], P1[i], '#2a2c62', 7);
      const f2 = hill(238, 34, 0.02, 7, '#12133a', '#2a2a62'); const P2 = [-40, 92, 232, 366, 500, 600].map(px => pylon(px, f2(max(0, min(511, px))) + 4, 1.15, '#0c0e2c', '#6ac8ff')); for (let i = 1; i < P2.length; i++) cable(P2[i - 1], P2[i], '#0c0e2c', 14);
      // the power house: tall lit windows, a row of coils on its roof
      R(x, '#0a0c26', 0, 226, 512, 80); for (let i = 0; i < 32; i++) { const bx = i * 16 + 3, on = r() < 0.72; R(x, on ? '#3a5ab0' : '#141838', bx, 234, 9, 16); if (on) { R(x, '#7ab8f0', bx + 1, 235, 3, 14); R(x, '#d8f4ff', bx + 1, 235, 1, 6); } R(x, '#0a0c26', bx, 241, 9, 1); }
      for (let i = 0; i < 16; i++) { const bx = i * 34 + 8; for (let k = 0; k < 5; k++) { R(x, k % 2 ? COP[1] : COP[2], bx, 214 + k * 2, 8, 2); } D(x, COP[2], bx + 4, 211, 3); D(x, COP[4], bx + 3, 210, 1); }
    },
    floor(x, z, r) {   // a grated steel deck over glowing bus bars
      R(x, STL[1], 0, FLOOR, z.pw, 48); R(x, STL[4], 0, FLOOR, z.pw, 1); R(x, STL[3], 0, FLOOR + 1, z.pw, 2); R(x, STL[0], 0, FLOOR + 3, z.pw, 1);
      for (let i = 0; i < z.pw; i += 12) { R(x, (i / 12) % 2 ? '#d8a020' : '#1a1a20', i, FLOOR + 4, 12, 4); for (let k = 0; k < 4; k++) R(x, (i / 12) % 2 ? '#1a1a20' : '#d8a020', i + 12 - k, FLOOR + 4 + k, 1, 1); }
      R(x, STL[0], 0, FLOOR + 8, z.pw, 1);
      for (let yy = 0; yy < 5; yy++) for (let i = 0; i < z.pw; i += 6) { R(x, STL[0], i + (yy % 2) * 3, FLOOR + 11 + yy * 4, 4, 2); R(x, STL[2], i + (yy % 2) * 3, FLOOR + 13 + yy * 4, 4, 1); }
      for (const yy of [FLOOR + 33, FLOOR + 41]) { R(x, COP[1], 0, yy, z.pw, 4); R(x, COP[3], 0, yy, z.pw, 1); for (let i = 8; i < z.pw; i += 32) { R(x, '#d8c8b0', i, yy - 2, 4, 8); R(x, '#8a7a6a', i + 3, yy - 2, 1, 8); } }
      // the pit the wheel turns in, in front of the deck's edge
      E(x, STL[0], HUB[0], FLOOR + 2, 120, 2);
      CZ.eachPlat(z, (px, py, pw) => { x.clearRect(px, py, pw, T); R(x, STL[0], px, py, pw, 7); R(x, STL[2], px, py, pw, 5); R(x, STL[4], px, py, pw, 1); for (let i = 0; i < pw; i += 8) { R(x, (i / 8) % 2 ? '#d8a020' : '#1a1a20', px + i, py + 5, 8, 2); } for (const ex of [px + 6, px + pw - 10]) { for (let k = 0; k < (FLOOR - py - 7) / 6; k++) { R(x, k % 2 ? '#d8c8b0' : '#8a7a6a', ex, py + 7 + k * 6, 4 + (k % 2) * 2, 6); } } });
    },
    init(s) { if (s.c.a === undefined) s.c.a = Math.random() * TAU; s.c.dir = Math.random() < 0.5 ? 1 : -1; s.c.w = s.c.w || 0.011 * s.c.dir; s.c.h = CZ.timer(() => 230 + Math.random() * 120, 80, 330, 260); s.c.cool = [0, 0]; s.c.zap = []; },
    tick(s, z, on) {
      const c = s.c, h = c.h; if (!h) return;
      if (on) {
        const ev = CZ.step(h);
        if (ev === 'warn') { CZ.banner(s, 'HIGH VOLTAGE', '#5ac8ff', 90); CZ.sfx('charge'); }
        if (ev === 'go') { CZ.sfx('zap'); CZ.sfx('explode'); fx.shake(4, 14); }
        if (ev === 'end') c.dir = -c.dir;   // it always comes back the other way
      } else if (h.run) h.run = false;
      c.w += ((h.run ? 0.0215 : 0.01) * c.dir - c.w) * 0.035; c.a = (c.a + c.w) % TAU;
      if (on && h.run && h.k > 6 && h.k < h.runT - 6) for (const f of CZ.fightersF()) {
        const p = f.p; if (s.ct < (c.cool[f.i] || 0)) continue; const px = p.x - HUB[0], py = p.y - 16 - HUB[1];
        for (let i = 0; i < ARMS; i++) {
          const a = c.a + i * TAU / ARMS, u = px * cos(a) + py * sin(a), v = -px * sin(a) + py * cos(a); if (u < R0 - 4 || u > R1 + 8 || abs(v) > 12) continue;
          c.cool[f.i] = s.ct + 55; CZ.hit(f, { dmg: 8, kx: sign(px || 1) * 3.4, ky: -4.6, stun: 26, down: true, srcX: HUB[0] }); c.zap.push([p.x, p.y - 16, s.ct]); CZ.spark(p.x, p.y - 16, '#bfeaff', 14, 3.4); CZ.sfx('zap'); break;
        }
      }
      c.zap = c.zap.filter(q => s.ct - q[2] < 14);
      if (h.warn > 0 && h.warn % 6 === 0) { const a = c.a + floor(rnd(0, ARMS)) * TAU / ARMS; CZ.spark(HUB[0] + cos(a) * R1, HUB[1] + sin(a) * R1, '#bfeaff', 4, 2); }
      if (h.run && s.ct % 3 === 0) { const i = floor(rnd(0, ARMS)), a = c.a + i * TAU / ARMS, r = rnd(R0, R1), y = HUB[1] + sin(a) * r; if (y < FLOOR) CZ.part({ x: HUB[0] + cos(a) * r, y, vx: rnd(-1, 1), vy: rnd(-1.4, 0.4), g: 0.08, life: 22, max: 22, col: Math.random() < 0.5 ? '#ffffff' : '#5ac8ff', s: 1 }); }
    },
    bot(p, f, s) {   // an arm about to come round: jump into the middle, or run out past the end of it
      const c = s.c, h = c.h; if (!h || !(h.run || (h.warn > 0 && h.warn < 20)) || !CZ.heeds(f, h)) return;
      const dx = p.x - HUB[0], dy = p.y - 16 - HUB[1], r = Math.hypot(dx, dy); if (r > R1 + 14 || r < R0 - 10) return;
      let t = 999; const w = h.run ? 0.0215 : 0.0215; for (let i = 0; i < ARMS; i++) { let d = (Math.atan2(dy, dx) - (c.a + i * TAU / ARMS)) * c.dir; d = ((d % TAU) + TAU) % TAU; t = min(t, d / w); }
      if (t > 26) return;
      if (abs(dx) < 62) { if (t < 15 && p.onGround) { CZ.quiet(); CZ.press('jump'); CZ.hold(-sign(dx) * (abs(dx) > 14 ? 1 : 0)); } }
      else { CZ.quiet(); CZ.hold(sign(dx)); if (t < 9) CZ.press('dash'); }
    },
    back(ctx, s, cx, cy) {
      const hx = HUB[0] - cx, hy = HUB[1] - cy, h = s.c.h || {}, live = h.run, f = SW.frame;
      above(ctx, FLOOR - cy, () => {
        if (live || h.warn > 0) { ctx.globalAlpha = live ? 0.2 + 0.08 * (f % 4 < 2) : 0.08; D(ctx, '#2a3ae0', hx, hy, R1 + 12); ctx.globalAlpha = live ? 0.16 : 0.06; D(ctx, '#5ac8ff', hx, hy, R0 + 34); ctx.globalAlpha = 1; }
        ctx.drawImage(stator(), round(hx) - 180, round(hy) - 180);
        if (live) for (let i = 0; i < 24; i++) if ((floor(f / 3) + i) % 4 === 0) { const a = i * TAU / 24 + 0.06; for (let k = -1; k <= 1; k++) L(ctx, k ? '#5ac8ff' : '#ffffff', hx + cos(a + k * 0.036) * (R1 + 16), hy + sin(a + k * 0.036) * (R1 + 16), hx + cos(a + k * 0.036) * (R1 + 29), hy + sin(a + k * 0.036) * (R1 + 29), 2); }
      });
    },
    mid(ctx, s, cx, cy) {
      const hx = HUB[0] - cx, hy = HUB[1] - cy, c = s.c, h = c.h || {}, live = h.run, fy = FLOOR - cy;
      above(ctx, fy + 4, () => {
        // the way it will sweep, while it warns
        if (h.warn > 0 && CZ.blink(h, 16)) for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + SW.frame * 0.01 * c.dir; for (const rr of [R0, R1]) R(ctx, '#5ac8ff', round(hx + cos(a) * rr), round(hy + sin(a) * rr), 2, 1); }
        for (let i = 0; i < ARMS; i++) boom(ctx, hx, hy, c.a + i * TAU / ARMS, live || (h.warn > 0 && CZ.blink(h, 10)));
      });
      // the hub itself: a cage of iron with the charge spinning inside it, and the walkway on top
      D(ctx, STL[0], hx, hy, 21); D(ctx, STL[2], hx, hy, 19); D(ctx, STL[0], hx, hy, 14); D(ctx, live ? '#2a3ae0' : '#141c40', hx, hy, 13); if (live) { D(ctx, '#5ac8ff', hx, hy, 9); D(ctx, '#ffffff', hx, hy, 5); } else D(ctx, '#2a4a90', hx, hy, 6);
      for (let i = 0; i < 8; i++) { const a = c.a * 2 + i * TAU / 8; L(ctx, STL[3], hx + cos(a) * 14, hy + sin(a) * 14, hx + cos(a) * 19, hy + sin(a) * 19, 2); } art.ring(ctx, STL[4], hx, hy, 19);
    },
    drawPlat(ctx, p, x, y) { R(ctx, STL[0], x, y, p.w, 7); R(ctx, STL[2], x + 1, y, p.w - 2, 5); R(ctx, STL[4], x, y, p.w, 1); for (let i = 0; i < p.w; i += 8) R(ctx, (i / 8) % 2 ? '#d8a020' : '#1a1a20', x + i, y + 4, 8, 2); },
    front(ctx, s, cx, cy) {
      const hx = HUB[0] - cx, hy = HUB[1] - cy, c = s.c, h = c.h || {}, fy = FLOOR - cy;
      if (h.run || (h.warn > 0 && h.warn < 34 && SW.frame % 5 < 2)) above(ctx, fy + 3, () => {
        for (let i = 0; i < ARMS; i++) {
          const a = c.a + i * TAU / ARMS, x0 = hx + cos(a) * R0, y0 = hy + sin(a) * R0, x1 = hx + cos(a) * R1, y1 = hy + sin(a) * R1; if (!h.run) { bolt(ctx, x0, y0, x1, y1, i * 31, 5, ['#1a2a90', '#5ac8ff'], 0.6); continue; }
          bolt(ctx, x0, y0, x1, y1, i * 31, 9, VOLT); bolt(ctx, x0, y0, x1, y1, i * 31 + 9, 13, ['#3a6af0', '#bfeaff'], 0.4);
          bolt(ctx, x1, y1, hx + cos(a - c.dir * 0.16) * (R1 + 16), hy + sin(a - c.dir * 0.16) * (R1 + 16), i * 17 + 3, 6, ['#2a3ae0', '#ffffff'], 0.5);
          if (y1 > fy - 6) { const gx = hx + (fy - hy) / Math.tan(a || 0.001); if (abs(gx - hx) < R1) { E(ctx, '#5ac8ff', gx, fy, 12, 2); E(ctx, '#ffffff', gx, fy, 6, 1); for (let k = 0; k < 5; k++) R(ctx, k % 2 ? '#ffffff' : '#ffd89a', round(gx + (h2(k, SW.frame) - 0.5) * 30), round(fy - h2(k + 9, SW.frame) * 14), 1, 2); } }
        }
      });
      for (const q of c.zap || []) { const X = q[0] - cx, Y = q[1] - cy; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + q[2]; bolt(ctx, X, Y, X + cos(a) * 24, Y + sin(a) * 24, k * 5 + q[2], 6, ['#2a3ae0', '#ffffff'], 0.5); } }
    }
  });

  // ======================================================================================================
  // long bodies: the two dragons here, the hydra's necks in crazy-titans.js. Every slice is sculpted once per size and
  // angle (js/sculpt.js) and then only copied; a dark line runs round the whole body, not round each slice
  // ======================================================================================================
  const WY = CZ.wyrm = {}, mod = (a, n) => ((a % n) + n) % n;
  const M = (kind, ramp, o) => Object.assign({ kind, ramp }, o || {});
  WY.SK = {
    red: { n: 'czred', hide: M('scale', ['#160406', '#4a0c10', '#841a16', '#c0301c', '#ec5a2a', '#ff9a4a', '#ffd89a'], { len: 4, amp: 1 }), dark: M('scale', ['#160406', '#2e080c', '#560f12', '#841a16', '#b0301e', '#d8582c'], { len: 4, amp: 0.8 }), belly: M('plain', ['#2a1404', '#8a5410', '#c4861c', '#f2b838', '#ffde78', '#fff6cc']), fin: M('plain', ['#6a1006', '#e8500e', '#ff9a24', '#ffcc4a', '#fff0a0', '#ffffff']), horn: M('bone', ['#2a1404', '#8a5a14', '#c89028', '#f4c44c', '#ffe898', '#ffffff'], { amp: 0.5 }), eye: '#fff6cc', glow: ['#5a0e06', '#e8500e', '#ffbe3c', '#fff6cc'], tooth: '#ffffff', whisker: false, line: '#160406', wh: ['#8a5410', '#ffde78'] },
    frost: { n: 'czfrost', hide: M('scale', ['#070e24', '#16305e', '#2a5a9a', '#4c90cc', '#86c6ee', '#c6ecff', '#ffffff'], { len: 4, amp: 1 }), dark: M('scale', ['#070e24', '#10204a', '#1e4278', '#32669e', '#589aca', '#98d2f4'], { len: 4, amp: 0.8 }), belly: M('plain', ['#141c36', '#56668a', '#90a6c2', '#c6dcea', '#eefaff', '#ffffff']), fin: M('plain', ['#123068', '#2a78c8', '#66c4f4', '#b4f0ff', '#ffffff', '#ffffff']), horn: M('bone', ['#10182e', '#465a80', '#86a2c4', '#c2dcee', '#f0fcff', '#ffffff'], { amp: 0.5 }), eye: '#fff6a0', glow: ['#06163a', '#1a6ad8', '#6ad4ff', '#f4ffff'], tooth: '#ffffff', whisker: false, line: '#070e24', wh: ['#2a78c8', '#dff8ff'] }
  };
  const flat = {}, fl = c => flat[c] || (flat[c] = { kind: 'plain', ramp: [c, c] });
  // a slice: r its radius, a the way the body runs there; fin 0 none, 1 a spine, 2 the long mane behind the head; back: the dark line's own
  // pass; up: which side the belly is on (1 as for a body flying right, -1 left; without it, by the angle)
  WY.slice = function (C, r, a, fin, back, far, up) {
    const S = SW.sculpt, n = 24, i = mod(round(a / TAU * n), n), w = r * 6 + 10;
    return S.get(['czs', C.n, r, i, fin, back ? 1 : 0, far ? 1 : 0, up || 0].join(), w, w, w / 2, w / 2, () => {
      const A = i / n * TAU; S.rotate(A); if (up ? up < 0 : cos(A) < -0.01) S.scale(1, -1); const g = back ? 1.5 : 0, dk = far ? -0.24 : 0, L1 = fin === 2 ? 2.5 : 1.95;
      const spines = m => { if (fin) for (let k = 0; k < fin; k++) S.group(m, { sm: 0, z: -4 + k, dark: dk - k * 0.08, sd: k }, () => S.cap((0.15 - k * 0.55) * r, -0.5 * r, 0.42 * r + g, (-1.05 - k * 0.6) * r - g, -(L1 - k * 0.35) * r - g, 0.5 + g)); };
      if (back) { spines(fl(C.line)); S.group(fl(C.line), { sm: 0 }, () => S.cap(-0.8 * r, 0, r + g, 0.8 * r, 0, r + g)); return; }
      spines(C.fin);
      S.group(C.hide, { sm: 0, dark: dk, sd: 3, pat: (x, y) => (y > r * 0.4 ? [C.belly, dk + (mod(x / 3, 1) < 0.34 ? -0.3 : 0)] : 0) }, () => S.cap(-0.8 * r, 0, r, 0.8 * r, 0, r, { dir: PI }));
    }, { edge: false });
  };
  // a leg folded under the body: k 0-2 its swing
  WY.leg = function (C, a, k, far) {
    const S = SW.sculpt, n = 24, i = mod(round(a / TAU * n), n);
    return S.get(['czl', C.n, i, k, far ? 1 : 0].join(), 76, 76, 38, 38, () => {
      const A = i / n * TAU, sw = (k - 1) * 0.3, dk = far ? -0.26 : 0; S.rotate(A); if (cos(A) < -0.01) S.scale(1, -1); S.translate(0, 6); S.rotate(sw);
      S.group(C.hide, { sm: 3, dark: dk, sd: 9 }, () => { S.cap(0, 0, 7.5, -9, 9, 5); S.cap(-9, 9, 4.6, 3, 16, 3.4); S.ell(5, 17, 4.4, 3.4, 0.2); });
      for (let q = 0; q < 3; q++) { const b = -0.1 + q * 0.62; S.group(C.dark, { sm: 0, z: 2 + q, dark: dk }, () => S.cap(6, 17, 2.4, 6 + cos(b) * 8, 17 + sin(b) * 6, 1.5)); S.poly([[6 + cos(b) * 7, 15.4 + sin(b) * 6], [6 + cos(b) * 7, 18.6 + sin(b) * 6], [6 + cos(b) * 14, 18.5 + sin(b) * 9]], far ? '#b0a488' : '#fffbe4'); }
      S.group(C.fin, { sm: 0, z: -2, dark: dk }, () => S.cap(-10, 8, 2.6, -21, 5, 0.4));   // the tuft at the elbow
    });
  };
  WY.tail = function (C, a, k) {
    const S = SW.sculpt, n = 24, i = mod(round(a / TAU * n), n);
    return S.get(['czt', C.n, i, k].join(), 80, 80, 40, 40, () => { const A = i / n * TAU; S.rotate(A); if (cos(A) < -0.01) S.scale(1, -1); for (let q = 0; q < 5; q++) { const b = PI + (q - 2) * 0.36 + (k - 1) * 0.14, l = 30 - abs(q - 2) * 6; S.group(C.fin, { sm: 0, z: 5 - abs(q - 2), sd: q, dark: -abs(q - 2) * 0.08 }, () => S.cap(cos(b) * 4, sin(b) * 4, 3.6, cos(b) * l, sin(b) * l, 0.4)); } S.group(C.hide, { sm: 1, z: 8 }, () => S.cap(4, 0, 3.4, -5, 0, 2.6)); });
  };
  // the whole body. P: [x, y, angle] on the screen for slice 0 (the neck) to n - 1 (the tail's tip), R its radii; o { from, to, tail, legs, far, flip, t }
  WY.body = function (ctx, P, Rr, C, o) {
    o = o || {}; const S = SW.sculpt, n = P.length, a = max(0, o.from || 0), b = min(n - 1, o.to === undefined ? n - 1 : o.to), see = q => q[0] > -70 && q[0] < W + 70, t = o.t || 0, fin = i => (o.plain ? 0 : i < 6 ? 2 : i % 2 ? 0 : 1);
    if (o.legs) for (const l of o.legs) if (l >= a && l <= b && see(P[l])) { const q = P[l]; S.blit(ctx, WY.leg(C, q[2], mod(floor(t / 9) + l + 1, 4) % 3, true), q[0] + cos(q[2]) * 9, q[1] + sin(q[2]) * 9, 1); }
    if (o.tail && b === n - 1 && see(P[n - 1])) { const q = P[n - 1]; S.blit(ctx, WY.tail(C, q[2], mod(floor(t / 8), 4) % 3), q[0], q[1], 1); }
    for (let i = b; i >= a; i--) if (see(P[i])) S.blit(ctx, WY.slice(C, Rr[i], P[i][2], fin(i), true, false, o.flip), P[i][0], P[i][1], 1);
    for (let i = b; i >= a; i--) if (see(P[i])) S.blit(ctx, WY.slice(C, Rr[i], P[i][2], fin(i), false, o.far, o.flip), P[i][0], P[i][1], 1);
    if (o.legs) for (const l of o.legs) if (l >= a && l <= b && see(P[l])) { const q = P[l]; S.blit(ctx, WY.leg(C, q[2], mod(floor(t / 9) + l, 4) % 3, false), q[0], q[1], 1); }
  };
  // the head on its neck: a the way it looks, s its size, jaw 0-1. Returns where its mouth is
  WY.head = function (ctx, x, y, a, s, jaw, C, t) {
    const S = SW.sculpt, dir = cos(a) < 0 ? -1 : 1; let rot = dir < 0 ? PI - a : a; rot = mod(rot + PI, TAU) - PI; rot = round(rot / 0.2) * 0.2;
    const c = SW.beasts.dragonHead(s, { jaw, rot, t }, C); S.blit(ctx, c, x, y, dir);
    const at = (u, v) => [x + dir * (cos(rot) * u - sin(rot) * v) * s, y + (sin(rot) * u + cos(rot) * v) * s];
    if (C.wh) for (let k = 0; k < 2; k++) { let p = at(0.93, -0.02 + k * 0.05), q = p; for (let i = 1; i <= 9; i++) { const u = i / 9, e = at(0.93 + 0.12 * sin(u * 3) - u * u * (1.25 + k * 0.2), 0.02 + sin(u * 5 - t * 0.09 + k * 1.4) * 0.16 * u + (k ? 0.36 : -0.34) * u); L(ctx, i < 6 ? C.wh[1] : C.wh[0], round(q[0]), round(q[1]), round(e[0]), round(e[1]), i < 4 ? 2 : 1); q = e; } void p; }
    return at(0.62, 0.1 + jaw * 0.08);
  };
  // a closed path through points, smooth and measured: at(d) is [x, y] d pixels along it
  WY.loop = function (pts) {
    const n = pts.length, Q = []; let l = 0; const X = [], Y = [];
    for (let i = 0; i < n; i++) { const a = pts[mod(i - 1, n)], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n]; for (let k = 0; k < 40; k++) { const t = k / 40, t2 = t * t, t3 = t2 * t; Q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
    Q.push(Q[0]); let nx = 0; for (let i = 1; i < Q.length; i++) { const p = Q[i - 1], q = Q[i], s = Math.hypot(q[0] - p[0], q[1] - p[1]); while (nx <= l + s) { const u = s ? (nx - l) / s : 0; X.push(p[0] + (q[0] - p[0]) * u); Y.push(p[1] + (q[1] - p[1]) * u); nx += 2; } l += s; }
    return { len: l, at(d) { d = mod(d, l) / 2; const i = min(X.length - 1, floor(d)), j = (i + 1) % X.length, f = d - i; return [X[i] + (X[j] - X[i]) * (j ? f : 0), Y[i] + (Y[j] - Y[i]) * (j ? f : 0)]; } };
  };
  // a stream of breath from (x0, y0) to (x1, y1): tongues of it racing along, white hot (or cold) in the middle
  WY.breath = function (ctx, x0, y0, x1, y1, w, cols, seed) {
    const l = Math.hypot(x1 - x0, y1 - y0), n = max(2, round(l / 3)), ux = (x1 - x0) / (l || 1), uy = (y1 - y0) / (l || 1), t = SW.frame;
    for (let k = 0; k < cols.length; k++) for (let i = 0; i <= n; i++) { const u = i / n, f = 1 - k / cols.length, q = CZ.noise(i * 0.35 - t * 0.55, k * 3 + seed, 2), ww = w * (0.3 + 0.7 * Math.pow(u, 0.6)) * f * (0.62 + q * 0.75), off = (CZ.noise(i * 0.22 - t * 0.4, k + seed + 9, 5) - 0.5) * w * 0.8 * f; if (k === 0 && q < 0.22) continue; D(ctx, cols[k], x0 + ux * l * u - uy * off, y0 + uy * l * u + ux * off, max(1, ww)); }
  };

  // ======================================================================================================
  // 17. THE DRAGON DANCE
  // ======================================================================================================
  const RED = WY.SK.red, FROST = WY.SK.frost, MID = 304, NSL = 40, SP = 9;
  const RAD = Array.from({ length: NSL }, (_, i) => (i < 3 ? 9 + i : i < 24 ? 12 : max(3, round(12 - (i - 23) * 0.56))));
  const FIRE = ['#8a1a0a', '#e8500e', '#ff9a24', '#ffdc6a', '#ffffff'], ICE = ['#123a8a', '#2a86dc', '#6ad0ff', '#c4f2ff', '#ffffff'];
  // the low way through the arena winds round the other dragon's; the high way back meets it head-on
  const lowY = (x, s) => 150 + s * 17 * cos((x - MID) * TAU / 300), way = s => { const P = []; for (let x = -70; x <= 678; x += 34) P.push([x, lowY(x, s)]); P.push([716, 120], [712, 78]); for (let x = 660; x >= -52; x -= 44) P.push([x, 58 - s * 13 * cos((x - MID) * TAU / 420)]); P.push([-104, 78], [-108, 120]); return P; };
  let WAY = null;
  const ways = () => WAY || (WAY = [WY.loop(way(1)), WY.loop(way(-1))]);
  // where slice i of dragon d is in the world; u: how far round (0-1); the frost dragon flies the mirror of the way
  const spot = (d, u, i, t) => { const w = ways()[d], p = w.at(u * w.len - i * SP), q = w.at(u * w.len - i * SP - 6); let x = p[0], y = p[1], a = Math.atan2(p[1] - q[1], p[0] - q[0]); if (d) { x = MID * 2 - x; a = PI - a; } const wob = min(1, i / 9) * 3.4 * sin(i * 0.42 - t * 0.07 + d * 2); return [x - sin(a) * wob, y + cos(a) * wob, a]; };
  let UC = 0;   // the point of the way where the two are face to face, 92 px either side of the middle
  const meetAt = () => { if (UC) return UC; const w = ways()[0]; for (let d = w.len * 0.5; d < w.len; d += 2) { const p = w.at(d); if (p[1] < 90 && p[0] < MID + 104) { UC = d / w.len; break; } } return UC; };
  CZ.add('cz_dance', {
    name: 'The Dragon Dance',
    twist: 'Two dragons fly through the arena. Ride on their backs. When they meet face to face, keep out of the middle.',
    theme: { style: 'plate', a: '#5a6078', b: '#484e66', top: '#a8a8b4', hi: '#ece4d8', deep: '#1c2036', plat: '#3a6a6a', sky: ['#232c4c', '#ffe6c0'], haz: '#ff9a24', win: ['#ffd24a', '#ff8a30'] },
    es: { 'The Dragon Dance': 'La Danza de los Dragones', 'Two dragons fly through the arena. Ride on their backs. When they meet face to face, keep out of the middle.': 'Dos dragones cruzan la arena. Móntate en sus lomos. Cuando se encuentren cara a cara, aléjate del centro.', 'THE DRAGONS CLASH': 'LOS DRAGONES CHOCAN' },
    zh: { 'The Dragon Dance': '双龙之舞', 'Two dragons fly through the arena. Ride on their backs. When they meet face to face, keep out of the middle.': '两条巨龙在场中穿行。你可以站上龙背。当双龙正面相遇时，快离开中央。', 'THE DRAGONS CLASH': '双龙对决' },
    tiles(z) { z.plat(2, 11, 5); z.plat(31, 11, 5); },
    plats: () => { const P = []; for (let d = 0; d < 2; d++) for (let j = 0; j < 7; j++) P.push(CZ.plat(-200, 0, 28, 'drake', { d, j, alive: false })); return P; },
    paint(x, r) {
      CZ.sky(x, [[0, '#1e2644'], [44, '#303c62'], [90, '#52628a'], [130, '#868eaa'], [164, '#c0b0b4'], [194, '#eecbac'], [222, '#ffe4bc'], [300, '#fff0d4']]);
      D(x, '#ffd49a', 148, 178, 30); D(x, '#ffe6b8', 148, 178, 25); D(x, '#fff8e4', 148, 178, 19);   // the sun behind the mist
      for (let i = 0; i < 22; i++) { const w = 40 + r() * 130 | 0, sx = r() * 512 - 30 | 0, sy = 96 + r() * 92 | 0; R(x, sy < 130 ? '#7a84a6' : '#f8d8b8', sx, sy, w, 1); R(x, sy < 130 ? '#9aa2bc' : '#fff0d8', sx + 10, sy + 1, w - 26, 1); }
      // towers of stone standing in the mist, three rows deep, pines on their heads
      const pine = (px, py, s, C) => { R(x, C[0], px, py - 6 * s, max(1, s), 6 * s + 1); for (let k = 0; k < 3; k++) { const w = (7 - k * 1.7) * s, ox = (k % 2 ? 2 : -2) * s, yy = py - (4 + k * 3.4) * s; E(x, C[0], px + ox, yy, w, 1.4 * s + 0.6); E(x, C[1], px + ox - s, yy - s * 0.7, w * 0.72, 0.8 * s); } };
      const tower = (cx, top, w, C, seed, foot, P) => {
        const hw = py => w * (0.78 + 0.34 * CZ.noise(py / 17, seed, 3) + 0.12 * CZ.noise(py / 4, seed + 5, 3)) + (py - top) * 0.05, lean = py => 5 * (CZ.noise(py / 40, seed + 2, 1) - 0.5) * 2;
        CZ.pixels(x, cx - w * 1.6 - 8, top, w * 3.2 + 16, foot - top, (px, py) => {
          const dx = px - cx - lean(py), h = hw(py) * min(1, 0.45 + (py - top) / 7 * 0.55); if (abs(dx) > h) return null; const fade = (py - (foot - 62)) / 62; if (fade > 0 && CZ.bayer(px, py) < fade) return null;
          const col = CZ.noise(px / 2.6, py / 30 + seed, seed), crack = CZ.noise(px / 7, py / 9, seed + 8); let k = 0.62 - dx / h * 0.34 + (col - 0.5) * 0.62 - (crack > 0.72 ? 0.22 : 0) - (py - top) / 400; if (py - top < 3) k += 0.3; return CZ.ramp(C, k, px, py);
        });
        for (let i = 0; i < 4; i++) pine(cx - w * 0.7 + i * w * 0.46 + r() * 3, top + 2 + abs(i - 1.5) * 1.4, P[2] * (0.8 + r() * 0.5), P); for (let i = 0; i < 3; i++) { const yy = top + 18 + r() * 60, sd = r() < 0.5 ? -1 : 1; pine(cx + sd * hw(yy) * 0.9, yy, P[2] * 0.7, P); }
      };
      const far = ['#747e9c', '#868eaa', '#9ea2b8', '#bcb6c0'], mid2 = ['#48567a', '#5e6a8c', '#7a849e', '#a09ca8', '#c8bcb4'], near = ['#1e2844', '#303c5c', '#4a5676', '#6c7690', '#98988e', '#d0bca0'];
      [[34, 128, 9], [96, 112, 11], [206, 122, 8], [262, 104, 12], [330, 124, 9], [402, 110, 12], [478, 126, 9]].forEach(([a, b, c], i) => tower(a, b, c, far, i * 3 + 1, 250, ['#5e6a8a', '#76809c', 0.7]));
      for (let i = 0; i < 60; i++) R(x, r() < 0.5 ? '#f4d8bc' : '#ffe8c8', r() * 540 - 30 | 0, 196 + r() * 40 | 0, 30 + r() * 90 | 0, 1);
      [[58, 96, 17], [300, 116, 15], [372, 84, 19], [500, 104, 16]].forEach(([a, b, c], i) => tower(a, b, c, mid2, i * 5 + 40, 276, ['#38466a', '#54648a', 1]));
      for (let i = 0; i < 60; i++) R(x, r() < 0.5 ? '#f0d0b4' : '#ffecd0', r() * 540 - 30 | 0, 222 + r() * 40 | 0, 30 + r() * 100 | 0, 1);
      [[-2, 58, 27], [450, 70, 29]].forEach(([a, b, c], i) => tower(a, b, c, near, i * 7 + 80, 300, ['#141e38', '#2c4450', 1.5]));
      for (let i = 0; i < 70; i++) R(x, r() < 0.5 ? '#e8c8b0' : '#fff0d8', r() * 540 - 30 | 0, 250 + r() * 46 | 0, 40 + r() * 100 | 0, 2);
    },
    floor(x, z, r) {   // the terrace on the highest tower: worn flags, a frieze of coils along its face
      const ST2 = ['#1c2036', '#343a54', '#4e5570', '#70768e', '#a0a2b0', '#ece4d8'];
      R(x, ST2[2], 0, FLOOR, z.pw, 48); R(x, ST2[5], 0, FLOOR, z.pw, 1); R(x, ST2[4], 0, FLOOR + 1, z.pw, 2); R(x, ST2[3], 0, FLOOR + 3, z.pw, 2); R(x, ST2[0], 0, FLOOR + 5, z.pw, 1);
      for (let i = 0; i < z.pw; i += 38) { R(x, ST2[2], i, FLOOR + 1, 1, 4); R(x, ST2[1], i + 1, FLOOR + 1, 1, 4); }
      CZ.pixels(x, 0, FLOOR + 6, z.pw, 22, (px, py) => {   // the frieze: one long coil after another, cut into the stone
        const u = mod(px, 76) - 38, v = py - (FLOOR + 17), d = Math.hypot(u, v * 1.5), a = Math.atan2(v * 1.5, u), sp = mod(d / 5.2 - a / TAU, 1), wave = abs(v - 8 * sin(px * TAU / 76)) < 2.2 && abs(u) > 15; const cut = d < 15 ? sp < 0.36 : wave, lit = d < 15 ? sp >= 0.36 && sp < 0.56 : abs(v - 1.6 - 8 * sin(px * TAU / 76)) < 2.6 && abs(u) > 15;
        return cut ? ST2[1] : lit ? ST2[4] : CZ.ramp([ST2[1], ST2[2], ST2[3]], 0.5 + (CZ.noise(px / 5, py / 4, 4) - 0.5) * 0.7, px, py);
      });
      R(x, ST2[0], 0, FLOOR + 28, z.pw, 1); R(x, ST2[4], 0, FLOOR + 29, z.pw, 1);
      for (let yy = 0; yy < 18; yy++) for (let xx = 0; xx < z.pw; xx++) { const b = mod(xx + (yy > 8 ? 17 : 0), 34) < 1 || yy === 8; R(x, b ? ST2[0] : CZ.ramp([ST2[0], ST2[1], ST2[2]], 0.75 - yy / 26, xx, FLOOR + 30 + yy), xx, FLOOR + 30 + yy, 1, 1); }
      CZ.eachPlat(z, (px, py, pw) => {   // two pavilions: you stand on the ridge of the roof
        x.clearRect(px, py, pw, T); const c = px + pw / 2, G = ['#0e2a30', '#1c4a4c', '#2f706a', '#58a08c', '#a4d8b8'], RD = ['#2a0a0c', '#6a1a18', '#a83424', '#dc6a3c'];
        for (const ex of [px + 6, px + pw - 11]) { R(x, RD[0], ex - 1, py + 16, 7, FLOOR - py - 16); R(x, RD[1], ex, py + 16, 5, FLOOR - py - 16); R(x, RD[2], ex, py + 16, 2, FLOOR - py - 16); R(x, RD[3], ex, py + 16, 1, FLOOR - py - 16); R(x, ST2[0], ex - 3, FLOOR - 4, 11, 4); R(x, ST2[3], ex - 2, FLOOR - 4, 9, 2); }
        R(x, RD[0], px - 2, py + 15, pw + 4, 5); R(x, RD[2], px - 1, py + 16, pw + 2, 2); for (let i = 4; i < pw; i += 12) { R(x, '#ffd24a', px + i, py + 16, 4, 2); R(x, '#8a5410', px + i, py + 18, 4, 1); }
        for (let k = 0; k < 13; k++) { const w = pw / 2 - 2 + k * k * 0.07 + k * 0.3, up = 0; for (let i = -Math.ceil(w); i <= w; i++) { const g = mod(i, 6), t = k / 13; R(x, G[k > 10 ? 1 : g < 1 ? 0 : g < 3 ? (t < 0.5 ? 4 : 3) : 2], c + i, py + 3 + k + up, 1, 1); } }
        for (const s of [-1, 1]) { const ex = c + s * (pw / 2 + 12); for (let i = 0; i < 9; i++) R(x, i < 3 ? '#ffd24a' : G[2], ex - s * i - (s > 0 ? 0 : 1), py + 13 - (i < 6 ? 6 - i : 0), 2, 3); }   // the corners turn up
        R(x, G[0], px, py + 2, pw, 2); R(x, G[3], px, py, pw, 3); R(x, G[4], px, py, pw, 1); for (let i = 3; i < pw; i += 7) R(x, G[1], px + i, py + 1, 1, 2);
        for (const s of [-1, 1]) { const ex = c + s * (pw / 2 - 3); D(x, '#8a5410', ex, py - 2, 3); D(x, '#ffd24a', ex, py - 2, 2); R(x, '#fff6cc', ex - 1, py - 4, 1, 1); }
      });
    },
    init(s) { s.c.u = s.c.u === undefined ? 0.1 : s.c.u; s.c.v = 1.7; s.c.h = { warn: 0, warnT: 118, run: false, k: 0, runT: 74, heed: null }; s.c.mk = { warn: 0, xs: [MID], heed: null }; s.c.hit = new Set(); s.c.cool = 0; },
    move: () => 0,
    after(a, s) {   // walking along a back: the next part is a little higher or lower
      if (a.swPlat && a.swPlat.kind === 'drake') { a.drT = s.ct; return; }
      if (!(s.ct - a.drT <= 3) || a.vy < 0 || a.swDrop > 0 || a.dead || a.onGround) return;
      for (const p of s.plats) if (p.alive && p.kind === 'drake' && a.x > p.x - 2 && a.x < p.x + p.w + 2 && a.y - p.y > -9 && a.y - p.y < 13) { a.y = p.y; a.vy = 0; a.onGround = true; a.onPlat = true; a.swPlat = p; a.drT = s.ct; return; }
    },
    tick(s, z, on) {
      const c = s.c, h = c.h; if (!h) return; const uc = meetAt(), len = ways()[0].len, was = c.u, slow = h.warn > 0 || h.run;
      c.v += ((slow ? 0.17 : 1.7) - c.v) * 0.09; c.u = mod(c.u + c.v / len, 1);
      if (on && !slow && was < uc && c.u >= uc) { h.warn = h.warnT; h.heed = null; c.mk.heed = null; CZ.banner(s, 'THE DRAGONS CLASH', '#ffd27a', 100); CZ.sfx('roar'); fx.shake(2, 20); }
      if (!on) { h.warn = 0; h.run = false; s.marks = null; }
      else if (h.warn > 0) { c.mk.warn = h.warn; s.marks = c.mk; if (--h.warn === 0) { h.run = true; h.k = 0; c.hit = new Set(); s.marks = null; CZ.sfx('explode'); fx.shake(6, 22); fx.flash('#ffffff', 5, 0.35); } }
      else if (h.run) {
        if (++h.k >= h.runT) h.run = false;
        else {
          if (h.k > 3 && h.k < h.runT - 10) for (const f of CZ.fightersF()) { const p = f.p; if (c.hit.has(p) || abs(p.x - MID) > 33 || p.y < 70) continue; c.hit.add(p); const d = sign(p.x - MID || (f.i ? 1 : -1)); CZ.hit(f, { dmg: 11, kx: d * 5, ky: -5.2, stun: 28, down: true, srcX: MID }); CZ.spark(p.x, p.y - 16, d < 0 ? '#c4f2ff' : '#ffdc6a', 14, 3.4); }
          for (let i = 0; i < 2; i++) { const sd = Math.random() < 0.5 ? -1 : 1; CZ.part({ x: MID + sd * rnd(4, 30), y: FLOOR - 3, vx: sd * rnd(1, 4), vy: -rnd(1, 4), g: 0.16, life: 30, max: 30, col: sd < 0 ? (i ? '#c4f2ff' : '#6ad0ff') : (i ? '#ffdc6a' : '#ff9a24'), s: 2 }); }
        }
      }
      for (const p of s.plats) if (p.kind === 'drake') {
        const i = 5 + p.j * 3, a = spot(p.d, c.u, i, s.ct), b = spot(p.d, c.u, i + 3, s.ct), dx = abs(a[0] - b[0]), l = min(a[0], b[0]), ok = dx > 17 && l > -60 && l < z.pw + 40, y = (a[1] + b[1]) / 2 - 11;
        if (!ok) { if (p.alive) { p.alive = false; CZ.drop(p); } continue; }
        if (!p.alive) { p.alive = true; p.x = round(l); p.y = round(y); } p.w = dx + 3; CZ.place(p, l - 1, y);
      }
    },
    drawPlat() { /* the dragons are drawn whole, in mid */ },
    back(ctx, s, cx, cy) {   // mist drifting between the towers, birds, two fire bowls
      for (let i = 0; i < 9; i++) { const w = 90 + (i * 37) % 80, mx = mod(i * 97 + SW.frame * (0.12 + (i % 3) * 0.07), W + 220) - 130 - cx * 0.15, my = 176 + (i * 23) % 44; ctx.globalAlpha = 0.34; R(ctx, '#fff0dc', round(mx), my, w, 2); R(ctx, '#ffe4c8', round(mx) + 14, my + 2, w - 34, 2); } ctx.globalAlpha = 1;
      for (const bx of [140, 468]) { const X = bx - cx, y = FLOOR - cy; R(ctx, '#1a1008', X - 2, y - 14, 5, 14); R(ctx, '#8a5410', X - 1, y - 14, 2, 14); E(ctx, '#1a1008', X, y - 16, 11, 5); E(ctx, '#a86a1c', X, y - 17, 10, 4); E(ctx, '#ffd24a', X, y - 19, 9, 2); for (let i = 0; i < 9; i++) { const q = CZ.noise(i * 1.7, SW.frame * 0.16, 3), hh = round((10 - abs(i - 4) * 2) * (0.5 + q)); R(ctx, '#e8500e', X - 9 + i * 2, y - 19 - hh, 2, hh); R(ctx, '#ffbe3c', X - 9 + i * 2, y - 19 - round(hh * 0.55), 2, round(hh * 0.55)); } }
    },
    mid(ctx, s, cx, cy) {
      const c = s.c, h = c.h; if (!h || !SW.sculpt || !SW.beasts) return; const t = SW.frame, P = [0, 1].map(d => Array.from({ length: NSL }, (_, i) => { const q = spot(d, c.u, i, s.ct || 0); return [q[0] - cx, q[1] - cy, q[2]]; }));
      const k = h.warn > 0 ? 1 - h.warn / h.warnT : h.run ? 1 : 0, fade = h.run ? c1((h.runT - h.k) / 14) : 1, jaw = k > 0 ? min(1, k * 2.4) * (h.run ? max(0.3, fade) : 1) : 0.12 + 0.1 * sin(t * 0.05), legs = [8, 21];
      // red flies behind on the upward turns of the two ways and in front on the others, so the bodies wind round each other
      const over = i => cos((P[0][i][0] + cx - MID) * TAU / 300 + PI / 2) > 0, runs = []; let i0 = 0; for (let i = 1; i <= NSL; i++) if (i === NSL || over(i) !== over(i0)) { runs.push([i0, i - 1, over(i0)]); i0 = i; }
      for (const q of runs.slice().reverse()) if (!q[2]) WY.body(ctx, P[0], RAD, RED, { from: q[0], to: min(NSL - 1, q[1] + 1), tail: true, legs, t });
      WY.body(ctx, P[1], RAD, FROST, { tail: true, legs, t: t + 13 });
      for (const q of runs.slice().reverse()) if (q[2]) WY.body(ctx, P[0], RAD, RED, { from: q[0], to: min(NSL - 1, q[1] + 1), tail: true, legs, t });
      const mouths = [RED, FROST].map((C, d) => { const q = P[d][0]; return q[0] > -90 && q[0] < W + 90 ? WY.head(ctx, q[0] + cos(q[2]) * 6, q[1] + sin(q[2]) * 6, q[2], 46, jaw, C, t + d * 40) : null; });
      if (k <= 0 || !mouths[0] || !mouths[1]) return;
      const X = MID - cx, Y = (mouths[0][1] + mouths[1][1]) / 2, fy = FLOOR - cy;
      if (h.warn > 0) {
        for (let d = 0; d < 2; d++) { const m = mouths[d], C = d ? ICE : FIRE; for (let i = 0; i < 10; i++) { const u = mod(i / 10 + t * 0.03, 1), a = i * 2.4 + d; R(ctx, C[3], round(m[0] + cos(a) * (1 - u) * 34), round(m[1] + sin(a) * (1 - u) * 26), 2, 2); } D(ctx, C[2], m[0], m[1], 2 + k * 6); D(ctx, C[4], m[0], m[1], 1 + k * 3); }
        if (k > 0.45) { const g = (k - 0.45) / 0.55, sh = (SW.frame % 4 < 2 ? 1 : 0); WY.breath(ctx, mouths[0][0], mouths[0][1], mouths[0][0] + (X - mouths[0][0]) * min(1, g * 2.2), mouths[0][1] + (Y - mouths[0][1]) * min(1, g * 2.2), 4 + g * 5, FIRE, 1); WY.breath(ctx, mouths[1][0], mouths[1][1], mouths[1][0] + (X - mouths[1][0]) * min(1, g * 2.2), mouths[1][1] + (Y - mouths[1][1]) * min(1, g * 2.2), 4 + g * 5, ICE, 7); if (g > 0.45) { const rr = 5 + g * 11 + sh; D(ctx, '#e8500e', X + 3, Y, rr); D(ctx, '#2a86dc', X - 3, Y, rr); D(ctx, '#ffffff', X, Y, rr * 0.62); } }
        if (CZ.blink(h, 14)) { const w = 33; ctx.globalAlpha = 0.32; R(ctx, '#ffdc6a', X, Y + 10, w, fy - Y - 10); R(ctx, '#6ad0ff', X - w, Y + 10, w, fy - Y - 10); ctx.globalAlpha = 1; R(ctx, '#ff9a24', X, fy - 2, w, 2); R(ctx, '#6ad0ff', X - w, fy - 2, w, 2); }
      }
    },
    front(ctx, s, cx, cy) {   // what falls out of the clash: fire on one side, ice on the other
      const c = s.c, h = c.h; if (!h || !h.run) return; const X = MID - cx, fy = FLOOR - cy, q0 = spot(0, c.u, 0, s.ct), q1 = spot(1, c.u, 0, s.ct), Y = (q0[1] + q1[1]) / 2 - cy + 6, fade = c1((h.runT - h.k) / 14), top = Y, bot = min(fy, Y + h.k * 22), f = SW.frame;
      above(ctx, fy + 2, () => {
        const w = 32 * fade;
        for (let y = top; y < bot; y += 2) { const n = CZ.noise(y * 0.12 - f * 0.9, 1, 4), m = CZ.noise(y * 0.12 - f * 0.9, 9, 4), g = 0.55 + 0.45 * (y - top) / max(1, fy - top), a = w * g * (0.6 + n * 0.6), b = w * g * (0.6 + m * 0.6);
          R(ctx, FIRE[1], X, y, a, 2); R(ctx, FIRE[2], X, y, a * 0.76, 2); R(ctx, FIRE[3], X, y, a * 0.46, 2); R(ctx, ICE[1], X - b, y, b, 2); R(ctx, ICE[2], X - b * 0.76, y, b * 0.76, 2); R(ctx, ICE[3], X - b * 0.46, y, b * 0.46, 2); R(ctx, '#ffffff', X - 5 * fade - n * 4, y, 10 * fade + n * 4 + m * 4, 2); }
        for (let i = 0; i < 12; i++) { const u = mod(h2(i, 3) + f * 0.05 * (1 + h2(i, 5)), 1), y = top + (bot - top) * u, sd = i % 2 ? 1 : -1, xx = X + sd * w * (0.25 + h2(i, 9) * 0.8); if (sd < 0) { L(ctx, '#ffffff', xx, y - 7, xx, y + 5, 2); R(ctx, '#6ad0ff', xx + 2, y - 4, 1, 7); } else { D(ctx, '#ff9a24', xx, y, 3); D(ctx, '#fff0a0', xx, y + 1, 1); R(ctx, '#e8500e', xx - 1, y - 9, 2, 6); } }
        if (bot >= fy) { const g = 1 + 0.12 * sin(f * 0.9); E(ctx, FIRE[1], X + 20, fy, 40 * fade * g, 6 * fade); E(ctx, ICE[1], X - 20, fy, 40 * fade * g, 6 * fade); E(ctx, FIRE[3], X + 14, fy, 28 * fade, 4 * fade); E(ctx, ICE[3], X - 14, fy, 28 * fade, 4 * fade); E(ctx, '#ffffff', X, fy, 24 * fade, 3 * fade); for (let i = 0; i < 9; i++) { const sd = i % 2 ? 1 : -1, xx = X + sd * (14 + h2(i, 2) * 44), hh = (6 + h2(i, floor(f / 3)) * 20) * fade; if (sd < 0) { for (let q = 0; q < hh; q++) R(ctx, q > hh * 0.6 ? '#ffffff' : '#9adcff', round(xx - (1 - q / hh) * 3), round(fy - q), max(1, round((1 - q / hh) * 6)), 1); } else { R(ctx, '#e8500e', xx - 3, fy - hh, 6, hh); R(ctx, '#ffdc6a', xx - 1, fy - hh * 0.7, 3, hh * 0.7); } } }
        const br = 17 * fade + sin(f * 0.7) * 2; D(ctx, FIRE[1], X + 4, Y, br + 4); D(ctx, ICE[1], X - 4, Y, br + 4); D(ctx, '#ffffff', X, Y, br); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + f * 0.13, l = br + 8 + (i % 2) * 10; L(ctx, i % 2 ? '#ffffff' : cos(a) > 0 ? FIRE[3] : ICE[3], X + cos(a) * br * 0.6, Y + sin(a) * br * 0.6, X + cos(a) * l, Y + sin(a) * l, 2); }
      });
    }
  });

  // ======================================================================================================
  // 18. TWISTER ALLEY
  // ======================================================================================================
  const DUST = ['#1e1a18', '#3c342c', '#5e5244', '#867860', '#b0a282', '#dccfa8'], GREEN = ['#101816', '#1c2824', '#2e3e36', '#4a5c4e', '#6e8068', '#9caa84'];
  const fr = y => 13 + 74 * Math.pow(c1(1 - y / 236), 1.7);   // how wide the funnel is, y down from the cloud
  const FUN = [];
  // the funnel, painted once for each of twelve turns: streaks wound round a cone, lit from the left
  function funnel(k) {
    if (FUN[k]) return FUN[k]; const [c, x] = SW.canvas(208, 236), im = x.createImageData(208, 236), d = im.data, ph = k / 12 * TAU;
    for (let y = 0; y < 236; y++) {
      const r = fr(y), rag = CZ.noise(y / 5, k * 0.7, 6), t = y / 236;
      for (let xx = max(0, floor(104 - r - 4)); xx < min(208, 104 + r + 5); xx++) {
        const u = (xx - 104) / r, e = abs(u); if (e > 1.02) continue; const a = Math.asin(max(-1, min(1, u))) + y * 0.05, n = CZ.noise(cos(3 * a + ph) * 1.5 + 7, sin(3 * a + ph) * 1.5 + y / 19 + 7, 3), n2 = CZ.noise(cos(5 * a + ph * 2) * 1.6 + 9, sin(5 * a + ph * 2) * 1.6 + y / 7 + 9, 8);
        if (e > 0.74 + n * 0.3 - rag * 0.1 || (e > 0.5 && n2 < 0.24)) continue; const K = 0.5 - u * 0.34 + (n - 0.5) * 0.95 + (n2 - 0.5) * 0.4, up = c1(1.15 - t * 3.2), C = CZ.bayer(xx, y) < up ? GREEN : DUST, col = CZ.rgb(CZ.ramp(C, K, xx, y)), j = (y * 208 + xx) * 4;
        d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 255;
      }
    }
    x.putImageData(im, 0, 0); return (FUN[k] = c);
  }
  // what it has torn up: 0 a pickup, 1 a tractor, 2 a water tank, 3 planks, 4 a road sign, 5 roof tin
  function wreck(k, a) {
    const S = SW.sculpt, q = mod(round(a / TAU * 16), 16), big = k < 3, w = big ? 84 : 36;
    return S.get('czw' + k + '.' + q, w, w, w / 2, w / 2, () => {
      S.rotate(q / 16 * TAU); const PA = WRK.paint[k] || WRK.paint[0], wheel = (x, y, r) => { S.group(WRK.tyre, { sm: 0, z: 8 }, () => S.ell(x, y, r, r)); S.group(WRK.steel, { sm: 0, z: 12 }, () => S.ell(x, y, r * 0.45, r * 0.45)); };
      if (k === 0) { S.group(PA, { sm: 0 }, () => S.slab([[-29, -5], [-29, 7], [29, 7], [29, -1], [25, -6], [8, -6], [7, -5]], 2.5, 5)); S.group(PA, { sm: 0, z: 2 }, () => S.slab([[-7, -4], [-4, -16], [8, -16], [14, -5]], 2.5, 5)); S.poly([[-4, -6], [-2, -13], [3, -13], [3, -6]], '#c8e8ee'); S.poly([[5, -6], [5, -13], [8, -13], [12, -6]], '#86b4c4'); S.ln([[-27, -2], [-8, -2]], '#2a1410', 1); S.poly([[26, 0], [30, 0], [30, 4], [26, 4]], '#fff6c0'); S.poly([[-30, -3], [-27, -3], [-27, 2], [-30, 2]], '#ff5a3a'); S.group(WRK.steel, { sm: 0, z: 6 }, () => S.cap(-30, 7, 1.6, 30, 7, 1.6)); wheel(-17, 8, 6.5); wheel(17, 8, 6.5); }
      else if (k === 1) { S.group(PA, { sm: 0 }, () => { S.slab([[-6, -8], [22, -6], [23, 5], [-6, 6]], 2.5, 5); }); S.group(PA, { sm: 0, z: 1 }, () => S.slab([[-17, 2], [-17, -8], [-4, -8], [-4, 4]], 2, 4)); S.group(WRK.steel, { sm: 0, z: 1 }, () => { S.cap(-16, -8, 1.4, -14, -24, 1.4); S.cap(0, -8, 1.4, -1, -24, 1.4); S.cap(-18, -24, 1.8, 2, -24, 1.8); S.cap(14, -6, 1.4, 14, -18, 1.4); }); for (let i = 0; i < 4; i++) S.ln([[17 + i * 1.6, -3], [17 + i * 1.6, 3]], '#1a1a1e', 1); wheel(-12, 6, 12); wheel(17, 10, 7); }
      else if (k === 2) { S.group(WRK.steel, { sm: 1, dir: PI / 2 }, () => S.slab([[-17, -14], [17, -14], [17, 14], [-17, 14]], 12, 12)); S.group(WRK.rust, { sm: 0, z: 2 }, () => S.slab([[-19, -13], [0, -27], [19, -13]], 5, 6)); for (const y of [-9, 0, 9]) S.shade([[-16, y], [16, y]], -0.35, 1); for (let i = 0; i < 3; i++) S.group(WRK.wood, { sm: 0, z: -2, sd: i }, () => S.cap(-12 + i * 12, 14, 1.8, -15 + i * 15, 31, 1.8)); }
      else if (k === 3) { S.group(WRK.wood, { sm: 0 }, () => S.slab([[-13, -2.4], [13, -2.4], [11, 0.4], [14, 2.4], [-12, 2.4]], 1, 2)); S.px(-9, 0, '#c8c8d0'); S.px(9, -1, '#c8c8d0'); }
      else if (k === 4) { S.group(WRK.steel, { sm: 0 }, () => S.cap(0, 0, 1, 0, 14, 1)); S.poly([[0, -13], [10, -3], [0, 7], [-10, -3]], '#1a1a1e'); S.poly([[0, -11], [8, -3], [0, 5], [-8, -3]], '#ffc81e'); S.ln([[0, -7], [0, -2]], '#1a1a1e', 2); S.px(0, 1, '#1a1a1e'); }
      else { S.group(WRK.rust, { sm: 0 }, () => S.slab([[-13, -5], [9, -8], [14, 4], [-9, 7]], 1, 2)); for (let i = -2; i < 3; i++) S.shade([[i * 5, -6], [i * 5 + 1, 5]], -0.4, 1); }
    });
  }
  const WRK = { paint: [M('metal', ['#1c0808', '#4e1410', '#96281c', '#d04a30', '#f48a5a', '#ffe0c0'], { len: 5, amp: 0.8 }), M('metal', ['#0c180c', '#1c4420', '#2f7a34', '#58ac4c', '#98dc7c', '#eaffd0'], { len: 5, amp: 0.8 })], tyre: M('plain', ['#08080a', '#16161a', '#2a2a30', '#44444e', '#66666e']), steel: M('metal', ['#14161c', '#3a404c', '#68707e', '#98a2ae', '#ccd6de', '#ffffff'], { len: 4, amp: 0.8 }), rust: M('metal', ['#1a0e0a', '#4a261a', '#7e4228', '#ac6438', '#d49458', '#f4cc98'], { len: 4, amp: 1.4 }), wood: M('wood', ['#1a100a', '#46301e', '#745234', '#a07a50', '#ccaa7a', '#f0d8ac'], { len: 4, amp: 1 }) };
  CZ.add('cz_twister', {
    name: 'Twister Alley',
    twist: 'A tornado hunts along the road. It lifts whoever it catches, and it throws whole trucks.',
    theme: { style: 'plate', a: '#3c3c40', b: '#2e2e32', top: '#77777a', hi: '#c0c0b8', deep: '#16161a', plat: '#7a3a2a', sky: ['#141c1c', '#e8d890'], haz: '#ffc81e', win: ['#fff0a0'] },
    es: { 'Twister Alley': 'Callejón de Tornados', 'A tornado hunts along the road. It lifts whoever it catches, and it throws whole trucks.': 'Un tornado recorre la carretera. Levanta a quien atrapa y lanza camiones enteros.', 'TWISTER ON THE ROAD': 'TORNADO EN LA CARRETERA' },
    zh: { 'Twister Alley': '龙卷风走廊', 'A tornado hunts along the road. It lifts whoever it catches, and it throws whole trucks.': '龙卷风沿着公路追猎。被它卷住的人会被抛上天，它还会甩出整辆卡车。', 'TWISTER ON THE ROAD': '龙卷风上路了' },
    tiles(z) { z.plat(2, 11, 7); z.plat(30, 11, 5); z.plat(16, 8, 6); },
    paint(x, r) {
      CZ.sky(x, [[0, '#0e1616'], [56, '#1c2a28'], [104, '#34463c'], [142, '#5e6e4c'], [170, '#a8a45c'], [190, '#e4d07c'], [206, '#fbeeb0'], [300, '#fbeeb0']]);
      // the mother cloud: a turning disc of stacked shelves, green inside
      CZ.pixels(x, 0, 0, 512, 156, (px, py) => {
        const dx = (px - 256) / 330, dy = (py + 6) / 150, d = dx * dx + dy * dy, w = CZ.fbm(px / 60 + 3, py / 22, 4, 4); if (d > 0.96 + (w - 0.5) * 0.24) return null;
        const band = sin((d + w * 0.12) * 30), k = 0.26 + band * 0.17 + (w - 0.5) * 0.8 + d * 0.2 + (py > 96 ? (py - 96) / 300 : 0); return CZ.ramp(['#0c1414', '#182422', '#293a32', '#425444', '#667652', '#a09c66', '#dccc84'], k, px, py);
      });
      for (let i = 0; i < 150; i++) { const sx = 350 + r() * 160, sy = 130 + r() * 40, l = 26 + r() * 34; L(x, r() < 0.5 ? '#54644e' : '#7c8660', sx, sy, sx - l * 0.32, sy + l, 1); }   // rain falling out of it
      // the plain: wheat in rows running to the horizon, a farm, a line of poles
      CZ.pixels(x, 0, 204, 512, 96, (px, py) => { const t = (py - 203) / 60, u = (px - 300) / (t * 60 + 3), row = mod(u * 3.4, 1), n = CZ.noise(px / (3 + t * 6), py / (1.5 + t * 2), 5); return CZ.ramp(['#4a3410', '#7a5818', '#a87e24', '#d0a63a', '#ecca62', '#fbeaa0'], (row < 0.3 ? 0.22 : 0.62) + (n - 0.5) * 0.6 - t * 0.14 + (py < 208 ? 0.2 : 0), px, py); });
      const farm = (fx0, fy) => { R(x, '#241a18', fx0, fy - 15, 26, 16); for (let k = 0; k < 9; k++) R(x, '#3a2822', fx0 - 3 + k * 1.6, fy - 15 - k, 32 - k * 3.2, 1); R(x, '#8a3a24', fx0 + 1, fy - 14, 11, 14); R(x, '#fff0a0', fx0 + 16, fy - 10, 3, 4); R(x, '#241a18', fx0 + 34, fy - 25, 9, 26); E(x, '#3a2822', fx0 + 38, fy - 25, 5, 4); R(x, '#5a4a40', fx0 + 35, fy - 23, 2, 22); };
      farm(70, 209); farm(396, 208);
      const mill = (mx, my, s) => { L(x, '#201816', mx - 5 * s, my, mx, my - 32 * s, 1); L(x, '#201816', mx + 5 * s, my, mx, my - 32 * s, 1); for (let k = 1; k < 5; k++) L(x, '#201816', mx - 5 * s * (1 - k / 5), my - 32 * s * k / 5, mx + 5 * s * (1 - k / 5), my - 32 * s * k / 5, 1); for (let a = 0; a < 10; a++) L(x, '#2c2220', mx, my - 32 * s, mx + cos(a * TAU / 10 + 0.2) * 9 * s, my - 32 * s + sin(a * TAU / 10 + 0.2) * 9 * s, 1); };
      mill(176, 211, 1); mill(486, 214, 1.3);
      let o = null; for (let i = 0; i < 9; i++) { const u = Math.pow(0.72, i), px = 300 - 330 * u, h = 96 * u, py = 206 + 40 * u; R(x, '#1c1412', px, py - h, max(1, 4 * u), h); R(x, '#1c1412', px - 12 * u, py - h + 6 * u, 28 * u, max(1, 2.4 * u)); R(x, '#1c1412', px - 9 * u, py - h + 16 * u, 22 * u, max(1, 2 * u)); if (o) for (const k of [-10, 12]) { let ax = o[0] + k * o[2], ay = o[1] + 6 * o[2]; for (let j = 1; j <= 14; j++) { const v = j / 14, bx = o[0] + k * o[2] + (px + k * u - o[0] - k * o[2]) * v, by = o[1] + 6 * o[2] + (py - h + 6 * u - o[1] - 6 * o[2]) * v + sin(v * PI) * 11 * u; L(x, '#1c1412', ax, ay, bx, by, 1); ax = bx; ay = by; } } o = [px, py - h, u]; }
    },
    floor(x, z, r) {   // the highway
      const A = ['#141418', '#222226', '#323236', '#46464a', '#66666a', '#9a9a96'];
      CZ.pixels(x, 0, FLOOR, z.pw, 34, (px, py) => CZ.ramp(A, 0.42 + (CZ.hash(px, py, 7) - 0.5) * 0.24 + (CZ.noise(px / 30, py / 9, 2) - 0.5) * 0.24, px, py));
      R(x, '#c8c8c0', 0, FLOOR, z.pw, 1); R(x, A[4], 0, FLOOR + 1, z.pw, 1); R(x, '#d8d8cc', 0, FLOOR + 5, z.pw, 2); for (let i = 6; i < z.pw; i += 44) { R(x, '#e0a81e', i, FLOOR + 17, 27, 3); R(x, '#ffd860', i, FLOOR + 17, 27, 1); }
      for (let i = 0; i < 16; i++) { let cx = r() * z.pw, cy = FLOOR + 2; for (let k = 0; k < 12; k++) { const nx = cx + r() * 10 - 5, ny = cy + 2.6; L(x, A[0], cx, cy, nx, ny, 1); cx = nx; cy = ny; } }
      CZ.pixels(x, 0, FLOOR + 34, z.pw, 14, (px, py) => CZ.ramp(['#1a1408', '#3a2c10', '#6a5018', '#a07c28', '#d8b450'], 0.5 + (CZ.noise(px / 2, py / 6, 3) - 0.5) * 1.1 - (py - FLOOR - 34) / 40, px, py)); R(x, '#8a8270', 0, FLOOR + 33, z.pw, 2);
      let n = 0; CZ.eachPlat(z, (px, py, pw) => {
        x.clearRect(px, py, pw, T); const i = n++, bot = FLOOR;
        if (i === 0) {   // the sign gantry over the road
          for (const ex of [px - 6, px + pw]) { R(x, '#1a1c20', ex, py - 2, 7, bot - py + 2); R(x, '#7a828c', ex + 1, py - 2, 4, bot - py + 2); R(x, '#c4ccd4', ex + 1, py - 2, 1, bot - py + 2); }
          R(x, '#1a1c20', px - 6, py, pw + 13, 7); R(x, '#8a929c', px - 6, py, pw + 13, 5); R(x, '#e4ecf0', px - 6, py, pw + 13, 1); for (let k = 0; k < pw; k += 9) { L(x, '#3a424c', px + k, py + 4, px + k + 5, py + 1, 1); }
          for (const [sx, sw, up] of [[4, 40, 1], [50, 42, 0]]) { R(x, '#0c1c14', px + sx, py + 8, sw, 25); R(x, '#d8ece0', px + sx + 1, py + 9, sw - 2, 23); R(x, '#14603a', px + sx + 2, py + 10, sw - 4, 21); R(x, '#1c7a4a', px + sx + 2, py + 10, sw - 4, 6); for (let k = 0; k < 2; k++) R(x, '#e8f8ee', px + sx + 6, py + 15 + k * 7, (sw - 22) - k * 6, 3); const ax = px + sx + sw - 9, ay = py + 20; if (up) { R(x, '#e8f8ee', ax, ay - 5, 2, 11); for (let k = 0; k < 4; k++) R(x, '#e8f8ee', ax - k, ay - 5 + k, 2 + k * 2, 1); } else { L(x, '#e8f8ee', ax - 4, ay + 4, ax + 3, ay - 3, 2); R(x, '#e8f8ee', ax - 1, ay - 5, 5, 2); R(x, '#e8f8ee', ax + 2, ay - 5, 2, 5); } }
        } else if (i === 1) {   // a trailer lying on its side
          R(x, '#180a08', px - 2, py, pw + 4, bot - py); for (let xx = 0; xx < pw; xx++) { const g = xx % 8, c = g < 1 ? '#4a1a12' : g < 3 ? '#c85a3c' : g < 6 ? '#9c3a26' : '#742818'; R(x, c, px + xx, py + 3, 1, bot - py - 6); } R(x, '#f0a07a', px, py, pw, 1); R(x, '#b04a30', px, py + 1, pw, 3); R(x, '#3a120c', px, py + 4, pw, 1); R(x, '#4a1a12', px, bot - 8, pw, 1); R(x, '#7a4a34', px, bot - 7, pw, 4);
          for (let k = 0; k < 36; k++) R(x, '#5a2214', px + r() * pw, py + 5 + r() * (bot - py - 14), 1 + r() * 3, 1 + r() * 5); R(x, '#f4e4c8', px + 20, py + 15, 58, 12); R(x, '#9c3a26', px + 24, py + 19, 34, 4); for (let k = 0; k < 6; k++) R(x, '#9c3a26', px + 62 + k * 2, py + 16 + k, 2, 10 - k * 1.6);
          for (const wy of [bot - 13, bot - 33]) { E(x, '#08080a', px + pw + 7, wy, 5, 9); E(x, '#2a2a30', px + pw + 7, wy, 3, 6); E(x, '#8a929c', px + pw + 8, wy, 1, 3); } R(x, '#1a1c20', px + pw + 1, bot - 26, 6, 8);
        } else {   // a filling station's canopy
          for (const ex of [px + 14, px + pw - 20]) { R(x, '#1a1c20', ex - 1, py + 12, 8, bot - py - 12); R(x, '#c8d0d4', ex, py + 12, 6, bot - py - 12); R(x, '#ffffff', ex, py + 12, 2, bot - py - 12); }
          R(x, '#10181c', px - 4, py, pw + 8, 14); R(x, '#e8e4d4', px - 3, py + 1, pw + 6, 12); R(x, '#ffffff', px - 3, py, pw + 6, 1); R(x, '#d04a30', px - 3, py + 5, pw + 6, 4); R(x, '#fff6c0', px + 4, py + 12, pw - 8, 1);
          for (const ex of [px + 30, px + 44]) { R(x, '#10181c', ex - 1, bot - 26, 12, 26); R(x, '#d04a30', ex, bot - 25, 10, 25); R(x, '#f48a5a', ex, bot - 25, 2, 25); R(x, '#c8f0e0', ex + 2, bot - 22, 6, 6); R(x, '#10181c', ex + 3, bot - 13, 4, 1); }
        }
      });
    },
    init(s) { const c = s.c; c.h = CZ.timer(() => 300 + Math.random() * 160, 110, 520, 280); c.x = 420; c.v = 0; c.k = 0; c.cool = [0, 0]; c.mk = { warn: 0, xs: [0], heed: null }; c.th = null; c.next = 0; },
    move(a, s) {
      const c = s.c, h = c.h; if (!h || !h.run || c.k < 0.7 || a.held || a.state === 'ult') return 0; const f = V.f.findIndex(q => q.p === a), dx = c.x - a.x, d = abs(dx); if (f < 0 || d > 170 || s.ct < c.cool[f]) return 0;
      if (d < 24 && a.y > 56) { a.vy = -3.9; a.onGround = false; a.swPlat = null; if (a.state === 'idle' || a.state === 'run' || a.state === 'guard') a.enter('jump'); return cos(s.ct * 0.38 + f * 2) * 4 + dx * 0.16; }
      const g = 1 - d / 170; return sign(dx) * g * g * (a.onGround ? (a.state === 'guard' ? 0.7 : 1.7) : 2.3);
    },
    after() { },
    tick(s, z, on) {
      const c = s.c, h = c.h; if (!h) return;
      if (on) {
        const ev = CZ.step(h);
        if (ev === 'warn') { const P = CZ.fighters(), far = P.length ? (P.reduce((a, p) => a + p.x, 0) / P.length < 304 ? rnd(400, 540) : rnd(70, 210)) : 420; c.x = far; c.v = 0; c.mk.heed = null; CZ.banner(s, 'TWISTER ON THE ROAD', '#ffc81e', 100); CZ.sfx('deny'); }
        if (ev === 'go') { CZ.sfx('explode'); fx.shake(4, 24); c.next = 120; }
      } else if (h.run) h.run = false;
      const want = h.run ? min(1, (h.runT - h.k) / 40) : h.warn > 0 ? 0.55 * (1 - h.warn / h.warnT) : 0; c.k += (want - c.k) * 0.07; if (!on) return;
      if (h.warn > 0) { c.mk.warn = h.warn; c.mk.xs = [c.x]; s.marks = c.mk; } else if (!c.th) s.marks = null;
      if (h.run) {
        const P = CZ.fighters().filter(p => p.y > 90); let near = null; for (const p of P) if (!near || abs(p.x - c.x) < abs(near.x - c.x)) near = p;
        c.v += ((near ? sign(near.x - c.x) : sin(s.ct * 0.01)) * 0.95 - c.v) * 0.02; c.x = max(40, min(z.pw - 40, c.x + c.v));
        for (const f of CZ.fightersF()) { const p = f.p; if (s.ct >= c.cool[f.i] && abs(p.x - c.x) < 34 && p.y <= 60 && p.state !== 'ult') { c.cool[f.i] = s.ct + 130; const d = p.x < 304 ? 1 : -1; CZ.hit(f, { dmg: 9, kx: d * 6.4, ky: -3, stun: 30, down: true, srcX: p.x - d * 10 }); CZ.sfx('djump'); CZ.spark(p.x, p.y - 14, '#fff0c8', 12, 3); } }
        if (s.ct % 60 === 0) fx.shake(2, 14); if (s.ct % 2 === 0) { const a = Math.random() * TAU, q = rnd(20, 90); CZ.part({ x: c.x + cos(a) * q, y: FLOOR - rnd(0, 16), vx: -cos(a) * 2.6, vy: -rnd(0.6, 2.4), life: 26, max: 26, col: Math.random() < 0.5 ? '#b0a282' : '#867860', s: 2, a: 0.8 }); }
        if (!c.th && --c.next <= 0 && h.runT - h.k > 130) { const t = P.length ? P[floor(Math.random() * P.length)].x : 304; c.th = { x: max(50, min(z.pw - 50, t)), x0: c.x, y0: 70, t: 0, T: 66, k: floor(Math.random() * 3), a: Math.random() * TAU, d: Math.random() < 0.5 ? -1 : 1 }; c.mk.heed = null; CZ.sfx('charge'); }
      }
      const q = c.th; if (q) {
        q.t++; if (q.t < q.T) { c.mk.warn = q.T - q.t; c.mk.xs = [q.x]; s.marks = c.mk; }
        else if (q.t === q.T) { s.marks = null; CZ.sfx('explode'); fx.shake(8, 24); fx.flash('#ffe8a0', 4, 0.3); fx.ring(q.x, FLOOR - 8, 8, 60, 5, '#ffdc6a', 16); fx.debris(q.x, FLOOR - 10, '#5e5244', 16, 4); for (const f of CZ.fightersF()) { const p = f.p; if (abs(p.x - q.x) < 42 && p.y > FLOOR - 62) { const d = sign(p.x - q.x || 1); CZ.hit(f, { dmg: 11, kx: d * 5, ky: -5.6, stun: 30, down: true, srcX: q.x }); } } }
        else { if (q.t % 3 === 0) CZ.part({ x: q.x + rnd(-22, 22), y: FLOOR - rnd(8, 24), vx: rnd(-0.4, 0.4), vy: -rnd(0.8, 2), life: 34, max: 34, col: ['#2a2422', '#e8500e', '#5a4e46'][floor(Math.random() * 3)], s: 3, a: 0.8 }); if (q.t > q.T + 90) { c.th = null; c.next = 90 + Math.random() * 80; } }
      }
    },
    bot(p, f, s) {
      const c = s.c, h = c.h; if (!h || !h.run || c.k < 0.6 || !CZ.heeds(f, h) || s.ct < (c.cool[f.i] || 0)) return; const dx = p.x - c.x; if (abs(dx) > 78) return;
      const room = dx < 0 ? p.x > 60 : p.x < 548, d = room ? sign(dx) : -sign(dx); CZ.quiet(); CZ.hold(d); if (abs(dx) < 56 && s.ct % 24 === 0) CZ.press('dash');
    },
    back(ctx, s, cx, cy) {
      const f = SW.frame, c = s.c, bt = f % 420; if (bt < 12) { const bx = 60 + (floor(f / 420) * 173) % 380 - cx * 0.1; if (bt % 5 < 3) bolt(ctx, bx, 88, bx + 30, 204, floor(f / 420), 14, ['#a8b478', '#fbeeb0', '#ffffff'], 0.55); }
      for (let i = 0; i < 46; i++) { const x = mod(i * 41 - f * (4 + i % 3), W + 60) - 20, y = mod(i * 29 + f * (7 + i % 4), H); L(ctx, i % 3 ? '#5e6e5a' : '#8a966e', x, y, x - 4, y + 9, 1); }   // rain
      if (c.k > 0.03) this.half(ctx, s, cx, cy, -1);
    },
    half(ctx, s, cx, cy, side) {   // what circles in the funnel: the far side behind it, the near side in front
      const c = s.c, f = SW.frame, k = c.k; if (!SW.sculpt) return;
      for (let i = 0; i < 13; i++) { const y = 24 + (i * 47) % 176, a = f * (0.085 + (i % 4) * 0.012) * (1.3 - y / 400) + i * 1.9, z1 = sin(a); if ((z1 > 0 ? 1 : -1) !== side) continue; const r = fr(y) * 1.12 + 7, x = c.x + sway(y, f) + cos(a) * r, big = i % 6 === 0 ? floor(i / 6) % 3 : 3 + i % 3, yy = y - (1 - k) * 230 + z1 * 7; if (yy < -40) continue; SW.sculpt.blit(ctx, wreck(big, f * 0.11 * (i % 2 ? 1 : -1) + i), x - cx, yy - cy, 1, side < 0 ? 0.75 : 1); }
    },
    mid(ctx, s, cx, cy) {
      const c = s.c, h = c.h, f = SW.frame, k = c.k; if (!h) return; const fy = FLOOR - cy;
      if (h.warn > 0) { const X = c.x - cx; if (CZ.blink(h, 14)) for (let i = 0; i < 5; i++) R(ctx, '#ffc81e', X - 34 + i * 16, fy - 2, 9, 2); for (let i = 0; i < 9; i++) { const a = f * 0.16 + i * 0.7, r = 26 + (i % 3) * 9; R(ctx, i % 2 ? '#b0a282' : '#dccfa8', X + cos(a) * r, fy - 3 - (i * 5) % 16 + sin(a) * 3, 5, 2); } }
      if (k > 0.03) above(ctx, fy + 1, () => {
        const F = funnel(floor(f / 2) % 12), off = round((1 - k) * -236); ctx.imageSmoothingEnabled = false;
        for (let y = 0; y < 236; y += 3) { const dy = y + off - 12; if (dy < -8 || dy > FLOOR) continue; const sq = k < 0.98 ? 0.55 + 0.45 * k : 1; ctx.drawImage(F, 0, y, 208, 3, round(c.x - cx + sway(y, f) - 104 * sq), dy - cy, round(208 * sq), 3); }
        if (k > 0.75) { const X = c.x - cx + sway(236, f); for (let i = 0; i < 16; i++) { const a = f * 0.13 + i * 0.83, r = 24 + (i % 4) * 11, yy = fy - 3 - (i * 7) % 13, sz = 5 + (i * 5) % 7; D(ctx, sin(a) > 0 ? '#867860' : '#5e5244', X + cos(a) * r, yy, sz); D(ctx, sin(a) > 0 ? '#b0a282' : '#867860', X + cos(a) * r - 2, yy - 2, sz * 0.6); } }
      });
      const q = c.th; if (q && SW.sculpt) {
        if (q.t < q.T) { const X = q.x - cx, w = 40; if (q.t % 14 < 9) { R(ctx, '#ff5a3a', X - w, fy - 2, w * 2, 2); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) R(ctx, '#ffc81e', X + d * (w - i * 3) - 1, fy - 6 - i, 3, 2); } ctx.globalAlpha = 0.35; E(ctx, '#08080a', X, fy + 1, 14 + 24 * q.t / q.T, 3); ctx.globalAlpha = 1; }
        else { const X = q.x - cx, e = c1((q.t - q.T) / 90); SW.sculpt.blit(ctx, wreck(q.k, q.k === 2 ? 0.5 : 0.12), X, fy - 13 + e * e * 22, 1, 1); for (let i = 0; i < 9; i++) { const n = CZ.noise(i * 1.3, f * 0.17, 3), hh = round((22 - abs(i - 4) * 4) * (0.4 + n) * (1 - e)); R(ctx, '#e8500e', X - 24 + i * 5, fy - 10 - hh, 5, hh); R(ctx, '#ffdc6a', X - 23 + i * 5, fy - 10 - round(hh * 0.6), 3, round(hh * 0.6)); } }
      }
    },
    front(ctx, s, cx, cy) {
      const c = s.c, f = SW.frame, k = c.k, fy = FLOOR - cy; if (k > 0.03) above(ctx, fy + 1, () => this.half(ctx, s, cx, cy, 1));
      const q = c.th; if (q && q.t < q.T && SW.sculpt) { const u = q.t / q.T, x = q.x0 + (q.x - q.x0) * u, y = q.y0 + (FLOOR - 12 - q.y0) * u * u - sin(u * PI) * 46; for (let i = 1; i < 5; i++) { const v = max(0, u - i * 0.035); D(ctx, i % 2 ? '#867860' : '#b0a282', q.x0 + (q.x - q.x0) * v - cx, q.y0 + (FLOOR - 12 - q.y0) * v * v - sin(v * PI) * 46 - cy, 7 - i); } SW.sculpt.blit(ctx, wreck(q.k, q.a + q.d * q.t * 0.17), x - cx, y - cy, 1, 1); }
      if (k > 0.4) for (let i = 0; i < 18; i++) { const x = mod(i * 67 + f * (9 + i % 5) * (i % 2 ? 1 : -1), W + 80) - 40, y = 40 + (i * 53) % 180; R(ctx, i % 3 ? '#b0a282' : '#ecca62', x, y + sin(f * 0.1 + i) * 5, 7 + i % 5, 1); }
    }
  });
  const sway = (y, f) => sin(y * 0.021 + f * 0.045) * 11 * (1 - y / 260) + sin(f * 0.021) * 7 * (1 - y / 236);
})();
