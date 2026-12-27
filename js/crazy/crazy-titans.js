'use strict';
// Shattered Worlds — more crazy Versus stages, part two (2026-12-26, the user: "create more fighting maps that are crazy, like
// dragons or voltage rotation or etc."): The Hydra's Deep, The Clock Tower, The Molten Colossus. Built on
// js/crazy/crazy-core.js; the hydra's necks and heads and the streams of breath come from CZ.wyrm in js/crazy/crazy-storm.js.
(function () {
  const SW = window.SW, CZ = SW.crazy, WY = CZ && CZ.wyrm;
  if (!CZ || !WY) return;
  const art = SW.art, fx = SW.fx, FLOOR = CZ.FLOOR, T = CZ.T, W = CZ.W;
  const R = CZ.rect, D = CZ.disc, E = CZ.ellipse, L = CZ.line, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor;
  const rnd = (a, b) => a + Math.random() * (b - a), h2 = (i, j) => CZ.hash(i, j, 3), c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), sign = v => (v < 0 ? -1 : 1), mod = (a, n) => ((a % n) + n) % n, ease = u => u * u * (3 - 2 * u);
  const above = (ctx, y, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, -40, W, y + 40); ctx.clip(); try { fn(); } finally { ctx.restore(); } };
  const M = (kind, ramp, o) => Object.assign({ kind, ramp }, o || {});
  const spark = (ctx, x0, y0, x1, y1, seed, amp, cols) => { const n = max(3, round(Math.hypot(x1 - x0, y1 - y0) / 12)), f = floor(SW.frame / 3); let P = [[x0, y0]]; const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; for (let i = 1; i < n; i++) { const u = i / n, a = (h2(i * 7 + seed, f) - 0.5) * 2 * amp; P.push([x0 + (x1 - x0) * u + nx / l * a, y0 + (y1 - y0) * u + ny / l * a]); } P.push([x1, y1]); cols.forEach((c, j) => { for (let i = 1; i < P.length; i++) L(ctx, c, round(P[i - 1][0]), round(P[i - 1][1]), round(P[i][0]), round(P[i][1]), cols.length * 2 - 1 - j * 2); }); };

  // ======================================================================================================
  // 19. THE HYDRA'S DEEP
  // ======================================================================================================
  const HY = [
    { n: 'czhyf', hide: M('scale', ['#0e0806', '#30180e', '#602c16', '#984c22', '#cc7e38', '#f0b86c', '#ffe8bc'], { len: 5, amp: 1 }), dark: M('scale', ['#0e0806', '#20100a', '#401e10', '#6a3418', '#985224', '#c4803e'], { len: 4, amp: 0.8 }), belly: M('plain', ['#241008', '#7c3c14', '#b86a24', '#e8a040', '#ffd684', '#fff4d0']), fin: M('plain', ['#5a1006', '#e8500e', '#ff9a24', '#ffcc4a', '#fff0a0', '#ffffff']), horn: M('bone', ['#2a1408', '#7a4a1c', '#b87e34', '#e8b660', '#ffe6a4', '#ffffff'], { amp: 0.5 }), eye: '#ffe45a', glow: ['#5a0e06', '#e8500e', '#ffbe3c', '#fff6cc'], tooth: '#ffffff', whisker: false, line: '#0e0806' },
    { n: 'czhyi', hide: M('scale', ['#060c16', '#12283e', '#244c68', '#3e7894', '#68acc2', '#a8dfea', '#eeffff'], { len: 5, amp: 1 }), dark: M('scale', ['#060c16', '#0e1c2e', '#1a364e', '#2e5a74', '#4c869e', '#7ab8cc'], { len: 4, amp: 0.8 }), belly: M('plain', ['#101c2a', '#4a6a7c', '#82a6b4', '#bedce4', '#effcff', '#ffffff']), fin: M('plain', ['#123068', '#2a86dc', '#6ad0ff', '#c4f2ff', '#ffffff', '#ffffff']), horn: M('bone', ['#101c2a', '#46687c', '#86aabc', '#c2e0ea', '#f0fcff', '#ffffff'], { amp: 0.5 }), eye: '#fff6a0', glow: ['#06163a', '#1a6ad8', '#6ad4ff', '#f4ffff'], tooth: '#ffffff', whisker: false, line: '#060c16' },
    { n: 'czhys', hide: M('scale', ['#0a0616', '#241442', '#44286e', '#6a4ca2', '#9880cc', '#ccbcf0', '#f6eeff'], { len: 5, amp: 1 }), dark: M('scale', ['#0a0616', '#180e2e', '#301c50', '#4e347c', '#7458a4', '#a48ccc'], { len: 4, amp: 0.8 }), belly: M('plain', ['#1a1430', '#5c4e82', '#9484b4', '#ccc0de', '#f6f0ff', '#ffffff']), fin: M('plain', ['#3a1a8a', '#8a5af4', '#ffe45a', '#fff4b0', '#ffffff', '#ffffff']), horn: M('bone', ['#1a1430', '#5c4e82', '#9c8cc0', '#d4c8ea', '#fbf6ff', '#ffffff'], { amp: 0.5 }), eye: '#ffe45a', glow: ['#1a0a4a', '#6a3af0', '#d8b4ff', '#ffffff'], tooth: '#ffffff', whisker: false, line: '#0a0616' }
  ];
  const HF = ['#8a1a0a', '#e8500e', '#ff9a24', '#ffdc6a', '#ffffff'], HI = ['#123a8a', '#2a86dc', '#6ad0ff', '#c4f2ff', '#ffffff'], HS = ['#6a3af0', '#c8a4ff', '#ffffff'];
  const WATER = 208, NB = [146, 304, 462], HN = 27, HRAD = Array.from({ length: HN }, (_, i) => round(11 + i * 0.26)), ICEM = M('ice', ['#0c2a5a', '#1f63ac', '#4aa2dc', '#8ad6f8', '#d4f6ff', '#ffffff'], { len: 5, amp: 1.1 });
  const icicle = (w, h, lean) => SW.sculpt.get(['czice', w, h, lean].join(), w * 3 + 20, h + 14, w * 1.5 + 10, h + 8, S => { S.group(ICEM, { sm: 0, z: -2, dark: -0.16 }, () => S.slab([[w * 0.1, 3], [w * 0.7 + lean * 0.7, -h * 0.62], [w * 1.1, 3]], 2, 5)); S.group(ICEM, { sm: 0, z: -1, dark: -0.08 }, () => S.slab([[-w * 1.1, 3], [-w * 0.75 - 2, -h * 0.46], [-w * 0.1, 3]], 2, 5)); S.group(ICEM, { sm: 0 }, () => S.slab([[-w * 0.72, 3], [-w * 0.3 + lean * 0.4, -h * 0.6], [lean, -h], [w * 0.36 + lean * 0.4, -h * 0.55], [w * 0.7, 3]], 3, 7)); });
  CZ.add('cz_hydra', {
    name: "The Hydra's Deep",
    twist: 'Three heads, three breaths. Fire sweeps the floor: climb. Frost grows spikes: step aside. Storm fills the air: get down.',
    theme: { style: 'plate', a: '#3a5450', b: '#2a403e', top: '#7a9a88', hi: '#c0dcc0', deep: '#0c1a1c', plat: '#4a6a5a', sky: ['#050d12', '#2e6a4c'], haz: '#c8a4ff', win: ['#7affc8'] },
    es: { "The Hydra's Deep": 'La Sima de la Hidra', 'Three heads, three breaths. Fire sweeps the floor: climb. Frost grows spikes: step aside. Storm fills the air: get down.': 'Tres cabezas, tres alientos. El fuego barre el suelo: sube. La escarcha levanta púas: apártate. La tormenta llena el aire: baja.', 'FIRE: CLIMB!': 'FUEGO: ¡SUBE!', 'FROST: STEP ASIDE!': 'ESCARCHA: ¡APÁRTATE!', 'STORM: GET DOWN!': 'TORMENTA: ¡BAJA!' },
    zh: { "The Hydra's Deep": '海德拉深渊', 'Three heads, three breaths. Fire sweeps the floor: climb. Frost grows spikes: step aside. Storm fills the air: get down.': '三个头，三种吐息。火焰扫过地面：爬上去。寒霜长出冰刺：躲开。风暴布满空中：下来。', 'FIRE: CLIMB!': '火焰：快爬上去！', 'FROST: STEP ASIDE!': '寒霜：快躲开！', 'STORM: GET DOWN!': '风暴：快下来！' },
    tiles(z) { z.plat(4, 11, 6); z.plat(28, 11, 6); z.plat(16, 9, 6); },
    paint(x, r) {
      CZ.sky(x, [[0, '#04090e'], [70, '#08171c'], [130, '#0e2a2a'], [176, '#16423a'], [208, '#226050'], [300, '#226050']]);
      CZ.pixels(x, 0, 0, 512, 208, (px, py) => { const c = 330 - py * 0.34, w = 26 + py * 0.3, d = abs(px - c) / w; if (d > 1) { const n = CZ.fbm(px / 40, py / 26, 6, 3); return n > 0.6 ? CZ.ramp(['#08171c', '#0e2a2a', '#14363a'], (n - 0.6) * 4 - py / 500, px, py) : null; } const k = (1 - d) * (1 - py / 330) * (0.8 + 0.4 * CZ.noise((px - c) / 7, 1, 8)); return k > CZ.bayer(px, py) * 1.05 ? '#5aa88c' : k * 1.8 > CZ.bayer(px + 1, py + 2) ? '#2a6a5c' : null; });
      CZ.ridge(x, '#04090e', xx => 0, 1); for (let xx = 0; xx < 512; xx++) { const t = 14 + 26 * CZ.noise(xx / 34, 2, 3) + 9 * CZ.noise(xx / 7, 5, 3) - (abs(xx - 330) < 34 ? 40 : 0); R(x, '#04090e', xx, 0, 1, t); if (xx % 23 < 2) { const l = 18 + h2(xx, 1) * 60; for (let k = 0; k < l; k++) R(x, k % 6 < 3 ? '#12382a' : '#1e5a3c', xx + round(sin(k * 0.15 + xx) * 2), t + k, 1 + (k % 9 === 0), 1); } }
      // the drowned temple: rows of columns, some broken off, serpents cut into their capitals
      const ST = [['#0c2024', '#143034', '#1c4244', '#2a5a56'], ['#0a1a1e', '#16343a', '#26504e', '#3e7466', '#68a084']];
      const col = (cx, top, w, C) => { CZ.pixels(x, cx - w, top, w * 2, 212 - top, (px, py) => { const u = (px + 0.5 - cx) / (w * (py < top + 12 ? 1 : 0.72)); if (abs(u) > 1) return null; if (py < top + 3 + CZ.noise(px / 3, cx, 2) * 7 && C === ST[1]) return null; const fl = sin(u * 9) * 0.16, moss = CZ.noise(px / 4, py / 6, cx) > 0.66; return CZ.ramp(C, 0.62 - u * 0.4 + (py < top + 12 ? 0.14 * sin(py * 1.6) : fl) + (CZ.noise(px / 5, py / 5, 4) - 0.5) * 0.3 + (moss ? 0.18 : 0), px, py); }); R(x, C[0], cx - w - 2, 206, w * 2 + 4, 4); };
      for (const [a, b] of [[40, 84], [112, 60], [186, 60], [262, 60], [402, 74], [470, 60]]) col(a, b, 8, ST[0]); R(x, ST[0][1], 104, 48, 170, 13); R(x, ST[0][3], 104, 48, 170, 2); for (let i = 0; i < 17; i++) { R(x, ST[0][0], 108 + i * 10, 53, 5, 5); }
      for (const [a, b] of [[16, 40], [86, 122], [232, 142], [388, 112], [494, 30]]) col(a, b, 15, ST[1]);
      for (let i = 0; i < 34; i++) { const gx = r() * 512 | 0, gy = 66 + r() * 136 | 0, c = r() < 0.5 ? '#7affc8' : '#b48cff'; R(x, c, gx, gy, 2, 1); R(x, '#ffffff', gx, gy, 1, 1); R(x, CZ.mix(c, '#0e2a2a', 0.7), gx - 1, gy + 1, 4, 1); }   // things that glow in the dark
      // the black water, holding the light
      CZ.pixels(x, 0, 208, 512, 92, (px, py) => { const t = py - 208, sh = abs(px - (262 - t * 0.2)) < 34 + t * 0.4, n = CZ.noise(px / (9 + t * 0.3), py / 1.7, 9); return CZ.ramp(['#04090e', '#08171c', '#0e2a2a', '#1a4a42', '#3a8a74', '#8ad8b4'], (sh ? 0.46 : 0.2) + (n - 0.5) * 0.7 - t / 260, px, py); });
      for (let i = 0; i < 40; i++) R(x, r() < 0.3 ? '#8ad8b4' : '#2a6a5c', r() * 512 | 0, 209 + r() * 14 | 0, 6 + r() * 26 | 0, 1);
    },
    floor(x, z, r) {   // the temple steps, green with age, cut with a row of serpents
      const G = ['#0a1618', '#1a3032', '#2e4a48', '#4a6a60', '#749684', '#b0d0b0'];
      CZ.pixels(x, 0, FLOOR, z.pw, 48, (px, py) => { const t = py - FLOOR, row = t < 12 ? 0 : t < 30 ? 1 : 2, bw = [54, 40, 46][row], e = mod(px + row * 19, bw) < 1 || t === 11 || t === 29; if (t < 1) return G[5]; if (t < 3) return G[4]; if (e) return G[0]; const moss = CZ.noise(px / 7, py / 5, 3) > 0.62; return CZ.ramp(moss ? ['#0e2416', '#1e4a26', '#3a7a3a', '#6cac52', '#a8dc78'] : G, 0.56 + (CZ.noise(px / 4, py / 3, 5) - 0.5) * 0.5 - t / 90 + (mod(px + row * 19, bw) < 3 ? 0.12 : 0), px, py); });
      for (let i = 20; i < z.pw; i += 80) for (let k = 0; k < 44; k++) { const y = FLOOR + 21 + sin(k * 0.43) * 4.5; R(x, G[0], i + k, y - 1, 1, 4); R(x, G[4], i + k, y + 2, 1, 1); if (k > 38) R(x, G[0], i + k, y - 3, 1, 8); if (k === 41) R(x, '#7affc8', i + k, y, 1, 1); }
      let n = 0; CZ.eachPlat(z, (px, py, pw) => {
        x.clearRect(px, py, pw, T); const i = n++; R(x, G[0], px - 1, py, pw + 2, 9); R(x, G[2], px, py, pw, 7); R(x, G[3], px, py, pw, 4); R(x, G[5], px, py, pw, 1); for (let k = 5; k < pw; k += 13) { R(x, G[1], px + k, py + 2, 6, 3); R(x, G[4], px + k, py + 5, 6, 1); }
        for (let k = 0; k < pw; k++) if (h2(px + k, 3) > 0.5) { const l = h2(px + k, 4) * 12; for (let q = 0; q < l; q++) R(x, q % 5 < 2 ? '#3a7a3a' : '#1e4a26', px + k, py + 7 + q, 1, 1); }   // hanging moss
        if (i) for (const ex of [px + 12, px + pw - 26]) { for (let yy = py + 9; yy < FLOOR; yy++) for (let q = 0; q < 14; q++) { const u = q / 13 * 2 - 1; R(x, q === 0 || q === 13 ? G[0] : CZ.ramp(G, 0.6 - u * 0.36 + sin(u * 8) * 0.12 - (yy - py) / 400, ex + q, yy), ex + q, yy, 1, 1); } R(x, G[0], ex - 3, FLOOR - 6, 20, 6); R(x, G[3], ex - 2, FLOOR - 6, 18, 2); }
      });
    },
    init(s) { const c = s.c; c.h = CZ.timer(() => 190 + Math.random() * 130, 100, 104, 230); c.el = floor(Math.random() * 3); c.H = NB.map((x, i) => ({ x, y: 96, vx: 0, vy: 0, a: i === 2 ? PI : 0, d: i === 2 ? -1 : 1, jaw: 0.1 })); c.mk = { warn: 0, xs: [], heed: null }; c.hit = new Set(); c.sw = 0; c.dir = 1; },
    tick(s, z, on) {
      const c = s.c, h = c.h, t = s.ct; if (!h) return; const P = CZ.fighters();
      if (on) {
        const ev = CZ.step(h);
        if (ev === 'warn') {
          c.el = (c.el + 1 + floor(Math.random() * 2)) % 3; h.runT = [112, 74, 78][c.el]; h.heed = c.mk.heed = null; CZ.banner(s, ['FIRE: CLIMB!', 'FROST: STEP ASIDE!', 'STORM: GET DOWN!'][c.el], ['#ff9a24', '#6ad0ff', '#c8a4ff'][c.el], 100); CZ.sfx('roar'); c.dir = Math.random() < 0.5 ? 1 : -1; c.sw = c.dir > 0 ? 6 : z.pw - 6;
          if (c.el === 1) { const xs = P.map(p => max(34, min(z.pw - 34, p.x))); while (xs.length < 4) xs.push(rnd(60, z.pw - 60)); c.mk.xs = xs; }
        }
        if (ev === 'go') { c.hit = new Set(); CZ.sfx(c.el === 2 ? 'zap' : 'explode'); fx.shake(5, 18); if (c.el === 1) for (const X of c.mk.xs) { fx.debris(X, FLOOR - 4, '#8ad6f8', 6, 3); } }
      } else if (h.run) h.run = false;
      const busy = h.warn > 0 || h.run; s.floorHaz = on && busy && c.el === 0 ? h : null; s.highHaz = on && busy && c.el === 2 ? h : null; if (on && h.warn > 0 && c.el === 1) { c.mk.warn = h.warn; s.marks = c.mk; } else s.marks = null;
      if (on && h.run) {
        if (c.el === 0) c.sw += c.dir * z.pw / (h.runT - 14);
        for (const f of CZ.fightersF()) {
          const p = f.p; if (c.hit.has(p)) continue; let d = 0, a = null;
          if (c.el === 0) { if (abs(p.x - c.sw) < 25 && p.y > FLOOR - 26) a = { dmg: 9, kx: c.dir * 4.6, ky: -5, stun: 28, down: true, srcX: p.x - c.dir * 10 }; }
          else if (c.el === 1) { if (h.k < 34) { const X = c.mk.xs.find(q => abs(q - p.x) < 20); if (X !== undefined && p.y > FLOOR - 56) { d = sign(p.x - X || 1); a = { dmg: 9, kx: d * 3, ky: -7, stun: 28, down: true, srcX: X }; } } }
          else if (h.k > 4 && h.k < h.runT - 12 && p.y - p.h * 0.6 < FLOOR - 62) a = { dmg: 9, kx: (f.i ? 1 : -1) * 2, ky: 3, stun: 28, down: true, srcX: p.x };
          if (a) { c.hit.add(p); CZ.hit(f, a); CZ.spark(p.x, p.y - 16, ['#ffdc6a', '#c4f2ff', '#e8d8ff'][c.el], 14, 3.4); }
        }
        if (c.el === 0 && t % 2 === 0) CZ.part({ x: c.sw + rnd(-14, 14), y: FLOOR - rnd(2, 26), vx: -c.dir * rnd(0.4, 2), vy: -rnd(0.8, 2.4), life: 28, max: 28, col: Math.random() < 0.5 ? '#ffdc6a' : '#ff7a1e', s: 2 });
      }
      // each head watches the fighter nearest to it; the one about to breathe draws itself up first
      c.H.forEach((q, i) => {
        const act = busy && c.el === i; let tg = null; for (const p of P) if (!tg || abs(p.x - q.x) < abs(tg.x - q.x)) tg = p; let gx = NB[i] + sin(t * 0.017 + i * 2.1) * 26, gy = 100 + sin(t * 0.026 + i * 1.7) * 11 - (i === 1 ? 26 : 0), lx = tg ? tg.x : 304, ly = tg ? tg.y - 24 : 180, jaw = 0.08 + 0.08 * sin(t * 0.04 + i);
        if (act) { const w = h.warn > 0 ? 1 - h.warn / h.warnT : 1; if (i === 0) { gx = NB[0] + 50 + (h.run ? (c.sw - 304) * 0.12 : 0); gy = 84; lx = h.run ? c.sw : c.dir > 0 ? 60 : 548; ly = FLOOR; } else if (i === 1) { gy = 62; gx = 304; const X = c.mk.xs[floor(t / 12) % c.mk.xs.length]; lx = X; ly = FLOOR; } else { gy = 70; lx = 200; ly = 40; } jaw = h.run ? 1 : c1(w * 2 - 0.5) * 0.8; }
        else if (busy) { gy += 16; }
        q.vx += ((gx - q.x) * 0.012 - q.vx * 0.16); q.vy += ((gy - q.y) * 0.014 - q.vy * 0.16); q.x += q.vx; q.y += q.vy; if (abs(lx - q.x) > 20) q.d = sign(lx - q.x);
        let a = Math.atan2(ly - q.y, abs(lx - q.x) + 26); a = max(-0.7, min(1.05, a)); q.r = (q.r || 0) + (a - (q.r || 0)) * 0.1; q.a = q.d > 0 ? q.r : PI - q.r; q.jaw += (jaw - q.jaw) * 0.16;
      });
    },
    neck(q, i, cx, cy) {   // from the head down into the water
      const bx = NB[i] - q.d * 10, by = WATER + 26, d = q.d, P = [], B = [[q.x - d * 4, q.y], [q.x - d * 60, q.y - 26], [bx + d * 40, by - 74], [bx, by]];
      for (let k = 0; k < HN; k++) { const u = k / (HN - 1), v = 1 - u, b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], e = [-3 * v * v, 3 * v * v - 6 * v * u, 6 * v * u - 3 * u * u, 3 * u * u], x = b.reduce((a, w, j) => a + w * B[j][0], 0), y = b.reduce((a, w, j) => a + w * B[j][1], 0), tx = -e.reduce((a, w, j) => a + w * B[j][0], 0), ty = -e.reduce((a, w, j) => a + w * B[j][1], 0); P.push([x - cx + sin(k * 0.4 - SW.frame * 0.05 + i) * 2, y - cy, Math.atan2(ty, tx)]); }
      return P;
    },
    back(ctx, s, cx, cy) {
      const c = s.c; if (!c.H || !SW.sculpt || !SW.beasts) return; const wy = WATER - cy + 4, f = SW.frame, order = [0, 2, 1];
      above(ctx, wy, () => { for (const i of order) { const q = c.H[i], P = this.neck(q, i, cx, cy); WY.body(ctx, P, HRAD, HY[i], { flip: q.d, t: f }); } });
      for (const i of order) { const q = c.H[i], bx = NB[i] - q.d * 10 - cx; for (let k = 0; k < 3; k++) { const w = 24 + ((f * 0.4 + k * 14) % 42), a = 1 - (w - 24) / 42; ctx.globalAlpha = a * 0.8; E(ctx, k ? '#3a8a74' : '#8ad8b4', bx, wy, w, 3); ctx.globalAlpha = 1; } E(ctx, '#0e2a2a', bx, wy, 20, 2); }
      c.M = []; for (const i of order) { const q = c.H[i]; c.M[i] = WY.head(ctx, q.x - cx, q.y - cy, q.a, 50, q.jaw, HY[i], f + i * 30); }
      const h = c.h; if (h.warn > 0) { const m = c.M[c.el], C = [HF, HI, ['#3a1a8a', '#6a3af0', '#c8a4ff', '#ffe45a', '#ffffff']][c.el], k = 1 - h.warn / h.warnT; for (let i = 0; i < 12; i++) { const u = mod(i / 12 + f * 0.028, 1), a = i * 2.4; R(ctx, C[3], round(m[0] + cos(a) * (1 - u) * 40), round(m[1] + sin(a) * (1 - u) * 30), 2, 2); } D(ctx, C[2], m[0], m[1], 2 + k * 7); D(ctx, C[4], m[0], m[1], 1 + k * 4); }
    },
    mid(ctx, s, cx, cy) {
      const c = s.c, h = c.h; if (!h || !c.M) return; const fy = FLOOR - cy, f = SW.frame, m = c.M[c.el];
      if (h.warn > 0) {
        const b = CZ.blink(h, 16);
        if (c.el === 0 && b) { ctx.globalAlpha = 0.24; R(ctx, '#ff7a1e', 0, fy - 26, W, 26); ctx.globalAlpha = 1; for (let i = 0; i < 20; i++) { const x = mod(i * 26 + f * c.dir * 3, W + 20) - 10; for (let k = 0; k < 4; k++) R(ctx, '#ffdc6a', x - c.dir * k * 2, fy - 13 - k, 2, 1), R(ctx, '#ffdc6a', x - c.dir * k * 2, fy - 13 + k, 2, 1); } }
        if (c.el === 1) for (const X of c.mk.xs) { const x = X - cx, k = 1 - h.warn / h.warnT; E(ctx, b ? '#c4f2ff' : '#2a86dc', x, fy, 20, 2); for (let i = 0; i < 5; i++) { const hh = round((3 + k * 9) * (0.5 + h2(i, 2))); R(ctx, '#d4f6ff', x - 14 + i * 7, fy - hh, 2, hh); } if (k > 0.35 && m) WY.breath(ctx, m[0], m[1], m[0] + (x - m[0]) * min(1, (k - 0.35) * 3), m[1] + (fy - m[1]) * min(1, (k - 0.35) * 3), 4, HI.slice(1, 4), X); }
        if (c.el === 2 && b) { ctx.globalAlpha = 0.2; R(ctx, '#8a5af4', 0, 30, W, fy - 92); ctx.globalAlpha = 1; R(ctx, '#c8a4ff', 0, fy - 63, W, 1); }
        return;
      }
      if (!h.run) return;
      if (c.el === 1) for (const X of c.mk.xs) { const k = h.k, up = k < 5 ? k / 5 : k > h.runT - 16 ? max(0, (h.runT - k) / 16) : 1, x = X - cx, S = SW.sculpt; if (S) above(ctx, fy + 1, () => { S.blit(ctx, icicle(11, 58, 4), x, fy + 58 * (1 - up), 1); S.blit(ctx, icicle(6, 34, -5), x - 13, fy + 34 * (1 - up), 1); S.blit(ctx, icicle(6, 30, 6), x + 14, fy + 30 * (1 - up), 1); }); }
    },
    front(ctx, s, cx, cy) {
      const c = s.c, h = c.h; if (!h || !h.run || !c.M) return; const fy = FLOOR - cy, f = SW.frame, m = c.M[c.el], fade = c1((h.runT - h.k) / 12);
      if (c.el === 0) above(ctx, fy + 2, () => {
        const X = c.sw - cx; if (X > -60 && X < W + 60) WY.breath(ctx, m[0], m[1], X, fy - 6, 19 * fade, HF, 3);
        for (let x = 0; x < W; x += 5) { const w = x + cx, past = (c.sw - w) * c.dir; if (past < -6 || past > 150) continue; const a = past < 0 ? 0.6 : 1 - past / 150, n = CZ.noise(x * 0.21, f * 0.2, 3), hh = round((past < 26 ? 34 : 20) * a * (0.45 + n)); R(ctx, '#c8320a', x, fy - hh, 5, hh); R(ctx, '#ff8a1e', x, fy - round(hh * 0.72), 5, round(hh * 0.72)); R(ctx, '#ffe07a', x + 1, fy - round(hh * 0.4), 3, round(hh * 0.4)); }
        E(ctx, '#ffffff', X, fy - 3, 16 * fade, 4); E(ctx, '#ffdc6a', X, fy, 30 * fade, 3);
      });
      if (c.el === 2) {
        const y0 = 34, y1 = fy - 66; ctx.globalAlpha = 0.14 * fade + (f % 5 < 2 ? 0.08 : 0); R(ctx, '#6a3af0', 0, 30, W, y1 - 28); ctx.globalAlpha = fade;
        for (let i = 0; i < 5; i++) { const a = y0 + (y1 - y0) * h2(i, floor(f / 7)), b = y0 + (y1 - y0) * h2(i + 9, floor(f / 7)); spark(ctx, -10, a, W + 10, b, i * 13, 15, i < 2 ? HS : HS.slice(1)); } spark(ctx, m[0], m[1], 20 + mod(f * 53, W - 40), y0 + 20 + mod(f * 31, y1 - y0 - 20), 77, 12, HS); ctx.globalAlpha = 1;
        for (let x = 0; x < W; x += 24) if (h2(x, floor(f / 4)) > 0.6) spark(ctx, x, y1 - 14, x + 10, y1, x, 5, HS.slice(1));
      }
    }
  });

  // ======================================================================================================
  // 20. THE CLOCK TOWER
  // ======================================================================================================
  const BR = ['#140c08', '#3a2412', '#6e4a1e', '#a87a32', '#dcb458', '#fff0b0'], IR = ['#080a14', '#161c30', '#28324e', '#445274', '#6e80a4', '#b0c4e0'], PIV = [304, -74], PL = 262, AMP = 0.6, GR = {};
  // a cog, painted once for each of its positions between two spokes (n of them): then only copied
  function cog(r, teeth, sp, C, name, k) {
    const n = 10, id = [r, teeth, sp, name, mod(k, n)].join(); if (GR[id]) return GR[id]; const R2 = r + max(4, r * 0.13), w = Math.ceil(R2) * 2 + 4, [c, x] = SW.canvas(w, w), o = w / 2, a0 = mod(k, n) / n * TAU / sp, step = round(teeth / sp) * sp;
    CZ.pixels(x, 0, 0, w, w, (px, py) => {
      const dx = px + 0.5 - o, dy = py + 0.5 - o, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - a0, t = abs(mod(a / TAU * step, 1) - 0.5) * 2, rim = r + (R2 - r) * c1((0.62 - t) * 6); if (d > rim || d < r * 0.09) return null;
      const lit = (-dx * 0.45 - dy * 0.8) / (d || 1); let k2 = 0.5; if (d > rim - 1.3) return C[0];
      if (d > r * 0.76) k2 = 0.5 + lit * (d > r * 0.93 ? 0.4 : d < r * 0.8 ? -0.34 : 0.1); else if (d < r * 0.27) k2 = 0.52 + lit * (d > r * 0.21 ? 0.4 : 0.12);
      else { const q = (mod(a / TAU * sp, 1) - 0.5) * d * TAU / sp, hw = r * 0.06 + 1.6; if (abs(q) > hw) return null; if (abs(q) > hw - 1.1) return C[0]; k2 = 0.55 - q / hw * 0.24; }
      return CZ.ramp(C, k2 + (CZ.hash(px, py, r) - 0.5) * 0.07, px, py);
    });
    return (GR[id] = c);
  }
  const putCog = (ctx, x, y, r, teeth, sp, C, name, a) => { const c = cog(r, teeth, sp, C, name, floor(mod(a, TAU / sp) / (TAU / sp) * 10)); ctx.drawImage(c, round(x - c.width / 2), round(y - c.height / 2)); };
  const bob = s => { const a = AMP * sin(s.c.ph || 0); return [PIV[0] + sin(a) * PL, PIV[1] + cos(a) * PL, a]; };
  let BLADE = null;
  const blade = () => BLADE || (BLADE = SW.sculpt.get('czblade', 116, 96, 58, 34, S => { const STM = M('metal', ['#0c1020', '#2c3a58', '#58709a', '#90aace', '#ccdff2', '#ffffff'], { len: 9, amp: 0.7 }), BRM = M('metal', BR, { len: 6, amp: 0.9 }); S.group(STM, { sm: 0, z: -2 }, () => S.slab([[-50, 2], [-44, 24], [-26, 42], [0, 50], [26, 42], [44, 24], [50, 2], [30, 12], [0, 17], [-30, 12]], 9, 6)); S.group(BRM, { sm: 0, z: 6 }, () => { S.ell(0, 0, 25, 25); }); S.group(STM, { sm: 0, z: 30 }, () => S.ell(0, 0, 11, 11)); for (let i = 0; i < 8; i++) { const a = i * PI / 4; S.group(STM, { sm: 0, z: 30 }, () => S.ell(cos(a) * 18, sin(a) * 18, 2.4, 2.4)); } S.ln([[-40, 28], [-24, 40], [0, 47], [24, 40], [40, 28]], '#ffffff', 1); }));
  CZ.add('cz_clock', {
    name: 'The Clock Tower',
    twist: 'The floor runs on two belts. When the bell tolls, the great pendulum swings through the arena, and the belts turn round.',
    theme: { style: 'plate', a: '#4a3a2a', b: '#3a2c20', top: '#a87a32', hi: '#fff0b0', deep: '#140c08', plat: '#6e4a1e', sky: ['#0a0e20', '#3a4a7a'], haz: '#ffd24a', win: ['#fff0b0'] },
    es: { 'The Clock Tower': 'La Torre del Reloj', 'The floor runs on two belts. When the bell tolls, the great pendulum swings through the arena, and the belts turn round.': 'El suelo se mueve sobre dos cintas. Cuando suena la campana, el gran péndulo cruza la arena y las cintas cambian de sentido.', 'THE BELL TOLLS': 'SUENA LA CAMPANA' },
    zh: { 'The Clock Tower': '巨钟塔', 'The floor runs on two belts. When the bell tolls, the great pendulum swings through the arena, and the belts turn round.': '地面是两条传送带。钟声响起时，巨大的钟摆会扫过场地，传送带也会反转。', 'THE BELL TOLLS': '钟声响起' },
    tiles(z) { z.plat(0, 8, 4); z.plat(34, 8, 4); },
    plats: () => [CZ.plat(82, 150, 62, 'weight', { i: 0 }), CZ.plat(464, 150, 62, 'weight', { i: 1 })],
    paint(x, r) {
      blade(); for (let k = 0; k < 10; k++) { for (const [q, t, C, n] of [[56, 32, IR, 'ir'], [66, 36, IR, 'ir'], [31, 18, BR, 'br'], [34, 18, BR, 'br'], [40, 24, BR, 'br'], [42, 24, BR, 'br']]) cog(q, t, 6, C, n, k); }   // the moving parts, made before the fight
      CZ.sky(x, [[0, '#070a18'], [80, '#0e1428'], [160, '#182040'], [230, '#222c52'], [300, '#2a3660']]);
      for (let i = 0; i < 16; i++) { const bx = i * 34 - 6; R(x, '#0b1022', bx, 0, 13, 300); R(x, '#141c36', bx + 2, 0, 2, 300); } for (let i = 0; i < 7; i++) { R(x, '#0b1022', 0, 22 + i * 44, 512, 7); R(x, '#1a2444', 0, 22 + i * 44, 512, 1); }
      const still = (cx, cy, rr, t, sp, C, n) => { const c = cog(rr, t, sp, C, n, 3); x.drawImage(c, round(cx - c.width / 2), round(cy - c.height / 2)); }, DK = ['#060914', '#0d1328', '#151e3a', '#1f2b4e', '#2c3a64', '#3e4e7c'];
      still(66, 176, 72, 40, 6, DK, 'dk'); still(468, 150, 84, 48, 6, DK, 'dk'); still(170, 246, 52, 30, 5, DK, 'dk'); still(372, 252, 60, 36, 6, DK, 'dk'); still(8, 60, 46, 28, 4, DK, 'dk'); still(150, 26, 38, 22, 5, DK, 'dk');
      // the great face, seen from inside, with the moon behind its glass
      const cx = 268, cy = 100, RR = 92; D(x, '#05070f', cx, cy, RR + 9); D(x, BR[1], cx, cy, RR + 7); D(x, BR[3], cx - 1, cy - 1, RR + 5); D(x, BR[1], cx, cy, RR + 2);
      CZ.pixels(x, cx - RR, cy - RR, RR * 2, RR * 2, (px, py) => { const dx = px + 0.5 - cx, dy = py + 0.5 - cy, d = Math.hypot(dx, dy); if (d > RR) return null; const m = Math.hypot(dx - 28, dy + 24), n = CZ.fbm(px / 34, py / 13, 7, 4); if (m < 25) return CZ.ramp(['#b8c8e8', '#dce6f8', '#ffffff'], 0.8 - m / 60 + (CZ.noise(px / 6, py / 6, 2) - 0.5) * 0.8, px, py); return CZ.ramp(['#22386c', '#345492', '#527ab8', '#80a8d8', '#b8d4f0', '#eaf4ff'], 0.2 + 26 / (m + 14) * 0.62 + (n - 0.5) * 0.85, px, py); });
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12, w = i % 3 ? 2 : 4; L(x, '#0a0e1c', cx + cos(a) * (RR - 20), cy + sin(a) * (RR - 20), cx + cos(a) * (RR - 7), cy + sin(a) * (RR - 7), w + 2); if (!(i % 3)) L(x, '#0a0e1c', cx + cos(a + 0.09) * (RR - 20), cy + sin(a + 0.09) * (RR - 20), cx + cos(a + 0.09) * (RR - 7), cy + sin(a + 0.09) * (RR - 7), 3); }
      for (let i = 0; i < 60; i++) { const a = i * TAU / 60; R(x, '#0a0e1c', cx + cos(a) * (RR - 4), cy + sin(a) * (RR - 4), 2, 2); } art.ring(x, '#16203c', cx, cy, RR - 24); art.ring(x, '#16203c', cx, cy, 44); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + TAU / 24; L(x, '#16203c', cx + cos(a) * 16, cy + sin(a) * 16, cx + cos(a) * RR, cy + sin(a) * RR, 1); }
      CZ.pixels(x, 60, 120, 420, 180, (px, py) => { const c = cx - (py - cy) * 0.42, w = 74 + (py - cy) * 0.36, d = abs(px - c) / w; if (d > 1 || Math.hypot(px - cx, py - cy) < RR + 9) return null; const bar = abs(mod((px - c) / w * 3 + 0.5, 1) - 0.5) < 0.07; return !bar && (1 - d * d) * 0.36 * (1 - (py - 120) / 260) > CZ.bayer(px, py) ? '#4a64a0' : null; });   // moonlight falling in
    },
    floor(x, z) {   // two iron belts on rollers, brass at the joints
      R(x, IR[1], 0, FLOOR, z.pw, 48); R(x, IR[0], 0, FLOOR + 7, z.pw, 41);
      for (let i = 0; i < z.pw; i += 19) { D(x, IR[0], i + 9, FLOOR + 14, 8); D(x, IR[2], i + 9, FLOOR + 14, 7); D(x, IR[3], i + 8, FLOOR + 13, 5); D(x, BR[3], i + 9, FLOOR + 14, 2); R(x, BR[5], i + 8, FLOOR + 13, 1, 1); }
      R(x, IR[0], 0, FLOOR + 22, z.pw, 1); R(x, BR[2], 0, FLOOR + 23, z.pw, 5); R(x, BR[4], 0, FLOOR + 23, z.pw, 1); R(x, BR[0], 0, FLOOR + 28, z.pw, 1); for (let i = 6; i < z.pw; i += 16) { R(x, BR[5], i, FLOOR + 25, 2, 1); R(x, BR[0], i, FLOOR + 26, 2, 1); }
      CZ.pixels(x, 0, FLOOR + 29, z.pw, 19, (px, py) => CZ.ramp(['#080a14', '#121830', '#1e2844'], 0.7 - (py - FLOOR - 29) / 26 + (mod(px, 38) < 2 ? -0.4 : 0), px, py));
      CZ.eachPlat(z, (px, py, pw) => { x.clearRect(px, py, pw, T); R(x, BR[0], px, py, pw, 9); R(x, BR[2], px, py, pw, 7); R(x, BR[4], px, py, pw, 1); R(x, BR[3], px, py + 1, pw, 2); for (let i = 4; i < pw; i += 10) { R(x, BR[5], px + i, py + 4, 2, 1); R(x, BR[0], px + i, py + 5, 2, 1); } const wall = px < 100 ? px : px + pw; L(x, BR[0], wall, py + 48, px < 100 ? px + pw - 8 : px + 8, py + 8, 5); L(x, BR[3], wall, py + 47, px < 100 ? px + pw - 8 : px + 8, py + 7, 2); });
    },
    init(s) { const c = s.c; c.h = CZ.timer(() => 380 + Math.random() * 160, 110, 560, 330); c.ph = Math.random() < 0.5 ? 0.4 : PI + 0.4; c.d = 1; c.belt = 0; c.v = 0; c.k = 0; c.cool = [0, 0]; c.w = 0; c.g = c.g || 0; for (const p of s.plats) if (p.kind === 'weight') { p.x = p.i ? 464 : 82; p.y = 150; } },
    move(a, s) { const c = s.c; return a.onGround && !a.swPlat && a.y >= FLOOR - 1 ? (a.x < 304 ? 1 : -1) * c.v : 0; },   // the belts carry whoever stands on them
    after() { },
    tick(s, z, on) {
      const c = s.c, h = c.h; if (!h) return;
      if (on) {
        const ev = CZ.step(h);
        if (ev === 'warn') { CZ.banner(s, 'THE BELL TOLLS', '#ffd24a', 100); CZ.sfx('gate'); fx.shake(3, 20); }
        if (ev === 'go') { c.d = -c.d; CZ.sfx('gate'); fx.shake(4, 16); }
        if (h.warn > 0 && h.warn % 36 === 0) { CZ.sfx('gate'); fx.shake(3, 12); }
      } else if (h.run) h.run = false;
      const was = c.ph; c.ph += 0.0262; c.g += h.run ? 0.03 : 0.01; c.k += ((h.run && h.k < h.runT - 24 ? 1 : 0) - c.k) * 0.08; c.v += ((on ? c.d * (h.run ? 1.15 : 0.75) : 0) - c.v) * 0.05; c.belt += c.v;
      if (on && floor(was / PI) !== floor(c.ph / PI) && h.run) CZ.sfx('swing');
      if (on && h.run && c.k > 0.8) { const b = bob(s), dir = sign(cos(c.ph)); for (const f of CZ.fightersF()) { const p = f.p; if (s.ct < c.cool[f.i]) continue; const dx = p.x - b[0], dy = p.y - 18 - (b[1] + 12); if (abs(dx) < 42 && abs(dy) < 40 && dx * dx / 1.4 + dy * dy < 36 * 36) { c.cool[f.i] = s.ct + 70; CZ.hit(f, { dmg: 10, kx: dir * 7, ky: -4.4, stun: 28, down: true, srcX: p.x - dir * 10 }); CZ.spark(p.x, p.y - 18, '#fff0b0', 16, 4); CZ.sfx('heavy'); fx.shake(6, 14); } } }
      // the two weights hang on one chain: stand on one and the other goes up
      const on0 = CZ.fighters().some(q => q.swPlat && q.swPlat.kind === 'weight' && q.swPlat.i === 0), on1 = CZ.fighters().some(q => q.swPlat && q.swPlat.kind === 'weight' && q.swPlat.i === 1), goal = on0 === on1 ? 0 : on0 ? 40 : -40;
      c.w += max(-0.6, min(0.6, (goal - c.w) * 0.05)); for (const p of s.plats) if (p.kind === 'weight') CZ.place(p, p.x, 150 + (p.i ? -c.w : c.w));
    },
    bot(p, f, s) {   // not in the way of the blade: outward, or a dash when it is nearly there
      const c = s.c, h = c.h; if (!h || !CZ.heeds(f, h)) return; if (!(h.run || (h.warn > 0 && h.warn < 30)) || abs(p.x - 304) > 176 || p.y < FLOOR - 70) return;
      let t = 99; for (let k = 0; k < 34; k += 2) { const a = AMP * sin(c.ph + k * 0.0262), x = PIV[0] + sin(a) * PL, y = PIV[1] + cos(a) * PL; if (abs(x - p.x) < 40 && abs(p.y - 18 - y - 12) < 44) { t = k; break; } } if (t > 32) return;
      const dir = sign(cos(c.ph)), out = p.x === 304 ? dir : sign(p.x - 304); CZ.quiet(); if (t < 12) { CZ.hold(-dir); CZ.press('dash'); } else CZ.hold(out);
    },
    back(ctx, s, cx, cy) {
      const c = s.c, g = c.g || 0, X = 0.32, fy = FLOOR - cy, q = (x, y, r, t, sp, C, n, a) => putCog(ctx, x - cx * X, y - cy, r, t, sp, C, n, a);
      const hx = 268 + 20 - cx * 0.3, hy = 100 - cy, t = g * 1.6; void hx;   // the hands: they race while the bell tolls
      const bx = 256 + 12 - cx * ((512 - W) / 128 || 0.25), H = (a, l, w) => { L(ctx, '#05070f', bx, hy, bx + sin(a) * l, hy - cos(a) * l, w + 2); L(ctx, '#2a1c10', bx, hy, bx + sin(a) * l, hy - cos(a) * l, w); }; H(t, 74, 4); H(t / 12 + 2, 48, 6); D(ctx, '#05070f', bx, hy, 7); D(ctx, BR[3], bx, hy, 5); D(ctx, BR[5], bx - 1, hy - 1, 1);
      q(38, 212, 56, 32, 6, IR, 'ir', g); q(38 + 56 + 33, 226, 31, 18, 6, BR, 'br', -g * 32 / 18 + 0.1); q(566, 190, 66, 36, 6, IR, 'ir', -g); q(566 - 66 - 39, 214, 34, 18, 6, BR, 'br', g * 2 + 0.1); q(598, 70, 40, 24, 6, BR, 'br', g * 1.4); q(-2, 96, 42, 24, 6, BR, 'br', -g * 1.3);
      for (const p of s.plats) if (p.kind === 'weight') { const x = p.x + p.w / 2 - cx; for (const o of [-22, 22]) for (let y = -4 + mod(p.y, 6); y < p.y - cy; y += 6) { R(ctx, IR[0], x + o - 1, y, 4, 5); R(ctx, IR[4], x + o, y + 1, 2, 3); R(ctx, IR[1], x + o, y + 2, 1, 1); } }
      if (c.k < 0.6 && SW.sculpt) this.pend(ctx, s, cx, cy, 0);   // at rest it swings behind everything
      void fy;
    },
    pend(ctx, s, cx, cy, front) {
      const b = bob(s), x0 = PIV[0] - cx, y0 = PIV[1] - cy, x = b[0] - cx, y = b[1] - cy, S = SW.sculpt, a = b[2], w = front ? 5 : 3; L(ctx, IR[0], x0, y0, x, y, w + 3); L(ctx, front ? BR[3] : IR[2], x0, y0, x, y, w); L(ctx, front ? BR[5] : IR[3], x0 - 1, y0, x - 1, y, 1);
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(round(x), round(y)); ctx.rotate(-round(a / 0.06) * 0.06); if (!front) { ctx.scale(0.72, 0.72); ctx.globalAlpha *= 0.5; } const c = blade(); ctx.drawImage(c, -c.ox, -c.oy); ctx.restore(); void S;
    },
    mid(ctx, s, cx, cy) {
      const c = s.c, h = c.h; if (!h) return; const fy = FLOOR - cy, o = c.belt || 0;
      for (let x = 0; x < W; x++) { const w = x + cx, l = w < 304, u = mod(l ? w - o : w + o, 16); if (u < 1) { R(ctx, IR[0], x, fy, 2, 7); R(ctx, IR[4], x + 2, fy + 1, 1, 5); } else if (u >= 7 && u < 8) R(ctx, BR[4], x, fy + 3, 2, 2); }
      R(ctx, IR[5], 0, fy, W, 1); R(ctx, IR[0], 0, fy + 7, W, 1); const mx = 304 - cx; R(ctx, BR[0], mx - 9, fy - 1, 18, 9); R(ctx, BR[3], mx - 8, fy, 16, 7); R(ctx, BR[5], mx - 8, fy, 16, 1); D(ctx, BR[1], mx, fy + 4, 2);
      if (c.v) for (let i = 0; i < 6; i++) { const l = i < 3, X = (l ? 60 : 368) + i % 3 * 90 + mod((l ? o : -o) * 1, 90) - cx, d = (l ? 1 : -1) * sign(c.v); for (let k = 0; k < 4; k++) { R(ctx, '#ffd24a', X - d * k * 2, fy + 11 - k, 2, 1); R(ctx, '#ffd24a', X - d * k * 2, fy + 11 + k, 2, 1); } }   // which way the belts run
      if (h.warn > 0) { const k = 1 - h.warn / h.warnT; if (CZ.blink(h, 18)) { ctx.globalAlpha = 0.5; for (let i = -16; i <= 16; i++) { const a = i / 16 * AMP, x = PIV[0] + sin(a) * PL - cx, y = PIV[1] + cos(a) * PL - cy; D(ctx, i % 2 ? '#ffd24a' : '#fff0b0', x, y + 20, 2); } ctx.globalAlpha = 1; } void k; }
    },
    front(ctx, s, cx, cy) {
      const c = s.c; if (c.k < 0.6 || !SW.sculpt) return; const f = SW.frame, sp = cos(c.ph || 0);
      if (abs(sp) > 0.25) for (let i = 1; i < 6; i++) { const a = AMP * sin(c.ph - i * 0.05), x = PIV[0] + sin(a) * PL - cx, y = PIV[1] + cos(a) * PL - cy; ctx.globalAlpha = 0.24 - i * 0.04; for (let k = -3; k <= 3; k++) D(ctx, '#ccdff2', x + cos(a) * k * 13, y + 40 - k * k * 2.6 - sin(a) * k * 13, 5); ctx.globalAlpha = 1; }   // the air it cuts
      this.pend(ctx, s, cx, cy, 1); if (f % 40 < 6) { const b = bob(s); R(ctx, '#ffffff', b[0] - cx - 24 + f % 40 * 8, b[1] - cy + 40, 5, 1); }
    },
    drawPlat(ctx, p, x, y) { const w = p.w; R(ctx, BR[0], x, y, w, 24); R(ctx, BR[2], x + 1, y, w - 2, 22); R(ctx, BR[3], x + 1, y, w - 2, 6); R(ctx, BR[5], x, y, w, 1); R(ctx, BR[4], x + 1, y + 1, w - 2, 1); for (let i = 0; i < w - 6; i += 7) { R(ctx, BR[1], x + 4 + i, y + 8, 2, 12); R(ctx, BR[4], x + 3 + i, y + 8, 1, 12); } R(ctx, BR[0], x + 4, y + 24, w - 8, 3); R(ctx, BR[3], x + 5, y + 24, w - 10, 1); for (const o of [-22, 22]) { D(ctx, BR[0], x + w / 2 + o, y - 2, 4); D(ctx, BR[4], x + w / 2 + o, y - 2, 2); } }
  });

  // ======================================================================================================
  // 21. THE MOLTEN COLOSSUS
  // ======================================================================================================
  const MAG = ['#3a0806', '#8a1a0a', '#d8420e', '#ff8a1e', '#ffd24a', '#fff6cc'], ROCK = ['#0a0608', '#1c1216', '#342228', '#523a3c', '#7a5a52', '#b08a72'], ROCKM = M('stone', ['#0a0608', '#1a1014', '#30202a', '#4a343a', '#6c4e4e', '#96705f', '#cc9e78'], { len: 8, amp: 1 }), LOW = FLOOR + 34, HIGH = FLOOR - 30;
  // the titan's face, carved out of the wall of the crater: 0 asleep, 1 awake
  const face = k => SW.sculpt.get('czface' + k, 340, 236, 170, 96, S => {
    const G = (d, z, fn, o) => S.group(ROCKM, Object.assign({ sm: 5, dark: d, z }, o || {}), fn);
    G(-0.2, -30, () => { S.ell(0, 10, 132, 108, 0, { h: 0.5 }); }, { sd: 2 }); G(-0.1, -8, () => { S.cap(-96, 20, 34, -64, 86, 26); S.cap(96, 20, 34, 64, 86, 26); }, { sd: 5 });   // the jaw
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 21, l = 52 - abs(i - 4) * 7; G(-0.06 - (i % 2) * 0.12, -6 + (i % 2) * 6, () => S.cap(x, 82, 13, x * 1.06, 84 + l, 5), { sm: 0, sd: i }); }   // a beard of basalt columns
    G(0.02, 10, () => { S.ell(-60, 34, 34, 24, 0.3); S.ell(60, 34, 34, 24, -0.3); }, { sd: 11 });   // cheekbones
    const y = k ? -2 : 6; S.poly([[-96, -18 + y], [-30, -2 + y], [-34, 20], [-84, 16]], '#0a0304'); S.poly([[96, -18 + y], [30, -2 + y], [34, 20], [84, 16]], '#0a0304');
    if (k) for (const s of [-1, 1]) { S.poly([[s * 86, -8], [s * 36, 4], [s * 40, 14], [s * 78, 10]], '#8a1a0a'); S.poly([[s * 78, -4], [s * 42, 5], [s * 46, 12], [s * 72, 8]], '#ff8a1e'); S.poly([[s * 68, -1], [s * 50, 4], [s * 53, 9], [s * 65, 7]], '#fff6cc'); } else for (const s of [-1, 1]) S.ln([[s * 78, 14], [s * 58, 17], [s * 40, 16]], '#8a1a0a', 1);
    G(0.06, 26, () => { S.cap(-104, -26 + y * 0.5, 17, -26, -4 + y * 0.5, 15); S.cap(104, -26 + y * 0.5, 17, 26, -4 + y * 0.5, 15); }, { sd: 21 });   // brows like ledges
    G(0.05, 34, () => { S.cap(0, -24, 13, 0, 30, 17); S.ell(-13, 36, 12, 9); S.ell(13, 36, 12, 9); }, { sd: 31 });
    S.poly([[-46, 58], [-26, 52], [26, 52], [46, 58], [36, 82], [-36, 82]], '#0a0304'); S.poly([[-38, 61], [-22, 56], [22, 56], [38, 61], [30, 82], [-30, 82]], '#8a1a0a'); S.poly([[-30, 64], [30, 64], [26, 82], [-26, 82]], '#ff8a1e'); S.poly([[-20, 68], [20, 68], [18, 82], [-18, 82]], '#ffd24a');
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 13, l = [17, 10, 14, 8, 15, 9, 16][i]; S.group(ROCKM, { sm: 0, z: 18, sd: 70 + i, dark: 0.06 }, () => S.slab([[x - 6, 50 + abs(i - 3)], [x + 6, 50 + abs(i - 3)], [x + 1.5, 55 + l], [x - 2, 53 + l]], 3, 5)); }   // teeth
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 13, l = [12, 7, 10, 6, 11, 13][i]; S.group(ROCKM, { sm: 0, z: 18, sd: 80 + i, dark: -0.06 }, () => S.slab([[x - 6, 86], [x + 6, 86], [x + 1, 84 - l], [x - 2, 82 - l]], 3, 5)); }
    G(0.0, 22, () => { S.cap(-52, 60, 9, -20, 46, 8); S.cap(-20, 46, 8, 20, 46, 8); S.cap(52, 60, 9, 20, 46, 8); }, { sd: 41 });
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 30; G(-0.1, 16 + (i % 2) * 5, () => S.cap(x, -40, 15, x * 1.18, -74 - (3 - abs(i - 3)) * 7, 5), { sm: 0, sd: 50 + i }); }   // a crown of broken stone
    const CR = [[[-78, -44], [-70, -33], [-73, -25], [-64, -16], [-68, -7]], [[-70, -33], [-58, -30], [-52, -22]], [[20, -58], [27, -47], [23, -37], [32, -27], [27, -14]], [[23, -37], [12, -31], [10, -20]], [[-108, 30], [-97, 38], [-99, 48], [-88, 56], [-91, 70], [-83, 80]], [[-99, 48], [-110, 56]], [[74, 40], [82, 50], [79, 60], [90, 70], [85, 84]], [[90, 70], [101, 74]], [[-12, -78], [-4, -66], [-9, -57], [0, -46], [-5, -34]], [[98, -8], [106, 4], [102, 16], [112, 26]], [[-40, 38], [-31, 44], [-35, 52]]];   // the fire under the stone shows through its cracks
    for (const P of CR) { if (k) { S.ln(P, '#8a1a0a', 4, { on: true }); S.ln(P, '#ff8a1e', 2, { on: true }); S.ln(P.slice(0, -1), '#fff0a8', 1, { on: true }); } else { S.ln(P, '#1a0806', 3, { on: true }); S.ln(P, '#b8340e', 1, { on: true }); } }
  });
  const lavaY = s => { const h = s.c.h; if (!h || !h.run) return LOW - 4; const k = h.k, up = 52, dn = 76; return k < up ? LOW + (HIGH - LOW) * ease(k / up) : k > h.runT - dn ? HIGH + (LOW - HIGH) * ease((k - h.runT + dn) / dn) : HIGH + sin(k * 0.06) * 2; };
  CZ.add('cz_colossus', {
    name: 'The Molten Colossus',
    twist: 'A titan of rock pours out lava. When it wakes, the lava rises over the floor: ride the slabs up.',
    theme: { style: 'plate', a: '#3a2a2c', b: '#2a1c20', top: '#7a5a52', hi: '#ffb070', deep: '#0a0608', plat: '#523a3c', sky: ['#120608', '#ffb040'], haz: '#ff8a1e', win: ['#ff8a1e'] },
    es: { 'The Molten Colossus': 'El Coloso Fundido', 'A titan of rock pours out lava. When it wakes, the lava rises over the floor: ride the slabs up.': 'Un titán de roca derrama lava. Cuando despierta, la lava cubre el suelo: sube con las losas.', 'THE TITAN WAKES': 'EL TITÁN DESPIERTA' },
    zh: { 'The Molten Colossus': '熔岩巨像', 'A titan of rock pours out lava. When it wakes, the lava rises over the floor: ride the slabs up.': '岩石巨人口吐岩浆。它一醒来，岩浆就会漫过地面：站上石板随它升起。', 'THE TITAN WAKES': '巨人苏醒' },
    tiles(z) { z.plat(0, 9, 4); z.plat(34, 9, 4); },
    plats: () => [70, 206, 336, 474].map((x, i) => CZ.plat(x, FLOOR - 9, 64, 'slab', { i, x0: x })),
    paint(x, r) {
      CZ.sky(x, [[0, '#0e0508'], [60, '#22080c'], [120, '#4a100e'], [170, '#8a2410'], [206, '#d85a18'], [232, '#ffa034'], [300, '#ffd87a']]);
      CZ.pixels(x, 150, 0, 212, 60, (px, py) => { const d = ((px - 256) / 104) ** 2 + (py / 52) ** 2, n = CZ.fbm(px / 26, py / 14, 5, 4); return d < 0.8 + (n - 0.5) * 0.7 ? CZ.ramp(['#2a1014', '#4a2424', '#7a4438', '#b0705a', '#e8a884'], 0.72 - d * 0.5 + (n - 0.5) * 0.8, px, py) : null; });   // the mouth of the crater, ash across the sky
      // walls of basalt columns, lit from below
      for (const sd of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) { const w = 13, cx = 256 + sd * (258 - i * w - row * 5), top = 10 + row * 34 + i * (13 + row * 3) + h2(i + row * 20, sd + 3) * 24, k0 = [0.2, 0.34, 0.46][row]; if ((sd < 0 && cx > 226) || (sd > 0 && cx < 286) || top > 250) continue; CZ.pixels(x, cx - w / 2, top, w, 300 - top, (px, py) => { const u = (px + 0.5 - cx) / (w / 2), heat = c1((py - 150) / 130); const f3 = u < -0.34 ? 0.16 : u > 0.34 ? -0.2 : 0; if (abs(u) > 0.9) return '#0a0608'; return CZ.ramp(heat > CZ.bayer(px, py) * 1.3 ? ['#3a0c08', '#6a1c0e', '#a83c16', '#e87a2a', '#ffb858'] : ROCK, k0 + f3 + (py - top < 3 ? 0.35 : 0) + (CZ.noise(px / 3, py / 11, i) - 0.5) * 0.24 + heat * 0.2, px, py); }); }
      const f = face(0); face(1); x.drawImage(f, 256 - f.ox, 104 - f.oy);   // the waking face is made here too, so that the fight does not stop for it
      CZ.pixels(x, 0, 212, 512, 88, (px, py) => { const t = py - 212, n = CZ.fbm(px / (16 + t * 0.4), py / 5, 3, 3), cr = CZ.noise(px / 13, py / 4, 8); return cr > 0.7 ? CZ.ramp(['#1c0a0a', '#4a1410', '#8a1a0a'], n, px, py) : CZ.ramp(MAG, 0.5 + (n - 0.5) * 1.1 + (t < 4 ? 0.25 : 0), px, py); });   // the lake of fire
    },
    floor(x, z) {
      CZ.pixels(x, 0, FLOOR, z.pw, 48, (px, py) => { const t = py - FLOOR, cell = CZ.noise(px / 11, py / 8, 2), n = CZ.noise(px / 3, py / 3, 6), cr = abs(CZ.noise(px / 17, py / 12, 9) - 0.5); if (t < 1) return '#ffb070'; if (t < 3) return ROCK[4]; if (cr < 0.022 + t * 0.0012) return t > 22 ? MAG[4] : cr < 0.012 ? MAG[4] : MAG[2]; return CZ.ramp(ROCK, 0.52 + (cell - 0.5) * 0.5 + (n - 0.5) * 0.3 - t / 100, px, py); });
      CZ.eachPlat(z, (px, py, pw) => { x.clearRect(px, py, pw, T); for (let xx = -2; xx < pw + 2; xx++) { const d = 12 + 10 * CZ.noise((px + xx) / 5, 3, 4) + (px < 100 ? (pw - xx) : xx) * 0.5; for (let yy = 0; yy < d; yy++) { if ((xx < 0 || xx >= pw) && yy < 2) continue; R(x, yy === 0 ? '#ffb070' : yy > d - 2 ? MAG[1] : CZ.ramp(ROCK, 0.62 - yy / d * 0.4 + (CZ.noise((px + xx) / 3, yy / 3, 5) - 0.5) * 0.5, px + xx, yy), px + xx, py + yy, 1, 1); } } });
    },
    init(s) { const c = s.c; c.h = CZ.timer(() => 430 + Math.random() * 200, 120, 360, 360); c.cool = [0, 0]; c.eye = 0; c.y = LOW; for (const p of s.plats) if (p.kind === 'slab') { p.x = p.x0; p.y = FLOOR - 9; } },
    tick(s, z, on) {
      const c = s.c, h = c.h, t = s.ct; if (!h) return;
      if (on) {
        const ev = CZ.step(h);
        if (ev === 'warn') { CZ.banner(s, 'THE TITAN WAKES', '#ff8a1e', 110); CZ.sfx('roar'); fx.shake(4, 50); }
        if (ev === 'go') { CZ.sfx('explode'); fx.shake(5, 40); }
      } else if (h.run) h.run = false;
      s.floorHaz = on && (h.warn > 0 || (h.run && h.k < h.runT - 50)) ? h : null; c.eye += ((h.warn > 0 || h.run ? 1 : 0) - c.eye) * 0.05; c.y = lavaY(s);
      for (const p of s.plats) if (p.kind === 'slab') { const fl = c.y < FLOOR + 4, bobY = fl ? sin(t * 0.05 + p.i * 1.7) * 2.4 : 0, up = [0, 8, 4, 12][p.i]; CZ.place(p, p.x0 + (fl ? sin(t * 0.012 + p.i) * 10 * c1((FLOOR - c.y) / 30) : 0), min(FLOOR - 9, c.y - 13 - up * c1((FLOOR - c.y) / 30) + bobY)); }
      if (on && h.run && c.y < FLOOR - 3) for (const f of CZ.fightersF()) { const p = f.p; if (t < c.cool[f.i] || p.y < c.y + 5 || p.swPlat) continue; c.cool[f.i] = t + 62; CZ.hit(f, { dmg: 8, kx: (p.x < 304 ? 1 : -1) * 1.2, ky: -9.4, stun: 24, down: true, srcX: p.x }); CZ.spark(p.x, c.y, '#ffd24a', 16, 3.6); CZ.sfx('hurt'); }
      if (h.run && t % 3 === 0) CZ.part({ x: Math.random() * z.pw, y: c.y - 2, vx: rnd(-0.5, 0.5), vy: -rnd(1, 3.4), g: 0.07, life: 40, max: 40, col: Math.random() < 0.5 ? '#ffd24a' : '#ff8a1e', s: 2 });
    },
    drawPlat(ctx, p, x, y) { const S = SW.sculpt; if (!S) { R(ctx, ROCK[3], x, y, p.w, 9); return; } const c = S.get('czslab' + p.i, 90, 40, 45, 8, q => { q.group(ROCKM, { sm: 0, sd: p.i * 7 }, () => q.slab([[-32, 0], [32, 0], [35, 5], [24, 13 + p.i % 2 * 3], [6, 17], [-14, 14 + p.i], [-29, 11], [-35, 4]], 4, 7)); q.ln([[-20, 3], [-12, 8], [-15, 13]], '#ff8a1e', 1, { on: true }); q.ln([[10, 2], [15, 8], [11, 14]], '#ff8a1e', 1, { on: true }); q.ln([[-32, 0], [32, 0]], '#ffcf98', 1); }); S.blit(ctx, c, x + p.w / 2, y, 1); },
    back(ctx, s, cx, cy) {
      const c = s.c, f = SW.frame, px = cx * ((512 - W) / 128 || 0.25), X = 256 - px, Y = 104 - cy; if (!SW.sculpt) return;
      if (c.eye > 0.03) { ctx.globalAlpha = c.eye; const a = face(1); ctx.drawImage(a, round(X - a.ox), round(Y - a.oy)); ctx.globalAlpha = 1; for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const n = CZ.noise(i * 1.4 + d, f * 0.15, 3), hh = round((12 - abs(i - 2) * 3) * (0.4 + n) * c.eye); R(ctx, MAG[3], X + d * 58 - 10 + i * 4, Y + 2 - hh, 4, hh); R(ctx, MAG[4], X + d * 58 - 9 + i * 4, Y + 2 - round(hh * 0.5), 2, round(hh * 0.5)); } }
      const w = 20 + (c.eye || 0) * 13, top = Y + 74, bot = 226 - cy;   // what it pours out
      for (let y = top; y < bot; y += 2) { const u = (y - top) / (bot - top), n = CZ.noise(y * 0.09 - f * 0.13, 2, 5), m = CZ.noise(y * 0.09 - f * 0.13, 7, 5), ww = w * (0.8 + u * 0.55), l = ww * (0.82 + n * 0.3), q = ww * (0.82 + m * 0.3); R(ctx, MAG[1], X - l - 2, y, l + q + 4, 2); R(ctx, MAG[2], X - l, y, l + q, 2); R(ctx, MAG[3], X - l * 0.72, y, (l + q) * 0.72, 2); R(ctx, MAG[4], X - l * 0.4 + (n - 0.5) * 12, y, (l + q) * 0.36, 2); if (mod(y - f * 3, 23) < 5) R(ctx, MAG[5], X - 6 + (n - 0.5) * 22, y, 6, 2); }
      for (let i = 0; i < 9; i++) { const a = mod(f * 0.02 + i / 9, 1), r = 10 + a * 46; ctx.globalAlpha = 1 - a; E(ctx, i % 2 ? MAG[4] : MAG[3], X, bot, r + w * 0.6, 3 + a * 3); ctx.globalAlpha = 1; }
      for (let i = 0; i < 22; i++) { const u = mod(h2(i, 1) + f * 0.0022 * (1 + h2(i, 2)), 1), x = h2(i, 3) * (W + 40) - 20 + sin(f * 0.02 + i) * 12; R(ctx, i % 3 ? '#ff8a1e' : '#ffd24a', x, 226 - u * 230, 1 + (i % 4 === 0), 1 + (i % 4 === 0)); }   // embers
    },
    mid(ctx, s, cx, cy) { const h = s.c.h; if (h && h.warn > 0 && CZ.blink(h, 16)) { const fy = FLOOR - cy; ctx.globalAlpha = 0.3; R(ctx, '#ff8a1e', 0, fy - 30, W, 30); ctx.globalAlpha = 1; R(ctx, '#ffd24a', 0, fy - 31, W, 1); } },
    front(ctx, s, cx, cy) {   // the lava itself, in front of everything it covers
      const y0 = s.c.y; if (y0 === undefined || y0 > FLOOR + 30) return; const f = SW.frame, base = SW.H; ctx.globalAlpha = 0.93;
      for (let x = 0; x < W; x += 3) { const w = x + cx, y = round(y0 - cy + sin(w * 0.045 + f * 0.07) * 1.7 + sin(w * 0.11 - f * 0.05) * 1.1), n = CZ.noise(w / 21 + f * 0.01, 3, 4); if (y > base) continue; R(ctx, MAG[2], x, y, 3, base - y); R(ctx, MAG[5], x, y, 3, 1); R(ctx, MAG[4], x, y + 1, 3, 2); R(ctx, MAG[3], x, y + 3, 3, 5 + n * 9); if (n < 0.36) { R(ctx, MAG[1], x, y + 14 + n * 20, 3, 5); } }
      ctx.globalAlpha = 1; for (let i = 0; i < 13; i++) { const w = mod(i * 53 + f * 0.35, 660) - 26, X = w - cx, Y = y0 - cy + 7 + (i * 11) % 23, q = 13 + (i * 7) % 15; if (Y > base) continue; E(ctx, '#2a0c0a', X, Y, q, 3); E(ctx, '#5a1a10', X - 1, Y - 1, q * 0.8, 1); }   // crust floating on it
      for (let i = 0; i < 7; i++) { const u = mod(f * 0.03 + i * 0.37, 1), X = mod(i * 91 + floor(f * 0.03 + i * 0.37) * 57, W), Y = y0 - cy + 3; if (u < 0.6) { D(ctx, MAG[4], X, Y, 1 + u * 6); D(ctx, MAG[2], X, Y + 1, u * 4); } }
    }
  });
})();
