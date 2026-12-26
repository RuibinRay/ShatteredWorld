'use strict';
// Shattered Worlds — the heroes who fight with beasts, stone, ice and water hit like them (2026-12-26, the user: "make every
// skill improve if needed like animal looking ... hair and other elements match, some of skills look heavier, and the
// weight, and then the texture and the quality"). For these heroes the flat badge that js/skill-show.js dropped on the
// target is replaced by what would really be left there, sculpted like the animals themselves (js/sculpt.js):
//   TEAR    four furrows ripped open, the claws still in them, tufts of the coat flying     (Kova's tiger, Brann's bear)
//   JAWS    two rows of teeth slamming shut: fangs, shark's teeth, stone, lightning, fire   (tiger, wolf, shark, dragon, serpent)
//   GRIP    a scaled foot with black hooks closing from above, then torn away               (eagle, falcon, phoenix, roc)
//   HORNS   two horns driven in and up                                                      (the winged bull)
//   CRASH   the floor breaks: slabs thrown up on edge, rubble, dust                         (tortoise, landslide, rocks)
//   CROWN   a crown of water (or mud) thrown up round them                                  (shark out of the floor, frogs)
//   SHARDS  a burst of ice crystals that stands for a moment, then breaks                   (falcon, frost)
//   BOLTS   lightning into the ground, running out along the floor                          (the storm wolf)
//   BLAZE   a rolling ball of fire                                                          (the phoenix)
//   PECK    crows diving in from every side                                                 (the murder)
// The big skills are announced by the beast itself, looming behind the shoulders, and what falls to the floor afterwards
// is fur, feathers, stone, ice or water, never a badge. Draw-only: no timing, hit box, damage, state or random number.
(function () {
  const SW = window.SW, S = SW.sculpt, B = SW.beasts; if (!S || !B || !B.rock || !B.phoenix) return;
  const F = B.F, { h2, vn } = S, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), out = v => { v = c1(v); return 1 - (1 - v) * (1 - v) * (1 - v); };
  const W = SW.wild = { on: true };
  const ids = new Map(), nm = o => { let v = ids.get(o); if (v === undefined) { v = ids.size; ids.set(o, v); } return v; };
  const get = (key, w, h, ox, oy, fn, white, o) => S.get('W' + key, w, h, ox, oy, fn, white ? { mono: '#ffffff' } : o);

  Object.assign(F, {
    mudW: { kind: 'skin', amp: 1.1, ramp: ['#140c06', '#33220f', '#56401f', '#7c6034', '#a88650', '#d4b67e', '#f6e6be'] },
    sea: { kind: 'skin', amp: 1.3, ramp: ['#04142e', '#0a3468', '#12609c', '#2493cc', '#5cc8ec', '#b4f0fc', '#ffffff'] },
    seaD: { kind: 'skin', amp: 1.1, ramp: ['#04142e', '#08264e', '#0c447a', '#1470a8', '#3098cc', '#74d0ec'] },
    foam: { kind: 'plain', ramp: ['#0c447a', '#5cc8ec', '#a8ecfa', '#e0fcff', '#ffffff', '#ffffff'] },
    pyre: { kind: 'plain', ramp: ['#4a0a04', '#8e1a06', '#c8340a', '#ee5c0e', '#ff8a1c', '#ffb834', '#ffe27a', '#fffad0', '#ffffff'] },
    smoke: { kind: 'plain', ramp: ['#1c1012', '#2e1e1e', '#443030', '#5e4640', '#7e6052', '#a0826a'] },
    gumD: { kind: 'skin', amp: 1.2, ramp: ['#10040a', '#240a12', '#3e121c', '#5c1c28', '#7e2c38'] },
    dust: { kind: 'plain', ramp: ['#4a3e30', '#5c4e3c', '#74644c', '#8e7c5e', '#a89674', '#c2b08c', '#dccca8'] },
    dustJ: { kind: 'plain', ramp: ['#2c3c26', '#3a4c32', '#4c6240', '#647a52', '#80966a', '#a0b284', '#c4d4a6'] },
    dustC: { kind: 'plain', ramp: ['#120a20', '#1e1230', '#2e1c48', '#432a66', '#5e3e8a', '#8260b4', '#a888d8'] },
    dustV: { kind: 'plain', ramp: ['#24204a', '#342e64', '#484080', '#6058a0', '#807cc0', '#a8a6dc', '#d6d4f6'] },
    dustI: { kind: 'plain', ramp: ['#3a5c80', '#5078a0', '#6f98bc', '#8cb4d4', '#a6cbe6', '#c8e2f4', '#f0faff'] },
    blackfire: { kind: 'plain', ramp: ['#07040e', '#12081f', '#241040', '#40186e', '#6a2cb0', '#9c58f0', '#d0a8ff', '#ffffff'] },
    bolt3: { kind: 'plain', ramp: ['#24165c', '#5a3cd0', '#9880f8', '#d8ccff', '#ffffff', '#ffffff'] }
  });

  // ================= TEAR: furrows ripped open; they run down to the right. step 0-7 =================
  // C: { hot, lit, mid, deep, dark, claw }
  W.tear = (C, R0, n, step, sd, white) => {
    const r = round(R0), w = r * 3.5 + 12, h = r * 3.3 + 12, a = 0.78, ca = cos(a), sa = sin(a), wid = r * [0.08, 0.15, 0.175, 0.155, 0.12, 0.09, 0.065, 0.045][step], gone = [0, 0, 0, 0, 0.2, 0.46, 0.7, 0.88][step];
    return get(['tear', nm(C), r, n, step, sd % 3].join(), w, h, w / 2, h / 2, () => {
      const heads = [];
      for (let i = 0; i < n; i++) {
        const q0 = i - (n - 1) / 2, L = r * (2.9 - abs(q0) * 0.4) * (0.92 + 0.16 * h2(i, sd)), o = q0 * r * 0.4, sh = (h2(i, sd + 4) - 0.5) * r * 0.4 - q0 * r * 0.12;
        const P = (u, v) => { const l = (u - 0.5) * L + sh, c = o + v - (u - 0.5) * (u - 0.5) * r * 0.75; return [ca * l - sa * c, sa * l + ca * c]; };
        const wd = u => wid * (u < 0.6 ? 0.1 + 0.9 * Math.pow(u / 0.6, 0.8) : Math.pow(max(0, 1 - (u - 0.6) / 0.4), 0.6)) * (0.84 + 0.34 * h2(floor(u * 16), i + sd));
        const N = 24; let run = null; const runs = [];
        for (let j = 0; j <= N; j++) { const u = j / N, on = h2(floor(u * 8), i * 5 + sd) >= gone; if (on) (run = run || []).push(u); if ((!on || j === N) && run) { if (run.length > 1) runs.push(run); run = null; } }
        const strip = (U, f0, f1, c) => { const p = U.map(u => P(u, f0(u))).concat(U.slice().reverse().map(u => P(u, f1(u)))); S.poly(p, c); };
        for (const U of runs) {
          if (step === 0) { strip(U, u => -wd(u) - 1, u => wd(u) + 1, C.lit); strip(U, u => -wd(u), u => wd(u), C.hot); continue; }
          strip(U, u => -wd(u) - 1.7, u => wd(u) + 1.9, step < 3 ? C.lit : C.mid);        // the lips, torn up and catching the light
          strip(U, u => -wd(u) - 0.5, u => wd(u) + 0.4, C.dark);
          strip(U, u => -wd(u) + 0.3, u => -wd(u) * 0.05, C.deep);                         // the inner wall
          if (wid > 4) strip(U, u => -wd(u) + 0.3, u => -wd(u) * 0.62, C.mid);
          if (step < 3) strip(U.filter(u => u > 0.12), u => wd(u) + 0.2, u => wd(u) + 1.3, C.hot);   // the near lip, still hot
        }
        heads.push(P(1, 0));
      }
      if (step < 3 && C.claw) heads.forEach((p, i) => {   // the claws that did it, dragged on out of the wound
        const k = r / 22, d = step * 3.4; S.group(C.claw, { sm: 0, z: 12, sd: i }, () => { const x = p[0] - 3 * k + ca * d, y = p[1] - 4 * k + sa * d; S.cap(x - 5 * k, y - 6 * k, 3.1 * k, x + 1 * k, y - 0.5 * k, 2.6 * k); S.cap(x + 1 * k, y - 0.5 * k, 2.6 * k, x + 3.4 * k, y + 6.4 * k, 0.7); });
      });
    }, white);
  };

  // ================= JAWS: open (0) to shut (1) =================
  // T: { kind, tooth, gum, back }
  const fang = (M, x, y, l, w, up, z, dark, sd) => S.group(M, { sm: 0, z, dark, sd }, () => { S.cap(x, y, w, x + w * 0.1, y + up * l * 0.5, w * 0.72); S.cap(x + w * 0.1, y + up * l * 0.5, w * 0.72, x - w * 0.35, y + up * l, 0.45); });
  W.jaws = (T, R0, shut, loose, sd, white) => {
    const r = round(R0), H = r * 0.6, gap = (1 - shut) * r * 0.95, w = r * 2.9 + 16, h = r * 3.4 + 20;
    return get(['jaws', T.kind, r, round(shut * 5), round(loose * 6), sd % 3].join(), w, h, w / 2, h / 2, () => {
      const n = T.kind === 'shark' ? 9 : T.kind === 'volt' || T.kind === 'fire' ? 6 : 8, arch = (x, up) => up * -(H * (1 - shut * (T.kind === 'shark' ? 0.16 : 0.3)) * Math.sqrt(max(0.04, 1 - x * x * 0.86)) + gap * (1 - x * x * 0.35));   // the gum line at x (-1..1), up 1 the upper jaw
      const fall = i => (loose && h2(i, sd + 9) < loose ? null : loose * 7 * (0.4 + h2(i, sd)));
      for (const up of [1, -1]) {
        const zz = up > 0 ? 4 : 0;
        // the far side of the arch: smaller, darker teeth seen behind
        if (T.kind !== 'volt' && T.kind !== 'fire') for (let i = 0; i < n - 2; i++) { const f = fall(i + 40 + up); if (f === null) continue; const x = (i + (up > 0 ? 0.5 : 0.1)) / (n - 2.6) * 1.5 - 0.72; tooth(T, x * r * 0.86, arch(x, up) * 0.96 - up * f, r * 0.42, r * 0.09, up, -10 + zz, -0.42, i, r); }
        // the gum
        if (T.gum && loose < 0.5) S.group(T.gum, { sm: 1.5, z: zz - 2, dark: up > 0 ? 0 : -0.1, sd: 5 + up }, () => { for (let i = 0; i < 9; i++) { const x0 = i / 4.5 - 1, x1 = (i + 1) / 4.5 - 1; S.cap(x0 * r, arch(x0, up) - up * r * 0.01, r * 0.075 * (1.15 - x0 * x0 * 0.5), x1 * r, arch(x1, up) - up * r * 0.01, r * 0.075 * (1.15 - x1 * x1 * 0.5)); } });
        for (let i = 0; i < n; i++) {
          const f = fall(i + (up > 0 ? 0 : 20)); if (f === null) continue; const x = ((i + 0.5) / n * 2 - 1) * (up > 0 ? 0.97 : 0.86);
          const big = T.kind === 'shark' ? 1 - abs(x) * 0.35 : abs(abs(x) - (up > 0 ? 0.62 : 0.42)) < 0.13 ? 1.5 : abs(x) < 0.4 ? 0.8 : 0.74, l = H * (0.92 * big) * (T.kind === 'serpent' && big > 1 ? 1.12 : 1), wd = r * (big > 1 ? 0.125 : 0.088) * (1 - abs(x) * 0.12);
          tooth(T, x * r, arch(x, up) - up * f, l, wd, up, zz + (big > 1 ? 2 : 0), (abs(x) > 0.75 ? -0.14 : 0) + (up > 0 ? 0 : -0.06), i + 3, r);
        }
      }
    }, white);
  };
  function tooth(T, x, y, l, w, up, z, dark, i, r) {
    if (T.kind === 'shark') { S.group(T.tooth, { sm: 0, z, dark, sd: i }, () => S.slab([[x - w * 1.5, y], [x - w * 0.9, y + up * l * 0.42], [x + w * 0.5, y + up * l], [x + w * 0.9, y + up * l * 0.5], [x + w * 1.6, y]], w, w * 1.1)); if (r > 24 && dark > -0.3) S.shade([[x - w * 1.0, y + up * l * 0.3], [x + w * 0.4, y + up * l * 0.9]], -0.16); return; }
    if (T.kind === 'volt') { const k = h2(i, 7) > 0.5 ? 1 : -1; S.group(T.tooth, { sm: 0, z, dark, sd: i }, () => { S.cap(x, y, w * 1.1, x + k * w * 0.9, y + up * l * 0.36, w * 0.8); S.cap(x + k * w * 0.9, y + up * l * 0.36, w * 0.85, x - k * w * 0.7, y + up * l * 0.62, w * 0.6); S.cap(x - k * w * 0.7, y + up * l * 0.62, w * 0.6, x + k * w * 0.2, y + up * l * 1.12, 0.45); }); return; }
    if (T.kind === 'stone') { S.group(T.tooth, { sm: 0, z, dark, sd: i, pat: X => (X > x + w * 0.1 ? -0.16 : 0.04) }, () => S.slab([[x - w * 1.35, y - up * 2], [x - w * 0.8, y + up * l * 0.55], [x + (h2(i, 3) - 0.5) * w, y + up * l * 1.05], [x + w * 0.7, y + up * l * 0.5], [x + w * 1.35, y - up * 2]], w, w * 1.4, { dir: PI / 2 })); return; }
    if (T.kind === 'fire') { S.group(T.tooth, { sm: 1, z, dark, sd: i }, () => { S.cap(x, y, w * 1.25, x + w * 0.5, y + up * l * 0.55, w * 0.95); S.cap(x + w * 0.5, y + up * l * 0.55, w * 0.95, x - w * 0.6, y + up * l * 1.12, 0.5); }); return; }
    fang(T.tooth, x, y, l, w, up, z, dark, i);
  }

  // what a bite leaves: two crescents of punctures. step 0-7
  W.bite = (C, R0, step, sd) => {
    const r = round(R0), w = r * 2.8 + 10, h = r * 2.6 + 10, k = [1.1, 1.1, 1, 0.92, 0.8, 0.66, 0.5, 0.34][step], gone = [0, 0, 0, 0.1, 0.25, 0.45, 0.66, 0.86][step];
    return get(['bite', nm(C), r, step, sd % 3].join(), w, h, w / 2, h / 2, () => {
      for (const up of [1, -1]) for (let i = 0; i < 6; i++) {   // two short rows of punctures, dark and wet: no bright rims
        if (h2(i + up * 9, sd) < gone) continue; const x = (i / 2.5 - 1) * 0.8, X = x * r * 0.94, Y = -up * r * (0.24 + 0.42 * Math.sqrt(max(0, 1 - x * x * 0.86))), a = Math.atan2(Y, X * 0.55), big = abs(abs(x) - 0.62) < 0.2 ? 1.5 : 0.9, l = r * 0.15 * big * k, wd = r * 0.066 * big * k, c = cos(a), s = sin(a);
        const P = (m, n) => Array.from({ length: 8 }, (_, j) => { const b = j / 8 * PI * 2, u = cos(b) * (l + m), v = sin(b) * (wd + n); return [X + c * u - s * v, Y + s * u + c * v]; });
        S.poly(P(1.1, 0.9), C.dark); S.poly(P(0, 0), C.deep); if (wd > 0.9) S.poly(P(-l * 0.35, -wd * 0.4).map(p => [p[0] + 0.4, p[1] + 0.7 * up]), C.mid); if (up > 0 && step > 0 && h2(i, sd + 4) > 0.45) S.ln([[X, Y + l * 0.4], [X, Y + l + 2 + step * 1.2]], C.deep, 1);
      }
    });
  };

  // ================= GRIP: the foot of a great bird, seen side on, closing round them. close 0-1 =================
  W.grip = (C, R0, close, white) => {
    const r = round(R0), w = r * 3.2 + 14, h = r * 4.6 + 14;
    return get(['grip', nm(C), r, round(close * 4)].join(), w, h, w / 2, h * 0.66, () => {
      const top = -r * 1.05, k = 1 - close; const toe = (x0, y0, a0, bend, len, wd, z, dark, sd) => {   // three joints and a hook, curling in
        let x = x0, y = y0, a = a0; const p = [[x, y]]; for (let i = 0; i < 3; i++) { x += cos(a) * len * (0.42 - i * 0.05); y += sin(a) * len * (0.42 - i * 0.05); p.push([x, y]); a += bend * (0.75 + i * 0.25); }
        S.group(C.leg, { sm: 1.2, z, dark, sd }, () => { for (let i = 0; i < 3; i++) { S.cap(p[i][0], p[i][1], wd * (1 - i * 0.12), p[i + 1][0], p[i + 1][1], wd * (0.86 - i * 0.1)); S.ell(p[i + 1][0], p[i + 1][1], wd * (1.02 - i * 0.1), wd * (0.92 - i * 0.1), a); } });
        const q = [x + cos(a) * len * 0.24, y + sin(a) * len * 0.24], b = a + bend * 0.7; S.group(C.claw || F.claw, { sm: 0, z: z + 1, dark, sd: sd + 3 }, () => { S.cap(x, y, wd * 0.72, q[0], q[1], wd * 0.5); S.cap(q[0], q[1], wd * 0.5, q[0] + cos(b) * len * 0.26, q[1] + sin(b) * len * 0.26, 0.5); });
      };
      toe(r * 0.12, top + r * 0.1, 0.05 - k * 0.5, 1.02 - k * 0.55, r * 1.3, r * 0.135, -6, -0.26, 4);      // the far toe
      toe(-r * 0.1, top + r * 0.12, PI - 0.05 + k * 0.6, -1.12 + k * 0.6, r * 1.15, r * 0.15, 0, -0.08, 5);  // the hind toe
      S.group(C.down, { sm: 2, tuft: r * 0.2, z: 2, sd: 9, clip: (x, y) => y > top - r * (0.72 + 1.05 * h2(floor(x / 1.6), 3) * (0.55 + 0.45 * h2(floor(x), 5))) }, () => S.cap(-r * 0.1, top - r * 2, r * 0.36, 0, top - r * 0.75, r * 0.24, { dir: PI / 2 }));   // the feathered thigh, torn off into speed at the top
      S.group(C.leg, { sm: 1.5, z: 3, sd: 7 }, () => { S.cap(0, top - r * 0.85, r * 0.15, 0, top, r * 0.17); S.ell(0, top + r * 0.06, r * 0.25, r * 0.19, 0); });
      toe(r * 0.06, top + r * 0.16, 0.42 - k * 0.5, 0.98 - k * 0.55, r * 1.32, r * 0.16, 6, 0, 6);
      toe(-r * 0.02, top + r * 0.2, 1.25 - k * 0.55, 0.42 - k * 0.3, r * 1.12, r * 0.155, 8, 0.05, 8);       // the near toe, down the front
    }, white);
  };

  // ================= HORNS: driven in from the left and up. lift 0-1 =================
  W.horns = (R0, lift, white) => {
    const r = round(R0), w = r * 3.6 + 10, h = r * 3.4 + 10, q = round(lift * 5) / 5;
    return get(['horns', r, q].join(), w, h, w * 0.45, h * 0.62, () => {
      S.rotate(-q * 0.5); const ring = M => (x, y, t, px, py) => { const f = (x + y * 0.4) / r * 6.5, g = f - floor(f); return x < r * 0.35 && g < 0.26 ? -0.26 : 0; };
      const horn = (y0, z, dark, sc) => S.group(F.hornstone, { sm: 1.2, z, dark, sd: 3, pat: ring() }, () => {
        const P = [[-1.35, 0.3, 0.2], [-0.85, 0.44, 0.185], [-0.3, 0.42, 0.16], [0.25, 0.22, 0.125], [0.72, -0.12, 0.085], [1.05, -0.58, 0.03]]; for (let i = 1; i < P.length; i++) S.cap(P[i - 1][0] * r * sc, (P[i - 1][1] + y0) * r, P[i - 1][2] * r * sc, P[i][0] * r * sc, (P[i][1] + y0) * r, P[i][2] * r * sc); });
      horn(-0.42, -8, -0.24, 0.92); S.group(F.mane, { sm: 2, tuft: r * 0.5, z: 9, sd: 6 }, () => { S.ell(-r * 1.38, r * 0.16, r * 0.2, r * 0.5, 0.15, { dir: PI * 0.86 }); S.ell(-r * 1.28, r * 0.42, r * 0.17, r * 0.24, 0.3, { dir: PI * 0.7 }); }); horn(0.06, 6, 0.04, 1);
    }, white);
  };

  // ================= CRASH: the floor breaks. (0, 0) is on the floor. step 0-7 =================
  W.crash = (M, R0, step, sd, white, root) => {
    const r = round(R0), w = r * 4.6 + 16, h = r * 2.6 + 16, up = [0.72, 1, 0.96, 0.88, 0.76, 0.58, 0.36, 0.16][step];
    return get(['crash', nm(M), r, step, sd % 3, root ? 1 : 0].join(), w, h, w / 2, h - 8, () => {
      S.poly(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * PI * 2; return [cos(a) * r * 1.35 * (0.9 + 0.2 * h2(i, sd)), sin(a) * r * 0.2 + 1]; }), root && step < 5 ? '#5a1c06' : '#0c0810');   // the hole
      if (root && step < 5) S.poly(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2; return [cos(a) * r * 0.9, sin(a) * r * 0.12 + 1]; }), step < 3 ? '#ff9a3c' : '#c8500e');
      const slab = (x, wd, hh, lean, z, dark, i) => { const H = hh * up; if (H < 2) return; const tip = lean * H * 0.62; S.group(M, { sm: 0, z, dark, sd: i * 7 + sd, pat: X => (X - x > wd * 0.18 + lean * 2 ? -0.17 : 0.06) }, () => S.slab([[x - wd * 0.55, 2], [x - wd * 0.62 + tip * 0.4, -H * 0.45], [x - wd * 0.46 + tip * 1.05, -H * (h2(i, sd) > 0.5 ? 1 : 0.72)], [x + wd * (h2(i, sd) - 0.5) * 0.5 + tip * 1.1, -H * (0.86 + 0.14 * h2(i, sd + 1))], [x + wd * 0.5 + tip, -H * (h2(i, sd) > 0.5 ? 0.6 : 0.98)], [x + wd * 0.6 + tip * 0.3, -H * 0.3], [x + wd * 0.54, 2]], wd * 0.3, wd * 0.42, { dir: PI / 2 })); };
      const BK = [[-0.68, 0.62, 1.2, -0.46], [-0.06, 0.72, 1.66, -0.1], [0.6, 0.66, 1.36, 0.4]], FR = [[-1.3, 0.42, 0.82, -0.95], [-0.86, 0.36, 0.7, -0.6], [0.98, 0.4, 0.86, 0.72], [1.46, 0.36, 0.6, 1.0]], NR = [[-0.4, 0.34, 0.5, -0.4], [0.24, 0.38, 0.58, 0.2], [0.7, 0.3, 0.4, 0.5]];
      BK.forEach((q, i) => slab(q[0] * r, q[1] * r, q[2] * r * (0.86 + 0.28 * h2(i, sd)), q[3], -14, -0.2, i)); FR.forEach((q, i) => slab(q[0] * r, q[1] * r, q[2] * r * (0.86 + 0.28 * h2(i + 4, sd)), q[3], 0, 0, i + 4)); NR.forEach((q, i) => slab(q[0] * r, q[1] * r, q[2] * r * (0.8 + 0.3 * h2(i + 9, sd)), q[3], 10, 0.08, i + 9));
      for (let i = 0; i < 9; i++) { const x = (h2(i, sd + 5) * 2 - 1) * r * 1.75, z = r * (0.07 + 0.08 * h2(i, sd + 6)); S.group(M, { sm: 0, z: 16, sd: i, dark: 0.04 }, () => S.ell(x, -z * 0.4 + 1, z * 1.2, z, h2(i, 2) * 3)); }
    }, white);
  };
  // the dust it throws out to both sides. (0, 0) on the floor. step 0-7
  W.dust = (M, R0, step, sd) => {
    const r = round(R0), w = r * 6 + 10, h = r * 2.4 + 10, e = out(step / 7 * 1.15 + 0.12), th = step / 7;
    return get(['dust', nm(M), r, step, sd % 3].join(), w, h, w / 2, h - 5, () => {
      for (const d of [-1, 1]) S.group(M, { sm: r * 0.16, dark: -0.1 - th * 0.12, sd: 3 + d, cast: false, clip: (x, y) => vn(x / 4 + sd * 7, y / 3 + step * 0.5) * 0.7 + h2(floor(x), floor(y)) * 0.3 > th * 1.05 - 0.22, pat: (x, y, t, px, py) => (vn(px / 4, py / 3 + step) - 0.5) * 0.42 }, () => {
        for (let i = 0; i < 9; i++) { const u = i / 8, x = d * r * (0.3 + e * (0.5 + u * 1.75)), z = r * (0.4 - u * 0.17) * (0.72 + 0.56 * h2(i, sd + d)) * (1 - th * 0.35), y = -z * 0.62 - r * 0.5 * h2(i + 9, sd + d) * e * (1 - u * 0.6); S.ell(x, y, z * 1.2, z, 0, { h: 0.75 }); }
      });
    }, false, { lines: false, edge: false });
  };

  // ================= CROWN: water (or mud) thrown up in a ring. (0, 0) on the floor. step 0-7 =================
  W.crown = (M, M2, R0, step, sd, white, low) => {   // low: mud, thrown up in clods and not in jets
    const r = round(R0), w = r * 4.4 + 12, h = r * 3.6 + 12, up = [0.62, 1, 1.12, 1.06, 0.86, 0.58, 0.32, 0.14][step], wide = [0.72, 0.86, 0.97, 1.06, 1.14, 1.22, 1.3, 1.36][step], thin = [1.15, 1, 0.9, 0.78, 0.66, 0.56, 0.5, 0.42][step];
    return get(['crown', nm(M), r, step, sd % 3, low ? 1 : 0].join(), w, h, w / 2, h - 8 - r * 0.2, () => {
      const spout = (a, back) => { const c = cos(a), s = sin(a), i = round(a * 9), x = c * r * wide, y = s * r * 0.26 * wide, H = r * (low ? 0.45 + 0.75 * h2(i, sd) : 1.15 + 0.7 * h2(i, sd)) * up * (back ? 0.92 : 0.8), lean = c * r * (0.34 + 0.3 * wide) * up, wd = r * (low ? 0.15 + 0.12 * h2(i, sd + 2) : 0.17) * thin;
        S.group(M, { sm: 2.4, z: back ? -12 : 8, dark: back ? -0.2 : 0.02, sd: i }, () => { S.cap(x, y, wd * 1.5, x + lean * 0.45, y - H * 0.55, wd * 0.95); S.cap(x + lean * 0.45, y - H * 0.55, wd * 0.95, x + lean, y - H, wd * (step < 3 ? 0.8 : 0.4)); if (step < 5) S.ell(x + lean * 1.04, y - H - (step > 2 ? r * 0.12 * (step - 2) : 0), wd * 1.05, wd * 1.15, 0); });
        if (!back && step < 6) S.group(M2, { sm: 1, z: 11, sd: i + 2 }, () => S.ell(x + lean * 1.02, y - H - (step > 2 ? r * 0.12 * (step - 2) : 0) - wd * 0.2, wd * 0.55, wd * 0.5, 0)); };
      for (let i = 0; i < 6; i++) spout(PI + 0.28 + i * 0.52, true);
      S.group(M, { sm: 3, z: 0, sd: 3, dark: -0.05 }, () => { for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, b = (i + 1) / 20 * PI * 2, z = r * 0.15 * thin * (sin(a) > 0 ? 1.15 : 0.8); S.cap(cos(a) * r * wide, sin(a) * r * 0.26 * wide, z, cos(b) * r * wide, sin(b) * r * 0.26 * wide, z); } });
      S.group(M2, { sm: 1, z: 3, sd: 4 }, () => { for (let i = 0; i < 9; i++) { const a = 0.2 + i / 9 * PI, z = r * 0.06 * (0.6 + h2(i, sd)) * thin; S.ell(cos(a) * r * wide * 1.06, sin(a) * r * 0.3 * wide, z * 2, z, 0); } });
      for (let i = 0; i < 6; i++) spout(0.24 + i * 0.52, false);
    }, white);
  };

  // ================= SHARDS: crystals bursting out of the middle; half 1: only upwards, out of the floor. step 0-7 =================
  W.shards = (M, R0, n, step, half, sd, white) => {
    const r = round(R0), w = r * 3.8 + 12, h = half ? r * 2.6 + 14 : r * 3.8 + 12, grow = [0.7, 1, 1.05, 1.05, 1, 0.86, 0.66, 0.42][step], apart = [0, 0, 0, 0, 0.16, 0.5, 0.95, 1.5][step];
    return get(['shards', nm(M), r, n, step, half ? 1 : 0, sd % 3].join(), w, h, w / 2, half ? h - 7 : h / 2, () => {
      const L = []; for (let i = 0; i < n; i++) L.push([half ? -PI * 0.94 + (i + 0.5) / n * PI * 0.88 + (h2(i, sd) - 0.5) * 0.2 : i / n * PI * 2 + (h2(i, sd) - 0.5) * 0.4, r * (0.95 + 0.75 * h2(i, sd + 3)) * grow, i]);
      L.sort((a, b) => sin(a[0]) - sin(b[0]));
      L.forEach(([a, l, i], j) => { if (h2(i, sd + 8) < apart * 0.45 - 0.1) return; const c = cos(a), s = sin(a), b = r * 0.12 + apart * r * 0.5, wd = r * (0.13 + 0.09 * h2(i, sd + 5)) * (1 - apart * 0.3), P = (u, v) => [c * (b + u * l) - s * v * wd, s * (b + u * l) + c * v * wd];
        S.group(M, { sm: 0, z: j * 2 - 8, sd: i * 3, dark: s > 0.4 ? -0.16 : 0.02, pat: (x, y) => ((y * c - x * s) > 0 ? -0.2 : 0.14) }, () => S.slab([P(0, -0.7), P(0.55, -1), P(0.8, -0.72), P(1, 0.1), P(0.72, 0.9), P(0, 0.8)], wd * 0.7, wd * 0.9, { dir: a }));
        if (step < 6) S.ln([P(0.12, -0.1), P(0.86, 0.02)], M.ramp[M.ramp.length - 1], 1, { on: true }); });
      if (step < 5) S.group(M, { sm: 0, z: 30, sd: 40 }, () => S.slab([[-r * 0.3, 0], [-r * 0.14, -r * 0.3], [r * 0.16, -r * 0.28], [r * 0.32, 0.02 * r], [r * 0.12, half ? 2 : r * 0.28], [-r * 0.18, half ? 2 : r * 0.26]], r * 0.16, r * 0.2));
    }, white);
  };

  // ================= BOLTS: down from the sky, out along the floor. (0, 0) on the floor. Another fork every step =================
  const zig = (x0, y0, x1, y1, n, amp, sd) => { const p = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; for (let i = 1; i < n; i++) { const u = i / n, o = (h2(i, sd) - 0.5) * 2 * amp; p.push([x0 + dx * u - dy / l * o, y0 + dy * u + dx / l * o]); } p.push([x1, y1]); return p; };
  const bolt = (p, w, M, z) => S.group(M, { sm: 0, z, dark: 0.1 }, () => { for (let i = 1; i < p.length; i++) { const u = i / (p.length - 1); S.cap(p[i - 1][0], p[i - 1][1], w * (1 - (i - 1) / (p.length - 1) * 0.6), p[i][0], p[i][1], w * (1 - u * 0.75)); } });
  W.bolts = (M, R0, H, step, sd, white) => {
    const r = round(R0), w = r * 5 + 10, h = H + 20, th = [1, 1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.2][step];
    return get(['bolts', nm(M), r, H, step, sd % 5].join(), w, h, w / 2, h - 10, () => {
      const s0 = sd * 7 + step * 31; if (step < 6) { const T = zig(-r * 0.7 + h2(s0, 1) * r * 1.2, -H, 0, 0, 7, r * 0.42, s0); bolt(T, r * 0.17 * th, M, 0); for (let i = 0; i < 3; i++) { const q = T[2 + i]; bolt(zig(q[0], q[1], q[0] + (h2(i, s0) - 0.5) * r * 2.6, q[1] + r * (0.7 + h2(i, s0 + 2) * 0.7), 4, r * 0.2, s0 + i), r * 0.085 * th, M, -2); } }
      for (const d of [-1, 1]) for (let i = 0; i < 2; i++) bolt(zig(0, -1, d * r * (1.1 + 1.1 * h2(i + d, s0)), -h2(i, s0 + 6) * r * 0.35 * (i + 0.4), 6, r * 0.16, s0 + i * 3 + d), r * 0.095 * th, M, -1);
      if (step < 4) S.group(M, { sm: 0, z: 4, dark: 0.3 }, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + s0, l = r * (0.32 + 0.4 * h2(i, s0)) * th; S.cap(0, -r * 0.16, r * 0.09, cos(a) * l, -r * 0.16 + sin(a) * l * 0.7, 0.4); } });
    }, white);
  };

  // ================= BLAZE: a ball of fire that rolls up into smoke. step 0-8 =================
  W.blaze = (R0, step, sd, white, FM) => {
    FM = FM || F.pyre;
    const r = round(R0), w = r * 3.8 + 12, h = r * 4 + 12, e = [0.72, 1, 1.12, 1.16, 1.14, 1.06, 0.94, 0.78, 0.55][step], cold = [0, 0, 0.06, 0.16, 0.34, 0.55, 0.76, 0.92, 1][step], up = step * r * 0.07;
    return get(['blaze', nm(FM), r, step, sd % 3].join(), w, h, w / 2, h * 0.58, () => {
      const lobe = (x, y, z, M, zz, dark, i) => S.group(M, { sm: r * 0.18, z: zz, dark, sd: i + sd, cast: false, pat: (X, Y, t, px, py) => { const q = Math.hypot(X, Y + up) / (r * e * 1.25), n = vn(px / 4 + i, py / 4 + step * 0.8) - 0.5; return M !== F.smoke ? 0.74 - q * (0.84 + cold * 0.4) + n * 0.5 - t * 0.5 : n * 0.4; } }, () => { S.ell(x, y, z, z * 0.94, 0, { h: 0.6 }); S.ell(x + z * 0.45, y - z * 0.4, z * 0.6, z * 0.58, 0, { h: 0.6 }); S.ell(x - z * 0.5, y - z * 0.22, z * 0.55, z * 0.54, 0, { h: 0.6 }); });
      if (step < 7) for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + sd, l = r * (0.85 + 0.55 * h2(i, sd)) * e, c = cos(a), s = sin(a), tl = r * 0.22 * (1 - cold * 0.6); S.group(FM, { sm: 1, z: -12, dark: -0.24 - cold * 0.3, sd: i, cast: false }, () => { S.cap(c * l * 0.5, s * l * 0.5 - up, tl, c * l + (h2(i, 5) - 0.5) * 4, s * l - up - r * 0.18, 0.5); }); }   // tongues
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.4 + sd, d = r * 0.62 * e, z = r * (0.34 + 0.16 * h2(i, sd + 2)) * (1 - cold * 0.35), M = h2(i, sd + 6) < cold ? F.smoke : FM; if (h2(i, sd + 7) < cold * 1.1 - 0.4) continue; lobe(cos(a) * d, sin(a) * d * 0.9 - up * (1 + 0.4 * h2(i, 3)), z, M, -2 + sin(a) * 3, 0, i * 5); }
      if (step < 6) lobe(0, -up * 0.8, r * (0.56 - cold * 0.3), FM, 8, 0.1 - cold * 0.3, 60);
    }, white, { lines: false });
  };

  // a breath of fire from the mouth at (0, 0) to the right, len px long. t: the flicker (8 frames of it)
  W.breath = (len, t, FM) => {
    const L = max(12, round(len / 8) * 8), f = ((floor(t) % 8) + 8) % 8, w = L + 26, h = L * 0.62 + 24; FM = FM || F.pyre;
    return get(['breath', nm(FM), L, f].join(), w, h, 8, h / 2, () => S.group(FM, { sm: 3, sd: 3, cast: false,
      clip: (x, y) => { const u = x / L; return u < 0.45 || vn(x / 6 - f * 1.5, y / 4) > (u - 0.45) * 1.25; },
      pat: (x, y, l, px, py) => { const u = x / L, q = abs(y) / (3 + L * 0.2 * Math.pow(max(0.02, u), 0.7)), n = vn(px / 7 - f * 1.5, py / 4) - 0.5, m = vn(px / 3 - f * 2, py / 2.4) - 0.5; return 0.98 - u * 0.62 - q * 0.46 + n * 0.6 + m * 0.3 - l * 0.5; } },
      () => { S.cap(0, 0, 3, L * 0.22, 0, 5 + L * 0.03); for (let i = 0; i < 9; i++) { const u = 0.2 + i / 9 * 0.8, r = (3 + L * 0.17 * Math.pow(u, 0.8)) * (0.8 + 0.4 * h2(i, f)), y = sin(i * 1.7 + f * 0.8) * L * 0.045 * u - u * u * L * 0.05; S.ell(L * u - r * 0.5, y, r * 1.25, r, 0, { h: 0.5 }); } for (let i = 0; i < 5; i++) { const x = L * (0.55 + 0.1 * i), s = i & 1 ? 1 : -1, y = s * L * 0.11 * (0.6 + 0.6 * h2(i, f + 9)); S.cap(x, y, 3.4, x + 12 + 7 * h2(i, f), y + s * 6 - 3, 0.5); } }), false, { lines: false });
  };

  // ================= the small stuff that flies: one piece, turned in 12 steps =================
  const BIT = {
    fur: (M, k) => S.group(M, { sm: 1, tuft: 3, sd: k * 9 }, () => { B.lock(-4, 0.5, -0.12, 9, 1.9, 0.5); B.lock(-3.5, -0.8, -0.35, 7, 1.4, 0.3); }),
    feather: (M, k, M2) => { S.feather(M, -7, 0.5, -0.04, 14, 2.4 + (k & 1) * 0.5, { tip: M2, tipAt: 0.62, bend: (k & 1 ? 0.1 : -0.1) }); S.ln([[-7, 0.5], [-9, 0.8]], M.ramp[4], 1); },
    chip: (M, k) => S.group(M, { sm: 0, sd: k * 5, pat: (x, y) => (y > x * 0.3 + 0.6 ? -0.2 : 0.06) }, () => { const r = 2.8 + (k % 3) * 0.8, p = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + h2(i, k), d = r * (0.75 + 0.5 * h2(k, i)); p.push([cos(a) * d * 1.2, sin(a) * d * 0.9]); } S.slab(p, r * 0.6, r * 0.8); }),
    ice: (M, k) => S.group(M, { sm: 0, sd: k * 5, pat: (x, y) => (y > 0 ? -0.2 : 0.14) }, () => { const l = 4.6 + (k % 3), w = 1.7 + (k & 1) * 0.5; S.slab([[-l, 0.2], [-l * 0.4, -w], [l * 0.5, -w * 0.7], [l, 0], [l * 0.3, w], [-l * 0.5, w * 0.8]], 1.4, 1.6); }),
    drop: (M, k) => S.group(M, { sm: 1.5, sd: k }, () => { const r = 1.9 + (k % 3) * 0.55; S.ell(0, 0, r, r, 0); S.cap(0, 0, r * 0.8, -r * 2.3, 0, 0.4); }),
    ember: (M, k) => S.group(M, { sm: 1, sd: k, dark: 0.1 }, () => { const r = 1.7 + (k % 3) * 0.5; S.cap(0, 0, r, -r * 2.8, 0.4, 0.4); }),
    spark: (M, k) => S.group(M, { sm: 0, dark: 0.15 }, () => { const p = zig(-5, 0, 5, 0, 3, 2.4, k); for (let i = 1; i < p.length; i++) S.cap(p[i - 1][0], p[i - 1][1], 0.9, p[i][0], p[i][1], 0.8); }),
    tooth: (M, k) => S.group(M, { sm: 0, sd: k }, () => { S.cap(-3, 0, 1.7, 1, -0.4, 1.3); S.cap(1, -0.4, 1.3, 4.4, 0.8, 0.4); })
  };
  // a: radians. sp = [kind, matter, second matter]
  W.bit = (sp, k, a, mono) => { const n = ((round(a / (PI * 2) * 12) % 12) + 12) % 12, kk = ((k % 4) + 4) % 4; return get(['bit', sp[0], nm(sp[1]), kk, n].join(), 28, 28, 14, 14, () => { S.rotate(n / 12 * PI * 2); BIT[sp[0]](sp[1], kk, sp[2]); }, mono); };
  // how a kind falls: 0 thrown, bounces, lies; 1 drifts down; 2 flies and goes out; 3 a drop that splashes
  const FALL = { fur: 1, feather: 1, chip: 0, ice: 0, drop: 3, ember: 2, spark: 2, tooth: 0 };
  // T frames since it broke loose, g how far the floor is below (px), n pieces
  W.scatter = (ctx, X, Y, list, T, g, n, big, sd, dir) => {
    for (let i = 0; i < n; i++) {
      const sp = list[floor(h2(i, sd + 11) * list.length * 0.999)], how = FALL[sp[0]], a0 = h2(i, sd) - 0.34, r0 = h2(i, sd + 5), k = floor(h2(i, sd + 7) * 4); let x, y, a, al = 1;
      if (how === 0) {
        const vx = a0 * 4.6 * big, vy = -2.4 - r0 * 3 * big, G1 = 0.36, H = max(4, g + 5), t1 = (-vy + Math.sqrt(vy * vy + 2 * G1 * H)) / G1, v2 = -(vy + G1 * t1) * 0.32, t2 = -2 * v2 / G1, u = min(T, t1), w = T > t1 ? min(T - t1, t2) : 0; x = vx * u + vx * 0.45 * w; y = T <= t1 ? -5 + vy * u + G1 * u * u / 2 : g - 1 + v2 * w + G1 * w * w / 2; y = min(g - 1.5, y); a = i * 1.3 + (u + w * 0.5) * (vx > 0 ? 0.27 : -0.27); al = 1 - c1((T - 38 - i * 1.5) / 10);
      } else if (how === 1) {
        const vx = a0 * 4.4, vy = -2.2 - r0 * 1.8, u = min(T, 60), y0 = -6 + vy * 6 * (1 - Math.pow(0.84, u)) + u * (0.85 + 0.35 * r0), on = y0 >= g - 1.5; y = min(g - 1.5, y0); x = vx * 8 * (1 - Math.pow(0.88, u)) + (on ? 0 : sin(u * 0.17 + i * 2) * 4.5); a = i * 1.7 + (on ? 0 : sin(u * 0.17 + i) * 0.9 + u * 0.03); al = 1 - c1((T - 40 - i * 1.5) / 10);
      } else if (how === 2) { const vx = a0 * 5.4, vy = -1.4 - r0 * 3.2, q = Math.pow(0.9, T), life = 16 + r0 * 20; if (T >= life) continue; x = vx * 9 * (1 - q); y = -6 + vy * 9 * (1 - q) + T * T * 0.014; a = sp[0] === 'ember' ? Math.atan2(vy, vx) : i + floor(T / 3) * 1.1; al = 1 - c1((T / life - 0.6) * 2.4); }
      else { const vx = a0 * 4.2, vy = -2.2 - r0 * 2.8, G1 = 0.32, H = max(4, g + 5), t1 = (-vy + Math.sqrt(vy * vy + 2 * G1 * H)) / G1; if (T >= t1) { const u = T - t1; if (u < 7) { ctx.save(); ctx.globalAlpha *= 0.9 - u * 0.12; ctx.fillStyle = sp[1].ramp[5]; const q = 2 + u; ctx.fillRect(round(X + dir * vx * t1 - q), round(Y + g - 1), q * 2, 1); if (u < 4) { ctx.fillRect(round(X + dir * vx * t1 - q), round(Y + g - 3), 1, 1); ctx.fillRect(round(X + dir * vx * t1 + q), round(Y + g - 3), 1, 1); } ctx.restore(); } continue; } x = vx * T; y = -5 + vy * T + G1 * T * T / 2; a = Math.atan2(vy + G1 * T, vx); }
      if (al > 0.02) S.blit(ctx, W.bit(sp, k, a), X + dir * x, Y + y, dir, al > 0.6 ? 1 : al);
    }
  };

  // a white star where it lands: 0 the first frame, then open and gone
  W.star = (R0, step, c) => { const r = round(R0); return get(['star', r, step, c].join(), r * 3.6 + 6, r * 3.6 + 6, r * 1.8 + 3, r * 1.8 + 3, () => { const k = [1, 1.25, 1.1, 0.7][step], p = (m, w) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2 + 0.2, d = i % 2 ? r * w : r * m * (0.8 + 0.8 * h2(i, 5)) * k; return [cos(a) * d, sin(a) * d]; }); S.poly(p(1.12, 0.42), c); S.poly(p(0.94, 0.3), '#ffffff'); }, false, { edge: false }); };

  // ================= what each hero leaves on the target: one for each of the five skills =================
  const st = (t, n) => min(n - 1, floor(t * n)), blit = S.blit, wob = rf => (rf < 12 ? (rf & 2 ? 1 : -1) : 0);
  const RIP = {
    tiger: { hot: '#ffffff', lit: '#ffdc92', mid: '#ef8426', deep: '#8c3416', dark: '#1c0a10', claw: F.ivory },
    eagle: { hot: '#ffffff', lit: '#e8f4ff', mid: '#5b86c8', deep: '#213873', dark: '#080c20', claw: F.claw },
    bear: { hot: '#ffffff', lit: '#dff0fb', mid: '#e0303a', deep: '#7c0f1a', dark: '#16060c', claw: F.iceShard },
    wolf: { hot: '#ffffff', lit: '#e0d4ff', mid: '#8a70ec', deep: '#432ea0', dark: '#0e0826', claw: F.spark },
    ice: { hot: '#ffffff', lit: '#e4fbff', mid: '#6cbcec', deep: '#1c4488', dark: '#0a1534', claw: F.iceTip },
    fire: { hot: '#ffffff', lit: '#fff0a0', mid: '#ff861c', deep: '#b42808', dark: '#240404', claw: F.fireTip },
    sea: { hot: '#ffffff', lit: '#d4f6ff', mid: '#38a8dc', deep: '#a01828', dark: '#0c0a1c', claw: F.whitebelly },
    rock: { hot: '#ffffff', lit: '#f4e0b0', mid: '#a8895a', deep: '#5c4426', dark: '#140e0a', claw: F.stoneS },
    snake: { hot: '#ffffff', lit: '#d8f4b8', mid: '#5c9a50', deep: '#7c1424', dark: '#0a140c', claw: F.ivory }
  };
  const JAW = {
    cat: { kind: 'fang', tooth: F.ivory, gum: F.gumD, rip: RIP.tiger }, bear: { kind: 'fang', tooth: F.ivory, gum: F.gumD, rip: RIP.bear }, wolf: { kind: 'fang', tooth: F.spark, gum: F.stormDark, rip: RIP.wolf }, shark: { kind: 'shark', tooth: F.whitebelly, gum: F.gumD, rip: RIP.sea },
    stone: { kind: 'stone', tooth: F.stoneS, gum: F.stoneD, rip: RIP.rock }, serpent: { kind: 'serpent', tooth: F.ivory, gum: F.gumD, rip: RIP.snake }, fire: { kind: 'fang', tooth: F.fireTip, gum: F.fireDown, rip: RIP.fire }
  };
  const ICEF = { leg: F.iceTip, claw: F.claw, down: F.iceBody };
  // every piece: (ctx, q the hit, X, Y the middle of the target, G the floor, f its side, t age 0-1, rf real frames since it landed)
  const rip = (C, n, k, flip) => (ctx, q, X, Y, G, f, t, rf) => blit(ctx, W.tear(C, q.r * (k || 1.5), n, rf < 2 ? 0 : 1 + st(t, 7), q.sd, rf < 1), X, Y, f, 1, 1, flip ? -1 : 1);
  const snap = (T, k) => (ctx, q, X, Y, G, f, t, rf) => { const R = q.r * (k || 1.35), sh = rf < 1 ? 0.2 : rf < 2 ? 0.6 : 1, go = c1((t - 0.24) * 3.6); if (t > 0.36) blit(ctx, W.bite(T.rip, R, 1 + st((t - 0.36) / 0.64, 7), q.sd), X, Y, f); if (rf >= 2 && rf < 7) blit(ctx, W.star(q.r * 1.1, rf < 4 ? 0 : rf < 6 ? 1 : 2, T.rip.lit), X, Y, f); if (go < 1) blit(ctx, W.jaws(T, R, sh, go, q.sd, false), X + wob(rf), Y - (rf < 2 ? 2 : 0), f, 1 - c1((go - 0.7) * 3)); };
  const seize = (C, RC, k) => (ctx, q, X, Y, G, f, t, rf) => { const R = q.r * (k || 1.4), up = c1((t - 0.5) * 2); if (t > 0.42) blit(ctx, W.tear(RC, q.r * 1.15, 3, 1 + st((t - 0.42) / 0.58, 7), q.sd), X, Y + 2, f); blit(ctx, W.grip(C, R, rf < 1 ? 0.25 : rf < 3 ? 0.75 : 1 - up * 0.5, rf < 1), X + wob(rf) * (up ? 0 : 1), Y - 2 - up * up * 46, f, 1 - c1((up - 0.55) * 2.4)); };
  const gore = (ctx, q, X, Y, G, f, t, rf) => { const l = out(t * 2.4); if (rf < 8) blit(ctx, W.star(q.r * 1.1, rf < 3 ? 0 : rf < 6 ? 1 : 2, '#ffd98a'), X + f * 4, Y - 2, f); blit(ctx, W.horns(q.r * 1.7, l, rf < 1), X - f * (14 - 10 * l), Y + 14 - 16 * l, f, 1 - c1((t - 0.66) * 3)); };
  const crash = (M, D, k, root) => Object.assign((ctx, q, X, Y, G, f, t, rf) => { const R = q.r * (k || 1.1), s = rf < 1 ? 0 : 1 + st(t, 7); blit(ctx, W.crash(M, R, s, q.sd, false, root), X, G, f); blit(ctx, W.dust(D, R * 1.1, st(t, 8), q.sd), X, G + 1, f, 0.82); if (rf < 5) blit(ctx, W.star(q.r * 1.15, rf < 2 ? 0 : 1, M.ramp[4]), X, min(Y + 6, G - 8), f); }, { rock: true });
  const crown = (M, M2, k, low) => (ctx, q, X, Y, G, f, t, rf) => blit(ctx, W.crown(M, M2, q.r * (k || 1.3), rf < 1 ? 0 : 1 + st(t, 7), q.sd, rf < 1, low), X, G, f, 0.94);
  const shards = (M, n, half, k, D) => (ctx, q, X, Y, G, f, t, rf) => { if (D) blit(ctx, W.dust(D, q.r, st(t, 8), q.sd), X, G + 1, f, 0.7); blit(ctx, W.shards(M, q.r * (k || 1.2), n, rf < 1 ? 0 : 1 + st(t, 7), half, q.sd, rf < 1), X, half ? G : Y, f); };
  const thunder = (H, k) => (ctx, q, X, Y, G, f, t, rf) => blit(ctx, W.bolts(F.bolt3, q.r * (k || 1.1), H, st(t, 8), q.sd + (rf >> 1) % 3, false), X, G, f);
  const blaze = (k, M) => (ctx, q, X, Y, G, f, t, rf) => blit(ctx, W.blaze(q.r * (k || 1.1), st(t, 9), q.sd, rf < 1, M), X, Y, f);
  const peck = n => (ctx, q, X, Y, G, f, t, rf) => {   // each comes in on its own line, strikes, and is gone through the far side
    for (let i = 0; i < n; i++) {
      const u = (t * 1.25 + 0.42 - i * (0.72 / n)) / 0.62; if (u <= 0 || u >= 1) continue; const a = -2.6 + (h2(i, q.sd) * 0.9 + i) * (2.5 / n) + (i & 1 ? 2.9 : 0), c = cos(a), s = sin(a) * 0.72, d = (0.62 - u) * 92, x = c * d, y = s * d - abs(d) * 0.08, dir = c > 0 ? -1 : 1, rot = Math.atan2(-s, abs(c));
      blit(ctx, B.crow(15, { wing: u < 0.55 ? 0.8 : -0.6 + (i & 1) * 0.5, scream: u > 0.4, rot: c1(rot + 0.75) * 1.5 - 0.75 }), X + f * x, Y + y, dir * f, u > 0.8 ? (1 - u) * 5 : 1);
      if (u > 0.5 && u < 0.72) blit(ctx, W.star(6 + (i & 1) * 2, u < 0.6 ? 0 : 2, '#b983ff'), X + f * c * 5, Y + s * 8, f);
    }
  };
  const all = (...L) => Object.assign((ctx, q, X, Y, G, f, t, rf) => { for (const l of L) l(ctx, q, X, Y, G, f, t, rf); }, { rock: L.some(l => l.rock) });
  W.HIT = {
    kova: [rip(RIP.tiger, 4, 1.35), seize(B.EAGLE, RIP.eagle, 1.25), crash(F.greyrock, F.dustJ, 1.15), all(rip(RIP.tiger, 4, 1.2), snap(JAW.cat, 1.1)), rip(RIP.tiger, 3, 1.3, true)],
    fenn: [thunder(58, 1.0), thunder(150, 1.35), snap(JAW.wolf, 1.2), all(thunder(120, 0.9), rip(RIP.wolf, 4, 1.15)), snap(JAW.wolf, 1.2)],
    isolde: [shards(F.iceShard, 9, 0, 1.1), shards(F.iceShard, 11, 1, 1.7, F.dustI), seize(ICEF, RIP.ice, 1.25), shards(F.iceShard, 9, 1, 1.45, F.dustI), seize(B.FALCON, RIP.ice, 1.25)],
    brakk: [shards(F.stone, 9, 0, 1.15), crash(F.stone, F.dust, 1.2, true), snap(JAW.stone, 1.25), crash(F.stone, F.dust, 1.2, true), all(crash(F.stone, F.dust, 1.05), shards(F.stoneD, 7, 0, 0.9))],
    hollis: [gore, crown(F.mudW, F.mudW, 1.25, true), crash(F.greyrock, F.dustJ, 1.35), all(crash(F.greyrock, F.dustJ, 1.15), shards(F.greyrock, 8, 0, 0.95)), snap(JAW.serpent, 1.5)],
    nami: [snap(JAW.shark, 1.25), all(crown(F.sea, F.foam, 1.0), snap(JAW.shark, 1.2)), all(crown(F.sea, F.foam, 1.15), snap(JAW.shark, 1.05)), snap(JAW.shark, 1.05), all(crown(F.sea, F.foam, 1.4), snap(JAW.shark, 1.05))],
    pyra: [blaze(1.25), blaze(1.4), blaze(1.25), blaze(1.05), all(blaze(1.0), snap(JAW.fire, 1.2))],
    brann: [rip(RIP.bear, 4, 1.5), shards(F.iceShard, 11, 1, 1.35, F.dustI), all(crash(F.greyrock, F.dustI, 1.1), rip(RIP.bear, 4, 1.1)), snap(JAW.bear, 1.1), all(crash(F.greyrock, F.dustI, 1.0), rip(RIP.bear, 4, 1.2, true))],
    corvin: [peck(4), peck(6), blaze(1.1, F.blackfire), all(blaze(0.8, F.blackfire), peck(4)), peck(7)]
  };
  // what flies off and falls
  const fur = M => ['fur', M], fe = (M, M2) => ['feather', M, M2], ch = M => ['chip', M];
  const P = {
    kova: [[fur(F.tiger), fur(F.tiger), fur(F.black), fur(F.white)], [fe(F.slate, F.tipDark), fe(F.slateMid, F.tipDark), fe(F.snow, F.snow)], [ch(F.jade), ch(F.jadeRim), ch(F.greyrock)], [fur(F.tiger), fur(F.black), fe(F.slate, F.tipDark), ch(F.jade)], [fur(F.tiger), fur(F.white), fe(F.slate, F.tipDark), ch(F.jade)]],
    fenn: [[['spark', F.bolt3]], [['spark', F.bolt3], ['spark', F.spark]], [fur(F.storm), ['spark', F.bolt3], fur(F.stormDark)], [fur(F.storm), fur(F.stormPale), ['spark', F.bolt3]], [fur(F.storm), ['spark', F.bolt3]]],
    isolde: [[['ice', F.iceShard]], [['ice', F.iceShard]], [['ice', F.iceShard], fe(F.gyr, F.gyrTip)], [['ice', F.iceShard]], [fe(F.gyr, F.gyrTip), fe(F.gyrCover, F.gyrTip), ['ice', F.iceShard]]],
    brakk: [[ch(F.stone), ch(F.stoneD)]], pyra: [[['ember', F.pyre], fe(F.fireQuill, F.fireTip), ['ember', F.pyre]]], corvin: [[fe(F.ink, F.inkTip), fe(F.ink, F.ink)]],
    hollis: [[fur(F.mane), fe(F.creamQ, F.goldTip), fur(F.bull)], [['drop', F.mudW]], [ch(F.greyrock), ch(F.shellB)], [ch(F.greyrock), fe(F.roc, F.rocTip)], [ch(F.greyrock), ch(F.moss)]],
    nami: [[['drop', F.sea], ['drop', F.foam], ['drop', F.sea], ['tooth', F.whitebelly]]],
    brann: [[fur(F.frostfur), fur(F.rime), ['ice', F.iceShard]], [['ice', F.iceShard]], [ch(F.greyrock), ['ice', F.iceShard], fur(F.frostfur)], [fur(F.frostfur), fur(F.rime)], [fur(F.frostfur), ch(F.greyrock), ['ice', F.iceShard]]]
  };
  W.breaks = (id, n) => !!(W.on && W.HIT[id] && W.HIT[id][n] && W.HIT[id][n].rock);
  W.pieces = (id, n) => { const L = P[id]; return L && (L[n] || L[0]); };

  // ================= the beast itself looming behind the shoulders while a big skill is called up: k 0-1 how far it has risen =================
  const LOOM = {   // [picture(k, t), x behind, y above the feet]
    kova: { 2: [(k, t) => B.shell(22, { rot: t * 0.12 }), 2, 34], 3: [k => B.tigerHead(54, { roar: k }), 12, 52] },
    fenn: { 2: [(k, t) => B.wolfHead(56, { snarl: k, t }), 14, 48], 3: [(k, t) => B.wolfHead(50, { snarl: k, t, rot: -0.4 }), 10, 58] },
    isolde: { 2: [k => B.greatIce(44, { open: k, glare: 1 }), 2, 44], 3: [k => B.falcon(40, { wing: 0.3 + k * 0.7, flare: 1, scream: 1 }), 6, 60] },
    brakk: { 2: [(k, t) => B.dragonHead(50, { jaw: k, t }), 20, 46], 3: [k => B.monolith(24 + 44 * k, k > 0.7 ? 2 : 1), 16, 0] },
    hollis: { 2: [k => B.tortoise(62, { jaw: k * 0.8 }), 12, 2], 3: [(k, t) => B.roc(48, { t, talons: k }), 6, 62] },
    nami: { 2: [(k, t) => B.shark(76, { jaw: k, t, rot: -1.0 }), 10, 40], 3: [(k, t) => B.shark(70, { jaw: k, t, rot: -1.2 }), 8, 48] },
    pyra: { 2: [(k, t) => B.phoenix(40, { wing: 0.2 + k * 0.8, scream: 1, t }), 6, 48], 3: [(k, t) => B.phoenixHead(40, { open: k, t }), 14, 54] },
    brann: { 2: [k => B.bearHead(46, { roar: k }), 14, 46], 3: [k => B.bear(58, { r: 1, raise: k, roar: k }), 12, 2] },
    corvin: { 2: [(k, t) => B.crowHead(40, { caw: k, glare: 1, t }), 10, 48], 3: [(k, t) => B.crowHead(34, { caw: k, t }), 10, 58] }
  };
  W.loom = (ctx, id, n, x, y, f, t, time) => {
    const L = LOOM[id] && LOOM[id][n]; if (!L) return; const k = out(t * 2.6), al = c1(t * 6) * 0.66 * (1 - c1((t - 0.62) / 0.34)); if (al <= 0.03) return; const c = L[0](round(k * 5) / 5, time); if (c) blit(ctx, c, x - f * L[1], y - L[2] * (0.72 + 0.28 * k), f, al);
  };
  // ================= calling it up: what is kicked off the floor round their feet, instead of a drawn ring =================
  const DUST = { kova: F.dust, isolde: F.dustI, brakk: F.dust, hollis: F.dustJ, brann: F.dustI, pyra: F.pyre, corvin: F.dustC, fenn: F.dustV };
  W.cast = (ctx, id, n, X, Y, f, t, z, sd) => {
    const s = st(t, 8), T = t * 22; if (id === 'nami') blit(ctx, W.crown(F.sea, F.foam, 15 * z, s, sd), X, Y, f, 0.9); else blit(ctx, W.dust(DUST[id] || F.dust, 17 * z, s, sd), X, Y + 1, f, id === 'pyra' ? 0.95 : 0.8);
    if (id === 'fenn') blit(ctx, W.bolts(F.bolt3, 15 * z, 8, s, sd + (T >> 1) % 3), X, Y, f, 0.9);
    const L = W.pieces(id, n); for (let i = 0; i < 6; i++) { const a = -PI * (0.12 + 0.76 * (i + h2(i, sd)) / 6), d = out(t * 1.5) * (20 + 16 * h2(i, sd + 3)) * z, al = 1 - c1(t * 2.4 - 1.2); if (al > 0.05) blit(ctx, W.bit(L[(i + sd) % L.length], i + sd, a + t * 3 * (i & 1 ? 1 : -1)), X + cos(a) * d, Y - 8 + sin(a) * d * 1.15 + T * T * 0.03, f, al); }
  };
  // the loose bits js/skillfx.js throws for a beast were three little red scratches: now they are hairs of its coat
  const ST = SW.skillfx && SW.skillfx.STYLE; if (ST && ST.beast) { const TIG = ['#f0963a', '#fff0d0', '#3a1c10'], HAIR = W.hair = { kova: TIG, brann: ['#cfe4f4', '#ffffff', '#7e9cba'] }; ST.beast.shape = 'thread'; Object.defineProperty(ST.beast, 'c', { get: () => HAIR[SW.game && SW.game.state && SW.game.state.hero] || TIG }); }
  W.is = id => W.on && !!W.HIT[id];
})();
