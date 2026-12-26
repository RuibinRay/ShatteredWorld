'use strict';
// Shattered Worlds — the animals the heroes call, sculpted with js/sculpt.js (2026-12-26, the user: "like animal looking
// ... the tiger guy should have hair and other elements match"). Each has real joints, a coat that follows the limbs and
// its own matter: fur in strands with a ragged edge, feathers laid row over row, horn, shell and scales.
// Every function returns a finished picture (kept by SC.get); (0, 0) is the ground under the animal's middle, or the
// middle of its body when it flies. s is its length in pixels. Draw-only.
(function () {
  const SW = window.SW, S = SW.sculpt; if (!S) return;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), q = (v, n) => Math.round((v || 0) * n) / n;
  const B = SW.beasts = {};
  // a joint between two points: legs of length a and b, bent to the side given by the sign of d
  const joint = (x0, y0, x1, y1, a, b, d) => { const dx = x1 - x0, dy = y1 - y0, l = min(Math.hypot(dx, dy), (a + b) * 0.999) || 1e-6, k = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(max(0, a * a - k * k)), ux = dx / (Math.hypot(dx, dy) || 1e-6), uy = dy / (Math.hypot(dx, dy) || 1e-6); return [x0 + ux * k - uy * h * d, y0 + uy * k + ux * h * d]; };
  B.joint = joint;

  // ================= the coats =================
  const F = B.F = {
    tiger: { kind: 'fur', len: 4, ramp: ['#1c0a10', '#4d1a16', '#8c3416', '#c9571a', '#ef8426', '#ffb04c', '#ffdc92'] },
    black: { kind: 'fur', len: 4, amp: 0.8, ramp: ['#0a0610', '#0e0a14', '#17111c', '#231a28', '#3a2c3c', '#5a4654'] },
    white: { kind: 'fur', len: 4, amp: 1.1, ramp: ['#241826', '#5e4c60', '#97868e', '#cabfb8', '#efe7d8', '#ffffff'] },
    gum: { kind: 'plain', ramp: ['#1a0408', '#3c0a12', '#6e1620', '#a42c34'] }
  };

  // ================= the great cat =================
  // o: { run 0-1 a gallop, pounce, stand, roar 0-1, t, armor }
  function catHead(s, o, C) {   // (0, 0) the middle of the skull, facing right
    const roar = c1(o.roar === undefined ? 0.5 : o.roar), jaw = 0.1 + roar * 0.72, sm = s * 0.03, big = s > 45;
    S.group(C.coat, { sm, dark: -0.32 }, () => S.ell(0.02, -0.125, 0.032, 0.046, 0.3));   // far ear
    S.group(C.pale, { sm, tuft: s * 0.09, sd: 9, dark: -0.08 }, () => { S.ell(-0.07, 0.05, 0.07, 0.1, 0.35, { dir: 2.3 }); S.ell(-0.035, 0.095, 0.05, 0.055, 0, { dir: 2.0 }); });   // the ruff: long pale hair behind the jaw
    // lower jaw, dropped open
    S.save(); S.translate(0.005, 0.045); S.rotate(jaw);
    S.group(C.pale, { sm, tuft: s * 0.03, dark: -0.14, sd: 5 }, () => { S.cap(-0.01, 0.018, 0.052, 0.14, 0.026, 0.034); S.ell(0.15, 0.02, 0.032, 0.034, 0); });
    S.poly([[0.0, -0.034], [0.168, -0.022], [0.166, 0.004], [0.02, 0.012]], '#5a1018');
    if (roar > 0.2) S.poly([[0.02, -0.03], [0.128, -0.026], [0.136, -0.004], [0.03, 0.002]], '#c4545e');   // tongue
    S.poly([[0.136, 0.004], [0.166, 0.0], [0.156, -0.082]], '#ffffff'); S.poly([[0.098, 0.004], [0.114, 0.004], [0.106, -0.026]], '#efe7d8'); S.poly([[0.068, 0.006], [0.084, 0.006], [0.076, -0.02]], '#cabfb8');
    S.restore();
    if (roar > 0.15) S.poly([[0.01, 0.03], [0.175, 0.022], [0.15, 0.045 + roar * 0.05], [0.02, 0.07 + roar * 0.02]], '#22040a');   // the dark of the mouth
    // skull, heavy brow, bridge of the nose, muzzle
    S.group(C.coat, { sm: sm * 1.6, tuft: s * 0.022, sd: 3, pat: C.face }, () => { S.ell(-0.015, -0.03, 0.12, 0.112, -0.1, { dir: 2.7 }); S.cap(0.04, -0.075, 0.058, 0.17, -0.03, 0.04, { dir: 3.0 }); S.ell(-0.05, 0.005, 0.085, 0.085, 0, { dir: 2.3 }); });
    S.group(C.pale, { sm, sd: 4 }, () => { S.ell(0.145, 0.014, 0.068, 0.046, 0.08, { dir: 2.6 }); });
    S.group(C.coat, { sm, sd: 8 }, () => { S.ell(-0.088, -0.12, 0.036, 0.05, -0.55, { dir: -2.1 }); });   // near ear, laid back
    S.poly([[-0.1, -0.1], [-0.095, -0.15], [-0.064, -0.112]], '#2a1420');
    // nose, lip, whisker pads
    S.poly([[0.186, -0.046], [0.216, -0.026], [0.2, 0.0], [0.176, -0.014]], '#2c1218'); if (big) S.poly([[0.192, -0.04], [0.21, -0.028], [0.194, -0.024]], '#b8606a');
    S.ln([[0.196, 0.0], [0.184, 0.03], [0.12, 0.05], [0.05, 0.05], [0.0, 0.03]], '#22060c');
    if (big) { S.px(0.13, 0.008, '#5e4c60'); S.px(0.156, 0.022, '#5e4c60'); S.px(0.108, 0.024, '#5e4c60'); }
    // fangs like daggers
    S.poly([[0.148, 0.036], [0.186, 0.03], [0.166, 0.05 + 0.095 * max(0.45, roar)]], '#ffffff'); S.poly([[0.102, 0.046], [0.122, 0.044], [0.11, 0.082]], '#efe7d8'); S.poly([[0.07, 0.048], [0.086, 0.047], [0.077, 0.07]], '#cabfb8');
    // the snarl: the skin of the nose drawn up in folds
    if (big && roar > 0.5) { S.shade([[0.1, -0.05], [0.14, -0.058]], -0.3); S.shade([[0.11, -0.03], [0.15, -0.036]], -0.25); }
    // the eye: a hot slit deep under a heavy brow
    S.poly([[0.02, -0.088], [0.12, -0.046], [0.108, -0.02], [0.034, -0.044]], '#12060c'); S.poly([[0.05, -0.066], [0.106, -0.04], [0.094, -0.028], [0.062, -0.04]], C.eye); if (big) S.px(0.088, -0.038, '#ffffff');
    S.ln([[0.01, -0.1], [0.12, -0.054]], C.brow, big ? 2 : 1);
  }
  // each stripe starts wide on the spine, leans with the ribs, thins out and often splits before the belly
  const STR = [[-0.45, 0.3, -0.05, 0.026, 0], [-0.37, 0.42, -0.07, 0.03, 1], [-0.275, 0.34, -0.09, 0.024, 0], [-0.19, 0.24, -0.05, 0.026, 1], [-0.11, 0.3, -0.03, 0.02, 0], [-0.03, 0.22, 0.01, 0.026, 1], [0.05, 0.3, 0.02, 0.02, 0], [0.125, 0.26, 0.04, 0.026, 1], [0.215, 0.36, 0.05, 0.026, 0], [0.3, 0.3, 0.07, 0.024, 1], [0.38, 0.2, 0.05, 0.02, 0]];
  const stripes = J => (x, y, t, px, py) => {
    const jit = S.h2(px * 3, py) * 0.012;
    if (J && y > -0.46) for (const [a, b] of J) {   // over a thigh or an upper arm the bands wrap round the limb
      const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, u = ((x - a[0]) * dx + (y - a[1]) * dy) / l2, v = ((x - a[0]) * dy - (y - a[1]) * dx) / Math.sqrt(l2); if (u < 0.1 || abs(v) > 0.13) continue;
      const w = u * 3.4 + v * 2.2, f = w - floor(w); return f < 0.3 - abs(v + 0.05) * 1.1 ? [F.black, -0.05] : 0;
    }
    for (const [x0, len, lean, w, fork] of STR) { const u = (y + 0.73) / len; if (u < -0.3 || u > 1) continue; const c = x0 + lean * u + sin(u * 5 + x0 * 40) * 0.008, d = abs(x - c), ww = w * (1.05 - u) + 0.004 + jit; if (fork && u > 0.45) { if (abs(d - (u - 0.45) * 0.05) < ww * 0.62) return [F.black, -0.05]; } else if (d < ww) return [F.black, -0.05]; }
    return y > -0.415 + jit * 3 - abs(x + 0.02) * 0.12 && x > -0.24 && x < 0.2 ? [F.white, -0.1] : 0;
  };
  const faceStripes = (x, y, t, px, py) => {
    if (y < -0.07) { const f = (x + 0.14 + y * 0.35) * 21; if (x < 0.03 && f - floor(f) < 0.36) return [F.black, 0]; }
    else if (x < -0.005) { const f = (y - x * 0.5 + 0.2) * 15; if (f - floor(f) < 0.32) return [F.black, 0]; if (y > 0.03) return [F.white, 0]; }
    return y > 0.03 && x > 0.0 ? [F.white, 0] : 0;
  };
  const TIGER = { coat: F.tiger, pale: F.white, face: faceStripes, eye: '#ffd23c', brow: '#12060c', body: stripes, legs: (x, y) => { const f = y * 15 + x * 4, g = f - floor(f); return y < -0.1 && g < 0.3 ? [F.black, -0.04] : 0; }, tail: true };

  function catBody(s, o, C) {
    const ph = (o.run || 0) * PI * 2, sm = s * 0.045, fly = !!o.pounce, still = !!o.stand, t = o.t || 0, roar = c1(o.roar === undefined ? 0.5 : o.roar);
    const flex = fly || still ? 0 : sin(ph), lift = fly || still ? 0 : -max(0, sin(ph + 0.9)) * 0.09;
    S.translate(0, lift);
    const hip = [-0.33 + flex * 0.045, -0.49 + max(0, flex) * 0.03], sho = [0.25 - flex * 0.03, -0.5];
    // where the feet are: a leap, a stand, or a gallop (the hind pair pushes, the fore pair reaches)
    const foot = (fore, far) => {
      if (fly) return fore ? [sho[0] + (far ? 0.56 : 0.5), sho[1] + (far ? -0.03 : 0.12), 1] : [hip[0] - (far ? 0.34 : 0.4), hip[1] + (far ? 0.17 : 0.25), 1];
      if (still) return fore ? [sho[0] + (far ? 0.13 : -0.03), 0, 0] : [hip[0] + (far ? 0.12 : -0.06), 0, 0];
      const a = ph + (fore ? 0 : 2.5) + (far ? 0.65 : 0), up = max(0, -sin(a)); return fore ? [sho[0] + 0.03 + cos(a) * 0.33, -up * 0.22 - lift, up] : [hip[0] + 0.03 + cos(a) * 0.33, -up * 0.18 - lift, up];
    };
    const paw = (x, y, far, claw) => {
      S.group(C.coat, { sm, tuft: s * 0.012, dark: far ? -0.28 : 0, sd: 21, z: far ? -14 : 0 }, () => { S.ell(x + 0.024, y - 0.03, 0.064, 0.038, 0, { dir: 0 }); });
      for (let i = 0; i < 3; i++) S.ln([[x + 0.02 + i * 0.024, y - 0.034], [x + 0.03 + i * 0.024, y - 0.008]], '#2a1018');
      if (claw) for (let i = 0; i < 4; i++) S.poly([[x + 0.05 + i * 0.008, y - 0.062 + i * 0.018], [x + 0.074 + i * 0.006, y - 0.046 + i * 0.018], [x + 0.145 - i * 0.008, y - 0.03 + i * 0.026]], i & 1 ? '#efe7d8' : '#ffffff');
    };
    const fore = far => { const f = foot(true, far), x0 = sho[0] + (far ? 0.05 : 0), y0 = sho[1] + 0.02, wx = f[0] - (fly ? 0.06 : 0.012 + f[2] * 0.06), wy = f[1] - (fly ? 0.012 : 0.075), e = joint(x0, y0, wx, wy, fly ? 0.27 : 0.235, fly ? 0.25 : 0.2, fly ? -1 : 1); return { f, a: [x0, y0], e, w: [wx, wy] }; };
    const hind = far => { const f = foot(false, far), x0 = hip[0] + (far ? 0.05 : 0), y0 = hip[1] + 0.02, hx = f[0] - (fly ? -0.12 : 0.075 + f[2] * 0.05), hy = f[1] - (fly ? 0.05 : 0.155), k = joint(x0, y0, hx, hy, 0.235, 0.2, -1); return { f, a: [x0, y0], e: k, w: [hx, hy] }; };
    const FN = fore(false), FF = fore(true), HN = hind(false), HF = hind(true);
    const low = (L, far, back) => { S.group(C.coat, { sm, tuft: s * 0.035, dark: far ? -0.28 : -0.02, sd: back ? 33 : 31, z: far ? -14 : -2, pat: far ? null : C.legs }, () => { if (far) S.cap(L.a[0], L.a[1], back ? 0.115 : 0.085, L.e[0], L.e[1], back ? 0.07 : 0.058); S.cap(L.e[0], L.e[1], back ? 0.066 : 0.058, L.w[0], L.w[1], 0.038); S.cap(L.w[0], L.w[1], 0.038, L.f[0], L.f[1] - 0.03, 0.036); }); paw(L.f[0] + (fly && back ? -0.03 : 0), L.f[1], far, !back && (fly || (!still && L.f[2] > 0.35))); };
    low(HF, true, true); low(FF, true, false);
    // the tail: long and heavy, ringed; it streams out behind a run and lashes when it stands
    const P0 = [-0.45 + flex * 0.03, -0.56], pts = [P0]; for (let i = 1; i <= 10; i++) { const u = i / 10, a = still ? 2.6 + u * 1.0 - u * u * 2.6 + sin(t * 0.3 + u * 3) * 0.25 : PI + (fly ? 0.1 : 0.24) - u * 0.75 + sin(u * 5 - ph + (fly ? 1 : 0)) * 0.28; pts.push([pts[i - 1][0] + cos(a) * 0.058, pts[i - 1][1] - sin(a) * (still ? 0.058 : -0.058)]); }
    S.group(C.coat, { sm: sm * 0.6, tuft: s * 0.022, sd: 41, z: -8, pat: C.tail && ((x, y) => { let b = 9, bi = 0; for (let i = 0; i < pts.length; i++) { const e = abs(pts[i][0] - x) + abs(pts[i][1] - y); if (e < b) { b = e; bi = i; } } return bi > 8 || (bi > 1 && bi % 2 === 0) ? [F.black, 0] : 0; }) }, () => { for (let i = 1; i < pts.length; i++) S.cap(pts[i - 1][0], pts[i - 1][1], 0.04, pts[i][0], pts[i][1], 0.038); });
    low(HN, false, true); low(FN, false, false);
    // the trunk: haunch and thigh, narrow loin, deep chest, the muscle over the shoulder, a thick neck
    S.group(C.coat, { sm: s * 0.06, tuft: s * 0.032, sd: 51, pat: C.body && C.body([[HN.a, HN.e], [FN.a, FN.e]]) }, () => {
      S.ell(hip[0], hip[1] - 0.03, 0.145, 0.145, 0.2, { dir: 2.7 }); S.cap(HN.a[0], HN.a[1], 0.12, HN.e[0], HN.e[1], 0.068, { up: s * 0.02 }); S.cap(hip[0] + 0.02, -0.55 - max(0, flex) * 0.04, 0.12, -0.05, -0.56 - max(0, flex) * 0.05, 0.112, { dir: PI });
      S.cap(-0.05, -0.55 - max(0, flex) * 0.05, 0.12, sho[0] - 0.06, -0.52, 0.165, { dir: PI }); S.ell(sho[0], sho[1] - 0.04, 0.12, 0.17, 0.12, { dir: 2.2, up: s * 0.012 }); S.cap(FN.a[0], FN.a[1], 0.088, FN.e[0], FN.e[1], 0.06, { up: s * 0.025 }); S.cap(sho[0], -0.58, 0.15, 0.42, -0.63, 0.115, { dir: 2.8 });
    });
    S.shade([[sho[0] - 0.12, -0.62], [sho[0] - 0.13, -0.5], [sho[0] - 0.07, -0.38]], -0.2, 2); S.shade([[hip[0] + 0.14, -0.6], [hip[0] + 0.15, -0.49], [hip[0] + 0.09, -0.4]], -0.2, 2);
    S.group(C.pale, { sm, tuft: s * 0.06, sd: 61, dark: -0.06 }, () => { S.ell(0.36, -0.46, 0.055, 0.1, 0.5, { dir: 2.0 }); });   // chest hair
    S.save(); S.translate(0.5 - (fly ? 0.05 : 0) - flex * 0.02, (fly ? -0.72 : still ? -0.68 : -0.655) + (still ? sin(t * 0.3) * 0.008 : flex * 0.015)); S.rotate(-0.04 - roar * (fly ? 0.16 : 0.08)); S.scale(1.2); catHead(s, o, C); S.restore();
    S.translate(0, -lift);
  }
  const catKey = (n, s, o) => [n, round(s), q((o.run || 0) % 1, 8), o.pounce ? 1 : 0, o.stand ? 1 : 0, q(o.roar === undefined ? 0.5 : o.roar, 3), o.stand ? floor((o.t || 0) / 4) % 5 : 0, q(o.rot || 0, 12), q(o.stretch || 1, 12)].join();
  function cat(name, C, s, o) {
    o = o || {}; const w = s * 2.3 + 12, h = s * 1.5 + 12;
    return S.get(catKey(name, s, o), w, h, s * 1.18 + 6, s * 1.24 + 6, () => { if (o.rot) S.rotate(o.rot); const k = o.stretch || 1; S.scale(s * k, s / Math.sqrt(k)); const oo = Object.assign({}, o); oo.t = o.stand ? floor((o.t || 0) / 4) % 5 * 4 : 0; oo.run = q((o.run || 0) % 1, 8); oo.roar = q(o.roar === undefined ? 0.5 : o.roar, 3); catBody(s, oo, C); }, o.mono ? { mono: o.mono } : undefined);
  }
  B.tiger = (s, o) => cat('tiger', TIGER, s, o);
  B.catBody = catBody; B.catHead = catHead; B.TIGER = TIGER;

  // ================= birds of prey: every feather is laid on its own =================
  Object.assign(F, {
    slate: { kind: 'plain', ramp: ['#080c20', '#131f48', '#213873', '#355a9f', '#5b86c8', '#a5c6ee', '#e8f4ff'] },
    slateMid: { kind: 'plain', ramp: ['#080c20', '#131f48', '#213873', '#355a9f', '#4c78bc', '#6f9cd6'] },
    slateBody: { kind: 'scale', len: 5, amp: 0.9, ramp: ['#080c20', '#131f48', '#213873', '#355a9f', '#5b86c8', '#a5c6ee'] },
    tipDark: { kind: 'plain', ramp: ['#080c20', '#0a1230', '#111c42', '#1b2c5c', '#2c4680', '#4a6eb0'] },
    snow: { kind: 'plain', ramp: ['#1c2038', '#59658a', '#98a6c4', '#cfdaea', '#f2f7ff', '#ffffff'] },
    snowDown: { kind: 'fur', len: 4, ramp: ['#1c2038', '#59658a', '#98a6c4', '#cfdaea', '#f2f7ff', '#ffffff'] },
    horn: { kind: 'plain', ramp: ['#2a1404', '#7a4408', '#c17d0c', '#f2b32a', '#ffe07a', '#fff6cc'] },
    claw: { kind: 'plain', ramp: ['#08060a', '#1c1822', '#3a3444', '#6a6276', '#aaa4b4'] }
  });
  const lerp3 = (a, d, m, u) => (a < 0 ? m + (d - m) * -a : m + (u - m) * a), DEG = PI / 180;
  // one wing: a -1 pressed down, 0 level, 1 raised; sweep 0-1 folded back for the stoop. C: { quill, tip, cover, down }
  function wing(sx, sy, L, a, sweep, far, C, z) {
    const mx = (v, w) => v + (w - v) * sweep, d = far ? -0.24 : 0, lean = far ? lerp3(a, -16, 22, 30) * (1 - sweep * 0.7) : 0;   // the far wing leans ahead of the near one
    const t1 = (mx(lerp3(a, 118, 176, 246), 236) + lean) * DEG, t2 = (mx(lerp3(a, 78, 200, 300), 330) + lean) * DEG, p0 = (mx(lerp3(a, 92, 196, 280), 192) + lean) * DEG, p1 = (mx(lerp3(a, 160, 158, 206), 184) + lean) * DEG, s1 = (mx(lerp3(a, 186, 138, 172), 178) + lean * 0.6) * DEG, fs = 1 - 0.2 * (1 - abs(a)) * (1 - sweep);
    const E = [sx + cos(t1) * L * 0.3 * fs, sy + sin(t1) * L * 0.3 * fs], W = [E[0] + cos(t2) * L * 0.36 * fs * mx(1, 0.8), E[1] + sin(t2) * L * 0.36 * fs * mx(1, 0.8)];
    const NP = 8, NS = 7;
    for (let i = 0; i < NS; i++) { const u = i / (NS - 1), x = W[0] + (E[0] - W[0]) * u * 1.15, y = W[1] + (E[1] - W[1]) * u * 1.15, an = p1 + (s1 - p1) * u; S.feather(C.quill, x, y, an, L * (0.5 - u * 0.12) * fs, L * 0.055, { dark: d - 0.04 - (i & 1) * 0.05, tip: C.tip, tipAt: 0.68, z: z - 1 }); }
    for (let i = NP - 1; i >= 0; i--) { const u = i / (NP - 1), an = p0 + (p1 - p0) * u, l = L * (0.8 - u * u * 0.28 - (i === 0 ? 0.08 : 0)) * mx(fs, 1.12); S.feather(C.quill, W[0], W[1], an, l, L * (0.052 - u * 0.004), { dark: d + 0.03 - (i & 1) * 0.06, tip: C.tip, tipAt: 0.58, z, bend: (a > 0 ? -0.04 : 0.04) * (1 - sweep) }); }
    // three rows of coverts over the roots, then the down along the leading edge
    for (let r = 0; r < 3; r++) { const n = 9 - r, l = L * (0.27 - r * 0.06); for (let i = 0; i < n; i++) { const u = i / (n - 1), hand = u < 0.34, v = hand ? u / 0.34 : (u - 0.34) / 0.66, x = hand ? W[0] + cos(p0) * L * 0.1 * (1 - v) : W[0] + (E[0] - W[0]) * v * 1.1, y = hand ? W[1] + sin(p0) * L * 0.1 * (1 - v) : W[1] + (E[1] - W[1]) * v * 1.1, an = hand ? p0 + (p1 - p0) * v * 0.8 + 0.1 : p1 * (1 - v) + s1 * v; S.feather(C.cover, x, y, an, l, L * 0.045, { dark: d + 0.06 + r * 0.07 - (i & 1) * 0.05, z: z + 1 + r }); } }
    S.group(C.down, { sm: 2, dark: d + 0.02, z: z + 5, sd: 71, line: false }, () => { S.cap(sx, sy, L * 0.075, E[0], E[1], L * 0.06); S.cap(E[0], E[1], L * 0.06, W[0], W[1], L * 0.045); S.cap(W[0], W[1], L * 0.045, W[0] + cos(p0) * L * 0.1, W[1] + sin(p0) * L * 0.1, L * 0.02); });
  }
  B.wing = wing;
  const talon = (x, y, k, a, far, C, open) => {   // a scaled foot: two toes ahead, one behind, each ending in a black hook
    S.save(); S.translate(x, y); S.rotate(a); const d = far ? -0.28 : 0, sp = 0.3 + open * 0.42, zz = far ? -9 : 9;
    S.group(C.leg, { sm: 1.5, dark: d, z: zz }, () => { S.cap(-0.2 * k, 0, 0.05 * k, 0, 0, 0.055 * k); for (const q of [-1, 1]) S.cap(0, 0, 0.05 * k, cos(q * sp) * 0.18 * k, sin(q * sp) * 0.18 * k, 0.036 * k); S.cap(0, 0, 0.045 * k, -0.06 * k, 0.12 * k, 0.034 * k); });
    S.group(C.claw || F.claw, { sm: 0, dark: d, z: zz + 1 }, () => { for (const q of [-1, 1]) { const c = cos(q * sp), n = sin(q * sp); S.cap(c * 0.17 * k, n * 0.17 * k, 0.036 * k, c * 0.27 * k, n * 0.27 * k + 0.07 * k, 0.5); } S.cap(-0.06 * k, 0.12 * k, 0.034 * k, -0.02 * k, 0.23 * k, 0.5); });
    S.restore();
  };
  B.talon = talon;
  const EAGLE = { quill: F.slate, tip: F.tipDark, cover: F.slateMid, down: F.slateBody, body: F.slateBody, head: F.snowDown, tail: F.snow, beak: F.horn, leg: F.horn, eye: '#ffc93a' };
  function raptorHead(k, o, C) {   // (0, 0) the middle of the skull
    const op = o.scream ? 1 : 0;
    S.group(C.head, { sm: k * 0.05, tuft: C.notuft ? 0 : k * 0.07, sd: 81, z: 6 }, () => { S.cap(-0.2 * k, 0.09 * k, 0.12 * k, -0.02 * k, 0, 0.125 * k, { dir: 2.7 }); S.ell(0.02 * k, -0.005 * k, 0.14 * k, 0.115 * k, -0.1, { dir: 2.9 }); });
    S.save(); S.translate(0.1 * k, 0.045 * k); S.rotate(op * 0.5); S.group(C.beak, { sm: 1, dark: -0.25, z: 6 }, () => S.cap(0, 0.012 * k, 0.03 * k, 0.115 * k, 0.012 * k, 0.014 * k)); if (op) S.poly([[0, -0.02 * k], [0.12 * k, -0.005 * k], [0.02 * k, 0.012 * k]], '#a02a34'); S.restore();
    S.group(C.beak, { sm: 1.2, z: 8 }, () => { if (C.straight) { S.cap(0.09 * k, 0.0, 0.06 * k, 0.24 * k, 0.012 * k, 0.034 * k); S.cap(0.24 * k, 0.012 * k, 0.034 * k, 0.33 * k, 0.035 * k, 0.012 * k); return; } S.cap(0.1 * k, -0.012 * k, 0.062 * k, 0.21 * k, 0.0, 0.045 * k); S.cap(0.21 * k, 0.0, 0.045 * k, 0.252 * k, 0.062 * k, 0.018 * k); });   // deep, hooked (a crow's: long and straight)
    const bk = C.beak.ramp; if (!C.straight) S.poly([[0.236 * k, 0.05 * k], [0.268 * k, 0.05 * k], [0.246 * k, 0.12 * k]], bk[2]); if (k > 24) S.px(0.15 * k, -0.022 * k, bk[0]);
    if (k > 20) S.ln([[0.1 * k, 0.038 * k], [0.2 * k, 0.042 * k]], bk[1]); if (C.mask) S.poly([[0.03 * k, -0.02 * k], [0.09 * k, -0.01 * k], [0.05 * k, 0.12 * k], [0.02 * k, 0.1 * k]], C.mask);
    S.poly([[-0.03 * k, -0.075 * k], [0.13 * k, -0.045 * k], [0.12 * k, -0.005 * k], [0.0, -0.03 * k]], '#0c1022'); if (k > 22) { S.poly([[0.045 * k, -0.045 * k], [0.105 * k, -0.03 * k], [0.09 * k, -0.005 * k], [0.05 * k, -0.018 * k]], C.eye); if (k > 40) S.px(0.08 * k, -0.026 * k, '#120a08'); } else S.px(0.075 * k, -0.02 * k, C.eye);   // brow and eye
    if (k > 22) S.ln([[-0.05 * k, -0.085 * k], [0.14 * k, -0.052 * k]], C.head.ramp[C.head.ramp.length - 1]);
  }
  B.raptorHead = raptorHead;
  function raptor(s, o, C) {   // (0, 0) the middle of its body, facing right
    const a = o.wing !== undefined ? o.wing : sin((o.flap || 0) * PI * 2), sw = c1(o.sweep || 0), tal = c1(o.talons || 0), k = s * 1.3, L = s * (C.span || 1.42);
    if (C.under) C.under(s, o);
    wing(0.1 * s, -0.1 * s, L, a * 0.94, sw, true, C, -20);
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; S.feather(C.tail, -0.26 * s, 0.03 * s, PI - u * (0.34 - sw * 0.22) + 0.1, s * (0.6 - abs(u) * 0.06), s * 0.06, { dark: 0.04 - (i & 1) * 0.1, tip: C.tailTip, z: -6 + (3 - abs(i - 3)) }); }   // the tail fan
    if (tal > 0.05) { for (const f of [true, false]) { const x = (f ? 0.12 : 0.0) * s, y = 0.1 * s, ax = x + 0.2 * s * tal, ay = y + 0.2 * s * tal; S.group(C.body, { sm: 2, tuft: s * 0.05, dark: f ? -0.25 : -0.06, sd: 91, z: f ? -8 : 4 }, () => S.cap(x, y, 0.1 * s, x + 0.12 * s * tal, y + 0.13 * s * tal, 0.055 * s)); talon(ax + 0.05 * s, ay + 0.02 * s, k * 0.95, 0.5, f, C, 1); } }
    S.group(C.body, { sm: s * 0.08, tuft: C.notuft ? 0 : s * 0.03, sd: 95, z: 0, pat: C.bars && s > 20 ? (x, y, t, px, py) => { const f = (x / s) * 9 + sin(y / s * 9) * 0.35; return y > -0.06 * s && f - floor(f) < 0.32 ? [C.bars[0], 0.12] : 0; } : null }, () => { S.cap(-0.28 * s, 0.03 * s, 0.09 * s, 0.02 * s, 0.01 * s, 0.19 * s, { dir: PI }); S.cap(0.02 * s, 0.01 * s, 0.19 * s, 0.24 * s, -0.09 * s, 0.13 * s, { dir: 2.8 }); });
    S.save(); S.translate(0.38 * s, -0.17 * s); S.rotate(o.head || 0);
    if (C.crest) for (let i = 0; i < 4; i++) S.feather(i & 1 ? C.tip : C.quill, -0.05 * k, (-0.08 + i * 0.012) * k, PI + 0.62 - i * 0.2 + sin((o.v || 0) * 1.05 + i) * 0.1, k * (0.46 - i * 0.05), k * 0.05, { bend: 0.12, tip: C.tip, tipAt: 0.5, z: 3 + i, dark: 0.1 });
    if (C.spikes) S.group(C.tip, { sm: 0, z: 3 }, () => { for (let i = 0; i < 4; i++) { const an = PI + 0.75 - i * 0.24, l = k * (0.36 - i * 0.05), x = -0.03 * k - i * 0.02 * k, y = (-0.1 + i * 0.03) * k; S.cap(x, y, k * 0.028, x + cos(an) * l, y + sin(an) * l, 0.5); } });
    raptorHead(k, o, C); S.restore();
    wing(0.06 * s, -0.12 * s, L, a, sw, false, C, 22);
  }
  function bird(name, C, s, o) {
    o = o || {}; const a = o.wing !== undefined ? o.wing : sin(round((o.flap || 0) * 10) / 10 * PI * 2), w = s * 4 + 10, h = s * (C.span || 1.42) * 3.2 + 10, oo = Object.assign({}, o, { wing: q(a, 6) });
    return S.get([name, round(s), oo.wing, q(o.sweep || 0, 4), q(o.talons || 0, 2), o.scream ? 1 : 0, q(o.rot || 0, 8), q(o.head || 0, 6), o.v || 0].join(), w, h, w / 2, h / 2, () => { if (o.rot) S.rotate(q(o.rot, 8)); raptor(s, oo, C); }, o.mono || C.edge ? { mono: o.mono, edge: C.edge } : undefined);
  }
  EAGLE.tailTip = F.slate;
  B.eagle = (s, o) => bird('eagle', EAGLE, s, o); B.bird = bird; B.EAGLE = EAGLE;

  // ================= the tortoise: a domed shell of ringed plates =================
  Object.assign(F, {
    jade: { kind: 'plain', ramp: ['#04140e', '#0c3324', '#175a3a', '#2c8a50', '#55bd6e', '#a4ec9c', '#eaffd8'] },
    jadeRim: { kind: 'plain', ramp: ['#04140e', '#123a2a', '#28604a', '#4a8f6c', '#86c79a', '#d2f5cc'] },
    seam: { kind: 'plain', ramp: ['#04140e', '#061a12', '#0a2a1c', '#103c28', '#185238'] },
    spike: { kind: 'bone', ramp: ['#1a1c10', '#5c5a34', '#9c9358', '#d6cb8c', '#fbf3c8', '#ffffff'] },
    hide: { kind: 'scale', len: 4, ramp: ['#0e160c', '#2c3c20', '#4c6232', '#728a48', '#a0b468', '#cfdc98'] }
  });
  // the plates of a shell seen from above, in a unit circle: one in the middle, a ring of six, then the rim
  const PLATES = [[0, 0]].concat(Array.from({ length: 6 }, (_, i) => [cos((i * 60 + 30) * DEG) * 0.56, sin((i * 60 + 30) * DEG) * 0.56]));
  const hexD = (x, y) => max(abs(x) * 0.866 + abs(y) * 0.5, abs(y));   // 0 at the middle of a plate, about 0.28 at its edge
  const shellPat = (r, rot, rune) => { const ca = cos(-rot), sa = sin(-rot); return (x, y) => {
    const X = x / r, Y = y / r, u = X * ca - Y * sa, v = X * sa + Y * ca, rr = Math.hypot(u, v);
    if (rr > 0.84) { const a = (Math.atan2(v, u) / PI / 2 + 1) * 14, f = a - floor(a); return f < 0.12 || rr < 0.87 ? [F.seam, 0] : [F.jadeRim, f < 0.5 ? 0.12 : -0.08]; }
    let b = 9, bi = 0, b2 = 9; for (let i = 0; i < 7; i++) { const d = hexD(u - PLATES[i][0], v - PLATES[i][1]); if (d < b) { b2 = b; b = d; bi = i; } else if (d < b2) b2 = d; }
    if (b2 - b < 0.055) return [F.seam, 0.1]; const ring = (b * 19) % 1; if (rune && bi === 0) { const q0 = u * 7.5 + v * 1.2, fr = q0 - floor(q0); if (abs(u) < 0.2 && abs(v) < 0.17 && fr < 0.36) return ['#', 0]; }
    return (ring < 0.3 ? -0.16 : 0.03) + (0.26 - b) * 0.9 + (S.h2(bi, 3) - 0.5) * 0.14;   // growth rings, a boss in the middle of each plate
  }; };
  B.shell = (r, o) => {
    o = o || {}; const n = 24, rot = ((round((o.rot || 0) / (PI * 2) * n) % n) + n) % n / n * PI * 2, w = r * 3.6 + 8;
    return S.get(['shell', round(r), round(rot * 100)].join(), w, w, w / 2, w / 2, () => {
      for (let i = 0; i < 12; i++) { const a = rot + i / 12 * PI * 2, l = r * (i % 2 ? 1.34 : 1.62), c = cos(a), d = sin(a); S.group(F.spike, { z: -30, sm: 0, sd: i }, () => S.cap(c * r * 0.86, d * r * 0.86, r * (i % 2 ? 0.13 : 0.17), c * l, d * l, 0.6)); }   // horn spikes round the rim
      const pat = shellPat(r, rot, true);
      S.group(F.jade, { sm: 0, pat: (x, y, t) => { const v = pat(x, y); return v && v[0] === '#' ? [F.jadeRim, 0.5] : v; } }, () => S.ell(0, 0, r, r, 0, { h: 0.62 }));
      for (let i = 1; i < 7; i++) { const a = rot + (i * 60 - 30) * DEG, c = cos(a) * r * 0.56, d = sin(a) * r * 0.56; S.group(F.spike, { z: r * 0.5, sm: 0, sd: 20 + i }, () => S.cap(c, d, r * 0.1, c * 1.34, d * 1.34 - r * 0.1, 0.5)); }
    }, o.mono ? { mono: o.mono } : undefined);
  };
})();
