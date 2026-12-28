'use strict';
// Shattered Worlds — Yon, the Porter (The Thorn King). Very tall, almost silent, kind. On his back an enormous old travelling
// trunk, and in it everything that is left of the town of Rive. What is in it weighs nothing to anyone but him, and whatever
// comes out of it is far too big for it.
//   passive  a blow from behind lands on the trunk and does half
//                                                                             UNPACKED (15 s): it is never shut again, and
//                                                                             every skill takes out a second thing
//   U    Parcel: an anvil, a ship's wheel, a stone lion, a grandfather   (R)  the next parcel right behind it
//        clock, one after another, always in this order
//   S+U  Lid: he holds the trunk open in front of him. What comes in is  (C)  and one parcel flies out at once
//        caught, and the next parcel brings it back out, bigger
//   I    Piano: a shadow on the floor, then the piano                    (P)  then the wardrobe
//   S+I  Trunk Swing: by its strap, twice round him, and down             -   open: all that is loose in it flies out
//   W+O  Put Away: packs you in, sits on the lid until it shuts,         (G)  and the anvil after you
//        shakes it, and tips you out behind him
//   S+O  Heavy Load: two more cases on top, and nothing pushes him   W+I  Everything He Carries: the street of Rive, unfolded
// One trunk for everything: Y(p).hold says where it is beside him this very frame; without it, it hangs on his back. Every thing
// is carved once per angle and size with js/sculpt.js; what breaks is that same picture cut along straight breaks.
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor;
  // the game hides whatever belongs to a skill that has become a throw (js/clash.js); what the throw itself brings along, and what he does by nature, belongs to no skill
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
  const WARM = ['#ffb52e', '#ffe58a', '#fff6d0'], DUST = ['#2a2018', '#6a5844', '#b09a78'], CHIP = ['#3a1710', '#c8683c', '#ffd890'], STONE = ['#4a463c', '#b8b3a4', '#ffffff'], IRONC = ['#20283a', '#aebdd4', '#ffffff'];

  // ================= the things he owns =================
  const LEA = TH.mat('bone', '#a8602f', { amp: 0.45 }), BAND = TH.mat('plain', '#54301e'), BRASS = TH.mat('metal', '#dba83e', { len: 3, amp: 0.5 }), IRON = TH.mat('metal', '#6a7486', { len: 3, amp: 0.8 }), LACQ = TH.mat('skin', '#343748', { amp: 0.7 }), ANVIL = TH.mat('metal', '#566079', { len: 3, amp: 0.9 }), OAK = TH.mat('wood', '#96592c', { len: 4 }), RED = TH.mat('wood', '#8c3f26', { len: 4, amp: 0.8 }), MARB = TH.mat('bone', '#c9c5b8', { amp: 0.6 }), GOLD = TH.mat('metal', '#e8b84a', { len: 2, amp: 0.5 });
  const EDGE = { edge: '#0b0709' };
  // ---- the trunk: (0, 0) its middle, the mouth to the right, the lid hinged at the top. a: turn in 16ths, o: how far it is open (0-4), k: size, x: things stick out of it
  const LID = [0, 0.35, 0.85, 1.5, 2.05];
  const trunk = (a, o, k, x) => { a = ((R(a) % 16) + 16) % 16; o = o || 0; k = k || 1; const D = R((o ? 156 : 92) * k); return sc(['yontr', a, o, k, x ? 1 : 0].join(), D, D, D / 2, D / 2, S => {
    S.rotate(a / 16 * PI * 2); S.scale(k);
    S.group(BAND, { sm: 0, sd: 2 }, () => { S.cap(-13, -28, 1.7, 5, -28, 1.7); S.cap(-13, -28, 1.7, -13, -22, 1.7); S.cap(5, -28, 1.7, 5, -22, 1.7); });
    if (x && o) stuff(S);
    S.group(LEA, { sm: 0, z: 4, sd: 5 }, () => S.slab([[-19, -24], [13, -24], [13, 24], [-19, 24], [-21, 21], [-21, -21]], 3.4, 7));
    sticker(S, -14, -6, 0); sticker(S, 0, -5, 1); sticker(S, -11, 6, 2); sticker(S, 3, 6, 3); sticker(S, -8, -20, 4); sticker(S, 1, 20, 5);
    for (const y of [-14, 13]) { S.group(BAND, { sm: 0, z: 9, sd: 8 }, () => S.slab([[-21, y - 2.6], [13, y - 2.6], [13, y + 2.6], [-21, y + 2.6]], 1.4, 2)); S.group(BRASS, { sm: 0, z: 12, sd: 9 }, () => S.slab([[-6, y - 4], [1, y - 4], [1, y + 4], [-6, y + 4]], 1.2, 2)); S.poly([[-4, y - 2], [-1, y - 2], [-1, y + 2], [-4, y + 2]], '#3a2014'); S.ln([[-5, y], [0, y]], '#ffe9a8', 1); }
    S.group(BRASS, { sm: 0, z: 12, sd: 11 }, () => { S.slab([[-22, -25], [-13, -25], [-13, -21], [-17, -17], [-22, -17]], 1.8, 3); S.slab([[-22, 25], [-13, 25], [-13, 21], [-17, 17], [-22, 17]], 1.8, 3); }); S.px(-19, -22, '#fff3c0'); S.px(-19, 21, '#8a5a1c');
    if (o) { S.poly([[5, -21], [14, -24], [14, 24], [5, 21]], '#5a1c12'); S.poly([[6, -19], [14, -22], [14, 22], [6, 19]], '#c8701c'); S.poly([[7, -17], [14, -20], [14, 20], [7, 17]], '#ffc23c'); S.poly([[9, -13], [14, -17], [14, 17], [9, 13]], '#fff0b0'); if (o > 2) S.poly([[11, -8], [14, -11], [14, 11], [11, 8]], '#ffffff'); }
    S.save(); S.translate(13, -23); S.rotate(-LID[o]); S.translate(-13, 23);   // the lid
    S.group(LEA, { sm: 0, z: 7, sd: 15 }, () => S.slab([[13, -24], [21, -24], [23, -21], [23, 21], [21, 24], [13, 24]], 3, 7)); for (const y of [-14, 13]) S.group(BAND, { sm: 0, z: 12, sd: 16 }, () => S.slab([[13, y - 2.6], [23.4, y - 2.6], [23.4, y + 2.6], [13, y + 2.6]], 1.4, 2));
    S.group(BRASS, { sm: 0, z: 15, sd: 17 }, () => { S.slab([[24, -25], [16, -25], [16, -21], [19, -17], [24, -17]], 1.8, 3); S.slab([[24, 25], [16, 25], [16, 21], [19, 17], [24, 17]], 1.8, 3); }); S.px(21, -22, '#fff3c0'); if (o) { S.ln([[13, -20], [13, 22]], '#ffcf5a', 1); S.ln([[14, -18], [14, 20]], '#a33a34', 1); } S.group(BRASS, { sm: 0, z: 16, sd: 18 }, () => S.slab([[12, -3], [18, -3], [18, 4], [12, 4]], 1.4, 3)); S.px(15, 0, '#2a1408'); S.px(15, 1, '#2a1408');
    S.restore();
    S.group(IRON, { sm: 0, z: 17, sd: 19 }, () => { S.cap(5, -21.5, 1.7, 13, -22.5, 2.6); }); S.px(13, -23, '#e8f0ff');
  }, EDGE); };
  function sticker(S, x, y, i) {   // from worlds that are gone
    S.save(); S.translate(x, y); S.rotate([0.2, -0.12, -0.25, 0.1, 0.05, -0.08][i]);
    const box = (w, h, c, d) => { S.poly([[-w, -h], [w, -h], [w, h], [-w, h]], d); S.poly([[-w + 1, -h + 1], [w - 1, -h + 1], [w - 1, h - 1], [-w + 1, h - 1]], c); }, dot = (r, c) => { const p = []; for (let j = 0; j < 12; j++) p.push([cos(j * PI / 6) * r, sin(j * PI / 6) * r]); S.poly(p, c); };
    if (i === 0) { dot(4.8, '#3f6a68'); dot(3.8, '#8fbdb0'); S.poly([[-3, 1], [0, -3], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1]], '#e8f0d8'); }
    if (i === 1) { box(5.5, 4, '#e2d0a0', '#8a6a48'); S.ln([[-4, 0], [4, 0]], '#b04a3c', 2); S.px(-3, -2, '#6a5a4a'); S.px(2, -2, '#6a5a4a'); }
    if (i === 2) { S.poly([[-5, 4], [5, 4], [0, -5]], '#7a5a20'); S.poly([[-3.4, 3], [3.4, 3], [0, -3]], '#e0b850'); }
    if (i === 3) { box(4, 4.6, '#7f92c4', '#3a4468'); dot(2.2, '#f0e8d0'); S.px(0, 0, '#3a4468'); }
    if (i === 4) { box(6, 2.6, '#c47a68', '#6a3230'); S.ln([[-4, 0], [3, 0]], '#f4e0c8', 1); }
    if (i === 5) { box(5, 2.6, '#9ab070', '#4a5a34'); S.ln([[-3, 0], [3, 0]], '#eef0d0', 1); }
    S.restore();
  }
  function stuff(S) {   // what looks out of it when it is never shut again: a horn, a rolled carpet, a chair, an umbrella
    S.group(OAK, { sm: 0.4, z: 0, sd: 31 }, () => { S.cap(6, 10, 2.4, 33, 20, 2); S.cap(6, 19, 2.4, 30, 29, 2); S.cap(24, 16.6, 1.6, 21.6, 26, 1.6); S.cap(31, 19, 1.6, 28.6, 28.4, 1.6); });
    const rug = TH.mat('cloth', '#8c2f3c', { len: 3 }); S.group(rug, { sm: 0, z: 1, sd: 32 }, () => S.cap(6, -9, 5.4, 33, -17, 5.4)); for (const u of [16, 23, 30]) S.ln([[u - 1.4, -17 + (30 - u) * 0.3], [u + 1.8, -7.4 + (30 - u) * 0.3 - 2]], '#ffcf5a', 1); S.group(rug, { sm: 0, z: 3, sd: 33 }, () => S.ell(35, -17.6, 2.4, 5, -0.3)); S.ln([[35, -20], [35, -15]], '#ffcf5a', 1);
    S.group(BRASS, { sm: 1, z: 6, sd: 35 }, () => { S.cap(6, 2, 2, 24, 1, 2.6); S.cap(24, 1, 2.6, 33, 0, 7.4); }); S.group(BRASS, { sm: 0, z: 9, sd: 36 }, () => S.ell(36, 0, 4.4, 10.6, 0)); { const q = []; for (let i = 0; i < 14; i++) q.push([36.8 + cos(i / 7 * PI) * 2.8, sin(i / 7 * PI) * 8.4]); S.poly(q, '#5a3410'); } S.ln([[36, -5], [36, 4]], '#2a1606', 1);
  }
  // ---- what he carries. Each turns in 16 pictures round its middle; k is its size
  const things = {
    anvil: [84, 1, S => {
      S.group(ANVIL, { sm: 0, z: 0, sd: 3 }, () => S.slab([[-19, 9], [15, 9], [20, 18], [-24, 18]], 2.6, 6)); S.group(ANVIL, { sm: 0, z: 2, sd: 5 }, () => S.slab([[-11, -4], [9, -4], [7, 4], [13, 12], [-17, 12], [-10, 4]], 3.4, 7));
      S.group(ANVIL, { sm: 1.4, z: 5, sd: 7 }, () => { S.cap(12, -12, 5.6, 32, -15.4, 1.3); S.slab([[-27, -18], [15, -18], [15, -7], [8, -2], [-15, -2], [-27, -9]], 2.6, 7); }); S.ln([[-26, -18], [14, -18]], '#eef4ff', 1); S.ln([[-25, -17], [13, -17]], '#aebdd4', 1); S.poly([[-21, -17], [-17, -17], [-17, -15], [-21, -15]], '#141824');
      for (const x of [-20, 10]) { S.px(x, 14, '#c8d4e6'); S.px(x + 1, 14, '#141824'); } S.shade([[-6, 0], [-2, 9]], -0.3, 1); S.ln([[-4, -11], [-1, -7], [2, -11]], '#2c3346', 1); S.ln([[-1, -7], [-1, -4]], '#2c3346', 1);
    }],
    wheel: [78, 8, S => {
      const n = 8; for (let i = 0; i < n; i++) { S.save(); S.rotate(i * PI / 4); S.group(RED, { sm: 0.6, z: 1, sd: 3 + i }, () => { S.cap(0, -5, 1.7, 0, -21, 2); S.cap(0, -25, 1.8, 0, -30, 2.7); S.ell(0, -33, 2.6, 2.6, 0); }); S.restore(); }
      S.group(RED, { sm: 0, z: 5, sd: 21, dark: 0.04 }, () => { let q = null; for (let i = 0; i <= 28; i++) { const a = i / 28 * PI * 2, x = cos(a) * 21, y = sin(a) * 21; if (q) S.cap(q[0], q[1], 4.2, x, y, 4.2); q = [x, y]; } }); { let q = null; for (let i = 0; i <= 28; i++) { const a = i / 28 * PI * 2, x = cos(a) * 21.4, y = sin(a) * 21.4; if (q) S.ln([q, [x, y]], sin(a) < -0.2 ? '#ffe39a' : '#c8902e', 1, { on: 1 }); q = [x, y]; } }
      for (let i = 0; i < n; i++) { const a = i * PI / 4 + PI / 8; S.px(cos(a) * 18.6, sin(a) * 18.6, '#3a1710'); S.px(cos(a) * 24, sin(a) * 24, '#ffe9a8'); } S.group(GOLD, { sm: 0, z: 9, sd: 41 }, () => S.ell(0, 0, 7, 7, 0)); S.group(RED, { sm: 0, z: 15, sd: 42 }, () => S.ell(0, 0, 3.4, 3.4, 0)); S.px(-1, -1, '#fff3c0');
    }],
    statue: [96, 1, S => {   // a stone lion on its plinth
      S.group(MARB, { sm: 0, z: 0, sd: 3 }, () => S.slab([[-22, 25], [22, 25], [24, 34], [-24, 34]], 2, 6)); S.group(MARB, { sm: 0, z: 3, sd: 4 }, () => S.slab([[-20, 21], [20, 21], [22, 26], [-22, 26]], 1.6, 4));
      S.group(MARB, { sm: 5, z: 4, sd: 6 }, () => { S.cap(-9, 12, 10, 2, -6, 9.6); S.ell(-9, 13, 11, 9, 0.2); S.cap(4, -4, 8, 8, 8, 6); }); S.group(MARB, { sm: 2, z: 9, sd: 7 }, () => { S.cap(9, 0, 4.6, 11, 17, 3.4); S.cap(11, 18, 3.4, 16, 19, 3); }); S.group(MARB, { sm: 2, z: 3, sd: 8, dark: -0.16 }, () => { S.cap(14, 1, 4, 17, 17, 3); S.cap(17, 18, 3, 21, 19, 2.6); }); S.group(MARB, { sm: 2, z: 11, sd: 9 }, () => { S.ell(-7, 15, 8, 6.6, -0.2); S.cap(-6, 19, 3, 3, 19.6, 2.8); }); S.group(MARB, { sm: 1, z: 1, sd: 10 }, () => { S.cap(-17, 17, 2.4, -22, 6, 2); S.cap(-22, 6, 2, -19, -3, 1.8); S.ell(-18, -6, 3.6, 4.4, 0.3); });
      const mane = TH.mat('fur', '#b8b3a4', { len: 5, amp: 1.2 }); S.group(mane, { sm: 4, z: 13, sd: 11, tuft: 3 }, () => { S.ell(4, -15, 14, 15, 0.2, { dir: 1.9 }); S.cap(2, -8, 10, 1, 3, 6, { dir: 1.6 }); }); S.group(MARB, { sm: 2.4, z: 23, sd: 12 }, () => { S.ell(9, -17, 8.2, 8.4, 0); S.cap(12, -13, 5.4, 18, -11.5, 4.4); S.ell(2, -27, 3, 3.4, 0); }); S.group(MARB, { sm: 1, z: 25, sd: 13, dark: -0.1 }, () => S.cap(11, -7.6, 3, 16.6, -6.4, 2.6));
      S.poly([[18, -15], [23, -14], [21, -11.6]], '#4a463c'); S.ln([[12, -9], [20, -8.4]], '#2c2822', 1); S.ln([[9, -20], [14, -19]], '#3a352c', 1); S.px(12, -18, '#24201a'); S.px(13, -18, '#24201a'); S.shade([[6, 10], [7, 17]], -0.3, 1); S.ln([[-14, 29], [12, 29]], '#8a8474', 1); S.shade([[-16, 6], [-8, 12], [-10, 20]], -0.35, 1); for (const x of [11, 14]) S.shade([[x, 18], [x, 21]], -0.4, 1);
    }],
    clock: [104, 1, S => {
      S.group(RED, { sm: 0, z: 0, sd: 3 }, () => S.slab([[-13, 24], [13, 24], [15, 40], [-15, 40]], 2.4, 7)); S.group(RED, { sm: 0, z: 1, sd: 4 }, () => S.slab([[-9.5, -14], [9.5, -14], [9.5, 25], [-9.5, 25]], 2, 6)); S.group(GOLD, { sm: 0, z: 5, sd: 5 }, () => { S.slab([[-14, 23], [14, 23], [14, 26], [-14, 26]], 1.2, 2.4); S.slab([[-14, -16], [14, -16], [14, -13], [-14, -13]], 1.2, 2.4); });
      S.poly([[-6, -9], [6, -9], [6, 20], [-6, 20]], '#1a0d0a'); S.poly([[-5, -8], [5, -8], [5, 19], [-5, 19]], '#4a2a18'); S.ln([[0, -8], [2, 11]], '#e8b84a', 1); S.group(GOLD, { sm: 0, z: 8, sd: 6 }, () => S.ell(2, 13, 4, 4, 0)); S.px(1, 12, '#fff3c0'); S.ln([[-4, -7], [-4, 6]], '#c89a78', 1); S.ln([[3, -7], [3, -2]], '#c89a78', 1);
      S.group(RED, { sm: 0, z: 3, sd: 7 }, () => S.slab([[-14, -38], [14, -38], [14, -15], [-14, -15]], 2.2, 6)); S.group(RED, { sm: 0, z: 5, sd: 8 }, () => S.slab([[-16, -37], [16, -37], [12, -41], [5, -42], [0, -48], [-5, -42], [-12, -41]], 1.8, 4)); S.group(GOLD, { sm: 0, z: 9, sd: 9 }, () => { S.ell(0, -48, 2.4, 2.8, 0); S.ell(-13, -42, 1.9, 1.9, 0); S.ell(13, -42, 1.9, 1.9, 0); S.ell(0, -27, 10.4, 10.4, 0); });
      const dot = (r, c) => { const p = []; for (let j = 0; j < 16; j++) p.push([cos(j * PI / 8) * r, -27 + sin(j * PI / 8) * r]); S.poly(p, c); }; dot(8.6, '#8a7a5a'); dot(7.8, '#f6eed6'); for (let j = 0; j < 12; j++) S.px(cos(j * PI / 6) * 6.2, -27 + sin(j * PI / 6) * 6.2, '#5a4632'); S.ln([[0, -27], [0, -32]], '#1a1210', 1); S.ln([[0, -27], [4, -25]], '#1a1210', 1); S.px(0, -27, '#b04a3c');
      S.ln([[-12, 29], [12, 29]], '#c8683c', 1); S.ln([[-12, 36], [12, 36]], '#4a1c10', 1); S.group(RED, { sm: 0, z: 2, sd: 12 }, () => { S.cap(-13, 41, 2, -11, 41, 2); S.cap(11, 41, 2, 13, 41, 2); });
    }]
  };
  const NAMES = ['anvil', 'wheel', 'statue', 'clock'];
  // a: its turn in radians; the wheel looks the same after an eighth of a turn, so it has eight pictures of that. mono: only its outline, in that colour
  const thing = (n, a, k, mono) => { const [D, sym, f] = things[n], m = sym === 8 ? 8 : 16, i = ((R(a / (PI * 2) * 16 * (sym === 8 ? 4 : 1)) % m) + m) % m; k = k || 1; const d = R(D * k + 4); return sc(['yonth', n, i, k].join(), d, d, d / 2, d / 2, S => { S.scale(k); S.rotate(sym === 8 ? i / 64 * PI * 2 : i / 16 * PI * 2); f(S); }, mono ? { mono, edge: false } : EDGE); };

  // ---- the piano: (0, 0) the middle of the floor between its legs; t: its tilt in 16ths
  const KEYS = (S, x0, x1, y0, y1) => { S.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#f8f3e6'); let i = 0; for (let x = x0 + 4; x < x1; x += 4, i++) { S.ln([[x, y0], [x, y1 - 1]], '#8d8794', 1); if (![2, 6].includes(i % 7)) S.poly([[x - 1, y0], [x + 1.6, y0], [x + 1.6, y0 + (y1 - y0) * 0.6], [x - 1, y0 + (y1 - y0) * 0.6]], '#14121c'); } S.ln([[x0, y1 - 1], [x1, y1 - 1]], '#c4bccc', 1); };
  const piano = t => sc('yonpiano' + (t || 0), 150, 130, 75, 104, S => {
    S.translate(0, -30); S.rotate((t || 0) / 16 * PI * 2); S.translate(0, 30);
    S.group(LACQ, { sm: 0.5, z: -6, sd: 3, dark: -0.2 }, () => { S.cap(4, -34, 3.6, 5, -5, 2.2); }); S.group(GOLD, { sm: 0, z: -5, sd: 4 }, () => S.ell(5, -3, 2.6, 2.6, 0));
    S.group(LACQ, { sm: 0, z: -4, sd: 5, dark: 0.05 }, () => S.slab([[-44, -46], [-40, -74], [-26, -92], [-6, -97], [10, -90], [22, -76], [38, -70], [48, -58], [50, -46]], 3, 5));   // the lid, propped up
    S.poly([[-39, -47], [-36, -71], [-24, -87], [-6, -91], [8, -85], [19, -72], [36, -65], [45, -56], [46, -47]], '#1c1a26'); S.poly([[-38, -47], [46, -47], [42, -57], [30, -62], [-30, -62]], '#7a4c1c'); S.poly([[-36, -47], [44, -47], [40, -55], [28, -59], [-28, -59]], '#d09a3a'); for (let i = 0; i < 13; i++) S.ln([[-32 + i * 6, -47], [-24 + i * 4.6, -58]], i % 2 ? '#fff0b0' : '#8a5a1c', 1); S.ln([[30, -48], [22, -77]], '#c8902e', 1); S.ln([[-30, -72], [-20, -84], [-6, -88]], '#6a6e8a', 1);
    S.group(LACQ, { sm: 0, z: 3, sd: 7 }, () => S.slab([[-49, -48], [52, -48], [53, -38], [-50, -38]], 2.6, 6)); S.group(LACQ, { sm: 0, z: 5, sd: 8 }, () => { S.slab([[-51, -41], [-41, -41], [-41, -24], [-51, -24]], 2.4, 6); S.slab([[44, -41], [54, -41], [54, -24], [44, -24]], 2.4, 6); S.slab([[-44, -29], [47, -29], [47, -22], [-44, -22]], 2, 5); });
    KEYS(S, -41, 44, -39, -28); S.ln([[-41, -40], [44, -40]], '#7a1c24', 1); S.ln([[-48, -47], [50, -47]], '#b8bcd8', 1); S.ln([[-42, -28], [45, -28]], '#a8acc8', 1); S.group(GOLD, { sm: 0, z: 10, sd: 9 }, () => S.slab([[-5, -46], [8, -46], [8, -43], [-5, -43]], 0.8, 1));
    S.group(LACQ, { sm: 0.5, z: 2, sd: 11 }, () => { S.cap(-40, -22, 4.6, -41, -5, 2.6); S.cap(43, -22, 4.6, 44, -5, 2.6); }); S.group(GOLD, { sm: 0, z: 4, sd: 12 }, () => { S.ell(-41, -2.6, 3, 2.8, 0); S.ell(44, -2.6, 3, 2.8, 0); }); S.group(LACQ, { sm: 0, z: 2, sd: 13 }, () => { S.cap(-4, -22, 1.5, -3, -7, 1.5); S.cap(6, -22, 1.5, 5, -7, 1.5); S.slab([[-6, -8], [8, -8], [8, -4], [-6, -4]], 1, 2); }); S.group(GOLD, { sm: 0, z: 5, sd: 14 }, () => { for (const x of [-3, 1, 5]) S.cap(x, -4, 1.2, x, -2, 1.4); });
  }, EDGE);
  const BITS = [   // what is left of it: the lid, the harp, a run of keys, a leg, a side; each in eight turns
    S => { S.group(LACQ, { sm: 0, sd: 3 }, () => S.slab([[-30, 18], [-26, -8], [-12, -21], [4, -20], [10, -10], [2, 0], [14, 8], [8, 18]], 3, 5)); S.ln([[-24, -6], [-12, -18]], '#8a90b4', 1); S.poly([[4, -20], [10, -10], [2, 0], [14, 8], [8, 18], [5, 17], [10, 8], [-1, 0], [6, -10], [1, -19]], '#a86c34'); },
    S => { S.group(GOLD, { sm: 0, sd: 4 }, () => { S.cap(-30, 14, 3, 28, 14, 3); S.cap(-30, 14, 3, -20, -14, 2.4); S.cap(-20, -14, 2.4, 8, -10, 2.4); S.cap(8, -10, 2.4, 28, 14, 2.6); S.cap(-6, -12, 1.6, -2, 14, 1.6); }); for (let i = 0; i < 9; i++) S.ln([[-26 + i * 6, 12], [-18 + i * 3.4, -11 + i * 0.6]], i % 2 ? '#f4f0ff' : '#b8b0c8', 1); },
    S => { S.group(LACQ, { sm: 0, sd: 5 }, () => S.slab([[-24, -8], [20, -8], [24, 0], [18, 9], [-24, 9]], 2, 5)); KEYS(S, -21, 18, -5, 5); },
    S => { S.group(LACQ, { sm: 0.5, sd: 6 }, () => S.cap(-16, 0, 5, 12, 0, 2.8)); S.group(GOLD, { sm: 0, z: 3, sd: 7 }, () => S.ell(15, 0, 3.4, 3.2, 0)); S.poly([[-22, -4], [-18, -5], [-19, 0], [-17, 5], [-22, 4]], '#a86c34'); },
    S => { S.group(LACQ, { sm: 0, sd: 8 }, () => S.slab([[-20, -12], [6, -14], [20, -2], [8, 4], [14, 13], [-20, 12]], 3, 6)); S.poly([[6, -14], [20, -2], [8, 4], [14, 13], [11, 13], [5, 4], [15, -2], [3, -13]], '#a86c34'); S.ln([[-17, -10], [4, -11]], '#8a90b4', 1); }
  ];
  const bit = (i, a) => { a = ((a % 8) + 8) % 8; return sc(['yonpb', i, a].join(), 80, 80, 40, 40, S => { S.rotate(a / 8 * PI * 2); BITS[i](S); }, EDGE); };
  // the piano as it lies there afterwards; (0, 0) the middle of the floor under it
  const wreck = () => sc('yonwreck', 164, 92, 82, 86, S => {
    S.group(LACQ, { sm: 0, z: -4, sd: 3, dark: 0.03 }, () => S.slab([[-62, 0], [-70, -30], [-52, -52], [-30, -56], [-20, -34], [-30, -22], [-14, 0]], 3, 5)); S.ln([[-67, -30], [-51, -49], [-32, -53]], '#8a90b4', 1); S.poly([[-30, -56], [-20, -34], [-30, -22], [-14, 0], [-19, 0], [-35, -22], [-25, -34], [-34, -55]], '#a86c34');
    S.group(GOLD, { sm: 0, z: 0, sd: 4 }, () => { S.cap(-16, -6, 3, 4, -64, 2.6); S.cap(4, -64, 2.6, 46, -40, 2.6); S.cap(46, -40, 2.6, 50, -8, 3); S.cap(18, -56, 1.6, 22, -10, 1.6); }); for (let i = 0; i < 12; i++) S.ln([[-10 + i * 5, -10], [5 + i * 3.4, -60 + i * 1.9]], i % 2 ? '#fff6d8' : '#a89cb8', 1); for (const [x, y] of [[14, -70], [30, -62], [40, -56]]) S.ln([[x - 4, y + 12], [x, y], [x + 5, y - 3], [x + 7, y + 3]], '#fff0b0', 1);
    S.save(); S.translate(12, -14); S.rotate(0.13); S.group(LACQ, { sm: 0, z: 6, sd: 7 }, () => S.slab([[-50, -14], [46, -14], [50, -2], [44, 12], [-50, 12]], 2.6, 6)); KEYS(S, -44, -8, -8, 3); KEYS(S, 4, 40, -8, 3); S.poly([[-8, -8], [4, -8], [2, 3], [-6, 3]], '#1a1622'); S.ln([[-6, 3], [-2, -6], [1, 2]], '#f8f3e6', 1); S.ln([[-48, -13], [44, -13]], '#b8bcd8', 1); S.poly([[46, -14], [50, -2], [44, 12], [40, 12], [45, -2], [42, -14]], '#a86c34'); S.restore();
    S.group(LACQ, { sm: 0.5, z: 12, sd: 11 }, () => { S.cap(-58, -4, 4, -34, -7, 2.4); S.cap(52, -4, 4, 72, -3, 2.4); }); S.group(GOLD, { sm: 0, z: 14, sd: 12 }, () => { S.ell(-32, -7, 3, 2.8, 0); S.ell(75, -3, 3, 2.8, 0); }); for (let i = 0; i < 9; i++) { const x = -72 + i * 17 + h2(i, 3) * 8; S.poly([[x, -3], [x + 7, -3], [x + 7, -1], [x, -1]], i % 3 ? '#f8f3e6' : '#14121c', { on: false }); }
  }, EDGE);
  // ---- the wardrobe: (0, 0) the middle of its feet
  const wardrobe = t => sc('yonward' + (t || 0), 120, 120, 60, 98, S => {
    S.translate(0, -40); S.rotate((t || 0) / 16 * PI * 2); S.translate(0, 40);
    S.group(OAK, { sm: 0, z: -2, sd: 3 }, () => { S.cap(-22, -4, 3, -23, -1, 2.4); S.cap(22, -4, 3, 23, -1, 2.4); }); S.group(OAK, { sm: 0, z: 0, sd: 5 }, () => S.slab([[-26, -76], [26, -76], [27, -4], [-27, -4]], 3, 7)); S.group(RED, { sm: 0, z: 4, sd: 7 }, () => { S.slab([[-30, -80], [30, -80], [28, -74], [-28, -74]], 1.6, 4); S.slab([[-22, -86], [22, -86], [28, -79], [-28, -79]], 2, 4); S.slab([[-29, -12], [29, -12], [30, -4], [-30, -4]], 1.6, 4); });
    for (const d of [-1, 1]) { S.group(OAK, { sm: 0, z: 5, sd: 11 + d }, () => S.slab([[d * 1, -72], [d * 23, -72], [d * 23, -14], [d * 1, -14]], 2, 4)); S.shade([[d * 5, -68], [d * 19, -68], [d * 19, -46], [d * 5, -46], [d * 5, -68]], -0.34, 1); S.shade([[d * 5, -41], [d * 19, -41], [d * 19, -18], [d * 5, -18], [d * 5, -41]], -0.34, 1); }
    S.poly([[5, -67], [19, -67], [19, -47], [5, -47]], '#3c5a6e'); S.poly([[6, -66], [18, -66], [18, -48], [6, -48]], '#a8d0de'); S.ln([[8, -52], [16, -64]], '#f0fbff', 2); S.ln([[12, -50], [17, -57]], '#f0fbff', 1); S.group(GOLD, { sm: 0, z: 11, sd: 15 }, () => { S.ell(-3.4, -42, 1.9, 2.4, 0); S.ell(3.4, -42, 1.9, 2.4, 0); S.ell(0, -83, 3, 2.4, 0); });
  }, EDGE);
  // ---- the crooked street of Rive: (0, 0) the middle of the doorstep; lit: its windows are; k: size
  const WALLS = ['#61718f', '#94606e', '#53807a', '#96784e', '#6f6290', '#7c8494'], ROOFS = ['#7a3038', '#44506a', '#8a4030', '#4c3a5a', '#7a3038', '#3e5a60'], SHAPE = [   // [half width, height of the lower floor, of the upper, overhang, lean, roof height, window rows]
    [23, 34, 34, 5, 5, 44, 2], [30, 30, 26, 4, -6, 34, 3], [18, 36, 44, 6, -7, 38, 2], [26, 38, 0, 0, 4, 40, 3], [21, 32, 40, 7, 8, 50, 2], [34, 34, 22, 3, -3, 28, 4]];
  const TIM = '#2c1a18', house = (i, lit, k, tl) => { k = k || 1; tl = tl || 0; const [w, h1, h2n, ov, le, rh, wn] = SHAPE[i], H = (h1 + h2n + rh + 26) * k, Wd = (w * 2 + ov * 2 + abs(le) * 2 + 26) * k + (tl ? abs(sin(tl / 8 * PI)) * H * 1.5 : 0); return sc(['yonhouse', i, lit ? 1 : 0, k, tl].join(), Wd, H + 6 + (tl ? 40 : 0), Wd / 2, H + 2, S => {
    if (tl) S.rotate(tl / 8 * PI); S.scale(k); const wall = TH.mat('bone', WALLS[i], { amp: 0.8 }), wall2 = TH.mat('bone', TH.tone(WALLS[i], 1.12), { amp: 0.8 }), tile = TH.mat('scale', ROOFS[i], { len: 5, amp: 1 }), brick = TH.mat('stone', '#7c5a50', { len: 4 }), l1 = le * 0.35, top = h1 + h2n;
    const win = (x, y, a, b) => { S.poly([[x - a - 1, y - b - 1], [x + a + 1, y - b - 1], [x + a + 1, y + b + 2], [x - a - 1, y + b + 2]], TIM); S.poly([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], lit ? '#ffb52e' : '#1d2740'); if (lit) S.poly([[x - a, y - b], [x + a - 1, y - b], [x + a - 1, y + b * 0.3], [x - a, y + b * 0.3]], '#ffe58a'); else S.ln([[x - a, y + b - 1], [x + a - 2, y - b]], '#3c4c70', 1); S.ln([[x, y - b], [x, y + b]], TIM, 1); S.ln([[x - a, y], [x + a, y]], TIM, 1); S.ln([[x - a - 2, y + b + 2], [x + a + 2, y + b + 2]], '#c8b094', 1); };
    const cx = w * 0.5 * (i % 2 ? 1 : -1) + le; S.group(brick, { sm: 0, z: -4, sd: 3 }, () => S.slab([[cx - 5, -top - rh * 0.35], [cx + 5, -top - rh * 0.35], [cx + 6, -top - rh - 6], [cx - 4, -top - rh - 7]], 1.6, 4)); S.group(brick, { sm: 0, z: -2, sd: 4 }, () => S.slab([[cx - 6, -top - rh - 5], [cx + 7, -top - rh - 5], [cx + 7, -top - rh - 9], [cx - 6, -top - rh - 9]], 1.2, 3));
    S.group(wall, { sm: 0, z: 0, sd: 5 }, () => S.slab([[-w, 0], [w, 0], [w + l1, -h1], [-w + l1, -h1]], 2, 4)); S.group(TH.mat('stone', '#6a6470', { len: 6 }), { sm: 0, z: 2, sd: 6 }, () => S.slab([[-w - 1, 0], [w + 1, 0], [w + 1, -6], [-w - 1, -6]], 1.4, 3));
    if (h2n) { S.group(wall2, { sm: 0, z: 4, sd: 7 }, () => S.slab([[-w - ov + l1, -h1], [w + ov + l1, -h1], [w + ov + le, -top], [-w - ov + le, -top]], 2, 5)); S.group(OAK, { sm: 0, z: 8, sd: 8 }, () => S.slab([[-w - ov + l1 - 1, -h1 - 2], [w + ov + l1 + 1, -h1 - 2], [w + ov + l1 + 1, -h1 + 2], [-w - ov + l1 - 1, -h1 + 2]], 1, 2));
      for (let q = 0; q <= wn; q++) { const u = q / wn, x0 = lerp(-w - ov + 2, w + ov - 2, u); S.ln([[x0 + l1, -h1 - 2], [x0 + le, -top]], TIM, 2, { on: 1 }); } S.ln([[-w - ov + 2 + l1, -h1 - 3], [lerp(-w - ov + 2, w + ov - 2, 1 / wn) + le, -top]], TIM, 1, { on: 1 }); S.ln([[w + ov - 2 + l1, -h1 - 3], [lerp(-w - ov + 2, w + ov - 2, 1 - 1 / wn) + le, -top]], TIM, 1, { on: 1 }); }
    const rw = w + ov + 6; S.group(tile, { sm: 0, z: 9, sd: 9 }, () => S.slab(i === 3 || i === 5 ? [[-rw + le, -top + 3], [rw + le, -top + 3], [rw * 0.62 + le * 1.6, -top - rh], [-rw * 0.6 + le * 1.6, -top - rh]] : [[-rw + le, -top + 4], [rw + le, -top + 4], [rw * 0.42 + le * 1.7, -top - rh * 0.55], [le * 2.2 + 2, -top - rh], [le * 2.2 - 3, -top - rh], [-rw * 0.44 + le * 1.7, -top - rh * 0.5]], 3, 7, { dir: 0 })); S.ln([[-rw + le, -top + 4], [rw + le, -top + 4]], '#1a1016', 2); S.ln([[-rw + le + 1, -top + 2], [rw + le - 1, -top + 2]], '#c07a5a', 1);
    if (i === 3 || i === 5) { for (const x of i === 5 ? [-15, 15] : [0]) { S.group(wall2, { sm: 0, z: 15, sd: 12 }, () => S.slab([[x - 8 + le, -top - 2], [x + 8 + le, -top - 2], [x + 8 + le, -top - 16], [x + le, -top - 24], [x - 8 + le, -top - 16]], 1.4, 4)); S.group(tile, { sm: 0, z: 19, sd: 13 }, () => { S.cap(x - 10 + le, -top - 14, 2, x + le, -top - 25, 2); S.cap(x + 10 + le, -top - 14, 2, x + le, -top - 25, 2); }); win(x + le, -top - 9, 4, 4.6); } } else win(le * 1.7, -top - rh * 0.34, 4, 5);
    if (h2n) for (let q = 0; q < wn; q++) { const x = lerp(-w - ov + 2, w + ov - 2, (q + 0.5) / wn) + (l1 + le) / 2; win(x, -h1 - h2n * 0.5, min(6, w / wn * 0.62), min(10, h2n * 0.28)); }
    const dx = -w * 0.42; S.poly([[dx - 7, 0], [dx + 7, 0], [dx + 7, -17], [dx + 4, -21], [dx - 4, -21], [dx - 7, -17]], TIM); S.poly([[dx - 5, 0], [dx + 5, 0], [dx + 5, -16], [dx + 3, -19], [dx - 3, -19], [dx - 5, -16]], ['#8a3a30', '#3a6a5e', '#a06a2a', '#3e5a8a', '#7a3a5a', '#4a6a3a'][i]); S.ln([[dx, -1], [dx, -18]], TIM, 1); S.px(dx + 3, -8, '#ffe08a'); if (lit) { S.poly([[dx + 9, -22], [dx + 13, -22], [dx + 13, -17], [dx + 9, -17]], '#ffd24a'); S.px(dx + 10, -20, '#ffffff'); }
    if (w > 20) win(w * 0.46, -h1 * 0.48, min(9, w * 0.26), 7.4); S.shade([[-w + 2, -8], [-w + 2 + l1, -h1 + 3]], -0.2, 3);
  }, EDGE); };
  const lamppost = lit => sc('yonlamp' + (lit ? 1 : 0), 44, 128, 22, 124, S => {
    S.group(ANVIL, { sm: 1, z: 0, sd: 3 }, () => { S.cap(0, -10, 3, 0, -92, 1.9); S.cap(0, 0, 7, 0, -8, 4.6); S.ell(0, -30, 4, 3, 0); S.ell(0, -88, 4, 2.6, 0); S.cap(-9, -84, 1.4, 9, -84, 1.4); }); S.poly([[-7, -108], [7, -108], [4.6, -93], [-4.6, -93]], '#141824'); S.poly([[-6, -107], [6, -107], [4, -94], [-4, -94]], lit ? '#ffc23c' : '#3a4a66'); if (lit) { S.poly([[-4, -105], [4, -105], [2.6, -96], [-2.6, -96]], '#fff0b0'); S.poly([[-1, -103], [2, -103], [1, -97], [-1, -97]], '#ffffff'); } S.ln([[0, -108], [0, -93]], '#141824', 1); S.group(ANVIL, { sm: 0, z: 6, sd: 5 }, () => { S.slab([[-10, -108], [10, -108], [5, -115], [-5, -115]], 1.6, 3); S.ell(0, -117, 2, 2.6, 0); });
  }, EDGE);
  // ---- two more cases on top of the trunk, roped down (Heavy Load); (0, 0) the middle of the trunk, a its turn: they lean with it
  const cases = a => sc('yoncases' + a, 130, 118, 65, 86, S => {
    S.rotate(a / 8 * PI); S.translate(0, -23);
    const GRN = TH.mat('cloth', '#4c6a4a', { len: 3, amp: 0.8 }), WINE = TH.mat('bone', '#7a3444', { amp: 0.5 });
    S.group(GRN, { sm: 0, z: 2, sd: 41 }, () => S.slab([[-23, 0], [19, 0], [19, -15], [-23, -15]], 2.6, 6)); S.group(WINE, { sm: 0, z: 0, sd: 42 }, () => S.slab([[-17, -16], [12, -17], [12, -29], [-16, -28]], 2.4, 6)); S.group(BRASS, { sm: 0, z: 6, sd: 43 }, () => { for (const [x, y] of [[-22, -14], [18, -14], [-22, -1], [18, -1]]) S.ell(x, y, 2.4, 2.4, 0); S.slab([[-5, -10], [2, -10], [2, -5], [-5, -5]], 1, 2); S.slab([[-5, -25], [0, -25], [0, -21], [-5, -21]], 1, 2); });
    S.group(TH.mat('cloth', '#c0a070', { len: 2 }), { sm: 0, z: 9, sd: 44 }, () => { S.cap(-13, 1, 1.4, -11, -29, 1.4); S.cap(10, 1, 1.4, 8, -29, 1.4); }); S.group(BAND, { sm: 0, z: 3, sd: 45 }, () => { S.cap(-7, -31, 1.4, 3, -31.4, 1.4); }); S.group(IRON, { sm: 1, z: 11, sd: 46 }, () => { S.ell(22, 6, 6, 5, 0); S.cap(26, 3, 1.4, 30, -1, 1.2); S.cap(18, -1, 1, 26, -1, 1); }); S.px(20, 3, '#ffffff');
  }, EDGE);

  // ================= where the trunk is =================
  const Y = p => p.thY || (p.thY = { n: 0, big: false, hold: null, inside: 0, knock: -99, fin: -99, step: 0 });
  const awake = p => p.awakeT > 0, heavy = p => p.modeT > 0, STY = 'parcel', RD = PI / 180;
  const grip = p => { const f = TH.fOf(p); return (f && f.shots.find(s => s && s.isHold && !s.gone)) || null; };   // somebody is in his hands
  const floorAt = (z, x, y) => { x = SW.clamp(x, 18, z.pw - 18); y = R(y); let n = 0; while (!z.hit(x - 2, y, 4, 1, true) && n++ < 200) y++; return y; };
  // the trunk held beside him for this frame: x towards the foe, y up from his feet, a its turn in 16ths, o its lid.
  // m -1 mirrored, k size, front in front of him, sm where it just was, suck: it draws the dust in, L how far its light reaches
  const hold = (p, x, y, a, o, more) => { Y(p).hold = Object.assign({ x, y, a: a || 0, o: o || 0, m: 1, k: 1, front: true, age: 0 }, more); };
  const drive = (p, z, n, step) => z.shots.push(new N.Drive(p, n, step));
  // round from his back to his front, over his shoulder (t 0-5), and home again
  const OVER = [[-21, -31, 0, -1, 0], [-28, -36, 1, -1, 0], [-19, -50, 2, -1, 0], [4, -56, 14, 1, 1], [25, -42, 15, 1, 1], [31, -27, 0, 1, 1]];
  const swingIn = (p, t, back) => { const i = max(0, min(5, t)), q = OVER[i], g = OVER[max(0, min(5, i + (back ? 1 : -1)))], g2 = OVER[max(0, min(5, i + (back ? 2 : -2)))]; hold(p, q[0], q[1], q[2], 0, { m: q[3], front: !!q[4], sm: i > 0 && i < 5 ? [g, g2] : i === 5 && !back ? [g] : null }); };

  // a polygon of whole pixels
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; let y0 = 1e9, y1 = -1e9; for (const q of pts) { y0 = min(y0, q[1]); y1 = max(y1, q[1]); } for (let y = R(y0); y < R(y1); y++) { const X = [], c = y + 0.5; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const x = R(X[i]), w = R(X[i + 1]) - x; if (w > 0) ctx.fillRect(x, y, w, 1); } } };
  // the light out of the mouth: three flat fans, one inside the other. (x, y) the mouth, a its direction, L how far, w its half width there
  const light = (ctx, x, y, a, L, w, al, t) => { const a0 = ctx.globalAlpha, ca = cos(a), sa = sin(a), f = 1 + 0.06 * ((t >> 1) % 3 - 1); [[1, 1, WARM[0], 0.3], [0.8, 0.66, WARM[1], 0.36], [0.46, 0.36, WARM[2], 0.62]].forEach(([l, q, c, o]) => { const l2 = L * l * f, w0 = 19 * (0.5 + q * 0.5), w1 = w * q; ctx.globalAlpha = a0 * al * o; poly(ctx, c, [[x + sa * w0, y - ca * w0], [x + ca * l2 + sa * w1, y + sa * l2 - ca * w1], [x + ca * l2 - sa * w1, y + sa * l2 + ca * w1], [x - sa * w0, y + ca * w0]]); }); ctx.globalAlpha = a0 * al; for (let i = 0; i < 7; i++) { const u = (h2(i, 3) + t * 0.03) % 1, s = (h2(i, 8) - 0.5) * 2 * lerp(14, w * 0.7, u); rect(ctx, WARM[2], x + ca * L * u - sa * s, y + sa * L * u + ca * s, i % 3 ? 1 : 2, i % 3 ? 1 : 2); } ctx.globalAlpha = a0; };

  function drawTrunk(ctx, p, sx, sy, h) {
    const t = SW.frame, f = p.face * h.m, x = sx + h.x * p.face, y = sy + h.y, full = awake(p) && h.o > 1 && !h.empty;
    if (h.arc) sweepArc(ctx, sx, sy, p.face, h, false); if (h.strap) { const hx = sx + p.face * 7, hy = sy - 27, tx = x - (x - hx) * 0.2, ty = y - 4; TH.line(ctx, hx, hy, (hx + tx) / 2, (hy + ty) / 2 + h.strap, 3, ['#1c0f08', '#8a5030']); TH.line(ctx, (hx + tx) / 2, (hy + ty) / 2 + h.strap, tx, ty, 3, ['#1c0f08', '#8a5030']); }
    if (h.sm) h.sm.forEach((q, i) => blit(ctx, trunk(q[2] || 0, 0, 1), sx + q[0] * p.face, sy + q[1], p.face * (q[3] || 1), 0.4 - i * 0.18));
    const a = (h.a || 0) / 16 * PI * 2, wa = p.face * h.m > 0 ? a : PI - a, mx = x + cos(wa) * 14 * h.k, my = y + sin(wa) * 14 * h.k;
    blit(ctx, trunk(h.a, h.o, h.k, full), x, y, f);
    if (h.o > 1 && h.L) light(ctx, mx, my, wa, h.L, h.w || h.L * 0.5, h.la === undefined ? 1 : h.la, t);
    if (h.suck) for (let i = 0; i < 14; i++) { const u = (h2(i, 5) + t * 0.05) % 1, q = 1 - u, s = (h2(i, 9) - 0.5) * 2 * (12 + 34 * q), r = 6 + 66 * q, X = mx + cos(wa) * r - sin(wa) * s, Yy = my + sin(wa) * r + cos(wa) * s, l = 3 + 7 * u; TH.line(ctx, X, Yy, X - cos(wa) * -l + sin(wa) * s / r * l, Yy - sin(wa) * -l - cos(wa) * s / r * l, i % 4 ? 1 : 2, i % 3 ? '#ffe58a' : '#c0a070'); }
    if (h.seam) seam(ctx, x, y, f, h.a, h.k, t, h.seam); const la = ((h.a || 0) + 18) % 16; if (heavy(p) && la < 5 && !h.arc) blit(ctx, cases(la - 2), x, y, f);
  }
  // light that leaks out of the shut lid: something in there wants out
  const seam = (ctx, x, y, d, a, k, t, n) => {
    const w = (a || 0) / 16 * PI * 2, at = (u, v) => [x + (u * cos(w) - v * sin(w)) * d, y + u * sin(w) + v * cos(w)], g = t >> 2, lx = 14 * k, h = 19 * k * (0.5 + 0.5 * n), p0 = at(lx, -h), p1 = at(lx, h); TH.line(ctx, p0[0], p0[1], p1[0], p1[1], 3, ['#ffb52e', '#fff6d0']);
    for (let i = 0; i < 6; i++) { if (h2(i, g) > n) continue; const v = (-0.85 + i * 0.34 + (h2(i, g + 3) - 0.5) * 0.2) * h, l = (9 + h2(i, g + 9) * 15) * k, s = v * 0.34, b = 2.6 * k; poly(ctx, '#ffb52e', [at(lx, v - b), at(lx + l, v + s), at(lx, v + b)]); poly(ctx, '#fff6d0', [at(lx, v - b * 0.45), at(lx + l * 0.6, v + s * 0.6), at(lx, v + b * 0.45)]); }
  };
  // the way it swings round him: only the half behind him, or only the half in front
  function sweepArc(ctx, sx, sy, d, h) {
    const [a1, len, rx, ry] = h.arc, n = 30, cols = ['#2c160c', '#a8602f', '#ffd890']; for (let c = 0; c < 3; c++) for (let i = 0; i <= n; i++) { const u = i / n, a = a1 + (1 - u) * len; if ((sin(a) > 0) !== !!h.front) continue; const w = (20 - c * 7) * u * (sin(a) > 0 ? 1.1 : 0.7), X = sx + cos(a) * rx * d, Yy = sy - 26 + sin(a) * ry; ctx.fillStyle = cols[c]; if (w < 1) continue; ctx.globalAlpha = c ? 0.8 : 0.55; ctx.fillRect(R(X - 3), R(Yy - w / 2 + c * 2), 7, R(w)); } ctx.globalAlpha = 1;
  }
  // his trunk where it always is: on his back, the lid turned away from him
  function carried(ctx, p, sx, sy) {
    const y = Y(p), f = p.face, t = SW.frame, s = p.state, open = awake(p); let x = -20, yy = -32, a = 0;
    if (s === 'run') yy += [0, -2, -3, -1][(t >> 2) & 3]; else if (s === 'idle') yy += (t >> 5) & 1; else if (s === 'guard') { yy = -27; x = -19; } else if (s === 'dash') { a = 14; x = -15; yy = -40; } else if (s === 'hurt') { a = 1; x = -17; yy = -29; } else if (!p.onGround) { yy -= p.vy > 0 ? 6 : -1; a = p.vy > 0 ? 1 : 15; }
    if (t - y.knock < 9) { x += (t & 1) * 3 - 1; a = 15; } if (y.big) { x += [0, 1, 0, -1][(t >> 1) & 3]; yy -= (t >> 2) % 5 === 0 ? 1 : 0; }
    const X = sx + x * f, Yy = sy + yy; if (open) light(ctx, X - f * 14, Yy, f > 0 ? PI : 0, 44, 30, 0.6, t); blit(ctx, trunk(a, open ? 4 : 0, 1, open), X, Yy, -f); if (heavy(p)) blit(ctx, cases(((a + 18) % 16) - 2), X, Yy, -f); if (y.big && !open) seam(ctx, X, Yy, -f, a, 1, t, 0.8);
  }
  const HIP = [[31, -20, 2, 0], [33, -23, 1, 0], [33, -23, 0, 0], [33, -24, 0, 0], [32, -25, 0, 1], [31, -26, 15, 1]];
  function box(ctx, p, sx, sy, front) {
    if (G.scene !== 'vs' || grip(p)) return; const y = Y(p); let h = y.hold; const k = SW.frame - y.fin;
    if (!h && (p.state === 'attack' || p.state === 'airatk') && k >= 0 && k < 14) { const q = HIP[min(5, k >> 1)]; h = { x: q[0], y: q[1], a: q[2], o: 0, m: 1, k: 1, front: true, sm: k < 4 ? [[22, -48, 14, 1], [2, -58, 13, 1]] : null }; }
    if (h) { if (!!h.front === front) drawTrunk(ctx, p, sx, sy, h); } else if (!front) carried(ctx, p, sx, sy);
  }
  // pictures carved one a frame while a round begins, so that nothing has to be carved in the middle of a move
  const READY = []; let warm = 0;
  const draw = {
    before(ctx, p, sx, sy) { if (G.scene === 'vs' && warm < READY.length && SW.frame % 2) READY[warm++](); box(ctx, p, sx, sy, false); },
    after(ctx, p, sx, sy) { box(ctx, p, sx, sy, true); },
    skip(p) { const h = grip(p); return !!h && h.t >= 7 && h.t < 31; }   // he is up on the lid: the throw draws him
  };

  // ================= his coat, painted into every frame of his sprite =================
  // js/clan-poses.js and js/anim2.js bake a fighter's frames again after loading, so the coat goes on wherever they are baked
  const SCALE = 1.2, Q = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk }, o || {});
  const OWN = {
    yonhold: [Q(6, 74, 14, 60, 24, 26, 18, -22, 10, { tr: 24 }), Q(18, 88, 2, 78, 8, 36, 24, -30, 8, { tr: 52 }), Q(-12, 80, 6, 66, 14, 30, 10, -30, 6, { tr: 10 })],   // the trunk in both arms: held, thrust out, thrown back
    yonover: [Q(-6, 170, 8, 160, 14, 20, 16, -18, 10, { tr: 10 }), Q(-16, 186, 6, 176, 8, 26, 22, -24, 10, { tr: 4 })],                                                 // over his head
    yonsit: [Q(8, 34, 10, 20, 16, 84, 82, 70, 74, { air: 1, tr: 20 }), Q(-6, 150, 40, 140, 40, 92, 70, 80, 60, { air: 1, hy: -4, tr: 60 })],                         // on the lid, both hands on it; and thrown up by it
    yonpull: [Q(-20, 92, 4, 80, 10, 34, 10, -30, 20, { tr: 40 }), Q(20, -66, 6, -84, 10, 30, 30, -26, 8, { tr: 64 }), Q(10, 60, 20, 40, 30, 32, 30, -24, 14, { tr: 40 })],   // the strap in both hands: hanging against its weight, it is behind him, it is down
    yonkneel: [Q(16, 58, 24, 44, 34, 82, 84, 4, 92, { tr: 16 }), Q(4, 74, 30, 60, 40, 82, 84, 4, 92, { tr: 16 })],                                                    // on one knee at the buckles
    yonpress: [Q(26, 52, 6, 44, 8, 38, 44, -26, 20, { tr: 40 })]                                                                                                    // both hands down hard
  };
  Object.assign(art.POSES, OWN);
  const COAT = { main: '#494658', dark: '#2e2c3a', deep: '#201e29', edge: '#7d7894', lin: '#7a4a9a', strap: '#9a5c34', strapD: '#5a3018' };
  function dress(id, frames) {
    const s = art.sheets[id], z = s && s.job; if (!z || !z.paint) return; const old = z.paint, cfg = s.cfg, fw = s.fw, fh = s.fh, S = SCALE, T = 7 * S, U = 6 * S, bw = R((cfg.bulk || 7) * S), lw = max(2, R((cfg.limb || 3) * S)), C = cfg.c;
    const geo = q => { const leg = (t, k) => { const a = t * RD, b = (t - k) * RD, x = sin(a) * T, y = cos(a) * T; return [x, y, x + sin(b) * T, y + cos(b) * T]; }, a = q.aF * RD, b = (q.aF + q.aFe) * RD, LF = leg(q.lF, q.lFk), LB = leg(q.lB, q.lBk), gy = fh - 4, hy = q.air ? gy - 2 * T + (q.hy || 0) * S : gy - max(LF[3], LB[3]), hx = fw / 2 + (q.hx || 0) * S, sl = sin(q.lean * RD), cl = cos(q.lean * RD); return { LF, LB, hx, hy, sl, cl, sx: hx + sl * 12 * S, sy: hy - cl * 12 * S, e: [sin(a) * U, cos(a) * U], h: [sin(a) * U + sin(b) * U, cos(a) * U + cos(b) * U], w: min(105, q.tr === undefined ? 12 : q.tr) * RD * 0.62 }; };
    const back = (x, g) => { const L = 16.4 * S, w = g.w, B = [g.hx - g.cl * 8 - sin(w) * L, g.hy + cos(w) * L], D = [g.hx + 5 - sin(w * 0.5) * L * 0.8, g.hy + cos(w * 0.5) * L * 0.9]; poly(x, COAT.deep, [[g.sx - g.cl * 7, g.sy - 1], [g.hx - g.cl * 8.6, g.hy - 2], B, D, [g.hx + 6, g.hy - 2], [g.sx + 5, g.sy]]); art.line(x, COAT.lin, B[0] + 1, B[1] - 2, D[0], D[1] - 2, 2); };
    const front = (x, g, lean) => {
      if (abs(lean) < 62) {
        const L = 14 * S, w = g.w * 0.8, k = g.LF, kx = g.hx + k[0], ky = g.hy + k[1], B = [g.hx - g.cl * 7 - sin(w) * L, g.hy + cos(w) * L], M = [g.hx - 1 - sin(w * 0.6) * L * 0.7 + k[0] * 0.2, g.hy + cos(w * 0.6) * L * 1.02];
        poly(x, COAT.main, [[g.hx - bw / 2, g.hy - 3], [g.hx + bw / 2 - 1, g.hy - 3], [kx + 4, ky + 2], [kx, ky + 4], M, B]); art.line(x, COAT.dark, g.hx - 2, g.hy, (B[0] + M[0]) / 2, (B[1] + M[1]) / 2 - 1, 1); art.line(x, COAT.edge, g.hx + bw / 2 - 1, g.hy - 2, kx + 4, ky + 2, 1); art.line(x, COAT.lin, kx + 1, ky + 3, M[0], M[1] - 1, 1); art.line(x, COAT.dark, B[0], B[1], M[0], M[1], 1);
        rect(x, C.belt, g.hx - bw / 2, g.hy - 3, bw, 2); rect(x, '#ffd24a', g.hx + bw / 2 - 5, g.hy - 3, 2, 2);
      }
      const p0 = [g.sx + g.cl * 4, g.sy + 1 + g.sl * 4], p1 = [g.hx - g.cl * 5, g.hy - 4 - g.sl * 5]; art.line(x, COAT.strapD, p0[0], p0[1] + 1, p1[0], p1[1] + 1, 3); art.line(x, COAT.strap, p0[0], p0[1], p1[0], p1[1], 2); rect(x, '#ffd24a', lerp(p0[0], p1[0], 0.5) - 1, lerp(p0[1], p1[1], 0.5) - 1, 2, 2);   // the strap of the trunk across his chest
      art.line(x, COAT.dark, g.sx - g.cl * 5, g.sy + 1, g.sx + g.cl * 3, g.sy, 3); art.line(x, COAT.edge, g.sx - g.cl * 4, g.sy - 1, g.sx + g.cl * 3, g.sy - 1, 1);   // the collar
      const ax = g.sx + S, ay = g.sy + 2 * S; art.line(x, C.arm, ax, ay, ax + g.e[0], ay + g.e[1], lw); art.line(x, C.fore || C.arm, ax + g.e[0], ay + g.e[1], ax + g.h[0], ay + g.h[1], max(2, lw - 1)); art.line(x, COAT.edge, ax + g.e[0] * 0.3 + 1, ay + g.e[1] * 0.3 - 1, ax + g.e[0] + 1, ay + g.e[1] - 1, 1); rect(x, C.hand || C.skin, ax + g.h[0] - lw / 2, ay + g.h[1] - lw / 2, lw, lw);
    };
    const G9 = frames.map(geo); art.sheets[id] = art.sheet({ fw, fh, cols: s.cols, ox: s.ox, oy: s.oy, anims: s.anims, cfg }, { n: z.n, paint(x, i) { back(x, G9[i]); old(x, i); front(x, G9[i], frames[i].lean); }, passes: z.passes, face: z.face });
  }
  const _bake = art.bake; art.bake = function (id, cfg, set) {
    if (!/^yon(_aw)?([+#]|$)/.test(id)) return _bake.apply(this, arguments);
    const L = art.SETS[set], all = set === 'hero' ? L.concat(Object.keys(OWN)) : L; art.SETS[set] = all; try { _bake.apply(this, arguments); } finally { art.SETS[set] = L; }
    const F = []; all.forEach(n => (art.POSES[n] || []).forEach(q => F.push(q))); dress(id, F);
  };

  // ================= what breaks =================
  // cut(w, h, nx, ny): the pieces of a thing w x h round (0, 0), broken along straight lines: [{ x, y its middle, p its outline }]
  const cut = (w, h, nx, ny, sd) => {
    const C = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) C.push([(-0.5 + (i + 0.25 + h2(i + 5, j + sd) * 0.5) / nx) * w, (-0.5 + (j + 0.25 + h2(i + sd, j + 9) * 0.5) / ny) * h]);
    return C.map((c, n) => { let p = [[-w, -h], [w, -h], [w, h], [-w, h]]; C.forEach((q, m) => { if (m === n) return; const mx = (c[0] + q[0]) / 2, my = (c[1] + q[1]) / 2, dx = q[0] - c[0], dy = q[1] - c[1], side = v => (v[0] - mx) * dx + (v[1] - my) * dy, r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = side(a), B = side(b); if (A <= 0) r.push(a); if ((A < 0 && B > 0) || (A > 0 && B < 0)) { const u = A / (A - B); r.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); } }); p = r; }); return { x: c[0], y: c[1], p }; });
  };
  const PIECES = { wheel: [72, 3, 3], statue: [70, 2, 4, 50], clock: [92, 2, 4, 34], ward: [88, 3, 3, 62] }; Object.keys(PIECES).forEach((n, i) => { const [h, nx, ny, w] = PIECES[n], L = cut(w || h, h, nx, ny, i + 2); L.D = R(max((w || h) / nx, h / ny) * 2.4); PIECES[n] = L; });
  const shard = (n, i, a, k) => { const L = PIECES[n], q = L[i], s = n === 'ward' ? wardrobe(0) : thing(n, 0, k), D = R(L.D * k), up = n === 'ward' ? 42 : 0; a = ((a % 8) + 8) % 8; return TH.pic(['yonpc', n, i, a, k].join(), D, D, c => { c.imageSmoothingEnabled = false; c.rotate(a * PI / 4); c.translate(-q.x * k, -q.y * k); c.beginPath(); q.p.forEach((v, j) => c[j ? 'lineTo' : 'moveTo'](v[0] * k, v[1] * k)); c.closePath(); c.clip(); c.drawImage(s, -s.ox, -s.oy + up); }, { outline: '#0b0709' }); };
  // thrown from h above the floor with speed vy (up is less than 0): where it is after t frames; it hops once and lies there
  const FALL = 0.26, fly = (h, vy, t) => { const T = (-vy + Math.sqrt(vy * vy + 2 * FALL * max(0, h))) / FALL; if (t < T) return [-h + vy * t + FALL * t * t / 2, t, false]; const v = (vy + FALL * T) * 0.34, T2 = 2 * v / FALL, u = t - T; return u < T2 ? [-v * u + FALL * u * u / 2, T + u * 0.6, false] : [0, T + T2 * 0.6, true]; };
  const under = (ctx, y, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, -200, SW.W, y + 201); ctx.clip(); try { fn(); } finally { ctx.restore(); } };   // nothing is drawn below the floor: things sink into it
  // a thing comes apart: every piece from where it sat in the whole, outward, down, and into the floor
  function smash(z, n, x, y, ang, d, k, gy, o) {
    o = o || {}; const L = PIECES[n], ca = cos(ang), sa = sin(ang), a0 = R(ang / (PI / 4)), sd = R(x);
    show(z, x, y, 82, (ctx, sx, sy, t) => { const fy = sy + gy - y; under(ctx, fy, () => L.forEach((q, i) => { const px = (q.x * ca - q.y * sa) * k, py = (q.x * sa + q.y * ca) * k, vx = px * 0.07 + (o.vx === undefined ? 1.3 : o.vx) * (0.3 + h2(i, sd) * 1.3), vy = -1.4 - h2(i, sd + 4) * 3.4 + py * 0.03, r = L.D * k * 0.2, f = fly(gy - y - py - r, vy, t), sink = max(0, t - 58 - i * 1.5) * 1.3; if (sink > L.D * k) return; TH.put(ctx, shard(n, i, a0 + (f[2] ? R(f[1] * 0.12) : floor(t * (0.1 + h2(i, 7) * 0.14))) * (i % 2 ? 1 : -1), k), sx + (px + vx * f[1]) * d, fy - r + f[0] + sink, d); })); if (t < 22) dust9(ctx, sx, fy - 5, 26 * k, t / 22, o.dust || DUST, { n: 9, rise: 12, flat: 0.5 }); });
    if (n === 'clock') show(z, x, y, 70, (ctx, sx, sy, t) => { const fy = sy + gy - y; under(ctx, fy, () => { for (let i = 0; i < 7; i++) { const r = [7, 5, 9, 4, 6, 5, 8][i], f = fly(gy - y - 10 + i * 6, -2.4 - h2(i, 3) * 3.4, t), X = sx + d * ((h2(i, 5) - 0.32) * 6.4) * f[1] * 0.62 + d * (f[2] ? 0 : 0); TH.put(ctx, TH.turn('yongear' + r, 12, r * 2 + 6, r * 2 + 6, f[1] * 0.2 * (i % 2 ? 1 : -1), c => cog(c, r)), X, fy - r + f[0] + max(0, t - 54) * 0.9, 1); } }); if (t < 26) for (let i = 0; i < 2; i++) { const u = (t - i * 7) / 18; if (u > 0 && u < 1) TH.oval(ctx, sx, sy - 14, 14 + 62 * out(u), 12 + 46 * out(u), i ? '#ffe9a8' : '#e8b84a', 2, { sk: u > 0.5 ? 5 : 0 }); } });
  }
  const cog = (c, r) => { c.fillStyle = '#e8b84a'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * PI / 4); c.fillRect(-1.5, -r - 1, 3, 4); c.restore(); } art.disc(c, '#e8b84a', 0, 0, r - 1); art.disc(c, '#fff0b0', -1, -1, max(1, r - 3)); art.disc(c, '#c08a28', 0, 0, max(1, r - 4)); art.disc(c, '#3a2408', 0, 0, max(1, floor(r / 4))); };
  // the anvil does not break: it falls, stands, and goes through the floor
  function anvilDown(z, x, y, ang, d, k, gy) {
    const h = max(1, gy - y - 18 * k), T = Math.sqrt(2 * h / 0.7), i0 = R(ang / (PI * 2) * 16) % 16; show(z, x, y, 86, (ctx, sx, sy, t, v) => { void v; const fy = sy + gy - y, on = t >= T, u = min(1, t / T), sink = max(0, t - 58) * 1.7; if (on) TH.cracks(ctx, sx, fy, 46 * k, c1((t - T) / 5), '#120d10', '#4a463c'); under(ctx, fy, () => blit(ctx, thing('anvil', on ? 0 : i0 / 16 * PI * 2 * (1 - u), k), sx, on ? fy - 17 * k + sink + (t - T < 3 ? 2 : 0) : sy + 0.35 * t * t, d)); if (on && t - T < 20) dust9(ctx, sx, fy - 4, 30 * k, (t - T) / 20, DUST, { n: 10, rise: 10, flat: 0.4 }); if (t > 58 && t < 82) dust9(ctx, sx, fy - 3, 22 * k, (t - 58) / 24, DUST, { n: 7, rise: 6, flat: 0.4 }); }, { tick(v) { if (!v.on && v.t >= T) { v.on = true; sfx('heavy'); sfx('land'); fx.shake(4 + 3 * k, 8); } } });
  }
  const bang = (z, x, y, k, cols) => { burst(z, x, y, { r: 20 * k, n: 12, cols, life: 18 }); fx.shake(R(5 * k), 9); G.hitstop = max(G.hitstop, k > 1 ? 9 : 5); };

  // ================= U: Parcel =================
  const VOICE = { anvil: 'block', wheel: 'swing', statue: 'heavy', clock: 'level' };
  function launch(p, z, dmg, big, up) {
    const y = Y(p), n = NAMES[y.n++ % 4], d = p.face, k = big ? 1.5 : 1, e = N.ahead(p, z, 420), y0 = p.y - (up ? 38 : 30), way = e ? max(4, abs(e.x - p.x - d * 30) / 8.6) : 0, off = e ? (e.y - 22 - y0) / way : 0, vy = abs(off) > 0.9 ? SW.clamp(off - 0.008 * way, -3.4, 4) : up ? -0.9 : -0.55, roll = n === 'wheel', gy = floorAt(z, p.x + d * 20, p.y - 6), r = 34 * k, KS = big ? [0.75, 1, 1.5] : [0.5, 0.75, 1], C = n === 'anvil' ? IRONC : n === 'statue' ? STONE : CHIP;
    const s = N.shot(p, z, STY, { x: p.x + d * 30, y: y0, vx: d * (roll ? 7.6 : 8.6), vy: roll ? min(vy, -1.2) : vy, g: roll ? 0.34 : up ? 0.03 : 0.016, life: 86, w: 48 * k, h: (roll ? 60 : 44) * k, dmg: roll ? dmg / 2 : dmg, kx: roll ? 2.6 : big ? 6.4 : 3.6, ky: roll ? -1.6 : big ? -4.6 : -2.6, stun: big ? 38 : 28, heavy: true, ghost: true, pierce: roll, rehit: roll ? 9 : 0,
      paint(ctx, x, yy, q) {
        const t = q.t, kk = KS[t < 2 ? 0 : t < 4 ? 1 : 2], a = q.ang || 0; TH.rush(ctx, x - d * 14, yy + 22 * kk, d, t, big ? 14 : 9, big ? '#ffd24a' : '#ffe9c0', { len: 54, h: 44 * kk, far: 26 });
        blit(ctx, thing(n, a - 0.8, kk), x - d * 17, yy + 1, d, 0.22); blit(ctx, thing(n, a - 0.4, kk), x - d * 9, yy, d, 0.42);
        if (big) for (const [ox, oy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [-5, 0]]) blit(ctx, thing(n, a, kk, '#ffc23c'), x + ox * d, yy + oy, d, ox < -2 ? 0.5 : 0.95); blit(ctx, thing(n, a, kk), x, yy, d);
      },
      tick(q, g, zz) {
        q.ang = (q.ang || 0) + (roll ? abs(q.vx) / (22 * k) : n === 'clock' ? 0.24 : n === 'anvil' ? 0.17 : 0.2);
        if (roll && q.y + q.vy + r > gy) { if (q.vy > 2.4) { q.vy *= -0.32; sfx('land'); fx.dust(q.x, gy, 5); fx.shake(3, 4); } else q.vy = 0; q.y = gy - r - q.vy; if (q.t % 5 === 0) fx.dust(q.x - d * 14, gy, 1); }
        if (q.hits !== (q.seen || 0)) { q.seen = q.hits; if (roll) { bang(zz, q.x + d * 14, q.y, k, C); if (q.hits >= 2) { q.rehit = 0; q.w = q.h = 0; } } }
        if (q.x < 16 || q.x > zz.pw - 16 || (!roll && q.y + 16 * k > gy && q.vy > 0)) q.end(g, zz, true);
      },
      onEnd(g, zz) {
        const x = SW.clamp(this.x + d * 6, 20, zz.pw - 20), hit = this.hits > 0; if (hit && !roll) bang(zz, x + d * 6, this.y, k, C); else fx.shake(4, 6); sfx(n === 'anvil' ? 'block' : 'shard'); sfx(n === 'clock' ? 'level' : 'heavy');
        if (n === 'anvil') anvilDown(zz, x, this.y, this.ang || 0, d, k, gy); else smash(zz, n, x, this.y, this.ang || 0, d, k, gy, { vx: hit ? 0.5 : -0.8, dust: n === 'statue' ? ['#4a463c', '#9a9688', '#d8d4c8'] : DUST });
      } });
    s.yon = n; sfx('shoot'); sfx(VOICE[n]); sfx('heavy'); fx.shake(big ? 7 : 4, 6); burst(z, p.x + d * 46, p.y - 28, { r: big ? 22 : 16, n: 10, cols: WARM, chip: 'line', life: 12, seed: 3 }); return s;
  }
  function parcel(p, z, dmg) {
    const two = awake(p), big = Y(p).big, d = p.face, end = two ? 33 : 26; sfx('swing');
    drive(p, z, end, t => {
      p.vx *= 0.7; if (!p.onGround && t < 16) p.vy = min(p.vy, 0.5); p.pose = ['yonhold', t < 7 ? 0 : t < 10 || (two && t > 15 && t < 18) ? 1 : t < 14 ? 2 : 0]; const kick = t >= 8 ? 9 * (1 - c1((t - 8) / 7)) : 0, k2 = two && t >= 16 ? 7 * (1 - c1((t - 16) / 6)) : 0;
      if (t <= 5) swingIn(p, t); else if (t > end - 5) swingIn(p, end - t, true); else hold(p, 31 - kick - k2, -27 - kick * 0.4, kick > 5 || k2 > 4 ? 15 : 0, t < 7 ? 2 : t < end - 8 ? 4 : t < end - 6 ? 2 : 0, { L: t < 8 ? 40 : t < end - 8 ? 92 : 0, w: t < 8 ? 24 : 44, seam: t === 6 ? 1 : 0, la: 1 });
      if (t === 6) sfx('charge'); if (t === 8) { Y(p).big = false; launch(p, z, big ? dmg * 1.6 : dmg, big, false); if (p.onGround) p.vx = -d * 1.6; } if (two && t === 16) launch(p, z, dmg * 0.4, false, true);
    });
  }

  // ================= S+U: Lid =================
  const keep = (p, z) => { const y = Y(p); if (y.big) return; y.big = true; sfx('charge'); fx.shake(4, 6); burst(z, p.x + p.face * 44, p.y - 27, { r: 18, n: 12, cols: WARM, chip: 'line', life: 14, seed: 5 }); };
  function lid(p, z, dmg) {
    const f0 = TH.foe(p), k0 = f0 && f0.sk, n0 = k0 ? k0.turned || 0 : 0; let got = 0; sfx('swing');
    TH.stance(p, z, { n: 28, pose: ['yonhold', 0], safe: 24,
      tick(t) { const f = TH.foe(p), q = f && f.sk; if (q && (q.turned || 0) > (q === k0 ? n0 : 0) && !got) { got = t; keep(p, z); } if (t <= 2) swingIn(p, t * 2 + 1); else if (t > 24) swingIn(p, 28 - t, true); else hold(p, 31 + (got && t - got < 4 ? -5 : 0), -27, 0, got ? (t - got < 2 ? 3 : 0) : t < 4 ? 2 : 4, { suck: !got, L: got ? 0 : 34, w: 27, seam: got ? 1 : 0 }); },
      answer(q, zz) {
        const d = q.face, hs = new Set(), two = awake(q); keep(q, zz); sfx('block'); sfx('heavy'); fx.shake(6, 8);
        drive(q, zz, two ? 34 : 26, t => {
          q.vx *= 0.6; q.pose = ['yonhold', t < 9 ? 2 : t < 15 ? 1 : 0]; const back = c1((t - 4) / 4) * 13, shove = out((t - 9) / 3) * 34, x = 31 - back + shove - c1((t - 17) / 5) * 20, big = t < 3 || (t > 10 && t < 14);
          hold(q, x + (t < 9 ? (t & 1) * 3 - 1 : 0), -27 - (t < 9 && t % 3 === 0 ? 2 : 0), t > 9 && t < 15 ? 0 : t < 9 ? 15 : 0, 0, { k: big ? 1.12 : 1, seam: 1, sm: t > 9 && t < 13 ? [[x - 14, -27, 0, 1], [x - 26, -27, 0, 1]] : null });
          if (t === 2 && N.hit(q.x + (d > 0 ? 4 : -82), q.y - 52, 78, 52, dmg * 0.35, { kx: d * 0.4, ky: -0.8, stun: 26, heavy: true, srcX: q.x })) { G.hitstop = max(G.hitstop, 6); burst(zz, q.x + d * 50, q.y - 28, { r: 14, n: 9, cols: WARM, chip: 'line', life: 12 }); }   // the lid shuts on it
          if (t === 10) { sfx('swing'); q.vx = d * 3; } if (t >= 11 && t <= 13 && N.hit(q.x + (d > 0 ? 6 : -84), q.y - 52, 78, 52, dmg * 0.7, { kx: d * 6, ky: -3, stun: 32, heavy: true, hitSet: hs, srcX: q.x })) bang(zz, q.x + d * 72, q.y - 26, 1.2, CHIP);
          if (two && t === 21) { Y(q).big = false; launch(q, zz, dmg * 0.4, true, false); } if (two && t >= 18) hold(q, 31 - (t > 20 ? 8 * (1 - c1((t - 21) / 6)) : 0), -27, 0, t < 20 || t > 29 ? 2 : 4, { L: 80, w: 40 });
        });
      } });
  }

  // ================= I: Piano =================
  const shade = (ctx, x, y, rx, ry, a) => { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a; ctx.fillStyle = '#05030a'; for (let j = -R(ry); j <= R(ry); j++) { const w = rx * Math.sqrt(max(0, 1 - j * j / (ry * ry + 0.1))); ctx.fillRect(R(x - w), R(y) + j, R(w * 2), 1); } ctx.globalAlpha = a0; };
  const DOWN = [0, 34, 88, 160, 250];
  // something enormous falls on x: a shadow first, which follows the foe until frame lock; at frame at it is there
  function drop(p, z, o) {
    const e = o.foe, gy = floorAt(z, o.x, p.y - 6), hs = new Set(), piano9 = o.what === 'piano', half = piano9 ? 46 : 30, keys = piano9 ? 24 : 0; let x = SW.clamp(o.x, 30, z.pw - 30);
    show(z, x, gy, o.at + 100, (ctx, sx, sy, t) => {
      const u = t - o.at; if (u < 0) { const q = ease(t / o.at); { const rx = lerp(6, half + 10, q), ry = lerp(2, 8, q); shade(ctx, sx, sy, rx, ry, 0.5 + 0.3 * q); TH.oval(ctx, sx, sy, rx, ry, t % 6 < 3 ? '#ffb52e' : '#ffe58a', 1, { sk: t > o.lock ? 0 : 8, a: t * 0.12 }); } if (u >= -4) { const h = DOWN[-u]; for (let i = 0; i < 12; i++) rect(ctx, i % 3 ? '#b8bcd8' : '#ffffff', sx + (h2(i, 3) - 0.5) * half * 2, sy - h - 110 - h2(i, 7) * 90, i % 3 ? 1 : 2, 60 + h2(i, 9) * 70); blit(ctx, piano9 ? piano(1) : wardrobe(15), sx, sy - h, 1); } return; }
      TH.cracks(ctx, sx, sy, half * 1.7, c1(u / 5), '#0c0810', '#4a3a34'); const sink = max(0, u - 74) * 2.2;
      if (u < 3) { TH.star(ctx, sx, sy - 34, 34, 104 - u * 12, 11, 2, WARM[0]); TH.star(ctx, sx, sy - 34, 26, 82 - u * 12, 11, 2, '#ffffff'); blit(ctx, piano9 ? piano(0) : wardrobe(0), sx, sy + 1, 1, 1, 1.1, 0.84); return; }
      if (piano9) under(ctx, sy, () => {
        blit(ctx, wreck(), sx, sy + sink + (u < 7 ? 2 : 0), 1); for (let i = 0; i < 6; i++) { const f = fly(26 + h2(i, 2) * 36, -3.4 - h2(i, 5) * 3, u - 2), s = (h2(i, 8) - 0.5) * 2, vx = (s < 0 ? -1 : 1) * (1.2 + abs(s) * 2.4), a = f[2] ? R(f[1] * 0.2) : floor(u * 0.22), q = max(0, u - 60 - i * 2) * 1.6; blit(ctx, bit([0, 1, 2, 3, 4, 3][i], a), sx + vx * f[1], sy - 9 + f[0] + q, s < 0 ? -1 : 1); }
        for (let i = 0; i < keys; i++) { const f = fly(30, -2.6 - h2(i, 12) * 5, u - 2), vx = (h2(i, 13) - 0.5) * 8, on = f[2] || (u >> 1) % 2 === i % 2, w = on ? 8 : 3, h = on ? 3 : 8, q = max(0, u - 56 - i) * 0.6; if (q > 6) continue; rect(ctx, '#0b0709', sx + vx * f[1] - 1, sy - h + f[0] - 1 + q, w + 2, h + 2); rect(ctx, i % 3 ? '#f8f3e6' : '#2a2634', sx + vx * f[1], sy - h + f[0] + q, w, h); }
        if (u < 40) for (let i = 0; i < 7; i++) { const g = out(u / 9), l = 30 + h2(i, 21) * 40, b = c1((u - 16) / 24); let px = sx + (i - 3) * 9 + 6, py = sy - 38; for (let j = 1; j <= 9; j++) { const v = j / 9, X = sx + (i - 3) * (9 + 7 * v * g) + 6 + sin(v * 8 + u * 0.5 + i) * 7 * v, Yy = sy - 38 - l * v * g + b * v * v * 60; TH.line(ctx, px, py, X, Yy, 1, j % 2 ? '#fff0b0' : '#e8b84a'); px = X; py = Yy; } }
      });
      if (u < 26) { dust9(ctx, sx - 34, sy - 5, 30, u / 26, DUST, { n: 9, rise: 14, flat: 0.5 }); dust9(ctx, sx + 34, sy - 5, 30, u / 26, DUST, { n: 9, rise: 14, flat: 0.5, seed: 1 }); }
    }, { hz: { x, half, at: o.at }, while: v => v.t > o.lock || p.state === 'cast', tick(v, g, zz) {
      const u = v.t - o.at; if (v.t < o.lock && e && !e.dead) { x += SW.clamp(e.x - x, -9, 9); v.x = SW.clamp(x, 30, zz.pw - 30); v.hz.x = v.x; } if (u === -5) sfx('dash');
      if (u >= -2 && u <= 0 && N.hit(v.x - half, gy - DOWN[-u] - 88, half * 2, 88 + (u ? 0 : 1), o.dmg, { kx: 0.6, ky: -4.2, stun: 44, heavy: true, down: true, hitSet: hs, srcX: v.x })) G.hitstop = max(G.hitstop, 9);
      if (u === 0) { sfx('explode'); sfx('heavy'); sfx('shard'); sfx(piano9 ? 'perfect' : 'block'); fx.shake(piano9 ? 13 : 9, 18); fx.debris(v.x, gy - 14, piano9 ? '#343748' : '#96592c', 10); if (!piano9) { smash(zz, 'ward', v.x, gy - 42, 0, 1, 1, gy, { vx: 0 }); burst(zz, v.x + 12, gy - 56, { r: 16, n: 12, cols: ['#3c5a6e', '#a8d0de', '#ffffff'], chip: 'line', life: 20 }); } }
    } });
  }
  function pianoFall(p, z, dmg) {
    const d = p.face, e = TH.near(p, z, 330), x = e ? e.x : p.x + d * 96, two = awake(p); sfx('charge'); drop(p, z, { what: 'piano', at: 27, lock: 16, dmg, foe: e, x }); if (two) drop(p, z, { what: 'ward', at: 42, lock: 31, dmg: dmg * 0.36, foe: e, x });
    drive(p, z, two ? 40 : 34, t => {
      p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.6); const end = two ? 40 : 34, u = t - 9, u2 = two ? t - 22 : -1; p.pose = t < 6 ? ['yonhold', 0] : u >= 0 && u < 7 || u2 >= 0 && u2 < 6 ? ['yonover', 1] : ['yonhold', 0];
      if (t <= 4) swingIn(p, t + 1); else if (t > end - 5) swingIn(p, end - t, true); else hold(p, 32, -24 + (u >= 0 && u < 4 || u2 >= 0 && u2 < 4 ? 3 : 0), t < 6 ? 14 : 12, t < 7 ? 1 : t < 9 ? 3 : t < end - 8 ? 4 : 1, { L: t > 7 && t < end - 8 ? 120 : 0, w: 34 });
      if (t === 6) { sfx('land'); fx.dust(p.x + d * 32, p.y, 6); } for (const [q, what] of [[u, 0], [u2, 1]]) if (q === 0) { sfx('shoot'); sfx('heavy'); fx.shake(5, 7); rise(p, z, what); }
    });
  }
  // out of the trunk, straight up and away: much too big for it
  const rise = (p, z, what) => { const x = p.x + p.face * 32, y = p.y - 40; show(z, x, y, 9, (ctx, sx, sy, t) => { const h = [0, 26, 74, 140, 220, 310][min(5, t)], c = what ? wardrobe(0) : piano(0), s = t < 1 ? 0.4 : t < 2 ? 0.7 : 1; for (let i = 0; i < 9; i++) rect(ctx, i % 2 ? WARM[1] : '#ffffff', sx + (h2(i, 4) - 0.5) * 70, sy - h, 1 + (i % 2), 40 + h2(i, 6) * 60); blit(ctx, c, sx, sy - h, 1, 1, s === 1 ? undefined : s, s === 1 ? undefined : s * 1.15); }); };

  // ================= S+I: Trunk Swing =================
  function swing(p, z, dmg) {
    const d = p.face, two = awake(p), A = new Set(), B = new Set(), end = 41; sfx('charge');
    drive(p, z, end, t => {
      p.vx *= 0.5; if (!p.onGround) p.vy = min(p.vy, 0.4); const u = c1((t - 8) / 20), a = t < 8 ? PI + 0.55 * ease(t / 8) : lerp(PI + 0.55, -4 * PI, 0.4 * u * u + 0.6 * u), c = cos(a), s = sin(a), r = 26 + 50 * c1((t - 5) / 6);
      if (t < 28) { hold(p, c * r, -26 + s * 9, c > 0.3 ? 0 : c < -0.3 ? 0 : s > 0 ? 1 : 15, two && t > 9 ? 4 : 0, { m: c >= 0 ? 1 : -1, front: s > 0, k: t < 8 ? 1 : s > 0.45 ? 1.15 : s < -0.45 ? 0.85 : 1, strap: t < 8 ? 8 : 1, arc: t > 9 ? [a, min(2.2, (t - 8) * 0.4), r + 4, 10] : null, L: two && t > 9 ? 40 : 0, w: 26 }); p.pose = ['yonpull', c > 0 ? 0 : 1]; }
      else if (t < 35) { hold(p, 50, -22 - (t === 28 ? 6 : 0), t < 30 ? 1 : 0, 0, { strap: t < 30 ? 2 : 9, k: t < 30 ? 1.12 : 1 }); p.pose = ['yonpull', 2]; } else swingIn(p, end - t, true);
      if (t === 9 || t === 17 || t === 23) { sfx('swing'); sfx('dash'); } if (t > 8 && t < 28 && abs(c) > 0.4) { const right = c > 0, w = 104, x0 = (right ? d : -d) > 0 ? p.x - 2 : p.x - w + 2, first = u < 0.5; if (N.hit(x0, p.y - 58, w, 56, dmg * (first ? 0.4 : 0.6), first ? { kx: 0.4, ky: -1.6, stun: 30, heavy: true, hitSet: A, srcX: p.x } : { kx: (right ? d : -d) * 6.4, ky: -4.6, stun: 40, heavy: true, down: true, hitSet: B, srcX: p.x })) { const e = z.ents[0]; bang(z, e ? e.x : p.x + d * 70, p.y - 26, first ? 1 : 1.5, CHIP); } }
      if (t === 28) { const x = p.x + d * 50; sfx('explode'); sfx('land'); fx.shake(9, 12); show(z, x, p.y, 46, (ctx, sx, sy, k) => { ctx.globalAlpha = 1 - c1((k - 30) / 16); TH.cracks(ctx, sx, sy, 50, c1(k / 5), '#120d10', '#4a3a34'); if (k < 22) dust9(ctx, sx, sy - 4, 32, k / 22, DUST, { n: 11, rise: 10, flat: 0.4 }); }); }
      if (two && t >= 14 && t < 26 && t % 2 === 0) fling(p, z, (t - 14) / 2); if (two && (t === 32 || t === 33)) N.hit(p.x - 170, p.y - 130, 340, 130, dmg * 0.32, { kx: 1, ky: -3, stun: 30, heavy: true, hitSet: Y(p).fl || (Y(p).fl = new Set()), srcX: p.x }); if (t === 40) Y(p).fl = null;
    });
  }
  // what flies out of the open trunk while it goes round
  const fling = (p, z, i) => { const s = i % 2 ? -1 : 1, d = p.face * s, n = NAMES[(i * 3 + 1) % 4], gy = floorAt(z, p.x, p.y - 6), k = i % 3 ? 0.5 : 0.75, vx = 3.4 + h2(i, 6) * 4.6; show(z, p.x + d * 60, p.y - 30, 58, (ctx, sx, sy, t) => { const fy = sy + gy - (p.y - 30 + (gy - p.y)), f = fly(30, -3.2 - h2(i, 4) * 2.2, t), a = (f[2] ? f[1] : t) * 0.24; under(ctx, sy + 30, () => blit(ctx, thing(n, a, k), sx + d * vx * f[1] * 0.8, sy + 30 - 13 * k * 1.4 + f[0] + max(0, t - 40) * 2, d)); void fy; }); };

  const SIG = 52;
  // ================= W+O: Put Away =================
  function putAway(p, z, dmg) {
    const d = p.face, hs = new Set(); sfx('swing');
    drive(p, z, 34, t => {
      p.vx = t > 8 && t < 14 ? d * 4.4 : p.vx * 0.55; if (!p.onGround && t < 16) p.vy = min(p.vy, 0.5); p.pose = ['yonhold', t < 9 ? 0 : t < 17 ? 1 : 0]; const reach = t < 9 ? -6 * c1((t - 5) / 3) : 12 * c1((t - 8) / 3) - 12 * c1((t - 17) / 5);
      if (t <= 4) swingIn(p, t + 1); else if (t > 29) swingIn(p, 34 - t, true); else hold(p, 31 + reach, -26 - (t < 9 ? 3 : 0), t < 9 ? 15 : 0, t < 6 ? 2 : t < 15 ? 4 : t === 15 ? 2 : 0, { L: t > 5 && t < 15 ? 66 : 0, w: 40, suck: t > 6 && t < 15, k: t > 14 && t < 18 ? 1.12 : 1 });
      if (t === 7) sfx('charge'); if (t === 9) sfx('dash'); if (t >= 11 && t <= 14) N.hit(p.x + (d > 0 ? 4 : -72), p.y - 52, 68, 52, dmg * 0.4, { kx: 0, ky: -1, stun: 40, heavy: true, hitSet: hs, srcX: p.x }); if (t === 16) { sfx('block'); fx.shake(5, 6); burst(z, p.x + d * 60, p.y - 26, { r: 12, n: 8, cols: DUST, life: 12 }); }
    });
  }
  // the throw. Where the trunk is at frame t: [x, y, turn, lid]
  const HOPS = [13, 18, 23], hop = t => { for (const h of HOPS) if (t >= h && t < h + 5) return sin((t - h + 0.5) / 5 * PI); return 0; };
  const packAt = t => {
    if (t < 5) return [30, -26, 0, 4]; if (t < 9) return [30, -26 + (t - 5), [15, 14, 13, 12][t - 5], 0]; if (t < 30) { const h = hop(t); return [30 + (h ? (t & 1) * 4 - 2 : 0), -22 - 8 * h, h > 0.3 ? (t % 6 < 3 ? 13 : 11) : 12, h > 0.5 ? 1 : 0]; }
    if (t < 34) { const u = ease((t - 30) / 4); return [lerp(30, 2, u), lerp(-22, -82, u), 12, 0]; } if (t < 40) { const u = ease((t - 34) / 6); return [lerp(2, -34, u), lerp(-82, -74, u), R(lerp(12, 4, u)), 0]; } return [-34 + (t % 4 < 2 ? 1 : -1) * (t < 46 ? 2 : 0), -74 + (t % 3), 4, t === 40 ? 2 : 4];
  };
  const packPose = t => (t < 7 ? ['yonhold', 1] : t < 34 ? ['yonover', 0] : ['yonover', 0, -1]);
  const PACK = {
    body(q) { const t = q.t; if (t < 5) { const u = c1(t / 5); return { sx: 1 - u * 0.7, sy: 1 - u * 0.62, rot: u * 1.4 }; } return t < 41 ? { hide: true } : { rot: min(1.5, -2.6 + (t - 41) * 0.5) }; },
    front(ctx, q) {
      const t = q.t, f = q.f, p = q.h.a.p, [x, y, a, o] = packAt(t), X = q.PX + x * f, Yy = q.PY + y, two = awake(p), h = hop(t), wa = a / 16 * PI * 2, wd = f > 0 ? wa : PI - wa;
      if (t < 5) { light(ctx, X + 14 * f, Yy, wd, 60 - t * 6, 34, 1, SW.frame); } if (t >= 40) light(ctx, X, Yy + 14, PI / 2, 74, 34, 1, SW.frame);
      blit(ctx, trunk(a, o, t === 5 || t === 6 || h > 0.4 ? 1.12 : 1, 0), X, Yy, f); if (t === 5 || t === 6) { TH.star(ctx, X + 16 * f, Yy, 8, 34, 9, 1, WARM[0]); TH.star(ctx, X + 16 * f, Yy, 6, 24, 9, 1, '#ffffff'); }
      if (t > 6 && t < 40) seam(ctx, X, Yy, f, a, 1, SW.frame, h > 0.2 ? 1 : 0.3);
      if (t >= 7 && t < 31) { const j = c1((t - 7) / 5), off = c1((t - 27) / 4), up = t < 12 ? -26 * sin(j * PI) : 0, hx = lerp(0, 30, j) * (1 - off), hy = lerp(0, -28, j) * (1 - off) + up - (t < 30 ? 13 * h : 0); art.draw(ctx, two ? 'yon_aw' : 'yon', t < 12 ? 'jump' : t > 27 ? 'fall' : 'yonsit', t >= 12 && t <= 27 && h > 0.25 ? 1 : 0, q.PX + hx * f, q.PY + hy, f < 0); }
      if (h > 0.2) for (let i = 0; i < 6; i++) { const b = i / 6 * PI * 2 + t, r = 34 + 12 * h; rect(ctx, i % 2 ? '#ffffff' : WARM[0], X + cos(b) * r, Yy + sin(b) * r * 0.8, 3, 3); }
      if (two && t >= 49) { const u = c1((t - 49) / 9), ax = q.PX + lerp(-34, -50, u) * f, ay = lerp(q.PY - 66, q.PY - 26, u * u); shade(ctx, q.PX - 50 * f, q.PY + 1, 14 + 26 * u, 4, 0.55); for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? '#ffffff' : '#aebdd4', ax + (h2(i, 4) - 0.5) * 54, ay - 60 - h2(i, 5) * 30, 1 + (i % 2), 40); blit(ctx, thing('anvil', 0, t < 51 ? 0.75 : 1.5), ax, ay, 1); }
      if (t >= 41 && t < 50) for (let i = 0; i < 5; i++) { const u = c1((t - 41 - i) / 8); if (u > 0 && u < 1) rect(ctx, ['#f8f3e6', '#c8683c', '#ffd24a'][i % 3], X + (h2(i, 3) - 0.5) * 30, Yy + 18 + u * u * 54, 3, 2); }
    },
    catch() { sfx('heavy'); sfx('charge'); }, tick() { sfx('heavy'); sfx('block'); fx.shake(6, 7); },
    out(q) {
      const h = q.h, p = h.a.p, z = V.zone, x = h.qx, gy = h.fy, two = awake(p), k = two ? 1.5 : 1; sfx('explode'); fx.shake(two ? 13 : 9, 13); burst(z, x, gy - 6, { r: 26 * k, n: 14, cols: DUST, life: 20, flat: 0.45, up: 10 }); show(z, x, gy, 40, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 26) / 14); TH.cracks(ctx, sx, sy, 44 * k, c1(t / 5), '#120d10', '#4a3a34'); }); if (two) { sfx('block'); anvilDown(z, x, gy - 26, 0, 1, 1.5, gy); }
    }
  };

  // ================= the third of the four: he hits with what he carries; and what he is =================
  const fin = (p, z, d) => { const f = p.face; Y(p).fin = SW.frame; sfx('heavy'); sfx('land'); fx.shake(6, 9); burst(z, p.x + f * 44, p.y - 22, { r: 20, n: 11, cols: CHIP, life: 16 }); N.hit(p.x + (f > 0 ? 2 : -58), p.y - 50, 56, 50, R(d * 0.7), { kx: f * 5.6, ky: -3.4, stun: 32, heavy: true, srcX: p.x }); };
  const trait = {
    spd: p => (heavy(p) ? 0.9 : 1),
    hurt(p, atk) {
      const y = Y(p), f = TH.foe(p), sx = atk.srcX !== undefined ? atk.srcX : f ? f.p.x : p.x + p.face; let r = null; if (p.state === 'ult' || p.state === 'awaken') return null;
      if ((sx - p.x) * p.face < -3 && !y.hold && !grip(p) && atk.dmg) { y.knock = SW.frame; sfx('block'); fx.spark(p.x - p.face * 26, p.y - 32, '#ffd890', 7, 2.2); r = Object.assign({}, atk, { dmg: max(1, R(atk.dmg * 0.5)) }); }   // on the trunk
      if (heavy(p)) r = Object.assign({}, r || atk, { kx: 0.001, ky: -0.001, launch: false, down: false }); return r;
    },
    after(p) { if (heavy(p) && p.state !== 'ult') { p.vx = 0; if (p.onGround) p.vy = 0; } },
    tick(p, g, z) {
      const y = Y(p), h = grip(p); if (y.hold && ++y.hold.age > 3) y.hold = null; y.inside = h && h.t > 4 && h.t < 41 ? 1 : 0; if (p.thSt && p.state !== 'cast') p.thSt = null; void z;
      if (heavy(p) && p.state === 'run' && p.onGround) { const s = (p.t >> 3) & 1; if (s !== y.step) { fx.dust(p.x, p.y, 3); if (s) { fx.shake(2, 3); sfx('land'); } } y.step = s; }
    }
  };
  // he goes down, and it stays where it falls
  const _die = P.die; P.die = function () {
    const f = G.scene === 'vs' && V.f ? TH.fOf(this) : null, r = _die.apply(this, arguments); if (f && f.hero === 'yon' && V.zone) { const p = this, z = V.zone, d = p.face, x = p.x - d * 20, y0 = p.y - 32, gy = floorAt(z, x, p.y - 8); unbound(show)(z, x, y0, 260, (ctx, sx, sy, t) => { const q = fly(gy - y0 - 23, -2.6, t), X = sx - d * min(22, q[1] * 0.7), Yy = sy + gy - y0 - 23 + q[0]; if (q[2]) light(ctx, X - d * 12, Yy, d > 0 ? PI : 0, 40, 26, 0.55, t); blit(ctx, trunk(q[2] ? 0 : (t >> 1) % 16, q[2] ? 3 : 0, 1, q[2] ? 1 : 0), X, Yy, -d); }, { tick(v) { if (v.t === 24) { sfx('land'); sfx('heavy'); fx.shake(4, 8); fx.dust(x, gy, 8); } } }); } return r;
  };

  // ================= EVERYTHING HE CARRIES =================
  // the game stamps a hero's emblem on every hit (js/skill-show.js, loaded later), as large as his trunk: his is a small brass plate, so that the thing that struck stays in sight
  addEventListener('load', () => { const _onHit = G.onHit; G.onHit = function () { const r = _onHit.apply(this, arguments); for (const q of fx.list) if (q.k === 'SHH' && q.id === 'yon') q.r = min(q.r, 13); return r; };  const _fd = fx.draw; fx.draw = function () { const L = fx.list; for (let i = L.length - 1; i >= 0; i--) if (L[i].id === 'yon' && L[i].k === 'KPM') L.splice(i, 1); return _fd.apply(this, arguments); }; });   // the trunk is the big thing when he moves, no burst of blades over it
  const LEN = 224, FIN = 160, OPEN = 36, SHUT = 200, WAVE = 124;
  function street(p, z, foes, dmg) { if (N.every(p, 100, 148, 12)) { foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); G.hitstop = 0; } void z; }
  // house, x, floor, size, the tick it stands. The near row first, then the town behind it, up the hill
  const TOWN = [[1, 172, 206, 1, 50], [3, 262, 208, 1, 58], [5, 354, 206, 1, 66], [2, 446, 208, 1, 74], [4, 132, 158, 0.7, 82], [0, 204, 154, 0.7, 87], [2, 276, 158, 0.7, 92], [5, 348, 154, 0.7, 97], [1, 420, 158, 0.7, 102], [3, 480, 154, 0.7, 106], [0, 96, 112, 0.5, 108], [3, 152, 108, 0.5, 110], [1, 208, 112, 0.5, 112], [4, 262, 108, 0.5, 114], [2, 318, 112, 0.5, 116], [0, 372, 108, 0.5, 118], [5, 428, 112, 0.5, 120]];
  // the street as a wave: where each of eight houses stands on it, and which way its roof points
  const CREST = [[58, 196, -0.8], [84, 154, -0.62], [114, 116, -0.42], [152, 84, -0.18], [200, 64, 0.22], [250, 66, 0.72], [292, 90, 1.3], [314, 130, 1.9]];
  const POP = [[1.3, 0.12], [1.22, 0.5], [1.04, 0.92], [0.92, 1.2], [0.95, 1.14], [1.02, 0.96], [1.05, 0.9], [1.02, 0.98], [0.99, 1.03], [1, 1]];
  const sky = () => TH.pic('yonsky', 500, 216, c => {
    [['#171230', 0], ['#221840', 34], ['#33204a', 66], ['#4e2a4c', 96], ['#7a3a46', 124], ['#b05a40', 150], ['#f09a4a', 172], ['#ffd07a', 186]].forEach(([k, y]) => { c.fillStyle = k; c.fillRect(-250, y - 108, 500, 216); });
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 3 ? '#cbb8e8' : '#ffffff'; c.fillRect(R(h2(i, 3) * 490 - 245), R(h2(i, 4) * 80 - 106), 1, 1); }
    for (let i = 0; i < 14; i++) { const x = -250 + i * 38 + h2(i, 7) * 10, w = 26 + h2(i, 8) * 14, h = 26 + h2(i, 9) * 22, b = 108; c.fillStyle = '#2b1a34'; c.fillRect(R(x), R(b - h), R(w), h); c.beginPath(); c.moveTo(x - 4, b - h); c.lineTo(x + w * (0.4 + h2(i, 2) * 0.3), b - h - 16 - h2(i, 1) * 10); c.lineTo(x + w + 4, b - h); c.fill(); if (i % 2) { c.fillStyle = '#ffb84a'; c.fillRect(R(x + 7), R(b - h + 7), 3, 4); } }
  }, { outline: false });
  const road = () => TH.pic('yonroad', 500, 80, c => { c.fillStyle = '#241a22'; c.fillRect(-250, -40, 500, 80); let y = -40, n = 0; for (const h of [4, 5, 6, 8, 10, 12, 15, 20]) { const w = h * 1.9; for (let x = -262 + (n % 2) * w / 2, i = 0; x < 250; x += w, i++) { const k = h2(i, n); c.fillStyle = k < 0.3 ? '#4a3a40' : k < 0.75 ? '#57454a' : '#6a5452'; c.fillRect(R(x), y, max(2, R(w) - 1), h - 1); c.fillStyle = k < 0.5 ? '#7c625c' : '#8c6e60'; c.fillRect(R(x), y, max(1, R(w) - 2), 1); } y += h; n++; } }, { outline: false });
  const film = AP => {
    const W = SW.W, H = SW.H, TX = 92, TY = 240, EX = 318, EY = 250;   // his trunk and the enemy in that street
    const huge = () => house(1, 1, 1.9, 2);
    // a small folded house on its way between the trunk and its place (u 0 at the trunk)
    const post = (ctx, X, d, i, k, x, y, u) => { const q = ease(u); blit(ctx, house(i, 1, k), X(lerp(TX, x, q)), lerp(TY - 24, y, q) - sin(u * PI) * 76, d, 1, 0.14 + 0.34 * u, 0.14 + 0.3 * u); };
    const town = (ctx, s, X, d, from, to) => { for (let n = from; n < to; n++) { const [i, x, y, k, t0] = TOWN[n], a = s - t0, g = s - (FIN + 13 + (TOWN.length - n) * 1.2); if (a < -9) continue; if (n < 8 && s >= WAVE && s < FIN + 13) continue; if (g > 12) continue; if (g > 0) { if (g > 4) post(ctx, X, d, i, k, x, y, 1 - (g - 4) / 8); else blit(ctx, house(i, 1, k), X(x), y, d, 1, 1 + g * 0.07, 1 - g * 0.21); continue; } if (a < 0) { post(ctx, X, d, i, k, x, y, (a + 9) / 9); continue; } const q = POP[min(9, a)], tr = s > WAVE - 6 && s < FIN + 6 ? (s + n) % 2 : 0; blit(ctx, house(i, a > 11 && !(a < 15 && a % 2) ? 1 : 0, k), X(x) + tr, y, d, 1, q[0], q[1]); if (a < 12 && k > 0.6) dust9(ctx, X(x), y - 4, 40 * k, a / 12, DUST, { n: 9, rise: 6, flat: 0.35 }); } };
    // the road stands up with its houses on it and leans over
    const wave = (ctx, s, X, d) => {
      const u = ease((s - WAVE) / 24), f = inn((s - 147) / (FIN - 147)), at = j => { const c = CREST[j], n = TOWN[7 - j], flat = [n[1], n[2]]; return [lerp(flat[0], c[0], u) + f * (30 + j * 9), lerp(flat[1], c[1], u) + f * f * (12 + j * 13), c[2] * u + f * 0.5]; };
      const L = []; for (let j = 0; j < 8; j++) L.push(at(j)); L.unshift([20 + f * 16, 262, -1]); const P2 = L.map(q => [X(q[0]), q[1]]);
      for (const [w, c, o] of [[24, '#120c12', 5], [18, '#3c2c34', 2], [9, '#6a5452', 0]]) for (let i = 0; i + 1 < P2.length; i++) TH.line(ctx, P2[i][0], P2[i][1] + o, P2[i + 1][0], P2[i + 1][1] + o, w, [c]);
      for (let j = 0; j < 8; j++) { const n = TOWN[7 - j], q = L[j + 1], a = R(q[2] * 8 / PI) / 8 * PI; ctx.save(); ctx.translate(R(X(q[0])), R(q[1])); ctx.scale(d, 1); ctx.rotate(a); ctx.imageSmoothingEnabled = false; blit(ctx, house(n[0], 1, n[3]), 0, 2, 1); ctx.restore(); }
      for (let i = 0; i < 16; i++) { const v = (h2(i, 5) + s * 0.05) % 1, j = 1 + floor(h2(i, 6) * 7), q = L[j]; rect(ctx, i % 3 ? '#8c6e60' : '#ffd24a', X(q[0] + (h2(i, 8) - 0.3) * 40), q[1] + v * 90, 2 + (i % 3), 2 + (i % 2)); }
    };
    function scene(ctx, s, p, T) {
      const d = p.face, X = x => (d > 0 ? x : W - x), q = TH.snap(T), post2 = s >= FIN, gone = c1((s - (FIN + 13)) / 22), qk = post2 && s < FIN + 12 ? 12 - (s - FIN) : s > WAVE && s < FIN ? 1 : 0; ctx.save(); ctx.translate(qk ? (s * 7 % 5 - 2) * qk / 5 : 0, qk ? (s * 5 % 5 - 2) * qk / 6 : 0);
      TH.put(ctx, sky(), W / 2, 108, d); town(ctx, s, X, d, 10, 17); town(ctx, s, X, d, 4, 10); TH.put(ctx, road(), W / 2, 234, d); town(ctx, s, X, d, 0, 4);
      const lamp = s - 62, back = s - (FIN + 20); if (lamp >= 0 && back < 4) { const k = POP[min(9, lamp)]; if (lamp > 9) { ctx.globalAlpha = 0.24; poly(ctx, '#ffd24a', [[X(222) - 5, 148], [X(222) + 5, 148], [X(222) + 40, 226], [X(222) - 40, 226]]); ctx.globalAlpha = 1; } blit(ctx, lamppost(lamp > 9), X(222), 228, d, 1, k[0], back > 0 ? 1 - back * 0.24 : k[1]); }
      const w = s - 76; if (w >= 0 && w < 62) { const x = TX + 14 + w * 6.6, y = 228 - (w < 9 ? sin(w / 9 * PI) * 34 : abs(sin(w * 0.32)) * 9 * (1 - c1(w / 34))); blit(ctx, thing('wheel', w * 0.3, 1), X(x), y - 8, d); if (w > 8) dust9(ctx, X(x - 24), 252, 12, (w % 10) / 10, DUST, { n: 5, rise: 6, flat: 0.5 }); }
      const pn = s - 90; if (pn >= 0 && back < 3) { const h = pn < 6 ? [240, 180, 124, 74, 32, 6][pn] : 0; blit(ctx, piano(pn > 6 && pn < 12 ? 1 : 0), X(400), 248 - h, d, 1, 0.9, pn > 5 && pn < 9 ? 0.78 : 0.9); if (pn > 5 && pn < 24) dust9(ctx, X(400), 246, 44, (pn - 5) / 19, DUST, { n: 12, rise: 10, flat: 0.4 }); }
      if (s >= WAVE && s < FIN + 13) wave(ctx, min(s, FIN), X, d);
      const sh = c1((s - WAVE) / 30); if (s < FIN + 26) { shade(ctx, X(EX), EY + 1, 12 + 58 * sh * (post2 ? 1 - gone : 1), 3 + 7 * sh, 0.5); if (!post2 || s > FIN + 20) TH.stamp(ctx, q, X(EX) + (sh > 0.3 ? s % 2 : 0), EY, null, { d: -d }); }
      if (s >= FIN - 5 && s < FIN + 26) {   // the last house
        const u = c1((s - FIN + 5) / 5), g = s - (FIN + 15), hs = huge(), y = lerp(-70, EY + 10, u * u); if (post2 && g <= 0) { TH.star(ctx, X(EX), EY - 20, 70, 260 - (s - FIN) * 14, 17, 2, '#ffb52e'); TH.star(ctx, X(EX), EY - 20, 50, 190 - (s - FIN) * 14, 17, 2, '#fff6d0'); }
        if (g <= 0) blit(ctx, hs, X(EX - 44), y, d); else { const v = c1(g / 10); blit(ctx, hs, X(lerp(EX - 44, TX, ease(v))), lerp(EY + 10, TY - 20, v) - sin(v * PI) * 60, d, 1, max(0.08, 1 - v), max(0.08, 1 - v)); }
        if (post2) { TH.cracks(ctx, X(EX), EY + 4, 200, c1((s - FIN) / 6) * (1 - gone), '#0c0810', '#ffd24a'); if (s < FIN + 24) { for (const [o, r, sd] of [[-104, 40, 0], [-58, 30, 2], [66, 34, 1], [112, 40, 3]]) dust9(ctx, X(EX + o), EY + 2, r, (s - FIN) / 24, DUST, { n: 9, rise: 22, flat: 0.5, seed: sd }); } for (let i = 0; i < 22; i++) { const t = s - FIN, f = fly(10, -3 - h2(i, 4) * 6, t); if (t > 30) break; const x = X(EX) + (h2(i, 5) - 0.5) * 17 * f[1]; rect(ctx, '#120c12', x - 1, EY + f[0] - 7, 9, 7); rect(ctx, ['#8c6e60', '#c8683c', '#6a5452', '#ffd24a'][i % 4], x, EY + f[0] - 6, 7, 5); } }
      }
      // he and it, in front of everything
      const act = s >= WAVE && s < FIN + 6, sit = s < WAVE ? ['yonhold', 0] : act ? ['yonhold', 1] : ['yonover', 0], beat = TOWN.some(t => s - t[4] >= -9 && s - t[4] < -6); light(ctx, X(TX), TY - 40, -PI / 2, 128 + 30 * (beat ? 1 : 0), 56, s > 106 ? 0.5 : 0.75, s); blit(ctx, trunk(12, 4, beat ? 1.12 : 1, 0), X(TX), TY - 22, d); art.draw(ctx, p.awakeT > 0 ? 'yon_aw' : 'yon', sit[0], sit[1], X(TX - 40), TY + 2, d < 0);
      for (let i = 0; i < 20; i++) { const v = (h2(i, 3) + s * (0.004 + h2(i, 9) * 0.004)) % 1, x = (h2(i, 4) * W + sin(s * 0.05 + i) * 14 + s * 0.7) % W, a = (s + i * 5) >> 3 & 1; rect(ctx, ['#c8683c', '#e8a83c', '#8a3a28'][i % 3], x, v * H, a ? 3 : 2, a ? 2 : 3); }   // dry leaves
      ctx.restore();
    }
    // the edge of what the trunk lets out: jagged, from the middle of the screen; r how far
    const hole = (r, s) => { const L = []; for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, q = r * (i % 2 ? 0.72 : 1) * (0.86 + 0.28 * h2(i, s >> 1)); L.push([W / 2 + cos(a) * q, H / 2 + sin(a) * q * 0.8]); } return L; };
    return {
      len: LEN, fin: FIN, bu: 100, own: FIN, cu0: 12, cu1: 34, c: ['#ffd24a', '#c8683c', '#5a2c16', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [6, 2.2, 0.9, 'hero', 14, -26], [12, 2.9, 1, 'hero', 22, -24], [34, 3.1, 1, 'hero', 28, -26], [44, 2.4, 0.5, 'hero', 28, -26], [SHUT - 12, 2.2, 0.5, 'hero', 28, -26], [SHUT + 8, 2.2, 0.8, 'hero', 16, -26], [LEN - 4, 1, 0, 'hero']]),
      card: AP.card({ from: 12, to: 36, c1: '#ffd24a', c2: '#5a2c16', tag: 'THE THORN KING', glyph(ctx, x, y) { blit(ctx, trunk(0, 0, 0.5, 0), x, y, 1); } }),
      every(s, { p }) {
        const d = p.face; void d; if (s < 10) { if (s > 2) swingIn(p, s - 3); } else if (s < OPEN) hold(p, 33, -22 + (s === 10 ? 2 : s === 18 || s === 26 ? -1 : 0) - (s > 28 ? s % 2 : 0), 12, 0, { seam: s < 18 ? 0 : s < 26 ? 0.5 : 1, k: s > 32 ? 1.12 : 1 }); else if (s < SHUT) hold(p, 33, -22, 12, 4, { L: 120, w: 60 }); else if (s < LEN - 9) hold(p, 33, -22 + (s === SHUT ? 2 : 0), 12, 0); else swingIn(p, LEN - 4 - s, true);
        if (s === 4) sfx('swing'); if (s === 10) { sfx('heavy'); sfx('land'); fx.shake(7, 10); fx.dust(p.x + p.face * 33, p.y, 10); } if (s === 18 || s === 26) { sfx('select'); sfx('block'); fx.shake(2, 4); } if (s === 28) sfx('charge'); if (s === OPEN) { sfx('explode'); sfx('perfect'); fx.shake(10, 14); }
        TOWN.forEach(t => { if (s === t[4]) { sfx(t[3] > 0.9 ? 'heavy' : 'land'); fx.shake(t[3] > 0.9 ? 5 : 2, 5); } if (s === t[4] - 9 && t[3] > 0.6) sfx('swing'); }); if (s === 96) { sfx('explode'); sfx('shard'); fx.shake(8, 10); } if (s === WAVE) { sfx('roar'); sfx('charge'); fx.shake(6, 34); } if (s === FIN - 6) sfx('dash'); if (s > FIN + 14 && s < SHUT - 6 && s % 5 === 0) sfx('back'); if (s === SHUT) { sfx('heavy'); sfx('block'); fx.shake(6, 8); fx.dust(p.x + p.face * 33, p.y, 8); }
      },
      build() {}, finish({ p, cx, gy }) { AP.stop(12); fx.shake(20, 32); sfx('explode'); sfx('heavy'); sfx('shard'); sfx('perfect'); AP.fx({ x: cx, y: gy, life: 60, draw(ctx, q, x, y, t) { ctx.globalAlpha = 1 - ease((t - 0.7) / 0.3); TH.cracks(ctx, x, y, 90, 1, '#120d10', '#4a3a34'); } }); void p; },
      pose(s) { return s < 9 ? ['yonhold', 0] : s < OPEN ? ['yonkneel', s === 18 || s === 19 || s === 26 || s === 27 ? 1 : 0] : s < SHUT - 2 ? ['yonover', 0] : s < SHUT + 6 ? ['yonpress', 0] : ['yonhold', 0]; },
      look(s, { p, T }) {
        const L = {}; if (s >= 20 && s < OPEN) L.vig = 0.6 * c1((s - 20) / 10);
        L.draw = ctx => {
          if (s >= OPEN && s < SHUT) {
            const r = s < 46 ? 26 + 460 * inn((s - OPEN) / 9) : s > SHUT - 9 ? 24 + 420 * c1((SHUT - s) / 9) : 0; if (r) { poly(ctx, '#ffb52e', hole(r * 1.24, s)); poly(ctx, '#fff6d0', hole(r * 1.1, s)); }
            if (s >= 39) { ctx.save(); if (r) { ctx.beginPath(); (s < 46 ? hole(r * 0.8, s) : hole(r, s)).forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](R(v[0]), R(v[1]))); ctx.closePath(); ctx.clip(); } scene(ctx, s, p, T); ctx.restore(); }
          }
          if (s >= SHUT + 6 && s < LEN - 3) SW.text(ctx, '"Sorry."', W / 2, 44, '#ffffff', { align: 'center', scale: 2 });
        };
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'gold'; return L;
      }
    };
  };

  // ================= who he is =================
  // (Unpacked: the anvil comes out after you, and the throw ends under it)
  const THROW1 = { look: 'yonPack', len: 50, path: [[4, 30, 14], [29, 30, 8], [34, 2, 64], [40, -34, 60], [42, -36, 54], [48, -48, 0], [50, -52, 5]], tick: [13, 18, 23], go: [-4.6, 3.6], slam: 2, dmg: SIG, pose: packPose }, THROW2 = Object.assign({}, THROW1, { len: 59, path: THROW1.path.slice(0, 5).concat([[48, -48, 0], [59, -50, 0]]), tick: [13, 18, 23, 48], slam: 3, dmg: 80 });
  const now = () => { const L = (V.f || []).filter(f => f && f.p && f.hero === 'yon'); return L.length > 0 && awake((L.length > 1 && L.find(f => f.state === G.state) || L[0]).p); };
  const RIG = { head: 'yon', sc: SCALE, limb: 4, bulk: 10, trailLen: 1, trailW: 1, c: { skin: '#e0b48e', hair: '#3a2418', top: '#494658', arm: '#56536a', fore: '#56536a', hand: '#e0b48e', pants: '#2a2734', boots: '#6a4428', belt: '#8a5a30', chest: '#6a6680', trail: '#2e2c3a', acc: '#2c2936', eye: '#1a1420', white: '#ffffff' } };
  TH.hero('yon', {
    hero: { name: 'Yon', alias: 'The Porter', title: 'The Second Counted', energy: 'Baggage', color: '#b07a48', colorHi: '#ffe0a0', element: 'Trunk', sig: 'Put Away', combo: 'heavy', route: 'kael', pitch: 0.8, trait: 'porter', blurb: 'All that is left of his town is on his back.\nHe is sorry about the piano.' },
    style: { name: STY, def: { c: ['#c8683c', '#ffd24a', '#5a3a22'], shape: 'leaf', g: 0.05, spd: 1.6, life: 24, drag: 0.95, sway: 0.5 } },
    moves: {
      u: { id: 'yon_parcel', name: 'Parcel', dmg: 17, desc: 'An anvil, a ship\'s wheel, a stone lion, a clock. Always in that order.', cast: parcel },
      su: { id: 'yon_lid', name: 'Lid', dmg: 16, desc: 'He holds the trunk open. What flies in comes back out with the next parcel, bigger.', cast: lid },
      i: { id: 'yon_piano', name: 'Piano', dmg: 36, desc: 'First the shadow. Then the piano.', cast: pianoFall },
      si: { id: 'yon_swing', name: 'Trunk Swing', dmg: 48, desc: 'By its strap, all the way round. Behind him is no safer.', cast: swing },
      sig: { id: 'yon_away', name: 'Put Away', dmg: SIG, desc: 'In you go. He sits on the lid until it shuts, and tips you out behind him.', cast: putAway },
      ult: { id: 'everything_he_carries', name: 'Everything He Carries', dmg: 5, desc: 'The trunk falls open. The street he comes from stands up, house by house, and goes over you.', fn: street }
    },
    mode: ['load_form', 'Heavy Load'], awaken: ['unpacked', 'Unpacked', 'Awakening: +40% damage and super armour for 15 s. The trunk stays open, and every skill takes out a second thing.'], trait, fin, draw, film,
    lines: [['There.', 'はい。', 'Listo.', '好了。'], ['Put away.', '片付けました。', 'Guardado.', '收好了。'], ['Sorry.', 'すみません。', 'Perdón.', '抱歉。']],
    rig: RIG, borrow: 'thorne',
    look: {
      kinds: 'RCP-G', chain: 'palm push stomp slam', matter: 'steel', form: 'floor', swing: 'stomp', pose: 'planted', weight: '21323', ultForm: 'pillar', bal: [1.67, 1.38],
      motifs: { yon_parcel: 'throw', yon_lid: 'summon', yon_piano: 'ground', yon_swing: 'burst' },
      emblem: [[1, TH.po('-7,-10 7,-10 9.4,-7 9.4,4.4 0,11 -9.4,4.4 -9.4,-7')], [2, TH.po('-6,-8.4 6,-8.4 7.8,-6 7.8,3.6 0,8.8 -7.8,3.6 -7.8,-6')], [3, TH.po('-5.4,-7.4 5.4,-7.4 6.6,-5.8 -6.6,-5.8')], [1, TH.di(3, 0, -2)], [1, TH.po('-1.4,-1 1.4,-1 2.8,5 -2.8,5')]],   // the brass plate of the lock
      own: { 2: ['bronze', '#c8923c'], 3: ['gold', '#ffd24a'] }, debris: [['link', 'bronze', '#c8923c'], ['splinter', 'wood', '#96592c'], ['bolt', 'bronze', '#a87a34']],
      stage: { em: 'lantern', sk: 'alleys', dr: 'leaf', top: '#171230', hor: '#8c4440', open: 'rise' }, blow: { a: 'fall', b: 'pillar', z: 1 },
throws: { 4: Object.assign(() => (now() ? THROW2 : THROW1), { live: true }) }, grabs: { yonPack: free(PACK) },
      words: ['"Sorry."']
    },
    tr: {
      'The Porter': ['El Porteador', '搬运工'], 'The Second Counted': ['El Segundo Contado', '第二位被点数者'], 'Baggage': ['Equipaje', '行李'], 'Trunk': ['Baúl', '行李箱'],
      'All that is left of his town is on his back.': ['Lleva a la espalda todo lo que queda de su pueblo.', '家乡剩下的一切，都在他背上。'], 'He is sorry about the piano.': ['Lamenta lo del piano.', '钢琴的事，他很抱歉。'],
      'Parcel': ['Paquete', '包裹'], 'An anvil, a ship\'s wheel, a stone lion, a clock. Always in that order.': ['Un yunque, un timón, un león de piedra, un reloj. Siempre en ese orden.', '铁砧、船舵、石狮、座钟。顺序永远不变。'],
      'Lid': ['Tapa', '箱盖'], 'He holds the trunk open. What flies in comes back out with the next parcel, bigger.': ['Sostiene el baúl abierto. Lo que entra vuelve a salir con el siguiente paquete, más grande.', '他把箱子敞开。飞进去的东西，会随下一件包裹变大飞出来。'],
      'Piano': ['Piano', '钢琴'], 'First the shadow. Then the piano.': ['Primero la sombra. Luego el piano.', '先是影子，然后是钢琴。'], 'Trunk Swing': ['Molinete de Baúl', '抡箱'], 'By its strap, all the way round. Behind him is no safer.': ['Por la correa, una vuelta entera. Detrás de él tampoco estás a salvo.', '抓住背带抡上一整圈。站在他身后也不安全。'],
      'Put Away': ['A Guardar', '收纳'], 'In you go. He sits on the lid until it shuts, and tips you out behind him.': ['Adentro. Se sienta en la tapa hasta que cierra, y te vuelca a su espalda.', '进去吧。他坐在箱盖上把它压紧，再把你倒在身后。'],
      'Everything He Carries': ['Todo lo que Carga', '他背负的一切'], 'The trunk falls open. The street he comes from stands up, house by house, and goes over you.': ['El baúl se abre. La calle de la que viene se levanta, casa por casa, y te pasa por encima.', '箱子倒开。他来自的那条街一栋接一栋立起来，从你身上压过去。'],
      'Heavy Load': ['Carga Pesada', '重负'], 'Unpacked': ['Desempacado', '全部拿出'], 'Awakening: +40% damage and super armour for 15 s. The trunk stays open, and every skill takes out a second thing.': ['Despertar: +40% de daño y superarmadura durante 15 s. El baúl queda abierto y cada habilidad saca una segunda cosa.', '觉醒：15秒内伤害+40%并获得霸体。箱子一直敞开，每个技能都会多拿出一样东西。'],
      '"Sorry."': ['"Perdón."', '“抱歉。”']
    },
    ultTr: ['El baúl se abre. La calle de la que viene se levanta, casa por casa, y te pasa por encima.', '箱子倒开。他来自的那条街一栋接一栋立起来，从你身上压过去。']
  });
  art.HEADS.yon = ['...mmmmm...', '..mmmmmmm..', '..mmmmmmm..', '..MMMMMMM..', 'mmmmmmmmmmm', '..hhsssss..', '..hhssess..', '..hSsssss..', '..SSsssss..', '...SSsss...'];   // a round hat with a wide brim
  TH.sheet(() => art.bake('yon_aw', Object.assign({}, RIG, { outline: '#7a4a08', c: Object.assign({}, RIG.c, { chest: '#ffcf5a', belt: '#e8a83c' }) }), 'hero'));

  // the pictures a round will need, in the order it is likely to need them
  { const add = f => READY.push(f); for (const a of [0, 1, 15, 14, 2, 12, 13, 4]) add(() => trunk(a, 0, 1)); for (const o of [2, 4]) for (const a of [0, 15]) add(() => trunk(a, o, 1, 0)); for (const n of NAMES) for (let i = 0; i < (n === 'wheel' ? 8 : 16); i += n === 'wheel' ? 1 : 2) add(() => thing(n, i / 16 * PI * 2 / (n === 'wheel' ? 4 : 1), 1));
    add(() => piano(0)); add(() => piano(1)); add(wreck); add(() => trunk(12, 4, 1, 0)); for (let i = 0; i < 5; i++) for (const a of [0, 2, 4, 6]) add(() => bit(i, a)); for (const n of ['statue', 'clock']) for (let i = 0; i < PIECES[n].length; i++) for (let a = 0; a < 8; a += 2) add(() => shard(n, i, a, 1));
    TOWN.forEach(t => { add(() => house(t[0], 0, t[3])); add(() => house(t[0], 1, t[3])); }); add(() => house(1, 1, 1.9, 2)); add(() => lamppost(0)); add(() => lamppost(1)); add(sky); add(road); add(() => piano(0)); }
})();
