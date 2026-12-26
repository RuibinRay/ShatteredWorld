'use strict';
// Shattered Worlds — solid pixel sculptures (2026-12-26, the user: "make every skill improve ... like the tiger guy should
// have hair and other elements match ... the weight, and then the texture and the quality"). Until now creatures and
// props were flat outlines filled with two or three tones. This builds them the way a sculptor does and then turns the
// result into real pixel art:
//   VOLUME    a figure is made of tapered limbs and ovals that melt into each other; the light falls from the top front
//             on the round surface, so a haunch, a skull or a boulder has a lit side, a dark side and a shadow under it
//   MATTER    the surface breaks up the tones the way its material does: strands of fur that follow the limb, scales in
//             rows, plates, cracked stone, brushed metal, facets of ice, wet skin, wood grain
//   PIXELS    every pixel snaps to a short ramp (cool dark, warm light), one dark line runs round the silhouette and
//             between the parts, nothing is blurred
// Finished figures are kept as small canvases (SC.get), so a pose is sculpted once and then only copied.
// Draw-only: it uses its own noise and never touches Math.random or the game's state.
(function () {
  const SW = window.SW, PI = Math.PI, floor = Math.floor, abs = Math.abs, sqrt = Math.sqrt, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, ceil = Math.ceil, round = Math.round;
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const X = floor(x), Y = floor(y), u = x - X, v = y - Y, a = h2(X, Y), b = h2(X + 1, Y), c = h2(X, Y + 1), d = h2(X + 1, Y + 1), s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t; };
  const pack = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
  const CC = new Map(), col = h => { if (typeof h === 'number') return h; let v = CC.get(h); if (v === undefined) { v = pack(h); CC.set(h, v); } return v; };

  // ================= the block of clay =================
  const W = 460, H = 340, N = W * H;
  const Z = new Float32Array(N), T = new Float32Array(N), MT = new Uint8Array(N), GR = new Uint8Array(N), FX = new Uint32Array(N);   // depth, tone, matter, part, a fixed colour on top
  const gh = new Float32Array(N), ga = new Float32Array(N);   // the part being worked on: height, grain direction
  let bw = 0, bh = 0, mats = [], gid = 0, m = [1, 0, 0, 1, 0, 0], stack = [], cur = null, bx0 = 0, bx1 = 0, by0 = 0, by1 = 0;
  const L = [0.34, -0.76, 0.55];
  const S = {
    h2, vn,
    begin(w, h, ox, oy) { bw = min(W, ceil(w)); bh = min(H, ceil(h)); for (let y = 0; y < bh; y++) { const a = y * W, b = a + bw; Z.fill(-1e9, a, b); MT.fill(0, a, b); GR.fill(0, a, b); FX.fill(0, a, b); } mats = [null]; gid = 0; m = [1, 0, 0, 1, ox, oy]; stack = []; cur = null; },
    save() { stack.push(m.slice()); }, restore() { m = stack.pop(); },
    translate(x, y) { m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; },
    rotate(a) { const c = cos(a), s = sin(a), [p, q, r, t] = m; m[0] = p * c + r * s; m[1] = q * c + t * s; m[2] = r * c - p * s; m[3] = t * c - q * s; },
    scale(x, y) { if (y === undefined) y = x; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; },
    at(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; },
    k() { return sqrt(abs(m[0] * m[3] - m[1] * m[2])); },

    // one part of the figure: everything drawn inside fn melts together (sm: how softly, in pixels)
    // o: { z depth added, sm, tuft length of loose hair at the edge, dark -1..1 added to the tone, pat(x, y, tone) -> a matter or a tone change,
    //      cast false: throws no shadow on what is behind it, line false: no dark line where it covers another part }
    group(mat, o, fn) {
      o = o || {}; cur = { sm: o.sm === undefined ? 2.5 : o.sm, z: o.z || 0 }; bx0 = bw; bx1 = 0; by0 = bh; by1 = 0; fn(); if (bx1 < bx0 || by1 < by0) { cur = null; return; }
      const g = ++gid, mi = S.mat(mat), det = m[0] * m[3] - m[1] * m[2] || 1e-6, ia = m[3] / det, ib = -m[1] / det, ic = -m[2] / det, id = m[0] / det, K = mat.kind, len = mat.len || 4, amp = mat.amp === undefined ? 1 : mat.amp, nl = mat.ramp.length - 1, dark = o.dark || 0, sd = o.sd || g * 13, zz = o.z || 0;
      const fn2 = GRAIN[K] || GRAIN.plain;
      for (let y = by0; y <= by1; y++) for (let x = bx0, j = y * W + bx0; x <= bx1; x++, j++) {
        const h = gh[j]; if (h <= 0) continue;
        if (o.clip) { const X = x + 0.5 - m[4], Y = y + 0.5 - m[5]; if (!o.clip(X * ia + Y * ic, X * ib + Y * id)) continue; }
        const l = x > 0 ? gh[j - 1] : 0, r = x < bw - 1 ? gh[j + 1] : 0, u = y > 0 ? gh[j - W] : 0, d = y < bh - 1 ? gh[j + W] : 0;
        let nx = (l - r) * 0.5, ny = (u - d) * 0.5; const q = 1 / sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q;
        const lam = nx * L[0] + ny * L[1] + q * L[2]; let t = 0.12 + 0.78 * max(0, lam) + 0.12 * max(0, ny * 0.6 - nx * 0.5) + dark;
        let mm = mi, tn = t;
        if (o.pat) { const X = x + 0.5 - m[4], Y = y + 0.5 - m[5], v = o.pat(X * ia + Y * ic, X * ib + Y * id, t, x, y); if (typeof v === 'number') tn += v; else if (v) { if (v.ramp) mm = S.mat(v); else { mm = S.mat(v[0]); tn += v[1]; } } }
        const M = mats[mm]; tn = (M === mat ? fn2 : GRAIN[M.kind] || GRAIN.plain)(x, y, ga[j], tn, sd, M.len || len, M.amp === undefined ? amp : M.amp, nx, ny, h);
        if (h + zz >= Z[j] || cur.over) { Z[j] = h + zz; T[j] = tn; MT[j] = mm; GR[j] = g; FX[j] = 0; } else if (Z[j] < -1e8) { Z[j] = h + zz; T[j] = tn; MT[j] = mm; GR[j] = g; }
      }
      // loose hair: strands leaving the edge the way the coat lies
      if (o.tuft) for (let y = max(1, by0); y <= min(bh - 2, by1); y++) for (let x = max(1, bx0), j = y * W + x; x <= min(bw - 2, bx1); x++, j++) {
        if (gh[j] <= 0 || GR[j] !== g) continue; const ex = (gh[j + 1] <= 0 ? 1 : 0) - (gh[j - 1] <= 0 ? 1 : 0), ey = (gh[j + W] <= 0 ? 1 : 0) - (gh[j - W] <= 0 ? 1 : 0); if (!ex && !ey) continue;
        const a = ga[j], fx = cos(a), fy = sin(a), out = ex * fx + ey * fy; if (out < -0.35) continue; const q = h2(x + sd, y * 3); if (q < 0.42) continue;
        const n = round(o.tuft * (0.35 + 0.65 * h2(x * 5, y + sd)) * (0.55 + 0.45 * max(0, out))), dx = fx * 0.8 + ex * 0.45, dy = fy * 0.8 + ey * 0.45, dl = sqrt(dx * dx + dy * dy) || 1;
        for (let i = 1; i <= n; i++) { const X = round(x + dx / dl * i), Y = round(y + dy / dl * i); if (X < 1 || Y < 1 || X > bw - 2 || Y > bh - 2) break; const J = Y * W + X; if (GR[J] === g && gh[J] > 0) continue; if (MT[J] && Z[J] > zz + 1.5 && GR[J] !== g) continue; Z[J] = zz + 0.5; T[J] = T[j] - (i === n ? 0.06 : 0); MT[J] = MT[j]; GR[J] = g; FX[J] = 0; }
      }
      // the shadow it throws on whatever lies just behind and below it
      if (o.cast !== false) for (let y = by1 + 1; y >= by0; y--) for (let x = bx0; x <= bx1; x++) { const j = y * W + x; if (y >= bh || y < 1 || !MT[j] || GR[j] === g || FX[j]) continue; if (GR[j - W] === g) T[j] -= 0.26; else if (y > 1 && GR[j - 2 * W] === g) T[j] -= 0.13; }
      for (let y = by0; y <= by1; y++) gh.fill(0, y * W + bx0, y * W + bx1 + 1);
      cur = null;
    },
    mat(M) { let i = mats.indexOf(M); if (i < 0) { i = mats.length; mats.push(M); if (!M.p) M.p = M.ramp.map(pack); } return i; },

    // a tapered limb from (x0, y0) radius r0 to (x1, y1) radius r1; o: { dir grain direction, h height factor, up lift }
    cap(x0, y0, r0, x1, y1, r1, o) {
      const k = S.k(), a = S.at(x0, y0), b = S.at(x1, y1); r0 *= k; r1 *= k; const dx = b[0] - a[0], dy = b[1] - a[1], ll = dx * dx + dy * dy || 1e-6, R = max(r0, r1), hf = (o && o.h) || 1, up = (o && o.up) || 0, dir = o && o.dir !== undefined ? S.ang(o.dir) : Math.atan2(dy, dx), sm = cur.sm;
      const X0 = max(0, floor(min(a[0] - r0, b[0] - r1))), X1 = min(bw - 1, ceil(max(a[0] + r0, b[0] + r1))), Y0 = max(0, floor(min(a[1] - r0, b[1] - r1))), Y1 = min(bh - 1, ceil(max(a[1] + r0, b[1] + r1))); if (X1 < X0 || Y1 < Y0) return; S.reach(X0, X1, Y0, Y1);
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const px = x + 0.5 - a[0], py = y + 0.5 - a[1]; let t = (px * dx + py * dy) / ll; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = r0 + (r1 - r0) * t, ex = px - dx * t, ey = py - dy * t, d = ex * ex + ey * ey; if (d >= r * r) continue; S.put(y * W + x, sqrt(r * r - d) * hf + up, dir, sm);
      }
    },
    ell(x, y, rx, ry, rot, o) {
      const k = S.k(), c = S.at(x, y), a = S.ang(rot || 0), ca = cos(a), sa = sin(a); rx *= k; ry *= k; const R = max(rx, ry), hf = ((o && o.h) || 1) * min(rx, ry), up = (o && o.up) || 0, dir = o && o.dir !== undefined ? S.ang(o.dir) : a, sm = cur.sm;
      const X0 = max(0, floor(c[0] - R)), X1 = min(bw - 1, ceil(c[0] + R)), Y0 = max(0, floor(c[1] - R)), Y1 = min(bh - 1, ceil(c[1] + R)); if (X1 < X0 || Y1 < Y0) return; S.reach(X0, X1, Y0, Y1);
      for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) { const px = xx + 0.5 - c[0], py = yy + 0.5 - c[1], u = (px * ca + py * sa) / rx, v = (py * ca - px * sa) / ry, d = u * u + v * v; if (d >= 1) continue; S.put(yy * W + xx, sqrt(1 - d) * hf + up, dir, sm); }
    },
    // a flat-topped shape with a rounded edge (a plate, a wing membrane, a blade): b how far the edge slopes, h its height in the middle
    slab(pts, b, h, o) {
      const P = pts.map(p => S.at(p[0], p[1])), k = S.k(); b = max(0.6, b * k); h = h * k; let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9; for (const q of P) { ax = min(ax, q[0]); bx = max(bx, q[0]); ay = min(ay, q[1]); by = max(by, q[1]); }
      const X0 = max(0, floor(ax)), X1 = min(bw - 1, ceil(bx)), Y0 = max(0, floor(ay)), Y1 = min(bh - 1, ceil(by)), n = P.length, dir = o && o.dir !== undefined ? S.ang(o.dir) : 0, tx = (o && o.tx) || 0, ty = (o && o.ty) || 0, sm = cur.sm; if (X1 < X0 || Y1 < Y0) return; S.reach(X0, X1, Y0, Y1);
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const px = x + 0.5, py = y + 0.5; let ins = false, dd = 1e9;
        for (let i = 0, j = n - 1; i < n; j = i++) { const p = P[i], q = P[j]; if ((p[1] > py) !== (q[1] > py) && px < (q[0] - p[0]) * (py - p[1]) / (q[1] - p[1]) + p[0]) ins = !ins; const ex = q[0] - p[0], ey = q[1] - p[1]; let t = ((px - p[0]) * ex + (py - p[1]) * ey) / (ex * ex + ey * ey || 1e-6); t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = px - p[0] - ex * t, fy = py - p[1] - ey * t, d = fx * fx + fy * fy; if (d < dd) dd = d; }
        if (!ins) continue; const e = min(1, sqrt(dd) / b), hh = h * sqrt(1 - (1 - e) * (1 - e)) + (px - (ax + bx) / 2) * tx + (py - (ay + by) / 2) * ty; S.put(y * W + x, max(0.05, hh), dir, sm);
      }
    },
    ang(a) { const c = cos(a), s = sin(a); return Math.atan2(m[1] * c + m[3] * s, m[0] * c + m[2] * s); },
    reach(x0, x1, y0, y1) { if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1; if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1; },
    put(j, h, dir, sm) { const o = gh[j]; if (o <= 0) { gh[j] = h; ga[j] = dir; return; } if (h > o) ga[j] = dir; if (sm > 0) { const e = abs(h - o); gh[j] = max(h, o) + (e < sm ? (sm - e) * (sm - e) / (4 * sm) : 0); } else if (h > o) gh[j] = h; },

    // ---- flat details on top: eyes, teeth, stripes. c is a colour '#rrggbb'
    poly(pts, c, o) {
      const P = pts.map(p => S.at(p[0], p[1])), v = col(c); let ay = 1e9, by = -1e9; for (const q of P) { ay = min(ay, q[1]); by = max(by, q[1]); } const xs = [], only = o && o.on;
      for (let y = max(0, floor(ay)); y <= min(bh - 1, ceil(by)); y++) { const yy = y + 0.5; xs.length = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = max(0, round(xs[k])), e = min(bw - 1, round(xs[k + 1]) - 1); x <= e; x++) S.dot(x, y, v, only); }
    },
    ln(pts, c, w, o) {
      const v = col(c), only = o && o.on; w = max(1, round(w || 1)); for (let i = 1; i < pts.length; i++) { const a = S.at(pts[i - 1][0], pts[i - 1][1]), b = S.at(pts[i][0], pts[i][1]), n = max(1, ceil(max(abs(b[0] - a[0]), abs(b[1] - a[1])))); for (let q = 0; q <= n; q++) { const x = floor(a[0] + (b[0] - a[0]) * q / n), y = floor(a[1] + (b[1] - a[1]) * q / n); for (let yy = 0; yy < w; yy++) for (let xx = 0; xx < w; xx++) S.dot(x + xx - (w >> 1), y + yy - (w >> 1), v, only); } }
    },
    px(x, y, c, only) { const a = S.at(x, y); S.dot(floor(a[0]), floor(a[1]), col(c), only); },
    dot(x, y, v, only) { if (x < 1 || y < 1 || x > bw - 2 || y > bh - 2) return; const j = y * W + x; if (only && !MT[j]) return; FX[j] = v; if (!MT[j]) { MT[j] = 255; Z[j] = 0; } },
    // darken (or lighten) what is already there along a line or in a shape: a crease, a scar, a glow
    shade(pts, dt, w) { w = max(1, round(w || 1)); const seen = new Set(); for (let i = 1; i < pts.length; i++) { const a = S.at(pts[i - 1][0], pts[i - 1][1]), b = S.at(pts[i][0], pts[i][1]), n = max(1, ceil(max(abs(b[0] - a[0]), abs(b[1] - a[1])))); for (let q = 0; q <= n; q++) { const x = floor(a[0] + (b[0] - a[0]) * q / n), y = floor(a[1] + (b[1] - a[1]) * q / n); for (let yy = 0; yy < w; yy++) { const j = (y + yy) * W + x; if (x < 0 || y + yy < 0 || x >= bw || y + yy >= bh || !MT[j] || seen.has(j)) continue; seen.add(j); T[j] += dt; } } } },

    // one feather: from its root (x, y) along angle a, l long, w half as wide; it covers what is under it
    // o: { dark, tip a matter for the last part, tipAt 0-1, z, bend }
    feather(mat, x, y, a, l, w, o) {
      o = o || {}; const k = S.k(), p = S.at(x, y), A = S.ang(a), ca = cos(A), sa = sin(A); l *= k; w *= k; const mi = S.mat(mat), mt = o.tip ? S.mat(o.tip) : mi, g = ++gid, bend = (o.bend || 0) * l, zz = o.z || 0, up = m[0] * m[3] - m[1] * m[2] < 0 ? -1 : 1;
      const ex = p[0] + ca * l, ey = p[1] + sa * l, R = w + abs(bend) + 2, X0 = max(1, floor(min(p[0], ex) - R)), X1 = min(bw - 2, ceil(max(p[0], ex) + R)), Y0 = max(1, floor(min(p[1], ey) - R)), Y1 = min(bh - 2, ceil(max(p[1], ey) + R));
      const top = -sa * L[0] + ca * L[1] > 0 ? 1 : -1;   // which vane faces the light
      for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) {
        const px = xx + 0.5 - p[0], py = yy + 0.5 - p[1], u = (px * ca + py * sa) / l; if (u < 0 || u > 1) continue; const v = py * ca - px * sa - bend * u * u, ww = w * (u < 0.12 ? 0.45 + u * 4.6 : u < 0.72 ? 1 : sqrt(max(0, 1 - (u - 0.72) * (u - 0.72) / 0.0784))), e = v / max(0.55, ww); if (e < -1 || e > 1) continue;
        const j = yy * W + xx; if (zz < Z[j]) continue; const s = e * top, bar = h2(floor((u * l - abs(v) * 0.9) / 1.7), g * 7 + (s > 0 ? 1 : 0));
        let t = 0.52 + (s > 0 ? 0.2 : -0.12) + (bar - 0.5) * 0.24 + (o.dark || 0) - u * 0.08; if (abs(v) < 0.6 && w > 1.6 && u < 0.85) t += 0.26; if (ww - abs(v) < 0.9 && s < 0) t -= 0.4;
        Z[j] = zz; T[j] = t; MT[j] = u > (o.tipAt || 0.72) ? mt : mi; GR[j] = g; FX[j] = 0;
      }
    },

    // turn the clay into a small picture. o: { edge colour of the outline or false, mono one flat colour (an impact frame), glow a second line outside }
    done(o) {
      o = o || {}; const cv = document.createElement('canvas'); cv.width = bw; cv.height = bh; const c = cv.getContext('2d', { willReadFrequently: true }), im = c.createImageData(bw, bh), d = new Uint32Array(im.data.buffer), mono = o.mono ? col(o.mono) : 0, edge = o.edge === false ? 0 : o.edge ? col(o.edge) : 1;
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const j = y * W + x, i = y * bw + x, q = MT[j];
        if (!q) { if (edge && x > 0 && y > 0 && x < bw - 1 && y < bh - 1) { const n = MT[j - 1] || MT[j + 1] || MT[j - W] || MT[j + W]; if (n) d[i] = mono ? col('#000000') : edge !== 1 ? edge : n === 255 ? col('#100a14') : mats[n].p[0]; } continue; }
        if (mono) { d[i] = mono; continue; } if (FX[j]) { d[i] = FX[j]; continue; } if (q === 255) continue;
        const M = mats[q], p = M.p, nl = p.length - 1; let t = T[j];
        // a dark line where a nearer part covers this one
        const g = GR[j], z = Z[j]; if (o.lines !== false && x > 0 && y > 0 && x < bw - 1 && y < bh - 1) { for (const k of [j - 1, j + 1, j - W, j + W]) if (MT[k] && MT[k] !== 255 && GR[k] !== g && Z[k] > z + 1.6) { t = min(t, 0.1); break; } }
        d[i] = p[1 + max(0, min(nl - 1, floor(t * nl)))];
      }
      if (o.glow) { const gc = col(o.glow), s = d.slice(); for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) { const i = y * bw + x; if (!s[i] && (s[i - 1] || s[i + 1] || s[i - bw] || s[i + bw])) d[i] = gc; } }
      c.putImageData(im, 0, 0); return cv;
    }
  };

  // ================= how each matter breaks up the light: (x, y) pixel, a grain direction, t tone 0-1, sd seed, len, amp -> tone =================
  const strand = (x, y, a, len, sd) => { const ca = cos(a), sa = sin(a), s = floor(y * ca - x * sa + 0.5), u = x * ca + y * sa + h2(s, sd) * len * 3; return h2(s * 7 + 3, floor(u / len) + sd); };
  const GRAIN = S.GRAIN = {
    plain: (x, y, a, t) => t,
    fur: (x, y, a, t, sd, len, amp) => t + (strand(x, y, a, len, sd) - 0.5) * 0.3 * amp + (strand(x + 1, y, a + 0.25, len * 0.6, sd + 5) > 0.86 ? 0.16 * amp : 0),
    skin: (x, y, a, t, sd, len, amp, nx, ny) => { const s = max(0, nx * 0.42 - ny * 0.82 + 0.1); return t + (s > 0.8 ? 0.3 * amp : 0) + (vn(x / 3 + sd, y / 3) - 0.5) * 0.14 * amp; },   // wet: a hard highlight along the top
    scale: (x, y, a, t, sd, len, amp) => { const ca = cos(a), sa = sin(a), u = (x * ca + y * sa) / len, v = (y * ca - x * sa) / (len * 0.8), r = floor(v), uu = u + (r & 1) * 0.5, fu = uu - floor(uu) - 0.5, fv = v - r, e = fu * fu * 4 + (1 - fv) * (1 - fv); return t + (e > 1.05 ? -0.3 : fv < 0.4 ? 0.12 : -0.02) * amp + (h2(floor(uu), r + sd) - 0.5) * 0.12 * amp; },
    stone: (x, y, a, t, sd, len, amp, nx, ny) => {   // broken into lumps: each lump catches the light as one face, dark cracks run between
      const gx = floor(x / len), gy = floor(y / len); let b1 = 99, b2 = 99, r = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = (gx + i + h2(gx + i + sd, gy + j)) * len, q = (gy + j + h2(gx + i, gy + j + sd + 31)) * len, e = abs(x - p) + abs(y - q) * 1.25; if (e < b1) { b2 = b1; b1 = e; r = h2(gx + i + 7, gy + j + sd); } else if (e < b2) b2 = e; }
      return b2 - b1 < 1 ? t - 0.34 * amp : t + (r - 0.5) * 0.36 * amp + (h2(x, y + sd) > 0.93 ? -0.12 : 0);
    },
    metal: (x, y, a, t, sd, len, amp, nx, ny) => { const b = t < 0.34 ? t * 0.6 : t < 0.62 ? 0.28 + (t - 0.34) * 1.1 : t < 0.86 ? 0.62 + (t - 0.62) * 0.9 : 1; return b + (strand(x, y, a, len * 2, sd) - 0.5) * 0.12 * amp + (h2(x >> 1, (y >> 1) + sd) > 0.965 ? -0.25 * amp : 0); },   // steps of light, brush marks, a nick here and there
    ice: (x, y, a, t, sd, len, amp) => { const c = floor((x * 0.8 + y * 0.6) / len + vn(x / 9, y / 9) * 1.4), d = floor((x * 0.5 - y * 0.87) / (len * 1.3)), r = h2(c + sd, d); return t + (r - 0.45) * 0.5 * amp + (r > 0.9 ? 0.25 : 0); },
    wood: (x, y, a, t, sd, len, amp) => { const ca = cos(a), sa = sin(a), v = y * ca - x * sa + sin((x * ca + y * sa) * 0.22 + sd) * 0.9; return t + (h2(floor(v * 0.9), sd) - 0.5) * 0.42 * amp; },
    bone: (x, y, a, t, sd, len, amp) => t + (vn(x / 2.4 + sd, y / 2.4) - 0.5) * 0.3 * amp + (h2(x, y + sd) > 0.95 ? -0.22 * amp : 0),
    cloth: (x, y, a, t, sd, len, amp) => t + sin((x * cos(a + 1.57) + y * sin(a + 1.57)) / len * PI) * 0.14 * amp,
    glass: (x, y, a, t, sd, len, amp, nx, ny) => { const s = nx * 0.42 - ny * 0.82; return (s > 0.78 ? 1 : s < -0.55 ? 0.72 : 0.34 + 0.3 * abs(s)) + (vn(x / 5, y / 5 + sd) - 0.5) * 0.12 * amp; },   // light passes through: bright rim below, a spark above
    glow: (x, y, a, t, sd, len, amp, nx, ny, h) => 0.3 + min(0.7, h / 9) + (vn(x / 3 + sd, y / 3) - 0.5) * 0.3 * amp
  };

  // ================= finished pieces are kept =================
  const KEEP = new Map(); let px = 0;
  // get(key, w, h, ox, oy, build(S), done options): the picture, with (ox, oy) the point it hangs from
  S.get = (key, w, h, ox, oy, build, o) => {
    const q = o && o.mono ? key + '|' + o.mono : key; let c = KEEP.get(q); if (c) { KEEP.delete(q); KEEP.set(q, c); return c; }
    S.begin(w, h, ox, oy); build(S); c = S.done(o); c.ox = round(ox); c.oy = round(oy); KEEP.set(q, c); px += c.width * c.height;
    while (px > 9e6 && KEEP.size > 40) { const [k, v] = KEEP.entries().next().value; KEEP.delete(k); px -= v.width * v.height; }
    return c;
  };
  S.kept = KEEP;
  S.blit = (ctx, c, x, y, dir, alpha, sx, sy) => {
    ctx.save(); ctx.imageSmoothingEnabled = false; if (alpha !== undefined) ctx.globalAlpha *= max(0, min(1, alpha)); ctx.translate(round(x), round(y)); if (dir < 0 || sx || sy) ctx.scale((dir < 0 ? -1 : 1) * (sx || 1), sy || 1); ctx.drawImage(c, -c.ox, -c.oy); ctx.restore();
  };
  SW.sculpt = S;
})();
