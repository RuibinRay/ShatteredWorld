'use strict';
// Shattered Worlds — Glitch, the Girl in the Screens (The Thorn King). She is a picture on a screen, and half of it is broken:
// loose square pixels, rows that slip sideways, a blue-green and a pink edge that do not sit on her. Everything she throws
// is something an old computer shows you: windows with a title bar and an X, a loading bar, a giant white arrow, a dotted
// selection box, dead pixels. Flat, square, hard-edged, large: nothing round, nothing glowing.
//   U       Error: a window flies out and leaves copies of itself behind, as a window does when the computer hangs     (long range)
//   S+U     Lag: you hit the picture of where she was; she is somewhere else, and her answer is still loading            (counter)
//   I       Drag and Drop: a giant arrow draws a dotted box round you, carries you off and lets go                        (grab)
//   S+I     Corrupt: a stream of broken squares; the last skill you used does not work for five seconds             (long range)
//   W+O     Copy, Paste: her last blow again, five times, each time a pasted copy a little further on                    (power)
//   S+O     Overwrite: every second hit is written twice
//   O       Full Resolution: no pixel is missing, she is fast, and every window opens a second one
//   W+I     Fatal Error: the fight was only a window; somebody closes it
//   always  the less health she has, the more of her is missing, and some blows go through the holes
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, later, rect, put } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, pow = Math.pow;
  const CY = '#30f0ff', MG = '#ff3ad8', WH = '#ffffff', INK = '#0b0c14', PALE = '#d8d4e8', DIM = '#8a84a8', SLATE = '#1c2034', VIO = '#7a5cff', RED = '#ff2a6a', BLUE = '#1634d8', NIGHT = '#0a1a80', BITS = [CY, MG, WH, INK, VIO, CY, MG, '#241c46'];
  const aw = p => p.awakeT > 0, over = p => p.modeT > 0, clampX = (z, x) => SW.clamp(x, 18, z.pw - 18), text = (ctx, s, x, y, c, o) => SW.text(ctx, s, x, y, c, Object.assign({ shadow: false }, o)), say = s => (SW.i18n ? SW.i18n.tr(s) : s);
  // the shared layers print a hero's emblem over whatever a skill hits; before a small blow of many this keeps the picture clear
  const hush = z => { const e = z.ents[0]; if (e) e._shAt = SW.frame; };
  // and the rings, stars and prints they add to a blow are taken away again: her blows have pictures of their own
  const tidy = n0 => { for (let i = fx.list.length - 1; i >= n0; i--) if (/^(r|s|AI|SHE|SHH|SHS|KPH)$/.test(fx.list[i].k)) fx.list.splice(i, 1); }, clean = (z, blow) => { const n0 = fx.list.length; hush(z); const r = blow(); if (r) tidy(n0); return r; };

  // ================= what a screen shows =================
  const xIcon = () => TH.pic('glitchx', 27, 27, c => { art.disc(c, MG, 0, 0, 10); art.disc(c, '#ff8ae8', -2, -3, 5); art.disc(c, MG, -1, -1, 6); c.fillStyle = WH; for (let i = -5; i <= 5; i++) for (const s of [1, -1]) c.fillRect(i - 1, i * s - 1, 3, 3); });
  // the cross of a close button, in a square of n pixels
  const cross = (ctx, x, y, n, w, c) => { ctx.fillStyle = c; const h = n / 2; for (let i = -h; i <= h; i += max(1, w / 3)) for (const s of [1, -1]) ctx.fillRect(R(x + i - w / 2), R(y + i * s - w / 2), R(w), R(w)); };
  // a window, its middle at (cx, cy). o { bar colour of the title, title, icon, ok a button, soft without content, old a copy that stayed behind }
  function win(ctx, cx, cy, w, h, o) {
    o = o || {}; w = R(w); h = R(h); const x = R(cx - w / 2), y = R(cy - h / 2), bar = o.bar || MG; if (w < 3 || h < 3) { rect(ctx, WH, x, y, max(1, w), max(1, h)); return; }
    if (!o.old) rect(ctx, '#05060c', x + 3, y + 4, w, h); rect(ctx, INK, x - 1, y - 1, w + 2, h + 2); rect(ctx, o.old ? DIM : PALE, x, y, w, h); rect(ctx, o.old ? PALE : WH, x, y, w, 1); rect(ctx, o.old ? PALE : WH, x, y, 1, h); rect(ctx, DIM, x + 1, y + h - 1, w - 1, 1); rect(ctx, DIM, x + w - 1, y + 1, 1, h - 1);
    if (h < 16 || w < 16) return; rect(ctx, bar, x + 2, y + 2, w - 4, 9); rect(ctx, TH.mix(bar, INK, 0.4), x + 2, y + 10, w - 4, 1); rect(ctx, o.fill || SLATE, x + 2, y + 12, w - 4, h - 14); rect(ctx, INK, x + 2, y + 12, w - 4, 1);
    for (let i = 0; i < 3; i++) { const bx = x + w - 9 - i * 8; if (bx < x + 6) break; rect(ctx, INK, bx - 1, y + 3, 8, 7); rect(ctx, i ? PALE : RED, bx, y + 3, 6, 6); if (i === 0) for (let j = 0; j < 4; j++) { rect(ctx, WH, bx + 1 + j, y + 4 + j, 1, 1); rect(ctx, WH, bx + 4 - j, y + 4 + j, 1, 1); } else if (i === 1) { rect(ctx, INK, bx + 1, y + 4, 4, 4); rect(ctx, PALE, bx + 2, y + 5, 2, 2); } else rect(ctx, INK, bx + 1, y + 7, 4, 1); }
    if (o.old) return; if (o.title && w > 58) text(ctx, o.title, x + 5, y + 2, WH, { shadow: TH.mix(bar, INK, 0.5) });
    const iy = y + 12 + (h - 14) / 2 - (o.ok ? 6 : 0); if (o.icon && h > 34) { put(ctx, xIcon(), x + min(20, w / 2), iy, 1); for (let i = 0; i < 3; i++) if (w > 56) rect(ctx, i ? '#8a90b4' : WH, x + 36, iy - 7 + i * 6, (w - 46) * [1, 0.8, 0.5][i], 2); }
    if (o.ok) { rect(ctx, INK, x + w / 2 - 15, y + h - 14, 30, 10); rect(ctx, PALE, x + w / 2 - 14, y + h - 13, 28, 8); rect(ctx, WH, x + w / 2 - 14, y + h - 13, 28, 1); text(ctx, 'OK', x + w / 2, y + h - 13, INK, { align: 'center' }); }
  }
  // the bar that fills in blocks: k 0-1
  function bar(ctx, cx, y, w, k, c) { const x = R(cx - w / 2), n = floor((w - 4) / 6); rect(ctx, INK, x - 1, y - 1, w + 2, 11); rect(ctx, PALE, x, y, w, 9); rect(ctx, INK, x + 1, y + 1, w - 2, 7); for (let i = 0; i < n; i++) if (i < k * n) { rect(ctx, c || CY, x + 3 + i * 6, y + 2, 5, 5); rect(ctx, WH, x + 3 + i * 6, y + 2, 5, 1); } }
  // eight squares, one of them lit: it is thinking
  const wait = (ctx, x, y, r, t, s) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4, k = ((floor(t / 3) - i) % 8 + 8) % 8; rect(ctx, INK, x + cos(a) * r - s / 2 - 1, y + sin(a) * r - s / 2 - 1, s + 2, s + 2); rect(ctx, k === 0 ? WH : k < 3 ? CY : '#2a5a78', x + cos(a) * r - s / 2, y + sin(a) * r - s / 2, s, s); } };
  // the arrow: tip at (x, y), n times its first size
  const AR = [[0, 0], [0, 36], [8, 28], [14, 42], [21, 39], [15, 26], [27, 26]];
  const arrowP = (c, k) => TH.pic('glitcharrow' + c + k, 84 * k / 1.5, 100 * k / 1.5, g => { g.fillStyle = c; g.beginPath(); AR.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](R((x - 13) * k), R((y - 21) * k))); g.closePath(); g.fill(); if (c === WH) { g.fillStyle = '#b8b4d0'; g.beginPath(); [[8, 28], [14, 42], [21, 39], [18, 33], [14, 38]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](R((x - 13) * k), R((y - 21) * k))); g.closePath(); g.fill(); } }, c === WH ? { outline: INK } : { outline: false });
  const arrow = (ctx, x, y, k, e) => { k = k || 1.5; const X = x + R(13 * k), Y = y + R(21 * k); if (e !== 0) { put(ctx, arrowP(CY, k), X - (e || 3), Y, 1); put(ctx, arrowP(MG, k), X + (e || 3), Y + 1, 1); } put(ctx, arrowP(WH, k), X, Y, 1); };
  // the dotted box, its dots walking; h: with handles, f: with a pale inside
  function ants(ctx, x0, y0, x1, y1, t, h, f) {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1); if (f) { const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.24; rect(ctx, CY, x0, y0, x1 - x0, y1 - y0); ctx.globalAlpha = a; }
    const per = 2 * (x1 - x0 + y1 - y0), w = x1 - x0, H = y1 - y0; rect(ctx, INK, x0 - 1, y0 - 1, w + 3, 3); rect(ctx, INK, x0 - 1, y1 - 1, w + 3, 3); rect(ctx, INK, x0 - 1, y0 - 1, 3, H + 3); rect(ctx, INK, x1 - 1, y0 - 1, 3, H + 3); ctx.fillStyle = WH;
    for (let q = -(floor(t / 2) % 8); q < per; q += 8) for (let j = max(0, q); j < q + 5; j++) { if (j >= per) break; let X, Y; if (j < w) { X = x0 + j; Y = y0; } else if (j < w + H) { X = x1; Y = y0 + j - w; } else if (j < 2 * w + H) { X = x1 - (j - w - H); Y = y1; } else { X = x0; Y = y1 - (j - 2 * w - H); } ctx.fillRect(X, Y, 1, 1); }
    if (h) for (const [X, Y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]]) { rect(ctx, INK, X - 3, Y - 3, 7, 7); rect(ctx, WH, X - 2, Y - 2, 5, 5); }
  }
  // a square that is not filled
  const frameSq = (ctx, x, y, s, w, c, sy) => { const h = s * (sy || 1); rect(ctx, c, x - s, y - h, s * 2, w); rect(ctx, c, x - s, y + h - w, s * 2, w); rect(ctx, c, x - s, y - h, w, h * 2); rect(ctx, c, x + s - w, y - h, w, h * 2); };
  const bit = (ctx, x, y, s, c) => { x = R(x / 2) * 2; y = R(y / 2) * 2; if (s > 3) rect(ctx, c === INK ? '#3a3e5c' : INK, x - 1, y - 1, s + 2, s + 2); rect(ctx, c, x, y, s, s); };
  // the broken ground and the thud of js/heft.js belong to the one blow of a skill that is heavy, not to its first
  let smash = -9; TH.FORM2 = Object.assign(TH.FORM2 || {}, { glitch: { on: () => smash === SW.frame, kinds: 'RCGRP', weight: '33333' } });   // (js/thorn/thorn-late.js reads it)
  // a blow as a screen shows it: a white square with the one it hit dark in it, two squares that do not sit on it, bars torn
  // out to both sides, then frames running outwards and loose squares falling. o { n squares, life, on, foe, seed, bare no white
  // square, small no frames, d the bars only fly that way }
  function bang(z, x, y, r, o) {
    o = o || {}; const sd = o.seed === undefined ? R(x * 3 + y) : o.seed, n = o.n || 18, life = o.life || 24;
    return show(z, x, y, life, (ctx, sx, sy, t) => {
      const k = t / life; if (o.on) sy -= 24;
      if (t < 9) { const e = t < 2 ? 1 : 1 - (t - 2) / 7; for (let i = 0; i < 9; i++) { const yy = sy + (i - 4) * r * 0.27 + (h2(i, sd) - 0.5) * 5, l = r * (1.2 + 1.7 * h2(i, sd + 2)) * (1.1 - 0.4 * e), hh = max(1, R((2 + 5 * h2(i, sd + 4)) * e)), ox = (h2(i, sd + 6) - 0.5) * r * 0.8, X = o.d ? sx + (o.d > 0 ? 7 : -7 - l * 1.7) + o.d * (1 - e) * 12 : sx - l + ox, w = o.d ? l * 1.7 : l * 2; rect(ctx, INK, X - 1, yy - 1, w + 2, hh + 2); rect(ctx, [CY, MG, WH][i % 3], X, yy, w, hh); } }
      if (t < 4 && !o.bare) { const q = r * (t < 2 ? 1 : 0.8); rect(ctx, CY, sx - q - 5, sy - q + 1, q * 2, q * 2); rect(ctx, MG, sx - q + 5, sy - q - 1, q * 2, q * 2); rect(ctx, WH, sx - q, sy - q, q * 2, q * 2); const f = o.foe && TH.foe(o.foe), s = f && TH.snap(f.p); if (s) TH.stamp(ctx, s, sx + f.p.x - (o.on ? o.on.x : x), (o.on ? sy + 24 : sy + f.p.y - y), INK); }
      else if (t < 17 && !o.small) { const u = out((t - 3) / 13), q = r * (0.9 + u * 1.3), w = max(1, R(4 * (1 - u))); frameSq(ctx, sx - 4, sy, q, w, CY, 0.86); frameSq(ctx, sx + 4, sy, q, w, MG, 0.86); frameSq(ctx, sx, sy, q, w, WH, 0.86); }
      for (let i = 0; i < n; i++) { if (k > 0.55 + 0.45 * h2(i, 5)) continue; const a = h2(i, sd + 1) * PI * 2, v = r * (0.8 + 1.7 * h2(i, sd + 3)), q = out(k * 1.2), s = max(2, R((3 + 7 * h2(i, 7)) * (1 - k * 0.8))); bit(ctx, sx + cos(a) * v * q, sy + sin(a) * v * q * 0.8 + k * k * 44 - (o.up || 0) * q, s, BITS[i % 5]); }
    }, o.on ? { on: o.on } : undefined);
  }
  // squares of her that come off and are gone; n of them from a body at (x, y)
  const crumbs = (z, x, y, n, d, o) => { const sd = R(x + y * 3); return show(z, x, y, 26, (ctx, sx, sy, t) => { const k = t / 26; for (let i = 0; i < n; i++) { if (k > 0.5 + 0.5 * h2(i, 3)) continue; const s = max(1, R((3 + 4 * h2(i, 8)) * (1 - k))), v = 10 + 46 * h2(i, sd); bit(ctx, sx + (h2(i, 5) - 0.5) * 20 + d * v * out(k), sy - 4 - h2(i, 9) * 42 + (h2(i, 4) - 0.4) * 16 * k, s, BITS[(i + sd) % 5]); } }, o); };
  // a copy of a piece of the real picture; the function that comes back draws parts of it somewhere else (torn rows)
  let T0 = null;
  function lens(ctx, x, y, w, h) {
    const cv = ctx.canvas, m = ctx.getTransform(), X = max(0, R(m.a * x + m.e)), Y = max(0, R(m.d * y + m.f)), W = min(cv.width, R(m.a * (x + w) + m.e)) - X, H = min(cv.height, R(m.d * (y + h) + m.f)) - Y; if (W < 4 || H < 4) return null;
    if (!T0) T0 = document.createElement('canvas'); if (T0.width < W) T0.width = W; if (T0.height < H) T0.height = H; const c = T0.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(cv, X, Y, W, H, 0, 0, W, H); const x0 = (X - m.e) / m.a, y0 = (Y - m.f) / m.d;
    return (u, v, a, b, dx, dy) => { const s0 = max(0, (u - x0) * m.a), t0 = max(0, (v - y0) * m.d), sw = min(W - s0, a * m.a), sh = min(H - t0, b * m.d); if (sw < 1 || sh < 1) return; ctx.imageSmoothingEnabled = false; ctx.drawImage(T0, s0, t0, sw, sh, x0 + s0 / m.a + dx, y0 + t0 / m.d + (dy || 0), sw / m.a, sh / m.d); };
  }
  // the picture itself slips: rows of different height in (x, y, w, h), up to a pixels to the side
  function tear(ctx, x, y, w, h, a, sd) { const L = lens(ctx, x, y, w, h); if (!L) return; for (let i = 0, yy = y; yy < y + h; i++) { const b = 2 + floor(h2(i, sd) * h2(i, sd + 9) * 16), s = R((h2(i, sd + 3) - 0.5) * 2 * a); if (abs(s) > 1) { L(x, yy, w, min(b, y + h - yy), s, 0); if (i % 3 === 0) rect(ctx, i % 2 ? CY : MG, s > 0 ? x : x + w + s, yy, abs(s), 1); } yy += b; } }

  // ================= herself =================
  const frame = (anim, i, d, hd) => { const s = (hd && art.sheets.glitch_aw) || art.sheets.glitch, a = s.anims[anim] || s.anims.idle; return { s, f: a[min(i, a.length - 1)], d }; };
  // a picture of her with the two colours beside it. o { e how far, a, s size, how }
  const inked = (ctx, q, x, y, how, o) => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) TH.stamp(ctx, q, x + a, y + b, INK, o); TH.stamp(ctx, q, x, y, how, o); };
  const ghost = (ctx, q, x, y, o) => { o = o || {}; const e = o.e === undefined ? 3 : o.e, k = { a: o.a, sx: o.s || 1, sy: o.s || 1 }; TH.stamp(ctx, q, x - e, y, CY, k); TH.stamp(ctx, q, x + e, y, MG, k); TH.stamp(ctx, q, x, y, o.how || null, k); };
  // What is missing of her. lvl 0-2 by her health, k one of three flickers: rows slip, squares fall out of her back half and
  // hang behind her, and a line of each colour stands beside her where the picture does not fit. hd: nothing is missing, only the lines
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, LOOSE = [CY, MG, WH, VIO].map(rgb), EDGE = [rgb(CY), rgb(MG)];
  const broken = (lvl, k, hd) => im => {
    const w = im.width, h = im.height, d = im.data, a = new Uint8ClampedArray(d), b = new Uint8ClampedArray(d.length), at = (x, y) => (y * w + x) * 4, C = R(w / 2) + [1, 3, 5][lvl], sd = lvl * 31 + k * 7;
    let top = h, low = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[at(x, y) + 3]) { top = min(top, y); low = max(low, y); } if (low <= top) return;
    if (hd) b.set(a); else for (let y = top, i = 0; y <= low; i++) { const n = 2 + floor(h2(i, sd) * 5), s = h2(i, sd + 4) < [0.2, 0.34, 0.5][lvl] ? R((h2(i, sd + 6) - 0.6) * [5, 7, 10][lvl]) : 0; for (let j = 0; j < n && y <= low; j++, y++) for (let x = 0; x < w; x++) { const X = x - s; if (X >= 0 && X < w && a[at(X, y) + 3]) for (let q = 0; q < 4; q++) b[at(x, y) + q] = a[at(X, y) + q]; } }
    const dot = (x, y, s, c) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (x + i >= 0 && x + i < w && y + j >= 0 && y + j < h) { const q = at(x + i, y + j); b[q] = c[0]; b[q + 1] = c[1]; b[q + 2] = c[2]; b[q + 3] = 255; } }, loose = [], rim = []; for (let y = top; y <= low; y++) { let l = -1, r = -1; for (let x = 0; x < w; x++) if (b[at(x, y) + 3]) { if (l < 0) l = x; r = x; } if (l >= 0) rim.push([y, l, r]); }
    if (!hd) for (let y = top - top % 3; y <= low; y += 3) for (let x = (C % 3); x < C; x += 3) {
      const m = at(min(w - 1, x + 1), min(h - 1, y + 1)); if (!b[m + 3]) continue; const deep = c1((C - x) / 11), u = h2(x * 7 + y * 131, sd + 11); if (u > [0.58, 0.74, 0.92][lvl] * (0.22 + 0.78 * deep)) continue;
      const own = [b[m], b[m + 1], b[m + 2]]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (x + i < w && y + j < h) b[at(x + i, y + j) + 3] = 0;
      const v = h2(x, y + sd); if (v < 0.62) loose.push([x - 3 - floor(h2(x + 3, y + sd) * [13, 16, 19][lvl]), y + floor((h2(y, x + sd) - 0.5) * 7), 1 + floor(h2(x + 5, y + sd) * 2.6), v < 0.2 ? own : LOOSE[floor(v * 40) % 4]]);
    }
    // the edges, where the three colours of the picture do not meet: only outside of her, and not in every row
    rim.forEach(([y, l, r]) => { const n = hd ? 1 : h2(y >> 2, sd + 21) < 0.3 ? 2 : 1; if (hd || h2(y >> 1, sd + 23) > 0.16) for (let i = 1; i <= n; i++) dot(r + i, y, 1, EDGE[0]); if (hd || h2(y >> 1, sd + 29) > 0.3) for (let i = 1; i <= n; i++) dot(l - i, y, 1, EDGE[1]); });
    loose.forEach(q => dot(q[0], q[1], q[2], q[3])); d.set(b);
  };
  const P0 = SW.Player.prototype, _sheet = P0.sheet;
  P0.sheet = function () {
    const f = G.scene === 'vs' && V.f ? TH.fOf(this) : null; if (!f || f.hero !== 'glitch' || !art.sheets.glitch_00) return _sheet.apply(this, arguments);
    if (this.awakeT > 0 || (this.state === 'ult' && this.st > 22 && this.st < LEN - 14)) return 'glitch_aw'; return 'glitch_' + (this.glLvl || 0) + floor(h2(floor((V.t || 0) / 5), 3 + (f.i || 0)) * 3);
  };

  // ================= every window opens a second one =================
  // it grows out of the first, waits a moment over them, and comes down
  function second(p, z, x, y, dmg, o) {
    o = o || {}; const hs = new Set(), W = o.w || 76, H = o.h || 52, gy = N.floorY(z, x, p.y - 6), wait = o.wait || 9; let X = x, Y = y, done = 0; sfx('select');
    const v = show(z, x, y, 60, (ctx, sx, sy, t) => {
      const k = out(t / 6); if (t < 8) for (let i = 0; i < 4; i++) { const a = i < 2 ? -1 : 1, b = i % 2 ? 1 : -1; TH.line(ctx, sx + a * 12, sy + 40 + b * 9, sx + a * W / 2 * k, sy + b * H / 2 * k, 1, i % 2 ? CY : MG, { gap: 4 }); }
      if (!done && t > wait) for (let i = 1; i < 5; i++) win(ctx, sx, sy - i * 13, W, H, { bar: MG, old: true }); else win(ctx, sx + 4, sy - 4, W * k, H * k, { bar: CY, old: true });
      if (!done || t < done + 3) win(ctx, sx + (t > 4 && t <= wait ? (t % 2) * 2 : 0), sy, W * k, H * k, { bar: MG, title: 'ERROR', icon: true });
    }, { hurts: true, tick(s) {
      const e = z.ents[0]; if (p.dead) { s.gone = true; return; } if (s.t <= wait) { if (e && !e.dead) { X += SW.clamp(e.x - X, -9, 9); Y = lerp(Y, max(40, e.y - 92), 0.3); } } else if (!done) { Y += 14; if (clean(z, () => N.hit(X - W / 2, Y - 8, W, H / 2 + 14, max(1, R(dmg)), Object.assign({ kx: 0, ky: -3.4, stun: 30, heavy: true, hitSet: hs, srcX: X }, o.atk)))) { done = s.t; sfx('heavy'); sfx('explode'); fx.shake(7, 12); G.hitstop = max(G.hitstop, 6); const f = TH.foe(p), x0 = X, y0 = Y; bang(z, X, e.y - 13, 20, { bare: true, small: true, n: 20, up: 16 });   // and they are flat under it
        const v2 = show(z, X, Y, 4, (ctx, sx, sy, t) => { const q = f && TH.snap(f.p), o = { sx: 1.35, sy: 0.7 }; if (t > 2) return; win(ctx, sx, sy, W, H, { bar: MG, title: 'ERROR', icon: true }); if (q) { const a = sx + f.p.x - x0, b = sy + f.p.y - y0; TH.stamp(ctx, q, a - 4, b, CY, o); TH.stamp(ctx, q, a + 4, b, MG, o); inked(ctx, q, a, b, WH, o); } }); v2._sk = null; } else if (Y > gy - H / 2) { Y = gy - H / 2; done = s.t; sfx('block'); fx.shake(4, 8); bang(z, X, gy - 8, 14, { n: 12 }); } }
      if (done && s.t > done + 3) s.gone = true; s.x = X; s.y = Y;
    } }); v._sk = null; return v;   // (a blow of its own, also when the skill it came out of has become a throw)
  }

  // ================= Error =================
  // the window as it meets somebody: they are pushed into it, and its front bends round them
  function dent(ctx, ex, ey, d, q, k) {
    const W = 92, H = 72, pic = TH.pic('glitchbig', W, H, c => win(c, 0, 0, 84, 62, { bar: MG, icon: true })), X = R(ex - d * 24 - W / 2), Y = R(ey - 26 - H / 2), h = W / 2; ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < H; y += 2) { const n = R(k * 36 * Math.exp(-pow((y - 42) / 17, 2))); if (d > 0) { ctx.drawImage(pic, 0, y, h, 2, X, Y + y, h, 2); ctx.drawImage(pic, h, y, h, 2, X + h, Y + y, h - n, 2); } else { ctx.drawImage(pic, h, y, h, 2, X + h, Y + y, h, 2); ctx.drawImage(pic, 0, y, h, 2, X + n, Y + y, h - n, 2); } }
    text(ctx, 'ERROR', X + 9, Y + 7, WH, { shadow: TH.mix(MG, INK, 0.5) }); if (q) { TH.stamp(ctx, q, ex - 4, ey, CY); TH.stamp(ctx, q, ex + 4, ey, MG); inked(ctx, q, ex, ey, WH); }
  }
  function error(p, z, dmg) {
    const d = p.face, big = aw(p), y = p.y - 27, x0 = p.x + d * 12, W = 66, H = 46; let two = !big; sfx('deny');
    const more = (x, yy) => { if (two) return; two = true; second(p, z, x, yy - 30, dmg * 0.36); };
    show(z, p.x + d * 24, y, 6, (ctx, sx, sy, t) => { const k = t / 6; win(ctx, sx - d * 6 * (1 - k), sy, W * min(1, k * 1.5), k < 0.5 ? 4 : H * (k - 0.5) * 2, { bar: MG }); }, { while: () => p.state === 'cast' });
    later(z, 5, (g, zz) => {
      if (p.dead || p.state === 'hurt') return; sfx('zap'); let hit = false; const at = N.ahead(p, zz, 250), dy = at ? at.y - 25 - y : 0, vy = at && abs(dy) > 12 ? SW.clamp(dy * 9 / max(40, abs(at.x - x0) - 20), -4.5, 4.5) : 0;
      N.shot(p, zz, 'deadpixel', { x: x0, y, vx: d * 9, vy, g: 0, life: 54, w: 40, h: 40, dmg, kx: d * 3.6, ky: -2.6, stun: 30, heavy: true, srcX: x0 - d * 20,
        paint(ctx, sx, sy, s) {   // the copies it has left stand still on the screen; the oldest go first
          const X = s.x - sx, Y = s.y - sy, gone = floor(abs(s.x - x0) / 15); for (let i = max(0, gone - 5); i <= gone; i++) { const xx = x0 + d * i * 15 - X; if ((sx - xx) * d > 3) win(ctx, xx, y + i * 15 / 9 * vy - Y, W, H, { bar: i % 2 ? CY : MG, old: true }); }
          rect(ctx, CY, sx - W / 2 - 4, sy - H / 2 + 3, 3, H - 6); rect(ctx, MG, sx + W / 2 + 2, sy - H / 2 - 2, 3, H - 6); win(ctx, sx, sy, W, H, { bar: MG, title: 'ERROR', icon: true });
        },
        tick(s) { hush(zz); s.n0 = fx.list.length; if (s.life === 34) more(s.x, s.y); },
        onEnd(g2, z2, impact) {
          const x = this.x, yy = this.y; if (hit) return; hit = true; if (!impact) { crumbs(z2, x, yy + 20, 14, d); return; } tidy(this.n0 || 0); more(x, yy); sfx('heavy'); fx.shake(7, 10); G.hitstop = max(G.hitstop, 6); const e = z2.ents[0]; bang(z2, e ? e.x : x, e ? e.y - 24 : yy, 27, { bare: true, n: 20 }); const f = TH.foe(p);
          show(z2, e ? e.x : x, e ? e.y - 24 : yy, 16, (ctx, sx, sy, t) => {   // then it goes to pieces on them, row by row
            if (t < 3) { dent(ctx, sx, sy + 24, d, f && TH.snap(f.p), G.hitstop > 6 ? 0.45 : 1); return; } sx -= d * 20; const q = (t - 3) / 13; for (let i = 0; i < 7; i++) { const yy2 = sy - 31 + i * 9 + q * q * 40 * h2(i, 4), s = (h2(i, 6) - 0.5) * 90 * out(q), w = 84 * (1 - q * h2(i, 8)); if (q > 0.5 + 0.5 * h2(i, 2)) continue; rect(ctx, INK, sx - w / 2 + s - 1, yy2 - 1, w + 2, 9); rect(ctx, i === 0 ? MG : PALE, sx - w / 2 + s, yy2, w, 7); if (i) rect(ctx, SLATE, sx - w / 2 + s + 3, yy2, w - 6, 7); }
          });
        } });
    });
  }

  // ================= Lag =================
  function still(ctx, q, x, y, t, k) {   // the picture that stayed: a frame, her in two blues, lines over it, and the ring that turns
    const w = 48, h = 68, X = R(x - w / 2), Y = R(y - h + 5), s = k ? (h2(t, 2) - 0.5) * 8 : 0; win(ctx, x + s, y - h / 2 + 5, w, h, { bar: '#4a6a90', fill: '#102038' });
    ctx.save(); ctx.beginPath(); ctx.rect(X + 2 + R(s), Y + 13, w - 4, h - 15); ctx.clip(); for (let i = 0; i < 3; i++) rect(ctx, '#1a3454', X + 2, Y + 22 + i * 14, w, 6); if (q) { TH.stamp(ctx, q, x + s - 2, y + 1, '#0a1c34'); TH.stamp(ctx, q, x + s, y + 1, ['#16406a', '#4aa8d8', '#b0f0ff', '#ffffff']); } for (let i = 0; i < 14; i++) rect(ctx, '#0c1c34', X + 2, Y + 14 + i * 4, w, 1); rect(ctx, '#a8f4ff', X + 2, Y + 13 + (t * 3) % (h - 16), w, 2); ctx.restore(); wait(ctx, x + s, y - 30, 11, t, 4);
  }
  // three of her strike at once, from the left, the right and above. u: frames since the blow
  const three = (ctx, x, y, u) => { if (u < -2 || u > 8) return; const far = u < 0 ? 40 - u * 24 : 40 + u * 3, k = { a: u < 0 ? 0.7 : 1 - u / 10 }; [[-1, 0, CY], [1, 0, MG], [0.1, -1, WH]].forEach(([a, b, c]) => { const X = x + a * far, Y = y + (b ? -12 - far : 0); if (u < 1) for (let i = 0; i < 5; i++) if (b) rect(ctx, c, X - 10 + i * 5, Y - 82 - 8 * h2(i, 3), 2, 30); else rect(ctx, c, X + a * 12 - (a < 0 ? 46 : 0), Y - 8 - i * 9, 46 - 16 * h2(i, 3), 2); inked(ctx, frame(b ? 'air' : 'a4', 1, a > 0 ? -1 : 1, true), X, Y, c, k); }); };
  function lag(p, z, dmg) {
    const big = aw(p), x0 = p.x, y0 = p.y, q = frame('idle', 0, p.face, true); let on = true; sfx('blip');
    const pic = show(z, p.x, p.y, 40, (ctx, sx, sy, t) => still(ctx, q, sx, sy, t, 0), { tick(s) { if (on) { p.thHide = 2; if (s.t > 2) p._shW = null; } }, while: () => on && (p.state === 'cast' || p.iframes > 0) });   // (_shW: the shared emblem would stand in front of it)
    TH.stance(p, z, { n: 28, pose: ['idle', 0],
      miss(a, zz) { on = false; crumbs(zz, a.x, a.y, 18, -a.face); },
      answer(a, zz, e) {
        on = false; pic.gone = true; sfx('tele'); fx.shake(4, 8); show(zz, x0, y0, 12, (ctx, sx, sy, t) => { if (t < 4) still(ctx, q, sx, sy, t, 1); else { const k = (t - 4) / 8; for (let i = 0; i < 8; i++) { const s = (h2(i, 6) - 0.5) * 120 * out(k), w = 48 * (1 - k); rect(ctx, INK, sx - w / 2 + s - 1, sy - 63 + i * 8 - 1, w + 2, 8); rect(ctx, i ? ['#2a5a80', CY, '#102038'][i % 3] : PALE, sx - w / 2 + s, sy - 63 + i * 8, w, 6); } } }); crumbs(zz, x0, y0, 26, -a.face);
        if (!e || e.dead) return; let side = e.x >= x0 ? 1 : -1; if (abs(clampX(zz, e.x + side * 42) - e.x) < 30) side = -side; const T = 21, at = [[(e.x + x0) / 2 - side * 26, e.y - 58, 'jump', 0], [clampX(zz, e.x + side * 104), e.y, 'run', 2]], gy = N.floorY(zz, e.x, min(e.y, a.y) - 6); a.iframes = max(a.iframes, T + 6);
        const land = m => { if (e.dead || a.dead) return; if (clean(zz, () => N.hurt(e, max(1, R(dmg * m)), { kx: -side * 4.4, ky: -4, stun: 34, heavy: true, srcX: e.x + side * 10 }))) { G.hitstop = max(G.hitstop, 9); fx.shake(9, 14); sfx('explode'); sfx('heavy'); bang(zz, e.x, e.y - 24, 27, { foe: a, n: 22 }); show(zz, e.x, e.y, 9, (ctx, sx, sy, t) => three(ctx, sx, sy, t)); } };
        zz.shots.push(new N.Drive(a, T + 16, t => {
          a.vx = 0; a.vy = 0; a._shW = null; const g = t <= 3 ? 0 : t <= 7 ? 1 : 2; if (g < 2) { a.x = clampX(zz, at[g][0]); a.y = at[g][1]; a.thHide = 2; if (t === 1 || t === 4) sfx('blip'); return; } if (t === 8) sfx('tele'); a.x = clampX(zz, e.x + side * 42); a.y = gy; a.face = -side; a.iframes = max(a.iframes, 3); a.pose = t < T ? ['idle', 0] : ['a4', t < T + 3 ? 1 : 2]; if (t === T) land(1);
        }));
        show(zz, e.x, e.y, T + 26 + (big ? 16 : 0), (ctx, sx, sy, t) => {
          const X = wx => sx + wx - e.x; at.forEach((q2, i) => { const s = t - 1 - i * 3; if (s >= 0 && s < 9) ghost(ctx, frame(q2[2], q2[3], -side), X(q2[0]), sy + q2[1] - e.y, { e: 4 + s, a: 1 - s / 9, how: s > 3 ? (i ? MG : CY) : null }); });
          if (t > 7 && t < T) { const k = [0.12, 0.12, 0.12, 0.34, 0.34, 0.34, 0.34, 0.86, 0.86, 0.86, 0.86, 0.99, 0.99][t - 8] || 1; win(ctx, sx, sy - 70, 86, 30, { bar: CY, title: 'LOADING' }); bar(ctx, sx, sy - 67, 74, k, CY); }
          if (t < T) three(ctx, sx, sy, t - T); else if (big && t < T + 13) three(ctx, sx, sy, t - T - 13);
          if (big && t > T + 2 && t < T + 13) { win(ctx, sx + 14, sy - 84, 86, 30, { bar: MG, title: 'LOADING' }); bar(ctx, sx + 14, sy - 81, 74, (t - T - 2) / 10, MG); }
        }, { on: e, hurts: true, tick(s) { if (big && s.t === T + 13) land(0.36); } });
      } });
  }

  // ================= Drag and Drop =================
  function drag(p, z, dmg) {
    const d = p.face, e = N.ahead(p, z, 170), T = 12, gy = N.floorY(z, p.x, p.y - 6), o = { x: e ? e.x : p.x + d * 74, y: e ? e.y : gy }; sfx('select');
    z.shots.push(new N.Drive(p, T + 20, t => { p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.8); p.pose = ['cast', t < T ? 0 : 1]; if (t < T - 4 && e && !e.dead) { o.x = SW.clamp(e.x, p.x - 170, p.x + 170); o.y = e.y; } if (t === T) { sfx('blip'); clean(z, () => N.hit(o.x - 22, o.y - 52, 44, 58, max(1, R(dmg)), { kx: 0, ky: -1, stun: 30, srcX: p.x })); } }));
    show(z, o.x, o.y, T + 18, (ctx, sx, sy, t) => {
      const k = ease(t / (T - 1)), up = 1 - k, X = sx + 14 + up * 64, Y = sy - 34 - up * 92; if (t < T + 1) { for (let i = 1; i < 5; i++) { const q = 1 - ease((t - i * 1.1) / (T - 1)); if (t > i) put(ctx, arrowP(i % 2 ? MG : CY, 1.5), sx + 14 + q * 64 + 20, sy - 34 - q * 92 + 32, 1, { a: 0.5 - i * 0.09 }); } for (let i = 0; i < 4; i++) { const r = 34 - 14 * k; rect(ctx, i % 2 ? CY : MG, sx + (i % 2 ? r : -r - 3), sy - 24 + (i < 2 ? -r : r), 4, 1); rect(ctx, i % 2 ? CY : MG, sx + (i % 2 ? r + 3 : -r - 3), sy - 24 + (i < 2 ? -r : r - 4), 1, 5); } arrow(ctx, X, Y); return; }
      const u = t - T; if (u < 12) { const q = u < 4 ? 1 : 1 - (u - 4) / 8; ants(ctx, sx - 22 * q, sy - 24 - 26 * q, sx + 22 * q, sy - 24 + 28 * q, t); } if (u < 10) arrow(ctx, sx + 14 + u * 3, sy - 34 - u * u);   // nobody in it
    }, { hz: { x: o.x, half: 24, at: T }, while: () => p.state === 'cast', tick(s) { s.x = o.x; s.y = o.y; if (s.hz) s.hz.x = o.x; } });
  }
  const DROP = 33, GRAB = {
    body: q => ({ rot: q.t < 8 ? 0 : q.t < DROP ? 0.3 * sin(q.t * 0.5) : 0, sy: q.t > 38 ? 0.8 : 1, sx: q.t > 38 ? 1.15 : 1 }),
    back(ctx, q) { const w = 48 * c1(q.t / 6), h = 55 * c1(q.t / 6), x0 = q.X - 24, y0 = q.Y - 50; rect(ctx, '#0e2a4e', x0, y0, w, h); for (let i = 0; i < 6; i++) rect(ctx, '#1a4a7c', x0, y0 + i * 10 + (q.t * 0.7) % 10, w, i * 10 + (q.t * 0.7) % 10 < h ? 1 : 0); const L = q.h.trail || []; for (let i = 0; i < L.length; i += 3) { const X = R(L[i][0] - q.cam.x), Y = R(L[i][1] - q.cam.y); frameSq(ctx, X, Y - 22, 24, 1, i % 2 ? CY : MG, 1.12); } },   // the outlines a dragged thing leaves
    front(ctx, q) {
      const { X, Y, t } = q, k = c1(t / 6), x0 = X - 24, y0 = Y - 50, x1 = x0 + 48 * max(0.1, k), y1 = y0 + 55 * max(0.1, k), low = t >= DROP; if (q.sq > 0.6) tear(ctx, X - 40, Y - 54, 80, 60, 12, t);
      ants(ctx, x0, y0, x1, y1, t * 2, k >= 1); if (low) for (let i = 0; i < 8; i++) rect(ctx, i % 3 ? (i % 2 ? CY : MG) : WH, X - 24 + i * 7, Y - 62 - h2(i, t) * 60, 2, 16 + h2(i, 4) * 40);
      if (!low) { const u = t < 6 ? 0 : c1((t - 6) / 4); arrow(ctx, lerp(x1, X + 8, u), lerp(y1, Y - 36, u)); if (t > 5 && t < 10) for (let i = 0; i < 5; i++) { const a = -2.7 + i * 0.6, r = 9 + (t - 5) * 3; TH.line(ctx, x1 + cos(a) * r, y1 + sin(a) * r, x1 + cos(a) * (r + 8), y1 + sin(a) * (r + 8), 2, WH); } } else arrow(ctx, X + 22 + (t - DROP) * 2, R(q.FY - 96 - (t - DROP) * 3));
    },
    catch() { sfx('select'); sfx('block'); }, tick() { sfx('hit'); sfx('blip'); },
    out(q) { const z = G.zone, p = q.h.a.p; sfx('explode'); sfx('heavy'); fx.shake(12, 18); const v = bang(z, q.X, q.FY - 20, 34, { foe: p, n: 26, life: 28 }); v._sk = null; const w = show(z, q.X, q.FY, 34, (ctx, sx, sy, t) => { const k = t / 34; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, l = (12 + i * 7) * out(k * 2), hh = max(1, R((9 - i * 0.6) * (1 - k))); rect(ctx, INK, sx + s * l - 5, sy - hh - 1, 11, hh + 2); rect(ctx, BITS[i % 3], sx + s * l - 4, sy - hh, 9, hh); } ants(ctx, sx - 24 - k * 30, sy - 4 - 46 * (1 - out(k * 1.6)), sx + 24 + k * 30, sy + 2, t); }); w._sk = null; if (aw(p)) second(p, z, q.X, q.FY - 100, 40 * 0.36 * p.specMul(), { w: 96, h: 60, wait: 12, atk: { down: true } }); }
  };

  // ================= Corrupt =================
  const BODY = [CY, MG, '#1a2a78', '#2a1460', WH, '#0e8aa8', '#a01a90', '#1a2a78', '#120c2c', VIO];
  // what comes out of her window, from x0 to x1: rows of the real picture torn sideways, bars, and squares by the dozen
  function stream(ctx, x0, y, x1, d, hh, t, k, sd) {
    const L = abs(x1 - x0), a = min(x0, x1), j = (t >> 1) + sd; if (L < 6 || k <= 0) return; const H = hh * k; const q = lens(ctx, a - 20, y - H, L + 40, H * 2);
    if (q) for (let i = 0, yy = y - H; yy < y + H; i++) { const h = min(3 + floor(h2(i, j) * 7), y + H - yy), s = R((h2(i, j * 3) - 0.5) * 44); q(a, yy, L, h, s, 0); yy += h; }
    // its body: cells of the picture that have lost their place, running outwards
    const c = 9, rows = max(1, R(H * 1.7 / c)), run = floor(t * 1.7), top = y - rows * c / 2; for (let r = 0; r < rows; r++) { const l = L - (L < 460 ? h2(r, j) * 26 : 0), Y = R(top + r * c), edge = r === 0 || r === rows - 1; if (l < 4) continue; if (!edge) rect(ctx, '#0a0c1c', d > 0 ? x0 : x0 - l, Y, l, c); for (let i = 0; i * c < l; i++) { const v = h2(i - run, r * 7 + sd); if (v > (edge ? 0.4 : 0.8)) continue; const w = v < 0.1 ? c * 2 - 1 : c - 1; rect(ctx, BODY[floor(v * 97) % BODY.length], x0 + (d > 0 ? i * c : -i * c - w), Y, w, c - 1); } }
    for (let i = 0; i < 12; i++) { const w = L * (0.14 + 0.4 * h2(i, j + 3)), yy = y + (h2(i, j) - 0.5) * H * 2.1, h = max(1, R((1 + 4 * h2(i, j + 5)) * k)), xx = a + (L - w) * h2(i, j + 9); rect(ctx, INK, xx - 1, yy - 1, w + 2, h + 2); rect(ctx, [CY, MG, WH, VIO, CY, MG][i % 6], xx, yy, w, h); }
    for (let i = 0; i < 46; i++) { const u = (t * (11 + 9 * h2(i, 2)) + h2(i, 5) * 600) % (L + 14), s = max(2, R((3 + 8 * h2(i, 7) * h2(i, 6)) * (0.5 + 0.5 * k))), side = i % 2 ? 1 : -1; bit(ctx, x0 + d * u, y + side * H * (0.72 + 0.6 * h2(i, 8) * min(1, u / 60)) - s / 2, s, BITS[i % 8]); }
    if (L < 460) for (let i = 0; i < 10; i++) { const s = 9 + 9 * h2(i, j); bit(ctx, x1 - d * h2(i, j + 4) * 26 - s / 2, y + (h2(i, j + 2) - 0.5) * H * 2.2 - s / 2, s, BITS[(i + j) % 4]); }   // its ragged end
  }
  // whoever stands in it: their picture in the wrong colours, in slices that do not meet
  function spoilt(ctx, f, X, Y, t) { const q = f && !f.p.dead && TH.snap(f.p); if (!q) return; const j = t >> 1; for (let i = 0; i < 5; i++) { const s = R((h2(i, j) - 0.5) * 14); ctx.save(); ctx.beginPath(); ctx.rect(X - 60, Y - 60 + i * 13, 120, 13); ctx.clip(); TH.stamp(ctx, q, X + s - 3, Y, CY); TH.stamp(ctx, q, X + s + 3, Y, MG); TH.stamp(ctx, q, X + s, Y, ['#2a0838', '#a01a90', '#ff9aec', '#ffffff']); ctx.restore(); } }
  const NAMES = ['u', 'su', 'i', 'si', 'wo'], idOf = (hero, n) => { const h = SW.data.heroes[hero] || { kit: [] }; return n < 3 ? h.kit[n] : n === 3 ? (SW.moves.BURST[hero] || {}).id : (SW.signature.SIG[hero] || {}).id; };
  function spoil(p, z) {   // the last skill they began is no use to them for five seconds, and a sign over their head says which
    const f = TH.foe(p); if (!f || f.p.dead) return; const n = f.sk && f.sk.n >= 0 && f.sk.n < 5 ? f.sk.n : 0, s = NAMES[n], A = SW.data.abilities[idOf(f.hero, n)]; if (!f.p.cd) f.p.cd = {}; f.p.cd[s] = 300; if (!f.clCd) f.clCd = {}; f.clCd[s] = 300; const q = f.p, name = (A && A.name) || '?', t0 = f.glSign = (f.glSign || 0) + 1; sfx('deny');
    const v = show(z, q.x, q.y, 300, (ctx, sx, sy, t) => {
      const w = max(58, SW.textW(name) + 14, SW.textW('CORRUPTED') + 34), k = out(t / 6), j = t % 74 < 4 ? R((h2(t, 3) - 0.5) * 10) : 0, y = max(17, sy - 78), left = c1(1 - t / 300); for (let i = 0; i < 7; i++) { const u = floor(t / 7) + i * 13; if (h2(u, 4) < 0.45) continue; bit(ctx, sx + (h2(u, 5) - 0.5) * 34, sy - 4 - h2(u, 6) * 42, 2 + floor(h2(u, 7) * 4), BITS[u % 5]); }
      win(ctx, sx + j, y, w * k, 28 * k, { bar: MG, title: 'CORRUPTED' }); if (k < 1) return; const x = R(sx + j - w / 2); text(ctx, name, sx + j, y + 1, '#9aa0c8', { align: 'center' }); const nw = SW.textW(name); rect(ctx, RED, sx + j - nw / 2 - 3, y + 5, nw + 6, 2); rect(ctx, INK, x + 3, y + 11, w - 6, 2); rect(ctx, CY, x + 3, y + 11, (w - 6) * left, 2);
    }, { on: q, tick(s) { if (q.dead || !(q.cd && q.cd[s_] > 0) || f.glSign !== t0) s.gone = true; } }); const s_ = s; v._sk = null; v.calm = true;
  }
  function corrupt(p, z, dmg) {
    const d = p.face, big = aw(p), T = 9, END = 44, hh = big ? 27 : 19, gy = N.floorY(z, p.x, p.y - 6), x0 = p.x + d * 30, hs = [0, 1, 2, 3].map(() => new Set()); let done = false, n = 0, y = p.y - 25; sfx('charge');
    const far = t => (t < T ? 0 : min(470, (t - T + 1) * 34)), first = () => { if (done) return; done = true; spoil(p, z); };
    const blow = (x, w, m, i, dir, yy, last) => { if (last) smash = SW.frame; if (clean(z, () => N.hit(min(x, x + dir * w) - 4, yy - hh, w + 8, hh * 2, max(1, R(dmg * m)), { kx: last ? dir * 7 : dir * 0.9, ky: last ? -4.4 : -0.7, stun: last ? 38 : 26, heavy: !!last, hitSet: hs[i] || (hs[i] = new Set()), srcX: x }))) { first(); const e = z.ents[0]; G.hitstop = max(G.hitstop, last ? 6 : 2); sfx(last ? 'explode' : 'hit'); fx.shake(last ? 9 : 3, last ? 14 : 6); if (last && e) bang(z, e.x, e.y - 24, 30, { foe: p, n: 24 }); } };
    z.shots.push(new N.Drive(p, END, t => { p.vx = 0; if (!p.onGround) p.vy = t < T ? 9 : min(p.vy, 0.2); p.pose = t < T ? ['cast', 0] : ['special', t < END - 8 ? 1 : 2]; if (t === T) { sfx('burst'); sfx('zap'); fx.shake(5, 20); } if (t > T && t % 5 === 0) sfx('hit'); }));
    show(z, x0, y, END + 6, (ctx, sx, sy, t) => {
      const k = t < T ? 0 : t < END - 10 ? 1 : 1 - (t - END + 10) / 14, o = c1(t / 6), wh = (hh * 2 + 24) * o; if (k > 0) { stream(ctx, sx, sy, sx + d * far(t), d, hh, t, k, 1); const f = TH.foe(p), u = f ? (f.p.x - x0) * d : -1; if (u > -10 && u < far(t) && abs(f.p.y - 22 - y) < hh + 24 && t < END - 6) spoilt(ctx, f, sx + f.p.x - x0, sy + f.p.y - y, t); } win(ctx, sx, sy, 34 * min(1, o * 1.6), wh * (t > END - 4 ? 1 - (t - END + 4) / 10 : 1), { bar: CY, fill: t < T ? '#05060c' : t % 4 < 2 ? '#e8fbff' : '#a8e8ff' });
      if (t < T) for (let i = 0; i < 16; i++) { const q = c1((t + h2(i, 3) * 4) / T), a = h2(i, 5) * PI * 2, r = 50 * (1 - q); bit(ctx, sx + cos(a) * r, sy + sin(a) * r, 2 + floor(4 * h2(i, 7)), BITS[i % 5]); } else if (k > 0) for (let i = 0; i < 9; i++) { const s = 4 + 7 * h2(i, t >> 1); bit(ctx, sx - 12 + 24 * h2(i, (t >> 1) + 3), sy - hh + hh * 2 * h2(i, (t >> 1) + 7) - s / 2, s, BITS[(i + t) % 5]); }
    }, { hz: { x: p.x + d * 150, half: 150, at: T + 4 }, while: () => p.state === 'cast' || p.state === 'idle', tick(s) { const t = s.t; if (t <= T) s.y = y = p.y - 25; if ((t - T - 3) % 7 === 0 && n < 4 && t > T) { const last = n === 3; blow(x0 - d * 14, far(t), last ? 0.52 : 0.16, n, d, y, last); n++; } } });
    if (big) {   // it runs out of the picture on one side and comes back in on the other
      const cam = G.cam.x, X = d > 0 ? cam - 4 : cam + 484, y2 = gy - 22, b0 = 22, hs2 = [new Set(), new Set()]; let m = 0; show(z, X, y2, END + 24, (ctx, sx, sy, t) => { const q = t - b0; if (q < 0) return; const k = q < 26 ? 1 : 1 - (q - 26) / 14, L = min(484, q * 36); stream(ctx, sx, sy, sx + d * L, d, 21, t, k, 40); const f = TH.foe(p), u = f ? (f.p.x - X) * d : -1; if (u > 0 && u < L && abs(f.p.y - 22 - y2) < 44 && q < 26) spoilt(ctx, f, sx + f.p.x - X, sy + f.p.y - y2, t); win(ctx, sx + d * 14, sy, 34, 66 * k, { bar: MG, fill: t % 4 < 2 ? '#ffe8fb' : '#ffb0ee' }); }, { hurts: true, tick(s) { if (p.dead) { s.gone = true; return; } const q = s.t - b0; if (q === 1) sfx('burst'); if ((q === 12 || q === 21) && m < 2) { const L = min(484, q * 36), last = m === 1; if (last) smash = SW.frame; if (clean(z, () => N.hit(d > 0 ? X : X - L, y2 - 24, L, 46, max(1, R(dmg * (last ? 0.22 : 0.12))), { kx: d * (last ? 6 : 1), ky: last ? -4 : -0.6, stun: 32, heavy: last, hitSet: hs2[m], srcX: X }))) { first(); G.hitstop = max(G.hitstop, last ? 6 : 2); sfx(last ? 'explode' : 'hit'); const e = z.ents[0]; if (last && e) bang(z, e.x, e.y - 24, 26, { foe: p }); } m++; } } });
    }
  }

  // ================= Copy, Paste =================
  const PINK = ['#2a0a30', '#8a2a9a', '#ff8ae8', '#ffffff'];
  function paste(p, z, dmg) {
    const d = p.face, big = aw(p), e = N.ahead(p, z, 230), gy = p.onGround ? p.y : N.floorY(z, p.x, p.y), T = 13, GAP = big ? 4 : 6, SH = big ? [0.13, 0.14, 0.15, 0.17, 0.17, 0.06, 0.06, 0.06, 0.06, 0.4] : [0.13, 0.14, 0.15, 0.17, 0.41], q0 = p.glPose !== undefined && art.sheets.glitch ? p.glPose : frame('a4', 1, 1).f, pic = dir => ({ s: art.sheets.glitch_aw || art.sheets.glitch, f: q0, d: dir }), LIST = []; sfx('select');
    const put1 = (i, dir, m, size) => {   // one of them: put down beside whoever is there, a little further on than the last
      const f = z.ents[0], last = LIST[LIST.length - 1], alive = f && !f.dead, x = clampX(z, alive && (i > 4 || (f.x - (last ? last.x : p.x)) * dir > -10) && abs(f.x - (last ? last.x : p.x)) < 200 ? f.x - dir * 27 : (last ? last.x : p.x + d * 8) + dir * 30), y = alive ? SW.clamp(f.y, gy - 90, gy) : gy, o = { x, y, dir, t: 0, size, i }; LIST.push(o); sfx('blip'); sfx('swing'); if (size) smash = SW.frame;
      if (clean(z, () => N.hit(dir > 0 ? x - 6 : x - 56, y - 60 * (size || 1), 62, 66 * (size || 1), max(1, R(dmg * m)), { kx: dir * (size ? 9 : 3.6), ky: size ? -5.4 : -1.2, stun: size ? 44 : 28, heavy: !!size, down: !!size, hitSet: new Set(), srcX: x - dir * 12 }))) { G.hitstop = max(G.hitstop, size ? 9 : 3); fx.shake(size ? 13 : 4, size ? 20 : 6); sfx(size ? 'explode' : 'hit'); if (!size) { bang(z, f.x + dir * 4, f.y - 24, 17, { bare: true, small: true, n: 8, life: 15, d: dir }); return; } sfx('heavy'); bang(z, f.x + dir * 20, f.y - 26, 36, { foe: p, n: 28, life: 28 }); show(z, x, y, 6, (ctx, sx, sy, t) => ghost(ctx, pic(dir), sx, sy, { e: 6 - t, s: size, how: i > 4 ? PINK : null })); }
    };
    const N2 = big ? 10 : 5, END = T + N2 * GAP + 16;
    z.shots.push(new N.Drive(p, END, t => { p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.1); p.pose = null; p.thHide = 2; if (t >= T && (t - T) % GAP === 0) { const i = (t - T) / GAP; if (i < N2) put1(i, i > 4 ? -d : d, SH[i], i === N2 - 1 ? 1.35 : 0); } LIST.forEach(o => o.t++); }));
    show(z, p.x, p.y, END + 14, (ctx, sx, sy, t) => {
      const X = x => sx + x - p.x, own = pic(d); if (t < END) { ghost(ctx, own, sx, sy, { e: t < T ? 2 : 1 }); }
      if (t < T + 3) { const k = out(t / 7), j = t > 8 && t < 11; ants(ctx, sx - 30 * k, sy - 26 - 30 * k, sx + 34 * k, sy - 26 + 30 * k, t * 2, k >= 1, j); if (k >= 1) { const w = SW.textW('COPY') + 10; rect(ctx, INK, sx - 30, sy - 70, w + 2, 12); rect(ctx, MG, sx - 29, sy - 69, w, 10); text(ctx, 'COPY', sx - 24, sy - 68, WH); } }
      LIST.forEach((o, i) => { const age = o.t, end = END - 6 - (LIST.length - i) * 2 + i * 2, x = X(o.x), y = sy + o.y - p.y, s = o.size || 1; if (t > end) { const u = (t - end) / 9; if (u < 1) for (let j = 0; j < 14; j++) bit(ctx, x + (h2(j, i) - 0.5) * 26 * s, y - 2 - h2(j, i + 4) * 48 * s - u * 10, max(1, R(6 * (1 - u))), BITS[j % 5]); return; } if (age < 7) ants(ctx, x - 30 * s, y - 56 * s, x + 30 * s, y + 3, t * 2); if (age < 2) TH.stamp(ctx, pic(o.dir), x, y, WH, { sx: s, sy: s }); else ghost(ctx, pic(o.dir), x, y, { e: age < 6 ? 5 : 2, s, how: i > 4 ? PINK : null }); });
    }, { hz: e ? { x: e.x, half: 60, at: T + 2 } : undefined, hurts: true, while: s => p.state === 'cast' || (s.t >= END - 1 && p.state !== 'hurt'), on: p });
  }
  // the last blow of her combo: she closes them. A button with a cross on it, pressed
  const fin = (p, z, d) => { const X = p.x + (p.face > 0 ? 0 : -52), y = p.y - 48; if (clean(z, () => N.hit(X, y, 52, 50, d, { kx: p.face * 5.6, ky: -3.6, stun: 30, heavy: true, srcX: p.x }))) { const e = z.ents[0]; fx.shake(6, 9); sfx('blip'); if (e) { bang(z, e.x, e.y - 24, 20, { n: 14 }); show(z, e.x, e.y - 24, 13, (ctx, sx, sy, t) => { const s = t < 3 ? 34 : 28, k = t > 8 ? 1 - (t - 8) / 5 : 1; rect(ctx, INK, sx - s / 2 - 1, sy - s / 2 * k - 1, s + 2, s * k + 2); rect(ctx, t < 2 ? WH : PALE, sx - s / 2, sy - s / 2 * k, s, s * k); rect(ctx, RED, sx - s / 2 + 2, sy - s / 2 * k + 2, s - 4, s * k - 4); if (k === 1) cross(ctx, sx, sy, s * 0.46, 5, WH); }); } } };

  // ================= what is always with her =================
  const trait = {
    spd: p => (aw(p) ? 1.18 : 1),
    tick(p, g) { const s = g.state.hp / p.hpMax(); p.glLvl = s > 0.66 ? 0 : s > 0.33 ? 1 : 2; },
    // the more of her is missing, the more blows find nothing: from three quarters down every sixth, below half every fifth, below a quarter every fourth
    hurt(p, atk, g) {
      const s = g.state.hp / p.hpMax(), n = s > 0.75 ? 0 : s > 0.5 ? 6 : s > 0.25 ? 5 : 4; if (!n || atk.unblockable || atk.hold || atk.throwHit || p.state === 'ult' || p.state === 'guard') return null; p.glN = (p.glN || 0) + 1; if (p.glN % n) return null;
      const z = G.zone; sfx('tele'); if (z) { const d = p.face, q = TH.snap(p); crumbs(z, p.x, p.y, 24, -d); show(z, p.x, p.y, 14, (ctx, sx, sy, t) => { if (q && t < 9) ghost(ctx, q, sx, sy, { e: 5 + t * 1.6, a: 1 - t / 10 }); if (t < 6) { rect(ctx, INK, sx - 12, sy - 34, 24, 20); frameSq(ctx, sx, sy - 24, 12, 1, t % 2 ? CY : MG, 0.84); } }, { on: p }); } N.pop(p, '404', CY); return 'none';
    },
    hit(p, atk, e) {
      if (atk.glDup || p.state === 'ult') return; const s = TH.snap(p); if (s && s.s && /^(attack|airatk|cast)$/.test(p.state) && !(p.thHide > 0)) p.glPose = s.f;
      if (!over(p) || !G.zone) return; p.glH = (p.glH || 0) + 1; if (p.glH % 2) return; const z = G.zone, d = p.face, kx = (atk.kx || 0) * 0.5, m = atk.dmg * 0.4;   // written a second time
      later(z, 6, (g, zz) => { const f = zz.ents[0]; if (!f || f.dead || p.dead || f.state === 'ult') return; const v = N.hurt(f, max(2, R(m)), { kx, ky: -1.4, stun: 22, heavy: false, glDup: true, srcX: p.x }); if (!v) return; sfx('blip'); sfx('hit'); bang(zz, f.x - d * 6, f.y - 28, 13, { bare: true, small: true, n: 9, life: 16, d: -d }); const q = TH.snap(p); show(zz, f.x + d * 8, f.y, 12, (ctx, sx, sy, t) => { if (q && t < 9) { const o = Object.assign({}, q, { d: -d }), k = { a: 1 - t * 0.1 }; TH.stamp(ctx, o, sx + d * 22, sy, CY, k); inked(ctx, o, sx + d * 18, sy, MG, k); }   // the second time from the other side
 if (t < 11) { rect(ctx, INK, sx + 9, sy - 58 - t, 17, 12); rect(ctx, MG, sx + 10, sy - 57 - t, 15, 10); text(ctx, 'x2', sx + 12, sy - 56 - t, WH); } }); });
      void e;
    }
  };
  const draw = {
    before(ctx, p, x, y) {
      if (p.state === 'ult' || p.thHide > 0) return; const t = V.t || 0, d = p.face, l = p.glLvl || 0, v = min(1, abs(p.vx || 0) / 3);
      if (!aw(p)) for (let i = 0; i < 6 + l * 5; i++) { const u = floor(t / (5 + i % 4)) + i * 17, s = 1 + floor(h2(u, 6) * (2.4 + l)); if (h2(u, 8) < 0.35) continue; rect(ctx, BITS[u % 3], x - d * (8 + h2(u, 4) * (14 + l * 6 + v * 26)), y - 3 - h2(u, 5) * 42, s, s); }
      else { const e = 8 + (t >> 3) % 2, c = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; c.forEach(([a, b], i) => { const X = x + a * (19 + e / 2), Y = y - 24 + b * (23 + e / 3); rect(ctx, INK, X - 1 - (a > 0 ? 7 : 0), Y - 1, 10, 3); rect(ctx, INK, X - 1, Y - 1 - (b > 0 ? 7 : 0), 3, 10); rect(ctx, i % 2 ? CY : MG, X - (a > 0 ? 7 : 0), Y, 8, 1); rect(ctx, i % 2 ? CY : MG, X, Y - (b > 0 ? 7 : 0), 1, 8); }); if (v > 0.5) for (let i = 1; i < 4; i++) { const q = TH.snap(p); if (q) TH.stamp(ctx, q, x - d * i * 9, y, i % 2 ? CY : MG, { a: 0.6 - i * 0.14 }); } }
    },
    after(ctx, p, x, y) {
      if (p.thHide > 0 || p.state === 'ult') return; const t = V.t || 0, d = p.face; if (over(p)) { const w = SW.textW('OVR') + 6, X = R(x - w / 2), Y = y - 66; rect(ctx, INK, X - 1, Y - 1, w + 2, 12); rect(ctx, MG, X, Y, w, 10); text(ctx, 'OVR', X + 3, Y + 1, WH); if (t % 20 < 12) { rect(ctx, INK, x + d * 15 - 1, y - 34, 6, 12); rect(ctx, WH, x + d * 15, y - 33, 4, 10); } }
    }
  };

  // ================= Fatal Error =================
  const LEN = 238, WINDOW = 36, CLICK = 62, POP = 70, CRASH = 100, DARK = 158, BACK = 166, FIN = 176, STEP = [122, 129, 136, 143, 150];
  function fatal(p, z, foes, dmg) { if (STEP.includes(p.st)) { foes.forEach(e => N.hurt(e, dmg, { ky: -0.2, kx: 0, stun: 40, unblockable: true, srcX: p.x })); G.hitstop = min(G.hitstop, 1); } }
  const film = AP => {
    const F = { cv: null, sm: null, side: 1, at: null, s: 0 };
    const keep = ctx => { const cv = ctx.canvas; if (!F.cv) F.cv = document.createElement('canvas'); if (F.cv.width !== cv.width || F.cv.height !== cv.height) { F.cv.width = cv.width; F.cv.height = cv.height; } F.cv.getContext('2d').drawImage(cv, 0, 0); };
    const part = (ctx, u, v, w, h, x, y) => { if (!F.cv) return; const m = F.cv.width / 480; ctx.imageSmoothingEnabled = false; ctx.drawImage(F.cv, u * m, v * m, w * m, h * m, x, y, w, h); };
    // the whole picture in squares of n pixels
    const mosaic = (ctx, n) => { const w = Math.ceil(480 / n), h = Math.ceil(270 / n); if (!F.sm) { F.sm = document.createElement('canvas'); F.sm.width = 120; F.sm.height = 68; } const c = F.sm.getContext('2d'), cv = ctx.canvas; c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, w, h); ctx.imageSmoothingEnabled = false; ctx.drawImage(F.sm, 0, 0, w, h, 0, 0, w * n, h * n); };
    function desk(ctx) {   // what is behind the fight
      rect(ctx, '#2c2358', 0, 0, 480, 270); for (let y = 6; y < 254; y += 12) for (let x = 6 + (y / 12 % 2) * 6; x < 480; x += 24) rect(ctx, '#3a2f70', x, y, 2, 2);
      rect(ctx, PALE, 0, 254, 480, 16); rect(ctx, WH, 0, 254, 480, 1); rect(ctx, INK, 0, 253, 480, 1); rect(ctx, INK, 4, 257, 44, 11); rect(ctx, '#b8b2d0', 5, 258, 42, 9); rect(ctx, CY, 9, 260, 5, 5); rect(ctx, MG, 15, 260, 5, 5); rect(ctx, INK, 434, 257, 42, 11); rect(ctx, '#b8b2d0', 435, 258, 40, 9); text(ctx, '00:63', 455, 258, INK, { align: 'center' });
      [[20, 26], [20, 82], [20, 138]].forEach(([x, y], i) => { rect(ctx, INK, x - 1, y - 1, 28, i === 1 ? 20 : 22); if (i === 0) { rect(ctx, PALE, x, y, 26, 18); rect(ctx, BLUE, x + 3, y + 3, 20, 12); rect(ctx, DIM, x + 6, y + 18, 14, 3); } else if (i === 1) { rect(ctx, '#b8a0ff', x, y, 12, 4); rect(ctx, '#8a70e8', x, y + 3, 26, 15); rect(ctx, '#c8b8ff', x, y + 3, 26, 2); } else { rect(ctx, PALE, x + 3, y, 20, 4); rect(ctx, '#a8a2c4', x + 4, y + 5, 18, 15); for (let j = 0; j < 4; j++) rect(ctx, DIM, x + 6 + j * 4, y + 7, 2, 11); } });
    }
    const pops = []; for (let i = 0; i < 6; i++) for (const [x, y] of [[96, 58], [262, 44], [170, 118]]) pops.push([x + i * 21, y + i * 17]);   // three stairs of windows
    function room(ctx, s) {   // from the moment the picture stands still until it crashes
      desk(ctx); const k = out((s - WINDOW) / 9), w = R(lerp(480, 376, k)), h = R(lerp(270, 196, k)), hang = s >= CLICK, j = s > CLICK && s < CLICK + 5 ? (s % 2 ? 4 : -4) : 0, cx = 252 + j, cy = R(lerp(135, 132, k)), X = R(cx - w / 2), Y = R(cy - h / 2);
      win(ctx, cx, cy + 0, w + 4, h + 14, { bar: hang ? '#8a84a8' : '#3a5cff' }); text(ctx, hang ? say('SHATTERED WORLDS') + '  -  ' + say('NOT RESPONDING') : 'SHATTERED WORLDS', X + 4, Y - 5, WH, { raw: hang, shadow: INK }); part(ctx, (480 - w) / 2, (270 - h) / 2 + 16 * k, w, h, X, Y + 5);
      if (hang) { ctx.globalAlpha = 0.42 * c1((s - CLICK) / 5); rect(ctx, '#ece8fa', X, Y + 5, w, h); ctx.globalAlpha = 1; wait(ctx, cx, cy + 6, 22, s * 1.4, 9); }
      const bx = X + w - 3, by = Y - 2, u = ease((s - WINDOW - 6) / (CLICK - WINDOW - 9)); if (s < POP + 4) { arrow(ctx, lerp(330, bx, u), lerp(214, by, u) + (s === CLICK || s === CLICK + 1 ? 3 : 0), 1.5); if (s >= CLICK && s < CLICK + 7) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2, r = 10 + (s - CLICK) * 4; TH.line(ctx, bx + cos(a) * r, by + sin(a) * r, bx + cos(a) * (r + 10), by + sin(a) * (r + 10), 3, i % 2 ? MG : WH); } }
      const n = floor((s - POP) * 0.72) + 1; for (let i = 0; i < min(18, n); i++) win(ctx, pops[i][0], pops[i][1], 150, 74, { bar: i % 3 === 1 ? '#c02aa8' : MG, title: 'ERROR', icon: true, ok: true });
      if (s > POP + 6) { const v = (s - POP - 6) / (CRASH - POP - 6); tear(ctx, 0, 0, 480, 270, 8 + v * v * 90, floor(s / 2)); for (let i = 0; i < v * 70; i++) { const q = 6 + 22 * h2(i, 3) * v; bit(ctx, h2(i, floor(s / 3)) * 480, h2(i, floor(s / 3) + 5) * 270, q, BITS[i % 5]); } }
    }
    const typed = (ctx, s, n, x, y, c, k) => { const a = say(s).slice(0, max(0, floor(n))); if (a) text(ctx, a, x, y, c, { raw: true, scale: k }); return x + (a ? SW.textW(a) : 0) * k; };
    function blue(ctx, s, p) {   // it has crashed
      const q = s - CRASH, f = TH.foe(p), name = f ? (SW.data.heroes[f.hero] || {}).name || '?' : '?', big = say(name).toUpperCase(), pc = s < STEP[0] ? 0 : min(100, STEP.filter(a => s >= a).length * 20), dead = pc / 100; rect(ctx, q < 2 ? WH : BLUE, 0, 0, 480, 270); if (q < 2) return; for (let y = 0; y < 270; y += 3) rect(ctx, '#122cc0', 0, y, 480, 1);
      const nw = SW.textW(say('FATAL ERROR')) * 2 + 16; rect(ctx, WH, 30, 26, nw, 22); text(ctx, 'FATAL ERROR', 38, 28, BLUE, { scale: 2 }); let cx = 30, cy = 62, cs = 2; if (q > 5) { cx = typed(ctx, 'PERSON NOT FOUND:', (q - 5) * 2.4, 30, 62, WH, 2); }
      const ks = max(2, min(5, floor(270 / max(20, SW.textW(big))))); if (q > 13) { cx = typed(ctx, big, (q - 13) * 1.3, 30, 88, WH, ks); cy = 88; cs = ks; } const y2 = 88 + ks * 11;
      if (q > 20) { cx = typed(ctx, 'DELETING', (q - 20) * 2, 30, y2 + 6, '#c8d4ff', 2) + 8; text(ctx, pc + '%', cx, y2 + 6, WH, { scale: 2 }); cx += SW.textW(pc + '%') * 2; cy = y2 + 6; cs = 2; rect(ctx, WH, 30, y2 + 32, 250, 16); rect(ctx, BLUE, 32, y2 + 34, 246, 12); for (let i = 0; i < 20; i++) if (i < dead * 20) rect(ctx, WH, 34 + i * 12.2, y2 + 36, 10, 8); }
      if (q > 38) { typed(ctx, 'PRESS ANY KEY.', (q - 38) * 1.6, 30, 222, '#c8d4ff', 1); if (q > 48) cx = typed(ctx, 'NO KEY FOUND.', (q - 48) * 1.6, 30, 236, '#c8d4ff', 1); cy = q > 48 ? 236 : 222; cs = 1; } if (s % 10 < 6) rect(ctx, WH, cx + 3, cy, 5 * cs, 9 * cs);
      const o = f && TH.snap(f.p); if (o) { const X = 384, Y = 226, k = 4; TH.stamp(ctx, o, X, Y, [NIGHT, '#4a6cff', '#c0d0ff', '#ffffff'], { sx: k, sy: k, d: -1 }); for (let i = 0; i < 20; i++) for (let j = 0; j < 24; j++) if (h2(i * 3, j * 5 + 2) < dead * 1.05 - (dead < 1 ? j * 0.008 : -1)) rect(ctx, BLUE, X - 100 + i * 10, Y - 218 + j * 10, 10, 10); STEP.forEach(a => { const g = s - a; if (g >= 0 && g < 6) for (let i = 0; i < 22; i++) bit(ctx, X - 46 + 92 * h2(i, a) + (h2(i, 4) - 0.5) * g * 12, Y - 190 * h2(i, a + 3) - g * 3, 10 - g, i % 3 ? WH : i % 2 ? CY : MG); }); }
      if (STEP.includes(s)) tear(ctx, 0, 0, 480, 270, 26, s);
    }
    function dark(ctx, s) {   // it starts again: a caret, a word, and the picture comes back in larger squares than it has
      if (s < BACK) { rect(ctx, '#000000', 0, 0, 480, 270); if (s % 6 < 4) rect(ctx, WH, 30, 28, 10, 18); if (s > DARK + 3) typed(ctx, 'RESTARTING', (s - DARK - 3) * 3, 46, 28, WH, 2); return; }
      const n = [48, 48, 32, 32, 20, 20, 12, 12, 6, 6][s - BACK] || 6; mosaic(ctx, n); if (s < BACK + 2) { ctx.globalAlpha = 0.5; rect(ctx, WH, 0, 0, 480, 270); ctx.globalAlpha = 1; }
    }
    // while the picture is hers to break it is drawn last of all, over the marks that other files put on every film
    const screen = TH.guard((ctx, s, p) => { ctx.save(); ctx.globalAlpha = 1; if (s < CRASH) { if (F.at !== p || s < F.s) keep(ctx); F.at = p; F.s = s; room(ctx, s); } else if (s < DARK) blue(ctx, s, p); else dark(ctx, s); ctx.restore(); if (s > CRASH) F.at = null; });
    const _vd = V.draw, whole = f => f && f.hero === 'glitch' && f.p && !f.p.dead && f.p.state === 'ult' && f.p.ugrand && f.p.st >= WINDOW; V.draw = function (ctx) {
      const f = AP.on && AP.film && G.scene === 'vs' && V.phase === 'fight' && !V.paused && V.f && V.f.find(whole), U = SW.clashUI || {}, a = U.on, b = SW.mvNoHud; if (!f) return _vd.apply(this, arguments);
      let r; U.on = false; SW.mvNoHud = true; try { r = _vd.apply(this, arguments); } finally { U.on = a; SW.mvNoHud = b; } if (f.p.st < FIN) screen(ctx, f.p.st, f.p); return r;
    };
    return {
      len: LEN, fin: FIN, bu: CRASH, own: FIN, cu0: 12, cu1: 34, c: [CY, MG, VIO, WH], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 0, 4], [12, 3.1, 1, 'hero', 2, 4], [33, 2.9, 1, 'hero', 2, 2], [34, 1.2, 0, 'mid', 0, -14, 'cut'], [BACK, 1.3, 0, 'mid', 0, -14], [FIN - 2, 1.45, 0, 'target', 0, -12], [FIN, 1.3, 0, 'target', 0, -16], [FIN + 14, 1.3, 0, 'target', 0, -16], [FIN + 34, 1.1, 0, 'mid'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 10, to: 33, c1: CY, c2: MG, tag: 'THE THORN KING', glyph(ctx, x, y) { win(ctx, x, y, 22, 20, { bar: MG }); cross(ctx, x, y + 4, 5, 2, WH); } }),
      every(s, { T, p }) {
        if (s === 1) { F.side = T ? (T.x >= p.x ? 1 : -1) : p.face; sfx('charge'); } if (s === 6 || s === 14) sfx('blip'); if (s === 24) { sfx('perfect'); fx.flash(CY, 4); }
        if (s > 2 && s < 34) AP.fx({ x: p.x, y: p.y, life: 2, draw(ctx, q, x, y) {   // what is missing of her comes back to her
          if (s < 26) for (let i = 0; i < 34; i++) { const t0 = 3 + h2(i, 2) * 12, k = c1((s - t0) / 10); if (k <= 0 || k >= 1) continue; const a = h2(i, 5) * PI * 2, r = 74 * (1 - k * k); rect(ctx, BITS[i % 3], x - 4 + cos(a) * r, y - 24 + sin(a) * r * 0.8, 3, 3); } const l = s - 22; if (l >= 0 && l < 10) { rect(ctx, WH, x - 24, y - l * 5.4, 48, 2); rect(ctx, CY, x - 24, y - l * 5.4 + 2, 48, 1); }
        } });
        if (s === WINDOW) { sfx('gate'); sfx('deny'); } if (s === CLICK) { sfx('blip'); sfx('block'); } if (s >= POP && s < CRASH - 4 && (s - POP) % 3 === 0) sfx('deny'); if (s === CRASH - 6) sfx('roar'); if (s === CRASH) { sfx('die'); sfx('gate'); } if (s > CRASH + 5 && s < CRASH + 34 && s % 3 === 0) sfx('move'); if (STEP.includes(s)) { sfx('hit'); sfx('blip'); } if (s === DARK) sfx('back'); if (s === BACK) sfx('level'); if (s >= BACK && s < FIN && s % 2 === 0) sfx('move');
        if (T && s === DARK) { p.x = SW.clamp(T.x - F.side * 74, 18, G.zone.pw - 18); p.face = F.side; }
      },
      build() {},
      finish({ cx, cy, gy, p }) {
        AP.stop(13); fx.shake(20, 32); const yb = min(cy - 8, gy - 60); sfx('explode'); sfx('heavy'); sfx('perfect'); AP.bits(cx, cy, 26, { cols: [CY, MG, WH, VIO], sp: 6, sz: 4, grav: 0.2, life: 40, up: 2 });
        AP.fx({ x: cx, y: yb, life: 30, back: true, draw(ctx, q, x, y) {   // closed: the button is as tall as the picture, and they are on it
          const n = q.max - q.life, s = 158; if (n > 16) { for (let i = 0; i < 25; i++) { const k = (n - 16) / 14, X = x + (i % 5 - 2) * 33, Y = y + (floor(i / 5) - 2) * 33, a = Math.atan2(Y - y + 1, X - x + 1); const w = 31 * (1 - k * (0.5 + 0.5 * h2(i, 3))); rect(ctx, INK, X + cos(a) * k * 60 - w / 2 - 1, Y + sin(a) * k * 40 + k * k * 60 - w / 2 - 1, w + 2, w + 2); rect(ctx, (i % 5 === floor(i / 5) || i % 5 + floor(i / 5) === 4) ? WH : i % 2 ? MG : RED, X + cos(a) * k * 60 - w / 2, Y + sin(a) * k * 40 + k * k * 60 - w / 2, w, w); } return; }
          rect(ctx, CY, x - s / 2 - 12, y - s / 2, s, s); rect(ctx, VIO, x - s / 2 + 12, y - s / 2, s, s); rect(ctx, INK, x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6); rect(ctx, WH, x - s / 2, y - s / 2, s, s); rect(ctx, MG, x - s / 2 + 6, y - s / 2 + 6, s - 12, s - 12); rect(ctx, RED, x - s / 2 + 10, y - s / 2 + 10, s - 20, s - 20); cross(ctx, x, y, s * 0.6, 27, INK); cross(ctx, x, y, s * 0.6, 21, WH);
        } });
        AP.fx({ x: cx, y: cy, life: 34, draw(ctx, q, x, y) {
          const n = q.max - q.life, f = TH.foe(p), o = f && TH.snap(f.p); if (n < 12) { for (let i = 0; i < 13; i++) { const yy = y - 100 + i * 16 + h2(i, n >> 1) * 8, l = 90 + 190 * h2(i, 3 + (n >> 1)), h = 2 + R(8 * h2(i, 5) * h2(i, 6)), s = i % 2 ? 1 : -1, X = s > 0 ? x + 70 + 20 * h2(i, 8) : x - 70 - l; rect(ctx, INK, X - 1, yy - 1, l + 2, h + 2); rect(ctx, [CY, MG, WH][i % 3], X, yy, l, h); } if (o) { TH.stamp(ctx, o, x - 6, f.p.y - cy + y, CY, { sx: 1.25, sy: 1.25 }); TH.stamp(ctx, o, x + 6, f.p.y - cy + y, MG, { sx: 1.25, sy: 1.25 }); TH.stamp(ctx, o, x, f.p.y - cy + y, INK, { sx: 1.25, sy: 1.25 }); } }
          const u = max(0, n - 3), k = n / 34; if (n < 24) arrow(ctx, x + 12 + u * u * 0.7, y + yb - cy + 6 + (n < 3 ? 3 : 0) + u * 3, 2.6, 4); for (let i = 0; i < 40; i++) { if (k > 0.5 + h2(i, 3) * 0.5) continue; const a = h2(i, 7) * PI * 2, v = 30 + 150 * h2(i, 9), e = out(k * 1.3), s = max(2, R((5 + 13 * h2(i, 4) * h2(i, 2)) * (1 - k * 0.7))); bit(ctx, x + cos(a) * v * (0.25 + e), y + sin(a) * v * (0.25 + e) * 0.8 + k * k * 90, s, BITS[i % 5]); }
        } });
        fx.dust(cx, gy, 14);
      },
      pose(s) { return s < 22 ? ['guard', 0] : s < WINDOW ? ['cast', 1] : s < FIN ? ['idle', 0] : s < FIN + 26 ? ['cast', 1] : ['idle', (s >> 4) % 2]; },
      look(s, { p }) {
        const L = {}; if (V.paused) return L; if (s === FIN && G.hitstop > 9) L.impact = 'neg'; if (s > FIN + 1 && s < FIN + 8) L.draw = ctx => tear(ctx, 0, 0, 480, 270, 16 - (s - FIN) * 2, s); void p; return L;
      }
    };
  };

  TH.hero('glitch', {
    hero: { name: 'Glitch', alias: 'The Girl in the Screens', title: 'Nobody\'s Subject', energy: 'Bandwidth', color: '#ff3ad8', colorHi: '#30f0ff', element: 'Code', sig: 'Copy, Paste', combo: 'fist', route: 'nyra', pitch: 1.2, trait: 'dropout', blurb: 'She climbs out of any lit screen.\nHalf of her has not loaded yet.' },
    style: { name: 'deadpixel', def: { c: [MG, CY, WH, VIO], shape: 'chunk', g: 0.04, spd: 2.2, life: 14, drag: 0.92 } },
    moves: {
      u: { id: 'glitch_error', name: 'Error', dmg: 17, desc: 'A window flies out and leaves copies of itself behind.', cast: error },
      su: { id: 'glitch_lag', name: 'Lag', dmg: 19, desc: 'You hit the picture of where she was. She is somewhere else, and her answer is still loading.', cast: lag },
      i: { id: 'glitch_drag', name: 'Drag and Drop', dmg: 40, desc: 'A giant arrow draws a dotted box round the enemy, carries them off and lets go.', cast: drag },
      si: { id: 'glitch_corrupt', name: 'Corrupt', dmg: 46, desc: 'A stream of broken squares. The last skill the enemy used does not work for five seconds.', cast: corrupt },
      sig: { id: 'glitch_paste', name: 'Copy, Paste', dmg: 50, desc: 'Her last blow again, five times, each a pasted copy of her a little further on.', cast: paste },
      ult: { id: 'fatal_error', name: 'Fatal Error', dmg: 4, desc: 'The fight was only a window, and it stops responding. The whole screen crashes with the enemy\'s name on it. Then it starts again, without them.', fn: fatal }
    },
    mode: ['patch_form', 'Overwrite', 'For 10 s: +30% damage, and every second hit is written twice.'], awaken: ['full_resolution', 'Full Resolution', 'Awakening: +40% damage and super armour for 15 s. No pixel is missing, she is faster, and every window opens a second one.'], trait, fin, draw, film,
    lines: [['Skill issue.', '腕の問題。', 'Problema de habilidad.', '技术问题。'], ['Have you tried turning it off?', '電源、切ってみた？', '¿Has probado a apagarlo?', '你试过关机吗？'], ['Connection lost.', '接続が切れました。', 'Conexión perdida.', '连接已断开。']],
    rig: { head: 'glitch', sc: 0.97, limb: 3, bulk: 8, trailLen: 2, trailW: 5, c: { skin: '#f4ccbc', hair: '#30e4f8', hairD: '#ff3ad0', top: '#3e3e5a', arm: '#4a4a6c', fore: '#4a4a6c', hand: '#f4ccbc', pants: '#36447a', boots: '#2c2c42', chest: '#30f0ff', trail: '#2c2c42', glow: '#30f0ff', acc: '#12121a', eye: '#0a7898' } }, borrow: 'nyra',
    look: {
      kinds: 'RCGRP', chain: 'flat jab low ex', matter: 'chip', form: 'slits', swing: 'cross', pose: 'shrug', weight: '00000', ultForm: 'shatter', bal: [0.99, 1.00], words: ['ERROR', 'LOADING', 'COPY', 'CORRUPTED', 'NOT RESPONDING', 'PERSON NOT FOUND:', 'DELETING', 'PRESS ANY KEY.', 'NO KEY FOUND.', 'RESTARTING', 'OVR', 'FATAL ERROR'],
      motifs: { glitch_error: 'throw', glitch_lag: 'blink', glitch_drag: 'summon', glitch_corrupt: 'burst' },
      emblem: [[2, TH.po('-12,-10 12,-10 12,10 -12,10'), TH.po('-10,-5 10,-5 10,8 -10,8')], [4, TH.po('6,-9 10,-9 10,-6 6,-6')], [3, TH.po('-5,-2 -3,-4 0,-1 3,-4 5,-2 2,1.5 5,5 3,7 0,4 -3,7 -5,5 -2,1.5')]],
      own: { 2: ['paper', '#d8d4e8'], 4: ['glow', '#ff2a6a'], 3: ['glow', '#30f0ff'] }, debris: [['cube', 'glow', '#30f0ff'], ['cube', 'glow', '#ff3ad8'], ['cube', 'paper', '#ffffff']],
      stage: { em: 'crack', sk: 'towers', dr: 'glint', top: '#060818', hor: '#3a1a6a', open: 'blinds' }, blow: { a: 'slits', b: 'cage', z: 1 },
      throws: { 2: { look: 'glitchDrag', len: 41, path: [[7, 0, 0], [15, -6, 74], [28, 66, 96], [DROP, 74, 92], [41, 76, 0]], rel: 1, tick: [12, 23], go: [2.2, 4.6], slam: 3, dmg: 40 } }, grabs: { glitchDrag: GRAB }
    },
    tr: {
      'The Girl in the Screens': ['La Chica de las Pantallas', '屏幕里的女孩'], 'Nobody\'s Subject': ['Sujeto de Nadie', '不属于任何人的实验体'], 'Bandwidth': ['Ancho de Banda', '带宽'], 'Code': ['Código', '代码'],
      'She climbs out of any lit screen.': ['Sale de cualquier pantalla encendida.', '只要屏幕亮着，她就能爬出来。'], 'Half of her has not loaded yet.': ['La mitad de ella aún no se ha cargado.', '她还有一半没有加载完。'],
      'Error': ['Error', '错误'], 'A window flies out and leaves copies of itself behind.': ['Una ventana sale volando y deja copias de sí misma por el camino.', '一个窗口飞出去，沿途留下自己的残影。'],
      'Lag': ['Retraso', '延迟'], 'You hit the picture of where she was. She is somewhere else, and her answer is still loading.': ['Golpeas la imagen de donde estaba. Ella está en otra parte, y su respuesta aún se está cargando.', '你打中的是她刚才的画面。她在别处，她的反击还在加载。'],
      'Drag and Drop': ['Arrastrar y Soltar', '拖放'], 'A giant arrow draws a dotted box round the enemy, carries them off and lets go.': ['Una flecha gigante dibuja un recuadro de puntos alrededor del enemigo, se lo lleva y lo suelta.', '巨大的箭头用虚线框选中敌人，把人拖走，然后松手。'],
      'Corrupt': ['Corromper', '损坏'], 'A stream of broken squares. The last skill the enemy used does not work for five seconds.': ['Un torrente de cuadros rotos. La última habilidad que usó el enemigo deja de funcionar cinco segundos.', '一股破碎方块的洪流。敌人最后使用的技能五秒内失效。'],
      'Copy, Paste': ['Copiar, Pegar', '复制，粘贴'], 'Her last blow again, five times, each a pasted copy of her a little further on.': ['Su último golpe otra vez, cinco veces, cada una con una copia pegada de ella un poco más adelante.', '把她最后一击再来五次，每次都是贴在更前方的一个她。'],
      'Fatal Error': ['Error Fatal', '致命错误'], 'Overwrite': ['Sobrescribir', '覆盖写入'], 'Full Resolution': ['Resolución Completa', '全分辨率'],
      'For 10 s: +30% damage, and every second hit is written twice.': ['Durante 10 s: +30% de daño, y cada segundo golpe se escribe dos veces.', '10秒内伤害+30%，每第二次命中都会写入两遍。'],
      'Awakening: +40% damage and super armour for 15 s. No pixel is missing, she is faster, and every window opens a second one.': ['Despertar: +40% de daño y superarmadura durante 15 s. No le falta ni un píxel, es más rápida y cada ventana abre otra.', '觉醒：15秒内伤害+40%并获得霸体。她不再缺少任何像素，速度更快，每个窗口都会再打开一个窗口。'],
      'LOADING': ['CARGANDO', '加载中'], 'COPY': ['COPIA', '复制'], 'CORRUPTED': ['CORRUPTA', '已损坏'], 'NOT RESPONDING': ['NO RESPONDE', '未响应'], 'PERSON NOT FOUND:': ['PERSONA NO ENCONTRADA:', '找不到此人：'], 'DELETING': ['BORRANDO', '正在删除'], 'PRESS ANY KEY.': ['PULSA CUALQUIER TECLA.', '请按任意键。'], 'NO KEY FOUND.': ['NO HAY NINGUNA TECLA.', '找不到任何键。'], 'RESTARTING': ['REINICIANDO', '正在重新启动'], 'OVR': ['SOB', '改写'], 'FATAL ERROR': ['ERROR FATAL', '致命错误'], 'ERROR': ['ERROR', '错误']
    },
    ultTr: ['La pelea era solo una ventana, y deja de responder. La pantalla entera se cuelga con el nombre del enemigo. Luego arranca otra vez, sin él.', '这场战斗只是一个窗口，而它停止响应了。整个屏幕崩溃，上面写着敌人的名字。然后重新启动，只是少了那个人。']
  });
  art.HEADS.glitch = ['...MMMMM...', '..MHHhhhM..', '.HHHHhhhhh.', 'HHHHhhhhhhh', 'HHMMMhhshs.', 'HHMgMssess.', 'HHMMMssess.', '.HHSsssssss', '.H.SsswwS..', '...Sssss...'];   // half blue-green, half pink; the ear cup of the headphones with its ring; the grin
  TH.sheet(() => {
    const base = art.sheets.glitch; if (!base || !base.cfg) return; const cfg = () => JSON.parse(JSON.stringify(Object.assign({}, base.cfg)));
    for (let l = 0; l < 3; l++) for (let k = 0; k < 3; k++) { art.bake('glitch_' + l + k, cfg(), 'hero'); art.edit(art.sheets['glitch_' + l + k], broken(l, k)); } art.edit(base, broken(1, 0));
    const a = cfg(); Object.assign(a, { sc: 1, outline: '#0a0a14' }); Object.assign(a.c, { skin: '#ffdccc', hair: '#58f4ff', hairD: '#ff58e0', top: '#46466a', arm: '#54547e', fore: '#54547e', hand: '#ffdccc', pants: '#3c4e94', boots: '#343450', chest: '#ffffff', trail: '#343450', glow: '#ffffff', eye: '#0a90b8' }); ['skinD', 'topD', 'pantsD', 'bootsD', 'accD', 'trailD', 'armD', 'handD', 'foreD'].forEach(q => delete a.c[q]); art.bake('glitch_aw', a, 'hero'); art.edit(art.sheets.glitch_aw, broken(0, 0, true));
  });
})();
