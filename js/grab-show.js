'use strict';
// Shattered Worlds — how the grabs look (2026-12-26, the user: "grab and drag them forwards, or grab and throw them, or grab
// and throw them up, down, aside, or grab and then spit fire and then just knock them back"). js/clash.js decides who is held
// and where they go; here is what holds them: every one of the grabbing skills has its own thing, carved like the rest
// (js/sculpt.js) - a stone dragon's jaws, coils, a pack of wolves, talons, a bear, a bell, doors, a hand of sand, strings ...
// The one held hangs, bends and turns with the throw (the sprite is only turned, never redrawn), and is pulled under the
// floor or shut inside a thing when the throw says so. Also here: the sign when two skills meet (the winner's mark breaks the
// loser's), and the shot a counter sends home.
// Draw-only, own noise. Loaded right after js/clash.js. SW.grabShow.on = false leaves the throws without their pictures.
(function () {
  const SW = window.SW, CL = SW.clash, S = SW.sculpt, B = SW.beasts, W = SW.wild, HF = SW.heft, V = SW.versus, G = SW.game, fx = SW.fx, art = SW.art, P = SW.Player && SW.Player.prototype;
  if (!CL || !S || !B || !W || !P) return;
  const F = B.F, { h2, vn } = S, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hyp = Math.hypot;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), ease = u => { u = c1(u); return u * u * (3 - 2 * u); }, out = u => { u = c1(u); return 1 - (1 - u) * (1 - u) * (1 - u); }, lerp = (a, b, u) => a + (b - a) * u, blit = S.blit;
  const GS = SW.grabShow = { on: true };

  // ================= what the things are made of =================
  const M = GS.M = {
    iron: { kind: 'metal', len: 3, amp: 1, ramp: ['#0a0c12', '#232a38', '#46526a', '#7584a0', '#b0bed2', '#eaf2ff'] },
    rust: { kind: 'metal', len: 3, amp: 1.3, ramp: ['#140a06', '#3a1d10', '#6e3a1c', '#a3602c', '#d6924c', '#ffd9a0'] },
    bronze: { kind: 'metal', len: 4, amp: 1.1, ramp: ['#180d05', '#402610', '#75491b', '#b07a2f', '#e2b45c', '#ffefb8'] },
    gold: { kind: 'metal', len: 3, amp: 0.7, ramp: ['#2a1804', '#6a4210', '#b07a1c', '#eab53c', '#ffe28a', '#fffbe0'] },
    mech: { kind: 'metal', len: 4, amp: 0.8, ramp: ['#1a0c04', '#57290c', '#a4541a', '#e8872a', '#ffba6a', '#fff0d2'] },
    wood: { kind: 'wood', len: 3, amp: 1, ramp: ['#140a08', '#341c14', '#5e3522', '#8a5434', '#ba7f50', '#e8b98a'] },
    lacq: { kind: 'wood', len: 3, amp: 0.6, ramp: ['#14040c', '#3c0a24', '#701440', '#a8245f', '#e05a92', '#ffc0da'] },
    door: { kind: 'wood', len: 3, amp: 0.9, ramp: ['#12041c', '#2e0e48', '#542080', '#8238b8', '#b872ea', '#ecc8ff'] },
    skin: { kind: 'skin', amp: 0.7, ramp: ['#20100a', '#5c3420', '#96603c', '#cc9464', '#f0c498', '#ffecd2'] },
    wrap: { kind: 'cloth', len: 3, amp: 1.5, ramp: ['#1a2008', '#46561a', '#74902c', '#a6cc44', '#d2f07e', '#f6ffd0'] },
    sand: { kind: 'stone', len: 4, amp: 0.9, ramp: ['#241404', '#5c3a12', '#946426', '#c89444', '#ecc684', '#fff2cc'] },
    shadow: { kind: 'skin', amp: 1.2, ramp: ['#030208', '#0c0a1a', '#1a1734', '#2f2a58', '#5a5494', '#a8a2e8'] },
    shade: { kind: 'cloth', len: 4, amp: 1, ramp: ['#08030c', '#1c0820', '#3a1036', '#701c4e', '#d83a68', '#ffc0d0'] },
    bone: { kind: 'bone', len: 3, amp: 1, ramp: ['#1c180c', '#5a5236', '#968c62', '#c9c096', '#ece6c8', '#ffffff'] },
    pink: { kind: 'ice', len: 5, amp: 1, ramp: ['#341028', '#84346c', '#d060a4', '#ff96cc', '#ffd2ec', '#ffffff'] },
    silk: { kind: 'cloth', len: 5, amp: 1.5, ramp: ['#30061f', '#7c1656', '#c8328c', '#ff6cbc', '#ffb4de', '#ffffff'] },
    slime: { kind: 'glass', amp: 1.2, ramp: ['#04241a', '#0c5238', '#1c8a5e', '#44c08c', '#9af0c8', '#f0fff8'] },
    water: { kind: 'glass', amp: 1.4, ramp: ['#04142e', '#0a3a70', '#1668a8', '#3ca0dc', '#90def8', '#ffffff'] },
    teal: { kind: 'glass', amp: 1.4, ramp: ['#042424', '#0a4c48', '#1a807a', '#3cb8ac', '#92f0e0', '#ffffff'] },
    voidM: { kind: 'plain', ramp: ['#000000', '#07030f', '#0e0620', '#1a0c3a', '#3a2070', '#9d6cff'] },
    star: { kind: 'plain', ramp: ['#1a0c3a', '#4a2c94', '#7c50e0', '#b08cff', '#e4d8ff', '#ffffff'] },
    yang: { kind: 'plain', ramp: ['#4a443c', '#8c8478', '#c4bcae', '#ece6da', '#ffffff', '#ffffff'] },
    yin: { kind: 'plain', ramp: ['#000000', '#0c0b10', '#1c1a24', '#34303e', '#5a5466', '#a09aae'] },
    vine: { kind: 'skin', amp: 1.1, ramp: ['#0a1804', '#1c3c0a', '#386c14', '#5ea020', '#9adc3c', '#e6ffb0'] },
    brass: { kind: 'metal', len: 3, amp: 0.8, ramp: ['#1a1006', '#4c3412', '#8a6424', '#c89a40', '#f2d07c', '#fff8d8'] }
  };
  const IDS = new Map(), nm = o => { let v = IDS.get(o); if (v === undefined) { v = IDS.size; IDS.set(o, v); } return v; };
  const get = (key, w, h, ox, oy, fn, o) => S.get('GR' + key, w, h, ox, oy, fn, o);

  // ================= limbs: a rope, an arm, a vine, a coil, laid piece by piece along any path =================
  // a piece is carved once for sixteen directions; first all their dark edges, then all their bodies, so it reads as one limb
  const N16 = 16, dirOf = a => ((round(a / (PI * 2) * N16) % N16) + N16) % N16;
  const piece = (mt, r2, i, k, edge) => { const r = r2 / 2, w = r * 5 + 8; return get(['seg', nm(mt), r2, i, k, edge ? 1 : 0].join(), w, w, w / 2, w / 2, () => { S.rotate(i / N16 * PI * 2); S.group(mt, { sm: 0, sd: 3 + k * 9, cast: false, lines: false }, () => S.cap(-0.9 * r, 0, r, 0.9 * r, 0, r)); }, { edge: edge ? undefined : false }); };
  // pts: [[x, y], ...] on the screen; r0 -> r1 radius; o { alpha, step }
  function limb(ctx, pts, r0, r1, mt, o) {
    o = o || {}; let L = 0; const D = [0]; for (let i = 1; i < pts.length; i++) { L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); D.push(L); } if (L < 1) return;
    const Q = []; let d = 0, i = 1; while (d <= L) { while (i < pts.length - 1 && D[i] < d) i++; const u = c1((d - D[i - 1]) / max(0.01, D[i] - D[i - 1])), a = pts[i - 1], b = pts[i], r = r0 + (r1 - r0) * d / L; Q.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0]), max(1, round(r * 2))]); d += max(1.4, r * 0.95); }
    for (let e = 1; e >= 0; e--) for (let j = 0; j < Q.length; j++) { const q = Q[j]; blit(ctx, piece(mt, q[3], dirOf(q[2]), (j >> 1) % 3, e), q[0], q[1], 1, o.alpha); }
  }
  const bez = (a, b, c, d, n) => { const P0 = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; P0.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]); } return P0; };
  const sag = (a, b, k, n) => bez(a, [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3) + k], [lerp(a[0], b[0], 0.7), lerp(a[1], b[1], 0.7) + k], b, n || 8);
  // iron links along a path, every second one seen from its edge
  const link = (i, flat) => get(['link', i, flat ? 1 : 0].join(), 18, 18, 9, 9, () => { S.rotate(i / N16 * PI * 2); S.group(M.iron, { sm: 0, sd: 4, cast: false }, () => { if (flat) S.cap(-3, 0, 1.15, 3, 0, 1.15); else for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2, b = (k + 1) / 8 * PI * 2; S.cap(cos(a) * 3.4, sin(a) * 2.3, 0.95, cos(b) * 3.4, sin(b) * 2.3, 0.95); } }); });
  function chain(ctx, pts) { let L = 0; const D = [0]; for (let i = 1; i < pts.length; i++) { L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); D.push(L); } let i = 1, k = 0; for (let d = 0; d <= L; d += 4.6, k++) { while (i < pts.length - 1 && D[i] < d) i++; const u = c1((d - D[i - 1]) / max(0.01, D[i] - D[i - 1])), a = pts[i - 1], b = pts[i]; blit(ctx, link(dirOf(Math.atan2(b[1] - a[1], b[0] - a[0])), k & 1), lerp(a[0], b[0], u), lerp(a[1], b[1], u)); } }
  // a coil round whoever is held: half of it behind them, half in front. n turns, from y0 up to y1
  function coil(ctx, X, y0, y1, rx, ry, turns, front, draw, t) { const n = round(turns * 10); for (let i = 0; i < n; i++) { const a = i / 10 * PI * 2 + (t || 0), f = sin(a) > 0; if (f !== front) continue; const u = i / n; draw(X + cos(a) * rx, lerp(y0, y1, u) + sin(a) * ry, Math.atan2(cos(a) * ry - (y0 - y1) / n * 1.6, -sin(a) * rx), u, i); } }

  // a flat band - ribbon, brush stroke, strip of shadow - that turns over as it runs. R: [edge, back, side, face, light]. o { tw: turns per pixel, ph, alpha }
  function band(ctx, pts, w0, w1, R, o) {
    o = o || {}; let L = 0; const D = [0]; for (let i = 1; i < pts.length; i++) { L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); D.push(L); } if (L < 2) return; const a0 = ctx.globalAlpha; if (o.alpha !== undefined) ctx.globalAlpha = a0 * max(0, o.alpha);
    const Q = []; let i = 1; for (let d = 0; d <= L; d += 1.5) { while (i < pts.length - 1 && D[i] < d) i++; const a = pts[i - 1], b = pts[i], g = max(0.01, D[i] - D[i - 1]), u = c1((d - D[i - 1]) / g), nx = -(b[1] - a[1]) / g, ny = (b[0] - a[0]) / g, c = cos((o.ph || 0) + d * (o.tw || 0)); Q.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), nx, ny, lerp(w0, w1, d / L) * (0.3 + 0.7 * abs(c)), c]); }
    ctx.fillStyle = R[0]; for (const q of Q) for (let k = -q[4] - 1; k <= q[4] + 1; k += 1.6) ctx.fillRect(round(q[0] + q[2] * k) - 1, round(q[1] + q[3] * k) - 1, 3, 3);
    for (const q of Q) for (let k = -q[4]; k <= q[4]; k += 1.4) { const e = (k + q[4]) / max(0.5, q[4] * 2), up = q[3] >= 0 ? e : 1 - e; ctx.fillStyle = q[5] < 0 ? (up < 0.35 ? R[2] : R[1]) : up < 0.28 ? R[4] : up < 0.75 ? R[3] : R[2]; ctx.fillRect(round(q[0] + q[2] * k), round(q[1] + q[3] * k), 2, 2); }
    ctx.globalAlpha = a0;
  }
  // the halves of a coil that lie in front (or behind), each as a path
  const loops = (X, y0, y1, rx, ry, turns, front, t) => { const R = [], n = round(turns * 14); let P0 = null; for (let i = 0; i <= n; i++) { const a = i / 14 * PI * 2 + (t || 0); if ((sin(a) >= -0.05) === front) { if (!P0) R.push(P0 = []); P0.push([X + cos(a) * rx, lerp(y0, y1, i / n) + sin(a) * ry]); } else P0 = null; } return R; };
  const RIB = { silk: ['#30061f', '#8c1c62', '#c8328c', '#ff6cbc', '#ffd0ea'], pale: ['#4a2a44', '#b08cae', '#d8bcd4', '#fff4fb', '#ffffff'], shade: ['#08030c', '#26102c', '#3a1036', '#54204c', '#e0446e'], yin: ['#e8e2d6', '#000000', '#0c0b10', '#1c1a24', '#4a4656'], yang: ['#1c1a24', '#a89f90', '#c4bcae', '#f4efe4', '#ffffff'], brush: ['#1a2008', '#46561a', '#74902c', '#d2f07e', '#f6ffd0'] };
  const PRE = new Map(), pre = (key, w, h, fn) => { let c = PRE.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); PRE.set(key, c); return c; };
  const under = (ctx, y, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(0, -60, SW.W, y + 61); ctx.clip(); try { fn(); } finally { ctx.restore(); } };   // what comes out of the floor ends at the floor
  // a fist from the side, knuckles first, pointing in one of sixteen directions; (0, 0) its middle
  const fist = (mt, s, i) => get(['fist', nm(mt), s, i].join(), s * 3 + 8, s * 3 + 8, s * 1.5 + 4, s * 1.5 + 4, () => { S.rotate(i / N16 * PI * 2); const m = i > 4 && i < 12 ? -1 : 1; S.scale(s, s * m); S.group(mt, { sm: 0.04, sd: 3 }, () => { S.cap(-1.15, 0, 0.36, -0.5, 0, 0.42); S.ell(-0.12, 0, 0.66, 0.68, 0); }); for (let k = 0; k < 4; k++) S.group(mt, { sm: 0.02, z: s * (0.34 + (k & 1) * 0.04), sd: k + 5 }, () => { const y = -0.5 + k * 0.32; S.cap(0.18, y, 0.19, 0.62, y * 0.96, 0.2); S.cap(0.62, y * 0.96, 0.2, 0.42, y * 0.92 + 0.02, 0.17); }); S.group(mt, { sm: 0.03, z: s * 0.66, sd: 11 }, () => { S.cap(-0.34, 0.34, 0.2, 0.12, 0.5, 0.19); S.cap(0.12, 0.5, 0.19, 0.44, 0.3, 0.16); }); });

  // an open hand that closes: (0, 0) the wrist, fingers up. s its size, k 0 open - 1 a fist, back: the palm side only, front: the fingers only
  const hand = (mt, s, k, part, o) => { k = round(c1(k) * 4) / 4; s = round(s); return get(['hand', nm(mt), s, k, part || 0, (o && o.claw) || 0, (o && o.flip) || 0].join(), s * 2.6 + 10, s * 2.8 + 10, s * 1.3 + 5, s * 2.3 + 5, () => {
    S.scale(o && o.flip ? -s : s, s); const sm = s * 0.05, up = 1 - k;
    if (part !== 'front') { S.group(mt, { sm, sd: 5 }, () => { S.cap(0, 0.32, 0.27, 0, -0.1, 0.33); S.ell(0, -0.55, 0.52, 0.5, 0); }); S.shade([[-0.3, -0.5], [0.05, -0.36], [0.34, -0.52]], -0.2, max(1, s * 0.04)); }
    if (part !== 'back') {
      for (let i = 0; i < 4; i++) { const x = -0.42 + i * 0.28, l = [0.62, 0.78, 0.76, 0.58][i], a = (i - 1.5) * 0.16 * up, b = -1.02, j = [x + sin(a) * l * 0.55 * (0.35 + up * 0.65), b - cos(a) * l * 0.55 * (0.25 + up * 0.75)], e = [j[0] + sin(a * 1.6) * l * 0.5 * up, j[1] + (k > 0.4 ? 0.52 * k : 0) - l * 0.55 * (up * 1.1 - 0.02)];
        S.group(mt, { sm: sm * 0.4, z: s * (0.3 + (i & 1) * 0.05), sd: i }, () => { S.cap(x * 0.94, -0.86, 0.145, j[0], j[1], 0.135); S.cap(j[0], j[1], 0.135, e[0], e[1], 0.1); });
        if (o && o.claw) S.group(o.claw === 1 ? F.claw : M.bone, { sm: 0, z: s * 0.5 }, () => S.cap(e[0], e[1], 0.08, e[0] + sin(a) * 0.1, e[1] + (k > 0.6 ? 0.24 : -0.28 * max(0.3, up)), 0.01)); }
      S.group(mt, { sm: sm * 0.6, z: s * 0.5, sd: 9 }, () => { S.cap(0.4, -0.38, 0.17, 0.74 - k * 0.3, -0.72 + k * 0.02, 0.145); S.cap(0.74 - k * 0.3, -0.72 + k * 0.02, 0.145, 0.8 - k * 0.72, -1.06 + k * 0.3, 0.1); });
    }
  }); };

  // where they have just been: a tapering band behind a fast body
  function wake(ctx, h, cam, col, col2, w) { const T = h.trail || []; if (T.length < 3) return; const n = T.length; for (let p = 0; p < 2; p++) { ctx.fillStyle = p ? col2 : col; for (let i = 1; i < n; i++) { const u = i / n, r = max(0.5, (p ? 0.42 : 1) * w * u * u), a = T[i - 1], b = T[i], L = hyp(b[0] - a[0], b[1] - a[1]), k = max(1, floor(L / 2)); for (let j = 0; j < k; j++) { const x = lerp(a[0], b[0], j / k) - cam.x, y = lerp(a[1], b[1], j / k) - cam.y - 16; if (!p && h2(round(x), round(y) + i) < 0.35 - u * 0.3) continue; ctx.fillRect(round(x - r * 0.5), round(y - r), max(1, round(r * 0.9)), round(r * 2)); } } } }
  const rush = (ctx, X, Y, f, t, n, col, len) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const k = (h2(i, 5) + t * 0.09 * (0.7 + h2(i, 8))) % 1, y = Y - 4 - h2(i, 11) * 30, l = (len || 26) * (0.4 + h2(i, 13) * 0.8) * (1 - k); ctx.fillRect(round(X - f * (10 + k * 46) - (f > 0 ? l : 0)), round(y), round(l), 1); } };
  const lift = (ctx, X, Y, t, n, col, dn) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const k = (h2(i, 25) + t * 0.08 * (0.7 + h2(i, 28))) % 1, x = X + (h2(i, 31) - 0.5) * 34, l = 8 + h2(i, 33) * 16; ctx.fillRect(round(x), round(dn ? Y - 70 * (1 - k) - l : Y + 6 + 40 * k), 1, round(l * (1 - k * 0.6))); } };

  // ================= after the throw: things that let go, break or spring back =================
  const TAIL = [];
  const tail = (life, x, y, f, draw, layer) => { TAIL.push({ f0: SW.frame, life, x, y, f, draw, layer: layer || 0 }); if (TAIL.length > 14) TAIL.shift(); };
  function tails(ctx, cam, layer) { for (let i = TAIL.length - 1; i >= 0; i--) { const q = TAIL[i], t = SW.frame - q.f0; if (t < 0 || t >= q.life) { TAIL.splice(i, 1); continue; } if (q.layer === layer) q.draw(ctx, round(q.x - cam.x), round(q.y - cam.y), t, t / q.life, q.f); } }

  // ================= the looks =================
  // each: body(q) -> how the one held hangs { rot, sx, sy, hide }, back(ctx, q) under the fighters, front(ctx, q) over them,
  // catch / tick / out(q): the moments. q: h, t, u (0-1), X, Y the one held (feet, screen), PX, PY the grabber, f the direction,
  // FY the floor under the one held, sq a squeeze 0-1 that dies away after each tick
  const LOOK = GS.LOOK = {};
  const col = q => SW.data.heroes[q.h.a.hero].color, hi = q => SW.data.heroes[q.h.a.hero].colorHi;
  const pop = (q, r, c, y) => fx.list.push({ k: 'GRstar', x: q.h.x, y: q.h.y - (y === undefined ? 16 : y), r, c, f0: SW.frame, life: 12, max: 12 });
  const bits = (q, id, slot, n, big) => { const L = W.pieces && W.pieces(id, slot); if (L) fx.list.push({ k: 'GRbits', x: q.h.x, y: q.h.y - 14, L, n: n || 6, big: big || 1, f: q.f, sd: q.h.seed + q.t, G: q.h.fy, f0: SW.frame, life: 34, max: 34 }); };
  const jolt = n => { G.hitstop = max(G.hitstop, n); };

  // ---- 1. Brakk: the stone dragon comes out of the floor, takes them in its jaws and breathes
  LOOK.dragon = {
    body: q => ({ rot: q.t < 8 ? -0.5 * q.t / 8 : -1.35 + sin(q.t * 0.9) * 0.06 * (1 + q.sq * 3) }),
    back(ctx, q) {
      const { PX, PY, X, Y, f, t } = q, k = ease(t / 9), hx = X - f * 17, hy = Y - 19, n = 13, p0 = [PX + f * 16, PY + 12], p1 = [PX - f * 22, PY - 40 * k], p2 = [PX + f * 2, PY - 96 * k], pts = bez(p0, p1, p2, [hx - f * 5, hy], n);
      under(ctx, PY, () => { for (let i = 0; i <= n; i++) { const u = i / n, a = Math.atan2(pts[min(n, i + 1)][1] - pts[max(0, i - 1)][1], (pts[min(n, i + 1)][0] - pts[max(0, i - 1)][0])); blit(ctx, B.slice(lerp(10, 7.5, u), a, B.STONE, { fin: i & 1 }), pts[i][0], pts[i][1]); } });
      blit(ctx, W.crash(F.stone, 15, min(7, 1 + (t >> 2)), 5, false), PX + f * 16, PY + 1, f);
    },
    front(ctx, q) {
      const { X, Y, f, t, h } = q, open = t < 7 ? 1 - ease(t / 7) * 0.75 : t > h.d.len - 6 ? 0.25 + ease((t - h.d.len + 6) / 6) * 0.75 : 0.25 + q.sq * 0.2, hot = t > 15;
      if (hot) blit(ctx, W.blaze(8 + (t & 3), 1 + (t >> 1) % 5, h.seed + (t >> 2), false, F.pyre), X + f * 2, Y - 16, f, 0.9);
      blit(ctx, B.dragonHead(37, { jaw: open, rot: -0.12, t }, B.STONE), X - f * 19, Y - 18, f);
      if (hot) { ctx.fillStyle = (t & 2) ? '#ffe89a' : '#ff9a2e'; for (let i = 0; i < 5; i++) ctx.fillRect(round(X + f * (h2(i, t) * 22 - 6)), round(Y - 30 - h2(i, t + 3) * 14), 1 + (i & 1), 2); }
    },
    catch(q) { W.crash && fx.list.push({ k: 'GRdust', x: q.h.a.p.x + q.f * 16, y: q.h.a.p.y, r: 16, f0: SW.frame, life: 22, max: 22 }); if (HF) HF.slam(q.h.a.p.x + q.f * 16, q.h.a.p.y, 2, { own: 1 }); SW.audio.sfx('roar'); },
    tick(q, i) { pop(q, 9, '#ffbe3c'); SW.audio.sfx(i ? 'burst' : 'heavy'); },
    out(q) {
      const x = q.h.a.p.x + q.f * 38, y = q.h.a.p.y - 56, px = q.h.a.p.x;
      tail(26, x, y, q.f, (ctx, X, Y, t, u, f) => { blit(ctx, B.dragonHead(37, { jaw: t < 16 ? 1 : 0.4, rot: -0.12, t }, B.STONE), X - f * t * 0.3, Y + t * t * 0.09, f, 1 - max(0, u - 0.7) * 3); if (t < 17) blit(ctx, W.breath(48 + min(9, t) * 11, t, F.pyre), X + f * 24, Y + 4 + t * 0.3, f); }, 1);
      SW.audio.sfx('explode'); SW.audio.sfx('roar'); void px;
    }
  };

  // ---- 2. Pyra: a serpent of fire coils round them and flings them over her head.   3. Hollis: the old serpent, out of the floor
  const serpentLook = (C, r, headS, fire, ground) => ({
    body: q => ({ rot: q.u > 0.45 ? -q.f * 0 - ease((q.u - 0.45) * 1.8) * 2.6 : 0, sx: 1 - q.sq * 0.16 }),
    half(ctx, q, front) {
      const { X, Y, PX, PY, f, t, h } = q, wrap = ease(t / 9), n = 2.3 * wrap, top = Y - 6 - 22 * wrap, tl = [X - f * 13, Y - 4], from = ground ? [PX + f * 8, PY + 8] : [PX + f * 6, PY - 15];
      if (!front) { const pts = bez(from, ground ? [PX - f * 26, PY - 30] : [PX + f * 16, PY + 4], [X - f * 34, Y + (ground ? 6 : 14)], tl, 11), run = () => { for (let i = 0; i <= 11; i++) { const a = Math.atan2(pts[min(11, i + 1)][1] - pts[max(0, i - 1)][1], pts[min(11, i + 1)][0] - pts[max(0, i - 1)][0]); blit(ctx, B.slice(lerp(ground ? r * 1.1 : r * 0.45, r, i / 11), a, C, { fin: i & 1 }), pts[i][0], pts[i][1]); } }; if (ground) under(ctx, PY, run); else run(); }
      coil(ctx, X, Y - 3, top, 11 - q.sq * 2, 4, max(0.1, n), front, (x, y, a, u, i) => blit(ctx, B.slice(lerp(r, r * 0.9, u), a, C, { far: !front }), x, y), f > 0 ? 0 : PI);
      if (fire) { const k = front ? 5 : 4; for (let i = 0; i < k; i++) { const a = h2(i, 3) * 6.3 + t * 0.2; blit(ctx, W.blaze(3 + h2(i, t >> 2) * 3, 1 + ((t >> 1) + i) % 5, i + (t >> 2), false, F.pyre), X + cos(a) * 12, Y - 6 - h2(i, 9) * 22, 1, 0.85); } }
      if (front) { const hx = X - f * 9, hy = top - 11 - q.sq * 2; const pts = bez([X - f * 11, top + 2], [X - f * 17, top - 6], [X - f * 18, hy - 7], [hx - f * 4, hy - 3], 4); for (let i = 0; i <= 4; i++) blit(ctx, B.slice(r * 0.86, Math.atan2(pts[min(4, i + 1)][1] - pts[max(0, i - 1)][1], pts[min(4, i + 1)][0] - pts[max(0, i - 1)][0]), C, { fin: i & 1 }), pts[i][0], pts[i][1]); blit(ctx, headOf(C, headS, 0.35 + q.sq * 0.5, t), hx, hy, f); }
    },
    back(ctx, q) { if (ground) blit(ctx, W.crash(F.stone, 12, min(7, 1 + (q.t >> 2)), 5, false), q.PX + q.f * 8, q.PY + 1, q.f); this.half(ctx, q, false); }, front(ctx, q) { this.half(ctx, q, true); },
    catch(q) { SW.audio.sfx(fire ? 'burst' : 'heavy'); if (ground && HF) HF.slam(q.h.a.p.x + q.f * 8, q.h.a.p.y, 1, { own: 1 }); }, tick(q) { pop(q, 8, fire ? '#ffbe3c' : '#d6f0a0'); SW.audio.sfx(fire ? 'burst' : 'hit'); },
    out(q) { if (fire) tail(18, q.h.x, q.h.y - 14, q.f, (ctx, X, Y, t) => blit(ctx, W.blaze(17, min(8, t >> 1), 3, t < 1, F.pyre), X, Y, 1)); else bits(q, 'hollis', 0, 7); SW.audio.sfx(fire ? 'explode' : 'swing'); }
  });
  const headOf = (C, s, jaw, t) => (C === B.RED ? B.dragonHead(s * 1.1, { jaw, rot: 0.3, t }, B.RED) : B.serpentHead(s, { jaw, t }));
  LOOK.serpent = serpentLook(B.RED, 4.6, 19, true, false);
  LOOK.greatserpent = serpentLook(B.SERP, 6.2, 26, false, true);

  // ---- 4. Fenn: two of the pack have them by the arm and the leg and run
  LOOK.wolves = {
    body: q => ({ rot: -1.25 * ease(q.t / 6) + sin(q.t * 1.1) * 0.08, dy: -3 }),
    back(ctx, q) { const { X, FY, f, t } = q; rush(ctx, X, FY, f, t, 9, '#a78bfa', 30); blit(ctx, B.wolf(41, { run: t / 9 + 0.4, snarl: 1, t }), X + f * 21, FY, f, 1); blit(ctx, W.dust(F.dustV || F.dust, 11, (t >> 1) % 8, 3), X - f * 20, FY, f, 0.8); },
    front(ctx, q) { const { X, FY, f, t } = q; blit(ctx, B.wolf(46, { run: t / 9, snarl: 1, t }), X - f * 27, FY + 1, f); if (q.sq > 0.3) blit(ctx, W.bolts(F.bolt3, 9, 34, 1 + (t & 3), t >> 1, false), X, FY, f); },
    catch() { SW.audio.sfx('roar'); }, tick(q) { pop(q, 9, '#d8ccff'); bits(q, 'fenn', 2, 3); SW.audio.sfx('zap'); },
    out(q) { bits(q, 'fenn', 2, 8); SW.audio.sfx('zap'); tail(20, q.h.x - q.f * 22, q.h.fy, q.f, (ctx, X, Y, t, u, f) => { blit(ctx, B.wolf(46, { leap: 1, snarl: 1, t }), X + f * t * 2.4, Y - sin(u * PI) * 16, f, 1 - max(0, u - 0.6) * 2.5); }, 1); }
  };

  // ---- 5. Isolde's falcon, 6. Kova's eagle: up in the talons, and let go
  const birdLook = (pic, s, drop, dustc, snd) => ({
    body: q => ({ rot: q.t < drop ? sin(q.t * 0.35) * 0.22 : -2.6 * ease((q.t - drop) / 6) }),
    back(ctx, q) { const { X, Y, FY, f, t } = q; if (t < drop) lift(ctx, X, Y, t, 9, hi(q)); else { lift(ctx, X, Y, t, 12, '#ffffff', true); wake(ctx, q.h, q.cam, col(q), hi(q), 7); } void FY; void f; },
    front(ctx, q) {
      const { X, Y, f, t, h } = q; const up = t < drop, by = up ? Y - 45 : h.topY - q.cam.y - 45 - (t - drop) * 2.2, bx = up ? X : h.topX - q.cam.x + f * (t - drop) * 1.4; if (up) { h.topY = h.y; h.topX = h.x; }
      blit(ctx, pic(s, up ? { flap: t / 11, flare: t < 5 ? 1 : 0, talons: 1, scream: q.sq > 0.4 ? 1 : 0 } : { flare: 1, talons: 1, scream: 1 }), bx, by, f, up ? 1 : 1 - (t - drop) * 0.06);
    },
    catch(q) { SW.audio.sfx(snd); bits(q, q.h.sk.id, q.h.sk.m, 4); }, tick(q) { pop(q, 8, '#ffffff'); }, out(q) { bits(q, q.h.sk.id, q.h.sk.m, 8); void dustc; }
  });
  // two feet closed on two shoulders
  const feet = () => get('feet', 34, 26, 17, 6, () => { for (const s of [-1, 1]) { S.group(F.beak || M.gold, { sm: 0.3, z: s, sd: 3 + s }, () => { S.cap(s * 5, -4, 1.7, s * 6, 4, 1.5); for (let k = 0; k < 3; k++) S.cap(s * 6, 4, 1.4, s * 6 + (k - 1) * 4, 9 + (k === 1 ? 2 : 0), 1); }); S.group(F.claw, { sm: 0, z: 3 }, () => { for (let k = 0; k < 3; k++) S.cap(s * 6 + (k - 1) * 4, 9 + (k === 1 ? 2 : 0), 0.9, s * 6 + (k - 1) * 4.6, 13 + (k === 1 ? 2 : 0), 0.3); }); } });
  LOOK.falcon = birdLook((s, o) => B.falcon(s, o), 44, 32, 'dustI', 'swing');
  { const fr = LOOK.falcon.front; LOOK.falcon.front = function (ctx, q) { fr.call(this, ctx, q); if (q.t < 33) blit(ctx, feet(), q.X, q.Y - 34, q.f); }; }
  LOOK.eagle = birdLook((s, o) => B.eagle(s, o.flare ? { wing: 1, talons: 1, scream: o.scream } : { flap: o.flap, talons: 1, scream: o.scream }), 46, 30, 'dustJ', 'swing');

  // ---- 7. Brann: the bear closes its arms, squeezes three times, and puts them into the floor
  LOOK.bear = {
    body: q => ({ sx: 1 - q.sq * 0.24, sy: 1 + q.sq * 0.08, rot: q.t > 30 ? -2.7 * ease((q.t - 30) / 10) : 0 }),
    back(ctx, q) { const { PX, PY, f, t } = q, up = c1((t - 28) / 7) * (t > 37 ? 1 - (t - 37) / 5 : 1); blit(ctx, B.bear(58, { r: 1, raise: up, reach: 1 - up * 0.4, roar: t < 6 || q.sq > 0.25 || t > 30 ? 1 : 0.3 }), PX - f * 12, PY, f); },
    front(ctx, q) { const { X, Y, f, t } = q; if (t < 34) { blit(ctx, B.bearPaw(25, 0.18 + q.sq * 0.12), X - f * 21, Y - 25, f); blit(ctx, B.bearPaw(23, -0.12 - q.sq * 0.1), X - f * 20, Y - 11, f); } else blit(ctx, B.bearPaw(27, 0.7 + (t - 34) * 0.14), X - f * 24, Y - 34, f); if (q.sq > 0.4) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.4; ctx.fillRect(round(X + cos(a) * (17 + q.t % 3)), round(Y - 17 + sin(a) * 15), 2, 2); } } },
    catch() { SW.audio.sfx('roar'); }, tick(q, i) { pop(q, 9 + i * 2, '#ffffff'); jolt(3 + i); SW.audio.sfx('heavy'); bits(q, 'brann', 0, 3); }, out(q) { bits(q, 'brann', 2, 10); SW.audio.sfx('explode'); SW.audio.sfx('roar'); }
  };
  // ---- 8. Brann: carried off in its teeth
  LOOK.bearrun = {
    body: q => ({ rot: -1.45 * ease(q.t / 5) + (q.t % 6 < 3 ? 0.14 : -0.1), dy: -6 }),
    back(ctx, q) { rush(ctx, q.X, q.FY, q.f, q.t, 10, '#cfe4f4', 34); blit(ctx, W.dust(F.dustI || F.dust, 13, (q.t >> 1) % 8, 5), q.X - q.f * 52, q.FY, q.f, 0.8); },
    front(ctx, q) { blit(ctx, B.bear(55, { run: q.t / 10, roar: 0.35 + q.sq * 0.5 }), q.X - q.f * 37, q.FY, q.f); },
    catch() { SW.audio.sfx('roar'); }, tick(q) { pop(q, 10, '#ffffff'); bits(q, 'brann', 0, 3); SW.audio.sfx('heavy'); }, out(q) { bits(q, 'brann', 0, 9); SW.audio.sfx('swing'); SW.audio.sfx('heavy'); }
  };

  // ---- 9. Nami: a shark breaks through the floor and runs with them, then throws its head
  LOOK.shark = {
    body: q => ({ rot: -1.3 * ease(q.t / 5) + sin(q.t * 1.3) * 0.16 }),
    back(ctx, q) { const { X, FY, f, t } = q; rush(ctx, X, FY, f, t, 8, '#90e0ef', 30); blit(ctx, W.crown(F.sea, F.foam, 13, 1 + (t >> 1) % 6, 3 + (t >> 3), false), X - f * 26, FY, f, 0.95); blit(ctx, W.crown(F.sea, F.foam, 9, 1 + ((t >> 1) + 3) % 6, 6, false), X + f * 8, FY, f, 0.9); },
    front(ctx, q) { const { X, Y, f, t, h } = q, up = t > 26 ? (t - 26) / 8 : 0; blit(ctx, B.shark(66, { jaw: 0.35 + q.sq * 0.4, t, rot: -0.1 - up * 0.7 }), X - f * 29, Y - 13 + up * 12, f); void h; },
    catch(q) { if (HF) HF.thud(1); bits(q, 'nami', 0, 4); SW.audio.sfx('burst'); }, tick(q) { pop(q, 9, '#caf0f8'); SW.audio.sfx('hit'); }, out(q) { bits(q, 'nami', 0, 9); SW.audio.sfx('burst'); SW.audio.sfx('swing'); }
  };

  // ---- 10. a ball of water shuts round them, floats up and bursts (Nami: fins circle it; Maren: the tide turns in it)
  const ball = (mt, r, v) => get(['ball', nm(mt), round(r), v].join(), r * 2.4 + 8, r * 2.4 + 8, r * 1.2 + 4, r * 1.2 + 4, () => { S.group(mt, { sm: 0, sd: v * 7, cast: false }, () => S.ell(0, 0, r * (1 + (v === 1 ? 0.05 : v === 2 ? -0.04 : 0)), r * (1 + (v === 1 ? -0.05 : v === 2 ? 0.04 : 0)), 0)); for (let i = 0; i < 3; i++) { const a = 3.6 + i * 0.32; S.ln([[cos(a) * r * 0.78, sin(a) * r * 0.78], [cos(a + 0.22) * r * 0.78, sin(a + 0.22) * r * 0.78]], '#ffffff', 2); } S.ln([[cos(0.6) * r * 0.86, sin(0.6) * r * 0.86], [cos(1.1) * r * 0.86, sin(1.1) * r * 0.86]], '#e8fbff', 1); });
  LOOK.bubble = {
    body: q => ({ rot: sin(q.t * 0.16) * 0.5 - q.u * 0.4, sx: 0.96 }),
    ring(ctx, q, front) { const nami = q.h.sk.id === 'nami', { X, Y, t, f } = q, r = 23 * ease(q.t / 9); for (let i = 0; i < 3; i++) { const a = t * 0.17 * f + i * 2.1, z = sin(a); if ((z > 0) !== front) continue; const x = X + cos(a) * (r + 9), y = Y - 17 + z * 6; if (nami) blit(ctx, B.sharkFin(10), x, y + 5, -sin(a) * f > 0 ? 1 : -1); else { ctx.fillStyle = '#b8fff0'; for (let k = 0; k < 9; k++) { const b = a - k * 0.12 * f; ctx.fillRect(round(X + cos(b) * (r + 6)), round(Y - 17 + sin(b) * 7), k < 4 ? 3 : 2, k < 3 ? 2 : 1); } } } },
    back(ctx, q) { lift(ctx, q.X, q.Y, q.t, 6, hi(q)); this.ring(ctx, q, false); },
    front(ctx, q) { const { X, Y, t, h } = q, mt = h.sk.id === 'nami' ? M.water : M.teal, r = 23 * ease(t / 9) * (1 - q.sq * 0.14) + (t > h.d.len - 5 ? (t - h.d.len + 5) * 1.1 : 0); if (r > 3) blit(ctx, ball(mt, r, (t >> 3) % 3), X, Y - 17, 1, 0.5); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const k = (h2(i, 3) + t * 0.03) % 1; ctx.fillRect(round(X + (h2(i, 7) - 0.5) * r * 1.2), round(Y - 17 + r * 0.6 - k * r * 1.3), 1 + (i & 1), 1 + (i & 1)); } this.ring(ctx, q, true); },
    catch(q) { SW.audio.sfx('burst'); void q; }, tick(q) { pop(q, 10, '#ffffff'); SW.audio.sfx('hit'); },
    out(q) { const nami = q.h.sk.id === 'nami'; tail(22, q.h.x, q.h.y - 6, q.f, (ctx, X, Y, t) => blit(ctx, W.crown(nami ? F.sea : F.sea, F.foam, 22, min(7, t >> 1), 4, t < 1), X, Y, 1), 1); bits(q, q.h.sk.id, 0, 9); SW.audio.sfx('burst'); SW.audio.sfx('explode'); }
  };
  // ---- 11. Maren: a wave picks them up, breaks over her and leaves them behind her
  const curlOld = (r, v) => get(['curl', round(r), v].join(), r * 3.6 + 10, r * 3 + 10, r * 1.7 + 5, r * 2.6 + 5, () => { const n = 13; S.group(M.teal, { sm: r * 0.12, sd: 3 }, () => { for (let i = 0; i < n; i++) { const u = i / n, a = PI * 0.92 - u * PI * 1.32, b = PI * 0.92 - (i + 1) / n * PI * 1.32, R = r * (1.12 - u * 0.2); S.cap(cos(a) * R - r * 0.2, -sin(a) * R - r * 0.8, r * (0.72 - u * 0.56), cos(b) * R - r * 0.2, -sin(b) * R - r * 0.8, r * (0.72 - (u + 1 / n) * 0.56)); } S.cap(-r * 1.3, 0, r * 0.32, r * 0.7, 0, r * 0.2); }); S.group(F.foam, { sm: 0, z: 8, sd: v }, () => { for (let i = 0; i < 9; i++) { const u = i / 8, a = PI * 0.62 - u * PI * 1.02, R = r * (1.52 - u * 0.5); S.ell(cos(a) * R - r * 0.2, -sin(a) * R - r * 0.8, r * (0.12 + h2(i, v) * 0.1), r * (0.1 + h2(i, v + 4) * 0.08), 0); } for (let i = 0; i < 5; i++) S.ell(-r * 1.2 + i * r * 0.44, r * 0.02, r * 0.16, r * 0.09, 0); }); });
  const curl = (r, v) => get(['wave', round(r), v].join(), r * 4.4 + 12, r * 3 + 12, r * 2.2 + 6, r * 2.6 + 6, () => {
    S.group(M.teal, { sm: r * 0.05, sd: 3 + v }, () => S.slab([[-2.0 * r, 0.1 * r], [-1.5 * r, -0.5 * r], [-1.0 * r, -1.3 * r], [-0.35 * r, -2.0 * r], [0.35 * r, -2.2 * r], [0.95 * r, -1.95 * r], [1.25 * r, -1.45 * r], [1.2 * r, -1.0 * r], [0.95 * r, -1.35 * r], [0.5 * r, -1.55 * r], [0.05 * r, -1.35 * r], [-0.2 * r, -0.85 * r], [0.05 * r, -0.35 * r], [0.7 * r, -0.1 * r], [1.5 * r, 0.1 * r]], r * 0.42, r * 0.5));
    for (let i = 0; i < 6; i++) { const k = i / 5, L = []; for (let j = 0; j <= 8; j++) { const u = j / 8, a = PI * 1.02 - u * PI * (0.86 + k * 0.1), R = r * (1.42 - k * 0.72); L.push([cos(a) * R * 0.95 + 0.12 * r, -r * 0.72 + -sin(a) * R * 0.98]); } S.ln(L, i % 2 ? '#92f0e0' : '#1a807a', 1); }
    S.group(F.foam, { sm: 0.4, z: 9, sd: v }, () => { const E = [[-0.7, -1.75], [-0.35, -2.05], [0.0, -2.22], [0.35, -2.28], [0.7, -2.16], [1.0, -1.92], [1.24, -1.55], [1.26, -1.12], [1.12, -0.88]]; E.forEach((p, i) => S.ell(p[0] * r, p[1] * r, r * (0.13 + h2(i, v) * 0.11), r * (0.1 + h2(i, v + 4) * 0.08), 0)); for (let i = 0; i < 9; i++) S.ell((-1.9 + i * 0.44) * r, 0.02 * r, r * (0.15 + h2(i, v + 9) * 0.09), r * (0.09 + h2(i, v + 2) * 0.06), 0); });
    for (let i = 0; i < 7; i++) S.px((1.0 + h2(i, v) * 0.7) * r, (-0.9 + h2(i, v + 6) * 0.7) * r, '#ffffff');
  }); void curlOld;
  LOOK.undertow = {
    body: q => ({ rot: q.t < 8 ? 0 : -3 * ease((q.t - 8) / 24) }),
    back(ctx, q) { wake(ctx, q.h, q.cam, '#1a807a', '#b8fff0', 8); blit(ctx, W.crown(F.sea, F.foam, 12, 1 + (q.t >> 1) % 6, 4, false), q.X, q.FY, 1, 0.9); },
    front(ctx, q) { const s = round((14 + 7 * sin(c1(q.u * 1.15) * PI)) / 1.5) * 1.5; blit(ctx, curl(s, (q.t >> 2) % 3), q.X + q.f * 6, q.FY + 1, -q.f, 0.88); },
    catch() { SW.audio.sfx('burst'); }, tick(q) { pop(q, 9, '#e0fff8'); SW.audio.sfx('burst'); }, out(q) { tail(20, q.h.x, q.h.fy, q.f, (ctx, X, Y, t) => blit(ctx, W.crown(F.sea, F.foam, 20, min(7, t >> 1), 6, t < 1), X, Y, 1), 1); bits(q, 'maren', 1, 8); SW.audio.sfx('explode'); }
  };

  // ---- 12. Kova: the tiger drags, the eagle lifts, the tortoise comes down on them
  LOOK.threebeasts = {
    body: q => (q.t < 22 ? { rot: -1.35 * ease(q.t / 5), dy: -4 } : q.t < 48 ? { rot: -1.35 + ease((q.t - 22) / 8) * 1.2 + sin(q.t * 0.35) * 0.16 } : { rot: -1.5 }),
    back(ctx, q) { const { X, Y, FY, f, t } = q; if (t < 22) { rush(ctx, X, FY, f, t, 10, '#ffb07a', 32); blit(ctx, W.dust(F.dustJ || F.dust, 12, (t >> 1) % 8, 5), X - f * 46, FY, f, 0.8); } else if (t < 48) lift(ctx, X, Y, t, 10, '#e2f3ff'); else lift(ctx, X, Y, t, 12, '#c8ffd8', true); },
    front(ctx, q) {
      const { X, Y, FY, f, t } = q;
      if (t < 24) blit(ctx, B.tiger(54, { run: t / 9, roar: 0.4 + q.sq * 0.6 }), X - f * 38 - (t > 20 ? f * (t - 20) * 5 : 0), FY, f, t > 20 ? 1 - (t - 20) / 5 : 1);
      if (t > 19 && t < 52) blit(ctx, B.eagle(46, { flap: t / 11, talons: 1, scream: t < 26 ? 1 : 0 }), X + f * max(0, t - 47) * 6, Y - 45 - max(0, t - 47) * 5, f, t > 48 ? 1 - (t - 48) / 4 : c1((t - 19) / 3));
      if (t > 46) { const u = c1((t - 46) / 13); blit(ctx, B.shell(23, { rot: t * 0.12 * f }), X, Y - 62 + u * 34, f); }
    },
    catch() { SW.audio.sfx('roar'); }, tick(q) { pop(q, 10, '#ffe8d6'); bits(q, 'kova', 0, 3); SW.audio.sfx('heavy'); },
    out(q) { tail(24, q.h.x, q.h.fy, q.f, (ctx, X, Y, t, u) => blit(ctx, B.shell(23, { rot: 0.12 * 59 }), X, Y - 22 - sin(c1(u * 1.4) * PI) * 12, 1, 1 - max(0, u - 0.6) * 2.5), 1); bits(q, 'kova', 2, 10); SW.audio.sfx('explode'); }
  };

  // ---- 13. Tarek: the chain. Swung round over his head, or put down on one side and then on the other
  const cuff = (ctx, X, Y, front, rot) => { for (let i = 0; i < 2; i++) coil(ctx, X, Y - 13 - i * 6, Y - 14 - i * 6, 7, 2.4, 0.9, front, (x, y, a, u, k) => { if (k % 2 === 0) blit(ctx, link(dirOf(a), (k >> 1) & 1), x, y); }, i * 0.6); void rot; };
  LOOK.chain = {
    body: q => ({ rot: q.h.d.path === 'swing' ? -1.5 * ease(q.t / 8) * q.f * 0 - 1.5 * ease(q.t / 8) : -q.f * 0 + (q.t < 14 ? -1.6 * ease(q.t / 14) : q.t < 22 ? -2.9 : -2.9 + ease((q.t - 22) / 14) * -3) }),
    back(ctx, q) { wake(ctx, q.h, q.cam, '#7a5a10', '#fff1c1', 8); cuff(ctx, q.X, q.Y, false); },
    front(ctx, q) { const { X, Y, PX, PY, f } = q, hx = PX + f * 5, hy = PY - 30; chain(ctx, sag([hx, hy], [X, Y - 16], 3 + sin(q.t * 0.7) * 2)); cuff(ctx, X, Y, true); },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 9, '#fff1c1'); SW.audio.sfx('heavy'); if (q.h.d.slam && HF && q.t === 20) { HF.slam(q.h.x, q.h.fy, 2, { dir: -q.f }); jolt(5); } },
    out(q) { const px = q.h.a.p.x, py = q.h.a.p.y; tail(13, px, py, q.f, (ctx, X, Y, t, u, f) => { const L = 46 * (1 - u); chain(ctx, sag([X + f * 6, Y - 24], [X + f * (8 + L), Y - 20 - L * 0.3], 6 + t)); }, 1); bits(q, 'tarek', 0, 6); SW.audio.sfx('swing'); }
  };

  // ---- 14. Bando: the long arm
  LOOK.arm = {
    body: q => (q.h.sk.m === 1 ? { rot: -3.4 * ease(q.t / 28) } : { rot: -0.5 * ease(q.t / 10), sx: 1 - (q.t > 24 ? 0.12 : 0) }),
    back(ctx, q) { if (q.h.sk.m === 1) wake(ctx, q.h, q.cam, '#74902c', '#ecffc0', 8); else rush(ctx, q.X, q.FY, -q.f, q.t, 6, '#d2f07e', 24); },
    front(ctx, q) { const { X, Y, PX, PY, f, t } = q, sx = PX + f * 3, sy = PY - 22, pts = q.h.sk.m === 1 ? bez([sx, sy], [sx - f * 4, sy - 26], [lerp(sx, X, 0.6), min(sy, Y) - 30], [X, Y - 10], 12) : sag([sx, sy], [X - f * 4, Y - 14], 7 * (1 - q.u)); limb(ctx, pts, 3.6, 3, M.skin); for (let i = 1; i < 6; i++) { const p = pts[round(i / 6 * (pts.length - 1))], a = pts[max(0, round(i / 6 * (pts.length - 1)) - 1)]; blit(ctx, piece(M.wrap, 8, dirOf(Math.atan2(p[1] - a[1], p[0] - a[0])), i % 3, true), p[0], p[1]); } { const n = pts.length, a = Math.atan2(pts[n - 1][1] - pts[n - 3][1], pts[n - 1][0] - pts[n - 3][0]); blit(ctx, fist(M.skin, 11, dirOf(a)), X, q.h.sk.m === 1 ? Y - 12 : Y - 15); } if (q.h.sk.m === 3 && t > 14) { const k = ease((t - 14) / 12), bx = PX - f * (12 + 26 * k), by = PY - 22 - 6 * k; limb(ctx, sag([PX - f * 2, PY - 21], [bx, by], 9), 3.6, 4, M.skin); limb(ctx, sag([PX - f * 5, PY - 19], [lerp(PX, bx, 0.7), by + 3], 5), 4.6, 4.6, M.wrap); blit(ctx, fist(M.skin, 14, f > 0 ? 8 : 0), bx, by); if (t > 22) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const r = 16 + ((t * 2 + i * 7) % 14), a = i / 5 * 6.28 + t * 0.2; ctx.fillRect(round(bx + cos(a) * r), round(by + sin(a) * r), 2, 2); } } } },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 9, '#ecffc0'); SW.audio.sfx('hit'); },
    out(q) { if (q.h.sk.m === 3) { const px = q.h.a.p.x, py = q.h.a.p.y; tail(15, px, py, q.f, (ctx, X, Y, t, u, f) => { const L = t < 4 ? 14 + t * 17 : 80 * (1 - (t - 4) / 11); limb(ctx, sag([X + f * 3, Y - 21], [X + f * L, Y - 19], 2), 4, 4, M.skin); limb(ctx, sag([X + f * L * 0.55, Y - 20], [X + f * L * 0.85, Y - 19], 1), 4.6, 4.6, M.wrap); blit(ctx, fist(M.skin, 16, f > 0 ? 0 : 8), X + f * (L + 6), Y - 19); if (t < 6) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) ctx.fillRect(round(X + f * (L * 0.2 + h2(i, t) * L * 0.6) - 8), round(Y - 32 + i * 4), 16, 1); } }, 1); pop(q, 17, '#ffffff'); } bits(q, 'bando', 0, 7); SW.audio.sfx('heavy'); SW.audio.sfx('explode'); }
  };

  // ---- 15. Moro: hands out of a pool of shadow, under, and thrown back out
  const pool = (w, v) => get(['pool', round(w), v].join(), w * 2 + 10, 22, w + 5, 11, () => { S.group(M.shadow, { sm: 0, cast: false, sd: v }, () => { S.ell(0, 0, w, 5.4, 0); for (let i = 0; i < 7; i++) S.ell((h2(i, v) * 2 - 1) * w * 0.9, (h2(i, v + 5) - 0.5) * 5, 5 + h2(i, v + 7) * 5, 2.2, 0); }); S.poly([[-w * 0.78, 0], [-w * 0.4, -3], [w * 0.4, -3], [w * 0.78, 0], [w * 0.4, 3], [-w * 0.4, 3]], '#030208'); for (let i = 0; i < 3; i++) S.ln([[-w * (0.6 - i * 0.18), -1 + i], [w * (0.5 - i * 0.12), -1 + i]], '#1a1734', 1); });
  LOOK.hands = {
    body: q => ({ rot: q.t < 10 ? 0 : sin(q.t * 0.8) * 0.1, clip: 1 }),
    back(ctx, q) { blit(ctx, pool(26 * ease(q.t / 7) + 1, (q.t >> 3) % 3), q.X0, q.FY + 1, 1); this.arms(ctx, q, false); },
    arms(ctx, q, front) { const { X, Y, FY, t, X0 } = q; for (let i = 0; i < 6; i++) { if ((i % 2 === 0) !== front) continue; const s = i % 4 < 2 ? 1 : -1, bx = X0 + (i - 2.5) * 8, hgt = min(Y, FY) - 8 - (i % 3) * 8, k = ease((t - i) / 7), tx = lerp(bx, X + s * 4, k), ty = min(FY + 2, lerp(FY + 6, hgt, k)); if (ty > FY - 2) continue; limb(ctx, bez([bx, FY + 2], [bx + s * 10, FY - 12], [tx + s * 12, ty + 8], [tx, ty], 7), 2.6, 1.8, M.shadow); ctx.save(); ctx.translate(round(tx), round(ty)); ctx.rotate(-s * 1.1); blit(ctx, hand(M.shadow, 7, 0.5, null, { claw: 1 }), 0, 2, 1); ctx.restore(); } },
    front(ctx, q) { this.arms(ctx, q, true); if (q.t > 20) { ctx.fillStyle = '#5a5494'; for (let i = 0; i < 4; i++) { const r = ((q.t * 1.4 + i * 9) % 30); ctx.fillRect(round(q.X0 - r), q.FY + 1, 2, 1); ctx.fillRect(round(q.X0 + r), q.FY + 1, 2, 1); } } },
    catch() { SW.audio.sfx('deny'); }, tick(q) { pop(q, 8, '#d0d2ff', q.t > 20 ? 30 : 12); SW.audio.sfx('hit'); },
    out(q) { tail(26, q.h.sx, q.h.fy, q.f, (ctx, X, Y, t, u) => { const k = t < 6 ? out(t / 6) : 1 - ease((t - 10) / 14), H = 50 * k; blit(ctx, pool(26 * (1 - max(0, u - 0.6) * 2.4) + 1, (t >> 3) % 3), X, Y + 1, 1); if (H > 4) { limb(ctx, [[X, Y + 4], [X + 1, Y - H * 0.5], [X, Y - H]], 8, 6, M.shadow); blit(ctx, hand(M.shadow, 17, 0, null, { claw: 1 }), X, Y - H, 1); } }); bits(q, 'moro', 1, 8); SW.audio.sfx('explode'); }
  };

  // ---- 16. Vesper: their own shadow ties them up, then drops them
  LOOK.shadebind = {
    body: q => ({ rot: q.t < 22 ? sin(q.t * 0.5) * 0.1 : -2.4 * ease((q.t - 22) / 8), sx: 1 - q.sq * 0.1 }),
    ribs(ctx, q, front) { const { X, Y, FY, X0, t, f } = q, L = [[-7, 30], [7, 30], [-5, 18], [6, 16], [-4, 5], [5, 5]]; L.forEach((p, i) => { if ((i % 2 === 1) !== front) return; const k = ease((t - i * 0.7) / 7), bx = X0 + (i - 2.5) * 13, tx = lerp(bx, X + p[0], k), ty = lerp(FY, Y - p[1], k); band(ctx, bez([bx, FY + 1], [bx + (i - 2.5) * 5, FY - 16], [tx + (i - 2.5) * 7, ty + 12], [tx, ty], 9), 3.4, 1.4, RIB.shade, { tw: 0.045, ph: i + t * 0.06 }); }); void f; },
    back(ctx, q) { blit(ctx, pool(24 * ease(q.t / 6) + 1, 4), q.X0, q.FY + 1, 1); this.ribs(ctx, q, false); }, front(ctx, q) { this.ribs(ctx, q, true); const { X, Y } = q; if (q.t > 6) for (let i = 0; i < 3; i++) for (const L of loops(X, Y - 7 - i * 9, Y - 9 - i * 9, 7, 2.4, 0.6, true, 0)) band(ctx, L, 1.8, 1.8, RIB.shade, { ph: 0.3 + i }); },
    catch() { SW.audio.sfx('deny'); }, tick(q) { pop(q, 8, '#ff4d7a'); SW.audio.sfx('hit'); }, out(q) { bits(q, 'vesper', 1, 7); SW.audio.sfx('explode'); }
  };

  // ---- 17. Pell: shut inside the puppet
  const shutter = (side, face) => get(['maiden', side, face].join(), 40, 62, 20, 56, () => {
    const s = side; S.group(M.lacq, { sm: 1, sd: 3 }, () => S.slab([[0, 0], [s * 13, 0], [s * 14.5, -14], [s * 12, -31], [s * 8, -37], [s * 9, -46], [s * 4, -51], [0, -52]], 4, 6)); S.group(M.gold, { sm: 0, z: 6, sd: 5 }, () => { S.cap(s * 13, -1, 1.1, s * 14.3, -14, 1.1); S.cap(s * 14.3, -14, 1.1, s * 12, -31, 1.1); S.cap(0, -33, 0.9, s * 9, -33, 0.9); S.cap(0, -14, 0.9, s * 13.5, -14, 0.9); S.ell(s * 6.5, -23, 2.2, 2.6, 0); });
    if (face) { S.group(M.yang, { sm: 0.5, z: 5, sd: 7 }, () => S.slab([[0, -35], [s * 5, -36], [s * 7, -42], [s * 4.5, -49], [0, -50]], 2, 4)); S.poly([[s * 1.6, -43], [s * 5.4, -45], [s * 5, -42.4]], '#ff4d9a'); S.ln([[s * 3.4, -41], [s * 3, -37]], '#701440', 1); S.ln([[0, -38], [s * 3.2, -38.6]], '#3c0a24', 1); }
  });
  const spikeIn = get => get;
  LOOK.maiden = {
    body: q => ({ hide: q.t >= 7 && q.t < 33 }),
    doors(ctx, q, open) { const { X, FY, t } = q, sh = q.sq > 0.2 ? ((t & 1) ? 1 : -1) : 0; for (const s of [-1, 1]) blit(ctx, shutter(s, 1), X + s * open * 19 + sh, FY - (q.FY - q.Y) + 1, 1); },
    back(ctx, q) { if (q.t < 7) this.doors(ctx, q, 1 - ease(q.t / 7)); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffc8f0'; ctx.fillRect(round(q.X + (i - 1) * 7), round(q.FY - 130), 1, 78); } },
    front(ctx, q) { const { X, Y, t, h } = q; if (t >= 7) this.doors(ctx, q, t > h.d.len - 5 ? (t - h.d.len + 5) / 5 : 0); if (q.sq > 0) for (let i = 0; i < 5; i++) { const s = i & 1 ? 1 : -1, y = Y - 8 - i * 8, l = 15 * min(1, q.sq * 1.6); S.blit(ctx, blade(), X + s * (30 - l), y, -s); } },
    catch() { SW.audio.sfx('gate'); }, tick(q) { jolt(3); SW.audio.sfx('heavy'); pop(q, 9, '#ffc8f0', 22); },
    out(q) { tail(24, q.h.x - q.f * 4, q.h.fy, q.f, (ctx, X, Y, t, u) => { for (const s of [-1, 1]) { ctx.save(); ctx.translate(round(X + s * (12 + t * 1.6)), round(Y - sin(u * PI) * 8)); ctx.rotate(s * t * 0.05); blit(ctx, shutter(s, 1), 0, 0, 1, 1 - max(0, u - 0.6) * 2.5); ctx.restore(); } }); bits(q, 'pell', 2, 8); SW.audio.sfx('explode'); }
  };
  const blade = () => get('blade', 26, 10, 3, 5, () => { S.group(M.iron, { sm: 0, sd: 2 }, () => S.slab([[0, -2], [14, -1.6], [20, 0], [14, 1.6], [0, 2]], 1.4, 2.4)); S.group(M.gold, { sm: 0, z: 2 }, () => S.cap(0, -2.4, 1, 0, 2.4, 1)); }); void spikeIn;

  // ---- 18. Pell: strings on every limb, danced about, cut down
  const cross = v => get(['cross', v].join(), 52, 26, 26, 13, () => { S.rotate((v - 1) * 0.22); S.group(M.wood, { sm: 0, sd: 3 }, () => { S.cap(-19, 0, 2, 19, 0, 2); S.cap(-4, -5, 1.8, 5, 5, 1.8); }); S.group(M.gold, { sm: 0, z: 3 }, () => { for (const x of [-19, 19]) S.ell(x, 0, 2.6, 2.6, 0); S.ell(0, 0, 3, 3, 0); }); });
  LOOK.strings = {
    body: q => ({ rot: q.t < 36 ? sin(q.t * 0.42) * 0.42 : -2.2 * ease((q.t - 36) / 5), sy: 1 + (q.t < 36 ? 0.04 : 0) }),
    back(ctx, q) { if (q.t < 36) return; lift(ctx, q.X, q.Y, q.t, 10, '#ffc8f0', true); },
    front(ctx, q) { const { X, Y, PX, PY, f, t } = q; const bx = X - f * 2 + sin(t * 0.42) * 5, by = Y - 66, tilt = 1 + round(sin(t * 0.42)); if (t < 37) { ctx.fillStyle = '#ffd8f4'; const L = [[-18, 8, -12], [18, -8, -12], [-9, 4, -30], [9, -5, -4], [0, 0, -31]]; for (const p of L) { const x0 = bx + p[0], y0 = by, x1 = X - p[1], y1 = Y + p[2], n = max(4, round(abs(y1 - y0))); for (let i = 0; i <= n; i++) ctx.fillRect(round(lerp(x0, x1, i / n)), round(lerp(y0, y1, i / n)), 1, 1); } const n = round(hyp(bx - PX, by - PY + 26)); for (let i = 0; i <= n; i += 1) ctx.fillRect(round(lerp(PX + f * 7, bx, i / n)), round(lerp(PY - 28, by, i / n) + sin(i / n * PI) * 6), 1, 1); } blit(ctx, cross(max(0, min(2, tilt))), bx, by - (t > 36 ? (t - 36) * 3 : 0), 1, t > 36 ? 1 - (t - 36) / 6 : ease(t / 6)); },
    catch() { SW.audio.sfx('select'); }, tick(q) { pop(q, 8, '#ffc8f0'); SW.audio.sfx('swing'); }, out(q) { bits(q, 'pell', 0, 8); SW.audio.sfx('explode'); }
  };

  // ---- 19. Ume: a vine takes them up by the waist and cracks like a whip.   20. The flytrap chews and spits
  const thorn = (i, s) => get(['thorn', i, s].join(), 14, 14, 7, 7, () => { S.rotate(i / N16 * PI * 2); S.group(M.bone, { sm: 0 }, () => S.cap(0, s * 1.5, 1.5, 1.4, s * 5.4, 0.4)); });
  LOOK.vine = {
    body: q => ({ rot: q.t < 17 ? -0.5 * ease(q.t / 12) : -0.5 - 2.4 * ease((q.t - 17) / 15) }),
    path(q) { const { X, Y, X0, FY, f } = q; return bez([X0 - f * 10, FY + 6], [X0 - f * 34, FY - 34], [X - f * 34, Y - 22 - max(0, FY - Y) * 0.3], [X - f * 6, Y - 13], 12); },
    back(ctx, q) { if (q.t > 24) wake(ctx, q.h, q.cam, '#386c14', '#efffd0', 7); const pts = this.path(q); blit(ctx, W.crash(F.mudW, 9, min(7, 1 + (q.t >> 2)), 4, false), q.X0 - q.f * 10, q.FY + 1, q.f); under(ctx, q.FY, () => limb(ctx, pts, 4.6, 2.8, M.vine)); for (let i = 1; i < 12; i += 2) { const a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); blit(ctx, thorn(dirOf(a), i & 2 ? 1 : -1), pts[i][0], pts[i][1]); } coil(ctx, q.X, q.Y - 9, q.Y - 18, 7, 2.6, 1.9, false, (x, y, a) => blit(ctx, piece(M.vine, 5, dirOf(a), 0, true), x, y)); },
    front(ctx, q) { coil(ctx, q.X, q.Y - 9, q.Y - 18, 7, 2.6, 1.9, true, (x, y, a, u, i) => { blit(ctx, piece(M.vine, 5, dirOf(a), i % 3, true), x, y); if (i % 4 === 1) blit(ctx, thorn(dirOf(a), 1), x, y); }); },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 8, '#efffd0'); }, out(q) { bits(q, 'ume', 1, 9); SW.audio.sfx('swing'); }
  };
  LOOK.flytrap = {
    body: q => ({ hide: q.t > 7 && q.t < 37, rot: q.t >= 37 ? -1.4 : 0 }),
    back(ctx, q) { blit(ctx, W.crash(F.mudW, 11, min(7, 1 + (q.t >> 2)), 4, false), q.X, q.FY + 1, 1); if (q.t <= 7) blit(ctx, B.flytrap(39, 0.1 + 0.9 * ease(q.t / 8)), q.X, q.FY + 2, q.f); },
    front(ctx, q) { const { X, FY, f, t, h } = q; if (t <= 7) return; const op = t > h.d.len - 6, k = op ? 1 - ease((t - h.d.len + 6) / 5) * 0.9 : 1 - q.sq * 0.34, w = sin(t * 0.7) * 2 * (1 + q.sq * 2); blit(ctx, B.flytrap(39, k), X + w, FY + 2 - q.sq * 3, f); if (!op) { ctx.fillStyle = '#9ef01a'; for (let i = 0; i < 3; i++) { const y = (t * 1.3 + i * 11) % 26; ctx.fillRect(round(X + (i - 1) * 9), round(FY - 28 + y), 1, 3); } } },
    catch() { SW.audio.sfx('gate'); }, tick(q) { jolt(2); SW.audio.sfx('heavy'); bits(q, 'ume', 2, 3); },
    out(q) { tail(26, q.h.sx, q.h.fy, q.f, (ctx, X, Y, t, u, f) => blit(ctx, B.flytrap(39, t < 14 ? 0 : 0.5), X, Y + 2 + max(0, t - 14) * 2.6, f, 1 - max(0, u - 0.7) * 3)); fx.list.push({ k: 'GRbits', x: q.h.x, y: q.h.y - 14, L: W.pieces && (W.pieces('ume', 2) || W.pieces('ume', 0)), n: 10, big: 1, f: q.f, sd: q.h.seed, G: q.h.fy, f0: SW.frame, life: 34, max: 34 }); SW.audio.sfx('burst'); }
  };

  // ---- 21. Dune: a hand of sand closes.   22. The floor itself opens a mouth
  LOOK.sandhand = {
    body: q => ({ sx: 1 - q.sq * 0.16, rot: q.t > 24 ? -0.5 * ease((q.t - 24) / 8) : 0 }),
    arm(ctx, q) { const { X, Y, X0, FY, f } = q; under(ctx, FY, () => limb(ctx, bez([X0 - f * 8, FY + 8], [X0 - f * 16, FY - 10], [X - f * 6, Y + 18], [X, Y + 4], 8), 10, 7.5, M.sand)); },
    back(ctx, q) { const k = 0.1 + 0.6 * ease((q.t - 2) / 7) + q.sq * 0.3; blit(ctx, W.crash(M.sand, 15, min(7, 1 + (q.t >> 2)), 4, false), q.X0 - q.f * 8, q.FY + 1, q.f); this.arm(ctx, q); blit(ctx, hand(M.sand, 25, k, 'back'), q.X, q.Y + 6, q.f); },
    front(ctx, q) { const k = 0.1 + 0.6 * ease((q.t - 2) / 7) + q.sq * 0.3; blit(ctx, hand(M.sand, 25, k, 'front'), q.X, q.Y + 6, q.f); ctx.fillStyle = '#ecc684'; for (let i = 0; i < 7; i++) { const y = (q.t * 1.6 + h2(i, 4) * 30) % 30; ctx.fillRect(round(q.X + (h2(i, 9) - 0.5) * 34), round(q.Y - 14 + y), 1, 2); } },
    catch(q) { if (HF) HF.slam(q.h.x, q.h.fy, 2, { own: 1 }); SW.audio.sfx('heavy'); }, tick(q) { pop(q, 9, '#fff0c8'); jolt(3); SW.audio.sfx('heavy'); },
    out(q) { tail(24, q.h.x - q.f * 8, q.h.y, q.f, (ctx, X, Y, t, u, f) => { if (t < 9) { blit(ctx, hand(M.sand, 25, t < 3 ? 0.5 : 0), X, Y + 8 + t, f); } else blit(ctx, W.crash(M.sand, 20, min(7, (t - 9) >> 1), 6, false), X, Y + 22, f); }); bits(q, 'dune', 0, 9); SW.audio.sfx('explode'); }
  };
  const mawRing = (r, open, front) => { open = round(open * 5) / 5; return get(['maw', round(r), open, front ? 1 : 0].join(), r * 2.5 + 12, r * 1.6 + 16, r * 1.25 + 6, r * 1.0 + 8, () => {
    if (!front) { S.group(M.sand, { sm: 2, cast: false, sd: 3 }, () => S.ell(0, 0, r * 1.12, r * 0.34, 0)); S.poly(Array.from({ length: 16 }, (_, i) => [cos(i / 16 * PI * 2) * r * 0.86, sin(i / 16 * PI * 2) * r * 0.23]), '#140802'); S.poly(Array.from({ length: 16 }, (_, i) => [cos(i / 16 * PI * 2) * r * 0.5, 1 + sin(i / 16 * PI * 2) * r * 0.13]), '#5a2408'); }
    const n = 9; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * PI + (front ? 0 : PI), x = cos(a) * r * 0.94, y = sin(a) * r * 0.27, l = r * (0.5 + h2(i, 3) * 0.2), lean = -cos(a) * r * (1 - open) * 0.75; S.group(front ? M.bone : M.bone, { sm: 0, z: front ? 6 : -3, dark: front ? 0 : -0.2, sd: i }, () => { S.cap(x, y, r * 0.09, x + lean * 0.4, y - l * 0.6, r * 0.065); S.cap(x + lean * 0.4, y - l * 0.6, r * 0.065, x + lean, y - l * (0.75 + open * 0.25), 0.5); }); }
    if (front) S.group(M.sand, { sm: 2, cast: false, z: 8, sd: 8 }, () => { for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * PI; S.ell(cos(a) * r * 1.02, sin(a) * r * 0.31 + 2, r * 0.17, r * 0.1, 0); } });
  }); };
  LOOK.sandmaw = {
    body: q => ({ clip: 1, rot: q.t > 8 && q.t < 32 ? sin(q.t * 0.9) * 0.16 : 0 }),
    k: q => (q.t < 8 ? ease(q.t / 8) : 1), op: q => (q.t < 14 ? 1 : q.t < 32 ? 1 - ease((q.t - 14) / 8) * 0.9 + q.sq * 0.35 : 1),
    back(ctx, q) { const r = 27 * this.k(q); if (r > 5) blit(ctx, mawRing(r, c1(this.op(q)), false), q.X0, q.FY + 2, 1); },
    front(ctx, q) { const r = 27 * this.k(q); if (r > 5) blit(ctx, mawRing(r, c1(this.op(q)), true), q.X0, q.FY + 2, 1); ctx.fillStyle = '#ecc684'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + q.t * 0.16, R = 34 - ((q.t * 0.9 + i * 5) % 26); ctx.fillRect(round(q.X0 + cos(a) * R), round(q.FY + 2 + sin(a) * R * 0.28), 2, 1); } },
    catch(q) { if (HF) HF.slam(q.h.sx, q.h.fy, 2, { own: 1 }); SW.audio.sfx('gate'); }, tick(q) { jolt(3); pop(q, 9, '#fff0c8', 28); SW.audio.sfx('heavy'); },
    out(q) { tail(26, q.h.sx, q.h.fy, q.f, (ctx, X, Y, t) => { blit(ctx, W.crown(M.sand, F.dust, 24, min(7, t >> 1), 4, t < 1), X, Y, 1); blit(ctx, W.crash(M.sand, 22, min(7, 1 + (t >> 2)), 8, false), X, Y + 1, 1); }); bits(q, 'dune', 4, 10); SW.audio.sfx('explode'); }
  };

  // ---- 23. Slick: carried off inside him, then spat out
  const blob = (w, h, v) => { w = round(w); h = round(h); return get(['blob', w, h, v].join(), w * 2.6 + 12, h * 1.5 + 14, w * 1.3 + 6, h * 1.25 + 7, () => { S.group(M.slime, { sm: 4, sd: 5, cast: false }, () => { S.ell(0, -h * 0.5, w, h * 0.56, 0); S.ell(-w * 0.5, -h * 0.2, w * 0.62, h * 0.24, 0); S.ell(w * 0.52, -h * 0.22, w * 0.56, h * 0.24, 0); for (let i = 0; i < 4; i++) S.ell((h2(i, v) * 2 - 1) * w * 1.1, -1.6, 3 + h2(i, v + 3) * 4, 2.4, 0); }); }); };
  LOOK.gulp = {
    body: q => ({ rot: sin(q.t * 0.4) * 0.5 - 0.6, sx: 0.92, dy: -4 }),
    back(ctx, q) { rush(ctx, q.X, q.FY, q.f, q.t, 6, '#96ecc0', 24); ctx.fillStyle = '#1c8a5e'; for (let i = 0; i < 8; i++) { const x = q.X - q.f * (18 + i * 7); ctx.fillRect(round(x), q.FY - 1, 5 - (i >> 1), 2); } },
    front(ctx, q) { const { X, FY, t, f } = q, w = 20 + sin(t * 0.5) * 2 + q.sq * 4, hh = 36 - sin(t * 0.5) * 3 - q.sq * 6; blit(ctx, blob(w, hh, (t >> 2) % 3), X, FY + 1, f, 0.66); ctx.fillStyle = '#eafff4'; for (let i = 0; i < 6; i++) { const y = (t * 0.7 + h2(i, 3) * 26) % 26; ctx.fillRect(round(X + (h2(i, 5) - 0.5) * w * 1.3), round(FY - 4 - y), 1 + (i & 1), 1 + (i & 1)); } },
    catch() { SW.audio.sfx('burst'); }, tick(q) { pop(q, 8, '#d8f3dc'); SW.audio.sfx('hit'); }, out(q) { tail(18, q.h.x - q.f * 14, q.h.fy, q.f, (ctx, X, Y, t, u, f) => blit(ctx, blob(22 + t * 0.6, max(6, 32 - t * 1.6), t >> 2), X, Y + 1, f, 0.66 * (1 - max(0, u - 0.5) * 2)), 1); fx.list.push({ k: 'GRbits', x: q.h.x, y: q.h.y - 14, L: W.pieces && (W.pieces('slick', 1) || W.pieces('slick', 0)), n: 10, big: 1, f: q.f, sd: q.h.seed, G: q.h.fy, f0: SW.frame, life: 34, max: 34 }); SW.audio.sfx('burst'); SW.audio.sfx('swing'); }
  };

  // ---- 24. Vega: they fall into the sky, and then the floor remembers them
  const well = (r, v) => get(['well', round(r), v].join(), r * 5 + 10, r * 3 + 10, r * 2.5 + 5, r * 1.5 + 5, () => { S.rotate(-0.16); for (const back of [1, 0]) { S.group(M.star, { sm: 0, z: back ? -6 : 8, cast: false, sd: v }, () => { for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; if ((sin(a) < 0) !== !!back) continue; const b = (i + 1) / 24 * PI * 2; S.cap(cos(a) * r * 2.1, sin(a) * r * 0.5, 1.2 + h2(i, v) * 1.3, cos(b) * r * 2.1, sin(b) * r * 0.5, 1.2 + h2(i + 1, v) * 1.3); } }); if (back) S.group(M.voidM, { sm: 0, cast: false }, () => S.ell(0, 0, r, r, 0)); } }, { glow: '#4a2c94' });
  LOOK.gravity = {
    body: q => ({ rot: q.t < 34 ? -PI * ease((q.t - 4) / 20) : -PI, sy: q.t > 36 ? 1.12 : 1 }),
    back(ctx, q) { const { X, Y, X0, FY, t } = q; const wy = FY - 128; if (t < 35) { lift(ctx, X, Y, t, 14, '#b08cff'); blit(ctx, well(10 * ease(t / 8) + 1, (t >> 2) % 3), X0, wy, 1); } else { lift(ctx, X, Y, t, 18, '#e4d8ff', true); wake(ctx, q.h, q.cam, '#4a2c94', '#e4d8ff', 9); ctx.fillStyle = '#7c50e0'; for (let i = 0; i < 5; i++) { const y = lerp(wy, Y - 20, i / 5); ctx.fillRect(round(X - 16 + i * 2), round(y), 32 - i * 4, 1); } } },
    front(ctx, q) { const { X, Y, t } = q; ctx.fillStyle = '#e4d8ff'; for (let i = 0; i < 9; i++) { const k = (h2(i, 3) + t * 0.05) % 1, a = i / 9 * 6.28 + k * 3; ctx.fillRect(round(X + cos(a) * 24 * (1 - k)), round(Y - 16 + sin(a) * 18 * (1 - k)), 1 + (k > 0.5 ? 1 : 0), 1); } },
    catch() { SW.audio.sfx('tele'); }, tick(q) { pop(q, 9, '#e4d8ff'); SW.audio.sfx('zap'); }, out(q) { tail(16, q.h.x, q.h.fy, q.f, (ctx, X, Y, t, u) => { ctx.fillStyle = t < 4 ? '#ffffff' : '#9d6cff'; const r = 8 + out(u) * 54; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28; ctx.fillRect(round(X + cos(a) * r), round(Y - 1 + sin(a) * r * 0.2), 3, 1); } }); bits(q, 'vega', 2, 9); SW.audio.sfx('explode'); }
  };

  // ---- 25. Ferra: two plates of scrap, a press
  const plate = s => get(['plate', s].join(), 34, 54, s > 0 ? 6 : 28, 48, () => { S.group(M.iron, { sm: 1, sd: 3 }, () => S.slab([[0, 2], [s * 13, 4], [s * 18, -8], [s * 15, -27], [s * 17, -40], [s * 7, -44], [0, -41]], 3, 5)); S.group(M.rust, { sm: 1, z: 4, sd: 6 }, () => { S.slab([[s * 3, -6], [s * 15, -4], [s * 14, -16], [s * 4, -18]], 2, 3); S.slab([[s * 5, -26], [s * 14, -29], [s * 13, -39], [s * 6, -38]], 2, 3); }); S.group(M.iron, { sm: 0, z: 8, sd: 8 }, () => { for (const [x, y] of [[4, -2], [4, -22], [4, -38], [14, -10], [13, -33]]) S.ell(s * x, y, 1.6, 1.6, 0); S.cap(s * 18, -20, 2.6, s * 26, -20, 2.2); }); });
  LOOK.press = {
    body: q => ({ sx: 1 - (q.t > 6 ? 0.14 : 0) - q.sq * 0.3, sy: 1 + q.sq * 0.12 }),
    gap: q => (q.t < 7 ? lerp(46, 9, ease(q.t / 7)) : q.t > q.h.d.len - 4 ? 9 + (q.t - q.h.d.len + 4) * 5 : 11 - q.sq * 5),
    back(ctx, q) { const g = this.gap(q); blit(ctx, plate(-1), q.X - g, q.Y + 2, 1); }, front(ctx, q) { const g = this.gap(q); blit(ctx, plate(1), q.X + g, q.Y + 2, 1); if (q.sq > 0.3) { ctx.fillStyle = '#ffe28a'; for (let i = 0; i < 9; i++) { const a = h2(i, q.t) * 6.28, r = 12 + h2(i, q.t + 5) * 16; ctx.fillRect(round(q.X + cos(a) * r), round(q.Y - 18 + sin(a) * r), 2, 1); } } },
    catch() { SW.audio.sfx('gate'); }, tick(q) { jolt(4); pop(q, 10, '#e0ecff'); SW.audio.sfx('heavy'); SW.audio.sfx('block'); },
    out(q) { tail(24, q.h.x - q.f * 6, q.h.y, q.f, (ctx, X, Y, t, u) => { for (const s of [-1, 1]) { ctx.save(); ctx.translate(round(X + s * (14 + t * 2.4)), round(Y - sin(c1(u * 1.2) * PI) * 18 + t * 0.6)); ctx.rotate(s * t * 0.09); blit(ctx, plate(s), 0, 0, 1, 1 - max(0, u - 0.6) * 2.5); ctx.restore(); } }); bits(q, 'ferra', 0, 10); SW.audio.sfx('explode'); }
  };

  // ---- 26. Rook: two of him have an arm and a leg each
  LOOK.clones = {
    body: q => ({ rot: -q.t * 0.42 }),
    pair(ctx, q, front) { const { X, Y, t, h } = q, sheet = h.a.p.sheet ? h.a.p.sheet() : 'rook'; for (let i = 0; i < 2; i++) { const a = t * 0.4 + i * PI, z = sin(a); if ((z > 0) !== front) continue; const x = X + cos(a) * 17, y = Y + 3 + z * 3; for (let k = 2; k >= 1; k--) art.draw(ctx, sheet, 'a3', 1, X + cos(a - k * 0.35) * 17, y, cos(a) > 0, { alpha: 0.22 }); art.draw(ctx, sheet, 'a3', 1, x, y, cos(a) > 0, { alpha: front ? 1 : 0.8 }); } },
    back(ctx, q) { ctx.fillStyle = '#2ec4b6'; for (let i = 0; i < 26; i++) { const a = q.t * 0.4 - i * 0.16; ctx.fillRect(round(q.X + cos(a) * (24 - i * 0.2)), round(q.Y - 12 + sin(a) * 7), i < 9 ? 3 : 2, 1); } lift(ctx, q.X, q.Y, q.t, 8, '#c8fff8'); this.pair(ctx, q, false); }, front(ctx, q) { this.pair(ctx, q, true); },
    catch() { SW.audio.sfx('tele'); }, tick(q) { pop(q, 9, '#c8fff8'); SW.audio.sfx('hit'); }, out(q) { const sheet = q.h.a.p.sheet ? q.h.a.p.sheet() : 'rook'; tail(16, q.h.x, q.h.y, q.f, (ctx, X, Y, t, u) => { for (const s of [-1, 1]) art.draw(ctx, sheet, 'a4', 1, X + s * (12 + t), Y + 4 + t * 1.2, s > 0, { alpha: 1 - u }); }); SW.audio.sfx('tele'); SW.audio.sfx('swing'); }
  };

  // ---- 27. Hart: carried off on the spear
  const spearPic = () => get('spear', 132, 26, 60, 13, () => { S.group(M.wood, { sm: 0, sd: 3 }, () => S.cap(-56, 0, 1.7, 44, 0, 1.7)); S.group(M.gold, { sm: 0, z: 3 }, () => { S.cap(42, 0, 2.6, 46, 0, 2.6); S.cap(-57, 0, 2.2, -52, 0, 2.2); S.cap(-20, 0, 2, -17, 0, 2); }); S.group(M.iron, { sm: 0, z: 2, sd: 5 }, () => S.slab([[46, -3], [53, -5.4], [68, 0], [53, 5.4], [46, 3]], 2.4, 4)); S.group(B.F.red, { sm: 0, z: 4, sd: 6 }, () => { for (let i = 0; i < 6; i++) S.cap(43, 0, 1.4, 37 - i * 0.8, 4 + i * 1.1 - 3, 0.6); S.cap(43, 1, 1.6, 34, 9, 0.5); }); });
  LOOK.spear = {
    body: q => ({ rot: -0.5 * ease(q.t / 5) + sin(q.t * 1.2) * 0.05 }),
    back(ctx, q) { rush(ctx, q.X, q.FY, q.f, q.t, 12, '#f2e8cf', 40); blit(ctx, W.dust(F.dust, 12, (q.t >> 1) % 8, 5), q.PX - q.f * 12, q.PY, q.f, 0.8); },
    front(ctx, q) { const { X, Y, PX, PY, f, t } = q; blit(ctx, spearPic(), X - f * 50, (Y + PY) / 2 - 17, f); void PX; for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { const k = (t * 0.1 + i / 12) % 1, w = 3 + k * k * 24; ctx.fillStyle = k < 0.35 ? '#ffffff' : k < 0.7 ? '#ffd9a0' : '#c8503c'; ctx.fillRect(round(X + f * (24 - k * 50) - 4), round(Y - 18 + (j ? w : -w)), 8 - floor(k * 5), k < 0.5 ? 2 : 1); } },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 9, '#f2e8cf'); SW.audio.sfx('hit'); }, out(q) { const px = q.h.a.p.x, py = q.h.a.p.y; tail(12, px, py, q.f, (ctx, X, Y, t, u, f) => blit(ctx, spearPic(), X + f * (26 + out(u) * 16), Y - 18, f, 1 - max(0, u - 0.5) * 2), 1); bits(q, 'hart', 0, 6); pop(q, 15, '#ffffff'); SW.audio.sfx('heavy'); }
  };

  // ---- 28. Oda: the bell comes down over them and is rung
  const bell = v => get(['bell', v].join(), 62, 66, 31, 58, () => { S.rotate((v - 1) * 0.07); S.group(M.bronze, { sm: 1.5, sd: 4, pat: (x, y) => (abs(y + 9) < 1 || abs(y + 33) < 1 || abs(y + 13) < 0.8 ? -0.3 : abs(y + 22) < 5 && ((x / 6 % 1) + 1) % 1 < 0.2 ? -0.24 : 0) }, () => S.slab([[-20, 1], [-17, -8], [-15.5, -26], [-12, -38], [-5, -43], [5, -43], [12, -38], [15.5, -26], [17, -8], [20, 1]], 11, 13)); S.group(M.bronze, { sm: 0, z: 9, sd: 7 }, () => { S.cap(-20, 0.6, 2.4, 20, 0.6, 2.4); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) S.ell(-9 + i * 4.5, -30 - j * 5, 1.5, 1.5, 0); }); S.group(M.gold, { sm: 0, z: 6 }, () => { for (let i = 0; i < 7; i++) { const a = PI + i / 7 * PI, b = PI + (i + 1) / 7 * PI; S.cap(cos(a) * 5, -43 + sin(a) * 7, 1.9, cos(b) * 5, -43 + sin(b) * 7, 1.9); } }); });
  LOOK.bell = {
    body: q => ({ hide: q.t >= 5 && q.t < 31, rot: q.t > 31 ? -0.8 : 0 }),
    front(ctx, q) { const { X, FY, t, h } = q, y = t < 5 ? FY - 90 * (1 - t / 5) * (1 - t / 5) - 8 * (1 - t / 5) : t > h.d.len - 5 ? FY - (t - h.d.len + 5) * 9 : FY, v = q.sq > 0.1 ? 1 + ((t >> 1) & 1 ? 1 : -1) : 1; blit(ctx, bell(v), X, y, 1); if (q.sq > 0) { const r = 26 + (1 - q.sq) * 40; ctx.fillStyle = '#ffefb8'; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28; if (i % 11 < 8) ctx.fillRect(round(X + cos(a) * r), round(FY - 22 + sin(a) * r * 0.62), 2, 2); } } },
    back(ctx, q) { if (q.t < 6) lift(ctx, q.X, q.FY, q.t, 12, '#ffefb8', true); },
    catch() { SW.audio.sfx('gate'); }, tick(q, i) { jolt(6); if (HF) { HF.thud(2); HF.kick(i ? 3 : -3, 2); } SW.audio.sfx('perfect'); SW.audio.sfx('heavy'); },
    out(q) { tail(22, q.h.sx, q.h.fy, q.f, (ctx, X, Y, t, u) => blit(ctx, bell(1 + ((t >> 2) & 1)), X, Y - 45 - t * 3, 1, 1 - max(0, u - 0.5) * 2)); bits(q, 'oda', 0, 6); SW.audio.sfx('swing'); SW.audio.sfx('heavy'); }
  };

  // ---- 29. Mako: a claw of steel, up on the jets, and down with the whole suit
  const claw = k => { k = round(k * 4) / 4; return get(['claw', k].join(), 58, 58, 20, 29, () => { S.group(M.mech, { sm: 1, sd: 3 }, () => { S.ell(-6, 0, 8, 9, 0); }); S.group(M.iron, { sm: 0, z: 6, sd: 4 }, () => S.ell(-6, 0, 4, 4, 0)); for (const s of [-1, 1, 0]) { const o = s ? s * (15 - k * 5) : 0; S.group(s ? M.mech : M.iron, { sm: 0.5, z: s ? 3 : -4, sd: s + 5 }, () => { S.cap(-3, s * 5, 3.2, 7, o, 3); S.cap(7, o, 3, 20, o * (0.95 - k * 0.1), 2.6); }); S.group(M.iron, { sm: 0, z: s ? 4 : -3 }, () => { S.cap(20, o * (0.95 - k * 0.1), 2.6, 29 - k * 2, s * (6 - k * 4), 0.7); S.ell(7, o, 2, 2, 0); }); } }); };
  LOOK.claw = {
    body: q => ({ rot: q.t > 30 ? -1.5 * ease((q.t - 30) / 6) : sin(q.t * 0.6) * 0.1, sx: 1 - q.sq * 0.12 }),
    back(ctx, q) { const { PX, PY, f, t } = q; if (t < 30) { for (const s of [-1, 1]) blit(ctx, W.breath(24 + (t % 3) * 5, t, F.pyre), 0, 0, 1, 0); ctx.save(); ctx.translate(PX - f * 5, PY + 2); ctx.rotate(PI / 2); blit(ctx, W.breath(32 + (t % 3) * 6, t, F.pyre), 0, 0, 1); ctx.restore(); blit(ctx, W.dust(F.dust, 15, min(7, t >> 1), 3), PX, q.h.ay - q.cam.y, 1, t < 16 ? 0.9 : 0); } else { lift(ctx, q.X, q.Y, t, 14, '#ffe8c2', true); ctx.save(); ctx.translate(PX, PY - 30); ctx.rotate(-PI / 2); blit(ctx, W.breath(40, t, F.pyre), 0, 0, 1); ctx.restore(); } },
    front(ctx, q) { const { X, Y, PX, PY, f } = q; limb(ctx, [[PX + f * 4, PY - 18], [lerp(PX, X, 0.5), (PY + Y) / 2 - 20], [X - f * 10, Y - 16]], 3.6, 3.6, M.iron); blit(ctx, claw(0.6 + q.sq * 0.4 + (q.t < 6 ? -0.6 + q.t * 0.1 : 0)), X - f * 5, Y - 16, f); },
    catch() { SW.audio.sfx('charge'); }, tick(q) { pop(q, 9, '#ffe8c2'); SW.audio.sfx('block'); }, out(q) { tail(20, q.h.x, q.h.fy, q.f, (ctx, X, Y, t) => blit(ctx, W.blaze(24, min(8, t >> 1), 5, t < 1, F.pyre), X, Y - 12, 1)); bits(q, 'mako', 0, 9); SW.audio.sfx('explode'); }
  };

  // ---- 30. Orin: in at one door, out of another in the sky
  const doorPic = o => { o = round(o * 4) / 4; return get(['door', o].join(), 46, 62, 23, 57, () => { S.group(M.gold, { sm: 0.6, sd: 3 }, () => { S.cap(-14, 0, 2.6, -14, -40, 2.6); S.cap(14, 0, 2.6, 14, -40, 2.6); for (let i = 0; i < 8; i++) { const a = PI + i / 8 * PI, b = PI + (i + 1) / 8 * PI; S.cap(cos(a) * 14, -40 + sin(a) * 11, 2.6, cos(b) * 14, -40 + sin(b) * 11, 2.6); } S.cap(-17, 0, 2, 17, 0, 2); }); S.poly([[-12, 0], [-12, -40], [-8, -48], [0, -51], [8, -48], [12, -40], [12, 0]], '#12041c'); for (let i = 0; i < 16; i++) { const a = h2(i, 3) * 6.28, r = h2(i, 5) * 13; S.px(cos(a) * r, -26 + sin(a) * r * 1.6, h2(i, 9) > 0.5 ? '#f7d0ff' : '#b872ea'); } if (o < 1) { const w = 24 * (1 - o); S.group(M.door, { sm: 0.5, z: 6, sd: 6, pat: (x, y) => (abs(((y / 11 % 1) + 1) % 1 - 0.5) < 0.06 ? -0.3 : 0) }, () => S.slab([[-12, 0], [-12 + w, o * 4], [-12 + w, -40 - o * 4], [-12 + w * 0.6, -49], [-12 + w * 0.3, -48], [-12, -40]], 2, 3)); S.group(M.gold, { sm: 0, z: 9 }, () => S.ell(-12 + w * 0.82, -22, 1.8, 1.8, 0)); } }); };
  LOOK.doors = {
    body: q => ({ hide: q.t >= 6 && q.t < 18, rot: q.t >= 18 ? -2.9 * ease((q.t - 18) / 14) : 0 }),
    back(ctx, q) { const { X, FY, f, t, h } = q, sx = h.sx - q.cam.x, dx = h.a.p.x + f * 40 - q.cam.x, dy = h.floor - 96 - q.cam.y; if (t < 14) blit(ctx, doorPic(t < 6 ? 1 : max(0, 1 - (t - 5) / 3)), sx, h.fy - q.cam.y, f, t > 10 ? 1 - (t - 10) / 4 : ease((t + 2) / 4)); if (t > 11) { const k = c1((t - 11) / 4) * (1 - c1((t - 28) / 7)); ctx.save(); ctx.translate(round(dx), round(dy - 34)); ctx.rotate(PI); blit(ctx, doorPic(c1((t - 13) / 5)), 0, -22, 1, k); ctx.restore(); } if (t > 18) lift(ctx, X, q.Y, t, 10, '#f7d0ff', true); void FY; },
    front(ctx, q) { const sx = q.h.sx - q.cam.x; if (q.t >= 5 && q.t < 14) blit(ctx, doorPic(max(0, 1 - (q.t - 4) / 3)), sx, q.h.fy - q.cam.y, q.f, q.t > 10 ? 1 - (q.t - 10) / 4 : 1); },
    catch() { SW.audio.sfx('tele'); }, tick() { SW.audio.sfx('gate'); }, out(q) { bits(q, 'orin', 1, 8); SW.audio.sfx('explode'); }
  };

  // ---- 31. Vex: the poles pull them onto his fists, then turn round
  LOOK.magnet = {
    body: q => ({ rot: -0.35 * ease(q.t / 10), sx: 1 - q.sq * 0.1 }),
    field(ctx, q, front) { const { X, Y, PX, PY, f, t } = q, flip = t > 22, mx = (X + PX) / 2; for (let i = 0; i < 5; i++) { const r = 9 + i * 6, a0 = t * 0.09 + i * 0.5; ctx.fillStyle = (i & 1) !== (flip ? 1 : 0) ? '#e63946' : '#a8dadc'; for (let k = 0; k < 44; k++) { const a = k / 44 * 6.28 + a0; if ((sin(a) > 0) !== front || k % 11 > 7) continue; ctx.fillRect(round(mx + cos(a) * (r + 12) - 1), round((Y + PY) / 2 - 17 + sin(a) * r * 0.8), 3, i > 2 ? 1 : 2); } } for (let i = 0; i < 9; i++) { if ((i & 1) !== (front ? 1 : 0)) continue; const k = (h2(i, 3) + t * 0.06) % 1, a = i / 9 * 6.28, r = flip ? 6 + k * 34 : 40 * (1 - k); W.scatter && ctx.fillRect(round(X + cos(a) * r), round(Y - 16 + sin(a) * r * 0.8), 2, 2); } void f; },
    back(ctx, q) { this.field(ctx, q, false); }, front(ctx, q) { this.field(ctx, q, true); const { PX, PY, f, t } = q, c = t > 22 ? '#a8dadc' : '#e63946'; ctx.fillStyle = c; ctx.fillRect(round(PX + f * 13 - 3), PY - 21, 7, 7); ctx.fillStyle = '#ffffff'; ctx.fillRect(round(PX + f * 13 - 2), PY - 18, 5, 1); if (t <= 22) ctx.fillRect(round(PX + f * 13), PY - 20, 1, 5); },
    catch() { SW.audio.sfx('zap'); }, tick(q) { pop(q, 9, '#a8dadc'); SW.audio.sfx('block'); SW.audio.sfx('zap'); }, out(q) { const px = q.h.a.p.x, py = q.h.a.p.y; tail(13, px, py, q.f, (ctx, X, Y, t, u, f) => { for (let i = 0; i < 4; i++) { const r = out(u) * (30 + i * 16); ctx.fillStyle = i & 1 ? '#e63946' : '#a8dadc'; for (let k = -7; k <= 7; k++) { const a = k / 7 * 0.9; ctx.fillRect(round(X + f * (12 + cos(a) * r)), round(Y - 18 + sin(a) * r), 3, 2); } } }, 1); bits(q, 'vex', 0, 9); SW.audio.sfx('explode'); SW.audio.sfx('zap'); }
  };

  // ---- 32. Thorne: hooked and hauled over on a spine
  const vert = i => get(['vert', i].join(), 20, 20, 10, 10, () => { S.rotate(i / N16 * PI * 2); S.group(M.bone, { sm: 0.6, sd: 3 }, () => { S.ell(0, 0, 3.4, 2.8, 0); S.cap(0, 0, 1.6, -2, -6, 0.6); S.cap(0, 1, 1.3, -1.4, 5, 0.5); }); S.px(0, 0, '#5a5236'); });
  const hook = i => get(['hook', i].join(), 30, 30, 15, 15, () => { S.rotate(i / N16 * PI * 2); S.group(M.bone, { sm: 0.4, sd: 5 }, () => { S.cap(-3, 0, 2.6, 5, -1, 2.2); S.cap(5, -1, 2.2, 10, 3, 1.6); S.cap(10, 3, 1.6, 6, 9, 0.5); }); });
  LOOK.spine = {
    body: q => ({ rot: -3.6 * ease(q.t / 32) }),
    back(ctx, q) { wake(ctx, q.h, q.cam, '#968c62', '#ffffff', 7); },
    front(ctx, q) { const { X, Y, PX, PY, f } = q, a = [PX + f * 6, PY - 27], b = [X, Y - 16], pts = bez(a, [lerp(a[0], b[0], 0.3), min(a[1], b[1]) - 18], [lerp(a[0], b[0], 0.75), min(a[1], b[1]) - 16], b, 14); let L = 0; for (let i = 1; i <= 14; i++) { L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (L > 5.4) { L = 0; blit(ctx, vert(dirOf(Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]))), pts[i][0], pts[i][1]); } } blit(ctx, hook(dirOf(Math.atan2(b[1] - pts[12][1], b[0] - pts[12][0]))), b[0], b[1], 1); },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 9, '#ffffff'); SW.audio.sfx('hit'); }, out(q) { bits(q, 'thorne', 0, 8); SW.audio.sfx('heavy'); }
  };

  // ---- 33. Opal: shut in crystal, lifted, and shattered
  const crystal = (k, v) => { k = round(k * 4) / 4; return get(['crys', k, v].join(), 74, 76, 37, 68, () => { const L = [[-15, 24, -9, 5], [15, 28, 9, 5.4], [-8, 40, -5, 6.4], [9, 44, 4, 6.6], [0, 54, 0, 8.4], [-20, 13, -12, 4], [21, 15, 12, 4]]; L.forEach(([x, h, l, w], i) => { const H = h * k; if (H < 4) return; S.group(M.pink, { sm: 0, z: i * 2 - 6, sd: i * 3 + v }, () => S.slab([[x - w, 1], [x + w, 1], [x + w * 0.86 + l * 0.7, -H * 0.72], [x + l, -H], [x - w * 0.86 + l * 0.7, -H * 0.66]], w * 0.9, w * 0.9, { tx: 0.12 })); S.ln([[x - w * 0.2, 0], [x - w * 0.1 + l * 0.7, -H * 0.68], [x + l, -H]], '#ffffff', 1); }); }); };
  LOOK.crystal = {
    body: q => ({ rot: 0 }),
    back(ctx, q) { lift(ctx, q.X, q.Y, q.t, 7, '#ffd2ec'); }, front(ctx, q) { const sh = q.sq > 0.2 ? ((q.t & 1) ? 1 : -1) : 0; blit(ctx, crystal(ease(q.t / 7), 0), q.X + sh, q.Y + 6, 1, 0.76); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const k = (q.t + i * 7) % 26; if (k < 7) { const x = round(q.X + (h2(i, 3) - 0.5) * 32), y = round(q.Y - 6 - h2(i, 5) * 36), r = k < 4 ? k : 7 - k; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); } } },
    catch() { SW.audio.sfx('shard'); }, tick(q) { pop(q, 10, '#ffffff'); jolt(2); SW.audio.sfx('block'); }, out(q) { tail(22, q.h.x, q.h.y, q.f, (ctx, X, Y, t) => blit(ctx, W.shards(M.pink, 26, 11, min(7, t >> 1), false, 4, t < 1), X, Y - 16, 1), 1); bits(q, 'opal', 0, 10); SW.audio.sfx('shard'); SW.audio.sfx('explode'); }
  };

  // ---- 34. Coda: wound in the ribbons and danced round her
  LOOK.ribbon = {
    body: q => ({ rot: -q.t * 0.24 }),
    loops(ctx, q, front) { const { X, Y, t } = q; for (let i = 0; i < 2; i++) for (const L of loops(X, Y - 3, Y - 30, 10 + i * 4, 4.4, 1.9, front, t * 0.3 + i * 2.2)) band(ctx, L, i ? 1.7 : 2.8, i ? 1.7 : 2.8, i ? RIB.pale : RIB.silk, { ph: front ? 0.2 : 2.9 }); },
    back(ctx, q) { wake(ctx, q.h, q.cam, '#c8328c', '#ffe0f3', 7); this.loops(ctx, q, false); },
    front(ctx, q) { const { X, Y, PX, PY, f, t } = q; const a = [PX + f * 6, PY - 26], b = [X, Y - 16], w = sin(t * 0.5) * 12; band(ctx, bez([a[0], a[1] + 4], [lerp(a[0], b[0], 0.3), a[1] + 16 - w], [lerp(a[0], b[0], 0.7), b[1] + 14 + w], b, 14), 1.4, 1.8, RIB.pale, { tw: 0.07, ph: t * 0.25 }); band(ctx, bez(a, [lerp(a[0], b[0], 0.3), a[1] - 16 + w], [lerp(a[0], b[0], 0.7), b[1] - 14 - w], b, 14), 2, 3, RIB.silk, { tw: 0.06, ph: t * 0.2 + 1 }); this.loops(ctx, q, true); },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 8, '#ffe0f3'); SW.audio.sfx('hit'); }, out(q) { tail(16, q.h.a.p.x, q.h.a.p.y, q.f, (ctx, X, Y, t, u, f) => { band(ctx, bez([X + f * 6, Y - 26], [X - f * 14, Y - 52 + t], [X - f * 40, Y - 8 - t], [X - f * (56 - t), Y - 32 + t * 2], 14), 2.8, 1, RIB.silk, { alpha: 1 - u * u, tw: 0.06, ph: t * 0.2 }); band(ctx, bez([X + f * 6, Y - 24], [X - f * 14, Y - 6 - t], [X - f * 34, Y - 44 + t], [X - f * (48 - t), Y - 18 + t], 14), 1.7, 0.7, RIB.pale, { alpha: 1 - u * u, tw: 0.07, ph: t * 0.25 }); }, 1); bits(q, 'coda', 4, 8); SW.audio.sfx('swing'); }
  };

  // ---- 35. Apis: the swarm has every fold of their coat
  LOOK.swarm = {
    body: q => ({ rot: q.t < 32 ? sin(q.t * 0.8) * 0.16 : -2 * ease((q.t - 32) / 7) }),
    bees(ctx, q, front) { const { X, Y, t, f } = q, go = t > 32 ? (t - 32) * 4 : 0, n = 12; for (let i = 0; i < n; i++) { if ((i % 3 === 0) === front) continue; const a = i / n * 6.28 + t * 0.11 * (i & 1 ? 1 : -1), k = ease((t + 2 - i * 0.4) / 7), r = lerp(46, 13 + (i % 4) * 4, k) + go; blit(ctx, B.hornet(9 + (i % 3) * 2, { t: t + i, sting: q.sq > 0.2 ? 1 : 0.3 }), X + cos(a) * r, Y - 17 + sin(a) * r * 0.86 - go * 0.6, cos(a) > 0 ? -1 : 1, t > 36 ? 1 - (t - 36) / 6 : 1); } void f; },
    back(ctx, q) { if (q.t < 32) lift(ctx, q.X, q.Y, q.t, 7, '#fff1b8'); else lift(ctx, q.X, q.Y, q.t, 12, '#ffffff', true); this.bees(ctx, q, false); }, front(ctx, q) { this.bees(ctx, q, true); },
    catch() { SW.audio.sfx('charge'); }, tick(q) { pop(q, 8, '#fff1b8'); SW.audio.sfx('zap'); }, out(q) { bits(q, 'apis', 0, 8); SW.audio.sfx('explode'); }
  };

  // ---- 36. Ryo: both halves turn, and they are laid down on the other side
  const disc = v => get(['disc', v].join(), 84, 36, 42, 18, () => { const R = 38, k = 0.36, a0 = v / 16 * PI * 2; S.group(M.yin, { sm: 0, cast: false }, () => S.ell(0, 0, R, R * k, 0)); const L = []; for (let i = 0; i <= 24; i++) { const a = a0 + i / 24 * PI; L.push([cos(a) * (R - 2), sin(a) * (R - 2) * k]); } const mid = (c, r, a1, a2, n) => { for (let i = 0; i <= n; i++) { const a = lerp(a1, a2, i / n), x = cos(a0) * c + cos(a0 + a) * r, y = sin(a0) * c + sin(a0 + a) * r; L.push([x, y * k]); } }; mid(-(R - 2) / 2, (R - 2) / 2, PI, 0, 10); mid((R - 2) / 2, (R - 2) / 2, PI, PI * 2, 10); S.poly(L, '#ffffff'); const e = (s, c) => { const x = cos(a0 + PI / 2) * 0 + cos(a0) * s * (R - 2) / 2, y = sin(a0) * s * (R - 2) / 2; S.poly(Array.from({ length: 10 }, (_, i) => [x + cos(i / 10 * 6.28) * 5, (y + sin(i / 10 * 6.28) * 5) * k]), c); }; e(1, '#0c0b10'); e(-1, '#ffffff'); });
  LOOK.taiji = {
    body: q => ({ rot: -3.9 * ease((q.t - 6) / 24) }),
    back(ctx, q) { const { PX, PY, t, f } = q; blit(ctx, disc(((t >> 1) * (f > 0 ? 1 : 15)) % 16), PX, PY + 2, 1, 0.9 * ease(t / 5)); wake(ctx, q.h, q.cam, '#34303e', '#ffffff', 9); },
    front(ctx, q) { const { X, Y, PX, PY, t, f } = q; for (let i = 0; i < 2; i++) { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12, a = t * 0.26 * f + i * PI - u * 2.6 * f, r = 10 + u * 20; pts.push([lerp(PX, X, 0.55) + cos(a) * r, (PY + Y) / 2 - 18 + sin(a) * r * 0.72]); } band(ctx, pts, 4, 0.4, i ? RIB.yang : RIB.yin, {}); } },
    catch() { SW.audio.sfx('swing'); }, tick(q) { pop(q, 8, '#ffffff'); }, out(q) { pop(q, 12, '#ffffff'); bits(q, 'ryo', 2, 6); SW.audio.sfx('heavy'); }
  };

  // ---- 37. the Second Itsuki: inside the burning twister, round and round and out of the top
  LOOK.twister = {
    body: q => ({ rot: -q.t * 0.5 }),
    // (the whole column is painted once for each eighth of a turn, back half and front half, and kept)
    col: (v, front) => pre(['twist', v, front ? 1 : 0].join(), 96, 140, x => { for (let i = 0; i < 12; i++) { const u = i / 11, y = 134 - 122 * u, sway = sin(v / 8 * PI * 2 + u * 2.6) * 6 * u, C = [RIB.fire, RIB.ember, RIB.fire, RIB.wind][i % 4]; for (const L of loops(48 + sway, y, y - 11, 6 + u * 27, 2 + u * 5, 0.96, front, v / 8 * PI * 2 + i * 1.1)) band(x, L, front ? 4.6 + u * 1.6 : 4.2 + u, 1 + u * 1.4, front ? C : i % 4 === 3 ? RIB.wind : RIB.ember, { ph: 0.2 }); } }),
    spin(ctx, q, front) { const { X, X0, FY, t } = q, k = ease(t / 8) * (t > 34 ? 1 - (t - 34) / 9 : 1), H = 118 * k; if (H < 8) return; ctx.drawImage(this.col(floor(t * 0.53) % 8, front), round(X0 - 48 * (0.6 + 0.4 * k)), round(FY - 136 * k), round(96 * (0.6 + 0.4 * k)), round(140 * k)); if (front) for (let i = 0; i < 7; i++) { const u = (h2(i, 3) + t * 0.035) % 1, a = i * 2.2 + t * 0.4; blit(ctx, W.blaze(3 + h2(i, 9) * 3, 1 + ((t >> 1) + i) % 5, i + (t >> 2), false, F.pyre), X0 + cos(a) * (9 + u * 25), FY - 6 - H * u, 1, 0.9); } void X; },
    back(ctx, q) { blit(ctx, W.dust(F.dust, 17, (q.t >> 1) % 8, 3), q.X0, q.FY, 1, 0.8); this.spin(ctx, q, false); }, front(ctx, q) { this.spin(ctx, q, true); },
    catch() { SW.audio.sfx('burst'); }, tick(q) { pop(q, 9, '#ffbe3c'); SW.audio.sfx('swing'); SW.audio.sfx('burst'); }, out(q) { tail(20, q.h.x, q.h.y - 12, q.f, (ctx, X, Y, t) => blit(ctx, W.blaze(27, min(8, t >> 1), 5, t < 1, F.pyre), X, Y, 1)); bits(q, 'itsuki2', 1, 8); SW.audio.sfx('explode'); }
  };
  Object.assign(RIB, { fire: ['#3a0c04', '#a8300c', '#e8661a', '#ffb43c', '#fff2b8'], ember: ['#2a0804', '#7a1c0a', '#b83c10', '#f07a24', '#ffd070'], wind: ['#2a3a44', '#6c8c98', '#a8c8d0', '#dff4f6', '#ffffff'] });

  // ---- 38. the Convergence: a rift opens, three worlds go by in it, and it collapses
  const riftPic = (k, v) => { k = round(k * 5) / 5; return get(['rift', k, v].join(), 84, 104, 42, 52, () => {
    const e = [], n = 26, w = 25 * k, H = 44 * (0.35 + 0.65 * k); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, r = 0.82 + h2(i, v) * 0.36; e.push([cos(a) * w * r, sin(a) * H * (0.9 + h2(i, v + 5) * 0.16)]); }
    S.poly(e.map(p => [p[0] * 1.24, p[1] * 1.12]), '#5a3cae'); S.poly(e.map(p => [p[0] * 1.12, p[1] * 1.05]), '#e8d8ff'); S.poly(e, '#05020c');
    for (let i = 0; i < 22 * k; i++) { const a = h2(i, v + 11) * 6.28, r = h2(i, v + 13) * 0.8; S.px(cos(a) * w * r, sin(a) * H * r, ['#b48cff', '#ffffff', '#5ce0ff', '#ffb45c'][i % 4]); }
    for (let i = 0; i < 7; i++) { const a = h2(i, v + 21) * 6.28, x = cos(a) * w * 1.1, y = sin(a) * H; S.ln([[x, y], [x + cos(a) * 9 + (h2(i, v) - 0.5) * 6, y + sin(a) * 9], [x + cos(a) * 15, y + sin(a) * 14 + (h2(i, v + 3) - 0.5) * 8]], i & 1 ? '#e8d8ff' : '#9d7cff', 1); }
  }, { edge: false }); };
  LOOK.rift = {
    body: q => ({ rot: q.t * 0.16, sx: max(0.35, 1 - ease((q.t - 6) / 20) * 0.5), sy: max(0.35, 1 - ease((q.t - 6) / 20) * 0.5), hide: q.t > 30 && q.t < 38 }),
    back(ctx, q) { const { X, Y, t } = q, k = t < 34 ? ease(t / 8) : max(0.05, 1 - (t - 34) / 6); blit(ctx, riftPic(k, (t >> 2) % 3), X, Y - 18, 1); },
    front(ctx, q) { const { X, Y, t, h } = q; for (let i = 0; i < 20; i++) { const u = (h2(i, 3) + t * 0.045) % 1, a = i / 20 * 6.28 + u * 2.6, r = 56 * (1 - u) + 4; ctx.fillStyle = ['#e8d8ff', '#b48cff', '#5ce0ff', '#ffb45c'][i & 3]; ctx.fillRect(round(X + cos(a) * r), round(Y - 18 + sin(a) * r * 0.8), u > 0.6 ? 1 : 2, u > 0.6 ? 1 : 2); }
      // the Engine's ring turns round it, and shuts
      const R = 40 - ease((t - 26) / 12) * 32; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + t * 0.09, x = X + cos(a) * R, y = Y - 18 + sin(a) * R * 0.9; ctx.fillStyle = '#2a1450'; ctx.fillRect(round(x) - 3, round(y) - 3, 7, 7); ctx.fillStyle = i & 1 ? '#b48cff' : '#e8d8ff'; ctx.fillRect(round(x) - 2, round(y) - 2, 5, 5); ctx.fillStyle = '#5a3cae'; ctx.fillRect(round(x), round(y), 2, 2); } void h; },
    catch() { SW.audio.sfx('tele'); SW.audio.sfx('charge'); }, tick(q) { pop(q, 9, '#e8d8ff'); jolt(3); SW.audio.sfx('zap'); },
    out(q) { tail(18, q.h.x, q.h.y - 16, q.f, (ctx, X, Y, t, u) => { for (let j = 0; j < 3; j++) { const r = 6 + out(c1(u * 1.2 - j * 0.12)) * (54 - j * 12); ctx.fillStyle = ['#ffffff', '#b48cff', '#5ce0ff'][j]; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28; if (i % 6 < 5 - t / 5) ctx.fillRect(round(X + cos(a) * r), round(Y + sin(a) * r * 0.8), 2, 2); } } }, 1); bits(q, 'convergence', 4, 10); SW.audio.sfx('shard'); SW.audio.sfx('explode'); }
  };

  // ---- into the edge of the arena: it holds, and shows it
  CL.onWall = (f, dir, hard) => {
    if (!GS.on) return; const p = f.p, x = p.x + dir * 9, y = p.y - 17; fx.list.push({ k: 'GRwall', x, y, dir, hard, f0: SW.frame, life: 40, max: 40 }); fx.dust(p.x, p.y, 8, -dir); fx.shake(hard ? 9 : 5, 12); jolt(hard ? 9 : 5); if (HF) { HF.kick(dir * 4, 2); HF.thud(hard ? 2 : 1); } SW.audio.sfx('explode'); SW.audio.sfx('block');
  };

  // ================= hooks for js/clash.js =================
  const stop = e => { GS.on = false; console.error('grab-show', e); };
  const Q = (h, cam) => { const t = h.t, L = h.lastTick === undefined ? 99 : t - h.lastTick; return { h, t, u: c1(t / h.d.len), cam, X: round(h.qx - cam.x), Y: round(h.qy - cam.y), X0: round(h.sx - cam.x), PX: round(h.a.p.x - cam.x), PY: round(h.a.p.y - cam.y), FY: round(h.fy - cam.y), f: h.dir, sq: L < 7 ? 1 - L / 7 : 0 }; };
  const look = h => LOOK[h.d.look];
  CL.drawHold = (h, ctx, cam) => { if (!GS.on || h.gone) return; try { const l = look(h); if (l && l.front) l.front(ctx, Q(h, cam)); } catch (e) { stop(e); } };
  const EV = (h, k, i) => { if (!GS.on) return; try { const l = look(h), q = Q(h, { x: 0, y: 0 }); if (l && l[k]) l[k](q, i); } catch (e) { stop(e); } };
  CL.onCatch = h => { h.trail = []; pop({ h }, 13, '#ffffff'); jolt(6); if (HF) HF.kick(-h.dir * 1.5, 1.2); EV(h, 'catch'); };
  CL.onTick = (h, i) => { h.lastTick = h.t; jolt(2); EV(h, 'tick', i); };
  CL.onRelease = h => { EV(h, 'out'); pop({ h }, h.d.slam ? 15 : 13, '#ffffff'); if (HF) { if (h.d.slam) HF.slam(h.x, h.fy, min(3, h.d.slam), { dir: h.dir }); else HF.kick(h.dir * 3, 1.6); } if (h.d.go[1] < 6) fx.list.push({ k: 'GRdust', x: h.x, y: h.fy, r: 13, f0: SW.frame, life: 22, max: 22 }); };

  // the marks other skills leave on a hit (js/skill-plus.js, skill-show.js, heft.js) stay away from a hold: it brings its own
  const _oh = G.onHit;
  G.onHit = function (atk, e) {
    if (GS.on && atk && e && V.f && G.scene === 'vs') { const f = V.f.find(q => q.p === G.player), h = f && V.f[1 - f.i].heldBy; if (atk.hold || (h && h.a === f && !h.gone)) e._kpHit = e._shAt = e._hfAt = SW.frame; }
    return _oh.apply(this, arguments);
  };

  // ---- the one held: turned about their own middle, cut off at the floor, or not there at all
  let BT = null; const held = p => { if (!CL.on || !V.f || G.scene !== 'vs') return null; for (const f of V.f) if (f.p === p) return f.heldBy && !f.heldBy.gone ? f.heldBy : null; return null; };
  let drawn = 0; const _pd = P.draw;
  P.draw = function (ctx, cam) {
    if (GS.on && G.scene === 'vs' && drawn !== GS.pass) { drawn = GS.pass; try { tails(ctx, cam, 0); for (const f of V.f) { const h = f.heldBy; if (h && !h.gone) { const l = look(h); if (l && l.back) l.back(ctx, Q(h, cam)); } } } catch (e) { stop(e); } }
    const h = GS.on ? held(this) : null; if (!h) return _pd.apply(this, arguments);
    let b = null; try { const l = look(h); b = l && l.body ? l.body(Q(h, cam)) : null; } catch (e) { stop(e); } if (!b) return _pd.apply(this, arguments); if (b.hide) return;
    const keep = BT; BT = b; b.f = h.dir; ctx.save(); if (b.clip) { ctx.beginPath(); ctx.rect(0, 0, SW.W, round(h.fy - cam.y)); ctx.clip(); }
    try { return _pd.apply(this, arguments); } finally { BT = keep; ctx.restore(); }
  };
  const _ad = art.draw;
  art.draw = function (ctx, id, anim, fi, x, y, flip, o) {
    const b = BT; if (!b) return _ad.apply(art, arguments); BT = null; ctx.save(); const cx = round(x), cy = round(y) - 16 + (b.dy || 0); ctx.translate(cx, cy); ctx.rotate(round((b.rot || 0) * b.f / (PI / 12)) * PI / 12); ctx.scale(b.sx || 1, b.sy || 1); ctx.translate(-cx, -(round(y) - 16));
    try { return _ad.apply(art, arguments); } finally { ctx.restore(); BT = b; }
  };
  const _vd = V.draw; GS.pass = 1; V.draw = function () { GS.pass++; return _vd.apply(this, arguments); };
  // where they have been
  const _vu = V.update; V.update = function () { const r = _vu.apply(this, arguments); if (V.f) for (const f of V.f) { const h = f.heldBy; if (h && !h.gone && h.trail) { h.trail.push([h.qx, h.qy]); if (h.trail.length > 11) h.trail.shift(); }
    if (f.thrownT !== undefined && f.p && V.zone) { const t = V.t - f.thrownT; if (t < 0 || t > 50) { if (t > 50) f.grWall = 0; } else if (f.grWall !== f.thrownT && t > 2 && f.p.state === 'hurt' && f.p.y < V.zone.ph && (f.p.x <= 17 || f.p.x >= V.zone.pw - 17)) { f.grWall = f.thrownT; CL.onWall(f, f.p.x < 60 ? -1 : 1, 0); } } } return r; };

  // ================= the four marks: a hand, a turning arrow, a shot, a hammer =================
  const BITS = {
    G: ['....##.....', '.##.##.##..', '.##.##.##..', '.##.##.##..', '.##.##.##.#', '.########.#', '.##########', '.#########.', '..#######..', '...######..', '...######..'],
    C: ['...#####...', '..#######..', '.##.....##.', '##.......##', '##...#...##', '....##.....', '...#######.', '..#########', '...#######.', '....##.....', '.....#.....'],
    R: ['...........', '......##...', '......####.', '.##...#####', '###########', '###########', '###########', '.##...#####', '......####.', '......##...', '...........'],
    P: ['..########.', '.##########', '.##########', '.##########', '.##########', '..########.', '.....##....', '.....##....', '.....##....', '.....##....', '....####...'],
    '*': ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '..###.###..', '.###...###.', '.#.......#.', '...........']
  };
  const TINT = GS.TINT = { G: ['#5a2404', '#ff9a3c', '#ffe0b0'], C: ['#063a4a', '#4cd8ff', '#dcfaff'], R: ['#0e4010', '#7cf05a', '#e6ffd8'], P: ['#4a0610', '#ff5468', '#ffd6da'], '*': ['#2a1450', '#b48cff', '#f0e6ff'] };
  const KEEPI = {};
  // icon(kind, grey): 13 x 13, lit from above
  GS.icon = CL.icon = (k, grey) => { const key = k + (grey ? 'g' : ''); if (KEEPI[key]) return KEEPI[key]; const b = BITS[k]; if (!b) return null; const c = document.createElement('canvas'); c.width = c.height = 13; const x = c.getContext('2d'), T = grey ? ['#15171f', '#5a6078', '#8a92b8'] : TINT[k]; const on = (i, j) => b[j] && b[j][i] === '#'; for (let j = -1; j < 12; j++) for (let i = -1; i < 12; i++) { if (on(i, j)) { x.fillStyle = !on(i, j - 1) ? T[2] : T[1]; x.fillRect(i + 1, j + 1, 1, 1); } else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) { x.fillStyle = T[0]; x.fillRect(i + 1, j + 1, 1, 1); } } return (KEEPI[key] = c); };
  const LOSES = GS.LOSES = { G: 'C', C: 'R', R: 'P', P: 'G' };
  CL.onMeet = (x, y, word, k) => {
    if (!GS.on) { fx.text(x, y, word, '#ffe066'); return; }
    for (const q of fx.list) if (q.k === 'GRmeet') q.life = min(q.life, 3);
    fx.list.push({ k: 'GRmeet', x, y: y - 4, kind: k, word, f0: SW.frame, life: 46, max: 46 }); jolt(9); SW.audio.sfx('perfect'); SW.audio.sfx('heavy'); if (HF) HF.kick(0, 2.4);
  };
  CL.onBack = (b, hit) => { if (hit) { fx.list.push({ k: 'GRstar', x: b.x, y: b.y, r: 13, c: '#dcfaff', f0: SW.frame, life: 12, max: 12 }); SW.audio.sfx('burst'); jolt(4); } };
  // the shot on its way home: a spinning crescent of the counter's colour with the shot's sparks behind it
  CL.drawBack = (b, ctx, cam) => {
    const c = SW.data.heroes[b.v.hero] || {}, x = b.x - cam.x, y = b.y - cam.y, a = Math.atan2(b.vy, b.vx), H = c.color || '#4cd8ff', L = c.colorHi || '#ffffff';
    for (let i = 9; i >= 0; i--) { const X = x - b.vx * i * 0.55, Y = y - b.vy * i * 0.55, r = 5 * (1 - i / 11); ctx.fillStyle = i > 5 ? H : i > 2 ? L : '#ffffff'; if (i > 6 && (b.t + i) & 1) continue; ctx.fillRect(round(X - r / 2), round(Y - r / 2), max(1, round(r)), max(1, round(r))); }
    for (let i = 0; i < 14; i++) { const q = a + b.t * 0.5 + i * 0.24; ctx.fillStyle = i < 4 ? H : i < 9 ? L : '#ffffff'; ctx.fillRect(round(x + cos(q) * 9), round(y + sin(q) * 9), i > 9 ? 3 : 2, i > 9 ? 3 : 2); }
  };

  // ================= effects of this file, drawn with the rest =================
  const FX = {
    GRstar(ctx, q, x, y, t) { if (t < 7) blit(ctx, W.star(q.r, t < 2 ? 0 : t < 4 ? 1 : 2, q.c), x, y, 1); },   // (by the clock, not by its life: it must not stand there through a hit stop)
    // cracks in the air where the arena ends, seen from the side, and what falls from them
    GRwall(ctx, q, x, y, t) {
      const n = q.hard ? 11 : 7, g = out(t / 5), al = t < 26 ? 1 : 1 - (t - 26) / 14; ctx.save(); ctx.globalAlpha *= max(0, al);
      for (let i = 0; i < n; i++) { let a = (i + h2(i, 3) * 0.7) / n * PI * 2, X = x, Y = y; const L = (q.hard ? 34 : 20) * (0.6 + h2(i, 5) * 0.6) * g, m = 5; for (let k = 0; k < m; k++) { a += (h2(i * 7 + k, 9) - 0.5) * 0.9; const X2 = X + cos(a) * L / m * 0.3, Y2 = Y + sin(a) * L / m, s = max(1, abs(round(Y2 - Y))); for (let j = 0; j <= s; j++) { ctx.fillStyle = t < 4 ? '#ffffff' : k < 2 ? '#e8f2ff' : '#8a9ac0'; ctx.fillRect(round(lerp(X, X2, j / s)) - (k < 2 ? 1 : 0), round(lerp(Y, Y2, j / s)), k < 2 ? 2 : 1, 1); } X = X2; Y = Y2; } }
      if (t < 12) { const r = 6 + out(t / 12) * (q.hard ? 40 : 26); ctx.fillStyle = t < 5 ? '#ffffff' : '#b0c4e8'; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28; if (i % 6 < 5) ctx.fillRect(round(x + cos(a) * r * 0.28), round(y + sin(a) * r), 2, 2); } }
      ctx.restore(); for (let i = 0; i < (q.hard ? 14 : 7); i++) { const vx = -q.dir * (0.6 + h2(i, 11) * 2.6), vy = -1 - h2(i, 12) * 3, X = x + vx * t, Y = min(y + 17, y + (h2(i, 14) - 0.5) * 30 + vy * t + 0.16 * t * t), s = 1 + (i % 3); ctx.fillStyle = i % 3 ? '#8a9ac0' : '#e8f2ff'; ctx.fillRect(round(X), round(Y), s, s); }
    },
    GRdust(ctx, q, x, y, t) { blit(ctx, W.dust(F.dust, q.r, min(7, floor(t / 2.8)), 3), x, y, 1, 0.9); },
    GRbits(ctx, q, x, y, t) { if (q.L) W.scatter(ctx, x, y, q.L, t / q.max, round(q.G - (q.y - y)), q.n, q.big, q.sd, q.f); },
    GRmeet(ctx, q, x, y, t) {
      const lose = LOSES[q.kind], k = t < 5 ? t / 5 : 1, X = max(34, min(SW.W - 34, x)), Yy = max(26, y), T = TINT[q.kind], end = q.life < 9 ? q.life / 9 : 1; ctx.save(); ctx.globalAlpha *= end;
      if (t >= 4 && t < 18) { const r = 8 + out((t - 4) / 14) * 24; ctx.fillStyle = t < 8 ? '#ffffff' : T[1]; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; if (i % 5 < 4) ctx.fillRect(round(X + cos(a) * r), round(Yy + sin(a) * r * 0.8), 2, 2); } }
      const A = GS.icon(q.kind), L = GS.icon(lose, t > 4), s = t < 4 ? 1 : t < 8 ? 3 : 2; ctx.imageSmoothingEnabled = false;
      if (t < 5) ctx.drawImage(L, round(X + 8 + 26 * (1 - k)), round(Yy - 7), 13, 13); else { const f = t - 5; for (let i = 0; i < 4; i++) { const u = i & 1, v = i >> 1, dx = (u ? 1 : -0.2) * f * 1.6 + 8, dy = -f * (2.4 - v) + f * f * 0.17; ctx.drawImage(L, u * 6, v * 6, 7, 7, round(X + dx + u * 7), round(Yy - 7 + dy + v * 7), 7, 7); } }
      const w = 13 * s; ctx.drawImage(A, round(X - w / 2 - (t < 5 ? 22 * (1 - k) + 6 : 0)), round(Yy - w / 2), w, w);
      if (t > 5) { const tw = SW.textW(q.word); ctx.fillStyle = 'rgba(5,6,12,0.72)'; ctx.fillRect(round(X - tw / 2) - 3, round(Yy + 15), tw + 6, 11); SW.text(ctx, q.word, X, round(Yy + 17), t < 9 ? '#ffffff' : T[1], { align: 'center' }); } ctx.restore();
    }
  };
  const _fd = fx.draw;
  fx.draw = function (ctx, cam) {
    const r = _fd.apply(this, arguments); if (!GS.on) return r;
    try { tails(ctx, cam, 1); for (const q of fx.list) { const f = FX[q.k]; if (f) f(ctx, q, round(q.x - cam.x), round(q.y - cam.y), SW.frame - q.f0); } } catch (e) { stop(e); } return r;
  };
  GS.tails = TAIL;
})();
