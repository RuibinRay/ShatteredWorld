'use strict';
// Shattered Worlds — Hugo, the Quiet Doctor (The Thorn King). A thin man with round glasses who says sorry to chairs. When he
// is hurt or frightened enough, or when he lets it, he is THE BIG ONE: ash-grey, cracked like cooling lava, twice as tall.
// O does not make his skills stronger: it gives him five others.
//   passive every blow he takes while he is small fills the awakening faster
//   SMALL                                                    BIG (15 s)
//   U    Doctor's Bag: swung with both hands, eyes shut (P)  Fist: both fists into the floor; the floor jumps          (power)
//   S+U  Sorry!: he stumbles past, you go over him      (C)  Clap: both hands; the air knocks you down                 (long range)
//   I    Sedative: a thrown needle; you slow down       (R)  Leap: across the screen, and down                         (power)
//   S+I  Deep Breath: a little health comes back             Rag Doll: left, right, left                               (grab)
//   W+O  Don't Make Me: for one blow one arm is not his (P)  Uproot: a piece of the floor, thrown                      (long range)
//   S+O  Rising Pulse     W+I  House Call: "Please run." Then he comes in through the wall of the screen
// The giant is one painter (giant) that carves any pose in any size with js/sculpt.js: his sprite sheet, and three times as
// large for the ultimate. Grey, never green.
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, D = SW.data, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor;
  const RD = PI / 180, LAVA = ['#7a1c08', '#ff6a1a', '#ffd24a'], DUST = ['#1c1618', '#4c4446', '#8a8082'], PAPER = ['#5a5668', '#e8e4ec', '#ffffff'];
  const SKIN = { kind: 'skin', amp: 0.75, ramp: ['#080607', '#1b191b', '#302d31', '#4b484d', '#6b676d', '#8f8a90', '#b8b2b6'] }, MANE = { kind: 'fur', len: 5, amp: 1.25, ramp: ['#020104', '#0b0910', '#17131e', '#292233', '#423850'] };
  const VEST = { kind: 'cloth', len: 5, amp: 0.8, ramp: ['#110906', '#2c180e', '#4c2c1a', '#6e442a', '#8f5f3d', '#b08058'] }, SHIRT = { kind: 'cloth', len: 4, amp: 1, ramp: ['#221d2a', '#6c6678', '#a8a2b0', '#d6d2da', '#f2f0f4', '#ffffff'] }, TROU = { kind: 'cloth', len: 4, amp: 0.8, ramp: ['#060509', '#13111a', '#221f2a', '#353140', '#4b4656'] };
  const ROCK = { kind: 'stone', len: 6, amp: 1, ramp: ['#0c0a0c', '#262326', '#444044', '#686267', '#918a8e', '#bab3b5'] };
  const big = p => !!p && p.awakeT > 0;

  // ================= THE BIG ONE, carved =================
  // a pose: [lean, near arm, its elbow, far arm, its elbow, near leg, its knee, far leg, its knee, { air, hy }]; degrees, 0 hangs down
  const p9 = (...a) => a, mir = q => [q[0], q[3], q[4], q[1], q[2], q[7], q[8], q[5], q[6], q[9]], A1 = { air: 1 };
  const RUN = [p9(34, -30, 50, 60, 40, 48, 20, -38, 40), p9(38, 0, 60, 35, 50, 30, 40, -48, 70), p9(34, 40, 40, 0, 60, 8, 50, 10, 90), p9(30, 62, 30, -28, 50, -14, 20, 42, 70)];
  const POSE = {
    idle: [p9(16, 18, 28, -8, 30, 20, 26, -16, 22), p9(19, 22, 32, -6, 34, 22, 30, -17, 25)], run: RUN.concat(RUN.map(mir)), jump: [p9(10, 150, 30, 130, 40, 40, 70, 5, 60, A1)], fall: [p9(24, 160, 20, 140, 30, 30, 60, -20, 50, A1)],
    dash: [p9(52, 80, 40, 60, 50, 50, 50, -50, 30, { air: 1, hy: 3 })], guard: [p9(8, 95, 95, 85, 100, 26, 34, -22, 30)], hurt: [p9(-10, -20, 40, -40, 30, 24, 20, -10, 28)], down: [p9(-84, -100, 10, -80, 10, 88, 6, 78, 10, { air: 1, hy: 18 })],
    a1: [p9(4, -40, 90, 40, 80, 24, 26, -22, 20), p9(30, 92, 4, -20, 70, 34, 26, -28, 12), p9(22, 60, 50, 0, 70, 26, 26, -20, 20)], a2: [p9(20, 60, 60, -50, 80, 26, 26, -24, 20), p9(28, 10, 80, 96, 4, 34, 30, -30, 10), p9(20, 30, 60, 50, 50, 26, 26, -20, 20)],
    a3: [p9(34, -30, 70, 10, 80, 34, 60, -20, 50), p9(-4, 150, 20, -20, 60, 24, 20, -24, 14), p9(6, 110, 40, 0, 60, 24, 24, -20, 20)], a4: [p9(-16, 175, 10, 170, 14, 24, 26, -26, 22), p9(46, 62, 4, 58, 8, 40, 50, -32, 24), p9(34, 40, 20, 36, 24, 30, 36, -24, 24)],
    launcher: [p9(36, -20, 60, 0, 80, 40, 70, -20, 60), p9(-10, 168, 6, -30, 40, 16, 10, -18, 10), p9(-2, 120, 30, -10, 40, 18, 14, -16, 14)], sweep: [p9(-6, 70, 60, 40, 70, 80, 80, -8, 16), p9(28, 40, 50, -20, 60, 36, 10, -26, 30), p9(22, 40, 50, 0, 60, 28, 26, -22, 26)],
    air: [p9(-10, 175, 20, 170, 20, 40, 70, 0, 60, A1), p9(48, 60, 0, 56, 4, 30, 40, -30, 50, A1), p9(36, 40, 20, 30, 24, 30, 50, -20, 50, A1)], cast: [p9(4, 40, 110, 30, 110, 24, 30, -20, 24), p9(26, 88, 10, 80, 12, 30, 28, -26, 16), p9(20, 60, 40, 50, 44, 26, 26, -22, 22)],
    special: [p9(-14, 170, 20, 160, 30, 24, 30, -24, 24), p9(44, 50, 0, 40, 10, 40, 48, -32, 20), p9(34, 36, 20, 30, 24, 32, 38, -26, 24)], charge: [p9(6, 30, 110, 20, 110, 30, 40, -28, 36), p9(9, 34, 114, 24, 114, 31, 42, -29, 38)],
    climb: [p9(4, 160, 20, 120, 60, 30, 60, 5, 20, A1), p9(4, 120, 60, 160, 20, 5, 20, 30, 60, A1)], cling: [p9(0, 110, 40, 90, 60, 40, 80, 10, 40, A1)], cheer: [p9(-10, 160, 40, 155, 45, 18, 10, -18, 10)]
  };
  const Lm = { th: 12, sh: 12, ua: 17, fa: 16 };
  // o: { k how large, roar his mouth is open, up only the upper body, wide the arms spread for the clap }
  function giant(S, Q, o) {
    o = o || {}; const K = o.k || 1, z = n => n * K, [lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, m0] = Q, m = m0 || {}, la = lean * RD; S.save(); S.scale(K);
    const leg = (t, k) => { const a = t * RD, b = (t - k) * RD, x = sin(a) * Lm.th, y = cos(a) * Lm.th; return [x, y, x + sin(b) * Lm.sh, y + cos(b) * Lm.sh]; }, arm = (s, e) => { const a = s * RD, b = (s + e) * RD, x = sin(a) * Lm.ua, y = cos(a) * Lm.ua; return [x, y, x + sin(b) * Lm.fa, y + cos(b) * Lm.fa, b]; };
    const F = leg(lF, lFk), B = leg(lB, lBk), hy = m.air ? -29 + (m.hy || 0) : -max(F[3], B[3]) - 5, sl = sin(la), cl = cos(la), T = (x, y) => [x * cl - y * sl, hy + x * sl + y * cl];
    const glow = (pts, thin) => { if (K > 1.6) { S.ln(pts, '#7a1c08', thin ? 3 : 4, { on: true }); S.ln(pts, '#ff6a1a', thin ? 1 : 2, { on: true }); if (!thin) S.ln(pts, '#ffd24a', 1, { on: true }); } else S.ln(pts, '#ff6a1a', 1, { on: true }); };
    // a crack running down a limb from a to b, r how far it strays, with a branch
    const crack = (a, b, r, sd, n) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, L = []; for (let i = 0; i <= n; i++) { const u = 0.1 + 0.8 * i / n, v = (h2(i, sd) - 0.5) * r * 1.4; L.push([a[0] + dx * u + nx * v, a[1] + dy * u + ny * v]); } glow(L); const j = L[1 + sd % (n - 1)], s = h2(sd, 4) > 0.5 ? 1 : -1; glow([j, [j[0] + nx * s * r * 0.5 + dx * 0.08, j[1] + ny * s * r * 0.5 + dy * 0.08], [j[0] + nx * s * r * 0.8 + dx * 0.02, j[1] + ny * s * r * 0.8 + dy * 0.02]], true); S.px(j[0], j[1], '#ffd24a', true); };
    function limbA(sx, sy, Aq, zz, dark, sd) {
      const e = [sx + Aq[0], sy + Aq[1]], w = [sx + Aq[2], sy + Aq[3]], c = [lerp(e[0], w[0], 0.42), lerp(e[1], w[1], 0.42)];
      S.group(SKIN, { z: z(zz), sm: z(2.2), dark, sd }, () => { S.ell(sx, sy, 9, 8.8, 0); S.cap(sx, sy, 8, e[0], e[1], 6); S.cap(e[0], e[1], 6.2, c[0], c[1], 7.4); S.cap(c[0], c[1], 7.4, w[0], w[1], 5.8); });
      crack([sx, sy - 6], e, 9, sd, 4); crack(e, w, 8, sd + 6, 4);
      S.save(); S.translate(w[0], w[1]); S.rotate(PI / 2 - Aq[4]);
      S.group(SHIRT, { z: z(zz + 1), sm: 0, dark: dark - 0.05, sd: sd + 2, clip: (x, y) => x < 0.4 + 1.8 * h2(floor(y / 1.7), sd) }, () => S.cap(-2.6, 0, 6.7, 0.6, 0, 6.5));   // what is left of the sleeve
      S.group(SKIN, { z: z(zz + 1.6), sm: z(1.4), dark, sd: sd + 3 }, () => { S.ell(5, 0, 7.4, 7.2, 0); S.cap(2, -5, 2.8, 9, -5.4, 2.4); });
      for (let i = 0; i < 4; i++) S.group(SKIN, { z: z(zz + 5 + (i & 1) * 0.6), sm: 0, dark: dark + 0.04, sd: sd + 20 + i, cast: false }, () => S.cap(8.6, -4.6 + i * 3.4, 2.3, 11.4, -4 + i * 3, 2.1));
      S.restore();
    }
    function limbL(hx, L, zz, dark, sd) {
      const k = [hx + L[0], hy + L[1]], a = [hx + L[2], hy + L[3]], c = [lerp(k[0], a[0], 0.4), lerp(k[1], a[1], 0.4)];
      S.group(SKIN, { z: z(zz), sm: z(1.6), dark, sd }, () => { S.cap(k[0], k[1], 5, a[0], a[1], 4.2); S.cap(a[0] - 0.8, a[1] + 1.2, 4, a[0] + 6, a[1] + 2.4, 3.2); }); S.ln([[a[0] + 6, a[1] + 1.4], [a[0] + 6, a[1] + 4]], '#0c0a0c', 1, { on: true }); S.ln([[a[0] + 3.6, a[1] + 2], [a[0] + 3.6, a[1] + 4.4]], '#0c0a0c', 1, { on: true });
      S.group(TROU, { z: z(zz + 2), sm: z(1.8), dark, sd: sd + 1 }, () => { S.cap(hx, hy + 0.6, 7.2, k[0], k[1], 5.8); S.cap(k[0], k[1], 5.8, c[0], c[1], 5.4); });
    }
    const s0 = T(5, -20.5), s1 = T(-2.4, -20.5);
    limbA(s0[0], s0[1], arm(aB, aBe), 0, -0.2, 31); if (!o.up) limbL(3, B, 12, -0.17, 41);
    // the trunk: hunched shoulders, what is left of a waistcoat and a shirt
    const body = r => { S.cap(0, -2, 8 + r, 0, -13, 10.4 + r); S.cap(0, -13, 10.4 + r, 1, -20, 11.6 + r); S.ell(-6, -23, 10.4 + r, 8 + r, -0.35); S.ell(8, -17.6, 5.8 + r, 6.4 + r, 0); }, open = y => lerp(9.6, 3.2, c1((-y - 3) / 21));
    S.save(); S.translate(0, hy); S.rotate(la); S.group(TROU, { z: z(18), sm: z(2), sd: 51 }, () => S.ell(0, 0.4, 8.6, 6.4, 0));
    S.group(SKIN, { z: z(19), sm: z(2.6), sd: 3 }, () => body(0)); S.shade([[5, -13], [12, -13]], -0.2, 1); S.shade([[4, -8], [10, -8.4]], -0.16, 1); crack([5, -25], [11, -9], 6, 77, 4);
    S.group(SHIRT, { z: z(19.6), sm: z(2.6), sd: 11, clip: (x, y) => x > open(y) - 1.4 && x < open(y) + 2.4 + 1.6 * h2(floor(y / 2), 3) && y < -2.4 && y > -27 }, () => body(0.5));
    S.group(VEST, { z: z(20), sm: z(2.6), sd: 7, clip: (x, y) => x <= open(y) && y > -26.5 && y < 1.4 + 4.4 * h2(floor((x + 40) / 2.6), 9) - 2 }, () => body(0.8)); for (let i = 0; i < 3; i++) S.px(open(-5 - i * 5) - 1.8, -5 - i * 5, '#d8b070', true); S.shade([[-7, -4], [-2, -16]], -0.14, 1); S.restore();
    if (!o.up) limbL(-2, F, 34, 0, 61);
    const near = aF > 48 && aF < 125; if (near) limbA(s1[0], s1[1], arm(aF, aFe), 64, 0, 91);
    // the head: heavy jaw, small burning eyes, a wild black mane that runs down the back
    const over = aF > 48 && aF < 125 ? 60 : 0, hd = over ? T(7, -31) : T(10, -28.5); S.save(); S.translate(hd[0], hd[1] - (over ? 5 : 0)); S.rotate(la * (over ? 0.12 : 0.5));
    S.group(MANE, { z: z(40 + over), sm: z(2), tuft: z(5), sd: 71 }, () => { S.cap(-3, -5, 6.4, -12, -2.4, 6.2); S.cap(-12, -2.4, 6.2, -19, 7, 4.2); }); S.group(SKIN, { z: z(41 + over), sm: z(2), sd: 73, dark: -0.08 }, () => S.cap(-5, 6, 6.4, 0, 2, 6));
    S.group(SKIN, { z: z(48 + over), sm: z(1.3), sd: 75 }, () => { S.ell(0, -1, 7.4, 6.8, 0); S.ell(3.4, 2.2, 4.4, 3.8, 0); if (o.roar) S.cap(1.6, 6, 4.4, 6.4, 9.6, 3.4); else S.cap(1.6, 4.4, 4.8, 6.4, 5.8, 3.7); S.ell(6, -2.8, 3.2, 1.9, 0.12); S.ell(8, 0.8, 2.1, 1.9, 0); });
    if (o.roar) { S.poly([[3.4, 4.4], [9.6, 3], [10.4, 5.6], [9, 9.4], [5, 9.6], [3.4, 7.4]], '#2c0406', { on: false }); S.poly([[5, 7.4], [8.4, 7], [8, 9], [5.4, 9.2]], '#a8202a'); S.ln([[4, 4.6], [9.4, 3.6]], '#f4e6c8', max(1, R(K * 0.7))); for (let i = 0; i < 4; i++) S.poly([[4.4 + i * 1.5, 4.2 - i * 0.2], [5.6 + i * 1.5, 4 - i * 0.2], [5 + i * 1.5, 6 - i * 0.2]], '#f4e6c8'); S.poly([[5, 9.4], [5.8, 9.2], [5.4, 7.6]], '#f4e6c8'); S.poly([[8, 9], [8.9, 8.8], [8.6, 7.2]], '#f4e6c8'); } else { S.ln([[4, 5.8], [9.6, 4.9]], '#0c0608', 1); S.px(8, 4.4, '#e8dcc0'); S.px(5.4, 4.8, '#e8dcc0'); }
    S.ln([[2, -2.4], [8.6, -1.4]], '#0a0608', max(1, R(K * 0.6))); if (K > 1.6) { S.poly([[3, -1.4], [7.4, -0.7], [6.8, 0.6], [3.8, 0.2]], '#ff6a1a'); S.poly([[4.2, -1], [6.4, -0.6], [6, 0.2], [4.6, 0]], '#ffe27a'); S.px(5.4, -0.5, '#ffffff'); } else { S.px(4.2, -0.6, '#ff6a1a'); S.px(5.2, -0.5, '#ffe27a'); S.px(6.2, -0.4, '#ff6a1a'); }
    S.group(SKIN, { z: z(56 + over), sm: 0, sd: 79 }, () => S.cap(-2.6, 0, 1.8, -5.2, -4.6, 0.7)); S.group(MANE, { z: z(54 + over), sm: z(1.4), tuft: z(3.4), sd: 81 }, () => { S.cap(3.6, -6.4, 2.2, -4, -6.6, 5); S.cap(-4, -6.6, 5, -10, -2.6, 5.4); S.cap(-3.6, -2, 3, -4.4, 4.6, 1.8); }); S.restore();
    if (!near) limbA(s1[0], s1[1], arm(aF, aFe), 64, 0, 91); S.restore();
  }
  // his sprites: painted frame by frame when first drawn, like everybody else's (js/art.js)
  const CW = 184, CH = 122, SIZE = 1.1;
  TH.sheet(() => {
    const list = [], anims = {}; Object.keys(POSE).forEach(n => { anims[n] = POSE[n].map(q => { list.push([n, q]); return list.length - 1; }); });
    art.sheets.hugo_aw = art.sheet({ fw: CW, fh: CH, cols: 8, ox: CW / 2, oy: CH - 3, anims }, { n: list.length, paint(x, i) { const S = SW.sculpt, [n, q] = list[i]; S.begin(CW, CH, CW / 2, CH - 4); giant(S, q, { k: SIZE, roar: n === 'cheer' || n === 'charge' || n === 'hurt' || (n === 'a4' || n === 'launcher') && i === anims[n][1] }); x.drawImage(S.done({ edge: '#070507' }), 0, 0); }, passes: [] });
  });
  // three times as large, only what shows above the belt: for the ultimate
  const huge = (key, q, roar, mono) => sc('hugohuge' + key, 400, 300, 150, 280, S => giant(S, q, { k: 3.1, roar, up: true }), { edge: '#070507', mono });

  // ================= bits of the small man's bag and of the floor =================
  const slabP = i => sc('hugoslab' + i, 44, 48, 22, 44, S => { S.rotate([-0.5, 0.32, -0.2][i]); S.group(ROCK, { sm: 0, sd: 3 + i * 7 }, () => S.slab([[-13, 4], [-15, -20], [-6, -30 + i * 3], [7, -27], [14, -12], [12, 4]], 4, 6)); S.ln([[-9, 0], [-4, -9], [-7, -16], [0, -24]], '#ff6a1a', 1, { on: true }); S.ln([[-4, -9], [4, -7], [8, -13]], '#ff6a1a', 1, { on: true }); S.px(-4, -9, '#ffd24a', true); }, { edge: '#0a080a' });
  // a piece of the floor with its tiles on top and the glowing earth under it, turned to a / 12 of a circle
  const chunk = a => { const i = ((R(a / (PI * 2) * 12) % 12) + 12) % 12; return sc('hugochunk' + i, 84, 84, 42, 42, S => { S.rotate(i / 12 * PI * 2); S.group(ROCK, { sm: 1.4, sd: 5 }, () => { S.slab([[-27, -10], [27, -10], [23, 4], [13, 15], [2, 20], [-12, 16], [-23, 5]], 6, 10); }); S.group(TH.mat('stone', '#8a8a98', { len: 9, amp: 0.5 }), { sm: 0, z: 12, sd: 9 }, () => S.slab([[-29, -16], [29, -16], [28, -9], [-28, -9]], 1.6, 3)); for (let j = -2; j < 3; j++) S.ln([[j * 11, -16], [j * 11 + 1, -9]], '#1a181e', 1, { on: true }); [[-16, 3, -4, 9, 1, 2], [5, 4, 9, 11, 17, 3], [-6, -4, 2, 0, 9, -5]].forEach(q => { S.ln([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], '#ff6a1a', 1, { on: true }); S.px(q[2], q[3], '#ffd24a', true); }); }, { edge: '#0a080a' }); };
  const syringe = () => TH.pic('hugosyringe', 25, 9, c => { const f = (k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); }; f('#d8e4ec', 4, 0, 7, 1); f('#7ad8b0', -5, -2, 8, 4); f('#c8fff0', -5, -2, 8, 1); f('#f0f8ff', 3, -2, 1, 4); f('#e8eef4', -7, -2, 2, 4); f('#a8b4c4', -10, 0, 3, 1); f('#e8eef4', -11, -2, 1, 5); }, { outline: '#101820' });
  const TOOLS = ['#e8e4ec', '#7ad8b0', '#e04848', '#c8a060'];
  // paper, bandages and little bottles in the air
  function spill(z, x, y, d, n) { show(z, x, y, 46, (ctx, sx, sy, t) => { for (let i = 0; i < n; i++) { const vx = d * (0.6 + h2(i, 3) * 2.8) * (i % 4 ? 1 : -0.5), vy = -2.6 - h2(i, 5) * 2.4, k = i % 4, X = sx + vx * t * 0.8, Y = min(sy + 26, sy + vy * t + t * t * (k ? 0.11 : 0.05)), w = k ? 2 : 1 + abs(R(4 * cos(t * 0.22 + i))); ctx.globalAlpha = 1 - c1((t - 34) / 12); if (k) { rect(ctx, '#14101a', X - 1, Y - 1, 4, 5); rect(ctx, TOOLS[k], X, Y, 2, 3); rect(ctx, '#ffffff', X, Y, 1, 1); } else { rect(ctx, '#14101a', X - 1, Y - 1, w + 2, 6); rect(ctx, '#f4f2f8', X, Y, w, 4); if (w > 2) rect(ctx, '#8a86a0', X + 1, Y + 1, w - 2, 1); } } }); }
  // the floor breaks: slabs stand up one after another, running away from the blow
  function quake(p, z, x, d, dmg, n) {
    const gy = N.floorY(z, x, p.y - 8), hs = new Set(); show(z, x, gy, 58, (ctx, sx, sy, t) => {
      const a = t > 42 ? 1 - (t - 42) / 16 : 1; ctx.globalAlpha = a; TH.cracks(ctx, sx, sy, 70, c1(t / 9), '#120d10', t < 34 ? '#ff6a1a' : '#5a2010'); if (d) for (let i = 0; i < n; i++) { const s = t - 1 - i * 4; if (s < 0) continue; const u = s < 6 ? out(s / 6) : 1 - inn((s - 6) / 26), X = sx + d * (12 + i * 25); if (u <= 0.02) continue; ctx.save(); ctx.beginPath(); ctx.rect(X - 26, sy - 70, 52, 71); ctx.clip(); blit(ctx, slabP(i % 3), X, sy + 34 * (1 - u) + 1, d); ctx.restore(); if (s < 14) TH.puffs(ctx, X, sy - 3, 13, s / 14, DUST, { n: 6, seed: i, rise: 6, flat: 0.45 }); }
    }, { hurts: true, tick(v) { if (d) for (let i = 0; i < n; i++) if (v.t === 3 + i * 4) { const X = x + d * (12 + i * 25); if (i % 2 === 0) sfx('heavy'); fx.shake(3, 5); N.hit(X - 15, gy - 36, 30, 38, dmg, { kx: d * 1.4, ky: -5, stun: 30, heavy: true, hitSet: hs, srcX: X - d * 10 }); } } });
  }

  // ================= small =================
  function bag(p, z, dmg) {   // both hands, eyes shut
    const d = p.face, hs = new Set(); sfx('swing');
    z.shots.push(new N.Drive(p, 20, t => { p.vx = t < 5 ? 0 : t < 11 ? d * 3 : p.vx * 0.7; p.pose = t < 5 ? ['a4', 0] : t < 12 ? ['a4', 1] : ['a4', 2]; if (t === 5) sfx('swing'); if (t >= 5 && t <= 9 && N.hit(p.x + (d > 0 ? 0 : -46), p.y - 44, 46, 46, dmg, { hitSet: hs, kx: d * 5.4, ky: -4, stun: 34, heavy: true, srcX: p.x })) { sfx('heavy'); fx.shake(6, 9); spill(z, p.x + d * 28, p.y - 26, d, 11); burst(z, p.x + d * 30, p.y - 24, { r: 19, n: 9, cols: PAPER, life: 18 }); } }));
    show(z, p.x, p.y, 16, (ctx, sx, sy, t) => { if (t < 5) return; const u = c1((t - 5) / 5); TH.arc(ctx, sx + d * 4, sy - 22, 33, lerp(-2.2, -1.9, u), lerp(-2, 0.75, out(u)), 9 * (1 - c1((t - 9) / 7)), ['#1a1420', '#5a4438', '#f0e8dc'], d); }, { on: p, while: () => p.state === 'cast' });
  }
  function sorry(p, z, dmg) {
    sfx('move'); TH.stance(p, z, { n: 28, pose: ['guard', 0], answer(a, zz, e) {
      const x0 = a.x, dir = e ? (e.x >= a.x ? 1 : -1) : a.face, X = SW.clamp((e ? e.x : a.x + dir * 20) + dir * 30, 14, zz.pw - 14); sfx('dash'); spill(zz, a.x, a.y - 22, dir, 12); N.pop(a, 'SORRY!', '#ffffff');
      zz.shots.push(new N.Drive(a, 20, t => { a.vx = 0; a.iframes = max(a.iframes, 4); a.face = dir; a.pose = t < 12 ? ['sweep', 1] : ['hurt', 0]; a.x = lerp(x0, X, ease(t / 12)); if (t === 6 && e) { N.hurt(e, dmg, { kx: -dir * 3, ky: -5.6, stun: 44, down: true, heavy: true, srcX: a.x + dir * 20 }); sfx('heavy'); fx.shake(5, 8); burst(zz, e.x, e.y - 10, { r: 16, n: 8, cols: PAPER, life: 16, flat: 0.5 }); } }, () => { a.face = -dir; }));
    } });
    show(z, p.x, p.y, 28, (ctx, sx, sy, t) => { const k = (t % 14) / 14; for (const s of [-1, 1]) TH.arc(ctx, sx, sy - 22, 17 + k * 5, 0.5 + k * 0.4, 1.3 + k * 0.4, 2, ['#c8c4d8'], s); }, { on: p, while: () => p.state === 'cast' });
  }
  function needle(p, z, dmg, up) {
    const d = p.face, a = up ? -0.7 : TH.aim(p, z, 14, -26, -0.8, 0.8), n = 9.4; sfx('shoot');
    N.shot(p, z, 'bigpulse', { x: p.x + d * 14, y: p.y - 26, vx: d * cos(a) * n, vy: sin(a) * n, life: 40, w: 16, h: 10, dmg, kx: 1, ky: -0.8, stun: 24, paint(ctx, x, y, s) { TH.guard(() => { TH.line(ctx, x - s.vx * 3, y - s.vy * 3, x, y, 2, ['#3a8a70', '#7ad8b0'], { taper: -1 }); TH.put(ctx, syringe(), x, y, d, { r: atanD(s.vy, s.vx, d) }); })(ctx); }, onEnd(g, zz, impact) { void impact; const f = TH.foe(p), e = zz.ents[0]; if (f && e && abs(this.x - f.p.x) < 26 && this.y > f.p.y - f.p.h - 14 && this.y < f.p.y + 8 && f.p.state === 'hurt') { TH.slow(f, 170); const ox = this.x - f.p.x, oy = this.y - f.p.y; show(zz, f.p.x, f.p.y, 70, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 55) / 15); TH.put(ctx, syringe(), sx + ox * 0.4, sy + oy, d, { r: 0.15 + 0.06 * sin(t * 0.6) }); const k = c1(t / 40); if (k < 1) for (let i = 0; i < 5; i++) { const u = (t * 0.05 + i / 5) % 1; rect(ctx, '#7ad8b0', sx + (h2(i, 3) - 0.5) * 18, sy - 40 * u, 2, 2); } }, { on: f.p }); } } });
  }
  const atanD = (vy, vx, d) => Math.atan2(vy, vx * d);
  function breath(p, z) {   // in, and out; a blow ends it
    sfx('charge'); const M = p.hpMax(); z.shots.push(new N.Drive(p, 54, t => { p.vx *= 0.6; p.pose = ['idle', t < 28 ? 0 : 1]; if (t === 26 || t === 40 || t === 54) p.heal(M * 0.027); if (t === 28) sfx('select'); }));
    show(z, p.x, p.y, 54, (ctx, sx, sy, t) => {
      const cx = sx + p.face * 3, cy = sy - 24; if (t < 28) for (let i = 0; i < 16; i++) { const u = (t * 0.045 + h2(i, 2)) % 1, a = i / 16 * PI * 2 + u * 0.8, r = 44 * (1 - u) + 4; TH.line(ctx, cx + cos(a) * r, cy + sin(a) * r * 0.8, cx + cos(a) * (r + 6 * (1 - u)), cy + sin(a) * (r + 6 * (1 - u)) * 0.8, 1, u > 0.6 ? '#ffffff' : '#9ad8e8'); } else { const u = (t - 28) / 26; for (let i = 0; i < 3; i++) { const q = c1(u * 1.4 - i * 0.18); if (q > 0 && q < 1) { ctx.globalAlpha = 1 - q; TH.oval(ctx, cx, cy, 6 + 38 * q, 5 + 30 * q, i ? '#9affc0' : '#ffffff', 1, { sk: 5 }); } } ctx.globalAlpha = 1; for (let i = 0; i < 8; i++) { const q = (u * 1.3 + h2(i, 6)) % 1; rect(ctx, i % 2 ? '#9affc0' : '#ffffff', sx + (h2(i, 9) - 0.5) * 26, sy - 6 - q * 44, 1, 3); rect(ctx, i % 2 ? '#9affc0' : '#ffffff', sx + (h2(i, 9) - 0.5) * 26 - 1, sy - 5 - q * 44, 3, 1); } }
    }, { on: p, while: () => p.state === 'cast' });
  }
  const fistB = () => sc('hugofist', 60, 52, 26, 26, S => { S.scale(2.3); S.group(SKIN, { sm: 2, sd: 5 }, () => { S.ell(2, 0, 8, 8.4, 0); S.cap(-3, -5.4, 3, 7, -6, 2.8); }); for (let i = 0; i < 4; i++) S.group(SKIN, { sm: 0.4, z: 14 + (i & 1), sd: 20 + i, dark: 0.04 }, () => S.cap(6, -5 + i * 3.7, 2.7, 9.6, -4.4 + i * 3.4, 2.4)); S.ln([[-7, -2], [-3, 1], [-1, -3], [3, 0]], '#ff6a1a', 1, { on: true }); S.ln([[-3, 1], [-2, 5], [2, 7]], '#ff6a1a', 1, { on: true }); S.px(-3, 1, '#ffd24a'); S.px(-1, -3, '#ffd24a'); }, { edge: '#070507' });
  function dontMakeMe(p, z, dmg) {   // for one blow, one arm is not his
    const d = p.face, hs = new Set(), T = 16; sfx('charge'); p.iframes = max(p.iframes, 5);
    z.shots.push(new N.Drive(p, 46, t => {
      if (!p.onGround) p.vy = min(p.vy, 0.6); p.pose = t < T ? ['hurt', 0] : t < 30 ? ['a2', 1] : ['guard', 0]; p.vx = t < T ? 0 : t < T + 7 ? d * 5.4 : p.vx * 0.6; if (t === 6 || t === 12) { sfx('heavy'); fx.shake(3, 5); } if (t === T) { sfx('roar'); sfx('dash'); }
      if (t >= T && t <= T + 6 && N.hit(p.x + (d > 0 ? 0 : -94), p.y - 54, 94, 56, dmg, { hitSet: hs, kx: d * 10, ky: -4.6, stun: 48, heavy: true, down: true, breaker: true, srcX: p.x })) { sfx('explode'); fx.shake(11, 16); fx.flash('#ffd0a0', 4); burst(z, p.x + d * 82, p.y - 28, { r: 34, n: 18, cols: LAVA, life: 24, chip: 'line' }); quake(p, z, p.x + d * 60, 0, 1, 0); }
    }));
    show(z, p.x, p.y, 46, (ctx, sx, sy, t) => {
      const s = [sx - d * 1, sy - 29], g = t < T ? 0.35 + 0.4 * c1(t / T) + (t > 5 && t < 9 || t > 11 && t < 15 ? 0.12 : 0) : t < 32 ? 1 : 1 - ease((t - 32) / 13), u = t < T ? 0 : t < T + 5 ? out((t - T) / 5) : 1 - 0.75 * ease((t - T - 9) / 16), fxp = sx + d * lerp(-20, 78, u) * (0.45 + 0.55 * g), fyp = sy + lerp(-20, -28, u) - (t < T ? sin(t * 1.9) * 1.5 : 0), el = [lerp(s[0], fxp, 0.5) - d * 2, lerp(s[1], fyp, 0.5) + 9 * (1 - u) * g + 3];
      if (g < 0.08) return; if (u > 0.4 && t < T + 12) { TH.rush(ctx, fxp - d * 12, fyp + 20, d, t * 2, 10, '#ff8a3a', { h: 42, len: 46, far: 60 }); TH.arc(ctx, sx + d * 10, sy - 26, 62, -0.7, 0.5, 14 * (1 - (t - T) / 12), ['#3a1408', '#ff6a1a', '#ffd24a'], d, 0.5); }
      TH.limb(ctx, TH.bez(s, [lerp(s[0], el[0], 0.6), s[1] + 2], [el[0], el[1]], [fxp - d * 12 * g, fyp], 7), 3 + 4 * g, 4 + 8 * g, SKIN); for (let i = 0; i < 4; i++) { const k = 0.25 + i * 0.18; TH.line(ctx, lerp(s[0], fxp, k) + 2, lerp(s[1], fyp, k) - 3 * g, lerp(s[0], fxp, k + 0.12), lerp(s[1], fyp, k + 0.12) + 4 * g * (i % 2 ? 1 : -1), 1, i % 2 ? '#ffd24a' : '#ff6a1a'); } blit(ctx, fistB(), fxp, fyp, d, 1, g, g);
      if (t < T) TH.oval(ctx, fxp, fyp, 34 * (1 - t / T) + 8, 30 * (1 - t / T) + 8, '#ff6a1a', 1, { sk: 4, a: t * 0.2 });
    }, { on: p, while: v => p.state === 'cast' || v.t > 40 });
  }

  // ================= big =================
  function bigFist(p, z, dmg) {
    const d = p.face, hs = new Set(), T = 9; sfx('swing'); if (!p.onGround) p.vy = max(p.vy, 4);
    z.shots.push(new N.Drive(p, 30, t => { p.vx *= 0.5; if (!p.onGround && t < 26) { p.vy = min(12, p.vy + 1); } p.pose = t < T ? ['a4', 0] : t < T + 12 ? ['a4', 1] : ['a4', 2]; if (t === T) { sfx('explode'); sfx('heavy'); fx.shake(10, 16); G.hitstop = max(G.hitstop, 3); const x = p.x + d * 44; N.hit(p.x + (d > 0 ? -6 : -74), p.y - 66, 80, 70, R(dmg * 1.15), { hitSet: hs, kx: d * 4, ky: -5.4, stun: 36, heavy: true, srcX: p.x }); burst(z, x, p.y - 4, { r: 30, n: 16, cols: LAVA, life: 22, flat: 0.45, up: 14 }); quake(p, z, x, d, max(1, R(dmg * 0.55)), 5); } }));
    show(z, p.x, p.y, 16, (ctx, sx, sy, t) => { if (t < T - 2) return; const u = c1((t - T + 2) / 4); TH.arc(ctx, sx + d * 4, sy - 40, 46, -2.1, lerp(-2, 0.9, u), 14 * (1 - c1((t - T - 1) / 6)), ['#141014', '#6a6468', '#ffd0a0'], d); }, { on: p, while: () => p.state === 'cast' });
  }
  function clap(p, z, dmg) {
    const d = p.face, T = 10, x0 = p.x + d * 26, y0 = p.y - 34, hs = new Set(); sfx('charge');
    z.shots.push(new N.Drive(p, 30, t => { p.vx *= 0.5; if (!p.onGround) p.vy = min(p.vy, 0.6); p.pose = t < T ? ['cheer', 0] : t < T + 13 ? ['cast', 1] : ['cast', 2]; if (t === T) { sfx('explode'); sfx('perfect'); fx.shake(9, 14); G.hitstop = max(G.hitstop, 3); } }));
    show(z, x0, y0, 44, (ctx, sx, sy, t, v) => {   // the air itself, bent; the dust it tears off the floor
      const s = t - T; if (s < 0) return; const a = 1 - ease((s - 12) / 20), X = sx, h = 22 + s * 2.2; if (s < 4) { TH.star(ctx, X, sy, 8, 34, 9, 0.2, '#ffffff'); TH.star(ctx, X, sy, 5, 20, 9, 0.5, '#ffd24a'); } ctx.globalAlpha = a;
      for (let i = 0; i < 4; i++) { const q = s * 6.6 - i * 13; if (q < 0) continue; TH.arc(ctx, X - d * 20 + d * q, sy, 26 + q * 0.16, -1.15, 1.15, (6 - i) * a, i ? ['#6a7488', '#d8e4f4'] : ['#8a94a8', '#ffffff'], d, h / 26); }
      const gy = sy + (p.y - y0); for (let i = 0; i < 9; i++) { const q = s * 6.6 - i * 16; if (q < 0 || q > 170) continue; TH.puffs(ctx, X + d * q, gy - 2, 10 + i * 0.4, c1((s - q / 6.6) / 18), DUST, { n: 5, seed: i, rise: 12, flat: 0.5 }); } void v;
    }, { hurts: true, tick(v) { const s = v.t - T; if (s < 0 || s > 22) return; const X = x0 + d * (s * 6.6 - 12); if (N.hit(X - 20, y0 - 34, 40, 70, dmg, { hitSet: hs, kx: d * 6.4, ky: -4.4, stun: 40, heavy: true, down: true, srcX: X - d * 20 })) burst(z, X, y0, { r: 24, n: 10, cols: ['#6a7488', '#d8e4f4', '#ffffff'], chip: 'line' }); } });
  }
  function leap(p, z, dmg) {   // across the screen, and down
    const d0 = p.face, e = TH.near(p, z, 420), X = SW.clamp(e ? e.x : p.x + d0 * 150, 26, z.pw - 26), x0 = p.x, y0 = p.y, gy = N.floorY(z, X, min(p.y, 14 * 16) - 4), T0 = 9, T1 = 34, H = 104, o = { x: X }; sfx('charge');
    z.shots.push(new N.Drive(p, 48, t => {
      if (t < T0) { p.vx = 0; p.pose = ['charge', 0]; return; } if (t === T0) { sfx('dash'); sfx('heavy'); fx.shake(5, 8); fx.dust(p.x, p.y, 12); p.onGround = false; }
      if (t < T1) { if (e && !e.dead && t < T1 - 8) o.x += SW.clamp(SW.clamp(e.x, 26, z.pw - 26) - o.x, -2.4, 2.4); const u = (t - T0) / (T1 - T0); p.x = lerp(x0, o.x, ease(u)); p.y = lerp(y0, gy, u) - sin(PI * min(1, u * 1.04)) * H; p.vx = p.vy = 0; p.onGround = false; p.iframes = max(p.iframes, 2); p.face = o.x >= x0 ? 1 : -1; p.pose = u < 0.55 ? ['jump', 0] : ['air', u < 0.8 ? 0 : 1]; if (t % 2 === 0) fx.ghost('hugo_aw', p.pose[0], p.pose[1], p.x, p.y, p.face < 0); return; }
      p.pose = ['a4', t < T1 + 10 ? 1 : 2]; p.vx = 0; if (t === T1) { p.y = gy; p.vy = 1; sfx('explode'); sfx('roar'); fx.shake(14, 20); G.hitstop = max(G.hitstop, 4); N.hit(p.x - 58, gy - 60, 116, 64, dmg, { kx: 0, ky: -6.6, stun: 42, heavy: true, launch: true, srcX: p.x }); burst(z, p.x, gy - 4, { r: 44, n: 22, cols: LAVA, life: 28, flat: 0.4, up: 20 }); quake(p, z, p.x + 14, 1, 1, 0); quake(p, z, p.x + 20, 1, max(1, R(dmg * 0.2)), 3); quake(p, z, p.x - 20, -1, max(1, R(dmg * 0.2)), 3); }
    }));
    show(z, X, gy, T1, (ctx, sx, sy, t) => { const u = c1((t - 4) / (T1 - 4)), r = lerp(12, 40, u); TH.oval(ctx, sx, sy, r, r * 0.22, t % 4 < 2 ? '#ff6a1a' : '#7a1c08', 2, { sk: 5, a: t * 0.1 }); ctx.globalAlpha = 0.5 * u; TH.oval(ctx, sx, sy, r * 0.8, r * 0.16, '#000000', 3); }, { hz: { x: X, half: 46, at: T1 }, tick(v) { v.x = o.x; if (v.hz) v.hz.x = o.x; }, while: v => p.state === 'cast' || v.t > T1 - 2 });
  }
  function ragDoll(p, z, dmg) {
    const d = p.face, hs = new Set(); sfx('swing');
    z.shots.push(new N.Drive(p, 26, t => { p.vx = t < 4 ? 0 : t < 12 ? d * 4.6 : p.vx * 0.6; p.pose = t < 4 ? ['cast', 0] : t < 16 ? ['cast', 1] : ['cast', 2]; if (t >= 5 && t <= 13) N.hit(p.x + (d > 0 ? 4 : -52), p.y - 58, 48, 58, max(1, dmg), { hitSet: hs, kx: d * 2, ky: -2, stun: 34, heavy: true, srcX: p.x }); }));
    show(z, p.x, p.y, 18, (ctx, sx, sy, t) => { if (t > 3) TH.rush(ctx, sx + d * 34, sy - 6, d, t * 2, 7, '#c8bcc0', { h: 50, len: 30 }); }, { on: p, while: () => p.state === 'cast' });
  }
  const RAG = t => (t < 5 ? ['cast', 1] : t < 10 ? ['a4', 0] : t < 19 ? ['a4', 1] : t < 25 ? ['cheer', 0, -1] : t < 34 ? ['a4', 1, -1] : t < 40 ? ['cheer', 0] : ['a4', 1]);   // the third: he turns round for the slam behind him
  function uproot(p, z, dmg) {
    const d = p.face, T = 20, x = p.x + d * 30, gy = N.floorY(z, x, p.y - 8), hold = { x: p.x + d * 4, y: p.y - 86 }; sfx('charge'); sfx('heavy');
    z.shots.push(new N.Drive(p, 42, t => {
      p.vx *= 0.4; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 8 ? ['a4', 2] : t < T ? ['cheer', 0] : t < T + 10 ? ['a4', 1] : ['a4', 2]; if (t === 5) { sfx('explode'); fx.shake(7, 12); quake(p, z, x, 0, 1, 0); fx.dust(x, gy, 14); }
      if (t === T) {
        const e = TH.near(p, z, 380), n = 7.6, X0 = p.x + d * 14, Y0 = p.y - 74, dx = e ? max(20, (e.x - X0) * d) : 190, k = max(6, dx / n), g = 0.26, vy = ((e ? e.y - 18 : gy - 14) - Y0 - 0.5 * g * k * k) / k; sfx('roar'); sfx('dash'); fx.shake(5, 8);
        N.shot(p, z, 'bigpulse', { x: X0, y: Y0, vx: d * n, vy: SW.clamp(vy, -7, 5), g, life: 90, w: 44, h: 36, dmg: R(dmg * 0.82), kx: d * 7, ky: -5, stun: 46, heavy: true, down: true, breaker: true, paint(ctx, sx, sy, s) { TH.guard(() => { TH.puffs(ctx, sx - s.vx * 3, sy - s.vy * 3, 14, (s.t % 12) / 12, DUST, { n: 5, seed: s.t >> 2, rise: 2 }); blit(ctx, chunk((s.t || 0) * 0.17 * d), sx, sy); })(ctx); }, onEnd(gg, zz) { crash(p, zz, this.x, this.y, R(dmg * 0.26)); } });
      }
    }));
    show(z, x, gy, T, (ctx, sx, sy, t) => { const u = ease((t - 5) / 12), X = lerp(sx, sx + hold.x - x, u), Y = lerp(sy + 14, sy + hold.y - gy, u); if (t < 5) { TH.cracks(ctx, sx, sy, 46, t / 5, '#120d10', '#ff6a1a'); return; } ctx.save(); if (u < 0.3) { ctx.beginPath(); ctx.rect(sx - 60, sy - 130, 120, 131); ctx.clip(); } blit(ctx, chunk(0), X, Y); ctx.restore(); for (let i = 0; i < 9; i++) { const q = t - 5 - i * 0.7; if (q < 0) continue; const px = X + (h2(i, 3) - 0.5) * 46, py = min(sy, Y + 18 + q * q * 0.3); rect(ctx, '#0c0a0c', px - 1, py - 1, 5, 5); rect(ctx, i % 3 ? '#686267' : '#ff6a1a', px, py, 3, 3); } }, { while: () => p.state === 'cast' });
  }
  // it lands and goes to pieces
  function crash(p, z, x, y, dmg) { sfx('explode'); fx.shake(9, 14); burst(z, x, y, { r: 32, n: 16, cols: ['#262326', '#918a8e', '#ffd24a'], life: 24 }); N.hit(x - 34, y - 32, 68, 58, max(1, dmg), { ky: -4, stun: 30, heavy: true, srcX: x }); show(z, x, y, 42, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 30) / 12); for (let i = 0; i < 9; i++) { const vx = (h2(i, 3) - 0.5) * 6.4, vy = -3 - h2(i, 5) * 3.4, X = sx + vx * t, Y = min(sy + 18, sy + vy * t + t * t * 0.17), s = 3 + R(h2(i, 7) * 5); rect(ctx, '#0c0a0c', X - 1, Y - 1, s + 2, s + 2); rect(ctx, '#686267', X, Y, s, s); rect(ctx, '#918a8e', X, Y, s, 2); if (i % 3 === 0) rect(ctx, '#ff6a1a', X + 1, Y + s - 2, 2, 1); } TH.puffs(ctx, sx, sy + 8, 26, t / 42, DUST, { n: 10, rise: 14, flat: 0.5 }); }); }

  // the same five buttons, two men
  const two = (a, b) => (p, z, dmg, up) => (big(p) ? b(p, z, dmg, up) : a(p, z, dmg, up));
  const fin = (p, z, d) => { if (big(p)) { const x = p.x + p.face * 40; N.hit(p.x + (p.face > 0 ? -4 : -70), p.y - 62, 74, 66, d, { kx: p.face * 6, ky: -4.4, stun: 34, heavy: true, srcX: p.x }); sfx('explode'); fx.shake(8, 12); burst(z, x, p.y - 6, { r: 28, n: 14, cols: LAVA, life: 22, flat: 0.5 }); quake(p, z, x, 0, 1, 0); } else { N.hit(p.x + (p.face > 0 ? 0 : -46), p.y - 42, 46, 44, d, { kx: p.face * 5, ky: -3.4, stun: 30, heavy: true, srcX: p.x }); spill(z, p.x + p.face * 26, p.y - 24, p.face, 9); burst(z, p.x + p.face * 28, p.y - 22, { r: 18, n: 8, cols: PAPER, life: 16 }); } };

  // ================= the two of them =================
  const BEAT = [[1, 0.46], [8, 0.62], [16, 0.78], [22, 0.92], [27, 1.08], [31, 1]];   // how he grows: with his heart
  const trait = {
    spd: p => (big(p) ? 0.95 : 1),
    hurt(p, atk, g) { if (!big(p) && g.state && atk.dmg) g.state.awaken = min(100, g.state.awaken + atk.dmg * 0.5); return null; },
    tick(p, g, z) {
      const b = big(p); if (b !== !!p.thBig) {
        p.thBig = b; p.w = b ? 18 : 10; p.h = b ? 50 : 30; if (b) { p.cd = {}; const s = art.sheets.hugo_aw; let i = 0; z.shots.push(new N.Vis(p.x, p.y, 60, null, () => { if (s.job && i < s.job.n) art.frame(s, i++); })); }   // (his sprites, one a frame, while he grows)
        else { const x = p.x, y = p.y, d = p.face; sfx('back'); fx.shake(4, 8); show(z, x, y, 26, (ctx, sx, sy, t) => { const k = t / 26; ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(R(p.x - x + sx), R(p.y - y + sy)); ctx.scale(1 - k * 0.5, 1 - k * 0.5); art.draw(ctx, 'hugo_aw', 'hurt', 0, 0, 0, d < 0, { flash: t < 3 }); ctx.restore(); ctx.globalAlpha = 1; TH.puffs(ctx, sx + p.x - x, sy + p.y - y - 24, 34, k, DUST, { n: 14, rise: 30 }); }); }
      }
      if (b && p.state === 'awaken') { const k = BEAT.find(q => q[0] === p.st); if (k) { sfx(p.st > 26 ? 'explode' : 'heavy'); fx.shake(3 + p.st / 4, 8); if (p.st > 26) { sfx('roar'); fx.dust(p.x, p.y, 14); burst(z, p.x, p.y - 34, { r: 46, n: 22, cols: LAVA, life: 26, chip: 'line' }); quake(p, z, p.x, 0, 1, 0); spill(z, p.x, p.y - 30, p.face, 10); } } }
      if (b && p.state === 'run' && p.onGround) { const f = floor(p.runT / 2.6) % 4; if (f === 0 && p.thStep !== 0) { fx.shake(2, 4); fx.dust(p.x + p.face * 8, p.y, 4); sfx('land'); } p.thStep = f; }
    }
  };
  const ecg = (ctx, x, y, t, c) => { let py = y; for (let i = 0; i < 34; i++) { const u = (t * 0.9 + i) % 34, v = u > 12 && u < 15 ? -3 : u >= 15 && u < 18 ? 8 : u >= 18 && u < 21 ? -5 : 0, yy = y - v; rect(ctx, i > 28 ? '#ffd24a' : c, x - 17 + i, min(py, yy), 1, max(1, abs(py - yy))); py = yy; } };
  const draw = {
    skip: p => (big(p) && p.state === 'awaken' && p.st < 31) || (p.state === 'ult' && p.thGiant),
    before(ctx, p, x, y) {
      const d = p.face, t = p.t || 0;
      if (big(p) && p.state === 'awaken' && p.st < 31) {   // he turns
        let i = 0; while (i < BEAT.length - 1 && p.st >= BEAT[i + 1][0]) i++; const s = BEAT[i][1], n = p.st - BEAT[i][0], j = p.st % 2 ? 1 : -1; TH.star(ctx, x, y - 26, 12, 30 + s * 26 - n * 2, 11, i, n < 2 ? '#ffffff' : '#7a1c08'); ctx.save(); ctx.translate(x + j, y); ctx.scale(d * (i ? s : 1), i ? s : 1); if (i) art.draw(ctx, 'hugo_aw', 'charge', i % 2, 0, 0, false, { flash: n < 2 }); else art.draw(ctx, 'hugo', 'hurt', 0, 0, 0, false, { flash: p.st % 4 < 2 }); ctx.restore(); return;
      }
      if (p.state === 'ult' && p.thGiant) { art.draw(ctx, 'hugo_aw', p.thGiant[0], p.thGiant[1], x, y, d < 0); return; }
      if (big(p)) for (let i = 0; i < 6; i++) { const u = (t * 0.017 + h2(i, 2)) % 1; ctx.globalAlpha = 0.6 * (1 - u); art.disc(ctx, i % 2 ? '#2a2226' : '#443a3e', R(x + (h2(i, 4) - 0.5) * 34 - d * (6 + u * 10)), R(y - 48 - u * 28), max(1, R(4 * (1 - u * 0.5)))); } ctx.globalAlpha = 1;   // smoke off his shoulders
    },
    after(ctx, p, x, y) {
      const t = p.t || 0; if (big(p)) for (let i = 0; i < 7; i++) { const u = (t * 0.022 * (0.7 + h2(i, 8)) + h2(i, 3)) % 1; rect(ctx, u < 0.5 ? '#ffd24a' : '#ff6a1a', x + (h2(i, 5) - 0.5) * 40 + sin(u * 9 + i) * 2, y - 8 - u * 62, u < 0.6 ? 2 : 1, u < 0.6 ? 2 : 1); }
      if (p.modeT > 0) { ecg(ctx, x, y - (big(p) ? 84 : 52), t * (big(p) ? 1.6 : 1), '#ff4a30'); const k = (t % 26) / 26; if (k < 0.5) { ctx.globalAlpha = 1 - k * 2; TH.oval(ctx, x, y - (big(p) ? 34 : 24), 8 + k * 40, 8 + k * 34, '#ff4a30', 1, { sk: 3 }); ctx.globalAlpha = 1; } }
    }
  };
  // a giant's blows reach as far as a giant's arms
  const _hit = P.hit; P.hit = function (def) { if (this.thBig && def && def.box) { const b = def.box; def = Object.assign({}, def, { box: [b[0], b[1] * 1.5, b[2] * 1.62, b[3] * 1.7], kx: (def.kx || 0) * 1.4 }); } return _hit.call(this, def); };

  // ================= HOUSE CALL =================
  const LEN = 214, FIN = 154, BEATS = [36, 51, 64, 75, 84, 91, 97, 102], GONE = 106, KNOCK = [114, 124, 133], BREAK = 139;
  const beatK = s => { let b = -99; for (const q of BEATS) if (s >= q) b = q; return max(0, 1 - (s - b) / 10); };
  function call(p, z, foes, dmg) {
    const s = p.st; if (s === 2) p.thGiant = null; if (BEATS.includes(s) && s > 40) foes.forEach(e => N.hurt(e, dmg, { ky: -0.4, stun: 30 })); if (KNOCK.includes(s)) foes.forEach(e => N.hurt(e, dmg, { ky: -1, stun: 30 }));
    if (s >= GONE && s < FIN) { p.thHide = 3; p.iframes = max(p.iframes, 3); }
  }
  const film = AP => {
    const W = SW.W, H = SW.H, side = p => (p.face > 0 ? -1 : 1);
    // a web of cracks in the glass of the screen, r how far it has run
    const web = (ctx, x, y, r, sd) => { for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2 + h2(i, sd) * 0.4, L = r * (0.6 + 0.6 * h2(i, sd + 1)); let px = x, py = y; for (let j = 1; j <= 4; j++) { const q = L * j / 4, b = a + (h2(i * 5 + j, sd) - 0.5) * 0.3, nx = x + cos(b) * q, ny = y + sin(b) * q; TH.line(ctx, px, py, nx, ny, 1, j < 3 ? '#ffffff' : '#c8d8e8'); if (j < 4 && i % 2) { const b2 = a + PI * 2 / 13; TH.line(ctx, nx, ny, x + cos(b2) * q * 0.95, y + sin(b2) * q * 0.95, 1, '#a8bccc'); } px = nx; py = ny; } } TH.star(ctx, x, y, 3, 9, 7, sd, '#ffffff'); };
    return {
      len: LEN, fin: FIN, bu: 100, own: 72, cu0: 10, cu1: 34, c: ['#ffd24a', '#ff6a1a', '#7a1c08', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [5, 2.3, 0.9, 'hero', 4, -20], [14, 3, 1, 'hero', 4, -24], [35, 3, 1, 'hero', 4, -24], [60, 2.6, 1, 'hero', 0, -26], [GONE - 2, 2, 1, 'hero', 0, -30], [GONE, 1.5, 1, 'target', 0, -14, 'cut'], [BREAK, 1.6, 1, 'target', 0, -14], [FIN - 1, 1.6, 1, 'target', 0, -14], [FIN, 1.1, 0.7, 'target', 0, -14], [FIN + 18, 1.5, 0.7, 'hero', 0, -26], [FIN + 44, 1.7, 0.6, 'hero', 0, -22], [LEN - 4, 1, 0, 'hero']]),
      card: AP.card({ from: 8, to: 36, c1: '#ffd24a', c2: '#7a1c08', tag: 'THE THORN KING', glyph(ctx, x, y, t) { ecg(ctx, x, y, R(t * 60), '#ff6a1a'); } }),
      every(s, { p }) {
        if (s === 4) { huge('a', POSE.a4[1], true); huge('b', POSE.a1[0], true); huge('c', POSE.a1[1], true); }   // carved now, while nothing moves
        if (s === 34) { const d = p.face, x = p.x, y = p.y; AP.fx({ x, y, life: 150, back: true, draw(ctx, q, sx, sy) { const n = p.st, k = c1((n - 44) / 50); if (k <= 0 || n >= GONE || p.state !== 'ult') return; ctx.globalAlpha = 0.86 * k; ctx.save(); ctx.translate(sx, sy); const g = (0.7 + 0.5 * k + 0.06 * beatK(n)) * 1.3; ctx.scale(g * d, g); art.draw(ctx, 'hugo_aw', 'charge', 0, 0, 0, false); ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); ctx.globalAlpha = k; const ex = sx + d * 21 * g, ey = sy - 57 * g; for (const j of [0, 1]) { rect(ctx, '#ff6a1a', ex + d * j * 4 - 2, ey + j, 3, 2); rect(ctx, '#ffe27a', ex + d * j * 4 - 1, ey + j, 1, 1); } } }); }
        if (s >= FIN && s < FIN + 40) p.thGiant = s < FIN + 20 ? ['a4', 1] : s < FIN + 32 ? ['a4', 2] : big(p) ? null : ['hurt', 0]; if (s === FIN + 40 && p.thGiant) { p.thGiant = null; sfx('back'); show(G.zone, p.x, p.y, 22, (ctx, sx, sy, t) => TH.puffs(ctx, sx, sy - 26, 36, t / 22, DUST, { n: 14, rise: 26 })); }
        if (BEATS.includes(s)) { sfx('heavy'); fx.shake(3 + BEATS.indexOf(s), 6); } if (s === GONE) sfx('deny'); if (KNOCK.includes(s)) { sfx('explode'); sfx('block'); fx.shake(9, 10); } if (s === BREAK) { sfx('explode'); sfx('shard'); sfx('roar'); fx.shake(16, 20); }
      },
      build() {}, finish({ p, cx, gy }) {
        AP.stop(12); fx.shake(20, 34); sfx('explode'); sfx('heavy'); sfx('perfect'); fx.flash('#ffd0a0', 8); p.x = SW.clamp(cx - p.face * 44, 24, G.zone.pw - 24); const z = G.zone; quake(p, z, cx, 0, 1, 0);
        AP.fx({ x: cx, y: gy, life: 70, draw(ctx, q, x, y, t) { const n = R(t * 70), a = 1 - ease((t - 0.7) / 0.3); ctx.globalAlpha = a; TH.cracks(ctx, x, y, 150, c1(n / 8), '#120d10', '#ff6a1a'); for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, r = 22 + (i >> 1) * 21, m = n - (i >> 1) * 2; if (m < 0) continue; const u = m < 6 ? out(m / 6) : 1 - inn((m - 10) / 46); if (u <= 0) continue; ctx.save(); ctx.beginPath(); ctx.rect(x - 200, y - 90, 400, 91); ctx.clip(); blit(ctx, slabP(i % 3), x + s * r, y + 36 * (1 - u) + 1, s); ctx.restore(); } if (n < 34) TH.puffs(ctx, x, y - 6, 70, n / 34, DUST, { n: 18, rise: 26, flat: 0.5 }); } });
        AP.bits(cx, gy - 10, 30, { cols: ['#686267', '#918a8e', '#ff6a1a', '#ffd24a'], sp: 6, sz: 3, grav: 0.24, life: 44, up: 4 });
      },
      pose(s, p) { return s < 35 ? (p && big(p) ? ['guard', 0] : ['cast', 1]) : s < GONE ? (beatK(s) > 0.4 ? ['hurt', 0] : ['charge', (s >> 2) % 2]) : s < FIN + 32 ? ['a4', 1] : ['idle', (s >> 4) % 2]; },
      look(s, { p, T }) {
        const L = {}, b = beatK(s), sd = side(p); void T;
        if (s >= 35 && s < GONE) { L.grade = ['#5a0c10', 0.24 + 0.46 * b]; L.vig = 0.45 + 0.4 * c1((s - 36) / 60); if (b > 0.75) L.split = 5 * b; } if (s >= GONE && s < BREAK) { L.grade = ['#0c0a18', 0.72]; L.vig = 0.85; }
        if (s >= BREAK && s < FIN) L.shatter = { k: 0.6 + 2.4 * out((s - BREAK) / 12), d: 2.6, seed: 7, bg: '#1c0608', col: '#ffe0c8' };
        L.draw = ctx => {
          if (s >= 9 && s < 35) { const n = R((s - 9) * 0.9), w = big(p) ? '"HUGO SAID. RUN."' : '"Please run."'; if (n > 0) SW.text(ctx, w, W / 2, 40, '#ffffff', { align: 'center', scale: 2 }); }
          if (s >= GONE && s < BREAK) KNOCK.forEach((k, i) => { if (s >= k) web(ctx, sd < 0 ? 26 + i * 16 : W - 26 - i * 16, 74 + [30, -14, 62][i], [54, 84, 130][i] * out((s - k) / 3), 3 + i * 5); });
          if (s >= BREAK && s < FIN + 10) {   // through the wall
            const t = s - BREAK, u = out(t / 7), hit = s >= FIN - 5, back = s >= FIN ? inn((s - FIN) / 10) : 0, c = hit ? huge('c', POSE.a1[1], true) : t > 6 ? huge('b', POSE.a1[0], true) : huge('a', POSE.a4[1], true), x = W / 2 + sd * lerp(330, hit ? 158 - 26 * c1((s - FIN + 5) / 4) : 196, u) + sd * back * 260, y = H + 44 + (t < 8 ? (8 - t) * 3 : 0) + (s % 2);
            for (let i = 0; i < 16; i++) { const yy = 20 + h2(i, 3) * 230, l = 60 + h2(i, s >> 1) * 130, xx = sd < 0 ? 0 : W - l; ctx.globalAlpha = 0.6; rect(ctx, i % 3 ? '#ff6a1a' : '#ffd24a', xx, yy, l * (1 - back), 1 + (i % 2)); } ctx.globalAlpha = 1; blit(ctx, c, x, y, -sd);
          }
          if (s >= FIN + 46 && s < LEN - 8 && !big(p)) SW.text(ctx, '"Told you. Run."', W / 2, 44, '#ffffff', { align: 'center' });
        };
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'red'; else if (s > FIN + 3 && s < FIN + 16) { L.lines = 34; L.lineCol = '#ffd24a'; }
        return L;
      }
    };
  };

  // ================= who he is =================
  TH.hero('hugo', {
    hero: { name: 'Hugo', alias: 'The Quiet Doctor', title: 'The Last Doctor of Hale', energy: 'Heartbeat', color: '#ff7a30', colorHi: '#ffe0b0', element: 'Transformation', sig: 'Don\'t Make Me', combo: 'heavy', route: 'kael', pitch: 0.86, trait: 'bigone', blurb: 'He says sorry to chairs. Please do not hurt him.\nO: THE BIG ONE, with five other skills.' },
    style: { name: 'bigpulse', def: { c: ['#ff6a1a', '#ffd24a', '#7a1c08'], shape: 'ember', g: -0.03, spd: 1.7, life: 22, drag: 0.95, sway: 0.4 } },
    moves: {
      u: { id: 'doctors_bag', name: 'Doctor\'s Bag', dmg: 21, desc: 'Swung with both hands and his eyes shut.', cast: two(bag, bigFist) },
      su: { id: 'so_sorry', name: 'Sorry!', dmg: 26, desc: 'Struck, he stumbles past you, and you go over him.', cast: two(sorry, clap) },
      i: { id: 'sedative', name: 'Sedative', dmg: 30, desc: 'A thrown needle. Whoever it hits is slow for a while.', cast: two(needle, leap) },
      si: { id: 'deep_breath', name: 'Deep Breath', dmg: 12, desc: 'In, and out. A little health comes back, unless somebody hits him first.', cast: two(breath, ragDoll) },
      sig: { id: 'dont_make_me', name: 'Don\'t Make Me', dmg: 52, desc: 'For one blow, one arm is not his.', cast: two(dontMakeMe, uproot) },
      ult: { id: 'house_call', name: 'House Call', dmg: 5, desc: '"Please run." Then the Big One comes in through the wall of the screen.', fn: call }
    },
    mode: ['pulse_form', 'Rising Pulse'], awaken: ['the_big_one', 'Wake the Big One', 'Awakening: for 15 s he is a giant with +40% damage and super armour, and his five skills are others: Fist, Clap, Leap, Rag Doll, Uproot.'], trait, fin, draw, film,
    lines: [['I am so sorry.', '本当にごめんなさい。', 'Lo siento muchísimo.', '真的非常抱歉。'], ['Does it hurt when I do this?', 'こうすると痛みますか？', '¿Le duele cuando hago esto?', '这样会疼吗？'], ['Told you. Run.', '言った。逃げろ。', 'Te lo dije. Corre.', '说过了。快跑。']],
    rig: { head: 'hugo', sc: 0.98, limb: 3, bulk: 6, weapon: 'docbag', armed: true, c: { skin: '#e8c4a0', hair: '#6e4226', top: '#6a4630', arm: '#ece8dc', fore: '#e8c4a0', pants: '#343039', boots: '#241c18', belt: '#2a1c14', chest: '#f4f0e8', acc: '#1a1820', white: '#d8f4ff', eye: '#1a1820' } }, borrow: 'thorne',
    look: {
      kinds: 'PCR-P', chain: 'back flat chop slam', matter: 'stone', form: 'crown', swing: 'thrust', pose: 'shrug', weight: '21103', ultForm: 'quake', bal: [1.71, 1.39],
      motifs: { doctors_bag: 'burst', so_sorry: 'dash', sedative: 'throw', deep_breath: 'ground' },
      emblem: [[2, TH.po('0,11 -10,1 -11,-4 -8,-9 -3,-9 0,-5 3,-9 8,-9 11,-4 10,1')], [1, TH.po('0,8 -7.4,0.4 -8,-4 -6,-6.6 -3,-6.4 0,-2.6 3,-6.4 6,-6.6 8,-4 7.4,0.4')], [3, TH.po('-9,-0.8 -4,-0.8 -2,-5 1,4 3,-0.8 9,-0.8 9,0.8 4,0.8 1,7 -2,-1 -3,0.8 -9,0.8')]],
      own: { 2: ['stone', '#686267'], 1: ['glow', '#7a1c08'], 3: ['glow', '#ffd24a'] }, debris: [['chunk', 'stone', '#686267'], ['chunk2', 'stone', '#4b484d'], ['ember', 'glow', '#ff6a1a']],
      stage: { em: 'crack', sk: 'rooftops', dr: 'ash', top: '#12060a', hor: '#8a2a12', open: 'slant' }, blow: { a: 'quake', b: 'tower', z: 1 },
      throws: { 3: { look: 'thRag', len: 48, path: [[7, 20, 52], [13, 48, 0], [22, 0, 74], [28, -48, 0], [37, 0, 74], [43, 50, 0], [48, 50, 6]], tick: [13, 28], go: [8, 4.4], slam: 3, dmg: 58, pose: RAG } },
      grabs: { thRag: {   // by the ankle: left, right, left
        body(q) { const a = Math.atan2(q.X - q.PX, q.PY - 40 - q.Y); return { rot: max(-1.8, min(1.8, a)) * c1(q.t / 7) }; },
        catch() { sfx('heavy'); sfx('swing'); },
        tick(q) { ragSlam(q.h); }, out(q) { ragSlam(q.h); sfx('roar'); }
      } },
      words: ['Fist', 'Clap', 'Leap', 'Rag Doll', 'Uproot', 'Both fists into the floor. The floor jumps.', 'Both hands. The air knocks you down.', 'Across the screen, and down.', 'Left, right, left.', 'He tears a piece out of the floor and throws it.', '"Please run."', '"Told you. Run."', '"HUGO SAID. RUN."', 'SORRY!']
    },
    tr: {
      'The Quiet Doctor': ['El Doctor Callado', '安静的医生'], 'The Last Doctor of Hale': ['El Último Médico de Hale', '黑尔最后的医生'], 'Heartbeat': ['Latido', '心跳'], 'Transformation': ['Transformación', '变身'],
      'He says sorry to chairs. Please do not hurt him.': ['Le pide perdón a las sillas. No le hagas daño, por favor.', '他会向椅子道歉。请别伤害他。'], 'O: THE BIG ONE, with five other skills.': ['O: EL GRANDE, con otras cinco habilidades.', 'O：大家伙，换成另外五个技能。'],
      'Doctor\'s Bag': ['Maletín Médico', '医生提包'], 'Swung with both hands and his eyes shut.': ['Lo blande con ambas manos y los ojos cerrados.', '闭着眼睛，双手抡起提包。'], 'Sorry!': ['¡Perdón!', '对不起！'], 'Struck, he stumbles past you, and you go over him.': ['Si lo golpean, tropieza y pasa de largo, y tú caes por encima.', '被击中时，他踉跄着从你身边跌过，你被他绊倒。'],
      'Sedative': ['Sedante', '镇静剂'], 'A thrown needle. Whoever it hits is slow for a while.': ['Una aguja lanzada. Quien la recibe va lento un rato.', '掷出一支针剂，被击中的人会迟缓一阵。'], 'Deep Breath': ['Respira Hondo', '深呼吸'], 'In, and out. A little health comes back, unless somebody hits him first.': ['Inspira y espira. Recupera algo de vida, si nadie lo golpea antes.', '吸气，呼气。恢复少量生命，除非先被打断。'],
      'Don\'t Make Me': ['No Me Obligues', '别逼我'], 'For one blow, one arm is not his.': ['Por un golpe, un brazo no es suyo.', '只有这一击，有一条手臂不属于他。'], 'House Call': ['Visita a Domicilio', '上门出诊'], 'Rising Pulse': ['Pulso Creciente', '心跳加速'], 'Wake the Big One': ['Despierta el Grande', '大家伙醒来'],
      'Awakening: for 15 s he is a giant with +40% damage and super armour, and his five skills are others: Fist, Clap, Leap, Rag Doll, Uproot.': ['Despertar: durante 15 s es un gigante con +40% de daño y superarmadura, y sus cinco habilidades son otras: Puño, Palmada, Salto, Muñeco de Trapo, Arrancar.', '觉醒：15秒内变成巨人，伤害+40%并获得霸体，五个技能全部改变：重拳、拍掌、飞跃、布娃娃、拔地。'],
      'Fist': ['Puño', '重拳'], 'Clap': ['Palmada', '拍掌'], 'Leap': ['Salto', '飞跃'], 'Rag Doll': ['Muñeco de Trapo', '布娃娃'], 'Uproot': ['Arrancar', '拔地'],
      'Both fists into the floor. The floor jumps.': ['Los dos puños contra el suelo. El suelo salta.', '双拳砸地，地面弹起。'], 'Both hands. The air knocks you down.': ['Ambas manos. El aire te derriba.', '双手一拍，气浪把你震倒。'], 'Across the screen, and down.': ['Cruza la pantalla y cae.', '跃过整个屏幕，然后砸下。'], 'Left, right, left.': ['Izquierda, derecha, izquierda.', '左，右，左。'], 'He tears a piece out of the floor and throws it.': ['Arranca un trozo del suelo y lo lanza.', '他从地面扯下一块，扔出去。'],
      '"Please run."': ['"Corra, por favor."', '“请快跑。”'], '"Told you. Run."': ['"Te lo dije. Corre."', '“说过了。快跑。”'], '"HUGO SAID. RUN."': ['"HUGO DIJO. CORRE."', '“雨果说了。跑。”'], 'SORRY!': ['¡PERDÓN!', '对不起！']
    },
    ultTr: ['"Corra, por favor." Luego el Grande entra por la pared de la pantalla.', '“请快跑。”然后，大家伙从屏幕的墙壁闯了进来。']
  });
  function ragSlam(h) { const z = G.zone; fx.shake(9, 12); sfx('explode'); burst(z, h.qx, h.fy - 4, { r: 26, n: 14, cols: ['#262326', '#918a8e', '#ffd24a'], life: 20, flat: 0.45, up: 12 }); show(z, h.qx, h.fy, 40, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 26) / 14); TH.cracks(ctx, sx, sy, 44, c1(t / 5), '#120d10', '#ff6a1a'); if (t < 20) TH.puffs(ctx, sx, sy - 3, 24, t / 20, DUST, { n: 9, rise: 8, flat: 0.45 }); }); }
  art.HEADS.hugo = ['...........', '...hhhhh...', '..hhhhhhhh.', '..hhhhhhhh.', '..hhhhssss.', '..hHsmmmmm.', '..hSsmwmwm.', '..Ssssmmsm.', '..SSsssss..', '...SSss....'];   // tidy hair, round glasses
  art.WEAPONS.docbag = { len: 10, w: 2, col: '#2a2430', hi: '#6a6070', hilt: '#1a161e' };
  (art.WEAPON_DRAW = art.WEAPON_DRAW || {}).docbag = function (x, wx, wy, a, len, s, W, T) {   // a black bag that hangs from its handle, brass at the lock
    const dx = Math.sin(a), dy = Math.cos(a); let px = dy, py = -dx; if (px < 0) { px = -px; py = -py; } const at = (u, v) => [wx + dx * u * s + px * v * s, wy + dy * u * s + py * v * s], ln = (c, u0, v0, u1, v1, w) => { const p = at(u0, v0), q = at(u1, v1); T.pline(x, c, p[0], p[1], q[0], q[1], w); };
    ln('#5a5060', 0, -2, 2, -2, 1); ln('#5a5060', 0, 2, 2, 2, 1); for (let u = 2.5; u < 9; u += 1) ln(u < 4 ? '#4a4252' : '#2a2430', u, u < 3.4 ? -3.5 : -4.5, u, u < 3.4 ? 3.5 : 4.5, 2); ln('#6a6070', 3, 4, 8.6, 4.4, 1); ln('#14101a', 5, -4, 5, 4, 1); const c = at(5, 0.4); T.rect(x, '#ffd24a', c[0] - 1, c[1] - 1, 2, 2);
  };

  // ================= big: other names, other kinds, another weight =================
  const now = () => { if (G.scene !== 'vs' || !V.f || (V.phase !== 'fight' && V.phase !== 'ko')) return false; const L = V.f.filter(f => f && f.p && f.hero === 'hugo'); return L.length ? big((L.length > 1 && L.find(f => f.state === G.state) || L[0]).p) : false; };
  TH.FORM2 = Object.assign(TH.FORM2 || {}, { hugo: { on: now, kinds: 'PRPGR', weight: '32333' } });   // (js/thorn/thorn-late.js reads it)
  const BIG = { doctors_bag: ['Fist', 'Both fists into the floor. The floor jumps.'], so_sorry: ['Clap', 'Both hands. The air knocks you down.'], sedative: ['Leap', 'Across the screen, and down.'], deep_breath: ['Rag Doll', 'Left, right, left.'], dont_make_me: ['Uproot', 'He tears a piece out of the floor and throws it.'] };
  Object.keys(BIG).forEach(id => { const a = D.abilities[id]; ['name', 'desc'].forEach((k, i) => { let own = a[k]; Object.defineProperty(a, k, { configurable: true, enumerable: true, get: () => (now() ? BIG[id][i] : own), set: v => { own = v; } }); }); });
})();
