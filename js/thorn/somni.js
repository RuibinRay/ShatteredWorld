'use strict';
// Shattered Worlds — Somni, the Dream-Warden (The Thorn King). A pale barefoot boy who is always tired. In the world of Nod
// everybody slept in one shared dream, and he kept it; and in it he keeps what nobody wants to meet. Quiet, gentle, slow;
// and every quiet thing of his turns out to have teeth.
//   passive  when he has stood still for a moment he dozes off, and the next blow goes straight through him
//   U        Moths: a handful wakes in the lantern and finds its way to the enemy on curved paths. Wide awake: eight
//   S+U      Sleepwalk: eyes shut, straight through the enemy; nothing touches him, and it is cold where he was
//   I        Nightmare: the floor goes soft and dark, and something with too many teeth comes up out of it, bites, and chews
//   S+I      Falling Dream: the floor opens under you; you come down from the top of the screen
//   W+O      Lullaby: slow rings. Whoever they reach falls asleep; what he dreams ends badly
//   S+O      Drowse: whoever is near him gets slow. O: he opens his eyes, and the thing leans over his shoulder and bites along
//   W+I      The Long Dream: a bed as big as a city, and something under it
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc, later } = TH, PI = Math.PI, atan2 = Math.atan2, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, hyp = Math.hypot;
  const awake = p => p.awakeT > 0, foeOf = p => { const f = TH.foe(p); return f ? f.p : null; }, DUST = ['#2c3568', '#aab2e0', '#ffffff'], GHOST = ['#1c2560', '#3f4fa8', '#7484d8', '#aebcf4', '#e4eaff', '#ffffff'];
  const num = h => parseInt(h.slice(1), 16);

  // ================= what lives under the floor =================
  const FLESH = { kind: 'skin', len: 5, amp: 1, ramp: ['#04030c', '#090718', '#100e28', '#1a1942', '#2c2e6c', '#5660b0', '#c6d0ff'] };   // what lives under the floor: black, wet, a cold light on it
  const GUM = { kind: 'skin', len: 4, amp: 1, ramp: ['#10051a', '#2a0e34', '#4c1c52', '#7c3a76', '#b0669c', '#e2a0c4', '#ffe4f0'] };
  const TOOTH = { kind: 'bone', len: 5, amp: 0.7, ramp: ['#1a1430', '#4e4662', '#8c8098', '#c6bcc4', '#ece4de', '#ffffff', '#ffffff'] };
  const RIM = '#5c68c0';
  // one long uneven tooth: from its root at (x, y), l long, w wide, along the angle a, bent by b
  const tooth = (S, x, y, a, l, w, b, z, m) => { const c = cos(a), n = sin(a), P = (r, q) => [x + c * r - n * q, y + n * r + c * q]; S.group(m || TOOTH, { z, sm: 0 }, () => S.slab([P(-2, -w), P(l * 0.35, -w * 0.86 + b * 0.12), P(l * 0.72, -w * 0.4 + b * 0.45), P(l, b), P(l * 0.7, w * 0.5 + b * 0.45), P(l * 0.35, w + b * 0.12), P(-2, w)], w * 0.6, w * 0.9)); };
  // the face, from the front. c: how far it has shut (0, 0.25 ... 1); part 0: skull, eyes, gullet; part 1: what comes in front of whoever stands in the mouth
  const LONG = [15, 21, 17, 26, 19, 28, 22, 29, 20, 26, 18, 22, 14], LOW = [13, 19, 24, 17, 27, 21, 25, 18, 26, 20, 23, 15];
  const face = (c, part, o) => { const q = R(c * 4), k = q / 4; return sc('sdFace' + part + q + (o && o.mono || ''), 152, 146, 76, 138, S => {
    const smile = u => [54 * u, -27 - 36 * u * u], up = u => { const a = smile(u), b = [47 * u, -54 - 48 * Math.sqrt(max(0, 1 - u * u))]; return [lerp(b[0], a[0], k), lerp(b[1], a[1] - 3, k)]; }, lo = u => { const a = smile(u), b = [47 * u, -54 + 47 * Math.sqrt(max(0, 1 - u * u))]; return [lerp(b[0], a[0], k), lerp(b[1], a[1] + 4, k)]; };
    const arc = (f, n) => { const r = []; for (let i = 0; i <= n; i++) r.push(f(-cos(i / n * PI))); return r; }, U = arc(up, 26), L = arc(lo, 26), hy = lerp(-60, -52, k), rx = lerp(63, 66, k), ry = lerp(66, 54, k);
    const lip = (P, m, r, z, dy) => S.group(m, { z, sm: 2 }, () => { for (let i = 0; i < P.length - 1; i++) S.cap(P[i][0], P[i][1] + dy, r, P[i + 1][0], P[i + 1][1] + dy, r); });
    if (!part) {
      S.group(FLESH, { sm: 6 }, () => { S.ell(0, hy, rx, ry, 0, { h: 0.34 }); S.ell(0, -10, 65, 34, 0, { h: 0.4 }); S.ell(-27, hy - ry * 0.6, 24, 17, -0.5, { h: 0.7, up: 8 }); S.ell(28, hy - ry * 0.6, 21, 15, 0.5, { h: 0.7, up: 8 }); });
      for (let i = 0; i < 15; i++) { const a = -PI + 0.24 + i * 0.19, w = h2(i, 3) * 0.1; S.shade([[cos(a) * rx * 0.66, hy + sin(a) * ry * 0.72], [cos(a + w) * rx * 0.82, hy + sin(a + w) * ry * 0.86], [cos(a + w * 0.4) * rx * 0.95, hy + sin(a) * ry * 0.95]], i % 3 ? -0.16 : 0.14, 1); }   // skin drawn tight over the skull
      const disc = (x, y, r, q2, a, col) => { const P = []; for (let i = 0; i < 22; i++) { const u = cos(i / 11 * PI) * r, v = sin(i / 11 * PI) * r * q2; P.push([x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)]); } S.poly(P, col, {}); };
      [[-28, 1, 1], [27, -2, -1]].forEach(e => { const y = hy - ry * lerp(0.72, 0.42, k) + e[1], a = 0.5 * e[2], q2 = lerp(0.42, 0.7, k), r = e[2] > 0 ? 13 : 11; disc(e[0], y - 1, r + 1.6, q2, a, '#04030c'); disc(e[0], y + 0.6, r, q2, a, '#07061a'); disc(e[0] + e[2] * 1.5, y, 4.6, 0.8, 0, '#2c357e'); disc(e[0] + e[2] * 1.5, y, 3, 0.9, 0, '#aebcff'); disc(e[0] + e[2] * 1.5, y - 0.3, 1.5, 1, 0, '#ffffff'); });   // two cold lights, a long way in
      if (k < 1) {
        S.poly(U.concat(L.slice().reverse()), '#0a0416', {}); [0.8, 0.62, 0.44, 0.27].forEach((q2, i) => { const cx = 0, cy = (U[13][1] + L[13][1]) / 2 + 3, f = P => P.map(a => [cx + (a[0] - cx) * q2, cy + (a[1] - cy) * q2]); S.ln(f(U), ['#3a1444', '#2a0e36', '#1c0928', '#12061c'][i], 2, {}); S.ln(f(L), ['#4c1c52', '#341240', '#220b2e', '#160720'][i], 2, {}); });
        for (let i = 0; i < 9; i++) { const u = -0.8 + i * 0.2, a = up(u), b = lo(u); tooth(S, a[0] * 0.86, a[1] + 7 * (1 - k), PI / 2 - u * 0.7 * (1 - k), 12 * (1 - k * 0.5), 2.2, 0, 3, OLDT); tooth(S, b[0] * 0.86, b[1] - 6 * (1 - k), -PI / 2 + u * 0.7 * (1 - k), 11 * (1 - k * 0.5), 2.2, 0, 3, OLDT); }
      }
      lip(U, FLESH, 4.6, 19, -6); lip(U, GUM, 4.4, 22, 0);
    } else {
      { const P = L.map(a => [a[0], a[1] + 4]), sx = lerp(60, 63, k); S.group(FLESH, { z: 12, sm: 3 }, () => S.slab(P.concat([[sx - 4, L[26][1] + 6], [sx, L[26][1] + 20], [sx + 1, -12], [sx, 12], [-sx, 12], [-sx - 1, -12], [-sx, L[0][1] + 20], [4 - sx, L[0][1] + 6]]), 9, 8)); } for (let i = 0; i < 5; i++) S.shade([[-30 + i * 15, L[13][1] + 16], [-26 + i * 13, 0]], -0.35, 1);
      lip(L, FLESH, 4.4, 19, 6); lip(L, GUM, 4.8, 21, 0);
      LOW.forEach((l, i) => { const u = -0.9 + i * 1.8 / 11, b = lo(u); tooth(S, b[0], b[1] + 1, -PI / 2 + u * 0.95 * (1 - k) * 1, l * lerp(1, 0.86, k), 3.5, (i % 3 - 1) * 2, 25); });
      LONG.forEach((l, i) => { const u = -0.93 + i * 1.86 / 12, a = up(u); tooth(S, a[0], a[1] - 1, PI / 2 - u * 0.95 * (1 - k) * -1 * -1, l * lerp(1, 0.9, k), 3.7, (1 - i % 3) * 2, 29); });
    }
  }, Object.assign({ edge: RIM }, o)); };
  const OLDT = { kind: 'bone', len: 5, amp: 0.7, ramp: ['#120c22', '#332b48', '#5c5270', '#8a7e94', '#b4a8b4', '#dcd4d8', '#ffffff'] };
  // the same thing from the side, for when it leans over his shoulder. c: how far it has shut (0 ... 1 in quarters)
  const eel = (c, o) => { const q = R(c * 4), k = q / 4; return sc('sdEel' + q, 104, 92, 34, 50, S => {
    const a = lerp(0.62, 0.05, k), b = lerp(0.62, -0.02, k), disc = (x, y, r, col) => { const P = []; for (let i = 0; i < 16; i++) P.push([x + cos(i / 8 * PI) * r, y + sin(i / 8 * PI) * r]); S.poly(P, col, {}); };
    S.group(FLESH, { sm: 5 }, () => { S.cap(-26, 10, 13, -6, 0, 15); });
    S.save(); S.rotate(b); S.group(FLESH, { z: 3, sm: 4 }, () => { S.cap(-4, 8, 12, 22, 10, 9); S.cap(22, 10, 9, 48, 5, 4.4); }); S.group(GUM, { z: 11, sm: 1 }, () => { for (let i = 0; i < 18; i++) S.cap(4 + i * 2.5, 2.4 + sin(i / 17 * PI) * 1.6, 3.4 - i * 0.07, 6.5 + i * 2.5, 2.4 + sin((i + 1) / 17 * PI) * 1.6, 3.4 - i * 0.07); }); [11, 15, 13, 18, 14, 17, 13, 19, 12].forEach((l, i) => tooth(S, 8 + i * 5, 2.6, -PI / 2 + 0.12, l * lerp(1, 0.8, k), 2.8, (i % 3 - 1) * 1.6, 15)); S.restore();
    if (k < 1) { const u = [cos(-a), sin(-a)], v = [cos(b), sin(b)]; S.poly([[-2, -4], [u[0] * 44, u[1] * 44 + 2], [u[0] * 30, u[1] * 20], [v[0] * 30, v[1] * 24], [v[0] * 44, v[1] * 44], [-2, 8]].slice(0, 6), '#0a0416', { }); }
    S.save(); S.rotate(-a); S.group(FLESH, { z: 6, sm: 5 }, () => { S.ell(4, -11, 21, 14, 0.05, { h: 0.9 }); S.cap(8, -10, 13, 34, -6, 9); S.cap(34, -6, 9, 52, -2, 5); S.ell(20, -19, 13, 7, 0.2, { h: 0.9, up: 3 }); }); S.group(GUM, { z: 13, sm: 1 }, () => { for (let i = 0; i < 18; i++) S.cap(2 + i * 2.7, 0.6 - i * 0.04, 3.6 - i * 0.06, 4.7 + i * 2.7, 0.6 - i * 0.04, 3.6 - i * 0.06); });
    [13, 17, 14, 21, 16, 22, 15, 20, 14, 18].forEach((l, i) => tooth(S, 5 + i * 5, -0.4, PI / 2 - 0.1, l * lerp(1, 0.85, k), 3, (1 - i % 3) * 1.6, 18)); for (let i = 0; i < 6; i++) S.shade([[-10 + i * 5, -22 + i], [-8 + i * 6, -14 + i]], -0.2, 1);
    { const P = []; for (let i = 0; i < 18; i++) { const x = cos(i / 9 * PI) * 9, y = sin(i / 9 * PI) * 5; P.push([18 + x * 0.92 - y * 0.3, -14 + x * 0.3 + y * 0.92]); } S.poly(P, '#04030c', {}); disc(20, -13.4, 3.6, '#2c357e'); disc(20, -13.4, 2.4, '#aebcff'); disc(20, -13.8, 1.3, '#ffffff'); } S.restore();
  }, Object.assign({ edge: RIM }, o)); };
  // its arm: up out of the pool at (0, 0), too many joints, the hand flat on the floor
  const arm = (i, o) => sc('sdArm' + i, 96, 66, 14, 54, S => {
    const J = i ? [[0, 8], [8, -30], [24, -42], [36, -20], [46, -12]] : [[0, 8], [5, -20], [20, -34], [38, -24], [50, -9]], H = J[4], r = [6.4, 5.2, 4.4, 4, 4.6];
    S.group(FLESH, { sm: 2 }, () => { for (let j = 0; j < 4; j++) S.cap(J[j][0], J[j][1], r[j], J[j + 1][0], J[j + 1][1], r[j + 1]); }); [1, 2, 3].forEach(j => S.group(FLESH, { z: 3, sm: 1 }, () => S.ell(J[j][0], J[j][1], r[j] + 1.4, r[j] + 1.2, 0)));
    S.group(FLESH, { z: 2, sm: 2 }, () => S.ell(H[0] + 2, H[1] + 2, 7.4, 5.4, 0.5)); [[-6, 3, -9, 9], [4, 0, 2, 9.4], [12, -5, 12, 8.4], [17, -5, 21, 7], [18, -9, 27, 5]].forEach((f, n) => { const x0 = H[0] + (n - 1) * 1.6, y0 = H[1] + 2; S.group(FLESH, { z: 5 + n * 0.6, sm: 1 }, () => { S.cap(x0, y0, 2.7, H[0] + f[0], H[1] + f[1], 2.5); S.cap(H[0] + f[0], H[1] + f[1], 2.6, H[0] + f[2], H[1] + f[3], 1.9); }); tooth(S, H[0] + f[2], H[1] + f[3], n ? 0.5 : 2.4, 7, 1.7, 0.6, 9); });
  }, Object.assign({ edge: RIM }, o));
  // a white moth seen from above and a little from the side: four wings, an eye on each, a small skull on its back; six beats
  const MW = { kind: 'plain', len: 3, amp: 0.3, ramp: ['#141a40', '#4c5690', '#8892c6', '#b8c2ea', '#dde3fb', '#f6f8ff', '#ffffff'] }, MF = { kind: 'plain', len: 3, amp: 0.3, ramp: ['#141a40', '#343c70', '#5e689e', '#8c96c8', '#b8c0e6', '#d8def6', '#ffffff'] }, MB = { kind: 'fur', len: 3, amp: 1, ramp: ['#141a40', '#4a5284', '#7e88b6', '#b4bcde', '#e2e6f8', '#ffffff', '#ffffff'] };
  const BEAT = [1, 0.78, 0.42, 0.14, 0.5, 0.86];
  const moth = (i, z, o) => sc('sdMoth' + i + '_' + (z || 1), 38, 38, 18, 20, S => {
    const z0 = z || 1; S.scale(z0, z0); const f = BEAT[i], side = (s, m, k, z) => { const P = (x, y) => [x + (1 - f) * -1.5, s * (1 + y * f * k)], pat = (ex, ey, r) => (x, y) => { if (z0 < 0.7) return x + (y * s) * 0.4 < -9 ? -0.3 : 0.1; const Y = (y * s - 1) / max(0.2, f * k), d = hyp(x - ex, Y - ey); return d < r * 0.45 ? 0.5 : d < r ? -0.62 : d < r + 1 ? 0.2 : (x * 0.5 + Y) > 12.4 || x < -11.4 ? -0.34 : abs(Y - 7 - x * 0.3) < 0.7 ? -0.16 : 0; };
      S.group(m, { z, sm: 0, pat: pat(-8, 5.4, 2) }, () => S.slab([P(-1, 0), P(-4, 7), P(-9, 10), P(-13.4, 8.4), P(-14.6, 4), P(-11, 1), P(-5, 0)], 1.2, 1)); S.group(m, { z: z + 2, sm: 0, pat: pat(-1, 9, 2.4) }, () => S.slab([P(4, 0), P(6, 5), P(6.4, 12), P(4.4, 17), P(0, 16), P(-5, 11.4), P(-5.4, 6.4), P(-2.4, 1.4)], 1.4, 1.2)); };
    side(-1, MF, 0.86, 0); side(1, MW, 1, 1); S.group(MB, { z: 7, sm: 1, tuft: 1 }, () => { S.cap(-9, 0.6, 1.5, -1, 0, 2.3); S.cap(-1, 0, 2.7, 4.4, 0, 2.5); }); S.px(4, -1.4, '#141a40'); S.px(4, 1.2, '#141a40'); S.px(2, 0, '#4a5284'); [-1, 1].forEach(q => { S.ln([[7, q], [10, q * 3], [13, q * 4]], '#b8c2ea', 1); S.px(10, q * 4, '#8892c6'); S.px(12, q * 5, '#8892c6'); });
  }, Object.assign({ edge: '#10163a' }, o));
  // his lantern, small: black iron, six panes, white wings asleep behind the glass. lit 0 or 1
  const lamp = (lit, o) => sc('sdLamp' + lit, 22, 30, 11, 3, S => {
    S.scale(0.82, 0.82);
    const I = ['#0a0a18', '#23263f', '#474c74', '#7e86b4']; S.ln([[-2, 3], [-2, 0], [2, 0], [2, 3]], I[3], 1); S.poly([[-2, 3], [2, 3], [4, 6], [-4, 6]], I[2]); S.poly([[-5, 6], [5, 6], [8, 10], [-8, 10]], I[1]); S.poly([[-3, 6], [0, 6], [-1, 10], [-6, 10]], I[2]); S.ln([[-8, 10], [7, 10]], I[3], 1);
    S.poly([[-6, 11], [6, 11], [5, 21], [-5, 21]], lit ? '#5a6ad0' : '#10142e'); if (lit) { S.poly([[-4, 12], [4, 12], [3, 20], [-3, 20]], '#aebcff'); S.poly([[-2, 13], [3, 13], [2, 19], [-2, 19]], '#f4f6ff'); [[-3, 13], [2, 15], [-2, 18]].forEach(q => { S.px(q[0], q[1], '#3a469c'); S.px(q[0] + 1, q[1] - 1, '#ffffff'); S.px(q[0] - 1, q[1] - 1, '#ffffff'); }); }
    S.ln([[-7, 11], [-6, 21]], I[0], 1); S.ln([[6, 11], [5, 21]], I[1], 1); S.ln([[-2, 11], [-2, 21]], I[0], 1); S.ln([[2, 11], [2, 21]], I[0], 1); S.poly([[-7, 21], [7, 21], [6, 24], [3, 26], [-3, 26], [-6, 24]], I[1]); S.ln([[-6, 21], [5, 21]], I[3], 1); S.px(0, 27, I[2]);
  }, Object.assign({ edge: '#04050e' }, o));
  // the cloak: two moth wings. w 0 (it hangs) ... 4 (spread); far: the one on the other side
  const CL = { kind: 'cloth', len: 5, amp: 0.8, ramp: ['#0c0e24', '#20243f', '#343a5c', '#4a5178', '#646c96', '#848cb6', '#b4bcde'] }, CF = { kind: 'cloth', len: 5, amp: 0.8, ramp: ['#0c0e24', '#14172e', '#22274a', '#323860', '#454c76', '#5c648e', '#7e86b0'] }, INK = { kind: 'cloth', len: 5, amp: 0.6, ramp: ['#0c0e24', '#0c0e22', '#14172e', '#1c2040', '#2a3056', '#3a4270', '#5a628e'] };
  const FW = [[[1, -1], [1, -1]], [[-5, 1], [-9, -13]], [[-10, 7], [-24, -27]], [[-15, 17], [-39, -35]], [[-19, 27], [-45, -33]], [[-15, 25.5], [-42, -22]], [[-14, 28], [-36, -16]], [[-9, 26], [-35, -11]], [[-6, 29], [-25, -5]], [[-1, 24], [-14, 1]], [[2, 9], [-2, 4]]], HW = [[[0, 2], [0, 1]], [[-7, 8], [-15, -2]], [[-13, 18], [-29, 0]], [[-15, 25], [-34, 6]], [[-11, 24], [-30, 13]], [[-9, 27], [-24, 15]], [[-3, 25], [-14, 14]], [[2, 12], [-2, 9]]];
  const wing = (w, far, o) => sc('sdWing' + w + (far ? 'f' : ''), 64, 84, 52, 44, S => {
    const k = w / 4, m = far ? CF : CL, T = P => P.map(q => [lerp(q[0][0], q[1][0], k), lerp(q[0][1], q[1][1], k)]), e1 = [lerp(-9, -28, k), lerp(14, -22, k)], e2 = [lerp(-8, -22, k), lerp(20, 6, k)], pat = (e, r) => (x, y) => { const d = Math.hypot(x - e[0], (y - e[1]) * 1.1), q = Math.hypot(x, y); if (d < r * 0.4) return 0.5; if (d < r) return INK; if (d < r + 1.2) return 0.3; const b = q / lerp(30, 54, k); return b > 0.86 ? -0.22 : b > 0.72 && b < 0.79 ? -0.3 : abs(Math.atan2(y, x) * 9 % 2) < 0.16 ? -0.14 : 0; };
    S.group(m, { z: 0, sm: 0, pat: pat(e2, 3) }, () => S.slab(T(HW), 2.4, 2.2)); S.group(m, { z: 3, sm: 0, pat: pat(e1, 4.6) }, () => S.slab(T(FW), 2.6, 2.6));
  }, Object.assign({ edge: far ? '#1c2250' : '#4c58b0' }, o));

  // ================= the robe =================
  // sewn over the legs of the rig, frame by frame, when a frame is first painted: a long blue robe that ends above the floor,
  // two bare feet under it that touch nothing, a grey hood lying on the shoulders, wide sleeves. It notes hands and shoulders
  const C = { skin: '#ead9dc', skinD: '#bda6b4', hair: '#dfe5fa', hairD: '#97a2d0', top: '#27316c', topD: '#171d44', arm: '#2e3a80', armD: '#1b2252', fore: '#36438f', foreD: '#1f2759', hand: '#eadade', handD: '#b29ca9', pants: '#222b60', pantsD: '#191f48', boots: '#232c61', bootsD: '#1a2049', belt: '#4a569c', chest: '#8e98c8', acc: '#aab2e0', accD: '#6a74a8', white: '#ffffff', eye: '#4a4a78', glow: '#ffffff' };
  const CA = Object.assign({}, C, { eye: '#ffffff', white: '#dfe9ff' }), LINE = { somni: '#0a0a1a', somni_aw: '#3a48a0' }, ROBE = ['#121740', '#1c2458', '#2a3576', '#5a68c4', '#8a5ad0'].map(num), GREY = ['#343a60', '#5a618c', '#848cb6', '#b4bcde'].map(num), FOOT = [num(C.skin), num(C.skinD)];
  const LEAN = n => (/^(run|dash)/.test(n) ? 9 : /^(air|jump|fall)/.test(n) ? 3 : /^(a\d|cast|special|launch)/.test(n) ? 2.6 : n === 'hurt' ? -4 : 1.2);
  function sew(id, c) {
    const s = art.sheets[id]; if (!s) return; const name = []; Object.keys(s.anims).forEach(k => s.anims[k].forEach(f => { name[f] = k; }));
    const LEG = new Set([c.pants, c.pantsD, c.boots, c.bootsD].map(num)), ARM = new Set([c.arm, c.armD, c.fore, c.foreD, c.hand, c.handD].map(num)), FORE = new Set([c.fore, c.foreD].map(num)), TOP = new Set([c.top, c.topD].map(num)), ink = num(/_aw/.test(id) ? LINE.somni_aw : LINE.somni), spot = s.sdSpot = [], neck = s.sdNeck = [];
    art.edit(s, (im, i) => {
      const w = im.width, h = im.height, d = im.data, fresh = [], at = (x, y) => { const k = (y * w + x) * 4; return x < 0 || y < 0 || x >= w || y >= h || !d[k + 3] ? -1 : d[k] << 16 | d[k + 1] << 8 | d[k + 2]; }, n = name[i] || 'idle', cut = (x, y) => { d[(y * w + x) * 4 + 3] = 0; };
      const set = (x, y, v) => { x = R(x); y = R(y); if (x < 1 || y < 1 || x > w - 2 || y > h - 2) return; const k = (y * w + x) * 4; d[k] = v >> 16; d[k + 1] = v >> 8 & 255; d[k + 2] = v & 255; d[k + 3] = 255; fresh.push([x, y]); };
      const find = v => { let m = 0, a = 0, b = 0, top = 1e9, tx = 0, tn = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) === v) { m++; a += x; b += y; if (y < top) { top = y; tx = 0; tn = 0; } if (y === top) { tx += x; tn++; } } return m ? { x: a / m, y: b / m, top, tx: tx / tn } : null; };
      const F = find(num(c.hand)), B = find(num(c.handD)), T = find(num(c.top)), rel = q => (q ? [q.x - s.ox, q.y - s.oy] : null); spot[i] = { f: rel(F), b: rel(B) }; neck[i] = T ? [T.tx - s.ox, T.top - s.oy] : null;
      if (n !== 'down') {
        let y0 = -1, y1 = -1, a = 0, m = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (LEG.has(at(x, y))) { if (y0 < 0) y0 = y; y1 = y; if (y < y0 + 3) { a += x; m++; } }
        if (y0 >= 0) {
          for (let y = y0; y < h; y++) for (let x = 0; x < w; x++) { const v = at(x, y); if (LEG.has(v) || (v === ink && y > y0 + 1 && ![at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some(q => ARM.has(q)))) cut(x, y); }
          let tb = 0, tx = 0, tm = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (TOP.has(at(x, y))) tb = y; for (let y = tb - 3; y <= tb; y++) for (let x = 0; x < w; x++) if (TOP.has(at(x, y))) { tx += x; tm++; }   // it hangs from his waist, whatever the legs do
          if (tm && abs(tx / tm - a / m) > 3) { a = tx; m = tm; y0 = min(y0, tb); } const cx = a / m, low = y1 - y0 < 13, yB = s.oy - (low ? 4 : 8), lean = low ? 3 : LEAN(n);
          for (let y = y0 - 1; y <= yB; y++) { const f = c1((y - y0) / max(1, yB - y0)), mid = cx - lean * Math.pow(f, 1.4), hw = lerp(low ? 5 : 4, low ? 9 : 7, f) + (f > 0.8 ? 0.6 * sin(i * 1.7 + y) : 0), x0 = R(mid - hw), x1 = R(mid + hw); for (let x = x0; x <= x1; x++) { const v = at(x, y); if (v !== -1 && v !== ink && !LEG.has(v)) continue; const u = (x - x0) / max(1, x1 - x0), fo = sin(u * 9 + f * 2 + i); set(x, y, x === x1 ? ROBE[3] : x === x0 && f > 0.3 ? ROBE[4] : u < 0.2 || fo < -0.55 ? ROBE[0] : fo > 0.6 ? ROBE[2] : ROBE[1]); } }
          const fxx = cx - lean * 1.1, foot = (dx, dy, v) => (lean > 7 ? [[0, 0], [-1, 0], [-1, 1], [-2, 1], [-3, 1], [-4, 2]] : [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [1, 3], [2, 3]]).forEach(q => { if (at(R(fxx + dx) + q[0], yB + 1 + dy + q[1]) === -1 || at(R(fxx + dx) + q[0], yB + 1 + dy + q[1]) === ink) set(R(fxx + dx) + q[0], yB + 1 + dy + q[1], FOOT[v]); }); if (!low) { foot(-4, 0, 1); foot(1, 0, 0); }
        }
        for (let y = h - 2; y > 0; y--) for (let x = 1; x < w - 1; x++) if (FORE.has(at(x, y)) && F && hyp(x - F.x, y - F.y) < 6.5) for (let j = 1; j < 4; j++) { const v = at(x, y + j); if (v === -1 || v === ink) set(x, y + j, j === 3 ? ROBE[3] : ROBE[1]); }   // a wide sleeve
      }
      if (T) { const X = T.tx, Y = T.top, face = new Set([num(c.skin), num(c.skinD), num(c.eye)]); [[-5, -2, 4, 1], [-6, -1, 6, 2], [-6, 0, 11, 2], [-5, 1, 11, 1], [-4, 2, 10, 0], [-5, 3, 4, 1], [-5, 4, 3, 0]].forEach(q => { for (let k = 0; k < q[2]; k++) { const v = at(R(X + q[0] + k), R(Y + q[1])); if (face.has(v) || ARM.has(v) || (q[1] < 0 && v !== -1 && v !== ink)) continue; set(X + q[0] + k, Y + q[1], GREY[k === 0 ? 3 : q[3]]); } }); }   // the hood, down
      if (n !== 'down') { const dead = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) === ink) { let near = 0; for (let j = -1; j < 2; j++) for (let i2 = -1; i2 < 2; i2++) { const v = at(x + i2, y + j); if (v !== -1 && v !== ink) near = 1; } if (!near) dead.push([x, y]); } dead.forEach(q => cut(q[0], q[1])); }   // scraps of the old legs' outline
      fresh.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => { const X = x + q[0], Y = y + q[1]; if (X < 0 || Y < 0 || X >= w || Y >= h || at(X, Y) !== -1) return; const k = (Y * w + X) * 4; d[k] = ink >> 16; d[k + 1] = ink >> 8 & 255; d[k + 2] = ink & 255; d[k + 3] = 255; }));
    });
  }
  const RIG = { head: 'somni', sc: 0.94, limb: 3, bulk: 4, outline: LINE.somni, c: C };
  const MINE = /^somni(_aw)?[+!]?$/, _bake = art.bake; art.bake = function (id) { const r = _bake.apply(this, arguments); if (MINE.test(id)) { try { sew(id, /_aw/.test(id) ? CA : C); } catch (e) { console.error('somni robe', e); } } return r; };
  TH.sheet(() => art.bake('somni_aw', Object.assign({}, RIG, { head: 'somni_aw', outline: LINE.somni_aw, c: Object.assign({}, CA) }), 'hero'));
  const grown = p => { const U = SW.ultGrand, u = p.state === 'ult' && p.ugrand && U && U.big ? p.ugrand.pl.len : 0; return u ? 1 + U.sprite * ease((p.st || 0) / 12) * (1 - ease(((p.st || 0) - (u - 10)) / 10)) : 1; };
  const part = (p, key, none, was) => { const q = was || p.thFrame, s = q && q.s && q.s[key], o = s && s[q.f], g = grown(p), h = (o && (o.f || o.b || (o.length && o))) || none; return [h[0] * g, h[1] * g]; };
  const spot = p => part(p, 'sdSpot', [12, -20]), nape = p => part(p, 'sdNeck', [-2, -26], p.sdSeen === undefined ? p.thFrame : p.sdSeen || {});   // the cloak is painted before him: it goes by the frame noted in the tick, so that a picture painted twice is the same picture

  // ================= the dark =================
  const fill = (ctx, x, y, rx, ry, c) => { if (rx < 1) return; for (let j = -ceil(ry); j <= ceil(ry); j++) { const q = 1 - j * j / ((ry + 0.5) * (ry + 0.5)); if (q <= 0) continue; const w = R(rx * Math.sqrt(q)); rect(ctx, c, R(x) - w, R(y) + j, w * 2, 1); } }, ceil = Math.ceil;
  // a hole in the floor with a night inside it: a cold rim, stars a long way down
  const well = (ctx, x, y, rx, t, o) => { o = o || {}; if (rx < 2) return; const ry = max(1.6, min(o.ry || 9, rx * 0.17)), Y = y + (o.dy === undefined ? 2 : o.dy), w = i => rx + sin(t * 0.13 + i * 2) * 1.4; fill(ctx, x, Y, w(0) + 2, ry + 1, '#1a1942'); fill(ctx, x, Y, w(0), ry, '#7f8ee6'); fill(ctx, x, Y + 1, w(1) - 2, ry - 0.8, '#2c3a94'); fill(ctx, x, Y + 1.6, w(2) - 4, ry - 1.8, '#0a0c2e'); fill(ctx, x, Y + 2.2, w(3) * 0.72, ry - 3, '#04041a'); for (let i = 0; i < rx / 6; i++) { const a = h2(i, 3) * PI * 2, q = Math.sqrt(h2(i, 4)) * 0.74, tw = (t * 0.06 + h2(i, 6)) % 1; if (ry > 3) rect(ctx, tw > 0.8 ? '#ffffff' : '#7f8ee6', x + cos(a) * rx * q, Y + 1.5 + sin(a) * ry * q * 0.7, 1, 1); } };
  // a night with stars rushing by: from (x0, y0) to (x1, y1), v how fast upward
  const night = (ctx, x0, y0, x1, y1, t, v) => { const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return; rect(ctx, '#05061c', x0, y0, w, h); rect(ctx, '#0a0e34', x0 + w * 0.16, y0, w * 0.68, h); rect(ctx, '#111a4c', x0 + w * 0.34, y0, w * 0.32, h); for (let i = 0; i < w * h / 190; i++) { const q = 0.5 + h2(i, 4), X = x0 + 2 + h2(i, 5) * (w - 4), Y = y0 + ((h2(i, 6) * h - t * v * q) % h + h) % h, l = max(1, v * q * 1.5); rect(ctx, q > 1.2 ? '#ffffff' : q > 0.8 ? '#aebcff' : '#5664bc', X, Y, 1, min(l, y1 - Y)); } };
  const haze = (ctx, x, y, r, c, a) => { r = R(r); const pic = TH.pic('sdHaze' + r + c, r * 2 + 4, r * 2 + 4, g => { g.fillStyle = c; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = hyp(i, j) / r; if (u >= 1) continue; const b = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][j & 3][i & 3] / 16; if ((1 - u) * (1 - u) * 1.15 > b) g.fillRect(i, j, 1, 1); } }, { outline: false }); TH.put(ctx, pic, x, y, 1, { a: a === undefined ? 1 : a }); };
  const flutter = (ctx, x, y, t, i, d, a, z) => { const b = (t >> 1) + i * 2; z = z || 0.84; if (a) haze(ctx, x, y, R(18 * z), '#8a98ec', 0.6 * a); blit(ctx, moth(b % 6, z), x, y, d); };
  const dust = (z, x, y, n, r, o) => show(z, x, y, 34, (ctx, sx, sy, t) => { for (let i = 0; i < n; i++) { const a = h2(i, 3) * PI * 2, v = r * (0.3 + h2(i, 4) * 0.9) * out(t / 26), l = 16 + h2(i, 5) * 18; if (t > l) continue; const X = sx + cos(a) * v + sin(t * 0.2 + i) * 2, Y = sy + sin(a) * v * 0.8 + t * t * 0.012; rect(ctx, DUST[t > l * 0.7 ? 0 : i % 3 ? 1 : 2], X, Y, t < l * 0.5 && i % 4 === 0 ? 2 : 1, 1); } }, o);
  // two small rows of teeth that shut on something: k 0 open, 1 shut
  const nip = (ctx, x, y, r, k, n) => { const g = r * 0.9 * (1 - k); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, b = r * 0.5 * Math.sqrt(1 - u * u * 0.7), X = x + u * r, l = r * (0.5 + h2(i, 4) * 0.4), w = r / n * 1.05; for (let j = 0; j < l; j++) { const q = w * (1 - j / l); rect(ctx, j > l - 2 ? '#ffffff' : '#e8e2ea', X - q, y - g - b + j, max(1, q * 2), 1); rect(ctx, j > l - 2 ? '#ffffff' : '#c8bfd0', X - q + w * 0.6, y + g + b - j, max(1, q * 2), 1); } } };

  // ================= the thing over his shoulder =================
  // (awakened) it stands in his shadow; for every skill it leans over and bites. T: the frame the teeth meet
  const lair = p => [p.x - p.face * 17, N.floorY(V.zone, p.x - p.face * 17, p.y - 2)], NECK = FLESH;
  const lean = (ctx, bx, by, hx, hy, d, c, t, g) => { const k = g || 1, P = TH.bez([bx, by + 4], [bx - d * 20, by - 34 * k], [hx - d * 44, hy - 6 + sin(t * 0.09) * 3], [hx - d * 20, hy + 7], 16); ctx.save(); ctx.beginPath(); ctx.rect(0, -80, SW.W, by + 83); ctx.clip(); TH.limb(ctx, P, 14, 11, NECK); blit(ctx, eel(c), hx, hy, d); ctx.restore(); };
  const rest = (p, t) => [p.x - p.face * 6, p.y - 64 + sin(t * 0.07) * 2.5];
  function chomp(p, z, dmg, o) {
    o = o || {}; const T = o.at || 13, d0 = p.face, f = foeOf(p), reach = 210; let x = p.x + d0 * 84, y = p.y - 26, home = rest(p, 0), got = false; const see = () => { if (f && !f.dead && abs(f.x - p.x) < reach) { x = f.x; y = max(p.y - 120, f.y - 22); } }; see();
    const pos = t => { const h = home, b = [h[0] - d0 * 12, h[1] - 8], k = t < T - 5 ? 0 : t <= T ? inn((t - T + 5) / 5) : t < T + 7 ? 1 : 1 - ease((t - T - 7) / 10), q = t < T - 5 ? ease(t / max(1, T - 5)) : 1, s = x >= h[0] ? 1 : -1; return [lerp(lerp(h[0], b[0], q), x - s * 26, k) + (t > T && t < T + 7 ? (t & 1 ? 2 : -2) : 0), lerp(lerp(h[1], b[1], q), y, k)]; };
    const v = show(z, p.x, p.y, T + 18, (ctx, sx, sy, t) => { const L = lair(p), q = pos(t), o1 = [sx - v.x, sy - v.y], s = x >= home[0] ? 1 : -1, c = t < T - 5 ? 1 - ease(t / max(1, T - 6)) : t < T - 1 ? 0 : t < T ? 0.5 : 1; well(ctx, L[0] + o1[0], L[1] + o1[1], 22, t); lean(ctx, L[0] + o1[0], L[1] + o1[1], q[0] + o1[0], q[1] + o1[1], s, c, t); if (t >= T && t < T + 4) { TH.star(ctx, x + o1[0], y + o1[1], 9, 34 - (t - T) * 5, 9, t * 0.4, got ? '#ffffff' : '#aebcff'); } }, {
      hurts: true, hz: { x, half: 22, at: T }, tick(q, g, zz) { home = rest(p, q.t); if (q.t < T - 4) { see(); q.hz.x = x; } if (q.t === max(1, T - 6)) sfx('roar'); if (q.t === T) { got = N.hit(x - 20, y - 20, 40, 42, dmg, { kx: (x >= p.x ? 1 : -1) * 2, ky: o.ky === undefined ? -3 : o.ky, stun: 26, srcX: p.x }) > 0; sfx('block'); if (got) { fx.shake(4, 7); dust(zz, x, y, 12, 30); } } } });
    v.sd = 'bite'; p.sdBusy = T + 18; return v;
  }

  // ================= U: Moths =================
  const moths = (p, z, dmg) => {
    const aw = awake(p), n = aw ? 8 : 5, each = aw ? dmg * 0.13 : dmg / 5, d = p.face; sfx('back');
    show(z, p.x, p.y, 22, (ctx, sx, sy, t) => { const h = spot(p), X = sx + d * h[0], Y = sy + h[1] + 11, r = t < 6 ? t * 2.4 : 15 - (t - 6) * 0.8; TH.star(ctx, X, Y, r * 0.3, r, 8, t * 0.06, '#5c68c0'); TH.star(ctx, X, Y, r * 0.24, r * 0.7, 8, t * 0.06 + 0.4, '#ffffff'); }, { on: p, while: v => v.t < 6 || p.state === 'cast' });
    z.shots.push(new N.Drive(p, 20 + n, (t, q, zz) => {
      p.pose = t < 6 ? ['charge', 0] : ['cast', t < 15 ? 1 : 2]; if (p.onGround) p.vx *= 0.7; else p.vy = min(p.vy, 0.5); if (t === 6) sfx('charge');
      for (let i = 0; i < n; i++) if (t === 7 + i) {
        const a0 = lerp(-2.15, 0.62, ((i * 3) % n) / (n - 1)), turn = 0.15 + h2(i, 4) * 0.05, h = spot(p); let a = a0;
        const s = N.shot(p, zz, 'mothdust', { x: p.x + d * h[0] * 0.8, y: p.y + h[1] + 9, vx: cos(a) * 4.6 * d, vy: sin(a) * 4.6, w: 15, h: 14, dmg: each, kx: 0.5, ky: -0.7, stun: 20, life: 110, ghost: true, paint: (c, x, y, s2) => { for (let k = 1; k < 5; k++) rect(c, k & 1 ? '#aab2e0' : '#5c68c0', x - s2.vx * k * 1.3 + sin(s2.t * 0.4 + k) * 2, y - s2.vy * k * 1.3 + cos(s2.t * 0.5 + k * 2) * 2, k < 3 ? 2 : 1, 1); flutter(c, x, y, s2.t, i, s2.vx < 0 ? -1 : 1, 1); },
          tick(s2) { const e = foeOf(p), t2 = s2.t, sp = t2 < 14 ? 4.7 - t2 * 0.16 : min(6.6, 2.5 + (t2 - 14) * 0.2); if (t2 > 9 && e && !e.dead) { const w = atan2(e.y - 22 - s2.y, (e.x - s2.x) * d); let q = w - a; while (q > PI) q -= PI * 2; while (q < -PI) q += PI * 2; a += max(-1, min(1, q / 0.6)) * (turn + max(0, t2 - 30) * 0.012); } const wob = sin(t2 * 0.42 + i * 1.9) * 0.34; s2.vx = cos(a + wob) * sp * d; s2.vy = sin(a + wob) * sp; const fy = p.y - 5; if (s2.y > fy && s2.vy > 0 && p.onGround) { s2.vy = -abs(s2.vy) * 0.4; } },
          onEnd(g, z2) { const b = foeOf(p), hit = this.hits > 0 && b && !b.dead, x = this.x, y = this.y; dust(z2, x, y, 7, 16); if (!hit) return; N.refund(p, -3); sfx('select'); const dx = max(-7, min(7, x - b.x)), dy = max(-36, min(-10, y - b.y)), D = dx < 0 ? 1 : -1; show(z2, b.x, b.y, 46, (c, X, Y, t2) => { if (t2 < 7) { nip(c, X + dx, Y + dy, 9, c1(t2 / 4), 5); return; } if (t2 > 38) { flutter(c, X + dx - D * (t2 - 38) * 2, Y + dy - (t2 - 38) * 3, t2, i, -D, 1 - (t2 - 38) / 8, 0.56); return; } blit(c, moth([0, 1, 0, 0, 1, 2, 1, 0][(t2 >> 2) % 8], 0.56), X + dx, Y + dy, D); }, { on: b }); } });   // it bites; then it sits there
        s.sd = 'moth'; if (!(i & 1)) sfx('select');
      }
    })); if (aw) chomp(p, z, dmg * 0.42, { at: 26 });
  };

  // ================= S+U: Sleepwalk =================
  // what he leaves behind on the floor: breath that lies there, and rime growing out of it
  const cold = (p, z, x0, x1, fy) => { const a = min(x0, x1), w = abs(x1 - x0); const v = show(z, a, fy, 96, (ctx, sx, sy, t) => {
      const k = c1(t / 10), g = 1 - c1((t - 74) / 22); for (let i = 0; i < w / 5; i++) { const X = sx + i * 5 + 2, u = h2(i, 3), H = (3 + u * 9) * out((t - i * 0.4) / 14) * g; if (H > 1) { TH.line(ctx, X, sy + 1, X + (h2(i, 5) - 0.5) * 5, sy - H, u > 0.6 ? 2 : 1, ['#5c68c0', '#dfe6ff'], { taper: 1 }); if (u > 0.55) { TH.line(ctx, X, sy - H * 0.45, X + 3, sy - H * 0.75, 1, '#ffffff'); TH.line(ctx, X, sy - H * 0.3, X - 3, sy - H * 0.6, 1, '#aebcff'); } } } rect(ctx, '#dfe6ff', sx, sy, w * k, 1); rect(ctx, '#7f8ee6', sx + 2, sy + 1, w * k - 4, 2);
      ctx.globalAlpha = 0.34 * g; for (let i = 0; i < w / 13; i++) { const X = sx + ((i * 13 + t * (0.3 + h2(i, 6) * 0.4)) % (w + 6)), q = 6 + h2(i, 8) * 7; fill(ctx, X, sy - 3 - h2(i, 7) * 6 - sin(t * 0.06 + i) * 2, q, 2.4, i & 1 ? '#aebcff' : '#dfe6ff'); } ctx.globalAlpha = 1;
    }, { tick(q) { const e = foeOf(p); if (q.t < 74 && e && !e.dead && e.onGround && e.x > a - 6 && e.x < a + w + 6 && abs(e.y - fy) < 8) TH.slow(TH.foe(p), 8); } }); v.sd = 'cold'; };
  const sleepwalk = (p, z, dmg) => {
    const aw = awake(p), d = p.face, e = N.ahead(p, z, 215), x0 = p.x, far = e ? abs(e.x - p.x) + 46 : 132, hs = new Set(), fy = N.floorY(z, p.x, p.y), Q = [], A = 5, B = 20; let q0 = null, hit = false; sfx('back');
    show(z, p.x, p.y, 40, (ctx, sx, sy, t) => { if (!q0) return; const n = Q.length; Q.forEach((q, i) => { const age = t - q[2]; if (age > 20 || (n - 1 - i) % 2) return; TH.stamp(ctx, q0, sx + q[0] - p.x, sy + q[1] - p.y, [GHOST[0], GHOST[1], GHOST[2], GHOST[3]], { a: 0.62 * (1 - age / 20), d }); }); if (t >= A && t < B + 1) { blit(ctx, wing(3, 1), sx - d * 1, sy - 28, d, 0.5); blit(ctx, wing(4, 0), sx - d * 3, sy - 26, d, 0.7); TH.stamp(ctx, q0, sx, sy, GHOST, { a: 0.86, d }); for (let i = 0; i < 3; i++) { const u = (t * 0.1 + i / 3) % 1; flutter(ctx, sx - d * (16 + u * 40), sy - 14 - i * 11 + sin(t * 0.5 + i * 2) * 4, t, i, d, 0, 0.56); } } }, { on: p });
    z.shots.push(new N.Drive(p, 28, (t, q, zz) => {
      p.iframes = max(p.iframes || 0, t < B + 2 ? 4 : 0); p.vx = 0; if (!p.onGround) { const f = foeOf(p); p.vy = t < B && f && f.y > p.y + 2 ? min(5, (f.y - p.y) / max(1, B - 6 - t)) : min(p.vy, 0.2); } p.pose = t < A ? ['charge', 0] : t < B ? ['run', 2] : ['idle', 0];
      if (t === A - 1) { const s = TH.snap(p); q0 = s && s.s ? { s: s.s, f: (s.s.anims.run || s.s.anims.idle)[2] || s.f, d } : s; sfx('dash'); }
      if (t >= A && t < B) { p.thHide = 2; const w = far * (ease((t + 1 - A) / (B - A)) - ease((t - A) / (B - A))); for (let i = 0; i < w; i++) if (!N.slide(p, zz, d, min(1, w - i))) break; Q.push([p.x, p.y, t]); const f = foeOf(p); if (!hit && f && abs(f.x - p.x) < 15 && abs(f.y - p.y) < 40) { hit = N.hit(p.x - 14, p.y - 36, 28, 36, dmg, { kx: 0, ky: -1, stun: 28, hitSet: hs, srcX: p.x - d * 20 }) > 0; if (hit) { sfx('shard'); TH.slow(TH.foe(p), 44); TH.coat(f, 30, GHOST, { grow: 46, edge: '#ffffff' }); dust(zz, f.x, f.y - 22, 16, 34); if (aw) chomp(p, zz, dmg * 0.55, { at: 16 }); } } }
      if (t === B) { const f = foeOf(p); if (f && !f.dead && abs(f.x - p.x) < 20 && abs(f.y - p.y) < 30) N.slide(p, zz, -d, 34); if (p.onGround || fy - p.y < 60) cold(p, zz, x0, p.x, fy); if (aw && !hit) chomp(p, zz, dmg * 0.55, { at: 13 }); }
    }));
  };

  // ================= I: Nightmare =================
  // T frames of soft floor under somebody; then it is there, open; ten frames later it shuts; it chews; it spits
  function rise(p, z, T, dmg, x) {
    const fy = N.floorY(z, x, p.y - 4), h1 = new Set(), h3 = new Set(), side = p.face; let got = null; const SH = 10, SP = 23, END = 46;
    const v = show(z, x, fy, T + END, (ctx, sx, sy, t) => {
      const k = t - T, w = (k < 0 ? 12 + 46 * out(t / (T * 0.7)) : 62) * (1 - ease((k - 34) / 11)); well(ctx, sx, sy, w, t, { ry: 10 }); ctx.beginPath(); ctx.rect(0, -90, SW.W, sy + 95); ctx.clip();
      const ar = k < 34 ? out((t - T * 0.35) / 7) : 1 - ease((k - 34) / 8); if (ar > 0) [-1, 1].forEach(s => { const j = k < 0 && ((t >> 2) + s) % 3 === 0 ? 1 : 0; blit(ctx, arm(j), sx + s * (w * 0.5 + 6), sy + 6 + 62 * (1 - ar), s); });
      if (k < 0) { const b = c1((t - T * 0.4) / 4); if (b > 0 && (t < T - 6 || t > T - 4)) [-1, 1].forEach(s => { const X = sx + s * 15, Y = sy - 1; fill(ctx, X, Y, 6 * b, 2.6 * b, '#2c357e'); fill(ctx, X, Y, 3.6 * b, 1.6 * b, '#ffffff'); }); for (let i = 0; i < 7; i++) { const u = (t * 0.05 + h2(i, 5)) % 1; rect(ctx, i & 1 ? '#aebcff' : '#5c68c0', sx + (h2(i, 6) - 0.5) * w * 1.5, sy - u * 30, 1, 2 + u * 3); } return; }
      const c = k < 7 ? 0 : k < 8 ? 0.25 : k < 9 ? 0.5 : k < SH ? 0.75 : k < SP ? 1 : k < SP + 5 ? 0.5 : 1, up = k < 5 ? 146 * (1 - out((k + 1) / 5)) : k > 30 ? inn((k - 30) / 14) * 150 : 0, X = sx + (k > SH && k < SP ? sin((k - SH) * 1.5) * 4 : 0), Y = sy + 8 + up + (k >= SH && k < SH + 3 ? 4 : 0), o = k === SH || k === SH + 1 ? { mono: '#e4eaff' } : undefined;
      blit(ctx, face(c, 0, o), X, Y, side); if (got && !got.p.dead && k < SH) TH.stamp(ctx, TH.snap(got.p), sx + (got.p.x - x), sy + (got.p.y - fy), null); blit(ctx, face(c, 1, o), X, Y, side);
      if (k >= SH && k < SH + 7) for (let i = 0; i < 9; i++) { const a = -PI * (0.08 + i / 9.5), r = 46 + (k - SH) * 9, l = 20 - (k - SH) * 2; TH.line(ctx, sx + cos(a) * r, sy - 34 + sin(a) * r * 0.8, sx + cos(a) * (r + l), sy - 34 + sin(a) * (r + l) * 0.8, 3, ['#5c68c0', '#ffffff'], { taper: 1 }); }
      if (k > SH && k < SP + 6) for (let i = 0; i < 6; i++) { const u = ((k * 0.11 + h2(i, 4)) % 1), q = 24 + i * 6; rect(ctx, i & 1 ? '#e2a0c4' : '#ffe4f0', X + (i & 1 ? 1 : -1) * q, Y - 40 + u * u * 34, 2, 2 + u * 4); }   // it drools
    }, { hurts: true, hz: { x, half: 30, at: T }, tick(q, g, zz) {
      const k = q.t - T, f = TH.foe(p); if (k < -11) { const e = N.nearest(zz, x, p.y - 16, 190), to = e ? max(p.x - 190, min(p.x + 190, e.x)) : x; x += max(-6, min(6, to - x)); q.x = q.hz.x = x; } if (q.t === 3) sfx('charge'); if (k === -9) sfx('land');
      if (k === 0) { sfx('roar'); sfx('explode'); fx.shake(5, 9); }
      if (k === 2 && f && !f.p.dead && N.hit(x - 25, fy - 84, 50, 86, dmg * 0.3, { kx: 0, ky: -0.8, stun: 36, hitSet: h1, srcX: p.x }) && f.p.state === 'hurt' && !f.heldBy) got = f;
      if (got) { const b = got.p; if (b.dead || got.heldBy || b.state !== 'hurt') got = null; else if (k < SP) { b.x += (x - b.x) * 0.4; b.y += (fy - 14 - b.y) * 0.4; b.vx = b.vy = 0; b.onGround = false; b.st = min(b.st, 6); if (k >= SH) b.thHide = 2; } }
      if (k === SH) { sfx('heavy'); sfx('block'); fx.shake(11, 16); G.hitstop = max(G.hitstop, 5); N.hit(x - 28, fy - 74, 56, 75, dmg * 0.4, { kx: 0, ky: -0.6, stun: 36, hitSet: h3, heavy: true, srcX: p.x }); } if (k === SH + 5 || k === SH + 10) sfx('block');
      if (k === SP) { if (got) { const b = got.p; b.thHide = 0; b.y = fy - 40; sfx('burst'); N.hurt(zz.ents[0], dmg * 0.3, { kx: side * 3.4, ky: -5.4, stun: 32, heavy: true, srcX: p.x }); dust(zz, x, fy - 44, 18, 40); } got = null; }
    } }); v.sd = 'maw'; return v;
  }
  const nightmare = (p, z, dmg) => {
    const aw = awake(p), d = p.face, e = N.ahead(p, z, 200); sfx('back'); rise(p, z, 20, aw ? dmg * 0.94 : dmg, e ? max(p.x - 190, min(p.x + 190, e.x)) : p.x + d * 90); if (aw) chomp(p, z, dmg * 0.34, { at: 62, ky: -3 });
    z.shots.push(new N.Drive(p, 36, t => { p.vx *= 0.7; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 12 ? ['launcher', 0] : t < 26 ? ['cast', 2] : ['charge', 1]; }));
  };

  // ================= S+I: Falling Dream =================
  const falling = (p, z, dmg) => {
    const d = p.face, e = N.ahead(p, z, 112), x = e ? p.x + d * max(18, min(104, abs(e.x - p.x))) : p.x + d * 60, fy = N.floorY(z, x, p.y - 4), hs = new Set(), T = 13; let hit = false; sfx('back');
    const v = show(z, x, fy, 34, (ctx, sx, sy, t) => { const w = 30 * out(t / T) * (1 - ease((t - 22) / 10)); well(ctx, sx, sy, w, t, { ry: 8 }); for (let i = 0; i < 9; i++) { const u = (t * 0.07 + h2(i, 5)) % 1; if (w > 12) rect(ctx, i & 1 ? '#ffffff' : '#7f8ee6', sx + (h2(i, 6) - 0.5) * w * 1.6, sy - 2 + 2 * u - (1 - u) * 26, 1, 3 + (1 - u) * 4); } }, { hurts: true, hz: { x, half: 26, at: T } }); v.sd = 'hole';   // everything near it leans down into it
    z.shots.push(new N.Drive(p, 32, (t, q, zz) => { p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 9 ? ['charge', 0] : ['launcher', t < 22 ? 0 : 2]; if (t === 8) sfx('charge'); if (t >= T && t <= T + 4 && !hit) hit = N.hit(x - 22, fy - 10, 44, 11, dmg, { kx: 0, ky: 0, stun: 30, hitSet: hs, srcX: p.x }) > 0; }));
  };
  const FALLT = 17, LAND = 34, FALL = {
    body: q => { const t = q.h.t; return { clip: 1, hide: (t > 12 && t < FALLT) || (q.h.deep && t > LAND - 9), rot: t < 13 ? sin(t * 0.7) * 0.2 : (t - FALLT) * 0.34, sy: t > FALLT ? 1.08 : 1 }; },
    catch(q) {
      const h = q.h, z = G.zone; h.X0 = h.qx; sfx('charge'); sfx('back'); if (!awake(h.a.p)) return; h.k *= 1.62; h.d = DEEP; h.deep = 1; const x = h.qx, side = h.dir, fy = h.fy;
      const v = show(z, x, fy, 66, (ctx, sx, sy, t) => { const k = t - (LAND - 13); if (k < 0) return; const up = k < 7 ? 140 * (1 - out((k + 1) / 7)) : k > 32 ? inn((k - 32) / 12) * 150 : 0, c = k < 13 ? 0 : k < 14 ? 0.5 : k < 25 ? 1 : k < 30 ? 0.5 : 1, X = sx + (k > 13 && k < 25 ? sin(k * 1.5) * 4 : 0), Y = sy + 8 + up + (k > 12 && k < 16 ? 5 : 0), o = k === 13 || k === 14 ? { mono: '#e4eaff' } : undefined; well(ctx, sx, sy, 62 * c1(k / 5) * (1 - ease((k - 34) / 10)), t, { ry: 10 }); ctx.beginPath(); ctx.rect(0, -90, SW.W, sy + 95); ctx.clip(); blit(ctx, face(c, 0, o), X, Y, side); const f = foeOf(h.a.p); if (f && k < 13) TH.stamp(ctx, TH.snap(f), sx + f.x - x, sy + f.y - fy, null, { rot: k * 0.3 }); blit(ctx, face(c, 1, o), X, Y, side); if (k >= 13 && k < 20) for (let i = 0; i < 9; i++) { const a = -PI * (0.08 + i / 9.5), r = 46 + (k - 13) * 9, l = 20 - (k - 13) * 2; TH.line(ctx, sx + cos(a) * r, sy - 34 + sin(a) * r * 0.8, sx + cos(a) * (r + l), sy - 34 + sin(a) * (r + l) * 0.8, 3, ['#5c68c0', '#ffffff'], { taper: 1 }); } });
      v.sd = 'bite'; v._sk = null; const L = z.shots, i = L.indexOf(v); if (L !== h.a.shots && i >= 0) { L.splice(i, 1); h.a.shots.push(v); }   // while a blow lands the lists are the victim's
    },
    back(ctx, q) {
      const t = q.h.t, X = q.X0 === undefined ? q.X : q.X0, k = out((t - 11) / 5), o = 1 - ease((t - LAND + 4) / 6); if (t < 20) well(ctx, X, q.FY, 32 * (t < 10 ? 1 : 1 - ease((t - 10) / 7)), t, { ry: 9 });
      if (t > 11) { const w = 34 * k; ctx.globalAlpha = 1; night(ctx, X - w, 0, X + w, q.FY + 1, t, 15); for (let y = 0; y < q.FY; y += 6) { const u = sin(y * 0.09 + t * 0.4) * 2; rect(ctx, '#7f8ee6', X - w - 1 + u, y, 2, 6); rect(ctx, '#7f8ee6', X + w - 1 + u, y, 2, 6); rect(ctx, '#2c3a94', X - w - 4 + u, y, 3, 6); rect(ctx, '#2c3a94', X + w + 1 + u, y, 3, 6); } fill(ctx, X, 4, w + 8, 9, '#7f8ee6'); fill(ctx, X, 3, w + 4, 7, '#04041a'); } void o;
    },
    front(ctx, q) { const t = q.h.t, X = q.X; if (t < 13) for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + t * 0.2, r = 30 - t * 1.6; rect(ctx, i & 1 ? '#ffffff' : '#7f8ee6', X + cos(a) * r, q.FY - 4 + sin(a) * 5 - (12 - t), 2, 3); } if (t > FALLT) for (let i = 0; i < 8; i++) { const x = X + (h2(i, 3) - 0.5) * 34, l = 26 + h2(i, 4) * 40; TH.line(ctx, x, q.Y - 46 - h2(i, 6) * 20, x, q.Y - 46 - l, i & 1 ? 2 : 1, ['#5c68c0', '#ffffff'], { taper: 1 }); } },
    tick(q, i) { if (i === 0) sfx('swing'); if (i === 1) sfx(q.h.deep ? 'roar' : 'dash'); if (i === 2) { sfx('heavy'); sfx('block'); fx.shake(12, 16); G.hitstop = max(G.hitstop, 5); } if (i === 3) sfx('block'); },
    out(q) {
      const h = q.h, z = G.zone, x = h.qx, fy = h.fy; sfx('explode'); sfx('heavy'); fx.shake(13, 18); fx.flash('#aebcff', 4); burst(z, x, fy - 8, { r: 34, n: 16, cols: DUST, chip: 'line', up: 20 });
      show(z, x, fy, 44, (ctx, sx, sy, t) => { const g = 1 - ease((t - 26) / 18); ctx.globalAlpha = g; TH.cracks(ctx, sx, sy, 110, c1(t / 5), '#04041a', '#7f8ee6'); ctx.globalAlpha = 1; for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, v = 1.4 + h2(i, 3) * 3.4, X = sx + s * (6 + v * t * (1 - t / 110)), Y = sy - (4.4 + h2(i, 4) * 4.4) * t * 0.62 + t * t * 0.105, r = 3 + h2(i, 5) * 5; if (Y > sy + 4 || t < 1) continue; const a = t * 0.2 * s + i; ctx.fillStyle = i % 3 ? '#0a0e34' : '#7f8ee6'; ctx.beginPath(); for (let j = 0; j < 4; j++) { const b = a + j * PI / 2, q2 = r * (j & 1 ? 0.6 : 1.3); ctx[j ? 'lineTo' : 'moveTo'](R(X + cos(b) * q2), R(Y + sin(b) * q2)); } ctx.closePath(); ctx.fill(); if (i % 3) rect(ctx, '#ffffff', X, Y, 1, 1); } TH.puffs(ctx, sx, sy - 4, 40, t / 30, ['#2c3568', '#7f8ee6', '#dfe6ff'], { n: 10, flat: 0.3, rise: 10 }); });   // pieces of the night
    }
  };
  const FINGER = t => (t < 12 ? ['launcher', 0] : t < 26 ? ['launcher', 1] : t < LAND - 2 ? ['launcher', 2] : ['sweep', 1]);

  // ================= W+O: Lullaby =================
  // a slow ring of light with an eye in it that is closing
  const hush = (ctx, x, y, r, t, d, a) => { const w = r * (0.42 + 0.05 * sin(t * 0.2)), h = r; ctx.globalAlpha = 0.16 * a; fill(ctx, x, y, w, h, '#7f8ee6'); ctx.globalAlpha = a; TH.oval(ctx, x, y, w + 2, h + 2, '#2c3a94', 4); TH.oval(ctx, x, y, w, h, '#8a98ec', 3); TH.oval(ctx, x + d, y - 1, w - 1, h - 1, '#ffffff', 1); for (let i = 0; i < 7; i++) { const q = t * 0.05 + i / 7 * PI * 2; rect(ctx, i & 1 ? '#ffffff' : '#aebcff', x + cos(q) * (w + 6), y + sin(q) * (h + 6), 2, 2); } const L = w * 0.66; for (let i = -4; i <= 4; i++) { const u = i / 4, Y = y + (1 - u * u) * 5; rect(ctx, '#ffffff', x + u * L - 1, Y, 3, 2); if (i % 2 === 0) TH.line(ctx, x + u * L, Y + 2, x + u * L * 1.3, Y + 7 - abs(u) * 2, 1, '#dfe6ff'); } ctx.globalAlpha = 1; };
  // what he sees in his sleep: a small sky over his head; something is in it, and it comes nearer
  function dream(p, z, f, dmg, aw) {
    const b = f.p, n0 = f.thSleep || 80; let last = n0, end = 0; sfx('level');
    const v = show(z, b.x, b.y, n0 + 24, (ctx, sx, sy, t) => {
      const k = out(t / 10), X = sx, Y = sy - 93, r = 28 * k; if (end) { const u = t - end; if (u > 14) return; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, q = r * (1 + u * 0.11); rect(ctx, i % 3 ? '#7f8ee6' : '#ffffff', X + cos(a) * q, Y + sin(a) * q * 0.86 + u * u * 0.08, 3 - u * 0.16, 3 - u * 0.16); } if (end < 0) return; return; }
      const u = t / n0; [[-9, 50, 2.6], [-7, 38, 4]].forEach(q => { fill(ctx, X + q[0] * k, Y + q[1], q[2] + 1, q[2] + 1, '#7f8ee6'); fill(ctx, X + q[0] * k, Y + q[1], q[2] - 0.4, q[2] - 0.4, '#0a0c2e'); }); fill(ctx, X, Y, r + 2, r * 0.86 + 2, '#1a1942'); fill(ctx, X, Y, r + 1, r * 0.86 + 1, '#8a98ec'); fill(ctx, X, Y, r - 1, r * 0.86 - 1, '#0a0c2e'); if (k < 1) return;
      ctx.beginPath(); ctx.rect(X - 27, Y - 24, 54, 48); ctx.clip(); for (let i = 0; i < 14; i++) { const a = h2(i, 3) * PI * 2, q = Math.sqrt(h2(i, 4)) * 22; rect(ctx, (t >> 3) % 5 === i % 5 ? '#ffffff' : '#5c68c0', X + cos(a) * q, Y + sin(a) * q * 0.8, 1, 1); }
      const m = ease((u - 0.2) / 0.75); if (m <= 0.02) { fill(ctx, X + 9, Y - 8, 5, 5, '#dfe6ff'); return; } const s = 0.12 + 0.24 * m, c = u > 0.93 ? 0.5 : 1; blit(ctx, face(c, 0), X, Y + 22 + (1 - m) * 14, 1, 1, s, s); blit(ctx, face(c, 1), X, Y + 22 + (1 - m) * 14, 1, 1, s, s);
    }, { on: b, tick(q, g, zz) {
      if (end) return; const s = f.thSleep || 0; if (aw && s === 12) chomp(p, zz, dmg * 0.5, { at: 13 }); if (s > 0) { if (b.y >= N.floorY(zz, b.x, b.y - 2) - 1) b.vx = 0; last = s; return; } end = q.t; q.life = min(q.life || 1e9, q.t + 16);
      if (last > 1 || b.dead) { dust(zz, b.x, b.y - 93, 20, 40); return; } sfx('roar'); sfx('block'); N.hurt(zz.ents[0], dmg, { kx: 0.6 * -(b.face || 1), ky: -3.4, stun: 24, srcX: p.x }); show(zz, b.x, b.y - 24, 13, (c, X, Y, t) => { nip(c, X, Y, 25, c1(t / 4), 8); if (t > 3 && t < 8) TH.star(c, X, Y, 8, 40 - t * 3, 10, t * 0.3, '#ffffff'); }, { on: null }); dust(zz, b.x, b.y - 26, 16, 34);
    } }); return v;
  }
  const lullaby = (p, z, dmg) => {
    const aw = awake(p), d = p.face, n = aw ? 4 : 3, hs = new Set(); let done = false; sfx('back');
    const ring = zz => {
      const x0 = p.x + d * 12, y0 = p.y - 21; sfx('level'); const v = show(zz, x0, y0, 86, (ctx, sx, sy, t, q) => hush(ctx, sx, sy + sin(t * 0.12) * 2, 9 + 15 * out(t / 12), t, d, q.fade ? max(0, 1 - q.fade / 10) : min(1, (86 - t) / 14)), { hurts: true, hz: { x: x0, half: 14, at: 0 }, tick(q, g, z2) {
        q.x += d * (2.5 + min(0.8, q.t * 0.02)); q.hz.x = q.x; if (q.fade) { if (++q.fade > 10) q.gone = true; return; } if (done || q.t < 2) return; const f = TH.foe(p); if (!f || f.p.dead) return;
        if (N.hit(q.x - 7, y0 - 14, 14, 34, dmg * 0.25, { kx: 0, ky: 0, stun: 20, hitSet: hs, srcX: p.x }) > 0) { q.fade = 1; done = true; if (f.p.state === 'hurt' && !f.heldBy && TH.sleep(f, 80)) dream(p, z2, f, dmg * 0.75, aw); }
      } }); v.sd = 'ring';
    };
    z.shots.push(new N.Drive(p, 40, (t, q, zz) => { p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.35); p.pose = t % 13 < 6 ? ['launcher', 1] : ['cast', 1]; if (t % 11 === 8 && (t - 8) / 11 < n) ring(zz); }));
  };

  // ================= asleep on his feet =================
  const WARM = []; [0, 0.25, 0.5, 0.75, 1].forEach(c => { WARM.push(() => face(c, 0), () => face(c, 1), () => eel(c)); }); [0, 1].forEach(i => WARM.push(() => arm(i))); [0, 1, 2, 3, 4].forEach(w => WARM.push(() => wing(w, 0), () => wing(w, 1))); for (let i = 0; i < 6; i++) WARM.push(() => moth(i, 0.84), () => moth(i, 0.56));
  const still = p => p.state === 'idle' && p.onGround !== false && abs(p.vx || 0) < 0.3 && !p.pose, dozing = p => (p.sdStill || 0) >= 42 && !(p.sdCd > 0);
  const trait = {
    tick(p, g, z) {
      p._winFx = true; p.sdSeen = p.thFrame || null; if (WARM.length) WARM.shift()(); if (p.sdCd > 0) p.sdCd--; if (p.sdBusy > 0) p.sdBusy--; p.sdStill = still(p) ? (p.sdStill || 0) + 1 : 0; const w = p.state === 'idle' ? (awake(p) ? 2.6 : 0.2) : p.state === 'run' ? 1.4 : p.state === 'hurt' || p.state === 'down' ? 1 : /^(jump|fall|airatk|dash)$/.test(p.state) ? 4 : awake(p) ? 3 : 0.9; p.sdW = lerp(p.sdW === undefined ? 1 : p.sdW, w, 0.2);
      if (p.modeT > 0 && p.state !== 'ult') { const e = foeOf(p); if (e && !e.dead && abs(e.x - p.x) < 92 && abs(e.y - p.y) < 70) TH.slow(TH.foe(p), 5); } void g; void z;
    },
    hurt(p, atk, g) {
      if (!dozing(p) || awake(p) || (atk && atk.unblockable)) return null; p.sdCd = 300; p.sdStill = 0; p.iframes = max(p.iframes || 0, 16); const z = g.zone, x = p.x, y = p.y, q = TH.snap(p), d = p.face; sfx('back'); dust(z, x, y - 22, 16, 30); show(z, x, y, 20, (ctx, sx, sy, t) => { [1, 2, 3].forEach(i => TH.stamp(ctx, q, sx - d * i * t * 0.9, sy - i * t * 0.3, GHOST, { a: 0.7 * (1 - t / 20) / i, d })); }); p.thHide = 9; show(z, x, y, 9, (ctx, sx, sy, t) => { if (t & 1) return; TH.stamp(ctx, q, sx, sy, GHOST, { a: 0.6, d }); }, { on: p }); return 'none';
    }
  };
  // the last blow of his chain: the lantern in a wide arc, and what falls out of it
  const fin = (p, z, d) => {
    const f = p.face; sfx('heavy'); show(z, p.x, p.y, 18, (ctx, sx, sy, t) => { const k = out(t / 6), a0 = lerp(2.4, 2.4 - 3.1 * k, c1((t - 6) / 9)), a1 = 2.4 - 3.1 * k; for (let r = 0; r < 4; r++) { const P = []; for (let i = 0; i <= 14; i++) { const a = lerp(a0, a1, i / 14); P.push([sx + f * (4 + cos(a) * (30 + r * 4)), sy - 22 - sin(a) * (28 + r * 3)]); } for (let i = 1; i < P.length; i++) TH.line(ctx, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], r === 3 ? 1 : 4 - r, ['#1a1942', '#3a48a0', '#aebcff', '#ffffff'][r]); } if (t < 13) blit(ctx, lamp(1), sx + f * (4 + cos(a1) * 33), sy - 26 - sin(a1) * 31, f); for (let i = 0; i < 4; i++) { const u = t - 4 - i; if (u > 0) flutter(ctx, sx + f * (30 + u * (2 + h2(i, 3) * 2)), sy - 14 - i * 11 - u * (h2(i, 4) - 0.3), t, i, f, 0.6, 0.56); } }, { on: p });
    burst(z, p.x + f * 32, p.y - 22, { r: 20, n: 10, cols: DUST, chip: 'line' }); N.hit(p.x + (f > 0 ? 2 : -50), p.y - 46, 48, 48, d, { kx: f * 5, ky: -3.4, stun: 30, heavy: true, srcX: p.x });
  };

  const draw = {
    before(ctx, p, x, y) {
      if (p.thHide > 0 || p.dead) return; const t = p.t || 0, d = p.face, st = p.state, g = grown(p), low = st === 'down', aw = awake(p), Nk = nape(p); if (p.onGround !== false && !low) well(ctx, x, y, 15 * g, t, { ry: 3, dy: 1 });
      if (aw && st !== 'ult' && !(p.sdBusy > 0)) { const L = lair(p), r = rest(p, t), c = (t % 90) < 8 ? 0.75 : 1; well(ctx, x + L[0] - p.x, y + L[1] - p.y, 22, t); lean(ctx, x + L[0] - p.x, y + L[1] - p.y, x + r[0] - p.x, y + r[1] - p.y, d, c, t); }
      if (low) return; const w = max(0, min(4, R((p.sdW === undefined ? 1 : p.sdW) + sin(t * (st === 'idle' ? 0.05 : 0.3)) * (p.onGround === false ? 0.9 : 0.45)))), X = x + d * (Nk[0] - 1), Y = y + Nk[1] + 1; const q = g * 0.9; blit(ctx, wing(w, 1), X + d * 4 * g, Y - 1, d, 1, q, q); blit(ctx, wing(w, 0), X, Y, d, 1, q, q);
    },
    after(ctx, p, x, y) {
      const t = p.t || 0, d = p.face, st = p.state, g = grown(p); if (p.thHide > 0 || p.dead || st === 'down') return; const h = spot(p), sw = max(-3, min(3, -(p.vx || 0) * 0.7)) + sin(t * 0.06) * 0.8, X = x + d * h[0] + sw * 0.6, Y = y + h[1] + 1, lit = p.sdOut ? 0 : 1;
      if (lit) { ctx.save(); ctx.beginPath(); ctx.rect(0, -40, SW.W, max(Y + 24 * g, y + 1) + 40); ctx.clip(); haze(ctx, X, Y + 13 * g, 23 * g, '#7f8ee6', 0.7); ctx.restore(); } blit(ctx, lamp(lit), X, Y, d, 1, g, g);
      if (dozing(p) && st === 'idle' && !awake(p)) { const k = min(1, (p.sdStill - 42) / 10); for (let i = 0; i < 3; i++) { const u = ((t + i * 22) % 66) / 66; ctx.globalAlpha = k * (1 - u) * 0.8; TH.oval(ctx, x, y - 20, 12 + u * 16, 22 + u * 12, '#8a98ec', 1, { sk: 6, a: t * 0.02 }); } ctx.globalAlpha = 1; blit(ctx, moth((t % 70) < 8 ? 2 : (t % 70) < 14 ? 1 : 0, 0.56), x - d * 5, y - 37, d); }   // one of them has settled on his shoulder
      if (V && V.f && V.winner >= 0 && V.f[V.winner] && V.f[V.winner].p === p && (V.phase === 'ko' && V.t > 40 || V.phase === 'result' || V.phase === 'duelEnd')) for (let i = 0; i < 9; i++) { const u = (SW.frame * 0.009 + i / 9) % 1, a = u * 7 + i * 2.4; flutter(ctx, x + cos(a) * (10 + u * 34), y - 12 - u * 88, SW.frame, i, sin(a) > 0 ? -1 : 1, 1 - u, 0.56); }   // he has won: they all come out of the lantern (instead of the game's sparks, which use up the fight's chance while drawing)
      if (p.modeT > 0) { ctx.globalAlpha = 0.5; TH.oval(ctx, x, y, 90, 7, '#7f8ee6', 1, { sk: 7, a: t * 0.02 }); ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) { const a = t * 0.045 + i / 6 * PI * 2, r = 38 + 16 * sin(t * 0.03 + i * 2); flutter(ctx, x + cos(a) * r, y - 26 + sin(a) * 20 + sin(t * 0.11 + i) * 4, t, i, -sin(a) > 0 ? 1 : -1, 0.7, 0.56); } }
    }
  };
  const DEEP = { look: 'sdFall', len: LAND + 11, path: [[5, 0, 0], [12, 0, -50], [13, 0, -60], [FALLT, 0, 236], [LAND - 1, 0, 24], [LAND + 11, 0, 24]], rel: 1, sink: 1, tick: [11, 24, LAND, LAND + 6], go: [3, 5.4], slam: 3, dmg: 50, pose: FINGER };
  const THROWS = { 3: { look: 'sdFall', len: LAND, path: [[5, 0, 0], [12, 0, -50], [13, 0, -60], [FALLT, 0, 236], [LAND, 0, 0]], rel: 1, sink: 1, tick: [11, 24], go: [2.4, 4.4], slam: 3, dmg: 50, pose: FINGER } }, GRABS = { sdFall: FALL }, WORDS = ['"Shh... sleep now..."'];

  // ================= the long dream: a bedroom as big as a city =================
  // two layers of 480 x 400: the wall with its window and its door, and the bed in front of it
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], RW = 480, RH = 400, DOOR = [338, 24, 58, 176];
  const paint = (x, x0, y0, w, h, pal, f) => { const im = x.getImageData(x0, y0, w, h), d = im.data, P = pal.map(num); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = f(x0 + i, y0 + j); if (v === null) continue; const q = P[max(0, min(P.length - 1, floor(v + BAY[((y0 + j) & 3) * 4 + ((x0 + i) & 3)] / 16)))], k = (j * w + i) * 4; d[k] = q >> 16; d[k + 1] = q >> 8 & 255; d[k + 2] = q & 255; d[k + 3] = 255; } x.putImageData(im, x0, y0); };
  const NIGHT = ['#04051a', '#080b28', '#0e1238', '#161c4c', '#202a64', '#2e3c84', '#4456ac', '#6a7ed4', '#9cb0f4', '#dfe8ff'];
  const wall = () => {
    const c = document.createElement('canvas'); c.width = RW; c.height = RH; const x = c.getContext('2d', { willReadFrequently: true }), mx = 186, my = 62;
    paint(x, 0, 0, RW, 262, NIGHT, (X, Y) => { const d = hyp(X - mx, (Y - my) * 1.1), s = X % 26; return 2.9 - Y * 0.004 + max(0, 1.6 - d / 110) - (X > 300 ? (X - 300) * 0.006 : 0) + (s < 2 ? -0.7 : s < 3 ? 0.5 : 0) + ((X + 13) % 26 < 2 && Y % 22 < 3 ? 0.8 : 0) - (Y < 18 ? (18 - Y) * 0.06 : 0); });   // wallpaper
    paint(x, 0, 262, RW, RH - 262, NIGHT, (X, Y) => { const b = ((X - 240) / (1 + (Y - 262) * 0.012) + 1000) % 34, q = (Y - 300) / 100; return Y < 352 ? 0.1 : 0.4 + max(0, q) * 1.5 + (b < 1.4 ? -1.2 : 0) + 0.3 * sin(X * 0.4 + Math.floor((X + 1000) / 34) * 9); });   // the floor, far below; under the bed there is nothing to see
    // the window: a moon nobody has ever seen so near
    const arch = (X, Y, g) => { const u = (X - mx) / (58 - g); return abs(u) < 1 && Y < 146 - g && Y > 40 - Math.sqrt(1 - u * u) * (34 - g); }; paint(x, mx - 60, 2, 120, 148, ['#0a0c26', '#141a40', '#242e66', '#3c4c94', '#6474c4'], (X, Y) => (arch(X, Y, 0) ? (arch(X, Y, 5) ? null : X < mx ? 2.6 : 1.4 + (Y < 30 ? 1.6 : 0)) : null));
    paint(x, mx - 60, 2, 120, 148, NIGHT, (X, Y) => { if (!arch(X, Y, 5)) return null; const d = hyp(X - mx - 12, Y - 66); if (d < 35) { const e = hyp(X - mx - 2, Y - 56), cr = [[8, 58, 6], [24, 74, 8], [2, 80, 4], [20, 50, 4], [32, 60, 3]].some(q => hyp(X - mx - q[0], Y - q[1]) < q[2]); return 9.2 - e * 0.045 - (cr ? 1.1 : 0); } const st = h2(X * 7 + Y * 131, 3) > 0.988 ? 5 : 0; return 3 + max(0, 4.4 - (d - 35) * 0.13) + st - Y * 0.004; });
    [[-3, 6, 146, 5], [-58, 74, 0, 0]].forEach((q, i) => { if (!i) { rect(x, '#0a0c26', mx - 2, 4, 5, 142); rect(x, '#3c4c94', mx - 2, 4, 1, 142); } else { rect(x, '#0a0c26', mx - 54, 82, 108, 5); rect(x, '#3c4c94', mx - 54, 82, 108, 1); } }); rect(x, '#242e66', mx - 66, 145, 132, 7); rect(x, '#6474c4', mx - 66, 145, 132, 1); rect(x, '#0a0c26', mx - 62, 152, 124, 3);
    // heavy curtains
    [-1, 1].forEach(s => paint(x, s < 0 ? mx - 104 : mx + 46, 0, 58, 250, ['#05061c', '#0c0f30', '#181d4a', '#283068', '#3e4a90', '#6272c4'], (X, Y) => { const u = (X - mx) * s, edge = 104 - 6 * sin(Y * 0.02), inn0 = 48 + 13 * Math.pow(c1(Y / 150), 2) + (Y > 150 ? -4 * sin((Y - 150) * 0.03) : 0); if (u > edge || u < inn0) return null; const f = sin(u * 0.52 + sin(Y * 0.018) * 1.4); return 1.6 + f * 1.3 + (u < inn0 + 3 ? 1.6 : 0) - (Y > 200 ? (Y - 200) * 0.02 : 0); }));
    // the door: tall as a tower. Its gap and the light in it are drawn later, because it will be shut
    const [dx, dy, dw, dh] = DOOR; rect(x, '#0a0c26', dx - 9, dy - 9, dw + 18, dh + 60); paint(x, dx - 7, dy - 7, dw + 14, dh + 60, NIGHT, (X, Y) => (X < dx - 2 || Y < dy - 2 ? 4.2 : X > dx + dw + 1 ? 2.4 : 1)); paint(x, dx, dy, dw, dh + 40, NIGHT, (X, Y) => { const u = X - dx, v = Y - dy, inP = (a, b, w, h) => u >= a && u < a + w && v >= b && v < b + h, p = [[8, 10, 18, 58], [32, 10, 18, 58], [8, 80, 18, 80], [32, 80, 18, 80]].find(q => inP(q[0], q[1], q[2], q[3])); if (!p) return 2.5 + 0.35 * sin(u * 1.7 + v * 0.04); const e = u - p[0] < 2 || v - p[1] < 2 ? 0.8 : u - p[0] > p[2] - 3 || v - p[1] > p[3] - 3 ? 3.8 : 1.9; return e; }); art.disc(x, '#0a0c26', dx + 50, dy + 88, 4); art.disc(x, '#9cb0f4', dx + 50, dy + 87, 2);
    return c;
  };
  const OAK = { kind: 'wood', len: 9, amp: 0.8, ramp: ['#03030e', '#0c0c26', '#181a40', '#262c60', '#3a4488', '#5a68b8', '#93a4ec'] }, LINEN = { kind: 'cloth', len: 8, amp: 0.5, ramp: ['#0a0c26', '#2c3468', '#4a5594', '#6e7cbc', '#96a4dc', '#c0ccf6', '#eef3ff'] };
  const QU = [['#070820', '#141a48', '#1e2866', '#2c3a86', '#4252aa', '#6678cc', '#96a8ee'], ['#070820', '#1c1642', '#2e2360', '#443482', '#6049a4', '#8268c6', '#b098ea'], ['#070820', '#1a2244', '#2c3864', '#445286', '#6272aa', '#8a9ace', '#bccaf0'], ['#070820', '#0e1236', '#161d50', '#212c6c', '#33418c', '#5060b0', '#7c8edc']].map(r => ({ kind: 'cloth', len: 7, amp: 0.5, ramp: r }));
  const bed = () => {
    const c = document.createElement('canvas'); c.width = RW; c.height = RH; const x = c.getContext('2d');
    // legs, rail; under it only the dark
    blit(x, sc('sdRail', 460, 170, 0, 0, S => { S.group(OAK, { sm: 2 }, () => { S.slab([[0, 0], [460, 0], [460, 20], [0, 20]], 5, 7); }); [[14, 44], [404, 440]].forEach(q => S.group(OAK, { z: 5, sm: 2 }, () => { S.slab([[q[0], -4], [q[1], -4], [q[1] - 3, 30], [q[0] + 3, 30]], 6, 9); S.cap((q[0] + q[1]) / 2, 36, 13, (q[0] + q[1]) / 2, 48, 13); S.cap((q[0] + q[1]) / 2, 60, 10, (q[0] + q[1]) / 2, 92, 13); S.ell((q[0] + q[1]) / 2, 104, 17, 9, 0); })); }), 10, 268, 1);
    // the headboard: two arches cut into it, a post with a ball on it
    blit(x, sc('sdHead', 130, 250, 0, 0, S => { S.group(OAK, { sm: 2 }, () => S.slab([[0, 24], [30, 10], [60, 18], [92, 44], [92, 250], [0, 250]], 7, 9)); S.group(OAK, { z: 3, sm: 1, dark: 0.55 }, () => S.slab([[-4, 70], [14, 46], [34, 42], [52, 54], [66, 80], [66, 250], [-4, 250]], 5, -8)); S.group(OAK, { z: 2, sm: 1, dark: 0.2 }, () => S.slab([[4, 84], [18, 62], [34, 60], [46, 70], [54, 92], [54, 250], [4, 250]], 5, 6)); S.shade([[0, 30], [30, 16], [58, 24], [88, 48]], 0.3, 2); S.group(OAK, { z: 13, sm: 2 }, () => { S.cap(100, 44, 11, 100, 250, 12); S.ell(100, 38, 16, 7, 0); S.ell(100, 60, 15, 5, 0); S.ell(100, 120, 15, 5, 0); }); S.group(OAK, { z: 18, sm: 1 }, () => { S.ell(100, 18, 13, 14, 0); S.cap(100, 4, 5, 100, -1, 2); }); }), 0, 44, 1);
    // two pillows like hills
    blit(x, sc('sdPil', 210, 100, 0, 0, S => { [[72, 40, 62, 26, -0.1, 0], [106, 64, 88, 29, 0.03, 12]].forEach((q, i) => { S.group(LINEN, { z: q[5], sm: 9, dark: i ? 0 : 0.3 }, () => { S.ell(q[0], q[1], q[2], q[3], q[4], { h: 0.85 }); [-1, 1].forEach(s => { S.cap(q[0], q[1] - 7, 17, q[0] + s * q[2] * 0.82, q[1] - 9, 11); S.cap(q[0], q[1] + 7, 17, q[0] + s * q[2] * 0.82, q[1] + 9, 11); }); }); [[-52, -4, -26, 3], [54, -6, 28, 2], [-20, -20, -6, -4], [20, -18, 10, -5], [-44, 12, -20, 9]].forEach(f => S.shade([[q[0] + f[0], q[1] + f[1]], [q[0] + (f[0] + f[2]) / 2, q[1] + (f[1] + f[3]) / 2 + 2], [q[0] + f[2], q[1] + f[3]]], -0.26, 2)); }); }), 74, 106, 1);
    // the blanket: patches as big as houses, and it hangs over the edge
    const patch = (X, Y) => { const top = Y < 62, q = top ? (X + Y * 0.9 + 6 * sin(X * 0.03)) / 40 : (X + 56 + 3 * sin(Y * 0.09)) / 40, r = top ? (Y + 7 * sin(X * 0.024 + 1)) / 15 : (Y - 62) / 27 + 4.2, a = floor(q), b = floor(r), e = min((q - a) * 40, (1 - q + a) * 40), g = min((r - b) * (top ? 15 : 27), (1 - r + b) * (top ? 15 : 27)); return [QU[(a * 3 + b * 5 + (a * b & 1) + 40) % 4], e < 1 || g < 0.9 ? -0.5 : e < 2.4 || g < 1.9 ? 0.14 : 0]; };
    blit(x, sc('sdQuilt', 410, 150, 0, 0, S => {
      S.group(QU[0], { sm: 9, pat: patch }, () => { S.slab([[0, 26], [60, 18], [410, 22], [410, 66], [0, 66]], 12, 14); [[30, 44, 60, 30], [128, 40, 74, 26], [214, 52, 80, 22], [318, 36, 80, 32], [398, 48, 50, 30]].forEach(q => S.ell(q[0], q[1], q[2], q[3], 0, { h: 0.55, up: 4 })); });
      S.group(QU[0], { z: 9, sm: 5, pat: patch }, () => { for (let i = 0; i < 23; i++) { const X = i * 18.6 + 3, l = 118 + 7 * sin(i * 1.3) + (i % 3) * 3; S.cap(X, 62, 9 + (i % 2) * 1.6, X + 2 * sin(i * 2.1), l, 10.4 + (i % 2) * 2.4, { up: (i % 2) * 3 }); } });
      S.group(LINEN, { z: 24, sm: 0 }, () => { for (let i = 0; i < 46; i++) { const l = 128 + 7 * sin(i / 2 * 1.3) + (floor(i / 2) % 3) * 3; S.cap(i * 9.3, l - 2, 1.6, i * 9.3 + 1, l + 8, 0.9); } });
    }), 70, 162, 1);
    return c;
  };
  // the big lantern. part 0: glass and light (k 1 ... 0 in quarters), part 1: the iron and the hand that holds it
  const IRON = { kind: 'metal', len: 6, amp: 0.7, ramp: ['#02020a', '#0b0c1c', '#1a1c34', '#2e3254', '#4c5280', '#7c86be', '#cdd6ff'] }, PALE = { kind: 'skin', len: 4, amp: 0.5, ramp: ['#1a1838', '#5a5078', '#8e80a0', '#bcaabc', '#dccad2', '#f0e4e6', '#ffffff'] }, ROB = { kind: 'cloth', len: 7, amp: 0.8, ramp: ['#04051a', '#0d1136', '#161d50', '#222c6c', '#33408c', '#4e60b4', '#8292e4'] };
  const big = (part, k) => { const q = R((k || 0) * 4); return sc('sdBig' + part + q, 200, 250, 100, 30, S => {
    if (!part) { S.poly([[-52, 58], [52, 58], [44, 172], [-44, 172]], ['#070818', '#101640', '#28388c', '#5668cc', '#7f92ee'][q]); if (q) { S.poly([[-38, 64], [38, 64], [33, 168], [-33, 168]], ['#070818', '#1a2460', '#4456b4', '#8ea0f4', '#b8c6ff'][q]); S.poly([[-24, 74], [24, 74], [21, 160], [-21, 160]], ['#070818', '#2a388c', '#6a7ee0', '#c8d2ff', '#f6f8ff'][q]); } return; }
    S.group(IRON, { sm: 1 }, () => { for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, b = (i + 1) / 20 * PI * 2; S.cap(cos(a) * 15, -8 + sin(a) * 15, 3.4, cos(b) * 15, -8 + sin(b) * 15, 3.4); } }); S.group(IRON, { z: 4, sm: 2 }, () => { S.cap(0, 8, 7, 0, 16, 9); S.slab([[-16, 16], [16, 16], [64, 52], [64, 60], [-64, 60], [-64, 52]], 6, 14); }); [-34, -12, 12, 34].forEach(q2 => S.shade([[q2 * 0.36, 18], [q2 * 1.6, 54]], -0.3, 2)); S.group(IRON, { z: 14, sm: 1 }, () => S.cap(-62, 58, 4, 62, 58, 4));
    [[-56, -46], [-20, -17], [20, 17], [56, 46]].forEach(q2 => S.group(IRON, { z: 10, sm: 1 }, () => S.cap(q2[0], 60, 4.2, q2[1], 172, 4.2))); S.group(IRON, { z: 11, sm: 0 }, () => S.cap(-51, 116, 2.6, 51, 116, 2.6)); S.group(IRON, { z: 12, sm: 2 }, () => { S.slab([[-54, 168], [54, 168], [58, 180], [44, 198], [-44, 198], [-58, 180]], 6, 12); S.cap(0, 200, 9, 0, 210, 5); }); [-40, -14, 14, 40].forEach(q2 => S.group(IRON, { z: 22, sm: 0 }, () => S.ell(q2, 182, 3.4, 3.4, 0)));
    S.group(ROB, { z: 16, sm: 4 }, () => { S.cap(-98, -4, 27, -52, -16, 21); S.cap(-90, 24, 20, -56, 8, 14); }); S.shade([[-96, 6], [-60, -4], [-38, -10]], -0.35, 2); S.group(PALE, { z: 21, sm: 3 }, () => { S.cap(-40, -16, 9, -20, -20, 10); S.ell(-14, -20, 13, 10, 0.1); }); [[-20, -28, 2, -32, 12, -22], [-16, -22, 6, -25, 15, -14], [-16, -15, 5, -17, 12, -7], [-19, -9, -1, -9, 5, -2]].forEach((f, i) => S.group(PALE, { z: 26 - i, sm: 1 }, () => { S.cap(f[0], f[1], 4.6, f[2], f[3], 4.3); S.cap(f[2], f[3], 4.3, f[4], f[5], 3.6); }));
  }, { edge: '#04040e' }); };
  // a hand of the thing, flat on the blanket: the wrist is at (0, 0), the fingers go to the right
  const paw = o => sc('sdPaw', 150, 96, 34, 62, S => {
    S.group(FLESH, { sm: 4 }, () => { S.cap(-24, -18, 12, 4, -2, 14); S.ell(12, 0, 21, 15, 0.15); });
    [[2, 12, 18, 24, 40, 20, 52, 27], [10, 6, 38, 2, 62, 8, 76, 22], [12, -2, 44, -16, 74, -8, 92, 14], [10, -8, 40, -32, 74, -30, 100, 4], [4, -12, 24, -44, 54, -52, 84, -22]].reverse().forEach((f, i) => { S.group(FLESH, { z: 3 + i * 4, sm: 1 }, () => { S.cap(f[0], f[1], 7.4, f[2], f[3], 6.2); S.cap(f[2], f[3], 6.2, f[4], f[5], 5.2); S.cap(f[4], f[5], 5.2, f[6], f[7], 3.8); S.ell(f[2], f[3], 7.4, 7, 0); S.ell(f[4], f[5], 6.2, 6, 0); }); tooth(S, f[6], f[7], atan2(f[7] - f[5], f[6] - f[4]) + 0.25, 15, 3.4, 2, 8 + i * 4); });
  }, Object.assign({ edge: RIM }, o));
  // one tooth out of the last picture: as tall as half the screen; the root is at (0, 0), it points down
  const fang = (i, o) => sc('sdFang' + i + (o && o.mono || ''), 84, 196, 42, 20, S => { const l = [158, 136, 168][i], b = [6, -8, 2][i]; S.group(GUM, { z: 2, sm: 4 }, () => { S.ell(0, -4, 36, 15, 0); S.cap(-26, 2, 11, -16, 14, 6); S.cap(26, 2, 11, 17, 14, 6); }); S.group(TOOTH, { z: 9, sm: 2 }, () => S.slab([[-23, -4], [23, -4], [23 + b * 0.1, 26], [16 + b * 0.4, l * 0.52], [7 + b * 0.8, l * 0.82], [b, l], [-5 + b * 0.8, l * 0.8], [-15 + b * 0.4, l * 0.5], [-23 + b * 0.1, 24]], 13, 17)); S.shade([[-6, 10], [-3 + b * 0.4, l * 0.5], [b * 0.8, l * 0.8]], 0.22, 2); [[12, 20, 9, 60], [-14, 30, -9, 72], [4, 60, 5, 96]].forEach(q => S.shade([[q[0], q[1]], [q[2], q[3]]], -0.3, 1)); }, Object.assign({ edge: '#04030c' }, o));

  const LEN = 236, FIN = 178, BLOW = 27, DARK = 38, LIDS = 48, UNDER = 110, UP = 134, SHUT = 150, RISE = 152, CLOSE = FIN - 7, HITS = [66, 78, 90, 102, 139, 145];
  function longDream(p, z, foes, dmg) { if (HITS.includes(p.st)) foes.forEach(e => N.hurt(e, dmg, { ky: 0, stun: 30 })); }
  // a fighter on a small canvas of his own, so that he stays crisp when he is drawn anywhere else
  const own = document.createElement('canvas'); own.width = 200; own.height = 140; const oc = own.getContext('2d');
  const figure = (ctx, p, q, X, Y, z, how, mine) => { oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, 200, 140); if (!q) return; const g = mine ? grown(p) : 1, o = { sx: g, sy: g, d: q.d2 || p.face }; if (mine && !how) draw.before(oc, p, 100, 120); TH.stamp(oc, q, 100, 120, how || null, o); if (mine && !how) draw.after(oc, p, 100, 120); ctx.imageSmoothingEnabled = false; ctx.drawImage(own, R(X - 100 * z), R(Y - 120 * z), 200 * z, 140 * z); };
  const tiny = document.createElement('canvas'); tiny.width = 126; tiny.height = 90; const tc = tiny.getContext('2d', { willReadFrequently: true });
  const small = (ctx, p, q, X, Y, how, mine) => { figure(tc, p, q, -999, -999, 1, how, mine); tc.clearRect(0, 0, 126, 90); tc.imageSmoothingEnabled = true; tc.drawImage(own, 0, 0, 200, 140, 0, 0, 126, 88); const im = tc.getImageData(0, 0, 126, 90), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 120 ? 255 : 0; tc.putImageData(im, 0, 0); ctx.drawImage(tiny, R(X - 63), R(Y - 75.6)); };
  const film = AP => {
    const W = SW.W, H = SW.H, zoom = AP.shots([[0, 1, 0, 'hero'], [6, 2.4, 0.9, 'hero', 14, -8], [16, 2.8, 1, 'hero', 18, -8], [DARK, 2.8, 1, 'hero', 18, -8], [LIDS, 1, 0.7, 'mid', 0, 0, 'cut'], [FIN, 1.02, 0.5, 'mid', 0, 0, 'cut'], [FIN + 26, 1.05, 0.5, 'mid', 0, -10], [LEN - 4, 1, 0, 'hero']]);
    let M = {};
    const FX = 304, bump = s => { let v = 0; HITS.forEach((h, i) => { const u = s - h; if (i < 4 && u >= 0 && u < 13) v = max(v, sin(u / 13 * PI) * (9 + i * 4)); }); return v; }, jolt = s => { let v = 0; HITS.forEach((h, i) => { const u = s - h; if (u >= 0 && u < 7) v = (i < 4 ? -5 - i : 4) * (1 - u / 7) * (u & 1 ? -0.5 : 1); }); return v; };
    const rows = (ctx, k, o) => { for (let e = 0; e < 2; e++) for (let i = -5; i <= 5; i++) { const s = e ? -1 : 1, X = W / 2 + (i + (e ? 0.5 : 0)) * 49 + (h2(i + 9, e) - 0.5) * 8, n = (i + 9 + e * 2) % 3, u = k + (h2(i + 4, e + 3) - 0.5) * 0.12 * (1 - k), Y = e ? lerp(H + 200, H + 4, u) : lerp(-200, -4, u); blit(ctx, fang(n, o), X, Y, i & 1 ? 1 : -1, 1, 1, s); } };   // the last picture: all the teeth there are
    return {
      len: LEN, fin: FIN, bu: 96, own: 100, cu0: 8, cu1: 34, c: ['#aebcff', '#6a7ad0', '#1a2048', '#ffffff'], noDark: true, zoom,
      card: AP.card({ from: 7, to: 34, c1: '#aebcff', c2: '#2c3568', tag: 'THE THORN KING', glyph(ctx, x, y, t) { const o = c1(t * 2.4); for (let i = -8; i <= 8; i++) { const u = i / 8, h = (1 - u * u) * 6; rect(ctx, '#aebcff', x + i, y + h * (1 - o * 0.2), 1, 2); if (i % 4 === 0) rect(ctx, '#ffffff', x + i * 1.2, y + h + 3, 1, 3); } } }),
      every(s, { p, T, f2 }) {
        if (s === 2) { M = {}; big(0, 1); big(1, 0); } if (s === 4) M.a = wall(); if (s === 7) M.b = bed(); if (s === 9) { paw(); fang(0); } if (s === 10) { fang(1); fang(2); [0, 1].forEach(q => { face(0, q); face(0.5, q); face(1, q); }); }
        if (s >= BLOW + 3) p.sdOut = s < FIN + 22; if (s === 8) sfx('back'); if (s === BLOW) sfx('swing'); if (s === DARK - 2) sfx('select'); if (s === LIDS) sfx('level'); if ([56, 62].includes(s)) sfx('select');
        HITS.forEach((h, i) => { if (s === h) { sfx('heavy'); if (i < 4) sfx('block'); fx.shake(4 + i * 2, 8); } }); if (s === UNDER) sfx('back'); if (s === UNDER + 5) sfx('level'); if (s === UNDER + 13) sfx('charge'); if (s === SHUT) { sfx('land'); sfx('block'); } if (s === RISE + 2) sfx('charge'); if (s === RISE + 12) sfx('roar'); if (s === CLOSE) sfx('dash');
        if (T && s < FIN) { T.vx = 0; } void f2;
      },
      build() {}, finish({ p, T, cx, gy }) {
        AP.stop(12); fx.shake(20, 32); sfx('explode'); sfx('block'); sfx('perfect'); sfx('heavy'); fx.flash('#aebcff', 5); const z = G.zone; M.f = SW.frame;
        AP.fx({ x: cx, y: gy, life: 50, back: true, draw(ctx, q, x, y, t) { const n = R(t * 50); ctx.globalAlpha = 1 - ease((t - 0.6) / 0.4); TH.cracks(ctx, x, y, 170, c1(n / 7), '#04041a', '#7f8ee6'); ctx.globalAlpha = 1; well(ctx, x, y, 74 * out(n / 5) * (1 - ease((n - 26) / 20)), n, { ry: 11 }); } });
        AP.bits(cx, gy - 16, 26, { cols: ['#2c3568', '#7f8ee6', '#dfe6ff', '#ffffff'], sp: 6, sz: 3, grav: 0.2, life: 46, up: 4 }); show(z, cx, gy, 74, (ctx, sx, sy, t) => { for (let i = 0; i < 12; i++) { const u = t - 8 - i * 1.6; if (u < 0) continue; const a = h2(i, 3) * PI * 2 + u * 0.05, r = 10 + u * (0.7 + h2(i, 4) * 0.8); flutter(ctx, sx + cos(a) * r * 1.5, sy - 20 - u * (0.8 + h2(i, 5) * 1.3) + sin(a * 2) * 8, t, i, cos(a) > 0 ? 1 : -1, 0.6, i % 3 ? 0.56 : 0.84); } }); void T; void p;
      },
      pose(s) { return s < BLOW - 4 ? ['charge', 0] : s < DARK ? ['cast', 2] : s < FIN ? ['idle', (s >> 4) & 1] : s < FIN + 26 ? ['charge', 1] : ['idle', (s >> 4) & 1]; },
      look(s, { p, T }) {
        const L = {}, d = p.face; if (s >= 6 && s < DARK) { L.grade = ['#1a2060', 0.5 * c1((s - 6) / 6)]; L.vig = 0.5; }
        L.draw = ctx => {
          const top = s < DARK ? R(30 * zoom(s).bars) : R(30 * zoom(min(s, FIN)).bars), box = fn => { ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H - top * 2); ctx.clip(); try { fn(); } finally { ctx.restore(); } };
          if (s >= 9 && s < LIDS) box(() => {   // he blows out the lantern
            const x = W / 2 + d * 104, y = 34 + 22 * (1 - out((s - 9) / 6)) + sin(s * 0.12) * 2, k = s < BLOW ? 1 : 1 - c1((s - BLOW) / 8), shake = s >= BLOW && s < BLOW + 7 ? (s & 1 ? 2 : -2) : 0; if (k > 0.05) { TH.star(ctx, x, y + 114, 60, (120 + (s & 1) * 8) * (0.5 + k * 0.5), 14, s * 0.02, '#16205c'); TH.star(ctx, x, y + 114, 44, (88 + (s & 1) * 6) * (0.5 + k * 0.5), 14, s * 0.02 + 0.2, '#2c3f9c'); }
            blit(ctx, big(0, k), x + shake, y, d); if (k > 0.1) for (let i = 0; i < 5; i++) { const a = s * 0.05 + i * 1.26, X = x + shake + cos(a) * 25, Y = y + 112 + sin(a * 1.7 + i) * 36; if (s > BLOW + 1) blit(ctx, moth(3, 0.84), X, min(y + 158, Y + (s - BLOW) * 7), i & 1 ? 1 : -1); else blit(ctx, moth(((s >> 1) + i * 2) % 6, 1), X, Y, i & 1 ? 1 : -1); } blit(ctx, big(1, 0), x + shake, y, d);
            if (s >= BLOW - 3 && s < BLOW + 10) for (let i = 0; i < 16; i++) { const u = (s - BLOW + 3) / 13, v = c1(u * 1.7 - i * 0.03), X = x - d * (170 - v * 230), Y = y + 96 + (h2(i, 4) - 0.5) * (20 + v * 90), l = 26 + h2(i, 5) * 40; TH.line(ctx, X, Y, X + d * l, Y + (h2(i, 4) - 0.5) * 14, 1 + (i % 3 === 0), i % 3 ? ['#5c68c0'] : ['#5c68c0', '#dfe6ff'], { taper: -1 }); }   // his breath
            const dk = c1((s - BLOW - 1) / 9); if (dk > 0) { const r = 300 * (1 - dk); ctx.fillStyle = '#02020c'; ctx.beginPath(); ctx.rect(0, 0, W, H); if (r > 4) ctx.arc(R(x), R(y + 112), r, 0, PI * 2, true); ctx.fill('evenodd'); }
          });
          if (s >= DARK - 3 && s < LIDS + 24) SW.text(ctx, '"Shh... sleep now..."', W / 2, H - 19, s < DARK - 1 || s > LIDS + 20 ? '#5c68c0' : '#dfe6ff', { align: 'center', scale: 2 });   // in the lower bar: it stands on while the eyes open
          if (!M.a || !M.b || s < LIDS) return;
          if (s < FIN) box(() => {
            const j = R(jolt(s)), dusk = s >= SHUT ? ease((s - SHUT) / 6) : 0, tn = T ? TH.snap(T) : null, sh = tn && tn.s;
            if (s >= UNDER && s < UP) {   // under the bed
              const n = s - UNDER, z = 2, vx = 70 + n * 0.5, vy = 262 - n * 0.2; ctx.imageSmoothingEnabled = false; ctx.drawImage(M.a, vx, vy, W / z, H / z, 0, 0, W, H); rect(ctx, '#03030f', 0, 60, W, 122); const X = W / 2 + 6 + (n > 6 ? sin(n * 0.4) : 0), Y = 268, op = out((n - 3) / 4), a = c1((n - 10) / 7);
              if (a > 0) { ctx.globalAlpha = a; blit(ctx, face(1, 0), X, Y, 1, 1, 2, 2); blit(ctx, face(1, 1), X, Y, 1, 1, 2, 2); ctx.globalAlpha = 1; const m = (1 - a * 0.75); ctx.globalAlpha = 0.5 * m; rect(ctx, '#03030f', 0, 60, W, H); ctx.globalAlpha = 1; } if (op > 0) [[-28, -74], [27, -77]].forEach((e, i) => { const ex = X + e[0] * 2 + (i ? -3 : 3), ey = Y + e[1] * 2, up = n > 9 ? -2 : 0, bl = n === 7 || n === 8 ? 0.2 : 1; fill(ctx, ex, ey, 12, 8 * op * bl, '#2c357e'); fill(ctx, ex, ey + up, 8, 6 * op * bl, '#aebcff'); fill(ctx, ex, ey + up, 4, 3.6 * op * bl, '#ffffff'); });
              ctx.drawImage(M.b, vx, vy, W / z, H / z, 0, 0, W, H); for (let i = 0; i < 12; i++) { const u = (n * 0.012 + h2(i, 5)) % 1; rect(ctx, '#5c68c0', h2(i, 6) * W, 70 + u * 180, 2, 2); } return;
            }
            const vy = 0, gap = s < SHUT - 6 ? 13 : max(0, 13 * (1 - inn((s - SHUT + 6) / 6))), [dx, dy, dw, dh] = DOOR; ctx.imageSmoothingEnabled = false; ctx.drawImage(M.a, 0, -vy);
            if (gap > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 * gap / 13; ctx.fillStyle = '#ffb850'; [1, 0.6].forEach(q => { ctx.beginPath(); ctx.moveTo(dx, dy + 8); ctx.lineTo(dx + gap, dy + 8); ctx.lineTo(dx + gap + 40 * q, dy + dh + 30); ctx.lineTo(dx - 210 * q, dy + dh + 30); ctx.lineTo(dx - 150 * q, dy + dh - 20); ctx.closePath(); ctx.fill(); }); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; rect(ctx, '#c87818', dx - 2, dy, gap + 4, dh); rect(ctx, '#ffcf70', dx, dy, gap, dh); rect(ctx, '#fff4d0', dx + 2, dy, max(1, gap - 5), dh); }   // the door left open a little
            if (dusk > 0) { ctx.globalAlpha = 0.62 * dusk; rect(ctx, '#02020c', 0, 0, W, H); ctx.globalAlpha = 1; }
            const n = s - RISE; if (n >= 0) { const up = 230 * (1 - out(n / 9)), c = n < 12 ? 1 : n < 14 ? 0.5 : 0, X = FX, Y = 256 + up + (n >= 12 ? sin(n * 1.7) * 1.5 : 0); blit(ctx, face(c, 0), X + 6, Y, 1, 1, 2, 2); blit(ctx, face(c, 1), X + 6, Y, 1, 1, 2, 2); }   // it stands up behind the bed
            const kp = s < UP ? 0 : c1((s - UP) / 5), kr = s < UP + 6 ? 0 : c1((s - UP - 6) / 5); ctx.drawImage(M.b, 0, -vy + j); if (dusk > 0) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.34 * dusk; rect(ctx, '#02020c', 0, 196, W, 90); ctx.restore(); }
            if (gap > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 * gap / 13; ctx.fillStyle = '#ffa840'; ctx.beginPath(); ctx.moveTo(300, 184); ctx.lineTo(372, 190); ctx.lineTo(300, 224); ctx.lineTo(120, 224); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
            if (tn) {   // the enemy, small, on a blanket like a hill
              const Y = 199 + j - bump(s), hop = bump(s) > 1 || (s >= HITS[4] && s < HITS[4] + 12), an = sh.anims, f = hop && an.hurt ? an.hurt[0] : (an.idle || [tn.f])[(s >> 3) % (an.idle || [1]).length], look2 = s < 58 ? -1 : s < 72 ? 1 : s < 84 ? -1 : s < UNDER ? 1 : s < UP + 6 ? -1 : 1, q = { s: sh, f, d: look2, d2: look2 }; if (gap > 0) { ctx.globalAlpha = 0.4; TH.line(ctx, FX, 200, FX - 70, 209, 6, ['#04051a'], { taper: 1 }); ctx.globalAlpha = 1; } small(ctx, T, q, FX, Y, null);
              if (n >= 0) { ctx.globalAlpha = 0.5; small(ctx, T, q, FX, Y, '#04051a'); ctx.globalAlpha = 1; }
            }
            // he sits up there and watches
            if (s < RISE + 6) { const me = TH.snap(p); if (me && me.s) small(ctx, p, { s: me.s, f: (me.s.anims.idle || [me.f])[0], d2: 1 }, 40, 60 + j, null, true); }
            [[kp, 158, 1], [kr, 452, -1]].forEach(([k, X, e]) => { if (k <= 0) return; const Y = 214 + 90 * (1 - out(k)) + (k >= 1 ? 0 : -14 * sin(k * PI)), P = [[X - e * 60, 330], [X - e * 74, 236 + 60 * (1 - k)], [X - e * 48, 168 + 80 * (1 - k)], [X - e * 12, Y - 16]]; TH.limb(ctx, TH.bez(P[0], P[1], P[2], P[3], 14), 17, 11, FLESH); blit(ctx, paw(), X, Y, e); });   // hands on the blanket
            if (s < 66) { const u = s < LIDS + 6 ? out((s - LIDS) / 6) * 0.55 : s < LIDS + 9 ? 0.12 : 0.12 + 0.88 * out((s - LIDS - 9) / 9); if (u < 1) for (let X = 0; X < W; X += 4) { const v = X / W * 2 - 1, o = (1 - v * v * 0.75) * u * H * 0.62, a = H / 2 - o, b = H / 2 + o * 0.9; rect(ctx, '#02020c', X, 0, 4, a); rect(ctx, '#1a2048', X, a - 2, 4, 2); rect(ctx, '#02020c', X, b, 4, H - b); rect(ctx, '#1a2048', X, b, 4, 2); } }   // eyes that open, and fall shut, and open
            if (s >= CLOSE) rows(ctx, inn((s - CLOSE + 1) / 7));
          });
          else if (s < FIN + 24) {
            const t = s - FIN, f0 = SW.frame - (M.f || 0) + 1; if (f0 < 9) { const dark = f0 < 5, a = dark ? '#04030c' : '#ffffff', b = dark ? '#ffffff' : '#04030c'; rect(ctx, a, 0, 0, W, H); TH.star(ctx, W / 2, H / 2, 40, 330, 19, f0 < 3 ? 0.1 : 0.3, dark ? '#2c357e' : '#aebcff'); TH.star(ctx, W / 2, H / 2, 24, 190, 15, 0.5, dark ? '#aebcff' : '#5c68c0'); rows(ctx, 1, { mono: b, edge: a }); return; }   // two impact frames: ink, then its negative
            const k = 1 - ease((t - 1) / 14); if (k > 0) rows(ctx, k);
          }
        };
        return L;
      }
    };
  };

  // the winner of a round with him in it: the game lights the winner's ring and sparks while it draws him, with the match's own chance; here the same ring and sparks are lit in the tick
  const PL = SW.Player.prototype, _won = PL.update; PL.update = function () { const r = _won.apply(this, arguments), w = !this._winFx && G.scene === 'vs' && V.f && V.phase === 'ko' && V.t > 40 && V.winner >= 0 && V.f[V.winner]; if (w && w.p === this && !this.dead && this.onGround && V.f.some(f => f.hero === 'somni')) { const c = SW.data.heroes[w.hero].colorHi; this._winFx = true; fx.ring(this.x, this.y - 16, c, 4, 34, 18); fx.spark(this.x, this.y - 30, c, 10, 2.4); } return r; };
  TH.hero('somni', {
    hero: { name: 'Somni', alias: 'The Dream-Warden', title: 'The Sixth Counted', energy: 'Dreams', color: '#6a7ad0', colorHi: '#dfe4ff', element: 'Sleep', sig: 'Lullaby', combo: 'swift', route: 'kael', pitch: 1.04, trait: 'doze', blurb: 'Shh. He is always tired.\nWhat he keeps asleep has teeth.' },
    style: { name: 'mothdust', def: { c: ['#aab2e0', '#ffffff', '#4a569c'], shape: 'grain', g: 0.02, spd: 1.1, life: 30, drag: 0.94 } },
    moves: {
      u: { id: 'somni_moths', name: 'Moths', dmg: 20, desc: 'A handful wakes up in the lantern.', cast: moths },
      su: { id: 'somni_sleepwalk', name: 'Sleepwalk', dmg: 14, desc: 'Eyes shut, straight through the enemy. Nothing touches him.', cast: sleepwalk },
      i: { id: 'somni_nightmare', name: 'Nightmare', dmg: 38, desc: 'The floor goes soft, and something with too many teeth comes up.', cast: nightmare },
      si: { id: 'somni_falling', name: 'Falling Dream', dmg: 50, desc: 'The floor opens. It is a long way down.', cast: falling },
      sig: { id: 'somni_lullaby', name: 'Lullaby', dmg: 24, desc: 'Slow rings. Whoever they reach falls asleep; the first blow on a sleeper counts double.', cast: lullaby },
      ult: { id: 'long_dream', name: 'The Long Dream', dmg: 5, desc: 'A bed as big as a city, and something under it.', fn: longDream }
    },
    mode: ['drowse_form', 'Drowse', 'For 10 s: +30% damage, and whoever comes near him slows down.'], awaken: ['wide_awake', 'Wide Awake', 'Awakening: +40% damage and super armour for 15 s. He opens his eyes. The thing with the teeth stays beside him and joins every skill.'],
    trait, fin, draw, film,
    lines: [['Sleep.', 'おやすみ。', 'Duerme.', '睡吧。'], ['Sweet dreams.', 'いい夢を。', 'Dulces sueños.', '好梦。'], ["Don't wake up.", '目を覚まさないで。', 'No despiertes.', '别醒来。']],
    rig: RIG, borrow: 'vesper',
    look: {
      kinds: 'R-PG-', chain: 'palm fan toll rake', matter: 'shadow', form: 'slits', swing: 'wave', pose: 'calm', weight: '01321', ultForm: 'vortex', bal: [1.20, 0.90],
      motifs: { somni_moths: 'throw', somni_sleepwalk: 'dash', somni_nightmare: 'rise', somni_falling: 'dive' },
      emblem: [[2, TH.po('0,-2 -4,-9 -12,-10 -11,-2 -5,1'), TH.po('0,-2 4,-9 12,-10 11,-2 5,1')], [1, TH.po('-1,0 -9,2 -8,8 -3,8'), TH.po('1,0 9,2 8,8 3,8')], [4, TH.di(1.7, -8, -5.4), TH.di(1.7, 8, -5.4)], [3, TH.po('-1.3,-5 1.3,-5 1.6,2 0,7 -1.6,2')]],
      own: { 2: ['plume', '#9aa2cc'], 1: ['fur', '#4a568e'], 4: ['glow', '#ffffff'], 3: ['bone', '#dfe4ff'] }, debris: [['feather', 'plume', '#b8c0ea'], ['fang', 'bone', '#f4f0e0'], ['tuft', 'fur', '#7a84b4']],
      stage: { em: 'door', sk: 'curtains', dr: 'feather', top: '#070a22', hor: '#36428c', open: 'blinds' }, blow: { a: 'rings', b: 'slits', z: 1 },
      throws: THROWS, grabs: GRABS, words: WORDS
    },
    tr: {
      'The Dream-Warden': ['El Guardián del Sueño', '守梦人'], 'The Sixth Counted': ['El Sexto Contado', '第六位被数者'], 'Dreams': ['Sueños', '梦境'], 'Sleep': ['Sueño', '睡眠'],
      'Shh. He is always tired.': ['Shh. Siempre está cansado.', '嘘。他总是很困。'], 'What he keeps asleep has teeth.': ['Lo que mantiene dormido tiene dientes.', '他哄睡的东西长着牙。'],
      'Moths': ['Polillas', '飞蛾'], 'A handful wakes up in the lantern.': ['Un puñado despierta en el farol.', '灯笼里有几只醒了过来。'],
      'Sleepwalk': ['Sonámbulo', '梦游'], 'Eyes shut, straight through the enemy. Nothing touches him.': ['Con los ojos cerrados, a través del enemigo. Nada lo toca.', '闭着眼，径直穿过敌人，什么都碰不到他。'],
      'Nightmare': ['Pesadilla', '噩梦'], 'The floor goes soft, and something with too many teeth comes up.': ['El suelo se ablanda y sube algo con demasiados dientes.', '地面变软，有个牙齿太多的东西爬了上来。'],
      'Falling Dream': ['Sueño de Caída', '坠落之梦'], 'The floor opens. It is a long way down.': ['El suelo se abre. La caída es larga.', '地面裂开，下面很深很深。'],
      'Lullaby': ['Nana', '摇篮曲'], 'Slow rings. Whoever they reach falls asleep; the first blow on a sleeper counts double.': ['Anillos lentos. A quien alcanzan se duerme; el primer golpe a un dormido vale doble.', '缓慢的光环，碰到的人会睡着；对睡着的人，第一击伤害翻倍。'],
      'The Long Dream': ['El Largo Sueño', '长梦'], 'Drowse': ['Somnolencia', '昏昏欲睡'], 'For 10 s: +30% damage, and whoever comes near him slows down.': ['Durante 10 s: +30% de daño, y quien se le acerca se vuelve lento.', '10秒内伤害+30%，靠近他的人会变慢。'],
      'Wide Awake': ['Bien Despierto', '彻底清醒'], 'Awakening: +40% damage and super armour for 15 s. He opens his eyes. The thing with the teeth stays beside him and joins every skill.': ['Despertar: +40% de daño y superarmadura durante 15 s. Abre los ojos. La cosa de los dientes se queda a su lado y se une a cada habilidad.', '觉醒：15秒内伤害+40%并获得霸体。他睁开双眼，那个长牙的东西留在他身边，加入每一个技能。'],
      '"Shh... sleep now..."': ['"Shh... duerme ya..."', '“嘘……睡吧……”']
    },
    ultTr: ['Una cama grande como una ciudad, y algo debajo.', '一张大如城市的床，床下有东西。']
  });
  art.HEADS.somni = ['...hhhhh...', '..hhhhhhhh.', '.hhhhhhhhh.', '.hhhhhhhhhh', 'HhhhhhhHhsh', 'HhhhhhsshsH', 'HhhhsseesH.', 'HHhhhssssS.', '.HhHhSsSS..', '.H.H.Ss....'];
  art.HEADS.somni_aw = ['...hhhhh.h.', '..hhhhhhhh.', '.hhhhhhhhh.', 'hhhhhhhhhhh', 'HhhhhhhHhsh', 'HhhhhhsshsH', 'HhhhssggsH.', 'HHhhhsggsS.', '.HhHhSsSS..', '.H.H.Ss....'];
})();
