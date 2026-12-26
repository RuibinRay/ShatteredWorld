'use strict';
// Shattered Worlds — more sculpted animals (2026-12-26, the user: "like animal looking ... the texture and the quality").
// Same clay, same light and same matters as js/beasts.js (the tiger, the eagle, the shell):
//   wolf     Fenn's storm-wolf: a dark saddle, pale cheeks, hackles standing up like sparks
//   bear     Brann's ice bear: a hump, a shaggy coat with rime on it, shards of ice grown through the fur
//   shark    Nami's great white: countershaded skin, gills, rows of teeth
//   birds    Isolde's falcon and her bird of ice, Corvin's crows, Pyra's phoenix, Hollis's roc
// Each keeps the anchor and the size of the drawing it replaces, so nothing in a skill moves. Draw-only.
(function () {
  const SW = window.SW, S = SW.sculpt, B = SW.beasts; if (!S || !B) return;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, DEG = PI / 180;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), q = (v, n) => Math.round((v || 0) * n) / n, F = B.F, joint = B.joint, { vn, h2 } = S;
  // a lock of hair, a spike, a horn: from (x, y) along a, l long, w wide at its root, bent by b
  const lock = (x, y, a, l, w, b) => { const mx = x + cos(a) * l * 0.5, my = y + sin(a) * l * 0.5, a2 = a + (b || 0); S.cap(x, y, w, mx, my, w * 0.62); S.cap(mx, my, w * 0.62, mx + cos(a2) * l * 0.5, my + sin(a2) * l * 0.5, w * 0.08); };
  B.lock = lock;
  const fang = (x, y, w, l, c, lean) => S.poly([[x - w, y], [x + w, y], [x + (lean || 0), y + l]], c || '#ffffff');

  // ================= the wolf =================
  Object.assign(F, {
    storm: { kind: 'fur', len: 5, amp: 1.2, ramp: ['#0e0826', '#24165c', '#432ea0', '#6a50d8', '#9880f8', '#c8b6ff', '#f2eaff'] },
    stormDark: { kind: 'fur', len: 5, amp: 1.2, ramp: ['#0c0720', '#160d3c', '#271866', '#3d2894', '#5a42c0', '#8a70ec'] },
    stormPale: { kind: 'fur', len: 4, amp: 1.1, ramp: ['#1c1244', '#5c4ca4', '#9488d4', '#c8bef4', '#efeaff', '#ffffff'] },
    spark: { kind: 'plain', ramp: ['#24165c', '#8a70ec', '#c8b6ff', '#f2eaff', '#ffffff', '#ffffff'] }
  });
  const WOLF = { coat: F.storm, dark: F.stormDark, pale: F.stormPale, hackle: F.spark, eye: '#ffffff', rim: '#b8f4ff', gum: '#3a0c34', tongue: '#a83a78' };
  function wolfHead(k, o, C) {   // (0, 0) the back of the skull, facing right; k: the wolf's size
    const sn = c1(o.snarl === undefined ? 0.6 : o.snarl), sm = k * 0.022, big = k > 44;
    S.group(C.dark, { sm: 0, dark: -0.2 }, () => S.slab([[0.03, -0.08], [0.062, -0.185], [0.1, -0.075]], 0.02, 0.03, { dir: -1.3 }));   // the far ear
    S.group(C.pale, { sm, tuft: k * 0.075, sd: 9, dark: -0.1 }, () => { S.ell(-0.03, 0.06, 0.08, 0.1, 0.5, { dir: 2.5 }); S.ell(-0.1, 0.0, 0.08, 0.1, 0.2, { dir: 2.8 }); });   // cheek ruff
    S.save(); S.translate(0.05, 0.05); S.rotate(0.06 + sn * 0.62);   // the lower jaw
    S.group(C.pale, { sm, tuft: k * 0.02, dark: -0.22, sd: 5 }, () => { S.cap(-0.02, 0.014, 0.04, 0.12, 0.012, 0.026); S.cap(0.12, 0.012, 0.026, 0.225, 0.004, 0.019); });
    S.poly([[0.0, -0.024], [0.236, -0.018], [0.234, 0.0], [0.02, 0.006]], C.gum); if (sn > 0.3) S.poly([[0.03, -0.02], [0.19, -0.018], [0.2, -0.004], [0.04, 0.0]], C.tongue);
    fang(0.212, -0.008, 0.012, -0.062); for (let i = 0; i < 3; i++) fang(0.09 + i * 0.034, -0.006, 0.012, -0.026, i & 1 ? '#d8cce8' : '#ffffff');
    S.restore();
    if (sn > 0.12) S.poly([[0.04, 0.03], [0.32, 0.028], [0.27, 0.05 + sn * 0.06], [0.05, 0.07 + sn * 0.02]], '#14041c');
    S.group(C.coat, { sm: k * 0.045, tuft: k * 0.02, sd: 3, pat: (x, y, t, px, py) => { const j = h2(px, py >> 1) * 0.02; return y > 0.006 + j - x * 0.03 ? [C.pale, -0.02] : x < 0.12 && y < -0.055 + j ? [C.dark, 0.06] : x > 0.12 && y < -0.02 ? [C.dark, 0.1] : 0; } }, () => {
      S.ell(0.03, -0.025, 0.105, 0.092, -0.12, { dir: 2.8 }); S.cap(0.08, -0.05, 0.058, 0.18, -0.012, 0.048, { dir: 3.0 }); S.cap(0.17, -0.002, 0.05, 0.32, 0.006, 0.03, { dir: 3.1 });
    });
    S.group(C.coat, { sm: 0, sd: 8, dark: 0.04 }, () => S.slab([[-0.08, -0.06], [-0.082, -0.205], [0.018, -0.085]], 0.025, 0.04, { dir: -1.9 })); S.poly([[-0.056, -0.09], [-0.068, -0.168], [-0.01, -0.094]], '#1a0d3a');   // the near ear, laid back
    S.poly([[0.318, -0.026], [0.36, -0.012], [0.352, 0.014], [0.322, 0.01]], '#0c0618'); if (big) S.px(0.334, -0.018, '#8a80b8');
    S.ln([[0.345, 0.018], [0.32, 0.034], [0.2, 0.04], [0.1, 0.046], [0.06, 0.036]], '#0c0618');
    fang(0.288, 0.03, 0.014, 0.034 + sn * 0.055); fang(0.318, 0.026, 0.008, 0.026, '#efeaff'); for (let i = 0; i < 4; i++) fang(0.12 + i * 0.036, 0.04, 0.013, 0.022 + (i === 1 ? 0.014 : 0), i & 1 ? '#d8cce8' : '#ffffff');
    if (big && sn > 0.4) for (let i = 0; i < 3; i++) S.shade([[0.19 + i * 0.034, -0.04 + i * 0.006], [0.205 + i * 0.034, -0.012 + i * 0.004]], -0.34);   // the snarl folds the bridge of the nose
    S.poly([[0.04, -0.076], [0.17, -0.032], [0.15, -0.006], [0.05, -0.036]], '#0c0618'); S.poly([[0.074, -0.05], [0.148, -0.024], [0.13, -0.01], [0.082, -0.026]], big ? C.rim : C.eye); if (big) S.poly([[0.096, -0.038], [0.136, -0.022], [0.11, -0.018]], C.eye);   // the eye: a white spark
    S.ln([[0.02, -0.088], [0.165, -0.04]], '#0c0618', big ? 2 : 1);
    if (o.bolt !== false) { const v = (o.v || 0) * 0.02; S.ln([[-0.12, -0.03 + v], [-0.06, 0.01], [-0.075, 0.03 + v], [0.0, 0.055]], '#ffffff', 1, { on: true }); if (big) S.ln([[-0.06, 0.01], [-0.01, -0.012 + v], [0.0, 0.01]], '#c8f4ff', 1, { on: true }); }   // a live arc in the ruff
  }
  function hackles(k, C, n, x0, y0, x1, y1, l0, l1, v) {   // hair on end: from the brow back along the spine
    for (const dk of [true, false]) S.group(dk ? C.dark : C.hackle, { sm: 0.5, z: dk ? -1 : 1, sd: dk ? 3 : 7, dark: dk ? 0.05 : -0.05 }, () => { for (let i = 0; i < n; i++) { const u = (i + (dk ? 0.5 : 0)) / (n - 0.5), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - sin(u * PI) * 0.02, l = (l0 + (l1 - l0) * u) * (0.8 + 0.4 * h2(i + v * 5, dk ? 3 : 9)); lock(x, y, PI + 0.95 - u * 0.35 + (h2(i, v) - 0.5) * 0.3, l * (dk ? 0.85 : 1), l * 0.24, -0.5); } });
  }
  function wolfBody(s, o, C) {
    const ph = (o.run || 0) * PI * 2, sm = s * 0.04, leap = !!o.leap, sit = !!o.sit, still = leap || sit, flex = still ? 0 : sin(ph), lift = still ? 0 : -max(0, sin(ph + 0.9)) * 0.07, howl = o.howl ? 1 : 0;
    S.translate(0, lift);
    const hip = sit ? [-0.22, -0.25] : [-0.31 + flex * 0.04, -0.52 + max(0, flex) * 0.03], sho = sit ? [0.15, -0.5] : [0.2 - flex * 0.03, -0.53];
    const foot = (fore, far) => {
      if (leap) return fore ? [sho[0] + (far ? 0.52 : 0.46), sho[1] + (far ? 0.02 : 0.14), 1] : [hip[0] - (far ? 0.34 : 0.4), hip[1] + (far ? 0.2 : 0.28), 1];
      if (sit) return fore ? [0.2 + (far ? 0.09 : 0), 0, 0] : [hip[0] + (far ? 0.3 : 0.22), 0, 0];
      const a = ph + (fore ? 0 : 2.6) + (far ? 0.7 : 0), up = max(0, -sin(a)); return fore ? [sho[0] + 0.03 + cos(a) * 0.32, -up * 0.2 - lift, up] : [hip[0] + 0.02 + cos(a) * 0.32, -up * 0.17 - lift, up];
    };
    const limb = (fore, far) => {
      const f = foot(fore, far), x0 = (fore ? sho : hip)[0] + (far ? 0.05 : 0), y0 = (fore ? sho : hip)[1] + 0.02; let w, e;
      if (fore) { w = [f[0] - (leap ? 0.05 : 0.01 + f[2] * 0.05), f[1] - (leap ? 0.01 : 0.075)]; e = joint(x0, y0, w[0], w[1], 0.235, sit ? 0.22 : 0.24, leap ? -1 : 1); }
      else { w = [f[0] - (leap ? -0.11 : sit ? 0.11 : 0.085 + f[2] * 0.05), f[1] - (leap ? 0.05 : sit ? 0.055 : 0.16)]; e = joint(x0, y0, w[0], w[1], sit ? 0.2 : 0.22, sit ? 0.21 : 0.22, -1); }
      return { a: [x0, y0], e, w, f };
    };
    const low = (L, far, back) => {
      S.group(C.coat, { sm, tuft: s * 0.03, dark: far ? -0.3 : 0.02, sd: back ? 33 : 31, z: far ? -14 : -2, pat: far ? null : (x, y, t, px, py) => (y > L.e[1] + 0.03 + h2(px, py >> 1) * 0.05 ? [C.pale, -0.12] : 0) }, () => {
        if (far) S.cap(L.a[0], L.a[1], back ? 0.095 : 0.07, L.e[0], L.e[1], back ? 0.055 : 0.045); S.cap(L.e[0], L.e[1], back ? 0.06 : 0.052, L.w[0], L.w[1], 0.033); S.cap(L.w[0], L.w[1], 0.033, L.f[0], L.f[1] - 0.026, 0.032); S.ell(L.f[0] + 0.025, L.f[1] - 0.026, 0.052, 0.03, 0, { dir: 0 });
      });
      if (!far || s > 60) for (let i = 0; i < 3; i++) S.px(L.f[0] + 0.045 + i * 0.016, L.f[1] - 0.012, '#0c0618');
      if (!far && !back && (leap || L.f[2] > 0.3)) for (let i = 0; i < 3; i++) S.poly([[L.f[0] + 0.05, L.f[1] - 0.05 + i * 0.018], [L.f[0] + 0.065, L.f[1] - 0.036 + i * 0.018], [L.f[0] + 0.115, L.f[1] - 0.026 + i * 0.022]], '#ffffff');
    };
    const HN = limb(false, false), HF = limb(false, true), FN = limb(true, false), FF = limb(true, true);
    low(HF, true, true); low(FF, true, false);
    // the tail: a brush, dark along the top and at the tip
    const pts = sit ? [[-0.36, -0.12]] : [[-0.42 + flex * 0.03, -0.55]]; for (let i = 1; i <= 7; i++) { const u = i / 7, a = sit ? PI - 0.25 + u * 0.7 : PI + (leap ? 0.05 : 0.32) - u * 0.5 + sin(u * 4 - ph) * 0.22; pts.push([pts[i - 1][0] + cos(a) * 0.062, pts[i - 1][1] - sin(a) * (sit ? 0.045 : -0.062)]); }
    S.group(C.coat, { sm: sm * 1.2, tuft: s * 0.07, sd: 41, z: -8, pat: (x, y) => { let b = 9, bi = 0; for (let i = 0; i < 8; i++) { const e = abs(pts[i][0] - x) + abs(pts[i][1] - y); if (e < b) { b = e; bi = i; } } return bi > 5 || y < pts[bi][1] - 0.02 ? [C.dark, 0.05] : bi > 2 && y > pts[bi][1] + 0.015 ? [C.pale, -0.1] : 0; } }, () => { for (let i = 1; i < 8; i++) { const r = i2 => 0.034 + sin(min(1, i2 / 6.4) * PI) * 0.05; S.cap(pts[i - 1][0], pts[i - 1][1], r(i - 1), pts[i][0], pts[i][1], r(i)); } });
    low(HN, false, true); low(FN, false, false);
    S.group(C.coat, { sm: s * 0.055, tuft: s * 0.035, sd: 51, pat: (x, y, t, px, py) => {
      const j = (h2(px >> 1, py) - 0.5) * 0.05; if (sit) return x > 0.17 + j + (y + 0.4) * 0.2 && y > -0.62 ? [C.pale, -0.06] : x + y * 0.5 < -0.32 + j ? [C.dark, 0.06] : 0;
      return y < -0.575 + j - abs(x + 0.02) * 0.06 ? [C.dark, 0.08] : y > -0.415 + j && x > -0.2 ? [C.pale, -0.14] : 0;
    } }, () => {
      S.ell(hip[0], hip[1] - 0.01, sit ? 0.15 : 0.12, sit ? 0.17 : 0.128, 0.2, { dir: 2.7 }); S.cap(HN.a[0], HN.a[1], sit ? 0.13 : 0.118, HN.e[0], HN.e[1], 0.064, { up: s * 0.02 });
      if (sit) { S.cap(-0.17, -0.3, 0.15, 0.1, -0.5, 0.14, { dir: 2.2 }); S.ell(0.13, -0.47, 0.12, 0.17, 0.2, { dir: 1.9 }); }
      else { S.cap(hip[0] + 0.02, -0.545, 0.12, -0.06, -0.555 - max(0, flex) * 0.05, 0.112, { dir: PI }); S.cap(-0.06, -0.55 - max(0, flex) * 0.05, 0.118, sho[0] - 0.05, -0.515, 0.17, { dir: PI }); S.ell(sho[0], sho[1] - 0.02, 0.115, 0.175, 0.12, { dir: 2.2, up: s * 0.012 }); }
      S.cap(FN.a[0], FN.a[1], 0.085, FN.e[0], FN.e[1], 0.054, { up: s * 0.02 });
    });
    if (!sit) { S.shade([[sho[0] - 0.11, -0.63], [sho[0] - 0.12, -0.5], [sho[0] - 0.06, -0.38]], -0.18, 2); S.shade([[hip[0] + 0.12, -0.6], [hip[0] + 0.13, -0.48], [hip[0] + 0.08, -0.4]], -0.18, 2); }
    // the neck and its mane, the hair on end, the head
    const hx = sit ? 0.2 : 0.38 - (leap ? 0.02 : 0), hy = (sit ? -0.74 : leap ? -0.7 : -0.66) - howl * 0.02;
    S.group(C.coat, { sm: s * 0.05, tuft: s * 0.075, sd: 57, z: 3, pat: (x, y, t, px, py) => (y < hy + 0.0 + (hx - x) * 0.25 + (h2(px >> 1, py) - 0.5) * 0.05 ? [C.dark, 0.06] : x + (y - hy) * 0.3 > hx - 0.02 ? [C.pale, -0.08] : 0) }, () => { S.cap(sho[0] - 0.02, sho[1] - 0.1, 0.14, hx - 0.02, hy + 0.05, 0.105, { dir: 2.5 }); S.ell(hx - 0.08, hy + 0.13, 0.085, 0.13, 0.35, { dir: 2.0 }); });
    if (!howl) hackles(s, C, 6, hx - 0.03, hy - 0.07, sit ? -0.04 : -0.02, sit ? -0.6 : -0.66, 0.17, 0.09, o.v || 0);
    S.save(); S.translate(hx, hy); S.rotate(-0.85 * howl + (leap ? -0.12 : 0.04)); S.scale(1.22); wolfHead(s, o, C); S.restore();
    S.translate(0, -lift);
  }
  B.wolf = (s, o) => {
    o = o || {}; const oo = { run: q((o.run || 0) % 1, 8), leap: o.leap, sit: o.sit, howl: o.howl, snarl: q(o.snarl === undefined ? 0.4 : o.snarl, 3), v: floor((o.t || 0) / 3) % 3 }, rot = q(o.rot || 0, 10);
    return S.get(['wolf', round(s), oo.run, oo.leap ? 1 : 0, oo.sit ? 1 : 0, oo.howl ? 1 : 0, oo.snarl, oo.v, rot].join(), s * 2.4 + 10, s * 1.9 + 10, s * 1.2 + 5, s * 1.42 + 5, () => { if (rot) S.rotate(rot); S.scale(s); wolfBody(s, oo, WOLF); }, o.mono ? { mono: o.mono } : undefined);
  };
  B.wolfHead = (s, o) => {
    o = o || {}; const oo = { snarl: q(o.snarl === undefined ? 1 : o.snarl, 4), v: floor((o.t || 0) / 3) % 3 }, rot = q(o.rot || 0, 10), k = s * 1.25;
    return S.get(['wolfhead', round(s), oo.snarl, oo.v, rot].join(), s * 1.5 + 10, s * 1.3 + 10, s * 0.76 + 5, s * 0.66 + 5, () => { if (rot) S.rotate(rot); S.scale(k);
      S.group(F.stormDark, { sm: k * 0.04, tuft: k * 0.09, sd: 61, z: -6 }, () => { S.cap(-0.04, 0.0, 0.12, -0.2, 0.09, 0.1, { dir: 2.8 }); }); S.group(F.storm, { sm: k * 0.04, tuft: k * 0.08, sd: 63, z: -4 }, () => { S.cap(-0.02, 0.07, 0.1, -0.13, 0.2, 0.07, { dir: 2.3 }); });
      hackles(k, WOLF, 6, 0.0, -0.08, -0.26, 0.02, 0.2, 0.15, oo.v); wolfHead(k, oo, WOLF); }, o.mono ? { mono: o.mono } : undefined);
  };

  // ================= the bear =================
  Object.assign(F, {
    frostfur: { kind: 'fur', len: 6, amp: 1.25, ramp: ['#070b16', '#111c33', '#1e3252', '#31507a', '#5079a4', '#84abcc', '#cfe6f6'] },
    rime: { kind: 'fur', len: 6, amp: 1.2, ramp: ['#111c33', '#3a5c80', '#6f98bc', '#a6cbe6', '#dff0fb', '#ffffff'] },
    muzzle: { kind: 'fur', len: 3, amp: 0.8, ramp: ['#0c1018', '#2e3a4e', '#586a82', '#8c9fb6', '#c2d2e2', '#f0f8ff'] },
    iceShard: { kind: 'ice', len: 5, amp: 0.8, ramp: ['#0c1a3a', '#24508c', '#4a8cc8', '#86c4ec', '#c8ecff', '#ffffff'] },
    pad: { kind: 'plain', ramp: ['#070b16', '#0c1220', '#161e30', '#222e44', '#34445e'] }
  });
  function bearHead(k, o) {   // (0, 0) where the neck meets the skull, facing right; k: the bear's size
    const roar = c1(o.roar || 0), sm = k * 0.025, big = k > 60;
    S.group(F.frostfur, { sm: 1, dark: -0.25 }, () => S.ell(0.05, -0.12, 0.036, 0.036, 0));   // far ear
    S.save(); S.translate(0.035, 0.035); S.rotate(0.05 + roar * 0.72);
    S.group(F.muzzle, { sm, tuft: k * 0.02, dark: -0.22, sd: 5 }, () => { S.cap(0, 0.02, 0.055, 0.13, 0.02, 0.036); S.cap(0.13, 0.02, 0.036, 0.205, 0.008, 0.024); });
    S.poly([[0.0, -0.028], [0.215, -0.02], [0.214, 0.002], [0.02, 0.012]], '#3a0810'); if (roar > 0.25) S.poly([[0.03, -0.024], [0.17, -0.018], [0.18, 0.0], [0.04, 0.004]], '#a03444');
    fang(0.19, -0.004, 0.014, -0.075); for (let i = 0; i < 3; i++) fang(0.075 + i * 0.034, -0.002, 0.013, -0.026, i & 1 ? '#c2d2e2' : '#f0f8ff');
    S.restore();
    if (roar > 0.1) S.poly([[0.03, 0.035], [0.275, 0.024], [0.23, 0.05 + roar * 0.08], [0.04, 0.09 + roar * 0.03]], '#1c0408');
    S.group(F.frostfur, { sm: k * 0.045, tuft: k * 0.03, sd: 3, pat: (x, y, t, px, py) => (x > 0.115 + h2(px, py) * 0.03 && y > -0.075 ? [F.muzzle, 0] : y < -0.075 + (h2(px >> 1, py) - 0.5) * 0.05 && x < 0.08 ? [F.rime, -0.12] : 0) }, () => {
      S.ell(0.01, -0.03, 0.125, 0.115, -0.1, { dir: 2.8 }); S.ell(-0.03, 0.04, 0.09, 0.08, 0.3, { dir: 2.5 }); S.cap(0.08, -0.055, 0.075, 0.17, -0.02, 0.058, { dir: 3.0 }); S.cap(0.17, -0.015, 0.058, 0.26, -0.01, 0.044, { dir: 3.1 });
    });
    S.group(F.frostfur, { sm: 1, sd: 8, dark: 0.05 }, () => S.ell(-0.045, -0.125, 0.045, 0.043, -0.4, { dir: -2.0 })); S.poly([[-0.066, -0.11], [-0.05, -0.148], [-0.024, -0.118]], '#0c1426');
    S.poly([[0.262, -0.056], [0.308, -0.034], [0.3, -0.002], [0.266, -0.006]], '#080a12'); S.px(0.28, -0.04, '#8c9fb6');
    S.ln([[0.295, 0.004], [0.27, 0.028], [0.16, 0.036], [0.06, 0.046]], '#080a12');
    fang(0.236, 0.028, 0.017, 0.05 + roar * 0.055); for (let i = 0; i < 4; i++) fang(0.09 + i * 0.034, 0.036, 0.013, 0.024, i & 1 ? '#c2d2e2' : '#f0f8ff');
    if (big && roar > 0.4) for (let i = 0; i < 3; i++) S.shade([[0.15 + i * 0.03, -0.068 + i * 0.006], [0.165 + i * 0.03, -0.03]], -0.3);
    S.poly([[0.045, -0.092], [0.16, -0.05], [0.14, -0.024], [0.06, -0.05]], '#06070e'); S.poly([[0.082, -0.064], [0.142, -0.042], [0.122, -0.028], [0.088, -0.042]], '#ff2a3a'); if (big) S.poly([[0.1, -0.054], [0.13, -0.042], [0.11, -0.038]], '#ffd0c0');   // a red slit under a heavy brow
    S.ln([[0.03, -0.104], [0.165, -0.056]], '#06070e', big ? 2 : 1);
  }
  // claws side by side from (x, y0) to (x, y1), l long, curling down by d: one pixel of light, one of shadow, as many as fit
  function hooks(x, y0, y1, l, d) {
    const k = S.k(), n = max(2, min(5, round((y1 - y0) * k / 2.1))), w = max(1, round(k * 0.014));
    for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (n > 1 ? i / (n - 1) : 0.5), e = l * (1 - abs(i - (n - 1) / 2) * 0.1), p = [[x, y], [x + e * 0.55, y + d * 0.18], [x + e, y + d]]; S.ln(p.map(v => [v[0], v[1] + 1 / k]), '#070b16', w); S.ln(p, '#dfeaf4', w); S.ln([p[0], p[1]], '#ffffff', w); }
  }
  B.hooks = hooks;
  function bearArm(k, long, a, b, far, w) {   // from the shoulder at (0, 0), hanging down at rest
    const L = 0.2 * long, e = [sin(-a) * L, cos(a) * L], p = [e[0] + sin(-a - b) * L, e[1] + cos(a + b) * L], d = far ? -0.3 : 0;
    S.group(F.frostfur, { sm: k * 0.04, tuft: k * 0.05, dark: d, sd: far ? 31 : 33, z: far ? -16 : 6 }, () => { S.ell(0, 0, w * 0.95, w * 1.35, -a, { dir: PI / 2 + a }); S.cap(0, 0, w * 0.8, e[0], e[1], w * 0.62); S.cap(e[0], e[1], w * 0.62, p[0], p[1], w * 0.52); });
    S.save(); S.translate(p[0], p[1]); S.rotate(-(a + b));
    S.group(F.frostfur, { sm: k * 0.02, tuft: k * 0.02, dark: d - 0.04, sd: 35, z: far ? -15 : 7 }, () => { S.ell(0.03, 0.012, 0.082, 0.056, 0, { dir: 0 }); });
    hooks(0.075, -0.05, 0.062, 0.135, 0.05);   // claws like hooks
    S.restore(); return p;
  }
  function bearBody(k, o) {
    const r = c1(o.r || 0), run = o.run !== undefined && o.run !== null, ph = (o.run || 0) * PI * 2, bob = run && r < 0.2 ? -abs(sin(ph)) * 0.03 : 0, H = [-0.28, -0.42];
    S.translate(0, bob);
    const hind = far => {
      const a = run ? 0.45 * sin(ph + (far ? PI : 0)) : r * 0.35, w = far ? 0.115 : 0.14, hx = H[0] + (far ? 0.05 : 0), hy = H[1], kx = hx + sin(a) * 0.18 + 0.05, ky = hy + cos(a) * 0.18, fx = kx - 0.05, fy = min(-bob, ky + 0.2);
      S.group(F.frostfur, { sm: k * 0.05, tuft: k * 0.05, dark: far ? -0.3 : 0, sd: far ? 41 : 43, z: far ? -16 : 4 }, () => { S.ell(hx, hy, w * 1.12, w * 1.35, 0.1, { dir: 2.0 }); S.cap(hx, hy, w, kx, ky, w * 0.72); S.cap(kx, ky, w * 0.7, fx, fy - 0.045, w * 0.5); S.ell(fx + 0.045, fy - 0.035, 0.085, 0.042, 0, { dir: 0 }); });
      hooks(fx + 0.085, fy - 0.058, fy - 0.012, 0.06, 0.016);
    };
    hind(true);
    S.save(); S.translate(H[0], H[1]); S.rotate(-r * 1.2); S.translate(-H[0], -H[1]);
    const fore = far => {
      const sh = far ? [0.24, -0.5] : [0.17, -0.5]; let a, b;
      if (r > 0.15) { a = -(o.raise || 0) * 0.75 - (o.reach || 0) * 0.5 + (far ? 0.2 : 0); b = -(o.raise || 0) * 0.6 + (o.reach || 0) * 0.15; } else if (run) { a = 0.55 * sin(ph + (far ? 0 : PI) + 0.6); b = -0.5 * max(0, cos(ph + (far ? 0 : PI))); } else { a = 0; b = 0; }
      S.save(); S.translate(sh[0], sh[1]); bearArm(k, 1 + 0.6 * (o.reach || 0), a, b, far, far ? 0.11 : 0.13); S.restore();
    };
    fore(true);
    S.group(F.frostfur, { sm: k * 0.07, tuft: k * 0.065, sd: 51, pat: (x, y, t, px, py) => { const j = (h2(px >> 1, py) - 0.5) * 0.07 + (vn(px / 6, py / 6) - 0.5) * 0.12; return y < -0.625 + j - max(0, x) * 0.35 + abs(x) * 0.05 ? [F.rime, -0.14] : 0; } }, () => {   // rump, back, the great hump, chest and neck; rime lies along the top
      S.ell(-0.3, -0.45, 0.185, 0.185, 0.1, { dir: 2.6 }); S.cap(-0.26, -0.47, 0.185, 0.06, -0.49, 0.2, { dir: PI }); S.ell(0.1, -0.61, 0.18, 0.155, -0.25, { dir: 2.8 }); S.cap(0.08, -0.47, 0.2, 0.26, -0.5, 0.175, { dir: 2.6 }); S.cap(0.24, -0.56, 0.15, 0.42, -0.56, 0.12, { dir: 2.9 });
    });
    S.group(F.frostfur, { sm: k * 0.04, tuft: k * 0.11, dark: -0.16, sd: 53, cast: false }, () => { S.cap(-0.28, -0.33, 0.06, 0.16, -0.33, 0.07, { dir: 1.8 }); S.ell(0.34, -0.42, 0.075, 0.1, 0.4, { dir: 1.9 }); });   // the shag under the belly and the throat
    S.shade([[0.03, -0.66], [-0.0, -0.5], [0.05, -0.36]], -0.16, 2); S.shade([[-0.13, -0.58], [-0.12, -0.44], [-0.17, -0.34]], -0.16, 2);
    S.group(F.iceShard, { sm: 0, z: 10, sd: 61 }, () => { for (let i = 0; i < 7; i++) { const u = i / 6, x = -0.14 + u * 0.38, y = -0.66 - sin(u * PI) * 0.1, l = 0.1 + sin(u * PI) * 0.12 - (i & 1) * 0.05; S.cap(x, y, 0.032 - (i & 1) * 0.008, x + cos(-2.05 + u * 0.55) * l, y + sin(-2.05 + u * 0.55) * l, 0.003); } });   // ice grown through the hump
    S.save(); S.translate(0.45, -0.56); S.rotate(r * 1.05 + (o.headTilt || 0)); S.scale(1.12); bearHead(k, o); S.restore();
    fore(false); S.restore(); hind(false); S.translate(0, -bob);
  }
  B.bear = (s, o) => {
    o = o || {}; const oo = { run: o.run === undefined ? undefined : q(o.run % 1, 8), r: q(o.r, 6), raise: q(o.raise, 4), reach: q(o.reach, 4), roar: q(o.roar, 3), headTilt: q(o.headTilt, 8) }, rot = q(o.rot || 0, 10);
    return S.get(['bear', round(s), oo.run, oo.r, oo.raise, oo.reach, oo.roar, oo.headTilt, rot].join(), s * 2.4 + 10, s * 2.2 + 10, s * 1.1 + 5, s * 1.9 + 5, () => { if (rot) S.rotate(rot); S.scale(s); bearBody(s, oo); }, o.mono ? { mono: o.mono } : undefined);
  };
  B.bearHead = (L, o) => {
    o = o || {}; const k = L / 0.3, oo = { roar: q(o.roar, 4) }, rot = q(o.rot || 0, 10);
    return S.get(['bearhead', round(L), oo.roar, rot].join(), k * 0.86 + 10, k * 0.74 + 10, k * 0.38 + 5, k * 0.38 + 5, () => { if (rot) S.rotate(rot); S.scale(k);
      S.group(F.frostfur, { sm: k * 0.04, tuft: k * 0.075, sd: 71, z: -6, pat: (x, y, t, px, py) => (y < -0.06 + (h2(px >> 1, py) - 0.5) * 0.06 ? [F.rime, -0.14] : 0) }, () => { S.cap(0.0, -0.01, 0.13, -0.14, 0.03, 0.13, { dir: 2.8 }); S.ell(-0.05, 0.1, 0.1, 0.09, 0.4, { dir: 2.2 }); });
      S.group(F.iceShard, { sm: 0, z: 4, sd: 61 }, () => { for (let i = 0; i < 4; i++) { const x = -0.03 - i * 0.05, l = 0.12 - (i & 1) * 0.035; S.cap(x, -0.11 + i * 0.012, 0.022, x + cos(-2.3) * l, -0.11 + sin(-2.3) * l, 0.003); } }); bearHead(k, oo); }, o.mono ? { mono: o.mono } : undefined);
  };
  B.bearPaw = (s, ang, o) => {   // a foreleg alone, sweeping: (0, 0) the shoulder
    o = o || {}; const a = q(ang, 8);
    return S.get(['bearpaw', round(s), a].join(), s * 1.7 + 10, s * 1.7 + 10, s * 0.85 + 5, s * 0.85 + 5, () => { S.rotate(a - PI / 2); S.scale(s * 1.3); bearArm(s * 1.3, 1, 0, -0.25, false, 0.13); }, o.mono ? { mono: o.mono } : undefined);
  };

  // ================= the shark =================
  Object.assign(F, {
    slateskin: { kind: 'skin', amp: 1, ramp: ['#060d16', '#14283a', '#264560', '#3f6684', '#6690ac', '#a2c4d8', '#e8f6fc'] },
    whitebelly: { kind: 'skin', amp: 0.5, ramp: ['#14283a', '#5a7888', '#94b0ba', '#c8dade', '#eef6f6', '#ffffff'] },
    fin: { kind: 'skin', amp: 0.7, ramp: ['#060d16', '#10202f', '#1d374d', '#31536e', '#517a96', '#86aec6'] }
  });
  function sharkBody(L, o) {   // unit = the body's length: nose at 0.5, the root of the tail at -0.4
    const jaw = c1(o.jaw || 0), sway = o.sway || 0, sm = L * 0.03, big = L > 50;
    S.save(); S.translate(-0.38, 0); S.rotate(sway);   // the tail: a crescent, the upper lobe the longer
    S.group(F.fin, { sm: 0, z: -6, sd: 3 }, () => { S.slab([[0.05, -0.034], [-0.04, -0.085], [-0.21, -0.3], [-0.165, -0.13], [-0.125, 0.0], [-0.14, 0.09], [-0.17, 0.19], [-0.05, 0.075], [0.05, 0.034]], 0.03, 0.035, { dir: PI }); });
    S.group(F.slateskin, { sm, z: -2, sd: 5 }, () => S.cap(0.06, 0, 0.046, -0.06, -0.01, 0.03)); S.restore();
    S.group(F.fin, { sm: 0, z: -7, sd: 7, dark: -0.12 }, () => { S.slab([[0.12, 0.05], [0.24, 0.07], [0.19, 0.22], [0.08, 0.27]], 0.02, 0.03); });   // the far pectoral
    S.group(F.fin, { sm: 0, z: -4, sd: 9 }, () => { S.slab([[0.14, -0.12], [0.07, -0.25], [-0.045, -0.385], [-0.03, -0.26], [-0.085, -0.12]], 0.035, 0.04, { dir: 1.2 }); S.slab([[-0.23, -0.07], [-0.29, -0.15], [-0.305, -0.06]], 0.012, 0.02); S.slab([[-0.22, 0.05], [-0.29, 0.13], [-0.3, 0.035]], 0.012, 0.02); S.slab([[-0.05, 0.08], [-0.155, 0.19], [-0.16, 0.07]], 0.015, 0.02); });   // dorsal, second dorsal, anal and pelvic fins
    // the open mouth: gums, throat, the lower jaw hinged under the eye
    S.save(); S.translate(0.21, 0.06); S.rotate(jaw * 0.85);
    S.group(F.whitebelly, { sm, z: -1, dark: -0.12, sd: 11 }, () => { S.cap(-0.04, 0.022, 0.05, 0.12, 0.012, 0.034); S.cap(0.12, 0.012, 0.034, 0.21, -0.008, 0.018); });
    if (jaw > 0.05) { S.poly([[0.0, -0.022], [0.222, -0.03], [0.216, -0.006], [0.02, 0.008]], '#8a1c30'); for (let r = 0; r < (big ? 2 : 1); r++) for (let i = 0; i < 7; i++) { const u = 0.035 + i * 0.027 + r * 0.013; fang(u, -0.012 - u * 0.045 + r * 0.01, 0.0125, -0.036 * min(1, jaw * 2.2) + r * 0.008, r ? '#c8dade' : '#ffffff'); } }
    S.restore();
    if (jaw > 0.05) S.poly([[0.19, 0.05], [0.445, 0.036], [0.21 + 0.21 * cos(jaw * 0.85), 0.05 + 0.2 * sin(jaw * 0.85)], [0.2, 0.09]], '#3a0612');
    if (jaw > 0.05) { S.save(); S.translate(0.21, 0.06); S.rotate(jaw * 0.85); S.poly([[0.0, -0.022], [0.222, -0.03], [0.216, -0.006], [0.02, 0.008]], '#a02840'); for (let i = 0; i < 7; i++) { const u = 0.035 + i * 0.027; fang(u, -0.014 - u * 0.045, 0.0125, -0.04 * min(1, jaw * 2.2)); } S.restore(); }
    S.group(F.slateskin, { sm: L * 0.05, sd: 13, pat: (x, y, t, px, py) => (y > 0.012 + sin(x * 22) * 0.008 + max(0, x - 0.3) * 0.12 + h2(px, py) * 0.012 ? [F.whitebelly, 0.06] : 0) }, () => {   // torpedo: thickest behind the head, countershaded
      S.cap(-0.42, 0, 0.034, -0.2, -0.012, 0.085); S.cap(-0.2, -0.012, 0.085, 0.06, -0.02, 0.132); S.cap(0.06, -0.02, 0.132, 0.28, -0.03, 0.102); S.cap(0.28, -0.03, 0.102, 0.47, -0.008, 0.034);
    });
    S.shade([[0.0, -0.05], [-0.38, -0.012]], 0.12); S.shade([[0.0, -0.035], [-0.38, 0.0]], -0.16);   // the lateral line
    { const n = L > 72 ? 5 : L > 44 ? 3 : 2, st = L > 72 ? 0.027 : L > 44 ? 0.042 : 0.075; for (let i = 0; i < n; i++) { const g = 0.15 - i * st; S.ln([[g + 0.012, -0.062], [g, -0.02], [g + 0.004, 0.03]], '#14283a', 1, { on: true }); if (big) S.shade([[g - 0.012, -0.05], [g - 0.018, 0.02]], 0.16); } }   // gills
    if (big) { S.shade([[0.02, -0.11], [-0.05, -0.07], [-0.09, -0.08]], 0.3); S.shade([[0.05, -0.1], [-0.03, -0.055]], -0.25); for (let i = 0; i < 6; i++) S.px(0.4 + (i % 3) * 0.022, -0.055 + (i > 2 ? 0.02 : 0), '#14283a'); }   // a scar, the pits on its snout
    if (jaw > 0.05) { S.poly([[0.2, 0.05], [0.44, 0.022], [0.446, 0.036], [0.22, 0.07]], '#a02840'); for (let i = 0; i < 8; i++) { const u = 0.225 + i * 0.027; fang(u, 0.064 - (u - 0.2) * 0.13, 0.0125, 0.045 * min(1, jaw * 2.2)); } } else S.ln([[0.44, 0.03], [0.33, 0.06], [0.22, 0.066], [0.19, 0.045]], '#0c1a28');
    S.poly([[0.352, -0.07], [0.394, -0.058], [0.39, -0.03], [0.352, -0.034]], '#04070c'); if (L > 26) S.px(0.374, -0.056, '#e8f6fc'); S.ln([[0.34, -0.08], [0.405, -0.062]], '#a2c4d8', 1, { on: true });   // a black eye under a pale lid
    S.group(F.fin, { sm: 0, z: 12, sd: 15 }, () => { S.slab([[0.2, 0.055], [0.12, 0.17], [-0.02, 0.32], [0.05, 0.18], [0.045, 0.07]], 0.035, 0.045, { dir: 2.2 }); });   // the near pectoral
  }
  B.shark = (L, o) => {
    o = o || {}; const jaw = q(o.jaw, 4), sway = q(sin((o.t || 0) * (o.beat || 0.45)) * 0.3, 10), rot = q(o.rot || 0, 8);
    return S.get(['shark', round(L), jaw, sway, rot].join(), L * 1.5 + 10, L * 1.5 + 10, L * 0.75 + 5, L * 0.75 + 5, () => { if (rot) S.rotate(rot); S.scale(L); sharkBody(L, { jaw, sway }); }, o.mono || o.sil ? { mono: o.mono || o.sil } : undefined);
  };
  B.sharkFin = s => S.get('sharkfin' + round(s), s * 1.5 + 8, s * 1.4 + 8, s * 0.75 + 4, s * 1.25 + 4, () => { S.group(F.fin, { sm: 0, sd: 9 }, () => S.slab([[0.46 * s, 0.1], [0.3 * s, -0.5 * s], [-0.3 * s, -1.12 * s], [-0.2 * s, -0.6 * s], [-0.42 * s, 0.1]], 0.16 * s, 0.2 * s, { dir: 1.2 })); S.shade([[-0.12 * s, -0.7 * s], [-0.16 * s, -0.4 * s], [-0.3 * s, -0.1 * s]], -0.25); S.poly([[-0.24 * s, -0.52 * s], [-0.18 * s, -0.5 * s], [-0.22 * s, -0.42 * s]], '#060d16'); });   // a nick in the trailing edge
})();
