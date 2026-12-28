'use strict';
// Shattered Worlds — Shizu, the Blind Shot (The Thorn King). Thirty-four, blind since a tear opened over the snowfield: white hair, a white
// cloth over her eyes, a white coat with grey fur, a white rifle longer than she is tall, wrapped in strips of cloth, and on
// all that white one red cord. No magic: bullets, breath and snow. Her people shoot where your next step is going to be.
//   passive the longer she has not fired, the harder the next shot (up to +30% after four seconds): her breath runs along the barrel
//           and stays there as frost, step by step; full, the muzzle glints
//   J       the muzzle in the ribs, the butt, a boot, and the fourth blow is a shot from the hip
//   U       Snap Shot: a red thread for four frames, then the shot along it, across the whole ring         (long range)
//   S+U     Stock: the butt of the rifle, and you stand ten steps away, your heels ploughing the snow
//   I       Listen: she lowers her head, every sound runs in to her; strike her now and what you strike is snow:
//           she kneels on your other side and the shot is on its way. Not struck, she has only waited (passive)   (counter)
//   S+I     Whiteout: she drops into the snow and is gone (75 frames, she may walk; whoever aims at her aims at the heap she lay
//           down in); coming up throws whoever stands there. Her next shot is a heavy one: +55%, breaks a guard, goes through
//   W+O     One Breath: she kneels and breathes in for as long as O is held (up to 75 frames); the ring goes dark, the flakes
//           run into the muzzle; then everything stops, and then it hits. A tap (or a bot) gives the short one    (long range)
//   S+O     Cold Barrel: the barrel is ice; the first hit freezes for a moment, the next ones slow
//   O       Hush: not a sound out of her, the flakes round her hang still, no thread and no tracer before a shot has landed,
//           and every shot has a second one behind it: also after the Stock, the counter and One Breath. Whiteout loads two rounds
//   W+I     The White Silence: one round goes into the rifle, everything turns white and the music stops; footprints go round
//           you and away; one breath, one red thread; the bullet among flakes that hang in the air; and then the sound comes back
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, I = SW.input, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, show, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, atan = Math.atan2, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, hyp = Math.hypot, RAD = PI / 180;
  const C = { w: '#ffffff', s: '#e3eaf5', sd: '#b4c1d8', d: '#8897b4', dd: '#4c5a78', ink: '#0a0e18', r: '#e02530', rd: '#8a0f1a', rl: '#ff7a70', brass: '#e8b04a', ice: '#9fe0ff' }, SNOW = [C.dd, C.sd, C.s, C.w], POW = ['#5a6a8a', '#b4c1d8', '#f4f8ff'], ICE = ['#2a5a8a', '#7cc8f0', '#e6faff'];
  const FLOOR = 224, SCL = 1.04, BUTT = -10.5, MUZ = 36, RING = 27, CW = 120, CH = 96;   // the rifle in pixels from its grip: the butt, the muzzle, the ring the cord hangs from; the cells of her sheets (the usual ones are too small for it)

  // ================= the rifle: longer than she is, thinner than it should be, wrapped in strips of cloth =================
  const mod = (a, b) => ((a % b) + b) % b;
  // what is at u along it (from the grip to the muzzle) and v across it (- is its upper side): a letter of the colours below, 0 for nothing
  const gun = (u, v) => {
    if (u < BUTT - 0.4 || u > MUZ + 0.4) return 0;
    if (u < -2) { const k = (-2 - u) / 8.5, a = -1.4, b = 1.7 + 2.3 * k * k + 0.4 * k; if (v < a || v > b) return 0; return u < BUTT + 1 ? 'D' : mod(floor(u) + floor(v + 9), 4) === 0 ? 'S' : v > b - 1.1 ? 'S' : v < a + 1 ? 'L' : 'M'; }   // the stock
    if (u < 5.4) { if (v > 1.7 && v < 3.6 && u > -1.6 && u < 2) return (v > 2.7 || u < -0.7 || u > 1.2) ? 'D' : 0; if (v < -1.8) return v > -3.7 && u > 1.2 && u < 2.6 ? 'D' : 0; return v > 1.9 ? 0 : v > 0.8 ? 'S' : u > 0 && u < 4.4 && v < -0.5 ? 'D' : 'M'; }   // trigger, bolt, chamber
    if (u < 18) return abs(v) > 1.6 ? 0 : mod(floor(u) - floor(v + 9), 4) === 0 ? 'S' : v < 0.5 ? 'L' : 'M';   // the wrapped wood
    if (u > 32.6 && u < 33.8 && v < -1 && v > -3) return 'D';   // the sight
    if (abs(u - RING) < 0.8 && v > 0.8 && v < 2.4) return 'r';
    if (abs(u - 22.6) < 1.3) return abs(v) > 1.5 ? 0 : v < 0 ? 'L' : 'S';   // a last strip of cloth
    if (u > 33) return abs(v) > 1.55 ? 0 : u < 33.9 || u > 35.6 ? 'D' : v < 0 ? 'L' : 'M';
    return abs(v) > 1.02 ? 0 : v < 0 ? 'L' : 'M';
  };

  // ================= her stances: the legs, and where the rifle is; the arms go where the rifle wants them =================
  // the joints of a pose in pixels, (0, 0) = the ground under her, y down, facing right
  const geo = p => {
    const s = a => sin(a * RAD), c = a => cos(a * RAD), T = 7 * SCL, U = 6 * SCL, leg = (t, k) => [s(t) * T, c(t) * T, s(t) * T + s(t - k) * T, c(t) * T + c(t - k) * T], arm = (t, e) => [s(t) * U, c(t) * U, s(t) * U + s(t + e) * U, c(t) * U + c(t + e) * U];
    const F = leg(p.lF, p.lFk), B = leg(p.lB, p.lBk), hx = (p.hx || 0) * SCL, hy = (p.air ? -2 * T + (p.hy || 0) * SCL : -max(F[3], B[3])) - 2, sx = hx + s(p.lean) * 12 * SCL, sy = hy - c(p.lean) * 12 * SCL, ax = sx + SCL, bx = sx - SCL, ay = sy + 2 * SCL, a = arm(p.aF || 0, p.aFe || 0), b = arm(p.aB || 0, p.aBe || 0);
    return { hx, hy, sx, sy, ax, ay, bx, F: [hx + SCL + F[0], hy + F[1], hx + SCL + F[2], hy + F[3]], B: [hx - SCL + B[0], hy + B[1], hx - SCL + B[2], hy + B[3]], ae: [ax + a[0], ay + a[1]], ah: [ax + a[2], ay + a[3]], be: [bx + b[0], ay + b[1]], bh: [bx + b[2], ay + b[3]], mx: sx + s(p.lean) * 6 * SCL + SCL, my: sy - c(p.lean) * 6 * SCL };
  };
  const reachTo = (bx, by, tx, ty) => { const dx = tx - bx, dy = ty - by, L = 12 * SCL, d = min(hyp(dx, dy), L * 0.995), t = atan(dx, dy) / RAD, b = Math.acos(d / L) / RAD; return [t - b, 2 * b]; };
  // lean, front leg (thigh, knee), back leg; the grip at (gx, gy) pixels from the front shoulder (or, with w, from the ground under her), a: how far the muzzle points up
  // o { f1, f2: where along it the front and the back hand hold it (f2 null: the back arm is free: aB, aBe), beh: the rifle is behind her }
  const K = (lean, lF, lFk, lB, lBk, gx, gy, a, o) => {
    const p = Object.assign({ lean, lF, lFk, lB, lBk, aB: -14, aBe: 18 }, o); let g = geo(p); p.k = [lean, lF, lFk, lB, lBk, gx, gy, a, o || {}]; let x = p.w ? gx : g.ax + gx, y = p.w ? gy : g.ay + gy; const D = [cos(a * RAD), -sin(a * RAD)], u1 = p.f1 || 0, u2 = p.f2 === undefined ? 6 : p.f2;
    [p.aF, p.aFe] = reachTo(g.ax, g.ay, x + D[0] * u1, y + D[1] * u1); if (!p.w) { g = geo(p); x = g.ah[0] - D[0] * u1; y = g.ah[1] - D[1] * u1; } if (u2 !== null) [p.aB, p.aBe] = reachTo(g.bx, g.ay, x + D[0] * u2, y + D[1] * u2);
    p.gun = { x, y, a, u2 }; return p;
  };
  const mixK = (p, q, t) => { const A = p.k, B = q.k, o = Object.assign({}, t < 0.5 ? A[8] : B[8]); if (!!A[8].w === !!B[8].w) return K(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => lerp(A[i], B[i], t)), o); const g = geo(p), h = geo(q), at = (s, m) => (s.k[8].w ? [s.gun.x - m.ax, s.gun.y - m.ay] : [s.k[5], s.k[6]]), a = at(p, g), b = at(q, h); delete o.w; return K(...[0, 1, 2, 3, 4].map(i => lerp(A[i], B[i], t)), lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(A[7], B[7], t), o); };
  const AIM = [-36, -24, -12, 0, 12, 24, 36], RUN = (art.POSES.run || []).map(p => [p.lean, p.lF, p.lFk, p.lB, p.lBk]);
  const POSE = {
    idle: [K(1, 8, 2, -9, 4, 11, BUTT, 88, { w: 1, f1: 11, f2: null, aB: -10, aBe: 16 }), K(2, 10, 6, -9, 7, 11, BUTT, 88, { w: 1, f1: 10.4, f2: null, aB: -12, aBe: 18 })],
    run: RUN.map((q, i) => K(13, q[1], q[2], q[3], q[4], 6 + (i % 4 === 1 ? 1 : 0), 5 - (i % 4 === 2 ? 1 : 0), 27 + [0, 3, 5, 3][i % 4], { tr: 62 + (i % 4) * 5 })),
    jump: [K(6, 66, 92, 2, 66, 5, 3, 48, { tr: 12 })], fall: [K(-2, 34, 46, -18, 48, 6, 1, 14, { tr: 140 })], dash: [K(44, 62, 84, -48, 22, 7, 6, -4, { tr: 86 })],
    guard: [K(-2, 24, 28, -22, 18, 8, 0, 82, { f2: 9 })], hurt: [K(-20, 24, 14, -8, 24, 8, 0, 52, { f2: null, aB: -60, aBe: 10, tr: 26 })], down: [K(-85, 88, 4, 80, 6, -6, -3, 6, { w: 1, air: 1, hy: 11, f2: null, aB: -80, aBe: 10, tr: 80 })],
    a1: [K(-4, 20, 16, -16, 12, 0, 5, 2, { tr: 20 }), K(17, 34, 20, -28, 6, 11, 2, 0, { f2: 1, tr: 52 }), K(7, 24, 16, -20, 10, 6, 4, 2, { tr: 34 })],
    a2: [K(-8, 18, 14, -14, 12, -2, 1, 118, { f2: 6, tr: 16 }), K(19, 36, 22, -30, 6, 9, 1, 176, { f1: 0, f2: -3, tr: 56 }), K(8, 26, 16, -22, 10, 7, 3, 150, { f2: 4, tr: 36 })],
    a3: [K(-4, 70, 104, -6, 12, 1, 5, 74, { f2: 6 }), K(-17, 88, 2, -6, 8, 2, 4, 66, { f2: 7, tr: 34 }), K(-6, 48, 52, -8, 10, 3, 5, 60, { f2: 6 })],
    a4: [K(14, 40, 34, -30, 14, -1, 6, 3, { f2: 6, tr: 40 }), K(-14, 30, 16, -34, 10, 0, 4, 12, { f2: 6, tr: 14 }), K(-5, 26, 18, -26, 10, 4, 6, 4, { tr: 28 })],   // (the fourth is a shot)
    launcher: [K(20, 58, 92, -24, 50, 3, 8, 164, { f2: 4, tr: 40 }), K(-9, 16, 8, -16, 8, 7, -7, 238, { f2: 4, tr: 8 }), K(-2, 14, 8, -14, 8, 6, 0, 206, { f2: 4 })],
    sweep: [K(24, 52, 108, 12, 112, 2, 6, -4, { tr: 30 }), K(26, 62, 112, 4, 112, 10, 8, -5, { f2: 2, tr: 60 }), K(22, 54, 108, 10, 112, 6, 7, 2)],
    air: [K(-4, 40, 70, 0, 60, 2, -7, 236, { f2: 5, tr: 60 }), K(24, 58, 60, -26, 60, 9, 3, 142, { f2: 5, tr: 110 }), K(10, 36, 50, -16, 50, 7, 3, 60, { tr: 120 })],
    cast: [K(-2, 22, 20, -20, 12, 4, 5, 44, { tr: 20 }), K(-5, 30, 20, -28, 8, 5, 7, 0, { tr: 44 }), K(-9, 26, 18, -26, 10, 3, 6, 9, { tr: 30 })],
    special: [K(18, 58, 92, -30, 70, 4, 6, 10, { tr: 40 }), K(12, 68, 100, -20, 96, 7, 0, 0, { tr: 30 }), K(6, 66, 100, -20, 98, 5, 0, 8, { tr: 24 })],
    charge: [K(10, 70, 84, -14, 100, 12, BUTT, 90, { w: 1, f1: 7, f2: 11, tr: 20 }), K(12, 70, 86, -14, 102, 12, BUTT, 90, { w: 1, f1: 7, f2: 11, tr: 24 })],
    climb: [K(2, 30, 60, 5, 10, 4, 0, 70, { air: 1, hy: -2 }), K(2, 5, 10, 30, 60, 4, 0, 74, { air: 1, hy: -2 })], cling: [K(-6, 40, 80, 10, 40, -4, 4, 72, { air: 1, f2: null, aB: 80, aBe: 60 })],
    cheer: [K(-3, 12, 4, -12, 4, 9, -4, 86, { f1: 4, f2: null, aB: -30, aBe: 12, tr: 24 })],
    land: [K(16, 50, 98, -26, 74, 6, 5, 20, { tr: 110 })], turn: [K(0, 8, 12, -8, 12, 3, 4, 74)],
    hurtb: [K(-32, 40, 36, -14, 30, 6, -4, 66, { f2: null, aB: -95, aBe: 20, tr: 18 })], hurtf: [K(24, 14, 24, -28, 30, 6, 7, -24, { tr: 70 })],
    // only hers: from the hip at seven angles and its kick, the same kneeling, lying in the snow, the butt of the rifle, listening
    ship: AIM.map(a => K(-3 - a * 0.1, 30, 20, -28, 8, 5, 7 - a * 0.03, a, { tr: 40 })), shipr: AIM.map(a => K(-11 - a * 0.1, 26, 18, -30, 10, 1, 5 - a * 0.03, a + 9, { tr: 24 })),
    skn: AIM.map(a => K(9 - a * 0.22, 74, 82, -14, 100, 7, -1, a, { f2: 5, tr: 30 })), sknr: AIM.map(a => K(-3 - a * 0.22, 70, 80, -16, 98, 3, -2, a + 7, { f2: 5, tr: 14 })),
    slie: [K(74, 78, 6, 96, 4, 8, -3, 3, { air: 1, hy: 10.5, tr: 84 })], sdive: [K(52, 60, 70, -10, 60, 7, 2, -6, { air: 1, hy: 4, tr: 100 })], sup: [K(38, 66, 104, 20, 104, 6, 3, 10, { tr: 50 })],
    sbutt: [K(-14, 24, 20, -18, 14, -4, 2, 150, { f2: 6, tr: 10 }), K(24, 46, 34, -34, 6, 11, 2, 179, { f2: -3, tr: 70 }), K(13, 34, 24, -28, 8, 8, 3, 168, { f2: 0, tr: 44 })],
    shear: [K(16, 14, 10, -14, 10, 11, BUTT, 90, { w: 1, f1: 8, f2: 13, tr: 8 }), K(18, 15, 13, -14, 12, 11, BUTT, 90, { w: 1, f1: 8, f2: 13, tr: 10 })],
    sload: [K(6, 74, 84, -14, 100, 5, 5, 30, { f2: 2, tr: 24 })],
    vic_shizu: [K(-3, 10, 4, -10, 4, 6, 3, 128, { f2: null, aB: -10, aBe: 14, tr: 20 }), K(-4, 10, 5, -10, 5, 6, 3, 130, { f2: null, aB: -10, aBe: 14, tr: 24 })]
  };
  ['win1', 'win2', 'win3', 'win4'].forEach(n => { POSE[n] = POSE.vic_shizu; });
  ['a1', 'a2', 'a3', 'a4', 'launcher', 'sweep', 'air', 'cast', 'special'].forEach(n => { const f = POSE[n]; POSE[n + '~'] = [mixK(f[0], f[1], 0.55), mixK(f[1], f[2], 0.45)]; });

  // ================= her coat: sewn over the legs when a frame is first painted, with the fur, the red cord and the rifle in her hands =================
  // the colours of the rifle and of what she wears, asleep under the blindfold and awake (js/thorn/shizu.js 'shizu_aw')
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, tab = o => { const t = {}; Object.keys(o).forEach(k => { t[k] = rgb(o[k]); }); return t; };
  const DRESS = tab({ L: '#ffffff', M: '#d8e1ef', S: '#94a3be', D: '#4a5672', r: C.r, K: '#1c2333', cl: '#ffffff', cm: '#e3eaf5', cs: '#b7c4da', cd: '#8797b4', fl: '#c6ccda', fm: '#8f97ac', fd: '#596078', rr: C.r, rd: C.rd, sk: '#cf9478', sd: '#94604e', bt: '#3a3f52' });
  const DRESS_A = Object.assign({}, DRESS, tab({ S: '#8ab6dc', D: '#3a6a9a', cs: '#bcd8f0', cd: '#7ea6cc', fl: '#e6f2ff', fm: '#a8c4e0', fd: '#5f82a8' }));
  function dress(im, p, H) {
    const w = im.width, h = im.height, d = im.data, X0 = w / 2, Y0 = h - 2, g = geo(p), has = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1 && d[(y * w + x) * 4 + 3] > 0;
    const dot = (x, y, c) => { x = floor(x + X0); y = floor(y + Y0); if (x < 1 || y < 1 || x > w - 2 || y > h - 2) return; const k = (y * w + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; };
    const pl = (x0, y0, x1, y1, r, c) => { const n = max(1, Math.ceil(hyp(x1 - x0, y1 - y0) * 1.5)); for (let i = 0; i <= n; i++) { const x = R(lerp(x0, x1, i / n) - r / 2), y = R(lerp(y0, y1, i / n) - r / 2); for (let j = 0; j < r; j++) for (let q = 0; q < r; q++) dot(x + q, y + j, c); } };
    const tr = p.tr === undefined ? 14 : p.tr, flat = abs(p.lean) > 60, kn = p.lBk > 90 && p.lFk > 60 && !p.air;
    // the fur round the tops of her boots
    [[g.B, H.fd, H.fd], [g.F, H.fm, H.fl]].forEach(([l, a, b]) => { const x = lerp(l[0], l[2], 0.42), y = lerp(l[1], l[3], 0.42), q = hyp(l[2] - l[0], l[3] - l[1]) || 1, nx = -(l[3] - l[1]) / q, ny = (l[2] - l[0]) / q; for (let i = -2; i <= 2; i++) { dot(x + nx * i, y + ny * i, i > 0 ? a : b); if (i % 2) dot(x + nx * i + (l[2] - l[0]) / q, y + ny * i + (l[3] - l[1]) / q, a); } });
    // the coat: from the sash to the calves, open in front, its tail going where the wind of her running takes it
    if (!p.nocoat) {
      const back = max(tr * 0.92 + 8, -min(p.lF, p.lB) * 0.8 + 9), fore = tr * 0.42 + 9, len = (kn ? 11 : 13) * SCL, base = p.lean * RAD, bx = g.hx - cos(base) * 3.6, by = g.hy - sin(base) * 3.6 - 1, fx0 = g.hx + cos(base) * 3.4, fy = g.hy + sin(base) * 3.4 - 1, n = 46;
      const da = (flat ? 90 : back) * RAD, db = (flat ? 84 : fore) * RAD;
      for (let i = 0; i <= n; i++) {
        const t = i / n, bend = sin(t * PI) * 1.2, ax = bx - sin(da) * len * t - bend, ay = by + cos(da) * len * t, cx = fx0 - sin(db) * len * t + bend * 0.5, cy = fy + cos(db) * len * t, m = 40;
        for (let j = 0; j <= m; j++) {
          const s = j / m, x = lerp(ax, cx, s), y = lerp(ay, cy, s) + (t > 0.7 ? sin(s * PI) * 0.8 : 0); if (y > -0.6) continue; const wave = sin(s * 8.5 + t * 1.4 + tr * 0.05), hem = t > 0.8;
          if (hem && t > 0.93 && h2(floor(x + 90), 7) > 0.55) continue; dot(x, y, hem ? (h2(floor(x + 60), floor(y + 90)) > 0.62 ? H.fd : s > 0.6 && t < 0.92 ? H.fl : H.fm) : s > 0.94 ? H.fm : s < 0.1 ? H.cd : wave < -0.62 ? H.cd : wave < -0.2 ? H.cs : s > 0.62 && wave > 0.3 ? H.cl : H.cm);
        }
      }
    }
    // a red cord for a belt, wound twice, one end hanging
    if (!flat) { const a = p.lean * RAD; for (let i = -4; i <= 3; i++) { dot(g.hx + cos(a) * i, g.hy + sin(a) * i - 2, i < -2 ? H.rd : H.rr); dot(g.hx + cos(a) * i, g.hy + sin(a) * i - 1, i % 2 ? H.rr : H.rd); } const q = (tr * 0.8 + 6) * RAD; for (let i = 0; i < 6; i++) dot(g.hx - 2 - sin(q) * i, g.hy + cos(q) * i, i === 5 ? H.rd : H.rr); }
    // the rifle, a dark line round it where it crosses her
    const u = p.gun; let on = null;
    if (u) {
      const a = u.a * RAD, ca = cos(a), sa = sin(a), turned = cos(a) < -0.02 ? -1 : 1, x0 = min(u.x + ca * BUTT, u.x + ca * MUZ) - 5, x1 = max(u.x + ca * BUTT, u.x + ca * MUZ) + 5, y0 = min(u.y - sa * BUTT, u.y - sa * MUZ) - 5, y1 = max(u.y - sa * BUTT, u.y - sa * MUZ) + 5; on = new Map();
      for (let y = floor(y0); y <= y1; y++) for (let x = floor(x0); x <= x1; x++) {
        let n = 0, best = 0; const seen = {}; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const dx = x + (i + 0.5) / 3 - u.x, dy = y + (j + 0.5) / 3 - u.y, k = gun(dx * ca - dy * sa, (dx * sa + dy * ca) * turned); if (!k) continue; n++; seen[k] = (seen[k] || 0) + 1; if (!best || seen[k] > seen[best] || (i === 1 && j === 1)) best = k; }
        if (n >= 4) on.set(x + ',' + y, [x, y, best]);
      }
      on.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => { const X = x + q[0], Y = y + q[1]; if (!on.has(X + ',' + Y) && has(X + X0, Y + Y0)) dot(X, Y, H.K); }));
      on.forEach(([x, y, k]) => { if (p.beh && has(x + X0, y + Y0)) return; dot(x, y, H[k]); });
    }
    // the collar: grey fur, a little snow on her shoulders
    { const l = p.lean * RAD, X = g.sx, Y = g.sy; for (let i = -6; i <= 5; i++) for (let j = -3; j <= 3; j++) { const e = hyp((i + 0.5) / 5.9, j / 3.1), q = h2(i + 9, j + 31); if (e > 1.04 || (e > 0.8 && q > 0.6) || (i > 0 && j < -1)) continue; const x = X + cos(l) * i + sin(l) * -j * 0.6, y = Y + sin(l) * i + j + (i > 1 ? 1 : 0); dot(x, y, j <= -2 && i < -1 && q > 0.35 ? H.cl : j + i * 0.3 < -1 ? H.fl : q > 0.45 || j < 1 ? H.fm : H.fd); } }
    // the near arm over it all: sleeve, cuff of fur, hand
    { const c = (x, y, X, Y, k) => [lerp(x, X, k), lerp(y, Y, k)], [ex, ey] = g.ae, [hx, hy] = g.ah, q = c(ex, ey, hx, hy, 0.62); pl(g.ax, g.ay + 1, ex, ey + 1, 3, H.cs); pl(ex, ey + 1, q[0], q[1] + 1, 3, H.cs); pl(g.ax, g.ay, ex, ey, 3, H.cm); pl(ex, ey, q[0], q[1], 3, H.cm); pl(g.ax, g.ay - 1, ex, ey - 1, 1, H.cl);
      if (!flat || u) { pl(q[0], q[1], q[0], q[1], 4, H.fm); dot(q[0] - 1, q[1] - 2, H.fl); dot(q[0], q[1] - 2, H.fl); dot(q[0] + 1, q[1] - 1, H.fl); dot(q[0] - 2, q[1] + 1, H.fd); dot(q[0], q[1] + 1, H.fd); pl(hx, hy, hx, hy, 3, H.sk); dot(hx + 0.5, hy + 0.8, H.sd); dot(hx - 0.8, hy + 0.8, H.sd); } }
    // the fingers of the other hand round the wood
    if (u && u.u2 !== null) { const a = u.a * RAD, x = u.x + cos(a) * u.u2, y = u.y - sin(a) * u.u2; [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1]].forEach(([i, j], k) => dot(x + i, y + j, k > 2 ? H.sd : H.sk)); }
  }

  // her sheets: the usual body in larger cells (she and the rifle do not fit into the others), dressed, then outlined
  const OWN = Object.keys(POSE).filter(n => /^(s[a-z]{2,}|sup)$/.test(n) && !/^(sweep|special)$/.test(n)), MINE = /^shizu(_aw)?[+!#]?$/, _bake = art.bake;
  const points = p => { const u = p.gun, g = geo(p), at = k => (u ? [u.x + cos(u.a * RAD) * k, u.y - sin(u.a * RAD) * k] : [g.ah[0], g.ah[1]]); return { ring: at(RING), muz: at(MUZ), grip: at(0), butt: at(BUTT), a: u ? u.a : 0, mouth: [g.mx + 5, g.my + 3], u: !!u }; };
  art.bake = function (id, cfg, set) {
    if (!MINE.test(id)) return _bake.apply(this, arguments);
    const PO = art.POSES, SE = art.SETS, keep = {}, was = SE[set]; Object.keys(POSE).forEach(n => { keep[n] = PO[n]; PO[n] = POSE[n]; }); if (set === 'hero') SE[set] = was.concat(OWN);
    try {
      const r = _bake.apply(this, arguments), s = art.sheets[id], z = s.job, L = [], H = /_aw/.test(id) ? DRESS_A : DRESS; (set === 'hero' ? SE[set] : was).forEach(n => PO[n].forEach(p => L.push(p))); const dx = (CW - s.fw) / 2, dy = CH - s.fh;
      const n = art.sheets[id] = art.sheet({ fw: CW, fh: CH, cols: 10, ox: CW / 2, oy: CH - 2, anims: s.anims, cfg: s.cfg }, { n: z.n, paint: (x, i) => { x.save(); x.translate(dx, dy); z.paint(x, i); x.restore(); }, passes: [(im, i) => dress(im, L[i], H)].concat(z.passes), face: z.face }); n.shP = L.map(points); return r;
    } finally { SE[set] = was; Object.keys(keep).forEach(n => { if (keep[n] === undefined) delete PO[n]; else PO[n] = keep[n]; }); }
  };
  const spots = {}; const spot = (n, f) => { const k = n + f; return spots[k] || (spots[k] = points(POSE[n][f])); };   // the same points for the moves: spot('ship', 3).muz

  // ================= what lives on her: the red cord, the frost on the barrel, her breath =================
  // quiet: frames since the last shot; load: frames left in which her next shot is a heavy one (Whiteout), loads: how many; ang, va: the cord (0 = straight down, + = forward);
  // aim: frames in which it points along the line of fire (aimA, + = up); dim: how dark the ring is while she breathes in; gone: frames left under the snow
  const st = p => p.thS || (p.thS = { quiet: 0, load: 0, loads: 0, ang: 0, va: 0, rx: null, ry: 0, aim: 0, aimA: 0, dim: 0, gone: 0, br: 60, still: 0, cold: 0, rise: 0 });
  const FULL = 240, level = S => c1(S.quiet / FULL), awake = p => p.awakeT > 0, iced = p => p.modeT > 0;
  const mine = p => { const f = TH.fOf(p); return f && f.hero === 'shizu'; };
  const snd = (p, n) => { if (!awake(p)) TH.sfx(n); };   // Hush: not a sound
  const at = (p, n, i, k) => { const q = spot(n, i)[k || 'muz']; return [p.x + p.face * q[0], p.y + q[1]]; };
  // the cord: 13 pixels of red from the ring under the barrel
  const cord = (ctx, x, y, d, ang, T, white) => {
    let X = x, Y = y + 1; const P0 = [[X, Y]]; for (let i = 0; i < 7; i++) { const a = ang * (0.62 + i * 0.1) + sin(T * 0.13 - i * 0.9) * 0.1; X += sin(a) * 1.9 * d; Y += cos(a) * 1.9; P0.push([X, Y]); }
    if (!white) { ctx.fillStyle = '#2a0408'; P0.forEach(([a, b]) => ctx.fillRect(R(a) - 1, R(b), 3, 2)); } ctx.fillStyle = white ? '#ffffff' : C.r; P0.forEach(([a, b], i) => ctx.fillRect(R(a), R(b), 1, i ? 2 : 1)); if (!white) { ctx.fillStyle = C.rl; ctx.fillRect(R(X), R(Y), 1, 2); ctx.fillStyle = C.r; ctx.fillRect(R(X) - (d > 0 ? 1 : -1), R(Y) + 1, 1, 2); }
  };
  // where a hero is drawn outside a fight (menus, the entrance, ghosts) the cord hangs and sways by itself
  let cur = null, look = null; const _fr = art.frame, _ad = art.draw;
  art.frame = function (s, f) { if (look && s && s.shP) { look.s = s; look.f = f; } return _fr.apply(this, arguments); };
  art.draw = function (ctx, id, anim, fi, x, y, flip, o) {
    if (cur || !MINE.test(id)) return _ad.apply(this, arguments); const q = look = {}; let r; try { r = _ad.apply(this, arguments); } finally { look = null; }
    if (q.s && !(o && o.noCord)) { const pt = q.s.shP[q.f], d = flip ? -1 : 1; if (pt && pt.u) { ctx.save(); if (o && o.alpha !== undefined) ctx.globalAlpha *= o.alpha; cord(ctx, x + d * pt.ring[0], y + pt.ring[1], d, sin(SW.frame * 0.05) * 0.16, SW.frame * 0.4, o && o.flash); ctx.restore(); } } return r;
  };
  const along = (pt, u, v) => [pt.grip[0] + cos(pt.a * RAD) * u + sin(pt.a * RAD) * (v || 0), pt.grip[1] - sin(pt.a * RAD) * u + cos(pt.a * RAD) * (v || 0)];
  // under everything: the dark while she breathes in; Hush: the flakes round her have stopped falling
  const before = (ctx, p, sx, sy) => {
    const S = st(p), T = SW.frame; cur = p;
    if (S.dim > 0.02) { ctx.globalAlpha = S.dim * 0.62; rect(ctx, '#04060f', 0, 0, 480, 270); ctx.globalAlpha = 1; }
    if (awake(p) && !(p.thHide > 0)) { const cx = p.x - sx, cy = p.y - sy, x0 = floor((p.x - 92) / 17), a = min(1, p.awakeT / 60); for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { const gx = x0 + i, X = gx * 17 + h2(gx, j) * 15 - cx, Y = FLOOR - 8 - j * 15 - h2(gx + 50, j) * 13 - cy, q = 1 - hyp(X - sx, (Y - sy + 30) * 1.15) / 96; if (q <= 0) continue; ctx.globalAlpha = min(1, q * 1.7) * a; const s = h2(gx, j + 9) > 0.6; rect(ctx, '#7ea6cc', X, Y, s ? 3 : 1, 1); if (s) rect(ctx, '#7ea6cc', X + 1, Y - 1, 1, 3); rect(ctx, '#ffffff', X + (s ? 1 : 0), Y, 1, 1); } ctx.globalAlpha = 1; }
  };
  const after = (ctx, p, sx, sy) => {
    cur = null; const S = st(p), F = p.thFrame, pt = F && F.s && F.s.shP && F.s.shP[F.f], d = p.face, T = SW.frame; if (p.thHide > 0 || !pt || !pt.u) return; const put = (u, v) => { const q = along(pt, u, v); return [sx + d * q[0], sy + q[1]]; }, up = cos(pt.a * RAD) >= 0 ? 1 : -1;
    const k = level(S), n = floor(k * 6 + 0.001);
    if (iced(p)) {   // Cold Barrel: the barrel is ice, and the cold falls off it
      const a = put(5, 0), b = put(MUZ, 0); TH.line(ctx, a[0], a[1], b[0], b[1], 4, ['#1c4a80', '#5ab4ea', '#e6faff']); for (let i = 0; i < 6; i++) { const [x, y] = put(8 + i * 5, 0), l = 2 + floor(h2(i, 3) * 4); rect(ctx, '#1c4a80', x - 1, y + 1, 3, l); rect(ctx, '#9fe0ff', x, y + 1, 1, l + 1); }
      for (let i = 0; i < 6; i++) { const q = ((T * 0.022 + h2(i, 7)) % 1), [x, y] = put(8 + h2(i, 2) * 27, 0); ctx.globalAlpha = 0.75 * (1 - q); rect(ctx, i & 1 ? '#9fe0ff' : '#e6faff', x + sin(T * 0.07 + i) * 2, y + 3 + q * 15, 2, 1); } ctx.globalAlpha = 1;
    }
    // the longer she waits: her breath runs along the barrel and stays there as frost
    for (let i = 0; i < n; i++) { const u = 8 + i * 4.8, [x, y] = put(u, -1.6 * up), [x2, y2] = put(u + 2, 1.6 * up); rect(ctx, '#bfe8ff', x, y, 2, 1); rect(ctx, '#8fd0f6', x2, y2, 1, 1 + (i & 1)); if (i % 2 === 0) rect(ctx, '#ffffff', x + 1, y - 1, 1, 1); }
    if (k > 0.12) for (let i = 0; i < 2; i++) { const u = (T * 0.55 + i * 21) % 42, [x, y] = put(u - 3, -3.4 * up); ctx.globalAlpha = 0.8 * min(1, k * 1.6); rect(ctx, '#d8ecff', x, y, 2, 1); rect(ctx, '#9fc4e8', x - d * 2, y, 1, 1); ctx.globalAlpha = 1; }
    if (k >= 1 || S.load > 0) { const [x, y] = put(MUZ, 0), q = T % 34, c = S.load > 0 ? C.r : '#9fe0ff'; if (q < 9) { const s = q < 5 ? q : 9 - q; rect(ctx, c, x - s, y, s * 2 + 1, 1); rect(ctx, c, x, y - s, 1, s * 2 + 1); rect(ctx, '#ffffff', x - 1, y - 1, 3, 3); } else rect(ctx, '#ffffff', x, y, 1, 1); }
    if (S.load > 0) { const a = put(-1, 0); rect(ctx, C.r, a[0] - 1, a[1] - 1, 3, 2); if (T % 10 < 5) rect(ctx, '#ffffff', a[0], a[1] - 1, 1, 1); }
    const r = put(RING, 1.6 * up); cord(ctx, r[0], r[1], d, S.ang, T, false);
  };
  // a cloud of breath from her mouth
  const puff = (z, p, big) => { const F = p.thFrame, pt = F && F.s && F.s.shP && F.s.shP[F.f]; if (!pt || p.thHide > 0) return; const d = p.face, x = p.x + d * pt.mouth[0], y = p.y + pt.mouth[1], sd = R(p.x); show(z, x, y, 34, (ctx, sx, sy, t) => { const k = t / 34; for (let i = 0; i < 6; i++) { const q = out(k) * (7 + h2(i, sd) * 11) * (big ? 1.5 : 1), s = max(1, R((1.4 + sin(k * PI) * 2.4 * h2(i, 4)) * (big ? 1.3 : 1))); ctx.globalAlpha = 0.62 * (1 - k); art.disc(ctx, i & 1 ? '#cfe0f4' : '#8fa6c8', R(sx + d * q), R(sy + (h2(i, sd + 2) - 0.6) * 7 * k - k * 4), s); } }); };

  // ================= a shot =================
  // a straight bar w thick from one point to the other, no soft edges; o { rag 0-1 torn, sd, tap: so many pixels until it is as thick as that }
  const band = (ctx, x0, y0, x1, y1, w, c, o) => { const dx = x1 - x0, n = abs(dx), s = dx < 0 ? -1 : 1, m = n ? (y1 - y0) / n : 0, q = max(1, min(8, abs(m) < 0.02 ? 8 : floor(1 / abs(m)))), h = w * hyp(1, m), rag = (o && o.rag) || 0, sd = (o && o.sd) || 0, tap = (o && o.tap) || 0; ctx.fillStyle = c; for (let i = 0; i < n; i += tap && i < tap ? min(q, 2) : q) { const l = min(tap && i < tap ? 2 : q, q, n - i), hh = max(1, R(h * (1 - rag * h2(i, sd)) * (tap && i < tap ? 0.25 + 0.75 * Math.sqrt(i / tap) : 1))); ctx.fillRect(R(s > 0 ? x0 + i : x0 - i - l), R(y0 + m * (i + l / 2) - hh / 2), l, hh); } };
  // a hoop of air seen from the side: no gaps
  const hoop = (ctx, x, y, rx, ry, c, w) => { ctx.fillStyle = c; const n = max(3, R(ry)); let was = 0; for (let i = -n; i <= n; i++) { const q = rx * Math.sqrt(max(0, 1 - (i / n) * (i / n))), l = max(w, R(abs(q - was)) + 1), yy = R(y + i * ry / n); ctx.fillRect(R(x - q - w / 2), yy, l, 1); ctx.fillRect(R(x + q + w / 2 - l), yy, l, 1); was = q; } };
  // how far a line from (x, y) runs before it meets the floor, a wall or the top
  const reach = (z, x, y, dx, dy) => { let L = 700; if (dy > 0.001) L = min(L, (N.floorY(z, x, y) - y) / dy); else if (dy < -0.001) L = min(L, (y + 30) / -dy); if (dx > 0.001) L = min(L, (z.pw - 2 - x) / dx); else if (dx < -0.001) L = min(L, (x - 2) / -dx); return max(8, L); };
  const tri = (ctx, x, y, a, l, w, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(R(x + sin(a) * w), R(y - cos(a) * w)); ctx.lineTo(R(x + cos(a) * l), R(y + sin(a) * l)); ctx.lineTo(R(x - sin(a) * w), R(y + cos(a) * w)); ctx.closePath(); ctx.fill(); };
  // splinters of snow thrown along a
  const spray = (z, x, y, a, n, r, o) => { o = o || {}; const sd = R(x * 3 + y), W0 = o.wide || 0.5, life = o.life || 20, cols = o.cols || POW; show(z, x, y, life, (ctx, sx, sy, t) => { const k = t / life; if (t < 5) for (let i = 0; i < 5; i++) { const q = a + (h2(i, sd) - 0.5) * W0 * 1.5; tri(ctx, sx, sy, q, r * (0.6 + h2(i, sd + 1) * 0.7) * (0.5 + t * 0.14), 4 - t * 0.6, t < 3 ? '#ffffff' : cols[1]); } for (let i = 0; i < n; i++) { if (h2(i, 6) < k * k) continue; const q = a + (h2(i, sd) - 0.5) * W0 * 2, v = r * (0.5 + h2(i, sd + 2) * 1.1) * out(k), X = sx + cos(q) * v, Y = sy + sin(q) * v + k * k * 26, l = 5 * (1 - k); TH.line(ctx, X, Y, X - cos(q) * l, Y - sin(q) * l, 1, i % 3 ? cols[2] : cols[1]); } }); };
  // the empty case: over her shoulder, two hops on the floor, and it lies there smoking
  const brass = (z, p) => { const d = p.face, gy = N.floorY(z, p.x, p.y - 4); show(z, p.x + d * 7, p.y - 21, 80, (ctx, sx, sy, t, v) => { const X = sx + (v.ex || 0), Y = sy + (v.ey || 0), q = v.rest ? 0 : floor(t / 2) % 4; if (t > 66 && t % 4 < 2) return; rect(ctx, '#3a2408', X - (q & 1 ? 2 : 3), Y - (q & 1 ? 3 : 2), q & 1 ? 4 : 6, q & 1 ? 6 : 4); rect(ctx, C.brass, X - (q & 1 ? 1 : 2), Y - (q & 1 ? 2 : 1), q & 1 ? 2 : 4, q & 1 ? 4 : 2); rect(ctx, '#fff0b8', X - (q & 1 ? 1 : 2) + (q === 2 ? 2 : 0), Y - (q & 1 ? 2 : 1), 1, 1); if (v.rest && t < 56) for (let i = 0; i < 3; i++) { const e = (t * 0.04 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - e); rect(ctx, '#cfe0f4', X + sin(e * 5 + i) * 2, Y - 2 - e * 9, 1, 2); } ctx.globalAlpha = 1; }, { tick(v, g) { if (!v.on2) { v.on2 = true; v.ex = 0; v.ey = 0; v.ax = -d * (1.1 + h2(R(p.x), 3) * 0.7); v.ay = -3.4; } if (v.rest) return; v.ay += 0.3; v.ex += v.ax; v.ey += v.ay; if (v.y + v.ey > gy - 1) { v.ey = gy - 1 - v.y; v.ay *= -0.42; v.ax *= 0.6; if (v.ay > -0.7) v.rest = true; else if (!awake(p)) TH.sfx('deny'); } } }); };
  // the way of a bullet: a white line, rings of air round it, and snow that comes down where it went. o { w, pow 0-1, cold, back: it is only seen when it has landed, and then from there back to her }
  const tracer = (z, x0, y0, x1, y1, o) => {
    const L = hyp(x1 - x0, y1 - y0) || 1, w = o.w || 5, pow = o.pow || 0, n = min(90, floor(L / 4.5)), sd = R(x0 + y1), life = 34 + R(pow * 10), E = o.cold ? ICE : ['#16284a', '#86b4ea', '#ffffff'];
    show(z, x0, y0, life, (ctx, sx, sy, t) => {
      const X1 = sx + x1 - x0, Y1 = sy + y1 - y0, k = t / life, mx = u => lerp(sx, X1, u), my = u => lerp(sy, Y1, u);
      if (o.back) { if (t < 3) return; const q = c1((t - 2) / 5), a = 1 - q; if (t < 11) band(ctx, mx(a), my(a), X1, Y1, t < 7 ? 3 : 1, t < 9 ? '#ffffff' : E[1]); }
      else if (t < 4) { band(ctx, sx, sy, X1, Y1, w + 4, E[0]); band(ctx, sx, sy, X1, Y1, w, E[1]); band(ctx, sx, sy, X1, Y1, max(2, w - 3), '#ffffff'); }
      else if (t < 9) { const q = 1 - (t - 4) / 5; band(ctx, sx, sy, X1, Y1, max(1, w * q * 0.8), E[1], { rag: 0.7, sd: t }); band(ctx, sx, sy, X1, Y1, 1, '#ffffff'); }
      if (!o.back) for (let i = 0; i < 4; i++) { const u = min(0.95, (16 + i * 34 + pow * i * 12) / L), e = c1((t - i * 0.8) / (12 + pow * 6)); if (e <= 0 || e >= 1 || u > 0.94) continue; ctx.globalAlpha = 1 - e; hoop(ctx, mx(u), my(u), 1 + e * 3 + pow * 3, w * 0.8 + e * (9 + pow * 22), e < 0.4 ? '#ffffff' : E[1], e < 0.5 && pow > 0.3 ? 2 : 1); } ctx.globalAlpha = 1;
      if (t > 3) for (let i = 0; i < n; i++) { if (h2(i, 9) < k * 1.1 - 0.12) continue; const u = (i + h2(i, sd)) / n, X = mx(u) + sin(t * 0.09 + i) * 2, Y = my(u) + (h2(i, sd + 1) - 0.5) * (w + 1) + (t - 3) * (0.1 + h2(i, 3) * 0.42); if (o.cold && i % 6 === 0) { rect(ctx, ICE[0], X - 1, Y - 1, 3, 5); rect(ctx, ICE[1], X, Y - 1, 1, 5); rect(ctx, ICE[2], X, Y, 1, 2); } else rect(ctx, i % 3 ? '#ffffff' : '#9fb8dc', X, Y, i % 5 ? 1 : 2, 1); }
    });
  };
  // powder driven out along A: torn flat banks that thin out from the far end, dark below and white above; k 0-1 its age
  const cloud = (ctx, x, y, A, r, k, sd, cols, o) => {
    const n = (o && o.n) || 34, sq = (o && o.sq) || 0.5, a0 = ctx.globalAlpha, ca = cos(A), sa = sin(A), e = out(min(1, k * 1.5)); for (let p = 0; p < 3; p++) for (let i = 0; i < n; i++) {
      const u = (i + h2(i, sd)) / n; if (h2(i, sd + 9) < (k - 0.3 + u * 0.25) * 1.25) continue; const v = r * (0.12 + u * 1.7) * e, w = (h2(i, sd + 1) - 0.5) * r * (0.35 + u * 0.9) * sq * 2 * e, l = max(2, (5 + h2(i, sd + 2) * 12) * (1.05 - u * 0.5) * (0.6 + e * 0.6)), h = max(1, R((4.6 - u * 2.6) * (0.6 + 0.6 * h2(i, sd + 3)) * (1 - k * 0.7)));
      const X = x + ca * v - sa * w, Y = y + sa * v + ca * w - k * r * 0.3 * (0.4 + u) - (p === 2 ? 1 : 0); if (p === 0) rect(ctx, cols[0], X - l / 2 - 1, Y - h / 2 + 1, l + 1, h + 1); else if (p === 1) rect(ctx, cols[1], X - l / 2, Y - h / 2, l, h); else if (i % 3) rect(ctx, cols[2], X - l / 2 + 2, Y - h / 2, max(1, l - 5), max(1, h - 2));
    } ctx.globalAlpha = a0;
  };
  // fire and snow at the muzzle
  const flash = (z, p, x, y, a, pow) => {
    const d = p.face, r = 11 + pow * 22, A = d > 0 ? a : PI - a, sd = R(x); if (awake(p) && pow < 0.9) { show(z, x, y, 22, (ctx, sx, sy, t) => { const k = t / 22; TH.oval(ctx, sx, sy, 3 + k * 5, 3 + k * 11, k < 0.4 ? '#cfe8ff' : '#7ea6cc', 1, { sk: k > 0.4 ? 4 : 0 }); }); return; }
    show(z, x, y, 30, (ctx, sx, sy, t) => { const k = t / 30; if (t > 2) cloud(ctx, sx, sy, A, r * 1.05, k, sd, ['#4c5a78', '#a4b4d0', '#eaf2ff']); if (t < 5) { [[0, 2.5, 5], [0.62, 1.4, 3], [-0.62, 1.4, 3], [2.5, 0.8, 3], [-2.5, 0.8, 3]].forEach(([q, l, w]) => tri(ctx, sx, sy, A + q, r * l * (1 - t * 0.13), w + pow * 4 + 2, '#24406e')); [[0, 2.3, 4], [0.62, 1.2, 2], [-0.62, 1.2, 2], [2.5, 0.6, 2], [-2.5, 0.6, 2]].forEach(([q, l, w]) => tri(ctx, sx, sy, A + q, r * l * (1 - t * 0.13), w + pow * 4, t < 3 ? '#ffffff' : '#cfe6ff')); } });
  };
  // the snow that lay on the barrel jumps off it
  const shaken = (z, p, n, i) => { const g = spot(n, i), d = p.face; show(z, p.x, p.y, 24, (ctx, sx, sy, t) => { for (let j = 0; j < 14; j++) { const u = 6 + j * 2.2, q = along(g, u, -2), v = 1.1 + h2(j, 3) * 1.3, X = sx + d * q[0] + (h2(j, 5) - 0.5) * t * 0.7, Y = sy + q[1] - v * t + 0.085 * t * t; if (t > 13 + h2(j, 8) * 10) continue; rect(ctx, j % 3 ? '#ffffff' : '#a4b4d0', X, Y, j % 4 ? 1 : 2, 1); } }); };
  // the red thread: where the shot will go. Bots read the same from hz
  const thread = (z, p, n, line, o) => { o = o || {}; const [x0, y0, x1, y1] = line(); show(z, x0, y0, n, (ctx, sx, sy, t) => { if (awake(p) && !o.always) return; const q = line(), k = o.k ? o.k(t) : t / n, X = sx + q[0] - x0, Y = sy + q[1] - y0, X1 = sx + q[2] - x0, Y1 = sy + q[3] - y0, g = c1(k * 1.4); ctx.globalAlpha = 0.45 + 0.55 * k; if (k > 0.85) band(ctx, X, Y, X1, Y1, 3, '#3a060c'); if (k < 0.75) TH.line(ctx, X, Y, lerp(X, X1, g), lerp(Y, Y1, g), 1, C.r, { gap: 6 }); else band(ctx, X, Y, X1, Y1, 1, k > 0.85 ? C.rl : C.r); rect(ctx, C.rl, lerp(X, X1, g) - 1, lerp(Y, Y1, g) - 1, 3, 3); ctx.globalAlpha = 1; }, { hz: awake(p) || o.calm ? undefined : { x: (x0 + x1) / 2, half: abs(x1 - x0) / 2 + 6, at: n }, while: () => p.state === 'cast' }); };
  const idx = a => max(0, min(6, R(-a / RAD / 12) + 3));   // which of the seven aiming poses
  // what the next shot is worth: the waiting (up to +30%) and a heavy round out of the snow. Spends both
  const worth = p => { const S = st(p), heavy = S.load > 0, m = (1 + 0.3 * level(S)) * (heavy ? 1.55 : 1); S.quiet = 0; if (heavy && --S.loads <= 0) { S.load = 0; S.loads = 0; } return { m, heavy }; };
  // fires along a (+ = down, as if facing right) from the point [x, y]. o { dmg, w: { m, heavy } (else it is taken now), pow, atk, h thickness, most: the most it may deal, through }
  const fire = (p, z, a, from, o) => {
    const S = st(p), d = p.face, W0 = o.w || worth(p), pow = max(o.pow || 0, W0.heavy ? 0.42 : 0), dx = cos(a) * d, dy = sin(a), [x0, y0] = from, L = reach(z, x0, y0, dx, dy), x1 = x0 + dx * L, y1 = y0 + dy * L, f = TH.foe(p), cold = iced(p), aw = awake(p), h = o.h || 9;
    S.quiet = 0; S.aim = max(S.aim, 10); S.aimA = -a; let dmg = o.dmg * W0.m; if (o.most) dmg = min(dmg, o.most);
    const back = 40, hit = TH.hitLine(x0 - dx * back, y0 - dy * back, x1, y1, h, max(1, R(dmg)), Object.assign({ kx: d * 4.4, ky: -2.3, stun: 24, srcX: p.x, breaker: W0.heavy || undefined }, o.atk));
    const far = f && f.p ? (f.p.x - x0) * dx + (f.p.y - 16 - y0) * dy : 0, near = hit && far < 12, thr = W0.heavy || o.through || near, e = hit && !thr ? far : L, bx = x0 + dx * far, by = y0 + dy * far, s0 = near ? max(-34, far) : 0;
    if (!o.mute) snd(p, pow > 0.6 ? 'explode' : 'shoot'); tracer(z, x0 + dx * s0, y0 + dy * s0, x0 + dx * e, y0 + dy * e, { w: 4 + pow * 9, pow, cold, back: aw && !o.loud }); flash(z, p, x0, y0, a, pow);
    if (hit) { burst(z, bx, by, { r: 13 + pow * 16, n: 9 + R(pow * 8), cols: cold ? ICE : ['#16284a', '#86b4ea', '#ffffff'], chip: 'line', life: 16 + R(pow * 8) }); spray(z, bx, by, atan(dy, dx), 12 + R(pow * 12), 30 + pow * 34, { cols: cold ? ICE : POW }); fx.shake(3 + pow * 8, 7 + R(pow * 10));
      if (cold && f && !f.p.dead) { if (S.cold <= 0 && f.p.state === 'hurt') { S.cold = 150; f.frozen = max(f.frozen || 0, 26); f.p.hurtLen = max(f.p.hurtLen || 0, 26); f.p.vx = 0; ice(z, f.p, 26); } else TH.slow(f, 70); } }
    if (!hit || thr) { const g = abs(y1 - FLOOR) < 4; burst(z, x1, y1, { r: 9 + pow * 10, n: 7, cols: ['#2a3a5a', '#a4b4d0', '#ffffff'], life: 14, flat: g ? 0.4 : 1 }); }
    return hit;
  };
  // frozen for a moment: a shell of ice round somebody, and it breaks
  const ice = (z, q, n) => { const sh = TH.snap(q); show(z, q.x, q.y, n + 14, (ctx, sx, sy, t) => { const s = TH.snap(q) || sh; if (t < n) { if (s) TH.stamp(ctx, s, R(sx), R(sy), t < 3 ? '#ffffff' : ['#173a66', '#3f8ed0', '#9fe0ff', '#f0fcff'], { a: 0.86 }); for (let i = 0; i < 7; i++) { const x = sx - 14 + i * 4.6, l = 4 + h2(i, 5) * 9; tri(ctx, x, sy, -PI / 2 + (i - 3) * 0.16, l * min(1, t / 4), 3, ICE[0]); tri(ctx, x, sy, -PI / 2 + (i - 3) * 0.16, l * min(1, t / 4) - 2, 2, i & 1 ? ICE[1] : ICE[2]); } } else { const k = (t - n) / 14; for (let i = 0; i < 16; i++) { const a = h2(i, 3) * PI * 2, v = 10 + h2(i, 4) * 26, X = sx + cos(a) * v * out(k), Y = sy - 18 + sin(a) * v * out(k) + k * k * 22; tri(ctx, X, Y, a + k * 5, 5 * (1 - k) + 1, 2, i & 1 ? ICE[1] : ICE[2]); } } }, { on: q }); };

  // ================= snow =================
  // thrown up out of the ground: a crown of white spikes, then lumps that fall and a low cloud. o { n, wide, life, seed }
  const splash = (z, x, y, r, o) => {
    o = o || {}; const n = o.n || 13, sd = o.seed === undefined ? R(x) : o.seed, life = o.life || 36, wide = o.wide || 1; show(z, x, y, life, (ctx, sx, sy, t) => {
      const k = t / life; if (t > 2) mist(ctx, sx, sy, r * 1.15 * wide, c1((t - 2) / (life - 2)), sd);
      if (t < 12) { const g = t < 3 ? 0.55 + t * 0.17 : 1, f = max(0, 1 - max(0, t - 5) / 7); for (let q = 0; q < 3; q++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = -PI + 0.16 + u * (PI - 0.32), l = r * (0.55 + 0.75 * h2(i, sd)) * (0.7 + 0.45 * sin(u * PI)) * g * [1.08, 0.94, 0.7][q], X = sx + (u - 0.5) * r * 0.9 * wide, w = [6, 4, 2][q] * f; if (w > 0.6) tri(ctx, X, sy, a, l, w, [C.dd, t < 3 ? '#ffffff' : '#c2d2ea', '#ffffff'][q]); } }
      for (let i = 0; i < n * 1.6; i++) { const a = -PI * h2(i, sd + 4), v = r * (0.7 + h2(i, sd + 5) * 1.1), X = sx + cos(a) * v * out(k) * wide, Y = sy + sin(a) * v * out(k) + k * k * r * 1.25; if (Y > sy || t < 2) continue; const s = k < 0.55 ? 2 + (i % 3 === 0 ? 1 : 0) : 1; rect(ctx, C.dd, X - 1, Y - 1, s + 2, s + 2); rect(ctx, i & 1 ? '#ffffff' : '#c2d2ea', X, Y, s, s); }
    });
  };
  // powder snow drifting off low over the ground: long thin banks, never balls
  const mist = (ctx, x, y, r, k, sd) => { const a0 = ctx.globalAlpha; for (let p = 0; p < 3; p++) for (let i = 0; i < 17; i++) { const s = i & 1 ? 1 : -1, u = h2(i, sd + 7), e = out(min(1, k * 1.25)), X = x + s * (r * (0.12 + 1.05 * u) * (0.55 + 0.75 * e)), Y = y - 1 - h2(i, sd + 8) * (15 - 9 * u) * (1 - k * 0.5) - p, l = (11 + h2(i, sd + 9) * 25) * (0.55 + 0.6 * e) - p * 6, h = max(1, R((5 - u * 2.4) * (1 - k * 0.75)) - p); if (l < 3) continue; ctx.globalAlpha = a0 * (1 - ease(c1((k - 0.25 - u * 0.2) / 0.55))); rect(ctx, ['#3c4a68', '#93a6c8', '#e4edfa'][p], X - l / 2, Y - h / 2, l, h); rect(ctx, ['#3c4a68', '#93a6c8', '#e4edfa'][p], X - l / 2 + 3, Y - h / 2 - 1, max(1, l - 7), 1); } ctx.globalAlpha = a0; };
  // blown up along the floor from x0 to x1: what a shot close over the ground leaves
  const gale = (z, x0, x1, y, h) => { const a = min(x0, x1), b = max(x0, x1), d = x1 > x0 ? 1 : -1, n = max(3, floor((b - a) / 9)), sd = R(a), life = 40; show(z, a, y, life, (ctx, sx, sy, t) => { const k = t / life; for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const u = d > 0 ? i / n : 1 - i / n, e = c1((t - u * 4) / 22); if (e <= 0 || e >= 1) continue; const X = sx + i * 9 + h2(i, sd) * 7, l = h * (0.35 + 0.8 * h2(i, sd + 1)) * sin(PI * Math.sqrt(e)), w = (q ? 2 : 4) * (1 - e * 0.6); tri(ctx, X, sy + 1, -PI / 2 + d * (0.35 + e * 0.75), l * (q ? 0.8 : 1), w, q ? (e < 0.4 ? '#ffffff' : '#dbe7f8') : '#5f7298'); } ctx.globalAlpha = 1 - k; rect(ctx, '#6f84ac', sx, sy - 1, b - a, 2); rect(ctx, '#eef5ff', sx, sy - 2, b - a, 1); ctx.globalAlpha = 1; }); };
  // two furrows where somebody's heels were dragged; x() is where they are now
  const furrow = (z, x0, y, x, n) => show(z, x0, y, n + 44, (ctx, sx, sy, t, v) => { if (t <= n || v.X === undefined) v.X = x(); const X = sx + v.X - x0, a = min(sx, X), l = abs(X - sx), d = X > sx ? 1 : -1; if (l < 2) return; ctx.globalAlpha = 1 - c1((t - n - 16) / 28); rect(ctx, '#f2f7ff', a, sy - 2, l, 1); rect(ctx, '#33466c', a, sy - 1, l, 1); rect(ctx, '#d3e0f4', a, sy, l, 1); rect(ctx, '#33466c', a + 3, sy + 1, max(1, l - 6), 1); rect(ctx, '#f2f7ff', a + 3, sy + 2, max(1, l - 6), 1); ctx.globalAlpha = 1; if (t <= n) for (let i = 0; i < 9; i++) { const q = ((t * 0.13 + h2(i, 5)) % 1), px = X + d * (3 + q * 13), py = sy - q * (9 + h2(i, 3) * 15) + q * q * 10; rect(ctx, C.dd, px - 1, py - 1, 4, 4); rect(ctx, i & 1 ? '#ffffff' : '#c2d2ea', px, py, 2, 2); } });

  // ================= U: Snap Shot =================
  const hipAim = (p, z) => TH.aim(p, z, 14, -17, -0.62, 0.62, 640), kneeAim = (p, z) => TH.aim(p, z, 14, -21, -0.62, 0.62, 640);
  const wayOf = (p, z, n, i, a) => { const [x, y] = at(p, n, i), dx = cos(a) * p.face, dy = sin(a), L = reach(z, x, y, dx, dy); return [x, y, x + dx * L, y + dy * L]; };
  // the shot behind the shot: only in Hush
  const behind = (p, z, n, fn) => { if (awake(p)) TH.later(z, n, () => { if (!p.dead && p.state !== 'hurt') fn(); }); };
  function snap(p, z, dmg) {
    const a = hipAim(p, z), i = idx(a), S = st(p); S.aim = 14; S.aimA = -a;
    z.shots.push(new N.Drive(p, 20, t => {
      p.pose = t < 4 ? ['ship', i] : t < 12 ? ['shipr', i] : ['ship', i]; if (t < 4) { p.vx *= 0.5; return; }
      if (t === 4) { const w = worth(p); fire(p, z, a, at(p, 'ship', i), { dmg, w, atk: { ky: -2.4 } }); shaken(z, p, 'ship', i); brass(z, p); if (p.onGround) p.vx = -p.face * 2.6; else p.vy = min(p.vy, -1.4); behind(p, z, 6, () => fire(p, z, a, at(p, 'shipr', i), { dmg: dmg * 0.36, w: { m: w.m }, mute: true, atk: { kx: p.face * 2, ky: -1.4, stun: 18 } })); }
      p.vx *= 0.82;
    }));
    thread(z, p, 4, () => wayOf(p, z, 'ship', i, a));
  }

  // ================= S+U: Stock =================
  // a blow that leaves them ten steps away, their heels ploughing the snow
  const shove = (p, z, far) => { const f = TH.foe(p), d = p.face; if (!f || f.p.dead) return; const q = f.p, x0 = q.x, n = 16; z.shots.push(Object.assign({ calm: true, t: 0, draw() {}, update(g, zz) { this.t++; if (q.dead || q.state !== 'hurt' || this.t > n) { this.gone = true; return; } q.vx = 0; N.slide(q, zz, d, R(far * 2 / n * (1 - (this.t - 0.5) / n))); q.x = SW.clamp(q.x, 18, zz.pw - 18); if (q.y > FLOOR - 3) q.vy = min(q.vy, 0); } })); furrow(z, x0, FLOOR, () => q.x, n); };
  function stock(p, z, dmg) {
    const d = p.face, S = st(p); let hit = false;
    z.shots.push(new N.Drive(p, awake(p) ? 34 : 27, t => {
      p.pose = t < 4 ? ['sbutt', 0] : t < 11 ? ['sbutt', 1] : t < 20 || !awake(p) ? ['sbutt', 2] : ['ship', 3]; p.vx = t < 3 ? 0 : t < 7 ? d * 4.6 : p.vx * 0.6;
      if (t === 4) { snd(p, 'swing'); swipe(z, p); }
      if (t >= 5 && t <= 7 && !hit && N.hit(p.x + (d > 0 ? -6 : -34), p.y - 38, 40, 34, dmg, { kx: d * 1.2, ky: -0.6, stun: 34, heavy: true, srcX: p.x })) { hit = true; const x = p.x + d * 29, y = p.y - 20; snd(p, 'heavy'); fx.shake(8, 12); G.hitstop = max(G.hitstop, 7); burst(z, x, y, { r: 24, n: 12, cols: ['#16284a', '#a4b4d0', '#ffffff'], chip: 'line', life: 20 }); spray(z, x, y, d > 0 ? -0.1 : PI + 0.1, 14, 46); shove(p, z, 92); }
      if (awake(p) && t === 21) { const w = worth(p), a = hipAim(p, z); fire(p, z, a, at(p, 'ship', 3), { dmg: dmg * 0.4, w, atk: { kx: d * 3, ky: -2.6 } }); brass(z, p); }
    }));
  }
  // the smear of the butt coming round
  const swipe = (z, p) => { const d = p.face; show(z, p.x, p.y - 21, 13, (ctx, sx, sy, t) => { const e = out(min(1, t / 5)), a1 = lerp(-2.7, 0.35, e), a0 = lerp(-2.7, -0.5, c1((t - 2) / 8)); if (t > 10) return; TH.arc(ctx, sx + d * 3, sy, 29, a0, a1, t < 6 ? 11 : 6, ['#22345a', '#8ea4c8', '#ffffff'], d, 0.8); if (t < 7) TH.arc(ctx, sx + d * 3, sy, 20, a0 + 0.3, a1, 3, ['#cfe0f4'], d, 0.8); }, { on: p, tick(v) { v.y = p.y - 21; } }); };

  // ================= I: Listen =================
  function listen(p, z, dmg) {
    const S = st(p), n = 36, s = TH.stance(p, z, {
      n, pose: ['shear', 0], safe: 34, tick(t) { p.pose = ['shear', floor(t / 9) % 2]; },
      miss(q) { st(q).quiet = min(600, st(q).quiet + 120); },
      answer(q, zz) {
        const f = TH.foe(q), x0 = q.x, y0 = q.y, d0 = q.face, was = TH.snap(q), fx0 = f ? f.p.x : x0 + d0 * 40, ok = x => x > 26 && x < zz.pw - 26 && abs(x - x0) > 74, L = abs(fx0 - x0) < 170 ? [fx0 + d0 * 100, x0 - d0 * 112, x0 + d0 * 112] : [x0 - d0 * 92, x0 + d0 * 92], x = L.find(ok) || (x0 < zz.pw / 2 ? x0 + 110 : x0 - 110);
        crumble(zz, was, x0, y0); snd(q, 'back'); drift(zz, x0, x, y0); q.x = x; q.y = N.floorY(zz, x, min(y0, FLOOR - 4)); q.onGround = true; q.vx = q.vy = 0; q.face = fx0 >= x ? 1 : -1; q.iframes = max(q.iframes, 40); q.thHide = 4; snd(q, 'dash');
        let a = 0, w = null; zz.shots.push(new N.Drive(q, awake(q) ? 40 : 34, t => { q.vx = 0; if (t < 4) q.thHide = 2; if (t < 7) a = kneeAim(q, zz); const i = idx(a); q.pose = t < 8 || t > 20 ? ['skn', i] : ['sknr', i]; if (t === 3) splash(zz, q.x, q.y, 20, { n: 8 });
          if (t === 8) { w = worth(q); fire(q, zz, a, at(q, 'skn', i), { dmg, w, pow: 0.45, h: 12, atk: { kx: q.face * 6, ky: -3.4, stun: 34, heavy: true } }); shaken(zz, q, 'skn', i); brass(zz, q); }
          if (t === 15 && awake(q)) fire(q, zz, kneeAim(q, zz), at(q, 'skn', i), { dmg: dmg * 0.4, w: { m: w.m }, mute: true, pow: 0.2, atk: { kx: q.face * 3, ky: -2 } });
        })); thread(zz, q, 8, () => wayOf(q, zz, 'skn', idx(a), a), { calm: true });
      }
    });
    S.br = 40;
    // every sound in the ring runs in to her; a step of the other one is a ring of its own
    show(z, p.x, p.y, n, (ctx, sx, sy, t) => {
      const f = TH.foe(p), d = p.face, hx = sx + d * 5, hy = sy - 27, a = min(1, t / 5); for (let i = 0; i < 4; i++) { const k = (t / 26 + i / 4) % 1, r = lerp(82, 6, k * k * 0.5 + k * 0.5); ctx.globalAlpha = a * (0.15 + k * 0.85); TH.oval(ctx, hx, hy, r, r * 0.72, k > 0.62 ? '#ffffff' : '#86a8d4', k > 0.8 ? 2 : 1, { sk: k > 0.5 ? 0 : 6, a: t * 0.02 }); }
      if (f && !f.p.dead) { const gx = sx + f.p.x - p.x, gy = sy + f.p.y - p.y; for (let i = 0; i < 2; i++) { const k = (t / 16 + i / 2) % 1; ctx.globalAlpha = a * (1 - k); TH.oval(ctx, gx, gy, 5 + k * 20, 2 + k * 6, '#ffffff', 1, { half: -1 }); } const L = gx - hx; for (let i = 0; i < 9; i++) { const k = (t * 0.045 + i / 9) % 1; ctx.globalAlpha = a * sin(k * PI) * 0.9; rect(ctx, i % 3 ? '#86a8d4' : '#ffffff', gx - L * k, lerp(gy - 4, hy, k) - sin(k * PI) * 10, 3, 1); } }
      ctx.globalAlpha = 1;
    }, { on: p, while: () => s.live });
  }
  // what stood there was snow: it takes the blow, stands a moment, and comes down
  const crumble = (z, was, x, y) => { const sd = R(x); show(z, x, y, 40, (ctx, sx, sy, t) => { const k = c1((t - 6) / 13); if (k < 1) { TH.stamp(ctx, was, sx + (t < 6 ? (t & 1) * 2 - 1 : 0), sy, ['#5a6c90', '#8ea2c6', '#c6d6ee', '#ffffff', '#ffffff'], { k: 1 - k }); if (t < 9) for (let i = 0; i < 5; i++) { const Y = sy - 8 - i * 7; TH.line(ctx, sx - 6 + h2(i, 2) * 5, Y, sx + 2 + h2(i, 3) * 7, Y - 5 + h2(i, 4) * 9, 1, '#3f5278'); } } for (let i = 0; i < 26; i++) { const u = h2(i, sd), h = 4 + u * 36, t0 = 6 + (1 - u) * 11, e = t - t0; if (e < 0) continue; const X = sx + (h2(i, 4) - 0.5) * 16 + (h2(i, 5) - 0.5) * e * 1.7, Y = min(sy - 1, sy - h + e * e * 0.16), s = 2 + (i % 3); if (t > 30 + h2(i, 6) * 9) continue; rect(ctx, '#4c5f86', X - 1, Y - s, s + 1, s + 1); rect(ctx, i & 1 ? '#ffffff' : '#d3e0f4', X, Y - s, s, s - 1); } if (t > 9) mist(ctx, sx, sy, 24, c1((t - 9) / 31), sd); }); };
  // something low and white went over the floor from x0 to x1
  const drift = (z, x0, x1, y) => { const d = x1 > x0 ? 1 : -1, L = abs(x1 - x0); show(z, x0, y, 26, (ctx, sx, sy, t) => { for (let i = 0; i < 16; i++) { const u = c1((t - i * 0.35) / 7) , l = 26 * sin(u * PI) + 3, X = sx + d * L * u, Y = sy - 1 - h2(i, 3) * 17 * (1 - 0.5 * u); if (u <= 0 || u >= 1) continue; rect(ctx, i % 3 ? '#ffffff' : '#8ea4c8', X - (d > 0 ? l : 0), Y, l, i % 4 ? 1 : 2); } const g = c1(t / 8); ctx.globalAlpha = 1 - c1((t - 8) / 18); rect(ctx, '#ffffff', d > 0 ? sx : sx - L * g, sy - 1, L * g, 1); ctx.globalAlpha = 1; }); };

  // ================= S+I: Whiteout =================
  // under the snow: not drawn, free to walk; whoever looks for her finds the heap she lay down in
  const _of = N.fighterOf; N.fighterOf = e => (e && e.shF ? e.shF : _of(e));
  const seenAt = (e, f, m) => { Object.defineProperty(e, 'x', { configurable: true, enumerable: true, get: () => (m ? m.x : f.p.x) }); Object.defineProperty(e, 'y', { configurable: true, enumerable: true, get: () => (m ? m.y : f.p.y) }); e.shF = m ? f : null; };
  const vanish = (p, z, n) => {
    const S = st(p), f = TH.fOf(p), o = TH.foe(p), e = o && o.ents[0], x0 = p.x, y0 = FLOOR, prints = []; S.gone = n; S.px = p.x; S.step = 0; S.prints = prints; if (e && f) { S.e = e; S.f = f; seenAt(e, f, { x: x0, y: y0 }); }
    // the heap, a red end of the cord out of it, her steps as she makes them, and her breath now and then; it also looks after her when the round ends
    show(z, x0, y0, n + 80, (ctx, sx, sy, t, v) => {
      const on = S.gone > 0; if (!on && v.off === undefined) v.off = t; const a = 1 - c1(((v.off === undefined ? 0 : t - v.off) - 14) / 40); if (a <= 0) return; ctx.globalAlpha = a;
      [[25, 1, '#3f4d6c'], [24, 3, '#8ea2c6'], [20, 5, '#c6d6ee'], [15, 7, '#f0f6ff'], [8, 8, '#ffffff']].forEach(([w, h, c], i) => { for (let q = -w; q < w; q += 2) { const hh = R(h * Math.sqrt(1 - (q / w) * (q / w)) + h2(q + 60, i) * 1.2); if (hh > 0) rect(ctx, c, sx + q, sy - hh, 2, hh); } });
      TH.line(ctx, sx + 11, sy - 5, sx + 16, sy - 3, 1, C.r); rect(ctx, C.r, sx + 16, sy - 3, 1, 3);
      for (const q of prints) { const e = t - q.t; if (e > 78) continue; const X = sx + q.x - x0; ctx.globalAlpha = a * (1 - c1((e - 40) / 38)); rect(ctx, '#f2f7ff', X - 3, sy - 2 + q.s, 6, 1); rect(ctx, '#2f4268', X - 2, sy - 1 + q.s, 4, 1); if (e < 9) for (let i = 0; i < 4; i++) rect(ctx, '#ffffff', X - 4 + i * 3 + (i - 1.5) * e * 0.4, sy - 2 - e * 0.9 + e * e * 0.09 - i % 2, 1, 1); }
      ctx.globalAlpha = 1; if (on) for (let i = 0; i < 14; i++) { const u = (t * 0.018 * (0.7 + h2(i, 8)) + h2(i, 3)) % 1, X = sx - 150 + u * 300, Y = sy - 2 - h2(i, 5) * 24; ctx.globalAlpha = sin(u * PI) * 0.8; rect(ctx, i % 3 ? '#cfe0f4' : '#ffffff', X, Y, 8 + h2(i, 6) * 22, 1); } ctx.globalAlpha = 1;
    }, { tick(v) { S.now = v.t; if (S.gone > 0 && (V.phase !== 'fight' || p.dead)) back(p, null); } });
  };
  // seen again. z: with a burst of snow that throws whoever stands there
  const back = (p, z, how) => { const S = st(p); if (S.e) { seenAt(S.e, S.f, null); S.e = null; } S.gone = 0; p.thHide = 0; if (!z) return; splash(z, p.x, p.y, how === 'hurt' ? 26 : 40, { n: 14 }); if (how === 'hurt') return; S.load = 300; S.loads = awake(p) ? 2 : 1; snd(p, 'burst'); blast(p, z, 14, 38); };
  const blast = (p, z, dmg, r) => { const f = TH.foe(p), s = f && f.p.x < p.x ? -1 : 1; return N.hit(p.x - r, p.y - 44, r * 2, 46, dmg, { kx: s * 4.6, ky: -4.2, stun: 28, heavy: true, srcX: p.x }); };
  function whiteout(p, z, dmg) {
    const S = st(p), aw = awake(p); z.shots.push(new N.Drive(p, 12, t => {
      p.vx *= 0.6; if (!p.onGround) p.vy = max(p.vy, 5); p.pose = t < 4 ? ['sdive', 0] : ['slie', 0];
      if (t === 4) { splash(z, p.x, p.y, 50, { n: 17, life: 42 }); snd(p, 'burst'); fx.shake(5, 10); if (blast(p, z, dmg, 46)) burst(z, p.x + p.face * 26, p.y - 18, { r: 18, n: 10, cols: ['#16284a', '#a4b4d0', '#ffffff'], life: 16 }); } if (t > 6) p.thHide = 2;
    }, () => vanish(p, z, aw ? 104 : 74)));
  }

  // ================= W+O: One Breath =================
  // she kneels and breathes in for as long as O is held (up to 75 frames). Then nothing moves, and then it hits
  function breath(p, z, dmg) {
    const S = st(p), MAX = 75, aw = awake(p); let a = kneeAim(p, z), lock = 0, k = 0, w = null, now = 0; const way = () => wayOf(p, z, 'skn', idx(a), a);
    z.shots.push(new N.Drive(p, 150, (t, q, zz, g) => {
      const f = TH.foe(p), i = idx(a), e = lock ? t - lock : 0; now = t; p.vx *= e > 9 ? 0.86 : 0.5;
      if (!lock) { if (f && !f.p.dead) p.face = f.p.x >= p.x ? 1 : -1; a = lerp(a, kneeAim(p, z), 0.22); k = c1((t - 9) / (MAX - 9)); if (t >= 8 && (t >= MAX || !I.held('awaken'))) { lock = t; thread(z, p, 9, way, { k: x => 0.75 + x / 36 }); } if (t % 16 === 6) snd(p, 'charge'); S.quiet = min(600, S.quiet + 1); }
      S.dim = max(S.dim, min(1, e > 9 ? 0 : 0.3 + 0.7 * (lock ? max(k, e / 8) : k))); S.aim = 3; S.aimA = -a; p.pose = e > 9 && e < 26 ? ['sknr', i] : ['skn', i];
      if (e === 8) { still(z, p, way(), k); g.hitstop = max(g.hitstop, R(6 + k * 7)); }   // not a sound
      if (e === 9) {
        w = worth(p); const from = at(p, 'skn', i), pow = 0.4 + 0.6 * k, d = p.face, [x0, , x1, y1] = way(); cannon(z, from, [x1, y1], pow); const hit = fire(p, z, a, from, { dmg: dmg * (1 + 0.65 * k) * (aw ? 0.84 : 1), w, pow, h: 11 + 9 * k, through: true, loud: true, most: aw ? 76 : 104, atk: { kx: d * (5 + 3 * k), ky: -3.6, stun: 36, heavy: true } });
        gale(z, x0 - d * 10, x1, FLOOR, 13 + 24 * k); shaken(z, p, 'skn', i); brass(z, p); fx.shake(8 + 9 * k, 14 + R(12 * k)); snd(p, 'heavy'); if (hit) g.hitstop = max(g.hitstop, R(5 + 6 * k)); if (p.onGround) p.vx = -d * (2.4 + 4 * k); furrow(z, p.x, p.y, () => p.x, 12);
      }
      if (e === 18 && aw) { const j = idx(kneeAim(p, z)); fire(p, z, kneeAim(p, z), at(p, 'skn', j), { dmg: dmg * (1 + 0.65 * k) * 0.34, w: { m: w.m }, mute: true, pow: 0.3, most: 28, atk: { kx: p.face * 3, ky: -2 } }); }
      if (e > 30) return false;
    }));
    if (!aw) show(z, p.x, p.y, MAX + 12, (ctx, sx, sy, t) => { if (lock || t < 6) return; const [x0, y0, x1, y1] = way(), X = sx + x0 - p.x, Y = sy + y0 - p.y; ctx.globalAlpha = 0.35 + 0.5 * k; TH.line(ctx, X, Y, X + x1 - x0, Y + y1 - y0, 1, C.r, { gap: 14 - R(k * 8) }); ctx.globalAlpha = 1; }, { on: p, while: () => p.state === 'cast' && !lock });
    // the flakes of the whole ring run into the muzzle; the frost climbs with them
    show(z, p.x, p.y, MAX + 12, (ctx, sx, sy, t) => {
      const d = p.face, i = idx(a), q = spot('skn', i), mx = sx + d * q.muz[0], my = sy + q.muz[1], n = 22 + floor(k * 40); for (let j = 0; j < n; j++) { const u = (t * (0.022 + 0.018 * k) + h2(j, 3)) % 1, e = 1 - u * u, q0 = (h2(j, 5) - 0.72) * 3.6, b = d > 0 ? q0 : PI - q0, r = (50 + h2(j, 7) * 150) * e, X = mx + cos(b) * r, Y = my + sin(b) * r * 0.8, l = 3 + 10 * u; if (Y > sy) continue; ctx.globalAlpha = min(1, u * 4); TH.line(ctx, X, Y, X + cos(b) * l, Y + sin(b) * l * 0.8, 1, j % 3 ? '#cfe0f4' : '#ffffff'); }
      ctx.globalAlpha = 1; if (k > 0.05) { const s = 2 + k * 6 + (t % 4 < 2 ? 1 : 0); TH.oval(ctx, mx, my, s + 3, s + 3, '#86b4ea', 1, { sk: 4, a: -t * 0.12 }); rect(ctx, '#ffffff', mx - 1, my - 1, 2 + floor(k * 2), 2 + floor(k * 2)); }
      if (k >= 1) { const s = 4 + (t % 6); rect(ctx, '#ffffff', mx - s, my, s * 2, 1); rect(ctx, '#ffffff', mx, my - s, 1, s * 2); }
    }, { on: p, while: () => p.state === 'cast' && (!lock || now - lock < 8) });
  }
  // the frames in which everything has stopped: black, two white shapes, one line
  const still = (z, p, q, k) => { const f = TH.foe(p), A = TH.snap(p), B = f && TH.snap(f.p), ax = p.x, ay = p.y, bx = f && f.p.x, by = f && f.p.y; show(z, q[0], q[1], 2, (ctx, sx, sy) => { const cx = q[0] - sx, cy = q[1] - sy; ctx.globalAlpha = 0.8 + 0.2 * k; rect(ctx, '#04060c', 0, 0, 480, 270); ctx.globalAlpha = 1; rect(ctx, '#1b2742', 0, FLOOR - cy, 480, 1); if (f && !(f.p.thHide > 0) && !f.p.dead) TH.stamp(ctx, B, bx - cx, by - cy, '#7f90b4'); TH.stamp(ctx, A, ax - cx, ay - cy, '#ffffff'); band(ctx, sx, sy, q[2] - cx, q[3] - cy, 1 + R(k), '#ffffff'); rect(ctx, C.r, sx - 1, sy - 1, 3, 3); }); };
  // the blow of air and snow along the whole line
  const cannon = (z, [x0, y0], [x1, y1], pow) => { const L = hyp(x1 - x0, y1 - y0) || 1, w = 9 + pow * 22, sd = R(x0), life = 22; show(z, x0, y0, life, (ctx, sx, sy, t) => {
    const X = sx + x1 - x0, Y = sy + y1 - y0, k = t / life; if (t < 4) { band(ctx, sx, sy, X, Y, w + 8, '#10203f', { rag: 0.12, sd: t, tap: 40 }); band(ctx, sx, sy, X, Y, w + 2, '#4f86cc', { rag: 0.1, sd: t + 3, tap: 40 }); band(ctx, sx, sy, X, Y, w - 4, '#bfe0ff', { tap: 36 }); band(ctx, sx, sy, X, Y, max(3, w - 10), '#ffffff', { tap: 30 }); }
    else if (t < 14) { const e = 1 - (t - 4) / 10; band(ctx, sx, sy, X, Y, w * e + 3, '#10203f', { rag: 0.55, sd: t }); band(ctx, sx, sy, X, Y, w * e, '#7fb0e8', { rag: 0.75, sd: t + 5 }); band(ctx, sx, sy, X, Y, max(1, w * e * 0.4), '#ffffff', { rag: 0.4, sd: t + 9 }); }
    for (let i = 0; i < 6; i++) { const u = (10 + i * (30 + pow * 26)) / L, e = c1((t - i * 0.9) / 15); if (e <= 0 || e >= 1 || u > 0.97) continue; const cx = lerp(sx, X, u), cy = lerp(sy, Y, u), r = w * 0.6 + out(e) * (16 + pow * 34); ctx.globalAlpha = 1 - e * e; hoop(ctx, cx, cy, 2 + e * 9, r, '#4a70a8', 3); hoop(ctx, cx, cy, 2 + e * 9, r, '#ffffff', 1); } ctx.globalAlpha = 1;
  }); };

  // ================= J: the fourth blow is a shot from the hip. The passive, the mode, Hush =================
  const fin = (p, z, d) => { const w = worth(p), g = at(p, 'a4', 0); fire(p, z, 0.02, [g[0], g[1]], { dmg: d, w, pow: 0.16, atk: { kx: p.face * 5.4, ky: -3.2, stun: 30, heavy: true } }); shaken(z, p, 'a4', 0); brass(z, p); behind(p, z, 6, () => fire(p, z, 0.02, at(p, 'a4', 2), { dmg: d * 0.34, w: { m: w.m }, mute: true, atk: { kx: p.face * 2, ky: -1.6, stun: 18 } })); };
  const trait = {
    tick(p, g, z) {
      const S = st(p), F = p.thFrame, pt = F && F.s && F.s.shP && F.s.shP[F.f], was = level(S); S.quiet = min(600, S.quiet + 1); if (was < 1 && level(S) >= 1) snd(p, 'shard'); if (S.load > 0 && --S.load === 0) S.loads = 0; if (S.cold > 0) S.cold--; S.dim = max(0, S.dim - 0.07);
      // the cord hangs, swings behind her when she moves, and lifts along the line of fire when she aims
      if (pt && pt.u) { const x = p.x + p.face * pt.ring[0], y = p.y + pt.ring[1], dx = S.rx === null || abs(x - S.rx) > 40 ? 0 : (x - S.rx) * p.face; S.rx = x; S.ry = y; if (S.aim > 0) { S.aim--; S.ang += (PI / 2 + S.aimA - S.ang) * 0.42; S.va = 0; } else { S.va += -S.ang * 0.085 - S.va * 0.11 - dx * 0.03 + sin(SW.frame * 0.06) * 0.0022; S.ang = max(-2, min(2.2, S.ang + S.va)); } }
      if (--S.br <= 0) { S.br = 110 + floor(h2(SW.frame, 7) * 80); if (/^(idle|run|guard)$/.test(p.state)) puff(z, p); }
      if (S.rise > 0) { S.rise--; const up = S.rise > 0 && /^(idle|run)$/.test(p.state); p.pose = up ? ['sup', 0] : null; if (up) p.vx *= 0.5; else S.rise = 0; }   // getting up is only a pose: any move ends it
      if (S.gone > 0) {
        S.gone--; p.thHide = 2; if (abs(p.x - S.px) > 9 && p.onGround) { S.px = p.x; S.prints.push({ x: p.x, t: S.now || 0, s: ++S.step & 1 }); if (S.prints.length > 26) S.prints.shift(); } if (S.gone % 30 === 14) { const d = p.face, x = p.x, y = p.y - 31; show(z, x, y, 26, (ctx, sx, sy, t) => { const k = t / 26; ctx.globalAlpha = 0.8 * (1 - k); for (let i = 0; i < 7; i++) rect(ctx, i & 1 ? '#ffffff' : '#a9bfe0', sx + d * (5 + out(k) * (5 + i * 3)), sy - k * 5 + (h2(i, 3) - 0.5) * 7 * k, i % 3 ? 2 : 3, 1); }); }
        if (p.state === 'hurt') back(p, z, 'hurt'); else if (/^(attack|cast|ult|awaken)$/.test(p.state)) back(p, z); else if (S.gone <= 0) { back(p, z); S.rise = 9; }
      }
    }
  };
  // Hush, and the white of her ultimate: nothing she does makes a sound
  const _pu = P.update; P.update = function () { const o = SW.audio; if (!(this.awakeT > 0 || (this.state === 'ult' && this.st >= WHITE - 2 && this.st < FIN - 1)) || !o || !mine(this)) return _pu.apply(this, arguments); const own = Object.prototype.hasOwnProperty.call(o, 'sfx'), k = o.sfx; o.sfx = () => {}; try { return _pu.apply(this, arguments); } finally { if (own) o.sfx = k; else delete o.sfx; } };

  // ================= The White Silence =================
  // 0-30 she kneels and her head goes down. 30-60 one round into the rifle, the bolt closes, and the picture goes white from its edges. 60-114 everything is
  // white and without a sound (the music too), only the enemy is left in it; footprints come up out of the snow, go round them once, and walk off to where the
  // sky begins. 114-137 along her barrel: one breath, one red thread to a small dark figure, and then nothing moves. 137-151 the bullet, among flakes that have
  // stopped falling. 151 they still stand. 168 it is through them, and with the sound the world comes back: the white is torn off along the line.
  // Everything between 30 and 168 is painted over the finished frame (look.draw).
  const LEN = 218, FIN = 168, ROUND = 30, WHITE = 60, FAR = 114, HOLD = 131, FLY = 137, STAND = 151;
  const STEEL = TH.mat('metal', '#77849e', { len: 6, amp: 0.7 }), LAC = TH.mat('lacquer', '#eef2f9', { len: 6, amp: 0.4 }), LINEN = TH.mat('cloth', '#dfe6f2', { len: 5, amp: 0.8 }), LINEN2 = TH.mat('cloth', '#a9b7d0', { len: 5, amp: 0.8 }), RED = TH.mat('lacquer', '#d8202c', { len: 5, amp: 0.5 }), GOLD = TH.mat('gold', '#d89a3a', { len: 6, amp: 0.7 }), SKIN = TH.mat('leather', '#c88a6e', { len: 8, amp: 0.25 }), FUR = TH.mat('fur', '#8f97ac', { len: 6, amp: 1 }), COAT = TH.mat('cloth', '#e6edf8', { len: 6, amp: 0.7 });
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  // strips of cloth wound round something straight: which cloth lies at (x, y); w wide, lean how slanting they lie
  const strip = (x, y, w, lean) => { const q = mod(x + y * lean, w * 2), i = q < w, e = i ? q : q - w; return [i ? LINEN : LINEN2, e < 2 ? -0.34 : e < 4 ? -0.12 : e > w - 3 ? 0.14 : 0]; };
  // the round: brass, a white bullet, one red ring
  const cart = () => sc('shizucart', 176, 48, 88, 24, S => { S.group(GOLD, { sm: 0.5, z: 0 }, () => { S.cap(-66, 0, 15, 4, 0, 15); S.cap(4, 0, 15, 20, 0, 11); }); S.group(GOLD, { sm: 0, z: 4 }, () => S.slab(box(-80, -17, 7, 34), 3, 12)); S.group(LAC, { sm: 0.5, z: 1, pat: x => (x > 27 && x < 36 ? RED : 0) }, () => { S.cap(20, 0, 10, 48, 0, 9); S.cap(48, 0, 9, 80, 0, 1.5); }); S.ln([[-60, -8], [0, -8]], '#fff0b8', 2, { on: true }); S.ln([[42, -5], [62, -3]], '#ffffff', 2, { on: true }); }, { edge: C.ink });
  // the open breech, seen from the side: cloth on both ends, the slot in the middle
  const breech = () => sc('shizubreech', 460, 150, 230, 70, S => {
    S.group(LAC, { sm: 0, z: 0, sd: 3, pat: (x, y) => (abs(x) > 128 ? strip(x, y, 24, 0.5) : (x > -122 && x < -112) || (x > 112 && x < 122) ? RED : abs(x) > 104 ? STEEL : 0) }, () => { S.cap(-240, 0, 34, -126, 0, 34); S.cap(-126, 0, 36, 126, 0, 36); S.cap(126, 0, 32, 240, 0, 30); });
    S.poly(box(-100, -21, 204, 38), '#05070d', { on: true }); S.poly(box(-100, 9, 204, 8), '#141c34', { on: true }); S.poly(box(-100, 15, 204, 2), '#4c5c80', { on: true }); S.ln([[-100, -22], [104, -22]], '#ffffff', 2, { on: true }); S.ln([[-100, 18], [104, 18]], '#6c7a98', 2, { on: true });
    S.group(STEEL, { sm: 1, z: 6 }, () => { S.cap(-86, 40, 5, -76, 62, 5); S.cap(-76, 62, 5, -40, 68, 5); S.cap(-40, 68, 5, -12, 58, 5); S.cap(-12, 58, 5, -4, 38, 5); }); S.group(STEEL, { sm: 0.5, z: 5 }, () => { S.cap(-52, 36, 5, -44, 54, 3); });
  }, { edge: C.ink });
  const boltP = () => sc('shizuboltp', 190, 44, 95, 22, S => { S.group(STEEL, { sm: 0, z: 0, sd: 6, pat: x => ((x > -62 && x < -50) || (x > 46 && x < 58) ? LAC : 0) }, () => S.cap(-78, 0, 17, 78, 0, 17)); S.ln([[-40, -9], [40, -9]], '#ffffff', 2, { on: true }); }, { edge: C.ink });
  // her hand closed round the end of it, the fur of the cuff, the white sleeve
  const fist = () => sc('shizufist', 240, 190, 150, 74, S => {
    S.group(COAT, { sm: 2, z: -6, sd: 3 }, () => { S.cap(-96, 84, 40, -150, 130, 52); }); S.group(FUR, { sm: 2, z: 2, sd: 8, tuft: 9 }, () => { S.cap(-78, 34, 24, -58, 74, 25); S.cap(-92, 46, 22, -76, 88, 24); });
    S.group(SKIN, { sm: 4, z: 0, sd: 2 }, () => { S.cap(-52, 44, 20, -30, 8, 24); S.ell(-26, 2, 30, 27, 0.2); });
    for (let i = 0; i < 4; i++) S.group(SKIN, { sm: 2, z: 11 - i * 0.8, sd: 11 + i }, () => { const x = 9 - i * 15.5; S.cap(x - 1, -19, 9.4, x + 3, -4, 9.8); S.cap(x + 3, -4, 9.8, x - 2, 15, 8.8); });
    S.group(SKIN, { sm: 2, z: 19, sd: 21 }, () => { S.cap(-46, -16, 11, -20, -25, 9.5); S.cap(-20, -25, 9.5, 8, -24, 8); }); S.ln([[4, -29], [12, -27]], '#f0c0a4', 3, { on: true });
  }, { edge: C.ink });
  // the bullet by itself, large
  const slug = q => sc('shizuslug' + q, 260, 84, 130, 42, S => { S.group(LAC, { sm: 0.5, z: 0, sd: 5, pat: (x, y) => (x > -46 && x < -22 ? RED : x > -88 && x < -52 ? (mod(x + abs(y) * 0.35 + q * 3, 9) < 2 ? -0.4 : 0) : 0) }, () => { S.cap(-112, 0, 22, -92, 0, 30); S.cap(-92, 0, 30, 24, 0, 30); S.cap(24, 0, 30, 84, 0, 17); S.cap(84, 0, 17, 122, 0, 2); }); S.ln([[-14, -18], [60, -12]], '#ffffff', 4, { on: true }); S.ln([[66, -9], [96, -4]], '#ffffff', 2, { on: true }); }, { edge: C.ink });
  const slug2 = () => sc('shizuslugs', 44, 16, 22, 8, S => { S.group(LAC, { sm: 0.3, z: 0, pat: x => (x > -10 && x < -5 ? RED : 0) }, () => { S.cap(-17, 0, 5, 4, 0, 5); S.cap(4, 0, 5, 18, 0, 0.8); }); S.ln([[-2, -3], [8, -2]], '#ffffff', 1, { on: true }); }, { edge: C.ink });
  // the rifle from behind her hand: a long way down to the muzzle
  const barrel = () => sc('shizubarrel', 400, 250, 372, 34, S => {
    const P0 = [-372, 196], L = hyp(P0[0], P0[1]), A = atan(-P0[1], -P0[0]), r = k => lerp(46, 9, Math.pow(k, 0.8)), at2 = k => [-L * (1 - k), 0]; S.save(); S.rotate(A);
    S.group(LAC, { sm: 0.5, z: 0, sd: 2, pat: (x, y) => { const k = 1 + x / L; return k < 0.62 ? strip(Math.pow(max(0, k), 0.72) * 360, y * 0.5, 22, 0.5) : k > 0.8 && k < 0.83 ? STEEL : 0; } }, () => { for (let i = 0; i < 8; i++) { const a = at2(i / 8), b = at2((i + 1) / 8); S.cap(a[0], 0, r(i / 8), b[0], 0, r((i + 1) / 8)); } });
    S.group(STEEL, { sm: 0, z: 6 }, () => { S.cap(-9, 0, 13, 0, 0, 13); S.slab(box(-9, -26, 4, 14), 1.5, 4); }); S.poly(TH.di(7, 3, 0, 9), '#05070d', { on: true }); S.ln([[-10, -9], [-2, -9]], '#ffffff', 2, { on: true }); S.restore();
  }, { edge: C.ink });

  // ---------- the pictures: painted as if she shot to the right; mirrored if she stands on the other side
  const WH = { sky: '#f2f6fd', gr: '#e6edf8', line: '#c6d4ea', deep: '#7f97c0' }, SHADE = ['#0d1324', '#1b2540', '#2f3e62', '#54678f', '#8a9dc2'], RIME = ['#4f689a', '#7d95bf', '#b4c7e4', '#eef4ff'];
  const KEEP = new WeakMap();   // the sheet a fighter stands and walks on (a blow may come from another one that has no such frames)
  const frameOf = (T, n, i, d) => { const q = T && TH.snap(T); if (!q) return null; if (q.s.anims && q.s.anims.idle) KEEP.set(T, q.s); const s = KEEP.get(T) || q.s, m = s.anims, a = (m && (m[n] || m.idle)) || [q.f]; return { s, f: a[(i || 0) % a.length], d }; };
  const flakes = (ctx, t, n, sd, cols, o) => { const vx = (o && o.vx) || 0.25, vy = (o && o.vy) || 0.8, big = (o && o.big) || 0; for (let i = 0; i < n; i++) { const z = 0.5 + h2(i, sd + 3), X = mod(h2(i, sd) * 520 + t * vx * z * 2 + sin(t * 0.03 + i) * 5, 500) - 10, Y = mod(h2(i, sd + 1) * 290 + t * vy * z, 290) - 10, s = z > 1.32 ? 3 + big : z > 0.9 ? 2 : 1; rect(ctx, cols[0], X, Y, s, s); if (s > 1) rect(ctx, cols[1], X, Y, s - 1, s - 1); } };
  // the white: a horizon, far pines, banks of snow; hardly there
  const world = (ctx, hy) => { rect(ctx, WH.sky, 0, 0, 480, 270); for (let i = 0; i < 27; i++) tri(ctx, i * 18.5 + h2(i, 31) * 13 - 6, hy + 1, -PI / 2, 8 + h2(i, 32) * 19, 3 + h2(i, 33) * 3, i % 3 ? '#dde7f5' : '#d0dcef'); rect(ctx, WH.gr, 0, hy, 480, 270 - hy); rect(ctx, WH.line, 0, hy, 480, 1); for (let i = 0; i < 15; i++) { const u = h2(i, 41), y = hy + 6 + u * u * (250 - hy), l = 30 + u * 130, x = h2(i, 42) * 520 - 60; rect(ctx, '#f6f9ff', x, y, l, 2); rect(ctx, '#d6e1f1', x + 6, y + 2, l - 4, 1); } };
  // one print of a boot, seen from above and in front; k how near, t its age
  const step = (ctx, x, y, k, a, t) => {
    const L = 15 * k, w = 5.4 * k, ca = cos(a), sa = sin(a) * 0.5; if (k < 0.34) { rect(ctx, WH.deep, x - 1, y, max(2, R(6 * k)), 1); return; }
    const pad = (u, r, q, c, dy) => { const X = x + ca * u, Y = y + sa * u + dy, n = max(1, R(r * 0.56)); for (let j = -n; j <= n; j++) { const l = r * q * Math.sqrt(max(0, 1 - (j / n) * (j / n))); rect(ctx, c, X - l, Y + j, l * 2, 1); } };
    for (const [c, dy, g] of [['#ffffff', 2 * k, 1.14], ['#4f689a', -0.7 * k, 1.02], ['#8ba3ca', 0.9 * k, 0.86]]) { pad(L * 0.28, w * g, 1.5, c, dy); pad(-L * 0.42, w * 0.78 * g, 1.2, c, dy); }
    if (t < 7) for (let i = 0; i < 7; i++) { const q = (i - 3) * (1 + t * 0.5) * k; rect(ctx, i & 1 ? '#9db1d2' : '#ffffff', x + q * 1.6, y - (4 + h2(i, 3) * 9) * k * sin(min(1, t / 7) * PI) - 1, 2, 2); }
  };
  const WAY = [[-14, 268], [58, 258], [146, 249], [240, 244], [326, 228], [376, 198], [358, 164], [290, 145], [206, 143], [136, 158], [92, 154], [84, 132], [106, 116], [136, 106], [160, 101]];
  const way = u => { const v = c1(u) * (WAY.length - 1), i = min(WAY.length - 2, floor(v)), f = v - i, P0 = WAY[max(0, i - 1)], P1 = WAY[i], P2 = WAY[i + 1], P3 = WAY[min(WAY.length - 1, i + 2)], q = j => 0.5 * (2 * P1[j] + (P2[j] - P0[j]) * f + (2 * P0[j] - 5 * P1[j] + 4 * P2[j] - P3[j]) * f * f + (3 * P1[j] - P0[j] - 3 * P2[j] + P3[j]) * f * f * f); return [q(0), q(1)]; };
  const STEPS = 25, born = i => (i < 6 ? WHITE + 1 + i * 2 : WHITE + 12 + (i - 5) * 2);   // the first six fall with the small blows

  // 1: the round, the bolt, and the white from the edges
  function loading(ctx, s) {
    const t = s - ROUND, X = 236 + t * 0.4, down = t === 8 || t === 9 ? 2 : t === 25 || t === 26 ? 4 : 0, Y = 124 + down; rect(ctx, '#0a1122', 0, 0, 480, 270); for (let i = 0; i < 6; i++) rect(ctx, ['#0d162c', '#101b36', '#142141', '#19294d', '#1f325b', '#263c6a'][i], 0, 168 + i * 17, 480, 17); flakes(ctx, s * 1.4, 46, 5, ['#4a6290', '#b9cbe8'], { big: 1 });
    blit(ctx, breech(), X, Y, 1); const bx = t < 14 ? -260 : lerp(-206, 0, ease((t - 14) / 8)), cy = t < 8 ? lerp(-150, -2, (t / 8) * (t / 8)) : -2 - (t < 12 ? sin((t - 8) / 4 * PI) * 3 : 0), cx = t < 14 ? 2 : max(2, bx + 95 + 82);
    if (t < 8) { for (let i = 0; i < 7; i++) rect(ctx, i & 1 ? '#8a6428' : '#e8b04a', X - 70 + i * 21, Y + cy - 60 - h2(i, 3) * 30, 2, 46); blit(ctx, cart(), X + cx, Y + cy, 1); }
    else { ctx.save(); ctx.beginPath(); ctx.rect(R(X) - 100, R(Y) - 21, 204, 38); ctx.clip(); blit(ctx, cart(), X + cx, Y + cy, 1); if (t > 9 && t < 14) { const g = X - 90 + (t - 9) * 44; for (let j = 0; j < 38; j++) rect(ctx, '#ffffff', g - j * 0.5, Y - 21 + j, 7, 1); } if (t >= 14) blit(ctx, boltP(), X + bx, Y - 2, 1); ctx.restore(); }
    if (t >= 8 && t < 14) for (let i = 0; i < 16; i++) { const e = (t - 8) / 6, q = (i / 15 - 0.5) * 2; rect(ctx, i & 1 ? '#ffffff' : '#9db1d2', X + q * (100 + e * 26), Y - 24 - sin(e * PI) * (10 + h2(i, 4) * 22), 3, 3); }
    if (t >= 12) { const k = t < 14 ? 0 : 1, hx = X + (k ? bx : -206 - (14 - t) * 30) + 4, hy = Y + 24 + (t > 22 ? min(3, t - 22) * 4 : 0); blit(ctx, fist(), hx, hy, 1); }
    if (t >= 25) { const e = (t - 25) / 5; for (let i = 0; i < 40; i++) rect(ctx, i % 3 ? '#ffffff' : '#9db1d2', X - 230 + i * 12, Y - 38 - sin(min(1, e) * PI * 0.7) * (8 + h2(i, 9) * 30), 3, 2 + (i & 1)); if (t < 27) { TH.star(ctx, X + 100, Y - 4, 6, t === 25 ? 74 : 40, 4, 0, '#ffffff'); TH.star(ctx, X + 100, Y - 4, 5, t === 25 ? 40 : 24, 4, PI / 4, '#cfe6ff'); } }
    const w = c1((t - 19) / 10); if (w > 0) { const r = 320 * (1 - w * w); for (let q = 0; q < 3; q++) { const c = ['#5f7aa8', '#a9bcdb', WH.sky][q], o = q * 5; for (let y = 0; y < 270; y += 4) { const v = (y + 2 - Y) / (r - 6 * q + 8), h = abs(v) < 1 ? max(0, r * Math.sqrt(1 - v * v) - o + (h2(y, 7) - 0.5) * 14) : 0, g = abs(v) < 1 ? max(0, r * Math.sqrt(1 - v * v) - o + (h2(y, 8) - 0.5) * 14) : 0; rect(ctx, c, 0, y, X + 40 - h, 4); rect(ctx, c, X + 40 + g, y, 480, 4); } } }
  }
  // 2: only the enemy is left, and somebody who cannot be seen walks round them
  function prints(ctx, s, T) {
    const X = 240, Y = 206, hy = 98; world(ctx, hy); flakes(ctx, s * 0.7, 54, 11, ['#b4c6e2', '#ffffff']); let n = 0, last = null; const drawn = [];
    for (let i = 0; i < STEPS; i++) { const t = s - born(i); if (t < 0) break; const u = i / (STEPS - 1), [x, y] = way(u), [x2, y2] = way(u + 0.012), a = atan(y2 - y, x2 - x), k = lerp(0.24, 1.5, c1((y - 100) / 160)), o = (i & 1 ? 1 : -1) * 6 * k; drawn.push([x - sin(a) * o, y + cos(a) * o * 0.6, k, a, t]); n++; last = x; }
    drawn.filter(q => q[1] <= Y).forEach(q => step(ctx, ...q));
    const d = last === null || abs(last - X) < 8 ? 1 : last > X ? 1 : -1, hit = s < 72 && (s & 1) === 0 && G.hitstop > 2, f = frameOf(T, hit ? 'guard' : n > 12 && n % 5 < 2 ? 'guard' : 'idle', s >> 4, d), z = 2; ctx.globalAlpha = 1; for (let j = -5; j <= 5; j++) { const l = 34 * Math.sqrt(1 - (j / 5.5) * (j / 5.5)); rect(ctx, j < -2 || j > 2 ? '#cdd9ed' : '#b3c5e1', X - l, Y + j, l * 2, 1); }
    const jx = hit ? (SW.frame & 1) * 4 - 2 : 0; TH.stamp(ctx, f, X + jx, Y, hit ? SHADE[0] : SHADE, { sx: z, sy: z }); const fr = c1((s - WHITE - 4) / 60) * 0.34; TH.stamp(ctx, f, X + jx, Y, RIME, { sx: z, sy: z, k: fr });   // the snow lies on them higher and higher
    if (s % 26 > 6 && s % 26 < 24) { const e = (s % 26 - 6) / 18; ctx.globalAlpha = 0.8 * (1 - e); for (let i = 0; i < 5; i++) rect(ctx, '#a9bcdb', X + d * (16 + out(e) * (8 + i * 5)), Y - 68 - e * 6 + (h2(i, 3) - 0.5) * 10 * e, 4, 2); ctx.globalAlpha = 1; }
    drawn.filter(q => q[1] > Y).forEach(q => step(ctx, ...q)); if (s < WHITE + 5) { ctx.globalAlpha = 1 - (s - WHITE) / 5; rect(ctx, WH.sky, 0, 0, 480, 270); ctx.globalAlpha = 1; }
  }
  // 3: along her barrel
  function aiming(ctx, s, T) {
    const t = min(s, HOLD), k = c1((t - FAR) / (HOLD - FAR)), rec = s >= FLY - 2 ? 1 : 0, bx = 262 - rec * 30, by = 142 + rec * 16 + (rec ? 0 : sin(t * 0.16) * 1.4), X = 404, Y = 126, hy = 100; world(ctx, hy);
    for (let i = 0; i < 15; i++) { const u = Math.pow(i / 14, 1.7), x = lerp(X - 6, 40, u), y = lerp(Y + 3, 286, u); step(ctx, x + (i & 1 ? 5 : -5) * (0.3 + u), y, 0.22 + u * 1.7, atan(160, -364), 99); }
    flakes(ctx, t * 0.7, 60, 11, ['#b4c6e2', '#ffffff'], { big: 1 }); for (let j = -2; j <= 2; j++) rect(ctx, '#b9cae4', X - 14 + abs(j) * 3, Y + j, 28 - abs(j) * 6, 1); const f = frameOf(T, 'idle', 0, -1); TH.stamp(ctx, f, X, Y, SHADE); TH.stamp(ctx, f, X, Y, RIME, { k: 0.16 });
    // what she hears: their heart
    if (s < HOLD + 2) for (let i = 0; i < 3; i++) { const e = ((t - FAR) / 15 + i / 3) % 1; ctx.globalAlpha = 0.9 * (1 - e); TH.oval(ctx, X, Y - 20, 6 + e * 46, 6 + e * 34, '#8aa2ca', 1, { sk: e > 0.5 ? 3 : 0 }); } ctx.globalAlpha = 1;
    const x0 = bx + 6, y0 = by - 5, x1 = X - 2, y1 = Y - 20; if (!rec) { if (k < 0.8) TH.line(ctx, x0, y0, lerp(x0, x1, c1(k * 1.5)), lerp(y0, y1, c1(k * 1.5)), 1, C.r, { gap: 5 }); else band(ctx, x0, y0, x1, y1, s > HOLD ? 2 : 1, C.r); if (k > 0.7) { rect(ctx, C.r, x1 - 2, y1 - 2, 5, 5); rect(ctx, '#ffffff', x1, y1, 1, 1); } }
    else { const A = atan(y1 - y0, x1 - x0); [[0, 124, 17], [0.7, 52, 9], [-0.7, 52, 9], [2.4, 36, 8], [-2.4, 36, 8]].forEach(([q, l, w]) => tri(ctx, x0, y0, q + A, l, w, C.ink)); [[0, 104, 9], [0.7, 40, 4], [-0.7, 40, 4]].forEach(([q, l, w]) => tri(ctx, x0, y0, q + A, l, w, '#ffffff')); band(ctx, x0, y0, x1, y1, 5, C.ink); band(ctx, x0, y0, x1, y1, 1, '#ffffff'); }
    blit(ctx, barrel(), bx, by, 1); { const ux = bx - 92, uy = by + 48 + 18; let px = ux, py = uy; for (let i = 0; i < 17; i++) { const a = (rec ? 1.1 : sin(t * 0.09 - i * 0.24) * 0.24) - i * 0.012; px += sin(a) * 4; py += cos(a) * 4; rect(ctx, '#5a0810', px - 2, py, 6, 6); rect(ctx, C.r, px - 1, py, 4, 5); rect(ctx, C.rl, px - 1, py, 1, 5); } rect(ctx, '#5a0810', px - 4, py + 4, 10, 12); rect(ctx, C.r, px - 3, py + 4, 8, 11); for (let i = 0; i < 3; i++) rect(ctx, '#5a0810', px - 1 + i * 2, py + 9, 1, 7); }
    // one breath: out, and in again
    const e = t < FAR + 10 ? (t - FAR) / 10 : 1 - (t - FAR - 10) / 8; if (t < HOLD && !rec && e > 0.02) { const E = out(c1(e)); for (let p = 0; p < 3; p++) for (let i = 0; i < 70; i++) { const u = (i + h2(i, 3)) / 70, v = E * (4 + u * 190), q = (h2(i, 5) - 0.5) * (6 + v * 0.26), r = R((4 + u * 9) * (0.6 + 0.5 * h2(i, 6)) * (1 - max(0, u - 0.7) * 2.4) - p * 1.6); if (r < 1) continue; ctx.globalAlpha = 0.9 * c1(e * 1.8) * (1 - u * 0.55); art.disc(ctx, ['#b7c8e3', '#dde7f5', '#ffffff'][p], R(-14 + v - p), R(158 - v * 0.24 + q + 2 - p * 2), r); } } ctx.globalAlpha = 1;
  }
  // 4: the bullet, and flakes that have stopped
  function flying(ctx, s) {
    const t = s - FLY, X = 214 + t * 4, Y = 134; rect(ctx, WH.sky, 0, 0, 480, 270); for (let i = 0; i < 6; i++) rect(ctx, ['#ebf1fb', '#e3ebf8', '#dbe5f5', '#e3ebf8', '#ebf1fb', '#f6f9ff'][i], 0, 62 + i * 24, 480, 24);
    const star = (x, y, r, c) => { rect(ctx, c, x - r, y, r * 2 + 1, 1); rect(ctx, c, x, y - r, 1, r * 2 + 1); if (r > 2) { const q = R(r * 0.6); for (let j = -q; j <= q; j++) { rect(ctx, c, x + j, y + j, 1, 1); rect(ctx, c, x + j, y - j, 1, 1); } } if (r > 5) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const px = x + a * (r - 3), py = y + b * (r - 3); rect(ctx, c, px - (b ? 2 : 0), py - (a ? 2 : 0), b ? 5 : 1, a ? 5 : 1); } };
    for (let i = 0; i < 74; i++) { const z = h2(i, 2), y0 = h2(i, 3) * 270, x = mod(h2(i, 4) * 640 - t * (3 + z * 15), 600) - 60, u = X + 120 - x, r = z > 0.86 ? 9 : z > 0.6 ? 5 : z > 0.3 ? 3 : 1, in0 = abs(y0 - Y) < 34 + max(0, u) * 0.3 && u > -6 ? 1 : 0, y = in0 ? Y + (y0 >= Y ? 1 : -1) * (36 + max(0, u) * 0.3 + h2(i, 6) * 12) : y0; star(R(x), R(y), r, z > 0.6 ? '#7f97c0' : '#a9bcdb'); }
    // the air it pushes aside, and the hole it leaves
    for (const e of [-1, 1]) for (let j = 0; j < 2; j++) TH.line(ctx, X + 128 + j * 12, Y, X - 330, Y + e * (150 - j * 26), j ? 1 : 3, j ? '#c6d4ea' : ['#8aa2ca', '#ffffff']);
    for (let i = 0; i < 6; i++) { const x = X - 140 - i * 46 + (t * 3) % 46, r = 21 + i * 5; hoop(ctx, x, Y, 6 + i * 1.5, r, '#8aa2ca', 2); hoop(ctx, x + 1, Y, 5 + i * 1.5, r - 2, '#ffffff', 1); } for (let i = 0; i < 22; i++) rect(ctx, i % 3 ? '#a9bcdb' : '#ffffff', X - 124 - h2(i, 7) * 260, Y + (h2(i, 8) - 0.5) * 34, 20 + h2(i, 9) * 60, 1 + (i & 1)); rect(ctx, '#ffffff', X - 420, Y - 5, 300, 10); rect(ctx, '#c6d4ea', X - 420, Y + 3, 300, 2);
    blit(ctx, slug(floor(t / 2) % 3), X, Y, 1); if (t < 2) { ctx.globalAlpha = t ? 0.5 : 0.85; rect(ctx, '#ffffff', 0, 0, 480, 270); ctx.globalAlpha = 1; }
  }
  // 5: they still stand. Nothing moves
  const CX = 306, CY = 264, CL = 178;
  function standing(ctx, T) {
    world(ctx, 196); flakes(ctx, 77, 40, 23, ['#a9bcdb', '#ffffff'], { big: 2 }); const f = frameOf(T, 'idle', 0, 1), z = 4; for (let j = -8; j <= 5; j++) { const l = 74 * Math.sqrt(1 - (j / 8.5) * (j / 8.5)); if (l > 0) rect(ctx, j > -4 ? '#aabfdf' : '#c6d4ea', CX - l, CY + j, l * 2, 1); }
    TH.stamp(ctx, f, CX, CY - z, '#c3d3ec', { sx: z, sy: z }); TH.stamp(ctx, f, CX, CY, SHADE, { sx: z, sy: z }); TH.stamp(ctx, f, CX, CY, RIME, { sx: z, sy: z, k: 0.36 });
    for (let i = 0; i < 7; i++) { const x = CX - 96 - i * 36; hoop(ctx, x, CL, 3 + i, 9 + i * 4.5, '#8aa2ca', 2); hoop(ctx, x + 1, CL, 2 + i, 8 + i * 4.5, '#ffffff', 1); } rect(ctx, '#8aa2ca', 0, CL - 3, CX - 84, 6); rect(ctx, '#ffffff', 0, CL - 2, CX - 84, 4); blit(ctx, slug2(), CX - 64, CL, 1); rect(ctx, C.r, CX - 34, CL, 3, 1); rect(ctx, C.r, CX - 28, CL, 2, 1); rect(ctx, C.r, CX - 23, CL - 1, 4, 3);
  }
  // 6: through. Two printed pictures, and then the white comes off the world along that line
  function through(ctx, s, p, T, d, X0, Y0, TX) {
    const t = s - FIN, hs = G.hitstop; if (t === 0 && hs > 3) {
      const neg = hs > 6, A = neg ? C.ink : '#ffffff', B2 = neg ? '#ffffff' : C.ink, f = frameOf(T, 'idle', 0, 1); ctx.save(); if (d < 0) { ctx.translate(480, 0); ctx.scale(-1, 1); } rect(ctx, A, 0, 0, 480, 270);
      for (let i = 0; i < 62; i++) { const a = (h2(i, 3) - 0.5) * 1.7, r0 = 30 + h2(i, 4) * 60, l = 60 + h2(i, 5) * 230; tri(ctx, CX + cos(a) * r0, CL + sin(a) * r0, a, l, 3 + h2(i, 6) * 8, i % 9 ? B2 : C.r); } for (let i = 0; i < 5; i++) { const x = CX - 60 - i * 62; hoop(ctx, x, CL, 7 + i * 3, 30 + i * 13, B2, 3); }
      rect(ctx, B2, 0, CL - 8, 480, 16); rect(ctx, C.r, 0, CL - 2, 480, 4); for (const [a, b] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, -4], [-4, 4], [4, 4]]) TH.stamp(ctx, f, CX + a, CY + b, A, { sx: 4, sy: 4 }); TH.stamp(ctx, f, CX, CY, B2, { sx: 4, sy: 4 }); const ex = CX - 18; TH.star(ctx, ex, CL, 13, neg ? 78 : 58, 10, 0.2, A); TH.star(ctx, ex, CL, 9, neg ? 62 : 44, 10, 0.2, C.r); TH.star(ctx, ex, CL, 6, neg ? 34 : 24, 10, 0.2, '#ffffff'); ctx.restore(); return;
    }
    const q = t + 0.6; if (t < 18) for (let x = 0; x < 480; x += 4) { const u = (x - TX) * d, H = 5 + q * q * 1.15 * (u > 0 ? 1.3 + u * 0.004 : max(0.3, 1 + u * 0.0032)) + (u > 0 ? min(74, u * 0.42) * c1(q / 3) : 0) + (h2(x, 5) - 0.5) * (8 + q * 2.6), y1 = Y0 - H, y2 = Y0 + H; if (y1 > 0) { rect(ctx, WH.sky, x, 0, 4, y1); rect(ctx, '#b3c5e1', x, y1 - 5, 4, 5); rect(ctx, '#5f7aa8', x, y1 - 1, 4, 2); } if (y2 < 270) { rect(ctx, WH.gr, x, y2, 4, 270 - y2); rect(ctx, '#ffffff', x, y2, 4, 3); rect(ctx, '#5f7aa8', x, y2 - 2, 4, 2); } }
    const xe = d > 0 ? 490 : -10; if (t < 5) { const w = 40 - t * 4; band(ctx, X0, Y0, xe, Y0, w + 8, '#10203f', { rag: 0.12, sd: t, tap: 50 }); band(ctx, X0, Y0, xe, Y0, w, '#6aa0e0', { rag: 0.1, sd: t + 3, tap: 50 }); band(ctx, X0, Y0, xe, Y0, w - 9, '#ffffff', { tap: 40 }); band(ctx, X0, Y0, xe, Y0, 3, C.r); } else if (t < 16) { const e = 1 - (t - 5) / 11; band(ctx, X0, Y0, xe, Y0, 24 * e + 3, '#10203f', { rag: 0.6, sd: t }); band(ctx, X0, Y0, xe, Y0, 24 * e, '#7fb0e8', { rag: 0.8, sd: t + 5 }); band(ctx, X0, Y0, xe, Y0, max(1, 9 * e), '#ffffff', { rag: 0.4, sd: t + 9 }); }
    if (t < 4) { const me = TH.snap(p), it = T && TH.snap(T); for (const [q0, o] of [[me, p], [t < 2 ? frameOf(T, 'idle', 0, it && it.d) : it, T]]) if (q0) { const x = o.x - G.cam.x, y = t < 2 && o === T ? FLOOR - G.cam.y : o.y - G.cam.y; for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) TH.stamp(ctx, q0, x + a, y + b, '#ffffff'); TH.stamp(ctx, q0, x, y, t < 2 ? SHADE.slice(0, 3) : SHADE); } }
    for (let i = 0; i < 7; i++) { const e = c1((t - i * 0.7) / 20), x = X0 + d * (30 + i * 74); if (e <= 0 || e >= 1 || x < -30 || x > 510) continue; ctx.globalAlpha = 1 - e * e; hoop(ctx, x, Y0, 3 + e * 16, 22 + out(e) * (60 + i * 11), '#3f639c', 4); hoop(ctx, x, Y0, 3 + e * 16, 22 + out(e) * (60 + i * 11), '#ffffff', 2); } ctx.globalAlpha = 1;
    if (t < 24) for (let i = 0; i < 44; i++) { const v = 13 + h2(i, 3) * 22, u = h2(i, 4) * 120 + t * v, x = TX + d * u, y = Y0 + (h2(i, 5) - 0.5) * (22 + u * 0.75), l = (24 + h2(i, 6) * 80) * (1 - t / 26); rect(ctx, i % 3 ? '#ffffff' : '#7fa0d0', d > 0 ? x : x - l, y, l, 1 + (i % 3)); }
    if (t > 0 && t < 30) for (let i = 0; i < 34; i++) { const a = (h2(i, 13) - 0.5) * PI * 1.7 + (d > 0 ? 0 : PI), v = 30 + h2(i, 14) * 190, e = out(t / 30), x = TX + cos(a) * v * e * 1.3, y = Y0 + sin(a) * v * e + t * t * 0.09, r = (4 + h2(i, 15) * 9) * (1 - t / 34); tri(ctx, x + 1, y + 1, a + t * 0.2 * (i & 1 ? 1 : -1), r + 2, r * 0.6 + 1, '#4c6494'); tri(ctx, x, y, a + t * 0.2 * (i & 1 ? 1 : -1), r, r * 0.6, i % 3 ? '#ffffff' : '#cfe0f6'); }
    const al = 1 - c1((s - LEN + 26) / 20); if (al > 0) { ctx.globalAlpha = al; flakes(ctx, s * 1.3, 96, 31, ['#6d86b2', '#ffffff'], { vx: d * 0.6, vy: 1, big: 1 }); ctx.globalAlpha = 1; }
  }

  // the music stops for it, and comes back even if the film is cut short (both are planned ahead)
  const quiet = on => { const a = SW.audio, g = a && a.ctx && a.musG && a.musG.gain; if (!g) return; const now = a.ctx.currentTime, v = a.vol ? a.vol.music : 0.45; try { g.cancelScheduledValues(now); if (on) { g.setTargetAtTime(0.0001, now, 0.07); g.setTargetAtTime(v, now + 5, 0.3); } else g.setTargetAtTime(v, now, 0.04); } catch (e) { /* sound is best effort */ } };
  function silence(p, z, foes, dmg) {
    const s = p.st; if (s >= ROUND && s < FIN) p.iframes = max(p.iframes, 3);
    if (N.every(p, WHITE, 71, 2)) foes.forEach(e => N.hurt(e, dmg, { ky: -0.2, stun: 30 }));
  }
  const film = AP => ({
    len: LEN, fin: FIN, bu: 136, own: 72, cu0: 14, cu1: 30, c: ['#ffffff', C.sd, C.d, C.r], noDark: true,
    zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2.1, 1, 'hero', 6, -14], [ROUND - 4, 2.3, 1, 'hero', 8, -12], [ROUND - 1, 1, 1, 'mid', 0, 0], [FIN + 15, 1, 1, 'mid'], [FIN + 24, 1, 0, 'mid'], [LEN - 6, 1, 0, 'hero']]),
    card: AP.card({ from: 4, to: 30, c1: '#ffffff', c2: '#33466c', tag: 'THE THORN KING', glyph(ctx, x, y) { blit(ctx, slug2(), x, y, 1); } }),
    every(s, { p }) {
      const z = G.zone; if (s === 6) TH.sfx('back'); if (s === 18 && z) puff(z, p, true); if (s === ROUND + 8) TH.sfx('land'); if (s === ROUND + 15) TH.sfx('swing'); if (s === ROUND + 25) { TH.sfx('perfect'); TH.sfx('land'); } if (s === WHITE - 6) quiet(true);
      if (s === FIN + 6 && z) brass(z, p); if (s === FIN + 34 && z) puff(z, p, true);
    },
    build() {}, finish({ p }) { quiet(false); AP.stop(10); fx.shake(18, 34); TH.sfx('explode'); TH.sfx('heavy'); TH.sfx('shoot'); const z = G.zone, d = p.face; if (z) { gale(z, p.x + d * 20, SW.clamp(p.x + d * 620, 4, z.pw - 4), FLOOR, 46); furrow(z, p.x, p.y, () => p.x, 6); } },
    pose(s) { return s < 9 ? ['shear', 0] : s < 14 ? ['sload', 0] : s < FIN ? ['charge', (s >> 4) & 1] : s < FIN + 16 ? ['sknr', 3] : s < FIN + 32 ? ['skn', 3] : s < FIN + 38 ? ['sup', 0] : ['vic_shizu', (s >> 4) & 1]; },
    look(s, { p, T }) {
      if (s < ROUND || s > LEN - 4) return null; const d = p.face, q = spot('sknr', 3), X0 = p.x - G.cam.x + d * q.muz[0], Y0 = p.y - G.cam.y + q.muz[1], TX = T ? T.x - G.cam.x : 240 + d * 90;
      return { draw(ctx) { if (s >= FIN) { through(ctx, s, p, T, d, X0, Y0, TX); return; } ctx.save(); if (d < 0) { ctx.translate(480, 0); ctx.scale(-1, 1); } if (s < WHITE) loading(ctx, s); else if (s < FAR) prints(ctx, s, T); else if (s < FLY) aiming(ctx, s, T); else if (s < STAND) flying(ctx, s); else standing(ctx, T); ctx.restore(); } };
    }
  });

  TH.hero('shizu', {
    hero: { name: 'Shizu', alias: 'The Blind Shot', title: 'The Longest Shot of the White Silence', energy: 'Silence', color: '#cfe0f0', colorHi: '#ffffff', element: 'Rifle', sig: 'One Breath', combo: 'blade', route: 'nyra', pitch: 0.95, trait: 'quietshot', blurb: 'She hears where your next step will be.\nThe longer she waits, the harder it hits.' },
    style: { name: 'whitesilence', def: { c: ['#ffffff', '#cfe0f0', '#8aa4c8', '#e02530'], shape: 'puff', g: -0.01, spd: 1.2, life: 22, drag: 0.92 } },
    moves: {
      u: { id: 'shizu_snap', name: 'Snap Shot', dmg: 16, desc: 'One shot from the hip, across the whole ring.', cast: snap }, su: { id: 'shizu_stock', name: 'Stock', dmg: 14, desc: 'The butt of the rifle, and you are ten steps back.', cast: stock }, i: { id: 'shizu_listen', name: 'Listen', dmg: 34, desc: 'She lowers her head. Strike her now, and she is not there and the shot is already on its way.', cast: listen }, si: { id: 'shizu_whiteout', name: 'Whiteout', dmg: 16, desc: 'She lies down in the snow and is gone. The next shot is heavier and goes through everything.', cast: whiteout },
      sig: { id: 'shizu_breath', name: 'One Breath', dmg: 46, desc: 'Hold O and she breathes in. The longer the breath, the harder the shot.', cast: breath }, ult: { id: 'white_silence', name: 'The White Silence', dmg: 6, desc: 'Everything goes white and quiet. Footprints. One breath. One shot.', fn: silence }
    },
    mode: ['frost_form', 'Cold Barrel'], awaken: ['hush', 'Hush', 'Awakening: +40% damage and super armour for 15 s. No sound, no warning: a shot is seen when it lands, and a second one comes behind it.'], trait, fin, film, draw: { before, after },
    lines: [['Hush.', '静かに。', 'Silencio.', '嘘。'], ['I heard you coming a mile off.', '一里先から聞こえていた。', 'Te oí venir a una milla.', '一里之外就听见你来了。'], ['Snow forgets everything.', '雪は何もかも忘れる。', 'La nieve lo olvida todo.', '雪会忘记一切。']],
    rig: { head: 'shizu', sc: SCL, limb: 3, bulk: 6, outline: '#0a0e18', trailHead: 1, trailLen: 4, trailW: 1, c: { skin: '#cf9478', skinD: '#94604e', hair: '#ffffff', hairD: '#b0bfd8', top: '#e3eaf5', topD: '#97a7c2', arm: '#e3eaf5', armD: '#a4b3cd', fore: '#e3eaf5', foreD: '#a4b3cd', hand: '#cf9478', pants: '#262a3a', pantsD: '#1a1d2a', boots: '#3a3f52', bootsD: '#2a2e3e', belt: '#e02530', chest: '#5a6680', trail: '#c2cee2', trailD: '#93a2be', acc: '#c9d4e8', accD: '#7f90b0' } }, borrow: 'kael',
    look: { words: [], kinds: 'R-C-R', chain: 'thrust back kick lunge', matter: 'puff', form: 'spokes', ultForm: 'cross', swing: 'thrust', pose: 'kneel', weight: '01021', bal: [1.74, 1.40], motifs: { shizu_snap: 'throw', shizu_stock: 'slash', shizu_listen: 'vortex', shizu_whiteout: 'ground', shizu_breath: 'throw' }, emblem: [[5, TH.po('-10,3 -7,3 -5,7 -7,12 -10,15 -12,12 -9,10 -8,7')], [2, TH.po('-13,-5 1,-5 8,-4 13,-2 16,0 13,2 8,4 1,5 -13,5')], [4, TH.po('-12,-4 1,-4 8,-3 12,-1 1,-1 -12,-1')], [5, TH.po('-9,-5 -5,-5 -5,5 -9,5')], [1, TH.po('-15,-5 -13,-5 -13,5 -15,5')]], own: { 2: ['china', '#e4e9f2'], 4: ['cloth', '#ffffff'], 5: ['lacquer', '#e02530'] }, debris: [['splinter', 'china', '#f2f6fd'], ['shard', 'china', '#c6d4ea'], ['needle', 'gold', '#e8b04a']], stage: { em: 'moon', sk: 'pines', dr: 'snow', top: '#0c1424', hor: '#8fa8c8', open: 'blinds' }, blow: { a: 'comet', b: 'slits', z: 1 } },
    tr: {
      'The Blind Shot': ['La Tiradora Ciega', '盲射手'], 'The Longest Shot of the White Silence': ['El Disparo Más Largo del Silencio Blanco', '白寂之地最远的一枪'], 'Silence': ['Silencio', '寂静'], 'Rifle': ['Rifle', '步枪'],
      'She hears where your next step will be.': ['Oye dónde caerá tu próximo paso.', '她听得出你下一步会落在哪里。'], 'The longer she waits, the harder it hits.': ['Cuanto más espera, más fuerte pega.', '等得越久，打得越重。'],
      'Snap Shot': ['Tiro Rápido', '速射'], 'One shot from the hip, across the whole ring.': ['Un disparo desde la cadera que cruza todo el ring.', '从腰间射出一枪，横贯全场。'],
      'Stock': ['Culata', '枪托'], 'The butt of the rifle, and you are ten steps back.': ['La culata del rifle, y estás diez pasos atrás.', '枪托一击，你已退到十步之外。'],
      'Listen': ['Escuchar', '倾听'], 'She lowers her head. Strike her now, and she is not there and the shot is already on its way.': ['Baja la cabeza. Golpéala ahora y ya no está ahí, y el disparo ya viene de camino.', '她低下头。此时出手，她已不在原地，子弹却已在路上。'],
      'Whiteout': ['Ventisca', '雪盲'], 'She lies down in the snow and is gone. The next shot is heavier and goes through everything.': ['Se tumba en la nieve y desaparece. El siguiente disparo es más pesado y lo atraviesa todo.', '她伏进雪里，不见踪影。下一枪更重，能贯穿一切。'],
      'One Breath': ['Un solo aliento', '一息'], 'Hold O and she breathes in. The longer the breath, the harder the shot.': ['Mantén O y ella toma aire. Cuanto más largo el aliento, más fuerte el disparo.', '按住O，她深吸一口气。气息越长，这一枪越重。'],
      'The White Silence': ['El Silencio Blanco', '白寂'], 'Cold Barrel': ['Cañón Frío', '冷枪管'], 'Hush': ['Silencio', '静默'],
      'Awakening: +40% damage and super armour for 15 s. No sound, no warning: a shot is seen when it lands, and a second one comes behind it.': ['Despertar: +40% de daño y superarmadura durante 15 s. Sin sonido ni aviso: el disparo se ve cuando ya ha dado, y detrás viene otro.', '觉醒：15秒内伤害+40%并获得霸体。无声无息：子弹命中时才看得见，后面还跟着第二发。']
    },
    ultTr: ['Todo se vuelve blanco y callado. Huellas. Un aliento. Un disparo.', '一切归于白色与寂静。脚印。一口气。一枪。']
  });
  art.HEADS.shizu = ['...h.hhhh..', '..hhhhhhhh.', '.hhHhhhhhhh', 'hhHhhhHhhhh', 'hhHmmmmmhmm', 'hHMMMMMMhM.', 'hhHhssssHs.', 'hHhHSssssss', '.h.H.Ssss..', '......SSs..'];
  art.HEADS.shizu_aw = ['.hh.hhhh...', 'hhhhhhhhhh.', 'hhHhhhhhhhh', 'hHhhhHhhhhh', 'hhHhhhsHhs.', 'hHhhsggsgg.', 'hhHhSssssss', 'hHhHSssssss', 'hh.hHSsss..', 'H..h..SSs..'];
  TH.sheet(() => art.bake('shizu_aw', { head: 'shizu_aw', sc: SCL, limb: 3, bulk: 6, outline: '#14305a', trailHead: 1, trailLen: 5, trailW: 2, c: { trail: '#ffffff', trailD: '#b8d4f0', skin: '#dba488', skinD: '#a06c5a', hair: '#ffffff', hairD: '#b8d4f0', top: '#f2f8ff', topD: '#9cc0e0', arm: '#f2f8ff', armD: '#a8c8e4', fore: '#f2f8ff', foreD: '#a8c8e4', hand: '#dba488', pants: '#22304c', pantsD: '#182238', boots: '#34466a', bootsD: '#26344f', belt: '#e02530', chest: '#5a7aa0', acc: '#ffffff', accD: '#bcd8f0', glow: '#4ad0ff' } }, 'hero'));
})();
