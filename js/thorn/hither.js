'use strict';
// Shattered Worlds — Hither, the Seam-Walker (The Thorn King). Yon's sister, who once cut into a violet fold to see what was
// in it, and let him out. The First Counted. To her the world is cloth: silver tailor's shears as long as her arm go through
// it, and what shows in the cut is a violet night somewhere else. Then she sews it up again. All her pictures are made of
// that: hair-thin white lines that open, black torn edges, big slanted stitches, chalk, pins, and pieces of the real picture
// that are really cut out and moved. Nobody else in the game takes the picture itself apart.
//   U       Snip           the great shears close on you; the picture parts along the cut, and you with it. W: the cut stands up
//   S+U     Seam           into one cut and out of another behind you, blades first
//   I       Stitch         a needle runs along the floor in long stitches and sews your feet to it (it pulls down who is in the air)
//   S+I     Unpick         she finds your loose end and pulls: guards, walls, shots and you come apart into threads
//   W+O     Cut Out        a grab: a square is cut out of the world with you in it, leaves by the top and comes down again
//   S+O     Measure Twice  every cut is made a second time where the chalk line is
//   O       Tailor's Eye   the goggles come down: chalk shows where she will cut, cuts reach across the ring and come in pairs
//   W+I     Cut to Pieces  the whole screen is cut into panels that drift apart, you in three of them, and sewn together again wrong
//   always  her dash goes in at one seam and out at another; a scarf of many worlds that never lies still
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx, show, later, rect, sc, blit } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, ceil = Math.ceil, pow = Math.pow, hyp = Math.hypot, atan = Math.atan2, D15 = PI / 12;
  const INK = '#0b0812', WH = '#ffffff', LAV = '#ecdcff', VIO = '#b06cff', DEEP = '#5a22b8', SIL = '#c8d4e4', CHALK = '#e4f4ff', TEAL = '#4ad0a0', RED = '#e04a3a', MUS = '#e8b040', BLU = '#4a7ae8', PUR = '#9a4ac8', ORA = '#f0843a', PATCH = [TEAL, RED, MUS, BLU, PUR, ORA];
  const aw = p => p.awakeT > 0, twice = p => p.modeT > 0, clampX = (z, x) => SW.clamp(x, 18, z.pw - 18), scr = (x, y) => [R(x - G.cam.x), R(y - G.cam.y)];
  // the shared layers print a hero's emblem, rings and stars on whatever a skill hits; her cuts are pictures of their own
  const hush = z => { const e = z.ents[0]; if (e) e._shAt = SW.frame; };
  const tidy = n0 => { for (let i = fx.list.length - 1; i >= n0; i--) if (/^(r|s|AI|SHE|SHH|SHS|KPH)$/.test(fx.list[i].k)) fx.list.splice(i, 1); }, clean = (z, blow) => { const n0 = fx.list.length; hush(z); const r = blow(); if (r) tidy(n0); return r; };
  // the broken ground and the thud of js/heft.js belong to the one blow of a skill that is heavy, not to its first
  let smash = -9, mute = false; TH.FORM2 = Object.assign(TH.FORM2 || {}, { hither: { on: () => smash === SW.frame, kinds: '--R-G', weight: '33333' } });   // (js/thorn/thorn-late.js reads it)
  // the age of a picture in frames, counted on through the hit stop it was made in
  const ageOf = (v, t) => { v.hm = max(v.hm || 0, G.hitstop); return t + v.hm - G.hitstop; };

  // ================= lines of whole pixels =================
  // a straight line w thick, in as few pieces as it takes
  function seg(ctx, x0, y0, x1, y1, w, c) {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1); const h = w >> 1; ctx.fillStyle = c;
    if (abs(x1 - x0) >= abs(y1 - y0)) { if (x1 < x0) [x0, y0, x1, y1] = [x1, y1, x0, y0]; const dx = x1 - x0, dy = abs(y1 - y0), s = y1 > y0 ? 1 : -1; let a = x0; for (let i = 0; i <= dy; i++) { const b = i === dy ? x1 + 1 : R(x0 + (i + 0.5) * dx / dy); ctx.fillRect(a, y0 + s * i - h, max(1, b - a), w); a = b; } }
    else { if (y1 < y0) [x0, y0, x1, y1] = [x1, y1, x0, y0]; const dy = y1 - y0, dx = abs(x1 - x0), s = x1 > x0 ? 1 : -1; let a = y0; for (let i = 0; i <= dx; i++) { const b = i === dx ? y1 + 1 : R(y0 + (i + 0.5) * dy / dx); ctx.fillRect(x0 + s * i - h, a, w, max(1, b - a)); a = b; } }
  }
  // a thread along points: ink round it, then its colour, then a light on it
  const thread = (ctx, L, w, c, hi) => { for (const [ww, cc, o] of hi ? [[w + 2, INK, 0], [w, c, 0], [1, hi, -(w >> 1)]] : [[w + 2, INK, 0], [w, c, 0]]) for (let i = 1; i < L.length; i++) seg(ctx, L[i - 1][0], L[i - 1][1] + o, L[i][0], L[i][1] + o, ww, cc); };
  // a filled outline, row by row (no soft edges)
  function fillP(ctx, c, Q) { ctx.fillStyle = c; let a = 1e9, b = -1e9; for (const q of Q) { a = min(a, q[1]); b = max(b, q[1]); } for (let y = floor(a); y <= ceil(b); y++) { const xs = []; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const p = Q[i], q = Q[j], m = y + 0.5; if ((p[1] > m) !== (q[1] > m)) xs.push(p[0] + (m - p[1]) * (q[0] - p[0]) / (q[1] - p[1])); } xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) ctx.fillRect(R(xs[i]), y, max(1, R(xs[i + 1]) - R(xs[i])), 1); } }

  // ================= the night in the cuts =================
  const nightP = () => TH.pic('hithernight', 480, 270, c => {
    const B = ['#1a0a44', '#280f62', '#3a1884', '#5226aa', '#7036cc', '#9450ec']; c.translate(-240, -135);
    for (let y = 0; y < 270; y++) { const f = y / 270 * 5.6, i = min(5, floor(f)); c.fillStyle = B[i]; c.fillRect(0, y, 480, 1); if (f - i > 0.55 && i < 5) { c.fillStyle = B[i + 1]; for (let x = (y % 2) * 2; x < 480; x += 4) c.fillRect(x, y, 2, 1); } }
    for (let i = 0; i < 34; i++) { const x = h2(i, 21) * 480, y = 40 + h2(i, 22) * 210, w = 30 + h2(i, 23) * 70; c.fillStyle = i % 3 ? '#6a30c4' : '#8c48e4'; for (let j = 0; j < 3; j++) c.fillRect(R(x - w / 2 + j * 7), R(y + j * 2), R(w - j * 14), 1); }
    for (let i = 0; i < 330; i++) { const x = floor(h2(i, 1) * 480), y = floor(h2(i, 2) * 262), k = h2(i, 3); c.fillStyle = k > 0.6 ? WH : k > 0.3 ? '#e0c0ff' : '#b088ff'; c.fillRect(x, y, 1, 1); if (k > 0.88) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } if (k > 0.965) { c.fillRect(x - 3, y, 7, 1); c.fillRect(x, y - 3, 1, 7); } }
    for (const [x, y, r] of [[92, 74, 23], [350, 104, 17], [246, 196, 29], [436, 208, 13], [168, 30, 9], [30, 214, 15], [300, 28, 11]]) {   // worlds with rings
      const ring = up => { for (let i = 0; i < r * 9; i++) { const a = i / (r * 9) * PI * 2, X = cos(a) * r * 1.9, Y = sin(a) * r * 0.42, q = -0.32; if ((sin(a) < 0) !== up) continue; c.fillStyle = i % 5 ? '#f0c8ff' : '#c890ff'; c.fillRect(R(x + X * cos(q) - Y * sin(q)), R(y + X * sin(q) + Y * cos(q)), 2, r > 14 ? 2 : 1); } };
      ring(true); for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j); c.fillStyle = '#3c1480'; c.fillRect(R(x - w), y + j, R(w * 2), 1); c.fillStyle = (j + r) % 7 < 3 ? '#a45cf0' : '#c07cff'; c.fillRect(R(x - w), y + j, R(w * 1.45), 1); c.fillStyle = '#ecc8ff'; if (j < r * 0.4) c.fillRect(R(x - w * 0.86), y + j, R(w * 0.36), 1); } ring(false);
    }
  }, { outline: false });
  const night = (ctx, x, y, w, h) => { if (x < 0) { w += x; x = 0; } if (y < 0) { h += y; y = 0; } w = min(w, 480 - x); h = min(h, 270 - y); if (w > 0 && h > 0) ctx.drawImage(nightP(), x, y, w, h, x, y, w, h); };

  // ================= the picture itself =================
  // a copy of a part of it; the function that comes back draws pieces of that copy somewhere else
  let T0 = null;
  function lens(ctx, x, y, w, h) {
    const cv = ctx.canvas, m = ctx.getTransform(), X = max(0, R(m.a * x + m.e)), Y = max(0, R(m.d * y + m.f)), W = min(cv.width, R(m.a * (x + w) + m.e)) - X, H = min(cv.height, R(m.d * (y + h) + m.f)) - Y; if (W < 4 || H < 4) return null;
    if (!T0) T0 = document.createElement('canvas'); if (T0.width < W) T0.width = W; if (T0.height < H) T0.height = H; const c = T0.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(cv, X, Y, W, H, 0, 0, W, H); const x0 = (X - m.e) / m.a, y0 = (Y - m.f) / m.d;
    return (u, v, a, b, dx, dy) => { const s0 = max(0, (u - x0) * m.a), t0 = max(0, (v - y0) * m.d), sw = min(W - s0, a * m.a), sh = min(H - t0, b * m.d); if (sw < 1 || sh < 1) return; ctx.imageSmoothingEnabled = false; ctx.drawImage(T0, s0, t0, sw, sh, x0 + s0 / m.a + dx, y0 + t0 / m.d + (dy || 0), sw / m.a, sh / m.d); };
  }
  // the picture cut along a line through (cx, cy): one side of it goes one way, the other side the other way, and the night shows
  // between them; it runs len forward and back backward, gap how far apart at (cx, cy), slip how far along; it closes before kx (her)
  function split(ctx, cx, cy, a, len, gap, slip, sd, back, kx) {
    const ca = cos(a), sa = sin(a), flat = abs(ca) >= abs(sa), q0 = flat ? ca : sa, l0 = max(6, abs(q0) * (q0 > 0 ? back : len)), l1 = max(6, abs(q0) * (q0 > 0 ? len : back)), m = flat ? sa / ca : ca / sa, far = flat ? 480 : 270, deep = flat ? 270 : 480, mid = flat ? cx : cy, off = flat ? cy : cx, i0 = max(0, R(mid - l0)), i1 = min(far, R(mid + l1)); if (i1 - i0 < 4) return;
    const q = flat ? lens(ctx, max(0, i0 - 12), 0, min(480, i1 + 12) - max(0, i0 - 12), 270) : lens(ctx, 0, max(0, i0 - 12), 480, min(270, i1 + 12) - max(0, i0 - 12)); if (!q) return; const E = [];
    for (let i = i0; i < i1; i += 2) {
      const g = i + 1 - mid, k = pow(max(0, sin(PI / 2 * (1 - (g < 0 ? -g / l0 : g / l1)))), 0.7) * (kx === undefined || !flat ? 1 : c1((abs(i + 1 - kx) - 8) / 16)), y = R(off + (i - mid) * m), u = R(gap * k / 2), d = R(gap * k - u), s = R(slip * k); if (y < 1 || y > deep - 1) continue;
      if (u || d || s) { if (flat) { q(i - s, u, 2, y - u, s, -u); q(i + s, y, 2, deep - y - d, -s, d); } else { q(u, i - s, y - u, 2, -u, s); q(y, i + s, deep - y - d, 2, d, -s); } } E.push([i, y - u, y + d]);
    }
    for (const [i, a0, b0] of E) { const w = b0 - a0, r = flat ? (c, y, h) => rect(ctx, c, i, y, 2, h) : (c, y, h) => rect(ctx, c, y, i, h, 2); if (w < 2) { r(INK, a0 - 1, 3); r(WH, a0, 1); continue; } r(INK, a0 - 2 - (h2(i >> 2, sd) > 0.7 ? 2 : 0), 3); r(INK, b0, 2 + (h2(i >> 2, sd + 3) > 0.7 ? 2 : 0)); if (flat) night(ctx, i, a0, 2, w); else night(ctx, a0, i, w, 2); r(WH, a0, 1); r(w > 4 ? VIO : LAV, b0 - 1, 1); }
    if (gap > 5) for (let j = 2; j < E.length - 2; j += 3) { const [i, a0, b0] = E[j], n = 2 + floor(h2(j, sd + 7) * 4), up = j % 2; if (b0 - a0 < 5) continue; if (flat) rect(ctx, up ? LAV : TEAL, i, up ? a0 : b0 - n, 1, n); else rect(ctx, up ? LAV : TEAL, up ? a0 : b0 - n, i, n, 1); }   // the ends of its threads
  }

  // ================= her things =================
  // big slanted stitches over a closed seam, from k0 to k1 of its length. o { st how far apart, h half as long, w }
  function sewn(ctx, x0, y0, x1, y1, k0, k1, o) {
    o = o || {}; const L = hyp(x1 - x0, y1 - y0) || 1, st = o.st || 10, h = o.h || 5, w = o.w || 2, n = max(1, floor(L / st)), dx = (x1 - x0) / L, dy = (y1 - y0) / L; if (k1 <= k0) return;
    if (!o.bare) { seg(ctx, lerp(x0, x1, k0), lerp(y0, y1, k0), lerp(x0, x1, k1), lerp(y0, y1, k1), 3, INK); seg(ctx, lerp(x0, x1, k0), lerp(y0, y1, k0), lerp(x0, x1, k1), lerp(y0, y1, k1), 1, DEEP); }
    for (const p of [0, 1]) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; if (u < k0 || u > k1) continue; const X = lerp(x0, x1, u), Y = lerp(y0, y1, u), s = 0.45; seg(ctx, X - dy * h - dx * h * s, Y + dx * h - dy * h * s, X + dy * h + dx * h * s, Y - dx * h + dy * h * s, p ? w : w + 2, p ? (i % 3 ? WH : LAV) : INK); }
  }
  const pin = (ctx, x, y, a, c) => { const X = x + cos(a) * 9, Y = y + sin(a) * 9; seg(ctx, x - cos(a) * 3, y - sin(a) * 3, X, Y, 3, INK); seg(ctx, x - cos(a) * 3, y - sin(a) * 3, X, Y, 1, SIL); rect(ctx, INK, X - 3, Y - 3, 6, 6); rect(ctx, c, X - 2, Y - 2, 4, 4); rect(ctx, WH, X - 1, Y - 2, 1, 1); };
  // chalk: a broken line that does not cover what is under it. k0, k1: how much of it
  const chalk = (ctx, x0, y0, x1, y1, k0, k1, t, w) => { const L = hyp(x1 - x0, y1 - y0) || 1, dx = (x1 - x0) / L, dy = (y1 - y0) / L; for (let q = floor(k0 * L / 9) * 9 + (floor((t || 0) / 3) % 9); q < k1 * L; q += 9) if (q >= 0) { const e = min(L, q + 5); seg(ctx, x0 + dx * q, y0 + dy * q + 1, x0 + dx * e, y0 + dy * e + 1, w || 1, INK); seg(ctx, x0 + dx * q, y0 + dy * q, x0 + dx * e, y0 + dy * e, w || 1, CHALK); } };
  const chalkX = (ctx, x, y, r) => { for (const [c, o] of [[INK, 1], [CHALK, 0]]) { seg(ctx, x - r, y - r + o, x + r, y + r + o, 2, c); seg(ctx, x - r, y + r + o, x + r, y - r + o, 2, c); } };
  // the needle, its point to a; L long
  const needle = (ctx, x, y, a, L) => TH.put(ctx, TH.turn('hitherneedle' + L, 24, L + 10, L + 10, a, c => { const h = L / 2, w = max(3, R(L / 11)); c.fillStyle = '#8492b0'; c.fillRect(-h, -w / 2, L * 0.55, w); c.fillRect(0, -w / 2 + 0.5, L * 0.3, w - 1); c.fillRect(h * 0.5, -1, h * 0.5, 2); c.fillStyle = WH; c.fillRect(-h + 1, -w / 2, L * 0.62, max(1, w / 3)); c.fillRect(0, -1, h, 1); c.fillStyle = INK; c.fillRect(-h + 3, -w / 6, L * 0.16, max(1, w / 3)); }), x, y, 1);
  // the shears: i the direction (24 to a turn, 0 = ahead), o 0 shut, 1 half open, 2 wide open; L the length of the blades
  const STEEL = () => TH.mat('metal', '#a4b2ca', { len: 5, amp: 0.6 }), EDGE = () => TH.mat('metal', '#e2ecfa', { len: 7, amp: 0.3 }), GRIP = () => TH.mat('metal', '#77839c', { len: 4, amp: 0.5 }), OPEN = [0.035, 0.27, 0.56];
  function half(S, L) {
    const k = L / 92; S.group(GRIP(), { z: 0, sm: 1.6 * k }, () => { S.cap(-1 * k, 2 * k, 5.2 * k, -22 * k, 8 * k, 3.8 * k); for (let i = 0; i < 14; i++) { const a = i / 7 * PI, b = (i + 1) / 7 * PI; S.cap((-39 + cos(a) * 17) * k, (13 + sin(a) * 10) * k, 3.5 * k, (-39 + cos(b) * 17) * k, (13 + sin(b) * 10) * k, 3.5 * k); } });
    S.group(STEEL(), { z: 5 * k, sm: 0 }, () => S.slab([[-10 * k, -7 * k], [5 * k, -12.5 * k], [L * 0.3, -11.5 * k], [L * 0.7, -7 * k], [L, -0.5 * k], [L * 0.5, 1.4 * k], [2 * k, 4 * k], [-10 * k, 4 * k]], 3.4 * k, 6 * k));
    S.group(EDGE(), { z: 10 * k, sm: 0, cast: false }, () => S.slab([[7 * k, -3.6 * k], [L * 0.6, -3 * k], [L - 1, -0.7 * k], [L * 0.5, 1.4 * k], [7 * k, 3 * k]], 1.3 * k, 2.4 * k));
  }
  const shearsP = (i, o, L, mono) => { const w = 2 * (L + 12); return sc(['hithershears', i, o, L].join(), w, w, w / 2, w / 2, S => { S.rotate(i * D15); [-1, 1].forEach(s => { S.save(); S.scale(1, s); S.rotate(-OPEN[o]); half(S, L); S.restore(); }); const k = L / 92; S.group(EDGE(), { z: 20 * k, sm: 0 }, () => S.ell(0, 0, 5.2 * k, 5.2 * k, 0)); S.ln([[-3 * k, -1.5 * k], [3 * k, 1.5 * k]], INK, max(1, 1.4 * k)); }, mono ? { mono } : { edge: INK }); };
  const shears = (ctx, x, y, d, i, o, L, mono) => blit(ctx, shearsP(((i % 24) + 24) % 24, o, L, mono), x, y, d);
  const angle = (i, d) => atan(sin(i * D15), cos(i * D15) * d);   // the direction i as an angle on the screen

  // a slit that stands in the air, (x, y) its middle: black torn cloth round it, a bright edge, the night in it
  function slit(ctx, x, y, h, w, sd, tilt) {
    tilt = tilt === undefined ? 0.14 : tilt; h = R(h); const y0 = R(y - h / 2), Q = []; if (h < 4) return;
    for (let j = 0; j < h; j++) { const u = (j + 0.5) / h, k = pow(sin(PI * u), 0.8), cx = x + (0.5 - u) * h * tilt; Q.push([y0 + j, R(cx - w / 2 * k), R(cx + w / 2 * k), k, j]); }
    if (w >= 3) for (const [yy, a, b, k, j] of Q) { const f = q => { const c = floor(j / 9 + q), g = j / 9 + q - c; return R(1 + 2 * k * h2(j >> 1, sd + q) + (h2(c, sd + 9 + q) > 0.45 ? (1 - g) * 9 * k * min(1, w / 12) : 0)); }, l = f(0), r = f(0.5); Q[j].push(a - l, b + r); rect(ctx, '#4a2590', a - l - 1, yy, b - a + l + r + 2, 1); }
    if (w >= 3) for (const q of Q) rect(ctx, INK, q[5], q[0], q[6] - q[5], 1);
    for (const [yy, a, b] of Q) { if (b - a < 2) { rect(ctx, INK, a - 1, yy, 3, 1); rect(ctx, WH, a, yy, 1, 1); continue; } night(ctx, a, yy, b - a, 1); rect(ctx, WH, a, yy, 1, 1); rect(ctx, b - a > 4 ? VIO : LAV, b - 1, yy, 1, 1); }
    if (w > 7) for (let j = 5; j < h - 5; j += 5) { const [yy, a, b] = Q[j], n = 2 + floor(h2(j, sd) * 4); if (b - a < 6) continue; rect(ctx, j % 2 ? LAV : TEAL, j % 2 ? a : b - n, yy, n, 1); }
  }
  // a slit that opens (a frames), stays (b) and is sewn up (c). o { h, w, a, b, c, tilt, seed, while }
  const rift = (z, x, y, o) => { o = o || {}; const h = o.h || 64, w = o.w || 20, a = o.a || 5, b = o.b || 6, c = o.c || 9, sd = o.seed || R(x) % 50, tl = o.tilt === undefined ? 0.14 : o.tilt; return show(z, x, y, a + b + c + 9, (ctx, sx, sy, t) => {
    const k = t <= 2 ? 0 : t < a + b ? out((t - 2) / a) : 1 - ease((t - a - b) / (c * 0.8)), hh = t < 3 ? h * (t + 1) / 3 : h; if (t < a + b + c) slit(ctx, sx, sy, hh, w * k, sd, tl);
    if (t >= a + b) { const q = c1((t - a - b) / c), x0 = sx + h * tl / 2, y0 = sy - h / 2, x1 = sx - h * tl / 2, y1 = sy + h / 2; sewn(ctx, x0, y0, x1, y1, c1((t - a - b - c - 2) / 6), q, { st: 9, h: 5 }); if (q < 1) { const X = lerp(x0, x1, q), Y = lerp(y0, y1, q); needle(ctx, X + 6, Y + 2, 0.9, 20); } }
  }, { while: o.while }); };

  // what a cut throws about: scraps of cloth and ends of thread
  const scraps = (z, x, y, n, o) => { o = o || {}; const sd = R(x * 3 + y), life = o.life || 34; return show(z, x, y, life, (ctx, sx, sy, t) => {
    const k = t / life; for (let i = 0; i < n; i++) {
      if (k > 0.6 + 0.4 * h2(i, 3)) continue; const a = h2(i, sd) * PI * 2, v = (o.r || 26) * (0.5 + 1.2 * h2(i, sd + 3)), q = out(k * 1.5), X = sx + cos(a) * v * q + sin(t * 0.3 + i) * 3 * k + (o.d || 0) * q * 20, Y = sy + sin(a) * v * q * 0.8 - (o.up || 6) * q + k * k * 46;
      if (i % 3 === 2) { const s = 5 + 6 * h2(i, 5), b = a + t * 0.2; seg(ctx, X - cos(b) * s, Y - sin(b) * s, X, Y, 3, INK); seg(ctx, X, Y, X + cos(b + 0.9) * s, Y + sin(b + 0.9) * s, 3, INK); seg(ctx, X - cos(b) * s, Y - sin(b) * s, X, Y, 1, LAV); seg(ctx, X, Y, X + cos(b + 0.9) * s, Y + sin(b + 0.9) * s, 1, WH); continue; }
      const s = 3 + R(4 * h2(i, 6)), w = max(2, R(s * (0.5 + 0.5 * abs(cos(t * 0.32 + i * 2))))), c = (o.cols || PATCH)[i % (o.cols || PATCH).length]; rect(ctx, INK, X - w / 2 - 1, Y - s / 2 - 1, w + 2, s + 2); rect(ctx, c, X - w / 2, Y - s / 2, w, s); rect(ctx, TH.tone(c, 1.4), X - w / 2, Y - s / 2, w, 1); if (w > 3) rect(ctx, LAV, X - 1, Y, 2, 1);
    }
  }); };

  // she stands in front of what she cuts, and stays whole
  const me = (ctx, p) => { if (!p || p.dead || p.thHide > 0 || p.state === 'ult') return; const q = TH.snap(p), [x, y] = scr(p.x, p.y); if (!q) return; scarf(ctx, p, x, y); TH.stamp(ctx, q, x, y, null); };
  // the marks every hero gets at the wind-up go when her own picture begins
  const bare = p => { p._shW = null; for (let i = fx.list.length - 1; i >= 0; i--) if (fx.list[i].k === 'KPM' && fx.list[i].own === p) fx.list.splice(i, 1); };

  // one cut through the picture: the white line alone; then both sides slip and the night shows; then it is sewn up again.
  // (x, y) where it is widest, a its direction on the screen. o { p who cuts, len, back how far it goes the other way (her own hand),
  // gap, slip, life, over(ctx, age) drawn on top, hold how long it stays open }
  function cutAt(z, x, y, a, o) {
    o = o || {}; const len = o.len || 150, back = o.back || len, gap = o.gap || 12, slip = o.slip === undefined ? 5 : o.slip, H = o.hold || 13, sd = R(x + y) % 97; return show(z, x, y, o.life || 32, (ctx, sx, sy, t, v) => {
      const n = ageOf(v, t), ca = cos(a), sa = sin(a), X0 = sx - ca * back, Y0 = sy - sa * back, X1 = sx + ca * len, Y1 = sy + sa * len;
      if (n < 3) { const e = n < 1 ? 0.6 : 1; seg(ctx, sx - ca * back * e, sy - sa * back * e, sx + ca * len * e, sy + sa * len * e, 7, INK); seg(ctx, sx - ca * back * 1.1 * e, sy - sa * back * 1.1 * e, sx + ca * len * 1.1 * e, sy + sa * len * 1.1 * e, 3, WH); const r = min(34, len * 0.3); seg(ctx, sx + sa * r, sy - ca * r, sx - sa * r, sy + ca * r, 3, INK); seg(ctx, sx + sa * r, sy - ca * r, sx - sa * r, sy + ca * r, 1, WH); if (o.over) o.over(ctx, n); return; }
      const k = n < H ? out((n - 2) / 4) : 1 - ease((n - H) / 8); if (k > 0.05) split(ctx, sx, sy, a, len, gap * k, slip * k, sd, back, o.p && !o.p.dead ? R(o.p.x - G.cam.x) : undefined); if (o.over) o.over(ctx, n);
      if (n < H && k > 0.6 && len > 90) { if (back === len) pin(ctx, X0, Y0, a + (ca > 0 ? -2 : 2), RED); pin(ctx, X1, Y1, a + (ca > 0 ? -1.1 : 1.1), TEAL); }
      const q = c1((n - H - 1) / 9), off = c1((n - H - 14) / 7); if (q > 0 && off < 1) { sewn(ctx, X0, Y0, X1, Y1, off, q, { st: len > 90 ? 13 : 9, h: len > 90 ? 6 : 4 }); if (q < 1) needle(ctx, lerp(X0, X1, q) + ca * 8, lerp(Y0, Y1, q) + sa * 8, a, 36); }
    });
  }

  // ================= the great shears =================
  // they come (out of her hand, or out of a slit), stand open, and after T frames they shut. o { d, i direction, L, T, dmg, atk,
  // hand held by her, at() where they come (until four frames before they shut), cut { } the cut they leave }
  function shut(p, z, o) {
    const d = o.d, L = o.L || 92, T = o.T || 7, a = angle(o.i, d), ca = cos(a), sa = sin(a); let pos = o.hand ? null : o.at(); const here = () => (o.hand ? [p.x + d * 15, p.y - 25] : pos), alive = () => !p.dead && (o.hand ? p.state === 'cast' : p.state !== 'hurt');
    if (!o.hand) rift(z, pos[0] - ca * 7, pos[1] - sa * 7, { h: 70, w: 24, a: 4, b: T - 1, c: 8, tilt: abs(sa) > 0.7 ? 0 : 0.14, while: alive });
    const s = here(); show(z, s[0], s[1], T + 1, (ctx, _x, _y, t) => {
      if (t >= T) return; const h = here(), [X, Y] = scr(h[0], h[1]), k = out(t / (T - 2)), b = (1 - k) * 46; if (!o.hand) { ctx.beginPath(); if (abs(sa) > 0.7) ctx.rect(X - 200, sa > 0 ? Y - 6 : Y - 300, 400, 306); else ctx.rect(ca > 0 ? X - 5 : X - 300, Y - 200, 305, 400); ctx.clip(); }
      shears(ctx, X - ca * b, Y - sa * b, d, o.i, t < 3 ? 1 : 2, L); if (t > T - 4) for (let i = 0; i < 4; i++) { const g = (i % 2 ? 1 : -1) * (OPEN[2] - 0.05), q = L * (0.5 + 0.12 * i); seg(ctx, X + cos(a + g) * q, Y + sin(a + g) * q, X + cos(a + g * 0.4) * (q + 4), Y + sin(a + g * 0.4) * (q + 4), 1, WH); }   // the air between the blades
    }, { hz: { x: s[0] + ca * L * 0.6, half: max(26, abs(ca) * L * 0.5), at: T }, while: alive, tick(v, g, zz) {
      if (!o.hand && v.t < T - 4) pos = o.at(); if (v.t !== T) return; const [x, y] = here(); sfx('shard'); sfx('swing'); if (o.heavy) smash = SW.frame;
      const r = clean(zz, () => TH.hitLine(x + ca * 4, y + sa * 4, x + ca * L, y + sa * L, 32, o.dmg, Object.assign({ srcX: x - ca * 20 }, o.atk))), e = zz.ents[0], X = r && e ? e.x : x + ca * L * 0.6, Y = r && e ? min(e.y - 20, max(e.y - 32, y + sa * L * 0.6)) : y + sa * L * 0.6; if (r) { sfx('hit'); scraps(zz, X, Y, 11, { d }); fx.shake(o.heavy ? 8 : 4, 8); }
      cutAt(zz, X, Y, a + (o.lean === undefined ? -0.2 * d : o.lean), Object.assign({ p, back: o.hand ? max(14, hyp(X - x, Y - y) - 4) : 0, over(ctx, n) { if (n > 9) return; const [sx, sy] = scr(x, y), b = n < 4 ? 0 : (n - 3) * (n - 3) * 5; if (!o.hand && n > 5) return; if (!o.hand) { ctx.save(); ctx.beginPath(); if (abs(sa) > 0.7) ctx.rect(sx - 200, sa > 0 ? sy - 6 : sy - 300, 400, 306); else ctx.rect(ca > 0 ? sx - 5 : sx - 300, sy - 200, 305, 400); ctx.clip(); } shears(ctx, sx - ca * b, sy - sa * b, d, o.i, 0, L, n < 2 ? WH : 0); if (!o.hand) ctx.restore(); } }, o.cut));
    } });
  }
  const aimI = (p, z, lo, hi, far) => { const e = N.ahead(p, z, far || 170); return e && abs(e.y - p.y) < 26 ? 0 : R(TH.aim(p, z, 14, -25, lo * D15, hi * D15, far || 170) / D15); };   // level with her: straight ahead

  // ================= U: Snip =================
  function snip(p, z, dmg) {
    const big = aw(p), d = p.face, e = N.ahead(p, z, big ? 620 : 150), far = big && e && hyp(e.x - p.x, e.y - p.y) > 92; bare(p); sfx('charge');
    if (far) { chalkTo(z, p, e); shut(p, z, { at: () => [e.x - d * 60, e.y - 25], d, i: 0, T: 9, dmg, atk: { kx: d * 2.2, ky: -1.4, stun: 30 } }); } else shut(p, z, { hand: true, d, i: aimI(p, z, -4, 4), T: 7, dmg, atk: { kx: d * 2.2, ky: -1.4, stun: big ? 30 : 26 } });
    if (big) shut(p, z, { at: () => { const q = e && !e.dead ? e : { x: p.x + d * 56, y: p.y }; return [q.x + d * 5, q.y - 86]; }, d, i: 6, T: 18, dmg: dmg * 0.36, atk: { kx: d * 2.6, ky: -3.2, stun: 26 }, lean: 0.1 * d, cut: { len: 92, gap: 11 } });   // and once more, from above
    z.shots.push(new N.Drive(p, big ? 25 : 21, t => { p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.6); p.pose = t < 6 ? ['a3', 0] : t < 14 ? ['a3', 1] : ['a3', 2]; }));
  }
  // a chalk line from her to where the cut will be, and the cross on them
  const chalkTo = (z, p, e) => show(z, p.x, p.y, 13, (ctx, _x, _y, t) => { const [x0, y0] = scr(p.x + p.face * 18, p.y - 26), [x1, y1] = scr(e.x, e.y - 24), k = out(t / 6); chalk(ctx, x0, y0, x1, y1, 0, k, t, 2); if (t > 3) chalkX(ctx, x1, y1, 7); });

  // ================= S+U: Seam =================
  const poseOf = (p, anim, i) => { const s = art.sheets[aw(p) ? 'hither_aw' : 'hither']; return s && s.anims[anim] ? { s, f: s.anims[anim][i], d: p.face } : TH.snap(p); };
  function seam(p, z, dmg) {
    const big = aw(p), e = TH.near(p, z, big ? 640 : 250), D = e ? (e.x >= p.x ? 1 : -1) : p.face, xa = p.x + D * 19, ya = p.y - 31, IN = 8, OUT = 13, HIT = 17; let xb = 0, S = D, hid = false, stage = 0; p.face = D; bare(p); sfx('swing');
    const go = () => p.state === 'cast' && !p.dead; rift(z, xa, ya - 4, { h: 76, w: 26, a: 4, b: 4, c: 8, while: () => !p.dead });
    // she goes in at one side of the cut and is not on the other
    show(z, p.x, p.y, 30, (ctx, _x, _y, t) => { if (!hid) return; const [X, Y] = scr(p.x, p.y); let q, c; if (stage === 0) { q = poseOf(p, 'dash', 0); c = R(xa - G.cam.x) - (D > 0 ? 3 : -3); ctx.beginPath(); if (D > 0) ctx.rect(0, 0, c, 270); else ctx.rect(c, 0, 480 - c, 270); ctx.clip(); if (t > IN) return; } else { q = poseOf(p, 'a3', stage === 1 ? 0 : 1); c = R(xb - G.cam.x); ctx.beginPath(); if (S > 0) ctx.rect(0, 0, c, 270); else ctx.rect(c, 0, 480 - c, 270); ctx.clip(); } if (q) TH.stamp(ctx, q, X, Y, null, { d: p.face }); }, { while: go });
    z.shots.push(new N.Drive(p, 30, (t, q, zz) => {
      p.vx = 0; p.vy = 0; if (t < IN) { p.pose = ['dash', 0]; if (t > 2) { hid = true; p.x = clampX(zz, p.x + D * 4.4); } } if (t >= 3 && t < HIT) { p.thHide = 3; p.iframes = max(p.iframes, 3); }
      if (t === IN) { stage = 9; sfx('tele'); }
      if (t === IN + 1) {   // out of another one, behind them if there is room
        const f = zz.ents[0], ok = e && f && !f.dead; if (ok) { S = f.x + D * 40 > zz.pw - 18 || f.x + D * 40 < 18 ? -D : D; p.x = clampX(zz, f.x + S * 36); p.y = min(N.floorY(zz, p.x, f.y - 2), f.y); } else { p.x = clampX(zz, p.x + D * 110); S = -D; } p.face = -S; p.onGround = !(ok && f.y < N.floorY(zz, f.x, f.y) - 6); xb = p.x + S * 12; rift(zz, xb, p.y - 35, { h: 76, w: 28, a: 3, b: 9, c: 9, tilt: -0.14, while: () => !p.dead });
      }
      if (t === OUT - 3) { stage = 1; const f = p.face; shut(p, zz, { hand: true, d: f, i: 0, T: HIT - OUT + 3, L: 78, dmg, atk: { kx: f * 2.4, ky: -2, stun: 28 }, lean: 0.3 * f, cut: { len: 96, gap: 11 } }); }
      if (t >= HIT) { stage = 2; hid = false; } p.pose = t < IN ? ['dash', 0] : t < HIT ? ['a3', 0] : t < 24 ? ['a3', 1] : ['a3', 2];
      if (big && t === 15 && e) { const f = p.face; shut(p, zz, { at: () => { const v = zz.ents[0] || e; return [v.x + f * 58, v.y - 25]; }, d: -f, i: 0, T: 13, L: 78, dmg: dmg * 0.36, atk: { kx: -f * 1.6, ky: -3.4, stun: 28 }, lean: 0.3 * f, cut: { len: 96, gap: 11 } }); }   // and from the first cut too
    }, () => { if (p.y < N.floorY(z, p.x, p.y) - 4) p.onGround = false; }));
  }

  // ================= I: Stitch =================
  // whoever is sewn down stays where they are; they may strike and guard, but not walk or jump
  const _pu = P.update; P.update = function () {
    const r = _pu.apply(this, arguments), q = this.hiRoot; if (this.hiFin) { this.hiFin = false; for (let i = fx.list.length - 1; i >= 0; i--) { const m = fx.list[i]; if (/^(SPH|SKC|AI|r|s)$/.test(m.k) && m.life >= m.max - 1) fx.list.splice(i, 1); } }   // the ring, the star and the sigil every last blow gets
    if (!q) return r; const f = TH.fOf(this);
    if (--q.n <= 0 || this.dead || this.state === 'ult' || G.scene !== 'vs' || (f && f.heldBy)) { this.hiRoot = null; return r; }
    this.x = q.x; this.vx = 0; if (this.y < q.y) { this.y = min(q.y, this.y + 13); this.vy = 0; if (this.y >= q.y) { this.onGround = true; if (/^(jump|fall|airatk)$/.test(this.state)) this.enter('idle'); } } return r;
  };
  // two threads crossed over a foot, from hole to hole in the floor
  const cross = (ctx, x, y, r, h, c) => { rect(ctx, INK, x - r - 3, y - 1, 6, 3); rect(ctx, INK, x + r - 3, y - 1, 6, 3); for (const s of [1, -1]) thread(ctx, [[x - r * s, y], [x - r * 0.1 * s, y - h * 0.62], [x + r * s, y - h]], 3, s > 0 ? '#c8b0ec' : c || LAV, s > 0 ? null : WH); };
  // the floor is cloth like everything else: pulled together round (X, Y), it stands up in folds
  function gather(ctx, X, Y, k, w) {
    const q = k > 0.05 && lens(ctx, X - w - 4, Y, w * 2 + 8, 40); if (!q) return; for (let i = -w; i < w; i += 2) { const u = 0.5 + 0.5 * cos(PI * i / w), f = sin(i * 0.52 + 0.6), h = R(k * u * (8 + 3 * f)); if (!h) continue; q(X + i, Y, 2, 34, 0, -h); if (f < -0.75) rect(ctx, INK, X + i, Y - h + 1, 2, 8 + 12 * u); else if (f > 0.8) rect(ctx, LAV, X + i, Y - h, 2, 2); }
  }
  function stitch(p, z, dmg) {
    const d = p.face, big = aw(p); bare(p); sfx('swing'); z.shots.push(new N.Drive(p, 17, t => { p.vx *= 0.6; p.pose = t < 4 ? ['cast', 0] : ['cast', 1]; }));
    const f0 = N.floorY(z, p.x, p.y); run(p, z, { x: p.x + d * 16, y: p.y - 20, fl: f0, d, dmg, big });
  }
  // the needle on its way. o { x, y, fl the floor, d, dmg, big, back: the second one, chest high }
  function run(p, z, o) {
    const d = o.d, ST = 60, SP = 11.5; let x = o.x, y = o.y, a = d > 0 ? 0 : PI, on = -1, F = null, gone = 0, fl = o.fl, K = 0; const x0 = x, DUR = 74;
    const blow = (e, m, atk) => clean(z, () => N.hurt(e, m, Object.assign({ kx: 0.1, ky: -0.2, stun: 14, heavy: false }, atk)));
    const v0 = show(z, x, y, 190, (ctx, _x, _y, t) => {
      const [X, Y] = scr(x, y), Fy = R(fl - G.cam.y);
      if (on >= 0 && F && !o.back) gather(ctx, R(F.x - G.cam.x), Fy, K, 58);
      if (on < 0 || t - on < 34) {   // its long stitches in the floor, pulled tight behind it
        if (!o.back) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 480, Fy + 2); ctx.clip(); const end = on < 0 ? x : F ? F.x : x, D = abs(end - x0), tight = on < 0 ? 1 : 1 - 0.6 * c1((t - on) / 14); for (let q = -6; q < D; q += ST) { const u0 = x0 + d * max(0, q), u1 = x0 + d * min(D, q + 34), h = 3 + 22 * tight * Math.exp(-abs(end - u0) / 70), A = scr(u0, fl), B = scr(u1, fl); if (abs(u1 - u0) < 4) continue; const pts = []; for (let i = 0; i <= 6; i++) { const w = i / 6; pts.push([lerp(A[0], B[0], w), A[1] - 1 - pow(sin(PI * w), 0.7) * h]); } thread(ctx, pts, 3, LAV, WH); rect(ctx, INK, A[0] - 3, A[1] - 1, 7, 3); rect(ctx, INK, B[0] - 3, B[1] - 1, 7, 3); } ctx.restore(); }
        else { const A = scr(x0, o.y); thread(ctx, [[A[0], A[1]], [lerp(A[0], X, 0.33), lerp(A[1], Y, 0.3) + 6 * sin(t * 0.6)], [lerp(A[0], X, 0.66), lerp(A[1], Y, 0.6) - 5 * sin(t * 0.6)], [X, Y]], 3, LAV, WH); }
      }
      if (on < 0 && !gone) { ctx.save(); if (!o.back) { ctx.beginPath(); ctx.rect(0, 0, 480, Fy + 3); ctx.clip(); } TH.rush(ctx, X - d * 30, min(Fy, Y + 12), d, t, 7, LAV, { len: 44, h: 24, far: 40 }); needle(ctx, X, Y, a, 70); ctx.restore(); const A = scr(x, fl), n = floor(t / 2) % 3; if (!o.back && abs(Y - Fy) < 13) for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? WH : LAV, A[0] - d * (i * 6 - 8) + (h2(i, n) - 0.5) * 8, A[1] - 3 - h2(i, n + 4) * 14, 2, 3); }
      if (on >= 0 && F) {   // round and round their feet, then tight
        const s = t - on, X1 = R(F.x - G.cam.x), Y1 = Fy, hy = o.back ? Y1 - 24 : Y1 - 5, rt = F.hiRoot, tug = rt && s > 24 && (F.state === 'run' || F.state === 'jump') ? (floor(t / 3) % 2) : 0;
        if (s < 17) { const ph = s / 17 * PI * 6, A = [X1 + cos(ph) * 27, hy + sin(ph) * 8], pts = []; for (let i = 0; i <= 11; i++) { const w = ph - i * 0.52; pts.push([X1 + cos(w) * (27 - i * 0.6), hy + sin(w) * 8]); } thread(ctx, pts, 3, LAV, WH); needle(ctx, A[0], A[1], atan(cos(ph) * 8, -sin(ph) * 27), 44); }
        if (o.back) { for (let j = 0; j < 3; j++) if (s > 3 + j * 4) { const yy = hy - 9 + j * 8; thread(ctx, [[X1 - 12, yy + 4], [X1, yy + 1], [X1 + 12, yy - 4]], 3, LAV, WH); } }
        else { const up = R(8 * K); for (let j = 0; j < 2; j++) if (s > 5 + j * 6) cross(ctx, X1 + (j ? 10 : -10) + tug, Y1 - up + 3, 7, 17 + tug * 3, s < 24 && s > 15 ? WH : 0); if (s > 16) { const Q = [X1 + d * 33, Y1 - 17]; needle(ctx, Q[0], Q[1], PI / 2, 44); thread(ctx, [[X1 + d * 18, Y1 - up + 1], [X1 + d * 24, Y1 - 24 - (s % 40 < 20 ? 1 : 0)], [Q[0], Q[1] - 16]], 2, LAV, WH); } if (s > 14 && s < 26) for (let i = 0; i < 10; i++) { const b = -PI * (i + 0.5) / 10, r = 30 + (s - 14) * 5; seg(ctx, X1 + cos(b) * r, Y1 - 6 + sin(b) * r * 0.6, X1 + cos(b) * (r + 12), Y1 - 6 + sin(b) * (r + 12) * 0.6, 1, i % 2 ? WH : LAV); } }
      }
    }, { hurts: true, tick(v, g, zz) {
      v.x = x; v.y = y; const e = zz.ents[0]; if (on >= 0) {   // sewing
        const s = v.t - on; if (!F || F.dead || !F.hiRoot) { if (F && !F.dead && !v.torn) { v.torn = true; sfx('shard'); if (!o.back) scraps(zz, F.x, F.y - 6, 12, { cols: [WH, LAV, VIO], r: 22 }); } v.gone = true; return; }
        K = s < 14 ? 0.25 * c1(s / 10) : F.hiRoot.n < 8 ? F.hiRoot.n / 8 : min(1, (s - 14) / 2) * (1 + 0.35 * max(0, 1 - (s - 16) / 8));
        if (e && !e.dead && (s === 5 || s === 10) && !o.back) { blow(e, o.dmg * 0.16, { stun: 14 }); sfx('hit'); }
        if (e && !e.dead && s === 16) { if (o.back) blow(e, o.dmg * 0.5, { stun: 14 }); else { clean(zz, () => N.hurt(e, o.dmg * 0.52, { kx: 0.1, ky: -0.2, stun: 14, heavy: true })); fx.shake(7, 10); fx.dust(F.x, F.y, 10); G.hitstop = max(G.hitstop, 8); } sfx('heavy'); sfx('block'); }
        if (s === 18 && o.big && !o.back) { const X = clampX(zz, F.x + d * 170); rift(zz, X + d * 6, F.y - 26, { h: 56, w: 20, a: 3, b: 5, c: 7 }); run(p, zz, { x: X, y: F.y - 25, fl, d: -d, dmg: o.dmg * 0.36, back: true }); F.hiRoot.n = max(F.hiRoot.n, DUR); }
        return;
      }
      if (gone) { if (v.t > gone) v.gone = true; return; }
      const f = TH.foe(p), up = f && !f.p.dead && fl - f.p.y > 26 && abs(f.p.x - x) < 150; x += d * SP;
      if (o.back) { a = d > 0 ? 0 : PI; } else if (up) { const ty = f.p.y - 16, dy = SW.clamp(ty - y, -10, 10); y += dy; a = atan(dy, d * SP); } else { const ny = fl - 5 - 20 * sin(abs(x - x0) / ST * PI * 2 + 0.75), dy = SW.clamp(ny - y, -11, 11); y += dy; a = atan(dy, d * SP); fl = N.floorY(zz, SW.clamp(x, 10, zz.pw - 10), fl - 4); }
      const m = o.back ? 0.5 : 0.16, H = clean(zz, () => N.hit(x - 17, o.back || up ? y - 15 : fl - 42, 34, o.back || up ? 30 : 44, o.dmg * m, { kx: 0.1, ky: -0.2, stun: 18, srcX: x - d * 30 }));
      if (H && f) { F = f.p; on = v.t; sfx('shard'); const Y0 = N.floorY(zz, F.x, F.y - 2); fl = o.back ? fl : Y0; if (!o.back || !F.hiRoot) F.hiRoot = { x: F.x, y: Y0, n: 86 }; } else if (H) v.gone = true;
      else if (x < 6 || x > zz.pw - 6) { gone = v.t + 16; sfx('block'); }
    } }); v0._kpW = v0._shWr = 1;   // (no tail of the shared layers behind it: it has a thread of its own)
  }

  // ================= S+I: Unpick =================
  // somebody as a piece of cloth: a flat picture of them (their feet at 48, 78), the same in white, and the colour of every thread
  function weave(p, q) {
    const W = p.hiWv || (p.hiWv = { cv: document.createElement('canvas'), wh: document.createElement('canvas') }); for (const [c, how] of [[W.cv, null], [W.wh, WH]]) { c.width = 96; c.height = 84; TH.stamp(c.getContext('2d'), q, 48, 78, how); }
    const D = W.cv.getContext('2d').getImageData(0, 0, 96, 84).data; W.cols = []; W.top = 78; for (let y = 0; y < 84; y += 2) { const n = {}; let best = 0, m = 0, any = false; for (let i = y * 96 * 4; i < (y + 2) * 96 * 4; i += 4) { if (D[i + 3] < 128) continue; any = true; if (D[i] + D[i + 1] + D[i + 2] < 110) continue; const k = (D[i] << 16) | (D[i + 1] << 8) | D[i + 2]; n[k] = (n[k] || 0) + 1; if (n[k] > m) { m = n[k]; best = k; } } W.cols[y >> 1] = m ? '#' + best.toString(16).padStart(6, '0') : W.cols[(y >> 1) - 1] || LAV; if (any && y < W.top) W.top = y; } return W;
  }
  const lit = {}, dye = (W, u) => { const c = W.cols[SW.clamp(R((78 - (78 - W.top) * u) / 2), 0, 41)] || LAV; if (lit[c]) return lit[c]; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = max(...v); return lit[c] = m > 160 ? c : m < 24 ? VIO : '#' + v.map(q => R(q * 160 / m).toString(16).padStart(2, '0')).join(''); };   // u 0 the feet, 1 the top of the head; dark wool is dyed lighter, or nobody would see it
  const row = (ctx, c, sx, sy, y, dx, w) => ctx.drawImage(c, 0, y, 96, 2, R(sx - 48 * w + dx), R(sy) - 78 + y, R(96 * w), 2);
  // wool that was knitted a moment ago is still crimped
  const wool = (ctx, x0, y0, x1, y1, sag, t, c) => { const L = hyp(x1 - x0, y1 - y0), n = max(3, R(L / 5)), pts = []; for (let i = 0; i <= n; i++) { const w = i / n; pts.push([lerp(x0, x1, w), lerp(y0, y1, w) + sin(PI * w) * sag + (i % 2 ? 1.5 : -1.5) * min(1, 4 * w, 4 * (1 - w))]); } void t; thread(ctx, pts, 2, c, null); };
  // what is left of them, from the feet up to k: the rows at the edge are being pulled out, the rest is thread and runs to (hx, hy)
  function ravel(ctx, W, sx, sy, k, hx, hy, t, n) {
    const H = 78 - W.top, ky = 78 - H * k, s = hx < sx ? -1 : 1; ctx.imageSmoothingEnabled = false; if (k < 0.92) for (let i = 0; i < n; i++) wool(ctx, sx + s * (6 + (i % 3) * 5), sy - 78 + ky + 1 + i * 2, hx, hy + (i - n / 2) * 2, (i - (n - 1) / 2) * 4 + 1.5 * sin(t * 0.5 + i * 2), t, dye(W, k + 0.03 + (i % 2) * 0.1));
    for (let y = 82; y >= max(W.top, ky); y -= 2) { const u = (y - ky) / 13; if (u >= 1 || k > 0.99) row(ctx, W.cv, sx, sy, y, 0, 1); else { const f = 1 - u; row(ctx, W.cv, sx, sy, y, s * f * f * 17 + sin(y * 1.3 + t * 0.9) * 3 * f, 1 + f * 0.45); } }
  }
  // a thing in the air that is only thread after all
  const undo = (z, x, y, c) => show(z, x, y, 26, (ctx, sx, sy, t) => { const k = t / 26; for (let i = 0; i < 5; i++) { const pts = [], a0 = i * 1.26 + 0.4; for (let j = 0; j <= 7; j++) { const w = j / 7, r = (3 + w * 24) * out(k * 1.6), a = a0 + w * 3.4 * (1 - k); pts.push([sx + cos(a) * r, sy + sin(a) * r * 0.8 + k * k * 34 * (0.4 + w)]); } if (k < 0.6 + 0.4 * h2(i, 2)) thread(ctx, pts, 2, [c, LAV, VIO][i % 3], i % 2 ? null : WH); } });
  function unpick(p, z, dmg) {
    const big = aw(p), d = p.face, r = big ? 470 : 165, CATCH = 7, YANK = 29, END = big ? 60 : 47; let W = null, F = null, x1 = p.x + d * 90, y1 = p.y - 26, e0 = N.ahead(p, z, r + 30), T = 0, at = 0, solid = false; bare(p); sfx('charge');
    const hand = () => scr(p.x + p.face * 15, p.y - 24), left = t => (solid ? 1 : t < YANK ? 1 - 0.7 * ease((t - CATCH) / (YANK - CATCH - 1)) : t < YANK + 4 ? 0.12 : 0.12 + 0.9 * ease((t - YANK - 4) / 12));
    const wipe = zz => { const f = TH.foe(p); if (f) f.shots.forEach(s => { if (!s || s.gone || s.isHold || s.x === undefined || !(s.dmg !== undefined || s.hz || s.hurts || s.hw) || !(big || hyp(s.x - p.x, s.y - p.y + 24) < 160)) return; s.gone = true; undo(zz, s.x, s.y, SW.data.heroes[f.hero].color); sfx('shard'); }); };
    show(z, p.x, p.y, END + 6, (ctx, _x, _y) => {
      const t = T, n = SW.frame - at, [hx, hy] = hand();
      if (t < CATCH) { const k = out(t / (CATCH - 1)), [X, Y] = scr(lerp(p.x + d * 16, x1, k), lerp(p.y - 24, y1, k)), pts = []; for (let j = 0; j <= 10; j++) { const w = j / 10; pts.push([lerp(hx, X, w), lerp(hy, Y, w) + sin(w * 9 + t * 1.3) * 11 * (1 - k * 0.7) * sin(PI * w)]); } thread(ctx, pts, 2, LAV, WH); for (const [w, a, b] of [[6, INK, INK], [3, SIL, WH]]) { seg(ctx, X - d * 5, Y - 9, X + d * 5, Y - 9, w, a); seg(ctx, X + d * 6, Y - 9, X + d * 6, Y + 5, w, b); seg(ctx, X + d * 5, Y + 6, X - d, Y + 8, w, a); } return; }   // the hook
      if (!F || !W) { if (t < CATCH + 9) { const [X, Y] = scr(x1, y1), k = (t - CATCH) / 9; thread(ctx, [[hx, hy], [lerp(hx, X, 0.5), lerp(hy, Y, 0.5) + 30 * k], [lerp(X, hx, k), Y + 34 * k]], 2, LAV, WH); } return; }
      const [X, Y] = scr(F.x, F.y), k = left(t), sX = hx + d * 30, wound = t < YANK ? min(10, 2 + (t - CATCH) * 0.42) : big ? (t < YANK + 12 ? 10 : 0) : max(0, 10 - (t - YANK) * 0.7);
      if (t >= YANK && t < YANK + 4 && !solid) {   // all of them is loose threads
        const e = out(n / 9), c = n < 3 ? W.wh : W.cv; for (let y = W.top; y < 84; y += 2) { const s = (y >> 1) % 2 ? 1 : -1, w = 1 + 1.5 * e * h2(y, 4); row(ctx, c, X, Y, y, s * e * (12 + 34 * h2(y, 7)) - d * 8 * e, w); } for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, s = i % 2 ? 1 : -1, y = Y - 46 * u, l = (30 + 50 * h2(i, 4)) * e; wool(ctx, X + s * 8, y, X + s * (8 + l), y - 16 + 26 * h2(i, 9), s * 6, t, n < 3 ? WH : dye(W, u)); }
        for (const [c2, w2] of n < 5 ? [[INK, 8], [WH, 5]] : [[INK, 5], [dye(W, 0.6), 3]]) seg(ctx, X, Y - 26, sX, hy, w2, c2); if (n < 5) for (let i = 0; i < 12; i++) { const a = i * PI / 6 + 0.2, q = 34 + 10 * h2(i, 2); seg(ctx, X + cos(a) * q, Y - 24 + sin(a) * q, X + cos(a) * (q + 26), Y - 24 + sin(a) * (q + 26), 2, i % 3 ? WH : VIO); }
      } else if (t < YANK + 16) { if (solid) { for (let i = 0; i < 4; i++) wool(ctx, X - d * 6, Y - 34 + i * 6, sX, hy + (i - 2) * 2, (i - 1.5) * 7, t, dye(W, 0.4 + i * 0.15)); } else ravel(ctx, W, X, Y, k, sX, hy, t, t > YANK && big ? 0 : 5); }
      if (wound > 1) { for (const [w, c] of [[7, INK], [4, SIL], [1, WH]]) seg(ctx, hx - d * 4, hy, hx + d * 54, hy - 5, w, c); for (let i = 0; i < 9; i++) { const s = wound * (0.55 + 0.45 * sin(PI * (i + 0.5) / 9)), x = hx + d * (16 + i * 3), y = hy - 1 - i * 0.35; seg(ctx, x - 1, y - s - 1, x + 2, y + s + 1, 4, INK); seg(ctx, x - 1, y - s, x + 2, y + s, 3, dye(W, ((i * 3 + floor(t / 3)) % 9) / 9)); } }   // wound on a blade
      if (big && t > YANK + 12 && t < YANK + 27) {   // what they have lost comes back at them, plaited to a whip as thick as an arm
        const s = t - YANK - 12, u = c1(s / 7), a1 = lerp(-2.7, 0.05, ease(u)), R1 = max(56, abs(X - hx) + 12), N1 = R(R1 / 4), C3 = [dye(W, 0.55), dye(W, 0.9), dye(W, 0.2)], Q = []; for (let j = 0; j <= N1; j++) { const w = j / N1, a = a1 - (1 - u) * 1.3 * w * w + (1 - u) * 0.3, dy = u >= 1 ? sin(w * 7 - s * 1.3) * 7 * w * c1(1 - (s - 7) / 8) : 0; Q.push([hx + d * cos(a) * R1 * w, hy + sin(a) * R1 * w * 0.8 + dy + 8 * w * u, 1 - 0.45 * w]); }
        for (const [a, b, k] of Q) rect(ctx, INK, a - 4, b - 6 * k, 8, 12 * k + 1); Q.forEach(([a, b, k], j) => { const c = C3[j % 3]; for (let m = -2; m <= 1; m++) rect(ctx, m === -2 ? TH.tone(c, 1.45) : m === 1 ? TH.tone(c, 0.65) : c, a - 2 + m * d, b + m * 2.4 * k, 4, max(2, 2.6 * k)); }); if (u < 1) for (let j = 4; j < N1; j += 3) { const [a, b] = Q[j]; seg(ctx, a - d * 3, b - 9, a - d * (10 + j), b - 12 - j * 0.6, 1, WH); }
      }
    }, { while: () => p.state === 'cast' && !p.dead });
    z.shots.push(new N.Drive(p, END, (t, _p, zz) => {
      T = t; p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.5); const e = zz.ents[0]; if (t < CATCH) { if (e0 && !e0.dead) { x1 = e0.x - d * 6; y1 = e0.y - 32; } p.pose = t < 4 ? ['a3', 0] : ['a3', 1]; return; }
      if (t < 22) wipe(zz);
      if (t === CATCH) { sfx('swing'); const f = TH.foe(p), held = f && f.p.state === 'guard', H = clean(zz, () => N.hit(d > 0 ? p.x - 6 : p.x - r, p.y - 62, r + 6, p.onGround ? 66 : 124, dmg * 0.17, { kx: 0.1, ky: -0.2, stun: 24, breaker: true, unblockable: true })); if (H && f) { F = f.p; if (held) { undo(zz, F.x - d * 13, F.y - 24, WH); undo(zz, F.x - d * 10, F.y - 16, SW.data.heroes[f.hero].color); } const q = Object.assign({}, TH.snap(F) || { s: art.sheets[f.hero], f: 0 }, { d: F.face }), a = q.s && q.s.anims && q.s.anims.hurt; if (a) q.f = a[0]; W = weave(p, q); solid = F.state !== 'hurt'; sfx('shard'); } }
      if (!F) { p.pose = ['a3', 2]; if (t > CATCH + 11) return false; return; } if (F.dead) return false; if (t === YANK) at = SW.frame;
      p.pose = t < YANK - 4 ? (floor(t / 4) % 2 ? ['a1', 2] : ['a2', 0]) : t < YANK ? ['a1', 0] : t < YANK + 14 ? ['a4', 1] : t < YANK + 19 ? ['a4', 0] : ['a4', 1]; if (t < YANK + 16 && !solid) F.thHide = 3;
      if (e && !e.dead) {
        if (t === CATCH + 7 || t === CATCH + 14) { clean(zz, () => N.hurt(e, dmg * 0.17, { kx: 0.1, ky: -0.2, stun: 22, heavy: false, unblockable: true })); sfx('shard'); sfx('hit'); }
        if (t === YANK) { clean(zz, () => N.hurt(e, dmg * 0.49, { kx: SW.clamp((abs(e.x - p.x) - 48) / 15, 0.1, 4.5), ky: -2.8, stun: 34, heavy: true, unblockable: true, srcX: e.x + d * 30 })); G.hitstop = max(G.hitstop, 11); fx.shake(11, 14); sfx('heavy'); sfx('burst'); scraps(zz, e.x, e.y - 24, 12, { r: 40, cols: [0.2, 0.5, 0.8].map(u => dye(W, u)) }); }
        if (big && t === YANK + 19) { clean(zz, () => N.hurt(e, dmg * 0.36, { kx: d * 5, ky: -3.6, stun: 32, heavy: true, srcX: p.x })); G.hitstop = max(G.hitstop, 8); fx.shake(11, 13); sfx('heavy'); sfx('perfect'); cutAt(zz, e.x, e.y - 24, 0.5 * d, { p, len: 80, gap: 11 }); scraps(zz, e.x, e.y - 24, 12, { r: 34, d, cols: [0.2, 0.5, 0.8].map(u => dye(W, u)) }); }
      }
    }));
  }

  // ================= W+O: Cut Out =================
  const HW = 28, HT = 66, LOW = 6, OUTAT = 9;   // the square: half its width, its height, how much floor is in it
  let SQ = null, sqm = 1;   // the piece of the stage that was cut out
  const keepSquare = (ctx, x, y) => { const cv = ctx.canvas, m = ctx.getTransform(), k = m.a; if (!SQ) SQ = document.createElement('canvas'); const w = R(HW * 2 * k), h = R(HT * k); if (SQ.width !== w || SQ.height !== h) { SQ.width = w; SQ.height = h; } sqm = k; const c = SQ.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#1a1626'; c.fillRect(0, 0, w, h); c.drawImage(cv, R(x * k + m.e), R(y * k + m.f), w, h, 0, 0, w, h); };
  // the square itself, turned about the middle of whoever stands in it (feet at (X, Y))
  function square(ctx, X, Y, rot, front) {
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(R(X), R(Y) - 16); ctx.rotate(R(rot / D15) * D15); const x = -HW, y = 16 + LOW - HT, w = HW * 2;
    if (!front) { rect(ctx, INK, x - 3, y - 3, w + 6, HT + 6); for (let i = 0; i < 12; i++) { const u = h2(i, 4), l = 2 + 4 * h2(i, 8); rect(ctx, i % 2 ? LAV : TEAL, x + u * w, i % 2 ? y - 2 - l : y + HT + 2, 1, l); } rect(ctx, WH, x - 2, y - 2, w + 4, HT + 4); if (SQ) ctx.drawImage(SQ, x, y, w, HT); rect(ctx, INK, x, y, w, 1); rect(ctx, INK, x, y, 1, HT); }
    else { for (const [a, b, c, e] of [[x - 2, y - 2, w + 4, 2], [x - 2, y + HT, w + 4, 2], [x - 2, y - 2, 2, HT + 4], [x + w, y - 2, 2, HT + 4]]) rect(ctx, WH, a, b, c, e); pin(ctx, x + 3, y + 3, -2.4, RED); pin(ctx, x + w - 3, y + 3, -0.7, TEAL); }
    ctx.restore();
  }
  // the hole it leaves: k 1 open, 0 shut
  function hole(ctx, X, Y, k, t) {
    const w = R(HW * 2 * k), x = R(X - w / 2), y = R(Y + LOW - HT); if (w < 2) return; for (let j = 0; j < HT; j += 3) { const l = 2 + R(3 * h2(j, 5)), r = 2 + R(3 * h2(j, 6)); rect(ctx, INK, x - l, y + j - 1, w + l + r, 4); } rect(ctx, INK, x - 2, y - 3, w + 4, HT + 6); night(ctx, x, y, w, HT); rect(ctx, VIO, x, y, w, 1); rect(ctx, VIO, x, y, 1, HT); rect(ctx, LAV, x + w - 1, y, 1, HT); rect(ctx, LAV, x, y + HT - 1, w, 1);
    for (let i = 0; i < 9; i++) { const u = h2(i, 14), l = 3 + 6 * h2(i, 15); rect(ctx, i % 2 ? LAV : TEAL, x + 2 + u * (w - 4), i % 2 ? y : y + HT - l, 1, l); } void t;
  }
  const BOX = [[-1, -1, 0], [1, -1, 6], [1, 1, 12], [-1, 1, 18]];   // its corners, and which way the shears go from there
  const around = (ctx, X, Y, t, T) => { const y0 = Y + LOW - HT, y1 = Y + LOW, C = [[X - HW, y0], [X + HW, y0], [X + HW, y1], [X - HW, y1]], u = c1(t / T) * 4; for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; if (u <= i) chalk(ctx, a[0], a[1], b[0], b[1], 0, 1, 0, 2); else { const k = min(1, u - i), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k); seg(ctx, a[0], a[1], x, y, 5, INK); seg(ctx, a[0], a[1], x, y, 3, VIO); seg(ctx, a[0], a[1], x, y, 1, WH); } } if (u < 4) { const i = floor(u), a = C[i], b = C[(i + 1) % 4], k = u - i; shears(ctx, lerp(a[0], b[0], k) - cos(i * PI / 2) * 10, lerp(a[1], b[1], k) - sin(i * PI / 2) * 10, 1, BOX[i][2], t % 2 ? 1 : 0, 48); } };
  // a piece of the square that broke: the triangle Q of it (in its own pixels), its middle at (x, y), turned by a, k large
  function shard(ctx, Q, x, y, a, k, wrong) {   // wrong: the wrong side of the cloth is up
    const mx = (Q[0][0] + Q[1][0] + Q[2][0]) / 3, my = (Q[0][1] + Q[1][1] + Q[2][1]) / 3, ca = cos(a) * k, sa = sin(a) * k, V3 = Q.map(q => [x + (q[0] - mx) * ca - (q[1] - my) * sa, y + (q[0] - mx) * sa + (q[1] - my) * ca]), edge = (w, c) => V3.forEach((v, i) => seg(ctx, v[0], v[1], V3[(i + 1) % 3][0], V3[(i + 1) % 3][1], w, c)); edge(5, INK);
    ctx.save(); ctx.beginPath(); V3.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](v[0], v[1])); ctx.closePath(); ctx.clip(); if (wrong) { rect(ctx, '#6a34b8', x - 40, y - 40, 80, 80); for (let i = -40; i < 40; i += 4) rect(ctx, i % 8 ? '#5626a0' : '#8a50dc', x - 40, y + i, 80, 2); } else { ctx.imageSmoothingEnabled = false; ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.drawImage(SQ, 0, 0, SQ.width, SQ.height, -mx, -my, HW * 2, HT); } ctx.restore(); edge(2, WH);
  }
  const SHARDS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = c * HW, y = r * HT / 3, w = HW, h = HT / 3; SHARDS.push((r + c) % 2 ? [[x, y], [x + w, y], [x, y + h]] : [[x, y], [x + w, y], [x + w, y + h]], (r + c) % 2 ? [[x + w, y], [x + w, y + h], [x, y + h]] : [[x, y], [x + w, y + h], [x, y + h]]); }
  const broken = (ctx, sx, sy, n) => { const k = c1((n - 2) / 36); if (SQ) SHARDS.forEach((Q, i) => { const c = floor(i / 2) % 2, r = floor(i / 4), a = -PI / 2 + (c - 0.5) * 1.5 + (h2(i, 3) - 0.5) * 1.1, v = 40 + 62 * h2(i, 6), x = sx + (c - 0.5) * HW + cos(a) * v * out(k * 1.2), y = sy - 12 - r * 13 + sin(a) * v * out(k * 1.3) + k * k * 122; if (k < 0.75 + 0.25 * h2(i, 9) && y < sy + 6) shard(ctx, Q, x, y, R((n * (h2(i, 11) - 0.5) * 0.34) / D15) * D15, 1.15 - k * 0.5, (i + floor(n * h2(i, 13) / 9)) % 3 === 1); }); };
  // awakened, the square is cut where they stand, however far away that is
  function cutOut(p, z, dmg) {
    const d = p.face, big = aw(p), e = big ? N.ahead(p, z, 460) : null, far = !!(e && abs(e.x - p.x) > 64), T = far ? 16 : 9; let hit = false, X = far ? e.x : p.x + d * 44, Y = far ? N.floorY(z, e.x, e.y - 2) : p.y; bare(p); sfx('swing');
    show(z, X, Y, T + 1, (ctx, _x, _y, t) => { if (hit) return; const [sx, sy] = scr(X, Y), k = c1(t / (T - 4)), y0 = sy + LOW - HT, y1 = sy + LOW; [[sx - HW, y0, sx + HW, y0], [sx + HW, y0, sx + HW, y1], [sx + HW, y1, sx - HW, y1], [sx - HW, y1, sx - HW, y0]].forEach(([a, b, c, q]) => chalk(ctx, a, b, c, q, 0, k, 0, 2)); if (t > T - 6) for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) chalkX(ctx, sx + a * HW, b ? y1 : y0, 3); }, { hz: { x: X, half: HW, at: T }, while: () => p.state === 'cast' && !p.dead });
    z.shots.push(new N.Drive(p, T + 21, (t, _p, zz) => {
      p.vx *= 0.5; p.pose = t < T ? ['cast', 0] : t < T + 11 ? ['cast', 1] : ['cast', 2]; if (far && t < T - 6 && e && !e.dead) { X = e.x; Y = N.floorY(zz, e.x, e.y - 2); } if (!far && t < T) { X = p.x + d * 44; Y = p.y; } if (t !== T) return;
      smash = SW.frame; const box = far ? [X - HW - 4, Y - 66, HW * 2 + 8] : [d > 0 ? p.x - 8 : p.x - 66, p.y - 66, 74]; hit = !!clean(zz, () => N.hit(box[0], box[1], box[2], 72, dmg, { kx: d * 3, ky: -5, stun: 32, heavy: true })); sfx('shard'); if (hit) return; p.hiKeep = [X, Y];
      // nobody in it: the square falls out of the world, and the hole is sewn up
      show(zz, X, Y, 46, (ctx, sx, sy, t2) => { const k = t2 < 20 ? 1 : 1 - ease((t2 - 20) / 10); if (t2 < 8) around(ctx, sx, sy, t2, 7); else hole(ctx, sx, sy, k, t2); if (t2 >= 8 && t2 < 26) me(ctx, p); if (t2 < 8) return; if (t2 < 26) { const s = t2 - 8; square(ctx, sx + d * s * 0.8, sy + s * s * 0.5, d * s * 0.05); square(ctx, sx + d * s * 0.8, sy + s * s * 0.5, d * s * 0.05, true); } if (t2 > 20) sewn(ctx, sx, sy + LOW - HT, sx, sy + LOW, c1((t2 - 38) / 8), c1((t2 - 22) / 9), { st: 9, h: 6 }); });
    }));
  }
  const AWAY = 26, DOWN = 31, LONG = 44, WAY = 64, GRAB = {
    body: q => { const t = q.t; return { rot: tilt(t), sy: t > LONG - 2 ? 0.8 : 1 }; },
    back(ctx, q) {
      const { X, Y, t, f } = q, X0 = q.X0; if (t < OUTAT) return; if (q.h.hiSq !== 1) { q.h.hiSq = 1; keepSquare(ctx, X0 - HW, q.FY + LOW - HT); } hole(ctx, X0, q.FY, 1, t);
      if (t < AWAY) for (let i = 0; i < 6; i++) { const u = (i / 5 - 0.5) * HW * 1.8, k = t - OUTAT, l = i % 2 ? 11 : 16; if (k < l) thread(ctx, [[X0 + u, q.FY - 6 - (i % 3) * 20], [lerp(X0, X, 0.5) + u + sin(k + i) * 4, lerp(q.FY, Y, 0.5) - 14], [X + u * 0.8, Y + 4]], 1, i % 2 ? LAV : TEAL); }   // the last threads that hold it
      if (t > AWAY - 4) { const k = c1((t - AWAY + 4) / 8), x1 = X0 + f * WAY, w = 30 * k; rect(ctx, INK, x1 - w, q.FY - 1, w * 2, 3); chalkX(ctx, x1, q.FY - 3, 5); }   // where it will come down
      if (Y > -70) square(ctx, X, Y, tilt(t) * f);
    },
    front(ctx, q) {
      const { X, Y, t, f } = q; if (t < OUTAT) { around(ctx, q.X0, q.FY, t, OUTAT - 1); return; } if (Y > -70) square(ctx, X, Y, tilt(t) * f, true);
      if (t >= DOWN) for (let i = 0; i < 11; i++) { const x = X + (i - 5) * 6 + (h2(i, t) - 0.5) * 4, l = 30 + 60 * h2(i, t + 3); seg(ctx, x, Y - 70 - l, x, Y - 62, 3, INK); seg(ctx, x, Y - 70 - l, x, Y - 62, 1, i % 3 ? WH : VIO); }
    },
    catch() { sfx('shard'); sfx('select'); }, tick(q, i) { sfx(i ? 'swing' : 'shard'); sfx('hit'); },
    out(q) {
      const z = G.zone, p = q.h.a.p, X = q.X, Y = q.FY, X0 = q.h.sx, d = q.f; sfx('explode'); sfx('heavy'); sfx('shard'); fx.shake(13, 18);
      const w = show(z, X, Y, 40, (ctx, sx, sy, t, v) => { const n = ageOf(v, t); if (n < 3) { for (const [c, r] of [[INK, 52], [WH, 48]]) TH.star(ctx, sx, sy - 20, r * 0.42, r, 9, 0.3, c); return; } broken(ctx, sx, sy, n); });   // it breaks, and the pieces are pieces of the picture
      w._sk = null;
      const s = scraps(z, X, Y - 16, 14, { r: 44, up: 20, life: 40 }); s._sk = null;
      const h = show(z, X0, Y, 44, (ctx, sx, sy, t) => { if (t < 26) hole(ctx, sx, sy, 1 - ease((t - 12) / 12), t); if (t > 12) { sewn(ctx, sx, sy + LOW - HT, sx, sy + LOW, c1((t - 34) / 8), c1((t - 14) / 10), { st: 9, h: 7 }); if (t < 24) needle(ctx, sx + 8, lerp(sy + LOW - HT, sy + LOW, c1((t - 14) / 10)), 0.6, 30); } }); h._sk = null;
      if (aw(p)) {   // and an empty one on top of them
        const X2 = clampX(z, X + d * 10), hs = new Set(), v = show(z, X2, Y, 34, (ctx, sx, sy, t) => { if (t < 10) { chalkX(ctx, sx, sy - 3, 5); return; } const u = c1((t - 10) / 9), y = lerp(-90, sy, inn(u)); if (u < 1) { square(ctx, sx, y, d * (1 - u) * 1.2); square(ctx, sx, y, d * (1 - u) * 1.2, true); } }, { hz: { x: X2, half: 34, at: 19 }, tick(vv, g, zz) { if (vv.t !== 19) return; sfx('explode'); sfx('shard'); fx.shake(9, 12); smash = SW.frame; clean(zz, () => N.hit(X2 - 46, Y - 64, 92, 70, 50 * 0.36 * p.specMul(), { kx: d * 2.4, ky: -4.4, stun: 28, heavy: true, hitSet: hs, srcX: X2 })); const b = scraps(zz, X2, Y - 14, 14, { r: 40, up: 18 }); b._sk = null; const c = show(zz, X2, Y, 26, w.render); c._sk = null; } }); v._sk = null;
      }
    }
  };
  const tilt = t => (t < OUTAT ? 0 : t < 14 ? 0.27 * c1((t - OUTAT) / 3) : t < AWAY ? 0.27 + (t - 14) * 0.05 : t < DOWN ? PI : PI + 0.27 * (1 - c1((t - DOWN) / 8)));

  // ================= the last blow of her combo, and what is always with her =================
  const fin = (p, z, d) => { const f = p.face, r = clean(z, () => N.hit(f > 0 ? p.x : p.x - 56, p.y - 52, 56, 54, d, { kx: f * 5.6, ky: -3.6, stun: 30, heavy: true, srcX: p.x })), e = z.ents[0], x = p.x + f * 12, y = p.y - 26; sfx('shard'); p._spOf = p.atk; p.hiFin = true; if (r && e) { fx.shake(6, 9); scraps(z, e.x, e.y - 24, 12, { d: f }); }   // (_spOf: no stroke of js/strike-plus.js over the shears)
    cutAt(z, r && e ? e.x : p.x + f * 40, r && e ? e.y - 24 : y, atan(-0.48, 0.88 * f), { p, len: 90, back: max(14, r && e ? abs(e.x - x) : 26), gap: 12, life: 26, hold: 11, over(ctx, n) { if (n > 6) return; const [X, Y] = scr(x, y); shears(ctx, X, Y, f, -1, 0, 64, n < 2 ? WH : 0); } }); };
  const trait = {
    spd: p => (aw(p) ? 1.12 : 1.06),
    tick(p, g, z) {   // her dash: in at one seam, out at another
      if (p.state === 'dash') {
        if (!p.hiD) { const D = p.hiD = { x: p.x + p.face * 8, y: p.y - 25, e: p.x }; rift(z, p.x + p.face * 6, p.y - 25, { h: 54, w: 11, a: 2, b: 2, c: 5 }); show(z, p.x, p.y, 24, (ctx, _x, _y, t) => { const [a, b] = scr(D.x, D.y), c = R(D.e - G.cam.x); if (abs(c - a) > 10) chalk(ctx, a, b, c, b, c1((t - 11) / 12), 1, 0, 1); }); }
        p.hiD.e = p.x; p.thHide = 2; for (let i = fx.list.length - 1; i >= 0; i--) { const q = fx.list[i]; if (q.k === 'g' && q.anim === 'dash' && abs(q.x - p.x) < 30 && /^hither/.test(q.sheet)) fx.list.splice(i, 1); }   // (between the seams she is not here: no after-images)
      } else if (p.hiD) { p.hiD = false; if (!p.dead) rift(z, p.x - p.face * 4, p.y - 25, { h: 54, w: 13, a: 2, b: 2, c: 6, tilt: -0.14 }); }
    },
    // measured twice: the chalk stays on them, and the same cut comes again
    hit(p, atk, e) {
      if (!twice(p) || atk.hiTwo || p.state === 'ult' || !G.zone) return; const now = V.t || 0; if (p.hiAt !== undefined && now >= p.hiAt && now - p.hiAt < 20) return; p.hiAt = now; const z = G.zone, f = TH.foe(p), m = atk.dmg * 0.34, d = p.face, a = (now % 2 ? 0.5 : -0.45) * d; if (!f) return; void e;
      const v = show(z, f.p.x, f.p.y, 17, (ctx, sx, sy, t) => { const k = out(t / 5), c = cos(a) * 34, s = sin(a) * 34; chalk(ctx, sx - c, sy - 24 - s, sx + c, sy - 24 + s, 0, k, 0, 2); chalkX(ctx, sx - c, sy - 24 - s, 3); if (k >= 1) chalkX(ctx, sx + c, sy - 24 + s, 3); }, { on: f.p }); v._sk = null;
      later(z, 16, (g, zz) => { const q = zz.ents[0]; if (!q || q.dead || p.dead || q.state === 'ult') return; mute = true; const r = clean(zz, () => N.hurt(q, max(2, R(m)), { kx: (atk.kx || 0) * 0.4, ky: -1.4, stun: 22, heavy: false, hiTwo: true, srcX: p.x })); mute = false; if (!r) return; sfx('shard'); sfx('hit'); const c = cutAt(zz, q.x, q.y - 24, a, { p, len: 58, gap: 9, slip: 4, life: 22, hold: 8 }); c._sk = null; });
    }
  };

  // ---- the scarf: two ends of it, pieced together from the cloth of many worlds, hanging in a wind of its own
  const SC = new WeakMap(), CLOTH = [TEAL, TEAL, RED, MUS, MUS, BLU, PUR, PUR, ORA, TEAL, TEAL, RED, BLU, BLU, MUS];
  const neck = p => { const q = TH.snap(p), n = q && q.s && q.s.hiNeck && q.s.hiNeck[q.f]; return n || [-2, -34]; };
  function scarf(ctx, p, sx, sy) {
    const n = neck(p), d = p.face, x = n[0] * d, y = n[1], T = SW.frame, M = 10; let Q = SC.get(p); if (!Q) { Q = { px: p.x, py: p.y, f: -1, K: [0, 1].map(k => { const L = []; for (let i = 0; i <= M; i++) L.push([x - d * i * 4, y + i * (2 + k), x - d * i * 4, y + i * (2 + k)]); return L; }) }; SC.set(p, Q); }
    if (Q.f !== T) {   // places are kept as seen from her feet, so a step through a seam does not stretch it
      let mx = p.x - Q.px, my = p.y - Q.py; if (abs(mx) > 26 || abs(my) > 26) mx = my = 0; Q.px = p.x; Q.py = p.y; Q.f = T; Q.K.forEach((L, k) => { const len = k ? 4.6 : 5.4; L[0][0] = L[0][2] = x; L[0][1] = L[0][3] = y + k; for (let i = 1; i <= M; i++) { const q = L[i], vx = (q[0] - q[2]) * 0.86, vy = (q[1] - q[3]) * 0.86; q[2] = q[0] - mx; q[3] = q[1] - my; q[0] += vx - mx * 0.94 - d * (0.3 + 0.12 * sin(T * 0.06 + i * 0.5 + k)); q[1] += vy - my * 0.94 + 0.13 + (k ? 0.1 : -0.02) + 0.3 * sin(T * 0.085 - i * 0.62 + k * 2.1); const b = L[i - 1], ex = q[0] - b[0], ey = q[1] - b[1], l = hyp(ex, ey) || 1; q[0] = b[0] + ex / l * len; q[1] = min(b[1] + ey / l * len, -2); } });
    }
    if (!Q.cv) { Q.cv = document.createElement('canvas'); Q.cv.width = 180; Q.cv.height = 130; } const o = ctx, X0 = sx, Y0 = sy; ctx = Q.cv.getContext('2d'); ctx.clearRect(0, 0, 180, 130); sx = 90; sy = 100;
    [1, 0].forEach(k => { const L = Q.K[k], w = i => (k ? 5 : 6) + (i > 6 ? 1 : 0); for (let i = 1; i <= M; i++) seg(ctx, sx + L[i - 1][0], sy + L[i - 1][1], sx + L[i][0], sy + L[i][1], w(i) + 2, INK); for (let i = 1; i <= M; i++) { const c = TH.tone(CLOTH[(i + k * 4) % CLOTH.length], k ? 0.72 : 0.95), a = L[i - 1], b = L[i], ww = w(i); seg(ctx, sx + a[0], sy + a[1], sx + b[0], sy + b[1], ww, c); seg(ctx, sx + a[0], sy + a[1] + (ww >> 1) - 1, sx + b[0], sy + b[1] + (ww >> 1) - 1, 1, TH.tone(c, 0.6)); if (i < M && CLOTH[(i + 1 + k * 4) % CLOTH.length] !== CLOTH[(i + k * 4) % CLOTH.length]) { const ex = b[0] - a[0], ey = b[1] - a[1], f = abs(ex) > abs(ey); for (const q of [-2, 1]) rect(ctx, LAV, sx + b[0] - (f ? 1 : -q), sy + b[1] + (f ? q : -1), f ? 3 : 1, f ? 1 : 3); } } const e = L[M], g = L[M - 1], a = atan(e[1] - g[1], e[0] - g[0]); for (let j = -1; j < 2; j++) seg(ctx, sx + e[0] - sin(a) * j * 2, sy + e[1] + cos(a) * j * 2, sx + e[0] + cos(a) * 4 - sin(a) * j * 3, sy + e[1] + sin(a) * 4 + cos(a) * j * 3, 1, j ? LAV : MUS); });
    o.save(); o.imageSmoothingEnabled = false; o.drawImage(Q.cv, R(X0) - 90, R(Y0) - 100); o.restore();
  }
  // pictures carved one at a time while a round begins, so that nothing has to be carved in the middle of a move
  const READY = [() => nightP()]; [[0, 92], [0, 78]].forEach(([i, L]) => [1, 2, 0].forEach(o => READY.push(() => shearsP(i, o, L)))); [0, 6, 12, 18].forEach(i => [0, 1].forEach(o => READY.push(() => shearsP(i, o, 48)))); [0, 1, 2].forEach(o => READY.push(() => shearsP(-5, o, 34))); [1, 2, 0].forEach(o => READY.push(() => shearsP(23, o, 64))); let warm = 0;
  const draw = {
    before(ctx, p, sx, sy) { if (p.hiKeep) { const [a, b] = scr(p.hiKeep[0], p.hiKeep[1]), k = ctx.canvas.width / SW.W; keepSquare({ canvas: ctx.canvas, getTransform: () => ({ a: k, e: 0, f: 0 }) }, a - HW, b + LOW - HT); p.hiKeep = null; }   // (an empty square is empty: taken before she is drawn; the paper is turned here when she leans, so by its real place)
      if (G.scene === 'vs' && warm < READY.length && SW.frame % 2) READY[warm++](); if (!(p.thHide > 0) && p.state !== 'dead') scarf(ctx, p, sx, sy); },
    after(ctx, p, sx, sy) {
      if (p.thHide > 0 || p.state === 'ult') return; const n = neck(p), d = p.face, x = sx + n[0] * d, y = sy + n[1], t = V.t || 0;
      if (twice(p)) for (const [o, l] of [[4, 17], [-3, 13]]) { const X = R(x + o * d), s = R(sin(t * 0.12 + o) * 1.4); rect(ctx, INK, X - 2, y + 1, 5, l + 2); rect(ctx, '#ffd83a', X - 1, y + 1, 3, l); for (let j = 2; j < l; j += 3) rect(ctx, INK, X - 1, y + 1 + j, j % 2 ? 2 : 1, 1); rect(ctx, SIL, X - 1 + s * 0, y + l, 3, 2); }   // the tape measure round her neck
      if (p.state === 'attack' && p.combo === 4 && p.atk && p.st < p.atk.hitAt) { const k = out(p.st / p.atk.hitAt); shears(ctx, sx + d * R(2 + 10 * k), sy - 26, d, -1, p.st < 4 ? 1 : 2, 64); }   // they open wide before the last blow
      if (aw(p) && !/^(cast|ult|hurt|dead)$/.test(p.state)) { const f = TH.foe(p); if (f && !f.p.dead) { const x1 = sx + f.p.x - p.x, y1 = sy + f.p.y - p.y - 24, x0 = sx + d * 14, y0 = sy - 24; if (abs(x1 - x0) > 30) chalk(ctx, x0, y0, x1, y1, 0, 1, t, 1); chalkX(ctx, x1, y1, 4); } }
    }
  };

  // ================= Cut to Pieces =================
  const LEN = 236, MARK = 34, FIRST = 62, APART = 112, SEW = 142, PULL = 166, FIN = 174, STEP = [68, 77, 86, 95, 104], TUG = [148, 155, 162];
  function toPieces(p, z, foes, dmg) { if (STEP.includes(p.st) || TUG.includes(p.st)) { foes.forEach(e => { const f = TH.foe(p); if (!f || f.state.hp > 8) N.hurt(e, dmg, { ky: -0.2, kx: 0, stun: 40, unblockable: true, srcX: p.x }); }); G.hitstop = min(G.hitstop, 1); } }   // (whoever has next to nothing left is spared until the last stitch: the film is not cut short)
  // the cuts: through which point beside the middle of the enemy, in which direction, and from which side she runs
  const LINES = [[0, -18, -1, 1], [-62, 0, 5, 1], [0, 13, 1, -1], [62, 0, -5, -1], [-150, 30, -4, 1]];
  const film = AP => {
    const SH = SW.skillShow, own0 = SH && SH.own; if (own0) SH.own = function (name) { const p = G.player; return name === 'hit' && (mute || (p && G.state && G.state.hero === 'hither' && p.state === 'attack' && p.combo === 4)) ? true : own0.apply(this, arguments); };   // no yellow star of js/moves.js on her cuts
    const F = { cv: null, at: null, s: 0, E: [240, 150], pcs: null, n: -1, side: 1, pool: [] };
    const keep = ctx => { const cv = ctx.canvas; if (!F.cv) F.cv = document.createElement('canvas'); if (F.cv.width !== cv.width || F.cv.height !== cv.height) { F.cv.width = cv.width; F.cv.height = cv.height; } F.cv.getContext('2d').drawImage(cv, 0, 0); };
    const lineOf = j => { const [dx, dy, i, s] = LINES[j], a = i * D15, x = F.E[0] + dx, y = F.E[1] + dy; return { x, y, a, i, s, nx: -sin(a), ny: cos(a), c: -sin(a) * x + cos(a) * y }; }, sideOf = (l, q) => l.nx * q[0] + l.ny * q[1] - l.c;
    const ends = l => { const L = 620; return [l.x - cos(l.a) * L * l.s, l.y - sin(l.a) * L * l.s, l.x + cos(l.a) * L * l.s, l.y + sin(l.a) * L * l.s]; };
    // the picture cut along the first n lines: each piece on a canvas of its own (they are kept and used again)
    function make(n) {
      let A = [{ q: [[0, 0], [480, 0], [480, 270], [0, 270]], g: [] }]; for (let j = 0; j < n; j++) { const l = lineOf(j), B = []; A.forEach(o => { const U = [], W = []; o.q.forEach((a, i) => { const b = o.q[(i + 1) % o.q.length], s = sideOf(l, a), t = sideOf(l, b); if (s >= 0) U.push(a); if (s <= 0) W.push(a); if (s * t < 0) { const k = s / (s - t), m = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; U.push(m); W.push(m); } }); [[U, 1], [W, -1]].forEach(([q, g]) => { if (q.length > 2) B.push({ q, g: o.g.concat(g) }); }); }); A = B; }
      F.n = n; F.pcs = A.map((o, i) => {
        const xs = o.q.map(a => a[0]), ys = o.q.map(a => a[1]), x = floor(min(...xs)) - 6, y = floor(min(...ys)) - 6, w = ceil(max(...xs)) - x + 6, h = ceil(max(...ys)) - y + 6, c = F.pool[i] || (F.pool[i] = document.createElement('canvas')); c.width = w; c.height = h; const k = c.getContext('2d'); k.imageSmoothingEnabled = false; k.save(); k.translate(-x, -y); k.beginPath(); o.q.forEach((a, j) => k[j ? 'lineTo' : 'moveTo'](a[0], a[1])); k.closePath(); k.save(); k.clip(); k.drawImage(F.cv, 0, 0, F.cv.width, F.cv.height, 0, 0, 480, 270); k.restore();
        o.q.forEach((a, j) => { const b = o.q[(j + 1) % o.q.length], rim = v => (a[v] < 1 && b[v] < 1) || (v ? a[1] > 269 && b[1] > 269 : a[0] > 479 && b[0] > 479); if (rim(0) || rim(1)) return; seg(k, a[0], a[1], b[0], b[1], 5, INK); seg(k, a[0], a[1], b[0], b[1], 2, WH); const L = hyp(b[0] - a[0], b[1] - a[1]); for (let u = 6; u < L - 4; u += 7) { const X = lerp(a[0], b[0], u / L), Y = lerp(a[1], b[1], u / L), v = 3 + 4 * h2(u, i), s = h2(u, i + 4) > 0.5 ? 1 : -1; seg(k, X, Y, X - (b[1] - a[1]) / L * v * s, Y + (b[0] - a[0]) / L * v * s, 1, u % 2 ? LAV : TEAL); } }); k.restore();
        const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length; return { c, x, y, w, h, mx, my, g: o.g, i };
      });
    }
    const heavens = (ctx, s) => { const o = floor(s * 0.6) % 480, q = nightP(); ctx.drawImage(q, o, 0, 480 - o, 270, 0, 0, 480 - o, 270); if (o) ctx.drawImage(q, 0, 0, o, 270, 480 - o, 0, o, 270); };
    // where a piece is: gap along the cuts, e how far they have drifted, w how wrong they were put together
    const place = (q, gap, e, w, s) => { let x = q.mx, y = q.my; q.g.forEach((g, j) => { const l = lineOf(j), k = typeof gap === 'function' ? gap(j) : gap; x += l.nx * g * k; y += l.ny * g * k; }); const a = atan(q.my - F.E[1], q.mx - F.E[0]), r = hyp(q.mx - F.E[0], q.my - F.E[1]), f = min(1, r / 60), n = w * max(0, 1 - r / 190), u = q.g[0] > 0 ? (q.g[2] > 0 ? -1 : 1) : -1; return [x + cos(a) * e * (12 + 34 * f) + (h2(q.i, 5) - 0.5) * (e * 30 + w * 8) + u * n * 13, y + sin(a) * e * (14 + 22 * f) + (h2(q.i, 6) - 0.5) * (e * 22 + w * 8) + sin(s * 0.09 + q.i * 1.7) * 5 * e, (h2(q.i, 7) - 0.5) * e * 0.62 + u * n * 0.1]; };
    const lay = (ctx, q, [x, y, r], k) => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(R(x), R(y)); if (abs(r) > 0.01) ctx.rotate(r); if (k && k !== 1) ctx.scale(k, k); ctx.drawImage(q.c, R(q.x - q.mx), R(q.y - q.my)); ctx.restore(); };
    const her = (anim, i) => { const s = art.sheets.hither_gg || art.sheets.hither; return { s, f: s.anims[anim][i % s.anims[anim].length], d: 1 }; };
    // she runs along a line with shears as long as the screen; k 0-1 how far
    function runs(ctx, l, k, s) {
      const [x0, y0, x1, y1] = ends(l), u = lerp(0.12, 1.02, k), X = lerp(x0, x1, u), Y = lerp(y0, y1, u), d = l.s, ca = cos(l.a) * d, sa = sin(l.a) * d; seg(ctx, x0, y0, X, Y, 9, INK); seg(ctx, x0, y0, X, Y, 5, VIO); seg(ctx, x0, y0, X, Y, 3, WH); chalk(ctx, X, Y, x1, y1, 0, 1, 0, 2);
      const i = d > 0 ? l.i : -l.i; shears(ctx, X - ca * 60, Y - sa * 60, d, i, s % 4 < 2 ? 2 : 0, 150); const q = her('run', floor(s * 1.5)); TH.stamp(ctx, q, X - ca * 128 - sa * d * 14, Y - sa * 128 + 34, null, { sx: 2, sy: 2, d, rot: l.a * 0.6 });
    }
    const tape = (ctx, k) => { const w = R(480 * k); rect(ctx, INK, 0, 0, w, 14); rect(ctx, '#ffd83a', 0, 1, w, 11); for (let x = 4; x < w; x += 8) rect(ctx, INK, x, 1, 1, x % 40 === 4 ? 9 : x % 16 === 4 ? 6 : 4); if (w < 480) rect(ctx, SIL, w, 0, 5, 14); };
    const screen = TH.guard((ctx, s, p) => {
      const f = TH.foe(p); if (!f) return; ctx.save(); ctx.globalAlpha = 1;
      if (F.at !== p || s < F.s) { keep(ctx); F.at = p; F.n = -1; F.over = false; const T = f.p, w = 240, h = 135, sx = SW.clamp(T.x - G.cam.x - w / 2, 0, 480 - w), sy = SW.clamp(T.y - 22 - 6 - G.cam.y - h / 2, 0, 270 - h); F.E = [(T.x - G.cam.x - sx) * 2, (T.y - 22 - G.cam.y - sy) * 2]; } F.s = s;
      if (s < FIRST) {   // the pattern: every line she will cut, in chalk
        ctx.globalAlpha = 0.34 * c1((s - MARK) / 8); rect(ctx, '#0c1440', 0, 0, 480, 270); ctx.globalAlpha = 1; LINES.forEach((q, j) => { const l = lineOf(j), k = c1((s - MARK - 2 - j * 3) / 9), [x0, y0, x1, y1] = ends(l); if (k > 0) chalk(ctx, lerp(l.x, x0, 0.5), lerp(l.y, y0, 0.5), lerp(l.x, x1, 0.5), lerp(l.y, y1, 0.5), 0, k, 0, 2); if (k > 0.5) { chalkX(ctx, l.x, l.y, 6); } }); tape(ctx, ease((s - MARK - 4) / 14));
      } else if (s < FIN + 9) {
        const done = STEP.filter(q => s >= q).length; if (F.n !== done) make(done); const gap = j => 5 * out((s - STEP[j]) / 5) + (s >= STEP[j] && s < STEP[j] + 3 ? 3 : 0), e = s < APART ? 0 : s < PULL ? ease((s - APART) / 26) : s < FIN ? 1 - inn((s - PULL) / (FIN - PULL)) : 0, w = s >= FIN ? 1 : 0; heavens(ctx, s);
        const at = F.pcs.map(q => place(q, s >= FIN ? 0 : gap, e, w, s)), k = 1 - e * 0.09 + w * 0.05; F.pcs.forEach((q, i) => lay(ctx, q, at[i], k));
        if (s < APART) { LINES.forEach((q, j) => { const l = lineOf(j), n = s - STEP[j]; if (n < -6) { const [x0, y0, x1, y1] = ends(l); chalk(ctx, lerp(l.x, x0, 0.5), lerp(l.y, y0, 0.5), lerp(l.x, x1, 0.5), lerp(l.y, y1, 0.5), 0, 1, 0, 2); } else if (n <= 2) runs(ctx, l, c1((n + 6) / 8), s); }); }
        if (s >= APART + 8 && s < FIN) {   // needle and thread through all of them
          const O = F.pcs.map((q, i) => i).sort((a, b) => F.pcs[a].mx + F.pcs[a].my * 0.3 - F.pcs[b].mx - F.pcs[b].my * 0.3), L = [[-30, 236]].concat(O.map(i => [at[i][0], at[i][1]]), [[520, 40]]), K = c1((s - SEW) / (PULL - SEW)) * (L.length - 1), n = floor(K), pts = L.slice(0, n + 1); if (s >= SEW) { const a = L[n], b = L[min(L.length - 1, n + 1)], x = lerp(a[0], b[0], K - n), y = lerp(a[1], b[1], K - n); pts.push([x, y]); thread(ctx, pts, 5, LAV, WH); if (K < L.length - 1) needle(ctx, x, y, atan(b[1] - a[1], b[0] - a[0]), 110); }
          const u = ease((s - APART - 8) / 10), q = her(s < SEW ? 'cast' : 'a4', s < SEW ? 0 : 1); if (s < PULL) TH.stamp(ctx, q, lerp(-60, 58, u), 262, null, { sx: 2.6, sy: 2.6, d: 1 }); if (s < SEW) needle(ctx, lerp(-30, 104, u), 176, -0.9, 110);
        }
        if (s >= FIN) {
          if (s === FIN && F.t0 === undefined) F.t0 = SW.frame; const n = SW.frame - F.t0; seams(ctx, 1);
          if (n < 2) { ctx.globalCompositeOperation = 'difference'; rect(ctx, WH, 0, 0, 480, 270); ctx.globalCompositeOperation = 'source-over'; }
          else if (n < 5) { rect(ctx, INK, 0, 0, 480, 270); LINES.forEach((q, j) => { const [x0, y0, x1, y1] = ends(lineOf(j)); seg(ctx, x0, y0, x1, y1, 9, VIO); }); F.pcs.forEach((q, i) => { const v = f.p.thFrame; if (!v || i > 0) return; const X = F.E[0], Y = F.E[1] + 44; TH.stamp(ctx, { s: v.s, f: v.f, d: f.p.face }, X, Y, WH, { sx: 2, sy: 2 }); }); seams(ctx, 1); }
          else if (n < 13) for (let i = 0; i < 22; i++) { const a = i * PI / 11 + 0.1, r = 90 + (n - 5) * 22 + 30 * h2(i, 3); seg(ctx, F.E[0] + cos(a) * r, F.E[1] + sin(a) * r, F.E[0] + cos(a) * (r + 60), F.E[1] + sin(a) * (r + 60), 3, i % 3 ? WH : LAV); }   // it has been pulled tight
        } else F.t0 = undefined;
      }
      ctx.restore();
    });
    // the seams it was put together with: huge stitches right across the screen. k: how many are still there
    const seams = (ctx, k) => LINES.forEach((q, j) => { const l = lineOf(j), [x0, y0, x1, y1] = ends(l), off = c1((1 - k) * 2.4 - j * 0.3); if (off < 1) sewn(ctx, lerp(l.x, x0, 0.56), lerp(l.y, y0, 0.56), lerp(l.x, x1, 0.56), lerp(l.y, y1, 0.56), off, 1, { st: 26, h: 13, w: 5 }); });
    const _pd = P.draw; P.draw = function () { if (this.thHide > 0) { const f = TH.fOf(this); if (f && f.hero === 'hither') return; } return _pd.apply(this, arguments); };   // in between two cuts nothing of her is left, no light in her hand and no shadow
    const _vd = V.draw, whole = f => f && f.hero === 'hither' && f.p && !f.p.dead && f.p.state === 'ult' && f.p.ugrand && f.p.st >= MARK; V.draw = function (ctx) {
      // the last stitch was the end of them: the sewn picture stays, below the big letters of the game
      const end = AP.on && G.scene === 'vs' && V.phase === 'ko' && F.pcs && V.f && V.f.find(o => o && o.hero === 'hither' && o.p === F.at && o.p.state === 'ult' && o.p.st >= FIN && o.p.st < FIN + 9);
      if (end && !F.over) { F.over = true; if (F.n !== LINES.length) make(LINES.length); const T = TH.foe(end.p), dx = T ? R(T.p.x - G.cam.x - F.E[0]) : 0, dy = T ? R(T.p.y - 22 - G.cam.y - F.E[1]) : 0;   // (the game moves in on the loser: that is where the loser of the picture has to be)
        AP.fx({ x: end.p.x, y: end.p.y, life: 110, draw: TH.guard((c, q0) => { if (V.phase !== 'ko' || end.p.state !== 'ult') { q0.life = 0; return; } heavens(c, FIN); c.save(); c.translate(dx, dy); F.pcs.forEach(q => lay(c, q, place(q, 0, 0, 1, FIN), 1.05)); seams(c, 1); c.restore(); }) }); fx.list.unshift(fx.list.pop()); }
      const f = AP.on && AP.film && G.scene === 'vs' && V.phase === 'fight' && !V.paused && V.f && V.f.find(whole), U = SW.clashUI || {}, a = U.on, b = SW.mvNoHud; if (!f) return _vd.apply(this, arguments);
      let r; const US = SW.ultStage || {}, c = US.on; if (f.p.st < FIN + 9) for (let i = fx.list.length - 1; i >= 0; i--) if (fx.list[i].k !== 't') fx.list.splice(i, 1); U.on = US.on = false; SW.mvNoHud = true; try { r = _vd.apply(this, arguments); } finally { U.on = a; US.on = c; SW.mvNoHud = b; }   // (the real stage, not a painted one: it is what she cuts)
      if (f.p.st < FIN + 9) screen(ctx, f.p.st, f.p); else if (f.p.st < FIN + 46) TH.guard(seams)(ctx, 1 - (f.p.st - FIN - 9) / 37); return r;
    };
    return {
      len: LEN, fin: FIN, bu: APART, own: FIN, cu0: 12, cu1: 34, c: [VIO, TEAL, DEEP, WH], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 6, 2], [12, 3, 1, 'hero', 8, 0], [33, 2.8, 1, 'hero', 8, 0], [34, 2, 0, 'target', 0, -6, 'cut'], [FIN + 9, 2, 0, 'target', 0, -6], [FIN + 34, 1.2, 0, 'mid'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 10, to: 33, c1: VIO, c2: TEAL, tag: 'THE THORN KING', glyph(ctx, x, y) { shears(ctx, x - 2, y, 1, -3, 1, 14); } }),
      every(s, { p }) {
        if (s > 5 && s < MARK) for (let i = fx.list.length - 1; i >= 0; i--) if (fx.list[i].k === 'SK' || fx.list[i].k === 'r') fx.list.splice(i, 1);   // (no rings of the shared layers round her feet: she and the shears are the picture)
        if (s === 1) sfx('charge'); if (s === 14) sfx('block'); if (s === 24) { sfx('shard'); sfx('perfect'); fx.flash(LAV, 4); }
        if (s > 2 && s < 34) AP.fx({ x: p.x, y: p.y, life: 2, draw(ctx, q, x, y) { const d = p.face, X = x + d * 27, Y = y - 34; if (s < 6) return; const k = out((s - 6) / 7), o = s < 13 ? 0 : s < 16 ? 1 : s < 24 ? 2 : 0; shears(ctx, X - d * 0, Y + (1 - k) * 40, d, -5, o, 34, s === 24 || s === 25 ? WH : 0); if (s >= 24 && s < 32) for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.3, r = 6 + (s - 24) * 3; seg(ctx, X + d * 9 + cos(a) * r, Y - 26 + sin(a) * r, X + d * 9 + cos(a) * (r + 7), Y - 26 + sin(a) * (r + 7), 1, i % 2 ? LAV : WH); } } });
        if (s >= 34 && s < FIN + 9) p.thHide = 3; if (s === MARK) sfx('select'); if (s > MARK && s < MARK + 18 && s % 3 === 0) sfx('move'); STEP.forEach(q => { if (s === q - 6) sfx('swing'); if (s === q) { sfx('shard'); sfx('hit'); fx.shake(5, 6); } }); if (s === APART) sfx('gate'); TUG.forEach(q => { if (s === q) { sfx('shard'); sfx('hit'); } }); if (s === PULL) sfx('charge');
      },
      build() {},
      finish({ cx, cy, gy }) { AP.stop(13); fx.shake(20, 32); sfx('explode'); sfx('heavy'); sfx('perfect'); AP.bits(cx, cy, 30, { cols: PATCH, sp: 5, sz: 4, grav: 0.16, life: 48, up: 2 }); fx.dust(cx, gy, 16); },
      pose(s) { return s < 6 ? ['idle', 0] : s < MARK ? ['cast', 1] : s < FIN + 30 ? ['cast', 1] : ['idle', (s >> 4) % 2]; },
      look(s) { const L = {}; if (V.paused) return L; if (s === FIN && G.hitstop > 9) L.impact = 'ink'; return L; }
    };
  };

  // ================= her body =================
  art.WEAPONS.hithershears = { len: 18, w: 3, col: SIL, hi: WH, hilt: '#77839c' };
  (art.WEAPON_DRAW = art.WEAPON_DRAW || {}).hithershears = (x, wx, wy, a, len, s, W, T) => {
    const ux = sin(a), uy = cos(a), nx = uy, ny = -ux; [[1, '#8b98b0'], [-1, '#e4eefc']].forEach(([k, c]) => T.pline(x, c, wx + ux * 3 - nx * k, wy + uy * 3 - ny * k, wx + ux * len + nx * k * 3, wy + uy * len + ny * k * 3, 2));
    [1, -1].forEach(k => { const X = wx - ux * 5 + nx * k * 3.8, Y = wy - uy * 5 + ny * k * 3.8; T.disc(x, k > 0 ? '#8b98b0' : '#c8d4e6', X, Y, 3); T.disc(x, '#1c1828', X, Y, 1.4); }); T.rect(x, WH, wx + ux * 4 - 1, wy + uy * 4 - 1, 2, 2);
  };
  const RD = PI / 180, COAT = { main: '#4c4a62', dark: '#34323f', deep: '#262430', light: '#8583a4', rim: '#9a5cf0' };
  // js/clan-poses.js and js/anim2.js bake a fighter's frames again after loading, so the coat goes on wherever they are baked
  function dress(id, frames) {
    const s = art.sheets[id], z = s && s.job; if (!z || !z.paint) return; const old = z.paint, cfg = s.cfg, fw = s.fw, fh = s.fh, S = cfg.sc || 1, T = 7 * S, U = 6 * S, bw = R((cfg.bulk || 7) * S), lw = max(2, R((cfg.limb || 3) * S)), C = cfg.c, WD = art.WEAPON_DRAW.hithershears, WP = art.WEAPONS.hithershears;
    const geo = q => { const leg = (t, k) => { const a = t * RD, b = (t - k) * RD, x = sin(a) * T, y = cos(a) * T; return [x, y, x + sin(b) * T, y + cos(b) * T]; }, a = q.aF * RD, b = (q.aF + q.aFe) * RD, LF = leg(q.lF, q.lFk), LB = leg(q.lB, q.lBk), gy = fh - 4, hy = q.air ? gy - 2 * T + (q.hy || 0) * S : gy - max(LF[3], LB[3]), hx = fw / 2 + (q.hx || 0) * S, sl = sin(q.lean * RD), cl = cos(q.lean * RD); return { LF, LB, hx, hy, sl, cl, sx: hx + sl * 12 * S, sy: hy - cl * 12 * S, e: [sin(a) * U, cos(a) * U], h: [sin(a) * U + sin(b) * U, cos(a) * U + cos(b) * U], a: b + (q.wp === undefined ? 30 : q.wp) * RD, w: min(100, q.tr === undefined ? 12 : q.tr) * RD * 0.6 }; };
    const back = (x, g) => { const L = 11 * S, w = g.w, B = [g.hx - g.cl * 6 - sin(w) * L, g.hy + cos(w) * L], E = [g.hx + 3 - sin(w * 0.5) * L * 0.7, g.hy + cos(w * 0.5) * L * 0.9]; fillP(x, COAT.deep, [[g.sx - g.cl * 5, g.sy], [g.hx - g.cl * 6, g.hy - 2], B, E, [g.hx + 4, g.hy - 2]]); art.line(x, COAT.rim, g.hx - g.cl * 6, g.hy, B[0], B[1], 1); };
    const front = (x, g, lean) => {
      const k = g.LF, kx = g.hx + S + k[0], ky = g.hy + k[1]; rect(x, C.patch1 || TEAL, kx - 2, ky - 1, 4, 3); rect(x, LAV, kx - 2, ky + 2, 1, 1); rect(x, LAV, kx + 1, ky + 2, 1, 1); rect(x, C.patch2 || MUS, g.hx + S + k[0] * 0.5 - 1, g.hy + k[1] * 0.5, 3, 2); rect(x, C.patch3 || PUR, g.hx - S + g.LB[0] - 2, g.hy + g.LB[1] - 1, 3, 3);   // patches on her knees
      if (abs(lean) < 62) {   // the skirts of the coat, open in front, a flap pocket with a brass button
        const L = 9.4 * S, w = g.w * 0.9, B = [g.hx - g.cl * 6 - sin(w) * L, g.hy + cos(w) * L], M = [g.hx - 1 + k[0] * 0.3 - sin(w * 0.6) * L * 0.4, g.hy + cos(w * 0.5) * L]; fillP(x, COAT.main, [[g.hx - bw / 2, g.hy - 3], [g.hx + 1, g.hy - 3], M, B]); fillP(x, COAT.main, [[g.hx + 1, g.hy - 3], [g.hx + bw / 2, g.hy - 3], [g.hx + bw / 2 + 1 + k[0] * 0.55, g.hy + k[1] * 0.75], [g.hx + 2 + k[0] * 0.5, g.hy + k[1] * 0.8]]); art.line(x, COAT.light, g.hx + bw / 2, g.hy - 2, g.hx + bw / 2 + 1 + k[0] * 0.55, g.hy + k[1] * 0.75, 1); art.line(x, COAT.dark, B[0], B[1], M[0], M[1], 1); art.line(x, COAT.rim, g.hx - bw / 2 - 1, g.hy - 2, B[0], B[1], 1); rect(x, COAT.dark, (g.hx + B[0]) / 2 - 1, (g.hy + B[1]) / 2 - 1, 4, 4); rect(x, COAT.light, (g.hx + B[0]) / 2 - 1, (g.hy + B[1]) / 2 - 1, 4, 1); rect(x, '#ffd070', (g.hx + B[0]) / 2, (g.hy + B[1]) / 2, 1, 1); rect(x, '#8a5a30', g.hx - bw / 2, g.hy - 3, bw, 2); rect(x, '#ffd070', g.hx + bw / 2 - 3, g.hy - 3, 2, 2);
        const px = lerp(g.hx, g.sx, 0.62) + g.cl, py = lerp(g.hy, g.sy, 0.62); rect(x, COAT.dark, px - 1, py, 3, 3); rect(x, '#ffd070', px, py + 1, 1, 1);
      }
      const ax = g.sx + S, ay = g.sy + 2 * S; art.line(x, C.arm, ax, ay, ax + g.e[0], ay + g.e[1], lw); art.line(x, C.fore, ax + g.e[0], ay + g.e[1], ax + g.h[0], ay + g.h[1], max(2, lw - 1)); art.line(x, COAT.light, ax + g.e[0] * 0.3 + 1, ay + g.e[1] * 0.3 - 1, ax + g.e[0] + 1, ay + g.e[1] - 1, 1); if (cfg.weapon) WD(x, ax + g.h[0], ay + g.h[1], g.a, WP.len * S, S, WP, { rect, pline: art.line, disc: art.disc }); rect(x, C.hand, ax + g.h[0] - lw / 2, ay + g.h[1] - lw / 2, lw, lw);
      const X = R(g.sx - g.cl * 0 - 5), Y = R(g.sy - 2); [TEAL, RED, MUS, BLU, PUR].forEach((c, i) => { rect(x, TH.tone(c, 0.75), X + i * 2.4 + g.sl * 2, Y + 3 + g.sl * (i - 2), 3, 2); rect(x, c, X + i * 2.4 + g.sl * 2, Y + (i % 2) + g.sl * (i - 2), 3, 3); });   // the scarf round her neck
    };
    const A = frames.map(geo); art.sheets[id] = art.sheet({ fw, fh, cols: s.cols, ox: s.ox, oy: s.oy, anims: s.anims, cfg, hiNeck: A.map(g => [g.sx - g.cl * 4 - s.ox, g.sy + 1 - s.oy]) }, { n: z.n, paint(x, i) { back(x, A[i]); old(x, i); front(x, A[i], frames[i].lean); }, passes: z.passes, face: z.face });
  }
  const _bake = art.bake; art.bake = function (id, cfg, set) {
    const r = _bake.apply(this, arguments); if (!/^hither(_aw|_gg)?([+#]|$)/.test(id)) return r; const L = []; (art.SETS[set] || []).forEach(n => { const own = cfg.weapon && cfg.armed && art.POSES['b' + n.slice(1)] && /^a[1-4]$/.test(n) ? art.POSES['b' + n.slice(1)] : art.POSES[n]; (own || []).forEach(q => L.push(q)); }); dress(id, L); return r;
  };
  // in the ultimate the goggles come down, and the shears are not in her belt but as big as she is
  const _sh = P.sheet; if (_sh) P.sheet = function () { const r = _sh.apply(this, arguments); return this.state === 'ult' && this.st > 5 && this.st < 204 && /^hither(_aw)?$/.test(r) && art.sheets.hither_gg ? 'hither_gg' : r; };

  const RIG = { head: 'hither', sc: 0.96, limb: 3, bulk: 7, weapon: 'hithershears', armed: 1, trailLen: 0, c: { skin: '#f2c4a4', hair: '#2a2236', hairD: '#7a3ad8', acc: '#e0a848', accD: '#7a4a24', white: '#ffffff', glow: '#b060ff', eye: '#3a1a1a', top: COAT.main, arm: '#5a5874', fore: '#5a5874', hand: '#f2c4a4', pants: '#3c4a5c', boots: '#2a2430' } };
  TH.hero('hither', {
    hero: { name: 'Hither', alias: 'The Seam-Walker', title: 'The First Counted', energy: 'Thread', color: '#4ad0a0', colorHi: '#d8b0ff', element: 'Space', sig: 'Cut Out', combo: 'blade', route: 'nyra', pitch: 1.15, trait: 'seams', blurb: 'She cuts the world like cloth.\nThen she sews it up again. Mostly.' },
    style: { name: 'tailor', def: { c: [TEAL, LAV, VIO, MUS], shape: 'thread', g: 0.05, spd: 2.2, life: 16, drag: 0.92 } },
    moves: {
      u: { id: 'hither_snip', name: 'Snip', dmg: 17, desc: 'The great shears close. The picture comes apart along the cut, and whoever stands in it.', cast: snip },
      su: { id: 'hither_seam', name: 'Seam', dmg: 19, desc: 'Into one cut and out of another behind the enemy, blades first.', cast: seam },
      i: { id: 'hither_stitch', name: 'Stitch', dmg: 36, desc: 'A needle runs across the ring and sews the enemy\'s feet to the floor for a second.', cast: stitch },
      si: { id: 'hither_unpick', name: 'Unpick', dmg: 46, desc: 'She pulls the loose end. Guards, shots and the enemy come apart into threads.', cast: unpick },
      sig: { id: 'hither_cutout', name: 'Cut Out', dmg: 50, desc: 'Cuts a square out of the world with the enemy in it, and drops it from the top.', cast: cutOut },
      ult: { id: 'cut_to_pieces', name: 'Cut to Pieces', dmg: 4, desc: 'She cuts the whole picture into pieces, lets them drift apart with the enemy in three of them, and sews them together again. Not quite the way they were.', fn: toPieces }
    },
    mode: ['measure_form', 'Measure Twice', 'For 10 s: +30% damage, and every cut is made a second time.'], awaken: ['tailors_eye', 'Tailor\'s Eye', 'Awakening: +40% damage and super armour for 15 s. Chalk shows where she will cut, her cuts reach across the ring, and they come in pairs.'], trait, fin, draw, film,
    lines: [['Snip.', 'チョキン。', 'Tris.', '咔嚓。'], ['Mind the gap.', '足元の隙間にご注意。', 'Cuidado con el hueco.', '小心缝隙。'], ['Sewn up.', '縫い終わり。', 'Bien cosido.', '缝好了。']],
    rig: RIG, borrow: 'nyra',
    look: {
      kinds: '--R-G', chain: 'slash rip lash thrust', matter: 'silk', form: 'spokes', swing: 'claw', pose: 'blade', weight: '00000', ultForm: 'cross', bal: [1.15, 1.09],
      motifs: { hither_snip: 'slash', hither_seam: 'blink', hither_stitch: 'throw', hither_unpick: 'vortex' },
      emblem: [[2, TH.po('-3,1 11,-9 12,-7 0,4'), TH.po('-1,1 1,1 1,3 -1,3')], [2, TH.po('-3,-1 11,9 12,7 0,-4')], [4, TH.di(4.6, -7, 5), TH.di(2.6, -7, 5)], [4, TH.di(4.6, -7, -5), TH.di(2.6, -7, -5)]],
      own: { 2: ['metal', '#c8d4e4'], 4: ['glow', '#a060ff'], 3: ['cloth', '#4ad0a0'] }, debris: [['scrap', 'cloth', '#4ad0a0'], ['needle', 'metal', '#c8d4e4'], ['scrap', 'cloth', '#e04a3a']],
      stage: { em: 'fold', sk: 'curtains', dr: 'star', top: '#160a34', hor: '#6a34b8', open: 'tear' }, blow: { a: 'slits', b: 'cross', z: 1 },
      throws: { 4: { look: 'hitherCut', len: LONG, path: [[OUTAT, 0, 0], [14, 3, 12], [AWAY, 24, 215], [DOWN, WAY, 215], [LONG, WAY, 0]], rel: 1, tick: [OUTAT, 17], go: [1.6, 4.4], slam: 3, dmg: 50 } }, grabs: { hitherCut: GRAB }
    },
    tr: {
      'The Seam-Walker': ['La Caminante de las Costuras', '缝隙行者'], 'The First Counted': ['La Primera Contada', '第一位被计数者'], 'Space': ['Espacio', '空间'],
      'She cuts the world like cloth.': ['Corta el mundo como si fuera tela.', '她像裁布一样剪开世界，'], 'Then she sews it up again. Mostly.': ['Luego lo vuelve a coser. Casi siempre.', '然后再缝回去。多半会缝。'],
      'Snip': ['Tijeretazo', '咔嚓一剪'], 'The great shears close. The picture comes apart along the cut, and whoever stands in it.': ['Las grandes tijeras se cierran. La imagen se abre por el corte, con quien esté en ella.', '巨大的剪刀合拢。画面沿着切口裂开，站在里面的人也一样。'],
      'Seam': ['Costura', '接缝'], 'Into one cut and out of another behind the enemy, blades first.': ['Entra por un corte y sale por otro detrás del enemigo, con las hojas por delante.', '钻进一道切口，从敌人背后的另一道切口出来，刀刃在前。'],
      'Stitch': ['Puntada', '缝线'], 'A needle runs across the ring and sews the enemy\'s feet to the floor for a second.': ['Una aguja cruza el ring y cose los pies del enemigo al suelo durante un segundo.', '一根针穿过整个擂台，把敌人的双脚缝在地上一秒钟。'],
      'Unpick': ['Descoser', '拆线'], 'She pulls the loose end. Guards, shots and the enemy come apart into threads.': ['Tira del cabo suelto. Guardias, disparos y el enemigo se deshacen en hilos.', '她拉动松开的线头。防御、飞弹和敌人都散成一根根线。'],
      'Cut Out': ['Recortar', '剪下'], 'Cuts a square out of the world with the enemy in it, and drops it from the top.': ['Recorta un cuadrado del mundo con el enemigo dentro y lo deja caer desde arriba.', '把敌人所在的一块世界剪成方块，再从上方扔下来。'],
      'Cut to Pieces': ['Hecho Pedazos', '剪成碎片'], 'Measure Twice': ['Medir Dos Veces', '量两次'], 'Tailor\'s Eye': ['Ojo de Sastre', '裁缝之眼'],
      'For 10 s: +30% damage, and every cut is made a second time.': ['Durante 10 s: +30% de daño, y cada corte se hace una segunda vez.', '10秒内伤害+30%，每一刀都会再剪一次。'],
      'Awakening: +40% damage and super armour for 15 s. Chalk shows where she will cut, her cuts reach across the ring, and they come in pairs.': ['Despertar: +40% de daño y superarmadura durante 15 s. La tiza muestra dónde cortará, sus cortes cruzan el ring y vienen de dos en dos.', '觉醒：15秒内伤害+40%并获得霸体。粉笔线标出她要剪的地方，剪切可达整个擂台，并且成双出现。']
    },
    ultTr: ['Corta la imagen entera en pedazos, los deja separarse con el enemigo repartido en tres de ellos y los vuelve a coser. No exactamente como estaban.', '她把整个画面剪成碎片，让它们带着分在三块里的敌人飘散开来，再重新缝合。只是和原来不太一样。']
  });
  art.HEADS.hither = ['..H.hh.hH..', '.hhhhhhhhhH', 'Hhmmmmmmmmh', 'hhMmggMmggh', 'HhhMMhMMhhh', '.hhhshsshs.', '.Hhssesses.', 'H.hSsssssss', '..HSswwwss.', '...Sssss...'];   // short and wild, violet at the edges; brass goggles pushed up; the grin
  art.HEADS.hithergg = ['..H.hh.hH..', '.hhhhhhhhhH', 'Hhhhhhhhhhh', 'hhhhhhhhhhh', 'Hhhhshhshhh', 'MMmmmmmmmmm', 'Hhmgggmgggm', '.hmgggmgggm', '..HmmmsmmmS', '...SswwwS..'];   // and down
  TH.sheet(() => {
    const cfg = () => JSON.parse(JSON.stringify(RIG)), g = cfg(); g.head = 'hithergg'; delete g.weapon; g.armed = 0; art.bake('hither_gg', g, 'hero');
    const a = cfg(); Object.assign(a, { head: 'hithergg', sc: 1, outline: '#1c0a3c' }); Object.assign(a.c, { skin: '#ffd8bc', hair: '#3a2a58', hairD: '#c07cff', acc: '#e89a34', accD: '#8a4a1a', glow: '#c86cff', arm: '#6e6a94', fore: '#6e6a94', hand: '#ffd8bc', top: '#5c5a7c', pants: '#4c6078', boots: '#3a3248' }); art.bake('hither_aw', a, 'hero');
  });
})();
