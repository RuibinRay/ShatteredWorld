'use strict';
// Shattered Worlds — the birds (2026-12-26), sculpted with js/sculpt.js on the wings of js/beasts.js: Isolde's gyrfalcon
// and her great bird of ice, Corvin's crows, Pyra's phoenix, Hollis's roc and crane. Each feather is laid on its own; the
// ones that are made of something else (ice, fire) are made of it. Draw-only; anchors and sizes as in the old drawings.
(function () {
  const SW = window.SW, S = SW.sculpt, B = SW.beasts; if (!S || !B || !B.lock) return;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, DEG = PI / 180;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), q = (v, n) => Math.round((v || 0) * n) / n, F = B.F, { vn, h2 } = S, lock = B.lock, wing = B.wing, raptorHead = B.raptorHead;
  const fang = (x, y, w, l, c, lean) => S.poly([[x - w, y], [x + w, y], [x + (lean || 0), y + l]], c || '#ffffff');

  // ================= the gyrfalcon: snow and slate, barred =================
  Object.assign(F, {
    gyr: { kind: 'plain', ramp: ['#0c1430', '#24386a', '#4468a4', '#74a0d0', '#a8d0ee', '#daf2ff', '#ffffff'] },
    gyrTip: { kind: 'plain', ramp: ['#0c1430', '#12204a', '#1e3468', '#33508c', '#5278b4', '#7aa4d8'] },
    gyrCover: { kind: 'plain', ramp: ['#0c1430', '#1c2f60', '#34548c', '#5a84ba', '#86b2dc', '#b8dcf6'] },
    gyrBody: { kind: 'fur', len: 3, amp: 0.7, ramp: ['#141c3c', '#5a76a4', '#96b4d4', '#cbe2f4', '#f2faff', '#ffffff'] },
    leadLeg: { kind: 'plain', ramp: ['#141014', '#5a4a30', '#a08a4a', '#dcc674', '#fff0b0'] }
  });
  const FALCON = { quill: F.gyr, tip: F.gyrTip, cover: F.gyrCover, down: F.gyrCover, body: F.gyrBody, head: F.gyrBody, tail: F.gyr, tailTip: F.gyrTip, beak: F.leadLeg, leg: F.leadLeg, eye: '#ffd24a', span: 1.2, bars: [F.gyrTip, 7], mask: '#1e3468' };
  B.FALCON = FALCON;
  B.falcon = (s, o) => {
    o = o || {}; if (o.perch) return B.perch('falcon', FALCON, s, o);
    return B.bird('falcon', FALCON, s, { wing: o.flare ? 1 : o.wing !== undefined ? o.wing : o.fold ? 0.2 : sin(round((o.flap || 0) * 10) / 10 * PI * 2), sweep: o.fold || 0, talons: o.flare ? 1 : 0, scream: o.scream, rot: o.rot, mono: o.mono });
  };
  // sitting upright, wings folded, gripping; o.flap 0-1 half opens the wings
  B.perch = (name, C, s, o) => {
    o = o || {}; const half = q(max(0, o.flap || 0), 3), w = s * 3.4 + 8;
    return S.get([name + 'perch', round(s), half, o.scream ? 1 : 0, q(o.rot || 0, 10)].join(), w, w, w / 2, w / 2, () => {
      if (o.rot) S.rotate(o.rot); const k = s * 1.15;
      if (half > 0.05) { S.save(); S.rotate(-0.5); wing(-0.06 * s, -0.16 * s, s * 1.15 * (0.4 + half * 0.6), 0.9, 0, true, C, -20); S.restore(); }
      for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; S.feather(C.tail, -0.05 * s, 0.22 * s, PI / 2 + 0.14 - u * 0.14, s * 0.44, s * 0.05, { dark: -(i & 1) * 0.1, tip: C.tailTip, z: -4 + (2 - abs(i - 2)) }); }
      S.group(C.body, { sm: s * 0.06, tuft: s * 0.03, sd: 95, pat: C.bars && s > 20 && ((x, y) => { const f = (y / s) * 11 + abs(x / s) * 2; return f - floor(f) < 0.3 && x > -0.04 * s ? [C.bars[0], 0.1] : 0; }) }, () => { S.cap(0.0, 0.16 * s, 0.12 * s, 0.03 * s, -0.14 * s, 0.17 * s, { dir: PI / 2 }); });
      for (const f of [true, false]) { S.save(); S.translate((f ? 0.09 : 0.01) * s, 0.33 * s); B.talon(0, 0, k * 0.62, 0.2, f, C, 0.4); S.restore(); }
      if (half < 0.6) for (let i = 0; i < 6; i++) { const u = i / 5; S.feather(i > 3 ? C.cover : C.quill, (-0.05 - u * 0.05) * s, (-0.17 + u * 0.02) * s, PI / 2 + 0.34 - u * 0.12, s * (0.72 - u * 0.3), s * 0.065, { dark: 0.02 - (i & 1) * 0.08, tip: C.tip, tipAt: 0.7, z: 12 + i }); }
      S.save(); S.translate(0.09 * s, -0.36 * s); raptorHead(k, o, C); S.restore();
      if (half > 0.05) { S.save(); S.rotate(-0.35); wing(-0.02 * s, -0.16 * s, s * 1.15 * (0.4 + half * 0.6), 0.9, 0, false, C, 22); S.restore(); }
    }, { mono: o.mono, edge: C.edge });
  };

  // ================= the crow: ink black, with a violet sheen on every feather =================
  Object.assign(F, {
    ink: { kind: 'plain', ramp: ['#07040e', '#0f0b1a', '#1a1230', '#2c1e52', '#4a3390', '#7c5cd8', '#c4aaff'] },
    inkTip: { kind: 'plain', ramp: ['#07040e', '#0a0712', '#120c20', '#1c1434', '#30225a', '#4e3a90'] },
    inkBody: { kind: 'fur', len: 3, ramp: ['#07040e', '#0f0b1a', '#1a1230', '#2c1e52', '#46308a', '#7452cc'] },
    goldBeak: { kind: 'plain', ramp: ['#1a0c02', '#5a3408', '#a4660c', '#e0a020', '#ffd45a', '#fff4c0'] }
  });
  const CROW = { quill: F.ink, tip: F.inkTip, cover: F.ink, down: F.inkBody, body: F.inkBody, head: F.inkBody, tail: F.ink, tailTip: F.inkTip, beak: F.goldBeak, leg: F.goldBeak, eye: '#e9ccff', edge: '#8a6ad8', span: 1.16, straight: true };
  B.CROW = CROW;
  B.crow = (s, o) => B.bird('crow', CROW, s, o);
  B.crowPerch = (s, o) => B.perch('crow', CROW, s, o);
  // the great crow's head: (0, 0) the middle of the skull, the beak reaches s
  B.crowHead = (s, o) => {
    o = o || {}; const caw = q(c1(o.caw || 0), 4), gl = o.glare ? 1 : 0, v = floor((o.t || 0) / 4) % 3, w = s * 3 + 8, h = s * 2.3 + 8;
    return S.get(['crowhead', round(s), caw, gl, v].join(), w, h, s * 1.5 + 4, s * 1.1 + 4, () => {
      const sw = i => sin(v * 2.1 + i) * 0.05;
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const a = PI + 0.75 - i * 0.24 + sw(i + r); S.feather(r === 2 ? F.ink : F.inkTip, cos(a) * s * (0.22 - r * 0.06), sin(a) * s * (0.22 - r * 0.06) - s * 0.02, a, s * (0.92 - r * 0.24 - abs(i - 3) * 0.045), s * 0.085, { dark: 0.06 + r * 0.08 - (i & 1) * 0.07, tip: F.ink, tipAt: 0.82, z: -9 + r * 2 }); }   // the ruff, row over row
      S.save(); S.translate(0.3 * s, 0.07 * s); S.rotate(caw * 0.55);
      S.group(F.goldBeak, { sm: 1.5, dark: -0.34, z: 4 }, () => { S.cap(0, 0.03 * s, 0.085 * s, 0.3 * s, 0.02 * s, 0.05 * s); S.cap(0.3 * s, 0.02 * s, 0.05 * s, 0.56 * s, -0.005 * s, 0.012 * s); }); if (caw) S.poly([[0, -0.05 * s], [0.52 * s, -0.022 * s], [0.4 * s, 0.0], [0.04 * s, 0.02 * s]], '#7a1428');
      S.restore(); if (caw) { S.poly([[0.28 * s, 0.04 * s], [0.78 * s, 0.03 * s], [0.3 * s + 0.4 * s * cos(caw * 0.55), 0.06 * s + 0.4 * s * sin(caw * 0.55)], [0.28 * s, 0.14 * s]], '#2a0410'); S.poly([[0.34 * s, 0.07 * s], [0.6 * s, 0.06 * s], [0.36 * s, 0.07 * s + caw * 0.12 * s]], '#c1324a'); }
      S.group(F.inkBody, { sm: s * 0.08, tuft: s * 0.05, sd: 5, z: 5 }, () => { S.ell(0.0, -0.05 * s, 0.35 * s, 0.31 * s, -0.12, { dir: 2.9 }); S.cap(0.1 * s, -0.1 * s, 0.22 * s, 0.3 * s, -0.06 * s, 0.16 * s, { dir: 3.0 }); });
      S.group(F.goldBeak, { sm: 2, z: 9 }, () => { S.cap(0.34 * s, -0.06 * s, 0.13 * s, 0.68 * s, -0.045 * s, 0.092 * s); S.cap(0.68 * s, -0.045 * s, 0.092 * s, 0.95 * s, 0.03 * s, 0.045 * s); S.cap(0.95 * s, 0.03 * s, 0.045 * s, 1.03 * s, 0.13 * s, 0.01 * s); });   // heavy, hooked, gold
      S.shade([[0.32 * s, 0.05 * s], [0.6 * s, 0.03 * s], [0.95 * s, 0.07 * s]], -0.35); S.poly([[0.46 * s, -0.09 * s], [0.56 * s, -0.08 * s], [0.48 * s, -0.05 * s]], '#1a0c02');
      for (let i = 0; i < 4; i++) S.feather(F.inkTip, 0.3 * s, (-0.15 + i * 0.045) * s, -0.12 + i * 0.13, 0.2 * s, 0.022 * s, { z: 20, dark: 0.12 });
      S.poly([[0.02 * s, -0.25 * s], [0.4 * s, -0.13 * s], [0.36 * s, -0.04 * s], [0.06 * s, -0.12 * s]], '#040208'); S.poly([[0.13 * s, -0.17 * s], [0.34 * s, -0.1 * s], [0.28 * s, -0.045 * s], [0.15 * s, -0.09 * s]], gl ? '#e9ccff' : '#a050ff'); S.poly([[0.2 * s, -0.14 * s], [0.31 * s, -0.1 * s], [0.24 * s, -0.075 * s]], gl ? '#ffffff' : '#e9ccff'); S.ln([[-0.02 * s, -0.28 * s], [0.42 * s, -0.14 * s]], '#040208', 2);
    }, { edge: '#8a6ad8', mono: o.mono });
  };

  // ================= the phoenix: feathers of banked fire, their tips alight =================
  Object.assign(F, {
    fireQuill: { kind: 'plain', ramp: ['#240404', '#6a1006', '#b42808', '#e8500e', '#ff861c', '#ffbe3c', '#fff0a0'] },
    fireTip: { kind: 'plain', ramp: ['#6a1006', '#e8500e', '#ff9a24', '#ffcc4a', '#fff0a0', '#ffffff'] },
    fireCover: { kind: 'plain', ramp: ['#240404', '#560c06', '#961c08', '#cc380a', '#f06414', '#ff9c2c'] },
    fireDown: { kind: 'fur', len: 3, ramp: ['#240404', '#8a1a06', '#d8420c', '#ff861c', '#ffc64a', '#fff6c0'] },
    fireBeak: { kind: 'plain', ramp: ['#240404', '#5a2a0a', '#b0700c', '#f0b428', '#ffe88a', '#ffffff'] },
    blueFlame: { kind: 'plain', ramp: ['#0a1c4a', '#1a4ca8', '#3a90e8', '#7fd8ff', '#c8f4ff', '#ffffff'] }
  });
  const PHOENIX = { quill: F.fireQuill, tip: F.fireTip, cover: F.fireCover, down: F.fireDown, body: F.fireDown, head: F.fireDown, tail: F.fireQuill, tailTip: F.fireTip, beak: F.fireBeak, leg: F.fireBeak, eye: '#c8f4ff', span: 1.3, crest: true };
  B.PHOENIX = PHOENIX;
  PHOENIX.under = (s, o) => {   // three long plumes that stream behind, each ending in an eye of blue flame
    const v = o.v || 0;
    for (let i = 0; i < 3; i++) {
      const len = s * (i === 1 ? 1.5 : 1.2), n = 7; let px = -0.3 * s, py = 0.02 * s, a = PI - (i - 1) * 0.16;
      for (let j = 0; j < n; j++) { const u = j / (n - 1), aa = a + sin(v * PI / 3 - u * 4.2 + i * 1.3) * 0.32, l = len / n; S.feather(j > n - 3 ? F.fireTip : F.fireQuill, px, py, aa, l * 2.0, s * (0.062 - u * 0.022), { dark: 0.08 - (j & 1) * 0.1, tip: F.fireTip, tipAt: 0.6, z: -14 + i + j * 0.1 }); px += cos(aa) * l; py += sin(aa) * l; }
      if (s > 24) { S.group(F.fireTip, { sm: 0, z: -8 }, () => S.ell(px, py, s * 0.1, s * 0.075, a)); S.group(F.blueFlame, { sm: 0, z: -4 }, () => S.ell(px, py, s * 0.055, s * 0.042, a)); }
    }
  };
  B.phoenix = (s, o) => {
    o = o || {}; const v = floor((o.t || 0) / 3) % 6;
    return B.bird('phoenix', PHOENIX, s, { wing: o.wing, flap: o.flap, sweep: o.sweep, scream: o.scream, rot: o.rot, mono: o.mono, v });
  };
  // the storm phoenix: the same bird struck from lightning, white-hot at the tips
  Object.assign(F, {
    boltQuill: { kind: 'plain', ramp: ['#3a1004', '#a83c08', '#e8821a', '#ffbe34', '#ffe866', '#fffbd0', '#ffffff'] },
    boltTip: { kind: 'plain', ramp: ['#a83c08', '#ffbe34', '#ffe866', '#fffbd0', '#ffffff', '#ffffff'] },
    boltCover: { kind: 'plain', ramp: ['#3a1004', '#8a2a08', '#d0620e', '#f09a20', '#ffcc3c', '#fff0a0'] },
    boltDown: { kind: 'fur', len: 3, ramp: ['#3a1004', '#a83c08', '#e8821a', '#ffbe34', '#ffec84', '#ffffff'] }
  });
  const STORMP = Object.assign({}, PHOENIX, { quill: F.boltQuill, tip: F.boltTip, cover: F.boltCover, down: F.boltDown, body: F.boltDown, head: F.boltDown, tail: F.boltQuill, tailTip: F.boltTip, beak: F.boltTip, leg: F.boltTip, eye: '#5ef0ff', spikes: true });
  STORMP.under = (s, o) => {   // its tail: three forks of lightning
    const v = o.v || 0; for (let i = 0; i < 3; i++) { let px = -0.3 * s, py = 0.02 * s; const len = s * (i === 1 ? 1.5 : 1.15), n = 6; for (let j = 0; j < n; j++) { const u = j / (n - 1), a = PI - (i - 1) * 0.2 + ((j + v) & 1 ? 0.62 : -0.62), l = len / n * 1.15, x = px + cos(a) * l, y = py + sin(a) * l; S.group(j > 3 ? F.boltTip : F.boltQuill, { sm: 0, z: -14 + i + j * 0.1 }, () => S.cap(px, py, s * (0.06 - u * 0.035), x, y, s * (0.05 - u * 0.04))); px = x; py = y; } }
  };
  B.stormPhoenix = (s, o) => { o = o || {}; const v = floor((o.t || 0) / 3) % 4; return B.bird('stormphx', STORMP, s, { wing: o.wing, flap: o.flap, scream: 1, rot: o.rot, mono: o.mono, v }); };
  // the phoenix's head alone: (0, 0) the middle of the skull, the beak reaches s; o.open 0-1
  B.phoenixHead = (s, o) => {
    o = o || {}; const op = q(c1(o.open === undefined ? 0.6 : o.open), 4), v = floor((o.t || 0) / 3) % 4, rot = q(o.rot || 0, 10), w = s * 3.4 + 8, h = s * 3 + 8;
    return S.get(['phoenixhead', round(s), op, v, rot].join(), w, h, s * 1.8 + 4, s * 1.5 + 4, () => {
      if (rot) S.rotate(rot); const sw = i => sin(v * PI / 2 + i * 1.3) * 0.07;
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const a = PI + 0.2 - i * 0.22 + sw(i + r); S.feather(F.fireCover, cos(a) * s * (0.2 - r * 0.05), sin(a) * s * (0.2 - r * 0.05), a, s * (1.02 - r * 0.24 - abs(i - 3) * 0.05 + (i & 1) * 0.06), s * (0.07 - (i & 1) * 0.012), { dark: -0.06 + r * 0.1 - (i & 1) * 0.1, tip: F.fireQuill, tipAt: 0.62, bend: (i - 3.5) * 0.02, z: -10 + r * 2 }); }   // the neck, row over row
      for (let i = 0; i < 6; i++) { const a = PI + 0.95 - i * 0.13 + sw(i) * 1.4; S.feather(i & 1 ? F.fireTip : F.fireQuill, (0.12 - i * 0.06) * s, (-0.24 + i * 0.012) * s, a, s * (0.95 - i * 0.09), s * 0.07, { bend: 0.16, tip: F.fireTip, tipAt: 0.5, z: -2 + i, dark: 0.1 }); if (s > 30) S.group(F.blueFlame, { sm: 0, z: 8 }, () => { const l = s * (0.88 - i * 0.09); S.ell((0.12 - i * 0.06) * s + cos(a) * l - sin(a) * l * 0.13, (-0.24 + i * 0.012) * s + sin(a) * l + cos(a) * l * 0.13, s * 0.032, s * 0.03, 0); }); }   // the crest, tipped with blue
      S.save(); S.translate(0.32 * s, 0.09 * s); S.rotate(op * 0.6);
      S.group(F.fireBeak, { sm: 1.5, dark: -0.2, z: 4 }, () => { S.cap(0, 0.02 * s, 0.085 * s, 0.28 * s, 0.015 * s, 0.05 * s); S.cap(0.28 * s, 0.015 * s, 0.05 * s, 0.5 * s, 0.0, 0.014 * s); }); if (op) S.poly([[0, -0.05 * s], [0.46 * s, -0.02 * s], [0.3 * s, 0.0], [0.02 * s, 0.02 * s]], '#8a1a06'); S.restore();
      if (op) { const x = 0.3 * s + 0.36 * s * cos(op * 0.6), y = 0.08 * s + 0.36 * s * sin(op * 0.6); S.poly([[0.28 * s, 0.04 * s], [0.74 * s, 0.02 * s], [x, y], [0.28 * s, 0.14 * s]], '#3a0604'); S.poly([[0.3 * s, 0.05 * s], [0.62 * s, 0.05 * s], [0.3 * s + 0.24 * s * cos(op * 0.6), 0.08 * s + 0.2 * s * sin(op * 0.6)]], '#2a7fd8'); S.poly([[0.32 * s, 0.06 * s], [0.54 * s, 0.065 * s], [0.4 * s, 0.09 * s + op * 0.05 * s]], '#c8f4ff'); }   // the forge in its throat
      S.group(F.fireDown, { sm: s * 0.08, tuft: s * 0.05, sd: 5, z: 6 }, () => { S.ell(0.0, -0.04 * s, 0.34 * s, 0.3 * s, -0.12, { dir: 2.9 }); S.cap(0.1 * s, -0.09 * s, 0.22 * s, 0.32 * s, -0.05 * s, 0.17 * s, { dir: 3.0 }); });
      S.group(F.fireBeak, { sm: 2, z: 10 }, () => { S.cap(0.38 * s, -0.06 * s, 0.14 * s, 0.68 * s, -0.05 * s, 0.11 * s); S.cap(0.68 * s, -0.05 * s, 0.11 * s, 0.9 * s, 0.03 * s, 0.065 * s); S.cap(0.9 * s, 0.03 * s, 0.065 * s, 0.98 * s, 0.17 * s, 0.012 * s); });
      S.shade([[0.36 * s, 0.05 * s], [0.62 * s, 0.03 * s], [0.88 * s, 0.09 * s]], -0.35); S.poly([[0.56 * s, -0.09 * s], [0.66 * s, -0.08 * s], [0.58 * s, -0.05 * s]], '#240404');
      S.poly([[0.02 * s, -0.25 * s], [0.44 * s, -0.12 * s], [0.4 * s, -0.03 * s], [0.06 * s, -0.12 * s]], '#1a0302'); S.poly([[0.14 * s, -0.17 * s], [0.38 * s, -0.09 * s], [0.3 * s, -0.04 * s], [0.16 * s, -0.09 * s]], '#7fd8ff'); S.poly([[0.21 * s, -0.14 * s], [0.34 * s, -0.09 * s], [0.25 * s, -0.07 * s]], '#ffffff'); S.ln([[-0.02 * s, -0.29 * s], [0.46 * s, -0.13 * s]], '#1a0302', 2); S.ln([[0.0, -0.32 * s], [0.42 * s, -0.17 * s]], '#fff0a0', 1);
    }, { mono: o.mono });
  };

  // ================= the bird of ice: a body of cut crystal, icicles for feathers =================
  Object.assign(F, {
    ice1: { kind: 'plain', ramp: ['#0a1534', '#1c4488', '#3a7cc4', '#6cbcec', '#aee8fc', '#ffffff', '#ffffff'] },
    iceTip: { kind: 'plain', ramp: ['#1c4488', '#6cbcec', '#aee8fc', '#e4fbff', '#ffffff', '#ffffff'] },
    iceDeep: { kind: 'plain', ramp: ['#0a1534', '#132c60', '#235496', '#3a84c4', '#66b4e4', '#a4e0fa'] },
    iceBody: { kind: 'ice', len: 6, amp: 1.1, ramp: ['#0a1534', '#1c4488', '#3a7cc4', '#6cbcec', '#aee8fc', '#ffffff'] }
  });
  const ICEBIRD = { quill: F.ice1, tip: F.iceTip, cover: F.iceDeep, down: F.iceBody, body: F.iceBody, head: F.iceBody, tail: F.ice1, tailTip: F.iceTip, beak: F.iceTip, leg: F.iceTip, eye: '#ffffff', span: 1.25, spikes: true, notuft: true };
  ICEBIRD.under = (s, o) => {   // four long plumes of ice that wave behind it
    const v = o.v || 0;
    for (let i = 0; i < 4; i++) { const len = s * (1.3 - i * 0.16), n = 7; let px = -0.28 * s, py = 0.02 * s, a = PI - (i - 1.3) * 0.14; for (let j = 0; j < n; j++) { const u = j / (n - 1), aa = a + sin(v * PI / 3 - u * 4 + i * 0.9) * 0.26, l = len / n; S.feather(i & 1 ? F.iceDeep : F.ice1, px, py, aa, l * 2, s * (0.05 - u * 0.016), { dark: 0.1 - (j & 1) * 0.16, tip: F.iceTip, tipAt: 0.7, z: -14 + i + j * 0.1 }); px += cos(aa) * l; py += sin(aa) * l; } S.group(F.iceTip, { sm: 0, z: -6 }, () => lock(px, py, a, s * 0.16, s * 0.035, 0)); }
  };
  B.iceBird = (s, o) => { o = o || {}; return B.bird('icebird', ICEBIRD, s, { wing: o.dive ? 0.35 : undefined, sweep: o.dive ? 0.5 : 0, flap: o.flap, scream: o.scream, rot: o.rot, mono: o.mono, talons: o.dive ? 1 : 0, v: floor((o.t || 0) / 3) % 6 }); };
  // the great bird of ice, seen from the front, wings spread: (0, 0) its breast; o.open 0-1, o.glare
  B.greatIce = (s, o) => {
    o = o || {}; const op = q(c1(o.open === undefined ? 1 : o.open), 8), gl = o.glare ? 1 : 0, v = round(sin((o.t || 0) * 0.12) * 2) / 2, w = s * 3.3 + 8, h = s * 2.7 + 8;
    return S.get(['greatice', round(s), op, gl, v].join(), w, h, w / 2, s * 1.25 + 4, () => {
      for (const d of [-1, 1]) {   // a wing on each side: a long arm, nine blades of ice, two rows of coverts
        const a1 = -PI / 2 + d * (0.35 + op * 0.75) + d * v * 0.05, ex = d * 0.12 * s + cos(a1) * s * 0.42, ey = -0.14 * s + sin(a1) * s * 0.42, a2 = -PI / 2 + d * (0.15 + op * 0.55), wx = ex + cos(a2) * s * 0.34 * (0.4 + op * 0.6), wy = ey + sin(a2) * s * 0.34 * (0.4 + op * 0.6), n = 9;
        for (let i = 0; i < n; i++) { const u = i / (n - 1), an = PI / 2 - d * ((0.15 + op * 1.5) * (1 - u) + 0.05), x = wx + (d * 0.1 * s - wx) * u * 0.9, y = wy + (-0.1 * s - wy) * u * 0.9; S.feather(i & 1 ? F.iceDeep : F.ice1, x, y, an, s * (0.92 - u * 0.42), s * 0.056, { dark: 0.1 - (i & 1) * 0.1, tip: F.iceTip, tipAt: 0.72, z: -20 + i }); }
        for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const u = i / 6, an = PI / 2 - d * ((0.1 + op * 1.2) * (1 - u) + 0.05), x = wx + (d * 0.1 * s - wx) * u, y = wy + (-0.12 * s - wy) * u; S.feather(r ? F.ice1 : F.iceDeep, x, y, an, s * (0.34 - r * 0.12), s * 0.05, { dark: 0.12 - (i & 1) * 0.1, tip: F.iceTip, tipAt: 0.8, z: -8 + r * 2 + i * 0.1 }); }
        S.group(F.iceBody, { sm: 1, z: 2, sd: 9 }, () => { S.cap(d * 0.1 * s, -0.14 * s, 0.075 * s, ex, ey, 0.055 * s); S.cap(ex, ey, 0.055 * s, wx, wy, 0.03 * s); });
        S.group(F.iceTip, { sm: 0, z: 4 }, () => { for (let i = 0; i < 3; i++) lock(ex + (wx - ex) * i * 0.4, ey + (wy - ey) * i * 0.4, a2 + d * 0.3, s * 0.12, s * 0.02, 0); });
      }
      for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; S.feather(i & 1 ? F.iceDeep : F.ice1, u * 0.05 * s, 0.2 * s, PI / 2 - u * 0.42, s * (0.92 - abs(u) * 0.18), s * 0.06, { dark: 0.06 - (i & 1) * 0.1, tip: F.iceTip, z: -4 + (3 - abs(i - 3)) }); }   // the tail
      S.group(F.iceBody, { sm: s * 0.06, z: 8, sd: 5 }, () => { S.ell(0, -0.02 * s, 0.17 * s, 0.24 * s, 0); S.cap(0, 0.1 * s, 0.13 * s, 0, 0.28 * s, 0.05 * s); S.cap(0, -0.18 * s, 0.12 * s, 0, -0.38 * s, 0.1 * s); });
      for (let r = 5; r >= 0; r--) for (let i = 0; i < 5 - (r & 1); i++) { const x = (i - 2 + (r & 1) * 0.5) * 0.062 * s * (1 - r * 0.07), y = (-0.17 + r * 0.062) * s; S.feather(r & 1 ? F.iceDeep : F.ice1, x, y, PI / 2 - (i - 2 + (r & 1) * 0.5) * 0.16, s * 0.1, s * 0.034, { z: 36 - r, dark: 0.1 - r * 0.03, tip: F.iceTip, tipAt: 0.78 }); }
      const hy = -0.42 * s;
      S.group(F.iceTip, { sm: 0, z: 5 }, () => { for (let i = -3; i <= 3; i++) lock(i * 0.03 * s, hy - 0.05 * s, -PI / 2 + i * 0.27, s * (0.3 - abs(i) * 0.045), s * 0.024, i * 0.12); });   // a crown of icicles
      S.group(F.iceBody, { sm: s * 0.03, z: 14, sd: 6 }, () => { S.ell(0, hy, 0.115 * s, 0.1 * s, 0); S.cap(0, hy + 0.03 * s, 0.075 * s, 0, hy + 0.1 * s, 0.035 * s); });
      S.group(F.iceTip, { sm: 0, z: 22 }, () => { S.cap(0, hy + 0.045 * s, 0.032 * s, 0, hy + 0.15 * s, 0.012 * s); });
      for (const d of [-1, 1]) { S.poly([[d * 0.105 * s, hy - 0.05 * s], [d * 0.02 * s, hy + 0.012 * s], [d * 0.075 * s, hy + 0.026 * s]], '#0a1534'); S.poly([[d * 0.09 * s, hy - 0.026 * s], [d * 0.034 * s, hy + 0.01 * s], [d * 0.07 * s, hy + 0.012 * s]], gl ? '#ffffff' : '#7ff4ff'); }
    }, { mono: o.mono });
  };

  // ================= the roc and the crane =================
  Object.assign(F, {
    roc: { kind: 'plain', ramp: ['#120a06', '#2e1a0e', '#523018', '#7e4e26', '#aa7438', '#d8a45a', '#f8dc9c'] },
    rocTip: { kind: 'plain', ramp: ['#120a06', '#1c100a', '#301c10', '#4a2c18', '#6e4424', '#966234'] },
    rocBody: { kind: 'scale', len: 5, amp: 0.8, ramp: ['#120a06', '#2e1a0e', '#523018', '#7e4e26', '#aa7438', '#d8a45a'] },
    cream: { kind: 'fur', len: 4, ramp: ['#2a1e14', '#7a6a4c', '#b8a67c', '#e4d8b0', '#fbf4da', '#ffffff'] },
    craneW: { kind: 'plain', ramp: ['#242832', '#6c7484', '#a8b0bc', '#d8dee2', '#f6f8f4', '#ffffff'] },
    craneB: { kind: 'plain', ramp: ['#040406', '#0c0c12', '#181a22', '#2a2e3a', '#444a5a', '#6a7284'] }
  });
  const ROC = { quill: F.roc, tip: F.rocTip, cover: F.roc, down: F.rocBody, body: F.rocBody, head: F.cream, tail: F.roc, tailTip: F.rocTip, beak: F.horn, leg: F.horn, eye: '#ffcf40' };
  B.roc = (s, o) => { o = o || {}; return B.bird('roc', ROC, s * 0.74, { wing: sin((o.t || 0) * (o.beat || 0.3)), talons: o.talons ? 1 : 0, rot: o.rot, scream: o.scream, mono: o.mono }); };
  const CRANE = { quill: F.craneW, tip: F.craneB, cover: F.craneW, down: F.craneW };
  B.crane = (s, o) => {
    o = o || {}; const a = q(sin((o.t || 0) * (o.beat || 0.3)), 5), w = s * 2.8 + 8, h = s * 2.4 + 8;
    return S.get(['crane', round(s), a, q(o.rot || 0, 10)].join(), w, h, w / 2, h / 2, () => {
      if (o.rot) S.rotate(o.rot); wing(0.02 * s, -0.05 * s, s * 0.86, a * 0.9, 0, true, CRANE, -20);
      S.group(F.craneB, { sm: 0, z: -4 }, () => { S.cap(-0.24 * s, 0.03 * s, 0.018 * s, -0.66 * s, 0.09 * s, 0.012 * s); S.cap(-0.24 * s, 0.05 * s, 0.018 * s, -0.62 * s, 0.14 * s, 0.012 * s); });
      S.group(F.craneW, { sm: s * 0.05, tuft: s * 0.03, sd: 5 }, () => { S.cap(-0.26 * s, 0.03 * s, 0.05 * s, 0.0, 0.0, 0.115 * s, { dir: PI }); S.cap(0.0, 0.0, 0.115 * s, 0.17 * s, -0.03 * s, 0.07 * s); });
      S.group(F.craneB, { sm: 1, z: 2 }, () => { S.cap(0.17 * s, -0.035 * s, 0.045 * s, 0.38 * s, -0.09 * s, 0.032 * s); S.cap(0.38 * s, -0.09 * s, 0.032 * s, 0.54 * s, -0.09 * s, 0.028 * s); });
      S.group(F.craneW, { sm: 1, z: 4 }, () => S.ell(0.58 * s, -0.095 * s, 0.06 * s, 0.045 * s, 0)); S.poly([[0.55 * s, -0.14 * s], [0.62 * s, -0.135 * s], [0.6 * s, -0.115 * s]], '#d8202a'); S.poly([[0.63 * s, -0.115 * s], [0.88 * s, -0.075 * s], [0.63 * s, -0.075 * s]], '#8a8a70'); S.px(0.6 * s, -0.1 * s, '#101010');
      wing(0.0, -0.07 * s, s * 0.86, a, 0, false, CRANE, 22);
    }, { mono: o.mono });
  };
})();
