'use strict';
// Shattered Worlds — Ying, the Projectionist of the Lantern Hollow (The Thorn King). She carries a projector of brass: two
// reels like ears, a crank, a thick lens, one folding leg. Whatever she throws comes out of its light, black and white,
// painted by hand on the strip: grainy, flickering, with a scratch now and then, and solid enough to knock a man over.
//   passive the reel: every blow she lands or takes is filmed (the strip that hangs from her neck shows it). When eight
//           pictures are full, the next one she shows is a close-up: larger, and a quarter harder
//   U       Film Lash: a loop of film cracks like a whip, winds round a wrist and pulls
//   S+U     Jump Cut: one frame is missing. She is behind them, and it hurts
//   I       The Train: a steam engine comes out of the light, takes them along and does not stop              (long range)
//   S+I     The General: an old guard steps out in front of her, takes one blow and gives one back            (counter)
//   W+O     The Tiger: leaps out of the light and does not let go                                            (grab)
//   S+O     Double Feature: every picture comes twice
//   O       Premiere: the whole cast is out at once: every skill brings a second picture with it
//           (U the Tiger's paw, S+U the General, I the Dragon, S+I the Tiger, W+O the Train)
//   W+I     The Last Reel: the fight becomes an old silent film, the Dragon swallows them, and the film burns through
// The projector is not in her sprite: it rides on her shoulder behind her head, or stands behind her on its leg and shines over her head (step).
// Every picture is a sculpture in greys that goes through lit(): four versions of it, changed every three ticks.
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, D = SW.data, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst, later, rect, blit, sc, tone } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, sign = Math.sign, hyp = Math.hypot, floor = Math.floor;
  const HERO = 'ying', FULL = 8, BOXH = 31, LIGHT = ['#5f5951', '#efe6cc', '#ffffff'];   // the reel holds eight pictures; how high the box stands on its leg

  // ================= black and white: what comes out of the light =================
  const CREAM = ['#121014', '#35302f', '#665f56', '#9b9280', '#cabfa6', '#efe6cc', '#fffdf0'], GREY = ['#0b0a0d', '#242228', '#454249', '#716d70', '#a19b93', '#d2cab8', '#fbf5e2'], INK = ['#060508', '#141317', '#26242a', '#3f3b42', '#625d63', '#99928d', '#e4dccb'];
  const bw = (kind, ramp, len, amp) => ({ kind, len: len || 4, amp: amp === undefined ? 0.3 : amp, ramp });
  const M = { iron: bw('metal', INK, 5, 0.25), steel: bw('metal', GREY, 4, 0.3), pale: bw('metal', CREAM, 4, 0.25), fur: bw('fur', CREAM, 6, 0.55), dark: bw('fur', INK, 6, 0.4), cloth: bw('cloth', GREY, 5, 0.35), black: bw('cloth', INK, 5, 0.3), white: bw('cloth', CREAM, 5, 0.25), skin: bw('skin', CREAM, 3, 0.2), bone: bw('bone', CREAM, 3, 0.2), scale: bw('scale', GREY, 6, 0.5), lamp: { kind: 'plain', len: 1, amp: 0, ramp: ['#e8dcb4', '#f4ebca', '#fff6dc', '#fffbea', '#ffffff', '#ffffff', '#ffffff'] } };
  const big = (key, k, w, h, ox, oy, fn, o) => sc('ying' + key + k, R(w * k), R(h * k), R(ox * k), R(oy * k), S => { S.scale(k); fn(S, k); }, o || { edge: '#050408' });
  // the picture as the lamp shows it: grain, a little darker or brighter every few ticks, a scratch now and then, a row that slips; round it a thin rim of light
  const REELS = new WeakMap(), ORDER = [0, 1, 0, 2, 0, 3, 1, 0, 0, 2, 1, 0, 0, 3];
  function lit(c, t, still) {
    let v = REELS.get(c); if (!v) REELS.set(c, v = []); const k = still ? 0 : ORDER[floor((t || 0) / 3) % ORDER.length]; if (v[k]) return v[k];
    const w = c.width, h = c.height, o = document.createElement('canvas'), x = o.getContext('2d'); o.width = w + 2; o.height = h + 2; o.ox = c.ox + 1; o.oy = c.oy + 1; const a = c.getContext('2d').getImageData(0, 0, w, h).data, im = x.createImageData(w + 2, h + 2), b = im.data, W = w + 2;
    const slip = j => k === 3 && h2(j >> 1, 7) < 0.16 ? (h2(j >> 1, 9) < 0.5 ? -2 : 2) : 0, m = [1, 0.84, 1.13, 1][k], sx = R(w * (0.2 + 0.6 * h2(w, 5)));
    for (let j = 0; j < h; j++) { const s = slip(j); for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (a[p + 3] < 128) continue; const I = i + 1 + s; if (I < 0 || I >= W) continue; const q = ((j + 1) * W + I) * 4, g = h2(i * 3 + k * 71, j * 5 + k * 13), e = g < 0.07 ? 26 : g > 0.93 ? -26 : 0, L = k === 2 && i === sx && h2(j >> 2, 3) < 0.8 ? 255 : 0; for (let n = 0; n < 3; n++) b[q + n] = max(0, min(255, L || a[p + n] * m + e)); b[q + 3] = 255; } }
    const at = (i, j) => i >= 0 && j >= 0 && i < W && j < h + 2 && b[(j * W + i) * 4 + 3] === 255; const rim = [[214, 200, 164], [150, 140, 116], [255, 250, 232], [214, 200, 164]][k], L = [];
    for (let j = 0; j < h + 2; j++) for (let i = 0; i < W; i++) if (!at(i, j) && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) L.push((j * W + i) * 4); for (const q of L) { b[q] = rim[0]; b[q + 1] = rim[1]; b[q + 2] = rim[2]; b[q + 3] = 254; }
    x.putImageData(im, 0, 0); return v[k] = o;
  }
  const shown = (ctx, c, x, y, d, t, a, sx, sy) => blit(ctx, lit(c, t), x, y, d, a, sx, sy);

  // ================= THE PROJECTOR: a brass box, two reels like ears, a crank, a thick lens, one folding leg =================
  const BRASS = { kind: 'metal', len: 3, amp: 0.25, ramp: ['#1c0f08', '#4a2c12', '#7c521e', '#b07e30', '#d8a94c', '#f4d488', '#fff6cc'] }, DARKB = { kind: 'metal', len: 3, amp: 0.2, ramp: ['#120a08', '#2e1c10', '#4c3118', '#6e4a22', '#94682f', '#c0924a', '#ecc988'] };
  const box = hot => sc('yingbox' + (hot ? 1 : 0), 40, 26, 17, 21, S => {
    S.group(DARKB, { sm: 0, sd: 7 }, () => S.slab([[-7, -17], [-2, -17], [-2, -12], [-7, -12]], 1, 2));   // the chimney of the lamp
    S.group(BRASS, { sm: 0, sd: 3, z: 1 }, () => S.slab([[-10, -13], [8, -13], [8, 0], [-10, 0]], 2, 3));
    S.group(DARKB, { sm: 0, sd: 5, z: 4 }, () => S.slab([[-7, -10], [4, -10], [4, -3], [-7, -3]], 1, 1));
    S.group(BRASS, { sm: 0, sd: 6, z: 3 }, () => { S.slab([[8, -10], [13, -10], [13, -3], [8, -3]], 1.5, 2); S.slab([[13, -12], [17, -12], [17, -1], [13, -1]], 1.5, 3); });
    for (const [x, y] of [[-9, -12], [6, -12], [-9, -2], [6, -2]]) S.px(x, y, '#fff6cc'); S.ln([[17, -11], [17, -2]], hot ? '#ffffff' : '#ffe9a8', 1); S.ln([[18, -9], [18, -4]], hot ? '#ffffff' : '#d8a94c', 1);
  }, { edge: '#0c0604' });
  const reelPic = (r, a) => TH.turn('yingreel' + r, 12, r * 2 + 5, r * 2 + 5, a, c => {
    art.disc(c, '#a8762c', 0, 0, r); art.disc(c, '#e6bc62', -0.6, -0.6, r - 1); art.disc(c, '#c8963e', 0, 0, r - 2); for (let i = 0; i < 3; i++) { const q = i / 3 * PI * 2; art.disc(c, '#1c100a', cos(q) * r * 0.54, sin(q) * r * 0.54, r * 0.3); } c.fillStyle = '#fff2c0'; c.fillRect(-1, -1, 2, 2);
  }, { outline: '#0c0604' });
  // at (x, y) the middle of its bottom; o { turn how far the reels have run, crank its angle, leg 0-1 how far the leg is out, hot lamp up, tilt }
  function projector(ctx, x, y, d, o) {
    const a = ctx.globalAlpha; ctx.save(); ctx.translate(R(x), R(y)); if (o.tilt) ctx.rotate(o.tilt); if (d < 0) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = a;
    if (o.leg > 0.02) { const l = R((o.len || 24) * o.leg); rect(ctx, '#0c0604', -3, 0, 5, l + 1); rect(ctx, '#b07e30', -2, 0, 3, l); rect(ctx, '#f4d488', -1, 0, 1, l); rect(ctx, '#0c0604', -7, l - 2, 13, 4); rect(ctx, '#b07e30', -6, l - 1, 11, 2); rect(ctx, '#f4d488', -6, l - 1, 11, 1); } else { rect(ctx, '#0c0604', -9, 0, 18, 3); rect(ctx, '#b07e30', -8, 0, 16, 1); }
    TH.put(ctx, reelPic(7, o.turn || 0), -9, -19, 1); TH.put(ctx, reelPic(7, (o.turn || 0) + 0.5), 6, -20, 1); blit(ctx, box(o.hot), 0, 0, 1);
    const c = o.crank || 0, kx = R(cos(c) * 5), ky = R(sin(c) * 5); TH.line(ctx, -1, -6, -1 + kx, -6 + ky, 2, '#fff6cc'); rect(ctx, '#0c0604', -3 + kx, -8 + ky, 4, 4); rect(ctx, '#e0343c', -2 + kx, -7 + ky, 2, 2); ctx.restore();
  }

  // ================= THE TRAIN =================
  const engine = k => big('engine', k, 214, 124, 176, 114, S => {
    S.group(M.iron, { sm: 0, sd: 2 }, () => S.slab([[-152, -30], [-4, -30], [-4, -21], [-152, -21]], 2, 3));
    S.group(M.iron, { sm: 0, sd: 11, z: 3 }, () => S.slab([[-152, -84], [-116, -84], [-116, -30], [-152, -30]], 2, 4));
    S.group(M.iron, { sm: 1, sd: 5, z: 5, pat: x => (abs(((x + 240) % 24) - 12) < 1.3 ? 0.42 : 0) }, () => S.cap(-102, -53, 20, -34, -53, 20));
    S.group(M.steel, { sm: 1, sd: 6, z: 8, dark: -0.35 }, () => S.cap(-36, -53, 21.5, -20, -53, 21.5)); S.group(M.steel, { sm: 0, sd: 7, z: 16 }, () => S.ell(-9, -53, 9, 21.5, 0)); S.group(M.iron, { sm: 0, sd: 8, z: 20 }, () => S.ell(-6, -53, 7, 15.5, 0)); S.group(M.pale, { sm: 0, z: 24 }, () => S.ell(-1, -53, 2.6, 4, 0)); S.ln([[-9, -66], [-3, -53], [-9, -40]], '#99928d', 1, { on: 1 });
    S.group(M.iron, { sm: 0, sd: 9, z: 6 }, () => S.slab([[-46, -73], [-32, -73], [-30, -92], [-24, -106], [-54, -106], [-48, -92]], 5, 5)); S.group(M.steel, { sm: 0, sd: 10, z: 9 }, () => S.slab([[-56, -111], [-22, -111], [-24, -105], [-54, -105]], 2, 3));
    S.group(M.pale, { sm: 1, sd: 12, z: 7 }, () => { S.ell(-74, -76, 10, 11, 0); S.cap(-83, -71, 3, -65, -71, 3); }); S.group(M.steel, { sm: 1, sd: 13, z: 7 }, () => { S.ell(-101, -75, 7, 8, 0); S.cap(-107, -71, 2.4, -95, -71, 2.4); });
    S.group(M.iron, { sm: 0, sd: 14, z: 8 }, () => S.slab([[-159, -91], [-108, -91], [-111, -84], [-156, -84]], 2, 4)); S.poly([[-146, -77], [-122, -77], [-122, -56], [-146, -56]], '#fff6dc', { on: 1 }); S.poly([[-141, -72], [-134, -72], [-132, -56], [-143, -56]], '#26242a', { on: 1 }); S.ln([[-146, -77], [-122, -77], [-122, -56], [-146, -56], [-146, -77]], '#060508', 1); S.ln([[-129, -77], [-129, -56]], '#060508', 1);
    S.group(M.steel, { sm: 0, sd: 15, z: 11 }, () => S.slab([[-152, -34], [-6, -34], [-6, -30], [-152, -30]], 1, 3));
    S.group(M.iron, { sm: 0, sd: 16, z: 15 }, () => S.slab([[-26, -88], [-9, -88], [-9, -74], [-26, -74]], 2, 4)); S.group(M.lamp, { sm: 0, z: 22 }, () => S.ell(-7, -81, 4.4, 7, 0));
    S.group(M.steel, { sm: 0, sd: 17, z: 14 }, () => S.cap(-46, -20, 8, -30, -20, 8)); S.group(M.iron, { sm: 0, sd: 18, z: 17 }, () => S.slab([[-15, -35], [1, -35], [1, -20], [-15, -20]], 2, 4)); S.group(M.pale, { sm: 0, z: 21 }, () => S.ell(2, -28, 3, 4, 0));
    S.group(M.steel, { sm: 0, sd: 19, z: 16, pat: (x, y) => (((x - y * 0.95 + 300) % 7) < 2.6 ? -0.95 : 0.1) }, () => S.slab([[-17, -20], [3, -20], [28, 0], [-17, 0]], 2, 4)); S.ln([[3, -20], [28, 0]], '#fbf5e2', 1, { on: 1 }); S.ln([[-17, -1], [28, -1]], '#d2cab8', 1, { on: 1 });
  });
  const HUB = { kind: 'plain', len: 1, amp: 0, ramp: ['#08070a', '#0b0a0d', '#100f13', '#15131a', '#1a1820', '#1f1c25', '#24212b'] };
  const wheel = (r, a) => { const i = ((R(a / (PI * 2) * 24) % 24) + 24) % 24, n = r > 12 ? 8 : 6; return big('wheel' + r + 'a' + i, 1, r * 2 + 8, r * 2 + 8, r + 4, r + 4, S => { S.rotate(i / 24 * PI * 2); S.group(M.pale, { sm: 0, sd: 3 }, () => S.slab(TH.di(r), 2, 3)); S.group(HUB, { sm: 0, z: 1, cast: false }, () => S.slab(TH.di(r - 2.6), 1, 3)); S.group(M.pale, { sm: 0, sd: 4, z: 6, cast: false }, () => { for (let j = 0; j < n; j++) { const q = j / n * PI * 2; S.cap(0, 0, 1.2, cos(q) * (r - 2), sin(q) * (r - 2), 1); } S.ell(0, 0, r * 0.22, r * 0.22, 0); }); if (r > 12) S.group(M.steel, { sm: 0, sd: 5, z: 7 }, () => S.slab(TH.di(r * 0.2, -r * 0.66, 0, r * 0.5), 1.5, 3)); }); };
  const tender = k => big('tender', k, 92, 76, 84, 66, S => { S.group(M.iron, { sm: 0, sd: 2 }, () => S.slab([[-80, -30], [0, -30], [0, -20], [-80, -20]], 2, 3)); S.group(M.black, { sm: 0, sd: 3, z: 1, tuft: 0 }, () => { for (let i = 0; i < 9; i++) S.ell(-72 + i * 8, -58 - 4 * sin(i / 8 * PI) - (i % 2) * 2, 6, 5, i); }); S.group(M.iron, { sm: 0, sd: 5, z: 4, pat: (x, y) => (abs(((x + 200) % 20) - 10) < 1 || abs(y + 42) < 1 ? 0.35 : 0) }, () => S.slab([[-80, -56], [-2, -56], [-2, -28], [-80, -28]], 3, 4)); S.group(M.steel, { sm: 0, sd: 6, z: 8 }, () => S.slab([[-82, -59], [0, -59], [0, -55], [-82, -55]], 1, 2)); });
  const wagon = k => big('wagon', k, 136, 92, 128, 82, S => { S.group(M.iron, { sm: 0, sd: 2 }, () => S.slab([[-124, -28], [0, -28], [0, -19], [-124, -19]], 2, 3)); S.group(M.cloth, { sm: 0, sd: 4, z: 2, dark: -0.3 }, () => S.slab([[-124, -72], [-2, -72], [-2, -26], [-124, -26]], 2, 4)); S.group(M.iron, { sm: 0, sd: 6, z: 5 }, () => S.slab([[-128, -74], [-122, -80], [-4, -80], [2, -74]], 2, 4)); for (let i = 0; i < 6; i++) { const x = -116 + i * 19; S.poly([[x, -65], [x + 12, -65], [x + 12, -47], [x, -47]], '#fff6dc', { on: 1 }); S.poly([[x + 3, -47], [x + 4, -57], [x + 8, -57], [x + 9, -47]], '#26242a', { on: 1 }); S.ln([[x, -65], [x + 12, -65], [x + 12, -47], [x, -47], [x, -65]], '#060508', 1); } S.ln([[-124, -40], [-2, -40]], '#a19b93', 1, { on: 1 }); });
  // the whole of it, its front at (x, y) on the floor, run px gone (the wheels know it), n 0 only the engine 1 with tender 2 and a carriage
  function train(ctx, x, y, d, run, t, k, n) {
    const at = (dx, r, a) => shown(ctx, wheel(R(r * k), a), x - d * dx * k, y - r * k, d, t); const a = d * 0 + run / (17 * k);
    if (n > 1) { for (const q of [268, 288, 350, 370]) at(q, 9, run / (9 * k)); shown(ctx, wagon(k), x - d * 252 * k, y, d, t); } if (n > 0) { for (const q of [176, 200, 224]) at(q, 9, run / (9 * k)); shown(ctx, tender(k), x - d * 162 * k, y, d, t + 2); }
    shown(ctx, engine(k), x, y, d, t); for (const q of [30, 10]) at(q, 9, run / (9 * k)); for (const q of [136, 100, 64]) at(q, 17, a);
    const px = R(cos(a) * 9 * k), py = R(sin(a) * 9 * k), X = q => x - d * q * k + d * px, Y = y - 17 * k + py; for (const [w, c] of [[5, '#060508'], [3, '#d2cab8'], [1, '#fffdf0']]) TH.line(ctx, X(136), Y, X(64), Y, w, c); for (const [w, c] of [[4, '#060508'], [2, '#fbf5e2']]) TH.line(ctx, X(100), Y, x - d * 34 * k, y - 20 * k, w, c);
  }

  // ================= film, the gate and the cone of light =================
  const TONES = ['#8a8172', '#c4b99e', '#6b645a', '#a89d86', '#d8ceb2', '#7a7266'];
  // a strip of film along the points P, w wide: black edges with their holes, little grey pictures between them; run px have gone through
  function strip(ctx, P, w, run, o) {
    o = o || {}; const n = max(2, R(w / 4)), from = o.from || 0, to = o.to === undefined ? 1e9 : o.to; let L = 0;
    for (let q = 0; q < 3; q++) { L = 0; for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nx = -uy, ny = ux;
      for (let d = (2 - L % 2) % 2; d < l; d += 2) {
        const s = L + d; if (s < from || s > to) continue; const x = a[0] + ux * d, y = a[1] + uy * d, k = floor((s + run) / 2), c = floor(k / 6), h = w / 2;
        if (!q) { TH.line(ctx, x - nx * (h + 1), y - ny * (h + 1), x + nx * (h + 1), y + ny * (h + 1), 3, o.edge || '#9a6a44'); continue; } if (q < 2) { TH.line(ctx, x - nx * h, y - ny * h, x + nx * h, y + ny * h, 3, '#2a1410'); continue; }
        ctx.fillStyle = k % 6 === 0 ? '#2a1410' : o.hot ? '#fff6dc' : TONES[((c % 6) + 6) % 6]; for (let j = -n; j <= n; j++) { const e = j / n * (h - 3); ctx.fillRect(R(x + nx * e) - 1, R(y + ny * e) - 1, 2, 2); }
        if (k % 6 === 3 && w > 7) rect(ctx, '#2a2024', x - 1, y - 1, 2, 3);
        if (k % 3 === 1) for (const e of [-1, 1]) rect(ctx, '#fff6dc', x + nx * e * (h - 1) - 1, y + ny * e * (h - 1) - 1, 2, 2);
      }
      L += l; } }
    return L;
  }
  // the gate: a strip of film as high as a house stands in the light and runs; what is on it steps out of it. k 0-1 how far it is open
  function gate(ctx, x, y, h, t, k, w) {
    const H = R(h * k), top = R(y - h / 2 - H / 2), W = w || 26, a = W / 2, fl = [1, 0.86, 1, 0.94][(t >> 1) & 3]; if (H < 3) return; rect(ctx, '#0a0608', x - a - 1, top - 1, W + 2, H + 2); rect(ctx, '#2a1c1c', x - a, top, 5, H); rect(ctx, '#2a1c1c', x + a - 5, top, 5, H);
    rect(ctx, fl < 0.9 ? '#d8ceb2' : '#efe6cc', x - a + 5, top, W - 10, H); rect(ctx, fl < 0.9 ? '#efe6cc' : '#fffdf0', x - a + 8, top, W - 16, H);
    const r = (t * 3) % 8; for (let i = -1; i * 8 + r < H; i++) { const Y = top + i * 8 + r; if (Y < top || Y + 4 > top + H) continue; rect(ctx, '#fff6dc', x - a + 1, Y, 3, 4); rect(ctx, '#fff6dc', x + a - 4, Y, 3, 4); } for (let i = -1, q = (t * 3) % 40; i * 40 + q < H; i++) { const Y = top + i * 40 + q; if (Y >= top && Y + 3 <= top + H) rect(ctx, '#2a1c1c', x - a + 5, Y, W - 10, 3); }
  }
  // the cone from the lens at (x, y) to the light standing at X, H px to both sides of Y
  function cone(ctx, x, y, X, Y, H, t, a) {
    const L = X - x, d = L < 0 ? -1 : 1, n = floor(abs(L) / 2), a0 = ctx.globalAlpha, fl = [1, 0.8, 1, 0.9, 0.7][(t >> 1) % 5] * (a === undefined ? 1 : a); for (const [k, o, c] of [[1, 0.2, '#f4e2b0'], [0.62, 0.2, '#fff6dc'], [0.24, 0.3, '#ffffff']]) { ctx.globalAlpha = a0 * o * fl; ctx.fillStyle = c; for (let i = 0; i < n; i++) { const u = i / n, h = max(1, R(lerp(3, H, u) * k)); ctx.fillRect(R(x + d * i * 2) - (d < 0 ? 2 : 0), R(lerp(y, Y, u)) - h, 2, h * 2); } }
    ctx.globalAlpha = a0; for (let i = 0; i < 12; i++) { const u = (h2(i, 3) + t * 0.006 * (1 + h2(i, 7))) % 1, v = (h2(i, 11) - 0.5) * 1.7 * u * H + sin(t * 0.1 + i) * 2; rect(ctx, i & 1 ? '#fff6dc' : '#ffffff', x + L * u, lerp(y, Y, u) + v, 1, 1); }
  }
  // ================= THE GENERAL: an old guard of the gate, who only ever takes one blow =================
  const plates = (n, h) => (x, y) => { const j = floor((y + 300) / h), u = ((x + 300 + (j & 1) * n / 2) % n) / n, v = ((y + 300) % h) / h; return v < 0.2 ? -0.5 : u < 0.2 ? -0.28 : v > 0.7 && u > 0.4 && u < 0.8 ? 0.34 : 0; };
  // how 0 he stands with his halberd planted, 1 he strikes, 2 the blow has landed on him
  const general = (k, how) => big('general' + how, k, 120, 112, 58, 104, S => {
    const L = how === 1 ? 0.3 : how === 2 ? -0.2 : 0, hip = how === 1 ? [4, -34] : [-2, -38], sp = (x, y) => [hip[0] + x * cos(L) - y * sin(L), hip[1] + x * sin(L) + y * cos(L)], C = (a, r, b, r2) => S.cap(a[0], a[1], r, b[0], b[1], r2), foot = how === 1 ? [[-26, -4], [26, -4]] : how === 2 ? [[-20, -4], [13, -4]] : [[-12, -4], [11, -4]];
    const knee = f => [(hip[0] + f[0]) / 2 + 4, (hip[1] + f[1]) / 2 - 1];
    // cloak, far leg, near leg
    S.group(M.black, { sm: 1, sd: 21, dark: -0.1, pat: x => (sin(x * 0.55) > 0.45 ? 0.35 : sin(x * 0.55) < -0.6 ? -0.4 : 0) }, () => S.slab([sp(-6, -34), sp(6, -34), sp(2, -8), [hip[0] - 14, -8], [hip[0] - 32 - (how === 1 ? 14 : how === 2 ? -6 : 0), -7 - (how === 1 ? 12 : 0)], sp(-20, -10)], 4, 3));
    for (const i of [0, 1]) { const f = foot[i], n = knee(f); S.group(M.black, { sm: 1, sd: 22 + i, z: 1 + i * 5 }, () => { C(hip, 8, n, 7); C(n, 6.4, f, 5); }); S.group(M.steel, { sm: 0, sd: 24 + i, z: 3 + i * 5 }, () => { C([n[0] + 1, n[1] + 4], 6, [f[0] + 0.5, f[1] - 5], 5.2); S.ell(n[0] + 2, n[1], 5.4, 5.4, 0); }); S.group(M.black, { sm: 1, sd: 26 + i, z: 4 + i * 5 }, () => { S.cap(f[0] - 4, f[1] + 0.6, 3.6, f[0] + 8, f[1] + 1.2, 2.8); }); }
    // the skirt of plates, the coat of plates, the belt, the mirror on his chest
    S.group(M.steel, { sm: 0, sd: 28, z: 10, pat: plates(4, 5) }, () => S.slab([sp(-13, -3), sp(12, -3), [hip[0] + 18, -13], [hip[0] + 3, -9], [hip[0] - 3, -9], [hip[0] - 19, -13]], 3, 4));
    S.group(M.steel, { sm: 1, sd: 29, z: 12, pat: plates(4, 4) }, () => { const a = sp(0, -10), b = sp(0, -24); S.cap(a[0], a[1], 12.5, b[0], b[1], 14); });
    S.group(M.cloth, { sm: 0, sd: 30, z: 17 }, () => { const a = sp(-12, -4), b = sp(12, -4); S.cap(a[0], a[1], 3, b[0], b[1], 3); }); S.group(M.pale, { sm: 0, sd: 31, z: 19 }, () => { const a = sp(6, -20), b = sp(5, -4); S.ell(a[0], a[1], 7, 7.5, 0); S.ell(b[0], b[1], 4, 4, 0); });
    // far arm, head, beard, helmet with its spike and its horse hair
    const far = how === 1 ? [sp(6, -28), sp(20, -30), sp(33, -26)] : how === 2 ? [sp(4, -28), sp(14, -22), sp(21, -30)] : [sp(4, -28), sp(13, -20), sp(20, -27)], near = how === 1 ? [sp(-6, -28), sp(4, -14), sp(17, -17)] : how === 2 ? [sp(-6, -28), sp(-2, -14), sp(15, -14)] : [sp(-7, -28), sp(-13, -14), sp(-6, -5)];
    S.group(M.cloth, { sm: 1, sd: 32, z: 11 }, () => { C(far[0], 5, far[1], 4.6); C(far[1], 4.6, far[2], 4); }); S.group(M.skin, { sm: 0, sd: 33, z: 30 }, () => S.ell(far[2][0] + 1, far[2][1], 4, 3.8, 0));
    const H = sp(4, -44); S.group(M.skin, { sm: 1, sd: 34, z: 20 }, () => { S.ell(H[0], H[1], 8.6, 9.4, 0); S.ell(H[0] + 8, H[1] + 1, 3, 2.6, 0.3); S.ell(H[0] + 3, H[1] + 4, 6, 5, 0); });
    S.group(M.steel, { sm: 1, sd: 35, z: 24 }, () => { S.ell(H[0] - 1, H[1] - 7, 11, 8.4, 0); S.cap(H[0] - 11, H[1] - 1, 3.6, H[0] - 9, H[1] + 8, 4.4); }); S.group(M.pale, { sm: 0, sd: 36, z: 28 }, () => { S.cap(H[0] - 11, H[1] - 3, 1.8, H[0] + 11, H[1] - 4, 1.8); S.slab([[H[0] - 2.5, H[1] - 14], [H[0] + 2.5, H[1] - 14], [H[0] + 0.5, H[1] - 25], [H[0] - 0.5, H[1] - 25]], 1, 2); });
    S.group(M.dark, { sm: 2, sd: 37, z: 22, tuft: 3 }, () => { S.cap(H[0] - 1, H[1] - 24, 3, H[0] - 12, H[1] - 21, 4.4); S.cap(H[0] - 12, H[1] - 21, 4.4, H[0] - 21, H[1] - 8, 3); S.cap(H[0] - 21, H[1] - 8, 3, H[0] - 22, H[1] + 4, 1); });
    S.group(M.fur, { sm: 1.5, sd: 38, z: 26, tuft: 2 }, () => { const b = how === 1 ? [H[0] - 4, H[1] + 26] : [H[0] + 5, H[1] + 29]; S.cap(H[0] + 3, H[1] + 7, 5.4, b[0], b[1] - 9, 4.4); S.cap(b[0], b[1] - 9, 4.4, b[0] - (how === 1 ? 7 : 0), b[1], 1); S.cap(H[0] + 8, H[1] + 4, 1.8, H[0] + 12, H[1] + 10, 0.8); });
    S.ln([[H[0] + 1, H[1] - 2], [H[0] + 7, H[1] - 1]], '#fffdf0', 2, { on: 1 }); S.ln([[H[0] + 2, H[1]], [H[0] + 6, H[1] + 0.6]], '#060508', 1, { on: 1 }); S.px(R(H[0] + 5), R(H[1] + 1), '#060508');
    // shoulders like the heads of beasts, the near arm and its hand
    S.group(M.cloth, { sm: 1, sd: 40, z: 32 }, () => { C(near[0], 6, near[1], 5.4); C(near[1], 5.2, near[2], 4.4); }); S.group(M.steel, { sm: 0, sd: 41, z: 35, pat: plates(5, 4) }, () => { const m = [(near[1][0] + near[2][0]) / 2, (near[1][1] + near[2][1]) / 2]; C(near[1], 5.6, m, 5.4); }); S.group(M.skin, { sm: 0, sd: 42, z: 37 }, () => S.ell(near[2][0], near[2][1], 4.2, 4, 0));
    S.group(M.pale, { sm: 1, sd: 43, z: 38, pat: (x, y) => (((y + 300) % 5) < 1.2 ? -0.7 : 0) }, () => { const a = sp(-8, -29); S.ell(a[0], a[1], 9, 8.4, -0.3); }); S.group(M.steel, { sm: 1, sd: 44, z: 14 }, () => { const a = sp(10, -30); S.ell(a[0], a[1], 7, 6.4, 0.3); });
  });
  const HB = 40, halberd = (k, a) => { const i = ((R(a / (PI * 2) * HB) % HB) + HB) % HB; return big('halberd' + i, k, 236, 236, 118, 118, S => { S.rotate(i / HB * PI * 2);   // his halberd, held at (0, 0), its head up at a = 0
    S.group(M.iron, { sm: 0, sd: 3 }, () => S.cap(0, 46, 2.2, 0, -66, 2.2)); S.group(M.pale, { sm: 0, sd: 4, z: 3 }, () => { S.cap(0, 44, 3, 0, 50, 1.4); S.cap(0, -56, 3.4, 0, -64, 3.4); S.cap(0, 8, 2.8, 0, 12, 2.8); });
    S.group(M.fur, { sm: 1.5, sd: 5, z: 2, tuft: 2 }, () => { S.cap(-1, -58, 4, -8, -46, 4.6); S.cap(-8, -46, 4.6, -9, -36, 1.4); });
    S.group(M.pale, { sm: 0, sd: 6, z: 5, dark: 0.2 }, () => { S.slab([[-4.4, -64], [4.4, -64], [3.4, -84], [0, -104], [-3.4, -84]], 3, 4); S.slab([[2, -62], [9, -64], [20, -52], [25, -40], [31, -54], [33, -70], [28, -86], [19, -98], [22, -84], [18, -76], [10, -72], [2, -72]], 4, 4); S.slab([[-3, -66], [-10, -64], [-19, -70], [-10, -74], [-3, -73]], 2, 3); }); }, { edge: '#050408' }); };

  // ================= THE TIGER =================
  const stripes = (f, w, dx, deep) => (x, y) => { const v = sin((x + dx) * f + sin(y * 0.17 + x * 0.04) * 1.6); return v > w ? -(deep || 1.25) : 0; };
  // its head, looking to the right; o 0-1 how far the jaws are open; (0, 0) where the head sits on the neck; part 'u' the upper half only
  function head(S, o, part) {
    const J = o * 18, F = (z, sd, m) => Object.assign({ sm: 0, z, sd }, m);
    S.group(M.dark, F(8, 56, { sm: 1 }), () => { S.slab([[-19, -14], [-15, -32], [-10, -33], [-4, -20]], 3, 4); S.slab([[-3, -20], [4, -35], [9, -34], [11, -20]], 3, 4); }); S.group(M.fur, F(11, 57), () => { S.slab([[-15, -18], [-13, -28], [-8, -21]], 1.5, 2); S.slab([[1, -22], [5, -31], [8, -22]], 1.5, 2); });
    if (part !== 'u') {
      S.group(M.fur, F(0, 51, { sm: 3, tuft: 4, pat: stripes(0.3, 0.55, 9) }), () => { S.ell(-9, 5, 18, 23, 0.15); for (let i = 0; i < 6; i++) S.cap(-14 + i * 4, 16 + i * 1.4, 6, -22 + i * 5.4, 31 + i * 2, 1); });
      if (o > 0.1) { S.group({ kind: 'plain', len: 1, amp: 0, ramp: ['#050407', '#08060a', '#0d0a10', '#141017', '#1d1820', '#2a232c', '#3a323a'] }, F(8, 1, { cast: false }), () => S.slab([[6, 0], [37, 0], [36, 6 + J], [8, 12 + J]], 1, 1)); S.group(M.cloth, F(11, 53, { sm: 1 }), () => { S.cap(11, 9 + J * 0.82, 4, 24, 5 + J * 0.72, 3.4); S.cap(24, 5 + J * 0.72, 3.4, 31, 1 + J * 0.8, 1.6); }); }
      S.group(M.fur, F(13, 54, { sm: 2, tuft: 2 }), () => { S.cap(4, 11 + J, 7.4, 30, 8 + J * 1.05, 4.6); S.cap(26, 11 + J, 4, 26, 19 + J * 1.05, 1); S.cap(18, 13 + J, 4, 16, 21 + J, 1); });
      S.group(M.bone, F(18, 55), () => { S.slab([[27, 6 + J], [33, 5 + J], [31, -9 + J * 0.7]], 1, 3); for (let i = 0; i < 4; i++) S.slab([[12 + i * 3.6, 7 + J], [15.4 + i * 3.6, 7 + J], [13.6 + i * 3.6, 1.6 + J]], 0.6, 1); });
    }
    S.group(M.fur, F(14, 58, { sm: 3, tuft: 1.5, pat: stripes(0.46, 0.4, 3) }), () => { S.ell(-5, -10, 18, 14.6, -0.12); S.cap(4, -11, 10, 27, -6.6, 6.6); });
    S.group(M.fur, F(19, 59, { sm: 2, dark: 0.35 }), () => { S.ell(28, -2.6, 9.6, 5.8, 0.06); S.ell(17, 0.4, 8, 4.6, 0); }); S.group(M.dark, F(22, 60, { sm: 1 }), () => { S.ell(36, -7, 4, 3.2, 0.25); });
    S.group(M.bone, F(24, 61), () => { S.slab([[29, 0], [35, 0], [32.4, 17 + o * 4]], 1.2, 3); S.slab([[22, 1], [26, 1], [23.8, 10 + o * 2]], 1, 2); for (let i = 0; i < 3; i++) S.slab([[10 + i * 3.6, 3], [13.4 + i * 3.6, 3], [11.8 + i * 3.6, 8]], 0.6, 1); });
    // a narrow eye under a black brow, wrinkles over the nose, whiskers
    S.poly([[5, -17], [20, -9.6], [18, -6], [9, -8]], '#060508', { on: 1 }); S.poly([[9.6, -12.4], [17.6, -8.6], [15, -7.4], [10.6, -9]], '#fffdf0', { on: 1 }); S.ln([[14, -11], [14, -8]], '#060508', 1); S.ln([[4, -21], [20, -12.6]], '#060508', 2, { on: 1 }); for (let i = 0; i < 3; i++) S.ln([[21 + i * 3, -13.4 + i * 1.2], [25 + i * 3, -9.6 + i]], '#35302f', 1, { on: 1 });
    for (let i = 0; i < 4; i++) S.px(24 + i * 2, -3 + (i & 1) * 2, '#35302f'); S.ln([[24, -2], [8, 7]], '#fffdf0', 1); S.ln([[25, 0], [12, 12]], '#fffdf0', 1); S.ln([[27, 1], [18, 13]], '#fffdf0', 1);
  }
  const tigerHead = (k, o, part) => big('thead' + (part || '') + R(o * 4), k, 104, 104, 50, 48, S => head(S, R(o * 4) / 4, part));
  const paw = (S, x, y, a, r) => { S.save(); S.translate(x, y); S.rotate(a); S.group(M.fur, { sm: 2, sd: 66, z: 24 }, () => { S.ell(0, 0, 9 * r, 7.6 * r, 0); for (let i = 0; i < 4; i++) S.ell(7 * r, (i - 1.5) * 4 * r, 4.4 * r, 2.8 * r, 0); }); S.group(M.bone, { sm: 0, sd: 67, z: 30 }, () => { for (let i = 0; i < 4; i++) { const y0 = (i - 1.5) * 4.2 * r; S.cap(10 * r, y0, 2 * r, 17 * r, y0 + 1.6 * r, 1.3 * r); S.cap(17 * r, y0 + 1.6 * r, 1.3 * r, 22 * r, y0 + 5.4 * r, 0.4); } }); S.restore(); };
  // the leap: from the last hair of its tail to its claws; (0, 0) the middle of its body
  const leap = k => big('leap', k, 256, 136, 126, 72, S => {
    const leg = stripes(0.3, 0.42, 5);
    S.group(M.fur, { sm: 2, sd: 70, pat: x => (sin(x * 0.42) > 0.1 ? -1.2 : 0) }, () => { S.cap(-50, -10, 6, -76, -20, 5); S.cap(-76, -20, 5, -98, -12, 4.6); S.cap(-98, -12, 4.6, -114, -26, 4); S.cap(-114, -26, 4, -112, -38, 3); });
    for (const q of [0, 1]) { const o = q * 9, y = q * 7; S.group(M.fur, { sm: 4, sd: 71 + q, z: q * 16, dark: q ? 0 : -0.5, pat: leg }, () => { S.cap(-40 - o, 0, 17, -58 - o, 14 + y, 10); S.cap(-58 - o, 14 + y, 9, -78 - o, 8 + y, 6); S.cap(-78 - o, 8 + y, 5.6, -96 - o, 20 + y, 5); }); S.group(M.fur, { sm: 2, sd: 73 + q, z: 5 + q * 16, dark: q ? 0 : -0.5 }, () => { S.ell(-101 - o, 24 + y, 9, 5.4, 0.7); }); }
    S.group(M.fur, { sm: 6, sd: 75, z: 8, tuft: 1.5, pat: (x, y, t) => { const v = sin(x * 0.27 + sin(y * 0.13 + x * 0.05) * 1.7); return y > 10 - x * 0.05 ? 0.35 : v > 0.35 ? -1.25 : 0; } }, () => { S.cap(-44, -2, 18, -14, 2, 14); S.cap(-14, 2, 14, 22, -4, 20); S.cap(22, -6, 22, 44, -12, 20); });
    for (const q of [0, 1]) { const y = q * 10, x = q * 10; S.group(M.fur, { sm: 4, sd: 77 + q, z: q ? 26 : 2, dark: q ? 0 : -0.5, pat: stripes(0.3, 0.5, 2) }, () => { S.cap(28 - x, 0 + y, 16, 56 - x, 20 + y, 10); S.cap(56 - x, 20 + y, 9.6, 86 - x, 14 + y * 1.5, 7.4); }); paw(S, 91 - x, 13 + y * 1.5, 0.1 + q * 0.16, 1); }
    S.save(); S.translate(60, -22); S.scale(0.86); head(S, 1); S.restore();
  });
  // on its hind legs, for whoever it has caught: (0, 0) between its hind feet, the neck ends at (44, -60); its near arm is a picture of its own
  const rear = k => big('rear', k, 170, 132, 74, 126, S => {
    S.group(M.fur, { sm: 2, sd: 80, pat: (x, y) => (sin((x - y) * 0.34) > 0.1 ? -1.2 : 0) }, () => { S.cap(-14, -22, 6, -38, -10, 5); S.cap(-38, -10, 5, -56, -20, 4.6); S.cap(-56, -20, 4.6, -62, -40, 4); });
    for (const q of [0, 1]) { const x = q ? 0 : 20; S.group(M.fur, { sm: 4, sd: 81 + q, z: q * 14, dark: q ? 0 : -0.5, pat: stripes(0.28, 0.45, 4) }, () => { S.cap(-4 + x * 0.4, -30, 18, 8 + x, -16, 10); S.cap(8 + x, -16, 9, -6 + x, -6, 6.4); }); S.group(M.fur, { sm: 2, sd: 83 + q, z: 5 + q * 14, dark: q ? 0 : -0.5 }, () => { S.cap(-6 + x, -4, 5.4, 8 + x, -4, 5.4); }); }
    S.group(M.fur, { sm: 6, sd: 85, z: 9, tuft: 1.5, pat: (x, y) => { const u = x * 0.55 + y * 0.84, v = sin(u * 0.27 + sin((x - y) * 0.1) * 1.5); return x * 0.84 - y * 0.35 > 36 ? 0.4 : v > 0.35 ? -1.25 : 0; } }, () => { S.cap(-2, -34, 19, 16, -58, 17); S.cap(16, -58, 18, 30, -78, 22); S.cap(30, -78, 20, 42, -86, 17); });
    S.group(M.fur, { sm: 4, sd: 87, z: 4, dark: -0.5, pat: stripes(0.3, 0.5, 1) }, () => { S.cap(38, -78, 13, 66, -88, 9); S.cap(66, -88, 9, 82, -70, 7); }); paw(S, 85, -64, 1.2, 0.95);
  });
  const arm = k => big('arm', k, 92, 72, 16, 30, S => { S.group(M.fur, { sm: 4, sd: 88, z: 4, pat: stripes(0.3, 0.45, 1) }, () => { S.cap(0, 0, 14, 28, 14, 9.6); S.cap(28, 14, 9.6, 50, 4, 7.6); }); paw(S, 55, 2, -0.3, 1); });

  // ================= THE DRAGON =================
  // its head, looking to the right; (0, 0) where it sits on the neck; part 'u' above, 'l' below, nothing: all of it; o 0-1 how far it is open
  function dragon(S, o, part) {
    const F = (z, sd, m) => Object.assign({ sm: 0, z, sd }, m), a = o * 0.46, up = part !== 'l', low = part !== 'u';
    if (low) { S.save(); S.translate(-2, 6); S.rotate(a);
      S.group(M.fur, F(-4, 91, { sm: 2, tuft: 3 }), () => { for (let i = 0; i < 5; i++) S.cap(8 + i * 9, 14, 5, 2 + i * 9 - i * 2, 30 + (i % 2) * 7, 1); });
      S.group(M.scale, F(0, 92, { sm: 3 }), () => { S.cap(-6, 6, 14, 24, 9, 9); S.cap(24, 9, 9, 58, 5, 6.4); }); S.group(M.fur, F(4, 93, { sm: 2, dark: 0.3 }), () => { S.cap(6, 3, 3.6, 34, 3, 3.4); S.cap(34, 3, 3.4, 62, 0, 4); });
      S.group(M.cloth, F(6, 94, { sm: 2 }), () => { S.cap(8, 0, 5, 36, -3, 4); S.cap(36, -3, 4, 50, -9, 1.4); }); S.group(M.bone, F(10, 95), () => { S.slab([[54, 1], [62, 0], [60, -19]], 1.4, 3); S.slab([[44, 2], [49, 2], [46, -9]], 1, 2); for (let i = 0; i < 6; i++) S.slab([[10 + i * 5.6, 2], [14.6 + i * 5.6, 2], [12 + i * 5.6, -6 - (i & 1) * 2]], 0.8, 2); }); S.restore(); }
    if (up) { S.save(); S.rotate(-a * 0.7);
      // mane like flames, antlers, ear
      S.group(M.fur, F(-8, 96, { sm: 2, tuft: 4, dark: -0.15 }), () => { for (let i = 0; i < 9; i++) { const q = 2.0 + i * 0.29, l = 50 + (i % 3) * 13, x = cos(q), y = -sin(q); S.cap(x * 14 - 4, y * 14 - 2, 9, x * l - 8, y * l * 0.86 + 6, 5.4 - (i & 1)); S.cap(x * l - 8, y * l * 0.86 + 6, 5, x * (l + 18) - 16, y * (l + 12) * 0.86 - 4 + i, 0.8); } });
      S.group(M.fur, F(-2, 104, { sm: 2, tuft: 3, dark: 0.15 }), () => { for (let i = 0; i < 6; i++) { const q = 2.2 + i * 0.36, l = 32 + (i % 2) * 8, x = cos(q), y = -sin(q); S.cap(x * 10, y * 12, 8, x * l - 4, y * l * 0.9 + 4, 1); } });
      S.group(M.bone, F(2, 97, { sm: 1 }), () => { for (const [x, y, s] of [[6, -22, 0.86], [-4, -24, 1]]) { S.cap(x, y, 4.6 * s, x - 22 * s, y - 22 * s, 3.4 * s); S.cap(x - 22 * s, y - 22 * s, 3.4 * s, x - 50 * s, y - 30 * s, 1.2); S.cap(x - 22 * s, y - 22 * s, 3 * s, x - 20 * s, y - 44 * s, 1); S.cap(x - 36 * s, y - 26 * s, 2.4 * s, x - 42 * s, y - 42 * s, 0.8); } });
      S.group(M.scale, F(6, 98, { sm: 3 }), () => { S.ell(-4, -6, 20, 18, 0); S.cap(6, -8, 15, 34, -4, 10); S.cap(34, -4, 10, 62, -3, 8); }); S.group(M.fur, F(12, 99, { sm: 2, dark: 0.35 }), () => { S.cap(4, 6, 4, 36, 5, 3.6); S.cap(36, 5, 3.6, 66, 3, 4.6); }); S.group(M.fur, F(13, 100, { sm: 2, dark: 0.1 }), () => { S.ell(64, -9, 9, 7.6, 0.2); S.ell(54, -12, 7, 5, -0.3); }); S.group(M.dark, F(18, 101), () => { S.ell(68, -8, 2.6, 2, 0.4); });
      S.group(M.bone, F(17, 102), () => { S.slab([[58, 4], [66, 3], [63, 24]], 1.4, 3); S.slab([[47, 6], [52, 6], [49, 17]], 1, 2); for (let i = 0; i < 6; i++) S.slab([[12 + i * 5.6, 7], [16.6 + i * 5.6, 7], [14 + i * 5.6, 14 + (i & 1) * 2]], 0.8, 2); });
      S.group(M.fur, F(20, 103, { sm: 2, tuft: 3, dark: 0.2 }), () => { S.cap(26, -20, 5, 10, -24, 6); S.cap(10, -24, 6, -14, -36, 1); S.cap(16, -21, 5, -8, -26, 1); S.cap(2, 2, 6, -22, 12, 1); S.cap(4, -4, 5, -24, 0, 1); });
      S.poly([[8, -17], [18, -18], [32, -10], [26, -5], [15, -6]], '#0b0a0d', { on: 1 }); S.poly([[14, -13], [20, -14], [28, -9.4], [23, -6.6], [16, -8]], '#fffdf0', { on: 1 }); S.poly([[20, -14], [23, -12.6], [22, -6.6], [19.6, -7]], '#060508', { on: 1 }); S.ln([[4, -22], [18, -20], [35, -11.6]], '#060508', 2, { on: 1 }); for (let i = 0; i < 4; i++) S.ln([[34 + i * 4, -13 + i], [37 + i * 4, -7 + i * 0.6]], '#242228', 1, { on: 1 }); S.restore(); }
  }
  const dragonHead = (k, o, part) => big('drhead' + (part || '') + R(o * 4), k, 204, 168, 108, 94, S => dragon(S, R(o * 4) / 4, part));

  // ================= what she carries: the projector, the strip round her neck, the tails of her coat =================
  const st = p => p.thY || (p.thY = { reel: 0, see: 0, flash: 0, turn: 0, crank: 0, work: 0, stand: 0, at: null, x: 0, y: 0, k: 1, mode: '', from: [0, 0], leg: 0, tilt: 0, sway: 0, film: null, t: -1, d: 1, shown: 0, guests: 0, wo: null });
  const floorAt = (z, x, y) => { let g = floor(N.floorY(z, x, y - 2)); for (let i = 0; i < 4 && !z.hit(x - 2, g, 4, 1, true); i++) g++; return g; };
  // where her head and her hand are in every frame of every sheet: the frame is painted once onto a context that is not there
  const HEADS = new WeakMap(), HANDS = new WeakMap(), NAMES = new WeakMap(); let got = null, seen = null, mx = null;
  const NOWHERE = new Proxy({}, { set: () => true, get: (o, k) => { const S = NOWHERE_S; if (k === 'save') return () => { S.push(mx); }; if (k === 'restore') return () => { mx = S.pop() || mx; }; if (k === 'translate') return (x, y) => { mx = [mx[0], mx[1], mx[2], mx[3], mx[0] * x + mx[2] * y + mx[4], mx[1] * x + mx[3] * y + mx[5]]; }; if (k === 'rotate') return a => { const c = cos(a), s = sin(a); mx = [mx[0] * c + mx[2] * s, mx[1] * c + mx[3] * s, mx[2] * c - mx[0] * s, mx[3] * c - mx[1] * s, mx[4], mx[5]]; }; if (k === 'scale') return (x, y) => { mx = [mx[0] * x, mx[1] * x, mx[2] * y, mx[3] * y, mx[4], mx[5]]; };
    if (k === 'drawImage') return (im, x, y, w, h) => { const cx = x + (w || im.width) / 2, cy = y + (h || im.height) / 2; if (!seen) seen = [mx[0] * cx + mx[2] * cy + mx[4], mx[1] * cx + mx[3] * cy + mx[5]]; }; return () => 0; } }), NOWHERE_S = [];
  art.WEAPONS.yinghand = { len: 10, w: 1, col: '#1a1418', hilt: '#1a1418' }; (art.WEAPON_DRAW = art.WEAPON_DRAW || {}).yinghand = (x, wx, wy, a) => { if (x === NOWHERE) got = [mx[0] * wx + mx[2] * wy + mx[4], mx[1] * wx + mx[3] * wy + mx[5], a]; };
  const look = q => { const s = q.s; let m = HEADS.get(s), n = HANDS.get(s); if (!m) { HEADS.set(s, m = {}); HANDS.set(s, n = {}); } if (!m[q.f]) { got = seen = null; mx = [1, 0, 0, 1, 0, 0]; NOWHERE_S.length = 0; try { s.job.paint(NOWHERE, q.f); } catch (e) { got = seen = null; } m[q.f] = seen ? [seen[0] - s.ox, seen[1] - s.oy] : [2, -35]; n[q.f] = got ? [got[0] - s.ox, got[1] - s.oy, got[2]] : [8, -26, 1.5]; } return m; };
  const headOf = q => look(q)[q.f], handOf = q => { look(q); return HANDS.get(q.s)[q.f]; };
  const nameOf = q => { let m = NAMES.get(q.s); if (!m) { m = {}; for (const k in q.s.anims) q.s.anims[k].forEach((f, i) => { m[f] = [k, i]; }); NAMES.set(q.s, m); } return m[q.f] || ['idle', 0]; };
  // stances of her own: one hand holds the box on her shoulder; at work she turns the crank (special: three places of it)
  const A9 = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk) => ({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk });
  const MOVES = {
    idle: [A9(1, 24, 60, 150, 50, 9, 6, -10, 4), A9(2, 26, 60, 148, 52, 11, 10, -11, 7)], guard: [A9(-6, 76, 70, 60, 110, 24, 24, -22, 18)],
    special: [A9(-2, 96, 14, -104, 30, 24, 14, -22, 12), A9(0, 104, 4, -118, 6, 26, 16, -24, 12), A9(-4, 92, 20, -92, -8, 22, 12, -20, 10)], cast: [A9(-3, 40, 80, -40, 40, 14, 10, -14, 8), A9(7, 92, 6, -34, 50, 24, 16, -20, 6), A9(5, 84, 14, -20, 40, 20, 12, -18, 8)],
    a4: [A9(-12, 168, 20, 160, 24, 22, 24, -22, 18), A9(26, 60, 10, 50, 20, 40, 28, -34, 6), A9(16, 46, 18, 36, 26, 30, 18, -24, 8)],
    cheer: [A9(-7, 126, 12, -126, -14, 12, 6, -12, 4), A9(-9, 134, 8, -134, -10, 12, 6, -12, 4)]
  };
  const own = PS => { const o = Object.assign({}, MOVES); ['run', 'jump', 'fall', 'dash'].forEach(k => { if (PS[k]) o[k] = PS[k].map(p => Object.assign({}, p, { aB: 146, aBe: 52 })); }); return o; };
  const _bake = art.bake; art.bake = function (id) {
    const PS = art.POSES; if (!/^ying(_aw)?\+?$/.test(id) || !PS) return _bake.apply(this, arguments); const mine = own(PS), was = {}; for (const k in mine) { was[k] = PS[k]; PS[k] = mine[k]; }
    try { return _bake.apply(this, arguments); } finally { for (const k in was) { if (was[k]) PS[k] = was[k]; else delete PS[k]; } }
  };
  const LAID = /^(down|tumble|hurtb|hurtf|getup)/;
  function step(p, q, fr) {   // one tick: the projector goes where she wants it, the strip hangs after her, the coat swings
    const [an, i] = nameOf(fr), h = headOf(fr), d = p.face, ham = /^a4/.test(an) && !(q.stand > 0), mode = q.stand > 0 && q.at ? 'leg' : ham ? 'hammer' : 'back'; if (q.stand > 0) q.stand--; void i;
    let tx, ty, tl = 0, ta = 0; if (mode === 'leg') { tx = q.at[0]; ty = q.at[1] - BOXH; tl = 1; } else if (ham) { const H = handOf(fr); tx = p.x + d * (H[0] + sin(H[2]) * 9); ty = p.y + H[1] - cos(H[2]) * -7; ta = (H[2] - 1.9) * d; } else { tx = p.x + d * (h[0] - 8); ty = p.y + h[1] + 5; ta = LAID.test(an) ? -d * 0.5 : an === 'run' || an === 'dash' ? d * 0.14 : -d * 0.06; }
    if (mode !== q.mode) { q.from = [q.x - tx, q.y - ty]; q.k = hyp(q.from[0], q.from[1]) > 80 || !q.mode ? 1 : 0; q.mode = mode; } q.k = min(1, q.k + (ham ? 0.34 : 0.2)); const u = 1 - out(q.k); q.x = tx + q.from[0] * u; q.y = ty + q.from[1] * u - sin(q.k * PI) * (q.k < 1 ? 6 : 0);
    q.leg += (tl - q.leg) * 0.4; if (!tl && q.leg < 0.1) q.leg = 0; q.tilt += (ta - q.tilt) * (ham ? 0.7 : 0.35); if (mode === 'leg' && q.k > 0.6) q.tilt = 0;
    if (q.work > 0) { q.work--; q.turn += 0.34; q.crank += 0.52; } else q.turn += 0.03; q.see += (min(FULL, q.reel) - q.see) * 0.3; if (q.flash > 0) q.flash--;
    q.sway += (max(-1, min(1, -(p.vx || 0) * d * 0.2 + (p.vy || 0) * 0.06)) - q.sway) * 0.2;
    const ax = p.x + d * (h[0] - 3), ay = p.y + h[1] + 7; if (!q.film || abs(q.film[0].x - ax) > 60 || abs(q.film[0].y - ay) > 60) q.film = Array.from({ length: FULL + 1 }, (_, j) => ({ x: ax - d * j * 3.4, y: ay + j * 3, vx: 0, vy: 0 }));
    q.film[0].x = ax; q.film[0].y = ay; for (let j = 1; j <= FULL; j++) { const b = q.film[j], a = q.film[j - 1], ox = b.x, oy = b.y; let x = b.x + b.vx * 0.86 - d * 0.1, y = b.y + b.vy * 0.86 + 0.34 + sin(q.turn * 3 + j) * 0.05; const l = hyp(x - a.x, y - a.y) || 1; if (l > 4.6) { x = a.x + (x - a.x) / l * 4.6; y = a.y + (y - a.y) / l * 4.6; } if (p.onGround && y > p.y - 3) y = p.y - 3; b.x = x; b.y = y; b.vx = max(-6, min(6, x - ox)); b.vy = max(-6, min(6, y - oy)); }
  }
  // the strip round her neck: eight little pictures, light where the reel is full
  function scarf(ctx, q, p, sx, sy, aw) {
    const F = q.film, n = q.see, X = b => sx + b.x - p.x, Y = b => sy + b.y - p.y, full = q.reel >= FULL && (SW.frame >> 2) & 1; if (!F) return;
    for (let j = FULL; j > 0; j--) TH.line(ctx, X(F[j - 1]), Y(F[j - 1]), X(F[j]), Y(F[j]), 7, '#0a0608');
    for (let j = FULL; j > 0; j--) { const a = F[j - 1], b = F[j], on = j - 1 < n - 0.4, c = on ? (full ? '#ffffff' : '#fff1c8') : aw ? '#6e6250' : '#4a342c', x = (X(a) + X(b)) / 2, y = (Y(a) + Y(b)) / 2; TH.line(ctx, lerp(X(a), X(b), 0.24), lerp(Y(a), Y(b), 0.24), lerp(X(a), X(b), 0.8), lerp(Y(a), Y(b), 0.8), 3, c); const l = hyp(X(b) - X(a), Y(b) - Y(a)) || 1, nx = -(Y(b) - Y(a)) / l, ny = (X(b) - X(a)) / l; for (const s of [-1, 1]) rect(ctx, on ? '#ffffff' : '#a8906a', x + nx * s * 2.6 - 0.5, y + ny * s * 2.6 - 0.5, 1, 1); }
  }
  function coat(ctx, q, p, sx, sy, fr, aw) {   // two tails behind her knees
    const h = headOf(fr), d = p.face, [an] = nameOf(fr); if (LAID.test(an) || an === 'sweep' || h[1] > -24) return; const x0 = sx + d * h[0] * 0.12, y0 = sy + min(-13, h[1] + 20), H = 13, c = aw ? ['#2a2420', '#efe6cc', '#b5ab92'] : ['#0a0a12', '#b81c2e', '#6e1020'];
    for (let q2 = 0; q2 < 2; q2++) for (let j = 0; j < H; j++) { const u = j / H, w = 7 + u * 5, x = x0 - d * (3 + u * u * 5) + d * q.sway * u * u * 9 * 1, y = y0 + j * (1 - abs(q.sway) * 0.24); if (!q2) rect(ctx, c[0], x - w / 2 - 1, y - (j ? 0 : 1), w + 2, j === H - 1 ? 3 : 2); else { rect(ctx, c[1], x - w / 2, y, w, 1); rect(ctx, c[2], x + (d > 0 ? w / 2 - 3 : -w / 2), y, 3, 1); if (j > 5) rect(ctx, c[0], x - d, y, 1, 1); } }
  }
  const draw = {
    before(ctx, p, sx, sy) {
      const q = st(p), fr = p.thFrame, aw = p.awakeT > 0; if (!fr || !fr.s || !fr.s.job) return; let n = q.t < 0 || p.t < q.t ? 1 : min(4, p.t - q.t); q.t = p.t; if (p.face !== q.d) { q.d = p.face; q.from = [q.x - p.x, q.y - p.y]; } while (n-- > 0) step(p, q, fr);
      if (q.mode !== 'hammer' || q.k < 0.3) machine(ctx, p, q, sx, sy); coat(ctx, q, p, sx, sy, fr, aw); scarf(ctx, q, p, sx, sy, aw);
    },
    after(ctx, p, sx, sy) { const q = st(p); if (q.mode === 'hammer' && q.k >= 0.3) machine(ctx, p, q, sx, sy); }
  };
  function machine(ctx, p, q, sx, sy) { const x = sx + q.x - p.x, y = sy + q.y - p.y; projector(ctx, x, y, p.face, { turn: q.turn, crank: q.crank, leg: q.leg, len: BOXH, hot: q.work > 0 || p.awakeT > 0, tilt: abs(q.tilt) > 0.05 ? R(q.tilt * 8) / 8 : 0 }); }
  // she stands it on its leg behind her (in the air it stays on her shoulder) and turns the crank for n ticks; gives back where the lens is
  const plant = (p, z, n) => { const q = st(p); q.stand = n; q.work = n; q.at = p.onGround ? [SW.clamp(p.x - p.face * 15, 8, z.pw - 8), p.y] : null; return q.at ? [q.at[0] + p.face * 18, p.y - BOXH - 6] : [p.x + p.face * 10, p.y - 38]; };
  const crank = t => ['special', [0, 1, 2, 1][(t >> 2) & 3]];

  // ================= what every picture has =================
  // is the reel full? then this one is a close-up: k how large, m how hard
  const shot = p => { const q = st(p), b = q.reel >= FULL; if (b) { q.reel = 0; q.flash = 20; fx.text(p.x, p.y - 62, 'CLOSE-UP', '#fff6dc'); sfx('level'); } return b ? { k: 1.25, m: 1.25 } : { k: 1, m: 1 }; };
  const out2 = (ctx, x, d, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(d > 0 ? x : x - 900, -200, 900, 900); ctx.clip(); try { fn(); } finally { ctx.restore(); } };   // only what has already come out of the gate at x
  const film = (z, x, y, n, sp, seed) => show(z, x, y, 34, (ctx, sx, sy, t) => {   // little pictures flying apart
    for (let i = 0; i < n; i++) { const a = h2(i, seed || 3) * PI * 2, v = (sp || 3) * (0.5 + h2(i, 8)), X = sx + cos(a) * v * t * 0.9, Y = sy + sin(a) * v * t * 0.6 - t * 1.1 + 0.1 * t * t, l = 1 - t / 34; if (l < h2(i, 12) * 0.5) continue; const w = (t + i * 3) >> 2 & 1 ? 7 : 4; rect(ctx, '#0a0608', X - w / 2 - 1, Y - 4, w + 2, 9); rect(ctx, TONES[i % 6], X - w / 2, Y - 2, w, 5); for (const s of [-3, 3]) rect(ctx, '#fff6dc', X - 1, Y + s, 2, 1); }
  });
  // light from the lens at L, and a gate h high standing in it at (X, Y); open from tick a to tick b (longer while a throw needs it)
  const light = (z, p, L, X, Y, h, a, b, o) => { const v = show(z, X, Y, b + 9, (ctx, sx, sy, t) => {
    if (V.f && V.f.some(f => f.heldBy && !f.heldBy.gone && f.heldBy.a.p === p)) return;   // (while the Tiger holds somebody, the light is drawn behind it: GRAB.back)
    const e = v.b, k = t < a ? 0 : t < a + 5 ? out((t - a + 1) / 5) : t < e ? 1 : 1 - inn((t - e + 1) / 8); if (k <= 0) return; cone(ctx, sx + L[0] - X, sy + L[1] - Y, sx, sy - h * 0.5, h * 0.5 * k, t, min(1, k)); if (!(o && o.bare)) gate(ctx, sx, sy, h, t, k, (o && o.w) || 24); rect(ctx, '#fff6dc', sx - 22 * k, sy, 44 * k, 1);
  }, { tick(q) { const h = V.f && V.f.find(f => f.heldBy && f.heldBy.a.p === p); if (h && q.t < b + 30) { q.b = q.t + 1; q.life = max(q.life, q.t + 10); } if (p.state === 'hurt' && q.t < q.b) q.b = q.t; if (q.t > q.b + 10) q.gone = true; } }); v.b = b; v.life = b + 40; v._sk = null; st(p).beam = { L: [L[0] - X, L[1] - Y], X, Y, h, w: (o && o.w) || 24 }; return v; };

  // ----------------- guests: the second picture that comes with a skill in Premiere -----------------
  const guest = p => { st(p).guests++; };
  const loose = v => { v._sk = null; return v; };   // (it belongs to no skill: the throw or the answer that brought it is already over)
  const strikeAt = (z, x, y, w, h, n, atk) => N.hit(x - w / 2, y - h, w, h, max(1, R(n)), atk);
  // a paw as large as a man comes down over them
  function swipe(p, z, x, y, dmg, wait) {
    const d = p.face, T = wait || 0; guest(p); loose(show(z, x, y, 30 + T, (ctx, sx, sy, t) => {
      t -= T; if (t < 0) return;
      const u = c1((t - 4) / 6), a = lerp(-1.5, 0.75, inn(u)); if (t < 4) { gate(ctx, sx - d * 54, sy - 40, 60, t, out(t / 4), 18); return; }
      gate(ctx, sx - d * 54, sy - 40, 60, t, t < 20 ? 1 : 1 - (t - 20) / 8, 18); if (t < 24) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(R(sx - d * 48), R(sy - 58)); ctx.rotate(R(a * d * 8) / 8); shown(ctx, arm(1.15), 0, 0, d, t, t > 19 ? 0.5 : 1); ctx.restore(); }
      if (t >= 9 && t < 18) { const k = c1((t - 9) / 3), f = t < 13 ? 1 : 1 - (t - 13) / 5; for (let i = 0; i < 4; i++) { const X = sx - d * 20 + d * i * 11, w = R(5 * f); if (w < 1) continue; TH.line(ctx, X, sy - 50 + i * 4, X + d * 26 * k, sy - 50 + i * 4 + 46 * k, w + 3, '#0a0608'); TH.line(ctx, X, sy - 50 + i * 4, X + d * 26 * k, sy - 50 + i * 4 + 46 * k, w, i & 1 ? '#fff6dc' : '#ffffff'); } }
    }, { tick(v) { const e = z.ents[0], n = v.t - T; if (e && !e.dead && n < 8) v.x = e.x; if (n === 3) sfx('roar'); if (n === 10) { if (strikeAt(z, v.x + d * 4, y, 58, 58, dmg, { kx: d * 2.6, ky: -3, stun: 30, heavy: true, srcX: p.x })) { sfx('heavy'); fx.shake(5, 8); film(z, v.x, y - 26, 8, 3); } else sfx('dash'); } } }));
  }
  // the General takes one stride out of the light and brings the halberd down. s the side he comes from
  const SWING = [-0.7, -0.9, -0.95, -0.5, 0.5, 1.5, 2.05, 2.15, 2.1, 2.08], HOLD = [[18, -56], [36, -52]];
  function halberdier(ctx, x, y, d, t, k, how, a) { const g = general(k, how), H = how === 1 ? [30, -56] : how === 2 ? [19, -66] : [19, -64]; shown(ctx, g, x, y, d, t); if (a !== null) shown(ctx, halberd(k, a), x + d * H[0] * k, y + H[1] * k, d, t); }
  const sweepArc = (ctx, x, y, d, r, a0, a1, w) => { const n = max(6, R(abs(a1 - a0) * r / 2)); for (const [k, c, o] of [[w + 5, '#0a0608', 0], [w, '#8a8172', 1], [w * 0.74, '#efe6cc', 0.82], [w * 0.4, '#ffffff', 0.6]]) for (let i = R(n * (1 - (o || 1))); i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), q = max(1, R(k * Math.pow(u, 0.8))), rr = r - w * 0.5 + k * 0.5 - (c === '#ffffff' ? w * 0.1 : 0); rect(ctx, c, x + d * sin(a) * rr - q / 2, y - cos(a) * rr - q / 2, q, q); } };
  function chop(p, z, s, dmg, wait, o) {   // he stands on the side s of the enemy
    o = o || {}; const e0 = z.ents[0], k = 0.85, x0 = o.x === undefined ? (e0 ? e0.x : p.x + p.face * 40) - s * -46 : o.x, d = -s, T = wait || 0; loose(show(z, x0, floorAt(z, x0, p.y), T + 34, (ctx, sx, sy, t) => {
      const n = t - T; if (n < 0) return; if (n < 24) gate(ctx, sx - d * 30, sy, 104, n, n < 4 ? n / 4 : n < 18 ? 1 : 1 - (n - 18) / 6, 20); if (n < 3) return; const i = min(9, n - 3), step2 = out(c1((n - 2) / 5)) * 18 - 12; if (n > 26 && n & 1) return;
      out2(ctx, sx - d * 30, d, () => halberdier(ctx, sx + d * step2, sy, d, t, k, n < 6 ? 0 : 1, SWING[i])); if (i >= 4 && i <= 8) sweepArc(ctx, sx + d * (step2 + 26), sy - 48, d, 84, SWING[max(0, i - 3)], SWING[i], i < 7 ? 13 : 7);
    }, { tick(v) { const e = z.ents[0], n = v.t - T; if (e && !e.dead && n < 5 && o.x === undefined) v.x = e.x + s * 46; if (n === 3) sfx('move'); if (n === 6) sfx('swing'); if (n === 8) { const X = v.x + d * 52; if (strikeAt(z, X, v.y, 80, 84, dmg, { kx: d * 3.4, ky: -4, stun: 32, heavy: true, srcX: v.x })) { sfx('heavy'); sfx('explode'); fx.shake(7, 10); film(z, X, v.y - 20, 8, 3); if (o.on) o.on(); } else sfx('swing'); fx.dust(X, v.y, 6); } } }));
  }
  // the Tiger goes through them in one leap
  function pounce(p, z, d, dmg, wait, k, seen2) {
    k = k || 0.8; const e0 = z.ents[0], x0 = e0 ? e0.x : p.x + d * 60, T = wait || 0, W = 12; loose(show(z, x0, floorAt(z, x0, p.y), T + 34, (ctx, sx, sy, t) => {
      const n = t - T; if (n < 0) return; const gx = sx - d * 92; gate(ctx, gx, sy, 100, n, n < 5 ? n / 5 : n < 16 ? 1 : 1 - (n - 16) / 6, 22); if (n < 4) { if (n > 1) eyes(ctx, gx + d * 2, sy - 42, d); return; }
      const u = (n - 4) / W, X = sx + d * (-130 + 150 * u), Y = sy - 34 - 30 * sin(min(1, u) * PI) + (u > 1 ? (u - 1) * 14 : 0); if (n > 24 && n & 1) return; if (n > 30) return; TH.rush(ctx, X, Y + 24, d, t, 9, '#fff6dc', { len: 50, h: 52, far: 60 }); out2(ctx, gx, d, () => shown(ctx, leap(k), X, Y, d, t));
    }, { tick(v) { const e = z.ents[0], n = v.t - T; if (e && !e.dead && n < 9) v.x = e.x; if (n === 3) sfx('roar'); if (n === 13) { if (strikeAt(z, v.x, v.y, 74, 78, dmg, { kx: d * 4, ky: -4, stun: 32, heavy: true, srcX: v.x - d * 40 })) { sfx('heavy'); fx.shake(6, 9); film(z, v.x, v.y - 26, 9, 3.4); } fx.dust(v.x + d * 26, v.y, 8); } } }));
    if (seen2) guest(p);
  }
  const eyes = (ctx, x, y, d) => { for (const o of [0, 11]) { rect(ctx, '#060508', x + d * o - 4, y - 3, 8, 6); rect(ctx, '#ffffff', x + d * o - 3, y - 2, 6, 3); rect(ctx, '#060508', x + d * o, y - 2, 1, 3); } };

  // ================= the skills =================
  const dbl = p => p.modeT > 0, prem = p => p.awakeT > 0, ECHO = 0.36, SLASH = ['#0a0608', '#d8ceb2', '#ffffff'], foeOf = z => z.ents[0];
  const begin = p => { const q = st(p); q.got = 0; q.shown++; q.held = false; q.wo = null; return shot(p); };
  // U: a loop of film. It is thrown back over her shoulder, cracks at them, winds round them and pulls
  function whip(p, z, dmg, o) {
    const q = st(p), d = p.face, T = o.wait || 0, W = R(11 * o.k), far = 152 * o.k; let got = null, L = far * 0.78;
    show(z, p.x, p.y, T + 34, (ctx, sx, sy, t) => {
      const n = t - T; if (n < 0) return; const H = o.hi || !p.thFrame ? null : handOf(p.thFrame), hx = sx + (H ? d * H[0] : q.x - p.x + d * 6), hy = sy + (H ? H[1] : q.y - p.y - 22), e = got, ex = e ? sx + e.x - p.x : hx + d * L, ey = e ? sy + e.y - p.y - 20 : hy + 6, l = abs(ex - hx); let P;
      if (n < 7) { const u = out(n / 6); P = TH.bez([hx, hy], [hx - d * (6 + 16 * u), hy - 54 * u], [hx - d * (26 + 56 * u), hy - 50 + 26 * u], [hx - d * (16 + 74 * u), hy + 14 - 22 * u], 18); }
      else if (n < 9) { const v = (n - 6) / 2; P = TH.bez([hx, hy], [hx + d * l * 0.1, hy - 66 * (1 - v) - 10], [hx + d * l * (0.2 + 0.4 * v), hy - 78 * (1 - v)], [hx + d * l * v, lerp(hy - 40, ey, v)], 18); }
      else { const held = e && n < 19, m = held ? n - 9 : n - (e ? 19 : 9), A = (held ? 9 : 15) * Math.exp(-m / (held ? 3 : 7)), k = held ? 1 : 1 - inn(m / 11); if (k <= 0.05) return; P = []; for (let i = 0; i <= 18; i++) { const u = i / 18; P.push([lerp(hx, held ? ex - d * 8 : hx + d * l * k, u), lerp(hy, held ? ey : lerp(hy + 10, ey, k), u) + sin(i * 0.9 + n * 1.4) * A * sin(u * PI) + (held ? 0 : u * u * 16 * (1 - k))]); } }
      strip(ctx, P, W, n * 5, {}); const E = P[P.length - 1];
      if (e && n >= 9 && n < 20) for (let j = 0; j < 3; j++) { const y = ey + 11 - j * 11, C = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; C.push([ex + d * cos(a) * (12 + (n === 9 ? 5 : 0)), y + sin(a) * 4 - (i / 8 - 0.5) * 4]); } strip(ctx, C, R(W * 0.72), n * 4 + j * 9, {}); }
      if (n > 6 && n < 12) { const r = (n < 9 ? 16 : 27 - (n - 9) * 7) * o.k; TH.star(ctx, E[0], E[1], r * 0.34, r * 1.2, 8, 0.4 + n, '#0a0608'); TH.star(ctx, E[0], E[1], r * 0.26, r, 8, 0.4 + n, n & 1 ? '#fff6dc' : '#ffffff'); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.5; TH.line(ctx, E[0] + cos(a) * r * 0.9, E[1] + sin(a) * r * 0.9, E[0] + cos(a) * (r + 12), E[1] + sin(a) * (r + 12), 1, '#ffffff'); } }
    }, { on: p, hz: { x: p.x + d * far / 2, half: far / 2, at: T + 8 }, tick(v) {
      const n = v.t - T, e = foeOf(z); if (n < 1) return; if (!o.wait && p.state === 'hurt' && n < 8) { v.gone = true; return; } if (n === 2) sfx('move'); if (n === 7) sfx('swing'); if (e && (e.x - p.x) * d > 0) L = max(34, min(far, abs(e.x - p.x)));
      if (n === 8) { sfx('shoot'); if (N.hit(d > 0 ? p.x + 4 : p.x - 4 - far, p.y - 56, far, p.onGround ? 58 : 124, max(1, R(dmg * 0.46)), { kx: 0, ky: -0.8, stun: 34, srcX: p.x }) && e) { got = e; sfx('heavy'); fx.shake(3, 5); film(z, e.x, e.y - 20, 5, 2.4); } }
      if (got && got.dead) got = null; if (got && n > 8 && n < 19) N.drag(z, got, p.x + d * 27, 13);
      if (got && n === 19) { if (N.hurt(got, max(1, R(dmg * 0.54)), { kx: d * 0.3, ky: -2.4, stun: 28, srcX: p.x })) { sfx('heavy'); fx.shake(4, 7); burst(z, got.x, got.y - 20, { r: 21, n: 8, cols: LIGHT, life: 16, chip: 'line' }); film(z, got.x, got.y - 20, 9, 3); } }
    } });
  }
  function lash(p, z, dmg) {
    const c = begin(p), q = st(p); q.work = 26; z.shots.push(new N.Drive(p, 25, t => { p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.7); p.pose = t < 7 ? ['cast', 0] : t < 12 ? ['cast', 1] : t < 20 ? ['a2', 0] : ['a2', 2]; }));
    whip(p, z, dmg * c.m, { k: c.k }); if (dbl(p)) { q.shown++; whip(p, z, dmg * c.m * ECHO, { k: c.k, wait: 17, hi: true }); } if (prem(p)) { const e = TH.near(p, z, 170); swipe(p, z, e ? e.x : p.x + p.face * 40, floorAt(z, e ? e.x : p.x, p.y), dmg * 0.34, 20); }
  }
  // S+U: one frame is missing. What stays behind is a still of her in its own frame
  const still = (z, x, y, s, d) => show(z, x, y, 34, (ctx, sx, sy, t) => {
    const k = t < 7 ? 0 : (t - 7) / 27, X = sx - d * k * 10, Y = sy + k * k * 46, a = -d * R(k * 6) * 0.11; if (t > 24 && t & 1) return; ctx.save(); ctx.translate(R(X), R(Y - 22)); if (a) ctx.rotate(a); const w = 23, h = 27; rect(ctx, '#0a0608', -w - 5, -h - 3, w * 2 + 10, h * 2 + 6); rect(ctx, t < 3 ? '#ffffff' : '#a89d86', -w + 1, -h, w * 2 - 2, h * 2); rect(ctx, t < 3 ? '#ffffff' : '#d8ceb2', -w + 1, -h + 8, w * 2 - 2, h * 2 - 18); for (let i = 0; i < 7; i++) for (const s2 of [-1, 1]) rect(ctx, '#fff6dc', s2 * (w + 2) - 1, -h + 1 + i * 8, 3, 4);
    ctx.beginPath(); ctx.rect(-w + 1, -h, w * 2 - 2, h * 2); ctx.clip(); if (s) TH.stamp(ctx, s, 0, 21, CREAM, { d }); ctx.restore();
  });
  const scratch = (z, x, y) => show(z, x, y, 12, (ctx, sx, sy, t) => { const w = [5, 7, 4, 3, 2, 2, 1, 1, 1, 1, 1, 1][t - 1] || 1; for (let i = 0; i < 27; i++) { const j = (h2(i, t >> 1) - 0.5) * (t < 5 ? 5 : 2); if (t > 5 && h2(i, t) < (t - 5) * 0.14) continue; rect(ctx, '#0a0608', sx + j - w / 2 - 1, i * 10, w + 2, 11); rect(ctx, '#ffffff', sx + j - w / 2, i * 10, w, 11); } });
  function cut(p, z, dmg) {
    const c = begin(p), q = st(p), d0 = p.face, e = TH.near(p, z, 176), rec = []; let s = d0, from = p.x;
    z.shots.push(new N.Drive(p, 27, t => {
      p.vx = 0; if (!p.onGround) p.vy = 0; if (t < 6) { p.pose = ['guard', 0]; if (t === 2) sfx('charge'); return; }
      if (t === 6) {
        s = e && !e.dead ? (e.x >= p.x ? 1 : -1) : d0; from = p.x; const s0 = TH.snap(p), y0 = p.y, H = p.h || 28, free = x => !z.hit(x - 6, p.y - H, 12, H - 3); let X = e && !e.dead ? e.x + s * 28 : p.x + d0 * 96, Y = e && !e.dead ? min(e.y, floorAt(z, e.x, e.y)) : p.y; X = SW.clamp(X, 18, z.pw - 18); if (e && abs(X - e.x) < 13) X = SW.clamp(e.x - s * 28, 18, z.pw - 18); if (!free(X)) { X = e ? e.x : p.x; Y = e ? e.y : p.y; }
        still(z, from, y0, s0, d0); scratch(z, from, y0); p.x = X; p.y = Y; p.vy = 0; p.onGround = Y >= floorAt(z, X, Y) - 2; p.face = e && !e.dead ? (e.x >= X ? 1 : -1) : d0; p.iframes = max(p.iframes || 0, 9); q.mode = ''; q.film = null; scratch(z, X, Y); fx.flash('#0a0608', 3); sfx('blink'); sfx('tele');
        show(z, X, Y, 4, (ctx, sx, sy, t2) => { const y = [150, 62, 214, 120][t2 - 1] || 0; rect(ctx, '#0a0608', 0, y - 9, SW.W, 18); for (let i = 0; i < 20; i++) rect(ctx, '#fff6dc', i * 24 + 6, y - 3, 12, 6); });   // the line between two frames goes over the screen
      }
      p.pose = t < 10 ? ['a3', 0] : t < 18 ? ['a3', 1] : ['a3', 2]; rec[t] = TH.snap(p);
      if (t === 10) { const D = p.face; if (N.hit(D > 0 ? p.x - 6 : p.x - 46, p.y - 48, 52, 50, max(1, R(dmg * c.m)), { kx: D * 3.4, ky: -3, stun: 32, heavy: true, srcX: p.x })) { const f = foeOf(z); sfx('heavy'); fx.shake(4, 7); if (f) { burst(z, f.x, f.y - 20, { r: 24 * c.k, n: 9, cols: LIGHT, life: 17, chip: 'line' }); film(z, f.x, f.y - 22, 7, 3); } } else sfx('swing'); }
    }));
    show(z, p.x, p.y, 24, (ctx, sx, sy, t) => { if (t < 9 || t > 17) return; const D = p.face, x = sx + D * 6, y = sy - 24, r = 34 * c.k; TH.arc(ctx, x, y, r, -0.9, lerp(-0.9, 0.7, c1((t - 8) / 3)), t > 13 ? 15 * (18 - t) / 5 : 15, SLASH, D, 0.9); }, { on: p, hurts: true });
    if (dbl(p)) {   // the same picture again, from the other side
      q.shown++; later(z, 18, () => { const f = foeOf(z); if (!f || p.dead) return; const D = -p.face, X = SW.clamp(f.x - D * 28, 14, z.pw - 14), Y = f.y; scratch(z, X, Y); sfx('tele'); show(z, X, Y, 20, (ctx, sx, sy, t) => { const s1 = rec[min(27, t + 7)] || rec[12]; if (t > 14 && t & 1 || !s1) return; TH.stamp(ctx, s1, sx, sy, CREAM, { d: D }); if (t > 3 && t < 10) TH.arc(ctx, sx + D * 6, sy - 24, 32, -0.9, lerp(-0.9, 0.7, c1((t - 3) / 3)), 13, SLASH, D, 0.9); }, { hurts: true, tick(v) { if (v.t === 4 && N.hit(D > 0 ? X - 6 : X - 50, Y - 48, 56, 50, max(1, R(dmg * c.m * ECHO)), { kx: D * 2.6, ky: -2.6, stun: 28, srcX: X })) { sfx('heavy'); film(z, X + D * 28, Y - 22, 5, 2.6); } } }); });
    }
    if (prem(p)) { guest(p); chop(p, z, e && e.x < p.x ? 1 : -1, dmg * 0.34, 15); }
  }
  // I: the train. Rails of light, the whistle, and then it is there and does not stop
  function run(p, z, X, gy, d, dmg, o) {
    const T = o.wait, k = 0.9 * o.k, V0 = 11, n = o.n, LEN = [165, 235, 385][n] * k, end = d > 0 ? z.pw : 0, far = abs(end - X), hs = new Set(); let s = 0, mode = 0, at = 0, done = 0, off = 0;
    const v0 = show(z, X, gy, T + Math.ceil((far + LEN + 30) / V0) + 12, (ctx, sx, sy, t) => {
      const m = t - T + 9, l = min(far, m * 26); if (m > 0 && (s < far || t & 1)) for (const [y, c] of [[2, '#0a0608'], [1, '#efe6cc']]) { rect(ctx, c, d > 0 ? sx : sx - l, sy - y + 1, l, y); if (y === 1) for (let i = 0; i * 14 < l; i++) rect(ctx, i & 1 ? '#a89d86' : '#6b645a', sx + d * i * 14 - 3, sy + 2, 7, 2); }
      if (t < T) return; const x = sx + d * (s - 28 * k); if (off && (v0.t - off) & 2) return;
      for (let i = 0; i < 9; i++) { const te = floor((t - T) / 3) - i, age = t - T - te * 3; if (te < 0 || age > 26) continue; const xx = sx + d * (te * 3 * V0 - 28 * k - 38 * k), r = (4 + age * 0.55) * k, y = sy - 112 * k - age * 1.1; if ((xx - sx) * d < 0) continue; art.disc(ctx, '#0a0608', xx, y, r + 1); art.disc(ctx, TONES[(te + 3) % 6], xx, y, r); art.disc(ctx, '#d8ceb2', xx - d * r * 0.2, y - r * 0.3, r * 0.62); }
      out2(ctx, sx, d, () => { train(ctx, x, sy, d, s, t, k, n); TH.rush(ctx, x - d * 50, sy - 6, d, t, 8, '#fff6dc', { len: 60, h: 90 * k, far: 120 }); });
      const hx = x - d * 2, hy = sy - 81 * k; if ((hx - sx) * d > 0) { const a = ctx.globalAlpha; ctx.fillStyle = '#fff6dc'; for (const [w, q] of [[1, 0.16], [0.5, 0.2]]) { ctx.globalAlpha = a * q; for (let i = 0; i < 26; i++) { const h = max(1, R((4 + i * 0.9) * w)); ctx.fillRect(R(hx + d * i * 3) - (d < 0 ? 3 : 0), R(hy + i * 0.7) - h, 3, h * 2); } } ctx.globalAlpha = a; }
      for (let i = 0; i < 7; i++) { const u = h2(i, t); rect(ctx, i & 1 ? '#ffffff' : '#fff1c8', x - d * u * 130 * k, sy - 2 - h2(i, t + 5) * 8, 3, 1); }
    }, { hz: { x: (X + end) / 2, half: far / 2, at: T }, tick(v) {
      const t = v.t - T, e = foeOf(z); if (t === -8) sfx('charge'); if (off) { if (v.t - off > 12) v.gone = true; return; } if (!o.echo && !mode && v.t < 34 && p.state === 'hurt') { off = v.t; return; }   // the crank stops: the picture stops
      if (t < 0) return; if (t === 0) { sfx('explode'); sfx('roar'); fx.shake(6, 16); } s += V0; if (t % 7 === 3 && s < far) { sfx('dash'); fx.shake(3, 5); } const tip = X + d * s; if (!e) return;
      const last = f => { N.hurt(e, max(1, R(dmg * f)), { kx: d * 6, ky: -6.2, launch: true, stun: 46, heavy: true, srcX: tip - d * 60 }); mode = 3; sfx('explode'); sfx('heavy'); fx.shake(8, 12); burst(z, e.x, e.y - 18, { r: 34 * o.k, n: 12, cols: LIGHT, life: 20, chip: 'line' }); film(z, e.x, e.y - 20, 12, 4); };
      if (!mode) { const a = tip - d * 50 * k, x0 = min(a, tip + d * 5), w = abs(tip + d * 5 - a); if (N.hit(max(x0, d > 0 ? X - 14 : x0), gy - 84 * k, w, 86 * k, max(1, R(dmg * (o.echo ? 1 : 0.36))), { hitSet: hs, kx: d * (o.echo ? 6 : 3), ky: o.echo ? -5 : -1, stun: 44, heavy: true, launch: !!o.echo, srcX: tip - d * 60 })) { sfx('explode'); sfx('heavy'); fx.shake(9, 14); burst(z, e.x, e.y - 20, { r: 32 * o.k, n: 10, cols: LIGHT, life: 18, chip: 'line' }); film(z, e.x, e.y - 24, 10, 3.6); mode = o.echo ? 3 : 1; at = v.t; done = 0.36; } }
      else if (mode === 1) { const m = v.t - at; N.drag(z, e, tip - d * 3, V0 + 6); if (e.dead) { mode = 3; return; } if ((tip - e.x) * d > 26 * k || abs(e.x - end) < 24) return last(1 - done); if (m % 5 === 0 && m < 16) { N.hurt(e, max(1, R(dmg * 0.11)), { kx: d * 2, ky: -0.8, stun: 40, srcX: tip - d * 60 }); done += 0.11; sfx('heavy'); } if (m >= 18) last(1 - done); }
    } }); if (o.loose) v0._sk = null; return v0;
  }
  function train_(p, z, dmg) {
    const c = begin(p), q = st(p), d = p.face, X = p.x + d * 32, gy = floorAt(z, X, p.y), L = plant(p, z, 42), h = 118 * c.k, two = dbl(p), aw = prem(p); light(z, p, L, X, gy, h, 3, two ? 56 : 34, { w: 26 });
    z.shots.push(new N.Drive(p, 40, t => { p.vx *= 0.4; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = crank(t); }));
    run(p, z, X, gy, d, dmg * c.m, { wait: 11, k: c.k, n: aw || c.k > 1 ? 2 : 1 }); if (two) { q.shown++; run(p, z, X, gy, d, dmg * c.m * ECHO, { wait: 34, k: c.k, n: 0, echo: true }); } if (aw) flight(p, z, X, gy, d, dmg * 0.3, 20);
  }
  // the Dragon flies out over the train and comes down on them
  function flight(p, z, X, gy, d, dmg, wait) {
    const k = 0.62, V0 = 13, Q = []; let x = X - d * 60, y = gy - 128, hit = 0, a = 0; guest(p);
    loose(show(z, X, gy, wait + 62, (ctx, sx, sy, t) => {
      const n = t - wait; if (n < 0 || Q.length < 2) return; out2(ctx, sx, d, () => { const P = Q.map(q => [sx + q[0] - X, sy + q[1] - gy]); body(ctx, P, d, k, t); const h = P[0]; ctx.save(); ctx.translate(R(h[0]), R(h[1])); if (a) ctx.rotate(a); shown(ctx, dragonHead(k, hit ? 0.25 : n > 6 ? 1 : 0.5), 0, 0, d, t); ctx.restore(); });
    }, { hurts: true, tick(v) {
      const n = v.t - wait, e = foeOf(z); if (n < 0) return; if (n === 0) sfx('roar'); const tx = e && !e.dead ? e.x : x + d * 200, near = (tx - x) * d; x += d * (hit ? V0 * 1.2 : max(9, min(20, near * 0.16))); const ty = hit ? gy - 150 : near < 120 && e ? e.y - 22 : gy - 122 + 12 * sin(n * 0.3), y0 = y; y += (ty - y) * (near < 120 || hit ? 0.2 : 0.12); a = R(max(-0.6, min(0.6, (y - y0) * 0.07)) * d * 8) / 8; Q.unshift([x, y]); if (Q.length > 24) Q.pop();
      if (!hit && e && !e.dead && abs(near) < 34 && abs(e.y - 22 - y) < 44) { hit = v.t; if (strikeAt(z, x, e.y + 6, 84, 74, dmg, { kx: d * 3, ky: -5, stun: 36, heavy: true, srcX: x - d * 40 })) { sfx('heavy'); sfx('explode'); fx.shake(6, 9); burst(z, e.x, e.y - 20, { r: 26, n: 10, cols: LIGHT, life: 18, chip: 'line' }); film(z, e.x, e.y - 20, 9, 3.4); } }
    } }));
  }
  // its body along the points P (the head first): scales, a pale belly, a crest of flames, claws
  function body(ctx, P, d, k, t) {
    const n = P.length, r = i => k * (17 - 13 * i / n) * (i < 2 ? 0.8 : 1), F = [1, 0.86, 1.1, 1][(t >> 2) & 3]; for (const i of [5, 13]) if (P[i + 1]) { const a = P[i], y = a[1] + r(i); TH.limb(ctx, [[a[0], y - 4], [a[0] - d * 12 * k, y + 16 * k], [a[0] + d * 6 * k, y + 28 * k + 3 * sin(t * 0.3 + i)]], 6 * k, 3.4 * k, M.scale); for (let j = 0; j < 3; j++) TH.line(ctx, a[0] + d * 6 * k, y + 28 * k, a[0] + d * (13 + j * 4) * k, y + (36 - j * 4) * k, 2, '#fffdf0'); }
    for (let i = n - 2; i > 1; i--) { const a = P[i], b = P[i + 1], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * d, ny = (b[0] - a[0]) / l * d, up = ny > 0 ? -1 : 1, h = r(i) + (7 + 4 * sin(i * 2.1 + t * 0.4)) * k; TH.line(ctx, a[0], a[1], a[0] + nx * up * h - d * 6 * k, a[1] + ny * up * h, 7 * k, ['#0a0608', '#cabfa6', '#fffdf0'], { taper: 1 }); }
    TH.limb(ctx, P.slice().reverse(), 4 * k, 17 * k, M.scale); for (let i = n - 2; i > 1; i--) { const a = P[i], w = r(i); rect(ctx, F < 0.9 ? '#cabfa6' : '#efe6cc', a[0] - 3 * k, a[1] + w * 0.36, 7 * k, max(1, w * 0.42)); }
  }
  // S+I: the old General. He steps out in front of her, takes one blow, and gives one back
  function general_(p, z, dmg) {
    const c = begin(p), q = st(p), d0 = p.face, k = 0.95 * c.k, X = p.x + d0 * 10, gy = floorAt(z, X, p.y), L = plant(p, z, 40); let mode = 0, at = 0, x = p.x + d0 * 28, tx = x, d = d0, w = 0; light(z, p, L, X, gy, 112 * c.k, 1, 32, { w: 22 }); st(p).got = 0;
    const V1 = show(z, X, gy, 130, (ctx, sx, sy, t) => {
      const ox = sx - X; if (mode === 0) { const u = out(c1((t - 1) / 7)); out2(ctx, ox + X, d0, () => halberdier(ctx, ox + lerp(p.x - d0 * 14, x, u), sy, d, t, k, 0, 0.06)); return; }
      const n = t - at; if (mode === 1) { const s = n < 4 ? 3 - n : 0, b = min(8, n * 2); halberdier(ctx, ox + x - d * b + (n & 1 ? s : -s), sy, d, t, k, 2, -0.5); if (n < 6) { const hx = ox + x + d * 14 * k, hy = sy - 60 * k; TH.star(ctx, hx, hy, 9, 32 - n * 4, 8, n, '#0a0608'); TH.star(ctx, hx, hy, 7, 27 - n * 4, 8, n, '#ffffff'); } return; }
      if (mode === 2) { const u = c1(n / max(1, w)), X2 = ox + lerp(x, tx, ease(u)), m = n - w, i = m < 0 ? 0 : min(9, m), A = SWING[i]; if (m > 26 && m & 1 || m > 34) return; if (m < 0) TH.rush(ctx, X2, sy - 8, d, t, 8, '#fff6dc', { len: 40, h: 80, far: 60 }); halberdier(ctx, X2, sy, d, t, k, m < 3 ? 2 : 1, A); if (m >= 4 && m < 9) sweepArc(ctx, X2 + d * 27 * k, sy - 56 * k, d, 88 * k, SWING[max(0, i - 3)], A, (m < 7 ? 16 : 8) * k); return; }
      if (n < 16 && !(n > 8 && n & 1)) out2(ctx, ox + X, d0, () => halberdier(ctx, ox + lerp(x, p.x - d0 * 20, ease(n / 16)), sy, d, t, k, 0, 0.06));
    }, { hurts: true, tick(v) {
      if (v.t === 2) sfx('move'); if (v.t === 7) { sfx('land'); fx.dust(x, gy, 5); } if (mode === 0 && !S1.live) { mode = 1; at = v.t; sfx('block'); fx.shake(6, 8); }
      if (mode === 2) { const m = v.t - at - w; if (m === 2) sfx('charge'); if (m === 5) { const e = foeOf(z); sfx('swing'); if (e && !e.dead) { const ok = N.hurt(e, max(1, R(dmg * c.m)), { kx: d * 5, ky: -4.6, stun: 46, heavy: true, launch: true, down: true, srcX: x }); if (ok) { sfx('heavy'); sfx('explode'); fx.shake(9, 14); G.hitstop = max(G.hitstop, 7); burst(z, e.x, e.y - 20, { r: 34 * c.k, n: 12, cols: LIGHT, life: 20, chip: 'line' }); film(z, e.x, e.y - 20, 12, 4); } } fx.dust(tx + d * 60, gy, 10); if (dbl(p) && e) { st(p).shown++; chop(p, z, d, dmg * c.m * ECHO, 12); } if (prem(p)) pounce(p, z, d, dmg * 0.3, 14, 0.8, true); } if (m > 36) v.gone = true; }
      if (mode === 3 && v.t - at > 16) v.gone = true; if (mode === 0 && p.state === 'hurt') { mode = 3; at = v.t; }
    } });
    const S1 = TH.stance(p, z, { n: 34, safe: 26, pose: ['special', 0], tick(t) { p.pose = crank(t); }, answer(pp, zz, e) {
      const f = e || foeOf(zz); if (!f) { mode = 3; at = V1.t; return; } d = f.x >= p.x ? 1 : -1; x = p.x + d * 24; tx = f.x - d * 58; if ((tx - x) * d < 0) tx = x; w = min(14, Math.ceil(abs(tx - x) / 13)); mode = 2; at = V1.t; st(p).stand = max(st(p).stand, 26); z.shots.push(new N.Drive(p, 20, t => { p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.6); p.pose = t < 5 ? ['guard', 0] : crank(t); }));
    }, miss() { if (mode === 0) { mode = 3; at = V1.t; } } });
  }
  // W+O: two eyes in the light, and then all of it. It has its own throw
  function tiger(p, z, dmg) {
    const c = begin(p), q = st(p), d = p.face, k = 0.86 * c.k, X = p.x + d * 30, gy = floorAt(z, X, p.y), L = plant(p, z, 46), hs = new Set(); q.wo = { dmg, m: c.m, k: c.k, two: dbl(p), aw: prem(p) }; q.big = c.k; light(z, p, L, X, gy, 112 * c.k, 3, 28, { w: 26 });
    z.shots.push(new N.Drive(p, 40, t => { p.vx *= 0.4; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = crank(t); }));
    const V1 = 19, S0 = 12, mid = n => X + d * (-112 * k + n * V1), hgt = n => gy - 36 * k - 34 * k * sin(min(1, n / 11) * PI) + (n > 11 ? (n - 11) * 2.6 : 0);
    show(z, X, gy, 44, (ctx, sx, sy, t) => {
      if (t > 4 && t < S0 + 1) { if (t > 6) eyes(ctx, sx + d * 1, sy - 46 * k + sin(t) * 1, d); return; } const n = t - S0; if (n < 1 || n > 22 || (n > 15 && n & 1)) return; const x = mid(n) + sx - X, y = hgt(n) + sy - gy; out2(ctx, sx, d, () => { TH.rush(ctx, x, y + 30, d, t, 12, '#fff6dc', { len: 70, h: 64, far: 110 }); shown(ctx, leap(k), x, y, d, t); });
    }, { hz: { x: X + d * 70, half: 84, at: S0 }, tick(v) {
      const n = v.t - S0; if (n < 1 && p.state === 'hurt') { v.gone = true; return; } if (v.t === 6) sfx('charge'); if (n === 0) { sfx('roar'); fx.shake(5, 10); } if (n === 13) { sfx('land'); fx.dust(mid(n), gy, 10); film(z, mid(n), gy - 30, 9, 3); }
      if (n === 17 && q.wo && !q.held) after(p, z); if (n >= 1 && n <= 12) { const m = mid(n), a = m + d * 6, b = m + d * 112 * k, x0 = d > 0 ? max(X - 16, a) : b, x1 = d > 0 ? b : min(X + 16, a); if (x1 > x0) N.hit(x0, gy - 92 * k, x1 - x0, 94 * k, max(1, R(dmg)), { hitSet: hs, kx: 0, ky: -0.5, stun: 40, heavy: true, srcX: p.x }); }
    } });
  }
  // what comes after the throw: the same picture again, or the train
  function after(p, z) {
    const q = st(p), o = q.wo; if (!o) return; q.wo = null; const d = p.face; if (o.two) { q.shown++; pounce(p, z, d, o.dmg * o.m * ECHO, 2, 0.8 * o.k); } if (o.aw) { guest(p); const X = p.x + d * 32, gy = floorAt(z, X, p.y); q.stand = max(q.stand, 34); q.work = 34; light(z, p, [p.x + d * 3, p.y - BOXH - 6], X, gy, 112, 0, 32, { w: 26 }); run(p, z, X, gy, d, o.dmg * 0.34, { wait: 9, k: 1, n: 1, echo: true, loose: true }); }
  }
  const THROW = { look: 'filmTiger', len: 46, rel: 1, path: [[3, 8, 34], [8, 32, 44], [13, 46, 62], [18, 28, 54], [24, 64, 60], [30, 28, 54], [36, 62, 62], [41, 46, 76], [46, 84, 4]], tick: [13, 21, 30], go: [3, 5.4], slam: 3, dmg: 52, pose: t => (t < 38 ? crank(t) : ['cast', 1]) };
  // where its jaws are: round the hips of the one it holds, who hangs out in front; it rears a stride away from the light
  const jaw = q => { const k = 0.86 * (st(q.h.a.p).big || 1); return { k, x: q.X - q.f * (33 * k + 1), y: q.Y - 16 - 5 * k, bx: q.X0 + q.f * (42 * ease(q.t / 11) - 60 * k), open: q.t < 5 ? 1 : q.sq > 0.5 ? 0.25 : 0.5 }; };
  const GRAB = {
    body(q) { const s = c1(q.t / 6); return { rot: q.f * (R((s * 1.45 + 0.3 * sin(q.t * 0.55) * s) / 0.2618) * 0.2618) }; },
    back(ctx, q) {
      const j = jaw(q), { k, x, y, bx } = j, f = q.f, t = q.t, B = st(q.h.a.p).beam; if (B) { const X = R(B.X - q.cam.x), Y = R(B.Y - q.cam.y); cone(ctx, X + B.L[0], Y + B.L[1], X, Y - B.h * 0.5, B.h * 0.5, t, 1); gate(ctx, X, Y, B.h, t, 1, B.w); }
      if (q.FY - q.Y < 43) return shown(ctx, leap(k), q.X - f * 88 * k, min(q.Y - 16 + 17 * k, q.FY - 36 * k), f, t);
      const nx = bx + f * 34 * k, ny = q.FY - 78 * k; rect(ctx, '#0a0608', bx - 40 * k, q.FY - 1, 86 * k, 2); shown(ctx, rear(k), bx, q.FY, f, t); TH.limb(ctx, TH.bez([nx - f * 4, ny + 8], [nx + f * 6, ny - 14 * k], [lerp(nx, x, 0.6), y - 2], [x - f * 4, y + 2], 8), 21 * k, 17 * k, M.fur); for (let i = 1; i < 4; i++) { const X = lerp(nx, x, i / 4), Y = lerp(ny, y, i / 4); TH.line(ctx, X - f * 3, Y - 17 * k, X + f * 2, Y + 9 * k, 4, '#35302f', { taper: 1 }); } shown(ctx, tigerHead(k, j.open), x, y, f, t);
    },
    front(ctx, q) {
      const j = jaw(q), { k, x, y, bx } = j, f = q.f; if (q.FY - q.Y >= 43) { shown(ctx, tigerHead(k, j.open, 'u'), x, y, f, q.t); ctx.save(); ctx.translate(R(bx + f * 24 * k), R(q.FY - 52 * k)); ctx.rotate(f * (0.42 - R(max(-3, min(3, (q.X - bx) * f * 0.06 - 4))) * 0.12)); shown(ctx, arm(k), 0, 0, f, q.t); ctx.restore(); }
      if (q.sq > 0) { const r = 22 * q.sq, X = q.X - f * 9; TH.star(ctx, X, q.Y - 16, r * 0.3, r, 8, q.t, '#ffffff'); }
    },
    catch(q) { sfx('roar'); sfx('heavy'); if (q.h && st(q.h.a.p).big > 1) q.h.k *= 1.33; }, tick(q) { sfx('heavy'); fx.shake(5, 7); void q; }, out(q) { sfx('explode'); sfx('heavy'); void q; }
  };
  // the last blow of the chain: the box comes down like a hammer, and the lens goes off in their face
  const fin = (p, z, dm) => {
    const D = p.face, X = p.x + D * 32, q = st(p); q.work = 16; const n = N.hit(D > 0 ? p.x + 2 : p.x - 62, p.y - 56, 60, 58, max(1, R(dm * 0.7)), { kx: D * 5.4, ky: -3.6, stun: 32, heavy: true, srcX: p.x }); sfx('heavy'); sfx('zap'); if (n) { sfx('explode'); film(z, X, p.y - 20, 10, 3.6); } fx.shake(6, 9);
    show(z, p.x + D * 14, p.y - 22, 14, (ctx, sx, sy, t) => { const k = t < 3 ? 1 : 1 - (t - 3) / 11; for (const [w, c] of [[1.2, '#0a0608'], [1, '#d8ceb2'], [0.74, '#fff6dc'], [0.4, '#ffffff']]) for (let i = 0; i < 28; i++) { const h = (4 + i * 1.5) * w * k, x = sx + D * i * 3; if (h < 1 || (t > 5 && h2(i, t) < 0.4)) continue; rect(ctx, c, D > 0 ? x : x - 3, sy - h, 3, h * 2); } for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 1.1, r0 = 60 + t * 5, r1 = r0 + 26 * k; TH.line(ctx, sx + D * cos(a) * r0, sy + sin(a) * r0, sx + D * cos(a) * r1, sy + sin(a) * r1, k > 0.5 ? 2 : 1, i & 1 ? '#fff6dc' : '#ffffff'); } });
  };
  const trait = {
    hit(p) { const q = st(p); if (p.state === 'ult') return; if (p.state !== 'attack' && p.state !== 'airatk' && ++q.got > 3) return; if (q.reel < FULL) { q.reel++; if (q.reel === FULL) { q.flash = 20; sfx('shard'); } } },
    after(p, atk, r) { const q = st(p); if (r === 'hit' && atk && atk.dmg > 0 && q.reel < FULL) { q.reel++; if (q.reel === FULL) { q.flash = 20; sfx('shard'); } } },
    tick(p, g, z) { const q = st(p), f = TH.foe(p), h = !!(f && f.heldBy && f.heldBy.a.p === p); if (h) { q.held = true; q.stand = max(q.stand, 6); q.work = max(q.work, 4); if (!q.at) q.at = p.onGround ? [p.x - p.face * 15, p.y] : null; } else if (q.held) { q.held = false; if (p.state !== 'hurt' && !p.dead) after(p, z); } }
  };
  // when she falls, the projector falls beside her, its lamp goes out, and the film runs out over the floor
  const P0 = SW.Player.prototype, _die = P0.die; P0.die = function () {
    const r = _die.apply(this, arguments), f = TH.fOf(this), q = this.thY; if (!f || f.hero !== HERO || !q || !q.film || !this.dead) return r; const p = this, d = p.face, gy = floorAt(G.zone, p.x, p.y), o = { x: q.x, y: q.y, vx: -d * 1.3, vy: -2.6, a: q.tilt }, x0 = p.x; let hit = 0;
    f.shots.push(Object.assign(new N.Vis(x0, gy, 900, TH.guard((ctx, sx, sy, t) => { const L = min(74, max(0, t - 14) * 2.4), P = []; for (let i = 0; i <= 14; i++) P.push([sx + o.x - x0 - d * (4 + L * i / 14), sy - 3 - abs(sin(i * 0.9)) * 5 * (1 - i / 16)]); if (L > 6) strip(ctx, P, 7, 0, {}); projector(ctx, sx + o.x - x0, sy + o.y - gy, d, { turn: hit ? 1 : t * 0.4, crank: 1, leg: 0, hot: !hit || (t < 60 && h2(t >> 2, 4) > 0.5), tilt: R(o.a * 8) / 8 }); }), () => { o.vy = min(7, o.vy + 0.36); o.y += o.vy; o.x += o.vx; if (o.y > gy - 5) { o.y = gy - 5; if (o.vy > 2) sfx('block'); hit = hit || 1; o.vy *= -0.3; o.vx *= 0.7; } o.a += (-d * 1.25 - o.a) * (hit ? 0.3 : 0.1); }), { calm: true })); return r;
  };

  // ================= THE LAST REEL =================
  const LEN = 204, FIN = 152, LEAD = 30, SILENT = 39, RAIL = 49, CAT = 59, CARD = 70, WAKES = 92, DIVE = 109, BITE = 122, END = 127, HOT = 141, BEATS = [43, 52, 56, 64, BITE];
  function lastReel(p, z, foes, dmg) { if (p.st === 3) sfx('charge'); if (BEATS.includes(p.st)) foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); }
  const picture = AP => {
    const W = SW.W, H = SW.H, FL = 112, GR = ['#0b0a0d', '#2a272d', '#57514f', '#8a8172', '#b8ab90', '#e4dccb', '#fffdf0'];
    // the painted set: a sky in bands, a moon of tin, mountains of cardboard, boards for a floor (it is shown at twice its size, like a close camera)
    const set = night => TH.pic('yingset' + (night ? 1 : 0), 240, 136, c => {
      const B = night ? ['#08070a', '#100f13', '#1a181e', '#26242a', '#35302f', '#4a443f'] : ['#26242a', '#3a363b', '#524c4c', '#6f675e', '#8d8372', '#ada087']; for (let i = 0; i < 6; i++) { rect(c, B[i], -120, -68 + i * 19, 240, 20); if (i) for (let x = -120; x < 120; x += 2) { rect(c, B[i], x, -70 + i * 19, 1, 1); rect(c, B[i], x + 1, -69 + i * 19, 1, 1); } }
      if (night) for (let i = 0; i < 46; i++) rect(c, i % 3 ? '#8a8172' : '#fffdf0', -118 + h2(i, 2) * 236, -66 + h2(i, 6) * 74, i % 7 ? 1 : 2, 1);
      const mx = night ? -4 : 62, my = night ? -26 : -34, mr = night ? 33 : 18; art.disc(c, '#0b0a0d', mx, my, mr + 1); art.disc(c, '#b8ab90', mx, my, mr); art.disc(c, '#fffdf0', mx - mr * 0.1, my - mr * 0.12, mr * 0.88); for (const [x, y, r] of [[0.3, 0.2, 0.2], [-0.35, 0.35, 0.14], [0.05, -0.42, 0.12], [-0.4, -0.2, 0.1], [0.45, -0.25, 0.09]]) { art.disc(c, '#cabfa6', mx + x * mr, my + y * mr, r * mr); }
      const hills = (f, col, edge) => { for (let x = -120; x < 120; x += 3) { const h = R(f(x)); rect(c, '#0b0a0d', x, 44 - h - 2, 3, 2); rect(c, edge, x, 44 - h, 3, 2); rect(c, col, x, 46 - h, 3, h); } };
      hills(x => 40 + 15 * sin(x * 0.045 + 1.2) + 8 * sin(x * 0.13), night ? '#1a181e' : '#57514f', night ? '#57514f' : '#b8ab90'); hills(x => 20 + 9 * sin(x * 0.07 + 3) + 5 * abs(sin(x * 0.16)), night ? '#0b0a0d' : '#35302f', night ? '#35302f' : '#8a8172');
      rect(c, '#141317', -120, 44, 240, 26); rect(c, '#e4dccb', -120, 43, 240, 1); for (let i = -9; i < 10; i++) TH.line(c, i * 15, 44, i * 34, 70, 1, '#35302f'); rect(c, '#35302f', -120, 54, 240, 1);
    }, { outline: false });
    const drape = () => sc('yingdrape', 44, 142, 4, 4, S => { S.group(M.black, { sm: 1, sd: 5 }, () => { for (let i = 0; i < 5; i++) S.cap(i * 7, -2, 5, i * 5 - 1 + (i > 2 ? -4 : 0), 134, 4.4 - i * 0.4); }); S.group(M.pale, { sm: 0, sd: 6, z: 9 }, () => S.cap(-2, 92, 2.4, 22, 84, 2.4)); }, { edge: '#050408' });
    const jaws = () => sc('yingjaws', 260, 92, 130, 6, S => { S.group(M.dark, { sm: 2, sd: 5 }, () => { for (let i = 0; i < 9; i++) S.ell(-120 + i * 30, 4, 22, 15, 0); }); S.group(M.fur, { sm: 2, sd: 6, z: 4, dark: -0.5 }, () => { for (let i = 0; i < 8; i++) S.ell(-105 + i * 30, 12, 17, 10, 0); }); S.group(M.bone, { sm: 0, sd: 7, z: 10 }, () => { for (let i = 0; i < 8; i++) { const x = -105 + i * 30, l = i % 7 === 2 || i % 7 === 5 ? 80 : 50 + (i & 1) * 8; S.slab([[x - 14, 8], [x + 14, 8], [x + 1, l]], 5, 7); } }); }, { edge: '#050408' });
    const him = (ctx, T, x, y, o) => { const q = TH.snap(T); if (q) TH.stamp(ctx, q, x, y, CREAM, Object.assign({ d: -1 }, o)); };
    const big2 = (ctx, fn) => { ctx.save(); ctx.scale(2, 2); ctx.imageSmoothingEnabled = false; try { fn(); } finally { ctx.restore(); } };
    // the borders of the strip, the scratches, the grain, the lamp that is never quite steady
    function over(ctx, s) {
      const a = ctx.globalAlpha, j = (s % 9 === 4 ? 9 : 0) + (s >> 1) * 5; ctx.globalAlpha = [0, 0.12, 0.03, 0.2, 0.06][(s >> 1) % 5]; rect(ctx, '#000000', 0, 0, W, H); ctx.globalAlpha = 0.34; for (let i = 0; i < 110; i++) rect(ctx, i & 1 ? '#ffffff' : '#000000', h2(i, s) * W, h2(i, s + 50) * H, 2 - (i % 3 === 0 ? 1 : 0), 2);
      ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { const x = 40 + h2(i, s >> 2) * 400; rect(ctx, i ? '#fffdf0' : '#0a0608', x + sin(s + i), h2(i, s >> 1) * 120 - 40, 1, 170); } if (s % 13 < 3) { const x = 60 + h2(s / 13 | 0, 9) * 360, y = 30 + h2(s / 13 | 0, 4) * 200; for (let i = 0; i < 9; i++) rect(ctx, '#0a0608', x + sin(i * 0.8) * 7, y + i * 3, 2, 3); } ctx.globalAlpha = a;
      for (const x of [0, W - 26]) { rect(ctx, '#0a0608', x, 0, 26, H); for (let i = -1; i < 11; i++) { const y = i * 27 + j % 27; rect(ctx, '#fff6dc', x + 7, y, 12, 16); rect(ctx, '#cabfa6', x + 7, y + 13, 12, 3); } } for (const [x, d] of [[26, 1], [W - 26, -1]]) for (let i = 0; i < 6; i++) { const w = [16, 10, 6, 4, 2, 1][i]; for (const y of [i * 3, H - 3 - i * 3]) rect(ctx, '#0a0608', d > 0 ? x : x - w, y, w, 3); }
    }
    const iris = (ctx, x, y, r) => { for (let j = 0; j < H; j += 3) { const q = r * r - (j + 1 - y) * (j + 1 - y), w = q > 0 ? Math.sqrt(q) : 0; if (!w) { rect(ctx, '#0a0608', 0, j, W, 3); continue; } rect(ctx, '#0a0608', 0, j, x - w, 3); rect(ctx, '#0a0608', x + w, j, W, 3); } };
    function board(ctx, s, L, sc2) {   // a card with words
      rect(ctx, '#0a0608', 0, 0, W, H); for (const [m, c] of [[42, '#cabfa6'], [47, '#6b645a']]) { rect(ctx, c, m, m * 0.62, W - 2 * m, 1); rect(ctx, c, m, H - m * 0.62, W - 2 * m, 1); rect(ctx, c, m, m * 0.62, 1, H - 2 * m * 0.62); rect(ctx, c, W - m, m * 0.62, 1, H - 2 * m * 0.62 + 1); }
      for (const [x, d] of [[42, 1], [W - 42, -1]]) for (const [y, e] of [[26, 1], [H - 26, -1]]) { art.disc(ctx, '#cabfa6', x + d * 9, y + e * 9, 7); art.disc(ctx, '#0a0608', x + d * 9, y + e * 9, 5); art.disc(ctx, '#cabfa6', x + d * 9, y + e * 9, 2); } for (const e of [-1, 1]) { const y = H / 2 + e * 62; rect(ctx, '#cabfa6', W / 2 - 60, y, 120, 1); for (let i = 0; i < 4; i++) rect(ctx, '#efe6cc', W / 2 - 3 + i, y - 3 + i, 7 - i * 2, 1), rect(ctx, '#efe6cc', W / 2 - 3 + i, y + 3 - i, 7 - i * 2, 1); }
      L.forEach((t, i) => { const y = H / 2 - (L.length * 8 * sc2 + (L.length - 1) * 12) / 2 + i * (8 * sc2 + 12); SW.text(ctx, t, W / 2 + (s & 4 ? 1 : 0), y, '#fffdf0', { align: 'center', scale: sc2 }); });
    }
    const NUM = { 3: ['..######..', '.########.', '###....###', '##......##', '........##', '.......###', '...#####..', '...#####..', '.......###', '........##', '##......##', '###....###', '.########.', '..######..'], 2: ['..######..', '.########.', '###....###', '##......##', '........##', '.......###', '......###.', '.....###..', '....###...', '...###....', '..###.....', '.###....##', '##########', '##########'], 1: ['....###...', '...####...', '..#####...', '.######...', '.##.###...', '....###...', '....###...', '....###...', '....###...', '....###...', '....###...', '....###...', '.########.', '.########.'] };
    function leader(ctx, s) {   // 3, 2, 1
      const n = 3 - floor((s - LEAD) / 3), u = ((s - LEAD) % 3) / 3, c = ['#9b9280', '#cabfa6', '#8a8172'][s % 3]; rect(ctx, c, 0, 0, W, H); ctx.fillStyle = '#5a534a'; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); for (let i = 0; i <= 12; i++) { const a = -PI / 2 + (u + 0.33) * PI * 2 * i / 12; ctx.lineTo(R(W / 2 + cos(a) * 300), R(H / 2 + sin(a) * 300)); } ctx.closePath(); ctx.fill();
      rect(ctx, '#0a0608', 0, H / 2 - 1, W, 2); rect(ctx, '#0a0608', W / 2 - 1, 0, 2, H); for (const r of [84, 98]) { TH.oval(ctx, W / 2, H / 2, r, r, '#0a0608', 5); TH.oval(ctx, W / 2, H / 2, r, r, '#fffdf0', 2); } for (const [o, c2] of [[5, '#cabfa6'], [0, '#0a0608']]) NUM[n].forEach((r, j) => { for (let i = 0; i < 10; i++) if (r[i] === '#') rect(ctx, c2, W / 2 - 40 + i * 8 + o, H / 2 - 56 + j * 8 + o * 0.6, 8, 8); });
    }
    const back = (ctx, night) => TH.put(ctx, set(night), 120, 68, 1), sides = ctx => { shown(ctx, drape(), 13, 0, 1, 0); shown(ctx, drape(), 227, 0, -1, 0); };
    function act(ctx, s, p, T) {
      if (s < RAIL) {   // the General
        const i = min(9, s - SILENT), hit = s >= 43, m = s - 43, x = hit ? 152 + m * 7 : 146; back(ctx); if (T) him(ctx, T, x, FL - (hit ? 26 * sin(min(1, m / 6) * PI * 0.6) : 0), { rot: hit ? 0.2 * m : 0 }); halberdier(ctx, 82 + min(4, i) * 3, FL, 1, s, 0.95, i < 2 ? 2 : 1, CUT[i]); if (i >= 4 && i < 9) sweepArc(ctx, 92 + 28, FL - 53, 1, 84, CUT[max(1, i - 3)], CUT[i], i < 7 ? 15 : 8); if (hit && m < 5) star(ctx, 148, FL - 26, 46 - m * 7, s); return sides(ctx);
      }
      if (s < CAT) {   // the train
        const tip = -2 + (s - RAIL) * 48, x = max(142, tip + 4); back(ctx); train(ctx, tip - 28, FL, 1, (s - RAIL) * 14, s, 1.02, 2); if (T && s < 57) him(ctx, T, x, FL - 10 - (s > 52 ? 8 : 0), { rot: s > 52 ? 0.6 : 0 }); TH.rush(ctx, 240, FL - 8, 1, s, 16, '#fff6dc', { len: 90, h: 96, far: 240 }); if (s >= 52 && s < 57) star(ctx, x, FL - 28, 50 - (s - 52) * 6, s); return sides(ctx);
      }
      if (s < CARD) {   // the tiger
        back(ctx); if (s < 63) { shown(ctx, leap(1), -70 + (s - CAT) * 46, 66 - 10 * sin((s - CAT) / 4 * PI), 1, s); if (T) him(ctx, T, 176, FL, {}); } else { const q = sin(s * 1.5) * 9, x = 96 + q, y = 56 + abs(q) * 0.6, o = s < 65 ? 1 : 0.25; shown(ctx, tigerHead(1.72, o), x, y, 1, s); if (T) him(ctx, T, x + 52, y + 32, { rot: 1.4 + q * 0.03 }); shown(ctx, tigerHead(1.72, o, 'u'), x, y, 1, s); if (s < 68) star(ctx, x + 50, y + 10, 40 - (s - 63) * 6, s); }
      }
    }
    const CUT = [-0.7, -0.95, -0.5, 0.6, 1.8, 2.05, 2.15, 2.12, 2.1, 2.08];   // the halberd is down when the light goes up
    const star = (ctx, x, y, r, s) => { if (r < 6) return; TH.star(ctx, x, y, r * 0.34, r * 1.14, 9, s, '#0a0608'); TH.star(ctx, x, y, r * 0.28, r, 9, s, '#fffdf0'); };
    // it comes up behind the mountains, goes once across the moon, and then it has seen him
    const way = u => { const K = [[-44, 122], [4, 88], [58, 52], [122, 46], [180, 62], [176, 96], [122, 98], [74, 76], [90, 42], [150, 32], [262, 44]], f = max(0, min(K.length - 1.001, u)), i = floor(f), t = f - i, a = K[max(0, i - 1)], b = K[i], c = K[i + 1], d = K[min(K.length - 1, i + 2)], g = n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); return [g(0), g(1)]; };
    function dragonAct(ctx, s, T) {
      if (s < DIVE) { const u = (s - WAKES) / (DIVE - WAKES), v = 1 + u * 5.2, P = []; back(ctx, true); for (let i = 0; i < 34; i++) { const w = v - i * 0.17; if (w < 0) break; P.push(way(w)); } if (T) him(ctx, T, 196, FL, { d: -1 }); if (P.length > 2) { body(ctx, P, P[0][0] > P[2][0] ? 1 : -1, 0.86, s); const d = P[0][0] >= P[2][0] ? 1 : -1, a = Math.atan2((P[0][1] - P[2][1]) * d, (P[0][0] - P[2][0]) * d); ctx.save(); ctx.translate(R(P[0][0]), R(P[0][1])); ctx.rotate(R(a * d * 6) / 6 * 0.8); shown(ctx, dragonHead(0.8, 0.5), 0, 0, d, s); ctx.restore(); } if (s < WAKES + 5) iris(ctx, 120, 42, 10 + (s - WAKES) * 26); return sides(ctx); }
      if (s < BITE - 1) { const u = (s - DIVE) / (BITE - DIVE); rect(ctx, '#08070a', 0, 0, 240, 135); for (let i = 0; i < 40; i++) { const l = 20 + h2(i, 3) * 60, x = 240 - ((h2(i, 8) * 300 + s * 26) % 320); rect(ctx, i % 4 ? '#35302f' : '#8a8172', x, h2(i, 5) * 135, l, 1); } rect(ctx, '#141317', 0, FL, 240, 24); rect(ctx, '#e4dccb', 0, FL - 1, 240, 1); if (T) him(ctx, T, 206, FL, { d: -1 }); shown(ctx, dragonHead(1.5, 0.5 + min(0.5, u)), lerp(-40, 92, ease(u)), 62 + 3 * sin(s), 1, s); return; }
      const u = c1((s - BITE + 1) / 4); rect(ctx, '#08070a', 0, 0, 240, 135); if (T) him(ctx, T, 120, 86, { sx: 1, rot: 0.2 }); const y = lerp(-62, 6, inn(u)); shown(ctx, jaws(), 120, y, 1, s); shown(ctx, jaws(), 120, 135 - y, -1, s, 1, 1, -1);
    }
    // the film burns: outside the hole the card, inside the world as it is
    function burn(ctx, s, x, y, draw2) {
      const n = s - HOT, r = n < 0 ? 0 : s < FIN ? 4 + n * n * 0.42 : 46 + (s - FIN) * 7 + (s - FIN) * (s - FIN) * 0.55, E = [], edge = (j, k) => (h2(j >> 2, 3 + k) * 0.5 + h2(j >> 1, 7 + k) * 0.3 + 0.2 * sin(j * 0.2 + s * 0.4 + k)) * min(26, 4 + r * 0.24); for (let j = 0; j < H; j += 2) { const q = r * r - (j + 1 - y) * (j + 1 - y); if (q <= 0) { E.push([j, x, x]); continue; } const w = Math.sqrt(q); E.push([j, min(x, x - w + edge(j, 0)), max(x, x + w - edge(j, 4))]); }
      ctx.save(); ctx.beginPath(); for (const [j, a, b] of E) { if (b - a < 1) ctx.rect(0, j, W, 2); else { if (a > 0) ctx.rect(0, j, a, 2); if (b < W) ctx.rect(b, j, W - b, 2); } } ctx.clip(); draw2(); ctx.restore(); if (s < FIN) for (const [j, a, b] of E) if (b - a >= 1) rect(ctx, '#fffdf0', a, j, b - a, 2);
      const band = min(1, r / 40); for (const [o, w, c] of [[-13, 7, '#2a100a'], [-7, 5, '#8a2c12'], [-3, 4, '#ff8a2a'], [0, 3, '#fff2c0']]) for (const [j, a, b] of E) { if (b - a < 1) continue; const f = 0.7 + 0.5 * h2(j >> 1, s >> 1); rect(ctx, c, a + (o - w * 0) * band * f, j, w * band * f + 1, 2); rect(ctx, c, b - (o + w) * band * f, j, w * band * f + 1, 2); }
    }
    return {
      len: LEN, fin: FIN, bu: 108, own: 126, cu0: 10, cu1: 30, c: ['#fff6dc', '#e0343c', '#2a0a10', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 0, -14], [10, 2.5, 1, 'hero', 2, -20], [LEAD - 1, 2.6, 1, 'hero', 2, -20], [LEAD, 1, 0, 'mid', 0, 0, 'cut'], [FIN - 6, 1.2, 0, 'target', 0, -16, 'cut'], [FIN + 14, 1.3, 0.5, 'target', 0, -14], [FIN + 30, 1.1, 0.3, 'hero'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 9, to: 31, c1: '#e0343c', c2: '#2a0a10', tag: 'THE THORN KING', glyph(ctx, x, y, t) { art.disc(ctx, '#fff6dc', x, y, 11); art.disc(ctx, '#e0343c', x, y, 9); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + t * 0.12; art.disc(ctx, '#2a0a10', x + cos(a) * 5, y + sin(a) * 5, 3); } rect(ctx, '#ffffff', x - 1, y - 1, 3, 3); } }),
      every(s, { p }) {
        const q = st(p); q.work = 3; if (p.onGround) { q.stand = 3; if (!q.at) q.at = [p.x - p.face * 15, p.y]; } if (s === 1) q.at = p.onGround ? [p.x - p.face * 15, p.y] : null;
        if (s >= LEAD && s < SILENT && (s - LEAD) % 3 === 0) sfx('select'); if (s === 41) sfx('swing'); if (s === 43) { sfx('heavy'); fx.shake(6, 8); AP.stop(3); } if (s === RAIL) sfx('roar'); if (s === 52) { sfx('explode'); fx.shake(8, 10); AP.stop(3); } if (s === 56) sfx('heavy'); if (s === CAT) sfx('roar'); if (s === 64) { sfx('heavy'); fx.shake(7, 9); AP.stop(4); } if (s === CARD) sfx('select');
        if (s === WAKES) sfx('charge'); if (s === WAKES + 8) sfx('roar'); if (s === DIVE) { sfx('roar'); sfx('dash'); } if (s === BITE + 2) { sfx('explode'); sfx('heavy'); fx.shake(12, 16); AP.stop(5); } if (s === HOT) sfx('zap'); if (s === HOT + 6) sfx('burst');
      },
      build() {},
      finish({ cx, cy, gy, p }) {
        const q = p && st(p); AP.stop(10); fx.shake(17, 28); sfx('explode'); sfx('heavy'); sfx('perfect'); AP.bits(cx, cy, 44, { cols: ['#fff2c0', '#ff8a2a', '#e0343c', '#fff6dc'], sp: 6, sz: 3, grav: 0.16, life: 50, up: 2.6 }); if (q) q.reel = 0;
        AP.fx({ x: cx, y: gy, life: 52, draw(ctx, o, x, y, t) {   // the lamp itself: all of its light at once, and the film goes up in it
          const n = t * 52, k = n < 4 ? 1 : 1 - ease((n - 4) / 24); if (k > 0) for (const [w, c] of [[46, '#8a2c12'], [40, '#ff8a2a'], [32, '#fff2c0'], [22, '#ffffff']]) for (let i = 0; i < 28; i++) { const q2 = w * k * (0.86 + 0.14 * sin(i * 1.3 - n)) + (i < 4 ? (4 - i) * 8 * k : 0); rect(ctx, c, x - q2, y - 10 - i * 10, q2 * 2, 10); }
          for (let i = 0; i < 6; i++) { const a = -PI * (0.12 + 0.76 * i / 5), v = 20 + n * (3.6 + h2(i, 4) * 2), X = x + cos(a) * v, Y = y - 20 + sin(a) * v * 0.9 + n * n * 0.03, P = []; if (n > 34 + h2(i, 6) * 14) continue; for (let j = 0; j < 9; j++) P.push([X + (j - 4) * 5 * cos(a + 1.2) + sin(j * 0.9 + n * 0.3) * 4, Y + (j - 4) * 5 * sin(a + 1.2) + cos(j * 0.8 + n * 0.3) * 4]); strip(ctx, P, 9, R(n * 3), { edge: '#2a0a06' }); const e = P[0]; art.disc(ctx, '#ff8a2a', e[0], e[1], 5); art.disc(ctx, '#fff2c0', e[0], e[1], 3); }
        } }); fx.dust(cx, gy, 18); fx.ring(cx, cy, '#fff2c0', 10, 96, 18); fx.ring(cx, cy, '#ff8a2a', 6, 66, 24);
      },
      pose(s) { return s < FIN + 16 ? crank(s) : s < FIN + 38 ? ['cheer', 0] : ['idle', (s >> 4) % 2]; },
      look(s, { p, T }) {
        const L = {}, WARM = [() => lit(general(0.95, 2), 0), () => lit(general(0.95, 1), 0), () => lit(engine(1.02), 0), () => lit(wagon(1.02), 0), () => lit(tender(1.02), 0), () => lit(leap(1), 0), () => lit(tigerHead(1.72, 1), 0), () => lit(tigerHead(1.72, 1, 'u'), 0), () => lit(tigerHead(1.72, 0.25), 0), () => lit(tigerHead(1.72, 0.25, 'u'), 0), () => lit(dragonHead(0.8, 0.5), 0), () => lit(dragonHead(1.5, 0.5), 0), () => lit(dragonHead(1.5, 1), 0), () => lit(jaws(), 0), () => set(false), () => set(true), () => lit(drape(), 0)];
        if (s >= 11 && s < LEAD) L.draw = () => { const f = WARM[s - 11]; if (f) f(); };   // (the great pictures are made while nobody misses the time)
        const card = ctx => { board(ctx, s, ['THE END'], 4); over(ctx, s); };
        if (s >= LEAD && s < HOT) L.draw = ctx => { if (s < SILENT) leader(ctx, s); else if (s < CARD) big2(ctx, () => act(ctx, s, p, T)); else if (s < WAKES) board(ctx, s, ['AND LO!', 'THE DRAGON WAKES.'], 3); else if (s < END) big2(ctx, () => dragonAct(ctx, s, T)); else return card(ctx); if (s >= SILENT && s < SILENT + 1 || s === RAIL || s === CAT) rect(ctx, '#fffdf0', 0, 0, W, H); over(ctx, s); };
        else if (s >= HOT && s < FIN + 24) L.draw = (ctx, o) => { const x = s < FIN || !o || o.fxp === undefined ? W / 2 : o.fxp, y = s < FIN || !o || o.fyp === undefined ? H / 2 : o.fyp - 14; burn(ctx, s, R(x), R(y), () => card(ctx)); };
        if (s === 43 || s === 52 || s === 64) L.impact = 'ink'; if (s === BITE + 2 || s === BITE + 3) L.impact = 'neg'; if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'ink'; else if (s > FIN + 3 && s < FIN + 15) { L.lines = 30; L.lineCol = '#fff2c0'; } return L;
      }
    };
  };

  TH.hero('ying', {
    hero: { name: 'Ying', alias: 'The Projectionist', title: 'Projectionist of the Lantern Hollow', energy: 'Footage', color: '#e0343c', colorHi: '#fff6dc', element: 'Film', sig: 'The Tiger', combo: 'fist', route: 'kael', pitch: 1.12, trait: 'sixteenframes', blurb: 'When the crank stops, the picture stops.\nShe has never let it stop.' },
    style: { name: 'reelwork', def: { c: ['#efe6cc', '#ffffff', '#3a2820'], shape: 'shard', g: 0.04, spd: 1.7, life: 17, drag: 0.93 } },
    moves: {
      u: { id: 'ying_lash', name: 'Film Lash', dmg: 17, desc: 'A loop of film cracks like a whip, winds round them and pulls.', cast: lash },
      su: { id: 'ying_cut', name: 'Jump Cut', dmg: 17, desc: 'One frame is missing. She is behind them, and it hurts.', cast: cut },
      i: { id: 'ying_train', name: 'The Train', dmg: 36, desc: 'A steam engine comes out of the light, takes them along and does not stop.', cast: train_ },
      si: { id: 'ying_general', name: 'The General', dmg: 48, desc: 'An old guard steps out in front of her. He takes one blow and gives one back.', cast: general_ },
      sig: { id: 'ying_tiger', name: 'The Tiger', dmg: 52, desc: 'It leaps out of the light and does not let go.', cast: tiger },
      ult: { id: 'last_reel', name: 'The Last Reel', dmg: 5, desc: 'The fight becomes an old silent film. The Dragon swallows the enemy, and the film burns through from the middle.', fn: lastReel }
    },
    mode: ['feature_form', 'Double Feature', 'Every picture comes twice.'], awaken: ['premiere', 'Premiere', 'Awakening: +40% damage and super armour for 15 s. The whole cast is out at once: every skill brings a second picture with it.'], trait, fin, draw, film: picture,
    lines: [['And the curtain falls.', 'そして、幕が下りる。', 'Y cae el telón.', '大幕落下。'], ['Applause, please.', '拍手をどうぞ。', 'Aplausos, por favor.', '请鼓掌。'], ['Every story needs a lamp.', 'どんな物語にも灯りがいる。', 'Toda historia necesita una lámpara.', '每个故事都需要一盏灯。']],
    rig: { head: 'ying', sc: 0.98, limb: 3, bulk: 5, weapon: 'yinghand', c: { skin: '#d8a078', hair: '#241c30', top: '#d02838', arm: '#b81c2e', fore: '#b81c2e', hand: '#1a1418', pants: '#1c1822', boots: '#2c2430', belt: '#d8a94c', chest: '#1a1418', trail: '#241c30', acc: '#ff4a54', white: '#ffffff', eye: '#1a1018' } }, borrow: 'kael',
    look: {
      kinds: '--RCG', chain: 'jab whip heel slam', matter: 'band', form: 'spokes', swing: 'fan', pose: 'bow', weight: '11132', ultForm: 'shatter', bal: [1.45, 1.25],
      motifs: { ying_lash: 'slash', ying_cut: 'blink', ying_train: 'dash', ying_tiger: 'dive' },
      // a reel: a wheel with three holes and its hub, and the end of the film running out of it
      emblem: [[2, TH.di(10.5, -1, -1), TH.di(2.9, -1, -6.4), TH.di(2.9, 3.7, 1.7), TH.di(2.9, -5.7, 1.7)], [4, TH.di(1.5, -1, -1)], [3, TH.po('-1,9.4 13,9.4 13,13.4 -1,13.4'), TH.po('1,10.6 3,10.6 3,12.2 1,12.2'), TH.po('5,10.6 7,10.6 7,12.2 5,12.2'), TH.po('9,10.6 11,10.6 11,12.2 9,12.2')]],
      own: { 2: ['metal', '#c8963e'], 3: ['lacquer', '#e0343c'], 4: ['glow', '#fff6dc'] }, debris: [['card', 'lacquer', '#3a3238'], ['gear', 'gold', '#d8a94c'], ['ringlet', 'cloth', '#efe6cc']],
      stage: { em: 'lantern', sk: 'curtains', dr: 'mote', top: '#12060a', hor: '#7a1c28', open: 'iris' }, blow: { a: 'rays', b: 'slits', z: 1 },
      throws: { 4: THROW }, grabs: { filmTiger: GRAB }, words: ['CLOSE-UP', 'AND LO!', 'THE DRAGON WAKES.', 'THE END']
    },
    tr: {
      'The Projectionist': ['La Proyeccionista', '放映师'], 'Projectionist of the Lantern Hollow': ['Proyeccionista de la Hondonada de los Faroles', '灯谷的放映师'], 'Footage': ['Metraje', '胶片'], 'Film': ['Cine', '胶片'],
      'When the crank stops, the picture stops.': ['Cuando para la manivela, para la imagen.', '摇柄一停，画面就停。'], 'She has never let it stop.': ['Nunca la ha dejado parar.', '她从没让它停过。'],
      'Film Lash': ['Látigo de Película', '胶片鞭'], 'A loop of film cracks like a whip, winds round them and pulls.': ['Un lazo de película restalla como un látigo, los enrolla y tira.', '一圈胶片像鞭子般抽出，缠住敌人往回拉。'],
      'Jump Cut': ['Salto de Imagen', '跳切'], 'One frame is missing. She is behind them, and it hurts.': ['Falta un fotograma. Ella está detrás, y duele.', '少了一格画面。她已在敌人背后，而且很疼。'],
      'The Train': ['El Tren', '火车'], 'A steam engine comes out of the light, takes them along and does not stop.': ['Una locomotora sale de la luz, se los lleva y no se detiene.', '一台蒸汽机车从光里冲出，带着敌人一路不停。'],
      'The General': ['El General', '将军'], 'An old guard steps out in front of her. He takes one blow and gives one back.': ['Un viejo guardia se planta ante ella. Recibe un golpe y devuelve otro.', '一位老卫士站到她身前，挨一击，还一击。'],
      'The Tiger': ['El Tigre', '猛虎'], 'It leaps out of the light and does not let go.': ['Salta de la luz y no suelta.', '它从光里跃出，咬住就不松口。'],
      'The Last Reel': ['El Último Carrete', '最后一卷'], 'THE LAST REEL': ['EL ÚLTIMO CARRETE', '最后一卷'], 'Double Feature': ['Doble Función', '双片连映'], 'Every picture comes twice.': ['Cada imagen sale dos veces.', '每个画面都放两遍。'], 'Premiere': ['Estreno', '首映'],
      'Awakening: +40% damage and super armour for 15 s. The whole cast is out at once: every skill brings a second picture with it.': ['Despertar: +40% de daño y superarmadura durante 15 s. Todo el reparto sale a la vez: cada habilidad trae una segunda imagen.', '觉醒：15秒内伤害+40%并获得霸体。全体演员同时登场：每个技能都会带来第二个画面。'],
      'CLOSE-UP': ['PRIMER PLANO', '特写'], 'AND LO!': ['¡Y HE AQUÍ!', '看哪！'], 'THE DRAGON WAKES.': ['EL DRAGÓN DESPIERTA.', '龙醒了。'], 'THE END': ['FIN', '剧终']
    },
    ultTr: ['El combate se vuelve una vieja película muda. El Dragón se traga al enemigo, y la película se quema desde el centro.', '战斗变成一部老默片。龙吞下敌人，胶片从正中烧穿。']
  });
  art.HEADS.ying = ['...hhh.....', '...mmm.....', '..hhhhhhh..', '.hhhhhhhhh.', '.hhhhhhhhh.', '.hhhsswesh.', '.hhhsswess.', '.hhhssssss.', '.HhhSswws..', '..hhSsss...'];   // a short black bob, a small knot tied in red, wide eyes and a grin for the last row
  TH.sheet(() => art.bake('ying_aw', { head: 'ying', sc: 1.0, limb: 3, bulk: 6, weapon: 'yinghand', outline: '#4a0a14', trailLen: 4, c: { skin: '#efe6cc', hair: '#141317', top: '#fffdf0', topD: '#b8ab90', arm: '#fffdf0', fore: '#cabfa6', hand: '#1a1418', pants: '#26242a', boots: '#0b0a0d', belt: '#e0343c', chest: '#e0343c', trail: '#141317', acc: '#e0343c', white: '#ffffff', eye: '#060508' } }, 'hero'));
})();
