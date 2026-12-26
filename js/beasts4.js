'use strict';
// Shattered Worlds — the beasts of stone, shell, horn and hive (2026-12-26), sculpted with js/sculpt.js: Hollis's winged
// bull, spiked tortoise, frogs and stone serpent, Brakk's stone dragon and carved boulders, Hart's red-gold dragon, Apis's
// hornets, Kestra's fire moths, Ume's flytrap, Kova's chimera. Draw-only; anchors and sizes as in the old drawings.
(function () {
  const SW = window.SW, S = SW.sculpt, B = SW.beasts; if (!S || !B || !B.lock) return;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), q = (v, n) => Math.round((v || 0) * n) / n, F = B.F, { vn, h2 } = S, mod = (v, n) => ((floor(v) % n) + n) % n;
  const mono = o => (o.mono ? { mono: o.mono } : undefined);

  Object.assign(F, {
    stone: { kind: 'stone', len: 7, amp: 0.9, ramp: ['#1c140e', '#3e3020', '#66553a', '#8f7c58', '#b8a47c', '#dccba4', '#f6ebcd'] },
    stoneS: { kind: 'stone', len: 4, amp: 0.6, ramp: ['#1c140e', '#3e3020', '#66553a', '#8f7c58', '#b8a47c', '#dccba4', '#f6ebcd'] },
    stoneD: { kind: 'stone', len: 5, amp: 0.7, ramp: ['#1c140e', '#2c2116', '#4a3a26', '#6a583c', '#8a7652', '#ac9870'] },
    greyrock: { kind: 'stone', len: 6, amp: 0.8, ramp: ['#16161a', '#34343a', '#56555a', '#7c7a7c', '#a4a19c', '#ccc8bc', '#eeeadc'] },
    hornstone: { kind: 'bone', ramp: ['#2a1c10', '#6e5a3c', '#a08a62', '#ccb88c', '#ecdcb4', '#fff8dc'] },
    moss: { kind: 'fur', len: 2, amp: 1.5, ramp: ['#141c0a', '#26340f', '#3a5218', '#567624', '#789a34', '#a2c04e'] },
    ivory: { kind: 'bone', amp: 0.6, ramp: ['#2a2014', '#8a7a5a', '#c4b48c', '#ece0bc', '#fffaea', '#ffffff'] },
    iron: { kind: 'plain', ramp: ['#08080c', '#16161c', '#2a2a34', '#454452', '#6c6a7c', '#a09eb0'] }
  });
  const len = (M, l) => (M['_' + l] = M['_' + l] || Object.assign({}, M, { len: l, p: undefined }));   // the same matter with a larger or smaller grain

  // ================= rocks: r the size, k a seed. o: { mat, spine, moss, rot, rune 0-2, crack } =================
  B.rock = (r, k, o) => {
    o = o || {}; const M = o.mat || F.stone, rot = mod((o.rot || 0) / (PI * 2) * 12 + 0.5, 12), kk = mod(k, 7), w = r * (o.spine ? 4.4 : 3) + 8;
    return S.get(['rock', round(r * 2), kk, F_name(M), o.spine ? 1 : 0, o.moss ? 1 : 0, rot, o.rune || 0, o.crack ? 1 : 0].join(), w, w, w / 2, w / 2, () => {
      S.rotate(rot / 12 * PI * 2); const m2 = len(M, r > 13 ? 7 : r > 7 ? 5 : 3);
      if (o.spine) S.group(len(M, 4), { sm: 0, dark: -0.1, z: -r, sd: kk + 3 }, () => { S.cap(-0.1 * r, -0.4 * r, 0.42 * r, -0.95 * r, -(1.6 + 0.5 * h2(kk, 9)) * r, 0.05 * r); });
      S.group(m2, { sm: r * 0.16, sd: kk * 7, pat: o.moss ? (x, y, t, px, py) => (y < -r * 0.22 + (vn(px / 3, py / 3) - 0.5) * r * 0.5 ? F.moss : 0) : null }, () => { S.ell(0, 0, r * 1.02, r * 0.84, 0.1); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + h2(kk, i) * 1.1; S.ell(cos(a) * r * 0.5, sin(a) * r * 0.4, r * (0.42 + 0.16 * h2(i, kk)), r * (0.36 + 0.14 * h2(i + 3, kk)), h2(kk, i + 7) * 3); } });
      if (o.crack) { S.ln([[-0.55 * r, -0.12 * r], [-0.2 * r, 0.12 * r], [0.12 * r, -0.05 * r], [0.5 * r, 0.16 * r]], '#ff9a3c', 1, { on: true }); if (r > 8) S.ln([[0.12 * r, -0.05 * r], [0.2 * r, -0.4 * r]], '#c85a14', 1, { on: true }); }
      if (o.rune) { const c = o.rune > 1 ? '#ffe08a' : '#ff9a3c', d = '#4a2408', L = [[[0, -0.56], [0, 0.52]], [[-0.36, -0.22], [0, 0.06], [0.36, -0.22]]]; for (const l of L) S.ln(l.map(p => [p[0] * r + 1, p[1] * r + 1]), d, r > 9 ? 2 : 1, { on: true }); for (const l of L) S.ln(l.map(p => [p[0] * r, p[1] * r]), c, r > 9 ? 2 : 1, { on: true }); }
    }, mono(o));
  };
  const names = new Map(), F_name = M => { let v = names.get(M); if (v === undefined) { v = names.size; names.set(M, v); } return v; };

  // ================= the winged bull: hump, beard, forelock, cloven hooves; the wings of an eagle =================
  Object.assign(F, {
    bull: { kind: 'fur', len: 3, amp: 0.8, ramp: ['#140806', '#2c160e', '#4c2c1a', '#704628', '#986640', '#c4925e', '#ecc48c'] },
    mane: { kind: 'fur', len: 5, amp: 1.2, ramp: ['#0c0604', '#1a0e0a', '#301a10', '#4a2c1a', '#6a4428', '#94683e'] },
    creamQ: { kind: 'plain', ramp: ['#2c2012', '#7a6844', '#b8a578', '#e2d4a8', '#f8f0d0', '#ffffff'] },
    goldTip: { kind: 'plain', ramp: ['#2c2012', '#6e4a10', '#a8781c', '#d9a441', '#f4cc6c', '#fff0b4'] },
    creamD: { kind: 'fur', len: 3, ramp: ['#2c2012', '#8a7850', '#c4b184', '#ecdfb4', '#fdf6dc', '#ffffff'] }
  });
  const BULLW = { quill: F.creamQ, tip: F.goldTip, cover: F.creamQ, down: F.creamD };
  B.bull = (s, o) => {
    o = o || {}; const i = mod((o.t || 0) * 0.55 / (PI * 2) * 8, 8), w = s * 2.7 + 12, h = s * 2.25 + 12;
    return S.get(['bull', round(s), i].join(), w, h, s * 1.4 + 6, s * 2.05 + 6, () => {
      S.scale(s); const ph = i / 8 * PI * 2, sm = s * 0.045, fl = 0.42 + 0.5 * sin(ph + 0.6), lift = -abs(sin(ph)) * 0.035;
      B.wing(0.12, -0.84 + lift, 0.92, fl, 0.12, true, BULLW, -26);
      const leg = (hx, hy, a, far, back) => {
        const up = max(0, -sin(a)), fx = hx + 0.04 + cos(a) * 0.26, fy = -up * 0.2 - 0.02, ax = fx - 0.03 - up * 0.05, ay = fy - 0.09, e = B.joint(hx, hy + lift, ax, ay, back ? 0.24 : 0.22, back ? 0.22 : 0.2, back ? -1 : 1), d = far ? -0.28 : 0, z = far ? -14 : -2;
        S.group(F.bull, { sm, tuft: s * 0.02, dark: d, z, sd: back ? 3 : 4 }, () => { S.cap(hx, hy + lift, back ? 0.115 : 0.095, e[0], e[1], 0.056); S.cap(e[0], e[1], 0.05, ax, ay, 0.032); });
        S.group(F.mane, { sm: 1, tuft: s * 0.03, dark: d, z: z + 0.5, sd: 9 }, () => S.ell(ax + 0.005, ay + 0.015, 0.042, 0.036, 0, { dir: 1.6 }));
        S.group(F.iron, { sm: 0.5, dark: d, z: z + 1 }, () => S.cap(ax + 0.012, ay + 0.045, 0.036, fx + 0.012, fy - 0.018, 0.042)); S.ln([[fx + 0.01, fy - 0.045], [fx + 0.03, fy]], '#08080c');
      };
      leg(-0.3, -0.52, ph + 2.9, true, true); leg(0.28, -0.52, ph + 0.7, true, false);
      const T = [[-0.47, -0.72 + lift]]; for (let j = 1; j <= 7; j++) { const a = PI - 0.3 + j * 0.16 + sin(ph + j * 0.7) * 0.22; T.push([T[j - 1][0] + cos(a) * 0.062, T[j - 1][1] + sin(a - 0.5) * -0.052 - 0.004]); }
      S.group(F.bull, { sm: 1, z: -6, dark: -0.1 }, () => { for (let j = 1; j < T.length; j++) S.cap(T[j - 1][0], T[j - 1][1], 0.024, T[j][0], T[j][1], 0.02); });
      S.group(F.mane, { sm: 1, tuft: s * 0.08, z: -5 }, () => S.ell(T[7][0] - 0.03, T[7][1], 0.06, 0.035, 0, { dir: PI }));
      leg(-0.34, -0.54, ph + 2.2, false, true); leg(0.22, -0.52, ph, false, false);
      S.group(F.bull, { sm: s * 0.06, tuft: s * 0.02, sd: 21, z: 0 }, () => { S.ell(-0.33, -0.63 + lift, 0.165, 0.18, 0.1, { dir: 2.8 }); S.cap(-0.3, -0.65 + lift, 0.155, 0.04, -0.67 + lift, 0.17, { dir: PI }); S.ell(0.2, -0.67 + lift, 0.21, 0.245, 0.12, { dir: 2.4 }); S.cap(-0.34, -0.56 + lift, 0.12, -0.33, -0.42, 0.075); S.cap(0.22, -0.54 + lift, 0.11, 0.22, -0.4, 0.06, { up: s * 0.015 }); });
      S.shade([[0.04, -0.8 + lift], [0.02, -0.62 + lift], [0.08, -0.48 + lift]], -0.2, 2); S.shade([[-0.18, -0.74 + lift], [-0.17, -0.6 + lift], [-0.23, -0.48 + lift]], -0.18, 2);
      S.group(F.mane, { sm: s * 0.05, tuft: s * 0.085, sd: 31, z: 6 }, () => { S.ell(0.16, -0.9 + lift, 0.17, 0.09, -0.12, { dir: 2.9 }); S.ell(0.33, -0.74 + lift, 0.17, 0.2, 0.3, { dir: 2.1 }); S.ell(0.4, -0.54 + lift, 0.1, 0.13, 0.2, { dir: 1.8 }); });   // the hump, the ruff, the beard
      S.save(); S.translate(0.5, -0.66 + lift); S.rotate(0.06 * sin(ph));
      S.group(F.ivory, { sm: 1, dark: -0.25, z: 4 }, () => { S.cap(0.06, -0.1, 0.036, 0.16, -0.18, 0.032); S.cap(0.16, -0.18, 0.032, 0.29, -0.2, 0.022); S.cap(0.29, -0.2, 0.022, 0.37, -0.3, 0.004); });   // far horn
      S.group(F.bull, { sm: s * 0.04, sd: 41, z: 10 }, () => { S.ell(0.05, 0.01, 0.13, 0.12, 0.5, { dir: 2.6 }); S.cap(0.07, 0.03, 0.105, 0.23, 0.23, 0.066, { dir: 2.4 }); });
      S.group(F.bull, { sm: 1, dark: -0.1, z: 12 }, () => { S.cap(-0.05, -0.02, 0.034, -0.17, 0.04, 0.014); });   // ear
      S.group(F.iron, { sm: 1, z: 13 }, () => { S.ell(0.255, 0.255, 0.062, 0.052, 0.4); }); S.px(0.285, 0.238, '#d8a090'); S.ln([[0.2, 0.3], [0.27, 0.306]], '#08080c');
      S.group(F.mane, { sm: 1, tuft: s * 0.05, sd: 51, z: 16 }, () => { S.ell(0.05, -0.09, 0.09, 0.06, 0.5, { dir: 0.9 }); });   // forelock
      S.poly([[0.07, -0.01], [0.17, 0.05], [0.14, 0.085], [0.07, 0.045]], '#0c0604'); S.poly([[0.09, 0.02], [0.15, 0.055], [0.12, 0.068]], '#ff7a2a'); if (s > 34) S.px(0.115, 0.04, '#fff0a0');
      S.group(F.ivory, { sm: 1, z: 20 }, () => { S.cap(0.0, -0.08, 0.044, 0.1, -0.17, 0.04); S.cap(0.1, -0.17, 0.04, 0.24, -0.16, 0.028); S.cap(0.24, -0.16, 0.028, 0.35, -0.25, 0.004); });   // near horn, forward and up
      S.ln([[0.268, 0.3], [0.29, 0.345], [0.255, 0.36], [0.232, 0.33]], '#ffd24a', 1);   // nose ring
      S.restore();
      B.wing(0.06, -0.84 + lift, 0.92, fl, 0.12, false, BULLW, 26);
    }, mono(o));
  };

  // ================= the spiked tortoise: a dome of ringed plates, a hooked beak, legs like pillars =================
  Object.assign(F, {
    shellB: { kind: 'plain', ramp: ['#160c06', '#38200f', '#5c3819', '#845426', '#b07a3a', '#dba75e', '#f8dca0'] },
    shellR: { kind: 'plain', ramp: ['#160c06', '#2c180c', '#4a2c14', '#6e4822', '#966a36', '#c4945a'] },
    shellS: { kind: 'plain', ramp: ['#160c06', '#1c0f08', '#2a170b', '#3c2210', '#543218'] },
    turt: { kind: 'scale', len: 4, amp: 1, ramp: ['#14100a', '#332a18', '#564a2a', '#7c6c40', '#a4945c', '#ccbd84', '#eee2b0'] },
    turtB: { kind: 'scale', len: 8, amp: 0.9, ramp: ['#14100a', '#332a18', '#564a2a', '#7c6c40', '#a4945c', '#ccbd84', '#eee2b0'] },
    beakD: { kind: 'bone', ramp: ['#100c08', '#2c241a', '#4e4230', '#7a6a4c', '#a89670', '#d6c89c'] }
  });
  const plate = (fu, fv) => { const d = max(abs(fu), abs(fv)); if (d > 0.9) return [F.shellS, 0.12]; const r = d * 3.4 % 1; return (r < 0.28 ? -0.14 : 0.03) + (0.5 - d) * 0.34 - fv * 0.05; };
  const domePat = (x, y) => {
    const X = x / 0.5, Y = (y + 0.12) / 0.45, rr = Math.hypot(X, Y), a = Math.atan2(-Y, -X) / PI;
    if (y > -0.185) { const f = (x + 0.55) * 11, u = f - floor(f); return u < 0.13 ? [F.shellS, 0.1] : [F.shellR, 0.1 - (u - 0.5) * 0.25]; }
    const row = rr > 0.72 ? [6, 0.72, 1.02, 0] : rr > 0.3 ? [5, 0.3, 0.72, 0.5] : [2, 0, 0.3, 0], f = c1(a) * row[0] + row[3], u = (f - floor(f)) * 2 - 1, v = ((rr - row[1]) / (row[2] - row[1])) * 2 - 1, tone = plate(u, v);
    return typeof tone === 'number' ? tone + (h2(floor(f), row[0]) - 0.5) * 0.12 : tone;
  };
  const domeAt = (a, k) => [-cos(a) * 0.5 * k, -0.12 - sin(a) * 0.45 * k];
  B.tortoise = (s, o) => {
    o = o || {}; const jaw = q(c1(o.jaw || 0), 4), lift = q(o.lift || 0, 16), st = q(max(0, o.step || 0), 4), mt = o.mountain ? 1 : 0, w = s * 1.85 + 12, h = s * (mt ? 1.42 : 0.98) + 12;
    return S.get(['tortoise', round(s), jaw, lift, st, mt].join(), w, h, s * 0.86 + 6, s * (mt ? 1.32 : 0.88) + 6, () => {
      S.scale(s); const sm = s * 0.03, hide = s > 130 ? F.turtB : F.turt;
      const leg = (x, d, z, up, front) => {
        S.group(hide, { sm, dark: d, z, sd: 5 + z }, () => { S.cap(x, -0.24, 0.1, x + (front ? 0.02 : -0.02), -0.12, 0.092); S.cap(x + (front ? 0.02 : -0.02), -0.12 - up * 0.5, 0.09, x + (front ? 0.03 : -0.03), -0.045 - up, 0.088); });
        for (let i = 0; i < 3; i++) S.poly([[x - 0.01 + i * 0.042, -0.05 - up], [x + 0.03 + i * 0.04, -0.045 - up], [x + 0.036 + i * 0.044, 0.0 - up]], d ? '#8a7c58' : i & 1 ? '#d8ca9c' : '#fff8dc');
      };
      leg(-0.24, -0.3, -20, 0, false); leg(0.3, -0.3, -20, 0, true);
      S.group(hide, { sm: 1, z: -12, dark: -0.1 }, () => S.cap(-0.44, -0.16, 0.055, -0.66, -0.06, 0.008));
      // the neck stretches out of the shell; the head: heavy brow, hooked beak
      S.save(); S.translate(0.46, -0.2); S.rotate(-lift);
      S.group(hide, { sm, z: -10, dark: -0.12, sd: 3 }, () => { S.cap(-0.06, 0.01, 0.1, 0.12, -0.05, 0.078); }); for (let i = 0; i < 3; i++) S.shade([[0.0 + i * 0.04, -0.09 - i * 0.008], [0.02 + i * 0.04, 0.05 - i * 0.012]], -0.22, s > 130 ? 3 : 1);
      S.save(); S.translate(0.16, -0.025); S.rotate(jaw * 0.6);
      S.group(hide, { sm, dark: -0.18, z: -6, sd: 7 }, () => { S.cap(-0.02, 0.02, 0.045, 0.1, 0.022, 0.032); }); S.group(F.beakD, { sm: 1, dark: -0.1, z: -4 }, () => { S.cap(0.08, 0.012, 0.03, 0.175, -0.002, 0.012); });
      S.poly([[0, -0.02], [0.18, -0.016], [0.13, 0.006], [0.02, 0.012]], '#6a1a14'); if (jaw) S.poly([[0.02, -0.016], [0.12, -0.016], [0.09, 0.002]], '#c4545e'); S.restore();
      if (jaw) { const c = cos(jaw * 0.6), n = sin(jaw * 0.6); S.poly([[0.15, -0.045], [0.34, -0.055], [0.16 + 0.16 * c, -0.025 + 0.16 * n], [0.16, 0.0]], '#2a0604'); S.poly([[0.17, -0.036], [0.29, -0.04], [0.17 + 0.1 * c, -0.02 + 0.11 * n]], '#d8480f'); S.poly([[0.18, -0.032], [0.25, -0.034], [0.18 + 0.05 * c, -0.022 + 0.07 * n]], '#ffd24a'); }
      S.group(hide, { sm: s * 0.025, z: -2, sd: 9 }, () => { S.ell(0.17, -0.09, 0.09, 0.068, -0.05); S.cap(0.2, -0.085, 0.062, 0.29, -0.07, 0.045); });
      S.group(F.beakD, { sm: 1, z: 2 }, () => { S.cap(0.26, -0.07, 0.044, 0.35, -0.062, 0.03); S.cap(0.35, -0.062, 0.03, 0.375, -0.012, 0.008); });
      S.group(hide, { sm: 1, dark: -0.2, z: 5, sd: 11 }, () => S.cap(0.14, -0.132, 0.022, 0.25, -0.108, 0.018));   // the brow
      S.poly([[0.17, -0.112], [0.245, -0.094], [0.232, -0.07], [0.18, -0.08]], '#100800'); S.poly([[0.185, -0.103], [0.236, -0.09], [0.225, -0.076], [0.19, -0.083]], '#ffb020'); S.poly([[0.21, -0.1], [0.219, -0.098], [0.213, -0.075], [0.206, -0.077]], '#100800'); if (s > 60) S.px(0.196, -0.096, '#ffffff'); S.px(0.325, -0.078, '#100800');
      S.restore();
      // the spikes along the ridge, then the dome
      for (let i = 0; i < 9; i++) { const a = 0.2 + i * (PI - 0.4) / 8, p = domeAt(a, 0.93), n = domeAt(a, i % 2 ? 1.27 : 1.4); S.group(F.spike, { sm: 0, z: -8, sd: i }, () => S.cap(p[0], p[1], 0.052, n[0], n[1], 0.004)); }
      leg(-0.33, 0, s * 0.1, 0, false); leg(0.27, 0, s * 0.1, st * 0.12, true);
      S.group(F.shellB, { sm: 0, z: s * 0.2, pat: domePat, clip: (x, y) => y < -0.1 }, () => S.ell(0, -0.12, 0.5, 0.45, 0, { h: 0.8 }));
      S.group(F.shellR, { sm: s * 0.012, z: s * 0.56, sd: 13 }, () => { for (let i = 0; i < 12; i++) { const x = -0.53 + i * 0.0964; S.ell(x, -0.128 - abs(i - 5.5) * 0.003, 0.06, 0.036, 0); } });   // the flared rim
      for (let i = 0; i < 4; i++) { const a = 0.62 + i * (PI - 1.24) / 3, p = domeAt(a, 0.56), n = domeAt(a, 0.84); S.group(F.spike, { sm: 0, z: s * 0.62, sd: 20 + i }, () => S.cap(p[0], p[1], 0.03, n[0] + 0.004, n[1] - 0.05, 0.003)); }
      if (mt) {   // the mountain it carries: two crags, snow, pines, a shrine
        const R = len(F.greyrock, 11);
        S.group(R, { sm: 0, z: s * 0.4, sd: 3, dark: -0.1 }, () => S.slab([[-0.02, -0.5], [0.08, -0.78], [0.13, -0.98], [0.2, -0.86], [0.28, -0.72], [0.38, -0.5]], 0.1, 0.12, { dir: 1 }));
        S.group(R, { sm: 0, z: s * 0.5, sd: 7 }, () => S.slab([[-0.4, -0.46], [-0.32, -0.74], [-0.24, -0.9], [-0.18, -1.12], [-0.1, -0.94], [-0.04, -0.78], [0.08, -0.5]], 0.11, 0.14, { dir: 1 }));
        S.group(F.snow, { sm: 0, z: s * 0.66 }, () => { S.slab([[-0.24, -0.92], [-0.18, -1.12], [-0.1, -0.94], [-0.13, -0.88], [-0.17, -0.95], [-0.2, -0.85]], 0.03, 0.03); S.slab([[0.09, -0.86], [0.13, -0.98], [0.2, -0.86], [0.16, -0.82], [0.14, -0.88]], 0.03, 0.03); });
        S.group(F.moss, { sm: s * 0.03, tuft: s * 0.015, z: s * 0.7 }, () => { for (let i = 0; i < 11; i++) { const p = domeAt(0.5 + i / 10 * (PI - 1), 0.99); S.ell(p[0], p[1], 0.085, 0.05 + h2(i, 2) * 0.02, (p[0]) * 0.9); } });
        for (let i = 0; i < 8; i++) { const p = domeAt(0.62 + i / 7 * (PI - 1.24), 1.0), x = p[0], y = p[1] - 0.005, hh = 0.13 + h2(i, 4) * 0.06; S.group(F.pine, { sm: 0, z: s * 0.8 + (i & 1), dark: (i & 1) * -0.12, sd: i }, () => { for (let j = 0; j < 3; j++) S.slab([[x - 0.045 + j * 0.01, y - j * hh * 0.26], [x, y - hh * 0.5 - j * hh * 0.25], [x + 0.045 - j * 0.01, y - j * hh * 0.26]], 0.02, 0.03); }); }
        S.poly([[0.02, -0.68], [0.12, -0.68], [0.12, -0.6], [0.02, -0.6]], '#b8402c'); S.poly([[0.055, -0.66], [0.085, -0.66], [0.085, -0.6], [0.055, -0.6]], '#ffd24a'); S.poly([[-0.02, -0.675], [0.07, -0.745], [0.16, -0.675]], '#3a2a20'); S.ln([[-0.03, -0.67], [0.17, -0.67]], '#160c06', 1);
      }
    }, mono(o));
  };
  F.pine = { kind: 'fur', len: 2, amp: 1.1, ramp: ['#08120a', '#12260f', '#1e3e1a', '#325c26', '#4e8036', '#7aa850'] };

  // ================= the frog, and the golden three-legged toad =================
  Object.assign(F, {
    frog: { kind: 'skin', amp: 1.1, ramp: ['#0a1a08', '#1c4016', '#2f6a22', '#4f9a34', '#80c84e', '#c0f088', '#f4ffd8'] },
    frogP: { kind: 'plain', ramp: ['#0a1a08', '#8a9a5a', '#b8c880', '#e0eca8', '#f8ffd8', '#ffffff'] },
    frogS: { kind: 'skin', ramp: ['#0a1a08', '#12300e', '#1c4a16', '#2c6420', '#448434', '#80b85e'] },
    toad: { kind: 'metal', len: 3, amp: 0.8, ramp: ['#2a1404', '#6a3e08', '#a86c10', '#dc9c1e', '#ffc93e', '#ffe98a', '#ffffff'] },
    toadP: { kind: 'plain', ramp: ['#2a1404', '#a8782a', '#dcb458', '#ffe08c', '#fff4c4', '#ffffff'] },
    toadS: { kind: 'metal', len: 3, ramp: ['#2a1404', '#4a2a06', '#784a0a', '#a87014', '#d89c24', '#ffd860'] }
  });
  B.frog = (s, o) => {
    o = o || {}; const k = q(c1(o.leap || 0), 3), sac = q(c1(o.sac || 0), 3), g = o.gold ? 1 : 0, rot = q(o.rot || 0, 6), w = s * 2.7 + 8, h = s * 2.2 + 8;
    return S.get(['frog', round(s), k, sac, g, o.coin ? 1 : 0, rot].join(), w, h, w / 2, h * 0.62, () => {
      if (rot) S.rotate(rot); S.scale(s); const A = g ? F.toad : F.frog, D = g ? F.toadS : F.frogS, P = g ? F.toadP : F.frogP, sm = s * 0.05;
      const hind = (d, z, dx) => S.group(d ? D : A, { sm, dark: d, z, pat: (x, y) => { const f = x * 7 + y * 3; return f - floor(f) < 0.28 ? [D, 0] : 0; } }, () => {
        if (k < 0.35) { S.ell(-0.24 + dx, -0.2, 0.25, 0.14, -0.55); S.cap(-0.4 + dx, -0.08, 0.055, -0.12 + dx, -0.05, 0.045); S.cap(-0.12 + dx, -0.045, 0.045, 0.1 + dx, -0.02, 0.022); }
        else { S.cap(-0.2 + dx, -0.3, 0.13, -0.5 + dx, -0.16, 0.08); S.cap(-0.5 + dx, -0.16, 0.07, -0.82 + dx, 0.0, 0.045); S.cap(-0.82 + dx, 0.0, 0.045, -1.04 + dx, 0.14, 0.03); S.cap(-0.86 + dx, 0.02, 0.04, -1.08 + dx, 0.05, 0.02); }
      });
      hind(-0.22, -5, 0.08); if (g) S.group(D, { sm: 1, z: -4 }, () => S.cap(-0.05, -0.2, 0.06, 0.0, -0.02, 0.035));
      S.group(A, { sm: s * 0.09, pat: (x, y, t, px, py) => { if (y > -0.3 - x * 0.22 + 0.03) return [P, -0.05]; for (const m of [[-0.26, -0.46, 0.07], [-0.06, -0.54, 0.06], [-0.12, -0.38, 0.05], [0.12, -0.5, 0.04]]) if (Math.hypot(x - m[0], (y - m[1]) * 1.3) < m[2]) return [D, 0.12]; return 0; } }, () => { S.ell(-0.08, -0.36, 0.38, 0.22, -0.32); S.ell(0.24, -0.42, 0.27, 0.17, -0.08); });
      if (sac) S.group(P, { sm: 1, z: 6 }, () => S.ell(0.32, -0.25, 0.1 + sac * 0.13, 0.07 + sac * 0.12, 0));
      S.ln([[0.52, -0.42], [0.38, -0.37], [0.16, -0.38]], g ? '#4a2a06' : '#0a1a08', 1);
      hind(0, 5, 0);
      S.group(A, { sm: 1, z: 7 }, () => { S.cap(0.2, -0.26, 0.065, 0.32 + k * 0.12, -0.04 - k * 0.12, 0.04); S.cap(0.32 + k * 0.12, -0.04 - k * 0.12, 0.036, 0.46 + k * 0.12, -0.02 - k * 0.1, 0.022); });
      S.group(A, { sm: 1, z: 9 }, () => S.ell(0.24, -0.61, 0.13, 0.115, 0)); S.poly([[0.16, -0.66], [0.27, -0.71], [0.36, -0.62], [0.26, -0.55], [0.17, -0.57]], g ? '#ff5a1a' : '#ffd83c'); S.ln([[0.2, -0.62], [0.34, -0.61]], '#0a0804', 1); S.px(0.22, -0.67, '#ffffff');
      if (o.coin) { S.group(F.toad, { sm: 0, z: 14 }, () => S.ell(0.54, -0.39, 0.1, 0.1, 0)); S.px(0.54, -0.39, '#6a3e08'); }
    }, mono(o));
  };

  // ================= bodies that follow a path: a stone serpent, dragons =================
  Object.assign(F, {
    serp: { kind: 'scale', len: 4, amp: 1, ramp: ['#0e140a', '#28341a', '#445430', '#66784a', '#8c9e68', '#b8c890', '#e4eec4'] },
    serpB: { kind: 'plain', ramp: ['#0e140a', '#6a6444', '#9a9266', '#c8c090', '#ece6bc', '#fffbe4'] },
    red: { kind: 'scale', len: 4, amp: 1, ramp: ['#160406', '#4a0c10', '#841a16', '#c0301c', '#ec5a2a', '#ff9a4a', '#ffd89a'] },
    redD: { kind: 'scale', len: 4, amp: 0.8, ramp: ['#160406', '#2e080c', '#560f12', '#841a16', '#b0301e', '#d8582c'] },
    goldB: { kind: 'plain', ramp: ['#2a1404', '#8a5410', '#c4861c', '#f2b838', '#ffde78', '#fff6cc'] },
    goldH: { kind: 'bone', amp: 0.5, ramp: ['#2a1404', '#8a5a14', '#c89028', '#f4c44c', '#ffe898', '#ffffff'] }
  });
  // pts: points in pixels round the hanging point; r0 -> r1; C { hide, belly, fin }; up: +1 the back is on the left of the path, -1 on the right
  B.tube = (key, pts, r0, r1, C, o) => {
    o = o || {}; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); } const m = max(r0, r1) * 2.6 + 4, up = o.up || 1, n = pts.length;
    return S.get('tube' + key, x1 - x0 + m * 2, y1 - y0 + m * 2, m - x0, m - y0, () => {
      const nrm = i => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l * up, -dx / l * up, dx / l, dy / l]; };
      if (C.fin) for (let i = 1; i < n - 1; i += o.every || 1) { const u = i / (n - 1), r = r0 + (r1 - r0) * u, N = nrm(i), p = pts[i]; S.group(C.fin, { sm: 0, z: -3, sd: i }, () => S.cap(p[0] + N[0] * r * 0.5, p[1] + N[1] * r * 0.5, r * 0.42, p[0] + N[0] * r * 1.9 - N[2] * r * 0.9, p[1] + N[1] * r * 1.9 - N[3] * r * 0.9, 0.5)); }
      S.group(C.hide, { sm: 1.5, sd: 5, pat: (x, y) => { let b = 1e9, bi = 0; for (let i = 0; i < n; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2; if (d < b) { b = d; bi = i; } } const N = nrm(bi), v = (x - pts[bi][0]) * N[0] + (y - pts[bi][1]) * N[1], r = r0 + (r1 - r0) * bi / (n - 1), al = (x - pts[bi][0]) * N[2] + (y - pts[bi][1]) * N[3] + bi * 5; if (v < -r * 0.34) return [C.belly, (((al / 2.6) % 1) + 1) % 1 < 0.3 ? -0.3 : 0]; return 0; } }, () => { for (let i = 1; i < n; i++) { const u = i / (n - 1), v = (i - 1) / (n - 1); S.cap(pts[i - 1][0], pts[i - 1][1], r0 + (r1 - r0) * v, pts[i][0], pts[i][1], r0 + (r1 - r0) * u); } });
    }, mono(o));
  };
  // one slice of a long body, for paths that never repeat: r its radius, a its direction; o.fin, o.far
  B.slice = (r, a, C, o) => {
    o = o || {}; const n = 16, i = mod(a / (PI * 2) * n + 0.5, n), w = r * 5 + 8;
    return S.get(['slice', C.n, round(r * 2), i, o.fin ? 1 : 0, o.far ? 1 : 0].join(), w, w, w / 2, w / 2, () => {
      const A = i / n * PI * 2, flip = cos(A) < -0.01; S.rotate(A); if (flip) S.scale(1, -1);
      if (o.fin) S.group(C.fin, { sm: 0, z: -4, dark: o.far ? -0.2 : 0 }, () => S.cap(0.1 * r, -0.5 * r, 0.45 * r, -0.95 * r, -1.95 * r, 0.5));
      S.group(C.hide, { sm: 0, dark: o.far ? -0.24 : 0, sd: 3, pat: (x, y) => (y > r * 0.36 ? [C.belly, (o.far ? -0.24 : 0) + ((x / 2.6 % 1 + 1) % 1 < 0.3 ? -0.28 : 0)] : 0) }, () => S.cap(-0.75 * r, 0, r, 0.75 * r, 0, r, { dir: PI }));
    }, mono(o));
  };
  const SERP = B.SERP = { n: 'serp', hide: F.serp, belly: F.serpB, fin: F.stoneD };
  const RED = B.RED = { n: 'red', hide: F.red, dark: F.redD, belly: F.goldB, fin: F.fireTip, horn: F.goldH, eye: '#fff6cc', glow: ['#5a0e06', '#e8500e', '#ffbe3c', '#fff6cc'], tooth: '#ffffff' };
  const STONE = B.STONE = { n: 'stone', hide: F.stone, small: F.stoneS, dark: F.stoneD, belly: F.stoneD, fin: F.stoneD, horn: F.hornstone, eye: '#ffd24a', glow: ['#3a1206', '#c04a10', '#ff9a2e', '#ffe89a'], tooth: '#fff6dc', crack: true };

  B.serpentHead = (s, o) => {
    o = o || {}; const jaw = q(c1(o.jaw || 0), 4), v = mod((o.t || 0) / 4, 3), w = s * 2.2 + 8, h = s * 1.7 + 8;
    return S.get(['serpent', round(s), jaw, jaw > 0.3 ? v : 0].join(), w, h, s * 0.7 + 4, s * 0.85 + 4, () => {
      S.scale(s); const sm = s * 0.03, M = s > 40 ? len(F.serp, 5) : F.serp;
      for (let i = 0; i < 3; i++) S.group(F.stoneD, { sm: 0, z: -4 + i, sd: i }, () => S.cap(0.06 - i * 0.07, -0.16 + i * 0.03, 0.055, -0.16 - i * 0.12, -0.42 + i * 0.12, 0.004));   // a crest of stone horns
      S.save(); S.translate(0.05, 0.03); S.rotate(jaw * 0.78);
      S.group(M, { sm, dark: -0.16, pat: (x, y) => (y > 0.07 ? F.serpB : 0) }, () => { S.cap(-0.02, 0.05, 0.085, 0.3, 0.055, 0.062); S.cap(0.3, 0.055, 0.062, 0.52, 0.045, 0.04); });
      S.poly([[0, -0.03], [0.54, 0.0], [0.5, 0.03], [0.02, 0.04]], '#8a1c24'); S.poly([[0.44, 0.02], [0.49, 0.01], [0.455, -0.14]], '#ffffff'); S.poly([[0.32, 0.02], [0.35, 0.02], [0.33, -0.05]], '#ece6bc'); S.restore();
      if (jaw) { S.poly([[0.02, 0.0], [0.6, -0.03], [0.05 + 0.48 * cos(jaw * 0.78), 0.03 + 0.48 * sin(jaw * 0.78)], [0.04, 0.1]], '#38060c'); S.poly([[0.04, 0.02], [0.36, 0.0], [0.05 + 0.26 * cos(jaw * 0.78), 0.05 + 0.26 * sin(jaw * 0.78)]], '#a02a34'); }
      S.group(M, { sm: s * 0.05, z: 4 }, () => { S.ell(0.0, -0.05, 0.17, 0.14, -0.1); S.cap(0.08, -0.08, 0.13, 0.4, -0.06, 0.085); S.cap(0.4, -0.06, 0.085, 0.58, -0.045, 0.055); });
      S.group(F.stoneS, { sm: 1, z: 10, dark: -0.08 }, () => S.cap(0.1, -0.19, 0.034, 0.36, -0.145, 0.024));   // a ridge of stone over the eye
      S.poly([[0.19, -0.15], [0.36, -0.115], [0.32, -0.065], [0.21, -0.09]], '#0a0c06'); S.poly([[0.22, -0.13], [0.33, -0.108], [0.3, -0.078], [0.23, -0.095]], '#f2f03a'); S.ln([[0.27, -0.125], [0.275, -0.08]], '#0a0c06', 1); S.px(0.55, -0.075, '#0a0c06');
      S.poly([[0.47, -0.0], [0.54, -0.015], [0.51, 0.04 + 0.17 * max(0.3, jaw)]], '#ffffff'); S.poly([[0.36, 0.01], [0.4, 0.005], [0.38, 0.05 + 0.08 * max(0.3, jaw)]], '#ece6bc');
      if (jaw > 0.3) { const f = (v - 1) * 0.05; S.ln([[0.4, 0.08], [0.66, 0.06 + f], [0.78, 0.0 + f]], '#e0303c', 1); S.ln([[0.66, 0.06 + f], [0.78, 0.12 + f]], '#e0303c', 1); }
    }, mono(o));
  };

  // the dragon's head: (0, 0) the neck joint, the snout s ahead. o { jaw 0-1, rot, t }, C a skin
  B.dragonHead = (s, o, C) => {
    o = o || {}; C = C || STONE; const jaw = q(c1(o.jaw === undefined ? 0.8 : o.jaw), 5), rot = q(o.rot || 0, 10), v = C.mane === 'flame' ? mod((o.t || 0) / 3, 4) : 0, w = min(458, s * 2.7 + 12), h = min(338, s * 2.3 + 12);
    return S.get(['dragon', C.n, round(s), jaw, rot, v].join(), w, h, w * 0.42, h * 0.55, () => {
      if (rot) S.rotate(rot); S.scale(s); const sm = s * 0.03, big = s > 44, H = C.crack ? len(C.hide, s > 90 ? 11 : s > 44 ? 7 : 4) : s > 90 ? len(C.hide, 8) : C.hide, D = C.crack ? len(C.dark, s > 90 ? 9 : 4) : C.dark, ja = jaw * 0.8, ca = cos(ja), sa = sin(ja), J = (x, y) => [0.3 + x * ca - y * sa, 0.04 + x * sa + y * ca];
      S.group(C.horn, { sm: sm * 0.5, dark: -0.32, z: -s * 0.2 }, () => { S.cap(0.26, -0.24, 0.065, 0.08, -0.45, 0.05); S.cap(0.08, -0.45, 0.05, -0.28, -0.68, 0.006); });   // the far horn
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {   // the mane: rows of stone spines, or of flame
        const a = PI + 0.66 - i * 0.27 + (v ? sin(v * PI / 2 + i) * 0.07 : 0), x = 0.1 - r * -0.05 - i * 0.022, y = -0.2 + i * 0.075, l = (r ? 0.32 : 0.46) - abs(i - 2) * 0.035;
        S.group(C.mane === 'flame' ? (r ? F.fireQuill : F.fireCover) : r ? H : D, { sm: 0, z: -s * 0.12 + i + r * 4, sd: i * 7 + r, dark: r ? -0.06 : -0.02 }, () => S.cap(x, y, r ? 0.06 : 0.072, x + cos(a) * l, y + sin(a) * l, 0.004));
      }
      S.save(); S.translate(0.3, 0.04); S.rotate(ja);   // the lower jaw: beard of spines, floor of the mouth, teeth
      for (let i = 0; i < 3; i++) S.group(D, { sm: 0, z: -2 + i, dark: -0.1, sd: i }, () => S.cap(0.08 + i * 0.15, 0.08, 0.048, 0.0 + i * 0.15, 0.27 - i * 0.03, 0.004));
      S.group(H, { sm, dark: -0.18, z: 3, sd: 5 }, () => { S.cap(-0.06, 0.05, 0.1, 0.34, 0.066, 0.062); S.ell(0.53, 0.048, 0.1, 0.06, -0.08); });
      S.poly([[-0.02, -0.03], [0.62, -0.012], [0.57, 0.024], [0.0, 0.04]], C.glow[0]);
      for (let i = 0; i < 6; i++) { const u = 0.1 + i * 0.095, L = i === 5 ? 0.16 : i === 2 ? 0.1 : 0.07; S.poly([[u - 0.028, 0.016], [u + 0.028, 0.012], [u + 0.012, -L * min(1, jaw * 2.2 + 0.1)]], i & 1 ? '#d8caa0' : C.tooth); }
      S.restore();
      if (jaw > 0.1) {   // the throat: banked fire
        const M = (k, c) => { const cx = 0.44, cy = 0.06 + jaw * 0.1, P = [[0.27, 0.05], [0.95, -0.01], J(0.6, -0.01), J(0.02, 0.05)]; S.poly(P.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]), c); };
        if (!big) { M(1, C.glow[0]); if (jaw > 0.3) { M(0.72, C.glow[1]); M(0.46, C.glow[2]); } }
        else { const G = C.fire = C.fire || { kind: 'plain', ramp: [C.glow[0], C.glow[0], '#7a2408', C.glow[1], C.glow[2], C.glow[3]] }, P = [[0.27, 0.05], [0.95, -0.01], J(0.6, -0.01), J(0.02, 0.05)]; S.group(G, { sm: 0, z: 1, cast: false, pat: (x, y, t, px, py) => 0.62 - Math.hypot(x - 0.42, (y - 0.07 - jaw * 0.09) * 1.5) * 2.3 + (vn(px / 5, py / 7) - 0.5) * 0.5 - t * 0.5 }, () => S.slab(P, 0.02, 0.02)); }
        for (let i = 0; i < 6; i++) { const u = 0.1 + i * 0.095, L = i === 5 ? 0.16 : i === 2 ? 0.1 : 0.07, t = min(1, jaw * 2.2 + 0.1); S.poly([J(u - 0.028, 0.016), J(u + 0.028, 0.012), J(u + 0.012, -L * t)], i & 1 ? '#d8caa0' : C.tooth); }
      }
      S.group(H, { sm: s * 0.05, z: s * 0.06, sd: 8 }, () => { S.ell(0.0, 0.0, 0.16, 0.17, 0); S.ell(0.17, -0.1, 0.2, 0.18, -0.2); S.ell(0.22, 0.02, 0.15, 0.1, 0.2); S.cap(0.26, -0.14, 0.15, 0.62, -0.11, 0.098); S.cap(0.62, -0.11, 0.098, 0.9, -0.085, 0.082); S.ell(0.93, -0.13, 0.055, 0.045, 0.2); });
      for (let i = 0; i < 3; i++) S.group(D, { sm: 0, z: s * 0.1 + i, sd: i + 40 }, () => S.cap(0.62 + i * 0.1, -0.17 + i * 0.008, 0.035, 0.56 + i * 0.1, -0.29 + i * 0.025, 0.003));   // spines on the bridge
      for (let i = 0; i < 2; i++) S.group(D, { sm: 0, z: s * 0.12 + i, sd: i + 50 }, () => S.cap(0.14 - i * 0.02, 0.02 + i * 0.07, 0.05, -0.1 - i * 0.02, 0.1 + i * 0.1, 0.004));   // cheek spines
      for (let i = 0; i < 7; i++) { const u = 0.4 + i * 0.086, y = 0.01 - (u - 0.4) * 0.03, L = i === 5 ? 0.21 : i === 3 ? 0.12 : i === 6 ? 0.1 : 0.075; S.poly([[u - 0.03, y - 0.01], [u + 0.03, y - 0.012], [u - 0.004, y + L * min(1, jaw * 2.2 + 0.25)]], i & 1 ? C.tooth : '#d8caa0'); }
      S.group(D, { sm: 1, z: s * 0.2, sd: 60 }, () => { S.cap(0.24, -0.27, 0.052, 0.58, -0.185, 0.034); });   // a brow like a ledge
      S.poly([[0.33, -0.215], [0.57, -0.155], [0.52, -0.1], [0.36, -0.14]], '#0c0604'); S.poly([[0.37, -0.19], [0.54, -0.148], [0.5, -0.112], [0.39, -0.142]], C.eye); S.poly([[0.45, -0.178], [0.475, -0.17], [0.462, -0.115], [0.448, -0.12]], '#0c0604'); if (big) S.px(0.41, -0.168, '#ffffff');
      S.poly([[0.93, -0.12], [0.975, -0.1], [0.94, -0.085]], '#0c0604'); if (jaw > 0.5) { S.shade([[0.6, -0.08], [0.72, -0.1]], -0.3, big ? 2 : 1); S.shade([[0.66, -0.05], [0.8, -0.075]], -0.3, big ? 2 : 1); }
      S.group(C.horn, { sm: sm * 0.5, z: s * 0.26, sd: 70 }, () => { S.cap(0.17, -0.23, 0.08, -0.05, -0.43, 0.06); S.cap(-0.05, -0.43, 0.06, -0.42, -0.6, 0.005); });   // the near horn, ringed
      for (let i = 1; i < 6; i++) { const u = i / 6.4, x = 0.17 - u * 0.5, y = -0.23 - u * 0.33 - (u < 0.5 ? u * 0.06 : 0.03); S.shade([[x - 0.02, y - 0.07 + u * 0.05], [x + 0.045 - u * 0.02, y + 0.05 - u * 0.03]], -0.26, big ? 2 : 1); }
      if (C.crack) { const lw = s > 90 ? 2 : 1; S.ln([[0.02, -0.08], [0.09, -0.02], [0.05, 0.05], [0.12, 0.1]], '#ff9a3c', lw, { on: true }); S.ln([[0.62, -0.09], [0.68, -0.05], [0.77, -0.07]], '#ff9a3c', lw, { on: true }); if (big) { S.ln([[0.09, -0.02], [0.17, -0.04]], '#c85a14', lw, { on: true }); S.ln([[0.19, -0.2], [0.23, -0.12], [0.2, -0.06]], '#ff9a3c', lw, { on: true }); } }
      else if (C.whisker !== false) { S.ln([[0.9, -0.05], [1.0, 0.06], [0.94, 0.2], [0.84, 0.28]], '#ffde78', big ? 2 : 1); }
    }, mono(o));
  };
  // a spire of stone bursting out of the floor: (0, 0) its foot; w half its width, h its height, lean how far the point leans
  B.spire = (w, h, lean, k, o) => {
    o = o || {}; const M = o.mat || F.stone, hh = round(h / 2) * 2, W = w * 2 + abs(lean) + 12; if (hh < 2) return null;
    return S.get(['spire', round(w * 2), hh, round(lean), mod(k, 5), F_name(M), o.root ? 1 : 0].join(), W * 2, hh + 14, W, hh + 8, () => {
      const m2 = len(M, w > 6 ? 5 : 3), kk = mod(k, 5);
      S.group(m2, { sm: 0, z: -2, dark: -0.14, sd: kk + 9 }, () => S.cap(w * 0.55, 1, w * 0.5, w * 0.8 + lean * 0.4, -hh * 0.5, 0.4));
      S.group(m2, { sm: 1, sd: kk * 5, pat: x => (x > w * 0.12 ? -0.16 : 0.05) }, () => { S.slab([[-w, 2], [-w * 0.78, -hh * 0.3], [-w * 0.4, -hh * 0.62], [lean, -hh], [w * 0.36, -hh * 0.52], [w * 0.7, -hh * 0.26], [w, 2]], w * 0.8, w * 0.9, { dir: PI / 2 }); });
      S.group(len(M, 3), { sm: 0, z: w, dark: -0.06, sd: kk + 3 }, () => { S.cap(-w * 0.8, 1, w * 0.42, -w * 1.05 + lean * 0.2, -hh * 0.3, 0.4); });
      if (o.root) { S.ln([[-w * 0.7, 0], [-w * 0.2, -1], [w * 0.3, 0], [w * 0.8, -1]], '#ff9a3c', 1, { on: true }); if (hh > 16) S.ln([[w * 0.1, -1], [-w * 0.1, -hh * 0.2], [w * 0.12, -hh * 0.36]], '#e0701c', 1, { on: true }); }
    });
  };
  // the standing stone of the Wardens, runes cut down its face; glow 0-2
  B.monolith = (h, glow) => {
    const hh = round(h / 2) * 2; if (hh < 4) return null; return S.get(['monolith', hh, glow || 0].join(), 44, hh + 16, 22, hh + 10, () => {
      S.group(len(F.stone, 8), { sm: 0, sd: 3 }, () => S.slab([[-13, 3], [-14, -hh * 0.4], [-12.5, -hh * 0.74], [-8, -hh], [2, -hh + 1.5], [8, -hh + 6], [12.5, -hh * 0.6], [13, -hh * 0.2], [12, 3]], 6, 9, { dir: PI / 2 }));
      S.group(F.moss, { sm: 1, tuft: 2, z: 8 }, () => { S.ell(-5, -hh + 2.5, 6, 2.6, -0.1); S.ell(4, -hh + 4.5, 5, 2, 0.3); S.ell(-12, -hh * 0.55, 2, 4, 0); S.ell(11, -3, 3, 2, 0); });
      for (let j = 11; j < hh - 8; j += 14) { const g = glow > 1 ? '#ffe08a' : glow ? '#ff9a3c' : '#b05a18', d = '#33200e', R = [[[-4, -j + 1], [0, -j - 5], [4, -j + 1]], [[0, -j - 9], [0, -j]]]; for (const l of R) S.ln(l.map(p => [p[0] + 1, p[1] + 1]), d, 1); for (const l of R) S.ln(l, g, 1); }
      S.shade([[-9, -hh * 0.82], [-6, -hh * 0.6], [-9, -hh * 0.42]], -0.3, 1); S.shade([[7, -hh * 0.5], [9, -hh * 0.3], [6, -hh * 0.14]], -0.3, 1);
    });
  };
  // a clawed leg hanging from (0, 0); sw its swing
  B.dragonLeg = (s, sw, C) => {
    C = C || STONE; const a = q(sw || 0, 8), w = s * 3.2 + 8; return S.get(['dleg', C.n, round(s), a].join(), w, w, w / 2, w * 0.3, () => { S.rotate(a); const D = C.dark; S.group(D, { sm: 1, dark: 0.06 }, () => { S.cap(0, 0, 0.36 * s, 0.1 * s, 0.5 * s, 0.24 * s); S.cap(0.1 * s, 0.5 * s, 0.22 * s, 0.24 * s, 0.86 * s, 0.17 * s); }); S.group(F.claw, { sm: 0, z: 3 }, () => { for (let i = 0; i < 3; i++) S.cap((0.12 + i * 0.13) * s, 0.9 * s, 0.09 * s, (0.26 + i * 0.16) * s, (1.24 - i * 0.05) * s, 0.4); }); });
  };

  // ================= hornets: a coat of amber fuzz, a banded, polished abdomen, veined wings =================
  Object.assign(F, {
    fuzz: { kind: 'fur', len: 2, amp: 1.2, ramp: ['#1a0c02', '#4a2606', '#86500c', '#c4821a', '#f2b440', '#ffe08a', '#fff8d8'] },
    amber: { kind: 'skin', amp: 1, ramp: ['#1a0c02', '#7a3a04', '#b86208', '#ec920e', '#ffbe34', '#ffe68a', '#ffffff'] },
    chit: { kind: 'skin', amp: 1.1, ramp: ['#060304', '#140a08', '#241410', '#3a241a', '#5c3e2a', '#a07a54'] },
    membrane: { kind: 'plain', ramp: ['#3a3a4a', '#8088a0', '#a8b2c8', '#cfd8e8', '#eef4fc', '#ffffff'] }
  });
  B.hornet = (s, o) => {
    o = o || {}; const st = q(c1(o.sting || 0), 4), up = mod(o.t || 0, 2), Q = o.queen ? 1 : 0, rot = q(o.rot || 0, 5), w = s * 3 + 8;
    return S.get(['hornet', round(s), st, up, Q, rot].join(), w, w, w / 2, w / 2, () => {
      if (rot) S.rotate(rot); S.scale(s); const vein = (x, y, t, px, py) => { const a = Math.atan2(y + 0.1, x - 0.06), f = a * 5.5, g = Math.hypot(x - 0.06, y + 0.1) * 5; return f - floor(f) < 0.14 || (g - floor(g) < 0.12 && s > 26) ? -0.32 : 0.06; };
      const wing = (a, l, wd, d, z) => S.group(F.membrane, { sm: 0, dark: d, z, pat: s > 13 ? vein : null }, () => { const c = cos(a), n = sin(a), P = (u, v) => [0.06 + c * u * l - n * v * wd, -0.1 + n * u * l + c * v * wd]; S.slab([P(0, 0), P(0.35, -0.42), P(0.8, -0.5), P(1, -0.12), P(0.9, 0.4), P(0.5, 0.5)], 0.05, 0.04); });
      const A = up ? [-2.0, -1.72] : [-2.75, -2.5]; wing(A[0], 0.82, 0.3, -0.2, -8);
      for (let i = 0; i < 3; i++) { const x = 0.18 - i * 0.12; S.ln([[x, 0.08], [x + 0.08 - i * 0.05, 0.24], [x - 0.02 - i * 0.05, 0.36 + (i & 1) * 0.04]], '#1a0c02', s > 40 ? 2 : 1); }
      S.save(); S.translate(-0.08, 0.03); S.rotate(-(0.3 + st * 2.25));
      S.group(F.membrane, { sm: 0, z: -3 }, () => S.cap(-0.7, 0, 0.035, -1.1, 0.01, 0.003));   // the sting
      S.group(F.amber, { sm: s * 0.04, pat: (x) => { const f = (-x + 0.02) * 4.6; return f > 0.35 && f - floor(f) < 0.44 ? [F.chit, 0.05] : 0; } }, () => { S.cap(0.0, 0, 0.09, -0.26, -0.01, 0.165); S.cap(-0.26, -0.01, 0.165, -0.52, 0, 0.12); S.cap(-0.52, 0, 0.12, -0.76, 0.01, 0.03); }); S.restore();
      S.group(F.fuzz, { sm: 1, tuft: max(1, s * 0.06), z: 3 }, () => { S.ell(0.07, -0.03, 0.2, 0.175, 0, { dir: PI }); });
      S.group(F.chit, { sm: 1, z: 5 }, () => { S.ell(0.36, -0.03, 0.14, 0.15, 0.2); }); S.group(F.amber, { sm: 1, z: 6, dark: -0.1 }, () => { S.cap(0.42, 0.06, 0.05, 0.52, 0.13, 0.03); S.cap(0.52, 0.13, 0.03, 0.44, 0.17, 0.006); });
      S.poly([[0.32, -0.13], [0.46, -0.11], [0.5, -0.01], [0.42, 0.04], [0.34, -0.03]], '#8a1008'); S.poly([[0.36, -0.11], [0.45, -0.09], [0.46, -0.02], [0.39, -0.02]], '#ff4a22'); S.px(0.4, -0.09, '#ffffff');
      S.ln([[0.42, -0.15], [0.54, -0.32], [0.68, -0.3]], '#1a0c02', 1); if (s > 13) S.ln([[0.38, -0.16], [0.46, -0.36], [0.6, -0.38]], '#1a0c02', 1);
      if (Q) { S.group(F.toad, { sm: 0, z: 12 }, () => { for (let i = 0; i < 3; i++) S.cap(0.24 + i * 0.09, -0.17, 0.045, 0.23 + i * 0.1, -0.37 - (i === 1 ? 0.07 : 0), 0.005); S.cap(0.2, -0.17, 0.03, 0.46, -0.17, 0.03); }); S.px(0.33, -0.18, '#ff4a22'); }
      wing(A[1], 0.9, 0.34, 0.06, 9);
    }, mono(o));
  };

  // ================= the fire moth, from above: powdered wings with an eye on each, a furred body =================
  B.moth = (s, o) => {
    o = o || {}; const f = q(c1(o.open), 4), rot = q(o.rot || 0, 5), w = s * 2.8 + 8; return S.get(['moth', round(s), f, rot].join(), w, w, w / 2, w / 2, () => {
      if (rot) S.rotate(rot); S.scale(s); const k = 0.34 + 0.66 * f;
      for (const d of [-1, 1]) {
        S.group(F.fireDown, { sm: 0, z: -3, dark: -0.1 }, () => S.slab([[-0.1, 0], [-0.42, d * 0.36 * k], [-0.76, d * 0.26 * k], [-0.62, d * 0.04]], 0.08, 0.08));
        S.group(F.fireCover, { sm: 0, z: 0, pat: (x, y) => { const e = Math.hypot(x + 0.2, (y - d * 0.36 * k) / k); if (e < 0.055) return ['#', 0].length ? [F.black, 0] : 0; if (e < 0.11) return [F.fireTip, 0.2]; const b = abs(y) / k + x * -0.3; return b > 0.56 ? [F.fireTip, 0] : (b * 9) % 1 < 0.2 ? 0.2 : 0; } }, () => S.slab([[0.24, 0], [0.12, d * 0.4 * k], [-0.16, d * 0.74 * k], [-0.6, d * 0.6 * k], [-0.46, d * 0.26 * k], [-0.2, 0]], 0.08, 0.1));
        S.ln([[0.34, d * 0.04], [0.5, d * 0.14], [0.62, d * 0.26]], '#ffcc4a', 1);
      }
      S.group(F.mane, { sm: 1, tuft: 1.5, z: 6, pat: x => (x > 0.02 && x < 0.16 ? [F.fireDown, 0] : 0) }, () => { S.cap(0.3, 0, 0.07, -0.02, 0, 0.1, { dir: PI }); S.cap(-0.02, 0, 0.1, -0.46, 0, 0.03, { dir: PI }); }); S.px(0.36, -0.05, '#ffffff'); S.px(0.36, 0.05, '#ffffff');
    });
  };

  // ================= the flytrap: two fleshy jaws with teeth like needles, veins, a pool of acid between them =================
  Object.assign(F, {
    flesh: { kind: 'skin', amp: 0.9, ramp: ['#1c040a', '#4e0c1c', '#8a1a30', '#c43248', '#ee6470', '#ffa8a0', '#ffe4d4'] },
    leafy: { kind: 'skin', amp: 0.6, ramp: ['#08140a', '#163416', '#285822', '#458630', '#74b843', '#b4e468', '#ecffb4'] },
    acid: { kind: 'glow', ramp: ['#163416', '#5aa81a', '#9ef01a', '#d0ff5a', '#f8ffc8', '#ffffff'] }
  });
  B.flytrap = (s, snap, o) => {
    o = o || {}; const sn = q(c1(snap), 6), w = s * 2.6 + 12, h = s * 1.45 + 10; return S.get(['trap', round(s), sn].join(), w, h, w / 2, h - 6, () => {
      S.scale(s); const jaw = (d, far) => {
        S.save(); S.translate(d * 0.03, -0.1); S.scale(d, 1); S.rotate((1 - sn) * 0.86);
        S.group(F.leafy, { sm: 2, z: far ? -8 : 0, dark: far ? -0.12 : 0, sd: d + 4, pat: (x, y) => { const f = y * 13 + x * 9; return f - floor(f) < 0.16 ? -0.2 : 0; } }, () => { S.cap(0.06, 0.0, 0.1, 0.13, -0.34, 0.15); S.cap(0.13, -0.34, 0.15, 0.1, -0.72, 0.11); S.cap(0.1, -0.72, 0.11, -0.02, -0.98, 0.02); });
        S.group(F.flesh, { sm: 2, z: (far ? -8 : 0) + s * 0.1, dark: -0.02, sd: d + 9, pat: (x, y) => { const f = (y + abs(x - 0.05) * 1.4) * 8.5; return f - floor(f) < 0.2 ? -0.24 : h2(floor(x * 30), floor(y * 30)) > 0.93 ? -0.3 : 0; } }, () => { S.cap(0.0, -0.04, 0.07, 0.04, -0.36, 0.115); S.cap(0.04, -0.36, 0.115, 0.02, -0.7, 0.08); S.cap(0.02, -0.7, 0.08, -0.05, -0.92, 0.015); });
        S.group(F.ivory, { sm: 0, z: (far ? -8 : 0) + s * 0.16, sd: 3 }, () => { for (let i = 0; i < 8; i++) { const u = i / 7, y = -0.14 - u * 0.74, x = -0.05 - sin(u * 2.6) * 0.03; S.cap(x + 0.01, y, 0.022, x - 0.2 + abs(u - 0.5) * 0.12, y - 0.075, 0.003); } });
        S.restore();
      };
      for (let i = 0; i < 6; i++) { const d = i & 1 ? 1 : -1, l = 0.34 + (i >> 1) * 0.12; S.feather(F.leafy, d * 0.04, -0.05, d > 0 ? -0.12 - (i >> 1) * 0.16 : PI + 0.12 + (i >> 1) * 0.16, l, 0.07, { z: -20 + i, dark: -(i >> 1) * 0.06, bend: d * 0.14 }); }   // the rosette it grows from
      jaw(1, true); jaw(-1, false);
      S.group(F.acid, { sm: 1, z: s * 0.3 }, () => { S.ell(0, -0.1, 0.13, 0.085, 0); S.ell(-0.06, -0.16, 0.035, 0.035, 0); S.ell(0.05, -0.18, 0.025, 0.025, 0); });
      if (sn < 0.8) for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.1; S.ln([[x * 2.4, -0.62 + abs(i - 1) * 0.08], [x * 2.2, -0.44 + (i % 2) * 0.08]], '#d0ff5a', 1); }   // acid drips from the teeth
      S.group(F.leafy, { sm: 2, z: s * 0.32, dark: -0.1 }, () => { S.ell(-0.12, -0.03, 0.14, 0.05, 0); S.ell(0.12, -0.03, 0.14, 0.05, 0); });
    }, mono(o));
  };

  // ================= Kova's chimera: the tiger in plates of jade with the wings of the eagle; and the two heads alone =================
  const TG = B.TIGER;
  const jadeSpine = (s, z) => { for (let i = 0; i < 6; i++) { const x = -0.4 + i * 0.13, y = -0.66 - sin(i / 5 * PI) * 0.03 + (i === 5 ? -0.02 : 0); S.group(F.spike, { sm: 0, z: z + i, sd: i }, () => S.cap(x, y - 0.03, 0.036, x - 0.07, y - 0.2, 0.004)); S.group(F.jade, { sm: 0, z: z + 6 + i, sd: i + 9 }, () => S.ell(x, y, 0.09, 0.058, -0.1, { h: 0.7 })); S.shade([[x - 0.05, y + 0.02], [x, y + 0.035], [x + 0.05, y + 0.02]], -0.25, 1); } };
  B.chimera = (s, o) => {
    o = o || {}; const a = q(o.wing === undefined ? 0.75 + 0.2 * sin((o.t || 0) * 0.08) : o.wing, 5), roar = q(c1(o.roar === undefined ? 0.5 : o.roar), 3), v = mod((o.t || 0) / 4, 5), w = s * 3.3 + 12, h = s * 2.9 + 12;
    return S.get(['chimera', round(s), a, roar, v].join(), w, h, w / 2, s * 2.55 + 6, () => {
      S.scale(s); B.wing(0.12, -0.66, 1.0, a, 0, true, B.EAGLE, -40); B.catBody(s, { stand: true, roar, t: v * 4 }, TG); jadeSpine(s, s * 0.3);
      S.group(F.jade, { sm: 0, z: s * 0.36 }, () => S.ell(0.24, -0.5, 0.12, 0.13, 0.2, { h: 0.6 })); S.group(F.jadeRim, { sm: 0, z: s * 0.4 }, () => S.ell(0.24, -0.5, 0.05, 0.055, 0.2)); S.group(F.spike, { sm: 0, z: s * 0.46 }, () => S.cap(0.24, -0.52, 0.034, 0.3, -0.68, 0.004));
      B.wing(0.04, -0.68, 1.0, a, 0, false, B.EAGLE, s * 0.5);
    }, mono(o));
  };
  B.tigerHead = (s, o) => {
    o = o || {}; const roar = q(c1(o.roar === undefined ? 0.5 : o.roar), 4), arm = o.armor ? 1 : 0, rot = q(o.rot || 0, 8), v = s > 90 ? mod((o.t || 0) / 5, 3) : 0, k = s * 1.4, w = k * 0.95 + 14, h = k * 0.95 + 14;
    return S.get(['tigerhead', round(s), roar, arm, rot, v].join(), w, h, w * 0.5, h * 0.5, () => {
      if (rot) S.rotate(rot); S.translate(0.05 * s, -0.06 * s); S.scale(k); const sw = (v - 1) * 0.06;
      S.group(TG.coat, { sm: k * 0.04, tuft: k * 0.075, sd: 3, z: -6, dark: -0.06, pat: (x, y) => { const f = (Math.hypot(x, y) - 0.1) * 13 + Math.atan2(y, x) * 0.6; return f - floor(f) < 0.34 ? [F.black, 0] : 0; } }, () => { S.ell(-0.12, 0.0, 0.17, 0.17, 0, { dir: PI + sw }); S.ell(-0.18, 0.06, 0.13, 0.14, 0.4, { dir: 2.6 + sw }); });   // the neck, ending in long hair
      S.group(F.white, { sm: k * 0.03, tuft: k * 0.09, sd: 7, z: -3, dark: -0.05 }, () => { S.ell(-0.09, 0.12, 0.1, 0.09, 0.3, { dir: 2.1 + sw }); });
      if (arm) for (let i = 0; i < 4; i++) { const x = -0.05 - i * 0.075, y = -0.13 + i * 0.045; S.group(F.spike, { sm: 0, z: -2, sd: i }, () => S.cap(x, y, 0.032, x - 0.12, y - 0.13 + i * 0.03, 0.003)); }
      B.catHead(k, { roar }, TG);
      if (arm) { S.group(F.jade, { sm: 0, z: k * 0.14 }, () => { S.slab([[-0.12, -0.12], [-0.02, -0.17], [0.09, -0.13], [0.15, -0.085], [0.06, -0.09], [-0.03, -0.085]], 0.03, 0.03); }); S.ln([[-0.1, -0.115], [-0.02, -0.148], [0.08, -0.115]], '#eaffd8', 1); S.group(F.spike, { sm: 0, z: k * 0.18 }, () => S.cap(0.03, -0.14, 0.022, -0.02, -0.25, 0.003)); for (let i = 0; i < 4; i++) { const x = -0.06 - i * 0.07, y = -0.115 + i * 0.042; S.group(F.jade, { sm: 0, z: k * 0.1 - i, sd: i }, () => S.slab([[x + 0.05, y - 0.035], [x - 0.04, y - 0.02], [x - 0.055, y + 0.05], [x - 0.01, y + 0.085], [x + 0.04, y + 0.03]], 0.022, 0.025)); } }
    }, mono(o));
  };
})();
