'use strict';
// Shattered Worlds — Rowan, the Empty Knight of Oathmoor (The Thorn King). She swore, and died of a wound she had not
// mentioned; in the morning the armour got up. The visor is always shut. Between the plates there is pale green fire and nobody.
// Nothing holds the armour together but what she swore: pieces leave her and come home.
//   passive  what is broken stands up again: once in a round, after the blow that ends anybody else, the heap of plate gets up
//                                                                             NOBODY HOME (15 s): the helmet comes off and the
//                                                                             fire comes out, a woman of flame above the armour;
//                                                                             every piece she throws comes back a second time
//   U    Gauntlet: the fist flies off the end of her arm, hits, and      (R)  and out again
//        comes home; she has no hand meanwhile
//   S+U  Fall Apart: a heap of plates; the blow goes through; she        (C)  the pieces go through him on their way
//        stands up behind you, from the feet, and strikes
//   I    Halberd: long, slow, very heavy; the ground splits              (P)  the fire lifts it once more
//   S+I  Helm: she throws her own helmet, burning; it comes back         (R)  and out again
//        through you and lands on her neck
//   W+O  Open Armour: the breastplate opens like a door, and shuts on    (G)  shut in twice
//        you
//   S+O  Second Oath: nothing makes her step back; knocked down, the pieces come home with a blow
//   W+I  The Oath: rows of empty knights get up out of the moor and march
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx, show, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, hyp = Math.hypot;
  // the game hides whatever belongs to a skill that has become a throw (js/clash.js); what the throw itself brings along, and what she does by nature, belongs to no skill
  const unbound = fn => function () { const L = (V.zone || G.zone).shots, n = L.length, r = fn.apply(this, arguments); for (let i = n; i < L.length; i++) L[i]._sk = null; return r; }, free = o => { for (const k of ['catch', 'tick', 'out']) if (o[k]) o[k] = unbound(o[k]); return o; };
  const FIRE = ['#1c7a3a', '#4fd860', '#a6ff8e', '#f6ffe8'], GRN = ['#0f3d20', '#7cff9a', '#f0ffe8'], IRONC = ['#0a0d12', '#8b98ac', '#e8f0fa'], EARTHC = ['#17140f', '#6a6252', '#b0a68c'], DUST = ['#14171a', '#4a504c', '#7f877e'];

  // ================= the armour, piece by piece =================
  const m9 = (kind, c, o) => TH.mat(kind, c, o), PLATE = m9('metal', '#4a5361', { len: 5, amp: 0.4 }), DARKP = m9('metal', '#333b48', { len: 4, amp: 0.4 }), TRIM = m9('metal', '#96a5ba', { len: 3, amp: 0.35 }), BLADE = m9('metal', '#a4b0c2', { len: 5, amp: 0.4 }), HORN = m9('bone', '#5a5a66', { len: 3, amp: 0.6 }), SHAFT = m9('wood', '#43363a', { len: 6, amp: 0.7 }), MAIL = m9('scale', '#2c323c', { len: 2, amp: 0.8 }), LEATH = m9('cloth', '#2a2226', { len: 3, amp: 0.5 });
  const EDGE = { edge: '#05070a' }, q16 = a => ((R(a / (PI * 2) * 16) % 16) + 16) % 16, q32 = a => ((R(a / (PI * 2) * 32) % 32) + 32) % 32, HOT = '#8cff86';
  // a piece: its picture turned by a (sixteen steps), k times its size; lit: there is fire in it
  const piece = (id, D, build, n) => (a, k, lit) => { const m = n || 16, i = m === 32 ? q32(a || 0) : q16(a || 0); k = k || 1; const S9 = Math.ceil(D * k / 2) * 2 + 4; return sc(['row' + id, i, k, lit ? 1 : 0].join(), S9, S9, S9 / 2, S9 / 2, S => { S.rotate(i / m * PI * 2); S.scale(k); build(S, lit); }, EDGE); };
  const thorn = (S, x, y, dx, dy, w) => { const L = hyp(dx, dy), nx = -dy / L * w, ny = dx / L * w; S.slab([[x + nx, y + ny], [x + dx, y + dy], [x - nx, y - ny]], 1.2, 2.6); };

  // the helmet, looking right: a round skull, a ridge, a visor that never opens, two horns
  const helm = piece('helm', 66, (S, lit) => {
    S.group(HORN, { sm: 2, sd: 3, dark: -0.12 }, () => { S.cap(7, -10, 3.6, 15, -13, 3.2); S.cap(15, -13, 3.2, 20, -20, 2.3); S.cap(20, -20, 2.3, 19, -29, 0.8); });                 // the far horn
    S.group(PLATE, { sm: 3, sd: 7, z: 2 }, () => { S.ell(-1, -3, 13.4, 13.6, 0); S.slab([[-13, -1], [9, -3], [12, 9], [6, 17], [-7, 17], [-12, 11]], 6, 11); });
    S.group(PLATE, { sm: 1, sd: 11, z: 7 }, () => S.slab([[-1, -9], [7, -10.5], [13, -5], [16.4, 1.5], [14, 8], [9, 16.5], [3, 18], [0.4, 8]], 5, 8, { ty: -0.05 }));                       // the visor, drawn to a point
    S.group(TRIM, { sm: 1, sd: 2, z: 10 }, () => { S.cap(-12, -11, 1.3, -4, -17.4, 1.7); S.cap(-4, -17.4, 1.7, 5, -16, 1.6); S.cap(5, -16, 1.6, 11, -8.6, 1.2); });                         // the ridge over it
    S.group(TRIM, { sm: 1, sd: 5, z: 9 }, () => { S.cap(-10, 14.4, 1.6, -4, 18, 1.8); S.cap(-4, 18, 1.8, 6, 18.4, 1.7); });
    S.poly([[1.5, -3.6], [15.6, -2.4], [16.6, 0.8], [1.5, 1.2]], '#020604'); S.poly([[8, 0], [10.4, 0], [10, 11.6], [8.4, 11.6]], '#020604');                                               // the slit, and the one down from it
    if (lit) { S.poly([[2.4, -2], [15, -1.4], [15.6, 0], [2.4, 0.2]], '#2f9c40'); S.poly([[4.4, -2.4], [8, -2], [8, 0.4], [4.8, 0.2]], HOT); S.poly([[11, -1.8], [14.6, -1.2], [14.6, 0.4], [11, 0.4]], HOT); S.px(6, -1, '#ffffff'); S.px(13, -0.6, '#ffffff'); S.ln([[9.2, 2], [9.2, 6]], '#2f9c40', 1); }
    for (const [x, y] of [[4, 6], [5.4, 9.4], [12, 5.4], [6.2, 12.6]]) S.px(x, y, '#05070a'); for (const [x, y] of [[-9, 3], [-8.6, 9], [-6, -10], [1, -13]]) S.px(x, y, '#dfe8f4'); S.shade([[-1, -9], [0.4, 8], [3, 17]], -0.3, 1); S.ln([[-11, -4], [-8, -11], [-2, -15]], '#aebccf', 1);
    S.group(HORN, { sm: 2, sd: 9, z: 12 }, () => { S.cap(-6, -8, 4.4, -14, -12, 3.8); S.cap(-14, -12, 3.8, -20, -20, 2.7); S.cap(-20, -20, 2.7, -18, -31, 0.9); }); S.shade([[-9, -5], [-8, -12]], -0.3, 1); S.shade([[-13, -8], [-12, -16]], -0.24, 1); S.shade([[-17, -13], [-15, -19]], -0.2, 1); S.ln([[-16, -18], [-17, -28]], '#c2c6d2', 1);
  });
  // the breastplate, from the front: fire at the neck and under it
  const CHEST = TH.po('-9,-21 9,-21 15,-20 19,-14 16,-5 14,6 10,15 0,21 -10,15 -14,6 -16,-5 -19,-14 -15,-20');
  const chest = piece('chest', 60, S => {
    S.group(PLATE, { sm: 0, sd: 4 }, () => S.slab(CHEST, 8, 13, { ty: -0.03 })); S.shade([[0, -19], [0.6, 0], [0, 20]], -0.22, 1); S.ln([[1.4, -18], [2, -2], [1.4, 18]], '#b8c5d8', 1);
    S.shade([[-15, -9], [0, 1], [15, -9]], -0.34, 1); S.shade([[-13, 5], [0, 12], [13, 5]], -0.3, 1); S.ln([[-13, -9], [-1, -1]], '#8896ac', 1); S.ln([[2, 0], [13, -8]], '#c4d0e2', 1);
    S.group(TRIM, { sm: 1, sd: 6, z: 12 }, () => { S.cap(-10, -21, 2, 0, -18.6, 2.2); S.cap(0, -18.6, 2.2, 10, -21, 2); }); S.group(TRIM, { sm: 1, sd: 8, z: 10 }, () => { S.cap(-10, 15, 1.2, 0, 20.6, 1.4); S.cap(0, 20.6, 1.4, 10, 15, 1.2); });
    S.group(TRIM, { sm: 0, sd: 3, z: 6 }, () => { thorn(S, -18, -15, -7, -3, 2.4); thorn(S, -16, -5, -6, 1, 2); thorn(S, 18, -15, 7, -3, 2.4); thorn(S, 16, -5, 6, 1, 2); });
    for (const [x, y] of [[-13, -14], [13, -14], [-11, 9], [11, 9]]) { S.px(x, y, '#f0f6ff'); S.px(x, y + 1, '#1a1f28'); }
  });
  // the same plate from inside, for the door: dark ribs and a rim
  const shell = piece('shell', 60, S => { S.group(DARKP, { sm: 0, sd: 4, dark: -0.18 }, () => S.slab(CHEST, 5, 5)); S.poly(CHEST.map(q => [q[0] * 0.82, q[1] * 0.84]), '#06100a'); for (const y of [-12, -5, 2, 9]) S.ln([[-12 + abs(y + 5) * 0.2, y], [0, y + 3], [12 - abs(y + 5) * 0.2, y]], '#14301c', 1); S.ln([[0, -15], [0, 16]], '#14301c', 1); });
  // a shoulder: three plates over one another, thorns along the ridge
  const shoulder = piece('shou', 48, S => {
    S.group(DARKP, { sm: 0, sd: 5 }, () => S.slab(TH.po('-9,6 11,4 13,14 4,17 -8,15'), 4, 6)); S.group(PLATE, { sm: 0, sd: 7, z: 4 }, () => S.slab(TH.po('-12,0 13,-3 15,8 5,11 -11,9'), 5, 7)); S.group(PLATE, { sm: 1, sd: 9, z: 8 }, () => { S.slab(TH.po('-14,-3 -9,-12 1,-16 11,-13 16,-3 5,3 -13,4'), 6, 9); });
    S.group(TRIM, { sm: 1, sd: 2, z: 13 }, () => { S.cap(-14, 3, 1.2, 4, 3, 1.4); S.cap(4, 3, 1.4, 16, -3, 1.2); }); S.group(TRIM, { sm: 0, sd: 3, z: 10 }, () => { thorn(S, -10, -11, -4, -8, 2.4); thorn(S, 0, -15, 0, -9, 2.6); thorn(S, 10, -13, 5, -7, 2.4); }); S.ln([[-8, -9], [1, -13], [9, -11]], '#c4d0e2', 1); S.px(-6, 0, '#f0f6ff'); S.px(8, -2, '#f0f6ff');
  });
  // the fist: a flared cuff, a hand of plates. It points to the right
  const fist = piece('fist', 64, S => {
    S.group(DARKP, { sm: 0, sd: 6 }, () => S.slab(TH.po('-27,-12 -23,-13 -23,13 -27,12'), 1.6, 3)); S.group(PLATE, { sm: 0, sd: 5, z: 2 }, () => S.slab(TH.po('-25,-13 -6,-8 -3,-7 -3,7 -6,8 -25,13'), 7, 11)); S.group(TRIM, { sm: 1, sd: 2, z: 8 }, () => { S.cap(-25, -13, 1.8, -25.6, 0, 1.5); S.cap(-25.6, 0, 1.5, -25, 13, 1.8); }); S.group(TRIM, { sm: 0, sd: 8, z: 7 }, () => { thorn(S, -20, -12, -5, -8, 2.6); thorn(S, -11, -9, -4, -7, 2.4); });
    S.shade([[-17, -10], [-16, 0], [-17, 10]], -0.3, 1); S.shade([[-10, -8], [-9, 0], [-10, 8]], -0.3, 1); S.ln([[-22, -9], [-6, -5]], '#c4d0e2', 1);
    S.group(PLATE, { sm: 1, sd: 9, z: 6 }, () => { S.slab(TH.po('-5,-9 7,-13 13,-12 13,11 6,12 -5,8'), 5, 9); });                                                                   // the back of the hand
    [[-9.4, 3], [-3.2, 3.6], [3, 3.6], [9, 3]].forEach(([y, r], i) => { S.group(PLATE, { sm: 1, sd: 12 + i, z: 9 - i * 0.4 }, () => { S.cap(10, y, r + 0.4, 17, y + 0.3, r + 0.2); }); S.group(DARKP, { sm: 1, sd: 20 + i, z: 7 - i * 0.4 }, () => S.cap(17, y + 0.6, r, 20.4, y + 1.6, r - 0.6)); S.ln([[12, y - r + 0.8], [18, y - r + 1.2]], '#dbe6f4', 1); S.shade([[14, y - r], [14, y + r]], -0.32, 1); });
    S.group(TRIM, { sm: 0, sd: 15, z: 14 }, () => { thorn(S, 9, -10, 4, -6, 1.8); thorn(S, 10.6, -3.6, 6, -2, 1.6); thorn(S, 10.6, 2.6, 6, 0, 1.6); });
    S.group(PLATE, { sm: 1, sd: 17, z: 12 }, () => { S.cap(-1, 7, 3, 7, 10.4, 2.8); S.cap(7, 10.4, 2.8, 13, 8, 2.3); }); S.ln([[0, 5], [7, 8.4]], '#c4d0e2', 1);
  });
  // an open hand of plates, fingers up: what comes out of the ground
  const claw = piece('claw', 74, S => {
    S.group(DARKP, { sm: 0, sd: 6 }, () => S.slab(TH.po('-11,18 11,18 13,33 -13,33'), 4, 7)); S.group(TRIM, { sm: 1, sd: 2, z: 5 }, () => S.cap(-12, 19, 1.8, 12, 19, 1.8)); [[-10, -2, -15, -17, -14, -27], [-4, -6, -5.4, -23, -3, -33], [2.4, -6, 4, -24, 7, -33], [8, -3, 13, -18, 17, -26]].forEach((q, i) => { S.group(PLATE, { sm: 1, sd: 9 + i, z: 3 }, () => { S.cap(q[0], q[1], 3.4, q[2], q[3], 3); }); S.group(PLATE, { sm: 1, sd: 19 + i, z: 5 }, () => S.cap(q[2], q[3], 2.7, q[4], q[5], 1.4)); S.shade([[q[2] - 3, q[3]], [q[2] + 3, q[3]]], -0.4, 1); });
    S.group(PLATE, { sm: 1, sd: 9, z: 6 }, () => { S.slab(TH.po('-12,-4 0,-9 11,-5 12,10 8,19 -8,19 -12,8'), 6, 9); }); S.group(PLATE, { sm: 1, sd: 5, z: 9 }, () => { S.cap(10, 8, 3.6, 18, 0, 3); S.cap(18, 0, 3, 22, -8, 1.6); }); S.shade([[-10, 3], [10, 3]], -0.3, 1); S.shade([[-9, 11], [9, 11]], -0.3, 1); S.ln([[-9, -2], [0, -6], [8, -3]], '#dbe6f4', 1);
  });
  // a leg from the knee down: a knee with a wing and a thorn, a shin drawn to an edge, a pointed foot of plates
  const greave = piece('grea', 62, S => {
    S.group(DARKP, { sm: 1, sd: 4 }, () => { S.slab(TH.po('-9,-9 -2,-10 -1,16 -7,18 -11,6 -11.6,-2'), 4, 6); S.slab(TH.po('-10,20 4,19 17,24 20,27 -11,27'), 3, 5); });
    S.group(PLATE, { sm: 0, sd: 6, z: 3 }, () => S.slab(TH.po('-9,17 2,16 6,22 5,26 -10,26'), 3, 6)); S.group(PLATE, { sm: 0, sd: 5, z: 5 }, () => S.slab(TH.po('3,17 9,19 12,26 4,26'), 2.4, 5)); S.group(PLATE, { sm: 0, sd: 15, z: 4 }, () => S.slab(TH.po('10,20 15,22.6 21,27 11,27'), 2, 4)); S.shade([[3, 18], [5, 26]], -0.3, 1); S.shade([[10, 20], [12, 26]], -0.3, 1);
    S.group(PLATE, { sm: 0, sd: 7, z: 6 }, () => S.slab(TH.po('-8,-12 5,-12 9,-4 6,8 4,18 -5,18 -8,4 -9,-4'), 6, 9)); S.shade([[3.4, -11], [6, -3], [3, 16]], -0.26, 1); S.ln([[5, -10], [7.4, -3], [4.6, 8], [3.4, 15]], '#c8d5e8', 1); S.shade([[-7, 4], [5, 7]], -0.3, 1); S.group(TRIM, { sm: 1, sd: 2, z: 13 }, () => S.cap(-6, 17, 1.4, 5, 17, 1.4));
    S.group(PLATE, { sm: 0, sd: 11, z: 9 }, () => S.slab(TH.po('-13,-22 -6,-24 -3,-16 -6,-9 -12,-12'), 3, 6)); S.group(PLATE, { sm: 1, sd: 9, z: 11 }, () => { S.slab(TH.po('-7,-24 3,-26 10,-20 11,-14 4,-8 -6,-9'), 6, 10); }); S.group(TRIM, { sm: 1, sd: 12, z: 17 }, () => { S.cap(-6, -9.6, 1.4, 4, -8.8, 1.4); S.cap(4, -8.8, 1.4, 11, -14, 1.2); }); S.group(TRIM, { sm: 0, sd: 3, z: 15 }, () => { thorn(S, 8.6, -20, 9, -6, 2.6); }); S.ln([[-4, -22], [3, -23.6], [8, -19]], '#e2ecf8', 1);
  });
  // the plates round the hips
  const skirt = piece('skir', 52, S => { S.group(MAIL, { sm: 0, sd: 3 }, () => S.slab(TH.po('-11,-8 11,-8 12,12 -12,12'), 3, 5)); [[-1, 1], [1, 1]].forEach(([d], i) => { S.group(PLATE, { sm: 0, sd: 5 + i, z: 4 }, () => S.slab([[d * 3, -9], [d * 15, -10], [d * 18, 4], [d * 14, 16], [d * 5, 11]], 5, 7)); S.shade([[d * 4, 0], [d * 17, -2]], -0.32, 1); S.shade([[d * 5, 7], [d * 17, 5]], -0.3, 1); S.group(TRIM, { sm: 0, sd: 8, z: 7 }, () => thorn(S, d * 17, 2, d * 6, 2, 1.8)); }); S.group(TRIM, { sm: 1, sd: 2, z: 11 }, () => S.cap(-14, -10, 2.2, 14, -10, 2.2)); S.poly(TH.po('-3,-13 3,-13 4,-8 0,-5 -4,-8'), '#aebccf'); S.poly(TH.po('-1.6,-11.4 1.6,-11.4 2,-8.6 0,-7 -2,-8.6'), '#3b4552'); });
  // an upper arm
  const sleeve = piece('slee', 32, S => { S.group(MAIL, { sm: 1, sd: 3 }, () => S.cap(0, -10, 3.4, 0, 10, 3.2)); S.group(PLATE, { sm: 0, sd: 5, z: 3 }, () => S.slab(TH.po('-5.4,-10 5.4,-10 5,2 -5,2'), 4, 6)); S.group(PLATE, { sm: 0, sd: 6, z: 5 }, () => S.slab(TH.po('-5,3 5,3 6,10 0,13 -6,10'), 4, 6)); S.ln([[2, -8], [2, 8]], '#c4d0e2', 1); });

  // the halberd, its point to the right; (0, 0) in the middle of the shaft
  const halberd = piece('halb', 150, S => {
    S.group(SHAFT, { sm: 1, sd: 3 }, () => { S.cap(-60, 0, 1.7, 48, 0, 1.8); }); S.group(TRIM, { sm: 0, sd: 4, z: 3 }, () => { for (const x of [-34, -12, 10, 30]) S.cap(x, 0, 2.5, x + 3, 0, 2.5); S.cap(-62, 0, 2.6, -56, 0, 2.4); }); S.group(TRIM, { sm: 0, sd: 5, z: 2 }, () => S.slab(TH.po('-62,-2.4 -70,0 -62,2.4'), 1.2, 3));
    S.group(BLADE, { sm: 0, sd: 8, z: 2 }, () => S.slab(TH.po('36,-1 34,-10 27,-17 16,-22 24,-28 37,-31.5 50,-30 61,-23 66,-17 54,-16 48,-10 47,-1'), 5, 6)); S.group(DARKP, { sm: 0, sd: 9, z: 7 }, () => S.slab(TH.po('38,-2 37,-11 31,-18 40,-22 50,-19 45,-11 45,-2'), 3, 4));                      // the crescent
    S.ln([[17, -22], [25, -27.4], [37, -30.6], [50, -29.2], [60, -22.6], [65, -17.4]], '#ffffff', 1); S.ln([[20, -21], [27, -25.6], [38, -28.4], [49, -27.2], [58, -21.4]], '#dfe8f4', 1);
    S.group(BLADE, { sm: 0, sd: 6, z: 3 }, () => { S.slab(TH.po('38,2 45,2 46,7 57,17 43,13 39,8'), 2.4, 5); S.slab(TH.po('46,-4 54,-3.4 72,0 54,3.4 46,4'), 2.6, 6); }); S.ln([[50, 0], [70, 0]], '#ffffff', 1); S.group(PLATE, { sm: 0, sd: 7, z: 8 }, () => S.slab(TH.po('33,-3.6 49,-3.6 49,3.6 33,3.6'), 2, 5)); S.px(37, 0, '#f0f6ff'); S.px(45, 0, '#f0f6ff'); S.group(TRIM, { sm: 0, sd: 3, z: 9 }, () => { thorn(S, 30, 1.6, 4, 7, 2); thorn(S, 29, -1.6, -5, -6, 2); });
  }, 32);
  const PC = { helm, chest, shell, shoulder, fist, claw, greave, skirt, sleeve, halberd };

  // ================= the fire =================
  // tongues of flame in a box w x h, their root at the bottom middle, leaning over by lean; i 0-7 its moment
  const tongue = (c, col, x, w, h, ph, lean) => { const n = 9, A = [], B = []; for (let j = 0; j <= n; j++) { const u = j / n, s = sin(ph + u * 4.2) * w * 0.34 * u + lean * u * u, q = w * 0.5 * (u < 0.28 ? 0.72 + u : Math.pow(1 - (u - 0.28) / 0.72, 0.8)); A.push([x + s - q, -h * u]); B.push([x + s + q, -h * u]); } c.fillStyle = col; c.beginPath(); A.concat(B.reverse()).forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.fill(); };
  const flame = (i, w, h, o) => { o = o || {}; const dir = o.dir || 0, sd = o.sd || 0, ln = o.lean || 0, cold = o.cold ? 1 : 0, D = Math.ceil(max(w * 1.7, h * 1.12) + abs(ln) * 0.6) * 2 + 4; return TH.pic(['rowfl', i, w, h, dir, sd, ln, cold].join(), dir % 4 || dir ? D : Math.ceil(w * 1.9 + abs(ln) * 2) + 8, dir ? D : h * 2 + 8, c => {
    if (dir) c.rotate(dir * PI / 4); const C = cold ? ['#12301e', '#1f6a3a', '#3fae58', '#8ce69a'] : FIRE, n = max(3, R(w / 6)), a = i / 8 * PI * 2;
    for (let L = 0; L < 4; L++) for (let j = 0; j < n; j++) { const u = (j + 0.5) / n - 0.5, k = 1 - abs(u) * 0.9, hh = h * (0.46 + 0.42 * k + 0.16 * sin(a + j * 2.1 + sd)) * [1, 0.76, 0.5, 0.27][L], ww = w / n * [2.1, 1.6, 1.05, 0.6][L]; if (L === 3 && abs(u) > 0.34) continue; tongue(c, C[L], u * w * 0.86, ww, hh, a + j * 1.7 + sd, ln * hh / h); }
    c.fillStyle = C[1]; c.fillRect(-R(w * 0.4), -2, R(w * 0.8), 2);
  }, { outline: cold ? '#08140c' : '#0c3a1c' }); };
  const flat = (ctx, c, x, y, d, a, sx, sy) => { ctx.save(); ctx.imageSmoothingEnabled = false; if (a !== undefined) ctx.globalAlpha *= a; ctx.translate(R(x), R(y)); ctx.scale((d || 1) * (sx === undefined ? 1 : sx), sy === undefined ? 1 : sy); ctx.drawImage(c, -floor(c.width / 2), -floor(c.height / 2)); ctx.restore(); };   // a flat picture (TH.pic) by its middle
  const fire = (ctx, x, y, w, h, t, o) => flat(ctx, flame(((t >> 1) + ((o && o.sd) || 0) * 3) & 7, w, h, o), x, y, (o && o.d) || 1, o && o.a);
  // sparks of it, going up from (x, y)
  const sparks = (ctx, x, y, t, n, w, h, sd) => { for (let i = 0; i < n; i++) { const u = (t * 0.022 * (0.6 + h2(i, sd || 1)) + h2(i, 7)) % 1; rect(ctx, u < 0.3 ? FIRE[3] : u < 0.7 ? FIRE[2] : FIRE[1], x + (h2(i, 3) - 0.5) * w + sin(u * 7 + i) * 3, y - u * h, u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1); } };

  // the fire has the shape of a woman: she stands out of the neck of the armour, her hair going up in flames. (0, 0) the neck
  // of the armour; i 0-7 its moment
  const SOUL = TH.mat('plain', '#5fe06a', { amp: 0.2, ramp: ['#0f4a24', '#1f8038', '#3fbb50', '#6fe86a', '#a6ff8e', '#d8ffc0', '#f8fff0'] }), SOULH = TH.mat('plain', '#a6ff8e', { amp: 0.1, ramp: ['#1f8038', '#4fcf5a', '#86f47c', '#bcffa4', '#e4ffd2', '#f8fff0', '#ffffff'] });
  const her = (i, k) => sc('rowher' + i + ',' + k, R(96 * k), R(84 * k), R(46 * k), R(78 * k), S => {
    S.scale(k); const a = i / 8 * PI * 2, s1 = sin(a), s2 = cos(a), w = y => s1 * 0.05 * -y;
    S.group(SOUL, { sm: 3, sd: 2, dark: -0.16 }, () => { S.cap(-5 + w(-24), -23, 3.4, -14, -15 - s2, 2.7); S.cap(-14, -15 - s2, 2.7, -23, -21 - s1 * 2, 1.8); S.cap(-23, -21 - s1 * 2, 1.8, -27, -26 - s1 * 2, 1); S.cap(-23, -21 - s1 * 2, 1.5, -29, -21 - s1 * 2, 0.8); S.cap(-23, -21 - s1 * 2, 1.4, -27.6, -17 - s1 * 2, 0.8); });                                 // the far arm, back
    S.group(SOUL, { sm: 5, sd: 3 }, () => { S.cap(0, 4, 3.6, w(-9), -9, 4); S.cap(w(-9), -9, 4, 1 + w(-18), -18, 6.6); S.cap(-4.6 + w(-23), -23.4, 3.6, 6 + w(-23), -23, 3.7); S.ell(4 + w(-17), -17, 4.6, 4.4, 0); S.cap(1 + w(-26), -25, 2.7, 2.4 + w(-32), -32, 2.5); });            // waist, breast, shoulders, neck
    S.group(SOUL, { sm: 3, sd: 5, z: 6 }, () => { S.cap(6.4 + w(-24), -22.6, 3.5, 16, -15 + s1, 2.8); S.cap(16, -15 + s1, 2.8, 27, -21 + s1 * 2, 1.9); S.cap(27, -21 + s1 * 2, 1.9, 33.6, -24.6 + s1 * 2, 0.9); S.cap(27, -21 + s1 * 2, 1.5, 34.6, -21 + s1 * 2, 0.8); S.cap(27, -21 + s1 * 2, 1.4, 33, -17.6 + s1 * 2, 0.8); S.cap(26, -22 + s1 * 2, 1.3, 27.6, -27 + s1 * 2, 0.8); });   // the near arm, stretched out
    const hx = 3.4 + w(-40), hy = -40.4; S.group(SOULH, { sm: 3, sd: 7, z: 4 }, () => { S.ell(hx, hy, 6.4, 7.4, 0.1); S.cap(hx + 0.6, hy + 3, 4.8, hx + 3, hy + 7.4, 2.2); S.cap(hx + 5.4, hy + 0.6, 1.5, hx + 7, hy + 2.6, 1); });                                                      // the face, looking down a little
    S.poly([[hx + 1, hy - 1], [hx + 4.4, hy - 0.4], [hx + 4.6, hy + 1.2], [hx + 1.8, hy + 1]], '#0b3a1c'); S.poly([[hx + 5.8, hy - 0.6], [hx + 7, hy - 0.4], [hx + 6.8, hy + 0.8], [hx + 6, hy + 0.8]], '#0b3a1c'); S.ln([[hx + 0.6, hy - 2.6], [hx + 4.6, hy - 1.8]], '#2f9c40', 1); S.ln([[hx + 3.4, hy + 5.6], [hx + 5.6, hy + 5.4]], '#1f8038', 1); S.px(hx + 6, hy + 3.4, '#4fcf5a');
  }, { edge: '#0c3a1c' });
  const woman = (i, k) => TH.pic('rowwo' + i + ',' + k, R(124 * k), R(200 * k), c => {
    c.scale(k, k); const a = i / 8 * PI * 2, s1 = sin(a), hx = 3.4 + s1 * 2, H9 = [[-6, -37, 30, -2.05, 9], [-7, -40, 40, -1.7, 11], [-6.4, -43, 50, -1.36, 12], [-5, -45.6, 56, -1.04, 12], [-3, -47.4, 52, -0.74, 11], [-0.6, -48, 42, -0.48, 9], [2, -48, 28, -0.3, 7]];
    for (let L = 0; L < 4; L++) H9.forEach((h, j) => { c.save(); c.translate(hx - 1 + h[0], h[1] + [2, 3, 4, 5][L]); c.rotate(h[3] + 0.04 * sin(a + j)); tongue(c, [FIRE[0], FIRE[1], FIRE[2], FIRE[3]][L], 0, h[4] * [1.25, 0.9, 0.54, 0.24][L], h[2] * [1, 0.82, 0.58, 0.3][L] * (0.94 + 0.09 * sin(a + j * 1.9)), a + j * 0.8, 15 - j); c.restore(); });   // hair: one mass of it, blown back, its ends turning up
    for (let L = 0; L < 3; L++) for (let j = 0; j < 6; j++) { c.save(); c.translate(-8 + j * 3.2, 4); tongue(c, FIRE[L], 0, [8, 6, 3][L], [23, 16, 9][L] * (1 + 0.24 * sin(a + j * 2)), a + j * 1.9, (j - 2.5) * 3); c.restore(); }              // she comes out of the fire
    c.save(); c.scale(1 / k, 1 / k); blit(c, her(i, k), 0, 0, 1); c.restore(); for (let L = 0; L < 3; L++) for (let j = 0; j < 6; j++) { const m = 1 - abs(j - 2.5) * 0.16; c.save(); c.translate(-6.4 + j * 2.6, 5); tongue(c, FIRE[L], 0, [5.6, 4, 2][L], [25, 18, 10][L] * m * (1 + 0.16 * sin(a + j * 2.6 + 1)), a + j * 2.4, (j - 2.5) * 1.6); c.restore(); }   // and wears it
    for (let L = 1; L < 3; L++) for (const [x, y, r, h, w] of [[hx - 2.6, -46, -0.5, 13, 5], [hx + 0.6, -47.4, -0.1, 10, 4], [hx - 5, -41, -1.2, 16, 5]]) { c.save(); c.translate(x, y); c.rotate(r - 0.4); tongue(c, FIRE[L], 0, w * (L > 1 ? 0.5 : 1), h * (L > 1 ? 0.6 : 1), a + x, 3); c.restore(); }   // strands over her brow
  }, { outline: '#0c3a1c' });

  // ================= what belongs to her =================
  // hand, helm: the piece that is out (its shot), or null; rose: she has stood up again in this round; fall: she is about to
  // (her skills show themselves: no emblem turns round her first)
  const Y = p => { if (!p.thR) { p.thR = { hand: null, helm: null, big: null, door: null, rose: false, fall: 0, scat: 0, rest: 0, shut: false, clang: -99 }; Object.defineProperty(p, '_shW', { get: () => null, set() {}, configurable: true }); } return p.thR; };
  const awake = p => p.awakeT > 0, sworn = p => p.modeT > 0, STY = 'oath', RD = PI / 180;
  const isRow = p => { if (!p || G.scene !== 'vs') return false; const f = TH.fOf(p); return !!f && f.hero === 'rowan'; };
  const drive = (p, z, n, step, end) => z.shots.push(new N.Drive(p, n, step, end));
  const inX = (z, x, m) => SW.clamp(x, m || 18, z.pw - (m || 18)), fl = (z, x, y) => N.floorY(z, x, y - 6);
  const poly = (ctx, col, pts) => { ctx.fillStyle = col; let y0 = 1e9, y1 = -1e9; for (const q of pts) { y0 = min(y0, q[1]); y1 = max(y1, q[1]); } for (let y = R(y0); y < R(y1); y++) { const X = [], c = y + 0.5; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const x = R(X[i]), w = R(X[i + 1]) - x; if (w > 0) ctx.fillRect(x, y, w, 1); } } };

  // ================= how she stands: upright, slow, all weight =================
  const Q = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, wa, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, wa, tr: 10 }, o || {});   // wa: where the halberd points (0 down, 90 forward, 180 up)
  const mix = (a, b, t) => { const o = {}; Object.keys(a).forEach(k => { o[k] = typeof a[k] === 'number' ? a[k] + ((b[k] === undefined ? a[k] : b[k]) - a[k]) * t : a[k]; }); return o; };
  const MY = {
    idle: [Q(0, 46, 46, -12, 26, 12, 6, -10, 4, 180), Q(0, 47, 46, -14, 28, 12, 6, -10, 4, 180, { tr: 14 })],
    run: [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * PI * 2, s = sin(a), b = sin(a + PI); return Q(12, 62 + s * 5, 50, -10 - s * 26, 42, s * 40 + 4, max(0, -cos(a)) * 62 + 10, b * 40 + 4, max(0, cos(a)) * 62 + 10, 226 + s * 3, { tr: 58 + s * 6 }); }),
    jump: [Q(6, 70, 40, -30, 30, 46, 70, -8, 40, 214, { air: 1, tr: 20 })], fall: [Q(-2, 84, 30, -60, 30, 26, 44, -16, 40, 200, { air: 1, tr: 140 })],
    dash: [Q(38, 60, 30, -46, 30, 40, 56, -50, 20, 238, { air: 1, hy: 2, tr: 84 })], guard: [Q(-4, 58, 62, 74, 50, 20, 22, -18, 10, 172)], hurt: [Q(-22, 30, 50, -60, 20, 22, 26, -4, 20, 150, { tr: 40 })],
    a1: [Q(-10, 118, 48, 60, 40, 22, 14, -22, 8, 214), Q(16, 72, 4, 30, 30, 34, 26, -34, 6, 66, { tr: 50 }), Q(12, 34, 14, 10, 30, 30, 24, -30, 8, 22, { tr: 30 })],
    a2: [Q(-8, -24, 96, -50, 60, 16, 12, -22, 10, 88), Q(20, 84, 4, 50, 24, 40, 28, -42, 4, 90, { tr: 62 }), Q(12, 60, 26, 20, 40, 30, 22, -32, 6, 92, { tr: 40 })],
    a3: [Q(-6, 150, -10, 80, 60, 18, 14, -20, 10, 262), Q(12, 92, 2, -40, 30, 34, 26, -34, 8, 100, { tr: 70 }), Q(8, 28, 10, -70, 20, 28, 20, -30, 8, -34, { tr: 90 })],
    a4: [Q(-16, 164, 14, 140, 24, 18, 20, -26, 10, 226, { tr: 30 }), Q(28, 58, 4, 44, 10, 46, 40, -46, 4, 58, { tr: 70 }), Q(22, 50, 10, 34, 16, 42, 38, -42, 6, 52, { tr: 40 })],
    launcher: [Q(16, 14, 20, -30, 20, 34, 44, -26, 16, -10), Q(-14, 158, 6, 60, 30, 16, 6, -20, 6, 150, { tr: 4 }), Q(-8, 140, 20, 40, 30, 14, 8, -16, 6, 176)],
    sweep: [Q(14, -20, 40, -40, 30, 44, 60, -40, 40, -30), Q(26, 46, 0, 20, 20, 52, 60, -50, 24, 60, { tr: 60 }), Q(20, 70, 10, 30, 20, 48, 58, -46, 26, 84, { tr: 50 })],
    air: [Q(-6, 158, 14, 120, 30, 40, 60, 6, 50, 220, { air: 1, tr: 60 }), Q(24, 46, 4, 30, 16, 26, 50, -30, 40, 44, { air: 1, tr: 130 }), Q(16, 30, 14, 20, 20, 24, 46, -24, 38, 24, { air: 1, tr: 130 })],
    cast: [Q(-8, -20, 110, 30, 60, 18, 14, -20, 10, 176), Q(14, 88, 2, -20, 40, 32, 24, -34, 6, 178, { tr: 46 }), Q(8, 80, 10, -14, 40, 28, 20, -30, 6, 178, { tr: 30 })],
    special: [Q(-6, 120, 40, 100, 50, 18, 14, -20, 10, 200), Q(16, 84, 0, 60, 10, 34, 26, -36, 6, 150, { tr: 50 }), Q(10, 70, 20, 44, 20, 28, 20, -30, 6, 160)],
    down: [Q(-86, -100, 20, -70, 20, 86, 6, 78, 8, 96, { air: 1, hy: 11, tr: 82 })], charge: [Q(0, 46, 52, 40, 60, 14, 8, -12, 6, 180, { tr: 150 }), Q(-1, 47, 53, 42, 62, 14, 8, -12, 6, 180, { tr: 164 })],
    climb: [Q(0, 160, 20, 120, 60, 30, 60, 5, 10, 190, { air: 1, hy: -2 }), Q(0, 120, 60, 160, 20, 5, 10, 30, 60, 190, { air: 1, hy: -2 })], cling: [Q(-6, 100, 40, 80, 60, 40, 80, 10, 40, 180, { air: 1 })], cheer: [Q(-6, 150, 20, -20, 30, 12, 4, -12, 4, 184, { tr: 30 })],
    hurtb: [Q(-34, 20, 40, -80, 20, 30, 40, 0, 40, 130, { tr: 30 })], hurtf: [Q(26, 50, 30, 30, 30, 20, 40, -26, 20, 110, { tr: 60 })], tumble: [Q(-55, 150, 25, 120, 25, 55, 85, 20, 95, 200, { air: 1, hy: -4, tr: 120 }), Q(-100, 170, 15, 150, 15, 75, 60, 45, 70, 180, { air: 1, hy: -4, tr: 150 }), Q(-145, 165, 20, 140, 20, 95, 45, 65, 55, 160, { air: 1, hy: -12, tr: 175 })],
    getup: [Q(30, 60, 50, 20, 60, 85, 150, -30, 100, 180), Q(16, 50, 50, 5, 50, 50, 90, -20, 60, 180)], land: [Q(14, 52, 40, 20, 40, 46, 84, -8, 60, 190, { tr: 110 })], turn: [Q(0, 40, 50, 8, 40, 8, 12, -8, 12, 190)],
    win1: [Q(0, 46, 46, -12, 26, 12, 6, -10, 4, 180, { tr: 20 }), Q(0, 47, 46, -14, 28, 12, 6, -10, 4, 180, { tr: 26 })], win2: [Q(0, 46, 46, 34, 96, 12, 6, -10, 4, 180, { tr: 20 }), Q(0, 47, 46, 35, 96, 12, 6, -10, 4, 180, { tr: 26 })],   // at attention; the marked hand on the breastplate
    win3: [Q(-4, 150, 16, -16, 30, 14, 4, -14, 4, 180, { tr: 22 }), Q(-4, 152, 16, -18, 30, 14, 4, -14, 4, 180, { tr: 28 })], win4: [Q(16, 52, 56, 30, 60, 84, 150, -28, 96, 180, { tr: 20 }), Q(17, 52, 56, 30, 60, 84, 150, -28, 96, 180, { tr: 26 })]   // the halberd lifted; on one knee, as one swears
  };
  const TW = ['a1', 'a2', 'a3', 'a4', 'launcher', 'sweep', 'air', 'cast', 'special'], between = f => [mix(f[0], f[1], 0.55), mix(f[1], f[2], 0.45)];
  TW.forEach(n => { MY[n + '~'] = between(MY[n]); }); ['1', '2', '3', '4'].forEach(k => { MY['b' + k] = MY['a' + k]; MY['b' + k + '~'] = MY['a' + k + '~']; });
  const OWN = {
    rowfist: [Q(-14, -46, 120, 40, 50, 24, 16, -24, 12, 178), Q(18, 88, 2, -34, 30, 40, 30, -42, 4, 178, { tr: 70 }), Q(6, 84, 10, -20, 40, 28, 20, -28, 6, 178, { tr: 30 })],                                      // the arm drawn back like a crossbow; let go; held out
    rowloose: [Q(2, 20, 20, -20, 20, 10, 8, -10, 6, 180), Q(4, 14, 14, -14, 14, 14, 20, -8, 18, 180)],                                                                                                         // every plate hangs
    rowlift: [Q(-8, 100, 60, 90, 60, 20, 16, -22, 12, 188), Q(-22, 172, 10, 160, 16, 22, 26, -30, 14, 206, { tr: 50 }), Q(34, 52, 2, 40, 8, 54, 50, -52, 4, 46, { tr: 90 }), Q(30, 46, 8, 32, 14, 50, 48, -50, 6, 40, { tr: 40 })],   // up over her head; and down
    rowhelm: [Q(-2, 120, 96, 104, 112, 12, 8, -12, 6, 180), Q(-18, 172, -30, 20, 60, 24, 14, -28, 12, 180, { tr: 20 }), Q(20, 80, -6, -40, 30, 40, 30, -42, 4, 180, { tr: 70 })],                              // both hands to the helmet; the arm behind; the throw
    rowopen: [Q(-14, 100, 20, -100, -20, 26, 18, -26, 12, 178, { tr: 20 }), Q(10, 84, 70, 74, 80, 30, 24, -32, 8, 178, { tr: 40 }), Q(-6, 64, 80, 56, 90, 20, 14, -20, 8, 178, { tr: 14 })],                       // arms wide; shut on something; held in
    rowoath: [Q(16, 52, 56, 34, 100, 84, 150, -28, 96, 180, { tr: 16 }), Q(-6, 160, 16, -14, 30, 14, 4, -14, 4, 180, { tr: 40 })]                                                                                          // on one knee, the hand on her breast; risen, the halberd high
  };
  Object.assign(art.POSES, OWN);

  // ================= her picture, painted plate by plate: black steel, a lit edge, and fire in every gap =================
  const SCALE = 1.2, FW = 148, FH = 122, T9 = 7 * SCALE, U9 = 6 * SCALE, ST = ['#0c1016', '#222a35', '#36404e', '#525f72', '#8494aa', '#cbd8ea'], CLK = ['#0b1d14', '#17402b', '#27654a', '#4f9f78'];
  const HELMET = ['ot.............to', 'ot.............to', '.ot...........to.', '.oot...dl....too.', '..oot.dmmll.too..', '...oodmmmmlloo...', '.....dmmmmmll....', '....dmmmmmmmml...', '....dmmmmmmmmml..', '....dmkkkkkkkkkk.', '....dmkggggkgggk.', '....dmmkkkmkkkml.', '....ddmmmmkmmml..', '....ddmmkmkmkml..', '.....ddmmmkmml...', '......ddmmmml....', '......ttttttt....'], HW = 17;
  const COL = { o: '#4c4a56', t: '#a2a2b2', d: ST[1], m: ST[3], l: ST[4], k: '#04080a', g: '#c4ffa8', w: '#f6ffe8' };
  const SPOT = {};   // for every frame, from her feet: neck, elbows, knees, waist, near hand, where that arm points, her lean
  const on = (x, fn) => { x.globalCompositeOperation = 'source-atop'; fn(); x.globalCompositeOperation = 'source-over'; };   // drawn only over what is there: the dark line between two parts
  const bar = (x, a, b, w, c, hi) => { on(x, () => art.line(x, ST[0], a[0], a[1], b[0], b[1], w + 2)); art.line(x, c, a[0], a[1], b[0], b[1], w); if (hi) { const L = hyp(b[0] - a[0], b[1] - a[1]) || 1; let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; if (nx * 0.6 - ny < 0) { nx = -nx; ny = -ny; } const o = w / 2 - 0.7; art.line(x, hi, a[0] + nx * o, a[1] + ny * o, b[0] + nx * o, b[1] + ny * o, 1); } };
  const gap = (x, c, w) => { rect(x, '#1c7a3a', c[0] - w / 2 - 0.5, c[1] - w / 2 - 0.5, w + 1, w + 1); rect(x, '#a6ff8e', c[0] - w / 2 + 0.5, c[1] - w / 2 + 0.5, w - 1, w - 1); };
  // the halberd in a hand at (hx, hy), pointing a (0 down, half a turn up); the crescent on the side it is swung to
  function weapon(x, hx, hy, a, down) {
    const d = [sin(a), cos(a)], n = [-cos(a), sin(a)], at = (u, v) => [hx + d[0] * u + n[0] * v, hy + d[1] * u + n[1] * v], tail = down === undefined ? 20 : down; let q;
    on(x, () => art.line(x, ST[0], ...at(-tail, 0), ...at(31, 0), 4)); art.line(x, '#5a4a4e', ...at(-tail, 0), ...at(31, 0), 2); for (const u of [-tail + 1, -8, 7, 18]) { q = at(u, 0); rect(x, ST[4], q[0] - 1, q[1] - 1, 2, 2); }
    const B = [[24, 1], [23, 5], [18.6, 8.6], [13, 10.4], [17, 13.6], [23.6, 15.6], [30, 14.6], [35.4, 11.4], [37.6, 8.4], [32, 8], [29.6, 5], [29.4, 1]], big = B.map(p => at(p[0] + (p[0] > 26 ? 1.2 : -1.2), p[1] + (p[1] > 9 ? 1.4 : 0))); on(x, () => poly(x, ST[0], big)); poly(x, '#93a1b5', B.map(p => at(...p))); poly(x, ST[2], [[25, 1], [24.4, 5.6], [21.4, 9], [27, 10.6], [32, 8.8], [28.6, 5], [28.4, 1]].map(p => at(...p)));
    const E = [[13.6, 11], [17.6, 13], [23.6, 14.8], [29.6, 13.8], [34.8, 10.8], [37, 8.8]]; for (let i = 1; i < E.length; i++) art.line(x, '#f2f8ff', ...at(...E[i - 1]), ...at(...E[i]), 1);
    on(x, () => poly(x, ST[0], [[23, -0.6], [31, -0.6], [31, -2.4], [35.6, -9.6], [29, -6.6], [24, -4.4]].map(p => at(...p)))); poly(x, ST[4], [[25, -1], [29.6, -1], [30, -3], [33.8, -8], [28.4, -5.4], [25.4, -3.6]].map(p => at(...p)));
    on(x, () => art.line(x, ST[0], ...at(29, 0), ...at(43, 0), 4)); art.line(x, '#c3cfe0', ...at(29, 0), ...at(41, 0), 2); art.line(x, '#ffffff', ...at(33, 0.4), ...at(43, 0.4), 1); q = at(27, 0); rect(x, ST[3], q[0] - 2, q[1] - 2, 4, 4); rect(x, ST[5], q[0], q[1] - 1, 1, 1);
  }
  const geo = q => {
    const leg = (t, k) => { const a = t * RD, b = (t - k) * RD; return [sin(a) * T9, cos(a) * T9, sin(a) * T9 + sin(b) * T9, cos(a) * T9 + cos(b) * T9, b]; }, arm = (s, e) => { const a = s * RD, b = (s + e) * RD; return [sin(a) * U9, cos(a) * U9, sin(a) * U9 + sin(b) * U9, cos(a) * U9 + cos(b) * U9, b]; };
    const LF = leg(q.lF, q.lFk), LB = leg(q.lB, q.lBk), gy = FH - 4, hy = q.air ? gy - 2 * T9 + (q.hy || 0) * SCALE : gy - max(LF[3], LB[3]), hx = FW / 2 + (q.hx || 0) * SCALE, sl = sin(q.lean * RD), cl = cos(q.lean * RD), sx = hx + sl * 12 * SCALE, sy = hy - cl * 12 * SCALE;
    return { q, LF, LB, AF: arm(q.aF, q.aFe), AB: arm(q.aB, q.aBe), hx, hy, sl, cl, sx, sy, wa: (q.wa === undefined ? 180 : q.wa) * RD, w: min(170, q.tr === undefined ? 10 : q.tr) * RD, gy };
  };
  function paintHer(x, g, o) {   // o { hand, helm, weap: she has them, aw, strikes: a frame of a blow }
    const S = SCALE, at = (u, v) => [g.sx + g.cl * u * S + g.sl * v * S, g.sy + g.sl * u * S - g.cl * v * S], A = [g.sx + S, g.sy + 2 * S], B = [g.sx - 1.6 * S, g.sy + 2 * S], flatOut = abs(g.q.lean) > 60;
    // the cloak, torn
    { const w = g.w * 0.72, dx = -sin(w), dy = cos(w), nx = dy, ny = -dx, L = 27 * S, t = at(-1.6, 0.6), P = (l, s) => { const X = t[0] + dx * l + nx * s, Yy = t[1] + dy * l + ny * s + sin(l * 0.21 + g.w * 3) * 1.6 * (l / L); return [X, min(Yy, g.gy + 1.4)]; }; poly(x, CLK[0], [P(-1, 4.6), P(L * 0.5, 7), P(L * 0.94, 9), P(L * 0.82, 5), P(L * 1.04, 3), P(L * 0.86, -1), P(L * 0.98, -4.6), P(L * 0.72, -6), P(L * 0.84, -9.4), P(L * 0.4, -6.4), P(-1, -4)]); poly(x, CLK[1], [P(0, 3.6), P(L * 0.5, 5.4), P(L * 0.84, 7), P(L * 0.76, 4), P(L * 0.95, 1.8), P(L * 0.78, -1.6), P(L * 0.88, -4.6), P(L * 0.66, -5), P(L * 0.72, -7.6), P(L * 0.4, -5.2), P(0, -3)]); art.line(x, CLK[2], ...P(3, 0.6), ...P(L * 0.74, 0.8), 2); art.line(x, CLK[3], ...P(2, -3.4), ...P(L * 0.66, -6.6), 1); art.line(x, CLK[0], ...P(5, 3), ...P(L * 0.7, 4), 1); }
    if (!o.hand && o.weap) { const h = [B[0] + g.AB[2], B[1] + g.AB[3]]; weapon(x, h[0], h[1], flatOut ? 96 * RD : o.strikes ? g.wa : PI * 0.985, o.strikes ? 20 : min(24, g.gy + 1 - h[1])); }
    // the far arm and the far leg
    bar(x, B, [B[0] + g.AB[0], B[1] + g.AB[1]], 4, ST[1]); bar(x, [B[0] + g.AB[0] * 1.2, B[1] + g.AB[1] * 1.2], [B[0] + g.AB[2], B[1] + g.AB[3]], 4, ST[1], ST[3]); gap(x, [B[0] + g.AB[0], B[1] + g.AB[1]], 3); rect(x, ST[2], B[0] + g.AB[2] - 2, B[1] + g.AB[3] - 2, 4, 4);
    const leg = (ox, L, c, hi, foot) => { const K = [ox + L[0], g.hy + L[1]], F = [ox + L[2], g.hy + L[3]], f = L[4] * 0.5, toe = abs(L[4]) > 1 || g.q.air ? [sin(1.35 + f) * 6, cos(1.35 + f) * 6] : [6.6, 0.6]; bar(x, [ox, g.hy], K, 5, c, hi); on(x, () => poly(x, ST[0], [[F[0] - 3.4, F[1] - 2.6], [F[0] + 3, F[1] - 2.6], [F[0] + toe[0] + 2, F[1] + toe[1] + 0.8], [F[0] + toe[0] + 1, F[1] + toe[1] + 2.6], [F[0] - 3.4, F[1] + 2.6]])); poly(x, c, [[F[0] - 2.4, F[1] - 2], [F[0] + 2, F[1] - 2], [F[0] + toe[0], F[1] + toe[1] + 0.6], [F[0] + toe[0], F[1] + toe[1] + 1.8], [F[0] - 2.4, F[1] + 1.8]]); art.line(x, foot, F[0] + 1, F[1] - 1.2, F[0] + toe[0] - 1, F[1] + toe[1] + 0.4, 1); bar(x, [K[0] + L[2] * 0.02, K[1] + 2], F, 4, c, hi); gap(x, [K[0] - 0.4, K[1] + 0.6], 3); on(x, () => art.disc(x, ST[0], K[0] + 0.8, K[1] - 1.2, 3.6)); art.disc(x, foot === ST[5] ? ST[3] : c, K[0] + 0.8, K[1] - 1.2, 2.4); rect(x, foot, K[0] + 1, K[1] - 3, 2, 1); };
    leg(g.hx - 1.6 * S, g.LB, ST[1], ST[2], ST[3]); leg(g.hx + 1.2 * S, g.LF, ST[2], ST[4], ST[5]);
    // the plates round the hips, the fire over them, the breastplate
    const w8 = g.w * 0.12, H = (u, v) => [g.hx + u * S - sin(w8) * v, g.hy + v * S]; if (!flatOut) { on(x, () => poly(x, ST[0], [H(-5.2, -2.6), H(5.4, -2.6), H(6.6, 4.4), H(3.4, 6.6), H(0.8, 3.4), H(-2.4, 6.4), H(-6.4, 4)])); poly(x, ST[2], [H(-4.4, -1.8), H(4.6, -1.8), H(5.6, 3.8), H(3.4, 5.4), H(1, 2), H(-2.2, 5.2), H(-5.4, 3.4)]); art.line(x, ST[4], ...H(1.6, -1), ...H(5, 3.4), 1); art.line(x, ST[3], ...H(-3.6, -1), ...H(-4.6, 3), 1); }
    { const a = at(-4.4, -10.6), b = at(4.4, -10.6); art.line(x, '#1c7a3a', a[0], a[1], b[0], b[1], 4); art.line(x, '#4fd860', a[0], a[1], b[0], b[1], 2); art.line(x, '#e4ffd2', ...at(-2.6, -10.6), ...at(3, -10.6), 1); }
    on(x, () => poly(x, ST[0], [at(-5.8, 1.8), at(5.4, 2), at(7.2, -3), at(6, -8), at(4, -10.2), at(-4, -10.2), at(-5.8, -7), at(-6.8, -2)])); poly(x, ST[2], [at(-4.8, 1), at(4.6, 1.2), at(6.2, -3), at(5, -7.6), at(3.4, -9.4), at(-3.4, -9.4), at(-4.8, -6.6), at(-5.8, -2)]); poly(x, ST[3], [at(0.6, 1), at(4.4, 1), at(6, -3), at(4.8, -7.4), at(2.4, -9.2), at(1.4, -3)]); art.line(x, ST[5], ...at(3.8, 0.4), ...at(5.4, -3), 1); art.line(x, ST[4], ...at(5.4, -3.4), ...at(4, -7.6), 1); art.line(x, ST[1], ...at(1, 0), ...at(1.8, -8.6), 1); art.line(x, ST[4], ...at(-3.6, 0.8), ...at(3.6, 1), 1);
    // the fire at the neck, the helmet
    const hx = g.sx + g.sl * 6 * S + S, hy = g.sy - g.cl * 6 * S; { const a = at(-2.6, 2), b = at(2.6, 2); art.line(x, '#1c7a3a', a[0], a[1], b[0], b[1], 4); art.line(x, '#a6ff8e', a[0], a[1], b[0], b[1], 2); }
    if (o.helm && !o.aw) { const turned = flatOut ? (g.q.lean < 0 ? 3 : 1) : 0, px = (c, gx, gy) => HELMET.forEach((r, j) => { for (let i = 0; i < HW; i++) { const k = c || COL[r[i]]; if (!k || r[i] === '.') continue; const u = i - 8, v = j - 11, X = turned === 3 ? v : turned === 1 ? -v : u, Yy = turned === 3 ? -u : turned === 1 ? u : v; rect(x, k, floor(hx) + X + gx, floor(hy + 1.4) + Yy + gy, 1, 1); } }); on(x, () => { px(ST[0], 0, 1); px(ST[0], -1, 0); px(ST[0], 1, 0); }); px(null, 0, 0); }
    if (o.aw && o.helm) { const X = floor(g.hx - 6 * S), Yy = floor(g.hy + 1); for (const e of [1, 0]) HELMET.forEach((r, j) => { for (let i = 0; i < HW; i++) { const c = COL[r[i] === 'g' ? 'k' : r[i]]; if (c && r[i] !== '.') { if (e) { rect(x, ST[0], X + i - 10, Yy + j - 8, 3, 1); rect(x, ST[0], X + i - 9, Yy + j - 9, 1, 3); } else rect(x, c, X + i - 9, Yy + j - 8, 1, 1); } } }); }   // awake: it hangs at her side
    // the halberd, the near arm, the shoulder over it
    const E = [A[0] + g.AF[0], A[1] + g.AF[1]], HD = [A[0] + g.AF[2], A[1] + g.AF[3]]; if (o.hand && o.weap) { const up = abs(g.wa / RD - 180) < 14 && !g.q.air; weapon(x, HD[0], HD[1], g.wa, up ? min(26, g.gy + 1.4 - HD[1]) : 20); }
    bar(x, A, E, 4, ST[2], ST[4]); if (o.hand) { const u = [sin(g.AF[4]), cos(g.AF[4])]; bar(x, [E[0] + u[0] * 1.6, E[1] + u[1] * 1.6], HD, 5, ST[3], ST[5]); const cf = [E[0] + u[0] * 1.8, E[1] + u[1] * 1.8]; art.line(x, ST[4], cf[0] + u[1] * 3, cf[1] - u[0] * 3, cf[0] - u[1] * 3, cf[1] + u[0] * 3, 2); on(x, () => art.disc(x, ST[0], HD[0], HD[1], 3.6)); art.disc(x, ST[3], HD[0], HD[1], 2.5); rect(x, ST[5], HD[0], HD[1] - 2, 2, 1); gap(x, E, 3); } else { gap(x, E, 4); x.save(); x.translate(R(E[0]), R(E[1])); x.rotate(PI - g.AF[4]); for (let L = 0; L < 4; L++) tongue(x, FIRE[L], 0, [6, 4.4, 3, 1.4][L], [11, 8.4, 6, 3][L], g.w * 3 + g.LF[0], 1); x.restore(); }
    const pc = at(0, -0.4); on(x, () => art.disc(x, ST[0], pc[0], pc[1], 6.6)); for (const [u, v, a, b] of [[-3, 2.4, -5.6, 6.4], [0.8, 3.8, 1.2, 9], [3.8, 2.2, 7, 5.6]]) { on(x, () => art.line(x, ST[0], ...at(u, v), ...at(a, b), 3)); art.line(x, ST[4], ...at(u, v), ...at(a, b), 1); rect(x, ST[5], at(a, b)[0], at(a, b)[1], 1, 1); }
    poly(x, ST[1], [at(-5.2, -0.4), at(5.2, -0.4), at(4.4, -4.6), at(0, -5.6), at(-4.6, -4.4)]); poly(x, ST[2], [at(-5.2, 0.6), at(5.4, 0.6), at(4.8, -3), at(0, -3.8), at(-4.8, -2.8)]); poly(x, ST[3], [at(-5, -0.4), at(-4, 2.6), at(0, 4.2), at(4, 3), at(5.4, -0.6), at(0, -1.4)]); art.line(x, ST[5], ...at(-1.6, 3.4), ...at(3.2, 2.6), 1); art.line(x, ST[4], ...at(3.6, 2.4), ...at(4.8, -0.2), 1); art.line(x, ST[4], ...at(1, -2.6), ...at(4.4, -2.2), 1);
  }
  const parts = id => { const m = /^rowan(_aw)?(?:_([hnxw]))?/.exec(id), v = m && m[2]; return { aw: !!(m && m[1]), hand: v !== 'h' && v !== 'x', helm: v !== 'n' && v !== 'x', weap: v !== 'w' }; };
  const _bake = art.bake; art.bake = function (id, cfg, set) {
    if (!/^rowan(_aw)?(_[hnxw])?([+#]|$)/.test(id)) return _bake.apply(this, arguments);
    const L = art.SETS[set], all = set === 'hero' ? L.concat(Object.keys(OWN)) : L, keep = {}; all.concat(['b1', 'b2', 'b3', 'b4']).forEach(n => { if (MY[n]) { keep[n] = art.POSES[n]; art.POSES[n] = MY[n]; } }); art.SETS[set] = all;
    try {
      _bake.apply(this, arguments); const F = [], W = []; all.forEach(n => (art.POSES[n] || []).forEach((q, k) => { F.push(geo(q)); W.push(n.replace(/^b(\d)/, 'a$1') + k); })); const s = art.sheets[id], z = s.job, o = parts(id);
      F.forEach((g, i) => { const f = q => [q[0] - FW / 2, q[1] - (FH - 2)], a = [g.sx + SCALE, g.sy + 2 * SCALE], b = [g.sx - 1.6 * SCALE, g.sy + 2 * SCALE]; SPOT[W[i]] = { neck: f([g.sx + g.sl * 2, g.sy - g.cl * 2]), head: f([g.sx + g.sl * 6 * SCALE + SCALE, g.sy - g.cl * 6 * SCALE]), ef: f([a[0] + g.AF[0], a[1] + g.AF[1]]), eb: f([b[0] + g.AB[0], b[1] + g.AB[1]]), kf: f([g.hx + 1.2 * SCALE + g.LF[0], g.hy + g.LF[1]]), kb: f([g.hx - 1.6 * SCALE + g.LB[0], g.hy + g.LB[1]]), hand: f([a[0] + g.AF[2], a[1] + g.AF[3]]), waist: f([g.hx, g.hy - 2]), a: g.AF[4], lean: g.q.lean, wa: g.wa }; });
      art.sheets[id] = art.sheet({ fw: FW, fh: FH, cols: s.cols, ox: FW / 2, oy: FH - 2, anims: s.anims, cfg }, { n: z.n, paint(x, i) { paintHer(x, F[i], Object.assign({ strikes: /^(a\d|launcher|sweep|air)/.test(W[i]) }, o)); }, passes: z.passes, face: z.face });
    } finally { art.SETS[set] = L; Object.keys(keep).forEach(n => { art.POSES[n] = keep[n]; }); }
  };
  // which of her pictures: without the hand and the helmet that are out, without the halberd while the big one is in her hands
  const _sheet = P.sheet; P.sheet = function () { const s = _sheet.apply(this, arguments), y = this.thR; if (!y || typeof s !== 'string' || !/^rowan(_aw)?$/.test(s)) return s; const v = y.big ? '_w' : y.hand && y.helm ? '_x' : y.hand ? '_h' : y.helm ? '_n' : ''; return v && art.sheets[s + v] ? s + v : s; };

  // ================= the fire in the gaps burns while one looks =================
  let who = null;   // she, while she is being drawn
  // a lick of flame of a few pixels, its root at (x, y): w wide, h high
  const lick = (ctx, x, y, w, h, t, sd) => { x = R(x); y = R(y); for (let i = 0; i < w; i++) { const u = (i + 0.5) / w - 0.5, k = h * (1 - abs(u) * 1.5) * (0.66 + 0.5 * h2(i + sd * 7, (t + sd * 3) >> 2)), q = max(1, R(k)), X = x - (w >> 1) + i; rect(ctx, FIRE[1], X, y - q, 1, q + 1); if (q > 2) rect(ctx, FIRE[2], X, y - R(q * 0.6), 1, R(q * 0.6) + 1); if (q > 3 && abs(u) < 0.25) rect(ctx, FIRE[3], X, y - 1, 1, 2); } if (h > 4 && (t + sd * 5) % 11 < 4) rect(ctx, FIRE[2], x + ((t + sd) % 3) - 1, y - h - ((t + sd * 5) % 11), 1, 1); };
  // fire where a head should be: (0, 0) the neck
  const headfire = i => TH.pic('rowhf' + i, 44, 76, c => { const a = i / 8 * PI * 2; for (let L = 0; L < 4; L++) [[-3, -0.62, 19, 7], [-1.4, -0.2, 27, 9], [1.6, 0.16, 20, 8], [3, 0.5, 11, 5], [-4, -1.1, 12, 5]].forEach((h, j) => { c.save(); c.translate(h[0] * 0.8, [1, 0, -1, -1][L]); c.rotate(h[1] + 0.12 * sin(a + j * 2)); tongue(c, FIRE[L], 0, h[3] * [1.2, 0.86, 0.54, 0.28][L], h[2] * [1, 0.78, 0.54, 0.32][L] * (0.88 + 0.2 * sin(a + j * 2.2)), a + j * 1.7, (j - 1) * -1.4); c.restore(); }); }, { outline: '#0c3a1c' });
  const flick = (ctx, id, anim, fi, x, y, d, ky, al) => {
    const q = SPOT[anim + (fi | 0)] || SPOT[anim + '0']; if (!q) return; const o = parts(id), t = SW.frame, big = o.aw ? 1 : 0, lie = abs(q.lean) > 60, up = who && sworn(who) ? 1.8 : 1, F = (k, w, h, s, dx, dy) => lick(ctx, x + (q[k][0] + (dx || 0)) * d, y + (q[k][1] + (dy || 0)) * ky, w + (up > 1 ? 1 : 0), h * up, t, s); ctx.save(); ctx.globalAlpha *= al;
    if (!lie) { if (o.helm && !o.aw) F('neck', 3, 4, 1, -4, 1); else if (!o.aw) flat(ctx, headfire((t >> 1) & 7), x + (q.neck[0] + 0.5) * d, y + (q.neck[1] - 1) * ky, d); }
    if (!o.hand) F('ef', 5, 8, 2, 1, 1); else F('ef', 3, 4 + big * 3, 2, -1, 1); F('eb', 2, 4 + big * 3, 3, -1, 1); F('kf', 2 + big, 3 + big * 3, 4, -2, 1); if (big) { F('kb', 2, 5, 5, -1, 1); F('waist', 5, 6, 6, -2, 0); } ctx.restore();
  };
  // the woman of fire stands out of the neck of the armour; she leans back when it runs
  const soul = (ctx, x, y, d, lag, k, al) => flat(ctx, woman((SW.frame >> 1) & 7, k || 0.7), x - (lag || 0) * d, y, d, al);
  const mine = p => (p && p.state === 'cast' && p.pose && p.pose[0].slice(0, 3) === 'row' ? p.pose : null);   // one of her own poses: the big pieces are put where that pose has them
  // the game leans a body that casts and puts it a step forward (js/strike-plus.js); she leans as her own poses say, so that is taken back
  const upright = (ctx, p, y) => { if (!mine(p)) return; const m = ctx.getTransform(), S9 = SW.strikePlus, b = m.c && m.b === 0 && S9 && S9.bodyOf ? S9.bodyOf(p) : null; if (b) ctx.transform(1, 0, -m.c, 1, m.c * y - R(b.dx) * p.face, 0); };
  const _ad = art.draw; art.draw = function (ctx, id, anim, fi, x, y, flip, o) {
    if (typeof id !== 'string' || id.charCodeAt(0) !== 114 || !/^rowan(_|$|[+#])/.test(id)) return _ad.apply(this, arguments);
    const own = who && who.state === 'cast' && who.pose && !/[+#]/.test(id) && art.sheets[id] && art.sheets[id].anims[who.pose[0]] ? who.pose : null, an = own ? own[0] : anim, fr = own ? own[1] : fi | 0; if (mine(who) && SW.anim) SW.anim.tf = null;
    const d = flip ? -1 : 1, tf = SW.anim && SW.anim.tf, ky = tf && tf.sy ? tf.sy : 1, live = !(o && (o.flash || o.alpha !== undefined && o.alpha < 1)); ctx.save(); try { upright(ctx, who, y); if (live && parts(id).aw) { const q = SPOT[an + fr] || SPOT[an + '0']; if (q && abs(q.lean) < 60) soul(ctx, x + q.neck[0] * d, y + (q.neck[1] + 2) * ky, d, who ? SW.clamp(who.vx * d * 1.6, -5, 7) : 0); }
    const r = _ad.apply(this, arguments); if (!(o && o.flash)) flick(ctx, id, an, fr, x, y, d, ky, o && o.alpha !== undefined ? o.alpha : 1); return r;
    } finally { ctx.restore(); }
  };

  // ================= the pieces, when nothing holds them =================
  // [piece, where it sits from her feet when she looks right, its turn, its size, when it comes home (0 first), where it lies in the heap, how]
  const UP = -PI / 2, LAY = [
    ['shoulder', -5.5, -31, 0, 0.4, 4, -17, -8, -0.6], ['sleeve', -7, -26, 0.15, 0.4, 4, -28, -4, 1.4], ['fist', -8, -18, 1.5, 0.36, 5, -33, -5, 2.6], ['greave', -4, -9, 0, 0.36, 0, -22, -7, -1.45], ['halberd', 13.6, -35, UP, 0.46, 5, -8, -4, -PI + 0.05], ['skirt', 0, -17, 0, 0.4, 1, -7, -8, 0.2],
    ['greave', 4, -9, 0, 0.36, 0, 24, -7, 1.5], ['chest', 0, -25, 0, 0.42, 2, 1, -11, 0.35], ['helm', 1.5, -40, 0, 0.42, 6, 10, -19, -0.4], ['sleeve', 5, -27, -0.5, 0.4, 4, 29, -4, 1.6], ['fist', 12, -25, -0.1, 0.36, 5, 35, -6, 0.4], ['shoulder', 4.5, -31, 0, 0.42, 4, 17, -9, 0.6]];
  // a piece drawn pointing a (as if she looked right), facing d
  const lay1 = (ctx, n, x, y, d, a, k, lit, al) => (n === 'halberd' ? blit(ctx, halberd(PI - a, k, 0), x, y, -d, al) : blit(ctx, PC[n](a, k, lit), x, y, d, al));   // (the halberd's edge goes the way the clock does: in front when it stands, below when it comes down)
  // all of them: at(i, L) -> [x, y, turn, size, alpha] from her feet, or null; mid(): what is between the far ones and the near ones
  const whole = (ctx, sx, sy, d, lit, at, mid) => LAY.forEach((L, i) => { if (i === 5 && mid) mid(); const q = at(i, L); if (q) lay1(ctx, L[0], sx + q[0] * d, sy + q[1], d, q[2], q[3], lit, q[4]); });
  // her cloak: u 0 it hangs, 1 it lies
  const CLA = TH.po('-4,-33 2,-33 -3,-18 -5,-4 -8,-7 -10,-1 -13,-5 -17,-2 -16,-14 -9,-28'), CLB = TH.po('-12,-10 8,-12 20,-6 31,-1 14,0 3,-2 -8,1 -24,0 -42,-1 -27,-7');
  const cloak = (ctx, x, y, d, u, al) => { const q = CLA.map((a, i) => [x + lerp(a[0], CLB[i][0], u) * d, y + lerp(a[1], CLB[i][1], u)]); ctx.save(); if (al !== undefined) ctx.globalAlpha *= al; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(ctx, CLK[0], q.map(p => [p[0] + a, p[1] + b])); poly(ctx, CLK[1], q); TH.line(ctx, q[1][0], q[1][1] + 1, q[3][0], q[3][1], 2, CLK[2]); TH.line(ctx, q[9][0], q[9][1], q[8][0], q[8][1], 1, CLK[3]); ctx.restore(); };
  // fire where the plates do not meet
  const GAPS = [[-1, -33, 5, 9], [-8, -22, 3, 6], [6, -22, 3, 6], [0, -18, 6, 8], [-4, -13, 3, 6], [4, -13, 3, 6]];
  const gaps = (ctx, sx, sy, d, t, k, al) => { ctx.save(); if (al !== undefined) ctx.globalAlpha *= al; GAPS.forEach((g, i) => lick(ctx, sx + g[0] * d, sy + g[1], g[2] + 1, g[3] * k, t, i + 2)); ctx.restore(); };

  // splinters, cut in facets: 0 plate, 1 stone, 2 stone, 3 a needle of steel; i their turn. The light always comes from the left above
  const CHIP = [['-7,2 -3,-3 4,-4 8,-1 2,4', '#dbe5f2', '#8292aa', '#3a4454'], ['-6,4 -4,-4 1,-7 6,-2 5,5 -1,6', '#a4aa98', '#6e7468', '#3c413a'], ['-8,2 -2,-4 8,-2 3,4', '#949a88', '#5c6257', '#33382f'], ['-9,1 1,-2 9,0 0,3', '#ffffff', '#a4b0c2', '#4a5568']];
  const chip = (n, i, k) => TH.pic(['rowch', n, i & 7, k].join(), R(24 * k), R(24 * k), c => { const a = (i & 7) / 8 * PI * 2, C = CHIP[n], q = TH.po(C[0]).map(([x, y]) => [(x * cos(a) - y * sin(a)) * k, (x * sin(a) + y * cos(a)) * k]), m = [q.reduce((s, p) => s + p[0], 0) / q.length + 0.8 * k, q.reduce((s, p) => s + p[1], 0) / q.length + 0.8 * k]; q.forEach((p, j) => { const b = q[(j + 1) % q.length], ex = b[0] - p[0], ey = b[1] - p[1], s = (-0.5 * ey + 0.86 * ex) / (hyp(ex, ey) || 1); poly(c, s > 0.3 ? C[1] : s > -0.45 ? C[2] : C[3], [p, b, m]); }); }, { outline: '#05080a' });
  // wedges round a point, the middle left free: n of them from r0 to r1, w half as wide as one is at its root
  const wedges = (ctx, x, y, r0, r1, n, a, w, col, f) => { for (let i = 0; i < n; i++) { const b = a + i / n * PI * 2 + (h2(i, n) - 0.5) * 0.3, R1 = r0 + (r1 - r0) * (0.55 + 0.45 * h2(i, 11)), u = cos(b), v = sin(b) * (f || 1); poly(ctx, col, [[x + u * r0 - v * w, y + v * r0 + u * w], [x + u * R1, y + v * R1], [x + u * r0 + v * w, y + v * r0 - u * w]]); } };
  // dust: low banks of grit that run out along the floor and fall apart. w how far, k 0 to 1, h how high, m how coarse
  // the stroke of a blade: thin where it began, heaviest just behind the edge, and it ends in a point
  const sweep9 = (ctx, cx, cy, r, a0, a1, w, cols, d, sq, pk) => { const n = max(4, R(abs(a1 - a0) * r / 1.6)); pk = pk || 0.7; cols.forEach((c, k) => { ctx.fillStyle = c; const ww = w * (1 - k / cols.length); for (let i = 0; i <= n; i++) { const u = i / n, q = R(ww * sin(PI / 2 * (u < pk ? u / pk : (1 - u) / (1 - pk)))), a = lerp(a0, a1, u); if (q > 0) ctx.fillRect(R(cx + cos(a) * r * (d || 1) - q / 2), R(cy + sin(a) * r * (sq || 1) - q / 2), q, q); } }); };
  const dust = (ctx, x, y, w, k, sd, h, m) => { if (k < 0 || k >= 1) return; m = m || 1; const g = out(k), n = 12; for (let i = 0; i < n; i++) { const u = h2(i, sd + 1), X = R(x + (i % 2 ? 1 : -1) * w * (0.15 + 0.85 * u) * g), Yy = R(y - (h || 7) * (0.3 + 0.9 * h2(i, sd + 3)) * sin(min(1, 0.16 + k * 1.1) * PI) * (1 - u * 0.45)), W = R((6 + 8 * h2(i, sd + 5)) * (1 - k * 0.5) * m), H = max(2, R(3 * m)); if (k > 0.55 && i % 3) { for (let j = 0; j < 4; j++) rect(ctx, DUST[1 + (j & 1)], X + (h2(i, j) - 0.5) * W * 2, Yy - h2(j, i + 2) * 6 * m, j % 3 ? 1 : 2, 1); continue; } rect(ctx, DUST[0], X - (W >> 1), Yy - H + 1, W, H + 1); rect(ctx, DUST[1], X - (W >> 1) + 1, Yy - H, W - 2, H); rect(ctx, DUST[2], X - (W >> 1) + 2, Yy - H, max(1, W - 5), 1); } };
  // iron strikes: a white star, then wedges that fly apart (they go on while the game stands still), splinters that fall. o { r, n, cols [dark, main, light], chip 'line', kind which splinters, flat, up, hole: the middle stays free, somebody stands in it }
  const burst = (z, x, y, o) => {
    const r = o.r || 18, c = o.cols, n = o.n === undefined ? 9 : o.n, sd = o.seed === undefined ? R(x * 7 + y) % 997 : o.seed, life = (o.life || 18) + 8, f = o.flat ? 0.6 : 1, kd = o.kind !== undefined ? o.kind : c === EARTHC ? 1 : 0;
    const born = SW.frame; return show(z, x, y, life, (ctx, sx, sy, t) => {
      const T = max(t, SW.frame - born); if (o.hole) { if (T < 9) { const q = r * (0.62 + 0.07 * T), w = max(1, (r * 0.16) * (1 - T / 10)); if (T < 6) wedges(ctx, sx, sy, q - 2, r * 1.75, 13, sd, w + 1.6, c[0], f); wedges(ctx, sx, sy, q, r * 1.6, 13, sd, w, T < 4 ? '#ffffff' : T < 7 ? c[2] : c[1], f); } } else if (T < 4) { ctx.save(); ctx.translate(sx, sy); ctx.scale(1, f); TH.star(ctx, 0, 0, r * 0.5, r * 1.5, 9, sd, c[0]); TH.star(ctx, 0, 0, r * 0.34, r * 1.2, 9, sd, '#ffffff'); ctx.restore(); } else if (T < 10) { const k = (T - 4) / 6; wedges(ctx, sx, sy, r * (0.55 + 0.7 * k), r * (1.55 + 0.35 * k), 9, sd, max(1, r * 0.12 * (1 - k)), c[1], f); wedges(ctx, sx, sy, r * (0.6 + 0.7 * k), r * (1.35 + 0.35 * k), 9, sd, max(0.6, r * 0.06 * (1 - k)), k < 0.4 ? '#ffffff' : c[2], f); }
      for (let i = 0; i < n; i++) { const a = h2(i, sd) * PI * 2, v = r * (0.09 + h2(i, sd + 3) * 0.13), vx = cos(a) * v, vy = sin(a) * v * 0.8 - (o.up || 0) * 0.12 - 1, px = sx + vx * t, py = sy + vy * t + 0.13 * t * t; if (t > life * (0.6 + h2(i, 5) * 0.4)) continue; if (o.chip === 'line' && i % 3) { const w = Math.max(2, 9 * (1 - t / life)), q = hyp(vx, vy + 0.26 * t) || 1; TH.line(ctx, px, py, px - vx / q * w, py - (vy + 0.26 * t) / q * w, i % 2 ? 2 : 1, c[1 + (i & 1)]); } else flat(ctx, chip(kd === 1 ? 1 + (i & 1) : i % 2 ? 3 : 0, (i + (t >> 1)) | 0, [0.4, 0.6, 0.9][i % 3] * (r > 34 ? 1.25 : 1)), px, py, 1); }
    });
  };

  // ================= what is drawn with her =================
  const plain = p => { const L = fx.list; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.k === 'KPM' && q.own === p && q.m !== 'ult') || ((q.k === 'KPC' || q.k === 'SHS') && q.own === p) || (q.k === 'SHR' && q.id === 'rowan')) L.splice(i, 1); } };   // the marks the game gives everybody: iron needs none
  const _gl = art.glow; art.glow = function () { return who ? undefined : _gl.apply(this, arguments); };
  // the mark of the Counted, on the floor under one who has sworn: a ring of thorns and three small leaves
  const oathmark = (ctx, sx, sy, t, half) => {
    const rx = 31, ry = 7; TH.oval(ctx, sx, sy, rx, ry, '#06160c', 3, { half }); TH.oval(ctx, sx, sy, rx, ry, FIRE[1], 1, { half }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + t * 0.012, s = sin(a); if ((s > 0) !== (half > 0)) continue; const x = sx + cos(a) * rx, y = sy + s * ry; TH.line(ctx, x, y, x + cos(a + 0.5) * 6, y + sin(a + 0.5) * 2 - 1, 1, i % 3 ? FIRE[1] : FIRE[2]); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + t * 0.012 + 0.4, s = sin(a); if ((s > 0) !== (half > 0)) continue; const c = cos(a), P = (r, w) => [sx + c * r - s * w, sy + s * r * 0.24 + c * w * 0.3]; poly(ctx, '#06160c', [P(9, 0), P(16, 6), P(28, 0), P(16, -6)]); poly(ctx, FIRE[1], [P(11, 0), P(17, 4), P(26, 0), P(17, -4)]); poly(ctx, FIRE[2], [P(12, 0), P(18, 1), P(24, 0), P(18, -1)]); }
  };
  const READY = []; let warm = 0;   // pictures carved one a frame while a round begins, so that nothing has to be carved in the middle of a move
  const draw = {
    before(ctx, p, sx, sy) {
      who = p; if (G.scene !== 'vs') return; plain(p); if (warm < READY.length && SW.frame % 2) READY[warm++](); const y = Y(p);
      upright(ctx, p, sy);
      if (p.onGround && p.state !== 'dead' && !(p.thHide > 0)) { ctx.globalAlpha = 0.45; rect(ctx, '#05080a', sx - 13, sy - 1, 26, 2); rect(ctx, '#05080a', sx - 8, sy + 1, 16, 1); ctx.globalAlpha = 1; } if (sworn(p) && p.state !== 'ult') oathmark(ctx, sx, sy, SW.frame, -1);
      if (y.door) y.door(ctx, sx, sy, false);
    },
    after(ctx, p, sx, sy) { who = null; if (G.scene !== 'vs') return; upright(ctx, p, sy); const y = Y(p); if (sworn(p) && p.state !== 'ult') oathmark(ctx, sx, sy, SW.frame, 1); if (y.door) y.door(ctx, sx, sy, true); if (y.big && !(p.thHide > 0)) y.big(ctx, sx, sy); }
  };

  // ================= the big things =================
  // what the blow breaks out of the ground: slabs of the moor, leaning the way it went. (0, 0) at the floor; i which one
  const MOOR = m9('stone', '#5c6058', { len: 4, amp: 1 }), MOOR2 = m9('stone', '#474b46', { len: 4, amp: 1 }), TURF = m9('fur', '#4e4a3c', { len: 3, amp: 0.8 });
  const RK = [['-15,10 -13,-14 -5,-34 6,-47 14,-41 15,-18 17,10', '3,8 7,-22 12,-36 18,-24 22,10', '-13,-14 -4,-18 6,-47'], ['-13,10 -14,-20 -7,-39 8,-56 13,-49 11,-20 16,10', '-20,10 -19,-9 -12,-22 -7,-6 -5,10', '-14,-20 -1,-26 8,-56'], ['-17,10 -14,-23 -4,-41 9,-51 17,-46 14,-19 19,10', '8,10 14,-15 21,-28 26,-14 27,10', '-14,-23 1,-26 9,-51']];
  const rock = (i, k) => sc('rowrk' + i + ',' + k, R(76 * k), R(86 * k), R(36 * k), R(70 * k), S => {
    S.scale(k); const [a, b, c] = RK[i]; S.group(MOOR2, { sm: 0, sd: 3 + i }, () => S.slab(TH.po(b), 5, 8)); S.group(MOOR, { sm: 0, sd: 7 + i, z: 3 }, () => S.slab(TH.po(a), 7, 11)); const q = TH.po(c); S.shade(q, -0.34, 1); S.shade([[q[1][0], q[1][1]], [q[1][0] + 3, 6]], -0.34, 1);
    S.ln([[q[2][0] - 1, q[2][1] + 3], [q[2][0] - 9, q[2][1] + 15]], '#c4c8b8', 1); S.ln([[q[2][0] + 3, q[2][1] + 5], [q[2][0] + 5, q[2][1] + 22]], '#8e9486', 1); S.group(TURF, { sm: 0, sd: 5, z: 9 }, () => S.slab(TH.po('-17,2 -8,-2 0,1 9,-2 18,2 20,12 -19,12'), 3, 5)); for (const [x, y] of [[-9, 0], [-2, 2], [5, 0], [12, 2]]) S.px(x, y, '#8f8a5c');
  }, EDGE);
  // the halberd as the fire remembers it
  const wraith = piece('wrai', 150, S => {
    S.group(SOUL, { sm: 1, sd: 3 }, () => S.cap(-62, 0, 1.9, 48, 0, 2.1)); S.group(SOUL, { sm: 1, sd: 8, z: 2 }, () => S.slab(TH.po('36,-1 34,-10 27,-17 14,-23 24,-29 37,-33 51,-31 62,-24 69,-16 54,-16 48,-10 47,-1'), 5, 6)); S.group(SOULH, { sm: 1, sd: 9, z: 6 }, () => S.slab(TH.po('38,-2 38,-12 32,-19 40,-24 50,-21 46,-11 45,-2'), 3, 4)); S.ln([[15, -23], [25, -28.6], [37, -32], [50, -30.4], [61, -23.6], [68, -16.4]], '#ffffff', 2);
    S.group(SOULH, { sm: 1, sd: 6, z: 3 }, () => { S.slab(TH.po('38,2 45,2 46,7 58,18 43,13 39,8'), 2.4, 5); S.slab(TH.po('46,-4 54,-3.4 74,0 54,3.4 46,4'), 2.6, 6); }); S.ln([[50, 0], [72, 0]], '#ffffff', 1);
  }, 32);
  // the breastplate as a door: o 0 shut, 1 wide open. (x, y) its middle, k its size; half 'back' the part behind whoever stands in it, 'front' the door
  const door = (ctx, x, y, d, k, o, half, t, al) => {
    const c = cos(o * 2.55), hx = x + 17 * k * d, W2 = 17 * k; if (half === 'back') { if (o <= 0.02) return; blit(ctx, shell(0, k), x, y, d, al); fire(ctx, x, y + 19 * k, 22 * k, 34 * k, t, { sd: 1 }); return; }
    if (c >= 0) blit(ctx, chest(0, k), hx - W2 * d * c, y, d, al, max(0.06, c), 1 + 0.06 * (1 - c)); else blit(ctx, shell(0, k), hx - W2 * d * c, y, -d, al, max(0.06, -c), 1.06);
  };
  // a whole knight, empty: ph 0-3 how he marches, 4 at attention, 5 the halberd raised, 6 brought down; m his size; how: 0 dark, only the eyes; 1 on fire
  const MARCH = [[7, -3, -5, 0], [2, 0, 1, -4], [-5, 0, 7, -3], [1, -4, 2, 0]];
  const knight = (ph, m, how) => TH.pic(['rowkn', ph, m, how].join(), R(132 * m), R(150 * m), c => {
    const b = 58 * m, up = ph < 4 ? (ph % 2 ? -1.6 : 0) : 0, F = MARCH[ph] || [0, 0, 0, 0], g = how ? 1 : 0; let gr = 0;
    c.save(); c.translate(0, b); c.scale(1, 1); { const q = CLA.map(([x, y]) => [(x - (ph < 4 ? 2 : 0) + (y > -20 ? (ph % 2 ? -2 : 0) : 0)) * m, (y + up) * m]); poly(c, CLK[0], q.map(p => [p[0] - 1, p[1] + 1])); poly(c, how ? CLK[1] : CLK[0], q); }
    const burn = L9 => { for (const [x, y, w, h] of L9) for (let L = 0; L < 4; L++) { c.save(); c.translate(x * m, (y + up) * m); tongue(c, FIRE[L], 0, w * m * [1.3, 1, 0.6, 0.3][L], h * m * [1.25, 0.95, 0.6, 0.3][L], ph * 1.9 + x + L * 0.2, sin(ph * 2 + x) * 2); c.restore(); } };
    whole(c, 0, 0, 1, 1, (i, L) => { let [n, x, y, a, k] = L; y += up; if (n === 'greave') { const s = gr++ ? 0 : 2; x += F[s]; y += F[s + 1] - up; a += F[s] * 0.035; } if (n === 'halberd') { if (ph === 5) { x = 7; y = -66; a = UP - 0.35; } else if (ph === 6) { x = 37; y = -20; a = 0.34; } else if (ph < 4) { x -= 1; a = UP + 0.1; } } if (i === 10) { if (ph === 5) { x = 8; y = -46; a = UP; } else if (ph === 6) { x = 17; y = -26; a = 0.3; } } if (i === 9 && ph === 5) { x = 6; y = -37; a = -2.6; } return [x * m, y * m, a, R(k * m * 50) / 50]; },
      () => { if (g) burn([[-6, -33, 8, 20], [5, -33, 7, 16], [0, -30, 10, 24], [-9, -20, 7, 14], [8, -20, 7, 14], [0, -10, 15, 15]]); });   // the fire is inside it, and shows where the plates do not meet
    if (g) burn([[-7.5, -21, 3.4, 7], [7, -21, 3.4, 7], [-4, -14, 3.4, 6], [4, -14, 3.4, 6], [0, -15.4, 5, 5]]);
    else { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.72; c.fillStyle = '#05090a'; c.fillRect(-90 * m, -90 * m, 180 * m, 180 * m); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const ex = 1.5 * m, ey = (-40 + up) * m; rect(c, '#2f9c40', ex + 0.6 * m, ey - 1.1 * m, 6 * m, max(1, 1.4 * m)); rect(c, HOT, ex + 1.6 * m, ey - 0.9 * m, 1.7 * m, max(1, m)); rect(c, HOT, ex + 4.4 * m, ey - 0.8 * m, 1.7 * m, max(1, m)); }
    c.restore();
  }, { outline: false });

  // ================= small helpers =================
  const under = (ctx, y, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, -200, SW.W, y + 201); ctx.clip(); try { fn(); } finally { ctx.restore(); } };   // nothing is drawn below the floor
  // what flies is iron: without the bright line the game draws behind every shot
  const bare = f => function () { const s = f.apply(null, arguments); if (s) { Object.defineProperty(s, '_cfTr', { get: () => [], set() {}, configurable: true }); s._kpW = 1; s._shWr = 1; } return s; };
  const foeOf = p => { const f = TH.foe(p); return f && f.p && !f.p.dead ? f.p : null; }, grip = p => { const f = TH.fOf(p); return (f && f.shots.find(s => s && s.isHold && !s.gone)) || null; };
  const clang = (z, x, y, k) => { sfx('block'); fx.shake(2 + 2 * k, 5); burst(z, x, y, { r: 13 * k, n: 8, cols: IRONC, chip: 'line', life: 12, seed: R(x + SW.frame) % 97 }); };
  // the direction of something that flies: [facing, its angle as if it flew to the right]
  const way = (vx, vy) => { const d = vx < 0 ? -1 : 1; return [d, Math.atan2(vy, abs(vx))]; };
  // the fire it leaves behind it, out of a hole `back` behind its middle
  const tail = (ctx, x, y, d, a, t, back, w, h, sd) => { const e = R(a / (PI / 4)); fire(ctx, x - d * cos(a) * back, y - sin(a) * back, w, h, t, { d, dir: (14 + e) % 8, sd }); };
  // lines of speed behind it
  const streak = (ctx, x, y, d, a, t, n, back, wide, len, cols) => { const ca = cos(a) * d, sa = sin(a), pa = cos(a); for (let j = 0; j < n; j++) { const o = (j / max(1, n - 1) - 0.5) * wide, l = len * (0.4 + 0.7 * h2(j, t >> 1)), X = x - ca * back - sa * d * o * 1, Yy = y - sa * back + pa * o; TH.line(ctx, X, Yy, X - ca * l, Yy - sa * l, j % 3 === 1 ? 2 : 1, cols[j % cols.length]); } };
  const cracked = (z, x, gy, len, n) => show(z, x, gy, n || 60, (ctx, sx, sy, t, v) => { ctx.globalAlpha = 1 - c1((t - v.life + 14) / 14); TH.cracks(ctx, sx, sy, len, c1(t / 5), '#05080a', t < 26 ? FIRE[1] : '#1c7a3a'); });

  // ================= U: Gauntlet. The fist flies off the end of her arm, and comes home =================
  const wrist = p => [p.x + p.face * 13, p.y - 26], FK = 1.1;
  const knuckles = (ctx, x, y, q, home) => {
    const hang = home && q.t < 6 && !q.quick, [d, a] = hang ? [q.d0, q.a0 * (1 - q.t / 6) - 0.5 * sin(q.t / 6 * PI)] : home ? way(-q.vx, -q.vy) : way(q.vx, q.vy);   // it stands in what it struck, kicks up, and on the way home the cuff goes first
    if (!home) { streak(ctx, x, y, d, a, q.t, 7, 26, 34, 58, ['#a6ff8e', '#e8f0fa', '#4fd860']); tail(ctx, x, y, d, a, q.t, 24 * FK, 24, 50, 1); const u = q.t & 1; ctx.globalAlpha = 0.75; sweep9(ctx, x + d * cos(a) * 2, y + sin(a) * 2, 27 + u * 2, a - 0.95, a + 0.95, 5, ['#4fd860', '#f6ffe8'], d, 1, 0.5); ctx.globalAlpha = 1; lay1(ctx, 'fist', x, y, d, a, FK, 1); }
    else { if (!hang) streak(ctx, x, y, -d, -a, q.t, 4, 22, 22, 30, ['#7cff9a', '#8b98ac']); tail(ctx, x, y, d, a, q.t, 24, hang ? 20 : 15, hang ? 34 - q.t * 2 : 22, 2); lay1(ctx, 'fist', x, y, d, a, hang ? FK : 1, 1); }
  };
  // the thread that calls it: green sparks from the piece to where it belongs
  const thread = (ctx, x0, y0, x1, y1, t) => { const L = hyp(x1 - x0, y1 - y0), n = min(26, R(L / 7)); for (let i = 1; i < n; i++) { const u = (i + (t % 6) / 6) / n, s = sin(u * PI) * 4 * sin(u * 9 - t * 0.5); rect(ctx, i % 3 ? FIRE[1] : FIRE[2], lerp(x0, x1, u), lerp(y0, y1, u) + s, i % 3 ? 1 : 2, i % 3 ? 1 : 2); } };
  // the second time it knows where he is: it rises or sinks until it is level with him
  const seeks = (q, e, d) => { if (!e || e.dead || (e.x - q.x) * d < 6) return; const n = max(3, (e.x - q.x) * d / max(4, abs(q.vx))); q.vy = lerp(q.vy, max(-6, min(6, (e.y - 22 - q.y) / n)), 0.34); };
  function fistOut(p, z, a, d, dmg, again, seek) {
    const y = Y(p), [wx, wy] = wrist(p); sfx('shoot'); sfx('explode'); fx.shake(6, 7);
    show(z, wx + d * 4, wy, 7, (ctx, sx, sy, t) => { if (t < 3) TH.star(ctx, sx, sy, 11, 36, 9, a, t < 2 ? '#ffffff' : FIRE[2]); else { ctx.save(); ctx.scale(d, 1); for (let i = 0; i < 7; i++) { const b = (i - 3) * 0.32 + a, r = 14 + t * 6, q = (30 - t * 3) * (0.6 + 0.5 * h2(i, 3)); TH.line(ctx, sx * d + cos(b) * r, sy + sin(b) * r, sx * d + cos(b) * (r + q), sy + sin(b) * (r + q), i % 2 ? 1 : 2, i % 3 ? FIRE[2] : '#ffffff'); } ctx.restore(); } });   // it goes off like a gun
    y.hand = bare(N.shot)(p, z, STY, { x: wx + d * 14, y: wy, vx: d * cos(a) * 10.5, vy: sin(a) * 10.5, g: 0, life: 66, w: 44, h: 30, dmg, kx: 4.8, ky: -2.4, stun: 30, heavy: true, ghost: true,
      paint(ctx, X, Yy, q) { knuckles(ctx, X, Yy, q, false); },
      tick(q, g, zz) { if (p.dead) { q.gone = true; y.hand = null; return; } if (seek) seeks(q, foeOf(p), d); const f = fl(zz, q.x, q.y); if (q.y > f - 13) { q.y = f - 13; q.vy = 0; } if (q.x < 18 || q.x > zz.pw - 18) q.end(g, zz, true); else if (q.t % 6 === 0) sfx('dash'); },
      onEnd(g, zz) { const x = inX(zz, this.x), hit = this.hits > 0; if (hit) { sfx('explode'); fx.shake(8, 9); G.hitstop = max(G.hitstop, 5); burst(zz, x + d * 14, this.y, { r: 30, n: 14, cols: GRN, chip: 'line', life: 16 }); burst(zz, x + d * 10, this.y, { r: 16, n: 8, cols: IRONC, life: 14, seed: 4 }); } else clang(zz, x + d * 10, this.y, 1.4); fistHome(p, zz, x, this.y, dmg * 0.55, again, new Set(hit ? this.hitSet : []), d, Math.atan2(this.vy, abs(this.vx) || 1)); } });
  }
  function fistHome(p, z, x, y0, dmg, again, hs, d0, a0) {
    const y = Y(p); let side = Math.sign(p.x - x) || -p.face;
    y.hand = bare(N.shot)(p, z, STY, { x, y: y0, vx: side * 0.6, vy: -2, g: 0, life: 260, w: 32, h: 26, dmg: max(5, dmg), kx: 2, ky: -1.8, stun: 22, ghost: true, pierce: true, hitSet: hs, d0, a0,
      paint(ctx, X, Yy, q) { const c = G.cam, [wx, wy] = wrist(p); if (q.t > 5) thread(ctx, X, Yy, R(wx - c.x), R(wy - c.y), q.t); knuckles(ctx, X, Yy, q, true); },
      tick(q, g, zz) {
        if (p.dead) { q.gone = true; y.hand = null; return; } const [wx, wy] = wrist(p), dx = wx - q.x, dy = wy - q.y, D = hyp(dx, dy); if (q.t < 6 && !q.quick) { q.vx = side * 0.6; q.vy = -2 + q.t * 0.4; return; }
        const sp = q.quick ? 24 : min(16, (q.t - 4) * 1.5); if (D < sp + 6 || q.life < 3) { q.gone = true; y.hand = null; y.clang = SW.frame; clang(zz, wx, wy, 1); const e = foeOf(p); if (again && e && p.state !== 'hurt') { const dd = e.x >= p.x ? 1 : -1; again = 0; fistOut(p, zz, max(-0.6, min(0.6, Math.atan2(e.y - 24 - wy, abs(e.x - wx) + 8))), dd, dmg / 0.55 * 0.42, 0, 1); } return; }
        q.vx = dx / D * sp; q.vy = dy / D * sp; side = Math.sign(dx) || side; if (q.t % 8 === 0) sfx('dash');
      } });
  }
  // a piece that is still out is called back at once when she needs it
  const recall = p => { const y = Y(p); for (const k of ['hand', 'helm']) { const s = y[k]; if (s && !s.gone && !s.held) { if (s.vx === undefined) continue; s.quick = true; } } };
  function gauntlet(p, z, dmg) {
    const d = p.face, y = Y(p); recall(p); show(z, p.x, p.y, 8, (ctx, sx, sy, t) => { const q = SPOT.rowfist0.hand, k = t < 3 ? 0.45 : t < 5 ? 0.65 : 0.85, j = t > 3 ? (t & 1) * 2 - 1 : 0, x = sx + d * (q[0] - 2 - t) + j, yy = sy + q[1], u = t / 7; fire(ctx, x - d * 22 * k, yy, R(20 * k), 12 + t * 5, t, { d, dir: 6 }); for (let i = 0; i < 10; i++) { const a = h2(i, 4) * PI * 2, r = lerp(46, 20, c1(u * 1.2 - h2(i, 2) * 0.2)); TH.line(ctx, x + cos(a) * r, yy + sin(a) * r, x + cos(a) * (r + 9), yy + sin(a) * (r + 9), 1, i % 2 ? FIRE[2] : FIRE[1]); } lay1(ctx, 'fist', x, yy, d, t & 1 ? 0.2 : 0, k, 1); if (t > 5) TH.star(ctx, x + d * 16 * k, yy - 5, 2, 12, 4, 0.4, '#ffffff'); }, { on: p, while: () => p.state === 'cast' });   // it swells, and rattles
    drive(p, z, 26, t => {
      p.vx *= 0.6; if (!p.onGround && t < 16) p.vy = min(p.vy, 0.4); p.pose = ['rowfist', t < 8 ? 0 : t < 17 ? 1 : 2]; if (t === 1) sfx('charge'); if (t === 5) sfx('land');
      if (t === 8) { if (y.hand && !y.hand.held) y.hand.gone = true; const a = p.onGround ? TH.aim(p, z, 13, -26, -0.45, 0.02, 520) : TH.aim(p, z, 13, -26, -0.2, 0.95, 520); p.vx -= d * 1.8; fistOut(p, z, a, d, dmg, awake(p) ? 1 : 0); }
    });
  }

  // ================= S+U: Fall Apart. A heap of plates; the blow goes through; she stands up behind you =================
  const BK = L => (L[0] === 'halberd' ? 0.6 : 0.55);   // the plates once they are loose: a little nearer to the eye
  const hung = (i, L, u, t, aw) => { if (i === 8 && aw) return [-8 - 3 * u, -20, -0.3, 0.42]; return [L[1] * (1 + 0.42 * u), -1 + L[2] * (1 + 0.1 * u) + sin(t * 0.22 + i * 1.9) * 1.3 * u, L[3] + sin(t * 0.17 + i * 2.3) * 0.1 * u, L[4]]; };
  const stands = (ctx, sx, sy, d, u, t, aw) => { cloak(ctx, sx, sy, d, 0); if (aw) soul(ctx, sx, sy - 34, d, 0); whole(ctx, sx, sy, d, 1, (i, L) => hung(i, L, u, t, aw), () => fire(ctx, sx, sy - 12, 15, 26, t, { d, sd: 2 })); gaps(ctx, sx, sy, d, t, 1 + 0.5 * u); };
  function apart(p, z, dmg) {
    let st = null, n = 0, cutAt = 0; const aw = awake(p); recall(p); sfx('shard'); sfx('block');
    const v = show(z, p.x, p.y, 60, (ctx, sx, sy, t) => { const cut = st && !st.live, d = p.face; if (!cut) { stands(ctx, sx, sy, d, out(c1(t / 5)), t, aw); return; } if (!cutAt) cutAt = SW.frame;
      const g = out(c1((n + 1) / 4)) * 5; cloak(ctx, sx, sy, d, 0); if (aw) soul(ctx, sx, sy - 34, d, 0); whole(ctx, sx, sy, d, 1, (i, L) => { const q = hung(i, L, 1.1, t, aw), up = q[1] < -24 + q[0] * 0.6 ? 1 : -1; return [q[0] + up * g * 0.9, q[1] - up * g * (up > 0 ? 1.1 : 0.4), q[2] + up * 0.05 * g, q[3]]; }, () => fire(ctx, sx, sy - 10, 18, 34, t, { d, sd: 2 }));
      const T = SW.frame - cutAt; if (T < 4) { const X = [66, 74, 78, 80][T], w = [9, 7, 4, 2][T], u = [0.86, 0.51], L9 = (a, b) => [sx + (u[0] * a - u[1] * b) * d, sy - 24 + u[1] * a + u[0] * b]; poly(ctx, FIRE[0], [L9(-X - 5, 0), L9(-10, -w - 2), L9(X + 5, 0), L9(10, w + 2)]); poly(ctx, T < 3 ? '#ffffff' : FIRE[2], [L9(-X, 0), L9(-10, -w), L9(X, 0), L9(10, w)]); } else for (let i = 0; i < 9; i++) { const a = (h2(i, 4) - 0.5) * 60, r = (T - 3) * (1 + h2(i, 6) * 2), s = i % 2 ? 1 : -1; rect(ctx, i % 3 ? FIRE[2] : '#ffffff', sx + (a * 0.86 - s * r * 0.5) * d, sy - 24 + a * 0.51 + s * r * 0.86, 2, i % 2 ? 1 : 2); } }, { on: p, tick(q) { if (!st || (st.live ? p.state !== 'cast' : ++n > 7)) { q.gone = true; return; } p.thHide = 2; } });   // every plate hangs a little way off its place; and what cuts, cuts nobody
    st = TH.stance(p, z, { n: 26, pose: ['rowloose', 0], safe: 26, tick(t) { if (!p.onGround) p.vy = min(p.vy, 0.5); if (t % 8 === 4) sfx('land'); }, answer(q, zz) { v.gone = true; through(p, zz, dmg, aw); }, miss() { v.gone = true; p.thHide = 0; clang(z, p.x, p.y - 24, 0.8); } });
  }
  const FALL9 = 6, GO = 7, UP9 = 14, STRIKE = 27;
  // where piece i is, t frames after the blow: [x in the world, y over the floor, turn, size, u how far it is on its way]
  const flight = (i, L, t, d, x0, x1, d1, aw) => {
    const f = c1((t - h2(i, 4) * 1.4) / (3.4 + (-L[2]) * 0.05)), g = f * f, lx = L[6] * 1.15, ly = L[7] * 1.2, s = c1((t - GO - (i % 4) * 0.7) / 7), u = ease(s), r = c1((t - UP9 - L[5] * 1.3) / 5), w = r * r * (3 - 2 * r), hop = aw ? -24 * sin(u * PI) : -3 * abs(sin(u * PI * 2)), k = r >= 1 ? L[4] : BK(L), hx = i === 8 && aw ? [-8, -20, -0.3] : [L[1], L[2], L[3]];
    const X0 = x0 + lerp(L[1] * 1.4, lx, g) * d, X1 = x1 + lerp(lx, hx[0], w) * d1, Yy = lerp(L[2] * 1.1, ly, g), a0 = lerp(L[3], L[8], g), roll = (aw ? 6.28 : 3.14) * u * (L[0] === 'halberd' ? 0 : 1); return [lerp(X0, X1, u), lerp(lerp(Yy, ly, u) + hop, hx[1], w), lerp(a0 + roll, hx[2], w) , k, u];
  };
  function through(p, z, dmg, aw) {
    const e = foeOf(p), d = p.face, x0 = p.x; if (!e) return; const s = e.x >= x0 ? 1 : -1, gy0 = fl(z, x0, p.y), y0 = p.y, hs = [new Set(), new Set(), new Set()]; let x1 = inX(z, e.x + s * 38); sfx('shard'); sfx('dash');
    const v = show(z, x0, gy0, STRIKE - 1, (ctx, sx, sy, t) => {
      const cx = G.cam.x, drop = (gy0 - y0) * (1 - c1(t / FALL9) * c1(t / FALL9)), U = ease(c1((t - GO) / 7)); cloak(ctx, lerp(sx, x1 - cx, U), sy - drop, U < 0.5 ? d : -s, t < UP9 ? c1(t / 5) : 1 - c1((t - UP9 - 3) / 6));
      if (t > 3) dust(ctx, sx, sy + 1, 46, (t - 3) / 12, 2, 6);
      if (t > GO) { const far = lerp(x0, x1, U), n9 = max(2, R(abs(x1 - x0) / 13)); for (let i = 0; i <= n9; i++) { const X = lerp(x0, x1, i / n9), w = t - GO - 7 * i / n9; if (w < 0 || w > 13 || (X - far) * (x1 - x0) > 0) continue; fire(ctx, X - cx, sy + 1, 14, max(6, R((w < 4 ? 8 + w * 5 : 28 - (w - 4) * 2.4) / 4) * 4), t + i * 2, { d: s, sd: i % 4, lean: -6 }); } }
      if (t > GO && t < UP9 + 3) for (let i = 0; i < 12; i++) { const q = flight(i, LAY[i], t, d, x0, x1, -s, aw), b = flight(i, LAY[i], t - 3, d, x0, x1, -s, aw), L = abs(q[0] - b[0]); if (L > 6) for (let j = -1; j <= 1; j++) TH.line(ctx, b[0] - cx - s * L * h2(i, j + 5) * 0.6, sy + b[1] + j * 4, q[0] - cx, sy + q[1] + j * 4, 1, j ? FIRE[2] : '#e8f0fa'); }
      if (aw) soul(ctx, lerp(sx, x1 - cx, ease(c1((t - 5) / 9))), sy - 34 - 6 * sin(U * PI), t < 3 ? d : s, t < 3 ? 0 : 6);
      LAY.forEach((L, i) => { const q = flight(i, L, t, d, x0, x1, -s, aw), f = q[4] < 0.5 ? d : -s; lay1(ctx, L[0], q[0] - cx, sy + q[1] - drop, f, q[2], q[3], t > UP9 || aw ? 1 : 0); });
      if (t > UP9 + 2) gaps(ctx, x1 - cx, sy, -s, t, c1((t - UP9 - 2) / 6) * 1.3);
    });
    drive(p, z, STRIKE + 13, t => {
      p.vx = 0; const q = foeOf(p); p.iframes = max(p.iframes, 4); if (t <= FALL9) { if (!p.onGround) p.vy = min(p.vy + 1, 7); }
      if (t < UP9 + 2 && q) { x1 = inX(z, q.x + s * 38); if (abs(x1 - q.x) < 30 && q.state !== 'ult' && z.ents[0]) N.drag(z, z.ents[0], x1 - s * 36, 6); }
      if (t < STRIKE - 1) { p.thHide = 2; p.pose = ['rowloose', 1]; if (t === 3 || t === 5) { sfx('land'); sfx('block'); fx.shake(4, 6); } if (t === GO) sfx('dash'); p.x = lerp(x0, x1, ease(c1((t - GO) / 7))); if (t > UP9 && (t - UP9) % 2 === 1) sfx('land'); }
      if (t === FALL9) { p.y = fl(z, p.x, p.y); p.vy = 0; }
      if (aw && (t === 9 || t === 12) && q) { if (N.hit(min(x0, x1) - 4, gy0 - 96, abs(x1 - x0) + 8, 96, dmg * 0.28, { kx: 0.3, ky: -1.4, stun: 34, heavy: true, hitSet: hs[t === 9 ? 0 : 1], srcX: x0 })) { sfx('heavy'); fx.shake(5, 6); burst(z, q.x, q.y - 24, { r: 22, n: 10, cols: GRN, chip: 'line', life: 12, seed: t }); } }
      if (t >= STRIKE - 1) p.face = q ? (q.x >= p.x ? 1 : -1) : -s; if (t === STRIKE - 1) { p.thHide = 0; clang(z, p.x + p.face * 2, p.y - 42, 1.1); } if (t >= STRIKE - 1) p.pose = ['a4', t < STRIKE + 1 ? 0 : t < STRIKE + 6 ? 1 : 2];
      if (t === STRIKE + 1) { const f = p.face, hi = q ? max(66, p.y - q.y + 40) : 66; sfx('swing'); sfx('heavy'); chop(z, p, f); if (N.hit(p.x + (f > 0 ? -6 : -76), p.y - hi, 82, hi, dmg, { kx: f * 5.2, ky: -3.8, stun: 34, heavy: true, hitSet: hs[2], srcX: p.x })) { G.hitstop = max(G.hitstop, 7); sfx('explode'); fx.shake(9, 10); burst(z, q ? q.x - f * 4 : p.x + f * 40, q ? q.y - 24 : p.y - 24, { r: 32, n: 14, cols: GRN, chip: 'line', life: 16 }); } }
    });
  }
  // the smear of the halberd coming down in front of her
  const chop = (z, p, f) => show(z, p.x + f * 4, p.y - 30, 9, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 4) / 5); sweep9(ctx, sx, sy, 50, -2.1 + t * 0.12, 0.62, 17 - t, [FIRE[0], FIRE[1], FIRE[2], '#ffffff'], f, 0.96); ctx.globalAlpha = 1; });

  // ================= I: Halberd. Long, slow, very heavy; the ground splits =================
  const HANDS = [[9, -38], [-3, -45], [21, -17]], ANG = t => (t < 10 ? lerp(UP, -2.36, ease(t / 10)) : t < 13 ? -2.36 - 0.04 * (t - 9) : t < 17 ? [-1.9, -1.0, -0.2, 0.15][t - 13] : t < 32 ? 0.15 : lerp(0.15, UP, ease(c1((t - 32) / 9)))), way9 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], HAND9 = t => (t < 6 ? HANDS[0] : t < 13 ? way9(HANDS[0], HANDS[1], ease(c1((t - 5) / 4))) : t < 17 ? way9(HANDS[1], HANDS[2], (t - 12) / 4) : t < 34 ? HANDS[2] : way9(HANDS[2], HANDS[0], c1((t - 33) / 4)));
  const swung = (ctx, sx, sy, d, h, a, k, lit, pic) => { const m = 42 * k, x = sx + d * (h[0] + cos(a) * m), y = sy + h[1] + sin(a) * m; blit(ctx, (pic || halberd)(PI - a, k, 0), x, y, -d); if (!pic) for (const g of [-13 * max(0.7, k), 0]) { const X = sx + d * (h[0] + cos(a) * g), Yy = sy + h[1] + sin(a) * g; art.disc(ctx, '#05080a', R(X), R(Yy), 4); art.disc(ctx, '#5d6a7e', R(X), R(Yy), 3); rect(ctx, '#8b99ae', X - 2, Yy - 2, 3, 2); rect(ctx, '#c6d2e2', X - 1, Yy - 3, 2, 1); }   // both her hands on the shaft
    return [sx + d * (h[0] + cos(a) * 100 * k), sy + h[1] + sin(a) * 100 * k]; };
  function rend(p, z, dmg) {
    const d = p.face, y = Y(p), aw = awake(p), A = new Set(), B = new Set(), C = new Set(), L = aw ? 58 : 44; let gy = fl(z, p.x + d * 60, p.y), landed = 0; recall(p); sfx('charge');
    drive(p, z, L, t => {
      p.vx *= 0.5; if (!p.onGround) { if (t < 13) p.vy = min(p.vy, 0.2); else if (t < 18) p.vy = 9; } p.pose = ['rowlift', t < 6 ? 0 : t < 14 ? 1 : t < 30 ? 2 : t < 34 ? 3 : 0]; const k = t < 2 ? 0.46 : t < 4 ? 0.7 : t < 38 ? 1 : t < 41 ? 0.7 : 0.46, a = ANG(t), h = HAND9(t);
      y.big = t > 42 ? null : (ctx, sx, sy) => { const j = t > 9 && t < 14 ? (SW.frame & 1) * 2 - 1 : 0; if (t >= 13 && t < 21) { ctx.globalAlpha = t < 18 ? 1 : 1 - (t - 17) / 4; sweep9(ctx, sx + d * 10, sy - 42, 92, -2.3 + max(0, t - 15) * 0.3, min(0.42, a + 0.1), 30 - max(0, t - 16) * 5, [FIRE[0], FIRE[1], FIRE[2], '#ffffff'], d, 0.98); ctx.globalAlpha = 1; } under(ctx, sy + (gy - p.y) + 1, () => { const q = swung(ctx, sx + j, sy, d, h, a, k); if (t < 13) for (let i = 0; i < 5; i++) { const u = 0.2 + i * 0.17; lick(ctx, sx + d * (h[0] + cos(a) * 100 * k * u), sy + h[1] + sin(a) * 100 * k * u, 3, 6 + i, SW.frame, i); } if (t === 11 || t === 12) TH.star(ctx, q[0], q[1], 3, 15, 4, 0.4, '#ffffff'); }); };
      if (t === 2 || t === 4) sfx('land'); if (t === 11) { sfx('perfect'); fx.shake(3, 5); } if (t === 13) { sfx('swing'); sfx('dash'); }
      if (t >= 16 && t <= 18) { if (N.hit(p.x + (d > 0 ? 6 : -128), p.y - 84, 122, 90, dmg * 0.78, { kx: 2.6, ky: -4.6, stun: 38, heavy: true, hitSet: A, srcX: p.x })) landed = 1; }
      if (t === 17) { gy = fl(z, p.x + d * 60, p.y); sfx('explode'); sfx('heavy'); sfx('land'); fx.shake(14, 16); G.hitstop = max(G.hitstop, 8); const x = inX(z, p.x + d * 108); burst(z, x, gy - 8, { r: 46, n: 20, cols: EARTHC, life: 24, flat: 0.5, up: 16 }); show(z, x, gy, 7, (ctx, sx, sy, q) => { TH.star(ctx, sx, sy - 6, 14 - q, 74 - q * 5, 11, 0.2, q < 2 ? '#ffffff' : q < 4 ? FIRE[2] : FIRE[0]); if (q < 3) { rect(ctx, '#ffffff', sx - 170 + q * 30, sy - 2, 340 - q * 60, 3); } }); split(p, z, d, p.x + d * 66, gy, dmg, B, () => landed, aw); }
      if (aw) wraithFalls(p, z, t, d, dmg, C, gy);
    }, () => { y.big = null; });
  }
  // the ground splits, away from her: slabs come up one after another, fire between them
  function split(p, z, d, x, gy, dmg, hs, landed, aw) {
    const X = [0, 1, 2, 3, 4].map(i => x + d * i * 25).filter(q => q > 12 && q < z.pw - 12), DL = i => 1 + i * 2, K = [0.7, 0.85, 1, 1, 0.85];
    show(z, x, gy, 92, (ctx, sx, sy, t) => under(ctx, sy + 1, () => {
      const go = c1((t - 74) / 18), g2 = go * go; ctx.globalAlpha = 1 - c1((t - 80) / 12); TH.cracks(ctx, sx + d * 44, sy, 86, c1(t / 7), '#05080a', FIRE[1]); ctx.globalAlpha = 1;
      X.forEach((q, i) => { const w = t - DL(i); if (w < 0) return; const f = c1(w / 5), up = w < 5 ? 1.08 * out(f) : 1; if (t < 72) fire(ctx, sx + (q - x) + d * 12, sy + 2, 15, min(34, 12 + w * 6) * (t > 54 ? 1 - (t - 54) / 20 : 1) | 0 || 1, t + i * 3, { d, sd: i, lean: 4 }); blit(ctx, rock((i * 2 + 1) % 3, K[i]), sx + (q - x), sy + 66 * K[i] * (1 - up) + 70 * g2, d); dust(ctx, sx + (q - x), sy + 1, 24, w / 13, i, 15, 1.2); });
      for (let i = 0; i < 26; i++) { const w = t - DL(i % 5); if (w < 0 || w > 34 || !X[i % 5]) continue; const vx = (h2(i, 5) - 0.3) * 4 * d, vy = -3.4 - h2(i, 9) * 4.4, yy = vy * w + 0.26 * w * w, XX = sx + (X[i % 5] - x) + (h2(i, 7) - 0.5) * 14 + vx * w; if (yy > 0) continue; if (i > 13) rect(ctx, i % 2 ? '#8f9584' : '#4a5046', XX, sy + yy, 2, 2); else flat(ctx, chip(1 + (i & 1), i + (w >> 2), [0.45, 0.65, 1][i % 3]), XX, sy + yy, 1); }
    }), { hz: { x: x + d * 50, half: 62, at: 2 }, tick(v, g, zz) { X.forEach((q, i) => { if (v.t === DL(i) + 1) { sfx('shard'); fx.shake(5, 6); if (N.hit(q - 16, gy - 58, 32, 60, landed() ? dmg * 0.22 : dmg * 0.62, { kx: 1.4, ky: -5, stun: 34, heavy: true, hitSet: hs, srcX: p.x })) sfx('heavy'); } }); if (v.t === 76) sfx('land'); } });
    void aw;
  }
  // nobody home: the fire lifts it once more, larger than she is, and brings it down again
  function wraithFalls(p, z, t, d, dmg, hs, gy) {
    const a = t < 34 ? lerp(-0.6, -2.3, ease(c1((t - 20) / 13))) : t < 38 ? -2.3 : [-1.6, -0.6, 0.2, 0.34][min(3, t - 38)], k = 1; if (t === 20) sfx('charge'); if (t === 36) sfx('swing');
    if (t === 20) show(z, p.x, p.y, 34, (ctx, sx, sy, q) => { const T = q + 20, al = T < 26 ? (T - 19) / 7 : T > 46 ? 1 - (T - 46) / 8 : 1, A = T < 34 ? lerp(-0.6, -2.3, ease(c1((T - 20) / 13))) : T < 38 ? -2.3 : [-1.6, -0.6, 0.2, 0.34][min(3, T - 38)]; if (T >= 38 && T < 46) { ctx.globalAlpha = 1 - max(0, T - 41) / 5; sweep9(ctx, sx + d * 6, sy - 66, 104, -2.3 + max(0, T - 40) * 0.3, min(0.5, A + 0.1), 40 - max(0, T - 40) * 5, [FIRE[0], FIRE[1], FIRE[2], '#ffffff'], d, 1); } ctx.globalAlpha = al; under(ctx, sy + 2, () => { const h = [6, -66 + (T > 37 ? min(3, T - 38) * 6 : 0)], c = swung(ctx, sx, sy, d, h, A, k, 1, wraith); for (let i = 0; i < 6; i++) { const u = 0.4 + i * 0.11; lick(ctx, sx + d * (h[0] + cos(A) * 104 * u), sy + h[1] + sin(A) * 104 * u, 5, 12, SW.frame, i); } void c; }); ctx.globalAlpha = 1; }, { on: p, while: () => p.state === 'cast' });
    if (t >= 40 && t <= 42) for (const [w, h] of [[150, 132], [204, 58]]) N.hit(p.x + (d > 0 ? -4 : 4 - w), p.y - h, w, h, dmg * 0.42, { kx: 4.6, ky: -5.4, stun: 38, heavy: true, launch: true, hitSet: hs, srcX: p.x });
    if (t === 41) { sfx('explode'); sfx('heavy'); fx.shake(13, 14); G.hitstop = max(G.hitstop, 6); const x = inX(z, p.x + d * 100); burst(z, x, gy - 10, { r: 50, n: 20, cols: GRN, life: 22, flat: 0.55, up: 14, chip: 'line' }); show(z, p.x, gy, 40, (ctx, sx, sy, q) => { for (let i = 0; i < 6; i++) { const w = q - i * 1.6; if (w < 0) continue; const h = R(64 * out(c1(w / 6)) * (1 - c1((w - 12) / 20)) / 8) * 8; if (h > 7) fire(ctx, sx + d * (44 + i * 27), sy + 2, 24, h, q + i * 2, { d, sd: i % 3, lean: 8 }); } }); }
    void a;
  }

  // ================= S+I: Helm. She throws her own helmet; it comes back through you and lands on her neck =================
  const neck = p => [p.x + p.face * 2, p.y - 41], HEL = 1;
  const casque = (ctx, x, y, q, home) => { const [d, a] = way(q.vx, q.vy), spin = q.t * 0.44 * d; streak(ctx, x, y, d, a, q.t, 7, 20, 40, home ? 34 : 56, ['#a6ff8e', '#e8f0fa', '#4fd860']); tail(ctx, x, y, d, a, q.t, 8, home ? 26 : 32, home ? 38 : 52, 1); lay1(ctx, 'helm', x, y, d, home && q.t < 12 ? spin * 0.6 : spin, HEL, 1); if (q.t % 6 < 2) TH.star(ctx, x + d * 8, y - 4, 2, 10, 4, 0.5, '#ffffff'); };
  function helmOut(p, z, x, y0, a, d, dmg, again, back, seek) {
    const y = Y(p); sfx('shoot'); sfx('dash'); fx.shake(5, 6);
    y.helm = bare(N.shot)(p, z, STY, { x, y: y0, vx: d * cos(a) * 9.6, vy: sin(a) * 9.6, g: 0, life: 76, w: 42, h: 40, dmg, kx: 4, ky: -4.4, stun: 36, heavy: true, ghost: true,
      paint(ctx, X, Yy, q) { casque(ctx, X, Yy, q, false); }, tick(q, g, zz) { if (p.dead) { q.gone = true; y.helm = null; return; } if (seek) seeks(q, foeOf(p), d); const f = fl(zz, q.x, q.y); if (q.y > f - 17) { q.y = f - 17; q.vy = 0; } if (q.x < 20 || q.x > zz.pw - 20) q.end(g, zz, true); else if (q.t % 5 === 0) sfx('swing'); },
      onEnd(g, zz) { const X = inX(zz, this.x), hit = this.hits > 0; clang(zz, X + d * 12, this.y, 1.6); if (hit) { sfx('explode'); fx.shake(10, 10); G.hitstop = max(G.hitstop, 6); burst(zz, X + d * 14, this.y, { r: 34, n: 16, cols: GRN, chip: 'line', life: 18 }); } helmHome(p, zz, X, this.y, d, back, hit, again); } });
  }
  function helmHome(p, z, x, y0, d, dmg, hit, again) {
    const y = Y(p); let through9 = !hit, near = 99;   // up and over him, then down through him to where it belongs
    y.helm = bare(N.shot)(p, z, STY, { x, y: y0, vx: d * 5, vy: -7, g: 0, life: 260, w: 40, h: 38, dmg, kx: 3.2, ky: -3.4, stun: 32, heavy: true, ghost: true, pierce: true, hitSet: new Set(),
      paint(ctx, X, Yy, q) { const c = G.cam, [nx, ny] = neck(p); if (through9 && q.t > 12) thread(ctx, X, Yy, R(nx - c.x), R(ny - c.y), q.t); casque(ctx, X, Yy, q, true); },
      tick(q, g, zz) {
        if (p.dead) { q.gone = true; y.helm = null; return; } const e = foeOf(p); if (q.t < 12 && !q.quick) zz.ents.forEach(v => q.hitSet.add(v)); else if (q.t === 12) q.hitSet.clear();   // on its way up it is only going round
        if (q.t < 12 && !q.quick) { const k = 1 - q.t / 12; q.vx = hit ? d * 5.4 * k : -d * 2 * k; q.vy = (hit ? -8.4 : -4.4) * k; if (q.x < 20 || q.x > zz.pw - 20) q.vx = 0; return; }
        if (!through9 && (!e || q.hits || near < 14 || q.t > 44 || q.quick)) { through9 = true; if (q.hits) { sfx('explode'); fx.shake(8, 9); G.hitstop = max(G.hitstop, 5); burst(zz, q.x, q.y, { r: 30, n: 14, cols: GRN, chip: 'line', life: 16 }); } }
        const to = through9 ? neck(p) : [e.x, e.y - 24], dx = to[0] - q.x, dy = to[1] - q.y, D = hyp(dx, dy) || 1, sp = q.quick ? 24 : min(15, 4 + (q.t - 11) * 1.3); if (!through9) near = D;
        if (through9 && (D < sp + 6 || q.life < 3)) { q.gone = true; y.helm = null; y.clang = SW.frame; const n = neck(p); clang(zz, n[0], n[1], 1.5); sfx('land'); show(zz, p.x, p.y, 8, (ctx, sx, sy, t) => { TH.oval(ctx, sx + p.face * 2, sy - 41, 12 + t * 3, 9 + t * 2, t < 4 ? '#ffffff' : FIRE[1], t < 4 ? 2 : 1, { sk: t > 4 ? 5 : 0 }); }, { on: p }); if (again && e && p.state !== 'hurt') { const dd = e.x >= p.x ? 1 : -1, wy = p.y - 38; helmOut(p, zz, p.x + dd * 14, wy, max(-0.6, min(0.5, Math.atan2(e.y - 24 - wy, abs(e.x - p.x) + 8))), dd, dmg / 0.38 * 0.62 * 0.38, 0, dmg * 0.44, 1); } return; }
        q.vx = dx / D * sp; q.vy = dy / D * sp; if (q.t % 6 === 0) sfx('swing');
      } });
  }
  function hurl(p, z, dmg) {
    const d = p.face, y = Y(p); recall(p);
    show(z, p.x, p.y, 14, (ctx, sx, sy, t) => { if (t < 6) { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + t * 0.2, r = 26 - t * 2; TH.line(ctx, sx + d * 2 + cos(a) * r, sy - 40 + sin(a) * r, sx + d * 2 + cos(a) * (r + 7), sy - 40 + sin(a) * (r + 7), 1, FIRE[1 + i % 2]); } return; }
      const q = SPOT.rowhelm1.hand, u = ease(c1((t - 6) / 5)), x = sx + lerp(2, q[0] - 6, u) * d, yy = sy + lerp(-42, q[1] - 6, u); if (t < 10) { TH.star(ctx, sx + d * 2, sy - 40, 6, 30 - (t - 6) * 4, 9, 0.2, t < 8 ? '#ffffff' : FIRE[2]); } fire(ctx, x, yy - 4, 24, 20 + t * 2, t, { d, sd: 1, lean: -6 }); lay1(ctx, 'helm', x, yy, d, -0.5 * u, t < 8 ? 0.55 : t < 11 ? 0.75 : HEL, 1); }, { on: p, while: () => p.state === 'cast' });
    drive(p, z, 40, t => {
      p.vx *= 0.6; if (!p.onGround && t < 20) p.vy = min(p.vy, 0.3); p.pose = ['rowhelm', t < 6 ? 0 : t < 14 ? 1 : 2]; if (t === 1) sfx('charge'); if (t === 6) { y.helm = { held: true }; sfx('block'); sfx('burst'); fx.shake(5, 7); }
      if (t === 14) { const a = p.onGround ? TH.aim(p, z, 16, -34, -0.5, 0.12, 480) : TH.aim(p, z, 16, -34, -0.2, 0.95, 480); p.vx += d * 1.6; helmOut(p, z, p.x + d * 20, p.y - 34, a, d, dmg * 0.62, awake(p) ? 1 : 0, dmg * 0.38); }
    });
  }

  // ================= W+O: Open Armour. The breastplate opens like a door, and shuts on you =================
  const SIG = 52;
  const bared = (ctx, sx, sy, d) => { rect(ctx, '#04080a', sx - 5, sy - 31, 11, 12); rect(ctx, '#04080a', sx - 4, sy - 32, 9, 14); fire(ctx, sx, sy - 18, 12, 18, SW.frame, { d, sd: 2 }); };   // where the breastplate was
  function opened(p, z, dmg) {
    const d = p.face, y = Y(p), hs = new Set(); recall(p);
    drive(p, z, 34, t => {
      p.vx = t > 8 && t < 14 ? d * 3.6 : p.vx * 0.55; if (!p.onGround && t < 16) p.vy = min(p.vy, 0.5); p.pose = ['rowopen', t < 10 ? 0 : t < 17 ? 1 : t < 26 ? 2 : 0];
      const k = t < 5 ? 0.5 : t < 7 ? 0.75 : t < 9 ? 1.1 : t < 24 ? 1.5 : t < 27 ? 1.1 : t < 30 ? 0.75 : 0.5, u = t < 24 ? ease(c1((t - 3) / 7)) : 1 - ease(c1((t - 23) / 8)), o = t < 7 ? 0 : t < 13 ? ease((t - 7) / 6) : t < 15 ? 1 : t < 18 ? 1 - (t - 14) / 3 : 0, x = lerp(2, 42, u), yy = lerp(-26, -34, u);
      y.door = t > 31 ? null : (ctx, sx, sy, front) => { if (front) bared(ctx, sx, sy, d); door(ctx, sx + x * d, sy + yy, d, k, o, front ? 'front' : 'back', SW.frame); if (front && t > 6 && t < 14) for (let i = 0; i < 10; i++) { const q = (h2(i, 5) + t * 0.09) % 1, r = 72 * (1 - q) + 10, a = (h2(i, 8) - 0.5) * 1.5; TH.line(ctx, sx + (x + cos(a) * r) * d, sy + yy + sin(a) * r, sx + (x + cos(a) * (r + 9)) * d, sy + yy + sin(a) * (r + 9), 1, FIRE[1 + i % 2]); } };   // it draws the air in
      if (t === 1) sfx('charge'); if (t === 4) { sfx('block'); fx.shake(3, 5); } if (t === 8) { sfx('dash'); sfx('burst'); }
      if (t >= 13 && t <= 15) N.hit(p.x + (d > 0 ? 2 : -74), p.y - (p.onGround ? 66 : 100), 72, p.onGround ? 66 : 136, dmg * 0.4, { kx: 0, ky: -1, stun: 42, heavy: true, hitSet: hs, srcX: p.x });
      if (t === 17) { sfx('heavy'); clang(z, p.x + d * 42, p.y - 34, 1.8); } if (t === 31) clang(z, p.x + d * 3, p.y - 26, 0.8);
    }, () => { y.door = null; });
  }
  const SH1 = [14, 22, 30], SH2 = [12, 17, 22, 34, 39, 44];
  const SHUT1 = { look: 'rowShut', len: 44, rel: 1, path: [[5, 0, 11], [38, 0, 11], [44, 3, 4]], tick: SH1, go: [5.4, 4.2], slam: 2, dmg: SIG, pose: t => ['rowopen', t < 9 ? 1 : t < 38 ? 2 : 0] }, SHUT2 = Object.assign({}, SHUT1, { len: 50, path: [[5, 0, 11], [44, 0, 11], [50, 3, 4]], tick: SH2, dmg: 82, pose: t => ['rowopen', t < 9 || t > 25 && t < 32 ? 1 : t < 45 ? 2 : 0] });
  const lidOf = (t, L, two) => (t < 7 ? 1 - ease(t / 7) : t >= L - 4 ? c1((t - L + 5) / 4) : two && t > 24 && t < 32 ? sin((t - 24) / 8 * PI) * 0.62 : 0);
  const SHUT = {
    body(q) { const L = q.h.d.len; return q.t >= 6 && q.t < L - 4 ? { hide: true } : q.t >= L - 4 ? { rot: 0.5 } : {}; },
    back(ctx, q) {
      const t = q.t, two = q.h.d === SHUT2, o = lidOf(t, q.h.d.len, two), x = q.X, y = q.Y - 27, b = q.h.d.tick.some(k => t >= k && t < k + 5); door(ctx, x, y, q.f, 1.6, max(o, 0.03), 'back', SW.frame); if (t > 5) { fire(ctx, x, y - 24, b ? 30 : 18, b ? 58 : 26, SW.frame, { sd: 1 }); for (const s of [-1, 1]) fire(ctx, x + s * 25, y - 14, b ? 16 : 9, b ? 34 : 14, SW.frame, { d: s, dir: 1, sd: 2 }); }
    },
    front(ctx, q) {
      const t = q.t, L = q.h.d.len, two = q.h.d === SHUT2, T = q.h.d.tick, o = lidOf(t, L, two), k = T.reduce((m, b) => (t >= b && t < b + 5 ? t - b : m), 9), j = k < 5 ? ((t & 1) * 2 - 1) * (4 - k * 0.7) : t > 6 && t < L - 4 ? (t >> 2) % 2 : 0, x = q.X + j, y = q.Y - 27 - (k < 3 ? 2 : 0); bared(ctx, q.PX, q.PY, q.f);
      if (two && t > 25 && t < 32) art.draw(ctx, bodyOf(q.h.v), 'hurt', 0, q.X, q.Y, q.h.v.p.face < 0);   // it opens once more, and he is still in it
      door(ctx, x, y, q.f, 1.6, o, 'front', SW.frame); const sh = c1((t - 7) / 3) * (1 - c1((t - L + 5) / 3)); if (sh > 0) for (const s of [-1, 1]) { const X = x + s * (31 + 30 * (1 - sh)), Yy = y - 25 - 14 * (1 - sh); blit(ctx, shoulder(0, 1.2), X, Yy, s); }   // the shoulders close over it
      if (t === 7 || t === 8) { TH.star(ctx, x, y, 14, 60, 11, 0.3, FIRE[1]); TH.star(ctx, x, y, 10, 44, 11, 0.3, '#ffffff'); }
      if (k < 5) { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + 0.2, r = 40 + k * 7; TH.line(ctx, x + cos(a) * r, y + sin(a) * r, x + cos(a) * (r + 13), y + sin(a) * (r + 13), i % 3 ? 1 : 2, i % 2 ? '#ffffff' : FIRE[2]); } if (k < 2) { ctx.globalAlpha = 0.6; for (let i = -2; i <= 2; i++) rect(ctx, FIRE[3], x + i * 9 - 1, y - 26 + abs(i) * 3, 2, 44 - abs(i) * 8); ctx.globalAlpha = 1; } }
      if (t > 8 && t < L - 4) { rect(ctx, FIRE[1], x - 1, y - 22, 2, 46); rect(ctx, k < 5 ? '#ffffff' : FIRE[2], x, y - 20, 1, 42); }
    },
    catch(q) { Y(q.h.a.p).door = null; sfx('charge'); sfx('burst'); }, tick(q) { sfx('heavy'); sfx('block'); fx.shake(8, 8); G.hitstop = max(G.hitstop, 4); void q; },
    out(q) {
      const z = V.zone, h = q.h, x = h.qx, y = h.qy - 27, p = h.a.p, e = h.v.p, x0 = x, y1 = y; sfx('explode'); sfx('burst'); fx.shake(12, 14); burst(z, x, y, { r: 40, n: 20, cols: GRN, life: 20, chip: 'line' });
      show(z, x, h.fy, 20, (ctx, sx, sy, t) => { fire(ctx, sx, sy + 2, 40, max(8, R((66 - t * 3) / 8) * 8), t, { sd: 3 }); });
      show(z, e.x, e.y, 34, (ctx, sx, sy, t) => { for (let i = 0; i < 7; i++) { const a = h2(i, 61) * PI * 2, r = 3 + h2(i, 62) * 10; lick(ctx, sx + cos(a) * r, sy - 14 + sin(a) * r * 0.9, 3 + i % 3, (9 + h2(i, 63) * 9) * (1 - t / 44), SW.frame + i * 5, i); } for (let i = 1; i < 7; i++) if ((t + i) % 5) rect(ctx, FIRE[i % 3], sx - e.vx * i * 1.7 + (h2(i, 64) - 0.5) * 9, sy - 15 - e.vy * i * 1.2 + (h2(i, 65) - 0.5) * 12, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }, { on: e, while: () => e.state === 'hurt' && !e.dead });
      show(z, p.x, p.y, 16, (ctx, sx, sy, t) => { const u = ease(t / 15), k = t < 5 ? 1.6 : t < 9 ? 1.1 : t < 12 ? 0.75 : 0.5, X = lerp(x0 - p.x, 2 * p.face, u), Yy = lerp(y1 - p.y, -26, u); bared(ctx, sx, sy, p.face); thread(ctx, sx + X, sy + Yy, sx, sy - 26, t); blit(ctx, chest(t * 0.4 * (t < 13 ? 1 : 0), k), sx + X, sy + Yy, p.face); if (t === 15) TH.star(ctx, sx, sy - 26, 5, 18, 8, 0, '#ffffff'); }, { on: p, tick(v) { if (v.t === 15) sfx('block'); } });
    }
  };
  // the sheet the one inside is drawn from
  const bodyOf = f => { const k = G.state, q = G.player; let id = null; try { G.state = f.state; G.player = f.p; id = f.p.sheet(); } catch (e) { id = null; } finally { G.state = k; G.player = q; } return id && art.sheets[id] ? id : 'kael'; };

  // ================= the last of the four blows =================
  const fin = (p, z, d) => {
    const f = p.face, gy = fl(z, p.x + f * 34, p.y), x = p.x + f * 34; sfx('heavy'); sfx('land'); fx.shake(8, 9); burst(z, x + f * 6, gy - 6, { r: 26, n: 12, cols: EARTHC, life: 16, flat: 0.5, up: 8 }); chop(z, p, f);
    show(z, x, gy, 22, (ctx, sx, sy, t) => under(ctx, sy + 1, () => { TH.cracks(ctx, sx, sy, 34, c1(t / 4), '#05080a', FIRE[1]); for (let i = 0; i < 3; i++) { const w = t - i * 2; if (w > 0 && w < 18) fire(ctx, sx + f * (i * 13 - 8), sy + 2, 14, max(6, R((w < 5 ? w * 8 : 40 - (w - 5) * 3) / 6) * 6), t + i, { d: f, sd: i, lean: 4 }); } }));
    N.hit(p.x + (f > 0 ? 2 : -66), p.y - 62, 64, 66, R(d * 0.7), { kx: f * 4.6, ky: -4, stun: 32, heavy: true, srcX: p.x });
  };

  // ================= Second Oath: what is broken stands up again, with a blow =================
  const CXY = [0, -24];
  function scatter(p, z) {
    const hs = new Set(), r9 = t => (t < 9 ? 60 * out(t / 9) : t < 17 ? 60 : 60 * (1 - inn(c1((t - 17) / 5)))), y = Y(p); y.rest = 100; p.enter('cast'); p.vx = 0; sfx('shard'); sfx('block'); fx.shake(8, 9); const aw = awake(p);
    show(z, p.x, p.y, 23, (ctx, sx, sy, t) => {
      const r = r9(t); if (t < 21) cloak(ctx, sx, sy, p.face, 0.4 * c1(t / 6), 0.9); if (aw) soul(ctx, sx, sy - 34, p.face, 0); const hf = R(c1(r / 60) * 5); fire(ctx, sx, sy + 1, 16 + hf * 2, 44 + hf * 6, t, { sd: 1 }); if (t < 9) dust(ctx, sx, sy + 1, 40, t / 9, 6, 7);
      whole(ctx, sx, sy, p.face, 1, (i, L) => { if (L[0] === 'greave') { const s = L[1] < 0 ? -1 : 1, u = r / 60; return [L[1] + s * 9 * u, L[2] - 1 * u + (t > 8 && t < 17 ? sin(t * 0.9 + i) : 0), s * 0.16 * u, t < 20 ? BK(L) : L[4]]; } const a = Math.atan2(L[2] - CXY[1], L[1] - CXY[0] + (i % 2 ? 0.1 : -0.1)) + (h2(i, 6) - 0.5) * 0.7, m = r * (0.75 + 0.4 * h2(i, 9)), yy = min(-4, L[2] + sin(a) * m * 0.8); return [L[1] + cos(a) * m, yy + (t > 8 && t < 17 ? sin(t + i) * 1.2 : 0), L[3] + r / 60 * (h2(i, 3) - 0.5) * 7 + (L[0] === 'halberd' ? 0 : t * 0.03), t < 20 ? BK(L) : L[4]]; });
      if (t > 8 && t < 22) LAY.forEach((L, i) => { const a = Math.atan2(L[2] - CXY[1], L[1] - CXY[0] + (i % 2 ? 0.1 : -0.1)) + (h2(i, 6) - 0.5) * 0.7, m = r * (0.75 + 0.4 * h2(i, 9)); if (i % 2) thread(ctx, sx + (L[1] + cos(a) * m) * p.face, sy + min(-4, L[2] + sin(a) * m * 0.8), sx, sy - 24, t + i); });
    }, { on: p, tick(q) { if (p.state !== 'cast') { q.gone = true; return; } p.thHide = 2; } });
    drive(p, z, 36, t => {
      p.vx = 0; if (!p.onGround) p.vy = min(p.vy + 0.6, 6); p.iframes = max(p.iframes, 4); p.pose = ['rowloose', t < 24 ? 1 : 0]; if (t === 16) sfx('charge'); if (t === 17) sfx('dash');
      if (t === 21) { p.thHide = 0; sfx('explode'); sfx('heavy'); fx.shake(11, 12); burst(z, p.x, p.y - 24, { r: 44, n: 20, cols: GRN, chip: 'line', life: 18, hole: true }); if (N.hit(p.x - 70, p.y - 84, 140, 88, 15, { kx: 5.4, ky: -4.4, stun: 34, heavy: true, hitSet: hs, srcX: p.x })) G.hitstop = max(G.hitstop, 6); }
    });
  }

  // ================= what only breaks armour does not stop her: once in a round she gets up again =================
  const _die = P.die; P.die = function () {
    const f = G.scene === 'vs' && V.phase === 'fight' && V.f ? V.f.find(q => q && q.p === this && q.hero === 'rowan') : null; if (!f || this.dead) return _die.apply(this, arguments);
    const y = Y(this); if (y.rose && !y.fall) return _die.apply(this, arguments); if (!y.rose) { y.rose = true; y.fall = 1; sfx('die'); fx.shake(9, 18); G.hitstop = max(G.hitstop, 10); } f.state.hp = 1; this.iframes = max(this.iframes, 40);
  };
  const RISE = 40, WORD = 'I SWORE';
  function standUp(p, z) {
    const y = Y(p), gy = fl(z, p.x, p.y), aw = awake(p); y.fall = 2; p.enter('cast'); p.vx = 0; recall(p); const at = L => RISE + L[5] * 4.6;
    show(z, p.x, gy, 78, (ctx, sx, sy, t) => {
      const lit = t >= RISE - 3, g = c1((t - RISE + 3) / 10); ctx.globalAlpha = 0.5; rect(ctx, '#05080a', sx - 40, sy - 1, 80, 2); ctx.globalAlpha = 1; cloak(ctx, sx, sy, p.face, t < 40 ? c1(t / 6) : 1 - ease(c1((t - 52) / 12)));
      if (lit) fire(ctx, sx, sy + 1, R((20 + 26 * g) / 4) * 4, max(8, R(44 * g / 6) * 6), t, { sd: 1 }); if (aw && t > 50) soul(ctx, sx, sy - 34, p.face, 0, 0.7, c1((t - 50) / 14));
      LAY.forEach((L, i) => { const f = c1((t - h2(i, 4) * 2) / 5), dn = f * f, r = c1((t - at(L)) / 7), w = ease(r), b = t > 5 && t < 9 ? -2 * sin((t - 5) / 4 * PI) * (i % 3) : 0, home = i === 8 && aw ? [-8, -20, -0.3] : [L[1], L[2], L[3]], x = lerp(lerp(L[1] * 1.3, L[6] * 1.15, dn), home[0], w), yy = lerp(lerp(L[2], L[7] * 1.2, dn) + b, home[1], w) - 12 * sin(w * PI), a = lerp(lerp(L[3], L[8], dn), home[2], w); if (r > 0 && r < 1) TH.line(ctx, sx + x * p.face, sy + yy, sx + L[6] * 1.15 * p.face, sy + L[7], 1, FIRE[1], { gap: 3 }); lay1(ctx, L[0], sx + x * p.face, sy + yy, p.face, a, r >= 1 ? L[4] : BK(L), lit ? 1 : 0); if (r > 0.8 && r < 1 && i !== 4) TH.star(ctx, sx + x * p.face, sy + yy, 3, 11, 6, i, '#ffffff'); });
      if (lit) gaps(ctx, sx, sy, p.face, t, 0.6 + g); if (t > 16 && t < RISE - 1) { const u = (t - 16) / (RISE - 17), yy = lerp(-96, -16, u * u); for (let i = 0; i < 7; i++) rect(ctx, FIRE[i < 2 ? 2 : 1], sx + sin(t * 0.3 - i * 0.4) * 4, sy + yy - i * 5, 2 - (i > 3 ? 1 : 0), 3); const X = sx + sin(t * 0.3) * 4; for (const [c, w, h] of [[FIRE[0], 7, 11], [FIRE[1], 5, 9], [FIRE[2], 3, 6], ['#ffffff', 1, 3]]) poly(ctx, c, [[X - w / 2, sy + yy], [X, sy + yy - h - (t & 2)], [X + w / 2, sy + yy], [X, sy + yy + w / 2]]); }   // one drop of fire comes down to it
      if (t >= RISE - 2 && t < RISE + 7) { const q = t - RISE + 2; if (q < 2) TH.star(ctx, sx, sy - 14, 12, 62, 11, 0.3, '#ffffff'); else wedges(ctx, sx, sy - 14, 16 + q * 5, 62 + q * 3, 13, 0.3, max(1, 6 - q * 0.6), q < 4 ? '#ffffff' : FIRE[2], 0.8); }
      if (t > 3) dust(ctx, sx, sy + 1, 52, (t - 3) / 13, 4, 8);
    }, { on: null, tick(v) { if (v.t < 77) p.thHide = 2; } });
    drive(p, z, 98, t => {
      p.vx = 0; p.vy = max(p.vy, 2); p.iframes = max(p.iframes, 20); p.pose = ['rowoath', t < 80 ? 1 : 1]; const f = TH.fOf(p); if (t === 4 || t === 7) { sfx('land'); sfx('block'); fx.shake(7, 9); } if (t === RISE - 3) { sfx('charge'); sfx('burst'); fx.shake(6, 8); } LAY.forEach((L, i) => { if (i % 2 && t === R(at(L)) + 6) { sfx('block'); fx.shake(3, 4); } });
      if (t === 74 && f) { const mx = p.hpMax(); f.state.hp = max(f.state.hp, R(mx * 0.14)); sfx('perfect'); sfx('heavy'); clang(z, p.x, p.y - 44, 1.6); }
      if (t === 78) { p.thHide = 0; sfx('level'); sfx('explode'); fx.shake(10, 14); burst(z, p.x, p.y - 26, { r: 46, n: 18, cols: GRN, chip: 'line', life: 22, hole: true }); N.hit(p.x - 74, p.y - 80, 148, 84, 6, { kx: 6.4, ky: -3.4, stun: 30, heavy: true, srcX: p.x }); show(z, p.x, p.y, 54, (ctx, sx, sy, q) => { const a = q < 5 ? 2 : 1, Yw = sy - (aw ? 132 : 108); for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 2]]) SW.text(ctx, WORD, sx + ox, Yw + oy, '#06200f', { align: 'center', scale: 2 }); SW.text(ctx, WORD, sx, Yw, a > 1 ? '#ffffff' : q > 44 ? FIRE[1] : FIRE[2], { align: 'center', scale: 2 }); }, { on: p }); }
    }, () => { y.fall = 0; p.thHide = 0; p.iframes = max(p.iframes, 24); });
  }

  const trait = {
    hurt(p, atk) { if (!sworn(p) || p.dead) return null; const y = Y(p), hard = atk.heavy || atk.launch || atk.down; if (hard && !(y.rest > 0) && !atk.hold) y.scat = 1; return Object.assign({}, atk, { kx: 0.001, ky: -0.001, launch: false, down: false }); },
    tick(p, g, z) {
      const y = Y(p), f = TH.fOf(p); if (!f) return; if (p.thSt && p.state !== 'cast') p.thSt = null; if (y.rest > 0) y.rest--;
      for (const k of ['hand', 'helm']) { const s = y[k]; if (s && (s.held ? p.state !== 'cast' : s.gone || !f.shots.includes(s))) y[k] = null; } if ((y.big || y.door) && p.state !== 'cast') y.big = y.door = null;
      const h = grip(p), L = h && h.d.look === 'rowShut' ? h.d.len : 0; y.shut = !!L && h.t >= 6 && h.t < L - 4; if (L) y.door = null;
      if (y.fall === 1) { p.iframes = max(p.iframes, 30); if (f.heldBy || (foeOf(p) || {}).state === 'ult') return; y.scat = 0; unbound(standUp)(p, z); return; }
      if (y.fall === 2 && p.state !== 'cast') { y.fall = 0; }
      if (y.scat && !f.heldBy && p.state === 'hurt') { y.scat = 0; unbound(scatter)(p, z); }
    }
  };

  // ================= THE OATH: a moor of standing stones, and a knight under every one of them =================
  const LEN = 208, FIN = 156, MOORS = 44, BOOTS = 118, HALT = 146;
  function oath(p, z, foes, dmg) { if (N.every(p, 100, FIN, 8)) { foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); G.hitstop = 0; } void z; }   // every step they take, and then the blades
  // a standing stone: (0, 0) at its foot
  const MEN = [['-13,4 -15,-28 -11,-60 -3,-73 8,-69 13,-42 14,4', '-3,-73 -1,-30 1,2'], ['-17,4 -17,-34 -12,-52 4,-59 15,-49 17,-20 16,4', '4,-59 5,-28 3,2'], ['-10,4 -12,-38 -7,-79 2,-86 9,-77 11,-34 11,4', '2,-86 1,-40 2,2']];
  const menhir = (i, k) => sc('rowmen' + i + ',' + k, R(48 * k) + 4, R(98 * k) + 4, R(24 * k) + 2, R(90 * k) + 2, S => {
    S.scale(k); S.group(MOOR, { sm: 0, sd: 3 + i }, () => S.slab(TH.po(MEN[i][0]), 7, 11)); const q = TH.po(MEN[i][1]); S.shade(q, -0.24, 1); S.ln([[q[0][0] - 3, q[0][1] + 5], [q[0][0] - 9, q[0][1] + 22]], '#b8bcac', 1);
    for (let j = 0; j < 12; j++) S.px(-11 + h2(j, i) * 22, -4 - h2(i + 5, j) * 50, j % 3 ? '#8f8a5c' : '#a8a878'); S.group(TURF, { sm: 0, sd: 5, z: 12 }, () => S.slab(TH.po('-19,1 -9,-4 0,0 10,-4 19,1 20,7 -20,7'), 2, 4));
  }, EDGE);
  const RUNE = [[-34, 0], [-31, -0.95], [-31, 0.95]];   // the mark that is on her palm: three small leaves on a thorn
  const rune = (ctx, x, y, k, c, c2) => { for (const [, a] of RUNE) { const u = [sin(a), -cos(a)], n = [-u[1], u[0]], Q9 = (r, w) => [x + (u[0] * r + n[0] * w) * k, y + (u[1] * r + n[1] * w) * k]; poly(ctx, c, [Q9(3, 0), Q9(8, 3.4), Q9(15, 0), Q9(8, -3.4)]); if (c2) poly(ctx, c2, [Q9(5, 0), Q9(8, 1.5), Q9(12, 0), Q9(8, -1.5)]); } TH.line(ctx, x, y + 11 * k, x, y - 3 * k, max(1, 2 * k), c); TH.line(ctx, x, y + 6 * k, x + 5 * k, y + 2 * k, max(1, k), c); };
  // stones on the moor: x, foot, which, how large
  const STONES = [[44, 152, 0, 0.4], [97, 149, 2, 0.35], [139, 153, 1, 0.45], [286, 150, 2, 0.4], [338, 153, 0, 0.45], [395, 150, 1, 0.4], [446, 154, 2, 0.45], [18, 178, 2, 0.85], [84, 172, 1, 0.7], [398, 172, 0, 0.7], [466, 180, 1, 0.9]];
  const SKY = ['#141a19', '#1a2120', '#212a28', '#2a3431', '#35413c', '#425049', '#526158', '#66766a'];
  const moorPic = () => TH.pic('rowmoor', SW.W, SW.H, c => {
    const W = SW.W, H = SW.H; c.translate(-W / 2, -H / 2); for (let y = 0; y < 160; y++) { const t = Math.pow(y / 152, 1.5) * 7, i = min(7, floor(t)), f = t - i; rect(c, SKY[i], 0, y, W, 1); if (f > 0.5 && i < 7) for (let x = (y & 1) * 2; x < W; x += f > 0.8 ? 2 : 4) rect(c, SKY[i + 1], x, y, 1, 1); }
    for (let i = 0; i < 22; i++) { const x = h2(i, 1) * W, y = 8 + i * 5.6 + h2(i, 2) * 8, w = 60 + h2(i, 3) * 120, h = 5 + h2(i, 4) * 7, k = min(6, floor(1 + i / 4)); for (let r = -h; r <= h; r++) { const q = w * Math.sqrt(1 - (r / (h + 0.4)) ** 2) * (0.86 + 0.2 * h2(i, R(r) + 40)); rect(c, r < -h * 0.45 ? SKY[min(7, k + 1)] : r > h * 0.3 ? SKY[max(0, k - 2)] : SKY[max(0, k - 1)], x - q, y + r, q * 2, 1); } }   // a low grey sky
    const ridge = (f, col, hi) => { for (let x = 0; x < W; x++) { const y = R(f(x)); rect(c, col, x, y, 1, H - y); rect(c, hi, x, y, 1, 1 + (x % 5 === 0 ? 1 : 0)); } }; ridge(x => 141 + 7 * sin(x * 0.012 + 1) + 3 * sin(x * 0.043), '#36433c', '#5b6b5f'); ridge(x => 154 + 5 * sin(x * 0.019 + 3) + 2 * sin(x * 0.07), '#27312b', '#414f44');
    STONES.filter(s => s[3] < 0.6).forEach(([x, y, i, k]) => blit(c, menhir(i, k), x, y, 1)); ridge(x => 169 + 3 * sin(x * 0.024) + 1.5 * sin(x * 0.11), '#1b221d', '#36412f');
    for (let y = 171; y < H + 8; y += 2) { const k = (y - 168) / 100; for (let j = 0; j < 40 - k * 14; j++) { const x = h2(j, y) * W, g = h2(y, j), a = 2 + k * 9 * (0.4 + g); const col = ['#4a3444', '#5f4358', '#3a2a36', '#3c4530', '#2a3226', '#75546c'][floor(g * 6)]; for (let n = 0; n < 2 + k * 4; n++) { const X = x + (n - 1 - k * 2) * (1 + k), t = a * (0.6 + 0.5 * h2(n, j + y)); rect(c, col, X, y - t, 1, t); if (g > 0.6) rect(c, '#8a6a84', X, y - t, 1, 1); } } }   // heather
    STONES.filter(s => s[3] >= 0.6).forEach(([x, y, i, k]) => blit(c, menhir(i, k), x, y, 1));
  }, { outline: false });
  const mist = (ctx, y, s, a, sd) => { ctx.save(); ctx.globalAlpha *= a; for (let i = 0; i < 9; i++) { const w = 70 + h2(i, sd) * 90, x = ((h2(i, sd + 3) * 620 + s * (0.3 + h2(sd, i) * 0.5)) % 620) - 70, h = 2 + floor(h2(sd + 1, i) * 4); for (let r = 0; r < h; r++) rect(ctx, r ? '#8fa096' : '#b4c2b6', x - w / 2 + r * 6, y + (h2(i, sd + 9) - 0.5) * 12 + r * 2 - h, w - r * 12, 2); } ctx.restore(); };
  // the rows: size, where they stand, how many, how far apart, where the first one is, when they get up
  const ROWS = [{ m: 0.6, y: 173, n: 11, dx: 48, x: -14, t: 68 }, { m: 1, y: 209, n: 7, dx: 84, x: -54, t: 60 }, { m: 2, y: 300, n: 5, dx: 150, x: -66, t: 72 }];
  const film = AP => {
    const W = SW.W, H = SW.H, EX = 240, EY = 210, mid = b => R(b);
    const man = (ctx, r, x, ph, how, d, dy) => flat(ctx, knight(ph, r.m, how), mid(x), r.y - 58 * r.m + (dy || 0), d || 1);
    const back9 = (ctx, s) => { flat(ctx, moorPic(), W / 2, H / 2, 1); STONES.forEach((q, i) => { const t = s - 50 - i * 0.9; if (t < 0 || s > FIN + 22) return; const k = q[3], y = q[1] - 40 * k; if (t < 4) TH.star(ctx, q[0], y, 2, 16 * k + 4, 4, 0, '#ffffff'); rune(ctx, q[0], y, k * 0.9, t < 4 ? '#ffffff' : FIRE[1], FIRE[2]); }); };
    const lord = (ctx, s, p) => { const id = awake(p) ? 'rowan_aw' : 'rowan', x = 206, y = 158; fire(ctx, x, y + 2, 34, 26, s, { sd: 2 }); art.draw(ctx, id, 'rowoath', 1, x, y, false); };   // she stands over them on the hill, and says nothing
    const him = (ctx, q, x, y, s, hit, k) => { const j = hit ? (s % 2 ? 2 : -2) * k : 0; TH.stamp(ctx, q, x + j, y, hit && s % 2 ? '#ffffff' : null, { d: q && q.d, sx: k, sy: hit ? k * 0.88 : k }); };
    // 44: the moor; hands come out of it, then the rest
    function risen(ctx, s, p, q) {
      const quake = s >= 58 && s < 98 ? (s % 3 - 1) : 0; ctx.save(); ctx.translate(quake, 0); back9(ctx, s); lord(ctx, s, p); mist(ctx, 168, s, 0.4, 3);
      ROWS.forEach((r, k) => {
        if (k === 1) { ctx.globalAlpha = 0.5; rect(ctx, '#05080a', EX - 15, EY - 1, 30, 3); ctx.globalAlpha = 1; him(ctx, q, EX, EY, s, false, 1); }
        for (let i = 0; i < r.n; i++) {
          const x = r.x + i * r.dx, t = s - r.t - R(h2(i, k + 3) * 11), gy = r.y > H ? H + 4 : r.y + 3; if (t < 0) continue; const m = r.m;
          if (t < 14) { const u = out(c1(t / 4)), sink = t > 9 ? (t - 9) / 5 : 0, hk = [0.5, 0.75, 1.3][k]; under(ctx, gy, () => blit(ctx, claw((i % 3 - 1) * 0.35 + (t > 4 ? 0.2 * sin(t * 1.3) : 0), hk, 1), x + 10 * m, gy + 33 * hk - (60 * u - 40 * sink) * hk, i % 2 ? 1 : -1)); dust(ctx, x + 10 * m, gy, 18 * m + 8, t / 11, i, 10 * m + 3, 0.6 + m * 0.6); }
          if (t >= 8) { const u = ease(c1((t - 8) / 13)), lit = t >= 25; under(ctx, gy, () => man(ctx, r, x, 4, lit ? 1 : 0, 1, (1 - u) * 118 * m)); if (t >= 24 && t < 31) TH.star(ctx, x, r.y - 26 * m, 8 * m, (46 - (t - 24) * 5) * m, 9, i, t < 26 ? '#ffffff' : FIRE[2]); dust(ctx, x, gy, 26 * m + 8, (t - 8) / 13, i + 9, 9 * m + 3, 0.6 + m * 0.6); }
        }
        if (k === 0) mist(ctx, 184, s, 0.34, 11);
      }); ctx.restore();
    }
    // 98: they march over him
    const STEP = s => (s - 100 + 800) % 8;   // 0: the foot comes down
    function marching(ctx, s, p, q) {
      const st = STEP(s), ph = floor((s - 96 + 160) / 4) % 4, jolt = st < 3 ? 3 - st : 0, go = s - 98; ctx.save(); ctx.translate(0, jolt); back9(ctx, s); lord(ctx, s, p); mist(ctx, 168, s, 0.4, 3);
      ROWS.forEach((r, k) => { if (k === 1) him(ctx, q, EX, EY, s, st < 4, 1); const w = r.n * r.dx, off = go * 1.75 * r.m; for (let i = 0; i < r.n; i++) { const x = ((i * r.dx + off) % w) + r.x; man(ctx, r, x, ph, 1, 1); if (r.y < H) dust(ctx, x + 6 * r.m, r.y + 1, 15 * r.m, st / 7, i, 5, 0.6 + r.m * 0.4); } if (k === 0) mist(ctx, 184, s, 0.3, 11); }); ctx.restore();
    }
    // 118: down where he is
    const LEGS = [[86, 236, 2.2, 0], [300, 238, 2.2, 1], [176, 262, 2.6, 1], [404, 264, 2.6, 0]];
    const legAt = (s, g) => { const c = ((s - BOOTS + 2 + g * 8) % 16 + 16) % 16; return c < 8 ? [lerp(-34, 34, ease(c / 8)), 54 * sin(c / 8 * PI), -0.4 * sin(c / 8 * PI * 2), 99] : [lerp(34, -34, (c - 8) / 8), 0, 0, c - 8]; };
    function boot(ctx, s, L, j) {
      const [x0, y0, k, g] = L, [dx, up, a, t] = legAt(s, g), x = x0 + dx * k / 2.2, y = y0 - up, cy = y - 27 * k, kx = x - 2 * k, ky = cy - 22 * k; poly(ctx, CLK[0], [[x - 26 * k, -4], [x - 4 * k, -4], [x - 7 * k, y - 34 * k], [x - 12 * k, y - 22 * k], [x - 15 * k, y - 30 * k], [x - 21 * k, y - 16 * k], [x - 24 * k, y - 30 * k], [x - 31 * k, y - 26 * k]]); poly(ctx, CLK[1], [[x - 23 * k, -4], [x - 5 * k, -4], [x - 8 * k, y - 37 * k], [x - 12 * k, y - 26 * k], [x - 15 * k, y - 34 * k], [x - 21 * k, y - 21 * k], [x - 23 * k, y - 34 * k], [x - 28 * k, y - 30 * k]]);   // the hem of a cloak
      blit(ctx, sleeve(0.12 + a * 0.3, 4), kx + 2 * k, ky - 17 * k, 1); fire(ctx, kx + k, ky + 8 * k, R(15 * k), R(24 * k), s, { sd: j }); blit(ctx, greave(a, k, 1), x, cy, 1); fire(ctx, kx + k, ky + 1 * k, R(8 * k), R(11 * k), s + 3, { sd: j + 2 });
      if (t < 8) { dust(ctx, x + 6 * k, y + 3, 27 * k, t / 9, j, 14, 2); if (t < 5) TH.cracks(ctx, x + 6 * k, y + 2, 26 * k, 1, '#05080a', FIRE[1]); if (t < 2) for (let i = 0; i < 9; i++) { const b = PI + (i + 0.5) / 9 * PI, r = 20 * k; TH.line(ctx, x + 5 * k + cos(b) * r, y + sin(b) * r * 0.4, x + 5 * k + cos(b) * (r + 14), y + sin(b) * (r + 14) * 0.4, i % 2 ? 1 : 2, '#ffffff'); } }
    }
    function boots(ctx, s, p, q) {
      const st = STEP(s), jolt = st < 4 ? [7, -4, 3, -1][st] : 0; ctx.save(); ctx.translate(0, jolt); flat(ctx, moorPic(), 210, 52, 1, 1, 2, 2); const r = { m: 1, y: 172 }, ph = floor((s - 96 + 160) / 4) % 4; for (let i = 0; i < 7; i++) man(ctx, r, ((i * 84 + s * 1.75) % 588) - 54, ph, 1, 1); mist(ctx, 178, s, 0.5, 5);
      ctx.globalAlpha = 0.5; rect(ctx, '#05080a', EX - 30, 241, 60, 4); ctx.globalAlpha = 1; boot(ctx, s, LEGS[0], 0); boot(ctx, s, LEGS[1], 1); him(ctx, q, EX, 243, s, st < 4, 2); boot(ctx, s, LEGS[2], 2); boot(ctx, s, LEGS[3], 3); ctx.restore();
    }
    // 146: they stand still round him, every halberd up; 156: every halberd comes down
    function ring(ctx, s, p, q) {
      const fin = s >= FIN, t = s - FIN, ph = !fin ? 5 : t < 22 ? 6 : 4, how = fin && t < 14 ? 1 : 0, sh = fin && t < 12 ? (s * 7 % 5 - 2) * (12 - t) / 4 : 0; ctx.save(); ctx.translate(sh, fin && t < 8 ? (t % 2 ? 4 : -3) : 0); back9(ctx, s); if (!fin) { ctx.globalAlpha = 0.74; rect(ctx, '#040806', -20, -20, W + 40, H + 40); ctx.globalAlpha = 1; } lord(ctx, s, p);
      ROWS.forEach((r, k) => {
        if (k === 1) { if (!fin) for (const half of [-1, 1]) { if (half > 0) him(ctx, q, EX, EY, s, false, 1); ctx.save(); ctx.translate(EX, EY); ctx.scale(1.5, 1.5); oathmark(ctx, 0, 0, (s - HALT) * 3 + 6, half); ctx.restore(); } else if (t > 9) him(ctx, q, EX, EY, s, t < 16, 1); }
        for (let i = 0; i < r.n; i++) { const x = r.x + i * r.dx, d = x < EX ? 1 : -1, dn = fin ? c1((t - 24 - h2(i, k) * 7) / 14) : 0, near = k === 2 && abs(x - EX) < 60; if (dn >= 1 || near) continue; under(ctx, r.y > H ? H + 4 : r.y + 3, () => man(ctx, r, x + (k === 1 && fin ? d * 8 : 0), ph, how, d, dn * dn * 120 * r.m)); if (!fin && (s + i * 3 + k * 2) % 9 < 3) { const b = [x + d * 4 * r.m, r.y - 112 * r.m]; TH.star(ctx, b[0], b[1], 2, 9 * r.m + 3, 4, 0.4, '#ffffff'); } }
        if (k === 0) mist(ctx, 184, s, 0.24, 11);
      });
      if (fin && t < 16) {   // the blades
        if (t < 9) { ctx.globalAlpha = 1 - c1((t - 3) / 6); for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, x = EX - d * (30 + (i >> 1) * 34), y = EY - 40 - (i >> 1) * 6; sweep9(ctx, x, y, 66 + (i >> 1) * 12, -2, 0.75, 22 - t * 1.5, [FIRE[0], FIRE[1], FIRE[2], '#ffffff'], d, 1); } ctx.globalAlpha = 1; }
        TH.star(ctx, EX, EY - 16, 30 - t, 190 - t * 13, 15, 0.12, t < 3 ? '#ffffff' : t < 7 ? FIRE[2] : FIRE[0]); if (t < 11) TH.star(ctx, EX, EY - 16, 18 - t, 120 - t * 10, 11, 0.4, '#ffffff'); TH.cracks(ctx, EX, EY + 2, 210, c1(t / 5), '#05080a', FIRE[1]); fire(ctx, EX, EY + 4, 96, max(16, R((132 - abs(t - 5) * 9) / 12) * 12), s, { sd: 1 });
        for (let i = 0; i < 26; i++) { const e = i % 2 ? 1 : -1, vx = e * (1.5 + h2(i, 4) * 6), vy = -4 - h2(i, 7) * 8, u = t + 2.5, yy = EY + vy * u + 0.42 * u * u; if (yy > EY + 6) continue; flat(ctx, chip(i % 3 ? 1 + (i & 1) : 0, i + (t >> 1), [0.6, 1, 1.5][i % 3]), EX + e * 14 + vx * u, yy, 1); }
      } ctx.restore();
    }
    // 30: she lays her hand on the stone. One swears with the hand on it
    function sworn9(ctx, s) {
      const t = s - 30, hit = t >= 7, u = inn(c1(t / 7)), sh = hit && t < 11 ? (t % 2 ? 3 : -3) : 0; rect(ctx, '#070b09', 0, 0, W, H); for (let i = 0; i < 40; i++) rect(ctx, i % 3 ? '#16201a' : '#24342a', h2(i, 1) * W, (h2(i, 2) * H + s * (1 + i % 3)) % H, 1 + i % 2, 5 + i % 4 * 4); ctx.save(); ctx.translate(sh, 0); blit(ctx, menhir(1, 4), 262, 262, 1);
      if (hit) { const g = c1((t - 7) / 5); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.2, n = 5; let x = 262, y = 126; for (let j = 0; j < n * g; j++) { const b = a + (h2(i, j) - 0.5) * 1.1, X = x + cos(b) * 17, Yy = y + sin(b) * 15; if (abs(X - 262) > 60 || Yy < 32 || Yy > 250) break; TH.line(ctx, x, y, X, Yy, j < 2 ? 3 : 2, FIRE[1]); TH.line(ctx, x, y, X, Yy, 1, '#ffffff'); x = X; y = Yy; } } for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + 0.1, r = 78 + (t - 7) * 9; TH.line(ctx, 262 + cos(a) * r, 126 + sin(a) * r * 0.9, 262 + cos(a) * (r + 40), 126 + sin(a) * (r + 40) * 0.9, i % 3 ? 1 : 3, i % 2 ? FIRE[2] : '#ffffff'); } }
      const x = lerp(20, 252, u), y = lerp(330, 142, u); if (!hit) for (let i = 0; i < 7; i++) TH.line(ctx, x - 40 - i * 16, y + 60 + i * 9 + (i % 3) * 8, x - 110 - i * 16, y + 116 + i * 9 + (i % 3) * 8, i % 2 ? 1 : 2, i % 3 ? '#8494aa' : FIRE[2]);
      { const a = 0.55, k = 2.4, bx = x - 33 * k * sin(a), by = y + 33 * k * cos(a); for (let i = 3; i >= 0; i--) { const f = i * 30, X = bx - sin(a) * f, Yy = by + cos(a) * f; blit(ctx, sleeve(a, 3), X, Yy, 1); } fire(ctx, bx + 4, by + 14, 46, 44, s, { sd: 1, dir: 1 }); blit(ctx, claw(a, k, 1), x, y, 1); if (hit) rune(ctx, x + 3, y + 6, 1.7, t < 9 ? '#ffffff' : FIRE[2], '#ffffff'); }
      ctx.restore(); if (t === 7 || t === 8) { ctx.globalAlpha = 0.5; rect(ctx, '#ffffff', 0, 0, W, H); ctx.globalAlpha = 1; }
    }
    return {
      len: LEN, fin: FIN, bu: 100, own: FIN, cu0: 10, cu1: 30, c: ['#7cff9a', '#1c7a3a', '#0a120d', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [8, 2.2, 0.9, 'hero', 4, -26], [14, 2.6, 1, 'hero', 4, -34], [30, 2.9, 1, 'hero', 4, -38], [44, 1.5, 0.4, 'hero', 4, -30], [LEN - 24, 1.7, 0.4, 'hero', 4, -30], [LEN - 4, 1, 0, 'hero']]),
      card: AP.card({ from: 10, to: 31, c1: '#a6ff8e', c2: '#0f4a24', tag: 'THE THORN KING', glyph(ctx, x, y) { blit(ctx, helm(0, 0.8, 1), x, y + 2, 1); } }),
      every(s, { p }) {
        const y = Y(p); void y; if (s === 2) { sfx('land'); sfx('block'); const L = 30; for (const half of [-1, 1]) AP.fx({ x: p.x, y: p.y, life: L, back: half < 0, draw(ctx, q, x, yy, t) { ctx.globalAlpha = min(1, t * 5) * (t > 0.85 ? 0.5 : 1); oathmark(ctx, x, yy, t * L * 3, half); ctx.globalAlpha = 1; } }); } if (s === 13) { sfx('charge'); sfx('burst'); fx.shake(5, 8); } if (s === 24) sfx('perfect'); if (s === 31) sfx('swing');
        if (s === 37) { sfx('explode'); sfx('heavy'); sfx('land'); fx.shake(12, 12); } if (s === MOORS) sfx('charge'); if (s >= 50 && s < 60 && s % 2 === 0) sfx('zap'); ROWS.forEach((r, k) => { for (let i = 0; i < r.n; i += k ? 1 : 2) { const t = s - r.t - R(h2(i, k + 3) * 11); if (t === 0) { sfx(k ? 'shard' : 'land'); fx.shake(3 + k * 2, 5); } if (t === 24) sfx(k ? 'burst' : 'zap'); } });
        if (s >= 100 && s < HALT && STEP(s) === 0) { sfx('land'); sfx('heavy'); sfx('block'); fx.shake(9, 7); } if (s === HALT) { sfx('land'); sfx('block'); sfx('heavy'); } if (s === FIN - 6) sfx('perfect'); if (s === FIN - 1) sfx('swing'); if (s === FIN + 24) sfx('shard'); if (s === FIN + 30) sfx('land');
      },
      build() {}, finish({ p }) { AP.stop(12); fx.shake(24, 30); sfx('explode'); sfx('heavy'); sfx('shard'); sfx('burst'); void p; },
      pose(s) { return s < 12 ? ['rowoath', 0] : s < LEN - 16 ? ['rowoath', 1] : ['idle', 0]; },
      look(s, { p, T }) {
        const L = {}; if (s >= 6 && s < 30) L.vig = 0.6 * c1((s - 6) / 10); const q = T ? TH.snap(T) : null, scene = ctx => { if (s < MOORS) sworn9(ctx, s); else if (s < 98) risen(ctx, s, p, q); else if (s < BOOTS) marching(ctx, s, p, q); else if (s < HALT) boots(ctx, s, p, q); else ring(ctx, s, p, q); };
        L.draw = ctx => {
          if (s < 30) return; if (s < LEN - 24) { scene(ctx); if (s === MOORS || s === MOORS + 1 || s === BOOTS || s === 98) { ctx.globalAlpha = s === MOORS ? 1 : 0.5; rect(ctx, s === MOORS ? '#d8ffc0' : '#f6ffe8', 0, 0, W, H); ctx.globalAlpha = 1; } return; }
          const u = c1((s - LEN + 24) / 20), e = R(-24 + 330 * ease(u)); if (e >= H) return; ctx.save(); ctx.beginPath(); ctx.rect(0, max(0, e), W, H - max(0, e)); ctx.clip(); try { scene(ctx); } finally { ctx.restore(); } for (let i = 0; i < 15; i++) fire(ctx, i * 34 + 2, e + 5, 40, 34 + (i * 7 % 3) * 8, s + i * 2, { sd: i % 4 });   // the moor burns away
        };
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2) { L.impact = 'tint'; L.tint = '#7cff9a'; } return L;
      }
    };
  };

  // the game stamps a hero's emblem on every hit (js/skill-show.js, loaded later): hers is small, iron is what struck
  addEventListener('load', () => { if (SW.skillElement) SW.skillElement.skip.rowan = 1; const _onHit = G.onHit; G.onHit = function () { const r = _onHit.apply(this, arguments); for (const q of fx.list) if (q.k === 'SHH' && q.id === 'rowan') q.r = min(q.r, 12); return r; }; });

  // ================= who she is =================
  const now = () => { const L = (V.f || []).filter(f => f && f.p && f.hero === 'rowan'); return L.length > 0 && awake((L.length > 1 && L.find(f => f.state === G.state) || L[0]).p); };
  const live = (a, b) => Object.assign(() => (now() ? b : a), { live: true });
  const RIG = { head: 'rowan', sc: SCALE, limb: 4, bulk: 8, weapon: 'rowhalb', armed: 1, trailLen: 1, trailW: 1, c: { skin: '#36404e', skinD: '#222a35', hair: '#525f72', hairD: '#222a35', top: '#36404e', arm: '#36404e', fore: '#525f72', hand: '#525f72', pants: '#36404e', pantsD: '#222a35', boots: '#36404e', bootsD: '#222a35', belt: '#4fd860', trail: '#17402b', acc: '#8494aa', eye: '#04080a', white: '#cbd8ea', glow: '#a6ff8e' } };
  art.WEAPONS.rowhalb = { len: 34, w: 2, col: '#4b3d42', hi: '#8494aa', hilt: '#222a35' };
  TH.hero('rowan', {
    hero: { name: 'Rowan', alias: 'The Empty Knight', title: 'The Fourth Counted', energy: 'Oath', color: '#7cff9a', colorHi: '#d8ffd0', element: 'Empty Armour', sig: 'Open Armour', combo: 'heavy', route: 'kael', pitch: 0.8, trait: 'emptyoath', blurb: 'She died of a wound she never mentioned.\nIn the morning the armour got up.' },
    style: { name: STY, def: { c: ['#5a6678', '#a6ff8e', '#1c7a3a'], shape: 'ember', g: -0.05, spd: 1.4, life: 22, drag: 0.93, sway: 0.3 } },
    moves: {
      u: { id: 'row_fist', name: 'Gauntlet', dmg: 16, desc: 'The fist flies off the end of her arm, hits, and comes home.', cast: gauntlet },
      su: { id: 'row_apart', name: 'Fall Apart', dmg: 17, desc: 'She drops in a heap of plates. The blow goes through, and she stands up behind you.', cast: apart },
      i: { id: 'row_halberd', name: 'Halberd', dmg: 36, desc: 'Long, slow and very heavy. The ground does not hold.', cast: rend },
      si: { id: 'row_helm', name: 'Helm', dmg: 46, desc: 'She throws her own helmet, burning, and it comes back through you.', cast: hurl },
      sig: { id: 'row_open', name: 'Open Armour', dmg: SIG, desc: 'The breastplate opens like a door, and shuts on you.', cast: opened },
      ult: { id: 'the_oath', name: 'The Oath', dmg: 5, desc: 'Every stone on that moor was an oath, and an oath gets up again. They march.', fn: oath }
    },
    mode: ['oath_form', 'Second Oath'], awaken: ['nobody_home', 'Nobody Home', 'Awakening: +40% damage and super armour for 15 s. The helmet comes off and the fire comes out. Every piece she throws comes back a second time.'], trait, fin, draw, film,
    lines: [['I keep my word.', '私は誓いを守る。', 'Cumplo mi palabra.', '我说到做到。'], ['Stand up. I did.', '立て。私は立った。', 'Levántate. Yo lo hice.', '站起来。我就站起来了。'], ['Nobody is home.', '中には誰もいない。', 'No hay nadie en casa.', '里面没有人。']],
    rig: RIG, borrow: 'aldric',
    look: {
      kinds: 'RCPRG', chain: 'slash thrust spin chop', matter: 'steel', form: 'spokes', swing: 'arc', pose: 'kneel', weight: '13312', ultForm: 'cross', bal: [1.16, 1.09],
      motifs: { row_fist: 'throw', row_apart: 'dash', row_halberd: 'ground', row_helm: 'throw' },
      emblem: [[2, TH.po('5.1,-0.7 5.1,1.3 5.3,3.3 6.2,6.4 7.4,13.9 9.6,8.0 10.1,4.1 10.1,0.4 9.0,-2.2'), TH.po('3.7,3.5 2.2,4.8 0.7,6.3 -1.2,8.9 -6.2,14.4 -0.3,12.5 3.1,10.4 6.0,8.1 7.4,5.7'), TH.po('-0.4,5.1 -2.4,4.7 -4.4,4.5 -7.7,4.6 -15.2,4.1 -10.0,7.5 -6.2,8.9 -2.6,9.8 0.2,9.3'), TH.po('-4.2,2.8 -5.2,1.1 -6.3,-0.7 -8.4,-3.1 -12.7,-9.3 -12.1,-3.1 -10.9,0.7 -9.2,4.1 -7.2,5.9'), TH.po('-4.9,-1.6 -4.1,-3.4 -3.4,-5.3 -2.8,-8.5 -0.6,-15.7 -5.1,-11.4 -7.3,-8.1 -8.9,-4.7 -9.1,-1.9'), TH.po('-1.8,-4.8 0.1,-5.3 2.1,-6.0 4.9,-7.5 11.9,-10.3 5.7,-11.1 1.7,-10.8 -1.9,-9.9 -4.2,-8.3'), TH.po('2.6,-4.4 4.2,-3.2 5.9,-2.1 8.9,-0.8 15.4,2.9 12.3,-2.5 9.5,-5.4 6.6,-7.7 3.9,-8.5')], [1, TH.po('6.1,-0.9 6.2,1.5 6.3,3.9 6.5,6.8 6.9,12.9 8.7,7.3 9.1,3.7 9.0,0.3 8.0,-2.0'), TH.po('4.5,4.3 2.7,5.8 0.8,7.4 -1.2,9.3 -5.8,13.4 -0.3,11.4 2.8,9.4 5.4,7.2 6.5,5.0'), TH.po('-0.5,6.2 -2.9,5.7 -5.2,5.2 -8.0,4.9 -14.1,3.8 -9.1,6.9 -5.6,8.0 -2.3,8.7 0.2,8.2'), TH.po('-5.2,3.4 -6.3,1.3 -7.4,-0.8 -8.8,-3.3 -11.8,-8.6 -11.0,-2.8 -9.8,0.6 -8.2,3.6 -6.3,5.2'), TH.po('-5.9,-1.9 -4.9,-4.1 -4.0,-6.3 -2.9,-8.9 -0.6,-14.6 -4.7,-10.4 -6.6,-7.3 -8.0,-4.2 -8.0,-1.7'), TH.po('-2.2,-5.8 0.1,-6.4 2.4,-7.0 5.1,-7.9 11.0,-9.6 5.2,-10.1 1.6,-9.7 -1.7,-8.8 -3.7,-7.3'), TH.po('3.2,-5.3 5.1,-3.9 7.0,-2.5 9.4,-0.9 14.4,2.7 11.2,-2.3 8.5,-4.8 5.9,-6.8 3.4,-7.5')], [3, TH.po('8.3,0.6 8.5,3.4 8.4,6.5 7.3,10.8 8.6,7.2 9.0,4.0 8.9,0.6'), TH.po('4.7,6.8 2.6,8.8 0.1,10.6 -3.9,12.4 -0.3,11.2 2.5,9.5 5.1,7.3'), TH.po('-2.4,7.9 -5.3,7.5 -8.2,6.7 -12.1,4.7 -8.9,6.8 -5.9,7.8 -2.6,8.5'), TH.po('-7.7,3.1 -9.2,0.6 -10.4,-2.3 -11.2,-6.6 -10.9,-2.8 -9.8,0.3 -8.3,3.3'), TH.po('-7.2,-4.1 -6.2,-6.8 -4.7,-9.5 -1.9,-12.9 -4.6,-10.2 -6.3,-7.5 -7.7,-4.4'), TH.po('-1.3,-8.2 1.5,-9.1 4.5,-9.6 8.9,-9.5 5.1,-10.0 1.9,-9.6 -1.4,-8.8'), TH.po('5.6,-6.1 8.0,-4.5 10.3,-2.5 13.0,1.0 11.0,-2.2 8.7,-4.5 6.0,-6.6')]],   // a wheel of thorns, the edge of every plate she wears
      own: { 2: ['metal', '#7f8da2'], 3: ['bone', '#8c8c9a'], 4: ['glow', '#c4ffa8'] }, debris: [['chunk', 'metal', '#5a6678'], ['spike', 'metal', '#8b98ac'], ['ember', 'glow', '#7cff9a']],
      stage: { em: 'shield', sk: 'graves', dr: 'ember', top: '#070d0a', hor: '#2c5a3c', open: 'iris' }, blow: { a: 'crown', b: 'claws', z: 1 },
      throws: { 4: live(SHUT1, SHUT2) }, grabs: { rowShut: free(SHUT) }, words: [WORD]
    },
    tr: {
      'The Empty Knight': ['La Caballera Vacía', '空甲骑士'], 'The Fourth Counted': ['La Cuarta Contada', '第四位被点数者'], 'Oath': ['Juramento', '誓约'], 'Empty Armour': ['Armadura Vacía', '空铠'],
      'She died of a wound she never mentioned.': ['Murió de una herida que nunca mencionó.', '她死于一道从未提起的伤。'], 'In the morning the armour got up.': ['Por la mañana, la armadura se levantó.', '第二天早晨，铠甲站了起来。'],
      'Gauntlet': ['Guantelete', '铁拳'], 'The fist flies off the end of her arm, hits, and comes home.': ['El puño sale volando del brazo, golpea y vuelve a casa.', '拳头从手臂末端飞出，击中，然后回家。'],
      'Fall Apart': ['Desarmarse', '散架'], 'She drops in a heap of plates. The blow goes through, and she stands up behind you.': ['Cae hecha un montón de placas. El golpe la atraviesa, y ella se levanta detrás de ti.', '她散成一堆甲片。你的攻击穿了过去，她在你身后站起。'],
      'Halberd': ['Alabarda', '长戟'], 'Long, slow and very heavy. The ground does not hold.': ['Larga, lenta y muy pesada. El suelo no aguanta.', '又长，又慢，又极重。大地承受不住。'],
      'Helm': ['Yelmo', '头盔'], 'She throws her own helmet, burning, and it comes back through you.': ['Lanza su propio yelmo en llamas, y vuelve atravesándote.', '她掷出自己燃烧的头盔，它再穿过你飞回来。'],
      'Open Armour': ['Armadura Abierta', '开甲'], 'The breastplate opens like a door, and shuts on you.': ['El peto se abre como una puerta y se cierra sobre ti.', '胸甲像门一样打开，然后把你关在里面。'],
      'The Oath': ['El Juramento', '誓约'], 'Every stone on that moor was an oath, and an oath gets up again. They march.': ['Cada piedra de aquel páramo era un juramento, y un juramento vuelve a levantarse. Marchan.', '那片荒原上的每块石头都是一个誓言，而誓言会再次站起。它们行军而来。'],
      'Second Oath': ['Segundo Juramento', '再誓'], 'Nobody Home': ['Nadie en Casa', '无人在内'], 'Awakening: +40% damage and super armour for 15 s. The helmet comes off and the fire comes out. Every piece she throws comes back a second time.': ['Despertar: +40% de daño y superarmadura durante 15 s. El yelmo se quita y el fuego sale. Cada pieza que lanza vuelve una segunda vez.', '觉醒：15秒内伤害+40%并获得霸体。头盔摘下，火焰涌出。她掷出的每个部件都会再来一次。'],
      'I SWORE': ['LO JURÉ', '我发过誓']
    },
    ultTr: ['Cada piedra de aquel páramo era un juramento, y un juramento vuelve a levantarse. Marchan.', '那片荒原上的每块石头都是一个誓言，而誓言会再次站起。它们行军而来。']
  });
  art.HEADS.rowan = ['m.........m', 'mM..hhh..Mm', '.MMhhhWhMM.', '..hhhhhWh..', '..HhhhhhhW.', '..Heeeeeeee', '..Heggeegge', '..HhehehhW.', '..HHhehhh..', '...HHhhh...']; art.HEADS.rowan_aw = ['.....g.....', '...g.gg....', '..gg.gwg...', '..gwggwgg..', '.ggwwgwwg..', '.gwwwwwwgg.', '.gweewweeg.', '.ggwwwwwgg.', '..ggwwwgg..', '...ggggg...'];
  { const AWC = Object.assign({}, RIG.c, { hair: '#a6ff8e', hairD: '#4fd860', white: '#ffffff' }); for (const v of ['_h', '_n', '_x', '_w', '_aw', '_aw_h', '_aw_n', '_aw_x', '_aw_w']) TH.sheet(() => art.bake('rowan' + v, Object.assign({}, RIG, v.slice(0, 3) === '_aw' ? { head: 'rowan_aw', outline: '#1f8038', c: AWC } : { c: Object.assign({}, RIG.c) }), 'hero')); }

  // the pictures a round will need, in the order it is likely to need them
  { const add = f => READY.push(f), T16 = i => i / 16 * PI * 2, T32 = i => i / 32 * PI * 2; for (const i of [0, 15, 1, 14, 2, 13]) { add(() => fist(T16(i), FK, 1)); add(() => fist(T16(i), 1, 1)); } LAY.forEach(L => { if (L[0] !== 'halberd') { add(() => PC[L[0]](L[3], L[4], 1)); add(() => PC[L[0]](L[8], BK(L), 0)); add(() => PC[L[0]](L[8], BK(L), 1)); } }); for (let i = 0; i < 8; i++) { add(() => woman(i, 0.7)); add(() => headfire(i)); }
    for (let i = 0; i < 16; i++) add(() => helm(T16(i), HEL, 1)); for (let i = 0; i < 32; i++) add(() => halberd(T32(i), 1, 0)); for (let i = 0; i < 3; i++) for (const k of [0.7, 0.85, 1]) add(() => rock(i, k)); for (const k of [0.5, 0.75, 1.1, 1.5, 1.6]) { add(() => chest(0, k)); add(() => shell(0, k)); } add(() => shoulder(0, 1.2));
    for (let i = 4; i < 16; i++) add(() => wraith(T32(i * 2), 1)); add(() => halberd(PI - UP, 0.46, 0)); add(() => halberd(PI - UP, 0.6, 0));
    add(() => menhir(1, 4)); STONES.forEach(s => add(() => menhir(s[2], s[3]))); add(moorPic); ROWS.forEach((r, k) => { for (const h of [0, 1]) for (let ph = 0; ph < 7; ph++) if (h || ph > 3) add(() => knight(ph, r.m, h)); for (const a of [-1, 0, 1]) add(() => claw(a * 0.35, [0.5, 0.75, 1.3][k], 1)); }); add(() => claw(0.55, 2.4, 1)); add(() => sleeve(0.55, 3)); add(() => sleeve(0.12, 4)); for (const a of [0, -0.4, 0.4]) { add(() => greave(a, 2.2, 1)); add(() => greave(a, 2.6, 1)); } }
})();
