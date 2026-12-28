'use strict';
// Shattered Worlds — Gilda, the Golden Queen (The Thorn King). Everything she has ever touched has turned to gold, so she
// wears long black gloves, and nobody has held her hand since she was six. Her gold is a liquid first: heavy, slow and
// bright, it drips and runs, sets with a flash, and cracks into leaf.
//   passive  every few seconds a shot that reaches her turns to gold and drops at her feet (a lump, with a clink)
//   U        Needles: a flick of the hand, the gold sets into needles in the air. Bare-handed: five, and three more from the left
//   S+U      Gilt Floor: the floor turns to gold and climbs up the shoes: about a second without a step. Bare-handed: to both sides
//   I        The Great Hand: a golden hand, larger than a man, comes up out of the floor and closes. Bare-handed: a second one
//   S+I      Molten Lash: a whip of liquid gold over her head; where it lands it sets into a wave, and the wave breaks. Bare-handed: and back again
//   W+O      Touch: one glove comes off. The one she touches is a statue; she looks at it; then the gold bursts
//   S+O      Fine Gold: her blows leave gold on the enemy, and it is heavy. O: both gloves off, for good and all
//   W+I      The Richest World: she lays one bare hand on the ground
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc, later } = TH, PI = Math.PI, atan2 = Math.atan2, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor;
  const GOLD = ['#2a1604', '#6e420a', '#b87a14', '#e0a020', '#ffd766', '#fffbe6'], EDGE = '#fffbe6';   // a body turned to gold, dark to light
  const LIQ = { kind: 'skin', len: 4, amp: 1, ramp: ['#1c0e02', '#4e2c06', '#8e5c0e', '#c8881a', '#eab036', '#ffdc7c', '#fffdf0'] };   // while it runs
  const SET = { kind: 'metal', len: 4, amp: 1, ramp: ['#1c0e02', '#5a3408', '#9a6410', '#d0921c', '#f2c040', '#ffe99a', '#ffffff'] };   // when it has set
  const GC = ['#3a2006', '#e0a020', '#fff0b0'];
  const bare = p => p.awakeT > 0;

  // ================= the gown =================
  // the rig gives her legs and arms; the gown is sewn over them, frame by frame, when a frame is first painted: a skirt
  // round whatever the legs do, peaked shoulders, the spikes of the crown. On the way it notes where her hands are
  const C = { skin: '#7a4a2c', skinD: '#553018', hair: '#1a1322', hairD: '#5a4668', top: '#241c30', topD: '#17111f', arm: '#2b2239', armD: '#1a1425', fore: '#43365a', foreD: '#241c33', hand: '#5c4b78', handD: '#2e2540', pants: '#1f192a', pantsD: '#16111e', boots: '#201a2b', bootsD: '#17121f', belt: '#e0a020', chest: '#ffd24a', acc: '#ffd24a', accD: '#c88a1c', white: '#fff6dc', eye: '#ffcf40', glow: '#ffe08a' };
  const CA = Object.assign({}, C, { fore: '#e6a622', foreD: '#a8700f', hand: '#ffe08a', handD: '#d89a20' }), INK = { gilda: '#0a0a12', gilda_aw: '#4a2c08' };
  const num = h => parseInt(h.slice(1), 16), SK = ['#120d1a', '#1f182b', '#372b4b', '#75629a'].map(num), HEM = ['#8a5a12', '#e8b030', '#ffe9a0'].map(num);
  function sew(id, c) {
    const s = art.sheets[id]; if (!s) return; const LEG = new Set([c.pants, c.pantsD, c.boots, c.bootsD].map(num)), ARM = new Set([c.arm, c.armD, c.fore, c.foreD, c.hand, c.handD].map(num)), ink = num(/_aw/.test(id) ? INK.gilda_aw : INK.gilda), spot = s.gdSpot = [];
    art.edit(s, (im, i) => {
      const w = im.width, h = im.height, d = im.data, fresh = [], at = (x, y) => { const k = (y * w + x) * 4; return x < 0 || y < 0 || x >= w || y >= h || !d[k + 3] ? -1 : d[k] << 16 | d[k + 1] << 8 | d[k + 2]; };
      const set = (x, y, v) => { if (x < 1 || y < 1 || x > w - 2 || y > h - 2) return; const k = (y * w + x) * 4; d[k] = v >> 16; d[k + 1] = v >> 8 & 255; d[k + 2] = v & 255; d[k + 3] = 255; fresh.push([x, y]); };
      const find = v => { let n = 0, a = 0, b = 0, top = 1e9, tx = 0, tn = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) === v) { n++; a += x; b += y; if (y < top) { top = y; tx = 0; tn = 0; } if (y === top) { tx += x; tn++; } } return n ? { x: a / n, y: b / n, top, tx: tx / tn, tn, n } : null; };
      const F = find(num(c.hand)), B = find(num(c.handD)), rel = q => (q ? [q.x - s.ox, q.y - s.oy] : null); spot[i] = { f: rel(F), b: rel(B) };
      const lo = [], hi = []; let y0 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (LEG.has(at(x, y))) { if (y0 < 0) y0 = y; y1 = y; if (lo[y] === undefined) lo[y] = x; hi[y] = x; }
      if (y0 >= 0) {
        for (let y = y0 + 1; y <= y1; y++) { if (lo[y] === undefined) { lo[y] = lo[y - 1]; hi[y] = hi[y - 1]; } lo[y] = min(lo[y], lo[y - 1] + 1.4); hi[y] = max(hi[y], hi[y - 1] - 1.4); }
        const flat = y1 - y0 < 13; for (let y = y0; y <= y1; y++) {
          const f = (y - y0) / max(1, y1 - y0), a = R(lo[y] - (flat ? 0 : 0.6 + 4 * f * f)), b = R(hi[y] + (flat ? 0 : 0.6 + 2.6 * f * f)); for (let x = a; x <= b; x++) {
            const v = at(x, y); if (v !== -1 && v !== ink && !LEG.has(v)) continue; if (v === ink && [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some(q => ARM.has(q))) continue;
            const u = (x - a) / max(1, b - a), fold = sin(u * 10 + f * 1.6 + i * 0.8); set(x, y, !flat && y >= y1 - 1 ? ((x * 3 + i) % 7 === 0 ? HEM[2] : HEM[y === y1 ? 0 : 1]) : x >= b ? SK[3] : u < 0.16 || fold < -0.5 ? SK[0] : fold > 0.62 ? SK[2] : SK[1]);
          }
        }
      }
      const T = find(num(c.top)); if (T && y0 >= 0 && y1 - y0 >= 13) { const X = R(T.tx) + 1, Y = T.top; [[-2, 1, 2], [-1, 0, 4], [-3, 1, 6], [-3, 2, 5]].forEach(q => { for (let k = 0; k < q[2]; k++) { const x = X + q[0] + k, y = Y + q[1]; if (at(x, y) === -1 || at(x, y) === ink || at(x, y) === num(c.top) || at(x, y) === num(c.arm)) set(x, y, q[1] < 1 ? SK[3] : k > q[2] - 2 ? SK[2] : num(c.arm)); } }); }   // a peaked sleeve
      { let by = -1, x0 = 0, n = 0; const acc = num(c.acc); for (let y = 0; y < h && by < 0; y++) { n = 0; for (let x = 0; x < w; x++) if (at(x, y) === acc) { if (!n) x0 = x; n++; } if (n >= 6) by = y; } if (by >= 0) [3, 4, 6, 4, 3].forEach((q, k) => { const x = R(x0 + 0.4 + k * (n - 1.8) / 4); for (let j = 1; j <= q; j++) set(x, by - j, j === q ? num('#fffbe0') : j > q - 2 ? num('#ffe48a') : acc); });
        if (by >= 0) {   // her hair, braided into a knot behind the crown, a gold pin through it; and the collar, standing up behind her neck
          const free = (x, y) => { const v = at(x, y); return v === -1 || v === ink; }, bx = x0 - 1.5, cy = by + 2.5; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.hypot(x, y * 0.95); if (r > 4.1 || !free(R(bx + x), R(cy + y))) continue; set(R(bx + x), R(cy + y), r > 3.3 ? (x + y < -2 ? 0x7a6490 : 0x120d1a) : (x - y + 20) % 4 === 0 ? 0x6a5680 : (x + y) % 3 === 0 ? 0x1a1322 : 0x33273f); }
          set(R(bx - 1), R(cy), 0xffd24a); set(R(bx), R(cy - 1), 0xffd24a); if (T) for (let j = 0; j < 6; j++) { const x = x0 + 1 - R(j * 0.7), y = T.top + 1 - j; if (free(x, y)) set(x, y, SK[2]); if (free(x - 1, y)) set(x - 1, y, SK[3]); }
        }
      }
      fresh.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => { const X = x + q[0], Y = y + q[1]; if (X < 0 || Y < 0 || X >= w || Y >= h || at(X, Y) !== -1) return; const k = (Y * w + X) * 4; d[k] = ink >> 16; d[k + 1] = ink >> 8 & 255; d[k + 2] = ink & 255; d[k + 3] = 255; }));
    });
  }
  const RIG = { head: 'gilda', sc: 1.06, limb: 3, bulk: 6, c: C };
  // js/clan-poses.js bakes every sheet again with stances, js/anim2.js bakes the frames in between ('+'): each gets its gown here
  const MINE = /^gilda(_aw)?[+!]?$/, _bake = art.bake; art.bake = function (id) { const r = _bake.apply(this, arguments); if (MINE.test(id)) { try { sew(id, /_aw/.test(id) ? CA : C); } catch (e) { console.error('gilda gown', e); } } return r; };
  TH.sheet(() => art.bake('gilda_aw', Object.assign({}, RIG, { outline: INK.gilda_aw, c: Object.assign({}, CA) }), 'hero'));
  // in an ultimate the hero is drawn larger (js/ult-grand.js); her train and what drips from her hands grow with her
  const grown = p => { const U = SW.ultGrand, u = p.state === 'ult' && p.ugrand && U && U.big ? p.ugrand.pl.len : 0; return u ? 1 + U.sprite * ease((p.st || 0) / 12) * (1 - ease(((p.st || 0) - (u - 10)) / 10)) : 1; };
  // her hands in the frame she was last drawn in: beside her, as if facing right
  const spot = (p, back) => { const q = p.thFrame, s = q && q.s && q.s.gdSpot, o = s && s[q.f], h = (o && (back ? o.b || o.f : o.f || o.b)) || [13, -22], g = grown(p); return g > 1.01 ? [h[0] * g, h[1] * g] : h; };
  const hand = (p, back) => { const q = spot(p, back); return [p.x + p.face * q[0], p.y + q[1]]; };

  // ================= liquid gold =================
  // one tone after the other, each smaller and nearer the light: dark edge, shade, body, light, and a white glint that runs along it
  const TONE = ['#1c0e02', '#7a4a0a', '#c08018', '#eab036', '#ffdc7c', '#fffdf0'], SIZE = [1, 1, 0.84, 0.62, 0.36, 0.2], UP = [0, 0, 0.1, 0.2, 0.36, 0.44];
  const BALL = new Map(), ball = (d, c) => { const k = d + c; let v = BALL.get(k); if (!v) { v = document.createElement('canvas'); v.width = v.height = d; const x = v.getContext('2d'), h = d / 2; x.fillStyle = c; for (let j = 0; j < d; j++) { const q = j + 0.5 - h, w = R(Math.sqrt(max(0, h * h - q * q)) * 2); if (w > 0) x.fillRect(R((d - w) / 2), j, w, 1); } BALL.set(k, v); } return v; };
  const walk = (pts, step) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const all = L[L.length - 1], W = []; let i = 1; for (let d = 0; d <= all; d += step) { while (i < pts.length - 1 && L[i] < d) i++; const u = c1((d - L[i - 1]) / max(0.01, L[i] - L[i - 1])), a = pts[i - 1], b = pts[i]; W.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), all ? d / all : 0, d, 1]); } return W; };
  // a thick thread of it along points [[x, y], ...], r0 -> r1 thick; t makes it flow. o { from, to 0-1, flow, tone }
  const thread = (ctx, pts, r0, r1, t, o) => {
    o = o || {}; const a = o.from || 0, b = o.to === undefined ? 1 : o.to, W = walk(pts, o.step || max(1.5, min(r0, r1) * 0.6)).filter(q => q[2] >= a && q[2] <= b && q[0] > -12 && q[0] < SW.W + 12 && q[1] > -12 && q[1] < SW.H + 12); if (!W.length) return;
    for (const q of W) q[4] = lerp(r0, r1, q[2]) * (1 + (o.flow === undefined ? 0.16 : o.flow) * sin(q[3] * 0.24 - t * 0.45));
    (o.tone || TONE).forEach((c, k) => { for (const q of W) { if ((k === 5 && sin(q[3] * 0.17 - t * 0.3) < 0.5) || (k > 3 && q[4] < 1.2)) continue; const d = max(1, R((q[4] * SIZE[k] + (k ? 0 : 1)) * 2)); ctx.drawImage(ball(d, c), R(q[0] + q[4] * UP[k] * 0.3 - d / 2), R(q[1] - q[4] * UP[k] - d / 2)); } });
  };
  // a drop of it, l long above its round end
  const drop = (ctx, x, y, r, l) => TONE.forEach((c, k) => { if (k > 3 && r < 1.4) return; const d = max(1, R((r * SIZE[k] + (k ? 0 : 1)) * 2)); if (l && k < 4) rect(ctx, c, x - (k ? 0 : 1), y - r - l * (1 - k * 0.15) - (k ? 0 : 1), k ? 1 : 3, l * (1 - k * 0.15) + 1); ctx.drawImage(ball(d, c), R(x + r * UP[k] * 0.3 - d / 2), R(y - r * UP[k] - d / 2)); });
  // gold lying over the floor from x0 to x1 (on the screen), y the floor's edge: it runs down the front in drips. o { set 0-1 hard, gone 0-1 flaking away, seed }
  const pool = (ctx, x0, x1, y, t, o) => {
    o = o || {}; const n = R((x1 - x0) / 2), sd = o.seed || 1, set = o.set || 0, gone = o.gone || 0; if (n < 2) return;
    for (let i = 0; i < n; i++) {
      const X = R(x0) + i * 2, e = Math.sqrt(c1(min(i + 0.5, n - i - 0.5) / 5)); if (gone > 0 && h2(i >> 1, sd + 40) < gone * 1.25) continue;
      const c = floor(i / 8), q = 1 - abs(i - c * 8 - 2 - floor(h2(c, sd) * 4)) / 2.6, D = q > 0 ? Math.sqrt(q) * (4 + h2(c, sd + 3) * 10) * out((t - 3 - h2(c, sd + 5) * 10) / 22) * (1 - gone) : 0, top = y - R(3 * e), lip = y + R(3 * e), end = lip + R(D * e), g = sin(i * 0.42 - t * 0.12), shut = set > 0.5 && i % 9 === 0;
      rect(ctx, '#1c0e02', X, top - 1, 2, end - top + 2); rect(ctx, '#8e5c0e', X, lip, 2, end - lip); rect(ctx, shut ? '#8e5c0e' : '#dca028', X, top, 2, lip - top + 1); rect(ctx, shut ? '#b87a14' : '#ffe08a', X, top, 2, 1);
      if (e > 0.9) rect(ctx, shut ? '#b87a14' : '#fff0b0', X, lip - 1, 2, 1); if (D > 2) { rect(ctx, '#eab036', X, lip, 1, end - lip); if (q > 0.6) rect(ctx, '#fffbe6', X, end - 2, 1, 1); } if (g > 0.9 && !shut) rect(ctx, '#ffffff', X, top + (i & 1), 2, 2);
    }
  };

  // ================= gold that has set =================
  const GEM = { kind: 'glass', len: 3, amp: 1, ramp: ['#12041e', '#2c0c4a', '#5a1e94', '#8a3cd8', '#b87cff', '#f0e0ff', '#ffffff'] }, BLK = { kind: 'skin', len: 4, amp: 1, ramp: ['#04030a', '#0e0a16', '#1e1730', '#352a4c', '#544472', '#8a76b0', '#e4d8f8'] }, NAIL = PI / 2;
  // the great hand: palm to us, the wrist on the floor at (0, 0). c 0 open ... 1 shut; part 0 the wrist and palm, 1 the fingers and the thumb: whoever it takes is between them
  const FING = [[-15.5, -46, 36, 5, -0.26], [-5.5, -51, 43, 5.5, -0.08], [5.5, -50, 41, 5.3, 0.08], [15.5, -44, 32, 4.6, 0.26]];
  const nail = (S, bx, by, vx, vy, r, n, z) => S.group(SET, { z, sm: 0, dark: 0.1 }, () => S.slab([[bx - vy * r * 0.62, by + vx * r * 0.62], [bx + vx * n * 0.45 - vy * r * 0.5, by + vy * n * 0.45 + vx * r * 0.5], [bx + vx * n, by + vy * n], [bx + vx * n * 0.45 + vy * r * 0.5, by + vy * n * 0.45 - vx * r * 0.5], [bx + vy * r * 0.62, by - vx * r * 0.62]], 1.6, 3));
  const palm = (c, part, m, o) => sc(['gdHand', c, part, m === SET ? 1 : m === BLK ? 2 : 0].join(), 104, 128, 52, 112, S => {
    if (!part) {
      S.group(m, { sm: 5 }, () => { S.cap(0, 6, 11, 0, -16, 10.5); S.ell(0, -34, 20, 19, 0); S.ell(-11, -26, 10, 14, 0.45); S.ell(11, -25, 9.5, 14, -0.3); }); S.group(m, { z: 3, sm: 3, dark: 0.05 }, () => FING.forEach(f => S.ell(f[0] * 0.94, f[1] + 4, 5.4, 5, 0)));
      S.shade([[-16, -40], [-6, -37], [6, -39], [17, -35]], -0.3, 1); S.shade([[-13, -34], [-2, -31], [9, -26]], -0.3, 1); S.shade([[-9, -40], [-3, -32], [-3, -22], [-5, -15]], -0.32, 1); S.shade([[4, -36], [5, -27], [3, -18]], -0.16, 1);
      if (m === BLK) return; S.group(SET, { z: 9, sm: 1 }, () => { S.cap(-12, -6, 3, 12, -6, 3, { dir: 0 }); for (let i = -2; i <= 2; i++) S.cap(i * 5, -7, 1.8, i * 5.4, -15 - (2 - abs(i)) * 1.5, 0.5); }); S.group(GEM, { z: 14, sm: 0 }, () => S.ell(0, -6, 3.2, 3.2, 0)); return;
    }
    const P3 = [lerp(0.1, 1.2, c), lerp(0.3, 2.8, c), lerp(0.5, 3.7, c)];
    FING.forEach((f, i) => {
      const a = -NAIL + f[4] * (1 - c * 0.85), ux = cos(a), uy = sin(a), L = [0.46, 0.3, 0.26], q = [[f[0] * (1 - c * 0.06), f[1]]], zs = [0], r = f[3]; P3.forEach((p, k) => { const l = f[2] * L[k]; q.push([q[k][0] + ux * l * cos(p), q[k][1] + uy * l * cos(p)]); zs.push(zs[k] + l * sin(p)); }); const Z = k => 5 + zs[k] * 0.5;
      S.group(m, { z: Z(0), sm: 1.6 }, () => S.cap(q[0][0], q[0][1], r, q[1][0], q[1][1], r * 0.94)); S.group(m, { z: Z(1) + 1, sm: 1.6 }, () => { S.cap(q[1][0], q[1][1], r * 0.95, q[2][0], q[2][1], r * 0.86); S.cap(q[2][0], q[2][1], r * 0.86, q[3][0], q[3][1], r * 0.6); });
      if (c < 0.6) [1, 2].forEach(k => S.shade([[q[k][0] - r, q[k][1]], [q[k][0] + r, q[k][1] - 0.5]], -0.28, 1));
      const back = P3[2] > NAIL, dx = q[3][0] - q[2][0], dy = q[3][1] - q[2][1], l = Math.hypot(dx, dy) || 1, vx = l > 1.5 ? dx / l : ux, vy = l > 1.5 ? dy / l : uy; nail(S, q[3][0] - vx * (back ? 3 : 0), q[3][1] - vy * (back ? 3 : 0), vx, vy, r, back ? 9 : 8, Z(3) + (back ? 7 : -1));
      if (i === 2) { const x = lerp(q[0][0], q[1][0], 0.55), y = lerp(q[0][1], q[1][1], 0.55); S.group(SET, { z: Z(0) + 5, sm: 0 }, () => S.cap(x - r, y, 1.8, x + r, y, 1.8, { dir: 0 })); S.group(GEM, { z: Z(0) + 11, sm: 0 }, () => S.ell(x, y, 2.6, 2.6, 0)); }
    });
    const T = [[-17, -27], [lerp(-29, -20, c), lerp(-39, -36, c)], [lerp(-36, -8, c), lerp(-52, -37, c)], [lerp(-40, 3, c), lerp(-63, -33, c)]], tz = 6 + c * 22, dx = T[3][0] - T[2][0], dy = T[3][1] - T[2][1], l = Math.hypot(dx, dy);
    S.group(m, { z: tz, sm: 2 }, () => { S.cap(T[0][0], T[0][1], 7, T[1][0], T[1][1], 6); S.cap(T[1][0], T[1][1], 6, T[2][0], T[2][1], 5); S.cap(T[2][0], T[2][1], 5, T[3][0], T[3][1], 3.6); }); nail(S, T[3][0] - dx / l * 2 * c, T[3][1] - dy / l * 2 * c, dx / l, dy / l, 4, 9, tz + 5);
  }, o);
  // a splash that set while it was in the air: horns with a drop at the end
  const HORNS = [[[-2, -1.75, 26, 5, 0.5, 2.6], [6, -1.35, 36, 6, 0.55, 3.2], [13, -0.95, 24, 4.6, 0.7, 2.4]], [[-6, -1.9, 18, 4.4, -0.4, 2.2], [2, -1.5, 44, 6.4, 0.45, 3.4], [11, -1.05, 30, 5, 0.6, 2.6]], [[-4, -1.7, 22, 4.6, 0.3, 0], [6, -1.2, 30, 5.6, 0.75, 3], [14, -0.7, 16, 4, 0.6, 2]]];
  const splash = (n, m, o) => sc('gdSplash' + n + (m === SET ? 's' : 'l'), 78, 66, 30, 58, S => {
    const ends = []; S.group(m, { sm: 4 }, () => { S.ell(4, -1, 18, 6, 0); HORNS[n].forEach(q => { let x = q[0], y = -2, A = q[1]; for (let i = 0; i < 18; i++) { const X = x + cos(A) * q[2] / 18, Y = y + sin(A) * q[2] / 18; S.cap(x, y, q[3] * (1 - i * 0.043), X, Y, q[3] * (1 - (i + 1) * 0.043)); x = X; y = Y; A += q[4] / 18; } ends.push([x + cos(A) * 2, y + sin(A) * 2, q[5], A]); }); });
    ends.forEach((q, i) => { if (q[2]) S.group(m, { z: 4 + i, sm: 0 }, () => S.ell(q[0], q[1], q[2], q[2] * 1.12, q[3])); });
  }, o);
  // a needle in 24 directions, thick at the eye, the light along one side
  const needle = (a, o) => { const i = ((R(a / (PI * 2) * 24) % 24) + 24) % 24; return sc('gdNeedle' + i, 60, 60, 30, 30, S => { S.rotate(i / 24 * PI * 2); S.group(SET, { sm: 0 }, () => S.slab([[-19, -1], [-16, -3.4], [-9, -3.2], [6, -2], [25, 0], [6, 2], [-9, 3.2], [-16, 3.4], [-19, 1]], 2, 5)); S.ln([[-15, 0], [-10, 0]], '#2a1604', 2, { on: 1 }); S.ln([[-7, -1], [17, -0.4]], '#ffffff', 1, { on: 1 }); }, o); };
  // the front of the gold as it runs over the floor: a small wave that keeps falling over
  const wave = i => sc('gdWave' + i, 78, 46, 50, 38, S => { const w = i / 3, h = 1 + sin(w * PI) * 0.18, e = w * 4; S.group(LIQ, { sm: 3 }, () => { S.slab([[-44, 2], [-30, -3], [-18, -8 * h], [-8, -16 * h], [2, -23 * h], [12, -25 * h], [21 + e, -21 * h], [25 + e, -14 * h], [23 + e, -9 * h], [18 + e, -13 * h], [12, -14 * h], [8, -9 * h], [9, -4], [15, 2]], 6, 9); }); S.group(LIQ, { z: 4, sm: 0 }, () => { S.ell(16 + e, -30 * h, 2.6, 2.4, 0); S.ell(24 + e, -27 * h + (i & 1) * 2, 1.9, 1.8, 0); S.ell(4 + e, -31 * h, 1.7, 1.6, 0); }); });
  const chip = i => sc('gdChip' + i, 18, 18, 9, 9, S => { S.rotate((i >> 2) * 0.8); S.group(SET, { sm: 0 }, () => S.slab([[[-5, 3], [-3, -4], [4, -5], [6, 1], [0, 5]], [[-6, 1], [0, -5], [5, 0], [2, 4]], [[-4, 4], [-5, -2], [1, -5], [5, 2]], [[-6, -1], [6, -3], [3, 3]]][i & 3], 2, 4)); });
  const nugget = i => sc('gdNugget' + i, 30, 30, 15, 15, S => { S.rotate(i * PI / 4); S.group(SET, { sm: 2 }, () => { S.ell(0, 0, 9, 7, 0.4); S.ell(5, -4, 4.6, 4, 0); S.ell(-6, 3, 4.4, 4, 0); S.cap(4, 3, 3, 10, 6, 1.4); }); });
  const plinth = m => sc('gdPlinth' + (m === SET ? 1 : 0), 80, 40, 40, 28, S => { S.group(m, { sm: 0 }, () => S.slab([[-30, 6], [-32, 1], [-27, -3], [27, -3], [32, 1], [30, 6]], 3, 6)); S.group(m, { z: 4, sm: 0 }, () => S.slab([[-24, -2], [-25, -7], [-21, -10], [21, -10], [25, -7], [24, -2]], 3, 6)); for (let i = -2; i <= 2; i++) S.group(GEM, { z: 9, sm: 0 }, () => S.ell(i * 9, 1.5, 1.8, 1.6, 0)); });
  // gold round a pair of feet, its edge pulled up into points
  const shoes = sc => sc('gdShoes', 50, 30, 25, 24, S => { S.group(SET, { sm: 3 }, () => { S.ell(0, 0, 17, 6, 0); S.ell(-5, -4, 8, 6, 0); S.ell(6, -4, 8, 6, 0); [[-13, -1.9, 11], [-6, -1.7, 15], [2, -1.5, 12], [9, -1.3, 16], [14, -1.1, 10]].forEach(q => S.cap(q[0], -2, 3, q[0] + cos(q[1]) * q[2], -2 + sin(q[1]) * q[2], 0.6)); }); });
  // her glove, empty: a cuff, a palm, limp fingers
  const glove = i => sc('gdGlove' + i, 36, 36, 18, 18, S => { S.rotate(i * PI / 4); S.group(BLK, { sm: 2 }, () => { S.cap(-13, 0, 4.4, 1, 0, 3.4); S.ell(4, 0, 4.6, 4.2, 0); }); [-3, -1, 1, 3].forEach((y, k) => S.group(BLK, { z: k & 1 ? 2 : 1, sm: 1 }, () => S.cap(7, y, 1.5, 13 - abs(y) * 0.6, y * 1.5 + 1, 1.1))); S.group(BLK, { z: 3, sm: 1 }, () => S.cap(2, 3, 1.6, 7, 7, 1.2)); S.group(SET, { z: 4, sm: 0 }, () => S.cap(-13, -4, 1.2, -13, 4, 1.2)); });

  // what is left when it breaks: pieces that fall and jump once, and leaf that takes its time. w x h the thing that broke, standing at (x, y)
  const G2 = 0.17, fall = (y, vy, t) => { const T = (-vy + Math.sqrt(vy * vy - 4 * G2 * y)) / (2 * G2); if (t < T) return y + vy * t + G2 * t * t; const v = (vy + 2 * G2 * T) * 0.36, q = t - T; return min(0, -v * q + G2 * q * q); };   // (y < 0 is above the floor)
  const crumble = (z, x, y, w, h, o) => {
    o = o || {}; const n = o.n === undefined ? 10 : o.n, sd = R(x * 3 + y), lf = o.leaf === undefined ? 18 : o.leaf, r = o.r || 24, sp = o.sp || 1; if (!o.mute) { sfx('shard'); burst(z, x, y - h * 0.55, { r, n: 12, cols: GC, chip: 'line' }); }
    show(z, x, y, 78, (ctx, sx, sy, t) => {
      for (let i = 0; i < n; i++) { const a = h2(i, sd) - 0.5, py = -1 - h2(i, sd + 1) * h, vx = (a * 5 + (h2(i, sd + 2) - 0.5) * 1.6) * sp + (o.vx || 0); if (t > 44 + h2(i, sd + 4) * 26) continue; const q = min(t, 40); blit(ctx, chip((i % 4) + 4 * ((t < 30 ? (t >> 2) + i : i) % 4)), sx + a * w + vx * q * (1 - q * 0.007), sy + fall(py, -(1.2 + h2(i, sd + 3) * 3.6) * sp, t) - 2, 1, 1, i % 3 ? 0.8 : 1.1, i % 3 ? 0.8 : 1.1); }
      flakes(ctx, sx, sy - h * 0.55, t, lf, r * 1.5, sd, h * 0.55);
    });
  };
  // flakes of gold leaf: they turn as they fall, bright flat and dark on edge. deep: how far below lies the floor
  const flakes = (ctx, x, y, t, n, r, sd, deep) => { for (let i = 0; i < n; i++) { const a = h2(i, sd + 7) * PI * 2, v = 6 + h2(i, sd + 8) * r, k = out(t / 18), q = sin(t * 0.3 + i * 2.1), X = x + cos(a) * v * k + sin(t * 0.08 + i * 1.7) * 6 * c1(t / 30), Y = y + sin(a) * v * k * 0.8 - 8 * k + max(0, t - 8) * (0.42 + h2(i, sd + 9) * 0.42); if (Y > y + deep || t > 48 + h2(i, 3) * 28) continue; rect(ctx, q > 0.4 ? '#fffbe6' : q > -0.3 ? '#ffd766' : '#9a6410', X - abs(q) * 2, Y, 1 + abs(q) * 3, abs(q) > 0.7 ? 2 : 1); } };
  // four points of light
  const glint = (ctx, x, y, r, c) => { r = R(r); if (r < 1) return; rect(ctx, c || '#ffffff', x - r, y, r * 2 + 1, 1); rect(ctx, c || '#ffffff', x, y - r, 1, r * 2 + 1); if (r > 3) rect(ctx, c || '#ffffff', x - 1, y - 1, 3, 3); };
  const on = f => f && f.p && !f.p.dead;

  // ================= U: Needles =================
  const SPOT = [[[4, -60], [20, -50], [27, -34]], [[-12, -62], [5, -66], [21, -57], [31, -42], [33, -25]]];
  const needles = (p, z, dmg) => {
    const aw = bare(p), L = SPOT[aw ? 1 : 0], n = L.length, each = aw ? dmg * 0.26 : dmg / 3, d = p.face, e = N.ahead(p, z, 330), out0 = i => 10 + i * 2; sfx('swing');
    const at = i => { const gap = e ? abs(e.x - p.x) : 99; return [d * min(L[i][0], max(2, gap - 14)), L[i][1]]; }, A = L.map((q, i) => { const o = at(i); return e ? max(-0.9, min(1.15, atan2(e.y - e.h * 0.55 - p.y - o[1], max(8, (e.x - p.x - o[0]) * d)))) : 0.02 + i * -0.03 + 0.06; });
    show(z, p.x, p.y, 10 + n * 2, (ctx, sx, sy, t) => {
      const h = spot(p), H = [sx + d * h[0], sy + h[1]], P = L.map((q, i) => { const o = at(i); return [sx + o[0], sy + o[1]]; });
      if (t < 8) thread(ctx, [[H[0], H[1]]].concat(aw ? P.slice().reverse() : P.slice().reverse()), 2.6, 1.8, t * 2, { from: c1((t - 5) / 3), to: c1(t / 4) });
      P.forEach((q, i) => { if (t < 4 || t >= out0(i)) return; if (t < 7) drop(ctx, q[0], q[1] + (t & 1), 2.2 + (t - 4) * 0.6, 0); else blit(ctx, needle(A[i], t < 9 ? { mono: '#fffbe6' } : undefined), q[0], q[1], d); if (t >= 7 && t < 10) glint(ctx, q[0], q[1], 9 - (t - 7) * 2); });
    }, { on: p, while: v => v.t < 9 || p.state === 'cast' });
    z.shots.push(new N.Drive(p, 12 + n * 2, (t, q, zz) => {
      p.pose = t < 4 ? ['a4', 0] : t < 11 ? ['launcher', 2] : ['cast', t < 11 + n * 2 ? 1 : 2]; if (p.onGround) p.vx *= 0.7; else p.vy = min(p.vy, 0.5); if (t === 7) sfx('shard');
      for (let i = 0; i < n; i++) if (t === out0(i)) {
        const o = at(i), a = A[i], v = 9.5; if (!(i & 1)) sfx('shoot');
        const s = N.shot(p, zz, 'ormolu', { x: p.x + o[0], y: p.y + o[1], vx: cos(a) * v * d, vy: sin(a) * v, w: 14, h: 12, dmg: each, kx: 1, ky: -0.8, stun: 22, life: 44, paint: (c, x, y, s2) => { for (let k = 0; k < 12; k++) rect(c, k < 3 ? '#fffbe6' : k < 7 ? '#ffd766' : '#a8700f', x - d * cos(a) * (19 + k * 3), y - sin(a) * (19 + k * 3) + sin(s2.t * 0.7 + k * 0.8) * k * 0.28, 3, k < 5 ? 2 : 1); blit(c, needle(a), x, y, d); },
          onEnd(g, z2) { const f = TH.foe(p), hit = this.hits > 0 && on(f), x = this.x + d * 4, y = this.y; sfx(hit ? 'burst' : 'shard'); burst(z2, x, y, { r: 10, n: 6, cols: GC, chip: 'line', life: 12 }); if (hit) { const b = f.p, dx = max(-7, min(7, x - b.x)), dy = max(-34, min(-8, y - b.y)); show(z2, b.x, b.y, 34, (c, X, Y, t2) => { if (t2 < 26 || t2 & 1) blit(c, needle(a, t2 < 3 ? { mono: '#fffbe6' } : undefined), X + dx - d * cos(a) * 12, Y + dy - sin(a) * 12, d); }, { on: b }); } else crumble(z2, x, y + 6, 10, 8, { n: 2, leaf: 6, r: 8, mute: true }); } });
        s.gd = 'needle';
      }
    }));
  };

  // ================= S+U: Gilt Floor =================
  // held by the feet: no step, no jump, no dash (js/thorn/thorn-late.js asks TH.keys before anything reads the keys)
  const _keys = TH.keys; TH.keys = f => { _keys(f); if (f.gdHeld > 0) { f.gdHeld--; ['left', 'right', 'jump', 'dash'].forEach(k => { delete SW.input.now[k]; SW.input.lastHit[k] = -99; }); } };
  function lay(p, z, d, reach, dmg, fy) {
    const HOLD = 58, V0 = 10, x0 = p.x + d * 10, hs = new Set(); let f = null, lock = 0;
    const v = show(z, x0, fy, 164, (ctx, sx, sy, t, q) => {
      const run = min(reach, t * V0), k = t * V0 - reach; pool(ctx, min(sx, sx + d * run), max(sx, sx + d * run), sy, t, { set: t > 17 ? 1 : 0, gone: c1((t - 132) / 32), seed: d > 0 ? 3 : 8 });
      if (k < 60) blit(ctx, wave((t >> 1) % 4), sx + d * (run - 10), sy + 1, d, 1, 1, k > 0 ? 1 - k / 64 : min(1, t / 3)); if (t > 16 && t < 23) { const w = (t - 16) / 7 * reach; rect(ctx, '#ffffff', min(sx + d * w, sx + d * (w + 14)), sy - 3, 14, 5); }   // it sets: a light runs over it
      if (q.held > 0) { const X = sx + (lock - x0), a = HOLD - q.held; blit(ctx, shoes(sc), X, sy + 1, d, 1, 1, out(a / 6)); if (a < 9) glint(ctx, X + d * 8, sy - 8, 8 - a); if (q.held < 16) { const c = c1((16 - q.held) / 12); TH.line(ctx, X - 8, sy - 1, X - 4, sy - 12, 1, '#2a1604', { to: c }); TH.line(ctx, X + 7, sy, X + 5, sy - 13, 1, '#2a1604', { to: c }); TH.line(ctx, X + 1, sy + 1, X - 1, sy - 9, 1, '#fffbe6', { to: c }); } }
    }, { hurts: true, hz: { x: x0 + d * reach / 2, half: reach / 2, at: 6 }, tick(q, g, zz) {
      const run = min(reach, q.t * V0), e = TH.foe(p);
      if (!f && q.t < 24 && on(e) && e.p.onGround && N.hit(min(x0 - d * 6, x0 + d * run), fy - 9, run + 6, 10, dmg * 0.5, { kx: 0, ky: 0, stun: 18, hitSet: hs, srcX: p.x }) && e.p.state === 'hurt' && !e.heldBy) { f = e; lock = e.p.x; q.held = HOLD; TH.coat(e.p, HOLD, GOLD, { grow: R(HOLD * 2.5), edge: EDGE }); sfx('block'); }
      if (!f || !(q.held > 0)) return; const b = f.p, free = b.dead || f.heldBy || b.state === 'ult' || b.state === 'awaken' || (q.held < HOLD - 3 && b.state === 'hurt' && b.vy < -1.6); q.held--;
      if (free) { q.held = 0; b.thCoat = null; crumble(zz, lock, fy, 24, 10, { n: 7, leaf: 10, r: 12 }); return; } b.x = lock; b.vx = 0; f.gdHeld = 2; if (b.y !== fy || b.vy) { b.y = fy; b.vy = 0; b.onGround = true; if (b.state === 'jump' || b.state === 'fall') b.enter('idle'); }
      if (!q.held) { b.thCoat = null; crumble(zz, lock, fy, 30, 22, { n: 12, leaf: 20, r: 20 }); fx.shake(3, 6); N.hurt(zz.ents[0], dmg * 0.5, { kx: d * 1.6, ky: -3, stun: 24, srcX: p.x }); }
    } });
    v.gd = 'floor'; v.held = 0; return v;
  }
  const gilt = (p, z, dmg) => {
    const aw = bare(p), d = p.face, fy = N.floorY(z, p.x, p.y); sfx('charge');
    show(z, p.x, p.y, 22, (ctx, sx, sy, t) => { const F = fy - p.y; [0, 1].forEach(b => { if (b && !aw) return; const h = spot(p, b), X = sx + d * h[0], Y = sy + h[1], k = b ? -d : d; thread(ctx, [[X, Y], [X + k * 2, Y + (F - h[1]) * 0.35], [X + k * 3, sy + F]], 2.4, 3.8, t * 2.4, { from: c1((t - 13) / 7), to: c1((t - 2) / 3) }); if (t > 4 && t < 20) blit(ctx, splash(2, LIQ), X + k * 3, sy + F + 1, k, 1, 0.8, (t < 8 ? (t - 4) / 4 : 1 - (t - 8) / 14) * 0.8); }); }, { on: p, while: () => p.state === 'cast' });
    z.shots.push(new N.Drive(p, 24, (t, q, zz) => { p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 3 ? ['a4', 0] : aw ? ['special', t < 18 ? 1 : 2] : ['cast', 2]; if (t === 5) { sfx('burst'); lay(p, zz, d, aw ? 158 : 130, dmg, fy); if (aw) lay(p, zz, -d, 158, dmg, fy); } }));
  };

  // ================= I: The Great Hand =================
  // T frames of gold welling up under somebody; the hand; ten frames later it shuts. m: how much of the damage
  function rise(p, z, T, dmg, x) {
    const fy = N.floorY(z, x, p.y - 4), h1 = new Set(), h3 = new Set(), side = p.face; let got = null;
    show(z, x, fy, T + 60, (ctx, sx, sy, t) => {
      const k = t - T, w = 30 * out(t / (T * 0.8)); pool(ctx, sx - w, sx + w, sy, t, { set: k > 14 ? 1 : 0, gone: c1((k - 30) / 28), seed: 5 }); ctx.beginPath(); ctx.rect(0, -80, SW.W, sy + 82); ctx.clip();
      if (k < 0) { const q = t / T; for (let i = 0; i < 5; i++) { const u = (t * 0.09 + h2(i, 4)) % 1, r = 2 + h2(i, 6) * 4; if (t > 2) drop(ctx, sx + (h2(i, 2) - 0.5) * 40 * q, sy - 1 - sin(u * PI) * (4 + q * 10), r * q * sin(u * PI) + 1, 0); } blit(ctx, splash(1, LIQ), sx - 4, sy + 2, 1, 1, 1.1, 0.12 + q * 0.3); return; }
      if (k >= 28) return; const c = k < 5 ? 0 : k < 7 ? 0.25 : k < 9 ? 0.5 : k < 10 ? 0.75 : 1, m = k < 13 ? LIQ : SET, o = k === 11 || k === 12 ? { mono: '#fffbe6' } : undefined, up = 104 * (1 - out((k + 1) / 4)) + (k > 9 && k < 14 ? (k & 1) * 2 : 0);
      if (k > 9 && k < 17) { TH.star(ctx, sx, sy - 44, 14, 70 - (k - 10) * 4, 11, 0.3 + k * 0.1, k < 13 ? '#fff0b0' : '#e0a020'); }
      if (k < 10) [-1, 1].forEach(s => blit(ctx, splash(s < 0 ? 0 : 1, LIQ), sx + s * 17, sy + 3, s, 1, 1, k < 4 ? 0.4 + k * 0.22 : 1.1 - (k - 4) * 0.17));
      blit(ctx, palm(c, 0, m, o), sx, sy + up + 2, side); if (got && on(got) && !o) TH.stamp(ctx, TH.snap(got.p), sx + (got.p.x - x), sy + (got.p.y - fy), null); blit(ctx, palm(c, 1, m, o), sx, sy + up + 2, side);
      if (k > 16) { const q = c1((k - 16) / 9); [[-4, -20, -10, -44, -2, -66], [4, -24, 12, -40, 8, -62], [0, -30, -14, -52, -20, -60]].forEach((a, i) => { TH.line(ctx, sx + a[0], sy + a[1], sx + a[2], sy + a[3], 2, '#2a1604', { to: c1(q * 2) }); if (q > 0.5) TH.line(ctx, sx + a[2], sy + a[3], sx + a[4], sy + a[5], i ? 1 : 2, '#2a1604', { to: q * 2 - 1 }); if (q > 0.4) TH.line(ctx, sx + a[0] + 1, sy + a[1], sx + a[2] + 1, sy + a[3], 1, '#fffbe6', { to: c1(q * 2) }); }); }
      else if (k > 12) { const g = (k - 12) * 11; rect(ctx, '#ffffff', sx - 20 + g, sy - 30 - g * 0.5, 7, 2); glint(ctx, sx + 12, sy - 66, 9 - abs(k - 14) * 2); }
    }, { hurts: true, hz: { x, half: 26, at: T }, tick(v, g, zz) {
      const k = v.t - T, f = TH.foe(p); if (k < -4) { const e = N.nearest(zz, x, p.y - 16, 170), to = e ? max(p.x - 170, min(p.x + 170, e.x)) : x; x += max(-5, min(5, to - x)); v.x = v.hz.x = x; }
      if (k === 0) { sfx('explode'); fx.shake(4, 8); }
      if (k === 1 && N.hit(x - 22, fy - 96, 44, 97, dmg * 0.36, { kx: 0, ky: -0.8, stun: 36, hitSet: h1, srcX: p.x }) && on(f) && f.p.state === 'hurt' && !f.heldBy) got = f;
      if (got && k > 1) { const b = got.p; if (k >= 10 || b.dead || got.heldBy || b.state !== 'hurt') got = k >= 10 ? null : on(got) && b.state === 'hurt' && !got.heldBy ? got : null; else { b.x += (x - b.x) * 0.5; b.y += (fy - 20 - b.y) * 0.4; b.vx = b.vy = 0; b.onGround = false; b.st = min(b.st, 8); } }
      if (k === 10) { sfx('heavy'); sfx('block'); fx.shake(9, 14); N.hit(x - 27, fy - 96, 54, 97, dmg * 0.64, { kx: side * 2.8, ky: -5.6, stun: 36, heavy: true, hitSet: h3, srcX: p.x }); } if (k === 12) sfx('perfect');
      if (k === 28) { crumble(zz, x, fy, 44, 84, { n: 20, leaf: 34, r: 34 }); fx.shake(3, 6); }
    } });
  }
  const great = (p, z, dmg) => {
    const aw = bare(p), d = p.face, aim = () => { const e = N.ahead(p, z, 190); return e ? e.x : p.x + d * 96; }; sfx('charge'); rise(p, z, 12, dmg, max(p.x - 170, min(p.x + 170, aim())));
    if (aw) later(z, 20, (g, zz) => { if (!p.dead && p.state !== 'hurt') { const e = N.nearest(zz, p.x, p.y - 16, 220); rise(p, zz, 10, dmg * 0.42, e ? e.x : p.x + d * 60); } });
    show(z, p.x, p.y, 34, (ctx, sx, sy, t) => { const h = spot(p), X = sx + d * h[0], Y = sy + h[1]; if (t < 26) { drop(ctx, X, Y - 1, 2 + sin(t * 0.5), 0); for (let i = 0; i < 3; i++) { const u = (t * 0.07 + i / 3) % 1; drop(ctx, X + (i - 1) * 2, Y + 3 + u * u * 24, 1.2, 3 * u); } } }, { on: p, while: () => p.state === 'cast' });
    z.shots.push(new N.Drive(p, aw ? 40 : 34, t => { p.vx *= 0.7; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < 11 ? ['cast', 2] : t < 21 ? ['launcher', 1] : ['charge', 1]; }));
  };

  // ================= S+I: Molten Lash =================
  const SWING = [[0, 4, -12, 0, -20, -6, -26], [6, 16, -46, -10, -86, -46, -74], [10, 20, -62, -34, -112, -88, -58], [12, 14, -84, 26, -124, 66, -104], [13.5, 40, -84, 104, -84, 140, -20], [15, 46, -16, 96, 4, 154, 20], [40, 46, -10, 96, 12, 154, 21]];
  const whip = t => { let i = 1; while (i < SWING.length - 1 && SWING[i][0] < t) i++; const a = SWING[i - 1], b = SWING[i], u = c1((t - a[0]) / (b[0] - a[0])), q = a.map((v, k) => lerp(v, b[k], u)); return TH.bez([0, 0], [q[1], q[2]], [q[3], q[4]], [q[5], q[6]], 16); };
  function ridge(p, z, d, dmg, at) {   // where it lies it sets, points upward; then it breaks. at: when
    const x0 = p.x, fy = N.floorY(z, p.x + d * 60, p.y), L = [[34, 0, 0.62], [56, 2, 0.78], [80, 1, 0.8], [104, 0, 1], [128, 1, 1.05], [150, 2, 0.9]];
    show(z, x0, fy, at + 34, (ctx, sx, sy, t) => {
      pool(ctx, min(sx + d * 18, sx + d * 162), max(sx + d * 18, sx + d * 162), sy, t, { set: t > 5 ? 1 : 0, gone: c1((t - at) / 26), seed: 7 }); if (t >= at) return;
      L.forEach((q, i) => { const s = t - (5 - i) * 0.5, k = s < 4 ? out(s / 4) * 1.15 : 1; if (s > 0) blit(ctx, splash(q[1], t < 6 ? LIQ : SET, t === 6 || t === 7 || t === at - 1 ? { mono: '#fffbe6' } : undefined), sx + d * q[0], sy + 2, d, 1, 0.94, q[2] * k); }); if (t > 7 && t < 16) { const w = (t - 7) * 18; glint(ctx, sx + d * (20 + w), sy - 16 - h2(t, 3) * 14, 7); }
    }, { hurts: true, hz: { x: x0 + d * 90, half: 74, at }, tick(v, g, zz) { if (v.t !== at) return; sfx('explode'); fx.shake(7, 12); N.hit(min(x0 + d * 12, x0 + d * 168), fy - 50, 156, 52, dmg, { kx: d * 3.2, ky: -4.8, stun: 32, heavy: true, srcX: p.x }); [48, 94, 140].forEach((q, i) => crumble(zz, x0 + d * q, fy, 40, 34, { n: 9, leaf: 14, r: 24 + i * 3, vx: d * 0.8 })); } });
  }
  const lash = (p, z, dmg) => {
    const aw = bare(p), d = p.face, turn = aw ? [0, 19] : [0]; sfx('charge');
    show(z, p.x, p.y, 24 + (aw ? 19 : 0), (ctx, sx, sy, t) => turn.forEach((t0, j) => {
      const q = t - t0; if (q < 1 || q > 23) return; const h = spot(p, j), X = sx + d * h[0], Y = sy + h[1], at = s => whip(s).map(w => [X + d * w[0], Y + w[1]]), end = at(q)[16], thin = c1((q - 16) / 7);
      if (q > 11 && q < 16) { thread(ctx, at(q - 1.4), 2.4, 4, 0, { tone: ['#6e420a'] }); thread(ctx, at(q - 0.7), 3, 5, 0, { tone: ['#b87a14', '#e0a020'] }); }
      thread(ctx, at(q), 3.4 - thin * 2, 5.6 - thin * 4, t * 1.6, { to: c1(q / 7), from: thin }); if (q > 4 && q < 15) { drop(ctx, end[0], end[1], 8, 0); for (let i = 0; i < 6; i++) { const u = (q * 0.11 + i / 6) % 1, b = at(q)[4 + i * 2]; drop(ctx, b[0], b[1] + 5 + u * u * 30, 1.6, 4 * u); } }
    }), { on: p, while: () => p.state === 'cast' });
    z.shots.push(new N.Drive(p, aw ? 44 : 32, (t, q, zz) => {
      p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.5); const s = aw && t > 19 ? t - 19 : t; p.pose = s < 11 ? ['launcher', s < 5 ? 2 : 1] : s < 20 ? ['a4', 1] : ['a4', 2];
      if (s === 11) sfx('swing'); if (s !== 14) return; sfx('heavy'); fx.shake(6, 10); const two = t > 19; N.hit(min(p.x + d * 8, p.x + d * 168), p.y - 70, 160, 84, dmg * (two ? 0.3 : 0.6), { kx: d * 0.6, ky: two ? -2 : -0.4, stun: 36, heavy: true, srcX: p.x }); ridge(p, zz, d, dmg * (two ? 0.2 : 0.4), two ? 14 : 18);
    }));
  };

  // ================= W+O: Touch =================
  const touch = (p, z, dmg) => {
    const aw = bare(p), d = p.face, hs = new Set(); let hit = false; sfx('back');
    show(z, p.x, p.y, 26, (ctx, sx, sy, t) => { const h = spot(p), X = sx + d * h[0], Y = sy + h[1]; if (t < 6 && !aw) return; const k = c1((t - 5) / 4); if (t < 17) { TH.star(ctx, X, Y, 3, 10 + 6 * k + (t & 1) * 3, 6, t * 0.12, '#e0a020'); TH.star(ctx, X, Y, 2, 7 + 4 * k, 6, t * 0.12 + 0.5, '#fff0b0'); } drop(ctx, X, Y, 3, 0); glint(ctx, X, Y, t < 12 ? 10 : 6); }, { on: p, while: () => p.state === 'cast' });
    z.shots.push(new N.Drive(p, 26, (t, q, zz) => {
      p.pose = t < 7 ? ['charge', 0] : t < 16 ? ['cast', 1] : ['cast', 2]; p.vx = t > 6 && t < 12 ? d * 5.2 : p.vx * 0.6; if (!p.onGround) p.vy = min(p.vy, 0.5); if (t === 7) { sfx('dash'); if (!aw) letGo(p, zz, d); }
      if (t >= 9 && t <= 13 && !hit) hit = !!N.hit(min(p.x + d * 8, p.x + d * 48), p.y - 38, 40, 32, dmg, { kx: d, ky: 0, stun: 30, hitSet: hs, srcX: p.x });
    }));
  };
  // the glove falls, and lies there for a while
  const letGo = (p, z, d) => { const x = p.x + d * 12, y0 = p.y - 24, fy = N.floorY(z, x, p.y); show(z, x, fy, 74, (ctx, sx, sy, t) => { const y = fall(y0 - fy, -1.6, t), down = y > -0.5 && t > 8; if (t > 58 && t & 1) return; blit(ctx, glove(down ? 0 : (t >> 2) % 8), sx - d * min(t, 18) * 0.5, sy + y - 4, d); }); };
  // what stands behind the statue: a carved sun, as behind the saints in an old church
  const OLD = { kind: 'metal', len: 5, amp: 1, ramp: ['#120802', '#36200a', '#643e0c', '#94641a', '#be8a2c', '#ecc668', '#fff2c0'] };
  const sun = o => sc('gdSun', 172, 172, 86, 86, S => {
    for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2, L = i % 2 ? 58 : i % 4 ? 72 : 84, w = i % 2 ? 2.2 : 3.6, c = cos(a), n = sin(a), P = (r, q) => [c * r - n * q, n * r + c * q]; S.group(OLD, { z: i % 2 ? 0 : 2, sm: 0 }, () => S.slab(i % 2 ? [P(24, -w), P(34, -w - 1.6), P(44, -w + 1.4), P(L, 0), P(44, w + 1.4), P(34, w - 1.6), P(24, w)] : [P(24, -w), P(48, -w * 0.9), P(L, 0), P(48, w * 0.9), P(24, w)], 1.6, 3)); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, b = (i + 1) / 24 * PI * 2; S.group(OLD, { z: 6, sm: 1 }, () => S.cap(cos(a) * 27, sin(a) * 27, 4, cos(b) * 27, sin(b) * 27, 4)); } for (let i = 0; i < 12; i++) S.group(i % 3 ? SET : GEM, { z: 11, sm: 0 }, () => S.ell(cos(i / 6 * PI) * 27, sin(i / 6 * PI) * 27, i % 3 ? 1.6 : 2.6, i % 3 ? 1.6 : 2.6, 0));
  }, o);
  const CRACK = [[0, -22, 4, -28, 2, -34, 6, -41], [0, -22, -6, -18, -3, -11, -8, -5], [1, -21, 7, -15, 4, -8, 8, -2], [0, -23, -5, -28, -3, -33, -7, -37]];
  // a body of gold breaks into pieces of itself
  const shatter = (z, q, x, y, vx) => { if (!q) return; const m = q.s.fh / 76, w = R(8 * m), h = R(10 * m); show(z, x, y, 52, (ctx, sx, sy, t) => { for (let i = 0; i < 20; i++) { if (t > 24 + h2(i, 9) * 26) continue; const ox = -w * 2 + (i % 4) * w, oy = -h * 5 + (i >> 2) * h, a = atan2(oy + 22 * m, ox + w / 2), v = 1.4 + h2(i, 5) * 2.8, X = ox + (cos(a) * v + vx) * t, Y = fall(oy, sin(a) * v - 1.6, t), s = t > 14 ? 1 - (t - 14) / 50 : 1; ctx.save(); ctx.beginPath(); ctx.rect(R(sx + X), R(sy + Y - (oy > -h * 1.5 ? 0 : 0)), R(w * s), R(h * s)); ctx.clip(); TH.stamp(ctx, q, sx + X - ox, sy + Y - oy, t < 3 ? '#fffbe6' : GOLD); ctx.restore(); } }); };
  const TURN = 15, STILL = 20;   // the frame he is gold all over; the frame everything stands
  const STATUE = {
    body: () => ({ hide: true }),
    catch(q) { const h = q.h; h.snap = TH.snap(h.v.p); if (bare(h.a.p)) h.k *= 1.66; sfx('perfect'); sfx('charge'); burst(G.zone, h.qx, h.fy - 24, { r: 16, n: 8, cols: GC, chip: 'line' }); },
    back(ctx, q) { const t = q.h.t, k = out((t - TURN) / 5); if (t <= TURN) return; const o = t < STILL ? { mono: '#c8922a' } : undefined; ctx.save(); ctx.beginPath(); ctx.rect(0, -80, SW.W, q.FY + 81); ctx.clip(); blit(ctx, sun(o), q.X, q.Y - 26, 1, 1, k, k); ctx.restore(); if (t > STILL) for (let i = 0; i < 3; i++) { const a = h2(i + (t >> 3) * 3, 5) * PI * 2, r = 40 + h2(i + (t >> 3) * 3, 6) * 40; glint(ctx, q.X + cos(a) * r, q.Y - 26 + sin(a) * r, 5 - abs((t & 7) - 4), '#fff0b0'); } },
    front(ctx, q) {
      const h = q.h, t = h.t, s = h.snap, X = q.X, Y = q.Y, k = c1((t - 4) / (TURN - 5)), r = 3 + k * 50; if (!s) return;
      pool(ctx, X - 34 * k, X + 34 * k, q.FY, t, { set: t > STILL ? 1 : 0, seed: 4 }); if (t > TURN - 3) { ctx.save(); ctx.beginPath(); ctx.rect(0, -60, SW.W, q.FY + 63); ctx.clip(); blit(ctx, plinth(t < STILL ? LIQ : SET), X, Y + 10, 1); ctx.restore(); }
      const band = (R0, how) => { ctx.save(); ctx.beginPath(); for (let j = -60; j < 6; j += 2) { const c = R0 * R0 - (j + 24) * (j + 24); if (c > 0) { const w = R(Math.sqrt(c) + (h2(j, 7) - 0.5) * 4); ctx.rect(X - w, Y + j, w * 2, 2); } } ctx.clip(); TH.stamp(ctx, s, X, Y, how); ctx.restore(); };
      if (t < TURN) { TH.stamp(ctx, s, X, Y, null); band(r + 3, EDGE); band(r, GOLD); } else TH.stamp(ctx, s, X, Y, t < TURN + 3 ? '#fffbe6' : GOLD);   // it runs over him from where she touched him
      if (t > TURN + 4) { const g = (t - TURN - 4) * 3.4; if (g < 60) { ctx.save(); ctx.beginPath(); ctx.rect(X - 30, Y - 56 + g, 60, 4); ctx.clip(); TH.stamp(ctx, s, X, Y, '#ffffff'); ctx.restore(); } if (t < 35) { glint(ctx, X + 7, Y - 36, 7 - abs((t % 12) - 4) * 1.6); glint(ctx, X - 8, Y - 14, 6 - abs(((t + 6) % 12) - 4) * 1.6); } }
      if (t > 33) { const c = (t - 33) / 9; CRACK.forEach((a, i) => { for (let j = 0; j < 3; j++) { const u = c1(c * 3 - j - i * 0.15); if (u <= 0) continue; const P = [X + a[j * 2] * q.f, Y + a[j * 2 + 1], X + a[j * 2 + 2] * q.f, Y + a[j * 2 + 3]]; TH.line(ctx, P[0], P[1], P[2], P[3], 2, '#1c0e02', { to: u }); TH.line(ctx, P[0] + 1, P[1], P[2] + 1, P[3], 1, '#ffffff', { to: u }); } }); }
    },
    tick(q, i) { if (i === 0) sfx('perfect'); if (i === 1) sfx('deny'); if (i === 2) sfx('shard'); },
    out(q) { const h = q.h; sfx('explode'); fx.shake(9, 14); crumble(G.zone, h.qx, h.fy, 40, 44, { n: 14, leaf: 40, r: 38, vx: h.dir * 0.8 }); shatter(G.zone, h.snap, h.qx, h.qy, h.dir * 0.8); const x = h.qx, y = h.qy - 26; show(G.zone, x, y, 26, (ctx, sx, sy, t) => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + 0.1, v = 30 + t * (3.4 + h2(i, 4) * 2.4); if (t > 12 + h2(i, 6) * 13) continue; const X = sx + cos(a) * v, Y = sy + sin(a) * v + t * t * 0.1, l = 26 * (1 - t / 40); TH.line(ctx, X, Y, X + cos(a + t * 0.05) * l, Y + sin(a + t * 0.05) * l, 5, ['#120802', '#94641a', '#ffdc7c'], { taper: 1 }); } }, { on: null }); }
  };
  // she touches him, takes a step back and looks at him, turns away; behind her he bursts
  const LOOKS = (t, h) => { if (t > 11 && t < 26 && h && h.a) { const p = h.a.p, z = G.zone, f = h.dir; for (let i = 0; i < 2; i++) if (p.x - f * 24 > 20 && p.x - f * 24 < z.pw - 20 && (!p.onGround || z.hit(p.x - f * 8 - 4, p.y, 8, 6, true))) N.slide(p, z, -f, 1); } return t < 10 ? ['cast', 1] : t < 15 ? ['cast', 2] : t < 32 ? ['idle', 0] : t < 35 ? ['charge', 0, -1] : ['idle', 1, -1]; };

  // ================= her gold on everything else =================
  // which shot is striking right now: a blow by hand never turns to gold
  let flying = null; const PJ = SW.Proj && SW.Proj.prototype, _pj = PJ && PJ.update; if (_pj) PJ.update = function () { const was = flying; flying = this; try { return _pj.apply(this, arguments); } finally { flying = was; } };
  const WARM = []; [0, 0.25, 0.5, 0.75, 1].forEach(c => [0, 1].forEach(q => WARM.push(() => palm(c, q, LIQ)))); WARM.push(() => palm(1, 0, SET), () => palm(1, 1, SET), () => sun(), () => plinth(SET)); [0, 1, 2].forEach(i => WARM.push(() => splash(i, LIQ), () => splash(i, SET))); [0, 1, 2, 3].forEach(i => WARM.push(() => wave(i)));   // carved one by one while the fight begins
  const trait = {
    tick(p) { if (p.gdT > 0) p.gdT--; if (WARM.length) WARM.shift()(); },
    hit(p, atk, e) { if (!(p.modeT > 0) || p.state === 'ult') return; const f = N.fighterOf(e); if (!f || !TH.slow(f, 66)) return; const b = f.p; if (!b.thCoat || b.thCoat.gd) { TH.coat(b, 66, GOLD, { grow: 190, edge: EDGE }); b.thCoat.t = 36; b.thCoat.gd = 1; } },
    hurt(p, atk, g) {
      const s = flying; if (!s || p.gdT > 0 || !(s.vx || s.vy) || p.state === 'ult') return null; p.gdT = 270; s.gone = true; const x = s.x, y = min(s.y, p.y - 6), d = Math.sign(s.vx) || 1, fy = N.floorY(g.zone, p.x - d * 10, p.y), z = g.zone; sfx('block'); sfx('perfect'); burst(z, x, y, { r: 13, n: 8, cols: GC, chip: 'line' });
      const v = show(z, x, fy, 74, (ctx, sx, sy, t) => { const Y = fall(y - fy, -2.2, t), q = min(t, 26); if (t > 62) return; blit(ctx, nugget(t < 20 ? (t >> 2) % 8 : 5, t < 3 ? { mono: '#fffbe6' } : undefined), sx - d * q * 0.8, sy + Y - 6, 1); if (t > 24 && t < 32) glint(ctx, sx - d * q * 0.8 + 3, sy + Y - 10, 8 - abs(t - 28) * 2); }, { tick(q) { if (q.t === 15 || q.t === 24) sfx('shard'); if (q.t === 62) crumble(z, x - d * 20, fy, 12, 8, { n: 3, leaf: 9, r: 10, mute: true }); } }); v.gd = 'lump'; return 'none';
    }
  };

  // the last blow of her chain: the back of the hand, and what flies off it
  const fin = (p, z, d) => {
    const f = p.face; sfx('heavy'); show(z, p.x, p.y, 16, (ctx, sx, sy, t) => { const k = out(t / 6), P = []; for (let i = 0; i <= 12; i++) { const a = lerp(2.5, 2.5 - 3.3 * k, i / 12); P.push([sx + f * (6 + cos(a) * 38), sy - 24 - sin(a) * 34]); } thread(ctx, P, 1.6, 6, t * 2, { from: c1((t - 7) / 8) }); const e = P[12]; if (t < 9) drop(ctx, e[0], e[1], 7, 0); for (let i = 0; i < 7; i++) { const u = t - 4 - i * 0.4; if (u > 0) drop(ctx, sx + f * (40 + i * 3 + u * (1.4 + h2(i, 3) * 2)), sy - 44 + i * 6 + u * u * 0.14 - u * h2(i, 5), 2.4 - u * 0.12, 0); } }, { on: p });
    burst(z, p.x + f * 34, p.y - 22, { r: 20, n: 10, cols: GC, chip: 'line' }); N.hit(p.x + (f > 0 ? 2 : -50), p.y - 46, 48, 48, d, { kx: f * 5, ky: -3.4, stun: 30, heavy: true, srcX: p.x });
  };

  const draw = {
    before(ctx, p, x, y) {   // the train of the gown, over the floor behind her
      const t = p.t || 0, d = p.face, st = p.state; if (st === 'down' || p.thHide > 0 || p.dead) return; const v = min(6, abs(p.vx || 0)), air = p.onGround === false, vy = p.vy || 0, G1 = grown(p), n = R((19 + v * 3.4) * G1);
      for (let k = 0; k < n; k++) { const u = k / n, top = max(2, 15 * G1 * Math.pow(1 - u, 1.5) + 2 + v * u * 1.2 + sin(k * 0.45 - t * 0.16) * (0.5 + v * 0.22) * u), X = x - d * (R(3 * G1) + k), Y = y + (air ? R(-vy * u * 2.2) : 0) - (air ? 0 : R(v * u * 0.5)); rect(ctx, INK.gilda, X, Y - top - 1, 1, top + 1); rect(ctx, sin(k * 0.9) > 0.3 ? '#2a2139' : '#1a1424', X, Y - top, 1, top); rect(ctx, '#5c4c7c', X, Y - top, 1, 1); rect(ctx, k % 5 === 0 ? '#ffe08a' : '#c88a1c', X, Y - 1, 1, 1); }
      rect(ctx, INK.gilda, x - d * (3 + n), y - 3, 1, 3);
    },
    after(ctx, p, x, y) {
      const t = p.t || 0, d = p.face, st = p.state; if (p.thHide > 0 || p.dead || st === 'down') return; const aw = bare(p), Q = [spot(p), spot(p, true)].map(q => [x + d * q[0], y + q[1]]);
      if (aw) Q.forEach((q, j) => { drop(ctx, q[0], q[1] + 1, 2.2, 0); for (let i = 0; i < 2; i++) { const u = ((t + i * 17 + j * 9) % 34) / 34, Y = q[1] + 3 + u * u * 40; if (Y < y - 2) drop(ctx, q[0] - d * u * 2, Y, 1.4, 1 + 5 * u); else if (p.onGround) rect(ctx, u > 0.95 ? '#fffbe6' : '#eab036', q[0] - d * u * 2 - 3, y - 1, 7, 2); } if ((t + j * 20) % 40 < 6) glint(ctx, q[0], q[1], 4 - abs(((t + j * 20) % 40) - 3)); });
      if (p.modeT > 0) { const u = (t % 30) / 30; for (let i = 0; i < 4; i++) { const a = u * PI * 2 + i * PI / 2, X = x + cos(a) * 17, Y = y - 46 + sin(a) * 5; rect(ctx, sin(a) > 0 ? '#ffe08a' : '#9a6410', X - 1, Y, 3, 1); rect(ctx, sin(a) > 0 ? '#fffbe6' : '#c8881a', X, Y - 1, 1, 3); } }   // a second, turning crown
    }
  };

  // ================= THE RICHEST WORLD =================
  // the arena itself, cast in gold: painted once without anybody in it, then every pixel turned into relief: dark things
  // are bronze, light things bright, and the light falls from the upper left
  const CAST = ['#1c0e02', '#3a2006', '#5e3808', '#8a5a12', '#b47a18', '#d89a24', '#f0bc3c', '#ffdc7c', '#fff6d0'], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cast = () => {
    const W = SW.W, H = SW.H, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), z = V.zone || G.zone, e = z.ents, sh = z.shots, L = fx.list, mr = Math.random, hid = V.f.map(f => f.p.thHide); V.f.forEach(f => { f.p.thHide = 2; }); z.ents = []; z.shots = []; fx.list = []; Math.random = () => 0.5;   // (nothing here may use up the fight's chance)
    try { z.draw(x, { x: R(G.cam.x), y: R(G.cam.y) }, G); } catch (err) { console.error('gilda relief', err); } finally { z.ents = e; z.shots = sh; fx.list = L; Math.random = mr; V.f.forEach((f, i) => { f.p.thHide = hid[i]; }); }
    x.setTransform(1, 0, 0, 1, 0, 0); const im = x.getImageData(0, 0, W, H), d = im.data, l = new Float32Array(W * H), hist = new Uint32Array(256), pal = CAST.map(num); for (let i = 0; i < W * H; i++) { l[i] = d[i * 4] * 0.35 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.15; hist[l[i] | 0]++; }
    let lo = 0, hi = 255, n = 0; while (lo < 255 && (n += hist[lo]) < W * H * 0.04) lo++; n = 0; while (hi > lo + 8 && (n += hist[hi]) < W * H * 0.03) hi--; const g = 1 / max(24, hi - lo);
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
      const i = y * W + X, a = l[i], r = X < W - 1 ? l[i + 1] : a, u = y < H - 1 ? l[i + W] : a, q = X > 0 ? l[i - 1] : a, o = y > 0 ? l[i - W] : a, n0 = c1((a - lo) * g), v = 2.5 + 3 * Math.pow(n0, 0.75) + max(-2.6, min(3.4, (r - q + u - o) * g * 4)) + 1.7 * (1 - X / W * 0.8 - y / H * 0.9) + 0.75 * sin((X + y * 0.55) * 0.042 + n0 * 5) + (BAY[(y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8, t = pal[max(1, min(8, R(v)))];
      d[i * 4] = t >> 16; d[i * 4 + 1] = t >> 8 & 255; d[i * 4 + 2] = t & 255; d[i * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  };
  // the same picture in pieces, for when it breaks
  const NX = 11, NY = 7, pieces = c => {
    const W = SW.W, H = SW.H, cw = W / NX, ch = H / NY, pt = (i, j) => (i < 1 || j < 1 || i >= NX || j >= NY ? [i * cw, j * ch] : [i * cw + (h2(i * 9 + j, 3) - 0.5) * cw * 0.7, j * ch + (h2(i * 7 + j, 4) - 0.5) * ch * 0.7]), out0 = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = floor(min(...xs)), y0 = floor(min(...ys)), w = Math.ceil(max(...xs)) - x0, h = Math.ceil(max(...ys)) - y0, k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.beginPath(); q.forEach((a, n) => (n ? x.lineTo(a[0] - x0, a[1] - y0) : x.moveTo(a[0] - x0, a[1] - y0))); x.closePath(); x.save(); x.clip(); x.drawImage(c, -x0, -y0); x.restore(); x.strokeStyle = '#fff6d0'; x.lineWidth = 1; x.beginPath(); x.moveTo(q[3][0] - x0, q[3][1] - y0); x.lineTo(q[0][0] - x0, q[0][1] - y0); x.lineTo(q[1][0] - x0, q[1][1] - y0); x.stroke(); const b = document.createElement('canvas'); b.width = w; b.height = h; const v = b.getContext('2d'); v.drawImage(k, 0, 0); v.globalCompositeOperation = 'source-atop'; v.globalAlpha = 0.62; v.fillStyle = '#3a2006'; v.fillRect(0, 0, w, h); out0.push({ k, b, q, x: x0 + w / 2, y: y0 + h / 2, w, h, i, j }); }
    return out0;
  };
  // the hand that taps: her sleeve, her arm, the finger; the tip is at (0, 0), it points to the right
  const finger = m => sc('gdFinger' + (m === SET ? 1 : 0), 456, 150, 446, 70, S => {   // (long enough to come in from the edge of the picture)
    S.translate(-222, 6);
    S.group(BLK, { sm: 4 }, () => { S.cap(-236, 26, 44, -16, 10, 34); S.cap(-236, 52, 36, -10, 30, 26); S.cap(-16, 10, 34, 46, 6, 27); S.cap(-10, 30, 26, 40, 24, 18); }); S.shade([[-190, -2], [-120, 14], [-40, 4]], -0.35, 2); S.shade([[-160, 34], [-96, 30], [-30, 34]], -0.35, 2); S.shade([[-216, 18], [-180, 30], [-140, 24]], -0.3, 2); S.shade([[-14, 0], [14, 8], [44, 2]], -0.35, 2); S.shade([[-14, 24], [16, 26], [46, 18]], -0.35, 2); S.group(SET, { z: 9, sm: 1 }, () => { S.cap(47, -20, 3.4, 50, 30, 3.4); for (let i = 0; i < 6; i++) S.cap(48, -18 + i * 9, 2.6, 58, -18 + i * 9 + 1, 0.6); });
    S.group(m, { z: 3, sm: 5 }, () => { S.cap(44, 5, 17, 100, 0, 12.5); }); S.group(m, { z: 7, sm: 5 }, () => { S.ell(124, 1, 25, 18.5, 0.06); S.ell(140, -5, 11, 11, 0); });
    S.group(SET, { z: 16, sm: 1 }, () => { S.cap(93, -13, 3.6, 95, 14, 3.6); for (let i = -2; i <= 2; i++) S.cap(95, i * 5.6, 2, 108 - abs(i) * 2, i * 6, 0.5); }); S.group(GEM, { z: 22, sm: 0 }, () => S.ell(94, 0, 4, 4, 0));
    [[146, 6, 158, 14, 139, 21], [142, 13, 151, 22, 131, 26], [135, 18, 142, 28, 122, 28]].forEach((q, i) => { S.group(m, { z: 13 - i * 2, sm: 2 }, () => { S.cap(q[0] - 8, q[1] - 5, 7.6, q[2], q[3], 7.2 - i * 0.5); S.cap(q[2], q[3], 7.2 - i * 0.5, q[4], q[5], 5.8 - i * 0.5); }); });
    S.group(m, { z: 22, sm: 2 }, () => { S.cap(112, 12, 8.6, 134, 20, 7.4); S.cap(134, 20, 7.2, 153, 15, 5.4); }); S.group(SET, { z: 26, sm: 0 }, () => S.slab([[150, 11], [160, 11], [166, 13], [160, 17], [151, 19]], 2, 4));
    S.group(m, { z: 18, sm: 2 }, () => S.cap(138, -9, 9.4, 168, -11, 8)); S.group(m, { z: 19, sm: 2 }, () => { S.cap(168, -11, 7.8, 192, -10, 6.8); S.cap(192, -10, 6.8, 211, -7.4, 5); }); S.shade([[167, -19], [169, -3]], -0.3, 1); S.shade([[191, -17], [193, -3]], -0.26, 1);
    S.group(SET, { z: 24, sm: 0 }, () => S.slab([[202, -12.5], [212, -12], [223, -6], [212, -4.5], [203, -6]], 2, 4)); S.group(SET, { z: 25, sm: 0 }, () => S.cap(152, -19, 2.6, 154, -1, 2.6)); S.group(GEM, { z: 31, sm: 0 }, () => S.ell(153, -10, 4, 4, 0));
  });
  const LEN = 226, FIN = 172, KNEEL = 34, TOUCH = 46, NEAR = 108, WALK = 133, TAP = 152, HITS = [58, 66, 74, 82, 90];
  function richest(p, z, foes, dmg) { if (HITS.includes(p.st)) foes.forEach(e => N.hurt(e, dmg, { ky: 0, stun: 30 })); }
  // a fighter as he looks now, drawn on a little canvas of his own, so that he stays crisp however near the camera is. how: null as he is, a ramp, or [ramp, how far up]
  const own = document.createElement('canvas'); own.width = 170; own.height = 130; const oc = own.getContext('2d');
  const figure = (ctx, p, q, X, Y, z, how, mine) => { oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, 170, 130); if (!q) return; const g = mine ? grown(p) : 1; if (mine) draw.before(oc, p, 85, 112); const o = { sx: g, sy: g, d: p.face }; if (how && how[1] !== undefined && how.length === 2) { TH.stamp(oc, q, 85, 112, null, o); TH.stamp(oc, q, 85, 112, GOLD, Object.assign({ k: how[1], edge: EDGE }, o)); } else TH.stamp(oc, q, 85, 112, how || null, o); if (mine) draw.after(oc, p, 85, 112); ctx.imageSmoothingEnabled = false; ctx.drawImage(own, X - 85 * z, Y - 112 * z, 170 * z, 130 * z); };
  const film = AP => {
    const W = SW.W, H = SW.H, zoom = AP.shots([[0, 1, 0, 'hero'], [5, 2.4, 0.9, 'hero', 22, -8], [14, 3, 1, 'hero', 30, -12], [KNEEL, 3, 1, 'hero', 18, 0], [TOUCH, 1.02, 0.7, 'mid', 0, 0, 'cut'], [NEAR, 3, 1, 'target', -6, 0, 'cut'], [WALK, 1, 0.7, 'mid', 0, 0, 'cut'], [TAP, 3, 1, 'target', -20, -4, 'cut'], [FIN, 1.02, 0.5, 'mid', 0, 0, 'cut'], [FIN + 32, 1.05, 0.5, 'hero', 0, -10], [LEN - 4, 1, 0, 'hero']]);
    // where a point of the world is on the screen, whatever the camera does
    const view = (st, p, T) => { const m = zoom(st), z = m.z, a = m.on === 'target' && T ? [T.x, T.y] : m.on === 'mid' && T ? [(p.x + T.x) / 2, (p.y + T.y) / 2] : [p.x, p.y], vx = z > 1.01 ? max(0, min(W - W / z, a[0] + m.dx * p.face - G.cam.x - W / (2 * z))) : 0, vy = z > 1.01 ? max(0, min(H - H / z, a[1] - 22 + m.dy - G.cam.y - H / (2 * z))) : 0; return { z, vx, vy, bars: m.bars, at: (x, y) => [(x - G.cam.x - vx) * z, (y - G.cam.y - vy) * z] }; };
    const edge = (X, Y, r, s) => { const P = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * PI * 2, q = r * (1 + 0.04 * sin(a * 7 + s * 0.2) + 0.025 * sin(a * 13 - s * 0.27)); P.push([X + cos(a) * q, Y + sin(a) * q * 0.94]); } return P; };
    let M = {};   // the gold world of this film: { c, k pieces, x, y where she knelt, snap the enemy as he stood }
    return {
      len: LEN, fin: FIN, bu: 100, own: 100, cu0: 8, cu1: 34, c: ['#ffd766', '#e0a020', '#6e420a', '#ffffff'], noDark: true, zoom,
      card: AP.card({ from: 7, to: 34, c1: '#ffd766', c2: '#6e420a', tag: 'THE THORN KING', glyph(ctx, x, y, t) { rect(ctx, '#ffd766', x - 9, y + 3, 19, 3); [-9, -4, 0, 5, 9].forEach((q, i) => { const h = R((i === 2 ? 11 : i % 2 ? 6 : 8) * c1(t * 3 - i * 0.2)); rect(ctx, i === 2 ? '#fffbe6' : '#ffd766', x + q, y + 3 - h, 2, h); }); } }),
      every(s, { p, T, f2 }) {
        if (s === 4) { palm(0, 0, LIQ); palm(0, 1, LIQ); palm(0.25, 0, BLK); palm(0.25, 1, BLK); M = {}; } if (s === 6) finger(LIQ);
        if (s === 12) sfx('back'); if (s === 24) sfx('charge'); if (s === KNEEL) sfx('land');
        if (s === TOUCH - 2) { M = { c: cast(), x: p.x + p.face * 15, y: p.y, cx: G.cam.x }; } if (s === TOUCH) { sfx('heavy'); sfx('charge'); fx.shake(5, 8); } if ([54, 64, 76, 90].includes(s)) sfx('shard'); if (s === TOUCH + 40) sfx('charge');
        if (M.c && s >= TOUCH && s < FIN) G.cam.x = M.cx; if (HITS.includes(s)) sfx('block');
        if (s === NEAR && T) M.snap = TH.snap(T); if (s === 120) sfx('perfect'); if (T && s >= NEAR - 4 && s < FIN) { T.vx = 0; if (T.y < p.y) T.y = min(p.y, T.y + 4); }
        if (T && s > WALK + 2 && s < TAP - 2) { const to = T.x - p.face * 30; if ((to - p.x) * p.face > 1) p.x += p.face * min(3.2, abs(to - p.x)); }
        if (s === TAP - 6 && M.c) M.k = pieces(M.c); if (s === FIN - 5) sfx('select'); if (s === FIN - 3) sfx('shard'); void f2;
      },
      build() {}, finish({ p, T, cx, gy }) {
        M.f = SW.frame; AP.stop(12); fx.shake(18, 30); sfx('explode'); sfx('shard'); sfx('perfect'); sfx('heavy'); fx.flash('#fff0b0', 6); const z = G.zone; if (T && M.snap) { shatter(z, M.snap, T.x, T.y, p.face * 1.2); } crumble(z, cx, gy, 44, 48, { n: 20, leaf: 46, r: 60, sp: 1.5 });
        AP.fx({ x: cx, y: gy, life: 46, back: true, draw(ctx, q, x, y, t) { const k = out(t * 3), n = R(t * 46); ctx.globalAlpha = 1 - ease((t - 0.6) / 0.4); TH.cracks(ctx, x, y, 170, c1(n / 7), '#1c0e02', '#e0a020'); for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, r = 22 + (i >> 1) * 26, u = n - (i >> 1) * 2; if (u > 0) blit(ctx, splash(i % 3, SET), x + d * r, y + 2, d, 1, 1.25, 1.25 * out(u / 5) * k * (1 - inn((u - 16) / 22))); } } }); AP.bits(cx, gy - 16, 30, { cols: ['#8a5a12', '#e0a020', '#ffd766', '#fffbe6'], sp: 6, sz: 3, grav: 0.2, life: 48, up: 4 });
      },
      pose(s) { return s < KNEEL ? ['charge', 0] : s < WALK ? ['launcher', 0] : s < TAP ? ['idle', (s >> 3) & 1] : s < FIN + 14 ? ['cast', 1] : s < FIN + 34 ? ['charge', 1] : ['idle', (s >> 4) & 1]; },
      look(s, { p, T }) {
        const L = {}, d = p.face; if (s >= 8 && s < TOUCH) { L.grade = ['#4a4470', 0.5 * c1((s - 8) / 6)]; L.vig = 0.4; }
        L.draw = ctx => {
          const w = view(s, p, T), bar = R(30 * w.bars), top = min(bar, 30);
          if (s >= 9 && s < KNEEL + 2) {   // the glove comes off: a hand as tall as the screen
            const x = W / 2 + d * 112, y = H + 6, off = s < 13 ? 0 : inn((s - 13) / 15) * 300, a = s >= KNEEL ? 1 : 0, up = 26 * (1 - out((s - 9) / 6)) + a * 120; ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H - top * 2); ctx.clip();
            if (off > 90) TH.star(ctx, x, y - 120 + up, 40, 150 + (s & 1) * 8, 14, s * 0.03, '#4a2c08'); if (off > 140) TH.star(ctx, x, y - 120 + up, 30, 108 + (s & 1) * 6, 14, s * 0.03 + 0.2, '#8a5a12');
            [0, 1].forEach(q => blit(ctx, palm(0, q, LIQ), x, y + up, d, 1, 2, 2)); [0, 1].forEach(q => blit(ctx, palm(0.25, q, BLK), x + d * off * 0.12, y + up - off, d, 1, 2.04, 2.04));
            if (off > 60) for (let i = 0; i < 7; i++) { const u = ((s * 1.6 + i * 13) % 40) / 40, X = x + d * [-62, -34, -12, 12, 34, 60, 4][i], Y = y - [150, 196, 210, 208, 180, 120, 60][i] + up; drop(ctx, X, Y + 10 + u * u * 110, 3.4 + (i & 1), 10 * u); } if (s > 24 && s < 32) { glint(ctx, x + d * 20, y - 190, 16 - abs(s - 28) * 3); glint(ctx, x - d * 26, y - 120, 12 - abs(s - 29) * 3); } ctx.restore();
          }
          if (s >= NEAR + 14 && s < FIN - 7) SW.text(ctx, '"How still you are."', W / 2, H - 19, s < NEAR + 16 || s > FIN - 11 ? '#8a6420' : '#ffe9a8', { align: 'center', scale: 2 });   // in the lower bar, across the cuts
          if (!M.c || s < TOUCH) return;
          const c = w.at(M.x, M.y), r = 12 + 620 * inn(c1((s - TOUCH) / 58)) * 1 + min(40, (s - TOUCH) * 3.4), all = r > 600 || s >= NEAR, fig = (q, snap, how, mine) => { const a = w.at(q.x, q.y); figure(ctx, q, snap, a[0], a[1], w.z, how, mine); };
          if (s < FIN) {
            ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H - top * 2); ctx.clip(); ctx.save(); const E = all ? null : edge(c[0], c[1], r, s);
            if (E) { ctx.beginPath(); E.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.clip(); } ctx.imageSmoothingEnabled = false; ctx.drawImage(M.c, w.vx, w.vy, W / w.z, H / w.z, 0, 0, W, H);
            const sweep = ((s * 7) % 760) - 120; ctx.globalAlpha = 0.3; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.moveTo(sweep, 0); ctx.lineTo(sweep + 46, 0); ctx.lineTo(sweep - 60, H); ctx.lineTo(sweep - 106, H); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.restore();   // a light that runs over the metal
            if (E) thread(ctx, E, 6, 6, s * 2, { step: 5, tone: ['#1c0e02', '#c08018', '#ffdc7c', '#fffdf0'] });
            // the two of them on the polished floor, and what the floor gives back of them
            const F = w.at(p.x, p.y), k = c1((s - NEAR - 3) / 17), how = s < NEAR ? null : k < 1 ? [GOLD, k] : s < NEAR + 23 ? '#fffbe6' : GOLD, sn = s < NEAR ? T && TH.snap(T) : M.snap; ctx.save(); ctx.beginPath(); ctx.rect(0, F[1] + 1, W, 46 * w.z); ctx.clip(); ctx.globalAlpha = 0.34; if (T && sn) { const a = w.at(T.x, T.y); TH.stamp(ctx, sn, a[0], a[1] + 2, s < NEAR + 20 ? null : GOLD, { sx: w.z, sy: -w.z * 0.7, d: T.face }); } TH.stamp(ctx, TH.snap(p), F[0], F[1] + 2, null, { sx: w.z * grown(p), sy: -w.z * 0.7, d }); ctx.restore();
            if (T && sn) fig(T, sn, how); if (s < TAP) fig(p, TH.snap(p), null, true);
            if (s >= NEAR && T) { const a = w.at(T.x, T.y), q = s - NEAR; if (k < 1) { const Y = a[1] - k * 44 * w.z; for (let i = 0; i < 9; i++) rect(ctx, i % 2 ? '#fffbe6' : '#ffd766', a[0] + (h2(i, s >> 1) - 0.5) * 50, Y + (h2(i, 4) - 0.5) * 10, 3, 3); } else if (q < 34 || s > TAP) { glint(ctx, a[0] + 6 * w.z, a[1] - 34 * w.z, 12 - abs((q % 14) - 6) * 2); glint(ctx, a[0] - 7 * w.z, a[1] - 14 * w.z, 9 - abs(((q + 7) % 14) - 6) * 2); } }
            if (s >= WALK) for (let i = 0; i < 18; i++) { const u = (s - WALK) * (0.5 + h2(i, 6) * 0.5) + h2(i, 7) * 60, q = sin(s * 0.16 + i * 2.1), X = h2(i, 8) * W + sin(s * 0.05 + i) * 12, Y = top + (u * 2.2) % (H - top * 2); rect(ctx, q > 0.3 ? '#fffbe6' : q > -0.4 ? '#ffd766' : '#9a6410', X - abs(q) * 2, Y, 2 + abs(q) * 4, abs(q) > 0.6 ? 3 : 1); }   // leaf, in the silence
            if (s >= TAP && T) {   // one finger
              const a = w.at(T.x - d * 5, T.y - 30), u = s < FIN - 6 ? out((s - TAP) / 13) : 1, X = a[0] - d * (lerp(250, 9, u) - (s >= FIN - 6 ? 9 : 0)), Y = a[1] + lerp(26, 0, u); if (s >= FIN - 5) { const n = s - FIN + 6; TH.star(ctx, a[0], a[1], 5, 12 + n * 9, 9, n * 0.2, '#fffbe6'); for (let i = 0; i < 11; i++) { let ang = i / 11 * PI * 2 + 0.2, x0 = a[0], y0 = a[1]; for (let j = 0; j < 4; j++) { const v = c1(n / 1.6 - j), l = 26 + j * 22; if (v <= 0) break; ang += (h2(i * 4 + j, 5) - 0.5) * 0.9; const x1 = x0 + cos(ang) * l, y1 = y0 + sin(ang) * l; TH.line(ctx, x0, y0, x1, y1, j < 2 ? 3 : 2, '#1c0e02', { to: v }); TH.line(ctx, x0 + 1, y0 + 1, x1 + 1, y1 + 1, 1, '#fff6d0', { to: v }); x0 = x1; y0 = y1; } } }
              blit(ctx, finger(LIQ), X, Y, d); for (let i = 0; i < 4; i++) { const v = ((s * 1.3 + i * 11) % 34) / 34; drop(ctx, X - d * [84, 112, 150, 60][i], Y + [30, 26, 20, 14][i] + v * v * 90, 2.6, 8 * v); }
            }
            ctx.restore();
          } else if (M.k && s < FIN + 46) {   // the gold comes off the world
            const t = s - FIN, a = w.at(T ? T.x : p.x, T ? T.y - 26 : p.y - 26), f0 = SW.frame - (M.f || 0) + 1;
            if (f0 < 8) { const dark = f0 < 5; rect(ctx, dark ? '#05040a' : '#fffdf0', 0, 0, W, H); TH.star(ctx, a[0], a[1], 30, 330, 17, f0 < 3 ? 0.1 : 0.3, dark ? '#fffdf0' : '#05040a'); M.k.forEach(q => { TH.line(ctx, q.q[0][0], q.q[0][1], q.q[1][0], q.q[1][1], 2, dark ? '#fffdf0' : '#05040a'); TH.line(ctx, q.q[0][0], q.q[0][1], q.q[3][0], q.q[3][1], 2, dark ? '#fffdf0' : '#05040a'); }); fig(p, TH.snap(p), dark ? '#fffdf0' : '#05040a'); if (T) fig(T, M.snap, dark ? '#05040a' : '#fffdf0'); return; }   // two impact frames of its own: ink, then its negative
            M.k.forEach((q, n) => { const dx = q.x - a[0], dy = q.y - a[1], m = Math.hypot(dx, dy) || 1, wait = m / 60, u = max(0, t - wait), v = 1.5 + h2(n, 5) * 1.5, X = q.x + dx / m * u * v, Y = q.y + dy / m * u * v * 0.6 - u * 0.7 + u * u * (0.1 + h2(n, 6) * 0.07), f = u < 1 ? 1 : cos(u * (0.12 + h2(n, 7) * 0.12)), g = u < 1 ? 1 : max(0, 1 - u / 60); if (Y > H + 40 || abs(f) < 0.06) return; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(R(X), R(Y)); ctx.scale(f * g, g); ctx.drawImage(f < 0 ? q.b : q.k, -q.w / 2, -q.h / 2); ctx.restore(); }); if (t < 9) { fig(p, TH.snap(p), null, true); if (T && t < 2) fig(T, M.snap, '#fffbe6'); }
          }
          if (s >= FIN + 4) for (let i = 0; i < 26; i++) { const t = s - FIN - 4 + h2(i, 3) * 10, q = sin(t * 0.2 + i * 2.1), X = h2(i, 8) * W + sin(t * 0.07 + i) * 16, Y = h2(i, 9) * H * 0.7 - 40 + t * (1.6 + h2(i, 6) * 1.6); if (Y < H - 24) rect(ctx, q > 0.3 ? '#fffbe6' : q > -0.4 ? '#ffd766' : '#9a6410', X - abs(q) * 2, Y, 2 + abs(q) * 4, abs(q) > 0.6 ? 2 : 1); }
        };
        return L;
      }
    };
  };

  // the winner of a round with her in it: the game lights the winner's ring and sparks while it draws him, with the match's own chance; here the same ring and sparks are lit in the tick
  const PL = SW.Player.prototype, _won = PL.update; PL.update = function () { const r = _won.apply(this, arguments), w = !this._winFx && G.scene === 'vs' && V.f && V.phase === 'ko' && V.t > 40 && V.winner >= 0 && V.f[V.winner]; if (w && w.p === this && !this.dead && this.onGround && V.f.some(f => f.hero === 'gilda')) { const c = SW.data.heroes[w.hero].colorHi; this._winFx = true; fx.ring(this.x, this.y - 16, c, 4, 34, 18); fx.spark(this.x, this.y - 30, c, 10, 2.4); } return r; };
  TH.hero('gilda', {
    hero: { name: 'Gilda', alias: 'The Golden Queen', title: 'The Fifth Counted', energy: 'Ore', color: '#e0a020', colorHi: '#fff0b0', element: 'Gold', sig: 'Touch', combo: 'blade', route: 'nyra', pitch: 0.94, trait: 'ormolu', blurb: 'Nobody has held her hand since she was six.\nWhat she touches turns to gold.' },
    style: { name: 'ormolu', def: { c: ['#e0a020', '#ffe08a', '#8a5a0e'], shape: 'drop', g: 0.16, spd: 1.5, life: 24, drag: 0.97 } },
    moves: {
      u: { id: 'gilda_needles', name: 'Needles', dmg: 18, desc: 'Three needles of gold, set in the air.', cast: needles },
      su: { id: 'gilda_floor', name: 'Gilt Floor', dmg: 16, desc: 'The floor turns to gold and holds the feet for a second.', cast: gilt },
      i: { id: 'gilda_hand', name: 'The Great Hand', dmg: 36, desc: 'It comes up under the enemy, and closes.', cast: great },
      si: { id: 'gilda_lash', name: 'Molten Lash', dmg: 48, desc: 'A whip of liquid gold. It sets where it lands, and breaks.', cast: lash },
      sig: { id: 'gilda_touch', name: 'Touch', dmg: 52, desc: 'One glove comes off.', cast: touch },
      ult: { id: 'richest_world', name: 'The Richest World', dmg: 5, desc: 'She lays one bare hand on the ground.', fn: richest }
    },
    mode: ['fine_form', 'Fine Gold', 'For 10 s: +30% damage, and her blows leave gold on the enemy, which slows him.'], awaken: ['gloves_off', 'Gloves Off', 'Awakening: +40% damage and super armour for 15 s. Both hands are bare: more needles, gold to both sides, a second hand, a second lash.'],
    trait, fin, draw, film,
    lines: [['Priceless.', '値がつけられないわ。', 'No tiene precio.', '无价之宝。'], ['Do not touch me.', '触れるな。', 'No me toques.', '别碰我。'], ['How still you are.', 'なんて静かなこと。', 'Qué quieto estás.', '你真安静。']],
    rig: RIG, borrow: 'nyra',
    look: {
      kinds: 'R-P-G', chain: 'back palm slash ring', matter: 'water', form: 'crown', swing: 'fan', pose: 'lookback', weight: '11323', ultForm: 'shatter', bal: [1.42, 1.24],
      motifs: { gilda_needles: 'throw', gilda_floor: 'ground', gilda_hand: 'rise', gilda_lash: 'slash' },
      emblem: [[2, TH.po('-10,5 -11,-4 -6,0 -5,-9 -1.4,-1 0,-12 1.4,-1 5,-9 6,0 11,-4 10,5')], [1, TH.po('-10,9.5 -10,5.5 10,5.5 10,9.5')], [4, TH.di(1.9, 0, 1.8)], [3, TH.di(1.3, -6, 3)], [3, TH.di(1.3, 6, 3)]],
      own: { 2: ['gold', '#e0a020'], 1: ['gold', '#7a4c0c'], 3: ['gold', '#ffe08a'] }, debris: [['drop', 'gold', '#e0a020'], ['leaf', 'gold', '#ffe08a'], ['coin', 'gold', '#b87a14']],
      stage: { em: 'eclipse', sk: 'cathedral', dr: 'glint', top: '#0b0a1c', hor: '#4a3d78', open: 'iris' }, blow: { a: 'crown', b: 'pillar', z: 1 },
      throws: { 4: { look: 'gdStatue', len: 44, path: [[14, 0, 0], [20, 0, 12], [44, 0, 12]], rel: 1, tick: [15, 26, 37], go: [5, 6.4], slam: 1, dmg: 54, pose: LOOKS } }, grabs: { gdStatue: STATUE }, words: ['"How still you are."']
    },
    tr: {
      'The Golden Queen': ['La Reina Dorada', '黄金女王'], 'The Fifth Counted': ['La Quinta Contada', '第五位被数者'], 'Ore': ['Mena', '矿金'], 'Gold': ['Oro', '黄金'],
      'Nobody has held her hand since she was six.': ['Nadie le ha dado la mano desde que tenía seis años.', '从六岁起，就再没有人牵过她的手。'], 'What she touches turns to gold.': ['Lo que toca se vuelve oro.', '她碰到的一切都会变成黄金。'],
      '"How still you are."': ['"Qué quieto estás."', '“你真安静。”'],
      'Needles': ['Agujas', '金针'], 'Three needles of gold, set in the air.': ['Tres agujas de oro, cuajadas en el aire.', '三根金针，在空中凝成。'], 'Gilt Floor': ['Suelo Dorado', '镀金之地'], 'The floor turns to gold and holds the feet for a second.': ['El suelo se vuelve oro y sujeta los pies un segundo.', '地面化作黄金，困住双脚一秒。'],
      'The Great Hand': ['La Gran Mano', '巨手'], 'It comes up under the enemy, and closes.': ['Surge bajo el enemigo y se cierra.', '从敌人脚下升起，然后合拢。'], 'Molten Lash': ['Látigo Fundido', '熔金之鞭'], 'A whip of liquid gold. It sets where it lands, and breaks.': ['Un látigo de oro líquido. Cuaja donde cae, y se quiebra.', '液态黄金的长鞭，落地凝固，随即碎裂。'],
      'Touch': ['Toque', '触碰'], 'One glove comes off.': ['Se quita un guante.', '她摘下一只手套。'], 'The Richest World': ['El Mundo Más Rico', '最富有的世界'],
      'Fine Gold': ['Oro Fino', '纯金'], 'For 10 s: +30% damage, and her blows leave gold on the enemy, which slows him.': ['Durante 10 s: +30% de daño, y sus golpes dejan oro en el enemigo, que lo frena.', '10秒内伤害+30%，她的攻击会在敌人身上留下黄金，使其迟缓。'],
      'Gloves Off': ['Sin Guantes', '摘下手套'], 'Awakening: +40% damage and super armour for 15 s. Both hands are bare: more needles, gold to both sides, a second hand, a second lash.': ['Despertar: +40% de daño y superarmadura durante 15 s. Las dos manos al descubierto: más agujas, oro a ambos lados, una segunda mano, un segundo latigazo.', '觉醒：15秒内伤害+40%并获得霸体。双手裸露：更多金针，两侧地面化金，第二只巨手，第二次鞭击。']
    },
    ultTr: ['Apoya una mano desnuda en el suelo.', '她把一只赤裸的手按在地上。']
  });
  art.HEADS.gilda = ['..hhhhhh...', '.hHhhHhhh..', '.hhHhhHhhh.', '.mmmmmmmmm.', '.HhhHshhs..', '.Hhhssesss.', '.hHhssesss.', '.HhMssssS..', '..HhSsssm..', '....Sss....'];
})();
