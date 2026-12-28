'use strict';
// Shattered Worlds — Audra, the Far Voice of Hush (The Thorn King). She hears minds, and what a mind holds she can hold: she
// moves a thing by meaning it. She touches nothing. Her feet are a hand's breadth off the ground, her braids drift upward, and
// small things nobody has claimed go round her: stones, two spoons, a sword, the stump of a column. They do her fighting.
//   passive  one shot every few seconds is met in the air by one of them: a spoon rings, a stone breaks
//                                                                             OPEN EYES (15 s): she opens them, all that is
//                                                                             loose rises, and every skill takes hold twice
//   U    Push: the air itself shoves you across the ring                 (R)  and again, on the way
//   S+U  Lift: you hang there; then you do not                           (G)  up again, down again
//   I    Rubble: four slabs tear out of the floor, go round her once     (R)  the pieces gather over you and come down
//        and fly; the holes stay for a while
//   S+I  Wrong Way: the piece of the world you stand in is turned round   -   turned round once more
//        like a card, and for two seconds left is right
//   W+O  Her Hand: for one second your body is hers, and you strike      (G)  six blows instead of three
//        yourself
//   S+O  Deep Quiet: what goes round her stands still, and nothing she does can be heard coming
//   W+I  Every Voice: the dark inside your own head
// Force without a body: no light, no ball, no beam. The picture itself is moved, in hard squares (bend), and dust and stones
// show where.
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx: noise, show, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, hyp = Math.hypot;
  // the game hides whatever belongs to a skill that has become a throw (js/clash.js); what the throw itself brings along, and what she does by nature, belongs to no skill
  // dust: low torn banks that roll out along the floor and break up
  const dust9 = (ctx, x, y, r, k, cols, o) => {
    if (k < 0 || k >= 1) return; o = o || {}; const n = (o.n || 8) + 5, sd = R((o.seed || 0) * 7), g = out(min(1, k * 1.5)), m = max(0.6, r / 30), C = q => cols[min(q, cols.length - 1)];
    for (let i = 0; i < n; i++) {
      const u = h2(i, sd + 1), X = R(x + (i % 2 ? 1 : -1) * r * (0.15 + 1.05 * u) * (0.35 + 0.65 * g)), Yy = R(y - (o.rise || 8) * 0.9 * h2(i, sd + 3) * sin(min(1, 0.2 + k) * PI) * (1 - u * 0.5)), W = max(3, R((8 + 11 * h2(i, sd + 5)) * (1 - k * 0.5) * m)), H = max(2, R(5 * m * (1 - k * 0.45)));
      if (k > 0.5 && (i % 3 || k > 0.82)) { for (let j = 0; j < 4; j++) rect(ctx, C(1 + (j & 1)), X + (h2(i, j) - 0.5) * W * 2.2, Yy - h2(j, i + 2) * 8 * m, j % 3 ? 1 : 2, 1); continue; }
      for (let q = 0; q <= H; q++) { const w = max(2, R(W * [0.45, 0.8, 1, 0.9, 0.7][min(4, floor(q / (H + 1) * 5))])), X0 = X - (w >> 1) + (q < H / 2 ? (i % 3) - 1 : 0); rect(ctx, q === H ? C(0) : q < 1 ? C(2) : C(1), X0, Yy - H + q, w, 1); if (q > 0 && q < H) rect(ctx, C(0), X0 + w - max(1, R(w * 0.25)), Yy - H + q, max(1, R(w * 0.25)), 1); }
    }
  };
  const unbound = fn => function () { const L = (V.zone || G.zone).shots, n = L.length, r = fn.apply(this, arguments); for (let i = n; i < L.length; i++) L[i]._sk = null; return r; }, free = o => { for (const k of ['catch', 'tick', 'out']) if (o[k]) o[k] = unbound(o[k]); return o; };
  const PALE = ['#6a5a9a', '#cfc2f2', '#ffffff'], DUST = ['#221c34', '#6f6890', '#b9b2d6'], CHIP = ['#1a1528', '#8d86ae', '#e4def8'], VIO = '#9a6cff';
  // ================= what goes round her, what she tears loose =================
  const m9 = (kind, c, o) => TH.mat(kind, c, o), STO = m9('stone', '#8f8aa8', { len: 5, amp: 1 }), TOP = m9('stone', '#aaa4c4', { len: 6, amp: 0.6 }), EARTH = m9('stone', '#665e84', { len: 4, amp: 1.2 }), MARB = m9('bone', '#c6c0d6', { amp: 0.5 }), SILV = m9('metal', '#cfd2ea', { len: 2, amp: 0.4 }), STEEL = m9('metal', '#a9b3d2', { len: 3, amp: 0.5 }), GRIP = m9('wood', '#5c4030', { len: 3 }), BRAS = m9('metal', '#b89a5a', { len: 2, amp: 0.5 }), REBAR = m9('metal', '#7a5a52', { len: 3, amp: 0.9 });
  const EDGE = { edge: '#0b0812' }, q16 = a => ((R(a / (PI * 2) * 16) % 16) + 16) % 16;
  const ROCK = ['-7,-3 -2,-6 5,-5 8,0 5,5 -3,6 -8,2', '-6,-5 2,-7 7,-2 6,4 0,6 -7,3', '-8,-1 -3,-5 3,-4 8,-1 6,4 -2,5 -7,4'].map(TH.po);
  const stone = (i, a, k) => { a = q16(a); k = k || 1; const D = R(22 * k); return sc(['audst', i, a, k].join(), D, D, D / 2, D / 2, S => { S.rotate(a / 16 * PI * 2); S.scale(k); S.group(STO, { sm: 0, sd: 3 + i }, () => S.slab(ROCK[i], 2.6, 6, { dir: 0.5 })); S.ln([[-4, -2], [0, 0], [2, 4]], '#4a4464', 1); S.px(-2, -4, '#dcd6f0'); }, EDGE); };
  // a slab out of the floor: paved above, broken below, and iron in it
  const SLABS = [['-21,-8 14,-10 21,-5 18,4 9,10 -1,7 -11,11 -21,3', '-21,-8 14,-10 20,-6 -20,-3'], ['-15,-10 13,-9 17,-1 10,10 -4,12 -16,5', '-15,-10 13,-9 16,-4 -16,-5'], ['-23,-6 -4,-9 22,-7 23,0 12,8 -8,8 -20,5', '-23,-6 -4,-9 22,-7 22,-3 -22,-2'], ['-17,-9 9,-12 18,-6 16,5 4,11 -13,8 -19,0', '-17,-9 9,-12 17,-7 -18,-4']].map(q => q.map(TH.po));
  const slab = (i, a, k) => { a = q16(a); k = k || 1; const D = R(58 * k); return sc(['audsl', i, a, k].join(), D, D, D / 2, D / 2, S => {
    S.rotate(a / 16 * PI * 2); S.scale(k); if (i % 2 === 0) S.group(REBAR, { sm: 1, sd: 9 }, () => { S.cap(12, 5, 1.3, 22, 9, 1.2); S.cap(22, 9, 1.2, 25, 4, 1); }); else S.group(REBAR, { sm: 1, sd: 9 }, () => { S.cap(-12, 4, 1.3, -21, 10, 1.1); });
    S.group(EARTH, { sm: 0, sd: 5 + i, z: 1 }, () => S.slab(SLABS[i][0], 3.6, 8, { dir: 0.3 })); S.group(TOP, { sm: 0, sd: 11 + i, z: 6 }, () => S.slab(SLABS[i][1], 1.6, 4, { dir: 0 }));
    S.ln([[-6, -8], [-5, -4]], '#3a3452', 1); S.ln([[8, -9], [9, -4]], '#3a3452', 1); S.ln([[-9, 1], [-5, 4], [-6, 8]], '#241f36', 1); S.ln([[5, 0], [8, 3], [6, 7]], '#241f36', 1); S.ln([[-18, -7], [-2, -8]], '#e2dcf6', 1);
  }, EDGE); };
  // the stump of a fluted column, its capital up. (0, 0) its middle
  const pillar = (a, k) => { a = q16(a); k = k || 1; const D = R(66 * k); return sc(['audpi', a, k].join(), D, D, D / 2, D / 2, S => {
    S.rotate(a / 16 * PI * 2); S.scale(k); S.group(MARB, { sm: 0, sd: 2 }, () => S.slab([[-8, -16], [8, -16], [8.6, 18], [5, 22], [1, 17], [-4, 23], [-8.6, 16]], 4.4, 8, { dir: PI / 2 })); for (const x of [-5, -1.6, 1.8, 5.2]) { S.ln([[x, -13], [x, 15]], '#6e6684', 1); S.ln([[x + 1, -13], [x + 1, 14]], '#efeaf8', 1); }
    S.group(MARB, { sm: 0, sd: 6, z: 6 }, () => S.slab([[-10, -20], [10, -20], [8, -15], [-8, -15]], 1.6, 4)); S.group(MARB, { sm: 0, sd: 8, z: 9 }, () => S.slab([[-13, -26], [13, -26], [12, -20], [-12, -20]], 1.8, 5)); S.ln([[-11, -25], [11, -25]], '#ffffff', 1); S.ln([[-11, -20], [11, -20]], '#5c5474', 1); S.ln([[-6, 6], [-2, 9], [2, 7], [7, 11]], '#4c4562', 1);
  }, EDGE); };
  // the sword nobody has claimed: point to the right, (0, 0) its middle
  const sword = (a, k) => { a = q16(a); k = k || 1; const D = R(54 * k); return sc(['audsw', a, k].join(), D, D, D / 2, D / 2, S => {
    S.rotate(a / 16 * PI * 2); S.scale(k); S.group(GRIP, { sm: 0, sd: 3 }, () => S.cap(-21, 0, 1.6, -13, 0, 1.7)); S.group(BRAS, { sm: 0, sd: 4, z: 3 }, () => { S.ell(-22.5, 0, 2.4, 2.4, 0); S.slab([[-13, -6.5], [-10.4, -6.5], [-10.4, 6.5], [-13, 6.5]], 1.2, 3); });
    S.group(STEEL, { sm: 0, sd: 5, z: 2 }, () => S.slab([[-11, -2.7], [17, -2.4], [24, 0], [17, 2.4], [-11, 2.7]], 1.5, 3.4)); S.ln([[-9, 0], [16, 0]], '#5a648a', 1); S.ln([[-9, -2], [17, -2]], '#ffffff', 1);
  }, EDGE); };
  const spoon = (a, k) => { a = q16(a); k = k || 1; const D = R(28 * k); return sc(['audsp', a, k].join(), D, D, D / 2, D / 2, S => { S.rotate(a / 16 * PI * 2); S.scale(k); S.group(SILV, { sm: 1, sd: 2 }, () => { S.cap(-9, 0, 1.5, 3, 0, 1); S.ell(6.4, 0, 4.4, 3.2, 0); }); S.poly(TH.di(2.4, 6.6, 0.3, 1.5), '#7d82aa'); S.px(8, -1, '#ffffff'); S.px(-9, -1, '#ffffff'); }, EDGE); };
  // a hole a slab left in the floor: (0, 0) on the floor line
  const HOLE = ['-19,0 -13,5 -8,4 -3,9 5,7 9,10 14,4 20,0', '-16,0 -12,7 -4,6 1,10 8,8 12,3 17,0', '-22,0 -15,4 -9,8 -1,6 6,9 13,6 18,4 22,0', '-17,0 -14,6 -7,8 0,7 6,10 13,5 18,0'].map(TH.po);
  const hole = i => TH.pic('audho' + i, 52, 26, c => { const p = HOLE[i]; const f = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((q, j) => c[j ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); }; f(p.map(q => [q[0] * 1.08, q[1] * 1.16]), '#a59ec4'); f(p, '#0a0712'); f(p.map(q => [q[0] * 0.72 - 2, q[1] * 0.6]), '#1c1630'); }, { outline: false });

  // ================= eyes =================
  // w pixels wide, o how far it is open (0 shut - 4 wide), lk where it looks (-1, 0, 1). Hard pixels, light violet
  const EYEC = { lid: '#4a3a78', rim: '#1b1030', wh: '#ece6ff', sh: '#a898d8', ir: '#7a3cff', ir2: '#b58cff', pu: '#140524', sp: '#ffffff' };
  const eye = (w, o, lk, C) => { lk = lk || 0; C = C || EYEC; const H = w * 0.3; return TH.pic(['audey', w, o, lk, C === EYEC ? 0 : 1].join(), w + 14, R(w * 0.86) + 12, c => {
    const q = [0, 0.3, 0.62, 0.9, 1.12][o], W = w / 2, up = x => { const u = (x + W) / w; return -H * q * Math.pow(max(0, sin(PI * u)), 0.72) + (u - 0.5) * -w * 0.05; }, dn = x => { const u = (x + W) / w; return H * (o ? 0.55 * q : 0.34) * Math.pow(max(0, sin(PI * u)), 0.9) + (u - 0.5) * -w * 0.05; }, T = max(1, R(w / 26)), r = H * 0.74, cx = lk * w * 0.13, cy = -H * 0.14;
    c.fillStyle = C.rim; for (let i = 0; i < (w > 40 ? 9 : 5); i++) { const n = w > 40 ? 9 : 5, u = (i + 0.5) / n, x = -W + u * w, y = o ? up(x) : dn(x), a = o ? -PI / 2 + (u - 0.5) * 1.5 : PI / 2 - (u - 0.5) * 1.5, L = w * (0.09 + 0.05 * sin(PI * u)); for (let j = 0; j < L; j++) { const s = max(1, R(T * (1 - j / L))); c.fillRect(R(x + cos(a) * j), R(y + sin(a) * j), s, s); } }   // lashes
    for (let x = -W; x < W; x++) { const a = R(up(x)), b = R(dn(x)); if (!o) { c.fillStyle = C.rim; c.fillRect(x, b - T, 1, T * 2); c.fillStyle = C.lid; c.fillRect(x, b - T * 2, 1, T); continue; }
      c.fillStyle = C.wh; c.fillRect(x, a, 1, b - a); c.fillStyle = C.sh; c.fillRect(x, a, 1, max(1, R((b - a) * 0.22)));
      const dx = x + 0.5 - cx, s = r * r - dx * dx; if (s > 0) { const h = Math.sqrt(s), y0 = max(a, R(cy - h)), y1 = min(b, R(cy + h)); if (y1 > y0) { c.fillStyle = '#2c1068'; c.fillRect(x, y0, 1, y1 - y0); const s2 = (r - T) * (r - T) - dx * dx; if (s2 > 0) { const g = Math.sqrt(s2), z0 = max(a, R(cy - g)), z1 = min(b, R(cy + g)); if (z1 > z0) { c.fillStyle = C.ir; c.fillRect(x, z0, 1, z1 - z0); const m = max(z0, R(cy + g * 0.1)); if (z1 > m) { c.fillStyle = C.ir2; c.fillRect(x, m, 1, z1 - m); } } } } }
      const pw = r * 0.3, ph = r * 0.92; if (abs(dx) < pw) { const h = ph * Math.sqrt(1 - (dx / pw) * (dx / pw)), y0 = max(a, R(cy - h)), y1 = min(b, R(cy + h)); if (y1 > y0) { c.fillStyle = C.pu; c.fillRect(x, y0, 1, y1 - y0); } }
      c.fillStyle = C.rim; c.fillRect(x, a - T, 1, T * (abs(x) < W * 0.8 ? 2 : 1)); c.fillRect(x, b, 1, T); if (w > 40) { c.fillStyle = C.lid; c.fillRect(x, a - T - max(2, R(w * 0.05)), 1, T); } }
    if (o > 1) { c.fillStyle = C.sp; const s = max(1, R(w / 22)); c.fillRect(R(cx + r * 0.3), R(cy - r * 0.5), s, s); if (w > 40) c.fillRect(R(cx - r * 0.45), R(cy + r * 0.3), max(1, s >> 1), max(1, s >> 1)); }
  }, { outline: w > 40 ? '#5a3aa8' : '#2a1a50' }); };
  const beads = (S, pts, r0, r1, n) => { let i = 0; for (let k = 0; k < n; k++) { const u = k / (n - 1), f = u * (pts.length - 1), j = min(pts.length - 2, floor(f)), v = f - j, x = lerp(pts[j][0], pts[j + 1][0], v), y = lerp(pts[j][1], pts[j + 1][1], v), a = Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]), r = lerp(r0, r1, u), s = i++ % 2 ? 1 : -1; S.ell(x - sin(a) * s * r * 0.42, y + cos(a) * s * r * 0.42, r * 1.15, r * 0.72, a + s * 0.62); } };

  // ================= her face, as large as the dark: o 0 eyes shut, 1 the one on the forehead opens, 2 all three open =================
  const FACE = m9('skin', '#cdbfe6', { amp: 0.25 }), LID2 = m9('skin', '#b9a6da', { amp: 0.25 }), LIPS = m9('skin', '#9a78bc', { amp: 0.3 }), HAIR = m9('fur', '#b7a9dc', { len: 6, amp: 0.8 }), ROBE = m9('cloth', '#2c2142', { len: 6, amp: 0.7 }), LINE = m9('cloth', '#6a35c8', { len: 5, amp: 0.7 });
  const face = o => sc('audfa' + o, 440, 330, 220, 176, S => {
    const br = (z, sd, list) => list.forEach((q, i) => S.group(HAIR, { z, sm: 1, sd: sd + i, dark: q[3] || 0 }, () => beads(S, TH.bez(q[0], q[1], q[2], q[2], 14), q[4] || 9, 4, 19)));
    br(-60, 20, [[[-40, -70], [-130, -90], [-205, -20], -0.14], [[40, -70], [130, -90], [205, -20], -0.14], [[-50, -60], [-120, -20], [-190, 70], -0.18], [[50, -60], [120, -20], [190, 70], -0.18]]);
    S.group(ROBE, { z: -50, sm: 0, sd: 3 }, () => S.slab([[-150, 160], [-120, 128], [-62, 112], [62, 112], [120, 128], [150, 160]], 12, 26)); S.group(FACE, { z: -44, sm: 0, dark: -0.16 }, () => S.cap(0, 60, 30, 0, 140, 34));
    for (const d of [-1, 1]) { S.group(ROBE, { z: -20, sm: 0, sd: 5 }, () => S.slab([[d * 22, 156], [d * 34, 96], [d * 74, 70], [d * 92, 110], [d * 80, 156]], 8, 16)); S.group(LINE, { z: -12, sm: 0, sd: 6 }, () => S.slab([[d * 22, 156], [d * 33, 98], [d * 44, 90], [d * 38, 156]], 4, 8)); }
    S.group(FACE, { z: 0, sm: 16, sd: 2 }, () => { S.ell(0, -30, 66, 74, 0); S.ell(0, 26, 50, 56, 0); S.ell(0, 72, 24, 18, 0); S.ell(-36, 16, 24, 26, 0); S.ell(36, 16, 24, 26, 0); });
    S.group(FACE, { z: 13, sm: 9, sd: 4, cast: true }, () => { S.cap(-44, -30, 5, -14, -26, 6); S.cap(44, -30, 5, 14, -26, 6); S.cap(0, -26, 6, 0, 20, 7.5); S.ell(0, 27, 9, 8, 0); S.ell(-8, 30, 5.4, 4.4, 0); S.ell(8, 30, 5.4, 4.4, 0); });
    S.poly([[-9, 34], [-4, 33], [-5, 36]], '#4a3266'); S.poly([[9, 34], [4, 33], [5, 36]], '#4a3266');
    S.group(LIPS, { z: 15, sm: 3, sd: 7 }, () => { S.cap(-17, 54, 2, -3, 50, 4.4); S.cap(17, 54, 2, 3, 50, 4.4); S.ell(0, 58.5, 13, 5, 0); }); S.ln([[-19, 54], [-8, 54.5], [0, 53.4], [8, 54.5], [19, 54]], '#3a2050', 2);
    const lid = (x, d) => { if (o < 2) { S.group(LID2, { z: 16, sm: 2, sd: 9 }, () => S.ell(x, -8, 23, 13, 0)); S.ln(TH.bez([x - 23, -6], [x - 12, 5], [x + 12, 5], [x + 23, -6], 14), '#2a1540', 3); for (let i = 0; i < 9; i++) { const u = i / 8, X = x - 21 + u * 42, y = -5 + sin(u * PI) * 7.5; S.ln([[X, y], [X + (u - 0.5) * 9, y + 6]], '#2a1540', 1); } }
      else { S.poly(TH.bez([x - 25, -6], [x - 14, -26], [x + 14, -26], [x + 25, -8], 14).concat(TH.bez([x + 25, -8], [x + 12, 9], [x - 12, 9], [x - 25, -6], 14)), '#ffffff'); S.poly(TH.di(12, x + d * -2, -8, 13), '#c9a4ff'); S.poly(TH.di(10, x + d * -2, -8, 11), '#8a3cff'); S.poly(TH.di(3.2, x + d * -2, -8, 10), '#14042a'); S.poly([[x + 2, -15], [x + 6, -15], [x + 6, -11], [x + 2, -11]], '#ffffff'); S.ln(TH.bez([x - 26, -5], [x - 14, -27], [x + 14, -27], [x + 26, -8], 16), '#1c0c30', 4); S.ln(TH.bez([x - 25, -5], [x - 12, 10], [x + 12, 10], [x + 25, -7], 14), '#4a2a7a', 2); } };
    lid(-30, 1); lid(30, -1);
    S.ln(TH.bez([-52, -30], [-40, -42], [-26, -40], [-13, -31], 12), '#7a68a8', 4); S.ln(TH.bez([52, -30], [40, -42], [26, -40], [13, -31], 12), '#7a68a8', 4);
    { const y = -66, w = 25, h = o ? 14 : 5; S.poly(TH.bez([-w - 3, y], [-w * 0.5, y - h * 1.7], [w * 0.5, y - h * 1.7], [w + 3, y], 14).concat(TH.bez([w + 3, y], [w * 0.5, y + h * 1.4], [-w * 0.5, y + h * 1.4], [-w - 3, y], 14)), '#5a22c0'); if (o) { S.poly(TH.bez([-w, y], [-w * 0.5, y - h * 1.35], [w * 0.5, y - h * 1.35], [w, y], 14).concat(TH.bez([w, y], [w * 0.5, y + h], [-w * 0.5, y + h], [-w, y], 14)), '#ffffff'); S.poly(TH.di(9.6, 0, y - 1, 11), '#a066ff'); S.poly(TH.di(7.6, 0, y - 1, 9), '#6a22e8'); S.poly(TH.di(2.4, 0, y - 1, 9), '#14042a'); S.px(3, y - 6, '#ffffff'); S.px(4, y - 6, '#ffffff'); } else S.ln(TH.bez([-w, y], [-10, y + 5], [10, y + 5], [w, y], 12), '#d8b8ff', 2); }
    br(24, 40, [[[-8, -98], [-70, -120], [-74, 4], 0], [[8, -98], [70, -120], [74, 4], 0], [[-20, -98], [-96, -150], [-150, -96], 0.04], [[20, -98], [96, -150], [150, -96], 0.04], [[-10, -100], [-50, -170], [-96, -168], 0.06], [[10, -100], [50, -170], [96, -168], 0.06], [[0, -100], [-6, -150], [-26, -176], 0.08], [[0, -100], [14, -150], [34, -176], 0.08]]);
  }, { edge: '#1a1030' });

  // ================= what belongs to her =================
  const Y = p => { if (!p.thA) { p.thA = { stop: 0, gone: -1, back: 0, turn: 0, said: 0, spin: 0, blow: null, call: null }; Object.defineProperty(p, '_shW', { get: () => null, set() {}, configurable: true }); } return p.thA; };   // (her skills show themselves: no emblem turns round her first)
  const awake = p => p.awakeT > 0, quiet = p => p.modeT > 0, STY = 'hush', RD = PI / 180;
  const isAud = p => { if (!p || G.scene !== 'vs') return false; const f = TH.fOf(p); return !!f && f.hero === 'audra'; };
  const drive = (p, z, n, step) => z.shots.push(new N.Drive(p, n, step));
  const inX = (z, x, m) => SW.clamp(x, m || 18, z.pw - (m || 18));
  const flat = (ctx, c, x, y, d, a, sx, sy) => { ctx.save(); ctx.imageSmoothingEnabled = false; if (a !== undefined) ctx.globalAlpha *= a; ctx.translate(R(x), R(y)); ctx.scale((d || 1) * (sx === undefined ? 1 : sx), sy === undefined ? 1 : sy); ctx.drawImage(c, -floor(c.width / 2), -floor(c.height / 2)); ctx.restore(); };   // a flat picture (TH.pic) by its middle
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; let y0 = 1e9, y1 = -1e9; for (const q of pts) { y0 = min(y0, q[1]); y1 = max(y1, q[1]); } for (let y = R(y0); y < R(y1); y++) { const X = [], c = y + 0.5; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const x = R(X[i]), w = R(X[i + 1]) - x; if (w > 0) ctx.fillRect(x, y, w, 1); } } };

  // ================= the picture itself is moved =================
  // a piece of what is already drawn is taken and put back in hard squares of b pixels, each from a little beside its place:
  // fn(u, v) -> [dx, dy] with u, v from -1 to 1 across the piece, or null for a square that stays
  const [LENS, LX] = SW.canvas(480, 270);
  const bend = (ctx, x, y, w, h, b, fn) => {
    const m = ctx.getTransform(), k = m.a || 1, B = max(2, R(b * k)), W = ctx.canvas.width, H = ctx.canvas.height, x0 = max(0, floor((x - w / 2) * k + m.e)), y0 = max(0, floor((y - h / 2) * k + m.f)), x1 = min(W, R((x + w / 2) * k + m.e)), y1 = min(H, R((y + h / 2) * k + m.f)), cw = min(480, x1 - x0), ch = min(270, y1 - y0); if (cw < B || ch < B) return;
    const cx = x * k + m.e, cy = y * k + m.f, hw = w * k / 2, hh = h * k / 2; LX.clearRect(0, 0, cw, ch); LX.drawImage(ctx.canvas, x0, y0, cw, ch, 0, 0, cw, ch); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    for (let j = 0; j + B <= ch; j += B) for (let i = 0; i + B <= cw; i += B) { const d = fn((x0 + i + B / 2 - cx) / hw, (y0 + j + B / 2 - cy) / hh); if (!d) continue; const sx = SW.clamp(R(i - d[0] * k), 0, cw - B), sy = SW.clamp(R(j - d[1] * k), 0, ch - B); if (sx !== i || sy !== j) ctx.drawImage(LENS, sx, sy, B, B, x0 + i, y0 + j, B, B); }
    ctx.restore();
  };
  // the edge of it: thin hard crescents where the air is pressed together
  const rim = (ctx, x, y, rx, ry, d, al, t, n) => { const a0 = ctx.globalAlpha; for (let c = 0; c < (n || 3); c++) { const q = 1 - c * 0.2; ctx.fillStyle = [PALE[2], PALE[1], VIO][c]; ctx.globalAlpha = a0 * al * [1, 0.85, 0.7][c]; for (let i = -ry; i <= ry; i++) { const v = i / ry, w = Math.sqrt(max(0, 1 - v * v)); if (((i + t * (c + 1)) >> 2) % 7 === c + 1) continue; ctx.fillRect(R(x + d * (rx * q * w - c * 5)), R(y + i * q), c ? 1 : 2, 1); } } ctx.globalAlpha = a0; };

  // ================= how she holds herself: nothing touches the floor, nothing is struck with a hand =================
  const Q = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, air: 1, hy: -4, tr: 14 }, o || {});
  const mix = (a, b, t) => { const o = {}; Object.keys(a).forEach(k => { o[k] = typeof a[k] === 'number' ? a[k] + ((b[k] === undefined ? a[k] : b[k]) - a[k]) * t : a[k]; }); return o; };
  const HANG = [6, 14, -5, 12];
  const MY = {
    idle: [Q(0, 42, 26, -46, -18, 6, 14, -5, 12), Q(1, 46, 30, -50, -22, 8, 18, -4, 14, { hy: -5 })],
    run: [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const s = sin(i / 8 * PI * 2), c = cos(i / 8 * PI * 2); return Q(19 + s * 2, -26 + s * 6, 12, -48 - s * 5, 12, -18 + s * 3, 24 + c * 4, -31 - s * 3, 16 - c * 4, { hy: -4.5 + c * 0.9, tr: 66 }); }),
    jump: [Q(3, 64, 16, -66, -8, 3, 10, -5, 22, { hy: -3, tr: 26 })], fall: [Q(-3, 104, 18, -96, -14, 8, 18, -8, 26, { hy: -3, tr: 118 })],
    dash: [Q(38, -44, 10, -62, 8, -34, 14, -46, 10, { hy: 1, tr: 88 })], guard: [Q(-8, 88, 44, 62, 74, 10, 20, -4, 18)], hurt: [Q(-20, -34, 20, -58, 10, 20, 26, 2, 30, { tr: 30 })],
    a1: [Q(-3, 30, 74, -36, 10, 6, 16, -6, 14), Q(5, 94, 0, -52, 8, 2, 14, -10, 18, { tr: 34 }), Q(2, 76, 20, -48, 0, 5, 14, -7, 14)],
    a2: [Q(4, -20, 30, 50, 60, 6, 14, -4, 14), Q(7, -34, 20, 98, 4, 0, 16, -12, 16, { tr: 36 }), Q(3, 10, 30, 70, 30, 4, 14, -7, 14)],
    a3: [Q(-6, 158, 16, -30, 10, 8, 16, -4, 16), Q(9, 74, -10, -58, 6, -2, 16, -14, 20, { tr: 44 }), Q(4, 56, 20, -50, 0, 3, 14, -8, 14)],
    a4: [Q(-10, 160, 18, 148, 20, 10, 18, -2, 18, { hy: -6 }), Q(13, 64, -6, 54, -2, -4, 18, -16, 20, { hy: -3, tr: 50 }), Q(6, 50, 22, 36, 30, 3, 14, -8, 14)],
    launcher: [Q(6, 24, 30, 10, 40, 8, 26, -6, 22, { hy: -2 }), Q(-9, 166, 8, -40, -10, 4, 8, -4, 10, { hy: -8, tr: 6 }), Q(-4, 128, 26, -46, -8, 5, 12, -5, 12, { hy: -6 })],
    sweep: [Q(8, 88, 30, 40, 40, 8, 24, -6, 22), Q(14, 38, 4, -50, 6, -2, 22, -16, 24, { hy: -3, tr: 44 }), Q(8, 44, 26, -40, 8, 4, 18, -8, 18)],
    air: [Q(-4, 150, 14, -60, 6, 6, 18, -8, 24, { hy: -3 }), Q(15, 48, -4, -76, 6, -6, 18, -20, 24, { hy: -3, tr: 104 }), Q(8, 60, 18, -60, 4, 2, 16, -10, 20, { hy: -3, tr: 112 })],
    cast: [Q(-5, 26, 84, -34, 10, 6, 14, -5, 14), Q(7, 94, -2, -56, 6, -2, 14, -12, 18, { tr: 40 }), Q(3, 80, 16, -50, 0, 3, 14, -7, 14)],
    special: [Q(-4, 40, 100, 24, 110, 8, 18, -4, 18, { hy: -5 }), Q(9, 92, 0, 78, 6, -4, 16, -14, 20, { hy: -4, tr: 48 }), Q(4, 72, 20, 56, 30, 2, 14, -8, 16)],
    charge: [Q(-2, 116, 128, 106, 134, 6, 18, -4, 16, { hy: -6, tr: 150 }), Q(-3, 120, 126, 110, 132, 8, 20, -3, 18, { hy: -7, tr: 162 })],
    climb: [Q(2, 150, 14, 120, 20, 4, 12, -4, 16), Q(2, 120, 20, 150, 14, 6, 16, -2, 12)], cling: [Q(-4, 96, 20, 70, 30, 6, 16, -4, 18)], cheer: [Q(-9, 104, 10, -104, -10, 4, 10, -5, 14, { hy: -9, tr: 40 })],
    hurtb: [Q(-34, -60, 14, -88, 10, 30, 24, 8, 34, { hy: -3, tr: 20 })], hurtf: [Q(26, 50, 30, 36, 30, -14, 20, -30, 26, { hy: -3, tr: 70 })], getup: [Q(30, 40, 20, 10, 20, 30, 80, -10, 80, { hy: 2 }), Q(12, 44, 24, -20, 10, 14, 40, -8, 36, { hy: -1 })],
    land: [Q(6, 52, 30, -52, -20, 10, 34, -4, 32, { hy: -2 })], turn: [Q(0, 20, 30, -20, -10, 4, 14, -4, 14)],
    win1: [Q(-4, 46, 26, -48, -20, 6, 14, -5, 12, { hy: -8 }), Q(-5, 50, 30, -52, -24, 8, 16, -4, 14, { hy: -9 })], win2: [Q(-2, 44, 26, -46, -20, 6, 14, -5, 12, { hy: -8 }), Q(-3, 48, 30, -50, -24, 8, 16, -4, 14, { hy: -9 })],
    win3: [Q(-2, 98, 34, -46, -20, 6, 14, -5, 12, { hy: -8 }), Q(-3, 100, 38, -50, -24, 8, 16, -4, 14, { hy: -9 })], win4: [Q(8, 44, 22, -46, -16, 6, 14, -5, 12, { hy: -6 }), Q(10, 40, 18, -50, -20, 8, 16, -4, 14, { hy: -7 })]
  };
  ['a1', 'a2', 'a3', 'a4', 'launcher', 'sweep', 'air', 'cast', 'special'].forEach(n => { const f = MY[n]; MY[n + '~'] = [mix(f[0], f[1], 0.55), mix(f[1], f[2], 0.45)]; });
  const OWN = {
    audup: [Q(-2, 34, 40, -40, -10, 6, 16, -5, 14), Q(-6, 78, 62, -60, -10, 4, 12, -6, 14, { hy: -7, tr: 20 }), Q(10, 62, -14, -56, 4, -2, 14, -12, 18, { hy: -3, tr: 40 })],                    // a palm turned up: rise; and turned over: fall
    audrip: [Q(4, 20, 14, -24, -10, 8, 24, -6, 22, { hy: -3 }), Q(-8, 118, 24, -118, -24, 5, 12, -6, 16, { hy: -9, tr: 24 }), Q(6, 96, 0, -70, 4, 0, 14, -10, 18, { hy: -7, tr: 40 })],         // both arms out and up: the floor comes with them
    audkey: [Q(-3, 84, 18, -40, 6, 6, 14, -5, 14), Q(3, 96, 4, -50, 8, 2, 14, -9, 16, { tr: 30 }), Q(-4, 88, -24, -46, 6, 5, 14, -6, 14, { tr: 20 })],                                           // a hand turned like a key
    audhand: [Q(-2, 112, 126, -40, 4, 6, 16, -5, 14, { hy: -5 }), Q(-4, 74, 84, -44, 6, 6, 16, -5, 14, { hy: -6 }), Q(2, 92, 20, -50, 6, 3, 14, -8, 16, { hy: -5 })],                             // two fingers at the temple; a fist closed on nothing; and opened
    audopen: [Q(-12, 118, 14, -118, -14, 5, 10, -6, 14, { hy: -10, tr: 34 })]
  };
  Object.assign(art.POSES, OWN);

  // ================= her robe, painted into every frame of her sprite =================
  const SCALE = 1.08, ROB = { main: '#40355f', dark: '#2a2142', deep: '#1c152e', edge: '#a392d8', lin: '#8f54f4', lin2: '#5c30b4' };
  const HEAD = {};   // where her head is in every frame: [x, y, lean] from her feet
  function dress(id, frames, names) {
    const s = art.sheets[id], z = s && s.job; if (!z || !z.paint) return; const old = z.paint, cfg = s.cfg, fw = s.fw, fh = s.fh, S = SCALE, T = 7 * S, U = 6 * S, bw = R((cfg.bulk || 6) * S), lw = max(2, R((cfg.limb || 3) * S)), C = cfg.c;
    const geo = q => { const leg = (t, k) => { const a = t * RD, b = (t - k) * RD, x = sin(a) * T, y = cos(a) * T; return [x, y, x + sin(b) * T, y + cos(b) * T]; }, a = q.aF * RD, b = (q.aF + q.aFe) * RD, c = q.aB * RD, d = (q.aB + q.aBe) * RD, LF = leg(q.lF, q.lFk), LB = leg(q.lB, q.lBk), gy = fh - 4, hy = q.air ? gy - 2 * T + (q.hy || 0) * S : gy - max(LF[3], LB[3]), hx = fw / 2 + (q.hx || 0) * S, sl = sin(q.lean * RD), cl = cos(q.lean * RD); return { LF, LB, hx, hy, sl, cl, sx: hx + sl * 12 * S, sy: hy - cl * 12 * S, e: [sin(a) * U, cos(a) * U], h: [sin(a) * U + sin(b) * U, cos(a) * U + cos(b) * U], a2: b, eb: [sin(c) * U, cos(c) * U], hb: [sin(c) * U + sin(d) * U, cos(c) * U + cos(d) * U], b2: d, w: min(112, q.tr === undefined ? 12 : q.tr) * RD * 0.6 }; };
    // a wide sleeve: narrow at the elbow, open like a bell at the hand, its lining lit
    const sleeve = (x, ox, oy, e, h, a, main, edge, lin) => { const nx = cos(a), ny = -sin(a), dx = sin(a), dy = cos(a), X = ox + h[0] - dx * 1, Y0 = oy + h[1] - dy * 1, ex = ox + e[0], ey = oy + e[1]; poly(x, main, [[ox - 2, oy - 1], [ox + 2, oy - 1], [ex + nx * 2.4, ey + ny * 2.4], [X + nx * 3.4, Y0 + ny * 3.4], [X - nx * 3.4 - 1.5, Y0 - ny * 3.4 + 3.6], [ex - nx * 2.4, ey - ny * 2.4 + 1]]); art.line(x, lin, X + nx * 3, Y0 + ny * 3, X - nx * 3 - 1.5, Y0 - ny * 3 + 3, 2); art.line(x, edge, ex + nx * 2, ey + ny * 2 - 1, X + nx * 3, Y0 + ny * 3 - 1, 1); };
    const back = (x, g) => {
      const L = 17.5 * S, w = g.w, bx = g.sx - S, by = g.sy + 2 * S;
      for (const [k, o, c, l] of [[1.0, -4.6, ROB.deep, ROB.lin2], [0.92, -1, ROB.dark, ROB.lin]]) { const e = [g.hx + o - sin(w + (o < -2 ? 0.16 : 0)) * L * k, g.hy + cos(w + (o < -2 ? 0.16 : 0)) * L * k]; poly(x, c, [[g.hx + o - 3.4, g.hy - 3], [g.hx + o + 3.4, g.hy - 3], [e[0] + 3.2, e[1] - 3], [e[0] - 0.6, e[1] + 2], [e[0] - 3.6, e[1] - 4]]); art.line(x, l, g.hx + o + 3, g.hy + 1, e[0] + 2.4, e[1] - 4, 1); art.line(x, l, e[0] + 2.4, e[1] - 3, e[0] - 0.4, e[1] + 1, 1); }
      sleeve(x, bx, by, g.eb, g.hb, g.b2, ROB.dark, ROB.main, ROB.lin2);
    };
    const front = (x, g, lean) => {
      if (abs(lean) < 62) {   // the robe, open in front: one side of it over the far leg, one short one over the hip
        const L = 14.5 * S, w = g.w * 0.86, B = [g.hx - 3 - sin(w) * L, g.hy + cos(w) * L], K = [g.hx + 1.5 + g.LF[0] * 0.4 - sin(w * 0.5) * 3, g.hy + 8.2 * S];
        poly(x, ROB.main, [[g.hx - bw / 2 - 1, g.hy - 3], [g.hx + 1, g.hy - 3], [g.hx + 0.4, g.hy + 3], [B[0] + 3.4, B[1] - 2], [B[0], B[1] + 1.4], [B[0] - 2.6, B[1] - 3]]); art.line(x, ROB.lin, g.hx + 0.4, g.hy + 1, B[0] + 3, B[1] - 2, 1); art.line(x, ROB.dark, g.hx - 3, g.hy, B[0] - 1, B[1] - 3, 1);
        poly(x, ROB.main, [[g.hx, g.hy - 3], [g.hx + bw / 2, g.hy - 3], [g.hx + bw / 2 + 1.4, g.hy + 3], [K[0] + 2.4, K[1] - 1], [K[0] + 0.4, K[1] + 1.6], [g.hx + 1.4, g.hy + 2]]); art.line(x, ROB.edge, g.hx + bw / 2, g.hy - 2, K[0] + 2, K[1] - 1, 1); art.line(x, ROB.lin, g.hx + 1.4, g.hy + 1, K[0], K[1], 1);
        rect(x, ROB.lin, g.hx - bw / 2, g.hy - 3, bw, 1); rect(x, ROB.lin2, g.hx - bw / 2, g.hy - 2, bw, 1);
      }
      const at = (u, v) => [g.sx + g.cl * u * S + g.sl * v * S, g.sy + g.sl * u * S - g.cl * v * S];   // u to the front, v up along her back
      poly(x, ROB.dark, [at(-4.6, 1.4), at(4.4, 1.4), at(5.4, -4.4), at(0, -5.6), at(-6.2, -4)]); { const a = at(-6, -4), b = at(0, -5.4), c = at(5.2, -4.2); art.line(x, ROB.edge, b[0], b[1], c[0], c[1], 1); art.line(x, ROB.lin2, a[0], a[1], b[0], b[1], 1); }   // the short cape
      poly(x, ROB.main, [at(-4.4, 1), at(-5.2, 6), at(-2, 3.4), at(1, 1)]); poly(x, ROB.main, [at(1.4, 0.6), at(4, 0.8), at(5.4, 4.8), at(3.2, 3)]); { const a = at(-4.6, 1.6), b = at(-5.2, 5.6), c = at(5.2, 4.6), d = at(4, 1); art.line(x, ROB.edge, a[0], a[1], b[0], b[1], 1); art.line(x, ROB.edge, d[0], d[1], c[0], c[1], 1); }   // the high collar
      { const e = at(3, -6.4); rect(x, C.chest, e[0] - 1.5, e[1], 3, 1); rect(x, '#ffffff', e[0] - 0.5, e[1], 1, 1); }   // the second mark, on her chest
      const ax = g.sx + S, ay = g.sy + 2 * S; sleeve(x, ax, ay, g.e, g.h, g.a2, ROB.main, ROB.edge, ROB.lin); rect(x, C.hand, ax + g.h[0] - lw / 2, ay + g.h[1] - lw / 2, lw, lw); const fx2 = ax + g.h[0] + sin(g.a2) * 2, fy2 = ay + g.h[1] + cos(g.a2) * 2; rect(x, C.hand, fx2 - 1, fy2 - 1, 2, 2);
    };
    const G9 = frames.map(geo); names.forEach((n, i) => { const g = G9[i]; HEAD[n] = [g.sx + g.sl * 6 * S + S - fw / 2, g.sy - g.cl * 6 * S - (fh - 2), frames[i].lean]; });
    art.sheets[id] = art.sheet({ fw, fh, cols: s.cols, ox: s.ox, oy: s.oy, anims: s.anims, cfg }, { n: z.n, paint(x, i) { back(x, G9[i]); old(x, i); front(x, G9[i], frames[i].lean); }, passes: z.passes, face: z.face });
  }
  const _bake = art.bake; art.bake = function (id, cfg, set) {
    if (!/^audra(_aw)?([+#]|$)/.test(id)) return _bake.apply(this, arguments);
    const L = art.SETS[set], all = set === 'hero' ? L.concat(Object.keys(OWN)) : L, keep = {}; all.forEach(n => { if (MY[n]) { keep[n] = art.POSES[n]; art.POSES[n] = MY[n]; } }); art.SETS[set] = all;
    try { _bake.apply(this, arguments); const F = [], W = []; all.forEach(n => (art.POSES[n] || []).forEach((q, k) => { F.push(q); W.push(n + k); })); dress(id, F, W); } finally { art.SETS[set] = L; Object.keys(keep).forEach(n => { art.POSES[n] = keep[n]; }); }
  };

  // ================= her braids: they hang upward =================
  // (0, 0) the middle of her head, looking right. w: 0 still air, 1 she moves forward, 2 back, 3 lying on the floor. ph: 0-11 the drift
  const BRAID = [   // from, first out, then up, the end, which way its tip curls
    [-4, 4, -11, 9, -20, 2, -20, -8, -1], [-5, 2, -13, 4, -24, -6, -23, -18, 1], [-5, 0, -13, -1, -20, -14, -28, -25, -1], [-4, -2, -11, -6, -15, -18, -19, -31, 1], [-4, -4, -8, -10, -11, -22, -12, -38, -1],
    [-2, -5, -4, -12, -8, -24, -4, -34, 1], [0, -6, 0, -14, -3, -26, 3, -42, 1], [2, -6, 5, -13, 3, -22, 10, -33, 1], [3, -5, 9, -10, 9, -19, 17, -26, -1]];
  const braids = (ph, w, aw) => TH.pic(['audbr', ph, w, aw ? 1 : 0].join(), 116, 116, c => {
    const k = aw ? 1.24 : 1, C3 = aw ? ['#8a62e0', '#d6c8fa', '#ffffff'] : ['#7466ae', '#b9ade2', '#f2ecff'];
    BRAID.forEach((b, i) => {
      const a = ph / 12 * PI * 2 + i * 1.3, s1 = sin(a), s2 = cos(a + 0.8), M = [[b[2], b[3]], [b[4] * k + s2 * 2, b[5] * k + s1], [b[6] * k + s1 * 3, b[7] * k + s2 * 2]];
      if (w === 1) M.forEach((q, j) => { q[0] = q[0] * 0.75 - [6, 15, 25][j]; q[1] = q[1] * [0.9, 0.62, 0.5][j] - [0, 0, 1][j]; }); else if (w === 2) M.forEach((q, j) => { q[0] = q[0] * 0.8 + [2, 9, 18][j]; q[1] *= 0.92; }); else if (w === 3) M.forEach((q, j) => { q[0] = -[8, 15, 22][j] - i * 1.4; q[1] = 4 + (i % 3) - (j === 2 ? 2 : 0); });
      const raw = TH.bez([b[0], b[1]], M[0], M[1], M[2], 40), T = raw[40], u8 = b[8] * (w === 1 ? -1 : 1), wv = w === 3 ? 0 : w === 1 ? 1.1 : 1.8; if (w !== 3) for (let q = 1; q < 8; q++) { const g = q / 7 * 4.4; raw.push([T[0] + u8 * (2 - cos(g) * 2), T[1] - sin(g) * 2]); }   // the tip curls
      const pts = raw.map((q, j) => { const u = min(1, j / 40), n = raw[min(raw.length - 1, j + 1)], m = raw[max(0, j - 1)], L = hyp(n[0] - m[0], n[1] - m[1]) || 1, o = sin(u * 8 - a) * wv * u; return [q[0] - (n[1] - m[1]) / L * o, q[1] + (n[0] - m[0]) / L * o]; }), D3 = i % 2 ? C3 : [TH.mix(C3[0], '#171026', 0.25), TH.mix(C3[1], C3[0], 0.35), TH.mix(C3[2], C3[1], 0.4)];
      pts.forEach((q, j) => { const o = (j >> 2) % 2, th = j < 30 ? 2 : 1; rect(c, D3[0], q[0] - 1, q[1], th, th); if (o) rect(c, D3[0], q[0] + th - 1, q[1], 1, 1); rect(c, j > 33 ? D3[1] : o ? D3[1] : D3[2], q[0] - 1 + (o && th > 1 ? 1 : 0), q[1] - (th > 1 ? 1 : 0), 1, 1); });
      if (i % 3 === 1) rect(c, VIO, pts[31][0] - 1, pts[31][1] - 1, 3, 2);   // a violet thread
    });
  }, { outline: aw ? '#3a1a80' : '#171026' });
  let who = null;   // whose picture is being drawn
  const _ad = art.draw; art.draw = function (ctx, id, anim, fi, x, y, flip, o) {
    if (typeof id === 'string' && id.charCodeAt(0) === 97 && /^audra(_aw)?[+#]?/.test(id) && !(o && o.flash)) { const q = HEAD[anim + (fi | 0)] || HEAD[anim + '0'] || HEAD.idle0; if (q) {
      const p = who, d = flip ? -1 : 1, tf = SW.anim && SW.anim.tf, ky = tf && tf.sy ? tf.sy : 1, still = p && quiet(p), w = anim === 'down' ? 3 : !p ? 0 : p.vx * p.face > 0.8 || anim === 'run' || anim === 'dash' ? 1 : p.vx * p.face < -0.8 ? 2 : 0; flat(ctx, braids(still ? 2 : (SW.frame >> 2) % 12, w, /_aw/.test(id)), x + q[0] * d, y + q[1] * ky, d, o && o.alpha !== undefined ? o.alpha : 1);
    } }
    return _ad.apply(this, arguments);
  };

  // ================= the small things that go round her =================
  const ORB = [['s', 0], ['f', 0], ['s', 1], ['w', 0], ['s', 2], ['f', 1]], PIL = ['c', 0], KO = { s: 0.62, f: 0.72, w: 0.7, c: 0.5 };
  const item = (o, a, k) => (o[0] === 's' ? stone(o[1], a, k || KO.s) : o[0] === 'f' ? spoon(a, k || KO.f) : o[0] === 'w' ? sword(a, k || KO.w) : pillar(a, k || KO.c));
  const orbit = (p, i) => { const y = Y(p), a = y.turn + i / 6 * PI * 2, b = sin(y.spin * 0.05 + i * 2.1) * 2.4; return [cos(a) * 42, -27 + sin(a) * 12 + b, sin(a), y.spin * [0.02, 0.05, -0.03, 0.012, 0.025, -0.04][i] + i]; };
  // one of them strikes for her: where it is at each moment of a blow. -> [thing, x towards the foe, y, its turn, size, where it just was]
  const BLOW = {
    a1: u => [[ORB[0], lerp(-8, 38, u), lerp(-34, -27, u), u * 5, 1.1]], a2: u => [[ORB[1], lerp(8, 37, u), lerp(-2, -36, u), -1.1 + u, 1.2], [ORB[5], lerp(12, 40, u), lerp(-50, -20, u), 1.1 - u, 1.2]],
    a3: u => { const a = lerp(-2.4, 0.5, u); return [[ORB[3], 12 + cos(a) * 24, -27 + sin(a) * 26, a, 1]]; }, a4: u => [[PIL, lerp(20, 34, u), lerp(-76, -24, u * u), lerp(-0.5, 0.1, u), 1]],
    launcher: u => [[ORB[0], 26, lerp(2, -58, u), u * 4, 1.2], [ORB[2], 36, lerp(4, -44, u), -u * 3, 1], [ORB[4], 17, lerp(4, -36, u), u * 5, 0.9]], sweep: u => [[ORB[3], lerp(-20, 42, u), -7, u * 6.6, 1]], air: u => [[ORB[2], lerp(4, 30, u), lerp(-40, -4, u), u * 4, 1.1], [ORB[4], lerp(-4, 20, u), lerp(-36, 4, u), -u * 4, 1]]
  };
  const striking = p => { const a = p.atk; if ((p.state !== 'attack' && p.state !== 'airatk') || !a || !BLOW[a.anim]) return null; const s = p.st, h = max(1, a.hitAt); return { f: BLOW[a.anim], u: s < h ? inn(s / h) * 0.72 : s <= a.hitEnd + 2 ? 1 : 1 - ease(c1((s - a.hitEnd - 2) / 10)) * 0.9, s, h, e: a.hitEnd, n: a.anim }; };
  function things(ctx, p, sx, sy, front) {
    if (G.scene !== 'vs') return; const y = Y(p), k = striking(p), use = k ? k.f(0).map(q => q[0]) : [], call = y.call && SW.frame - y.call.t < 60 ? y.call : null, wide = p.state === 'dead';
    ORB.forEach((o, i) => { if (use.indexOf(o) >= 0 || i === y.gone) return; let [x, yy, dep, a] = orbit(p, i); if ((dep > 0) !== front) return; if (wide) { const u = c1((p.deadT || 0) / 22); x *= 1.5; yy = lerp(yy, -3 - i % 3, inn(u)); } if (call) { const u = ease(c1((SW.frame - call.t) / 8)); x = lerp(x, x * call.r, u); yy = lerp(yy, yy + call.y, u); } blit(ctx, item(o, a), sx + x * p.face, sy + yy, p.face, dep < -0.5 ? 0.85 : 1); });
    if (!front || !k) return; const now9 = k.f(k.u);
    if (k.s <= k.e + 1) for (const u0 of [0.3, 0.16]) k.f(max(0, k.u - u0)).forEach(q => blit(ctx, item(q[0], q[3], q[4]), sx + q[1] * p.face, sy + q[2], p.face, u0 > 0.2 ? 0.22 : 0.42));
    now9.forEach(q => blit(ctx, item(q[0], q[3], q[4]), sx + q[1] * p.face, sy + q[2], p.face));
    if (k.n === 'a4' && k.s >= k.h && k.s < k.h + 5) TH.cracks(ctx, sx + 34 * p.face, sy, 20 + (k.s - k.h) * 3, 1 - (k.s - k.h) / 8, '#0c0816', '#a99cd4');
  }
  // open eyes: whatever is loose on the stage rises
  const loose = (ctx, p, sx, sy) => { const cam = G.cam, t = SW.frame, u0 = c1((p.awakeMax || 900) - p.awakeT < 40 ? ((p.awakeMax || 900) - p.awakeT) / 40 : p.awakeT / 30), fl = R(SW.versus.zone.ph ? 224 - cam.y : sy); for (let i = 0; i < 18; i++) { const wx = (h2(i, 71) * 620 + 10) - cam.x, v = 0.18 + h2(i, 5) * 0.3, y = ((t * v + h2(i, 9) * 130) % 130), k = [0.4, 0.55, 0.8][i % 3]; if (wx < -20 || wx > 500) continue; const a = c1(y / 10) * c1((130 - y) / 26) * u0; if (a < 0.2) continue; if (i % 5 === 4) blit(ctx, slab(i % 4, t * 0.01 + i, 0.5), wx, fl - y * 0.8, 1, a < 0.6 ? 0.5 : 1); else blit(ctx, stone(i % 3, t * 0.02 * (i % 2 ? 1 : -1) + i, k), wx, fl - y, 1, a < 0.6 ? 0.5 : 1); rect(ctx, '#cfc2f2', wx, fl - y + 8 + (i % 4), 1, 3); } };
  // deep quiet: a ring on the floor, and grains that hang where they were
  const hushed = (ctx, p, sx, sy, front) => { const k = c1(p.modeT / 20), y = Y(p), g = floor(y.turn * 7); ctx.globalAlpha = 0.85 * k; TH.oval(ctx, sx, sy, 40, 8, front ? '#e6dcff' : '#7a5ad0', 1, { half: front ? 1 : -1 }); ctx.globalAlpha = 1; if (front) for (let i = 0; i < 12; i++) { const x = (h2(i, g) - 0.5) * 92, yy = -4 - h2(i, g + 3) * 62; rect(ctx, i % 3 ? '#a99cd4' : '#ffffff', sx + x, sy + yy, 1, i % 4 ? 1 : 2); } };
  // the slabs of Rubble on their way round her: behind her, or in front
  const slabsGo = (ctx, p, sx, sy, front) => { const r = Y(p).rub; if (!r || r.v.gone) return; const t = r.v.t; for (const i of r.left) { if (t < 2 + i * 2) continue; const q = r.pos(i, t); if ((q[2] > 0) !== front) continue; const X = sx + q[0] - p.x, Yy = sy + q[1] - p.y; if (q[4] > 0.6) for (let j = 1; j < 4; j++) { const b = r.pos(i, t - j * 0.9); rect(ctx, j % 2 ? '#cfc2f2' : '#8a7cb8', sx + b[0] - p.x - 8, sy + b[1] - p.y + (j - 2) * 6, 10, 1); } blit(ctx, slab(i, q[3], 1), X, Yy, 1); } };
  const READY = []; let warm = 0;
  // the marks the game paints for every skill (floor signs, painted bursts at the hands) are not hers: she uses no light and no fire, only the air and what lies about
  const plain = p => { const L = fx.list; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.k === 'KPM' && q.own === p && q.m !== 'ult') || ((q.k === 'KPC' || q.k === 'SHS') && q.own === p) || (q.k === 'SHR' && q.id === 'audra')) L.splice(i, 1); } };
  const _gl = art.glow; art.glow = function () { return who ? undefined : _gl.apply(this, arguments); };   // no ball of light round her, awake or not
  const draw = {
    before(ctx, p, sx, sy) { who = p; if (G.scene !== 'vs') return; plain(p); if (warm < READY.length && SW.frame % 2) READY[warm++](); if (awake(p)) loose(ctx, p, sx, sy); if (quiet(p)) hushed(ctx, p, sx, sy, false); things(ctx, p, sx, sy, false); slabsGo(ctx, p, sx, sy, false); if (p.onGround && p.state !== 'dead') { ctx.globalAlpha = 0.45; rect(ctx, '#07040e', sx - 11, sy - 1, 22, 2); rect(ctx, '#07040e', sx - 7, sy + 1, 14, 1); ctx.globalAlpha = 1; } },
    after(ctx, p, sx, sy) { who = null; things(ctx, p, sx, sy, true); slabsGo(ctx, p, sx, sy, true); if (quiet(p)) hushed(ctx, p, sx, sy, true); }
  };

  // ================= nothing she does can be heard while she is quiet =================
  let loud = -9; const AU = SW.audio, _sfx = AU.sfx, hers9 = () => (G.scene === 'vs' && V.phase === 'fight' && SW.frame > loud && isAud(G.player) ? G.player : null), sfx = n => { const p = hers9(); if (p) { if (quiet(p)) return; Y(p).said++; } noise(n); };
  AU.sfx = function () { const p = hers9(); return p && quiet(p) ? undefined : _sfx.apply(this, arguments); };
  const _th = P.takeHit; P.takeHit = function () { if (G.scene === 'vs' && V.f && V.f.some(f => f.hero === 'audra')) loud = SW.frame + 3; return _th.apply(this, arguments); };

  // ================= small helpers =================
  const floorAt = (z, x, y) => { x = SW.clamp(x, 18, z.pw - 18); y = R(y); let n = 0; while (!z.hit(x - 2, y, 4, 1, true) && n++ < 200) y++; return y; };
  const FALL = 0.26, under = (ctx, y, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, -200, SW.W, y + 201); ctx.clip(); try { fn(); } finally { ctx.restore(); } };
  const callUp = (p, r, y) => { Y(p).call = { t: SW.frame, r, y }; };
  // stones that lift from the floor round (x, gy), hang, and drop again. n of them, r how far out, h how high, at when they let go
  const lift9 = (z, x, gy, n, r, h, at, o) => show(z, x, gy, at + 26, (ctx, sx, sy, t) => under(ctx, sy + 2, () => { for (let i = 0; i < n; i++) { const q = (h2(i, 31) - 0.5) * 2 * r, up = h * (0.35 + 0.65 * h2(i, 17)), dl = (o && o.run ? (i / n) * 9 : h2(i, 3) * 7), u = out(c1((t - dl) / 12)), X = o && o.run ? (o.d * (12 + i / n * r * 2)) : q; let yy = -up * u + sin(t * 0.14 + i) * 1.6 * u; if (t > at) { const v = t - at - h2(i, 8) * 4; if (v > 0) yy = min(4, -up + FALL * v * v); } if (t < dl) continue; const k = [0.35, 0.5, 0.7, 0.45][i % 4] * (o && o.k || 1); blit(ctx, stone(i % 3, t * 0.05 * (i % 2 ? 1 : -1) + i, R(k * 20) / 20), sx + X, sy + yy - 3, 1); if (t < at && i % 2) rect(ctx, '#cfc2f2', sx + X, sy + yy + 6 + i % 3, 1, 4); } }), o);
  // a thing breaks: stones out of it, dust, and what is left lies down
  const breaks = (z, x, y, gy, k, seed, vx) => { burst(z, x, y, { r: 17 * k, n: 11, cols: CHIP, life: 16, seed }); return show(z, x, y, 54, (ctx, sx, sy, t) => { const f = sy + gy - y; under(ctx, f + 1, () => { for (let i = 0; i < 8; i++) { const a = h2(i, seed) * PI * 2, vx9 = cos(a) * (1.2 + h2(i, seed + 2) * 2.6) + (vx || 0), vy = -1.6 - h2(i, seed + 4) * 3.2, T = (-vy + Math.sqrt(vy * vy + 2 * FALL * max(0, gy - y))) / FALL, u = min(t, T); blit(ctx, i % 4 === 3 ? slab((seed + i) & 3, i + t * 0.1, 0.5) : stone(i % 3, u * 0.2 * (i % 2 ? 1 : -1) + i, [0.6, 0.85, 1.1][i % 3] * k), sx + vx9 * u, min(f - 3, sy + vy * u + FALL * u * u / 2) + max(0, t - 40) * 0.7, 1); } }); }); };

  // ================= U: Push. The air shoves you across the ring =================
  // the bulge: (x, y) its middle, s its size, d where it goes, k 0-1 how strong
  const bulge = (ctx, x, y, s, d, k, t) => {
    bend(ctx, x, y, 74 * s, 78 * s, 4, (u, v) => { const r = u * u + v * v; if (r > 1) return null; const q = (1 - r) * k; return [d * 17 * q * (0.6 + 0.4 * cos(v * PI)), v * -9 * q]; });
    rim(ctx, x + d * 3, y, 27 * s, 36 * s, d, k, t, 3); rim(ctx, x - d * 13, y, 17 * s, 26 * s, d, k * 0.6, t + 5, 2);
  };
  const trail = (ctx, x, fy, d, t, s) => {   // what it carries in front of it, and the floor behind it
    for (let i = 0; i < 6; i++) { const q = 22 + (i * 7) % 26, hop = abs(sin(t * 0.32 + i * 1.7)) * (5 + i % 3 * 5); blit(ctx, stone(i % 3, d * t * 0.3 + i, [0.5, 0.75, 1][i % 3] * s), x + d * q * s, fy - 4 - hop, 1); }
    dust9(ctx, x + d * 12, fy - 3, 13 * s, 0.35 + (t % 6) * 0.05, DUST, { n: 5, rise: 5, seed: t >> 2, flat: 0.5 }); TH.rush(ctx, x - d * 26, fy - 32, d, t, 8, '#cfc2f2', { len: 46, h: 54 * s, far: 20 });
    for (let i = 0; i < 9; i++) { const q = 14 + i * 9; rect(ctx, i % 2 ? '#a99cd4' : '#1a1428', x - d * q - (d > 0 ? 6 : 0), fy + (i % 3) - 1, 6, 1); }
  };
  // whoever it met goes with it, feet dug in
  const carried = (z, e, d, n) => show(z, e.x, e.y, n, (ctx, sx, sy, t) => { const k = 1 - t / n; bulge(ctx, sx - d * 17, sy - 26, 1, d, 0.35 + 0.65 * k, t); TH.rush(ctx, sx - d * 34, sy - 28, d, t, 9, '#e8deff', { len: 60, h: 56, far: 18 }); if (e.onGround) dust9(ctx, sx + d * 6, sy - 3, 12, 0.3 + (t % 5) * 0.08, DUST, { n: 5, rise: 7, seed: t >> 2, flat: 0.5 }); }, { on: e, while: () => e.state === 'hurt' && !e.dead });
  // what flies is air or stone, not a spark: without the bright line the game draws behind every shot
  const bare = f => function () { const s = f.apply(null, arguments); if (s) { Object.defineProperty(s, '_cfTr', { get: () => [], set() {}, configurable: true }); s._kpW = 1; s._shWr = 1; } return s; };
  function air(p, z, x, y, a, dmg) {
    const d = p.face, gy = floorAt(z, x, p.y - 6), aw = awake(p);
    const s = bare(N.shot)(p, z, STY, { x, y, vx: d * 8.6 * cos(a), vy: 8.6 * sin(a), g: 0, life: 74, w: 30, h: 60, dmg, kx: 12.5, ky: -1.5, stun: 34, heavy: true, ghost: true,
      paint(ctx, X, Yy, q) { const k = c1((q.t + 2) / 5); trail(ctx, X, Yy + (q.gy || gy) - q.y, d, q.t, lerp(0.6, 1, k)); bulge(ctx, X, Yy, lerp(0.55, 1, k), d, 1, q.t); },
      tick(q, g, zz) { q.gy = floorAt(zz, q.x, p.y - 20); if (q.y > q.gy - 30) { q.y = q.gy - 30; q.vy = 0; q.vx = d * 8.6; } if (q.x < 14 || q.x > zz.pw - 14) q.end(g, zz, true); if (q.t % 7 === 0) sfx('dash'); },
      onEnd(g, zz) {
        const e = this.hits ? (TH.foe(p) || {}).p : null; if (!e) { burst(zz, inX(zz, this.x), this.y, { r: 16, n: 8, cols: DUST, life: 14 }); return; } sfx('explode'); fx.shake(6, 8); burst(zz, e.x - d * 8, e.y - 26, { r: 26, n: 12, cols: PALE, chip: 'line', life: 14, seed: 5 }); carried(zz, e, d, 26);
        if (aw) { let held = 0; show(zz, e.x, e.y, 34, (ctx, sx, sy, t) => { if (t < 15) return; const u = c1((t - 15) / 9); if (t < 25) { bend(ctx, sx, sy - 24, 70, 70, 4, (a9, b) => { const r = Math.sqrt(a9 * a9 + b * b); return r > 1 ? null : [a9 * -12 * (1 - r) * u * 2, b * -12 * (1 - r) * u * 2]; }); for (let i = 0; i < 3; i++) TH.oval(ctx, sx, sy - 24, 40 - 26 * u + i * 5, 34 - 20 * u + i * 4, [PALE[2], PALE[1], VIO][i], 1, { sk: 6, a: t * 0.2 }); } }, { on: e, while: () => !e.dead && e.state === 'hurt' && (TH.foe(p) || {}).p === e, tick(v, g2, z2) {   // and it takes hold of him again on the way
          if (v.t >= 15 && v.t < 25) { e.vx = 0; e.vy = -0.4; e.hurtLen = max(e.hurtLen || 0, 40); if (!held) { held = 1; sfx('charge'); } } if (v.t === 25 && z2.ents[0]) { const D2 = e.x < 70 ? 1 : e.x > z2.pw - 70 ? -1 : d; N.hurt(z2.ents[0], dmg * 0.42, { kx: D2 * 12, ky: -2.4, stun: 32, heavy: true }); sfx('explode'); fx.shake(8, 9); G.hitstop = max(G.hitstop, 5); burst(z2, e.x - D2 * 8, e.y - 26, { r: 32, n: 14, cols: PALE, chip: 'line', life: 16, seed: 8 }); carried(z2, e, D2, 24); v.gone = true; }
        } }); }
      } });
    return s;
  }
  function push(p, z, dmg) {
    const d = p.face; callUp(p, 1.35, -4);
    show(z, p.x + d * 22, p.y - 30, 9, (ctx, sx, sy, t) => { const u = t / 8; bend(ctx, sx, sy, 66, 74, 4, (a, b) => { const r = Math.sqrt(a * a + b * b); return r > 1 ? null : [a * 10 * (1 - r) * u, b * 10 * (1 - r) * u]; }); for (let i = 0; i < 14; i++) { const a = h2(i, 6) * PI * 2, r = lerp(44, 8, c1(u * 1.2 - h2(i, 2) * 0.2)); TH.line(ctx, sx + cos(a) * r, sy + sin(a) * r, sx + cos(a) * (r + 8), sy + sin(a) * (r + 8), 1, i % 3 ? '#cfc2f2' : '#ffffff'); } }, { while: () => p.state === 'cast' });
    drive(p, z, 22, t => {
      p.vx *= 0.6; if (!p.onGround && t < 14) p.vy = min(p.vy, 0.4); p.pose = ['cast', t < 7 ? 0 : t < 16 ? 1 : 2]; if (t === 1) sfx('charge');
      if (t === 7) { const y = p.y - 30, a = p.onGround ? TH.aim(p, z, 18, -30, -0.45, 0, 420) : TH.aim(p, z, 18, -30, -0.2, 0.95, 420); air(p, z, p.x + d * 18, y, a, dmg); sfx('burst'); sfx('dash'); fx.shake(5, 6); p.vx -= d * 1.2; callUp(p, 1, 0); }
    });
  }

  // ================= S+U: Lift. You hang there; then you do not =================
  function lift(p, z, dmg) {
    const d = p.face, hs = new Set(), gy = floorAt(z, p.x + d * 60, p.y - 6); callUp(p, 1.2, -10);
    lift9(z, p.x, gy, 15, 52, 30, 17, { run: 1, d, while: v => v.t > 15 || p.state === 'cast' });
    show(z, p.x + d * 66, gy, 20, (ctx, sx, sy, t) => { const u = ease(c1(t / 12)); for (const s of [0.7, 1]) TH.oval(ctx, sx, sy - 1, 50 * u * s, 7 * u * s, s < 1 ? VIO : '#e6dcff', 1, { sk: 5, a: t * 0.1 }); if (t > 10 && t < 17) { const k = 1 - (t - 10) / 7; for (let i = 0; i < 12; i++) { const X = (h2(i, 4) - 0.5) * 92, h = 20 + 46 * h2(i, 9); rect(ctx, i % 3 ? '#cfc2f2' : '#ffffff', sx + X, sy - h * (1 - k) - h * 0.7, 1 + (i % 2), h * 0.7 * k); } bend(ctx, sx, sy - 34, 100, 72, 4, (a, b) => [0, -12 * (1 - a * a) * k]); } }, { while: () => p.state === 'cast' });
    drive(p, z, 32, t => {
      p.vx *= 0.6; if (!p.onGround && t < 18) p.vy = min(p.vy, 0.3); p.pose = ['audup', t < 10 ? 0 : t < 24 ? 1 : 0]; if (t === 1) sfx('charge');
      if (t >= 12 && t <= 14) { if (t === 12) { sfx('zap'); sfx('dash'); fx.shake(4, 6); } N.hit(p.x + (d > 0 ? 8 : -110), p.y - 62, 102, p.onGround ? 66 : 134, dmg * 0.4, { kx: 0, ky: -3.4, stun: 42, heavy: true, hitSet: hs, srcX: p.x }); }
    });
  }
  // the throw: up, a long still moment, and down as if somebody had remembered that you weigh something
  const LIFT1 = { look: 'audLift', len: 46, rel: 1, path: [[5, 0, 12], [15, 2, 66], [38, 2, 70], [46, 4, 0]], tick: [12], go: [0.6, 4.4], slam: 3, dmg: 20, pose: t => ['audup', t < 38 ? 1 : 2] };
  const LIFT2 = Object.assign({}, LIFT1, { len: 50, path: [[4, 0, 12], [11, 2, 62], [22, 2, 66], [28, 4, 0], [36, 4, 58], [44, 4, 62], [50, 6, 0]], tick: [9, 28], dmg: 34, pose: t => ['audup', (t >= 21 && t < 29) || t > 43 ? 2 : 1] });
  const fallAt = q => (q.h.d === LIFT2 ? (q.t >= 22 && q.t < 30 ? 1 : q.t >= 44 ? 1 : 0) : q.t >= 38 ? 1 : 0);
  const LIFTED = {
    body(q) { const down = fallAt(q); return { rot: down ? -1.3 : -1.05 * ease(c1(q.t / 12)) + sin(q.t * 0.17) * 0.27 }; },
    back(ctx, q) {   // everything loose under him hangs with him
      const down = fallAt(q), h = q.FY - q.Y, u = ease(c1(q.t / 12)); TH.oval(ctx, q.X, q.FY - 1, 34 * u, 6 * u, '#7a5ad0', 1, { sk: 7, a: q.t * 0.05 }); ctx.globalAlpha = 0.45; rect(ctx, '#07040e', q.X - 13, q.FY - 1, 26, 3); ctx.globalAlpha = 1;
      for (let i = 0; i < 13; i++) { const v = h2(i, 44), y = down ? min(-3, -v * (h + 34) + (q.t % 8) * 14) : -v * (h + 34) * u + sin(q.t * 0.09 + i * 2) * 2, x = (h2(i, 45) - 0.5) * 78; blit(ctx, i % 6 === 5 ? slab(i % 4, i + q.t * 0.02, 0.5) : stone(i % 3, i + q.t * 0.03, [0.5, 0.8, 1.1][i % 3]), q.X + x, q.FY + y - 3, 1); }
    },
    front(ctx, q) {
      const down = fallAt(q), h = q.FY - q.Y, t = q.t, u = ease(c1(t / 12));
      if (!down) { bend(ctx, q.X, q.Y + 6, 76, 52, 4, (a, b) => { const r = a * a + b * b; return r > 1 ? null : [0, -9 * (1 - r) * u]; }); for (let c = 0; c < 3; c++) { const w = 26 - c * 6, y = q.Y + 4 + c * 7 + (t >> 1) % 7; ctx.fillStyle = [PALE[2], PALE[1], VIO][c]; for (let i = -w; i <= w; i++) { if ((i + 40 + t) % 11 === c) continue; ctx.fillRect(q.X + i, R(y - 6 * (1 - (i / w) * (i / w)) * -1), 1, c ? 1 : 2); } } if (h > 30 && t % 4 < 3) for (let i = 0; i < 5; i++) rect(ctx, '#cfc2f2', q.X - 24 + i * 12, q.Y + 26 + (i * 5 + t * 2) % 22, 1, 5); }
      else { for (let i = 0; i < 9; i++) rect(ctx, i % 3 ? '#cfc2f2' : '#ffffff', q.X - 20 + i * 5, q.Y - 78 - h2(i, t) * 14, 1 + (i % 2), 46); bend(ctx, q.X, q.Y - 26, 70, 66, 4, (a, b) => (a * a + b * b > 1 ? null : [0, 14 * (1 - a * a)])); }
    },
    catch(q) { sfx('zap'); sfx('charge'); lift9(V.zone, q.h.qx, q.h.fy, 8, 40, 22, 20, {}); }, tick(q, i) { if (i === 1) slammed(q, 0.8); },
    out(q) { slammed(q, 1.15); }
  };
  const slammed = (q, k) => { const z = V.zone, x = q.h.qx, gy = q.h.fy; sfx('explode'); sfx('heavy'); fx.shake(11 * k, 13); G.hitstop = max(G.hitstop, 6); burst(z, x, gy - 6, { r: 34 * k, n: 16, cols: DUST, life: 20, flat: 0.42, up: 12 }); show(z, x, gy, 44, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 30) / 14); TH.cracks(ctx, sx, sy, 58 * k, c1(t / 5), '#0c0816', '#8a7cb8'); if (t < 12) for (const s of [-1, 1]) dust9(ctx, sx + s * (16 + t * 5) * k, sy - 4, 15 * k, t / 14, DUST, { n: 6, rise: 14, seed: s + 3 }); }); breaks(z, x, gy - 12, gy, 0.9 * k, 9, 0); };

  // ================= I: Rubble. The floor comes up, goes round her once, and flies =================
  const HOLX = [28, -30, 56, -60], GO9 = [18, 24, 30, 36];
  function rubble(p, z, dmg) {
    const d = p.face, aw = awake(p), gy = floorAt(z, p.x, p.y - 6), y = Y(p), X = HOLX.map(q => inX(z, p.x + q * d, 26)), left = [0, 1, 2, 3], ends = []; let last = null;
    X.forEach((x, i) => show(z, x, gy, 176, (ctx, sx, sy, t) => { const at = 2 + i * 2, u = c1((t - at) / 4) * (1 - c1((t - 158) / 18)); if (u > 0) flat(ctx, hole(i), sx, sy + 2, i % 2 ? -1 : 1, 1, u, u); if (t >= at && t < at + 9) dust9(ctx, sx, sy - 3, 20, (t - at) / 9, DUST, { n: 7, rise: 14, seed: i }); }));
    const pos = (i, t) => { const at = 2 + i * 2, u = ease(c1((t - at) / 11)), go = GO9[i], a = -0.75 - (go - t) * 0.31, ox = p.x + cos(a) * 52 * d, oy = p.y - 44 + sin(a) * 17; return [lerp(X[i], ox, u), lerp(gy - 4, oy, u) - 20 * sin(u * PI), u < 0.6 ? 1 : sin(a), t * 0.13 * (i % 2 ? 1 : -1) + i, u]; };
    const v = show(z, p.x, p.y, 50, (ctx, sx, sy, t) => { for (const i of left) { const q = pos(i, t); if (t >= 2 + i * 2 && t < 6 + i * 2) TH.cracks(ctx, X[i] - p.x + sx, gy - p.y + sy, 26, 1, '#0c0816', '#a99cd4'); void q; } }, { on: p, tick(q, g, zz) {
      if (p.state === 'hurt' || p.dead) { left.splice(0).forEach(i => { const c = pos(i, q.t); breaks(zz, c[0], c[1], gy, 0.7, i + 3, 0); }); q.gone = true; y.rub = null; return; }
      GO9.forEach((go, i) => { if (q.t !== go) return; left.splice(left.indexOf(i), 1); const c = pos(i, go), e = (TH.foe(p) || {}).p, tx = e ? e.x + e.vx * 3 : c[0] + d * 100, ty = e ? e.y - 22 : gy - 22, a = Math.atan2(ty - c[1], tx - c[0]), last4 = i === 3; sfx('shoot'); sfx('dash'); fx.shake(3, 4); fly9(p, zz, i, c[0], c[1], a, dmg / 4, last4 && !aw, gy, r => { ends.push(r); if (aw && last4) gather(p, zz, ends, dmg * 0.62, i); }); });
      if (q.t > 38) { q.gone = true; y.rub = null; } } });
    y.rub = { v, pos, left }; void last; sfx('heavy'); fx.shake(6, 14);
    drive(p, z, 34, t => { p.vx *= 0.7; if (!p.onGround && t < 30) p.vy = min(p.vy, 0.3); p.pose = ['audrip', t < 4 ? 0 : t < 17 ? 1 : (t % 6) < 3 ? 2 : 1]; if (t < 9 && t % 2 === 0) { sfx('shard'); fx.dust(X[t / 2] || X[0], gy, 6); } });
  }
  function fly9(p, z, i, x, y, a, dmg, big, gy, done) {
    const sp = 11.5, dd = cos(a) >= 0 ? 1 : -1; bare(N.shot)(p, z, STY, { x, y, vx: cos(a) * sp, vy: sin(a) * sp, g: 0, life: 62, w: 34, h: 28, dmg, kx: big ? 5.4 : 1.6, ky: big ? -4.2 : -1.8, stun: big ? 34 : 28, heavy: true, ghost: true,
      paint(ctx, X, Yy, q) { const r = q.t * 0.42 * dd + i; for (let j = 0; j < 5; j++) { const o = (j - 2) * 6; TH.line(ctx, X - cos(a) * 16 - sin(a) * o, Yy - sin(a) * 16 + cos(a) * o, X - cos(a) * (44 + j % 2 * 14) - sin(a) * o, Yy - sin(a) * (44 + j % 2 * 14) + cos(a) * o, j === 2 ? 2 : 1, j % 2 ? '#cfc2f2' : '#ffffff'); } blit(ctx, slab(i, r - 0.7, 1), X - cos(a) * 13, Yy - sin(a) * 13, 1, 0.35); blit(ctx, slab(i, r, 1), X, Yy, 1); },
      tick(q, g, zz) { if (q.y > gy - 6 || q.x < 14 || q.x > zz.pw - 14) q.end(g, zz, true); }, onEnd(g, zz) { const X = inX(zz, this.x), Yy = min(gy - 8, this.y); sfx('shard'); sfx('heavy'); fx.shake(big ? 7 : 4, 6); breaks(zz, X, Yy, gy, big ? 1 : 0.8, i * 3 + 2, dd * -0.4); done([X, Yy]); } });
  }
  // open eyes: what is broken gathers over you, one stone out of all of them, and comes down
  function gather(p, z, from, dmg) {
    const e = (TH.foe(p) || {}).p; if (!e || !from.length) return; let x = inX(z, e.x, 34); const gy = floorAt(z, x, e.y - 30), top = gy - 112, UP = 12, DOWN = UP + 10;
    const clump = [[0, 0, 0, 1], [-17, -9, 1, 0.75], [17, -7, 2, 0.75], [-12, 12, 3, 0.75], [14, 12, 0, 0.75], [0, -17, 3, 0.75], [1, 17, 1, 0.5]];
    show(z, x, gy, DOWN + 1, (ctx, sx, sy, t) => {
      const u = ease(c1((t - 1) / UP)), f = c1((t - DOWN + 6) / 6), yy = sy + lerp(top - gy, -20, f * f); ctx.globalAlpha = 0.35 + 0.4 * u; TH.oval(ctx, sx, sy, lerp(8, 34, u), lerp(2, 7, u), '#07040e', 4); ctx.globalAlpha = 1; TH.oval(ctx, sx, sy, lerp(50, 34, u), lerp(10, 7, u), t % 4 < 2 ? '#e6dcff' : VIO, 1, { sk: 6 });
      clump.forEach((c, i) => { const o = from[i % from.length], X = lerp(o[0] - x + (h2(i, 3) - 0.5) * 40, c[0], u), Yq = lerp(o[1] - gy, 0, u), Q9 = u < 1 ? sy + lerp(o[1] - gy + 20, top - gy + c[1], u) : yy + c[1]; void Yq; blit(ctx, slab(c[2], i * 1.3 + (1 - u) * 5, c[3]), sx + X, Q9, 1); });
      if (f > 0) for (let i = 0; i < 9; i++) rect(ctx, i % 2 ? '#ffffff' : '#cfc2f2', sx - 28 + i * 7, yy - 74 - h2(i, t) * 20, 1 + (i % 3 === 0 ? 1 : 0), 48); else if (u >= 1) for (let i = 0; i < 3; i++) TH.oval(ctx, sx, yy, 40 + i * 5, 34 + i * 4, [PALE[2], PALE[1], VIO][i], 1, { sk: 7, a: t * 0.1 });
    }, { hz: { x, half: 32, at: DOWN }, tick(v, g, zz) { if (v.t < DOWN - 5) { x += SW.clamp(inX(zz, e.x, 34) - x, -7, 7); v.x = v.hz.x = x; } if (v.t === 2) sfx('charge'); if (v.t !== DOWN) return; sfx('explode'); sfx('heavy'); fx.shake(12, 14); G.hitstop = max(G.hitstop, 4); N.hit(x - 34, gy - 62, 68, 64, dmg, { kx: 0.6, ky: -5.2, stun: 38, heavy: true, launch: true, srcX: p.x }); burst(zz, x, gy - 14, { r: 38, n: 18, cols: DUST, life: 20, flat: 0.55, up: 10 }); breaks(zz, x - 8, gy - 16, gy, 1.2, 21, -0.6); breaks(zz, x + 10, gy - 18, gy, 1.1, 34, 0.8); show(zz, x, gy, 40, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 28) / 12); TH.cracks(ctx, sx, sy, 56, c1(t / 5), '#0c0816', '#8a7cb8'); }); } });
  }

  // ================= S+I: Wrong Way. The piece of the world you stand in is turned round like a card =================
  const CW = 96, CH = 128;
  // c: 1 the right way, 0 seen from its edge, -1 the wrong way. (x, y) the middle of its lower edge
  const card = (ctx, x, y, c, near, t) => {
    const m = ctx.getTransform(), k = m.a || 1, W = R(CW * k), H = R(CH * k), x0 = R((x - CW / 2) * k + m.e), y0 = R((y - CH + 4) * k + m.f), cw = min(480, W), ch = min(270, H), wv = ctx.canvas.width, hv = ctx.canvas.height; LX.clearRect(0, 0, cw, ch); LX.drawImage(ctx.canvas, x0, y0, cw, ch, 0, 0, cw, ch);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.rect(0, 0, wv, hv); ctx.clip(); ctx.fillStyle = '#0b0616'; ctx.fillRect(x0, y0, W, H); ctx.fillStyle = '#2a1a50'; for (let i = 0; i < 22; i++) ctx.fillRect(x0 + floor(h2(i, 2) * W), y0 + floor(h2(i, 5) * H), 1 + (i % 2), 1);   // behind it: the dark
    const q = abs(c), n = max(1, R(W * q)), mx = x0 + W / 2, sn = Math.sqrt(max(0, 1 - c * c)) * near, B = 2; for (let i = 0; i < n; i += B) { const u = (i + B / 2) / n, s = u * 2 - 1, su = c >= 0 ? u : 1 - u, h = R(H * (1 + 0.13 * s * sn)), sx = SW.clamp(floor(su * W / B) * B, 0, W - B); ctx.drawImage(LENS, sx, 0, B, ch, R(mx - n / 2 + i), R(y0 + (H - h) / 2), min(B, n - i), h); }
    const e = R(n / 2), hl = R(H * (1 - 0.13 * sn)), hr = R(H * (1 + 0.13 * sn)); ctx.fillStyle = c < 0 ? VIO : '#ffffff'; ctx.fillRect(R(mx - e) - 1, R(y0 + (H - hl) / 2), 2, hl); ctx.fillRect(R(mx + e) - 1, R(y0 + (H - hr) / 2), 2, hr); if (q < 0.25) { ctx.fillStyle = '#ffffff'; ctx.fillRect(R(mx) - 2, y0 - 6, 4, H + 12); ctx.fillStyle = PALE[1]; ctx.fillRect(R(mx) - 5, y0 + 10, 2, H - 20); ctx.fillRect(R(mx) + 3, y0 + 10, 2, H - 20); }
    if (c < 0) { ctx.globalAlpha = 0.16; ctx.fillStyle = '#8a4aff'; ctx.fillRect(R(mx - e), y0, e * 2, H); ctx.globalAlpha = 1; } ctx.restore(); void t;
  };
  // his own picture, the wrong way round, over him for as long as it lasts
  const double = (z, p, e, n) => { const f = TH.fOf(e), y = Y(p); if (y.dbl && !y.dbl.gone) { y.dbl.life = max(y.dbl.life, n); return; } y.dbl = show(z, e.x, e.y, n, (ctx, sx, sy, t) => { const s = TH.snap(e); if (!s) return; const g = t >> 2, off = 5 + sin(t * 0.13) * 3, a = f.thSwap < 24 ? f.thSwap / 24 : 1; TH.stamp(ctx, s, sx + e.face * off, sy - 1, ['#2a0f5c', '#6a35d8', '#b98cff', '#f0e4ff'], { a: 0.62 * a, d: -e.face }); if (g % 6 === 0) TH.stamp(ctx, s, sx - e.face * 9, sy, '#d0b0ff', { a: 0.4 * a, d: -e.face }); for (let i = 0; i < 5; i++) { const q = h2(i, g) * 40; rect(ctx, i % 2 ? '#ffffff' : '#b98cff', sx - 14 + h2(i, g + 4) * 24, sy - q, 6, 1); } }, { on: e, while: () => f.thSwap > 0 && !e.dead && f.p === e }); };
  function turnCard(p, z, x, gy, dmg, o) {
    const A = o.at, B = A + 10, C = B + 11, D2 = C + 9, hs = [new Set(), new Set()];
    return show(z, x, gy, D2 + 4, (ctx, sx, sy, t) => {
      if (t < A) { const u = out(c1(t / (A - 2))), h = CH * u; for (const s of [-1, 1]) { const X = sx + s * CW / 2; rect(ctx, '#1a0f34', X - 2, sy + 4 - h, 4, h); rect(ctx, t % 3 ? PALE[1] : '#ffffff', X - 1, sy + 4 - h, 2, h); rect(ctx, '#ffffff', X - (s > 0 ? 10 : 0), sy + 2, 10, 2); rect(ctx, '#ffffff', X - (s > 0 ? 10 : 0), sy + 4 - h, 10, 2); } TH.line(ctx, sx - CW / 2, sy + 3, sx + CW / 2, sy + 3, 1, VIO, { gap: 5 }); if (t > A - 7) bend(ctx, sx, sy - CH / 2, CW, CH, 4, (a, b) => [sin(b * 9 + t) * 3 * (1 - a * a), 0]); return; }
      const c = t < B ? cos(PI * (t - A) / 10) : t < C ? -1 : t < D2 ? -cos(PI * (t - C) / 9) : 1; if (t >= D2) { const k = 1 - (t - D2) / 4; for (const s of [-1, 1]) rect(ctx, '#ffffff', sx + s * CW / 2 - 1, sy + 4 - CH * k, 2, CH * k); return; } card(ctx, sx, sy, c, t < B ? 1 : -1, t);
      if (t < B + 2 || t > C) for (let i = 0; i < 6; i++) { const yy = sy - 10 - i * 20, w = 12 + 10 * h2(i, t); TH.line(ctx, sx - CW / 2 - 6 - w, yy, sx - CW / 2 - 6, yy - 3, 1, '#cfc2f2'); TH.line(ctx, sx + CW / 2 + 6, yy + 3, sx + CW / 2 + 6 + w, yy, 1, '#cfc2f2'); }
    }, { hz: { x, half: CW / 2, at: A + 5 }, while: v => v.t > A || o.free || p.state === 'cast', tick(v, g, zz) {
      if (v.t === 1) sfx('charge'); if (v.t === A) { sfx('dash'); sfx('swing'); } if (v.t !== A + 5 && v.t !== C + 5) return; const i = v.t === A + 5 ? 0 : 1, f = TH.foe(p), e = f && f.p, hit = N.hit(x - CW / 2, gy - CH, CW, CH + 2, dmg / 2, { kx: 0.001, ky: -2.2, stun: 30, heavy: true, hitSet: hs[i], srcX: p.x }); sfx(i ? 'explode' : 'zap'); fx.shake(i ? 8 : 5, 8);
      if (hit && e && !e.dead) { burst(zz, e.x, e.y - 24, { r: 24, n: 12, cols: PALE, chip: 'line', life: 14, seed: i + 4 }); G.hitstop = max(G.hitstop, 5); if (TH.swap(f, 120)) { sfx('mute'); double(zz, p, e, 160); } if (i && o.again) TH.later(zz, 16, (g2, z2) => { if (!e.dead && f.p === e && V.phase === 'fight') { const X = inX(z2, e.x, 30); turnCard(p, z2, X, floorAt(z2, X, e.y - 20), dmg * 0.42, { at: 9, free: 1 }); } }); }
    } });
  }
  function wrong(p, z, dmg) {
    const d = p.face, e = (TH.foe(p) || {}).p, x = inX(z, e && (e.x - p.x) * d > -30 ? e.x : p.x + d * 80, 30), gy = floorAt(z, x, (e ? min(e.y, p.y) : p.y) - 6); callUp(p, 0.75, -14);
    turnCard(p, z, x, gy, dmg, { at: 12, again: awake(p) });
    drive(p, z, 38, t => { p.vx *= 0.6; if (!p.onGround && t < 30) p.vy = min(p.vy, 0.3); p.pose = ['audkey', t < 10 ? 0 : t < 20 ? 1 : t < 32 ? 2 : 1]; if (t === 11 || t === 31) { const X = p.x + d * 20, Yy = p.y - 32; show(z, X, Yy, 10, (ctx, sx, sy, q) => { for (let i = 0; i < 3; i++) TH.arc(ctx, sx, sy, 9 + i * 4, -2 + q * 0.5, 0.6 + q * 0.5, i ? 1 : 2, [[PALE[2], PALE[1], VIO][i]], d); }); } });
  }

  // ================= W+O: Her Hand. For one second your body is hers =================
  const SIG = 52, REACH = 114;
  function hers(p, z, dmg) {
    const d = p.face, hs = new Set(), f = TH.foe(p), e = f && f.p, near = e && !e.dead && (e.x - p.x) * d > -4 && abs(e.x - p.x) < 190 ? e : null; callUp(p, 0.8, -16);
    show(z, near ? near.x : p.x + d * 78, near ? near.y : p.y, 24, (ctx, sx, sy, t) => { const u = c1(t / 13), o = min(4, floor(u * 5)); flat(ctx, eye(46, o, 0), sx, sy - 74, 1); for (let i = 0; i < 3; i++) { const r = lerp(46, 13 + i * 4, ease(u)); TH.oval(ctx, sx, sy - 34, r, r * 0.8, [PALE[2], PALE[1], VIO][i], 1, { sk: 7, a: t * (0.1 + i * 0.05) }); } if (t > 11 && t < 16) bend(ctx, sx, sy - 28, 60, 60, 4, (a, b) => { const r = Math.sqrt(a * a + b * b); return r > 1 ? null : [a * 9 * (1 - r), b * 9 * (1 - r)]; }); }, { on: near, while: () => p.state === 'cast' });
    show(z, p.x, p.y, 16, (ctx, sx, sy, t) => { const x = sx + d * 6, y = sy - 38, r = 3 + t; TH.oval(ctx, x, y, r, r * 0.7, t % 2 ? '#ffffff' : VIO, 1, { sk: 5 }); rect(ctx, '#ffffff', x - 2, y - 1, 4, 2); }, { on: p, while: () => p.state === 'cast' });
    drive(p, z, 34, t => { p.vx *= 0.6; if (!p.onGround && t < 18) p.vy = min(p.vy, 0.3); p.pose = ['audhand', t < 13 ? 0 : t < 20 ? 1 : 2]; if (t === 1) sfx('charge'); if (t >= 13 && t <= 15) { if (t === 13) { sfx('zap'); fx.shake(3, 5); } N.hit(p.x + (d > 0 ? 6 : -REACH), p.y - 60, REACH - 6, p.onGround ? 64 : 132, dmg * 0.4, { kx: 0, ky: -1, stun: 42, heavy: true, hitSet: hs, srcX: p.x }); } });
  }
  const BEAT1 = [14, 24, 34], BEAT2 = [10, 16, 22, 28, 34, 41];
  const HAND1 = { look: 'audHand', len: 46, rel: 1, path: [[6, 0, 9], [40, 0, 10], [46, -2, 6]], tick: BEAT1, go: [-1.4, 4.6], slam: 1, dmg: SIG, pose: t => ['audhand', BEAT1.some(b => t >= b - 3 && t < b + 1) ? 2 : 1] }, HAND2 = Object.assign({}, HAND1, { len: 50, path: [[5, 0, 9], [45, 0, 12], [50, -2, 6]], tick: BEAT2, dmg: 82, pose: t => ['audhand', BEAT2.some(b => t >= b - 2 && t < b + 1) ? 2 : 1] });
  // what the held one looks like: [the sheet he is drawn from, its colours, its size]
  const bodyOf = f => { const k = G.state, q = G.player; let id = null; try { G.state = f.state; G.player = f.p; id = f.p.sheet(); } catch (e) { id = null; } finally { G.state = k; G.player = q; } const s = id && art.sheets[id], C = (s && s.cfg && s.cfg.c) || {}; return { id, arm: C.arm || C.top || '#6a6a86', fore: C.fore || C.arm || C.top || '#8a8aa6', hand: C.hand || C.skin || '#d8b090', sc: (s && s.cfg && s.cfg.sc) || 1, has: n => !!(s && s.anims && s.anims[n]) }; };
  // a blow that leaves the face and the fist in the middle free to be seen: strokes that fly outward round them
  const knock = (z, x, y, r, n, sd) => show(z, x, y, 13, (ctx, sx, sy, t) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + sd * 0.9 + 0.3, r0 = r * (0.8 + 0.25 * h2(i, sd + 2)) + t * 2.4, L = (14 - t) * (0.6 + h2(i, sd) * 1.1) * r / 18; TH.line(ctx, sx + cos(a) * r0, sy + sin(a) * r0 * 0.9, sx + cos(a) * (r0 + L), sy + sin(a) * (r0 + L) * 0.9, i % 3 ? 1 : 2, i % 2 ? '#ffffff' : PALE[1]); } });
  const HANDED = {
    body() { return { hide: true }; },
    front(ctx, q) {
      const h = q.h, e = h.v.p, B = bodyOf(h.v), beats = h.d.tick, w = h.d === HAND2 ? 6 : 9, t = q.t, d = e.face, S = B.sc; let k = 99; for (const b of beats) { const u = t - b; if (u >= -w + 2 && u < 3 + (w > 6 ? 2 : 1)) k = u; }   // k: frames until his fist is in his face
      const hit = k >= 0 && k < 99, jerk = hit ? (k < 1 ? -4 : -2) * d : ((t >> 1) & 1) * (k === 99 ? 1 : 0), X = q.X + jerk, Yy = q.Y + (hit ? -1 : 0); if (!B.id) return;
      TH.oval(ctx, q.X, q.FY - 1, 20, 4, '#7a5ad0', 1, { sk: 6, a: t * 0.1 }); const anim = hit ? 'hurt' : k < -2 && k > -90 ? 'a1' : k < 0 ? 'hurt' : t % 10 < 5 ? 'guard' : 'fall', a9 = B.has(anim) ? anim : 'idle';
      art.draw(ctx, B.id, a9, 0, X, Yy, d < 0);
      if (k > -90 && k < 99) {   // the arm, his own and not his own
        const sx = X + (hit ? -2 : 1) * d * S, sy = Yy - 25 * S, fx9 = X + d * (hit ? 1 : 0) * S, fy = Yy - 33 * S, u = hit ? 1 : c1((k + w - 2) / (w - 2)), v = u * u * u, ex = lerp(sx - d * 7, sx + d * 13, min(1, v * 1.4)) , ey = lerp(sy + 5, sy + 3, v), hx = lerp(sx + d * 6 - d * 14 * (1 - v), fx9 + d * 5, v), hy = lerp(sy + 9, fy, v);
        TH.line(ctx, sx, sy, ex, ey, 7, '#120a22'); TH.line(ctx, ex, ey, hx, hy, 7, '#120a22'); TH.line(ctx, sx, sy, ex, ey, 5, B.arm); TH.line(ctx, ex, ey, hx, hy, 5, B.fore); art.disc(ctx, '#120a22', R(hx), R(hy), 6); art.disc(ctx, B.hand, R(hx), R(hy), 5); rect(ctx, art.shade(B.hand, 1.3), hx - 2, hy - 4, 4, 1); for (let i = 0; i < 3; i++) rect(ctx, art.shade(B.hand, 0.62), hx - 3 + i * 3, hy + 1, 1, 3);
        TH.oval(ctx, hx, hy, 8, 8, VIO, 1, { sk: 4, a: t * 0.3 }); if (!hit && u > 0.3) for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.3; art.disc(ctx, '#cfc2f2', R(lerp(hx, ex + d * 9, i * 0.22)), R(lerp(hy, ey + 4, i * 0.22)), 4); ctx.globalAlpha = 1; }
      }
      const o = hit ? (k < 2 ? 0 : 2) : t < 5 ? 2 : 4; flat(ctx, eye(46, o, 0), q.X, q.Y - 76 * max(1, S * 0.96) + sin(t * 0.2) * 1.5, 1); if (o > 2) for (let i = 0; i < 5; i++) { const a = PI * (0.2 + i * 0.15); TH.line(ctx, q.X + cos(a) * 26, q.Y - 74 + sin(a) * 16, q.X + cos(a) * 34, q.Y - 74 + sin(a) * 23, 1, VIO, { gap: 3 }); }
    },
    catch() { sfx('zap'); sfx('charge'); }, tick(q) { const e = q.h.v.p, z = V.zone, d = e.face; sfx('heavy'); sfx('block'); fx.shake(7, 7); G.hitstop = max(G.hitstop, 4); knock(z, q.h.qx + d * 3, q.h.qy - 33, 18, 12, q.t % 7); },
    out(q) { const z = V.zone, x = q.h.qx, y = q.h.qy; sfx('explode'); show(z, x, y - 76, 14, (ctx, sx, sy, t) => flat(ctx, eye(46, max(0, 3 - (t >> 1)), 0), sx, sy, 1, t > 9 ? 0.5 : 1)); knock(z, x, y - 28, 28, 16, 3); }
  };

  // ================= the last of the four blows, and one shot met in the air =================
  const fin = (p, z, d) => { const f = p.face, gy = floorAt(z, p.x + f * 34, p.y - 6); sfx('heavy'); sfx('land'); fx.shake(7, 9); burst(z, p.x + f * 36, gy - 6, { r: 24, n: 12, cols: CHIP, life: 16, flat: 0.5, up: 8 }); N.hit(p.x + (f > 0 ? 4 : -62), p.y - 58, 58, 62, R(d * 0.7), { kx: f * 4.4, ky: -4, stun: 32, heavy: true, srcX: p.x }); };
  const WAIT = 240, trait = {
    tick: unbound((p, g, z) => {
      const y = Y(p), f = TH.foe(p), still = quiet(p); if (!still) { y.turn += awake(p) ? 0.036 : 0.022; y.spin++; } if (p.thSt && p.state !== 'cast') p.thSt = null;
      if (y.stop > 0 && --y.stop === 0) { y.gone = -1; fx.spark(p.x, p.y - 26, '#ffffff', 6, 1.6); } if (!f || y.stop > 0 || p.dead || p.state === 'ult') return;
      for (const s of f.shots) {
        if (!s || s.gone || s.calm || s.isHold || s.grab || typeof s.vx !== 'number' || !(s.dmg > 0) || !(s.w > 0) || !s.end || s.w > 90) continue; const dx = s.x - p.x, dy = s.y - (p.y - 24), r = 34 + s.w / 2; if (abs(dx) > r + 14 || abs(dy) > r + 6 || dx * s.vx > 0) continue;
        s.gone = true; y.stop = WAIT; const metal = y.nx = !y.nx; y.gone = metal ? 1 : 0; G.hitstop = max(G.hitstop, 4); sfx('block'); sfx(metal ? 'level' : 'shard'); fx.shake(4, 6); const x = s.x, yy = s.y, dd = x >= p.x ? 1 : -1;
        if (!metal) breaks(z, x, yy, floorAt(z, x, p.y - 6), 0.7, 13, dd * 0.6); else show(z, x, yy, 40, (ctx, sx, sy, t) => { const fl = sy + (p.y - yy), vy = -3.4 * t + 0.13 * t * t; for (let i = 0; i < 3; i++) { const q = t * 2.4 - i * 7; if (q > 0 && q < 46) { ctx.globalAlpha = 1 - q / 46; TH.oval(ctx, sx, sy, q, q, i ? PALE[1] : '#ffffff', i ? 1 : 2, { sk: 9 }); ctx.globalAlpha = 1; } } blit(ctx, spoon(t * 0.9), sx + dd * t * 0.8, min(fl - 2, sy + vy), 1); });
        burst(z, x, yy, { r: 20, n: 10, cols: PALE, chip: 'line', life: 12, seed: 3 }); break;
      }
    })
  };

  // ================= EVERY VOICE: the dark inside your own head =================
  const LEN = 206, FIN = 152, IN = 38, SHUT9 = 128;
  function voices(p, z, foes, dmg) { if (N.every(p, 82, 146, 8)) { foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); G.hitstop = 0; } void z; }
  // x, y, how wide, the tick its lid can be seen, the tick it opens, where it looks
  const EYES = [[240, 46, 108, 50, 64, 0], [78, 62, 74, 53, 68, 1], [406, 66, 82, 55, 71, -1], [44, 142, 58, 57, 75, 1], [438, 150, 64, 59, 77, -1], [148, 112, 46, 60, 80, 1], [334, 116, 44, 62, 82, -1], [104, 206, 60, 63, 85, 1], [378, 212, 66, 64, 87, -1], [168, 54, 28, 61, 90, 1], [318, 60, 28, 62, 91, -1], [186, 160, 28, 66, 94, 1], [296, 164, 28, 66, 95, -1], [28, 234, 44, 68, 97, 1], [452, 246, 44, 69, 99, -1], [240, 104, 34, 70, 101, 0], [172, 250, 44, 72, 104, 0], [312, 252, 44, 72, 105, 0], [18, 34, 28, 74, 107, 1], [464, 24, 28, 74, 108, -1]];
  // the voices: what, when, where it comes from, where it stops
  const SAY = ['I HEARD THAT', 'SO LOUD', 'LISTEN', 'NOT YOU', 'AFRAID', 'WHO IS THAT'], VOX = [[0, 78, -60, 92, 146, 148], [1, 86, 540, 120, 330, 142], [2, 93, 120, -20, 178, 124], [4, 99, 400, 290, 306, 206], [3, 104, 60, 290, 170, 210], [5, 109, 520, 40, 300, 112], [2, 113, -40, 190, 148, 180], [0, 116, 500, 230, 338, 180], [4, 119, 240, -20, 240, 108], [1, 121, 30, 20, 166, 96], [3, 123, 460, -10, 318, 92], [5, 125, 240, 300, 240, 262]];
  const film = AP => {
    const W = SW.W, H = SW.H, EX = 240, EY = 236;
    const lit = (ctx, x, y, r, k) => { for (const [q, c] of [[1, '#1c1436'], [0.78, '#2e2154'], [0.5, '#4a3682']]) for (let i = -R(r * 0.19 * q); i <= R(r * 0.19 * q); i++) { const w = R(r * q * Math.sqrt(max(0, 1 - (i / (r * 0.19 * q + 0.5)) ** 2))); ctx.globalAlpha = k; ctx.fillStyle = c; ctx.fillRect(R(x - w), R(y + i), w * 2, 1); } ctx.globalAlpha = 1; };
    function dark(ctx, s, p, T) {
      const d = p.face, q = TH.snap(T); ctx.fillStyle = '#05030c'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { const v = (h2(i, 4) - s * 0.0009 * (1 + i % 3)) % 1; rect(ctx, i % 4 ? '#1a1236' : '#33245e', h2(i, 3) * W, ((v + 1) % 1) * H, 1 + (i % 2), 1 + (i % 3 === 0 ? 1 : 0)); }
      const post = s >= FIN, fk = post ? 1 : c1((s - 134) / 14), sink = c1((s - FIN - 15) / 12);
      if (fk > 0 && sink < 1) {   // the huge pale face, behind him
        const o = s < FIN - 7 ? 0 : s < FIN ? 1 : s < FIN + 13 ? 2 : 0, y = 162 + (post ? sink * 40 : (1 - ease(fk)) * 26), sh = post && s < FIN + 10 ? (s * 7 % 5 - 2) * (FIN + 10 - s) / 6 : 0; ctx.globalAlpha = R(fk * 6) / 6 * (1 - R(sink * 5) / 5); blit(ctx, face(o), W / 2 + sh, y, 1); ctx.globalAlpha = 1;
      }
      EYES.forEach((e, i) => {
        const [x, y, w, t0, t1, lk] = e, big = post && s < FIN + 13; if (s < t0 || (s >= SHUT9 + 6 && !big)) return; if (big && abs(x - 240) < 130) return; const o = s < t1 ? 0 : s >= SHUT9 && !big ? max(0, 3 - (s - SHUT9)) : min(4, s - t1 + 1), blink = o === 4 && !big && h2(i, (s + i * 7) >> 5) < 0.3 && ((s + i * 7) & 31) < 3; ctx.globalAlpha = s < t0 + 6 ? (s - t0 + 1) / 6 : s >= SHUT9 + 3 && !big ? 0.5 : 1; flat(ctx, eye(w, blink ? 0 : o, abs(x - 240) < 50 ? 0 : lk), x + (big ? s % 3 - 1 : 0), y, 1); ctx.globalAlpha = 1;
        if (s >= t1 && s < t1 + 5) for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + 0.3, r = w * 0.62 + (s - t1) * 5; TH.line(ctx, x + cos(a) * r, y + sin(a) * r * 0.7, x + cos(a) * (r + 7), y + sin(a) * (r + 7) * 0.7, 1, PALE[1]); }
      });
      // him, small and alone, in the only light there is
      const hit = s >= 82 && s < 150 ? (s - 82) % 8 < 3 : false, tr = hit ? (s % 2 ? 3 : -3) : s > 108 && s < SHUT9 ? s % 2 : 0; lit(ctx, EX, EY, (post ? 60 : 40 + 8 * sin(s * 0.09)) * (s < 46 ? c1((s - IN) / 8) : 1), 1); if (s < FIN + 26) TH.stamp(ctx, q, EX + tr, EY, hit && s % 2 ? '#ffffff' : null, { d: -d }); if (s > 60 && s < SHUT9) TH.oval(ctx, EX, EY - 22, 34 + 4 * sin(s * 0.2), 30, '#4a3682', 1, { sk: 9, a: s * 0.02 });
      // many voices
      VOX.forEach((v, i) => { const [n, t0, x0, y0, x1, y1] = v, t = s - t0; if (t < 0) return; if (s >= SHUT9 + 2 && !post) return; if (post) { const g = s - FIN; if (g > 16) return; const a = Math.atan2(y1 - EY + 40, x1 - EX), r = g * 13; for (let k = 0; k < 7; k++) { const b = a + (h2(i, k) - 0.5) * 0.8, X = x1 + cos(b) * r * (0.6 + h2(k, i) * 0.8) + (k - 3) * 7, Y9 = y1 + sin(b) * r * (0.6 + h2(k, i) * 0.8); rect(ctx, k % 2 ? '#ffffff' : '#c9a4ff', X, Y9, 4 + k % 3 * 2, 2); rect(ctx, k % 3 ? '#cfc2f2' : '#8a3cff', X + 1, Y9 + 3, 2, 4); } return; }
        const u = out(c1(t / 7)), jx = (h2(i, s >> 1) - 0.5) * 3, x = lerp(x0, x1, u) + jx, y = lerp(y0, y1, u) + (h2(i + 9, s >> 1) - 0.5) * 2, big = t < 9 || i % 3 === 0 ? 2 : 1; SW.text(ctx, SAY[n], x + 1, y + 1, '#2a1060', { align: 'center', scale: big }); SW.text(ctx, SAY[n], x, y, t < 4 ? '#ffffff' : i % 2 ? '#b98cff' : '#e8deff', { align: 'center', scale: big }); });
      if (post && s < FIN + 13) { const g = s - FIN; for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + h2(i, 2) * 0.2, r0 = 150 + g * 12 + h2(i, 5) * 30; TH.line(ctx, W / 2 + cos(a) * r0, 128 + sin(a) * r0 * 0.66, W / 2 + cos(a) * (r0 + 60), 128 + sin(a) * (r0 + 60) * 0.66, i % 3 ? 1 : 3, i % 2 ? '#ffffff' : '#a066ff'); } }
      if (s >= FIN + 24 && s < FIN + 40) SW.text(ctx, '"Shh."', W / 2, 118, '#e8deff', { align: 'center', scale: 2 });
    }
    return {
      len: LEN, fin: FIN, bu: 96, own: FIN, cu0: 12, cu1: 34, c: ['#b98cff', '#6a35d8', '#1c1038', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [8, 2.4, 0.9, 'hero', 4, -34], [14, 3.2, 1, 'hero', 5, -38], [36, 3.6, 1, 'hero', 5, -38], [44, 1.6, 0.4, 'hero', 4, -30], [LEN - 24, 1.7, 0.4, 'hero', 4, -26], [LEN - 4, 1, 0, 'hero']]),
      card: AP.card({ from: 12, to: 36, c1: '#d8c4ff', c2: '#3a1a80', tag: 'THE THORN KING', glyph(ctx, x, y) { flat(ctx, eye(28, 4, 0), x, y, 1); } }),
      every(s, { p }) {
        const y = Y(p); if (s === 4) sfx('charge'); if (s === 14) sfx('block'); if (s === 22) { sfx('perfect'); sfx('zap'); } if (s === IN - 6) { sfx('explode'); fx.shake(8, 10); } y.film = s; if (s < 40) y.turn -= 0.02 * c1(s / 20);
        EYES.forEach((e, i) => { if (s === e[4]) { sfx(i % 3 ? 'land' : 'heavy'); fx.shake(i < 5 ? 5 : 3, 4); } }); VOX.forEach((v, i) => { if (s === v[1]) sfx(i % 2 ? 'zap' : 'shoot'); }); if (s === SHUT9) { sfx('block'); fx.shake(3, 4); } if (s === 138) sfx('charge'); if (s === FIN - 7) { sfx('perfect'); fx.shake(5, 6); } if (s === LEN - 16) sfx('level');
        if (s === LEN - 24) { const d = p.face, g = p.y; AP.fx({ x: p.x + d * 30, y: g, life: 34, draw(ctx, q, x, yy, t) { const u = t * 34, h = u < 9 ? 40 - u * u * 0.5 : max(0, sin((u - 9) / 9 * PI) * 9 * (u < 18 ? 1 : 0)); ctx.globalAlpha = t > 0.85 ? 0.5 : 1; blit(ctx, spoon(u < 18 ? u * 0.5 : 0), x, yy - 3 - h, 1); if (u > 8 && u < 20) for (let i = 0; i < 2; i++) { const r = (u - 8) * 2 + i * 6; ctx.globalAlpha = 1 - (u - 8) / 12; TH.oval(ctx, x, yy - 2, r, r * 0.4, '#ffffff', 1, { sk: 7 }); } } }); }
      },
      build() {}, finish({ p }) { AP.stop(12); fx.shake(22, 30); sfx('explode'); sfx('heavy'); sfx('shard'); sfx('perfect'); void p; },
      pose(s) { return s < 12 ? ['audhand', 0] : s < LEN - 20 ? ['audopen', 0] : ['audup', 0]; },
      look(s, { p, T }) {
        const L = {}; if (s >= 8 && s < IN) L.vig = 0.6 * c1((s - 8) / 10);
        L.draw = ctx => {
          if (s >= 14 && s < IN + 4) {   // the mark on her forehead opens, and the dark comes out of it
            const o = s < 18 ? 0 : min(4, floor((s - 18) / 2) + 1), w = s < 22 ? 28 : s < 27 ? 46 : 72, X = W / 2, Yy = H / 2; if (s < IN) { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + s * 0.03, r = w * 0.7 + (s * 3 + i * 9) % 30; TH.line(ctx, X + cos(a) * r, Yy + sin(a) * r * 0.7, X + cos(a) * (r + 9), Yy + sin(a) * (r + 9) * 0.7, 1, i % 2 ? '#ffffff' : '#b98cff'); } flat(ctx, eye(w, o, 0), X, Yy, 1); }
            if (s >= 29) { const r = 6 + 330 * inn((s - 29) / 10), rr = q => { const L9 = []; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; L9.push([X + cos(a) * q * (0.9 + 0.2 * h2(i, s >> 1)), Yy + sin(a) * q * 0.86 * (0.9 + 0.2 * h2(i, s >> 1))]); } return L9; }; poly(ctx, '#8a4aff', rr(r * 1.1 + 3)); poly(ctx, '#05030c', rr(r)); }
          }
          if (s >= IN + 2) {
            const gone = s - (FIN + 38); if (gone < 0) dark(ctx, s, p, T); else { const u = gone / (LEN - FIN - 42); ctx.fillStyle = '#05030c'; for (let j = 0; j < 17; j++) for (let i = 0; i < 30; i++) { const r = hyp(i - 14.5, (j - 8) * 1.3) / 19, k = u * 1.35 - r * 0.75 - h2(i, j) * 0.2; if (k < 0) ctx.fillRect(i * 16, j * 16, 16, 16); else if (k < 0.12) { ctx.fillStyle = '#6a35d8'; ctx.fillRect(i * 16 + 3, j * 16 + 3, 10, 10); ctx.fillStyle = '#05030c'; } } }
          }
        };
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2) { L.impact = 'tint'; L.tint = '#b98cff'; } return L;
      }
    };
  };

  // the game stamps a hero's emblem on every hit (js/skill-show.js, loaded later): hers is small, the air and the stones are what struck
  // she touches nothing: no emblem and no burst of colour is printed on the one she hits, only the stones that fall stay
  // what her strokes are made of: air pushed so hard that it shows. One bright crest in front, two thinner ones behind it, nothing between (js/strike-plus.js: s tail to head, d across, t age)
  const crestOf = (s, d, x, y, t) => { if (s < t * 1.15 - 0.1) return 0; const k = 1 - t * 0.55; if (d > 1 - 0.46 * k) return d > 0.8 ? 4 : 15; if (d > 0.02 && d < 0.02 + 0.3 * k && s > 0.12 + t * 0.6) return 3; if (d < -0.5 && d > -0.5 - 0.26 * k && s > 0.35 + t * 0.5) return 2; return 0; };
  addEventListener('load', () => { if (SW.strikePlus && SW.strikePlus.matter) SW.strikePlus.matter.audair = crestOf; if (SW.skillElement) SW.skillElement.skip.audra = 1; const _fd = fx.draw; fx.draw = function () { const L = fx.list; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q.id === 'audra' && (q.k === 'SHH' || q.k === 'SHE' || q.k === 'KPM')) L.splice(i, 1); } return _fd.apply(this, arguments); }; });

  // ================= who she is =================
  const now = () => { const L = (V.f || []).filter(f => f && f.p && f.hero === 'audra'); return L.length > 0 && awake((L.length > 1 && L.find(f => f.state === G.state) || L[0]).p); };
  const live = (a, b) => Object.assign(() => (now() ? b : a), { live: true });
  const RIG = { head: 'audra', sc: SCALE, limb: 3, bulk: 6, trailLen: 1, trailW: 1, c: { skin: '#f4e8f4', skinD: '#cdb6da', hair: '#a294d2', hairD: '#6c5da6', top: '#40355f', arm: '#40355f', fore: '#40355f', hand: '#ecdff8', pants: '#d6c8ea', pantsD: '#a99ac8', boots: '#1a1428', bootsD: '#120d1e', belt: '#8f54f4', chest: '#b07cff', trail: '#1c152e', acc: '#8f54f4', eye: '#3a1c72', white: '#ffffff', glow: '#8a2cff' } };
  TH.hero('audra', {
    hero: { name: 'Audra', alias: 'The Far Voice', title: 'The Third Counted', energy: 'Hush', color: '#9a6cff', colorHi: '#e6dcff', element: 'Mind', sig: 'Her Hand', combo: 'swift', route: 'nyra', pitch: 1.15, trait: 'farvoice', blurb: 'In her world nobody ever spoke aloud.\nShe heard you before you thought of it.' },
    style: { name: STY, def: { c: ['#8f8aa8', '#d8d2ec', '#5e5878'], shape: 'grain', g: -0.02, spd: 1.3, life: 24, drag: 0.93, sway: 0.2 } },
    moves: {
      u: { id: 'aud_push', name: 'Push', dmg: 16, desc: 'The air shoves you across the ring. It was not the wind.', cast: push },
      su: { id: 'aud_lift', name: 'Lift', dmg: 20, desc: 'You hang there. Then you do not.', cast: lift },
      i: { id: 'aud_rubble', name: 'Rubble', dmg: 36, desc: 'The floor comes up, goes round her once, and flies.', cast: rubble },
      si: { id: 'aud_wrong', name: 'Wrong Way', dmg: 42, desc: 'She turns the world round where you stand. For two seconds left is right.', cast: wrong },
      sig: { id: 'aud_hand', name: 'Her Hand', dmg: SIG, desc: 'For one second your body is hers, and it hits you.', cast: hers },
      ult: { id: 'every_voice', name: 'Every Voice', dmg: 5, desc: 'The dark inside your own head. Every eye in it opens, and all of them look at you.', fn: voices }
    },
    mode: ['quiet_form', 'Deep Quiet'], awaken: ['open_eyes', 'Open Eyes', 'Awakening: +40% damage and super armour for 15 s. She opens them. All that is loose rises, and every skill takes hold twice.'], trait, fin, draw, film,
    lines: [['Shh.', 'しーっ。', 'Shh.', '嘘。'], ['I knew you would do that.', 'そうすると思った。', 'Sabía que harías eso.', '我就知道你会这样。'], ['Nobody heard you.', '誰にも聞こえなかった。', 'Nadie te oyó.', '没有人听见你。']],
    rig: RIG, borrow: 'vega',
    look: {
      kinds: 'RGR-G', chain: 'thrust twin flat star', matter: 'audair', form: 'halo', swing: 'wave', pose: 'calm', weight: '13212', ultForm: 'vortex', bal: [1.26, 1.15],
      motifs: { aud_push: 'throw', aud_lift: 'summon', aud_rubble: 'ground', aud_wrong: 'vortex' },
      emblem: [[1, TH.po('-12,0 -6,-5.4 0,-7 6,-5.4 12,0 6,5 0,6.4 -6,5')], [4, TH.po('-9.6,0 -5,-3.9 0,-5 5,-3.9 9.6,0 5,3.6 0,4.6 -5,3.6')], [2, TH.di(4.6, 0, -0.2)], [1, TH.di(1.5, 0, -0.2, 4)], [3, TH.po('-6,-9 -4.6,-11 -4,-8.4')], [3, TH.po('0,-10 1,-13 2,-10')], [3, TH.po('6,-9 7.4,-11 5,-8.2')]],   // the mark
      own: { 2: ['gem', '#8f54f4'], 4: ['glow', '#f2ecff'] }, debris: [['chunk', 'stone', '#8f8aa8'], ['chunk2', 'stone', '#6a6486'], ['shard', 'stone', '#aaa4c4']],
      stage: { em: 'eye', sk: 'mirrors', dr: 'mote', top: '#0a0716', hor: '#3a2870', open: 'tear' }, blow: { a: 'slits', b: 'rings', z: 1 },
      throws: { 1: live(LIFT1, LIFT2), 4: live(HAND1, HAND2) }, grabs: { audLift: free(LIFTED), audHand: free(HANDED) }, words: SAY.concat(['"Shh."'])
    },
    tr: {
      'The Far Voice': ['La Voz Lejana', '远方之声'], 'The Third Counted': ['La Tercera Contada', '第三位被点数者'], 'Hush': ['Silencio', '静默'], 'Mind': ['Mente', '心灵'],
      'In her world nobody ever spoke aloud.': ['En su mundo nadie habló jamás en voz alta.', '在她的世界，从没有人开口说话。'], 'She heard you before you thought of it.': ['Te oyó antes de que lo pensaras.', '你还没想到，她就听见了。'],
      'Push': ['Empuje', '推'], 'The air shoves you across the ring. It was not the wind.': ['El aire te lanza al otro lado del ring. No era el viento.', '空气把你推过整个擂台。那不是风。'],
      'Lift': ['Ascenso', '升腾'], 'You hang there. Then you do not.': ['Te quedas colgado. Luego ya no.', '你悬在那里。然后就不了。'], 'Rubble': ['Escombros', '碎石'], 'The floor comes up, goes round her once, and flies.': ['El suelo se levanta, le da una vuelta y sale volando.', '地面掀起，绕她一圈，然后飞出去。'],
      'Wrong Way': ['Al Revés', '反方向'], 'She turns the world round where you stand. For two seconds left is right.': ['Da la vuelta al mundo donde estás. Durante dos segundos la izquierda es la derecha.', '她把你脚下的世界翻了个面。两秒之内，左就是右。'],
      'Her Hand': ['Su Mano', '她的手'], 'For one second your body is hers, and it hits you.': ['Durante un segundo tu cuerpo es suyo, y te golpea.', '有一秒钟，你的身体归她所有，而它在打你。'],
      'Every Voice': ['Todas las Voces', '所有的声音'], 'The dark inside your own head. Every eye in it opens, and all of them look at you.': ['La oscuridad dentro de tu propia cabeza. Se abren todos sus ojos, y todos te miran.', '你自己脑中的黑暗。里面的眼睛全部睁开，全都看着你。'],
      'Deep Quiet': ['Quietud Profunda', '深寂'], 'Open Eyes': ['Ojos Abiertos', '睁眼'], 'Awakening: +40% damage and super armour for 15 s. She opens them. All that is loose rises, and every skill takes hold twice.': ['Despertar: +40% de daño y superarmadura durante 15 s. Los abre. Todo lo suelto se eleva, y cada habilidad te agarra dos veces.', '觉醒：15秒内伤害+40%并获得霸体。她睁开了眼睛。一切松动之物都会升起，每个技能都会抓住你两次。'],
      'I HEARD THAT': ['OÍ ESO', '我听见了'], 'SO LOUD': ['QUÉ RUIDO', '好吵'], 'LISTEN': ['ESCUCHA', '听着'], 'NOT YOU': ['TÚ NO', '不是你'], 'AFRAID': ['MIEDO', '害怕'], 'WHO IS THAT': ['QUIÉN ES', '那是谁'], '"Shh."': ['"Shh."', '“嘘。”']
    },
    ultTr: ['La oscuridad dentro de tu propia cabeza. Se abren todos sus ojos, y todos te miran.', '你自己脑中的黑暗。里面的眼睛全部睁开，全都看着你。']
  });
  art.HEADS.audra = ['..hhhhhhh..', '.hhhhhhhhh.', '.hhHHssgsh.', 'hhHssgggss.', 'hhHssssssss', 'hHHssssssss', '.HHSeeessee', '.HHSssssss.', '..HSsssss..', '....SSsss..'];   // shut eyes, and the mark
  art.HEADS.audra_aw = ['..hhhhhhh..', '.hhhhhhhhh.', '.hhHHsgwgh.', 'hhHssgwgss.', 'hhHssssssss', 'hHHsgwgsgwg', '.HHSgwgsgwg', '.HHSssssss.', '..HSsssss..', '....SSsss..'];
  TH.sheet(() => art.bake('audra_aw', Object.assign({}, RIG, { head: 'audra_aw', outline: '#5a22c0', c: Object.assign({}, RIG.c, { hair: '#c4b4f0', hairD: '#8a72d0', glow: '#9a3cff', chest: '#ffffff', skin: '#f8eefa' }) }), 'hero'));

  // the pictures a round will need, in the order it is likely to need them
  { const add = f => READY.push(f); for (let a = 0; a < 16; a += 2) { for (let i = 0; i < 3; i++) add(() => stone(i, a / 16 * PI * 2, KO.s)); add(() => sword(a / 16 * PI * 2, KO.w)); add(() => spoon(a / 16 * PI * 2, KO.f)); } for (let i = 0; i < 12; i++) for (let w = 0; w < 3; w++) add(() => braids(i, w, false)); for (let i = 0; i < 4; i++) { add(() => hole(i)); for (let a = 0; a < 16; a++) add(() => slab(i, a / 16 * PI * 2, 1)); } for (let o = 0; o < 5; o++) add(() => eye(46, o, 0));
    for (let i = 0; i < 12; i++) add(() => braids(i, 0, true)); for (let o = 0; o < 3; o++) add(() => face(o)); EYES.forEach(e => { for (let o = 0; o < 5; o++) add(() => eye(e[2], o, abs(e[0] - 240) < 50 ? 0 : e[5])); }); }
})();
