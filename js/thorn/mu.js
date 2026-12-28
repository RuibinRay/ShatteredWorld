'use strict';
// Shattered Worlds — Mu, the Thousandfold (The Thorn King): the man who had no face, after he took one. A stonemason's
// face, a long dark coat with a pink thread in it, an upper arm of steel and a forearm of granite: he is what he fights with.
//   passive what hits him he learns: a kind of skill that lands on him a second time within six seconds does a quarter less
//           (a band in the colour of that kind is laid down across his coat, like a layer in a rock)
//   U       Steel Arm: one straight blow of steel. A guard does not stop it                                   (power)
//   S+U     Quicksilver: the arm melts, runs out over the floor, curls up behind them and strikes their back   (long range)
//   I       Smoke Step: nothing to hit. He comes together again at their back
//   S+I     Lead Drop: he jumps, turns to lead in the air and leaves a hole where he lands                     (power)
//   W+O     Millstone: two wheels of granite close on them and turn                                           (grab)
//   S+O     Iron Blood: his skin is iron: every blow does a fifth less to him
//   O       Thousandfold: every blow and every skill another matter, and each does something of its own:
//           iron that runs burns, coal flares up once more, brick walls the feet in and slows, gold throws down, wood binds the hands
//   W+I     Everything: a giant put together out of all of it, larger than the screen
// His great arm is not in his sprite: it is carved over it, joint by joint, wherever his shoulder and his hand are (arm).
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, D = SW.data, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst, later, rect, blit, sc, tone } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, sign = Math.sign, hyp = Math.hypot, floor = Math.floor;
  const HERO = 'mu';

  // ================= WHAT HE CAN BE =================
  // every matter: its seven tones, a pattern that is cut into it, and whether a limb of it shows its joints
  const cell = (x, y, s, q) => { const i = floor(x / s), j = floor(y / s); let a = 99, b = 99, n = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = i + u, J = j + v, X = (I + 0.15 + 0.7 * h2(I * 3 + q, J * 7)) * s, Y = (J + 0.15 + 0.7 * h2(I * 5, J * 3 + q)) * s, d = hyp(x - X, y - Y); if (d < a) { b = a; a = d; n = h2(I * 11 + q, J * 13); } else if (d < b) b = d; } return [b - a, n]; };
  const mk = (kind, ramp, o) => Object.assign({ m: { kind, len: 4, amp: 0.3, ramp } }, o);
  const LAVA = { kind: 'plain', len: 1, amp: 0, ramp: ['#8a1c06', '#d8480c', '#ff8a1c', '#ffb83c', '#ffe07a', '#fff4c0', '#ffffff'] };
  const EMBER = { kind: 'plain', len: 1, amp: 0, ramp: ['#7a1e06', '#c8480c', '#ff7a1a', '#ff8c22', '#ffa836', '#ffd060', '#fff2c0'] }, CRUST = { kind: 'stone', len: 3, amp: 0.3, ramp: ['#0e0504', '#260c08', '#42160c', '#5c2010', '#7a3018', '#a04c28', '#c87840'] }, MORTAR = { kind: 'plain', len: 1, amp: 0, ramp: ['#241c18', '#4a4038', '#7d7265', '#a39684', '#cabda7', '#e4d8c2', '#f6eedc'] };
  const MAT = {
    stone: mk('stone', ['#14110f', '#332d28', '#564e45', '#7d7265', '#a39684', '#cabda7', '#efe5d2'], { joint: 1.35, pat: (x, y) => { const [d, n] = cell(x, y, 11, 1); return d < 1.1 ? -0.42 : (n - 0.5) * 0.3 + (h2(R(x), R(y)) > 0.86 ? 0.14 : 0); }, c: ['#2a2520', '#a39684', '#efe5d2'], chip: 'chunk' }),
    steel: mk('metal', ['#080c16', '#1c2840', '#3c5072', '#6c82a8', '#a4b8d8', '#dce8f8', '#ffffff'], { joint: 1.5, pat: (x, y) => 0.13 * sin(y * 0.55 + x * 0.05), c: ['#1c2840', '#a4b8d8', '#ffffff'] }),
    silver: { m: { kind: 'plain', len: 1, amp: 0, ramp: ['#05070d', '#1a2130', '#414d62', '#8492aa', '#c8d4e4', '#f2f7fc', '#ffffff'] }, pat: (x, y, t) => -0.12 + 0.4 * sin(t * 8 + x * 0.17 - y * 0.24), c: ['#1a2130', '#c8d4e4', '#ffffff'], run: true },
    lead: mk('metal', ['#0a0c12', '#1f232e', '#363c4a', '#505868', '#6e7788', '#939cae', '#c2cad8'], { pat: (x, y) => (h2(R(x) >> 1, R(y) >> 1) > 0.9 ? -0.16 : 0), c: ['#1f232e', '#6e7788', '#c2cad8'] }),
    iron: mk('metal', ['#0a0808', '#241c1e', '#43373a', '#66575a', '#8c7c7e', '#b8a8a6', '#ecdeda'], { joint: 1.5, pat: (x, y) => (cell(x, y, 9, 4)[1] > 0.82 ? -0.12 : 0), c: ['#241c1e', '#8c7c7e', '#ecdeda'] }),
    molten: { m: { kind: 'plain', len: 1, amp: 0, ramp: ['#5a1404', '#a82c08', '#e4560e', '#ff8a1c', '#ffb83c', '#ffe07a', '#fff8d8'] }, pat: (x, y) => { const [d, n] = cell(x, y, 12, 2); return n > 0.7 && d > 1.6 ? [CRUST, (n - 0.8) * 0.8] : 0.12 + 0.16 * sin(x * 0.3 + sin(y * 0.24) * 2); }, c: ['#a82c08', '#ff8a1c', '#fff4c0'], run: true },   // iron that runs
    coal: mk('stone', ['#070404', '#14100e', '#2a201c', '#3a2c26', '#4e3c34', '#6e584c', '#9a8070'], { joint: 1.35, pat: (x, y) => { const [d, n] = cell(x, y, 11, 5); return d < 1.15 ? [EMBER, d < 0.5 ? 0.26 : -0.06] : (n - 0.5) * 0.26 + (h2(R(x), R(y)) > 0.9 ? 0.14 : 0); }, c: ['#2a201c', '#ff7a1a', '#ffd060'], edge: '#7a2408' }),   // it burns inside
    brick: mk('plain', ['#1c0806', '#3e140e', '#6a2618', '#963c26', '#ba5a3a', '#d88660', '#f2ba98'], { joint: 1.4, pat: (x, y) => { const v = floor(y / 5), u = x + (v & 1 ? 5 : 0), f = ((u % 10) + 10) % 10, g = ((y % 5) + 5) % 5; return g < 1 || f < 1 ? [MORTAR, 0] : (h2(floor(u / 10) * 3 + 1, v * 7) - 0.5) * 0.4; }, c: ['#3e140e', '#ba5a3a', '#f2ba98'] }),
    gold: mk('metal', ['#1e0e04', '#5a340a', '#9a6414', '#d49a28', '#f6c850', '#ffe898', '#ffffff'], { joint: 1.5, pat: (x, y) => 0.1 * sin(y * 0.6), c: ['#5a340a', '#f6c850', '#ffffff'] }),
    wood: mk('wood', ['#160a05', '#361c0e', '#5c3618', '#845226', '#ac743a', '#d09c5e', '#f2cc94'], { pat: (x, y) => 0.24 * sin(y * 1.1 + sin(x * 0.13) * 1.6) + (hyp((x % 34 + 34) % 34 - 15, (y % 26 + 26) % 26 - 12) < 3.2 ? -0.35 : 0), c: ['#361c0e', '#ac743a', '#f2cc94'] }),
    water: { m: { kind: 'plain', len: 1, amp: 0, ramp: ['#04142e', '#0a3060', '#16539a', '#2e84cc', '#62aeea', '#b4d8fa', '#ffffff'] }, pat: (x, y, t) => 0.3 * sin(x * 0.16 + sin(y * 0.2) * 2 + y * 0.5), c: ['#0a3060', '#2e84cc', '#ffffff'], run: true },
    smoke: mk('plain', ['#07060b', '#13111b', '#221e2e', '#342e44', '#4c445e', '#6c6280', '#9a90b0'], { pat: (x, y) => 0.24 * sin(x * 0.24 + sin(y * 0.3) * 2), c: ['#13111b', '#4c445e', '#9a90b0'] })
  };
  MAT.steel.m.amp = MAT.gold.m.amp = 0.15; const DARK = '#07070c', BONE = { kind: 'bone', len: 3, amp: 0.1, ramp: ['#3a3642', '#7c7886', '#aeaab4', '#d2d0d6', '#e8e8ec', '#f8f8fa', '#ffffff'] }, COAT = { kind: 'cloth', len: 5, amp: 0.3, ramp: ['#08080c', '#16161e', '#262630', '#383844', '#4e4e5c', '#6c6c7c', '#9696a8'] };
  const big = (key, k, w, h, ox, oy, fn, o) => sc('mu' + key + k, R(w * k), R(h * k), R(ox * k), R(oy * k), S => { S.scale(k); fn(S, k); }, o || { edge: DARK });
  const of = (S, n) => (o, f) => S.group(MAT[n].m, Object.assign({ pat: MAT[n].pat, sm: 1 }, o), f);
  const rim = n => ({ edge: MAT[n].edge || DARK });   // what burns inside has a red edge, or nobody would see it in the dark
  const dir16 = a => ((R(a / PI * 8) % 16) + 16) % 16;

  // a limb along points, joined to whatever it grows from: boulders of stone, plates of steel, or one smooth pour of silver. to: only so much of it
  const seg = (n, r2, i, k, e) => { const r = r2 / 2, w = r * 5 + 8; return sc(['museg', n, r2, i, k, e].join(), w, w, w / 2, w / 2, S => { S.rotate(i * PI / 8); const X = MAT[n], j = X.joint ? 0.62 : 0.9; S.group(X.m, { sm: 0, sd: 3 + k * 9, cast: false, lines: false, pat: X.pat && ((x, y, t) => X.pat(x + k * 23, y + k * 31, t)) }, () => (X.joint ? S.slab([[-j * r - r * 0.5, -r * 0.82], [j * r * 0.5, -r], [j * r + r * 0.42, -r * 0.7], [j * r + r * 0.42, r * 0.7], [j * r * 0.5, r], [-j * r - r * 0.5, r * 0.82]], r * 0.55, r) : S.cap(-j * r, 0, r, j * r, 0, r))); }, { edge: e ? MAT[n].edge || DARK : false }); };
  // what runs: one smooth stream, its light always from above, bright beads going down it
  const RUN = [[0, 1, 0, DARK, 2], [0, 1, 1, '', 0], [0.12, 0.8, 2, '', 0], [0.3, 0.52, 4, '', 0], [0.44, 0.24, 6, '', 0], [-0.5, 0.2, 3, '', 0]];
  function pour(ctx, P, r0, r1, n, o) {
    o = o || {}; const from = o.from || 0, to = o.to === undefined ? 1 : o.to, X = MAT[n].m.ramp; let L = 0; const Q = [0]; for (let i = 1; i < P.length; i++) { L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); Q.push(L); } if (L < 1 || to <= from) return null; const B = []; let i = 1;
    for (let d = L * from; d <= L * to + 0.01;) { while (i < P.length - 1 && Q[i] < d) i++; const u = c1((d - Q[i - 1]) / max(0.01, Q[i] - Q[i - 1])), a = P[i - 1], b = P[i], r = lerp(r0, r1, d / L) * (1 + 0.1 * sin(d * 0.16 - (o.t || 0) * 0.5)), q = Math.atan2(b[1] - a[1], b[0] - a[0]); let nx = -sin(q), ny = cos(q); if (nx * 0.34 - ny * 0.76 < 0) { nx = -nx; ny = -ny; } B.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), q, r, nx, ny, d]); d += max(1.6, r * 0.5); }
    for (const [off, w, c, col, add] of RUN) for (const q of B) { const z = max(1, R(q[3] * 2 * w) + add), hot = c === 4 && sin(q[6] * 0.13 - (o.t || 0) * 0.6) > 0.55 ? 6 : c; const x = q[0] + q[4] * off * q[3], y = q[1] + q[5] * off * q[3], C = col || X[hot]; if (z < 8) rect(ctx, C, x - z / 2, y - z / 2, z, z); else { rect(ctx, C, x - z / 2, y - z * 0.28, z, z * 0.56); rect(ctx, C, x - z * 0.28, y - z / 2, z * 0.56, z); rect(ctx, C, x - z * 0.4, y - z * 0.4, z * 0.8, z * 0.8); } } return B[B.length - 1];
  }
  function limb(ctx, P, r0, r1, n, o) {
    if (MAT[n].run) return pour(ctx, P, r0, r1, n, o);
    o = o || {}; const from = o.from || 0, to = o.to === undefined ? 1 : o.to; let L = 0; const Q = [0]; for (let i = 1; i < P.length; i++) { L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); Q.push(L); } if (L < 1 || to <= from) return null; const X = MAT[n], B = []; let i = 1, last = null;
    for (let d = L * from; d <= L * to + 0.01;) { while (i < P.length - 1 && Q[i] < d) i++; const u = c1((d - Q[i - 1]) / max(0.01, Q[i] - Q[i - 1])), a = P[i - 1], b = P[i], r = lerp(r0, r1, d / L); last = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0]), max(2, R(r * 2))]; B.push(last); d += max(1.4, r * (X.joint || 0.9)); }
    if (X.joint) B.forEach((q, j) => blit(ctx, seg(n, q[3], dir16(q[2]), j % 3, 1), q[0], q[1], 1, o.a)); else for (let e = 1; e >= 0; e--) B.forEach((q, j) => blit(ctx, seg(n, q[3], dir16(q[2]), (j >> 1) % 3, e), q[0], q[1], 1, o.a)); return last;
  }

  // ================= his hands =================
  // a closed fist, the back of it turned to us, four fingers one over the other; (0, 0) is the wrist, it points right; a: sixteenths of a turn
  const fist = (n, k, a) => big('fist' + n + '_' + (a || 0), k, 108, 108, 54, 54, S => {
    if (a) S.rotate(a * PI / 8); const g = of(S, n), pin = n === 'steel' || n === 'iron' || n === 'gold', X = MAT[n].m.ramp, E = [-1, 2, 1.5, -2];
    g({ sd: 3 }, () => S.slab([[-19, -11], [2, -14], [2, 13], [-19, 10]], 5, 10)); g({ sd: 4, sm: 0, z: 1 }, () => S.slab([[4, 14], [16, 17], [33, 14], [36, 19], [30, 25], [14, 26], [4, 20]], 4, 7));   // the thumb, tucked under
    E.forEach((e, i) => { const y = -22 + i * 10.4; g({ sd: 7 + i * 3, z: 4, sm: 0 }, () => S.slab([[26, y], [38 + e, y], [41 + e, y + 2], [41 + e, y + 9], [38 + e, y + 11.4], [26, y + 11.4]], 2, 9)); });   // the fingers, folded: a wall of four blocks
    g({ sd: 5, z: 7 }, () => S.slab([[-4, -16], [8, -24], [25, -24], [30, -20], [31, 0], [29, 18], [22, 21], [8, 20], [-4, 15]], 7, 10));
    E.forEach((e, i) => { const y = -22 + i * 10.4; g({ sd: 21 + i, z: 14, sm: 0 }, () => S.ell(27.5 + e * 0.6, y + 5.6, 5, 5.4, 0)); if (i) { S.ln([[8, y + 1 + (1.5 - i) * 1.6], [21, y]], X[1], 1, { on: 1 }); S.ln([[31, y], [40 + e, y]], X[0], 1, { on: 1 }); } });
    if (pin) for (const [x, y] of [[-14, -7], [-14, 6], [2, -11], [2, 10]]) { S.px(x, y, '#ffffff'); S.px(x + 1, y + 1, X[1]); }
  }, rim(n));
  // an open hand with long points: o 0 spread like the hood of a snake, 1 closing on somebody
  const claw = (n, k, a, o) => big('claw' + n + '_' + (a || 0) + '_' + o, k, 144, 144, 72, 72, S => {
    if (a) S.rotate(a * PI / 8); const g = of(S, n), F = o ? [[-0.34, 0.5], [-0.12, 0.44], [0.1, 0.4], [0.3, 0.34]] : [[-0.98, 0.62], [-0.42, 0.5], [0.1, 0.42], [0.6, 0.3]];
    F.forEach(([b, c], i) => { const x0 = 20 + (i === 1 || i === 2 ? 4 : 0), y0 = -12 + i * 7.6, l = i === 0 || i === 3 ? 17 : 21, x1 = x0 + cos(b) * l, y1 = y0 + sin(b) * l, x2 = x1 + cos(b + c) * (l + 2), y2 = y1 + sin(b + c) * (l + 2); g({ sd: 11 + i, z: i * 1.5, sm: 0 }, () => { S.cap(x0, y0, 5.6, x1, y1, 4.8); S.cap(x1, y1, 4.8, x2, y2, 0.8); }); });
    g({ sd: 3 }, () => S.cap(-14, 0, 9, 2, 0, 11)); g({ sd: 5, z: 3 }, () => S.slab([[-2, -13], [12, -18], [25, -16], [30, -4], [28, 12], [14, 17], [0, 13]], 6, 11));
    g({ sd: 9, z: 10, sm: 0 }, () => { const b = o ? 0.5 : 1.0; S.cap(6, 9, 6.4, 6 + cos(b) * 17, 9 + sin(b) * 17, 5); S.cap(6 + cos(b) * 17, 9 + sin(b) * 17, 5, 6 + cos(b) * 17 + cos(b - 0.7) * 17, 9 + sin(b) * 17 + sin(b - 0.7) * 17, 0.9); });
  }, rim(n));
  // the hand he goes about with: his size and a half, sixteen directions; o 1 closed
  const hand = (n, a, o) => sc('muhand' + n + a + (o ? 1 : 0), 34, 34, 17, 17, S => {
    S.rotate(a * PI / 8); const g = of(S, n); if (o) { g({ sd: 3, sm: 0 }, () => S.slab([[-4, -5], [4, -6.4], [9.4, -4.6], [10, 4], [5, 6.4], [-4, 5]], 2.4, 5)); g({ sd: 5, sm: 0, z: 4 }, () => { S.slab([[5, -5.6], [10, -4], [10.4, 1], [6, 1]], 1.4, 3); S.slab([[0, 1], [6, -0.6], [8, 2], [2, 4.6]], 1.4, 3); }); return; }
    for (let i = 0; i < 3; i++) g({ sd: 6 + i, sm: 0, z: i }, () => S.cap(5, -3.4 + i * 3.2, 1.9, 11 - (i === 0 ? 1 : 0), -4 + i * 3.9, 1.5)); g({ sd: 3, sm: 0, z: 2 }, () => S.slab([[-4, -4.6], [3, -5.8], [7, -4], [7, 4], [2, 5.4], [-4, 4.6]], 2.2, 5)); g({ sd: 9, sm: 0, z: 5 }, () => S.cap(0, 4, 2, 5, 7, 1.5));
  }, rim(n));
  const cuff = n => sc('mucuff' + n, 22, 22, 11, 11, S => { const g = of(S, n); g({ sd: 4 }, () => S.ell(0, 0, 6.6, 5.6, 0.2)); S.ln([[-4, 3], [1, 4.4], [5, 2]], MAT[n].m.ramp[1], 1, { on: 1 }); }, { edge: DARK });   // the plate on his shoulder

  // a lump of coal that burns
  const lump = (i, k) => big('lump' + i, k, 64, 64, 32, 32, S => S.group(MAT.coal.m, { sm: 1, sd: 3 + i * 7, pat: (x, y) => { const [d, n] = cell(x, y, 17, 6 + i); return d < 3 ? [EMBER, d < 1.3 ? 0.34 : d < 2.2 ? 0.1 : -0.12] : (n - 0.5) * 0.2 + (h2(R(x), R(y)) > 0.9 ? 0.12 : 0); } }, () => { for (const [x, y, a, b] of [[[0, 0, 19, 16], [-13, 7, 11, 10], [12, -9, 12, 10], [11, 9, 12, 9], [-9, -11, 11, 9]], [[0, 2, 21, 13], [-14, -5, 11, 10], [6, -10, 12, 9], [15, 5, 10, 10], [-5, 11, 12, 8]], [[0, 0, 15, 20], [-9, 9, 11, 11], [10, 10, 11, 10], [-7, -13, 10, 9], [9, -8, 11, 11]]][i]) S.ell(x, y, a, b, 0.2 * i); }), { edge: '#0a0404' });

  // ================= the mask, broken in two =================
  const mask = (i, k) => big('mask' + i, k, 40, 44, 20, 22, S => {
    const J = [3, -2, 2, -4, 1, 4, -1, 3, -3, 2], jag = y => { const u = (y + 22) / 5, i = max(0, min(8, floor(u))); return lerp(J[i], J[i + 1], u - i); }; S.group(BONE, { sm: 1, clip: (x, y) => (i > 1 ? true : i ? x > jag(y) : x < jag(y)) }, () => S.slab([[-9, -16], [0, -19], [9, -16], [13, -6], [12, 5], [7, 14], [0, 18], [-7, 14], [-12, 5], [-13, -6]], 6, 9));
    for (const s of i > 1 ? [-1, 1] : i ? [1] : [-1]) { S.poly([[s * 3, -3], [s * 6, -5], [s * 10, -3], [s * 6, -1]], '#15111c', { on: 1 }); S.ln([[s * 3, -7], [s * 9, -7]], '#aeaab4', 1, { on: 1 }); } S.ln([[-4, 9], [4, 9]], '#7c7886', 1, { on: 1 }); S.ln([[0, -4], [1, 4], [-1, 5]], '#aeaab4', 1, { on: 1 });
  }, { edge: '#1a1822' });

  // ================= LEAD: he himself, a statue that falls (and stands in its hole as it fell) =================
  const statue = (n, k) => big('statue' + n, k, 132, 158, 62, 146, S => {
    const g = of(S, n), X = MAT[n].m.ramp;   // (0, 0): under the fist
    g({ sd: 20, sm: 0, dark: -0.75 }, () => S.slab([[-4, -36], [-46, -56], [-50, -78], [-40, -92], [-26, -104], [2, -70]], 2, 4));   // the coat, thrown up behind him: one cloth, three folds, its ends torn
    g({ sd: 21, sm: 1, dark: -0.4, z: 1 }, () => S.slab([[-2, -52], [-17, -88], [-30, -108], [-32, -119], [-26, -116], [-22, -123], [-14, -114], [-6, -96], [2, -74]], 4, 7)); g({ sd: 22, sm: 1, dark: -0.25, z: 2 }, () => S.slab([[-4, -44], [-34, -68], [-53, -82], [-60, -92], [-51, -93], [-50, -101], [-38, -94], [-20, -80], [-4, -62]], 4, 8)); g({ sd: 24, sm: 1, dark: -0.15, z: 3 }, () => S.slab([[-8, -36], [-40, -46], [-58, -48], [-66, -56], [-57, -60], [-59, -68], [-40, -66], [-6, -54]], 4, 8));
    g({ sd: 23, sm: 1, z: 2 }, () => { S.cap(-12, -42, 12, -34, -30, 11); S.cap(-34, -30, 10, -40, -8, 8); }); g({ sd: 25, sm: 0, z: 3 }, () => S.slab([[-52, -9], [-32, -13], [-29, 0], [-54, 0]], 3, 6));   // the leg behind, on its knee
    g({ sd: 35, sm: 0, z: 3, dark: -0.5 }, () => S.slab([[7, -102], [-6, -116], [-16, -132], [-18, -143], [-11, -139], [-8, -146], [-2, -137], [6, -122], [16, -108]], 3, 7));   // the hair, tied, on end
    g({ sd: 27, sm: 2, z: 5 }, () => { S.cap(-8, -46, 14, 0, -70, 17); S.ell(3, -79, 17, 12, 0.2); }); S.ln([[-2, -36], [-6, -60], [-2, -84]], X[1], 1, { on: 1 });
    g({ sd: 29, sm: 1, z: 8 }, () => { S.cap(-6, -42, 13, 22, -46, 12); S.cap(22, -46, 11, 24, -16, 9); }); g({ sd: 31, sm: 0, z: 9 }, () => S.slab([[14, -12], [32, -14], [41, -4], [41, 0], [14, 0]], 3, 7));   // the knee in front
    g({ sd: 33, sm: 1, z: 13 }, () => { S.slab([[10, -100], [20, -106], [30, -103], [34, -94], [38, -88], [34, -85], [34, -78], [24, -75], [13, -80]], 5, 10); }); g({ sd: 34, sm: 0, z: 19, dark: -0.6 }, () => S.slab([[8, -96], [12, -108], [24, -110], [32, -103], [22, -101], [17, -88], [10, -84]], 3, 5)); S.ln([[25, -95], [34, -92]], X[0], 2, { on: 1 }); S.ln([[27, -81], [33, -81]], X[0], 1, { on: 1 });
    g({ sd: 36, sm: 0, z: 17 }, () => S.slab([[2, -90], [12, -86], [24, -72], [8, -66], [-6, -78]], 3, 6));   // the collar
    g({ sd: 37, sm: 1, z: 22 }, () => { S.ell(6, -78, 14, 12, 0); S.cap(6, -74, 12, 4, -48, 10); S.cap(4, -46, 10, 1, -26, 12); }); S.ln([[-5, -49], [4, -46], [13, -49]], X[1], 1, { on: 1 });   // the arm that comes down
    g({ sd: 39, sm: 0, z: 26 }, () => S.slab([[-16, -27], [15, -28], [19, -13], [16, 0], [-16, 0], [-19, -13]], 5, 10)); g({ sd: 41, sm: 0, z: 33 }, () => { for (let i = 0; i < 4; i++) S.slab([[-17 + i * 8.6, -12], [-9.6 + i * 8.6, -13], [-9.6 + i * 8.6, 1], [-17 + i * 8.6, 1]], 2, 4); });
  });
  // the floor he lands in: plates of it stand up on both sides, broken off blunt, their old surface still smooth on the inside
  const FLOOR = { kind: 'stone', len: 4, amp: 0.35, ramp: ['#0d0b0c', '#231f20', '#3b3536', '#5a5250', '#7e746e', '#a89c92', '#d8ccbe'] }, grit = (x, y) => (h2(R(x) >> 1, R(y) >> 1) > 0.84 ? 0.22 : h2(R(x), R(y)) > 0.93 ? -0.3 : 0);
  const slab = i => big('slab' + i, 1, 36, 58, 18, 52, S => {
    S.group(FLOOR, { sm: 0, sd: 3 + i, pat: grit }, () => S.slab([[[-10, 4], [-11, -30], [-5, -34], [0, -31], [5, -38], [10, -34], [12, -14], [11, 4]], [[-10, 4], [-10, -22], [-4, -27], [2, -24], [7, -29], [12, -24], [12, 4]], [[-10, 4], [-11, -34], [-6, -41], [1, -37], [8, -40], [10, -30], [13, -12], [11, 4]]][i], 2, 6));
    S.group(FLOOR, { sm: 0, sd: 9 + i, z: 5, dark: 0.35 }, () => S.slab([[[-14, 4], [-15, -31], [-10, -33], [-9, 4]], [[-14, 4], [-14, -24], [-9, -25], [-9, 4]], [[-14, 4], [-15, -36], [-10, -39], [-9, 4]]][i], 1, 5)); S.ln([[[4, -36], [1, -22], [5, -12], [2, 0]], [[6, -27], [3, -14], [7, -4]], [[2, -36], [6, -24], [1, -14], [4, -2]]][i], '#231f20', 1, { on: 1 });
  }, { edge: '#050404' });
  // the hole: a bite out of the floor, plates tipped up round it
  const pit = k => big('pit', k, 132, 62, 66, 30, S => {
    S.poly([[-46, 0], [46, 0], [38, 8], [31, 11], [24, 19], [10, 22], [2, 26], [-12, 22], [-24, 18], [-30, 11], [-40, 8]], '#040303'); S.ln([[-40, 4], [-27, 11], [-20, 17], [-10, 20]], '#3b3536', 2); S.ln([[41, 3], [30, 9], [22, 16], [12, 20]], '#231f20', 2); S.ln([[-33, 2], [-22, 8]], '#5a5250', 1); S.ln([[-6, 21], [4, 24]], '#3b3536', 1);
    [[[-64, 2], [-59, -11], [-50, -14], [-42, -12], [-37, 0], [-46, 4]], [[-39, 1], [-35, -8], [-26, -10], [-20, -2], [-26, 4]], [[64, 2], [57, -13], [49, -15], [41, -11], [38, 0], [46, 4]], [[37, 1], [32, -8], [25, -9], [20, -2], [25, 4]], [[-70, 2], [-66, -4], [-59, -5], [-54, 2], [-60, 5]], [[70, 2], [65, -5], [59, -4], [54, 2], [60, 5]]].forEach((q, i) => S.group(FLOOR, { sm: 0, sd: 5 + i * 4, z: 4 + i, pat: grit }, () => S.slab(q, 2, 6)));
  }, { edge: '#05060a' });

  // ================= MILLSTONES: a wheel of granite seen from a little above; i 0-3 how far it has turned =================
  const mill = (n, k, i, over) => big('mill' + n + i + (over ? 1 : 0), k, 116, 58, 58, 26, S => {
    const g = of(S, n), Y = -9, rx = 50, ry = 11, H = 20, low = [], X = MAT[n].m.ramp; for (let j = 0; j <= 16; j++) { const a = j / 16 * PI; low.push([cos(a) * rx, Y + H + sin(a) * ry]); } g({ sd: 3, sm: 0 }, () => S.slab([[-rx, Y], [rx, Y]].concat(low), 3, 8));
    for (let j = 0; j < 10; j++) { const a = (j + i / 4) / 10 * PI * 2, x = cos(a) * rx, s = sin(a); if (s < 0.05) continue; S.ln([[x, Y + s * ry + 1], [x, Y + s * ry + H]], X[1], 1, { on: 1 }); S.ln([[x + 1, Y + s * ry + 2], [x + 1, Y + s * ry + H - 1]], X[5], 1, { on: 1 }); }
    g({ sd: 5, sm: 0, z: 9 }, () => S.slab(TH.di(rx, 0, Y, ry), 2, 4)); for (let j = 0; j < 10; j++) { const a = (j + i / 4) / 10 * PI * 2, b = a + 0.42; S.ln([[cos(a) * 9, Y + sin(a) * 2.4], [cos(b) * (rx - 3), Y + sin(b) * (ry - 1)]], X[1], 1, { on: 1 }); S.ln([[cos(a) * 10, Y + 1 + sin(a) * 2.4], [cos(b) * (rx - 4), Y + 1 + sin(b) * (ry - 1)]], X[6], 1, { on: 1 }); }
    S.poly(TH.di(8, 0, Y, 2.6), X[0], { on: 1 }); if (!over) return; void over;
  });

  // ================= EVERYTHING: a giant, put together part by part (its measures are those of a screen of 240 x 135) =================
  const HOT = (S, pts, w) => { S.ln(pts, '#8a1c06', (w || 2) + 2, { on: 1 }); S.ln(pts, '#ff8a1c', w || 2, { on: 1 }); S.ln(pts, '#fff4c0', 1, { on: 1 }); };   // where two matters are joined it still glows
  const bigStone = (x, y) => { const [d, n] = cell(x, y, 21, 9); return d < 1.5 ? -0.5 : (n - 0.5) * 0.26 + (h2(R(x), R(y)) > 0.88 ? 0.12 : 0); }, bigWood = (x, y) => 0.2 * sin(x * 0.62 + sin(y * 0.07) * 2.4) + 0.12 * sin(x * 1.5 + y * 0.03) + (hyp((x % 47 + 47) % 47 - 20, ((y % 61 + 61) % 61 - 28) * 0.5) < 4 ? -0.4 : 0);
  const GK = 0.7, part = (key, w, h, ox, oy, fn) => sc('mug' + key, R(w * GK), R(h * GK), R(ox * GK), R(oy * GK), S => { S.scale(GK); fn(S); }, { edge: DARK });   // the whole of it has to fit under the ceiling, nearly
  const gStone = () => part('stone', 252, 112, 126, 34, S => {   // (0, 0): the hollow of the throat
    const g = (o, f) => S.group(MAT.stone.m, Object.assign({ pat: bigStone, sm: 1 }, o), f);
    g({ sd: 3, dark: -0.25 }, () => S.slab([[-84, 14], [-34, -24], [34, -24], [84, 14], [56, 34], [-56, 34]], 9, 12)); g({ sd: 5, z: 7 }, () => { S.ell(-90, 20, 33, 25, -0.25); S.ell(90, 20, 33, 25, 0.25); });
    for (const s of [-1, 1]) { g({ sd: 8 + s, z: 12 }, () => S.slab([[s * 72, 8], [s * 40, -3], [s * 7, 3], [s * 3, 18], [s * 5, 48], [s * 30, 60], [s * 60, 52], [s * 76, 30]], 9, 14)); g({ sd: 14 + s, z: 20, sm: 0 }, () => S.slab([[s * 70, 0], [s * 8, -4], [s * 7, 4], [s * 66, 9]], 3, 6)); g({ sd: 17 + s, sm: 0, z: 3, dark: -0.2 }, () => S.slab([[s * 58, 52], [s * 84, 38], [s * 78, 66], [s * 60, 74]], 5, 8)); }
    HOT(S, [[0, -2], [-2, 14], [1, 32], [0, 52]], 2); for (const s of [-1, 1]) { HOT(S, [[s * 5, 50], [s * 30, 63], [s * 60, 54]], 2); HOT(S, [[s * 74, 6], [s * 78, 24], [s * 66, 46]], 1); }
  });
  const gRibs = () => part('ribs', 156, 104, 78, 6, S => {   // (0, 0): under the breast; a cage of oak with its door open
    const g = (o, f) => S.group(MAT.wood.m, Object.assign({ pat: (x, y) => 0.22 * sin(y * 1.1 + sin(x * 0.11) * 1.6), sm: 0 }, o), f); S.poly([[-56, -4], [56, -4], [52, 66], [30, 92], [-30, 92], [-52, 66]], '#140608'); S.poly([[-26, 4], [26, 4], [30, 44], [0, 82], [-30, 44]], '#42100a'); S.poly([[-17, 12], [17, 12], [20, 42], [0, 68], [-20, 42]], '#7c220c');
    for (const s of [-1, 1]) { g({ sd: 4 + s, z: 2, dark: -0.3 }, () => S.slab([[s * 50, -4], [s * 66, -2], [s * 62, 60], [s * 44, 92], [s * 34, 90], [s * 50, 56]], 5, 9)); for (let i = 0; i < 4; i++) { const y = 6 + i * 21, w = 60 - i * i * 3; g({ sd: 7 + i * 3 + s, z: 8 + i }, () => { S.cap(s * w, y - 2, 7.4, s * (w * 0.62), y + 3, 7); S.cap(s * (w * 0.62), y + 3, 7, s * (19 - i * 2), y + 11, 4); }); }
      S.group(MAT.iron.m, { sm: 0, z: 22, sd: 6 }, () => { S.slab([[s * 41, -2], [s * 48, -2], [s * 45, 78], [s * 38, 78]], 2, 5); }); for (let i = 0; i < 4; i++) { S.px(s * 44, 6 + i * 21, '#ecdeda'); S.px(s * 44 + 1, 7 + i * 21, '#241c1e'); } }
  });
  // its heart is a furnace: an iron mouth, coal on the grate, and a fire that never stands still (i: which of its three faces)
  const heartAt = (i, k) => sc('mugheart' + i + '_' + k, R(68 * k), R(84 * k), R(34 * k), R(42 * k), S => {
    S.scale(k); S.group(MAT.iron.m, { sm: 1, sd: 5, pat: MAT.iron.pat }, () => S.slab([[-29, 37], [-31, -8], [-22, -29], [0, -39], [22, -29], [31, -8], [29, 37]], 5, 10)); S.poly([[-21, 27], [-23, -6], [-15, -21], [0, -28], [15, -21], [23, -6], [21, 27]], '#1c0604', { on: 1 });
    [['#7a1a06', 23, 60], ['#c8400c', 20, 53], ['#ff7a1a', 18, 46], ['#ffa836', 15, 38], ['#ffd060', 12, 30], ['#fff2c0', 9, 21]].forEach(([c, w, h], j) => { const P = [[-w, 24]]; for (let e = 0; e < 5; e++) { const u = (e + 0.5) / 5 * 2 - 1, l = h * (1 - u * u * 0.62) * (0.74 + 0.26 * h2(i * 5 + e, j + 2)); P.push([u * w + (h2(i * 3 + e, j) - 0.5) * 5, 24 - l]); if (e < 4) P.push([(u + 0.2) * w, 24 - l * (0.42 + 0.2 * h2(i + e, j + 7))]); } P.push([w, 24]); S.poly(P, c, { on: 1 }); });
    for (let e = 0; e < 6; e++) S.group(MAT.coal.m, { sm: 0, sd: 11 + e, z: 14 + (e & 1) * 3, pat: MAT.coal.pat }, () => S.ell(-17 + e * 6.8, 23 - (e & 1) * 4, 6, 5.4, e)); S.group(MAT.iron.m, { sm: 0, sd: 9, z: 26 }, () => { S.cap(-23, 14, 1.7, 23, 14, 1.7); S.cap(-23, 27, 2.4, 23, 27, 2.4); });
    for (const [x, y] of [[-26, 30], [-27, 10], [-27, -9], [-19, -25], [0, -34], [19, -25], [27, -9], [27, 10], [26, 30]]) { S.px(x, y, '#ecdeda'); S.px(x + 1, y + 1, '#100a0c'); }
  }, { edge: DARK }), gHeart = i => heartAt(i, GK);
  const gHead = () => part('head', 116, 124, 58, 104, S => {   // (0, 0): the throat again; a skull of lead, and room for a face
    const g = (o, f) => S.group(MAT.lead.m, Object.assign({ sm: 1 }, o), f); S.group(MAT.stone.m, { sm: 1, sd: 3, pat: bigStone, dark: -0.3 }, () => S.slab([[-25, -34], [25, -34], [32, 6], [14, 14], [-14, 14], [-32, 6]], 7, 9)); g({ sd: 5, z: 5 }, () => S.slab([[-37, -76], [-19, -96], [19, -96], [37, -76], [41, -44], [29, -14], [-29, -14], [-41, -44]], 11, 14));
    for (const s of [-1, 1]) { g({ sd: 8 + s, z: 16, sm: 0 }, () => S.slab([[s * 41, -62], [s * 33, -70], [s * 30, -34], [s * 24, -12], [s * 33, -16], [s * 43, -42]], 3, 8)); for (let i = 0; i < 4; i++) { S.px(s * 36, -58 + i * 11, '#ffffff'); S.px(s * 36 + 1, -57 + i * 11, '#0a0c12'); } } HOT(S, [[-28, -10], [0, -6], [28, -10]], 2);
  });
  const gFoot = () => sc('mugfoot', 220, 210, 110, 190, S => {   // (0, 0): under the sole; a trunk, its roots are the toes
    const g = (o, f) => S.group(MAT.wood.m, Object.assign({ pat: bigWood, sm: 2 }, o), f); g({ sd: 3 }, () => { S.cap(6, -190, 42, 0, -54, 46); S.ell(-4, -34, 62, 34, 0); });
    [[-34, -26, 26, -92, -8, 9], [-14, -20, 25, -50, -4, 13], [14, -18, 24, 12, -3, 14], [36, -24, 24, 66, -6, 11], [44, -34, 20, 98, -12, 7]].forEach((q, i) => g({ sd: 9 + i * 3, z: 10 + (i % 3) * 3, sm: 1 }, () => S.cap(...q)));
    S.group(MAT.iron.m, { sm: 0, sd: 5, z: 74, pat: MAT.iron.pat }, () => S.slab([[-49, -104], [0, -94], [50, -106], [50, -84], [0, -72], [-49, -82]], 4, 7)); for (let i = -4; i < 5; i++) { const x = i * 11, y = -89 + abs(i) * -2.4 + 2; S.px(x, y, '#ffffff'); S.px(x + 1, y, '#ecdeda'); S.px(x + 1, y + 1, '#241c1e'); S.px(x, y + 1, '#241c1e'); } S.ln([[-22, -190], [-26, -130], [-18, -110]], '#160a05', 2, { on: 1 }); S.ln([[24, -180], [20, -140], [27, -112]], '#160a05', 2, { on: 1 });
  }, { edge: DARK });
  // the last fist, seen by the one it comes for: four fingers of four matters, the thumb of quicksilver
  const gKnuck = k => sc('mugknuck' + k, R(256 * k), R(200 * k), R(128 * k), R(92 * k), S => { if (k !== 1) S.scale(k);
    const F = [['steel', (x, y) => 0.14 * sin(y * 0.4)], ['stone', bigStone], ['wood', bigWood], ['coal', (x, y) => { const [d, n] = cell(x, y, 19, 8); return d < 3.2 ? [EMBER, d < 1.4 ? 0.34 : d < 2.4 ? 0.1 : -0.14] : (n - 0.5) * 0.24; }]]; S.group(MAT.iron.m, { sm: 2, sd: 3, pat: MAT.iron.pat, dark: -0.2 }, () => S.slab([[-104, 20], [104, 20], [100, 70], [70, 104], [-70, 104], [-100, 70]], 14, 14));
    F.forEach(([n, pat], i) => {
      const x = -114 + i * 57, up = [9, 0, 1, 12][i], X = MAT[n].m.ramp, g = (o, f) => S.group(MAT[n].m, Object.assign({ pat, sm: 3, lines: false }, o), f); g({ sd: 21 + i, z: 6, dark: -0.12 }, () => S.slab([[x + 3, 26], [x + 54, 26], [x + 52, 62], [x + 44, 70], [x + 13, 70], [x + 5, 62]], 8, 12));
      g({ sd: 5 + i * 3, z: 14 }, () => { S.slab([[x, -34 + up], [x + 9, -64 + up], [x + 48, -64 + up], [x + 57, -34 + up], [x + 57, 16], [x + 48, 30], [x + 9, 30], [x, 16]], 13, 17); S.ell(x + 28.5, -46 + up, 25, 21, 0); S.ell(x + 28.5, 8, 23, 13, 0); }); if (n !== 'coal') for (const v of [-17, -12]) S.ln([[x + 8, v + up * 0.5], [x + 49, v + up * 0.5]], X[1], v > -15 ? 1 : 2, { on: 1 }); S.ln([[x + 6, 31], [x + 51, 31]], X[0], 3, { on: 1 });
      if (n === 'steel') for (const [a, b] of [[8, 14], [19, 16], [30, 16], [41, 14]]) { S.poly([[x + a, b], [x + a + 4, b], [x + a + 4, b + 4], [x + a, b + 4]], X[0], { on: 1 }); S.poly([[x + a, b], [x + a + 3, b], [x + a + 3, b + 3], [x + a, b + 3]], '#ffffff', { on: 1 }); } if (n === 'wood') { S.poly([[x + 30, -4], [x + 41, -15], [x + 46, -4], [x + 38, 5]], '#6fae4a', { on: 1 }); S.ln([[x + 31, -4], [x + 45, -7]], '#2c5a24', 1, { on: 1 }); }
    });
    const s = (o, f) => S.group(MAT.silver.m, Object.assign({ pat: (x, y) => -0.05 + 0.4 * sin(x * 0.07 + y * 0.2), sm: 2, lines: false }, o), f); s({ sd: 31, z: 40 }, () => { S.cap(-100, 58, 23, -22, 66, 23); S.cap(-22, 66, 23, 46, 48, 18); }); S.poly([[38, 36], [56, 38], [62, 50], [52, 60], [38, 58]], '#ffffff', { on: 1 }); S.poly([[41, 40], [55, 41], [58, 50], [50, 56], [41, 55]], '#8492aa', { on: 1 });
  }, { edge: '#050408' });
  // his own face. He looks at you
  const SKIN = { kind: 'skin', len: 3, amp: 0.1, ramp: ['#1c0e0a', '#40221a', '#6c3e28', '#945e3c', '#b67e54', '#d6a274', '#f2cca0'] }, HAIR = { kind: 'fur', len: 9, amp: 0.4, ramp: ['#050408', '#0e0b12', '#191420', '#282032', '#3a3048', '#544866', '#7a6c90'] };
  const gFace = () => sc('mugface', 150, 176, 75, 86, S => {
    const g = (o, f) => S.group(SKIN, Object.assign({ sm: 2 }, o), f), h = (o, f) => S.group(HAIR, Object.assign({ sm: 0 }, o), f);
    h({ sd: 3, dark: -0.2 }, () => { S.slab([[-50, -14], [-52, -54], [-28, -80], [28, -80], [52, -54], [50, -14], [44, 34], [-44, 34]], 8, 10); }); S.group(COAT, { sm: 1, sd: 5, z: 3 }, () => { S.slab([[-22, 52], [22, 52], [34, 90], [-34, 90]], 5, 8); }); g({ sd: 4, z: 6, dark: -0.35 }, () => S.slab([[-19, 36], [19, 36], [23, 72], [-23, 72]], 6, 9));
    g({ sd: 6, z: 10 }, () => S.slab([[-37, -46], [-20, -60], [20, -60], [37, -46], [41, -14], [38, 16], [29, 41], [13, 55], [-13, 55], [-29, 41], [-38, 16], [-41, -14]], 15, 17)); for (const s of [-1, 1]) { g({ sd: 8 + s, z: 22, sm: 2 }, () => { S.ell(s * 25, 12, 12, 8, s * 0.3); S.ell(s * 19, -22, 17, 6, s * 0.28); }); g({ sd: 9 + s, z: 8 }, () => S.ell(s * 42, -4, 6, 13, 0)); }
    g({ sd: 12, z: 26, sm: 1 }, () => { S.slab([[-6, -20], [6, -20], [9, 6], [12, 14], [6, 20], [-6, 20], [-12, 14], [-9, 6]], 5, 10); }); g({ sd: 13, z: 24, sm: 2 }, () => { S.ell(0, 46, 14, 8, 0); S.ell(0, 32, 16, 5, 0); });
    for (const s of [-1, 1]) { S.poly([[s * 7, -8], [s * 14, -14], [s * 26, -13], [s * 33, -7], [s * 25, -2], [s * 13, -2]], '#1c0e0a', { on: 1 }); S.poly([[s * 10, -7], [s * 16, -11], [s * 25, -11], [s * 30, -7], [s * 24, -4], [s * 14, -4]], '#f6eedc', { on: 1 }); S.poly([[s * 19 - 4, -11], [s * 19 + 4, -11], [s * 19 + 4, -4], [s * 19 - 4, -4]], '#2a160e', { on: 1 }); S.poly([[s * 19 - 2, -9], [s * 19 + 2, -9], [s * 19 + 2, -5], [s * 19 - 2, -5]], '#050408', { on: 1 }); S.px(s * 19 - 2, -9, '#ffffff'); S.px(s * 19 - 1, -9, '#ffffff');
      S.poly([[s * 4, -13], [s * 8, -19], [s * 24, -27], [s * 37, -21], [s * 36, -17], [s * 24, -20], [s * 9, -11]], '#0e0b12', { on: 1 }); S.ln([[s * 12, 0], [s * 24, 1]], '#6c3e28', 1, { on: 1 }); S.ln([[s * 13, 20], [s * 18, 30]], '#6c3e28', 1, { on: 1 }); }
    S.ln([[-15, 30], [-6, 28], [0, 29], [6, 28], [15, 30]], '#1c0e0a', 2, { on: 1 }); S.ln([[-8, 35], [8, 35]], '#d6a274', 1, { on: 1 }); S.ln([[-2, -30], [-3, -18]], '#6c3e28', 1, { on: 1 }); S.ln([[3, -30], [3, -19]], '#6c3e28', 1, { on: 1 }); S.ln([[-7, 17], [-4, 19]], '#40221a', 2, { on: 1 }); S.ln([[7, 17], [4, 19]], '#40221a', 2, { on: 1 });
    S.ln([[27, -40], [33, -22], [28, 4], [32, 20]], '#40221a', 3, { on: 1 }); S.ln([[27, -40], [33, -22], [28, 4], [32, 20]], '#f2cca0', 1, { on: 1 }); S.ln([[-33, 14], [-22, 22], [-10, 21]], '#40221a', 2, { on: 1 }); S.ln([[-33, 13], [-22, 21], [-10, 20]], '#f2cca0', 1, { on: 1 }); for (const [x, y, r] of [[-26, 42, 2.4], [-19, 49, 1.7], [28, 38, 2], [12, 60, 2.2], [-9, 64, 1.6]]) S.group(MAT.silver.m, { sm: 0, z: 34 }, () => S.ell(x, y, r, r * 1.3, 0));
    h({ sd: 15, z: 30 }, () => { S.slab([[-44, -24], [-46, -54], [-24, -76], [0, -78], [-4, -62], [-26, -54], [-37, -40]], 4, 8); S.slab([[44, -24], [46, -54], [24, -76], [0, -78], [2, -64], [24, -56], [37, -42]], 4, 8); }); for (const s of [-1, 1]) S.group(COAT, { sm: 0, sd: 18 + s, z: 32 }, () => S.slab([[s * 16, 90], [s * 24, 48], [s * 46, 58], [s * 66, 90]], 5, 9)); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.ln([[s * (27 + i * 5), 56 + i * 6], [s * (29 + i * 5), 58 + i * 6]], '#ff7ab4', 2, { on: 1 });
  }, { edge: '#050408' });
  const gPuff = (i, n) => sc('mugpuff' + i + (n || ''), 96, 96, 48, 48, S => { S.group(MAT[n || 'smoke'].m, { sm: 6, sd: 3 + i }, () => { for (let j = 0; j < 7; j++) { const a = j / 7 * PI * 2 + i, r = j ? 20 : 0; S.ell(cos(a) * r, sin(a) * r * 0.8, 21 - (j % 3) * 2, 19 - (j % 2) * 3, 0); } }); }, { edge: '#050408' });
  const gBit = (n, i) => sc('mugbit' + n + i, 36, 36, 18, 18, S => {
    const g = (f, o) => of(S, n)(Object.assign({ sd: 3 + i * 5, sm: 0 }, o), f), X = MAT[n].m.ramp, bolt = (x, y) => { S.px(x, y, '#ffffff'); S.px(x + 1, y, X[5]); S.px(x + 1, y + 1, X[0]); S.px(x, y + 1, X[1]); };
    if (n === 'coal') { S.scale(0.56); S.group(MAT.coal.m, { sm: 1, sd: 5 + i * 3, pat: (x, y) => { const [d, e] = cell(x, y, 14, 3 + i); return d < 3 ? [EMBER, d < 1.4 ? 0.34 : 0.04] : (e - 0.5) * 0.24; } }, () => { for (const [x, y, a, c] of [[[0, 0, 18, 14], [-13, 6, 11, 10], [12, -8, 12, 11]], [[0, 0, 15, 18], [-10, 9, 12, 10], [9, -9, 12, 10]], [[-3, 3, 19, 13], [9, -8, 13, 12], [-12, -6, 10, 10]]][i]) S.ell(x, y, a, c, 0.3 * i); }); return; }
    if (n === 'steel') { S.rotate([0.2, 0, -0.35][i]); if (i === 0) { g(() => S.slab([[-14, -9], [14, -9], [14, 9], [-14, 9]], 1.6, 4)); for (const x of [-11, 9]) for (const y of [-7, 5]) bolt(x, y); S.ln([[-14, 0], [14, 0]], X[1], 1, { on: 1 }); } else if (i === 1) { g(() => S.slab([[-13, 0], [-7, -12], [7, -12], [13, 0], [7, 12], [-7, 12]], 3, 6)); S.poly(TH.di(6.4, 0, 0, 6.4), X[0], { on: 1 }); S.poly(TH.di(5, 0.6, 0.8, 5), '#04060c', { on: 1 }); S.ln([[-6, 3], [-3, 6], [2, 6.6]], X[4], 1, { on: 1 }); } else { g(() => S.slab([[-15, -5], [15, -5], [15, 5], [-15, 5]], 1, 1), { dark: -0.3 }); g(() => { S.slab([[-16, -9], [16, -9], [16, -4], [-16, -4]], 1.4, 5); S.slab([[-16, 4], [16, 4], [16, 9], [-16, 9]], 1.4, 5); }, { z: 5 }); for (const x of [-11, 0, 11]) bolt(x, 0); } return; }
    if (n === 'wood') { S.rotate([-0.5, 0.2, 0.9][i]); if (i === 1) { g(() => S.slab([[-16, -5], [13, -6], [16, 0], [12, 6], [-16, 5]], 1.6, 4)); return; } g(() => S.cap(-9, 0, 8, 8, 0, 8)); for (const [r, c] of [[8, X[6]], [6, X[4]], [4.6, X[6]], [2.6, X[4]], [1.2, X[6]]]) S.poly(TH.di(r * 0.62, 10, 0, r), c, { on: 1 }); return; }
    if (n === 'gold') { S.rotate([0.2, -0.3, 0.6][i]); g(() => S.slab([[-14, 6], [-10, -7], [10, -7], [14, 6]], 3.4, 7)); return; }
    if (n === 'molten') { g(() => { S.ell(0, 0, 11, 8, 0.3 + i); S.ell(7 - i * 5, 6, 6, 5, 0); S.ell(-8 + i * 2, -4, 5, 5, 0); }); return; }
    g(() => S.slab([[[-11, 6], [-8, -8], [5, -11], [11, -1], [6, 10], [-5, 11]], [[-13, 2], [-3, -7], [12, -5], [9, 5], [-6, 8]], [[-5, 12], [-8, -3], [1, -13], [7, -2], [5, 11]]][i], 4, 8));
  }, { edge: n === 'coal' ? '#0a0404' : DARK });
  // the place under the ground: arches, a red light behind them, skulls in the walls
  const gSet = () => TH.pic('mugset', 240, 136, c => {
    const B = ['#1a0608', '#2a080a', '#42100e', '#5e1812', '#7e2616', '#a03a1a']; for (let i = 0; i < 6; i++) { rect(c, B[i], -120, -68 + i * 20, 240, 21); if (i) for (let x = -120; x < 120; x += 2) { rect(c, B[i], x, -70 + i * 20, 1, 1); rect(c, B[i], x + 1, -69 + i * 20, 1, 1); } }
    for (const x of [-60, 60]) for (let i = 0; i < 9; i++) rect(c, '#2a080a', x - 1 - i % 3, -50 + i * 11, 2, 11);
    const wall = (x0, x1, col) => rect(c, col, x0, -68, x1 - x0, 126); for (const [x0, x1] of [[-120, -104], [-50, -36], [36, 50], [104, 120]]) { wall(x0, x1, '#0c0508'); rect(c, '#2c1216', x0 < 0 ? x1 - 3 : x0, -68, 3, 126); for (let y = -44; y < 52; y += 13) { const x = (x0 + x1) / 2; rect(c, '#5c4238', x - 3, y, 6, 5); rect(c, '#5c4238', x - 2, y + 5, 4, 2); rect(c, '#0c0508', x - 2, y + 2, 1, 2); rect(c, '#0c0508', x + 1, y + 2, 1, 2); rect(c, '#8a6a56', x - 3, y, 6, 1); } }
    for (const [a, b] of [[-104, -50], [-36, 36], [50, 104]]) { const m = (a + b) / 2, r = (b - a) / 2, top = b - a > 60 ? -30 : -22; for (let x = a; x < b; x++) { const h = Math.sqrt(max(0, 1 - ((x - m) / r) ** 2)) * r * 0.9; rect(c, '#0c0508', x, -68, 1, top - h + 68); rect(c, '#4a1c1a', x, top - h, 1, 2); } }
    rect(c, '#0a0508', -120, 52, 240, 18); rect(c, '#c8501c', -120, 51, 240, 1); for (let i = -9; i < 10; i++) TH.line(c, i * 15, 52, i * 32, 70, 1, '#2c1216'); rect(c, '#2c1216', -120, 60, 240, 1);
  }, { outline: false });

  // all of it together. y: where its throat is; h: how much of each part is there (0-1); pose: where the hands are
  const VENT = [[-30, -80], [-14, -92], [6, -96], [24, -88], [36, -74], [-44, -58], [46, -56]];
  function giant(ctx, y, t, h, o) {
    o = o || {}; const k = GK, on = i => (h === undefined ? 1 : c1(h[i])), fly = (i, dx, dy) => { const u = 1 - on(i) * on(i); return [u * dx, u * dy]; }, br = sin(t * 0.12) * 1.2, ST = o.steel || [30, 40], WA = o.water || [212, 42];
    if (on(5) > 0) { const u = on(5); for (let i = 0; i < 9; i++) { const v = ((t * 0.02 + i / 9) % 1), q = VENT[i % 7]; blit(ctx, gPuff(i % 3), 120 + q[0] * k * 1.1 + sin(v * 5 + i) * 7, y + (q[1] + 24) * k - v * 46 * u, i & 1 ? 1 : -1, 1, (0.72 - v * 0.42) * u, (0.72 - v * 0.42) * u); } }
    if (on(3) > 0) { const [dx, dy] = fly(3, 190, 30), q = o.warm || [[186, y + 18], [214, y + 44], [240, y + 36], [WA[0], WA[1] + 16], 14, 11, 0.95, 13], P = TH.bez(...q.slice(0, 4).map(v => [v[0] + dx, v[1] + dy]), 9); limb(ctx, P, q[4], q[5], 'water', { t }); blit(ctx, claw('water', q[6], q[7], 0), P[P.length - 1][0], P[P.length - 1][1], q[8] || (o.warm ? 1 : -1)); }
    if (on(0) > 0) { const [dx, dy] = fly(0, 0, 130); blit(ctx, gRibs(), 120 + dx, y + 44 * k + dy, 1); } if (on(4) > 0) { const [dx, dy] = fly(4, 0, 90); blit(ctx, gHeart((t >> 1) % 3), 120 + dx, y + 84 * k + dy, 1); if (on(4) === 1) for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.03, r = 25 + 3 * sin(t * 0.5 + i); TH.line(ctx, 120 + cos(a) * r, y + 84 * k + sin(a) * r, 120 + cos(a) * (r + 7), y + 84 * k + sin(a) * (r + 7), 1, '#ffb83c'); } }
    if (on(5) > 0) { const [dx, dy] = fly(5, 0, -120); blit(ctx, gHead(), 120 + dx, y - 3 + dy + br, 1); } if (on(6) > 0 && !o.bare) { const u = on(6), z = 1 + (1 - u) * 2.2, g = o.split || 0; if (g) { blit(ctx, mask(0, 1.22), 120 - g, y - 51 * k + br + g * 0.3, 1); blit(ctx, mask(1, 1.22), 120 + g, y - 51 * k + br + g * 0.5, 1); } else blit(ctx, mask(2, 1.22), 120, y - 51 * k + br - (1 - u) * 60, 1, 1, z, z); }
    if (on(1) > 0) { const [dx, dy] = fly(1, 0, -150); blit(ctx, gStone(), 120 + dx, y + dy + br, 1); }
    if (on(2) > 0) { const [dx, dy] = fly(2, -190, -20), q = o.sarm || [[54, y + 18], [26, y + 46], [2, y + 34], [ST[0], ST[1] + 14], 14, 12, 1, 13], P = TH.bez(...q.slice(0, 4).map(v => [v[0] + dx, v[1] + dy]), 9); limb(ctx, P, q[4], q[5], 'steel'); blit(ctx, fist('steel', q[6], q[7]), P[P.length - 1][0] + 1, P[P.length - 1][1] - (o.sarm ? 0 : 4), 1); }
  }

  // one half of the ribs, close by: a door
  const gDoor = () => sc('mugdoor', 124, 150, 4, 75, S => {
    S.group(MAT.wood.m, { sm: 1, sd: 3, z: 0, dark: -0.3, pat: bigWood }, () => S.slab([[-2, -72], [26, -72], [22, 72], [-2, 72]], 5, 8)); for (let i = 0; i < 5; i++) { const y = -58 + i * 27, l = [104, 112, 116, 110, 98][i]; S.group(MAT.wood.m, { sm: 1, sd: 7 + i * 3, z: 8 + i, pat: (x, v) => 0.24 * sin(v * 0.9 + sin(x * 0.09) * 1.8) + (hyp((x % 41) - 20, (v % 29) - 12) < 3 ? -0.35 : 0) }, () => { S.cap(4, y - 4, 13, l * 0.55, y + 1, 12); S.cap(l * 0.55, y + 1, 12, l - 8, y + 12, 7); }); }
    for (const x of [22, 70]) { S.group(MAT.iron.m, { sm: 0, sd: 5 + x, z: 30, pat: MAT.iron.pat }, () => S.slab([[x, -72], [x + 13, -72], [x + 11, 73], [x - 2, 73]], 3, 6)); for (let i = 0; i < 5; i++) { const y = -58 + i * 27; S.poly([[x + 4, y - 3], [x + 9, y - 3], [x + 9, y + 2], [x + 4, y + 2]], '#241c1e', { on: 1 }); S.poly([[x + 4, y - 3], [x + 7, y - 3], [x + 7, y], [x + 4, y]], '#ecdeda', { on: 1 }); } }
  }, { edge: DARK });

  // ================= he himself =================
  const st = p => p.thM || (p.thM = { mat: 'stone', up: 'steel', lo: 'stone', old: null, chg: 1, keep: 0, t: -1, d: 1, S: [0, -28], E: [4, -22], H: [8, -17], sway: 0, out: 0, smoke: 0, lead: 0, learn: {}, clock: 0, t0: -1, same: false, flare: 0, fk: '-', clang: 0, cyc: 0, did: null, big: 1 });
  const floorAt = (z, x, y) => { let g = floor(N.floorY(z, x, y - 2)); for (let i = 0; i < 4 && !z.hit(x - 2, g, 4, 1, true); i++) g++; return g; };
  // where his head and his hand are in every frame of every sheet: the frame is painted once onto a context that is not there
  const HEADS = new WeakMap(), HANDS = new WeakMap(), NAMES = new WeakMap(); let got = null, seen = null, mx = null;
  const NOWHERE = new Proxy({}, { set: () => true, get: (o, k) => { const S = NOWHERE_S; if (k === 'save') return () => { S.push(mx); }; if (k === 'restore') return () => { mx = S.pop() || mx; }; if (k === 'translate') return (x, y) => { mx = [mx[0], mx[1], mx[2], mx[3], mx[0] * x + mx[2] * y + mx[4], mx[1] * x + mx[3] * y + mx[5]]; }; if (k === 'rotate') return a => { const c = cos(a), s = sin(a); mx = [mx[0] * c + mx[2] * s, mx[1] * c + mx[3] * s, mx[2] * c - mx[0] * s, mx[3] * c - mx[1] * s, mx[4], mx[5]]; }; if (k === 'scale') return (x, y) => { mx = [mx[0] * x, mx[1] * x, mx[2] * y, mx[3] * y, mx[4], mx[5]]; };
    if (k === 'drawImage') return (im, x, y, w, h) => { const cx = x + (w || im.width) / 2, cy = y + (h || im.height) / 2; if (!seen) seen = [mx[0] * cx + mx[2] * cy + mx[4], mx[1] * cx + mx[3] * cy + mx[5]]; }; return () => 0; } }), NOWHERE_S = [];
  art.WEAPONS.muhand = { len: 10, w: 1, col: '#1a1418', hilt: '#1a1418' }; (art.WEAPON_DRAW = art.WEAPON_DRAW || {}).muhand = (x, wx, wy) => { if (x === NOWHERE) got = [mx[0] * wx + mx[2] * wy + mx[4], mx[1] * wx + mx[3] * wy + mx[5]]; };
  const look = q => { const s = q.s; let m = HEADS.get(s), n = HANDS.get(s); if (!m) { HEADS.set(s, m = {}); HANDS.set(s, n = {}); } if (!m[q.f]) { got = seen = null; mx = [1, 0, 0, 1, 0, 0]; NOWHERE_S.length = 0; try { s.job.paint(NOWHERE, q.f); } catch (e) { got = seen = null; } m[q.f] = seen ? [seen[0] - s.ox, seen[1] - s.oy] : [2, -38]; n[q.f] = got ? [got[0] - s.ox, got[1] - s.oy] : [8, -20]; } return m; };
  const headOf = q => look(q)[q.f], handOf = q => { look(q); return HANDS.get(q.s)[q.f]; };
  const nameOf = q => { let m = NAMES.get(q.s); if (!m) { m = {}; for (const k in q.s.anims) q.s.anims[k].forEach((f, i) => { m[f] = [k, i]; }); NAMES.set(q.s, m); } return m[q.f] || ['idle', 0]; };
  // how he stands and strikes: like a man who carries stones. The great arm leads every blow
  const A9 = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk) => ({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk });
  const MOVES = {
    idle: [A9(4, 20, 26, -14, 18, 14, 10, -12, 6), A9(5, 22, 30, -14, 20, 15, 13, -13, 9)], guard: [A9(-4, 74, 92, 30, 90, 24, 24, -22, 16)],
    a1: [A9(-6, -34, 70, 44, 60, 22, 16, -18, 10), A9(18, 92, 2, -26, 50, 36, 22, -30, 4), A9(10, 72, 28, -6, 60, 26, 16, -22, 8)],
    a2: [A9(-2, -56, 40, 50, 50, 24, 18, -18, 12), A9(22, 66, 30, -34, 40, 38, 26, -32, 4), A9(14, 40, 54, -10, 50, 28, 18, -22, 8)],
    a3: [A9(18, -24, 26, 40, 60, 30, 40, -18, 20), A9(-10, 142, 12, -44, 40, 20, 8, -18, 6), A9(-6, 122, 30, -20, 40, 20, 10, -16, 6)],
    a4: [A9(-14, 172, 22, 160, 30, 22, 24, -24, 20), A9(30, 50, 6, 46, 14, 46, 32, -38, 6), A9(22, 38, 16, 34, 26, 36, 26, -28, 8)],
    special: [A9(-16, -66, 56, 62, 40, 28, 24, -24, 18), A9(26, 98, 0, -54, 30, 52, 32, -44, 4), A9(12, 74, 26, -10, 40, 30, 18, -24, 8)],
    cast: [A9(-4, 44, 30, -30, 30, 18, 12, -16, 8), A9(20, 34, 4, -44, 30, 42, 46, -26, 34), A9(12, 32, 16, -20, 30, 28, 24, -20, 16)],
    charge: [A9(-10, 60, 60, 50, 60, 26, 28, -24, 22), A9(12, 100, 0, 94, 4, 38, 28, -32, 8)],
    cheer: [A9(-3, 16, 22, 88, 58, 14, 8, -14, 6), A9(-3, 18, 24, 92, 64, 14, 9, -14, 7)]
  };
  const _bake = art.bake; art.bake = function (id) {
    const PS = art.POSES; if (!/^mu(_aw)?\+?$/.test(id) || !PS) return _bake.apply(this, arguments); const was = {}; for (const k in MOVES) { was[k] = PS[k]; PS[k] = MOVES[k]; }
    try { return _bake.apply(this, arguments); } finally { for (const k in was) { if (was[k]) PS[k] = was[k]; else delete PS[k]; } }
  };
  const LAID = /^(down|tumble|hurtb|hurtf|getup)/;

  // the arm becomes something else: the change runs from the shoulder to the fingers, a bright ring in front of it
  const rest = p => (p.modeT > 0 ? ['iron', 'iron'] : ['steel', 'stone']);
  function become(p, n, keep) { const q = st(p); if (q.up === n && q.lo === n) { q.keep = max(q.keep, keep || 30); q.mat = n; return; } q.old = [q.up, q.lo]; q.up = q.lo = q.mat = n; q.chg = 0; q.keep = keep || 30; }
  function step(p, q, fr) {   // one tick
    const h = headOf(fr), g = handOf(fr), S = [h[0] - 2, h[1] + 9], dx = g[0] - S[0], dy = g[1] - S[1], l = hyp(dx, dy) || 1, b = Math.sqrt(max(0, 44 - l * l / 4)); q.S = S; q.H = g; q.E = [S[0] + dx / 2 - dy / l * b, S[1] + dy / 2 + dx / l * b];
    if (q.chg < 1) q.chg = min(1, q.chg + 0.17); if (q.keep > 0 && --q.keep === 0) { const r = rest(p); q.old = [q.up, q.lo]; [q.up, q.lo] = r; q.mat = r[1]; q.chg = 0; } if (q.out > 0) q.out--; if (q.smoke > 0) q.smoke--; if (q.lead > 0) q.lead--; if (q.flare > 0) q.flare--; if (q.clang > 0) q.clang--;
    q.sway += (max(-1, min(1, -(p.vx || 0) * p.face * 0.2 + (p.vy || 0) * 0.06)) - q.sway) * 0.18;
  }
  const ring = (ctx, x, y, a, r) => { const nx = -sin(a), ny = cos(a); TH.line(ctx, x - nx * r, y - ny * r, x + nx * r, y + ny * r, 3, '#ffffff'); };
  // a limb in two matters: the new one as far as c (0-1), the old one beyond, light where they meet
  function turned(ctx, P, r0, r1, n, was, c, o) { if (c >= 1 || !was || was === n) return limb(ctx, P, r0, r1, n, o); const e = limb(ctx, P, r0, r1, was, Object.assign({}, o, { from: c })); const m = limb(ctx, P, r0, r1, n, Object.assign({}, o, { to: c })); if (m) ring(ctx, m[0], m[1], m[2], lerp(r0, r1, c) + 2); return e || m; }
  function arm(ctx, p, q, sx, sy) {
    const d = p.face, W = v => [sx + d * v[0], sy + v[1]], S = W(q.S), E = W(q.E), H = W(q.H), a = Math.atan2(q.H[1] - q.E[1], q.H[0] - q.E[0]), k = q.chg, old = q.old || [q.up, q.lo], shut = p.state !== 'idle' && p.state !== 'run' && p.state !== 'jump' && p.state !== 'fall';
    if (q.lo === 'stone') for (let i = 0; i < 4; i++) { const u = (p.t * 0.024 + i / 4) % 1, x = H[0] + sin(u * 6 + i * 2) * 4 - d * u * 8, y = H[1] - 3 - u * 24, r = u < 0.15 ? 2.6 : 2.4 - u * 1.8; art.disc(ctx, '#0b0a10', x, y, r + 1); art.disc(ctx, '#4c445e', x, y, r); if (u < 0.6) rect(ctx, '#8a7fa8', x - 1, y - r * 0.7, 2, 1); }   // black smoke from the hand
    turned(ctx, [S, E], 3.7, 3.4, q.up, old[0], min(1, k * 2)); turned(ctx, [E, H], 3.7, 4.7, q.lo, old[1], c1(k * 2 - 1)); const n = k > 0.92 ? q.lo : old[1], m = k > 0.1 ? q.up : old[0]; const A = /^(attack|airatk)$/.test(p.state) ? p.atk : null, on = A && p.st >= A.hitAt - 1 && p.st <= A.hitEnd + 2;
    if (on) { const f = p.st - A.hitAt, X = H[0] + d * cos(a) * 5, Y = H[1] + sin(a) * 5; if (f >= -1 && f < 3) for (let i = 0; i < 5; i++) { const o = (i - 2) * 3.4, l = 13 + h2(i, p.st) * 15; TH.line(ctx, X - d * cos(a) * 4 - sin(a) * o * d, Y - sin(a) * 4 + cos(a) * o, X - d * cos(a) * l - sin(a) * o * d, Y - sin(a) * l + cos(a) * o, i & 1 ? 1 : 2, i & 1 ? '#ffffff' : MAT[n].c[1]); } blit(ctx, fist(n, 0.5, dir16(a)), X, Y, d); } else blit(ctx, hand(n, dir16(a), shut), H[0] + d * cos(a) * 3, H[1] + sin(a) * 3, d); blit(ctx, cuff(m), S[0], S[1], d);
  }
  function tails(ctx, q, p, sx, sy, fr, aw) {   // the long coat: two tails, the pink thread along them
    const h = headOf(fr), d = p.face, [an] = nameOf(fr); if (LAID.test(an) || an === 'sweep' || h[1] > -26) return; const x0 = sx + d * h[0] * 0.12, y0 = sy + min(-15, h[1] + 21), L = 15, c = p.modeT > 0 ? ['#120e10', '#66575a', '#43373a', '#b8a8a6'] : aw ? ['#0c1018', '#3a5a86', '#263c5c', '#ffd35a'] : ['#0a0a10', '#50505f', '#343440', '#ff7ab4'];
    for (let q2 = 0; q2 < 2; q2++) for (let j = 0; j < L; j++) { const u = j / L, w = 9 + u * 6, x = x0 - d * (3 + u * u * 6) + d * q.sway * u * u * 10, y = y0 + j * (1 - abs(q.sway) * 0.24); if (!q2) rect(ctx, c[0], x - w / 2 - 1, y - (j ? 0 : 1), w + 2, j === L - 1 ? 3 : 2); else { rect(ctx, c[1], x - w / 2, y, w, 1); rect(ctx, c[2], x + (d > 0 ? w / 2 - 4 : -w / 2), y, 4, 1); if (j > 6) rect(ctx, c[0], x - d, y, 1, 1); if (j % 3) rect(ctx, c[3], x - d * (w / 2 - 1.5), y, 1, 1); } }
  }
  // what he has learned lies across him in layers
  const KINDS = ['P', 'R', 'C', 'G', '-'], tint = k => { const T = SW.grabShow && SW.grabShow.TINT && SW.grabShow.TINT[k]; return T ? T[1] : '#e8e2d2'; }, BANDS = {}; const bandOf = (k, low) => BANDS[k + low] || (BANDS[k + low] = (low ? [0.16, 0.22, 0.28, 0.34, 0.42, 0.5, 0.6] : [0.45, 0.6, 0.76, 0.9, 1, 1.12, 1.3]).map(v => tone(tint(k), v)));
  function layers(ctx, p, q, sx, sy) { const s = TH.snap(p); if (!s) return; let i = 0; for (const k of KINDS) { const left = (q.learn[k] || 0) - q.clock; if (left <= 0) continue; const y = sy - 11 - i * 6; i++; if (left < 60 && left % 8 < 3) continue; const hot = q.flare > 0 && q.fk === k; for (const [Y, H, how] of hot ? [[y - 1, 1, bandOf(k, 0)], [y, 2, q.flare & 2 ? '#ffffff' : bandOf(k, 0)], [y + 2, 1, bandOf(k, 0)]] : [[y, 1, bandOf(k, 0)], [y + 1, 2, bandOf(k, 1)]]) { ctx.save(); ctx.beginPath(); ctx.rect(sx - 40, Y, 80, H); ctx.clip(); TH.stamp(ctx, s, sx, sy, how, {}); ctx.restore(); } } }
  const draw = {
    skip(p) { return st(p).smoke > 0; },
    before(ctx, p, sx, sy) {
      const q = st(p), fr = p.thFrame, aw = p.awakeT > 0; if (!fr || !fr.s || !fr.s.job) return; let n = q.t < 0 || p.t < q.t ? 1 : min(4, p.t - q.t); q.t = p.t; while (n-- > 0) step(p, q, fr);
      if (q.smoke > 0 || p.thHide > 0 || (p.invuln > 0 && floor(p.invuln / 3) % 2)) return; tails(ctx, q, p, sx, sy, fr, aw);
    },
    after(ctx, p, sx, sy) { const q = st(p); if (q.smoke > 0 || p.thHide > 0 || (p.invuln > 0 && floor(p.invuln / 3) % 2)) return; layers(ctx, p, q, sx, sy); if (!(q.out > 0)) arm(ctx, p, q, sx, sy); }
  };

  // ================= the skills =================
  const many = p => p.awakeT > 0, foeOf = z => z.ents[0], loose = v => { v._sk = null; return v; }, INK = '#07070c';
  // in Thousandfold every blow and every skill is of another matter, and each matter does something of its own
  const WHEEL = ['molten', 'brick', 'coal', 'gold', 'wood'], next = p => { const q = st(p); q.cyc = (q.cyc + 1) % 5; return WHEEL[q.cyc]; };
  const begin = (p, n, keep) => { const q = st(p), m = many(p) ? next(p) : n; q.now = (q.now || 0) + 1; become(p, m, keep); return m; };
  const flip = (ctx, x, y, d, fn) => { ctx.save(); ctx.translate(R(x), R(y)); if (d < 0) ctx.scale(-1, 1); try { fn(); } finally { ctx.restore(); } };
  const q5 = k => max(0.4, R(k * 5) / 5);   // pictures are kept: only a few sizes of each
  const smack = (z, x, y, n, r) => { const c = MAT[n].c; burst(z, x, y, { r: r || 24, n: 12, cols: [INK, c[1], c[2]], life: 18, chip: n === 'smoke' || n === 'silver' ? 'line' : 'bit' }); };
  const pebbles = (ctx, x, y, n, t, o) => { const c = MAT[n].c; for (let i = 0; i < (o.n || 10); i++) { const a = -PI * (0.12 + 0.76 * h2(i, o.sd || 3)), v = (o.v || 3) * (0.6 + h2(i, 9)), px = x + cos(a) * v * t * 1.3, py = y + sin(a) * v * t + 0.16 * t * t; if (py > y + 3 || t > 24) continue; const s = 2 + floor(h2(i, 4) * 4 * (o.s || 1)); rect(ctx, INK, px - 1, py - 1, s + 2, s + 2); rect(ctx, c[1], px, py, s, s); rect(ctx, c[2], px, py, s, 1); } };

  // what a matter does besides: once for every blow and every skill
  function second(p, z, e, n, dmg) {
    const q = st(p), f = TH.foe(p); if (!e || e.dead || !f || !f.p || f.p.dead || WHEEL.indexOf(n) < 0) return; if (q.did) q.did[n] = 1; const D = p.face, P = f.p;
    if (n === 'molten') { f.burnT = 150; f.burnD = max(f.burnD || 0, 2); sfx('burst'); show(z, P.x, P.y, 46, (ctx, sx, sy, t) => { const k = t > 34 ? (46 - t) / 12 : 1; for (let i = 0; i < 9; i++) { const u = (t * 0.06 + h2(i, 3)) % 1, x = sx + (i - 4) * 4.4 + sin(t * 0.4 + i) * 2, y = sy - 4 - h2(i, 7) * 22 - u * 16, r = (5.4 - u * 4.6) * k; if (r < 0.8) continue; art.disc(ctx, '#682410', x, y, r + 1.4); art.disc(ctx, '#ff8a1c', x, y, r); art.disc(ctx, '#fff4c0', x, y + 1, r * 0.45); } }, { on: P }); }
    if (n === 'coal') show(z, P.x, P.y - 20, 26, (ctx, sx, sy, t) => {   // the lumps that broke off come round once more, and flare up
      for (let i = 0; i < 6; i++) { const u = t < 9 ? 0 : inn(c1((t - 8) / 3)), a = i / 6 * PI * 2 + 0.4 + t * 0.09, r = lerp(33, 6, u), x = sx + cos(a) * r, y = sy + sin(a) * r * 0.8; if (t > 11) break; TH.line(ctx, x - sin(a) * -13, y - cos(a) * 11, x, y, 4, ['#8a1c06', '#ff7a1a', '#ffd060'], { taper: 1 }); blit(ctx, lump(i % 3, 0.25), x, y, i & 1 ? 1 : -1); }
      if (t > 10) { const m = t - 11, k = 1 - m / 15; for (const [w, h, c] of [[17, 50, '#8a1c06'], [14, 43, '#e4560e'], [11, 34, '#ff8a1c'], [7, 23, '#ffd060'], [4, 13, '#fff2c0']]) for (let i = -w; i <= w; i += 2) { const l = h * k * (1 - (i / w) ** 2) * (0.6 + 0.4 * abs(sin(i * 0.33 + t * 0.9))); if (l > 1) rect(ctx, c, sx + i, sy + 21 - l, 2, l); } if (m < 3) TH.star(ctx, sx, sy, 9, 34 - m * 7, 9, 0.4, m ? '#ffd060' : '#ffffff'); for (let i = 0; i < 9; i++) { const a = -PI * (0.1 + 0.8 * h2(i, 3)), v = 2 + h2(i, 6) * 3; rect(ctx, i & 1 ? '#ff7a1a' : '#fff2c0', sx + cos(a) * v * m * 1.6, sy + sin(a) * v * m * 1.2 + m * m * 0.14, 2, 2); } }
    }, { on: { get x() { return P.x; }, get y() { return P.y - 20; } }, hurts: true, tick(v) { if (v.t === 11 && !P.dead && N.hurt(e, max(1, R(dmg * 0.24)), { kx: D * 1.5, ky: -1.6, stun: 26, srcX: p.x })) { sfx('burst'); fx.shake(3, 5); } } });
    if (n === 'brick') { TH.slow(e, 110); sfx('block'); show(z, P.x, P.y, 66, (ctx, sx, sy, t) => {   // course by course round his feet
      for (let v = 0; v < 4; v++) for (let i = 0; i < 5 - (v > 2 ? 1 : 0); i++) { const s = t - v * 2.4 - (i % 2); if (s < 0) continue; const o = t > 52 ? (t - 52) * (0.5 + h2(i, v)) : 0, x = sx - 23 + i * 9.4 + (v & 1 ? 4 : 0) + (i - 2) * o * 0.6, y = min(sy - 4, sy - 5 - v * 5 + o * o * 0.3) - max(0, 3 - s) * 5; if (t > 58 && (i + v + t) % 2) continue; rect(ctx, INK, x - 1, y - 1, 11, 7); rect(ctx, ['#963c26', '#ba5a3a', '#a84a30'][(i + v) % 3], x, y, 9, 5); rect(ctx, '#e8a47e', x, y, 9, 1); rect(ctx, '#6a2618', x, y + 4, 9, 1); } }, { on: P }); }
    if (n === 'gold') { sfx('heavy'); fx.shake(4, 8); later(z, 1, () => { if (P.dead || P.state !== 'hurt') return; P.vy = max(P.vy, 6.4); P.vx *= 0.3; P.hurtLen = max(P.hurtLen || 0, 34); f.stunT = max(f.stunT || 0, 30); }); show(z, P.x, P.y, 24, (ctx, sx, sy, t) => { const u = min(1, t / 5), y = sy - 74 + 40 * u * u; if (t < 17) { blit(ctx, big('ingot', 1, 60, 30, 30, 15, S => of(S, 'gold')({ sd: 2, sm: 0 }, () => { S.slab([[-24, 9], [-19, -8], [19, -8], [24, 9]], 5, 9); S.slab([[-13, 3], [-10, -4], [10, -4], [13, 3]], 2, 3); })), sx, y, 1); TH.rush(ctx, sx, y - 14, 1, t, 4, '#ffe898', { len: 14, h: 30, far: 20 }); } if (t > 4 && t < 14) TH.star(ctx, sx, y + 9, 5, 24 - t, 8, 0.2, '#ffffff'); }, { on: P }); }
    if (n === 'wood') { TH.mute(e, 80); sfx('move'); show(z, P.x, P.y, 80, (ctx, sx, sy, t) => { const k = t < 9 ? t / 9 : t > 68 ? (80 - t) / 12 : 1, B = []; for (let j = 0; j < 3; j++) { const L = []; for (let i = 0; i <= 26 * k; i++) { const u = i / 26, a = u * 7 + j * 2.1; L.push([sx + sin(a) * (13 - u * 3), sy - 2 - u * 34 + cos(a) * 3, cos(a)]); } B.push(L); }
      for (const [w, c, o] of [[7, INK, 0], [5, '#5c3618', 0], [3, '#ac743a', -1], [1, '#e0b070', -2]]) for (const L of B) for (const [x, y, f] of L) if (f > -0.5) rect(ctx, c, x - w / 2, y - w / 2 + o, w, w); for (const L of B) { const E = L[L.length - 1]; if (E && k === 1) { rect(ctx, INK, E[0] - 4, E[1] - 5, 9, 6); rect(ctx, '#6fae4a', E[0] - 3, E[1] - 4, 7, 4); rect(ctx, '#a8dc78', E[0] - 3, E[1] - 4, 4, 1); } } }, { on: P }); }
  }

  // U: a light runs down the arm, the stone turns to steel and swells, and then one straight blow. A guard does not stop it
  function steel(p, z, dmg) {
    const aw = many(p), n = begin(p, 'steel', 36), q = st(p), d = p.face, far = aw ? 74 : 62, K = aw ? 1.4 : 1.2, A = p.onGround ? 0 : max(0, R(TH.aim(p, z, 0, -28, -0.2, 0.86, 170) / PI * 8)), ca = cos(A * PI / 8), sa = sin(A * PI / 8); let got = 0; q.out = 34;
    z.shots.push(new N.Drive(p, 30, t => { p.vx *= 0.5; if (!p.onGround) p.vy = min(p.vy, 0.5); if (t === 10) p.vx = d * 3.4; p.pose = t < 10 ? ['special', 0] : t < 22 ? ['special', 1] : ['special', 2]; }));
    show(z, p.x, p.y, 34, (ctx, sx, sy, t) => {
      flip(ctx, sx + d * q.S[0], sy + q.S[1], d, () => { if (A) ctx.rotate(A * PI / 8);
        const w = ease(t / 8), out1 = t < 10 ? 0 : t === 10 ? 0.6 : t < 22 ? 1 : 1 - inn((t - 22) / 10), k = q5(t < 10 ? lerp(0.4, 0.9, w) : t < 22 ? K : lerp(K, 0.4, (t - 22) / 10)), tr = t > 11 && t < 17 ? (t & 1 ? 1 : -1) : 0;
        const x = t < 10 ? lerp(4, -25, w) : lerp(-6, far, out1), y = (t < 10 ? lerp(9, 1, w) : lerp(2, 5, out1)) + tr, P = t < 10 ? [[0, 0], [lerp(3, -10, w), lerp(6, 11, w)], [x, y]] : [[0, 0], [x * 0.5, 3 + tr], [x, y]];
        if (t > 9 && t < 15) { const f = t - 9; for (let i = 0; i < 11; i++) { const yy = (i - 5) * 5.6 + (h2(i, t) - 0.5) * 3, l = (60 + h2(i, 4) * 70) * (1 - f / 7); rect(ctx, i & 1 ? '#ffffff' : MAT[n].c[1], x - 26 - l + h2(i, 6) * 20, y + yy, l, i % 3 ? 1 : 2); } }
        turned(ctx, P, 4.4, 11.6 * k, n, t < 9 ? 'stone' : null, c1((t - 1) / 7)); blit(ctx, fist(t < 7 ? 'stone' : n, k, t < 10 ? 0 : 0), x + 8 * k, y, 1);
        if (t < 10 && t > 5) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.3, r = 40 - (t - 5) * 7; TH.line(ctx, x + 12 + cos(a) * r, y + sin(a) * r, x + 12 + cos(a) * (r + 9), y + sin(a) * (r + 9), 1, '#ffffff'); }
        const kx = x + 50 * k; if (t > 10 && t < 19) { const f = t - 11, r = 13 + f * 6; TH.oval(ctx, kx + f * 2, y, r * 0.36, r, t < 14 ? '#ffffff' : MAT[n].c[1], t < 14 ? 3 : 2, { sk: f > 4 ? 4 : 0 }); if (f > 1) TH.oval(ctx, kx + 8 + f * 4, y, r * 0.24, r * 0.7, MAT[n].c[2], 1, { sk: 3 }); }
        if (got && t < got + 5) { const f = t - got, r = [30, 44, 34, 20, 12][f] || 10; TH.star(ctx, kx - 3, y, r * 0.4, r * 1.24, 9, f * 0.3, INK); TH.star(ctx, kx - 3, y, r * 0.32, r, 9, f * 0.3, f & 1 ? MAT[n].c[2] : '#ffffff'); }
      });
    }, { on: p, hz: { x: p.x + d * 58, half: 60, at: 11 }, tick(v) {
      const t = v.t, e = foeOf(z); if (p.state === 'hurt' && t < 14) { v.gone = true; q.out = 0; return; } if (t === 2) sfx('charge'); if (t === 7) sfx('level'); if (t === 10) { sfx('dash'); sfx('swing'); }
      if (t === 11 || (t === 12 && !got)) { const w = far + 58 * K; const o = { kx: d * 6, ky: -2.8, stun: 34, heavy: true, breaker: true, unblockable: true, srcX: p.x }; if (A ? TH.hitLine(p.x, p.y - 28, p.x + d * ca * w, p.y - 28 + sa * w, 50, max(1, R(dmg)), o) : N.hit(d > 0 ? p.x - 4 : p.x + 4 - w, p.y - 56, w, 54, max(1, R(dmg)), o)) { got = t; sfx('explode'); sfx('heavy'); fx.shake(9, 12); G.hitstop = max(G.hitstop, 7); if (e) { smack(z, e.x, e.y - 22, n, 28); fx.dust(e.x - d * 8, p.y, 7); } } }
      if (got && t < got + 4 && e && !e.dead) N.drag(z, e, p.x + d * (ca * (far + 52 * K) + 2), 30);   // the blow takes them along in front of its knuckles
    } });
  }

  // S+U: the arm melts, runs out over the floor, curls up behind them like a snake and strikes them in the back
  function snake(p, z, dmg, n, o) {
    const q = st(p), e0 = TH.near(p, z, 250), s = o.s, H = o.h || 62, k = o.k || 0.95; let tip = 14, up = 0, X = 0, gy = p.y, end = 0, got = 0, on = o.wait || 0, gy0 = p.y;
    const v0 = show(z, p.x, p.y, 110, (ctx, sx, sy, t) => {
      const m = t - on; if (m < 1) return; const wd = end ? c1((t - end) / 9) : 0, F = gy0 - p.y; flip(ctx, sx + s * q.S[0], sy, s, () => {
        const S = [0, q.S[1]], f0 = 17, L = up ? (X - p.x) * s - q.S[0] : tip, G1 = up ? gy - p.y : F, melt = ease(c1(m / 6)); let P = TH.bez(S, [S[0] + 13, S[1] - 2], [f0 - 4, lerp(S[1] + 12, F - 12, melt)], [f0, lerp(S[1] + 20, F - 4, melt)], 8);
        if (m > 5) { const a = f0 + 6, w = max(1, floor((L - a) / 14)); for (let i = 1; i <= w; i++) { const u = i / w; P.push([lerp(a, L, u), lerp(F, G1, u) - 4 + sin(u * 9 - t * 0.7) * 1.2]); } }
        let a = 0, o2 = 0, r = 6; if (up) { const c = t - up, h = H * out(c1(c / 6)), st2 = c < 8 ? 0 : c1((c - 7) / 2), ex = L + 5 - 26 * st2, ey = G1 - 4 - h + (H - 34) * st2; P = P.concat(TH.bez([L, G1 - 4], [L + 15, G1 - 6], [L + 17 - 6 * st2, ey + 10 + 6 * st2], [ex, ey], 9)); a = c < 4 ? 12 : c < 8 ? 10 : 7; o2 = c > 8 ? 1 : 0; r = 7.5; }
        const E = limb(ctx, P, 4, r, n, { t, to: 1 - wd * 0.96 }); if (!E) return;
        if (!up) { for (let i = 0; i < 4; i++) { const b = -0.5 - i * 0.55; TH.line(ctx, E[0], E[1], E[0] + cos(b) * (9 + 4 * sin(t + i)), E[1] + sin(b) * 9, 3, [INK, MAT[n].c[1], MAT[n].c[2]], { taper: 1 }); } if (m > 5) for (let i = 0; i < 5; i++) { const u = (t * 0.11 + i / 5) % 1; rect(ctx, MAT[n].c[i & 1 ? 1 : 2], E[0] - u * 26, E[1] + 1 - sin(u * PI) * 11, 2, 2); } }
        else if (!wd) { const c = t - up; blit(ctx, claw(n, k, a, o2), E[0], E[1], 1); if (c > 2 && c < 8) { const y = E[1] - 6; for (const b of [-1, 1]) rect(ctx, '#ffffff', E[0] - 12 + b * 2, y, 2, 2); } if (c === 8 || c === 9) TH.arc(ctx, L - 4, G1 - 34, 42, -1.9, -0.2, 12, [INK, MAT[n].c[1], '#ffffff'], -1, 0.9); }
        else if (wd < 0.6) for (let i = 0; i < 6; i++) rect(ctx, MAT[n].c[1 + (i & 1)], E[0] + sin(i * 2 + t) * 9, E[1] + 4 + ((t * 3 + i * 7) % 22), 2, 3);
      });
      if (got && t < got + 4) { const f = t - got, x = sx + X - p.x - s * 30, y = sy + gy - p.y - 24, r = [26, 36, 24, 14][f]; TH.star(ctx, x, y, r * 0.4, r * 1.22, 8, f * 0.4, INK); TH.star(ctx, x, y, r * 0.3, r, 8, f * 0.4, '#ffffff'); }
    }, { on: p, hurts: true, tick(v) {
      const t = v.t, m = t - on, e = foeOf(z), live = e && !e.dead && abs(e.x - p.x) < 250 && (e.x - p.x) * s > -10; if (m < 1) return; if (p.state === 'hurt' && !up) { v.gone = true; q.out = 0; return; } if (m === 1) { gy0 = floorAt(z, p.x + s * 16, p.y); sfx('move'); }
      if (!up && m > 5) { const far = live ? (e.x - p.x) * s + (o.at || 30) : 150; tip = min(far, tip + 15); if (m % 5 === 0) sfx('dash'); if (tip >= far) { up = t; X = SW.clamp(p.x + s * tip, 12, z.pw - 12); gy = floorAt(z, X, live ? e.y : p.y); sfx('tele'); fx.dust(X, gy, 5); } return; }
      if (!up) return; const c = t - up; if (c < 7 && live) { const g = SW.clamp(e.x + s * (o.at || 30), 12, z.pw - 12); X += max(-3.4, min(3.4, g - X)); } if (c === 6) sfx('charge');
      if (c === 8) { sfx('swing'); if (N.hit(min(X - s * 64, X + s * 4), gy - 70, 68, 72, max(1, R(dmg)), { kx: -s * 5, ky: -3, stun: 34, heavy: true, srcX: X + s * 40 })) { got = t; sfx('heavy'); fx.shake(6, 9); if (e) smack(z, e.x, e.y - 22, n, 24); } } if (c === 14) { end = t; sfx('move'); } if (end && t > end + 9) { v.gone = true; if (!o.wait) q.out = 0; }
    } }); void e0; return v0;
  }
  function silver(p, z, dmg) {
    const aw = many(p), n = begin(p, 'silver', 70), q = st(p), e = TH.near(p, z, 250), s = e ? sign(e.x - p.x) || p.face : p.face; p.face = s; q.out = 70;
    z.shots.push(new N.Drive(p, 26, t => { p.vx *= 0.4; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 5 ? ['cast', 0] : t < 21 ? ['cast', 1] : ['cast', 2]; }));
    snake(p, z, dmg, n, { s }); if (aw) snake(p, z, dmg * 0.36, next(p), { s, wait: 15, at: -34, k: 0.8, h: 50 });
  }

  // I: from the feet up he is smoke. It goes through them with the broken mask in it, and at their back it is a man again, with a fist
  const SMOKE = [['#07060b', 2.5], ['#1c1828', 0], ['#3c3450', -2.6], ['#6c6280', -6.4]];
  const cloud = (ctx, B) => { for (const [c, g] of SMOKE) for (const [x, y, r] of B) { const w = r + g; if (w > 0.7) art.disc(ctx, c, x - (g < 0 ? r * 0.18 : 0), y - (g < 0 ? r * 0.3 : 0), w); } };
  function smoke(p, z, dmg) {
    const aw = many(p), n = begin(p, 'smoke', 24), q = st(p), d0 = p.face, e = TH.near(p, z, 210), s = e ? sign(e.x - p.x) || d0 : d0, s0 = TH.snap(p), x0 = p.x, y0 = p.y, hs = new Set(), W = [], hard = aw ? n : 'stone', K = aw ? 1.4 : 1.2; let X = 0, Y = 0, f1 = s, at = 0;
    const place = () => { const l = e && !e.dead; X = l ? e.x + s * 42 : x0 + d0 * 112; X = SW.clamp(X, 18, z.pw - 18); if (l && abs(X - e.x) < 14) X = SW.clamp(e.x - s * 30, 18, z.pw - 18); Y = floorAt(z, X, l ? e.y : y0); if (!l && !p.onGround && Y - y0 > 40) Y = y0 + 40; }; place(); q.smoke = 26; q.out = 48;
    z.shots.push(new N.Drive(p, 42, t => {
      p.vx = 0; p.vy = 0; if (t < 25) { p.iframes = max(p.iframes || 0, 3); q.smoke = 3; } if (t === 1) sfx('tele'); if (t === 7) { sfx('dash'); place(); }
      if (t > 7 && t < 19) { const u = ease((t - 7) / 11); p.x = lerp(x0, X, u); p.y = lerp(y0, Y, u) - sin(u * PI) * 12; p.onGround = false; W.unshift([p.x, p.y - 20 + sin(t * 0.9) * 5]); if (N.hit(p.x - 18, p.y - 46, 36, 46, max(1, R(dmg * 0.26)), { hitSet: hs, kx: 0, ky: -0.5, stun: 40, srcX: x0 })) { sfx('burst'); fx.shake(3, 5); if (e) burst(z, e.x, e.y - 20, { r: 20, n: 8, cols: [INK, '#6c6280', '#e8e8ec'], life: 16, chip: 'line' }); } }
      else if (t >= 19) { p.x = X; p.y = Y; p.onGround = Y >= floorAt(z, X, Y) - 2; if (t < 28) { const c = foeOf(z); f1 = c && !c.dead ? (c.x >= X ? 1 : -1) : s; p.face = f1; } if (W.length) W.pop(); if (W.length) W.pop(); }
      if (t === 20) become(p, hard, 30); p.pose = t < 29 ? ['a4', 0] : t < 36 ? ['a4', 1] : ['a4', 2]; if (t === 24) sfx('level');
      if (t === 29) { sfx('swing'); const w = 60 + 26 * (K - 1), c = foeOf(z); if (N.hit(f1 > 0 ? p.x - 8 : p.x + 8 - w - 26, p.y - 66, w + 26, 70, max(1, R(dmg * 0.74)), { kx: f1 * 4.6, ky: -4.2, stun: 38, heavy: true, srcX: p.x })) { at = t; sfx('explode'); sfx('heavy'); fx.shake(9, 13); G.hitstop = max(G.hitstop, 7); if (c) smack(z, c.x, c.y - 20, hard, 28); } fx.dust(p.x + f1 * 50, p.y, 8); }
    }));
    show(z, x0, y0, 9, (ctx, sx, sy, t) => { const k = c1(t / 8), H = 66 * k; ctx.save(); ctx.beginPath(); ctx.rect(sx - 48, sy - 100, 96, 100 - R(H)); ctx.clip(); TH.stamp(ctx, s0, sx, sy, t & 1 ? null : '#1c1828', {}); ctx.restore(); const B = []; for (let i = 0; i < 9; i++) { const u = h2(i, 5); B.push([sx + (h2(i, 2) - 0.5) * 34 + s * t * 1.6 * u, sy - H * (0.15 + 0.9 * u) - 4, 6 + 6 * h2(i, 8)]); } cloud(ctx, B); }, {});
    show(z, x0, y0, 27, (ctx, sx, sy, t) => {
      if (t < 7 || !W.length) return; const B = W.map(([x, y], i) => [sx + x - x0, sy + y - y0 + sin(i * 1.3 + t * 0.5) * 4, max(2, 16 - i * 1.15)]); for (let i = 0; i < W.length - 1; i += 2) B.push([sx + W[i][0] - x0 - s * 6, sy + W[i][1] - y0 + (i % 4 ? 13 : -13), max(1, 8 - i * 0.6)]); cloud(ctx, B);
      const h = B[0]; for (let i = 0; i < 7; i++) { const y = h[1] - 20 + i * 7 + h2(i, t) * 4, l = 30 + h2(i, 3) * 44; rect(ctx, i & 1 ? '#6c6280' : '#9a90b0', s > 0 ? h[0] - 20 - l : h[0] + 20, y, l, 1); } if (t < 21) { const g = 3 + sin(t * 0.7) * 2; blit(ctx, mask(0, 0.8), h[0] + s * 4 - g, h[1] - 2, 1); blit(ctx, mask(1, 0.8), h[0] + s * 4 + g, h[1] - 1 + (t & 1), 1); }
    }, {});
    show(z, p.x, p.y, 43, (ctx, sx, sy, t) => {
      if (t < 19) return; const k = c1((t - 18) / 6), sn = TH.snap(p); if (t < 26) { if (sn) TH.stamp(ctx, sn, sx, sy, t < 24 ? '#2a2438' : null, { k: k, d: f1, edge: '#9a90b0' }); const B = []; for (let i = 0; i < 7; i++) B.push([sx + (h2(i, t >> 1) - 0.5) * 30, sy - 62 * k - 3 + (h2(i, 3) - 0.5) * 10, 9 * (1.15 - k) * (0.6 + h2(i, 6))]); cloud(ctx, B); }
      flip(ctx, sx + f1 * q.S[0], sy + q.S[1], f1, () => {   // the fist: smoke, then stone, then down
        const A = t < 28 ? lerp(-1.1, -2.2, ease((t - 19) / 7)) : t === 28 ? -1.0 : 0.42, l = (t < 35 ? 1 : 1 - inn((t - 35) / 8)) * (t < 28 ? lerp(16, 50, c1((t - 19) / 5)) : t === 28 ? 46 : 34), x = cos(A) * l, y = sin(A) * l, h = c1((t - 21) / 5), kk = q5(t < 35 ? lerp(0.5, K, k) : lerp(K, 0.4, (t - 35) / 8)), P = [[0, 0], [x * 0.5 - sin(A) * -7, y * 0.5 - 6], [x, y]];
        if (t === 28 || t === 29) TH.arc(ctx, 0, 0, 74, -1.9, t === 28 ? -0.7 : 0.5, 30, [INK, MAT[hard].c[1], '#ffffff'], 1, 1); turned(ctx, P, 4.4, 11 * kk, hard, h < 1 ? 'smoke' : null, h); blit(ctx, fist(h > 0.8 ? hard : 'smoke', kk, dir16(A)), x + cos(A) * 8 * kk, y + sin(A) * 8 * kk, 1);
        if (t < 27 && t > 20) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.3, r = 44 - (t - 20) * 6; TH.line(ctx, x + cos(a) * r, y + sin(a) * r, x + cos(a) * (r + 8), y + sin(a) * (r + 8), 1, '#ffffff'); }
        if (at && t >= 29 && t < 34) { const f = t - 29, r = [34, 46, 34, 22, 12][f]; TH.star(ctx, x + 30 * kk, y + 8, r * 0.4, r * 1.22, 9, f * 0.3, INK); TH.star(ctx, x + 30 * kk, y + 8, r * 0.32, r, 9, f * 0.3, '#ffffff'); }
      }); if (t > 29) { TH.cracks(ctx, sx + f1 * 52, sy + 1, 50, c1((t - 28) / 4), INK, '#6a6478'); pebbles(ctx, sx + f1 * 56, sy - 2, 'stone', t - 28, { n: 9, v: 3.2 }); }
    }, { on: p, hz: { x: X, half: 70, at: 29 }, tick(v) { if (v.t > 20 && v.t < 30 && p.state === 'hurt') { v.gone = true; q.out = 0; q.smoke = 0; } } });
  }

  // S+I: he goes up, he is lead, he comes down. What he leaves is a hole, and whoever steps into it falls
  function hole(p, z, X, gy, dmg) {
    let used = 0; const v = loose(show(z, X, gy, 230, (ctx, sx, sy, t) => { const k = t < 3 ? t / 3 : 1, c = used ? c1((t - used - 26) / 20) : c1((t - 206) / 24); if (c >= 1) return; ctx.save(); if (k < 1 || c > 0) { ctx.beginPath(); ctx.rect(sx - 70 * k * (1 - c * 0.6), sy - 40, 140 * k * (1 - c * 0.6), 80); ctx.clip(); } blit(ctx, pit(1), sx, sy + c * 9, 1); ctx.restore(); if (t < 90) for (let i = 0; i < 4; i++) { const u = (t * 0.02 + i / 4) % 1; art.disc(ctx, '#3a3e52', sx - 24 + i * 16 + sin(u * 6 + i) * 4, sy - u * 24, (1 - u) * 4 * (1 - t / 90)); } if (used && t < used + 14) { TH.oval(ctx, sx, sy + 2, 20 + (t - used) * 3, 6 + (t - used), '#ffffff', 2, { sk: 2 }); } }, { tick(v2) {
      const f = TH.foe(p), e = foeOf(z); if (used) { if (v2.t > used + 46) v2.gone = true; return; } if (v2.t < 14 || !f || !e || e.dead || f.heldBy || !f.p.onGround || f.p.state === 'dash' || abs(f.p.x - X) > 25 || abs(f.p.y - gy) > 5) return;
      if (N.hurt(e, max(4, R(dmg * 0.12)), { kx: 0, ky: -2.2, stun: 34, down: true, srcX: X })) { used = v2.t; sfx('heavy'); sfx('block'); fx.shake(4, 7); fx.dust(X, gy, 9); }
    } })); v.thHole = true; return v;
  }
  function lead(p, z, dmg) {
    const aw = many(p), n = begin(p, 'lead', 60), q = st(p), d = p.face, e = TH.near(p, z, 190), x0 = p.x, y0 = p.y, H = 112, T1 = 6, T2 = 18, T3 = 23, K = aw ? 0.8 : 0.66; let X = e ? e.x : x0 + d * 56, gy = 0, land = 0, vy = 7, yt = 0; X = SW.clamp(SW.clamp(X, x0 - 165, x0 + 165), 22, z.pw - 22); gy = floorAt(z, X, y0);
    z.shots.push(new N.Drive(p, 80, t => {
      p.vx = 0; p.vy = 0; const c = foeOf(z); if (t <= T1) { p.pose = ['cast', 1]; if (t === 2) sfx('charge'); return; } if (t === T1 + 1) { sfx('dash'); fx.dust(p.x, p.y, 8); }
      if (t < T3) { if (c && !c.dead && e && t < T2 + 2) { X += max(-5, min(5, SW.clamp(c.x, 22, z.pw - 22) - X)); gy = floorAt(z, X, max(y0 - 60, c.y)); } const u = c1((t - T1) / (T2 - T1)); p.x = lerp(x0, X, ease(u)); p.y = max(34, y0 - H * out(u)); yt = p.y; p.onGround = false; p.pose = t < 11 ? ['jump', 0] : ['special', 0]; if (t === T2 - 6) { TH.coat(p, 9, MAT[n].m.ramp, { grow: 6, edge: '#ffffff' }); sfx('level'); } if (t >= T2) p.thHide = 3; if (t === T2) { sfx('block'); fx.shake(2, 4); } return; }
      if (!land) { p.thHide = 3; vy = min(24, vy + 4); p.x = X; p.y = min(gy, p.y + vy); p.onGround = false; if (p.y < gy) return; land = t; p.y = gy; p.onGround = true;
        sfx('explode'); sfx('heavy'); sfx('burst'); fx.shake(15, 22); fx.flash('#ffffff', 2); G.hitstop = max(G.hitstop, 5); const w = aw ? 62 : 54, s = c ? sign(c.x - X) || d : d; if (N.hit(X - w, gy - 62, w * 2, 66, max(1, R(dmg)), { kx: s * 2.6, ky: -6.6, launch: true, stun: 48, heavy: true, srcX: X }) && c) { smack(z, c.x, c.y - 20, n, 30); G.hitstop = max(G.hitstop, 10); }
        crash(z, X, gy, n); hole(p, z, X, gy, dmg); return; }
      p.x = X; p.y = gy; p.onGround = true; if (t < land + 12) p.thHide = 3; else if (t === land + 12) { TH.coat(p, 16, MAT[n].m.ramp, {}); sfx('burst'); burst(z, X, gy - 30, { r: 26, n: 16, cols: [INK, MAT[n].c[1], MAT[n].c[2]], life: 18, chip: 'bit' }); } p.pose = ['cast', t < land + 17 ? 1 : 2]; if (t > land + 20) return false;
    }));
    show(z, p.x, p.y, 70, (ctx, sx, sy, t, v) => {
      const Y = sy + gy - v.y, x = sx + X - v.x; if (!land && t > T1 + 3) { const u = c1((t - T1 - 3) / 12), r = lerp(20, aw ? 60 : 50, u); TH.oval(ctx, x, Y + 1, r, r * 0.16, INK, 4); TH.oval(ctx, x, Y + 1, r, r * 0.16, t & 2 ? '#ffffff' : MAT[n].c[1], 2, { sk: 3 }); }
      if (t < T2 || (land && t >= land + 12)) return; const S = statue(n, K); if (!land && t >= T3) { for (let i = 0; i < 9; i++) { const xx = sx + (i - 4) * 10 + (h2(i, 3) - 0.5) * 8, l = 40 + h2(i, t) * 60; rect(ctx, i & 1 ? '#ffffff' : MAT[n].c[2], xx, sy - 100 * K - l, i % 3 ? 1 : 2, l); } blit(ctx, S, sx, sy - 34, 1, 0.3); }
      const j = !land && t > T2 + 1 && t < T3 ? (t & 1 ? 1 : -1) : 0; blit(ctx, S, sx + j, sy + (land ? 9 : 0), d, 1); if (t < T2 + 2 || (land && t < land + 2)) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); TH.star(ctx, sx + d * 8, sy - 52 * K, 12, 46, 8, t, '#ffffff'); }
      if (t < T3) for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.2, r = 62 - (t - T2) * 9; TH.line(ctx, sx + cos(a) * r, sy - 40 + sin(a) * r, sx + cos(a) * (r + 10), sy - 40 + sin(a) * (r + 10), 1, '#ffffff'); }
    }, { on: p, hz: { x: X, half: aw ? 62 : 54, at: 30 }, tick(v) { if ((p.state === 'hurt' && !land) || (land && v.t > land + 14)) { v.gone = true; if (p.state === 'hurt') p.thHide = 0; } } }); q.out = 60;
  }
  // the floor where he lands: it stands up on both sides, in slabs
  function crash(z, X, gy, n) {
    show(z, X, gy, 30, (ctx, sx, sy, t) => {
      if (t < 3) { TH.star(ctx, sx, sy - 14, 34, 96, 11, 0.2, INK); TH.star(ctx, sx, sy - 14, 26, 80, 11, 0.2, '#ffffff'); }
      TH.cracks(ctx, sx, sy + 1, 104, c1(t / 5), INK, '#a89c92'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = t - 1 - i * 1.6; if (a < 0) continue; const h = a < 4 ? out(a / 4) : 1 - inn(c1((a - 9 - i) / 11)); if (h <= 0.04) continue; const x = sx + s * (34 + i * 17); ctx.save(); ctx.translate(R(x), R(sy + 3)); ctx.rotate(s * (0.24 + i * 0.09)); ctx.scale(s, 1); ctx.beginPath(); ctx.rect(-20, -60, 40, 62); ctx.clip(); blit(ctx, slab(i % 3), 0, R((1 - h) * 50), 1, 1, 1 - i * 0.13, 1 - i * 0.13); ctx.restore(); }
      const r = 30 + t * 6; if (t < 13) { TH.oval(ctx, sx, sy + 1, r, r * 0.17, '#ffffff', t < 6 ? 3 : 2, { sk: t > 5 ? 4 : 0 }); TH.oval(ctx, sx, sy + 1, r * 0.7, r * 0.12, MAT[n].c[1], 2, { sk: 2 }); } pebbles(ctx, sx, sy - 4, 'stone', t, { n: 16, v: 4.6, sd: 6, s: 1.5 }); if (t > 2) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = t / 30, q = (9 - i) * (1 - u) * 1.3; if (q > 0.8) { art.disc(ctx, '#2c2828', sx + s * (30 + i * 9 + t * 3.4), sy - 4 - i * 3 * u, q + 1); art.disc(ctx, '#625854', sx + s * (30 + i * 9 + t * 3.4) - 1, sy - 5 - i * 3 * u, q * 0.7); } }
    });
  }

  // W+O: two arms of granite with a millstone at the end of each. They close, and then they turn
  const MK = 0.92, wheel = (n, i, o) => mill(n, MK, i, o);
  function arms(ctx, S, x, lo, hi, n, f) {   // lo: where the lower stone is, hi: the upper one, both as heights of their middle; only: 0 lower, 1 upper
    if (lo !== null) { limb(ctx, TH.bez([S[0], S[1] + 4], [S[0] + 4, S[1] + 20], [x - 74, lo + 8], [x - 40, lo + 3], 8), 4.6, 9, n); } if (hi !== null) { limb(ctx, TH.bez([S[0], S[1] - 2], [S[0] - 2, S[1] - 42], [x - 14, hi - 66], [x, hi - 14], 10), 4.6, 9.5, n); } void f;
  }
  function millstone(p, z, dmg) {
    const n = begin(p, 'stone', 80), q = st(p), d = p.face, L = 64, hs = new Set(); q.wo = { n, dmg }; q.out = 36; let clap = 0;
    z.shots.push(new N.Drive(p, 34, t => { p.vx *= 0.5; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 9 ? ['charge', 0] : t < 24 ? ['charge', 1] : ['cast', 2]; }));
    show(z, p.x, p.y, 35, (ctx, sx, sy, t) => {
      const o1 = out(c1(t / 9)), b = c1((t - 24) / 10), w = o1 * (1 - inn(b)); if (w < 0.08) return; flip(ctx, sx, sy, d, () => { const x = lerp(12, L, w), sh = t < 10 ? 0 : t < 13 ? [0.3, 0.75, 1][t - 10] : 1, lo = -20, hi = lerp(-112, -50, sh) * w - 20 * (1 - w) + (t > 13 ? (t & 1) : 0), S = [q.S[0], q.S[1]], i = (t >> 1) & 3;
        arms(ctx, S, x, lo, null, n); if (w > 0.4) blit(ctx, wheel(n, i), x, lo, 1); arms(ctx, S, x, null, hi, n); if (w > 0.4) blit(ctx, wheel(n, 3 - i, 1), x, hi, 1);
        if (t > 9 && t < 13) for (let j = 0; j < 9; j++) rect(ctx, j & 1 ? '#ffffff' : MAT[n].c[2], x - 44 + j * 11, hi - 74 - h2(j, t) * 20, j % 3 ? 1 : 2, 40); if (t > 12 && t < 18) { const f = t - 13; for (const s of [-1, 1]) for (let j = 0; j < 5; j++) TH.line(ctx, x + s * (44 + f * 6), -35 + (j - 2) * 4, x + s * (58 + f * 9 + j * 3), -35 + (j - 2) * 9, 1, '#ffffff'); }
      });
    }, { on: p, hz: { x: p.x + d * L, half: 52, at: 12 }, tick(v) { const t = v.t; if (p.state === 'hurt') { v.gone = true; q.out = 0; return; } if (t === 1) sfx('charge'); if (t === 9) sfx('swing'); if (t > 10 && t < 15) N.hit(d > 0 ? p.x + 4 : p.x - 4 - 112, p.y - 66, 112, 68, max(1, R(dmg)), { hitSet: hs, kx: 0, ky: -0.4, stun: 42, heavy: true, srcX: p.x }); if (t === 13 && !clap) { clap = 1; sfx('heavy'); sfx('block'); fx.shake(6, 9); } } });
  }
  const THROW = { look: 'muMill', len: 50, path: [[4, 64, 10], [8, 64, 19], [40, 64, 19], [45, 64, 22], [50, 76, 26]], tick: [12, 19, 26, 33], go: [5, 6], slam: 3, dmg: 52, pose: t => (t < 41 ? ['charge', (t >> 2) & 1] : ['a4', t < 46 ? 0 : 1]) };
  const rise = t => (t < 7 ? lerp(-22, 0, ease(t / 7)) : t < 38 ? 0 : t < 44 ? -34 * out((t - 38) / 5) : t < 47 ? 0 : -10 * (t - 46));
  const GRAB = {
    body(q) { const s = c1(q.t / 7), c = cos(max(0, q.t - 7) * 0.5); return { rot: q.f * (c >= 0 ? 1 : -1) * R(s * 6) * 0.2618, sy: s < 1 ? 1 : max(0.3, abs(c)), sx: q.sq > 0.4 ? 0.8 : 1, dy: q.sq > 0.4 ? 2 : 0 }; },
    back(ctx, q) { const p = q.h.a.p, m = st(p), n = m.wo ? m.wo.n : 'stone', f = q.f; m.out = 3; flip(ctx, q.PX, q.FY, f, () => { const x = (q.X - q.PX) * f, S = [m.S[0], m.S[1] + q.PY - q.FY], i = (q.t >> 1) & 3; arms(ctx, S, min(x, 66), -20, null, n); blit(ctx, wheel(n, i), min(x, 66), -20, 1); }); },
    front(ctx, q) {
      const p = q.h.a.p, m = st(p), n = m.wo ? m.wo.n : 'stone', f = q.f, t = q.t, turn = t > 8 && t < 39; flip(ctx, q.PX, q.FY, f, () => {
        const x = min((q.X - q.PX) * f, 66), S = [m.S[0], m.S[1] + q.PY - q.FY], hi = -61 + 5 * q.sq + rise(t) + (turn ? (t & 1) : 0), i = (t >> 1) & 3, c = MAT[n].c; arms(ctx, S, x, null, hi, n); blit(ctx, wheel(n, 3 - i, 1), x, hi, 1);
        if (turn) { for (let j = 0; j < 14; j++) { const u = (t * 0.09 + h2(j, 2)) % 1, s = j & 1 ? 1 : -1; rect(ctx, j % 3 ? c[1] : c[2], x + s * (44 + u * 20), -36 + u * u * 36 + (h2(j, 5) - 0.5) * 6, j % 4 ? 1 : 2, 2); } for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const u = (t * 0.07 + j / 3) % 1; art.disc(ctx, '#3a342c', x + s * (46 + u * 24), -34 - u * 10 + j * 3, 5 * (1 - u) + 1); art.disc(ctx, c[1], x + s * (45 + u * 24), -35 - u * 10 + j * 3, 4 * (1 - u)); } }
        if (q.sq > 0) { const r = q.sq; for (let j = 0; j < 14; j++) { const a = (j / 14) * PI * 2, sq = 0.4; TH.line(ctx, x + cos(a) * 48, -35 + sin(a) * 48 * sq * 0.4, x + cos(a) * (58 + (1 - r) * 34 + (j % 3) * 8), -35 + sin(a) * (58 + (1 - r) * 34) * sq, j & 1 ? 1 : 2, j % 3 ? '#fff0b0' : '#ffffff'); } if (r > 0.7) { rect(ctx, '#ffffff', x - 52, -38, 104, 4); rect(ctx, INK, x - 56, -33, 112, 1); } }
        if (t >= 44 && t < 50) { TH.star(ctx, x, -32, 22, 78 - (t - 44) * 8, 10, t, INK); TH.star(ctx, x, -32, 16, 64 - (t - 44) * 8, 10, t, '#ffffff'); }
      });
    },
    catch(q) { sfx('heavy'); sfx('block'); fx.shake(6, 8); if (many(q.h.a.p)) q.h.k *= 1.38; }, tick() { sfx('heavy'); sfx('block'); fx.shake(7, 8); },
    out(q) { const p = q.h.a.p, m = st(p), z = G.zone, n = m.wo ? m.wo.n : 'stone', f = TH.foe(p); sfx('explode'); sfx('heavy'); fx.shake(12, 16); m.out = 0; if (many(p) && f && z) { const V1 = V.f && V.f[0] && V.f[0].p === p ? V.f[0] : V.f && V.f[1]; if (V1 && V1.ents && V1.ents[0]) m.after = { n, dmg: m.wo ? m.wo.dmg : 40 }; } }
  };

  // the last blow of the chain: the great arm comes over the top, and its fist is as large as he is
  const fin = (p, z, dm) => {
    const q = st(p), D = p.face, n = q.lo, X = SW.clamp(p.x + D * 38, 12, z.pw - 12); q.out = max(q.out, 16); const hit = N.hit(D > 0 ? p.x : p.x - 66, p.y - 62, 66, 64, max(1, R(dm * 0.7)), { kx: D * 5, ky: -4, stun: 32, heavy: true, srcX: p.x }); sfx('heavy'); sfx('explode'); fx.shake(9, 11); fx.dust(X, p.y, 8); if (hit) { const e = foeOf(z); G.hitstop = max(G.hitstop, 6); if (e) smack(z, e.x, e.y - 20, n, 26); }
    show(z, p.x, p.y, 20, (ctx, sx, sy, t) => { flip(ctx, sx + D * q.S[0], sy, D, () => { const u = t < 8 ? 1 : 1 - inn((t - 8) / 12), y0 = q.S[1], x = 38 * (0.4 + 0.6 * u), y = lerp(y0 + 8, -40, u), k = q5(lerp(0.4, 1, u)); if (t < 4) TH.arc(ctx, 6, y0, 62, -2.2, 0.7, 26 - t * 5, [INK, MAT[n].c[1], '#ffffff'], 1, 1); limb(ctx, TH.bez([0, y0], [8, y0 - 24 * u], [x - 6, y0 - 34 * u], [x, y], 7), 4.4, 10 * k, n); blit(ctx, fist(n, k, 4), x, y + 3, 1); if (t < 5) { const r = [30, 40, 26, 14][t - 1]; TH.star(ctx, x, -2, r * 0.36, r, 9, t * 0.4, '#ffffff'); } TH.cracks(ctx, x, 1, 40, c1(t / 3), INK, '#6a6478'); pebbles(ctx, x, -2, n === 'stone' || n === 'iron' ? 'stone' : n, t, { n: 9, v: 3 }); }); }, { on: p });
  };

  const kindNow = p => { const f = TH.foe(p), s = f && f.sk; return f && f.p && s && s.kind && !/^(attack|airatk)$/.test(f.p.state) ? s : null; };
  const LEARN = 360;
  const trait = {
    tick(p, g, z) {
      const q = st(p), on = p.modeT > 0; q.clock++; if (on && !p.thCoat && !(p.thHide > 0)) TH.coat(p, 30, MAT.iron.m.ramp, { grow: q.iron ? 0 : 16, edge: '#ffb070' }); else if (on && q.iron && p.thCoat && p.thCoat.ramp === MAT.iron.m.ramp) p.thCoat.n = max(p.thCoat.n, 4);
      if (on && !q.iron) { q.iron = true; if (q.keep === 0) { q.old = [q.up, q.lo]; q.up = q.lo = q.mat = 'iron'; q.chg = 0; } } if (!on && q.iron) { q.iron = false; if (p.thCoat && p.thCoat.ramp === MAT.iron.m.ramp) p.thCoat = null; burst(z, p.x, p.y - 22, { r: 24, n: 16, cols: [INK, '#8a4a2c', '#ecdeda'], life: 22, chip: 'bit' }); sfx('burst'); if (q.keep === 0) { q.old = [q.up, q.lo]; [q.up, q.lo] = rest(p); q.mat = q.lo; q.chg = 0; } }
      const a = /^(attack|airatk)$/.test(p.state) ? p.atk : null; if (a !== q.blow) { q.blow = a; if (a && many(p)) { q.now = (q.now || 0) + 1; become(p, next(p), 26); q.chg = max(q.chg, 0.5); } }
      if (q.after && z) { const w = q.after, e = z.ents && z.ents[0]; q.after = null; if (e) later(z, 4, () => second(p, z, e, w.n, w.dmg)); }
    },
    hit(p, atk, e, b, g) { const q = st(p), z = g && g.zone; if (!many(p) || p.state === 'ult' || !z || q.sec === q.now || (e && TH.fOf && N.fighterOf(e) && N.fighterOf(e).heldBy)) return; q.sec = q.now; const n = q.mat, d = atk.dmg; later(z, 1, () => second(p, z, e, n, d)); },
    hurt(p, atk) { const q = st(p), s = atk.energy ? kindNow(p) : null; let m = 1; if (s) { if (s.t0 !== q.t0) { q.t0 = s.t0; q.same = (q.learn[s.kind] || 0) > q.clock; q.said = false; } if (q.same) m *= 0.75; } if (p.modeT > 0) m *= 0.8; return m < 1 && atk.dmg > 0 ? Object.assign({}, atk, { dmg: max(1, R(atk.dmg * m)) }) : null; },
    after(p, atk, r) { const q = st(p), s = atk.energy ? kindNow(p) : null; if (r !== 'hit') return; if (p.modeT > 0) q.clang = 9; if (!s) return; q.fk = s.kind; q.learn[s.kind] = q.clock + LEARN; q.flare = q.same ? 30 : 14; if (q.same && !q.said) { q.said = true; fx.text(p.x, p.y - 62, 'LEARNED', tint(s.kind)); } }
  };

  // ================= EVERYTHING =================
  const LEN = 204, FIN = 152, LEAD = 30, PUNCH = 58, WAVE = 70, FOOT = 84, HEART = 98, BREATH = 112, MASK = 126, FACE = 131, LAST = 142, BEATS = [64, 78, 92, 106, 120], ALL = ['steel', 'stone', 'wood', 'coal', 'gold', 'molten'];
  function everything(p, z, foes, dmg) { if (p.st === 3) sfx('charge'); if (BEATS.includes(p.st)) foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); }
  const picture = AP => {
    const W = SW.W, H = SW.H, FL = 121, w2 = 240, h2x = 136, ON = [[30, 35], [36, 40], [40, 45], [43, 48], [34, 38], [47, 51], [51, 54]];
    const near2 = (ctx, fn) => { ctx.save(); ctx.scale(2, 2); ctx.imageSmoothingEnabled = false; try { fn(); } finally { ctx.restore(); } };   // everything here is shown at twice its size, as if the lens stood close
    const him = (ctx, T, x, y, o) => { const q = T && TH.snap(T); if (q) TH.stamp(ctx, q, x, y, null, Object.assign({ d: -1, edge: '#fff4c0' }, o)); };
    const back = (ctx, dx) => { rect(ctx, '#0c0508', 0, 0, w2, h2x); TH.put(ctx, gSet(), 120 + (dx || 0), 68, 1); }, star = (ctx, x, y, r, s, c) => { if (r < 6) return; TH.star(ctx, x, y, r * 0.36, r * 1.16, 10, s, '#0a0508'); TH.star(ctx, x, y, r * 0.28, r, 10, s, c || '#ffffff'); };
    const at = (ctx, x0, m, y, s, h, o) => { ctx.save(); ctx.translate(m ? x0 + 120 : x0 - 120, 0); if (m) ctx.scale(-1, 1); giant(ctx, y, s, h, o); ctx.restore(); };
    function rays(ctx, cx, cy, n, a0, c, c2) { rect(ctx, c, 0, 0, w2, h2x); const q = n / (PI * 2); for (let y = 0; y < h2x; y += 2) { let x0 = -1; for (let x = 0; x <= w2; x += 2) { const on = x < w2 && ((Math.atan2(y - cy, x - cx) + 9 + a0) * q) % 1 < 0.5; if (on && x0 < 0) x0 = x; else if (!on && x0 >= 0) { rect(ctx, c2, x0, y, x - x0, 2); x0 = -1; } } } }
    const stones = (ctx, x, y, m, n, k, seed, wide) => { for (let i = 0; i < n; i++) { const a = -PI * (0.1 + 0.8 * h2(i, seed)), v = 3 + h2(i, seed + 4) * 5, X = x + (h2(i, seed + 7) - 0.5) * (wide || 0) + cos(a) * v * m * 1.5, Y = y + sin(a) * v * m + 0.42 * m * m; if (Y < FL + 6) blit(ctx, gBit(k[i % k.length], i % 3), X, Y, i & 1 ? 1 : -1, 1, 0.5 + h2(i, 8) * 0.5, 0.5 + h2(i, 8) * 0.5); } };
    const ink = (ctx, neg) => { const c = ctx.canvas; ctx.save(); ctx.imageSmoothingEnabled = false; const full = (op, col) => { ctx.globalCompositeOperation = op; rect(ctx, col, 0, 0, W, H); }; full('saturation', '#000000'); full('color-dodge', '#3c3c3c'); ctx.globalCompositeOperation = 'overlay'; for (let i = 0; i < 4; i++) ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, W, H); if (neg) full('difference', '#ffffff'); ctx.restore(); };
    const flames = (ctx, x, y, w, h, s) => { for (const [k, c] of [[1, '#8a1c06'], [0.86, '#d8480c'], [0.7, '#ff7a1a'], [0.48, '#ffd060'], [0.28, '#fff2c0']]) for (let i = -w * k; i < w * k; i += 2) { const u = i / (w * k), l = h * k * (1 - u * u) * (0.62 + 0.38 * abs(sin(i * 0.19 + s * 0.8)) + 0.2 * sin(i * 0.5 - s * 1.3)); if (l > 1) rect(ctx, c, x + i, y - l, 2, l); } };
    const crown = (ctx, x, y, r, m) => {   // water that has been struck: a wide ragged crown of thin jets that lean out, bend over and break into drops
      const J = []; for (let i = 0; i < 19; i++) { const u = i / 18 * 2 - 1 + (h2(i, 3) - 0.5) * 0.09, l = r * (0.52 + 0.5 * h2(i, 5)) * (i & 1 ? 1 : 0.58) * (abs(u) < 0.24 ? 0.6 : 1); J.push([v => [x + u * 34 + u * l * 1.15 * v, y - l * 1.16 * v * (1.5 - 0.62 * v) + (0.4 + abs(u)) * l * 0.3 * v * v * (1 + m * 0.34)], i & 1 ? 1 : 0.8]); }
      for (const [w, c] of [[13, '#0a3060'], [9, '#2e84cc'], [5.4, '#62aeea'], [2.8, '#ffffff']]) for (const [f, k] of J) for (let v = 0; v < 1; v += 0.022) { const q = w * k * (1 - v * 0.93), [X, Y] = f(v); if (q >= 0.8) rect(ctx, c, X - q / 2, Y - q / 2, max(1, q), max(1, q)); }
      J.forEach(([f], i) => { for (const [v, z] of [[1.08, 2], [1.24, 1.6], [1.44, 1]]) { const [X, Y] = f(v), Q = Y + h2(i, 9) * 8; art.disc(ctx, '#0a3060', X, Q, z + 1); art.disc(ctx, '#62aeea', X, Q, z); rect(ctx, '#ffffff', X - 1, Q - z + 1, 1, 1); } });
    };
    // 1: it comes from all sides and puts itself together
    function build2(ctx, s, T) {
      const y = s < 54 ? 72 : 72 - ease(c1((s - 54) / 4)) * 8, hs = ON.map(([a, b]) => (s - a) / (b - a)), j = [35, 40, 45, 51, 54].some(v => s === v || s === v + 1) ? (s & 1 ? 2 : -2) : 0; back(ctx); ctx.save(); ctx.translate(0, j); if (s >= 40 && s < 43) star(ctx, 120, y + 16, 128 - (s - 40) * 22, s); if (s >= 54 && s < 57) star(ctx, 120, y - 34, 98 - (s - 54) * 16, s); at(ctx, 120, false, y, s, hs);
      for (let i = 0; i < 46; i++) { const u = (s - LEAD + 6 - h2(i, 3) * 21) / 9; if (u < 0 || u > 1) continue; const a = h2(i, 5) * PI * 2, r = 185 * (1 - u * u), X = 120 + cos(a) * r, Y = 74 + sin(a) * r * 0.75; TH.line(ctx, X, Y, X + cos(a) * 26, Y + sin(a) * 20, 3, MAT[ALL[i % 6]].c[1], { taper: 1 }); blit(ctx, gBit(ALL[i % 6], i % 3), X, Y, i & 1 ? 1 : -1, 1, 1.25 - u * 0.4, 1.25 - u * 0.4); }
      ctx.restore(); if (s === 45) star(ctx, 44, y + 30, 34, s); if (s >= 55) for (let i = 0; i < 3; i++) TH.oval(ctx, 120, y - 30, 40 + (s - 55) * 22 + i * 13, 26 + (s - 55) * 15 + i * 9, i ? '#ff8a1c' : '#fff4c0', 2); him(ctx, T, 152, FL + 11, { sx: 0.6, sy: 0.6 });
    }
    // 2: an arm of steel
    function steelAct(ctx, s, T) {
      const n = s - PUNCH, y = 62, E = n < 5 ? 0 : n === 5 ? 0.5 : 1, m = n - 6, P = E ? [[54, y + 18], [lerp(44, 22, E), y + 22], [lerp(24, 0, E), y + 28], [lerp(26, -24, E), y + 36], 15, 17, 1.6, 8] : [[54, y + 18], [26, y + 40], [22, y + 26], [40 + min(n, 3) * 2, y + 12], 15, 16, 1.6, 8]; back(ctx, -n);
      if (n >= 5) TH.rush(ctx, 0, y + 34, 1, s, 20, '#fff4c0', { len: 110, h: 96, far: 240 }); if (m >= 0 && n < 9) for (const [o, c] of [[-23, '#dce8fc'], [-14, '#ffffff'], [18, '#ffffff'], [25, '#6e80a8']]) TH.line(ctx, 40, y + 36 + o, 214, y + 36 + o * 0.8, 3, c, { taper: 1 });
      if (m < 0) him(ctx, T, 210, FL, {}); else him(ctx, T, 216 + m * 8, y + 62 - m * 5, { rot: 0.5 + m * 0.5 }); at(ctx, 14, true, y, s, undefined, { sarm: P }); if (n >= 5 && n < 8) TH.rush(ctx, 20, y + 34, 1, s + 7, 9, '#ffffff', { len: 130, h: 58, far: 220 }); if (m >= 0 && m < 5) for (let i = 0; i < 2; i++) TH.arc(ctx, 196 - i * 16 + m * 5, y + 34, 48 + m * 9 - i * 6, -PI * 0.42, PI * 0.42, 7 - m, ['#6e80a8', '#dce8fc', '#ffffff'], 1, 1); if (m >= 0 && m < 4) star(ctx, 224, y + 34, 58 - m * 11, s); if (m >= 0) stones(ctx, 214, y + 40, m, 14, ['steel', 'stone'], 11);
    }
    // 3: an arm of water. It comes down like the sea on a wall
    function waterAct(ctx, s, T) {
      const n = s - WAVE, y = 60, E = c1((n - 4) / 4), m = n - 8, up = 1 - E, a = [13, 13, 13, 13, 14, 15, 0, 1, 3][min(8, n)], X = lerp(236, 238, E), Y = lerp(y + 14, y + 8, E) - 14 * sin(E * PI); back(ctx, n);
      if (m < 0) him(ctx, T, 54, FL, { d: 1 }); at(ctx, 196, true, y, s, undefined, { warm: [[186, y + 18], [214, y + lerp(40, 6, E)], [lerp(236, 226, E), y + lerp(40, -14, E)], [X, Y], 16, 16, 1.5, a] });
      if (n >= 5 && n < 10) TH.arc(ctx, 96, 66, 66, -PI * 0.62, -PI * (0.62 + 0.5 * E), n < 8 ? 16 : 7, ['#0a3060', '#2e84cc', '#b4d8fa', '#ffffff'], 1, 1);
      if (m >= 0) {   // and then it runs out over the floor
        for (let x = 0; x < w2; x += 3) { const q = abs(x - 54), r = 12 + m * 30, g = q < r ? 13 + 34 * Math.exp(-(((q - r) / 17) ** 2)) + 3 * sin(x * 0.17 + s * 1.3) - m : (47 - m) * Math.sqrt(max(0, 1 - ((q - r) / 17) ** 2)); if (g <= 1) continue; const t = FL + 14 - g; rect(ctx, '#ffffff', x, t - 2, 3, 3); rect(ctx, '#b4d8fa', x, t + 1, 3, 4); rect(ctx, '#2e84cc', x, t + 5, 3, 9); rect(ctx, '#0a3060', x, t + 14, 3, 30); }
        if (m > 0) for (const d of [-1, 1]) for (let i = 1; i >= 0; i--) { const r = 14 + m * 30 - i * 34, h = 52 - i * 14; if (r < 24) continue; limb(ctx, TH.bez([54 + d * (r - 38), FL + 14], [54 + d * (r - 20), FL + 6 - h * 1.2], [54 + d * (r + 16), FL + 2 - h * 1.25], [54 + d * (r + 24), FL + 4 - h * 0.34], 11), 15 - i * 3, 3.4, 'water'); }   // its crest falls over
        for (const d of [-1, 1]) for (let j = 0; j < 12; j++) { const r = 14 + m * 30, X = 54 + d * (r + 2 + h2(j, s & 3) * 30), Y = FL + 13 - h2(j, 7) * 8; art.disc(ctx, '#0a3060', X, Y, 4.4); art.disc(ctx, '#62aeea', X, Y, 3.4); art.disc(ctx, '#ffffff', X, Y - 1, 2.2); }
        if (m < 6) crown(ctx, 54, FL + 8, 58 + min(3, m) * 15, m); him(ctx, T, 54 - m * 5, FL - 8 - 18 * sin(min(1, m / 5) * PI * 0.6), { d: 1, rot: -0.6 - m * 0.45 }); 
      }
    }
    // 4: a foot of oak, and it takes root
    function footAct(ctx, s, T) {
      const G = 104, n = s - FOOT, m = n - 8, sole = G + 14, y = m >= 0 ? sole : n < 5 ? 24 - n * 2 : lerp(16, sole, ((n - 4) / 4) ** 2), sh = c1(n / 8), j = m >= 0 && m < 4 ? (s & 1 ? 2 : -2) : 0; rect(ctx, '#0a0508', 0, 0, w2, h2x); TH.put(ctx, gSet(), 120, 68 - 120 + G + j, 1); rect(ctx, '#0a0508', 0, G + 1 + j, w2, 40); for (let i = -9; i < 10; i++) TH.line(ctx, 120 + i * 15, G + 1 + j, 120 + i * 44, 137, 1, '#2c1216'); for (const q of [6, 15, 28]) rect(ctx, '#2c1216', 0, G + q + j, w2, 1);
      if (m < 0) for (let i = -11; i < 12; i++) { const l = Math.sqrt(1 - (i / 12) ** 2) * (30 + sh * 84); rect(ctx, '#050204', 120 - l, sole - 2 + i * 0.8, l * 2, 1); }
      if (m < 0) { him(ctx, T, 120, sole, { sx: 0.9, sy: 0.9 }); if (n > 4) for (let i = 0; i < 18; i++) { const x = 14 + h2(i, 4) * 212; rect(ctx, i & 1 ? '#fff4c0' : '#e0a864', x, 0, i % 3 ? 1 : 2, y - 20 + h2(i, 7) * 20); } }
      if (m >= 0) {
        const g = min(1, 0.45 + m * 0.2); for (let i = 0; i < 11; i++) { const a = PI * (i / 10) * 0.94 + 0.1, L = (70 + h2(i, 4) * 70) * g, Q = [[120, sole - 4]]; for (let k = 1; k < 6; k++) Q.push([120 + cos(a) * L * k / 5 + (h2(i, k) - 0.5) * 16, sole - 4 + sin(a) * L * 0.42 * k / 5 + (h2(i, k + 9) - 0.5) * 5]); for (const [w, c] of [[6, '#050204'], [3, m < 3 ? '#ff8a1c' : '#c8501c'], [1, '#fff4c0']]) for (let k = 1; k < 6; k++) TH.line(ctx, Q[k - 1][0], Q[k - 1][1], Q[k][0], Q[k][1], max(1, w - k * 0.8), c); }
        if (m < 3) star(ctx, 120, sole - 12, 168 - m * 34, s, '#fff4c0'); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const g2 = ease(c1((m - i) / 4)); if (g2 <= 0) continue; const x = 120 + d * (62 + i * 14), Q = TH.bez([x, sole + 8], [x + d * 24, sole - 62 - i * 30], [x + d * 44, sole - 64 + i * 6], [x + d * (50 + i * 6), sole + 10], 12), k = max(3, R(12 * g2)); limb(ctx, Q.slice(0, k + 1), 9 - i * 2, 4, 'wood'); }
      }
      blit(ctx, gFoot(), 120 + (m > 1 ? sin(m * 2.4) * 1.6 : 0), y + j, 1); if (m >= 0) { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const z = (0.42 + i * 0.1) * (1 + m * 0.1), X = 120 + d * (66 + i * 17 + m * 7); blit(ctx, gPuff(i % 3, 'stone'), X, sole + 6 - (i & 1) * 9 - m * 2, d, 1, z, z); } stones(ctx, 120, sole - 6, m + 1, 26, ['stone', 'stone', 'wood'], 21, 190); }
    }
    // 5: its heart is a furnace, and somebody has opened the door
    function heartAct(ctx, s, T) {
      const n = s - HEART, o = ease(c1((n - 1) / 4)), m = n - 8, X = 120, Y = 62, blow = m >= 0; if (!blow) { rays(ctx, X, Y, 9 + (n >> 2), s * 0.09, n < 2 ? '#1a0608' : '#5a1408', n < 2 ? '#2a080a' : n < 5 ? '#c8400c' : '#ff7a1a'); for (let i = 0; i < 26; i++) { const u = (s * 0.09 + h2(i, 3)) % 1, a = h2(i, 5) * PI * 2, r = 150 * (1 - u); rect(ctx, i & 1 ? '#ffd060' : '#fff2c0', X + cos(a) * r, Y + sin(a) * r * 0.7, 2, 2); } blit(ctx, heartAt(s % 3, 1.6), X + (n > 4 ? (s & 1 ? 1 : -1) : 0), Y, 1); if (n > 3) flames(ctx, X, Y + 46, 26 + n * 3, 40 + (n - 3) * 16, s); }
      else { rays(ctx, X, Y, 18, 0.1 + m * 0.03, '#ffd060', m & 1 ? '#fff2c0' : '#ff9a2a'); star(ctx, X, Y, 176 - m * 14, s, '#ff7a1a'); star(ctx, X, Y, 132 - m * 10, s + 0.3, '#ffd060'); art.disc(ctx, '#fff2c0', X, Y, 46 - m * 3); art.disc(ctx, '#ffffff', X, Y, 34 - m * 3); }
      const v = !blow ? o * 62 : 62 + m * 16; blit(ctx, gDoor(), X - 116 - v, 68 + max(0, m) * 3, 1); blit(ctx, gDoor(), X + 116 + v, 68 + max(0, m) * 3, -1);
      const q = T && TH.snap(T); if (q) TH.stamp(ctx, q, X, 142 + max(0, m) * 5, '#0a0508', { d: -1, sx: 1.7, sy: 1.7, rot: m > 0 ? 0.12 * m : 0, edge: blow ? '#0a0508' : '#ff8a1c' });
      if (blow) for (let i = 0; i < 30; i++) {   // burning coal, straight at whoever looks
        const a = i * 2.4 + h2(i, 3), v2 = 12 + m * (15 + h2(i, 6) * 17), k = min(1.3, 0.28 + m * (0.1 + h2(i, 9) * 0.1)), x = X + cos(a) * v2, y = Y + sin(a) * v2 * 0.8; for (const [w, c, l] of [[9 * k, '#c8400c', 0.42], [5 * k, '#ff9a2a', 0.56], [2, '#fff2c0', 0.7]]) TH.line(ctx, x, y, X + cos(a) * v2 * l, Y + sin(a) * v2 * 0.8 * l, max(1, w), c, { taper: 1 }); blit(ctx, lump(i % 3, 1), x, y, i & 1 ? 1 : -1, 1, k, k); }
      if (blow) for (let i = 0; i < 50; i++) { const a = h2(i, 21) * PI * 2, r = 20 + (m + h2(i, 22)) * (14 + h2(i, 23) * 22); rect(ctx, i % 3 ? '#8a1c06' : '#fff2c0', X + cos(a) * r, Y + sin(a) * r * 0.75, 2, i % 4 ? 2 : 3); }
    }
    const smokes = (ctx, s, n, k, a) => { for (let i = 0; i < n; i++) { const v = ((s * 0.03 + h2(i, 3)) % 1), b = h2(i, 7) * PI * 2, r = 46 + v * 120, z = (0.7 + v * 1.3) * k; blit(ctx, gPuff(i % 3), 120 + cos(b) * r, 70 + sin(b) * r * 0.62, i & 1 ? 1 : -1, a, z, z); } };
    // 6: its breath. There are hands in it
    function breathAct(ctx, s, T) {
      const n = s - BREATH, m = n - 8, o = c1(n / 8), g = m < 0 ? inn(c1((n - 1) / 7)) : 1; rect(ctx, '#0a0810', 0, 0, w2, h2x); smokes(ctx, s, 12, 0.9, 1); const f = min(1, n / 3); blit(ctx, mask(2, 2.9), 120, 50 - (1 - f) * 20, 1); for (const d of [-1, 1]) { const x = 120 + d * 17; rect(ctx, '#ff8a1c', x - 3, 40 - (1 - f) * 20, 6, 3); rect(ctx, n & 1 ? '#ffffff' : '#fff4c0', x - 1, 40 - (1 - f) * 20, 3, 2); }
      for (let i = 0; i < 16; i++) { const v = ((s * 0.09 + i / 16) % 1), d = (i & 1 ? 1 : -1) * (0.2 + h2(i, 4)), z = 0.35 + v * 1.7 * o; blit(ctx, gPuff(i % 3), 120 + d * v * 130, 92 + v * 44, i & 1 ? 1 : -1, 1, z, z); }
      if (m >= 0 && m < 4) star(ctx, 120, 92, 120 - m * 24, s, '#d8c8f0'); him(ctx, T, 120, FL + 8 - (m > 0 ? 10 : 0), { rot: m > 0 ? sin(s * 1.6) * 0.16 : 0, sx: 1.1, sy: 1.1 }); const cx = lerp(-40, 82, g); for (const d of [-1, 1]) { const x = 120 + d * (120 - cx), P = TH.bez([120 + d * 150, 130], [120 + d * 130, 96], [120 + d * 96, 84], [x, 92], 8); limb(ctx, P, 17, 13, 'smoke', { t: s }); blit(ctx, claw('smoke', 1.5, 0, m >= 0 ? 1 : 0), x, 92, -d); }
      if (m > 1) for (let i = 0; i < 14; i++) { const z = (m - 1) * 0.55 * (0.7 + h2(i, 2) * 0.6); blit(ctx, gPuff(i % 3), 8 + (i % 5) * 56, 128 - floor(i / 5) * 46, i & 1 ? 1 : -1, 1, z, z); }
    }
    // 7: and somebody is in there
    const ZIG = [0, 4, 8, 5, -3, -7, -2, 5, 9, 3, -4, -8, -2, 3, 6, 0], zig = j => { const i = floor(j / 9), u = (j % 9) / 9; return R(lerp(ZIG[i % 16], ZIG[(i + 1) % 16], u)); };
    function halves(ctx, c, x, y, gap, drop) { const X = R(x - c.ox), Y = R(y - c.oy); for (let j = 0; j < c.height; j++) { const q = c.ox + zig(j), l = R(gap * (1 + j / c.height * 0.4)); ctx.drawImage(c, 0, j, q, 1, X - l, Y + j + R(drop), q, 1); ctx.drawImage(c, q, j, c.width - q, 1, X + q + l, Y + j + R(drop * 1.25), c.width - q, 1); } }
    function faceAct(ctx, s) {
      const n = s - MASK, m = s - FACE; rect(ctx, '#191420', 0, 0, w2, h2x); smokes(ctx, s, 14, 1.1, 1); const c = mask(2, 2.9);
      if (m >= 0) { for (const [k, col] of [[98, '#282032'], [84, '#3a3048'], [70, '#544866']]) for (let j = 0; j < h2x; j += 3) { const l = Math.sqrt(max(0, k * k - (j - 66) ** 2)); if (l) rect(ctx, col, 120 - l, j, l * 2, 3); } if (m < 5) star(ctx, 120, 56, 150 - m * 20, s); blit(ctx, gFace(), 120, 64 - (m >> 2), 1); }
      if (m < 0) { const q = n % 2 ? 1 : 0; blit(ctx, c, 120 + q, 56, 1); const l = c.height * min(1, (n + 1) / 4); for (let j = 4; j < l - 4; j++) { const X = 120 + q + zig(j), Y = 56 - c.oy + j; rect(ctx, '#0a0508', X - 1, Y, 3 + (n > 2 ? 1 : 0), 1); if (n > 1) rect(ctx, n > 2 ? '#fff4c0' : '#ffb83c', X, Y, n > 2 ? 2 : 1, 1); } for (const d of [-1, 1]) if (n > 1) { rect(ctx, '#ff8a1c', 120 + q + d * 17 - 3, 46, 6, 3); rect(ctx, '#ffffff', 120 + q + d * 17 - 1, 46, 3, 2); } } else if (m < 9) halves(ctx, c, 120, 56, 6 + m * 13, m * m * 1.1);
      for (let i = 0; i < 9; i++) { const z = 1.1 + h2(i, 2) * 0.6, v = m > 0 ? m * 1.6 : 0; blit(ctx, gPuff(i % 3), -4 + i * 31, (m < 0 ? 136 : 152) + v + (i & 1) * 6 + 3 * sin(s * 0.2 + i), i & 1 ? 1 : -1, 1, z, z); }
    }
    // 8: the last fist has all of them in it
    const NEAR = [0.16, 0.2, 0.25, 0.32, 0.42, 0.56, 0.76, 1, 1.2, 1.32, 1.36];
    function lastAct(ctx, s) {
      const n = s - LAST, k = NEAR[min(10, n)], Y = 68 + (n < 6 ? 8 - n : 0); rays(ctx, 120, 68, 16, n * 0.02, '#1a0608', n < 5 ? '#42100e' : '#c8501c'); if (n < 7) at(ctx, 120, false, 64 + n, s, undefined, { sarm: [[54, 82], [26, 110], [10, 118], [36, 122], 14, 12, 1, 12], warm: [[186, 82], [214, 110], [232, 118], [206, 122], 14, 11, 0.95, 11, -1] });
      for (let i = 0; i < 30; i++) { const a = i * 0.2094 + h2(i, s) * 0.1, r0 = 40 + k * 60 + h2(i, 5) * 20; TH.line(ctx, 120 + cos(a) * r0, 68 + sin(a) * r0 * 0.7, 120 + cos(a) * 190, 68 + sin(a) * 130, i % 3 ? 1 : 3, i & 1 ? '#fff4c0' : '#ffffff', { taper: 1 }); } if (k < 0.7) blit(ctx, gKnuck(0.5), 120, Y, 1, 1, k * 2, k * 2); else blit(ctx, gKnuck(1), 120, Y, 1, 1, k, k);
    }
    const words = (ctx, s) => { const m = s - FACE - 3; if (m < 0) return; const y = H - 42, k = min(1, (m + 1) / 3), w = R(W * k); rect(ctx, '#050408', (W - w) / 2, y - 6, w, 42); rect(ctx, '#ff7ab4', (W - w) / 2, y - 8, w, 2); rect(ctx, '#ff7ab4', (W - w) / 2, y + 36, w, 2); if (m > 1) SW.text(ctx, 'LOOK AT ME.', W / 2, y + 2, '#ffffff', { align: 'center', scale: 4 }); };
    const WARM = [() => gSet(), () => gStone(), () => gRibs(), () => (gHeart(0), gHeart(1), gHeart(2), lump(0, 1), lump(1, 1), lump(2, 1)), () => gHead(), () => (gPuff(0), gPuff(1), gPuff(2)), () => gFoot(), () => gKnuck(1), () => gFace(), () => fist('steel', 1, 13), () => fist('steel', 1.6, 8), () => claw('water', 0.95, 13, 0), () => claw('water', 1.5, 13, 0), () => (gKnuck(0.5), claw('water', 1.5, 3, 0)), () => (heartAt(0, 1.6), heartAt(1, 1.6), heartAt(2, 1.6)), () => gDoor(), () => (mask(2, 1.22), mask(2, 2.9)), () => (claw('smoke', 1.5, 0, 0), claw('smoke', 1.5, 0, 1)), () => ALL.forEach(m => [0, 1, 2].forEach(i => gBit(m, i)))];
    return {
      len: LEN, fin: FIN, bu: 108, own: 126, cu0: 10, cu1: 30, c: ['#f4e8d2', '#ff7ab4', '#241a16', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 0, -14], [10, 2.5, 1, 'hero', 2, -20], [LEAD - 1, 2.6, 1, 'hero', 2, -20], [LEAD, 1, 0, 'mid', 0, 0, 'cut'], [FIN - 6, 1.2, 0, 'target', 0, -26, 'cut'], [FIN + 16, 1.25, 0.4, 'target', 0, -24], [FIN + 32, 1.5, 0.4, 'hero', 0, -14], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 9, to: 31, c1: '#ff7ab4', c2: '#241a16', tag: 'THE THORN KING', glyph(ctx, x, y, t) { const g = min(5, t * 0.3); blit(ctx, mask(0, 0.6), x - g, y - g * 0.2, 1); blit(ctx, mask(1, 0.6), x + g, y + g * 0.2, 1); } }),
      every(s, { p }) {
        if (s === 1) AP.fx({ x: p.x, y: p.y - 24, life: 30, draw(ctx, o, x, y, t) { for (let i = 0; i < 26; i++) { const u = (t * 30 - h2(i, 3) * 20) / 9; if (u < 0 || u > 1) continue; const a = h2(i, 5) * PI * 2, r = 130 * (1 - u * u), X = x + cos(a) * r, Y = min(y + 22, y + sin(a) * r * 0.7); TH.line(ctx, X, Y, X + cos(a) * 18, Y + sin(a) * 12, 2, MAT[ALL[i % 6]].c[1], { taper: 1 }); blit(ctx, gBit(ALL[i % 6], i % 3), X, Y, i & 1 ? 1 : -1, 1, 0.5, 0.5); } } });
        if (s >= 4 && s < LEAD && s % 4 === 0) { TH.coat(p, 5, MAT[ALL[(s >> 2) % 6]].m.ramp, { edge: '#fff4c0' }); sfx(s & 4 ? 'burst' : 'block'); }
        if (s === 35 || s === 45) { sfx('heavy'); fx.shake(6, 8); AP.stop(2); } if (s === 40) { sfx('explode'); fx.shake(11, 12); AP.stop(4); } if (s === 38 || s === 48) sfx('burst'); if (s === 51) { sfx('heavy'); fx.shake(6, 8); } if (s === 54) { sfx('block'); sfx('heavy'); fx.shake(9, 10); AP.stop(4); } if (s === 55) sfx('roar');
        if (s === PUNCH + 4 || s === WAVE + 4 || s === FOOT + 4) sfx('swing'); if (s === BEATS[0]) { sfx('heavy'); sfx('perfect'); fx.shake(9, 11); AP.stop(5); } if (s === BEATS[1]) { sfx('burst'); sfx('heavy'); fx.shake(9, 11); AP.stop(5); } if (s === BEATS[2]) { sfx('explode'); sfx('heavy'); fx.shake(13, 15); AP.stop(6); } if (s === HEART + 1) sfx('charge'); if (s === HEART + 5) sfx('roar'); if (s === BEATS[3]) { sfx('burst'); sfx('explode'); fx.shake(12, 14); AP.stop(5); } if (s === BREATH) sfx('roar'); if (s === BEATS[4]) { sfx('heavy'); fx.shake(8, 10); AP.stop(4); }
        if (s === MASK + 1 || s === MASK + 3) sfx('block'); if (s === FACE) { sfx('burst'); sfx('heavy'); fx.shake(7, 9); AP.stop(4); } if (s === LAST) sfx('charge'); if (s === LAST + 5) { sfx('swing'); sfx('roar'); }
      },
      build() {},
      finish({ cx, cy, gy, p }) {
        AP.stop(10); fx.shake(19, 30); sfx('explode'); sfx('heavy'); sfx('perfect'); AP.bits(cx, cy, 40, { cols: ['#d6cab4', '#e0a864', '#a4b8d8', '#2a201c', '#ff7a1a', '#ffd060'], sp: 6, sz: 3, grav: 0.16, life: 50, up: 2.8 }); void p;
        AP.fx({ x: cx, y: gy, life: 68, draw(ctx, o, x, y, t) {   // it stands in the floor for a moment, and then everything is only what it was
          const n = t * 68, m = n - 20; TH.cracks(ctx, x, y, 84 * min(1, 0.6 + n * 0.1), 9, '#0a0508', n < 38 ? '#ff8a1c' : '#5c4238'); if (m < 0) { blit(ctx, gKnuck(0.5), x + (n & 1 ? 1 : -1), y - 48, 1); return; }
          for (let i = 0; i < 30; i++) { const k = ['steel', 'stone', 'wood', 'coal'][i % 4], X0 = (i % 4 - 1.5) * 29 + (h2(i, 2) - 0.5) * 16, Y0 = -16 - h2(i, 5) * 74, vx = X0 * 0.05 + (h2(i, 7) - 0.5) * 3, vy = -0.8 - h2(i, 8) * 2.8, Y = Y0 + vy * m + 0.4 * m * m, G = -6 + (i % 3) * 3, land = Y > G; if (m > 36 && (i + (n | 0)) % 3 === 0) continue; const tm = land ? (-vy + Math.sqrt(vy * vy + 1.6 * (G - Y0))) / 0.8 : m, X = x + X0 + vx * tm, z = 0.8 + h2(i, 9) * 0.6; blit(ctx, gBit(k, i % 3), X, y + (land ? G : Y), i & 1 ? 1 : -1, 1, z, z); }
          const l = 34 * min(1, m / 8) * (m > 26 ? max(0, 1 - (m - 26) / 14) : 1); if (l > 2) { rect(ctx, '#1c2434', x - l - 1, y - 1, l * 2 + 2, 5); rect(ctx, '#8492aa', x - l, y, l * 2, 3); rect(ctx, '#ffffff', x - l * 0.7, y, l * 0.8, 1); }
        } }); fx.dust(cx, gy, 20); fx.ring(cx, cy, '#fff4c0', 10, 100, 18); fx.ring(cx, cy, '#ff8a1c', 6, 70, 24);
      },
      pose(s) { return s < FIN + 14 ? ['charge', (s >> 2) % 2] : ['cheer', (s >> 4) % 2]; },
      look(s, { p, T }) {
        const L = {}; void p; if (s >= 11 && s < LEAD) L.draw = () => { const f = WARM[s - 11]; if (f) f(); };   // (the great pictures are made while nobody misses the time)
        if (s >= LEAD && s < FIN + 2) L.draw = ctx => { near2(ctx, () => (s < PUNCH ? build2 : s < WAVE ? steelAct : s < FOOT ? waterAct : s < HEART ? footAct : s < BREATH ? heartAct : s < MASK ? breathAct : s < LAST ? faceAct : lastAct)(ctx, s, T)); if (s >= FACE && s < LAST) words(ctx, s); const still = G.hitstop || 0; if (BEATS.includes(s) || s === 40 || s === 54) { if (still > 3) ink(ctx, true); else if (still > 1) ink(ctx, false); } else if (s === FIN && still > 3) ink(ctx, still > 6); if (s === LEAD || s === FACE) { ctx.globalAlpha = 0.8; rect(ctx, '#ffffff', 0, 0, W, H); ctx.globalAlpha = 1; } };
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'ink'; else if (s > FIN + 3 && s < FIN + 15) { L.lines = 30; L.lineCol = '#fff4c0'; } return L;
      }
    };
  };

  TH.hero('mu', {
    hero: { name: 'Mu', alias: 'The Thousandfold', title: 'The Man Who Had No Face', energy: 'Matter', color: '#b8a890', colorHi: '#f4e8d2', element: 'Material', sig: 'Millstone', combo: 'heavy', route: 'kael', pitch: 0.8, trait: 'thousandskins', blurb: 'He had no face, so he took one.\nNow he is anything he can touch.' },
    style: { name: 'manymatter', def: { c: ['#b8a890', '#ffffff', '#3a332c'], shape: 'chunk', g: 0.16, spd: 1.9, life: 19, drag: 0.94 } },
    moves: {
      u: { id: 'mu_arm', name: 'Steel Arm', dmg: 17, desc: 'One straight blow of steel. A guard does not stop it.', cast: steel },
      su: { id: 'mu_silver', name: 'Quicksilver', dmg: 18, desc: 'His arm melts, runs out over the floor and strikes them from behind.', cast: silver },
      i: { id: 'mu_smoke', name: 'Smoke Step', dmg: 35, desc: 'Nothing to hit. He comes together again at their back.', cast: smoke },
      si: { id: 'mu_lead', name: 'Lead Drop', dmg: 48, desc: 'He jumps, turns to lead and comes down. The hole stays open for a while.', cast: lead },
      sig: { id: 'mu_mill', name: 'Millstone', dmg: 52, desc: 'Two granite arms close on them and turn.', cast: millstone },
      ult: { id: 'everything', name: 'Everything', dmg: 5, desc: 'Steel, stone, water, wood, coal and smoke put themselves together into one giant, larger than the screen.', fn: everything }
    },
    mode: ['iron_form', 'Iron Blood', 'His skin is iron. Every blow does a fifth less to him.'], awaken: ['thousandfold', 'Thousandfold', 'Awakening: +40% damage and super armour for 15 s. Every blow and every skill is of another matter, and each matter does something of its own.'], trait, fin, draw, film: picture,
    lines: [['Look at me.', '俺を見ろ。', 'Mírame.', '看着我。'], ['Whose face was that?', 'あれは誰の顔だった？', '¿De quién era esa cara?', '那是谁的脸？'], ['I am someone now.', '今の俺は、誰かだ。', 'Ahora soy alguien.', '如今，我是个有脸的人。']],
    rig: { head: 'mu', sc: 1.12, limb: 3, bulk: 8, weapon: 'muhand', trailLen: 6, trailW: 3, trailHead: 1, c: { skin: '#b07c52', hair: '#2e2938', top: '#50505f', arm: '#454552', fore: '#454552', hand: '#b07c52', pants: '#343440', boots: '#1c1c26', belt: '#ff7ab4', chest: '#3a3a46', trail: '#2e2938', acc: '#f06aa4', white: '#ffffff', eye: '#0c0a10' } }, borrow: 'kael',
    look: {
      kinds: 'PR-PG', chain: 'hook ex upper slam', matter: 'stone', form: 'crest', swing: 'stomp', pose: 'planted', weight: '21233', ultForm: 'quake', bal: [1.10, 1.06],
      motifs: { mu_arm: 'dash', mu_silver: 'rise', mu_smoke: 'blink', mu_lead: 'dive', mu_mill: 'ground' },
      // his mask, broken in two: one half of stone, one of steel
      emblem: [[2, TH.po('-1.6,-11 -6.6,-10 -10,-5 -10,1 -8,7 -4,11 -1.6,11.6 -2.6,7 -0.6,4 -3,1 -0.8,-3 -3,-6.5'), TH.po('-8,-3.4 -5.4,-4.8 -3.6,-3 -6,-1.4')], [3, TH.po('2,-11 7,-10 10.4,-5 10.4,1 8.4,7 4.4,11 1.6,11.6 0.6,7 2.6,4 0.2,1 2.4,-3 0.4,-6.5'), TH.po('4.4,-3 6.2,-4.8 8.8,-3.4 6.8,-1.4')]],
      own: { 2: ['stone', '#b8a890'], 3: ['metal', '#8e9ab0'], 4: ['glow', '#ff8a1c'] }, debris: [['chunk', 'stone', '#a39684'], ['ember', 'glow', '#ff7a1a'], ['cog', 'metal', '#8e9ab0']],
      stage: { em: 'mask', sk: 'cathedral', dr: 'ash', top: '#0c0608', hor: '#6a1418', open: 'slant' }, blow: { a: 'quake', b: 'spires', z: 1 },
      throws: { 4: THROW }, grabs: { muMill: GRAB }, words: ['LEARNED', 'LOOK AT ME.']
    },
    tr: {
      'The Thousandfold': ['El de las Mil Formas', '千形者'], 'The Man Who Had No Face': ['El Hombre que No Tenía Rostro', '曾经没有脸的人'], 'Matter': ['Materia', '材质'], 'Material': ['Material', '材料'],
      'He had no face, so he took one.': ['No tenía rostro, así que tomó uno.', '他没有脸，于是拿了一张。'], 'Now he is anything he can touch.': ['Ahora es todo lo que puede tocar.', '如今，他碰到什么，就能成为什么。'],
      'Steel Arm': ['Brazo de Acero', '钢臂'], 'One straight blow of steel. A guard does not stop it.': ['Un golpe recto de acero. Una guardia no lo detiene.', '一记笔直的钢拳，格挡也拦不住。'],
      'Quicksilver': ['Azogue', '水银'], 'His arm melts, runs out over the floor and strikes them from behind.': ['Su brazo se derrite, corre por el suelo y los golpea por la espalda.', '他的手臂熔化，沿地面流去，从背后击中敌人。'],
      'Smoke Step': ['Paso de humo', '烟遁'], 'Nothing to hit. He comes together again at their back.': ['Nada que golpear. Vuelve a formarse a su espalda.', '无处可打。他在敌人背后重新成形。'],
      'Lead Drop': ['Caída de Plomo', '铅坠'], 'He jumps, turns to lead and comes down. The hole stays open for a while.': ['Salta, se vuelve plomo y cae. El hoyo queda abierto un rato.', '他跃起化为铅块砸下，留下的坑会开着一阵子。'],
      'Millstone': ['Muela', '磨盘'], 'Two granite arms close on them and turn.': ['Dos brazos de granito se cierran sobre ellos y giran.', '两条花岗岩手臂合拢，夹住敌人碾转。'],
      'Everything': ['Todo', '万物'], 'EVERYTHING': ['TODO', '万物'], 'Iron Blood': ['Sangre de Hierro', '铁血'], 'His skin is iron. Every blow does a fifth less to him.': ['Su piel es hierro. Cada golpe le hace una quinta parte menos.', '他的皮肤化为铁，受到的每一击都减轻五分之一。'], 'Thousandfold': ['Mil Formas', '千形'],
      'Awakening: +40% damage and super armour for 15 s. Every blow and every skill is of another matter, and each matter does something of its own.': ['Despertar: +40% de daño y superarmadura durante 15 s. Cada golpe y cada habilidad es de otra materia, y cada materia hace algo propio.', '觉醒：15秒内伤害+40%并获得霸体。每一击、每个技能都换一种材质，每种材质各有效果。'],
      'LEARNED': ['APRENDIDO', '已学会'], 'LOOK AT ME.': ['MÍRAME.', '看着我。']
    },
    ultTr: ['Acero, piedra, agua, madera, carbón y humo se juntan en un solo gigante, más grande que la pantalla.', '钢、石、水、木、煤与烟合为一个巨人，比屏幕还要大。']
  });
  art.HEADS.mu = ['..hhhhhh...', '.hhhhhhhh..', 'hhhhhhhhhh.', 'hhhhsHHHHs.', 'hhhsssSSSs.', 'hhhssswess.', 'hhHsssssss.', 'hhHSsssSSs.', '.mmSsSSSS..', '.hhSSssSS..'];   // a broad face, heavy brows, the hair drawn back and tied low in pink
  TH.sheet(() => art.bake('mu_aw', { head: 'mu', sc: 1.14, limb: 3, bulk: 9, weapon: 'muhand', outline: '#160a06', trailLen: 6, trailW: 3, trailHead: 1, c: { skin: '#a39684', hair: '#4c445e', top: '#4a6490', topD: '#263c5c', arm: '#ac743a', fore: '#4e3c34', hand: '#f6c850', pants: '#1c6a9c', boots: '#6e7788', belt: '#ff8a1c', chest: '#ffd35a', trail: '#6c6280', acc: '#ff8a1c', white: '#ffffff', eye: '#ff6a10' } }, 'hero'));
})();
