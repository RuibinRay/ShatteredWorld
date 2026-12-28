'use strict';
// Shattered Worlds — Wick, the Boy Who Outran Fire (The Thorn King). Steel soles that burn white-hot, and nobody in the
// game runs faster. The rule of everything he does: he is gone first, then it hurts. What stays behind him is himself (four
// or five of him, going out), burning footprints that go out one after another, and dust that has not noticed yet.
//   U       Drumroll: a dozen fists you see as one
//   S+U     Run Through: he is past you; then, a moment later, it hurts, all at once
//   I       Boom: he runs, he stops; the bang does not: a wall of air tears on across the ring       (long range)
//   S+I     Ring of Fire: round and round you until it closes
//   W+O     Run-Up: off one side of the screen, back in from the other, boot first; the longer the run, the harder  (power)
//   S+O     Red Boots: his footprints burn whoever steps in them
//   O       Too Fast: for the others every second frame does not happen, and everything he does leaves two of him
//   W+I     Before You Blink: the world stops, forty blows, a knot, a snap of the fingers; then all of it lands
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, later, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, pow = Math.pow;
  const FIRE = ['#3a0806', '#a81c10', '#ff4a24', '#ffa03a', '#ffe27a', '#fff8e0'], BC = [FIRE[1], FIRE[3], FIRE[5]], GHOST = ['#2a0604', '#8a1a0e', '#e0401c', '#ff9a3a'], TWIN = ['#7a1a0a', '#ff5a24', '#ffb84a', '#fff0b8', '#ffffff'], DUST = ['#2a2420', '#7a6a5a', '#b8a890'];
  const JACK = () => TH.mat('cloth', '#94602e'), CUFF = () => TH.mat('cloth', '#5e3a1c'), SKIN = () => TH.mat('skin', '#e2a67c'), LEATHER = () => TH.mat('cloth', '#6a4430'), TROU = () => TH.mat('cloth', '#434758'), STEEL = () => TH.mat('metal', '#98a2b0'), HOT = () => TH.mat('glow', '#ff9a30');
  const aw = p => p.awakeT > 0, red = p => p.modeT > 0, clampX = (z, x) => SW.clamp(x, 18, z.pw - 18), st = p => p.thW || (p.thW = { prints: [], snaps: [], hist: [], lx: p.x, burn: 0 });

  // the shared layers print a hero's emblem over whatever a skill hits; before a small blow of many this keeps the picture clear
  const hush = z => { const e = z.ents[0]; if (e) e._shAt = SW.frame; };

  // ================= fire, footprints, himself again =================
  const FH = [5, 8, 11, 15, 20, 27, 36];
  const flame = (i, h) => TH.pic('wickfl' + i + '_' + h, R(h * 0.95) + 8, h + 8, c => {
    [[1, 1, FIRE[1]], [0.82, 0.76, FIRE[2]], [0.6, 0.52, FIRE[3]], [0.36, 0.28, FIRE[5]]].forEach(([kh, kw, col]) => { const H = h * kh; c.fillStyle = col; for (let y = 0; y < H; y++) { const u = y / H, w = max(1, R(h * 0.74 * kw * pow(1 - u, 0.85) * (0.66 + 0.34 * sin(min(1, u * 2.4) * PI / 2)))), x = R(sin(u * 4.4 + i * PI / 2) * h * 0.17 * u); c.fillRect(x - (w >> 1), R(h / 2) - 1 - y, w, 1); } });
  }, { outline: FIRE[0] });
  const fire = (ctx, x, y, h, t, a) => { let k = 0; while (k < FH.length - 1 && FH[k + 1] <= h) k++; TH.put(ctx, flame(((floor(t) >> 2) % 4 + 4) % 4, FH[k]), x, y - FH[k] / 2 + 1, 1, a === undefined ? undefined : { a }); };
  // one footprint t frames old, of n: white-hot, then red, then out
  function print(ctx, x, y, t, n, hot, sd) {
    if (t < 0 || t >= n) return; const k = t / n, c = k < 0.16 ? FIRE[5] : k < 0.34 ? FIRE[4] : k < 0.54 ? FIRE[3] : k < 0.74 ? FIRE[2] : FIRE[1]; rect(ctx, FIRE[0], x - 6, y - 1, 12, 3); rect(ctx, c, x - 5, y, 6, 1); rect(ctx, c, x + 2, y, 3, 1);
    const h = hot ? 16 * min(1, t / 5) * min(1, (n - t) / 14) : 12 * (1 - k * 2.2); if (h > 4) fire(ctx, x + (sd & 1 ? 1 : -1), y + 1, h, t + sd * 3);
  }
  const frame = (anim, i, d, hot) => { const s = (hot && art.sheets.wick_aw) || art.sheets.wick, a = s.anims[anim] || s.anims.idle; return { s, f: a[min(i, a.length - 1)], d }; };
  // the other one of him: white-hot, with a red edge behind it
  const twin = (ctx, anim, i, x, y, d, a) => { const q = frame(anim, i, d, true); TH.stamp(ctx, q, x - d * 3, y, FIRE[2], { a: 0.6 * (a === undefined ? 1 : a) }); TH.stamp(ctx, q, x, y, TWIN, { a }); };
  // what stays where he has run from x0 to x1 in no time: slivers of him that catch up, himself again and again, flames on the floor that go out in turn
  function streak(z, x0, x1, y, hot) {
    const d = x1 >= x0 ? 1 : -1, L = abs(x1 - x0), n = max(2, R(L / 27)), m = max(2, floor(L / 13)), ramp = hot ? TWIN : GHOST;
    return show(z, x0, y, 24 + m * 2, (ctx, sx, sy, t) => {
      const X1 = sx + x1 - x0;
      for (let j = 0; j < m; j++) { const age = t - 1, end = 12 + j * 2; if (age < end) fire(ctx, sx + d * (8 + j * 13), sy + 2, 17 * min(1, (end - age) / 9) * (0.7 + 0.5 * h2(j, 3)), t + j * 5); }
      for (let i = 0; i < n; i++) { const e = 7 + i * 3; if (t < e) { const X = lerp(sx, X1, (i + 0.4) / n); TH.stamp(ctx, frame(i % 2 ? 'dash' : 'run', i % 2 ? 0 : (i * 3) % 8, d), X, sy, ramp, { a: 0.4 + 0.6 * (1 - t / e) }); } }
      if (t < 15) for (let i = 0; i < 9; i++) {
        const lag = h2(i, 7), k = inn((t + lag * 5) / (10 + lag * 5)); if (k >= 1) continue; const yy = R(sy - 2 - i * 5.1 - h2(i, 2) * 2), a = lerp(sx + (X1 - sx) * 0.45 * h2(i, 5), X1, k), b = X1 - d * 22 * h2(i, 8), l = (b - a) / 4, w = (i ? 2 + 4 * h2(i, 9) : 5) * (1 - k * 0.5), hot2 = i % 3 === 0; if (l * d <= 0) continue;
        for (let s = 0; s < 4; s++) { const h = max(1, R(w * (0.25 + s * 0.25))), x = a + l * s; rect(ctx, FIRE[1], min(x, x + l), yy - (h >> 1) - 1, abs(l) + 1, h + 2); rect(ctx, hot2 && s > 1 ? FIRE[5] : s > 1 ? FIRE[3] : FIRE[2], min(x, x + l), yy - (h >> 1), abs(l) + 1, h); if (s === 3 && h > 3) rect(ctx, '#ffffff', min(x, x + l), yy - (h >> 1) + 1, abs(l) + 1, h - 2); }
      }
    });
  }
  // n small blows that are only seen now, one after another, on the body b
  function pops(z, b, n, gap, wait, big) {
    show(z, b.x, b.y, wait + n * gap + 9, (ctx, sx, sy, t) => {
      for (let i = 0; i < n; i++) { const q = t - wait - i * gap; if (q < 0 || q > 8) continue; const x = sx + (h2(i, 3) - 0.5) * 30, y = sy - 9 - h2(i, 9) * 34, r = (7 + h2(i, 5) * 5) * (big || 1); if (q < 2) { TH.star(ctx, x, y, r * 0.5, r * 1.3, 6, i, FIRE[0]); TH.star(ctx, x, y, r * 0.38, r, 6, i, '#ffffff'); } else if (q < 4) { TH.star(ctx, x, y, r * 0.3, r * 1.15, 6, i + 0.3, FIRE[2]); TH.star(ctx, x, y, r * 0.2, r * 0.8, 6, i + 0.3, FIRE[4]); } else for (let j = 0; j < 4; j++) { const a = i + j * PI / 2, l = r * (0.7 + q * 0.14); TH.line(ctx, x + cos(a) * l, y + sin(a) * l, x + cos(a) * (l + 5 - q * 0.5), y + sin(a) * (l + 5 - q * 0.5), 1, FIRE[3]); } }
    }, { on: b, tick(v) { if (v.t > wait && (v.t - wait) % (gap * 3) === 0 && v.t < wait + n * gap) sfx('hit'); } });
  }
  // sparks torn out of the floor by his heels as he stops; the soles draw two bright lines
  const skid = (z, x, y, d) => { sfx('land'); show(z, x, y, 20, (ctx, sx, sy, t) => { const k = t / 20; if (t < 10) { rect(ctx, FIRE[1], d > 0 ? sx - 34 : sx, sy - 1, 34 * (1 - t / 12), 3); rect(ctx, FIRE[5], d > 0 ? sx - 30 : sx, sy, 30 * (1 - t / 11), 1); } for (let i = 0; i < 14; i++) { const v = 1.4 + h2(i, 3) * 3.6, a = 0.15 + h2(i, 5) * 1.1, X = sx + d * cos(a) * v * t, Y = sy - 1 - sin(a) * v * t + 0.16 * t * t; if (k > 0.4 + h2(i, 8) * 0.6 || Y > sy + 1) continue; TH.line(ctx, X, Y, X - d * cos(a) * 5, Y + (sin(a) * v - 0.3 * t) * 1.4, 1, i % 3 ? FIRE[3] : FIRE[5]); } }); };
  // a copy of a piece of the real picture; the function that comes back draws parts of it somewhere else (air that bends what is behind it)
  let T0 = null;
  function lens(ctx, x, y, w, h) {
    const cv = ctx.canvas, m = ctx.getTransform(), X = max(0, R(m.a * x + m.e)), Y = max(0, R(m.d * y + m.f)), W = min(cv.width, R(m.a * (x + w) + m.e)) - X, H = min(cv.height, R(m.d * (y + h) + m.f)) - Y; if (W < 4 || H < 4) return null;
    if (!T0) T0 = document.createElement('canvas'); if (T0.width < W) T0.width = W; if (T0.height < H) T0.height = H; const c = T0.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(cv, X, Y, W, H, 0, 0, W, H); const x0 = (X - m.e) / m.a, y0 = (Y - m.f) / m.d;
    return (u, v, a, b, dx, dy) => { const s0 = max(0, (u - x0) * m.a), t0 = max(0, (v - y0) * m.d), sw = min(W - s0, a * m.a), sh = min(H - t0, b * m.d); if (sw < 1 || sh < 1) return; ctx.imageSmoothingEnabled = false; ctx.drawImage(T0, s0, t0, sw, sh, x0 + s0 / m.a + dx, y0 + t0 / m.d + (dy || 0), sw / m.a, sh / m.d); };
  }

  // ================= carved things =================
  // an arm out of a brown sleeve, its fist (0, 0), pointing right and turned by a (radians)
  const armP = (a, m) => { a = max(-12, min(12, R(a / 0.13))); return sc(['wickarm', a, m || ''].join(), 104, 104, 52, 52, S => {
    S.rotate(a * 0.13); S.group(JACK(), { z: 0, sm: 1.6 }, () => S.cap(-42, 0, 5, -12, 0, 6.6)); S.group(CUFF(), { z: 1, sm: 0 }, () => S.cap(-12, -5.2, 2.6, -12, 5.2, 2.6)); S.group(SKIN(), { z: 2, sm: 2 }, () => { S.cap(-10, 0, 5, -3, 0, 7.2); S.ell(0, 0, 10, 9.4, 0); });
    for (let i = 0; i < 4; i++) S.group(SKIN(), { z: 5 + (i & 1) * 0.6, sm: 0, cast: false, dark: 0.05 }, () => S.cap(2, -6.6 + i * 4.4, 2.8, 8.4, -6 + i * 4.05, 2.7)); S.group(SKIN(), { z: 9, sm: 0 }, () => S.cap(-4, 6.4, 3, 5.4, 5.6, 2.9));
  }, m ? { mono: m } : { edge: '#241006' }); };
  // the boot, sole first: as tall as a door, the leg behind it
  const bootP = m => sc('wickboot' + (m || ''), 184, 136, 142, 70, S => {
    S.group(TROU(), { z: 0, sm: 3 }, () => { S.cap(-134, -16, 15, -80, -6, 19); }); S.group(LEATHER(), { z: 2, sm: 4 }, () => { S.cap(-78, -5, 21, -28, 3, 21); S.ell(-18, 20, 19, 23, 0); S.cap(-15, 6, 18, -9, -38, 14.5); S.ell(-8, -45, 13, 13, 0); });
    S.group(CUFF(), { z: 8, sm: 0.6 }, () => { S.cap(-79, -24, 5, -76, 16, 5); S.cap(-39, -16, 3.4, -33, 26, 3.4); });
    for (let i = 0; i < 5; i++) { S.ln([[-46 + i * 7, -16 - i * 6.5], [-31 + i * 5, -5 - i * 8]], '#241208', 4, { on: true }); S.ln([[-46 + i * 7, -17 - i * 6.5], [-31 + i * 5, -6 - i * 8]], i % 2 ? '#fff0d0' : '#e0cca0', 2, { on: true }); }
    S.group(TH.mat('metal', '#a04028'), { z: 12, sm: 0.8 }, () => S.slab([[-4, -58], [10, -64], [25, -60], [32, -44], [31, -20], [25, -2], [28, 14], [27, 36], [20, 46], [2, 47], [-5, 38]], 3, 8));   // the sole, turned towards you
    [[-54, 12, 27], [-42, 8, 30], [-30, 8, 29], [-18, 7, 26], [12, 6, 24], [25, 6, 25], [37, 6, 20]].forEach(([y, x0, x1]) => S.group(HOT(), { z: 18, sm: 0, cast: false }, () => S.slab([[x0, y - 1], [x1, y - 4], [x1 + 1, y + 3], [x0, y + 6]], 1.6, 5)));   // the bars of its tread, white-hot
    [[-54, 12, 27], [-42, 8, 30], [-30, 8, 29], [-18, 7, 26], [12, 6, 24], [25, 6, 25], [37, 6, 20]].forEach(([y, x0, x1]) => S.ln([[x0 + 2, y + 2], [x1 - 1, y - 1]], '#fffdf0', 3, { on: true }));
  }, m ? { mono: m } : { edge: '#1a0a06' });

  // ================= Drumroll =================
  function fists(ctx, x, y, d, t, up, hot) {   // t: 0 they are there; 1-9 all twelve at once; then they fly back into him
    if (t > 13) return; const tilt = up ? -0.8 : 0, sx = x + d * 4, sy = y - 26, j = floor(t / 2);
    if (t < 3) { const X = x + d * 58, Y = y - 26 + (up ? -40 : 0); TH.star(ctx, X, Y, 26, 66, 13, 0.2, FIRE[2]); TH.star(ctx, X, Y, 22, 54, 13, 0.2, FIRE[4]); }
    for (let i = 0; i < 12; i++) {   // three rows of four, laid like bricks: the far ones first, so that every fist is seen
      const row = floor(i / 4), n = i % 4, a = [[-0.74, -0.4, -0.08, 0.2], [-0.92, -0.52, -0.1, 0.28], [-0.78, -0.28, 0.2, 0.56]][row][n] + tilt + (h2(i, j) - 0.5) * 0.14, r = ([80, 58, 38][row] + (h2(i * 7, j) - 0.5) * 12) * (t < 10 ? 1 : 1 - (t - 9) / 5), X = sx + d * cos(a) * r, Y = sy + sin(a) * r;
      if (t < 10) blit(ctx, armP(a, t < 1 ? '#ffffff' : hot ? (i % 3 ? FIRE[4] : FIRE[5]) : (i * 5 + j * 3) % 12 < 2 ? FIRE[5] : ''), X, Y, d); else { ctx.globalAlpha = 0.7 * (1 - (t - 10) / 4); blit(ctx, armP(a, hot ? FIRE[4] : FIRE[2]), X, Y, d); ctx.globalAlpha = 1; }
    }
  }
  function drum(p, z, dmg, up) {
    const d = p.face, e = N.ahead(p, z, 160), run = e ? max(0, min(66, abs(e.x - p.x) - 34)) : 20, rise = e ? SW.clamp(e.y - p.y, -64, 72) : 0, hs = [new Set(), new Set()], x0 = p.x, big = aw(p); sfx('dash'); p.iframes = max(p.iframes, 5);
    const blow = (x, y, f, i, m, h) => { if (!i) hush(z); const ok = N.hit(f > 0 ? x : x - 74, y - (up ? 86 : 56), 74, up ? 82 : 54, max(1, R(dmg * m)), { kx: f * (i ? 5.4 : 0.5), ky: up ? (i ? -7 : -3) : i ? -2.6 : -0.7, stun: i ? 28 : 24, heavy: !!i, launch: !!(up && i), hitSet: h, srcX: x }); if (ok) { G.hitstop = max(G.hitstop, i ? 5 : 3); fx.shake(i ? 5 : 3, 6); sfx(i ? 'heavy' : 'hit'); if (i) pops(z, z.ents[0], 12, 1, 3); } };
    z.shots.push(new N.Drive(p, 23, t => {
      p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.35); if (t <= 3) { p.x = clampX(z, p.x + d * run / 3); if (rise) { p.y += rise / 3; p.vy = 0; } } p.pose = t < 4 ? ['dash', 0] : t < 14 ? [t & 2 ? 'a1' : 'a2', 1] : ['a2', 2]; if (t === 3 && run > 24) streak(z, x0, p.x, p.y);
      if (t === 5) blow(p.x, p.y, d, 0, 0.38, hs[0]); if (t === 13) blow(p.x, p.y, d, 1, 0.62, hs[1]); if (t > 14 && t < 20) p.x = clampX(z, p.x - d * 2.2);
    }));
    show(z, p.x, p.y, 26, (ctx, sx, sy, t) => { if (t > 4) fists(ctx, sx, sy, d, t - 5, up); }, { on: p, while: () => p.state === 'cast' });
    if (big) { const X = clampX(z, e ? e.x + d * 34 : p.x + d * 96), Y = p.y, h2s = [new Set(), new Set()]; show(z, X, Y, 32, (ctx, sx, sy, t) => { t -= 4; if (t < 0) return; if (t < 24) twin(ctx, t < 3 ? 'dash' : t < 14 ? (t & 2 ? 'a1' : 'a2') : 'a2', t < 3 ? 0 : t < 14 ? 1 : 2, sx + (t > 14 ? d * (t - 14) * 2 : 0), sy, -d, t > 18 ? 1 - (t - 18) / 6 : 1); if (t > 3) fists(ctx, sx, sy, -d, t - 4, up, true); }, { hurts: true, tick(v) { if (p.state === 'hurt' || p.dead) return; if (v.t === 9) blow(X, p.y, -d, 0, 0.14, h2s[0]); if (v.t === 17) blow(X, p.y, -d, 1, 0.24, h2s[1]); } }); }
  }

  // ================= Run Through =================
  // what hangs on them until it hurts: n thin lines drawn through them, and at w frames the bang
  function mark(z, e, d, n, w, hot) {
    return show(z, e.x, e.y, w + 14, (ctx, sx, sy, t) => {
      const cy = sy - 22; for (let i = 0; i < n; i++) { const a = -0.9 + 1.8 * h2(i, n + 2) + (i % 2 ? 0.25 : -0.25), L = 30 + h2(i, 6) * 18, k = c1((t - i) / 2), ox = (h2(i, 8) - 0.5) * 12, oy = (h2(i, 4) - 0.5) * 26; if (k <= 0) continue;
        const go = t >= w ? (t - w) / 12 : 0, x0 = sx + ox - d * cos(a) * L, y0 = cy + oy - sin(a) * L, x1 = sx + ox + d * cos(a) * L * (2 * k - 1), y1 = cy + oy + sin(a) * L * (2 * k - 1);
        if (!go) { TH.line(ctx, x0, y0, x1, y1, 3, FIRE[0]); TH.line(ctx, x0, y0, x1, y1, 1, hot ? FIRE[4] : '#ffffff'); if ((t + i * 5) % 14 < 4) TH.star(ctx, x1, y1, 1.5, 6, 4, 0, '#ffffff'); } else if (go < 1) { TH.line(ctx, x0, y0, x1, y1, max(1, R(9 * (1 - go))), t - w < 2 ? ['#ffffff'] : [FIRE[1], FIRE[3], FIRE[5]]); } }
      if (t >= w && t < w + 4) { const f = TH.foe(z.wkP); TH.star(ctx, sx, cy, 24, 62, 11, 0.3, FIRE[2]); TH.star(ctx, sx, cy, 18, 46, 11, 0.3, FIRE[4]); TH.star(ctx, sx, cy, 13, 32, 11, 0.3, '#ffffff'); if (f) TH.stamp(ctx, TH.snap(f.p), sx, sy, '#1c0403'); }
    }, { on: e });
  }
  function through(p, z, dmg) {
    const d = p.face, x0 = p.x, y0 = p.y, e = N.ahead(p, z, 250), T = 6, n = 4, big = aw(p); z.wkP = p; let X = e ? e.x + d * 64 : p.x + d * 150; if (clampX(z, X) !== X) X = clampX(z, X); const inn0 = e && (X - e.x) * d < 24;
    p.iframes = max(p.iframes, T + n + 4); sfx('charge'); let on = null; const land = (m, w, dir) => later(z, w, (g, zz) => { if (!on || on.dead || p.dead) return; const x = on.x, y = on.y - 22; if (N.hurt(on, max(1, R(dmg * m)), { kx: dir * 3.4, ky: -5.2, stun: 42, heavy: true, srcX: x - dir * 10 })) { G.hitstop = max(G.hitstop, 9); fx.shake(9, 14); sfx('explode'); sfx('heavy'); burst(zz, x, y, { r: 30, n: 16, cols: BC, chip: 'line', life: 24 }); pops(zz, on, 8, 1, 2, 1.2); } });
    z.shots.push(new N.Drive(p, T + n + 15, t => {
      p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.2); if (t < T) { p.pose = ['charge', 0]; return; } p.pose = t < T + n ? ['dash', 0] : ['idle', 0];
      if (t < T + n) { p.x = lerp(x0, X, (t - T + 1) / n); if (t === T) { sfx('dash'); sfx('zap'); } if (e && !on && !e.dead && abs(e.y - y0) < 60 && (p.x - e.x) * d > -30) { on = e; mark(z, e, d, 5, 15); land(1, 15, d); G.hitstop = max(G.hitstop, 2); } }
      if (t === T + n - 1) { if (inn0) { X = clampX(z, e.x - d * 52); streak(z, p.x, X, y0); p.x = X; } streak(z, x0, inn0 ? e.x + d * 10 : X, y0); skid(z, p.x, p.y, inn0 ? -d : d); }
      if (big && t === T + n + 6 && on) { const a = clampX(z, on.x + d * 70), b = clampX(z, on.x - d * 74); streak(z, a, b, y0, true); mark(z, on, -d, 5, 12, true); land(0.36, 13, -d); sfx('dash'); show(z, b, y0, 22, (ctx, sx, sy, q) => twin(ctx, 'idle', 0, sx, sy, -d, q > 14 ? 1 - (q - 14) / 8 : 1)); }
    }));
    show(z, x0, y0, T + 1, (ctx, sx, sy, t) => { const k = t / T; TH.oval(ctx, sx, sy, 24 * (1 - k) + 5, 7 * (1 - k) + 2, FIRE[2], 2); rect(ctx, FIRE[5], sx - 7, sy - 1, 14, 2); fire(ctx, sx - d * 8, sy + 1, 6 + k * 12, t); fire(ctx, sx + d * 6, sy + 1, 5 + k * 8, t + 5); }, { while: () => p.state === 'cast' });
  }

  // ================= Boom =================
  // the wall: pressed air as tall as a house. (x, y) where it stands on the floor, k 1 -> 0 as it wears off
  function wall(ctx, x, y, d, t, k, hot) {
    const H = 100 * min(1, 0.45 + t / 9) * (0.55 + 0.45 * k), cy = y - H / 2 + 2, L = lens(ctx, d > 0 ? x - 70 : x - 8, y - H, 78, H);
    if (L) for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 6 - 1, xx = x - d * (u * u * 26 + 4), h = H / 12; L(d > 0 ? xx - 34 : xx, y - H + i * h, 34, h + 0.5, d * R(9 * (1 - u * u * 0.6)), 0); }   // what is behind it is pushed along with it
    const r = 46, sq = H / 2 / (r * 0.92), shell = (o, w, cols, a) => TH.arc(ctx, x - d * (r + o), cy, r, -a, a, w, cols, d, sq);
    for (let i = 0; i < 18; i++) { const u = (i + 0.5) / 9 - 1, l = (26 + 60 * h2(i, t >> 1)) * k, X = x - d * (u * u * 30 + 14 + h2(i, 2) * 14), w = i % 4 ? 1 : 3; rect(ctx, i % 4 ? (hot ? FIRE[3] : '#e8d0bc') : hot ? FIRE[4] : FIRE[5], d > 0 ? X - l : X, cy + u * H * 0.48, l, w); if (w > 1) rect(ctx, FIRE[2], d > 0 ? X - l * 1.4 : X + l, cy + u * H * 0.48 + 1, l * 0.4, 1); }
    shell(30, 3, [hot ? FIRE[1] : '#7a4a3a'], 0.98); shell(19, 8, hot ? [FIRE[1], FIRE[3]] : ['#8a3a24', '#ffb48a'], 1.08); shell(0, 19 * (0.5 + 0.5 * k), hot ? [FIRE[1], FIRE[2], FIRE[4], '#ffffff'] : ['#7a1e10', '#ff7a3c', '#ffe4c8', '#ffffff'], 1.18);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 52; i++) {   // the floor's dust, torn up and rolled along with it
      const q = i / 52, lump = 0.62 + 0.26 * sin(i * 0.5 + t * 0.6) + 0.16 * sin(i * 1.15 - t * 0.35 + 2), h = (30 * pow(1 - q, 0.7) * min(1, (i + 2) / 5) * lump - r * 3.4 - (r === 2 ? 3 : 0)) * (0.5 + 0.5 * k); if (h < 2) continue; if (r === 2 && sin(i * 0.5 + t * 0.6) < 0) continue; rect(ctx, DUST[r], x - d * (i * 2 - 6), y + 2 - h, 2, r === 2 ? min(4, h) : h);
    }
    for (let i = 0; i < 8; i++) { const c = (t * (0.05 + h2(i, 3) * 0.05) + h2(i, 9)) % 1, X = x - d * (c * 60 - 14), Y = y - sin(c * PI) * (20 + 44 * h2(i, 6)), s = 2 + (i % 3); rect(ctx, '#120c0c', X - 1, Y - 1, s + 2, s + 2); rect(ctx, '#5a5054', X, Y, s, s); rect(ctx, '#a89c98', X, Y, s, 1); }
  }
  const crossRing = (p, z, x, y, d, dmg, hot) => {
    const hs = new Set(); let hit = false; const s = N.shot(p, z, 'whitesole', { x, y: y - 44, vx: d * 9.4, vy: 0, g: 0, life: 48, w: 34, h: 84, dmg, kx: d * 7.4, ky: -4.2, stun: 40, heavy: true, pierce: true, hitSet: hs, srcX: x - d * 30, paint(ctx, sx, sy, o) { const t = 48 - o.life; wall(ctx, sx + d * 14, sy + 44, d, t, c1((o.life + 2) / 16), hot); }, tick(o, g, zz) { const f = zz.ents[0]; if (!hit && hs.size) { hit = true; sfx('explode'); sfx('heavy'); fx.shake(10, 16); G.hitstop = max(G.hitstop, 6); if (f) burst(zz, f.x, f.y - 22, { r: 30, n: 16, cols: BC, chip: 'line', life: 22 }); } if (o.life % 6 === 0) fx.shake(3, 5); } }); return s;
  };
  function boom(p, z, dmg) {
    const d = p.face, x0 = p.x, T = 9, big = aw(p), e = N.ahead(p, z, 400), run = e ? max(0, min(56, abs(e.x - p.x) - 40)) : 52; sfx('dash'); const y = N.floorY(z, p.x, p.y - 6);
    z.shots.push(new N.Drive(p, T + 22, t => {
      p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.6); if (t < T) { p.x = clampX(z, p.x + d * run / (T - 1)); p.pose = ['run', (t * 3) % 8]; return; } p.pose = t < T + 15 ? ['sweep', 1] : ['idle', 0];
      if (t === T) { skid(z, p.x + d * 8, p.y, d); sfx('explode'); fx.shake(8, 12); G.hitstop = max(G.hitstop, 3); crossRing(p, z, p.x + d * 12, p.onGround ? p.y : y, d, dmg); show(z, p.x + d * 14, p.y - 24, 9, (ctx, sx, sy, q) => { if (q < 3) TH.star(ctx, sx, sy, 16, 44, 9, 0.2, '#ffffff'); for (let i = 0; i < 2; i++) TH.oval(ctx, sx + d * i * 6, sy, (6 + q * 1.6) * (1 - i * 0.3), 22 + q * 7 - i * 8, i ? FIRE[3] : '#ffffff', 3 - i, { sk: q > 4 ? 6 : 0 }); }); }
    }));
    show(z, x0, p.y, T + 3, (ctx, sx, sy, t) => { const X = sx, k = t / T; for (let i = 0; i < 4; i++) TH.oval(ctx, X + d * (13 - i * 11 * k), sy - 23, 3 + i * 2, 10 + i * 8 * k, i % 2 ? '#ffd8c0' : '#ffffff', 2 - (i >> 1), { sk: i > 1 ? 6 : 0 }); TH.rush(ctx, X, sy - 3, d, t * 3, 10, FIRE[3], { h: 40, len: 34 }); }, { on: p, while: () => p.state === 'cast' });   // the cone of white air on his chest
    if (big) { const X = clampX(z, e ? e.x + d * 130 : p.x + d * 260), Y = y, W = 15; show(z, X, Y, W + 26, (ctx, sx, sy, t) => { const q = t - W + 8; if (q < 0) return; const x = q < 8 ? sx + d * (8 - q) * 8 : sx; twin(ctx, q < 8 ? 'run' : 'sweep', q < 8 ? (q * 3) % 8 : 1, x, sy, -d, q > 22 ? 1 - (q - 22) / 10 : 1); }, { hurts: true, tick(v) { if (v.t === W && !p.dead) { sfx('explode'); fx.shake(6, 10); skid(z, X - d * 8, Y, -d); crossRing(p, z, X - d * 12, Y, -d, max(1, R(dmg * 0.36)), true); } } }); }
  }

  // ================= Ring of Fire =================
  function column(ctx, x, y, q, w, h) {   // the ring, closed: a turning column of fire, q frames old
    const go = q > 15 ? inn((q - 15) / 12) : 0, H = h * out((q + 1) / 5); if (go >= 1) return; const W = w * (q < 3 ? 1.3 : 1) * (1 - go);
    for (let s = -2; s <= 2; s++) fire(ctx, x + s * W * 0.2 + sin(q * 0.8 + s) * 3, y - H + 9 + abs(s) * 5, 27 - abs(s) * 4, q * 2 + s * 5); for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) fire(ctx, x + s * (W * 0.5 + 2 - i), y - 6 - i * H * 0.24, 20 - i * 3, q * 2 + i * 7 + s);
    [[1.1, FIRE[0]], [1, FIRE[1]], [0.84, FIRE[2]], [0.62, FIRE[3]], [0.38, FIRE[4]], [0.18, '#ffffff']].forEach(([k, c]) => { ctx.fillStyle = q < 2 && k < 1 ? '#ffffff' : c; for (let i = 0; i < H; i += 2) { const s = sin(i * 0.1 - q * 1.2) * 5 * (1.2 - k), b = W / 2 * k * (1.1 - 0.42 * i / h + 0.16 * sin(i * 0.17 + q * 1.1)); ctx.fillRect(R(x + s - b), R(y - i - 2), max(1, R(b * 2)), 2); } });
    for (let s = 0; s < 3; s++) for (let i = 0; i < H; i += 2) { const a = i * 0.085 - q * 0.9 + s * PI * 2 / 3; if (cos(a) < 0) continue; const X = x + sin(a) * W * 0.47 * (1.1 - 0.42 * i / h); rect(ctx, s ? FIRE[5] : FIRE[1], X - 2, y - i - 2, 2 + 3 * cos(a), 3); }   // his own path, wound round it
  }
  function ring(p, z, dmg) {
    const d = p.face, e = TH.near(p, z, 240), big = aw(p), o = { x: SW.clamp(e ? e.x : p.x + d * 78, 40, z.pw - 40) }, gy = N.floorY(z, o.x, p.y - 6), T = 34, hs = [0, 1, 2, 3].map(() => new Set()), a0 = d > 0 ? PI : 0, turn = t => t * 0.34 + t * t * 0.006, rad = t => lerp(72, 24, ease(t / T)); sfx('dash'); sfx('charge');
    z.shots.push(new N.Drive(p, T + 15, t => {
      p.vx = 0; if (t <= T) { p.vy = 0; p.iframes = 3; p.thHide = 2; if (e && !e.dead && t < T - 3) { o.x = SW.clamp(o.x + SW.clamp(e.x - o.x, -2.8, 2.8), 40, z.pw - 40); N.drag(z, e, o.x, 1.5); } const a = a0 + d * turn(t); p.x = clampX(z, o.x + cos(a) * rad(t)); p.y = gy; if (t % 5 === 0) sfx('dash'); }
      for (let i = 0; i < 3; i++) if (t === 11 + i * 8) hush(z) || N.hit(o.x - 26, gy - 60, 52, 60, max(1, R(dmg * 0.11)), { kx: 0, ky: -0.5, stun: 22, hitSet: hs[i], srcX: p.x, status: { burn: 1 } });
      if (t === T) { sfx('explode'); sfx('heavy'); fx.shake(12, 20); G.hitstop = max(G.hitstop, 7); N.hit(o.x - 38, gy - 128, 76, 130, max(1, R(dmg * 0.67)), { kx: d * 1.4, ky: -7.4, stun: 46, heavy: true, launch: true, hitSet: hs[3], srcX: o.x, status: { burn: 1 } }); burst(z, o.x, gy - 26, { r: 38, n: 18, cols: BC, chip: 'line', life: 26, up: 20 }); }
      if (t > T) { p.x = clampX(z, o.x - d * (46 + min(16, (t - T) * 3))); p.face = d; p.pose = t < T + 10 ? ['sweep', 1] : ['idle', 0]; if (t === T + 1) skid(z, p.x, p.y, -d); }
    }));
    // one half of it: side 1 in front of everybody, -1 behind them
    const half = (ctx, sx, sy, t, side) => {
      const r = rad(min(t, T)), q = t - T; if (q > 0) { if (side < 0) { const k = 1 - max(0, q - 24) / 22; ctx.globalAlpha = c1(k); art.ell ? 0 : 0; for (let i = 0; i < 9; i++) rect(ctx, i % 2 ? '#2a0a06' : '#160604', sx - 34 + i * 2, sy - 4 + i, 68 - i * 4, 1); TH.oval(ctx, sx, sy, 36, 8, q < 14 ? FIRE[3] : q < 26 ? FIRE[2] : FIRE[1], 2, { sk: q > 18 ? 5 : 0 }); ctx.globalAlpha = 1; } else column(ctx, sx, sy + 2, q, big ? 84 : 62, big ? 150 : 124); return; }
      const run = turn(t), n = 24; for (let j = 0; j < n; j++) { const th = j / n * PI * 2; if ((sin(th) >= 0 ? 1 : -1) !== side) continue; const rel = (((th - a0) * d) % (PI * 2) + PI * 2) % (PI * 2), m = floor((run - rel) / (PI * 2)) + 1; if (m < 1) continue; fire(ctx, sx + cos(th) * r, sy + sin(th) * r * 0.23 + 1, min(30, 5 + m * 6 + t * 0.25) * (0.75 + 0.4 * h2(j, 2)), t * 1.5 + j * 5); }
      const him = (a, w, hot, i) => { if ((sin(a) >= 0 ? 1 : -1) !== side) return; const X = sx + cos(a) * r, Y = sy + sin(a) * r * 0.23 + 1, f = (-sin(a) * w >= 0 ? 1 : -1); if (hot) twin(ctx, 'run', (t * 2 + i) % 8, X, Y, f, 1 - i * 0.18); else if (i) TH.stamp(ctx, frame('run', (t * 2 + i) % 8, f), X, Y, GHOST, { a: 0.95 - i * 0.14 }); else TH.stamp(ctx, frame('run', (t * 2) % 8, f), X, Y, null); rect(ctx, FIRE[5], X - 5, Y - 1, 10, 2); };
      for (let i = 5; i >= 0; i--) him(a0 + d * (run - i * 0.42), d, false, i); if (big) for (let i = 3; i >= 0; i--) him(a0 + PI - d * (run - i * 0.42), -d, true, i);
      if (side > 0) for (let i = 0; i < 3; i++) { const yy = sy - 8 - i * 13; TH.arc(ctx, sx, yy, r + 3, 0.5 + t * 0.5 + i, 2.2 + t * 0.5 + i, 3, [FIRE[1], FIRE[4]], d, 0.23); }
    };
    const v = show(z, o.x, gy, T + 47, (ctx, sx, sy, t) => half(ctx, sx, sy, t, 1), { hz: { x: o.x, half: 34, at: T }, tick(s) { s.x = o.x; if (s.hz) s.hz.x = o.x; }, while: s => s.t > T || p.state === 'cast' }); v.wkBack = (ctx, sx, sy, t) => half(ctx, sx, sy, t, -1);
    if (big) { const h5 = new Set(); show(z, o.x, gy, T + 34, (ctx, sx, sy, t) => { const q = t - T - 9; if (q < 0) return; const r = 26 + out(q / 15) * 96; for (let i = 0; i < 26; i++) { const th = i / 26 * PI * 2; fire(ctx, sx + cos(th) * r, sy + sin(th) * r * 0.2 + 1, 27 * (1 - q / 22) * (0.7 + 0.5 * h2(i, 3)), t * 2 + i * 3); } }, { hurts: true, while: s => s.t > T || p.state === 'cast', tick(s) { s.x = o.x; if (s.t === T + 9) { sfx('explode'); fx.shake(8, 12); } if (s.t >= T + 9 && s.t < T + 20) N.hit(o.x - 30 - (s.t - T - 9) * 8, gy - 74, 60 + (s.t - T - 9) * 16, 76, max(1, R(dmg * 0.32)), { kx: 0, ky: -6, stun: 40, heavy: true, hitSet: h5, srcX: o.x }); } }); }   // it opens once more, outwards
  }

  // ================= Run-Up =================
  function bootFly(ctx, x, y, d, t, hot, seen, hit) {   // the boot, a comet's tail behind it; hit: it stands in them
    if (hit) { const X = x + d * 24; TH.star(ctx, X, y, 46, 112, 15, 0.2, FIRE[1]); TH.star(ctx, X, y, 40, 94, 15, 0.2, FIRE[3]); TH.star(ctx, X, y, 32, 74, 15, 0.2, '#ffffff'); }
    for (let i = 0; i < 11; i++) { const l = 110 + 130 * h2(i, t), yy = R(y - 50 + i * 9), w = 3 + 6 * h2(i, 3), x0 = x - d * (22 + 30 * h2(i, 5)); for (let s = 0; s < 3; s++) { const a = x0 - d * l * s / 3, h = max(1, R(w * (1 - s * 0.34))); rect(ctx, i % 3 === 1 ? FIRE[1] : FIRE[2], d > 0 ? a - l / 3 : a, yy - (h >> 1), l / 3 + 1, h); if (h > 3) rect(ctx, i % 2 ? FIRE[4] : FIRE[3], d > 0 ? a - l / 3 : a, yy - (h >> 1) + 1, l / 3 + 1, h - 2); } }
    for (let i = 0; i < 7; i++) fire(ctx, x - d * (34 + i * 20), y + 44 - i * 7 + (i % 2) * 10, 36 - i * 4, t * 2 + i * 7); for (let i = 0; i < 5; i++) fire(ctx, x + d * (4 - i * 3), y - 44 + i * 22, 27, t * 2 + i * 5); blit(ctx, bootP(seen ? '#ffffff' : hot ? FIRE[4] : ''), x, y, d); if (!seen && !hit) for (let i = 0; i < 3; i++) TH.arc(ctx, x - d * (24 - i * 8), y - 8, 66 + i * 4, -0.95, 0.95, 5 - i, i ? [FIRE[3]] : [FIRE[2], '#ffffff'], d, 1.05);
  }
  function runUp(p, z, dmg) {
    const d = p.face, e = N.ahead(p, z, 600) || N.nearest(z, p.x, p.y - 20, 600), T = 7, x0 = p.x, y0 = p.y, gy = N.floorY(z, p.x, p.y - 6), cam = () => G.cam.x, big = aw(p); let tx = e ? e.x : p.x + d * 120;
    // off the side he looks to; if there is no room to come back from behind him, off the other
    let go = d; if ((go > 0 ? tx - cam() : cam() + 480 - tx) < 96) go = -d; const far = go > 0 ? cam() + 500 : cam() - 20, entry = go > 0 ? cam() - 40 : cam() + 520, off = max(3, Math.ceil(abs(far - x0) / 44)), AW = 11, run = abs(far - x0) + abs(tx - entry), f = max(0.8, min(1.3, 0.93 + (run - 520) / 1000)), IN = T + off + AW; let ty = gy - 42, X = entry, done = false, stop = 0; const hs = new Set(); sfx('charge');
    const D = new N.Drive(p, 90, t => {
      p.vx = 0; if (t < T) { if (!p.onGround) p.vy = min(p.vy, 0.4); p.pose = ['sweep', 0]; p.face = go; return; }
      if (t < T + off) { p.y = lerp(y0, gy, c1((t - T) / 3)); p.vy = 0; if (t === T) { sfx('dash'); sfx('explode'); fx.shake(4, 8); streak(z, x0, far, gy); burst(z, x0, gy - 4, { r: 14, n: 10, cols: BC, chip: 'line', flat: 0.4 }); } p.thHide = 2; p.iframes = 3; p.x = clampX(z, tx - go * 30); return; }
      if (t < IN) { if (e && !e.dead) { tx = e.x; ty = SW.clamp(e.y - 28, gy - 108, gy - 42); } p.x = clampX(z, tx - go * 30); p.y = gy; p.vy = 0; p.thHide = 2; p.iframes = 3; p.face = go; if (t === IN - 9) sfx('charge'); if ((t - T) % 3 === 0) fx.shake(2, 4); return; }
      if (!stop) {   // in he comes
        X += go * 38; p.iframes = 3; p.thHide = 2; p.y = gy; p.vy = 0; p.x = clampX(z, X - go * 40); if (t === IN) { sfx('dash'); sfx('zap'); }
        const y = lerp(gy - 42, ty, c1((X - entry) / (tx - entry || 1))); hush(z); if (!done && N.hit(X - 40, y - 50, 82, 94, max(1, R(dmg * f)), { kx: go * 11, ky: -5.4, stun: 48, heavy: true, down: true, hitSet: hs, srcX: X - go * 40 })) { done = true; stop = t; sfx('explode'); sfx('heavy'); fx.shake(16, 24); G.hitstop = max(G.hitstop, 9); burst(z, tx, y, { r: 44, n: 22, cols: BC, chip: 'line', life: 28 }); stampSole(z, tx, y, go); }
        if ((X - tx) * go > 90) stop = t; if (stop) { p.x = clampX(z, X - go * 26); p.y = gy; skid(z, p.x + go * 10, gy, go); } return;
      }
      p.pose = t < stop + 9 ? ['a3', 1] : ['sweep', 1]; p.x = clampX(z, p.x + go * max(0, 5 - (t - stop) * 0.6)); if (t > stop + 15) return false;
    }); z.shots.push(D);
    const v = show(z, x0, gy, 118, (ctx, sx, sy, t, s) => {
      const sc0 = x => sx + x - s.x; if (t < T) { const k = t / T; TH.oval(ctx, sc0(x0), sy, 30 * (1 - k) + 6, 8 * (1 - k) + 2, FIRE[3], 2); fire(ctx, sc0(x0) - go * 10, sy + 1, 8 + k * 14, t); fire(ctx, sc0(x0) + go * 8, sy + 1, 6 + k * 10, t + 4); return; }
      if (t >= T + 2 && t < IN) {   // where he will come in: a white-hot light, low over the floor
        const k = c1((t - T - 2) / (IN - T - 2)), E = go > 0 ? 0 : SW.W, Y = sy - 34, r = 8 + 40 * k * k; for (let i = 0; i < 9; i++) { const l = (40 + 190 * k) * (0.5 + 0.5 * h2(i, t >> 1)), y = Y + (h2(i, 4) - 0.5) * 60 * k; rect(ctx, i % 3 ? FIRE[2] : FIRE[4], go > 0 ? 0 : E - l, y, l, i % 3 ? 1 : 2); }
        TH.star(ctx, E, Y, r * 0.6, r * 1.7, 11, t * 0.23, FIRE[1]); TH.star(ctx, E, Y, r * 0.46, r * 1.3, 11, t * 0.23, FIRE[3]); TH.star(ctx, E, Y, r * 0.34, r * 0.95, 11, -t * 0.2, '#ffffff'); rect(ctx, FIRE[4], go > 0 ? 0 : E - 260 * k, sy, 260 * k, 1);
      } else if (t >= IN && !stop) { const y = sy + lerp(-42, ty - gy, c1((X - entry) / (tx - entry || 1))); bootFly(ctx, sc0(X), y, go, t, false, false); } else if (stop && t < stop + 7 && !done) bootFly(ctx, sc0(X), sy - 42, go, t, false, false); else if (done && t < stop + 5) bootFly(ctx, sc0(X), sy + ty - gy, go, t, false, G.hitstop > 9, true);
    }, { hz: { x: tx, half: 40, at: IN + 6 }, tick(s) { if (s.hz) { s.hz.x = tx; if (stop) s.hz = null; } if (stop && s.t > stop + 10) s.gone = true; }, while: () => p.state === 'cast' && !p.dead }); void v;
    if (big) { let q = 0, X2 = 0, y2 = 0, ok = false; const h2s = new Set(), m = min(0.4, 0.34 / f * f); show(z, x0, gy, 150, (ctx, sx, sy, t, s) => { if (q > 0 && q < 30 && X2) bootFly(ctx, sx + X2 - s.x, sy + y2 - gy, -go, t, true, ok && G.hitstop > 7, ok); }, { hurts: true, tick(s) {   // and the other one of him, from the other side
      if (p.dead) { s.gone = true; return; } if (!stop) { if (p.state !== 'cast') s.gone = true; return; } if (++q === 5) { X2 = go > 0 ? cam() + 520 : cam() - 40; sfx('dash'); } if (q < 5) return; const f2 = z.ents[0]; y2 = f2 ? SW.clamp(f2.y - 28, gy - 108, gy - 42) : gy - 42; X2 -= go * 38;
      hush(z); if (!ok && N.hit(X2 - 40, y2 - 50, 82, 94, max(1, R(dmg * m)), { kx: -go * 8, ky: -5, stun: 44, heavy: true, down: true, hitSet: h2s, srcX: X2 + go * 40 })) { ok = true; q = max(q, 27); sfx('explode'); fx.shake(12, 18); G.hitstop = max(G.hitstop, 7); burst(z, X2 - go * 10, y2, { r: 36, n: 18, cols: BC, chip: 'line', life: 24 }); } if (q >= 30 || X2 < -60 || X2 > z.pw + 60) s.gone = true;
    } }); }
  }
  // the print of the sole, glowing on them for a while
  const stampSole = (z, x, y, d) => { void x; void y; const e = z.ents[0]; if (!e) return; show(z, e.x, e.y, 34, (ctx, sx, sy, t) => { const a = 1 - c1((t - 20) / 14), c = t < 6 ? '#ffffff' : t < 16 ? FIRE[4] : FIRE[2]; ctx.globalAlpha = a; [7, 10, 11, 9, 0, 7, 7].forEach((w, i) => { if (!w) return; rect(ctx, FIRE[0], sx - w / 2 - 1 - d * 2, sy - 44 + i * 6, w + 2, 5); rect(ctx, c, sx - w / 2 - d * 2, sy - 43 + i * 6, w, 3); }); ctx.globalAlpha = 1; }, { on: e }); };
  // the last blow of his combo: a heel, and the same heel again when he has already set it down
  const fin = (p, z, d) => { const X = p.x + (p.face > 0 ? 2 : -50), y = p.y - 46, o = i => ({ kx: p.face * (i ? 6 : 1), ky: i ? -3.4 : -1, stun: 30, heavy: !!i, srcX: p.x }); N.hit(X, y, 48, 46, max(1, R(d * 0.5)), o(0)); const x = p.x, f = p.face; later(z, 8, (g, zz) => { if (p.dead) return; const x1 = f > 0 ? x - 6 : x - 62; if (N.hit(x1, y - 8, 68, 56, max(1, R(d * 0.5)), Object.assign(o(1), { srcX: x }))) { fx.shake(5, 8); sfx('heavy'); const e = zz.ents[0]; if (e) burst(zz, e.x, e.y - 22, { r: 20, n: 10, cols: BC, chip: 'line' }); } }); };

  // ================= what is always with him =================
  const trait = {
    spd: () => 1.25,
    tick(p, g, z) {
      const q = st(p); q.prints = q.prints.filter(o => ++o.t < o.n); q.snaps = q.snaps.filter(o => ++o.t < o.n); if (q.burn > 0) q.burn--;
      const v = abs(p.x - (q.px === undefined ? p.x : q.px)); q.px = p.x; if (p.state === 'ult' || p.thHide > 0) { q.lx = p.x; q.hist.length = 0; return; }
      if (p.onGround && abs(p.x - q.lx) > 11) {
        if (abs(p.x - q.lx) < 40) {
          const n = (q.k = (q.k || 0) + 1); if (red(p)) { const mine = z.shots.filter(s => s.wkPrint && !s.gone), x = q.lx; if (mine.length > 9) mine[0].t = max(mine[0].t, 84); const s = show(z, x, p.y, 96, (ctx, sx, sy, t) => print(ctx, sx, sy, t, 96, true, n), { hz: { x, half: 9, at: 0 }, tick(o) { if (o.t < 8 || o.t > 88 || q.burn > 0) return; if (N.hit(x - 9, p.y - 16, 18, 20, max(3, R(4 * p.specMul())), { kx: (z.ents[0] && z.ents[0].x < x ? -1 : 1) * 1.6, ky: -2, stun: 14, srcX: x, status: { burn: 1 } })) { q.burn = 34; sfx('zap'); burst(z, x, o.y - 8, { r: 12, n: 6, cols: BC, up: 10 }); } } }); s.wkPrint = true; }
          else { q.prints.push({ x: q.lx, y: p.y, t: 0, n: 46, i: n }); if (q.prints.length > 12) q.prints.shift(); }
        } q.lx = p.x;
      }
      if (v > 2.7 && (g.t || V.t || 0) % 3 === 0) { const s = TH.snap(p); if (s) q.snaps.push({ q: s, x: p.x, y: p.y, t: 0, n: aw(p) ? 15 : 11 }); }
      const now = aw(p) && TH.snap(p); if (now) { q.hist.push({ q: now, x: p.x, y: p.y }); if (q.hist.length > 13) q.hist.shift(); } else q.hist.length = 0;
    }
  };
  const draw = {
    before(ctx, p, x, y) {
      const q = st(p), cx = p.x - x, cy = p.y - y, t = V.t || 0; if (p.state === 'ult') return;
      if (aw(p)) for (let i = 0; i < 34; i++) { const X = R(h2(i, 3) * 620 - cx), Y = R((h2(i, 9) * 250 + t * 0.35 * (0.6 + h2(i, 5))) % 236 - cy); if (X < -4 || X > SW.W + 4) continue; rect(ctx, '#5a3a3a', X, Y - 7, 1, 8); rect(ctx, i % 4 ? '#ffd8b8' : '#ffffff', X, Y - 1, 1, 3); }   // the rain hangs in the air
      q.prints.forEach(o => { print(ctx, o.x - cx, o.y - cy, o.t, o.n, false, o.i); if (o.t > 9 && o.t < 25) { const k = (o.t - 9) / 16; TH.puffs(ctx, o.x - cx, o.y - cy - 2, 7, k, DUST.slice(1), { n: 4, rise: 9, seed: o.i, flat: 0.5 }); } });
      q.snaps.forEach(o => TH.stamp(ctx, o.q, o.x - cx, o.y - cy, aw(p) ? TWIN : GHOST, { a: 0.75 * (1 - o.t / o.n) }));
      if (aw(p) && q.hist.length > 12 && abs(q.hist[0].x - p.x) + abs(q.hist[0].y - p.y) > 9 && !(p.thHide > 0)) { const o = q.hist[0]; TH.stamp(ctx, o.q, o.x - cx - o.q.d * 2, o.y - cy, FIRE[2], { a: 0.6 }); TH.stamp(ctx, o.q, o.x - cx, o.y - cy, TWIN); }
    },
    after(ctx, p, x, y) {
      if (p.thHide > 0 || p.state === 'ult') return; const t = p.t || 0, s = p.state, d = p.face; if (s === 'idle' || s === 'run' || s === 'jump' || s === 'fall' || s === 'guard') { const X = x - d * 6, Y = y - 17 + (s === 'run' ? (t >> 2) % 2 : 0); rect(ctx, '#2a1606', X - 2, Y - 1, 5, 7); rect(ctx, '#c87a1c', X - 1, Y, 3, 5); rect(ctx, (t >> 3) % 5 ? '#ffd060' : '#fff0b0', X, Y + 1, 1, 3); rect(ctx, '#7a4a18', X, Y - 2, 1, 1); }
      if (p.onGround && (s === 'run' || s === 'dash' || red(p) || aw(p))) for (let i = 0; i < (red(p) ? 6 : 4); i++) { const k = (t * 0.07 + h2(i, 4)) % 1; rect(ctx, k < 0.4 ? FIRE[4] : FIRE[2], x - d * (2 + k * 20) + (h2(i, 9) - 0.5) * 10, y - 1 - k * (8 + 12 * h2(i, 2)), k < 0.3 ? 2 : 1, k < 0.3 ? 2 : 1); }
      const f = TH.foe(p); if (aw(p) && f && !f.p.dead && f.p.state !== 'ult') TH.ICON.slow(ctx, x + f.p.x - p.x, y + f.p.y - p.y - 58, t);
    }
  };

  // ================= Before You Blink =================
  const LEN = 238, FIN = 178, STOP = 36, WALK = 40, BLOWS = 56, GRP = 7, LACE = 112, AWAY = 134, HAND = 148, SNAP = 158, LAND = FIN - 10;
  function blink(p, z, foes, dmg) { if (p.st >= LAND) foes.forEach(e => N.hurt(e, dmg, { ky: -0.2, kx: 0, stun: 34, unblockable: true, srcX: p.x })); if (p.st >= LAND) G.hitstop = min(G.hitstop, 1); }
  // where he stands, group by group of five blows: [beside them (-1 the side he came from), pose, its two frames]
  const SPOT = [[-1, 'a1', 1], [-1, 'a2', 1], [-1, 'a3', 1], [-1, 'launcher', 1], [1, 'a1', 1], [1, 'a4', 1], [1, 'sweep', 1], [1, 'a2', 1]];
  const hand = up => sc('wickhand' + (up ? 1 : 0), 150, 170, 70, 96, S => {
    S.group(JACK(), { z: 0, sm: 2 }, () => S.cap(-34, 88, 22, -14, 46, 19)); S.group(CUFF(), { z: 2, sm: 1 }, () => S.cap(-30, 32, 6, 8, 48, 6)); S.group(SKIN(), { z: 3, sm: 5 }, () => { S.cap(-8, 38, 13, -2, 12, 19); S.ell(0, 4, 21, 20, 0); });
    const fing = (x0, y0, x1, y1, x2, y2, r, zz) => S.group(SKIN(), { z: zz, sm: 2 }, () => { S.cap(x0, y0, r, x1, y1, r * 0.94); S.cap(x1, y1, r * 0.94, x2, y2, r * 0.82); });
    if (up) { fing(-15, -4, -33, -25, -42, -46, 6.4, 5); fing(-8, -10, -17, -40, -18, -63, 7, 6); } else { fing(-15, -4, -24, -28, -12, -38, 6.4, 5); fing(-8, -10, -14, -38, -4, -50, 7, 6); }   // the last two stand up; when it has snapped, the hand is open
    if (up) { fing(2, -12, 10, -34, 6, -10, 7.4, 9); fing(12, -10, 25, -39, 33, -61, 7.4, 7); fing(16, 14, 40, 3, 60, -12, 8, 11); } else { fing(12, -10, 24, -42, 20, -58, 7.4, 7); fing(4, -12, 10, -42, 27, -44, 7.6, 9); fing(16, 14, 36, -8, 31, -36, 8, 11); }
    S.ln([[-12, 20], [2, 24], [14, 18]], '#a86848', 2, { on: true });
  }, { edge: '#1c0c06' });
  const shoe = () => sc('wickshoe', 120, 90, 50, 78, S => {
    const L = TH.mat('cloth', '#6a7080'); S.group(L, { z: 0, sm: 4 }, () => { S.cap(-12, -66, 20, -12, -30, 20); S.cap(-10, -18, 19, 24, -12, 16); S.ell(38, -10, 17, 12, 0); }); S.group(TH.mat('cloth', '#484c58'), { z: 3, sm: 1 }, () => { S.cap(-32, -66, 4, 8, -66, 4); });
    S.group(TH.mat('metal', '#8a909c'), { z: 4, sm: 1 }, () => S.slab([[-32, -5], [56, -5], [54, 6], [-32, 6]], 2, 4)); for (let i = 0; i < 4; i++) S.ln([[2 + i * 5, -50 + i * 9], [16 + i * 5, -46 + i * 8]], '#d8dce4', 2, { on: true });
  }, { edge: '#0c0e14' });
  const film = AP => {
    const P = SW.Player.prototype, Zp = SW.Zone.prototype;
    // Too Fast: for whoever stands against him, and for whatever he has thrown, every second frame does not happen
    const slowed = f => {
      if (!f || !f.p || G.scene !== 'vs' || V.phase !== 'fight' || !V.f || (f.hero === 'wick' && aw(f.p))) return false; const w = V.f.find(q => q !== f); if (!w || w.hero !== 'wick' || !w.p || !aw(w.p) || w.p.dead || f.p.dead || w.p.state === 'ult' || f.p.state === 'ult' || f.p.state === 'awaken' || f.p.held || w.p.held) return false;
      return !f.shots.some(s => s && s.isHold && !s.gone) && !w.shots.some(s => s && s.isHold && !s.gone);
    };
    const _pu = P.update; P.update = function (g, z) {
      const f = G.scene === 'vs' ? TH.fOf(this) : null; if (f && (V.t & 1) && slowed(f)) { if (this.state === 'hurt') this.st++; if (this.iframes > 0) this.iframes--; if (this.invuln > 0) this.invuln--; const i = f.inp; if (i && i.now && i.now.awaken && !(i.prev && i.prev.awaken)) delete i.now.awaken; return; }
      return _pu.apply(this, arguments);
    };
    const _zu = Zp.update; Zp.update = function () { if (G.scene === 'vs' && V.cur && (V.t & 1) && this === V.zone && slowed(V.cur)) return; return _zu.apply(this, arguments); };
    // the half of a thing that is behind both fighters is drawn before the first of them
    const _pd = P.draw; P.draw = function (ctx, cam) { if (G.scene === 'vs' && V.f && V.f[1] && this === V.f[1].p) V.f.forEach(f => { if (f.hero === 'wick') f.shots.forEach(s => { if (s && s.wkBack && !s.gone) TH.guard(s.wkBack)(ctx, R(s.x - cam.x), R(s.y - cam.y), s.t); }); }); return _pd.apply(this, arguments); };

    const F = { side: 1, x0: 0 };
    // where a place of the fight is on the picture after the camera: X, Y, and how large (q)
    const lensOf = (o, p, T) => { const m = o.zm || { z: 1 }, q = m.z > 1.01 ? m.z : 1, b = m.on === 'target' && T ? [T.x, T.y - 22] : m.on === 'mid' && T ? [(p.x + T.x) / 2, (p.y + T.y) / 2 - 22] : [p.x, p.y - 22], w = 480 / q, h = 270 / q, sx = q > 1 ? SW.clamp(b[0] + (m.dx || 0) * (p.face || 1) - G.cam.x - w / 2, 0, 480 - w) : 0, sy = q > 1 ? SW.clamp(b[1] + (m.dy || 0) - G.cam.y - h / 2, 0, 270 - h) : 0; return { q, X: x => (x - G.cam.x - sx) * q, Y: y => (y - G.cam.y - sy) * q }; };
    // his walk while nothing else moves: [x, facing, pose, frame]
    function spot(s, T) {
      const D = F.side, at = i => T.x + D * SPOT[i][0] * 27; if (s < BLOWS) { const k = c1((s - WALK) / (BLOWS - WALK)); return [lerp(F.x0, at(0), k), D, 'run', floor(s / 3) % 8]; }
      const g = min(7, floor((s - BLOWS) / GRP)), u = (s - BLOWS) % GRP, a = SPOT[g]; if (g === 4 && u < 4) return [lerp(at(3), at(4), (u + 1) / 4), D, 'run', (u * 2) % 8]; return [at(g), -a[0] * D, a[1], u % 2 ? a[2] : max(0, a[2] - 1)];
    }
    const stars = (ctx, C, T, s, n) => { for (let i = 0; i < n; i++) { const side = i < 20 ? -1 : 1, x = C.X(T.x + F.side * side * (3 + h2(i, 3) * 9)), y = C.Y(T.y - 5 - h2(i, 7) * 40), r = (3 + 2.4 * h2(i, 5)) * C.q * (i === n - 1 ? 1.5 : 1); TH.star(ctx, x, y, r * 0.5, r * 1.35, 4, 0.4 + i, FIRE[1]); TH.star(ctx, x, y, r * 0.36, r, 4, 0.4 + i, i % 3 ? FIRE[4] : FIRE[5]); } void s; };
    function tally(ctx, n, s) {   // forty scratches in the wall, five and five
      const hot = s >= SNAP, x0 = 240 - 8 * 13; for (let i = 0; i < n; i++) { const g = floor(i / 5), j = i % 5, X = x0 + g * 26 + 3, Y = 38, c = hot ? (s < SNAP + 3 ? '#ffffff' : FIRE[2]) : '#f4ead8'; if (j < 4) { rect(ctx, '#0a0808', X + j * 5 - 1, Y - 1 + (j % 2), 4, 19); rect(ctx, c, X + j * 5, Y + (j % 2), 2, 17); } else { TH.line(ctx, X - 4, Y + 15, X + 20, Y + 3, 4, '#0a0808'); TH.line(ctx, X - 4, Y + 15, X + 20, Y + 3, 2, hot ? c : FIRE[2]); } }
    }
    function laces(ctx, s) {   // the close-up: two boots, one knot
      const q = s - LACE, k = q < 5 ? out(q / 5) : q > 18 ? 1 - inn((q - 18) / 4) : 1, X = R(lerp(500, 78, k)), Y = 52; if (k <= 0) return; const poly = (o, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X + 26 - o, Y - o); ctx.lineTo(X + 340 + o, Y - o); ctx.lineTo(X + 314 + o, Y + 166 + o); ctx.lineTo(X - o, Y + 166 + o); ctx.closePath(); };
      ctx.save(); poly(7, '#0a0808'); ctx.fill(); poly(4, '#f4ead8'); ctx.fill(); poly(0, '#20242e'); ctx.fill(); ctx.clip(); rect(ctx, '#2c323e', X, Y + 126, 360, 60); rect(ctx, '#59616e', X, Y + 126, 360, 2); for (let i = 0; i < 7; i++) rect(ctx, '#1a1e26', X + i * 56 - 10, Y + 140 + (i % 2) * 12, 40, 2);
      blit(ctx, shoe(), X + 92, Y + 134, 1); blit(ctx, shoe(), X + 226, Y + 138, 1); const u = c1((q - 4) / 9), tug = q > 13 ? 1 : 0, kx = X + 178, ky = Y + 74 - tug * 4, lace = (a, b, c, d) => { const P2 = TH.bez(a, b, c, d, 22); for (let w = 0; w < 2; w++) for (let i = 1; i < P2.length; i++) TH.line(ctx, P2[i - 1][0], P2[i - 1][1], P2[i][0], P2[i][1], w ? 3 : 6, w ? '#fff4dc' : '#0c0a0a'); };
      lace([X + 116, Y + 88], [X + 130, Y + 60 - u * 6], [kx - 34, ky - 30 * (1 - u)], [kx, ky]); lace([X + 250, Y + 92], [X + 238, Y + 60], [kx + 34, ky - 28 * (1 - u)], [kx, ky]); if (u > 0.4) { const r = 30 * c1((u - 0.4) / 0.5) * (tug ? 0.8 : 1); lace([kx, ky], [kx - r * 1.7, ky - r * 1.3], [kx - r * 1.9, ky + r * 0.6], [kx, ky]); lace([kx, ky], [kx + r * 1.7, ky - r * 1.3], [kx + r * 1.9, ky + r * 0.6], [kx, ky]); }
      const pull = tug ? 26 + (q - 14) * 2 : 12 * (1 - u) + 16; [[1, -1], [-1, 1]].forEach(([d, m]) => { const a = armP(-0.1); blit(ctx, a, kx + m * (pull + 12), ky + (tug ? 2 : -6), d, 1, 2.6, 2.6); }); if (u > 0.8) { rect(ctx, '#0c0a0a', kx - 7, ky - 7, 14, 14); rect(ctx, '#fff4dc', kx - 5, ky - 5, 10, 10); rect(ctx, '#c8b898', kx - 5, ky + 2, 10, 3); }
      if (tug && q < 18) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.3; TH.line(ctx, kx + cos(a) * 20, ky + sin(a) * 18, kx + cos(a) * (30 + (q - 13) * 4), ky + sin(a) * (27 + (q - 13) * 4), 2, FIRE[4]); } ctx.restore();
    }
    function snapHand(ctx, s) {   // the fingers
      rect(ctx, '#0a0708', 0, 0, 480, 270); const q = s - SNAP, up = q >= 0, sh = q >= 0 && q < 3 ? 4 - q : 0; for (let i = 0; i < 12; i++) rect(ctx, '#1c1214', 0, 34 + i * 18, 480, 1); if (up) { const r = 30 + out(q / 5) * 150; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2 + 0.1; TH.line(ctx, 262 + cos(a) * r * 0.5, 88 + sin(a) * r * 0.5, 262 + cos(a) * r * (1.1 + h2(i, 3)), 88 + sin(a) * r * (1.1 + h2(i, 3)), i % 3 ? 2 : 4, i % 2 ? FIRE[3] : FIRE[5]); } }
      blit(ctx, hand(up), 236 + sh, 150 - (up ? 4 : 0) + (up ? 0 : sin(s * 1.9)), 1); if (up && q < 5) { const r = 34 - q * 4; TH.star(ctx, 266, 90, r * 0.6, r * 1.5, 9, 0.3, FIRE[2]); TH.star(ctx, 266, 90, r * 0.4, r * 1.1, 9, 0.3, '#ffffff'); }
    }
    return {
      len: LEN, fin: FIN, bu: LAND, own: FIN, cu0: 12, cu1: 34, c: [FIRE[4], FIRE[2], FIRE[1], '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 0, 4], [12, 3, 1, 'hero', 2, 6], [34, 2.8, 1, 'hero', 2, 2], [STOP, 1.15, 1, 'mid', 0, -6], [BLOWS - 4, 1.5, 1, 'mid', 0, -6], [BLOWS, 1.8, 1, 'target', 0, -10], [LACE, 2, 1, 'target', 0, -8], [AWAY, 1.5, 1, 'mid', 0, -8], [SNAP + 6, 1.35, 1, 'mid', 0, -10], [FIN - 1, 1.6, 1, 'target', 0, -12], [FIN, 1.12, 0.7, 'target', 0, -18], [FIN + 26, 1.1, 0.4, 'mid'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 10, to: 34, c1: FIRE[3], c2: FIRE[1], tag: 'THE THORN KING', glyph(ctx, x, y) { rect(ctx, FIRE[2], x - 9, y - 6, 12, 12); rect(ctx, FIRE[2], x + 5, y - 5, 6, 10); for (let i = 0; i < 4; i++) rect(ctx, FIRE[5], x - 8 + i * 3, y - 5, 1, 10); rect(ctx, FIRE[5], x + 7, y - 4, 1, 8); } }),
      every(s, { T, p, cx, gy }) {
        if (s === 1) { F.x0 = p.x; F.side = T ? (T.x >= p.x ? 1 : -1) : p.face; sfx('charge'); } if (s === 8 || s === 20) sfx('zap'); const D = F.side;
        if (s < STOP && s > 4) AP.fx({ x: p.x, y: p.y, life: 2, draw(ctx, q, x, y) { const k = c1((s - 6) / 24); fire(ctx, x - 9, y + 2, 6 + k * 14, s); fire(ctx, x + 10, y + 2, 5 + k * 11, s + 5); rect(ctx, k < 0.4 ? FIRE[2] : k < 0.8 ? FIRE[4] : '#ffffff', x - 10, y - 1, 21, 2); if (s < 30) TH.oval(ctx, x, y, 34 * (1 - k) + 8, 9 * (1 - k) + 3, FIRE[3], 1); } });
        if (s === STOP) { sfx('gate'); sfx('deny'); fx.flash('#ffffff', 5); const X0 = T ? T.x : cx; F.t = STOP;   // the rain stops where it is
          AP.fx({ x: X0, y: gy, life: LEN - STOP, draw(ctx, q, x, y, t, cam) { x = R(X0 - cam.x); const n = p.state === 'ult' ? p.st : LEN, g = n - LAND; for (let i = 0; i < 84; i++) { const X = x + (h2(i, 1) - 0.5) * 620, y0 = y - 4 - h2(i, 2) * 236, Y = g > 0 ? y0 + g * (9 + 4 * h2(i, 8)) : y0; if (Y > y) { const e = Y - y; if (e < 40) { rect(ctx, '#9ab4d0', X - e * 0.2, y - 1 - (e < 20 ? e * 0.2 : 8 - e * 0.2), 1, 1); rect(ctx, '#9ab4d0', X + e * 0.2, y - 1 - (e < 20 ? e * 0.2 : 8 - e * 0.2), 1, 1); } continue; } const l = 5 + R(6 * h2(i, 4)); rect(ctx, '#4a6078', X, Y - l, 1, l); rect(ctx, '#e8f4ff', X, Y - 2, g > 0 ? 1 : 2, 3); } } }); }
        if (s >= STOP && s < AWAY) p.thHide = 2; if (s >= BLOWS && s < LACE && (s - BLOWS) % GRP % 2 === 1) sfx('select'); if (s === LACE + 1) sfx('dash'); if (s === LACE + 14) sfx('block');
        if (T && s >= AWAY - 2 && s < FIN + 20) { p.x = SW.clamp(lerp(T.x - D * 44, T.x - D * 104, c1((s - AWAY) / 16)), 18, G.zone.pw - 18); p.face = -D; } if (s === SNAP) { sfx('perfect'); fx.shake(4, 6); }
        if (s >= LAND && s < FIN && T) { const i = s - LAND; fx.shake(4 + i * 0.6, 4); sfx(i % 2 ? 'hit' : 'heavy'); AP.fx({ x: T.x + (h2(s, 3) - 0.5) * 30, y: T.y - 8 - h2(s, 7) * 34, life: 8, draw(ctx, q, x, y, t) { const r = 16 + h2(s, 4) * 10; if (t < 0.4) { TH.star(ctx, x, y, r * 0.5, r * 1.4, 7, s, FIRE[1]); TH.star(ctx, x, y, r * 0.36, r, 7, s, '#ffffff'); } else TH.star(ctx, x, y, r * 0.2, r * 1.1 * (1.2 - t), 7, s + 0.4, FIRE[3]); } }); }
        if (s === LEN - 3) p.face = D;
      },
      build() {},
      finish({ cx, cy, gy }) {
        AP.stop(11); fx.shake(18, 30); sfx('explode'); sfx('heavy'); sfx('perfect'); fx.flash('#ffffff', 5); AP.bits(cx, cy, 30, { cols: [FIRE[2], FIRE[3], FIRE[4], '#ffffff'], sp: 6, sz: 3, grav: 0.18, life: 38, up: 2 });
        AP.fx({ x: cx, y: cy, life: 34, draw(ctx, q, x, y, t) {   // all forty of them
          const n = q.max - q.life; if (n < 14) { const r = 112 - n * 3; TH.star(ctx, x, y, r * 0.5, r * 1.5, 17, 0.2, FIRE[1]); TH.star(ctx, x, y, r * 0.42, r * 1.2, 17, 0.2, FIRE[2]); TH.star(ctx, x, y, r * 0.3, r * 0.86, 17, 0.35, FIRE[4]); TH.star(ctx, x, y, r * 0.2, r * 0.55, 17, 0.1, '#ffffff'); }
          for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2 + 0.14 * (i % 3), far = i % 2 ? 92 : 58, r = n < 3 ? lerp(far + 60, far, n / 3) : n < 13 ? far + (h2(i, n) - 0.5) * 9 : far + (n - 13) * 9, X = x + cos(a) * r, Y = y + sin(a) * r * 0.86, d = cos(a) > 0 ? -1 : 1, b = Math.atan2(-sin(a), abs(cos(a))); if (n > 22) break; ctx.globalAlpha = n > 13 ? 1 - (n - 13) / 9 : 1; TH.line(ctx, X - d * cos(b) * 36, Y - sin(b) * 36, X - d * cos(b) * 78, Y - sin(b) * 78, 7, n > 13 ? [FIRE[1]] : [FIRE[1], FIRE[3], FIRE[5]], { taper: 1 }); blit(ctx, armP(b, n > 13 ? FIRE[2] : i % 5 === n % 5 ? '#ffffff' : ''), X, Y, d, undefined, 1.7, 1.7); } void t;
        } });
        AP.fx({ x: cx, y: gy, life: LEN - FIN - 4, back: true, draw(ctx, q, x, y) { const n = q.max - q.life; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; print(ctx, x + cos(a) * 58, y + sin(a) * 10 - 1, n + 4, 20 + i * 2.2, false, i); } } }); fx.dust(cx, gy, 18); fx.debris(cx, gy - 10, FIRE[3], 12);
      },
      pose(s) { return s < STOP ? ['charge', (s >> 3) % 2] : s < AWAY ? ['idle', 0] : s < AWAY + 16 ? ['run', (s >> 2) % 8] : s < FIN + 18 ? ['idle', 0] : s < LEN - 20 ? ['idle', (s >> 4) % 2] : ['idle', 0]; },
      look(s, { T, p }) {
        const L = {}, D = F.side; if (s === SNAP || s === SNAP + 1) L.impact = 'neg'; if (s >= STOP && s < LAND) L.grade = ['#808080', s < STOP + 5 ? (s - STOP + 1) / 5 : 1, 'saturation'];
        if (s >= STOP && s < FIN) L.draw = (ctx, o) => {
          if (s < LAND) { ctx.globalAlpha = 0.3; rect(ctx, '#0c1c34', 0, 0, 480, 270); ctx.globalAlpha = 1; } const C = lensOf(o, p, T), n = s < BLOWS ? 0 : min(40, floor((s - BLOWS) / GRP) * 5 + min(5, floor(((s - BLOWS) % GRP) * 5 / (GRP - 1)))), big = C.q * 1.25;
          if (T && s < AWAY) {
            for (let i = 0; i < 12; i++) { const X = lerp(F.x0, T.x - D * 27, i / 11), k = c1((s - WALK) / (BLOWS - WALK)); if (i / 11 > k) break; const q = 0.2 + c1((s - WALK - i * 1.4) / 100) * 0.55; rect(ctx, FIRE[0], C.X(X) - 6 * C.q / 1.4, C.Y(T.y) - 1, 12 * C.q / 1.4, 3); rect(ctx, q < 0.34 ? FIRE[4] : q < 0.54 ? FIRE[3] : FIRE[2], C.X(X) - 5 * C.q / 1.4, C.Y(T.y), 10 * C.q / 1.4, 1); }
            const w = spot(s, T); if (s >= WALK - 4) TH.stamp(ctx, frame(w[2], w[3], w[1]), C.X(w[0]), C.Y(T.y), null, { sx: big, sy: big }); stars(ctx, C, T, s, n); if (s >= LACE - 1) laces(ctx, s);
          } else if (T && s < LAND) { if (s < HAND || s >= SNAP + 6) { TH.stamp(ctx, s < AWAY + 16 ? frame('run', (s >> 2) % 8, -D) : frame('idle', 0, -D), C.X(p.x), C.Y(p.y), null, { sx: big, sy: big }); stars(ctx, C, T, s, 40); } }
          if (s >= HAND && s < SNAP + 6) snapHand(ctx, s); if (s >= BLOWS && (s < LACE || s >= SNAP + 6)) tally(ctx, n, s);
        };
        if (s === FIN || s === FIN + 1) L.impact = 'ink'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'red'; else if (s > FIN + 3 && s < FIN + 15) { L.lines = 36; L.lineCol = s % 2 ? FIRE[4] : '#ffffff'; }
        return L;
      }
    };
  };

  TH.hero('wick', {
    hero: { name: 'Wick', alias: 'The Boy Who Outran Fire', title: 'Runner of the Unpaid', energy: 'Fuse', color: '#ff3a2a', colorHi: '#ffe0a0', element: 'Speed', sig: 'Run-Up', combo: 'swift', route: 'nyra', modeKind: 'speed', pitch: 1.12, trait: 'outrun', blurb: 'You hear him after he has gone.\nNobody runs faster.' },
    style: { name: 'whitesole', def: { c: ['#ff4a24', '#ffa03a', '#fff2c0', '#a81c10'], shape: 'spark', g: 0.02, spd: 2.6, life: 14, drag: 0.9 } },
    moves: {
      u: { id: 'wick_drumroll', name: 'Drumroll', dmg: 17, desc: 'He is in front of you with a dozen fists that you see as one.', cast: drum },
      su: { id: 'wick_through', name: 'Run Through', dmg: 21, desc: 'He is past you. Then, a moment later, it hurts, all at once.', cast: through },
      i: { id: 'wick_boom', name: 'Boom', dmg: 34, desc: 'He runs, and he stops. The bang does not: a wall of air tears on across the ring.', cast: boom },
      si: { id: 'wick_ring', name: 'Ring of Fire', dmg: 52, desc: 'Round and round the enemy, faster and faster, until the ring of fire closes.', cast: ring },
      sig: { id: 'wick_runup', name: 'Run-Up', dmg: 50, desc: 'Off one side of the screen and back in from the other, boot first. The longer the run, the harder.', cast: runUp },
      ult: { id: 'before_you_blink', name: 'Before You Blink', dmg: 4, desc: 'The world stops. He hits you forty times, ties your laces together, turns his back and snaps his fingers. Then all of it lands.', fn: blink }
    },
    mode: ['boots_form', 'Red Boots', 'For 10 s he moves faster and his footprints burn whoever steps in them.'], awaken: ['too_fast', 'Too Fast', 'Awakening: +40% damage and super armour for 15 s. For everybody else time goes at half speed, and everything he does leaves two of him.'], trait, fin, draw, film,
    lines: [['Too slow.', '遅い。', 'Demasiado lento.', '太慢了。'], ['Did you see that? No?', '見えた？ 見えなかった？', '¿Lo viste? ¿No?', '看见了吗？没有？'], ['That one was for her.', '今のは、あの子の分だ。', 'Ese fue por ella.', '这一下，是替她打的。']],
    rig: { head: 'wick', sc: 0.98, limb: 3, bulk: 6, trailLen: 5, trailW: 3, c: { skin: '#e0a47a', hair: '#b4401c', hairD: '#6e1e10', top: '#7e5228', arm: '#94622e', fore: '#94622e', hand: '#e8b088', pants: '#3e4252', boots: '#3a2a22', belt: '#ffb030', chest: '#d8c8a8', trail: '#6a4420', glow: '#fff2b0', acc: '#4a2c22', eye: '#c83a10' } }, borrow: 'kael',
    look: {
      kinds: '--R-P', chain: 'jab kick flurry heel', matter: 'flame', form: 'twin', swing: 'thrust', pose: 'lookback', weight: '11223', ultForm: 'shatter', bal: [1.59, 1.34],
      motifs: { wick_drumroll: 'burst', wick_through: 'dash', wick_boom: 'throw', wick_ring: 'vortex' },
      emblem: [[3, TH.po('-7,-11 3,-11 4,-3 11,0 13,6 -7,6'), TH.po('-5,-9 1,-9 2,-1.5 9,1.8 10,4 -5,4')], [4, TH.po('-8,8 14,8 14,11 -8,11')], [3, TH.po('-17,-8 -10,-8 -10,-6.6 -17,-6.6')], [3, TH.po('-21,-2 -10,-2 -10,-0.6 -21,-0.6')], [3, TH.po('-16,4 -10,4 -10,5.4 -16,5.4')]],
      own: { 2: ['leather', '#94602e'], 4: ['glow', '#fff2c0'], 3: ['glow', '#ff6a30'] }, debris: [['ember', 'glow', '#ff8a30'], ['needle', 'glow', '#fff0b0'], ['scrap', 'metal', '#98a2b0']],
      stage: { em: 'lantern', sk: 'alleys', dr: 'glint', top: '#120406', hor: '#8a2412', open: 'slant' }, blow: { a: 'rays', b: 'comet', z: 1 }
    },
    tr: {
      'The Boy Who Outran Fire': ['El Chico que Corrió Más que el Fuego', '跑赢火焰的少年'], 'Runner of the Unpaid': ['Corredor de los Impagos', '“无偿者”的跑者'], 'Fuse': ['Mecha', '引信'], 'Speed': ['Velocidad', '速度'],
      'You hear him after he has gone.': ['Lo oyes cuando ya se ha ido.', '他走了之后，你才听见他。'], 'Nobody runs faster.': ['Nadie corre más rápido.', '没有人跑得比他快。'],
      'Drumroll': ['Redoble', '急鼓'], 'He is in front of you with a dozen fists that you see as one.': ['Está delante de ti con una docena de puños que ves como uno solo.', '他已在你面前，十几拳快得像一拳。'],
      'Run Through': ['A Través', '穿身而过'], 'He is past you. Then, a moment later, it hurts, all at once.': ['Ya te ha pasado. Un instante después duele, todo a la vez.', '他已经从你身边掠过。过了片刻，疼痛才一齐袭来。'],
      'Boom': ['Estampido', '音爆'], 'He runs, and he stops. The bang does not: a wall of air tears on across the ring.': ['Corre y se detiene. El estampido no: un muro de aire cruza todo el ring.', '他跑，他停下；巨响却没有停：一面气墙横扫全场。'],
      'Ring of Fire': ['Anillo de Fuego', '火之环'], 'Round and round the enemy, faster and faster, until the ring of fire closes.': ['Vueltas y vueltas al enemigo, cada vez más rápido, hasta que el anillo de fuego se cierra.', '绕着敌人越跑越快，直到火环合拢。'],
      'Run-Up': ['Carrerilla', '助跑'], 'Off one side of the screen and back in from the other, boot first. The longer the run, the harder.': ['Sale por un lado de la pantalla y vuelve por el otro, con la bota por delante. Cuanto más larga la carrera, más duro.', '从屏幕一侧冲出去，再从另一侧靴子在前地冲回来。跑得越远，踢得越重。'],
      'Before You Blink': ['Antes de Parpadear', '眨眼之前'], 'Red Boots': ['Botas Rojas', '红靴'], 'Too Fast': ['Demasiado Rápido', '太快了'],
      'For 10 s he moves faster and his footprints burn whoever steps in them.': ['Durante 10 s se mueve más rápido y sus huellas queman a quien las pisa.', '10秒内移动更快，踩到他脚印的人会被烧伤。'],
      'Awakening: +40% damage and super armour for 15 s. For everybody else time goes at half speed, and everything he does leaves two of him.': ['Despertar: +40% de daño y superarmadura durante 15 s. Para los demás el tiempo va a media velocidad, y todo lo que hace deja a dos como él.', '觉醒：15秒内伤害+40%并获得霸体。其他人的时间只剩一半速度，他做的每件事都会留下两个他。']
    },
    ultTr: ['El mundo se detiene. Te golpea cuarenta veces, te ata los cordones, se da la vuelta y chasquea los dedos. Entonces llega todo de golpe.', '世界停住了。他打你四十下，把你的鞋带系在一起，转过身，打个响指。然后，全部一起落下。']
  });
  art.HEADS.wick = ['.hh.hhhh...', 'hhhhhhhhh..', '.hhhhhhhhh.', 'hhhhhhhhhh.', 'Hhhhhhshhs.', '.Hhhsssess.', '.Hhssssess.', '..Smmssssss', '..Sssssss..', '...Sssss...'];   // hair blown back off his face, soot on the cheek
  // the soles: the lowest line of every boot burns
  const soles = (id, a, b) => { const s = art.sheets[id]; if (!s || !s.cfg) return; const hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, B = [s.cfg.c.boots, s.cfg.c.bootsD].map(hx), A = hx(a), E = hx(b); art.edit(s, im => { const w = im.width, h = im.height, q = im.data, at = (x, y) => (y * w + x) * 4, is = i => q[i + 3] && B.some(c => abs(q[i] - c[0]) < 3 && abs(q[i + 1] - c[1]) < 3 && abs(q[i + 2] - c[2]) < 3), L = []; for (let x = 1; x < w - 1; x++) for (let y = 1; y < h - 1; y++) if (is(at(x, y)) && !is(at(x, y + 1))) L.push([x, y]); L.forEach(([x, y]) => { const i = at(x, y), j = at(x, y + 1); q[i] = A[0]; q[i + 1] = A[1]; q[i + 2] = A[2]; q[j] = E[0]; q[j + 1] = E[1]; q[j + 2] = E[2]; q[j + 3] = 255; }); }); };
  TH.sheet(() => soles('wick', '#fff2b0', '#ff7a24'));
  TH.sheet(() => { art.bake('wick_aw', { head: 'wick', sc: 1, limb: 3, bulk: 6, outline: '#c8301a', trailLen: 7, trailW: 3, c: { skin: '#f0b488', hair: '#ffb43c', hairD: '#ff5a1c', top: '#5a1c14', arm: '#6e261a', fore: '#6e261a', hand: '#ffd8a8', pants: '#2c2430', boots: '#4a2418', belt: '#fff2b0', chest: '#ffd890', trail: '#a8281a', glow: '#ffffff', acc: '#7a2c1a', eye: '#ffffff' } }, 'hero'); soles('wick_aw', '#ffffff', '#ffb03a'); });
})();
