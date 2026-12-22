// Director, fourth pass: the third series' kit. Loaded after director3.js.
//   S.bedroll(x, o)        a bedroll / sheet / blanket under a sleeper (pose 'sleep'), the blanket tucked over the legs
//   S.prop(kind, x, o)     set dressing drawn in code as pixel art (palette ramps, 1 px outline, no anti-aliasing)
//   S.props(list)          many at once: [[kind, x, o], ...] or [{ kind, x, ...o }, ...]
//   S.scoreboard(o)        the Tournament of Three Layers panel (full resolution); S.scoreboard.set({...}) updates it
// See API.md, "Third series kit".
(function () {
  const MV = window.MV, SW = window.SW, art = SW.art, SP = MV.Scene.prototype, OW = 1920, OH = 1080;
  const OL = '#0a0a12';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hex = a => '#' + ((1 << 24) | (clamp(Math.round(a[0]), 0, 255) << 16) | (clamp(Math.round(a[1]), 0, 255) << 8) | clamp(Math.round(a[2]), 0, 255)).toString(16).slice(1);
  const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]); };
  // hue-shifted ramp from one colour: shadows lean cool violet, lights lean warm. 0 darkest .. 5 lightest, 3 = the colour
  const NAMED = { red: '#b8403b', teal: '#2f8582', gold: '#c38f2a', violet: '#7046a6', blue: '#3b66ad', cream: '#bfb08e', green: '#4f8a3a', wood: '#7e5431', rust: '#8c4e2f', steel: '#5f687e', stone: '#6a6470', pink: '#d0668e', black: '#3a3644', white: '#d8d4cc', canvas: '#9a8a66', sky: '#5aa0d8', earth: '#c08a3a', deep: '#2fb0a0' };
  const RC = {};
  function ramp(c) { c = NAMED[c] || c || '#808080'; if (RC[c]) return RC[c]; return (RC[c] = [mix(c, '#100a1c', 0.74), mix(c, '#1a1030', 0.5), mix(c, '#22183a', 0.24), c, mix(c, '#fff2d2', 0.3), mix(c, '#fffbe8', 0.6)]); }
  MV.ramp = ramp;
  const WOOD = ramp('wood'), RUST = ramp('rust'), STEEL = ramp('steel'), STONE = ramp('stone');
  // pixel helpers (integer rects only)
  const R = (g, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const PX = (g, col, x, y) => R(g, col, x, y, 1, 1);
  function LN(g, col, x0, y0, x1, y1, t) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); t = t || 1; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; g.fillStyle = col; for (let i = 0; i < 2000; i++) { g.fillRect(x0 - (t >> 1), y0 - (t >> 1), t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function DISC(g, col, cx, cy, r) { g.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3); g.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1); } }
  function ELL(g, col, cx, cy, rx, ry) { g.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const dx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))) + 0.3); g.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1); } }
  function outline(c, col) {
    const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, src = new Uint8Array(w * h), o = rgb(col);
    for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) { d[i * 4 + 3] = 255; continue; } if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) { d[i * 4] = o[0]; d[i * 4 + 1] = o[1]; d[i * 4 + 2] = o[2]; d[i * 4 + 3] = 255; } }
    g.putImageData(im, 0, 0);
  }
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  // Chinese text as hard pixels (rendered, then thresholded: no soft edges)
  const TXC = {};
  function pixText(s, fs, col, vert) {
    const key = s + '|' + fs + '|' + col + '|' + (vert ? 1 : 0); if (TXC[key]) return TXC[key];
    const font = '700 ' + fs + 'px "Microsoft YaHei", "SimHei", "Noto Sans SC", sans-serif', chars = vert ? [...s] : [s];
    const [m, mx] = mk(8, 8); mx.font = font; const cw = Math.ceil(Math.max.apply(null, chars.map(ch => mx.measureText(ch).width))), lh = fs + 1;
    const [c, x] = mk(cw + 2, vert ? lh * chars.length + 2 : lh + 3); x.font = font; x.textBaseline = 'top'; x.fillStyle = '#fff';
    chars.forEach((ch, i) => x.fillText(ch, 1 + (cw - x.measureText(ch).width) / 2, 1 + i * lh));
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data, q = rgb(col);
    for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 100; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = on ? 255 : 0; }
    x.putImageData(im, 0, 0); return (TXC[key] = c);
  }
  MV.pixText = pixText;
  // a live flame (same look as S.fire): tongues that taper, a white-yellow core
  function flame(c, x, y, w, hmax, t, seed) {
    const n = Math.max(2, Math.round(w / 3));
    for (let i = 0; i < n; i++) {
      const cxi = x + i * (w - 1) / Math.max(1, n - 1), ph = t * 0.23 + i * 1.9 + seed, hgt = Math.max(3, Math.round(hmax * (0.6 + 0.4 * Math.sin(ph)) * (1 - Math.abs(i - (n - 1) / 2) / (n + 0.5))));
      for (let yy = 0; yy < hgt; yy++) { const k = yy / hgt, half = Math.max(0, Math.round((1 - k) * 1.6)), sway = Math.round(Math.sin(ph * 1.3 + yy * 0.6) * k * 1.4); c.fillStyle = k < 0.25 ? '#fff3b0' : k < 0.55 ? '#ffc23a' : k < 0.85 ? '#ff7a1a' : '#c8401a'; c.fillRect(Math.round(cxi - half + sway), Math.round(y - yy), half * 2 + 1, 1); }
    }
  }

  // ------------------------------------------------------------------ the prop kit
  // each kind: size(o) -> [w, h, anchorX]; draw(g, o, rnd, f, w, h) into a sprite (outlined afterwards);
  // frames (animation frames) / rate; live(c, X, Y, t, p, S) extra drawing each frame (glows, petals, crowds, steam);
  // z (default depth: below 0 = behind the actors, above 0 = in front); flat (no outline: decals)
  const K = {};
  // crates: o.n stacked (1-3), o.w, o.h, o.col
  K.crate = {
    size: o => [o.w || 18, (o.h || 16) * (o.n || 1) - ((o.n || 1) - 1), Math.floor((o.w || 18) / 2)],
    draw(g, o, rnd, f, w, h) {
      const W = ramp(o.col || 'wood'), n = o.n || 1, ch = o.h || 16;
      for (let i = 0; i < n; i++) {
        const cw = i ? w - 4 : w, x = i ? 2 + Math.round((rnd() - 0.5) * 3) : 0, y = h - ch * (i + 1) + i;
        R(g, W[2], x, y, cw, ch); for (let yy = y + 5; yy < y + ch - 3; yy += 4) R(g, W[1], x + 2, yy, cw - 4, 1);
        R(g, W[3], x, y, cw, 2); R(g, W[3], x, y + ch - 2, cw, 2); R(g, W[3], x, y, 2, ch); R(g, W[3], x + cw - 2, y, 2, ch);
        R(g, W[4], x, y, cw, 1); R(g, W[4], x, y, 1, ch); R(g, W[1], x + cw - 1, y + 1, 1, ch - 1); R(g, W[1], x + 1, y + ch - 1, cw - 1, 1);
        LN(g, W[1], x + 3, y + ch - 3, x + cw - 3, y + 3); LN(g, W[3], x + 2, y + ch - 3, x + cw - 3, y + 2);
        [[1, 1], [cw - 2, 1], [1, ch - 2], [cw - 2, ch - 2]].forEach(p => PX(g, STEEL[5], x + p[0], y + p[1]));
        if (o.mark && i === n - 1) { const t = MV.pixText(o.mark, 8, W[0]); g.drawImage(t, x + Math.round((cw - t.width) / 2), y + Math.round((ch - t.height) / 2)); }
      }
    }
  };
  // barrels: o.col (rust default; 'steel', 'blue', 'red'...), o.fire (burning)
  K.barrel = {
    size: o => [o.w || 13, o.h || 18],
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'rust');
      for (let i = 0; i < w; i++) { const k = i / (w - 1), id = k < 0.16 ? 4 : k < 0.42 ? 3 : k < 0.74 ? 2 : 1; R(g, C[id], i, 2, 1, h - 3); }
      R(g, C[0], 0, h - 1, w, 1); R(g, C[1], 1, 0, w - 2, 1); R(g, C[0], 1, 1, w - 2, 2); R(g, C[4], 1, 2, w - 2, 1); if (o.fire) R(g, '#ff9a3a', 2, 1, w - 4, 1);
      [Math.round(h * 0.32), Math.round(h * 0.7)].forEach(y => { R(g, C[1], 0, y, w, 1); R(g, C[5], 1, y - 1, Math.max(1, Math.round(w * 0.35)), 1); });
      for (let i = 0; i < 5; i++) PX(g, RUST[rnd() < 0.5 ? 2 : 4], 1 + Math.floor(rnd() * (w - 2)), 4 + Math.floor(rnd() * (h - 7)));
      g.clearRect(0, 0, 1, 1); g.clearRect(w - 1, 0, 1, 1);
    },
    live(c, X, Y, t, p) { if (!p.o.fire) return; const w = p.o.w || 13, h = p.o.h || 18; art.glow(c, X, Y - h - 4, 16, '#ff6a1a', 0.26 + 0.05 * Math.sin(t * 0.3)); flame(c, X - Math.floor(w / 2) + 2, Y - h - 1, w - 4, 9, t, p.seed); }
  };
  // scrap heap: o.w, o.h
  K.scrap = {
    size: o => [o.w || 46, o.h || 22],
    draw(g, o, rnd, f, w, h) {
      const top = []; for (let x = 0; x < w; x++) { const k = (x - w / 2) / (w / 2), hh = h * Math.pow(Math.max(0, 1 - k * k), 0.55); top.push(Math.round(h - hh + (rnd() - 0.5) * 2)); }
      for (let x = 0; x < w; x++) for (let y = top[x]; y < h; y++) PX(g, (x + y) % 2 ? RUST[1] : STEEL[1], x, y);
      const items = Math.round(w / 3.2);
      for (let i = 0; i < items; i++) {
        const x = Math.floor(rnd() * (w - 6)) + 1, y = Math.max(top[clamp(x + 2, 0, w - 1)] - 1, Math.floor(top[clamp(x + 2, 0, w - 1)] + rnd() * (h - top[clamp(x + 2, 0, w - 1)] - 3))), k = Math.floor(rnd() * 6), M = rnd() < 0.5 ? RUST : STEEL;
        if (k === 0) { const pw = 5 + Math.floor(rnd() * 6), ph = 3 + Math.floor(rnd() * 3); R(g, M[2], x, y, pw, ph); R(g, M[4], x, y, pw, 1); R(g, M[1], x, y + ph - 1, pw, 1); }
        else if (k === 1) { DISC(g, '#17151c', x + 3, y + 3, 3); DISC(g, '#2e2a36', x + 3, y + 3, 2); PX(g, STEEL[3], x + 3, y + 3); PX(g, '#3e3a48', x + 1, y + 1); }
        else if (k === 2) { const l = 6 + Math.floor(rnd() * 6); R(g, M[3], x, y, l, 2); R(g, M[5], x, y, l, 1); R(g, M[0], x + l - 1, y, 1, 2); }
        else if (k === 3) { LN(g, RUST[3], x, y + 4, x + 5 + Math.floor(rnd() * 4), y - 2 - Math.floor(rnd() * 3)); }
        else if (k === 4) { DISC(g, STEEL[2], x + 2, y + 2, 2); PX(g, STEEL[5], x + 1, y + 1); PX(g, STEEL[0], x + 2, y + 2); }
        else { R(g, '#2a3442', x, y, 5, 4); R(g, '#3f5a6a', x + 1, y + 1, 3, 2); PX(g, '#8fd0e0', x + 1, y + 1); }
      }
      for (let x = 0; x < w; x++) if (top[x] < h) PX(g, (x % 3) ? STEEL[3] : RUST[4], x, top[x]);
    }
  };
  // a wrecked car (side view, front to the right): o.col paint, o.w
  K.car = {
    size: o => [o.w || 64, o.h || 25],
    draw(g, o, rnd, f, w, h) {
      const P = ramp(o.col || '#5f7486'), by = h - 15, gy = h - 1, x0 = 1, x1 = w - 2, c0 = Math.round(w * 0.27), c1 = Math.round(w * 0.7);
      // body
      R(g, P[3], x0, by, x1 - x0, 9); R(g, P[4], x0, by, x1 - x0, 1); R(g, P[2], x0, by + 5, x1 - x0, 3); R(g, P[1], x0, by + 8, x1 - x0, 2);
      g.clearRect(x0, by, 1, 1); g.clearRect(x1 - 1, by, 1, 1); R(g, P[2], x1 - 3, by + 1, 3, 2);
      // cabin
      for (let y = 0; y < 8; y++) { const a = c0 + Math.round((7 - y) * 0.2) + (y < 1 ? 4 : 0), b = c1 - Math.round((7 - y) * 0.75) - (y < 1 ? 4 : 0); R(g, y < 1 ? P[4] : P[3], a, by - 8 + y, b - a, 1); }
      const wy = by - 6, mid = Math.round((c0 + c1) / 2);
      R(g, '#1a2230', c0 + 3, wy, mid - c0 - 4, 5); R(g, '#1a2230', mid + 1, wy, c1 - mid - 6, 5);
      LN(g, '#5a7890', c0 + 4, wy + 3, c0 + 7, wy); LN(g, '#5a7890', mid + 3, wy + 4, mid + 6, wy + 1); LN(g, '#2e3e52', mid + 2, wy + 2, c1 - 8, wy + 4);   // glints and a crack
      R(g, P[2], mid - 1, wy, 2, 6);
      // seams, handle, lights, bumpers
      R(g, P[1], c0 + 1, by + 1, 1, 7); R(g, P[1], mid, by + 1, 1, 7); R(g, P[5], mid - 5, by + 3, 3, 1); R(g, P[5], c1 - 6, by + 3, 3, 1);
      R(g, '#e8d890', x1 - 2, by + 2, 2, 2); PX(g, '#6a5a30', x1 - 1, by + 3); R(g, '#a02a2a', x0, by + 2, 2, 2);
      R(g, STEEL[3], x1 - 4, by + 7, 5, 2); R(g, STEEL[5], x1 - 4, by + 7, 4, 1); R(g, STEEL[2], x0 - 1, by + 7, 4, 2);
      // rust eating the paint
      for (let i = 0; i < 14; i++) { const rx = x0 + 2 + Math.floor(rnd() * (x1 - x0 - 6)), ry = by + 3 + Math.floor(rnd() * 6); R(g, RUST[rnd() < 0.5 ? 2 : 3], rx, ry, 1 + Math.floor(rnd() * 3), 1 + Math.floor(rnd() * 2)); }
      // wheel arches: one flat tyre, one bare rim on the ground
      [[Math.round(w * 0.2), 0], [Math.round(w * 0.79), 1]].forEach(([wx, rim]) => {
        for (let dy = -5; dy <= 0; dy++) { const dx = Math.round(Math.sqrt(36 - dy * dy)); g.clearRect(wx - dx, by + 9 + dy, dx * 2 + 1, 1); R(g, '#100c14', wx - dx, by + 9 + dy, dx * 2 + 1, 1); }
        if (rim) { DISC(g, STEEL[2], wx, gy - 3, 3); DISC(g, STEEL[4], wx, gy - 3, 2); PX(g, STEEL[0], wx, gy - 3); R(g, '#100c14', wx - 3, gy, 7, 1); }
        else { R(g, '#1c1820', wx - 6, gy - 4, 13, 5); R(g, '#2c2834', wx - 5, gy - 4, 11, 1); DISC(g, STEEL[3], wx, gy - 3, 2); PX(g, STEEL[5], wx - 1, gy - 4); }
      });
      R(g, '#15111a', x0 + 2, gy - 1, x1 - x0 - 4, 1);
    }
  };
  // pipes: horizontal run (o.w long, centre o.h above the ground, radius o.r, o.valve x offset or false, o.col); o.vert = upright stub (height o.h)
  K.pipe = {
    size: o => o.vert ? [2 * (o.r || 3) + 9, (o.h || 30) + 6] : [o.w || 60, (o.h || 10) + (o.r || 3) + (o.valve === false ? 1 : 7)],
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'steel'), r = o.r || 3, V = ramp(o.vcol || 'red');
      const wheel = (x, y) => { R(g, STEEL[1], x, y + 2, 1, 3); R(g, V[2], x - 3, y, 7, 2); R(g, V[4], x - 3, y, 7, 1); R(g, V[1], x - 3, y + 1, 1, 1); R(g, V[1], x + 3, y + 1, 1, 1); PX(g, V[5], x, y); };
      if (o.vert) {
        const cx = Math.floor(w / 2); for (let i = -r; i <= r; i++) { const k = (i + r) / (2 * r), id = k < 0.25 ? 4 : k < 0.55 ? 3 : k < 0.8 ? 2 : 1; R(g, C[id], cx + i, 6, 1, h - 6); }
        [8, h - 9].forEach(y => { R(g, C[2], cx - r - 1, y, 2 * r + 3, 3); R(g, C[4], cx - r - 1, y, 2 * r + 3, 1); });
        R(g, C[1], cx - r - 2, h - 3, 2 * r + 5, 3); R(g, C[4], cx - r - 2, h - 3, 2 * r + 5, 1);
        if (o.valve !== false) wheel(cx, 1); return;
      }
      const yc = h - (o.h || 10) - 1;
      for (let i = -r; i <= r; i++) { const k = (i + r) / (2 * r), id = k < 0.25 ? 4 : k < 0.55 ? 3 : k < 0.8 ? 2 : 1; R(g, C[id], 0, yc + i, w, 1); }
      for (let x = 6; x < w - 3; x += 18) { R(g, C[2], x, yc - r - 1, 3, 2 * r + 3); R(g, C[4], x, yc - r - 1, 1, 2 * r + 3); PX(g, C[5], x + 1, yc - r); PX(g, C[5], x + 1, yc + r); }
      for (let x = 10; x < w - 4; x += 30) { R(g, STEEL[1], x, yc + r + 1, 2, h - yc - r - 2); R(g, STEEL[2], x - 2, h - 2, 6, 2); R(g, STEEL[4], x - 2, h - 2, 6, 1); }
      if (o.valve !== false) { const vx = o.valve == null ? Math.round(w / 2) + 3 : o.valve; wheel(vx, yc - r - 6); }
      if (o.leak) for (let i = 0; i < 3; i++) PX(g, '#7a9ab8', 4 + i * 2, yc + r + 1 + i);
    },
    live(c, X, Y, t, p) { if (!p.o.steam || p.o.vert) return; const w = p.o.w || 60, yc = Y - (p.o.h || 10); puffs(c, X - Math.floor(w / 2) + Math.round(w * 0.3), yc, t, p.seed, 5, 0.35); }
  };
  K.valve = { size: o => K.pipe.size(Object.assign({ vert: true, h: 14 }, o)), draw: (g, o, rnd, f, w, h) => K.pipe.draw(g, Object.assign({ vert: true, h: 14 }, o), rnd, f, w, h) };
  // paper lantern on a post (o.hang: hanging from height o.h, no post); sways; glows
  K.lantern = {
    size: o => o.hang ? [11, (o.len || 8) + 12] : [16, o.h || 44, 3], frames: 4, rate: 22,
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'red'), sw = [0, 1, 0, -1][f];
      let lx, ly; if (o.hang) { lx = 5 + sw; ly = (o.len || 8); LN(g, '#2a2228', 5, 0, lx, ly); } else { R(g, WOOD[2], 2, 2, 2, h - 2); R(g, WOOD[4], 2, 2, 1, h - 2); R(g, WOOD[2], 2, 2, 12, 2); R(g, WOOD[4], 2, 2, 12, 1); R(g, WOOD[1], 0, h - 2, 6, 2); lx = 11 + sw; ly = 5; LN(g, '#2a2228', 11, 4, lx, ly + 1); }
      R(g, WOOD[1], lx - 2, ly + 1, 5, 1); ELL(g, C[3], lx, ly + 6, 4, 4); R(g, C[4], lx - 3, ly + 3, 2, 5); R(g, C[2], lx + 2, ly + 4, 2, 5);
      R(g, C[1], lx - 4, ly + 5, 9, 1); R(g, C[1], lx - 4, ly + 8, 9, 1); PX(g, '#fff0c8', lx - 2, ly + 4);
      R(g, WOOD[1], lx - 2, ly + 10, 5, 1); R(g, '#ffd24a', lx, ly + 11, 1, 2);
    },
    live(c, X, Y, t, p) { const o = p.o, h = p.h; const y = o.hang ? Y - h + (o.len || 8) + 6 : Y - h + 11, x = o.hang ? X : X + 8; art.glow(c, x + (p.flip ? -1 : 1) * 0, y, 15, o.glow || '#ffb060', 0.2 + 0.04 * Math.sin(t * 0.13 + p.seed)); }
  };
  // a string of hanging lights from x to x + o.w at o.h above the ground (o.h2 at the far end), sagging o.sag; o.posts, o.cols
  K.lights = {
    size: o => [1, 1], noSprite: true,
    live(c, X, Y, t, p) {
      const o = p.o, w = o.w || 120, y0 = Y - (o.h || 60), y1 = Y - (o.h2 == null ? (o.h || 60) : o.h2), sag = o.sag == null ? Math.round(w * 0.1) : o.sag, cols = o.cols || ['#ffd27a', '#ff7a6a', '#7ad8ff', '#a8ff8a', '#ffb0e0'], gap = o.gap || 9;
      if (o.posts) [[X, y0], [X + w, y1]].forEach(q => { c.fillStyle = OL; c.fillRect(q[0] - 2, q[1] - 2, 4, Y - q[1] + 2); c.fillStyle = WOOD[2]; c.fillRect(q[0] - 1, q[1] - 1, 2, Y - q[1]); c.fillStyle = WOOD[4]; c.fillRect(q[0] - 1, q[1] - 1, 1, Y - q[1]); });
      const yAt = x => { const k = x / w; return Math.round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)); };
      c.fillStyle = '#1a1620'; for (let x = 0; x <= w; x++) c.fillRect(X + x, yAt(x), 1, 1);
      for (let x = Math.round(gap / 2), i = 0; x < w; x += gap, i++) { const y = yAt(x) + 1, col = cols[i % cols.length], on = 0.75 + 0.25 * Math.sin(t * 0.07 + i * 1.7); art.glow(c, X + x, y + 2, 6, col, 0.16 * on); c.fillStyle = OL; c.fillRect(X + x - 1, y, 4, 4); c.fillStyle = col; c.fillRect(X + x, y + 1, 2, 2); c.fillStyle = '#ffffff'; if (on > 0.9) c.fillRect(X + x, y + 1, 1, 1); }
    }
  };
  // a lamp hanging on a cable from o.top (px above the ground, default 130) down to o.h above the ground; light cone
  K.hanglight = {
    size: o => [11, (o.top || 130) - (o.h || 70) + 6], frames: 4, rate: 30,
    draw(g, o, rnd, f, w, h) { const sw = [0, 1, 0, -1][f], C = ramp(o.col || 'steel'); LN(g, '#1a1620', 5, 0, 5 + sw, h - 6); const x = 5 + sw, y = h - 6; R(g, C[2], x - 2, y, 5, 2); R(g, C[3], x - 4, y + 2, 9, 2); R(g, C[4], x - 4, y + 2, 9, 1); R(g, '#fff3c0', x - 1, y + 4, 3, 2); PX(g, '#ffffff', x, y + 4); },
    live(c, X, Y, t, p) { const o = p.o, fl = o.flicker && Math.sin(t * 0.9 + p.seed) > 0.93 ? 0.3 : 1, x = X, y = Y - (o.h || 70) + 1, cone = o.cone !== false; art.glow(c, x, y, 10, o.glow || '#ffe2a0', 0.28 * fl); if (cone) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.07 * fl; c.fillStyle = o.glow || '#ffe2a0'; const len = Math.min(o.h || 70, 90); for (let i = 0; i < len; i++) { const hw = 3 + Math.round(i * 0.45); c.fillRect(x - hw, y + 1 + i, hw * 2 + 1, 1); } c.restore(); } }
  };
  // banner: tall cloth on a pole (o.col, o.text one or two Chinese characters, o.sym 'sky'|'surface'|'deep', o.h pole, o.len cloth)
  K.banner = {
    size: o => [(o.w || 14) + 6, o.h || 58, 3], frames: 6, rate: 12,
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'red'), cw = o.w || 14, L = o.len || 32, px = 2, G = ramp('gold');
      R(g, WOOD[2], px, 2, 2, h - 2); R(g, WOOD[4], px, 2, 1, h - 2); R(g, G[3], px - 1, 0, 4, 2); R(g, G[5], px, 0, 1, 1);
      R(g, WOOD[2], px, 5, cw + 3, 2); R(g, WOOD[4], px, 5, cw + 3, 1);
      for (let y = 0; y < L; y++) {
        const dx = Math.round(Math.sin(y * 0.22 - f * (Math.PI / 3)) * Math.min(1.5, y / 12)), x0 = px + 3 + dx, tail = y > L - 6 ? (y - (L - 6)) : 0;
        const id = Math.sin(y * 0.22 - f * (Math.PI / 3) + 0.8) > 0.35 ? 4 : 3;
        R(g, C[id], x0, 7 + y, cw, 1); R(g, C[2], x0 + cw - 2, 7 + y, 2, 1); R(g, G[3], x0, 7 + y, 1, 1); R(g, G[3], x0 + cw - 1, 7 + y, 1, 1);
        if (tail) g.clearRect(x0 + Math.round(cw / 2) - tail + 1, 7 + y, tail * 2 - 1, 1);
        if (y === 1) R(g, G[4], x0, 7 + y, cw, 1);
      }
      const mx = px + 3 + Math.round(cw / 2), my = 7 + Math.round(L * 0.42);
      if (o.text) { const tc = MV.pixText(o.text, o.fs || 10, o.tc || G[5], [...o.text].length > 1); g.drawImage(tc, mx - Math.floor(tc.width / 2), my - Math.floor(tc.height / 2)); }
      else symbol(g, o.sym, mx, my, o.tc || G[5]);
    }
  };
  function symbol(g, s, x, y, col) {
    if (s === 'sky') { LN(g, col, x - 4, y + 2, x, y - 3); LN(g, col, x, y - 3, x + 4, y + 2); LN(g, col, x - 2, y + 3, x, y); LN(g, col, x, y, x + 2, y + 3); }
    else if (s === 'surface') { DISC(g, col, x, y, 3); R(g, col, x - 5, y + 4, 11, 1); }
    else if (s === 'deep') { LN(g, col, x - 4, y - 3, x, y + 1); LN(g, col, x, y + 1, x + 4, y - 3); LN(g, col, x - 4, y, x, y + 4); LN(g, col, x, y + 4, x + 4, y); }
    else if (s === 'crown') { R(g, col, x - 4, y + 1, 9, 2); PX(g, col, x - 4, y); PX(g, col, x, y - 1); PX(g, col, x + 4, y); PX(g, col, x - 4, y - 1); PX(g, col, x, y - 2); PX(g, col, x + 4, y - 1); }
  }
  // flag on a pole, waving (o.col, o.w, o.fh flag height, o.h pole, o.sym)
  K.flag = {
    size: o => [(o.w || 22) + 4, o.h || 48, 1], frames: 8, rate: 6,
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'teal'), fw = o.w || 22, fh = o.fh || 13, G = ramp('gold');
      R(g, STEEL[3], 1, 2, 2, h - 2); R(g, STEEL[5], 1, 2, 1, h - 2); R(g, G[4], 0, 0, 4, 2); R(g, STEEL[1], 0, h - 2, 4, 2);
      for (let i = 0; i < fw; i++) { const ph = i * 0.42 - f * (Math.PI / 4), dy = Math.round(Math.sin(ph) * 1.6 * (i / fw)), slope = Math.cos(ph), id = slope > 0.5 ? 4 : slope < -0.5 ? 2 : 3; R(g, C[id], 3 + i, 3 + dy, 1, fh); if (i > fw - 4 && (i + f) % 2) g.clearRect(3 + i, 3 + dy + fh - 1, 1, 1); }
      if (o.sym) symbol(g, o.sym, 3 + Math.round(fw / 2), 3 + Math.round(fh / 2), G[5]);
    }
  };
  // tent (front view: A-frame with a door; o.col, o.w, o.h)
  K.tent = {
    size: o => [(o.w || 46) + 8, o.h || 28],
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'canvas'), tw = w - 8, cx = Math.floor(w / 2), top = 2, base = h - 1;
      LN(g, '#3a3028', cx, top + 1, 1, base); LN(g, '#3a3028', cx, top + 1, w - 2, base); R(g, WOOD[1], 0, base - 1, 2, 2); R(g, WOOD[1], w - 2, base - 1, 2, 2);
      for (let y = top; y <= base; y++) { const k = (y - top) / (base - top), hw = Math.round(k * tw / 2); R(g, C[3], cx - hw, y, hw, 1); R(g, C[2], cx, y, hw + 1, 1); PX(g, C[4], cx - hw, y); PX(g, C[1], cx + hw, y); }
      for (let y = top + 6; y < base; y += 7) { const k = (y - top) / (base - top), hw = Math.round(k * tw / 2); R(g, C[1], cx - hw + 1, y, hw * 2 - 1, 1); }
      const dh = Math.round((base - top) * 0.62); for (let y = base - dh; y <= base; y++) { const k = (y - (base - dh)) / dh, hw = Math.round(k * tw * 0.2); R(g, '#141018', cx - hw, y, hw * 2 + 1, 1); }
      for (let y = base - dh; y <= base - 3; y++) { const k = (y - (base - dh)) / dh, hw = Math.round(k * tw * 0.2); R(g, C[4], cx + hw - 1, y, 2, 1); }
      R(g, C[4], cx + 2, base - Math.round(dh * 0.55), 3, 2);
      const P = ramp(o.patch || 'teal'); R(g, P[2], cx - Math.round(tw * 0.28), base - 7, 5, 4); R(g, P[3], cx - Math.round(tw * 0.28), base - 7, 5, 1);
      R(g, WOOD[3], cx, 0, 1, 3);
    }
  };
  // awning: a striped canopy o.w wide whose top is o.h above the ground (o.col, o.col2), on two poles (o.poles false = none)
  function canopy(g, x0, y0, w, C, C2, depth) {
    for (let y = 0; y < depth; y++) for (let x = 0; x < w; x++) { const s = Math.floor((x - y * 0.5) / 6) % 2 === 0, CC = s ? C : C2; R(g, y === 0 ? CC[4] : y > depth - 3 ? CC[2] : CC[3], x0 + x, y0 + y, 1, 1); }
    for (let x = 0; x < w; x++) { const s = Math.floor((x - depth * 0.5) / 6) % 2 === 0, CC = s ? C : C2, k = (x % 6) - 2.5, dd = Math.round(2 - Math.abs(k) * 0.6); for (let d = 0; d < Math.max(0, dd); d++) PX(g, CC[d ? 2 : 3], x0 + x, y0 + depth + d); }
  }
  K.awning = {
    size: o => [o.w || 50, o.h || 40],
    draw(g, o, rnd, f, w, h) { const C = ramp(o.col || 'red'), C2 = ramp(o.col2 || 'cream'); canopy(g, 0, 0, w, C, C2, 8); if (o.poles !== false) [1, w - 3].forEach(x => { R(g, WOOD[2], x, 10, 2, h - 10); R(g, WOOD[4], x, 10, 1, h - 10); }); }
  };
  // market stall: counter, poles, striped awning, goods (o.goods 'fruit'|'fish'|'pots'|'scrap'), o.text = a hanging sign
  K.stall = {
    size: o => [o.w || 52, (o.h || 40) + (o.text ? MV.pixText(o.text, o.fs || 10, o.tc || '#ffe7a8').height + 4 : 0)],
    draw(g, o, rnd, f, w, h) {
      const tc = o.text ? MV.pixText(o.text, o.fs || 10, o.tc || '#ffe7a8') : null, off = tc ? tc.height + 4 : 0; h -= off; g.translate(0, off);
      const C = ramp(o.col || 'teal'), C2 = ramp(o.col2 || 'cream'), ch = 14, cy = h - ch;
      [1, w - 3].forEach(x => { R(g, WOOD[2], x, 4, 2, h - 4); R(g, WOOD[4], x, 4, 1, h - 4); });
      R(g, WOOD[2], 0, cy, w, ch); for (let y = cy + 4; y < h - 1; y += 4) R(g, WOOD[1], 1, y, w - 2, 1); R(g, WOOD[4], 0, cy, w, 2); R(g, WOOD[3], 0, cy + 2, w, 1); R(g, WOOD[1], 0, h - 1, w, 1);
      R(g, C[2], 4, cy + 5, w - 8, 5); R(g, C[3], 4, cy + 5, w - 8, 1);
      const goods = o.goods || 'fruit', gy = cy - 1;
      if (goods === 'fruit') { const cols = ['#d84a3a', '#f0a030', '#8ac040', '#e8d040', '#c06ad0']; for (let i = 0; i < 4; i++) { const bx = 5 + i * Math.floor((w - 10) / 4), cc = ramp(cols[Math.floor(rnd() * cols.length)]); R(g, WOOD[1], bx, gy - 1, 9, 2); [[1, -3], [4, -3], [7, -3], [2.5, -5], [5.5, -5], [4, -7]].forEach(q => { DISC(g, cc[3], bx + q[0] + 0.5, gy + q[1], 1); PX(g, cc[5], bx + q[0], gy + q[1] - 1); }); } }
      else if (goods === 'fish') { for (let x = 6; x < w - 6; x += 7) { LN(g, '#2a2228', x, 11, x, 14); R(g, '#7a9ab0', x - 1, 15, 3, 7); R(g, '#b8d0e0', x - 1, 15, 1, 6); R(g, '#5a7088', x - 2, 22, 5, 2); } for (let x = 5; x < w - 8; x += 9) { R(g, ramp('#7a9ab0')[3], x, gy - 2, 7, 2); PX(g, '#101018', x + 5, gy - 2); } }
      else if (goods === 'pots') { for (let x = 5; x < w - 8; x += 8) { const pc = ramp(rnd() < 0.5 ? '#a8603a' : '#5a7a8a'); ELL(g, pc[3], x + 3, gy - 3, 3, 3); R(g, pc[2], x + 1, gy - 7, 5, 2); PX(g, pc[5], x + 2, gy - 4); } }
      else { for (let x = 5; x < w - 8; x += 7) { const M = rnd() < 0.5 ? RUST : STEEL; R(g, M[3], x, gy - 3, 5, 3); R(g, M[5], x, gy - 3, 5, 1); if (rnd() < 0.5) DISC(g, STEEL[2], x + 2, gy - 6, 2); } }
      canopy(g, 0, 0, w, C, C2, 9);
      if (tc) { const bw = tc.width + 4, bh = tc.height + 2, bx = Math.round((w - bw) / 2), by = -off; R(g, WOOD[1], bx + 2, by + bh, 1, off - bh + 1); R(g, WOOD[1], bx + bw - 3, by + bh, 1, off - bh + 1); R(g, WOOD[1], bx, by, bw, bh); R(g, WOOD[2], bx + 1, by + 1, bw - 2, bh - 2); R(g, WOOD[3], bx + 1, by + 1, bw - 2, 1); g.drawImage(tc, bx + 2, by + 1); }   // the shop's name on a board standing on the awning
    }
  };
  // campfire: stones and crossed logs, with a live S.fire flame (o.w flame width)
  K.campfire = {
    size: o => [(o.w || 14) + 10, 7],
    draw(g, o, rnd, f, w, h) {
      R(g, '#1a1214', 3, h - 2, w - 6, 2); for (let i = 0; i < 5; i++) PX(g, '#ff7a2a', 5 + Math.floor(rnd() * (w - 10)), h - 2);
      LN(g, WOOD[1], 2, h - 2, w - 6, h - 5, 2); LN(g, WOOD[2], 6, h - 5, w - 3, h - 2, 2); PX(g, WOOD[5], 2, h - 2); PX(g, WOOD[5], w - 3, h - 2); PX(g, '#ffb040', Math.floor(w / 2), h - 4);
      [[1, h - 3], [5, h - 2], [w - 6, h - 2], [w - 2, h - 3]].forEach(q => { ELL(g, STONE[3], q[0], q[1], 2, 1); PX(g, STONE[5], q[0] - 1, q[1] - 1); });
    },
    init(S, p) { const w = p.o.w || 14; p.fireD = S.fire(p.x - Math.floor(w / 2), w, p.z + 0.01); if (p.o.smoke) p.smoke = true; },
    live(c, X, Y, t, p) { if (p.o.smoke) puffs(c, X, Y - 18, t, p.seed, 4, 0.18, '#8a8698'); }
  };
  // steam / smoke puffs rising from (x, y): crisp discs, fading
  function puffs(c, x, y, t, seed, n, a, col) {
    for (let i = 0; i < n; i++) { const P = 80, age = (t + i * (P / n) + seed * 7) % P, k = age / P, r = Math.round(1 + k * 5), px = Math.round(x + Math.sin(i * 2.1 + age * 0.06) * (2 + k * 5) + k * 6), py = Math.round(y - age * 0.55); c.globalAlpha = Math.max(0, (a || 0.45) * (1 - k)); DISC(c, col || '#dfe3ee', px, py, r); }
    c.globalAlpha = 1;
  }
  // cherry tree (o.h, o.w, o.petals falling petals, o.wind) — petals drift in front of the actors (o.petalZ, default 2)
  const PINK = ['#3a1428', '#7a2c4e', '#b44a74', '#e07aa0', '#f6a8c4', '#ffd6e4'], BARK = ['#170e12', '#2c1c22', '#45303a', '#634650', '#7c5c62'];
  K.sakura = {
    size: o => [o.w || 72, o.h || 86],
    draw(g, o, rnd, f, w, h) {
      const cx = Math.floor(w / 2), base = h - 1, ct = Math.round(h * 0.52);
      // trunk with a lean and a fork
      for (let y = base; y > ct; y--) { const k = (base - y) / (base - ct), x = Math.round(cx + Math.sin(k * 2.2) * 4 - k * 2), tw = Math.round(6 - k * 2.5); R(g, BARK[2], x - Math.floor(tw / 2), y, tw, 1); PX(g, BARK[4], x - Math.floor(tw / 2), y); PX(g, BARK[1], x + Math.ceil(tw / 2) - 1, y); if ((y * 7) % 11 === 0) PX(g, BARK[1], x, y); }
      R(g, BARK[1], cx - 6, base, 13, 1); PX(g, BARK[2], cx - 7, base); PX(g, BARK[2], cx + 6, base);
      const tx = Math.round(cx + Math.sin(2.2) * 4 - 2), br = [[-0.42 * w, -0.18 * h], [0.36 * w, -0.22 * h], [-0.12 * w, -0.36 * h], [0.18 * w, -0.4 * h], [-0.3 * w, -0.3 * h]];
      br.forEach((b, i) => { LN(g, BARK[i % 2 ? 2 : 3], tx, ct + 2, tx + b[0] * 0.75, ct + 2 + b[1] * 0.75, i < 2 ? 2 : 1); });
      // canopy: clusters (shadow, body, light)
      const blobs = []; for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()); blobs.push([cx + Math.cos(a) * rr * w * 0.42, Math.round(h * 0.3) + Math.sin(a) * rr * h * 0.2 - 2, 4 + Math.floor(rnd() * 5)]); }
      blobs.sort((p, q) => p[1] - q[1]);
      blobs.forEach(b => DISC(g, PINK[1], b[0] + 1, b[1] + 2, b[2]));
      blobs.forEach(b => DISC(g, PINK[3], b[0], b[1], b[2]));
      blobs.forEach(b => { DISC(g, PINK[2], b[0] + 1, b[1] + 1, Math.max(1, b[2] - 2)); DISC(g, PINK[3], b[0], b[1], Math.max(1, b[2] - 2)); DISC(g, PINK[4], b[0] - 1, b[1] - 1, Math.max(1, b[2] - 3)); });
      blobs.forEach(b => { if (b[2] > 5) PX(g, PINK[5], b[0] - 2, b[1] - 2); });
      for (let i = 0; i < 40; i++) { const b = blobs[Math.floor(rnd() * blobs.length)]; PX(g, rnd() < 0.5 ? PINK[5] : PINK[2], b[0] + Math.round((rnd() - 0.5) * b[2] * 2), b[1] + Math.round((rnd() - 0.5) * b[2] * 2)); }
      // a few branch tips showing through, petals on the ground
      br.forEach(b => PX(g, BARK[1], tx + b[0], ct + 2 + b[1]));
      for (let i = 0; i < 16; i++) PX(g, PINK[rnd() < 0.5 ? 4 : 3], Math.floor(rnd() * w), base - (rnd() < 0.3 ? 1 : 0));
    },
    init(S, p) {
      const o = p.o, n = o.petals == null ? 16 : o.petals, w = p.w, h = p.h, P = [];
      for (let i = 0; i < n; i++) P.push({ x0: (p.rnd() - 0.5) * w * 0.85, y0: -h * 0.72 + p.rnd() * h * 0.25, per: 320 + Math.floor(p.rnd() * 200), ph: Math.floor(p.rnd() * 500), c: p.rnd() < 0.5 ? PINK[4] : PINK[5] });
      p.petalD = S.addDraw((c, cx, cy, t) => { if (p.hidden) return; const X = Math.round(p.x - cx), Y = Math.round(p.y - cy), wind = o.wind == null ? 1 : o.wind; P.forEach((q, i) => { const age = (t + q.ph) % q.per, fall = age * 0.32, y = Y + q.y0 + fall; if (y > Y + 2) return; const x = X + q.x0 + Math.sin(age * 0.045 + i) * 7 + age * 0.13 * wind, fl = Math.floor(age / 9 + i) % 3; c.fillStyle = q.c; if (fl === 0) c.fillRect(Math.round(x), Math.round(y), 2, 1); else if (fl === 1) c.fillRect(Math.round(x), Math.round(y), 1, 1); else c.fillRect(Math.round(x), Math.round(y), 1, 2); }); }, o.petalZ == null ? 2 : o.petalZ);
    }
  };
  // training dummy (o.h); p.wob = frames makes it shake after a hit
  K.dummy = {
    size: o => [17, o.h || 40],
    draw(g, o, rnd, f, w, h) {
      const S2 = ramp('#c8a24a'), B = ramp('#a88a62'), cx = 8;
      R(g, WOOD[1], cx - 5, h - 2, 11, 2); R(g, WOOD[3], cx - 5, h - 2, 11, 1); R(g, WOOD[2], cx - 1, 8, 3, h - 9); R(g, WOOD[4], cx - 1, 8, 1, h - 9);
      R(g, WOOD[2], 0, 14, w, 2); R(g, WOOD[4], 0, 14, w, 1); R(g, '#5a4028', 2, 13, 2, 4); R(g, '#5a4028', w - 4, 13, 2, 4);
      const ty = 11, th = Math.round(h * 0.45); for (let y = 0; y < th; y++) { const k = y / th, hw = Math.round(4 + Math.sin(k * Math.PI) * 1.5); R(g, S2[3], cx - hw, ty + y, hw * 2 + 1, 1); PX(g, S2[4], cx - hw, ty + y); PX(g, S2[2], cx + hw, ty + y); if (y % 3 === 1) PX(g, S2[2], cx - 2 + (y % 5), ty + y); }
      R(g, '#5a4028', cx - 5, ty + 3, 11, 1); R(g, '#5a4028', cx - 5, ty + th - 4, 11, 1);
      DISC(g, '#a8302a', cx + 1, ty + Math.round(th / 2), 3); DISC(g, '#e8dcc8', cx + 1, ty + Math.round(th / 2), 2); PX(g, '#a8302a', cx + 1, ty + Math.round(th / 2));
      DISC(g, B[3], cx, 5, 4); R(g, B[4], cx - 3, 2, 2, 3); R(g, B[2], cx + 2, 5, 2, 3); PX(g, '#2a1e18', cx - 1, 4); PX(g, '#2a1e18', cx + 2, 4); PX(g, '#2a1e18', cx - 2, 3); PX(g, '#2a1e18', cx + 3, 3); R(g, '#2a1e18', cx - 1, 7, 4, 1); R(g, '#5a4028', cx - 3, 9, 7, 1);
    }
  };
  // weapon rack (o.w)
  K.rack = {
    size: o => [o.w || 30, 27],
    draw(g, o, rnd, f, w, h) {
      [1, w - 3].forEach(x => { R(g, WOOD[2], x, 3, 2, h - 3); R(g, WOOD[4], x, 3, 1, h - 3); R(g, WOOD[1], x - 1, h - 2, 4, 2); });
      R(g, WOOD[2], 0, 4, w, 2); R(g, WOOD[4], 0, 4, w, 1); R(g, WOOD[2], 0, h - 8, w, 2); R(g, WOOD[4], 0, h - 8, w, 1);
      const kinds = o.weapons || ['sword', 'spear', 'staff', 'sword', 'axe', 'spear'];
      for (let x = 5, i = 0; x < w - 4; x += 4, i++) {
        const k = kinds[i % kinds.length];
        if (k === 'sword') { R(g, STEEL[4], x, 1, 1, 16); R(g, STEEL[5], x, 1, 1, 6); R(g, '#c8a040', x - 1, 17, 3, 1); R(g, '#4a2e1c', x, 18, 1, 5); PX(g, '#c8a040', x, 23); }
        else if (k === 'spear') { R(g, WOOD[3], x, 0, 1, h - 2); R(g, STEEL[4], x - 1, -2 + 3, 3, 3); PX(g, STEEL[5], x, 0); }
        else if (k === 'staff') { R(g, WOOD[2], x, 2, 1, h - 3); R(g, '#7fd8ff', x, 1, 1, 2); R(g, STEEL[3], x, h - 3, 1, 1); }
        else { R(g, WOOD[3], x, 4, 1, h - 5); R(g, STEEL[3], x - 3, 4, 3, 4); R(g, STEEL[5], x - 3, 4, 1, 4); }
      }
    }
  };
  // arena barrier: a wall o.w long, o.h high, posts every 24 px, painted panels in o.cols (the three layers' colours by default)
  K.barrier = {
    size: o => [o.w || 120, (o.h || 14) + 3],
    draw(g, o, rnd, f, w, h) {
      const S2 = ramp(o.col || 'stone'), cols = (o.cols || ['sky', 'earth', 'deep']).map(ramp), top = 3;
      R(g, S2[2], 0, top, w, h - top); R(g, S2[4], 0, top, w, 2); R(g, S2[1], 0, h - 2, w, 2);
      for (let x = 0, i = 0; x < w; x += 24, i++) { const C = cols[i % cols.length], pw = Math.min(18, w - x - 4); if (pw > 4) { R(g, C[2], x + 3, top + 3, pw, h - top - 6); R(g, C[3], x + 3, top + 3, pw, 1); for (let k = 0; k < pw - 2; k += 6) { LN(g, C[4], x + 4 + k, top + 5, x + 6 + k, top + 7); LN(g, C[4], x + 6 + k, top + 7, x + 8 + k, top + 5); } } R(g, STEEL[2], x, 0, 3, h); R(g, STEEL[4], x, 0, 1, h); R(g, STEEL[5], x, 0, 3, 1); }
      R(g, STEEL[2], w - 3, 0, 3, h); R(g, STEEL[4], w - 3, 0, 1, h);
      for (let i = 0; i < w / 10; i++) PX(g, S2[1], Math.floor(rnd() * w), top + 2 + Math.floor(rnd() * (h - top - 4)));
    }
  };
  // stands with a crowd: o.w, o.rows, o.step (row height), o.cols (team colours in the crowd), o.cheer (or p.cheer = 1 later), o.flags
  K.stands = {
    size: o => [o.w || 160, (o.rows || 4) * (o.step || 9) + 6], z: -2,
    draw(g, o, rnd, f, w, h) {
      const n = o.rows || 4, st = o.step || 9, S2 = ramp(o.col || 'stone');
      R(g, S2[0], 0, 0, w, h);
      for (let i = n - 1; i >= 0; i--) { const y = h - (i + 1) * st; R(g, S2[2], 0, y, w, st); R(g, S2[4], 0, y, w, 1); R(g, S2[3], 0, y + 1, w, 1); R(g, S2[1], 0, y + st - 2, w, 2); for (let x = 12; x < w; x += 26) R(g, S2[1], x, y + 3, 1, st - 4); }
      for (let x = 2; x < w; x += 20) { R(g, STEEL[2], x, 0, 2, 6); R(g, STEEL[4], x, 0, 1, 6); } R(g, STEEL[3], 0, 1, w, 1); R(g, STEEL[5], 0, 1, w, 1);
    },
    init(S, p) {
      const o = p.o, n = o.rows || 4, st = o.step || 9, w = p.w, cols = (o.cols || ['sky', 'earth', 'deep']).map(c => ramp(c)[3]), mute = ['#6a4a5a', '#4a5a7a', '#7a6a4a', '#5a7a6a', '#8a5a4a', '#4e4a5e', '#9a8a6a', '#6a6a78'], skin = ['#e8c0a0', '#c89070', '#8a5a40', '#f0d0b8', '#a87050'];
      p.crowd = []; for (let i = n - 1; i >= 0; i--) for (let x = 3 + Math.floor(p.rnd() * 3); x < w - 3; x += 4 + Math.floor(p.rnd() * 3)) { if (p.rnd() < (o.fill == null ? 0.9 : o.fill)) p.crowd.push({ row: i, x, c: p.rnd() < 0.45 ? cols[Math.floor(p.rnd() * cols.length)] : mute[Math.floor(p.rnd() * mute.length)], s: skin[Math.floor(p.rnd() * skin.length)], ph: Math.floor(p.rnd() * 200), fl: o.flags && p.rnd() < 0.07 ? cols[Math.floor(p.rnd() * cols.length)] : null }); }
    },
    live(c, X, Y, t, p) {
      const o = p.o, st = o.step || 9, x0 = X - p.ax, cheer = p.cheer || o.cheer;
      for (const q of p.crowd) {
        const base = Y - q.row * st - st + 1, up = cheer ? ((t + q.ph) % 24 < 12 ? 2 : 0) : ((t + q.ph) % 160 < 8 ? 1 : 0), x = x0 + q.x, y = base - 6 - up;
        c.fillStyle = OL; c.fillRect(x - 1, y - 1, 5, 8); if (cheer) { c.fillRect(x - 2, y - 4, 3, 5); c.fillRect(x + 2, y - 4, 3, 5); }
        c.fillStyle = q.c; c.fillRect(x, y + 2, 3, 5); c.fillStyle = q.s; c.fillRect(x + 1 - (q.ph % 2), y, 2, 2);
        if (cheer) { c.fillStyle = q.c; c.fillRect(x - 1, y - 3, 1, 3); c.fillRect(x + 3, y - 3, 1, 3); }
        if (q.fl) { const fy = y - 8 - (cheer ? 1 : 0), wv = (t >> 3) % 2; c.fillStyle = OL; c.fillRect(x + 3, fy - 1, 1, 9); c.fillStyle = '#d8d4cc'; c.fillRect(x + 3, fy, 1, 8); c.fillStyle = q.fl; c.fillRect(x + 4, fy + wv, 4, 3); }
      }
    }
  };
  // torches: standing (o.h) or o.wall (a bracket at o.h above the ground)
  K.torch = {
    size: o => o.wall ? [7, 8] : [7, o.h || 30],
    draw(g, o, rnd, f, w, h) { if (o.wall) { R(g, STEEL[1], 0, 5, 3, 2); R(g, STEEL[2], 2, 2, 3, 4); R(g, STEEL[4], 2, 2, 3, 1); R(g, WOOD[2], 3, 5, 1, 3); return; } R(g, WOOD[2], 3, 4, 2, h - 4); R(g, WOOD[4], 3, 4, 1, h - 4); R(g, STEEL[2], 1, 1, 5, 3); R(g, STEEL[4], 1, 1, 5, 1); R(g, STEEL[1], 2, 3, 3, 1); R(g, WOOD[1], 1, h - 2, 5, 2); },
    live(c, X, Y, t, p) { const top = Y - p.h + 1; art.glow(c, X, top - 5, 18, '#ff8a2a', 0.22 + 0.05 * Math.sin(t * 0.27 + p.seed)); flame(c, X - 2, top, 5, 9, t, p.seed); }
  };
  // a boulder (o.w, o.h, o.moss)
  K.rock = {
    size: o => [o.w || 18, o.h || 12],
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || 'stone'), cx = w / 2, n = [], N = 12; for (let i = 0; i < N; i++) n.push(0.82 + rnd() * 0.22);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x + 0.5 - cx) / (w / 2), dy = (y + 0.5 - h) / h, a = Math.atan2(dy, dx), k = ((a / (Math.PI * 2)) + 1) % 1 * N, r = n[Math.floor(k) % N] * (1 - k % 1) + n[Math.ceil(k) % N] * (k % 1); if (dx * dx + dy * dy > r * r) continue; const l = -dx * 0.55 - dy * 0.9 + (rnd() - 0.5) * 0.2, id = l > 0.85 ? 4 : l > 0.45 ? 3 : l > 0.1 ? 2 : 1; PX(g, C[id], x, y); }
      LN(g, C[0], Math.round(cx), Math.round(h * 0.45), Math.round(cx + w * 0.18), h - 2); if (o.moss) for (let i = 0; i < w; i++) { const x = Math.floor(rnd() * w); for (let y = 0; y < h; y++) { const d = g.getImageData(x, y, 1, 1).data; if (d[3]) { PX(g, rnd() < 0.5 ? '#4f7a3a' : '#6a9a4a', x, y); break; } } }
    }
  };
  // rubble: broken concrete and bent rebar (o.w)
  K.rubble = {
    size: o => [o.w || 32, 9],
    draw(g, o, rnd, f, w, h) {
      const C = ramp(o.col || '#7a7670');
      for (let i = 0; i < Math.round(w / 6); i++) { const cw = 3 + Math.floor(rnd() * 5), ch = 2 + Math.floor(rnd() * 4), x = Math.floor(rnd() * (w - cw)), y = h - ch; R(g, C[2], x, y, cw, ch); R(g, C[4], x, y, cw - 1, 1); R(g, C[3], x, y + 1, 1, ch - 1); PX(g, C[1], x + cw - 1, y + ch - 1); }
      for (let i = 0; i < Math.max(1, Math.round(w / 16)); i++) { const x = 3 + Math.floor(rnd() * (w - 8)); LN(g, RUST[3], x, h - 2, x + 3 + Math.floor(rnd() * 3), h - 7 - Math.floor(rnd() * 2)); }
      for (let i = 0; i < w / 3; i++) PX(g, C[rnd() < 0.5 ? 1 : 3], Math.floor(rnd() * w), h - 1);
    }
  };
  // puddle: a flat dark mirror on the ground with a moving glint (o.w, o.col tint)
  K.puddle = {
    size: o => [o.w || 30, 3], flat: true, z: -0.6, dy: 1,
    draw(g, o, rnd, f, w, h) { const C = ramp(o.col || '#2c3e58'); R(g, C[1], 4, 0, w - 8, 1); R(g, C[2], 0, 1, w, 1); R(g, C[1], 3, 2, w - 6, 1); R(g, C[3], 6, 1, Math.round(w * 0.4), 1); R(g, C[5], 8, 1, 3, 1); PX(g, C[4], w - 9, 0); },
    live(c, X, Y, t, p) { const w = p.w, k = ((t * 0.25 + p.seed * 13) % (w + 20)) - 10, x = Math.round(X - p.ax + k); if (k > 3 && k < w - 6) { c.fillStyle = '#b8d0ec'; c.fillRect(x, Y, 2, 1); } }
  };
  // steam vent: a floor grate with steam (o.w; o.burst = stronger)
  K.vent = {
    size: o => [o.w || 16, 4], dy: 1,
    draw(g, o, rnd, f, w, h) { R(g, STEEL[1], 0, 0, w, h); R(g, STEEL[3], 0, 0, w, 1); for (let x = 2; x < w - 1; x += 3) R(g, '#08070c', x, 1, 1, h - 2); },
    init(S, p) { p.steamD = S.addDraw((c, cx, cy, t) => { if (p.hidden) return; const X = Math.round(p.x - cx), Y = Math.round(p.y - cy); puffs(c, X, Y - 2, t, p.seed, p.o.burst ? 9 : 6, p.o.burst ? 0.6 : 0.4); }, p.o.steamZ == null ? 1 : p.o.steamZ); }
  };
  // cables hanging between two heights: from x (o.h above the ground) to x + o.w (o.h2), sag o.sag, o.n cables, o.col
  K.cable = {
    size: o => [1, 1], noSprite: true,
    live(c, X, Y, t, p) { const o = p.o, w = o.w || 100, n = o.n || 1; for (let j = 0; j < n; j++) { const y0 = Y - (o.h || 70) + j * 3, y1 = Y - (o.h2 == null ? (o.h || 70) : o.h2) + j * 2, sag = (o.sag == null ? w * 0.15 : o.sag) * (1 + j * 0.25) + Math.sin(t * 0.02 + j) * (o.sway || 0); c.fillStyle = j % 2 ? '#2a2230' : (o.col || '#141018'); let py = null; for (let x = 0; x <= w; x++) { const k = x / w, y = Math.round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)); c.fillRect(X + x, py == null ? y : Math.min(y, py), 1, py == null ? 1 : Math.abs(y - py) + 1); py = y; } } }
  };
  // a sign with Chinese text: o.text, o.vert (vertical, the default for 3+ characters), o.col (board), o.tc (text), o.fs (font px),
  // o.h (height of the board's top above the ground), o.post (false = hung on a wall / from chains), o.neon (glows, flickers)
  K.sign = {
    size(o) { const t = MV.pixText(o.text || '酒', o.fs || 11, o.tc || '#ffd98a', o.vert != null ? o.vert : [...(o.text || '酒')].length > 2); return [t.width + 6, Math.max(t.height + 6, o.h || 36)]; },
    draw(g, o, rnd, f, w, h) {
      const tx = o.text || '酒', t = MV.pixText(tx, o.fs || 11, o.tc || '#ffd98a', o.vert != null ? o.vert : [...tx].length > 2), C = ramp(o.col || '#5a2a22'), bw = t.width + 6, bh = t.height + 6;
      if (o.post !== false) { R(g, WOOD[2], Math.floor(w / 2) - 1, bh, 2, h - bh); R(g, WOOD[4], Math.floor(w / 2) - 1, bh, 1, h - bh); }
      else { LN(g, '#3a3240', 2, 0, 2, 0); }
      R(g, C[2], 0, 0, bw, bh); R(g, C[3], 1, 1, bw - 2, bh - 2); R(g, C[4], 1, 1, bw - 2, 1); R(g, C[1], 1, bh - 2, bw - 2, 1); R(g, C[4], 0, 0, 1, 1);
      R(g, ramp('gold')[2], 0, 0, bw, 1); g.drawImage(t, 3, 3);
    },
    live(c, X, Y, t, p) { if (!p.o.neon) return; const on = Math.sin(t * 1.3 + p.seed) > -0.92; if (!on) return; const t2 = MV.pixText(p.o.text || '酒', p.o.fs || 11, p.o.tc || '#ffd98a', p.o.vert != null ? p.o.vert : [...(p.o.text || '酒')].length > 2); art.glow(c, X - p.ax + Math.floor((t2.width + 6) / 2), Y - p.h + Math.floor((t2.height + 6) / 2), Math.max(t2.width, t2.height) * 0.7, p.o.tc || '#ffd98a', 0.16); }
  };

  // ---- placing props
  const SPR = {};
  function sprite(kind, o, f, seed) {
    const def = K[kind], key = kind + '|' + JSON.stringify(o) + '|' + f + '|' + seed; if (SPR[key]) return SPR[key];
    const sz = def.size(o), w = sz[0], h = sz[1], ax = sz[2] == null ? Math.floor(w / 2) : sz[2], [c, x] = mk(w + 2, h + 2);
    x.translate(1, 1); def.draw(x, o, rng(seed + 1), f, w, h); x.setTransform(1, 0, 0, 1, 0, 0);
    if (!def.flat) outline(c, o.ol || OL);
    return (SPR[key] = { c, w, h, ax: ax + 1, oy: h + (def.flat ? 0 : 1) });
  }
  SP.prop = function (kind, x, o) {
    const S = this, def = K[kind]; if (!def) { MV.log && MV.log('prop: unknown kind ' + kind); return null; }
    o = Object.assign({}, o || {}); const flip = !!o.flip, opts = Object.assign({}, o); ['z', 'y', 'dy', 'flip', 'scale', 'alpha'].forEach(k => delete opts[k]);
    const seed = o.v != null ? o.v : (hash(kind) + Math.round(x) * 7) % 9973, sz = def.size(opts);
    const p = { kind, x, o: opts, z: o.z != null ? o.z : def.z != null ? def.z : -1, y: o.y != null ? o.y : S.gy(x), dy: (o.dy || 0) + (def.dy || 0), flip, scale: o.scale || 1, alpha: o.alpha == null ? 1 : o.alpha, seed, w: sz[0], h: sz[1], ax: sz[2] == null ? Math.floor(sz[0] / 2) : sz[2], hidden: false, wob: 0, rnd: rng(seed + 99) };
    p.d = S.addDraw((c, cx, cy, t) => {
      if (p.hidden || p.alpha <= 0) return;
      const X = Math.round(p.x - cx) + (p.wob > 0 ? (Math.floor(p.wob--) % 4 < 2 ? 1 : -1) : 0), Y = Math.round(p.y - cy + p.dy);
      c.globalAlpha = p.alpha;
      if (!def.noSprite) {
        const fr = def.frames ? Math.floor((t + p.seed % 97) / (def.rate || 10)) % def.frames : 0, sp = sprite(kind, opts, fr, seed), k = p.scale;
        if (flip) { c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(sp.c, Math.round(-sp.ax * k), Math.round(Y - sp.oy * k), sp.c.width * k, sp.c.height * k); c.restore(); }
        else c.drawImage(sp.c, Math.round(X - sp.ax * k), Math.round(Y - sp.oy * k), sp.c.width * k, sp.c.height * k);
      }
      if (def.live) { c.save(); if (flip && !def.noSprite) { c.translate(X * 2, 0); c.scale(-1, 1); } def.live(c, X, Y, t, p, S); c.restore(); }
      c.globalAlpha = 1;
    }, p.z);
    if (def.init) def.init(S, p);
    p.hide = () => { p.hidden = true; if (p.fireD) p.fireD.fn = () => { }; };
    (S.propList || (S.propList = [])).push(p);
    return p;
  };
  SP.props = function (list) { return list.map(it => Array.isArray(it) ? this.prop(it[0], it[1], it[2]) : this.prop(it.kind, it.x, it)); };
  MV.propKinds = () => Object.keys(K);
  MV.propKit = K;

  // ------------------------------------------------------------------ bedroll
  // S.bedroll(x, o): a sleeping mat, a pillow under the head and a blanket drawn OVER the sleeper's legs (tucked in, rising
  // with the breath). The sleeper is the actor in pose 'sleep' nearest x (o.a = that actor, to be explicit).
  // o: col (blanket, default '#7a5a3a'), mat (sheet colour, default cream), pillow, len (mat length when nobody lies on it),
  // face (head side when empty: 1 = head left, as a sleeper facing right), cover (0..1 share of the body under the blanket, 0.58),
  // zz (little z's rising), z (the sleeper's depth, default the sleeper's own)
  const SIL = {};
  function silhouette(sid, f) {
    const key = sid + '|' + f; if (SIL[key]) return SIL[key];
    const sh = art.sheets[sid], col = f % sh.cols, row = Math.floor(f / sh.cols), [c, x] = mk(sh.fw, sh.fh); x.drawImage(sh.img, col * sh.fw, row * sh.fh, sh.fw, sh.fh, 0, 0, sh.fw, sh.fh);
    const d = x.getImageData(0, 0, sh.fw, sh.fh).data, top = new Array(sh.fw).fill(-1); let c0 = -1, c1 = -1;
    for (let xx = 0; xx < sh.fw; xx++) for (let yy = 0; yy < sh.fh; yy++) if (d[(yy * sh.fw + xx) * 4 + 3] > 0) { top[xx] = yy; if (c0 < 0) c0 = xx; c1 = xx; break; }
    return (SIL[key] = { top, c0, c1, fw: sh.fw, fh: sh.fh, ox: sh.ox, oy: sh.oy });
  }
  function sleeperFrame(S, a) {
    let anim = 'sleep', sid = SW.mvSheet(a.sheet, 'sleep'); if (!sid) { anim = 'down'; sid = a.sheet; }
    const sh = art.sheets[sid]; if (!sh) return null; const list = sh.anims[anim] || [0], n = list.length, fi = a.pf >= 0 ? a.pf : Math.floor(a.t / 52) % n;
    return { sid, f: list[Math.max(0, Math.min(n - 1, fi))], sh };
  }
  SP.bedroll = function (x, o) {
    o = o || {}; const S = this, B = ramp(o.col || '#7a5a3a'), M = ramp(o.mat || '#cfc4a6'), Pl = ramp(o.pillow || '#e4dcc8'), MH = 3, st = { a: null };
    const find = () => { if (o.a) return S.who(o.a); let best = null, bd = 26; for (const a of S.actors) if (a.pose === 'sleep' && !a.hidden && Math.abs(a.x - x) < bd) { bd = Math.abs(a.x - x); best = a; } return best; };
    // geometry in world px: [left, right] of the body, the head side, the body's top per column
    function geo(cx, cy) {
      const a = st.a = find(); if (!a) { const L = o.len || 46, face = o.face || 1; return { a: null, L0: Math.round(x - L / 2 - cx), L1: Math.round(x + L / 2 - cx), Y: Math.round(S.gy(x) - cy), face, top: null }; }
      a.oy = -MH + 1; a.shadow = false;
      const fr = sleeperFrame(S, a); if (!fr) return null; const si = silhouette(fr.sid, fr.f), k = a.scale || 1, X0 = Math.round(a.x - cx), Y0 = Math.round(a.y - cy + a.oy), mir = a.face < 0;
      const toX = px => mir ? X0 + Math.round((si.ox - px - 1) * k) : X0 + Math.round((px - si.ox) * k), toY = py => Y0 + Math.round((py - si.oy) * k);
      const cols = {}; for (let px = si.c0; px <= si.c1; px++) if (si.top[px] >= 0) { const sx = toX(px), sy = toY(si.top[px]); cols[sx] = cols[sx] == null ? sy : Math.min(cols[sx], sy); }
      const xs = Object.keys(cols).map(Number).sort((p, q) => p - q);
      return { a, L0: xs[0], L1: xs[xs.length - 1], Y: Math.round(a.y - cy), face: a.face < 0 ? -1 : 1, top: cols, k };
    }
    // under: mat and pillow
    const under = S.addDraw((c, cx, cy, t) => {
      const G = geo(cx, cy); if (!G) return; st.g = G; const L0 = G.L0 - 5, L1 = G.L1 + 6, Y = G.Y, headL = G.face > 0;
      c.fillStyle = OL; c.fillRect(L0 - 1, Y - MH - 1, L1 - L0 + 2, MH + 2);
      c.fillStyle = M[3]; c.fillRect(L0, Y - MH, L1 - L0, MH); c.fillStyle = M[4]; c.fillRect(L0, Y - MH, L1 - L0, 1); c.fillStyle = M[2]; c.fillRect(L0, Y - 1, L1 - L0, 1);
      c.fillStyle = M[1]; for (let xx = L0 + 4; xx < L1 - 2; xx += 9) c.fillRect(xx, Y - MH + 1, 1, MH - 1);   // quilting
      // pillow at the head end
      const pw = 11, px = headL ? L0 - 2 : L1 - pw + 2, py = Y - MH - 4;
      c.fillStyle = OL; c.fillRect(px, py - 1, pw, 6); c.fillRect(px - 1, py, pw + 2, 4);
      c.fillStyle = Pl[3]; c.fillRect(px, py, pw, 4); c.fillStyle = Pl[4]; c.fillRect(px + 1, py, pw - 3, 1); c.fillStyle = Pl[2]; c.fillRect(px, py + 3, pw, 1); c.fillStyle = Pl[1]; c.fillRect(px + (headL ? pw - 3 : 2), py + 1, 1, 2);
    }, o.z != null ? o.z - 0.4 : -0.4);
    // over: the blanket, from the feet up to `cover` of the body, its top just above the body (a drape), with a folded hem
    const over = S.addDraw((c, cx, cy, t) => {
      const G = st.g; if (!G) return; const cover = o.cover == null ? 0.58 : o.cover, L0 = G.L0, L1 = G.L1, Y = G.Y - MH + 1, len = L1 - L0, headL = G.face > 0;
      const b0 = headL ? Math.round(L1 - len * cover) : L0 - 3, b1 = headL ? L1 + 3 : Math.round(L0 + len * cover);
      const topAt = xx => { if (!G.top) return Y - 7; let m = 1e9; for (let d = -2; d <= 2; d++) { const v = G.top[xx + d]; if (v != null) m = Math.min(m, v); } return m === 1e9 ? Y - 4 : m - 1; };
      const raw = []; for (let xx = b0; xx <= b1; xx++) raw.push(topAt(xx));
      // a drape, not a box: the cloth hangs between the high points (a running mean over the running minimum), and the
      // ends roll down to the mat
      const tops = raw.map((_, i) => { let s = 0, n = 0; for (let d = -3; d <= 3; d++) { const v = raw[clamp(i + d, 0, raw.length - 1)]; s += v; n++; } let tp = Math.round(s / n); const e = Math.min(i, raw.length - 1 - i); if (e < 4) tp = Math.max(tp, Y - 2 - Math.round(e * 1.6)); return Math.min(tp, Y - 2); });
      // outline, body, light along the top, creases, hem
      for (let i = 0; i < tops.length; i++) { const xx = b0 + i; c.fillStyle = OL; c.fillRect(xx, tops[i] - 1, 1, Y - tops[i] + 2); }
      c.fillStyle = OL; c.fillRect(b0 - 1, Math.min(tops[0], Y - 1), 1, Y - Math.min(tops[0], Y - 1) + 1); c.fillRect(b1 + 1, Math.min(tops[tops.length - 1], Y - 1), 1, Y - Math.min(tops[tops.length - 1], Y - 1) + 1);
      for (let i = 0; i < tops.length; i++) {
        const xx = b0 + i, h = Y - tops[i], slope = (tops[Math.min(tops.length - 1, i + 1)] - tops[Math.max(0, i - 1)]) * (headL ? 1 : -1);
        c.fillStyle = B[3]; c.fillRect(xx, tops[i], 1, h + 1);
        c.fillStyle = B[2]; c.fillRect(xx, tops[i] + Math.ceil(h * 0.55), 1, h - Math.ceil(h * 0.55) + 1);   // the lower half in shade: volume
        c.fillStyle = slope > 0 ? B[5] : B[4]; c.fillRect(xx, tops[i], 1, 1); if (slope > 0 && h > 3) { c.fillStyle = B[4]; c.fillRect(xx, tops[i] + 1, 1, 1); }
        c.fillStyle = B[1]; c.fillRect(xx, Y, 1, 1);
        if (i % 9 === 4 && h > 5) { c.fillStyle = B[2]; c.fillRect(xx, tops[i] + 2, 1, h - 3); }   // soft vertical folds
      }
      const hemX = headL ? b0 : b1; for (let d = 0; d < 3; d++) { const xx = headL ? hemX + d : hemX - d, i = xx - b0; if (i < 0 || i >= tops.length) continue; c.fillStyle = d === 2 ? M[2] : M[4]; c.fillRect(xx, tops[i], 1, Y - tops[i] + 1); }
      // little patches of pattern so it reads as cloth
      c.fillStyle = B[5]; for (let i = 3; i < tops.length - 3; i += 6) if (Y - tops[i] > 5) c.fillRect(b0 + i, tops[i] + 3, 1, 1);
      if (o.zz && G.a) { const hx = headL ? L0 + 4 : L1 - 4, hy = Y - 10; for (let i = 0; i < 3; i++) { const age = (t + i * 50) % 150, k = age / 150; c.globalAlpha = Math.max(0, 1 - k) * 0.9; const zx = Math.round(hx + (headL ? -1 : 1) * (2 + k * 8) + Math.sin(age * 0.08) * 2), zy = Math.round(hy - age * 0.15), s = i === 1 ? 3 : 2; c.fillStyle = '#d8e4ff'; c.fillRect(zx, zy, s + 1, 1); c.fillRect(zx, zy + s, s + 1, 1); for (let j = 1; j < s; j++) c.fillRect(zx + s - j, zy + j, 1, 1); } c.globalAlpha = 1; }
    }, o.z != null ? o.z + 0.4 : 0.4);
    return { under, over, hide() { under.fn = over.fn = () => { }; if (st.a) { st.a.oy = 0; st.a.shadow = true; } } };
  };

  // ------------------------------------------------------------------ scoreboard (三层大比)
  const LAY = { sky: { zh: '天空层', col: '#8ccfff' }, surface: { zh: '地表', col: '#f0b45a' }, deep: { zh: '深线', col: '#4fdcc4' } }, ORDER = ['sky', 'surface', 'deep'];
  const TEAMS = { sky: ['aldric', 'nyra', 'isolde'], surface: ['brakk', 'hollis', 'pyra'], deep: ['kael', 'sen', 'nami'] };
  const nm = id => (/[一-鿿]/.test(id) ? id : MV.nameOf(id));
  function Board(S, o) {
    const b = { a: 0, show: true, goal: 5, round: null, turn: null, bout: null, win: null, text: null, x: null, y: 132, pop: {}, strike: {}, turnT: 0, L: {} };
    ORDER.forEach(k => { b.L[k] = { pts: 0, team: TEAMS[k].slice(), out: [] }; });
    b.set = function (p) {
      p = p || {};
      ORDER.forEach(k => { const q = p[k]; if (!q) return; const L = b.L[k]; if (q.team) L.team = q.team.slice(); if (q.pts != null) { for (let i = L.pts; i < q.pts; i++) b.pop[k + i] = 26; L.pts = q.pts; } if (q.out) { q.out.forEach(id => { if (L.out.indexOf(id) < 0) b.strike[k + id] = 0; }); L.out = q.out.slice(); } });
      ['goal', 'round', 'bout', 'win', 'text', 'x', 'y'].forEach(k => { if (k in p) b[k] = p[k]; });
      if ('turn' in p && p.turn !== b.turn) { b.turn = p.turn; b.turnT = 0; }
      if ('show' in p) b.show = !!p.show;
      return b;
    };
    b.hide = () => b.set({ show: false }); b.reveal = () => b.set({ show: true });
    b.set(o);
    // the frame, pips and stripes: drawn at a quarter of the film's resolution and scaled up 4x (hard pixels), text on top
    const U = 4, PW = 130, PH = 88, [lc, lx] = mk(PW, PH);
    b.draw = function (c) {
      b.a = clamp(b.a + (b.show ? 0.06 : -0.06), 0, 1); if (b.a <= 0) return; b.turnT++;
      const X = b.x == null ? OW - 96 - PW * U : b.x, Y = b.y, G = ramp('gold');
      lx.clearRect(0, 0, PW, PH);
      R(lx, OL, 1, 0, PW - 2, PH); R(lx, OL, 0, 1, PW, PH - 2);
      R(lx, G[1], 1, 1, PW - 2, PH - 2); R(lx, G[3], 2, 1, PW - 4, 1); R(lx, G[2], 1, 2, 1, PH - 4);
      R(lx, '#0c0b16', 2, 2, PW - 4, PH - 4); R(lx, '#14122a', 3, 3, PW - 6, 10);
      [[2, 2], [PW - 3, 2], [2, PH - 3], [PW - 3, PH - 3]].forEach(q => PX(lx, G[4], q[0], q[1]));
      R(lx, G[2], 4, 13, PW - 8, 1); R(lx, G[4], 4, 13, 24, 1);
      ORDER.forEach((k, i) => {
        const top = 15 + i * 21, L = b.L[k], C = ramp(LAY[k].col), win = b.win === k, isTurn = b.turn === k && !b.win;
        if (win) { R(lx, mix('#0c0b16', G[3], 0.22 + 0.08 * Math.sin(b.turnT * 0.12)), 3, top, PW - 6, 20); }
        else if (isTurn) R(lx, mix('#0c0b16', LAY[k].col, 0.12), 3, top, PW - 6, 20);
        R(lx, C[3], 4, top + 1, 2, 18); R(lx, C[5], 4, top + 1, 1, 18); R(lx, C[1], 5, top + 18, 1, 1);
        if (isTurn) { const dx = Math.round(Math.sin(b.turnT * 0.15) * 1); for (let r = 0; r < 4; r++) R(lx, r === 0 ? C[5] : C[4], 7 + dx, top + 3 + r, 4 - r, 1), R(lx, C[4], 7 + dx, top + 9 - r, 4 - r, 1); R(lx, C[3], 7 + dx, top + 6, 1, 1); }
        for (let j = 0; j < b.goal; j++) {
          const px = 72 + j * 11, py = top + 2, on = j < L.pts, pop = b.pop[k + j] || 0;
          R(lx, OL, px, py, 7, 7);
          if (on) { const CC = pop > 0 ? ramp(mix(LAY[k].col, '#ffffff', pop / 30)) : C; R(lx, CC[3], px + 1, py + 1, 5, 5); R(lx, CC[5], px + 1, py + 1, 2, 2); R(lx, CC[4], px + 3, py + 1, 2, 1); R(lx, CC[1], px + 2, py + 5, 4, 1); R(lx, CC[1], px + 5, py + 2, 1, 4); if (pop > 0) b.pop[k + j] = pop - 1; }
          else { R(lx, '#1c1a2c', px + 1, py + 1, 5, 5); R(lx, '#28263c', px + 1, py + 1, 5, 1); R(lx, '#100f1c', px + 2, py + 2, 3, 3); }
        }
      });
      R(lx, G[2], 4, 79, PW - 8, 1);
      c.save(); c.globalAlpha = b.a; c.imageSmoothingEnabled = false; c.drawImage(lc, X, Y, PW * U, PH * U);
      // words
      const T = (s, x, y, size, col, al, extra) => MV.txt(c, s, x, y, size, col, Object.assign({ align: al || 'left', stroke: 6, ls: 2 }, extra || {}));
      T('三层大比', X + 6 * U, Y + 8 * U, 34, '#ffe7a8', 'left', { ls: 8 });
      if (b.round != null) T('第' + MV.cnNum(b.round) + '轮', X + (PW - 6) * U, Y + 8 * U, 28, '#c9cfee', 'right');
      ORDER.forEach((k, i) => {
        const top = 15 + i * 21, L = b.L[k], win = b.win === k;
        T(LAY[k].zh, X + 13 * U, Y + (top + 5.5) * U, 32, win ? '#ffe7a8' : LAY[k].col, 'left', { ls: 4 });
        if (win) T('胜', X + 56 * U, Y + (top + 5.5) * U, 30, '#ffd23a', 'left');
        L.team.forEach((id, j) => {
          const x = X + (13 + j * 38) * U, y = Y + (top + 14.5) * U, out = L.out.indexOf(id) >= 0, s = nm(id);
          T(s, x, y, 26, out ? '#6e6c80' : '#f2f2f8', 'left', { stroke: 5, ls: 1 });
          if (out) { c.font = '700 26px ' + MV.FONT; const w = c.measureText(s).width + s.length * 1, kk = b.strike[k + id] == null ? 1 : Math.min(1, (b.strike[k + id] += 1 / 16)), len = Math.round((w + 12) * kk / U) * U; for (let q = 0; q < len; q += U) { const yy = y - 2 + ((q / U) % 2 ? 0 : -U / 2) * 0; c.fillStyle = '#100810'; c.fillRect(x - 6 + q, yy - 2, U, U + 4); c.fillStyle = '#ff4b4b'; c.fillRect(x - 6 + q, yy, U, U); } }
        });
      });
      const foot = b.text ? b.text : b.win ? LAY[b.win].zh + ' 胜出' : b.bout ? nm(b.bout[0]) + '  对  ' + nm(b.bout[1]) : b.turn ? '轮到 ' + LAY[b.turn].zh + ' 选择' : '';
      if (foot) T(foot, X + PW * U / 2, Y + 83.5 * U, 28, b.win ? '#ffd23a' : b.bout ? '#ffffff' : (LAY[b.turn] || {}).col || '#ffffff', 'center', { ls: 3 });
      c.restore();
    };
    return b;
  }
  // S.scoreboard(o): shows the panel (o: sky/surface/deep { pts, team, out }, turn, round, bout [a, b], win, text, goal, x, y,
  // show). S.scoreboard.set({...}) updates it (only the keys given), S.scoreboard.hide() fades it out.
  SP.scoreboard = function (o) {
    const S = this; if (S._sb) return S._sb.set(o);
    const b = S._sb = Board(S, o || {}); const f = c => b.draw(c); S.caps.unshift(f); b.remove = () => { const i = S.caps.indexOf(f); if (i >= 0) S.caps.splice(i, 1); S._sb = null; }; return b;
  };
  SP.scoreboard.set = p => (MV.S && MV.S._sb ? MV.S._sb.set(p) : MV.S && MV.S.scoreboard(p));
  SP.scoreboard.hide = () => MV.S && MV.S._sb && MV.S._sb.hide();
  SP.scoreboard.get = () => MV.S && MV.S._sb;

  // ------------------------------------------------------------------ eyes on every face
  // Why faces lost their eyes: (1) heroes with dark skin (Brann, Moro ...) have the default near-black eye on a near-black face,
  // so the two eye pixels vanish; (2) helmet / visor heads (Aldric, Garo, Tor, Mako) have no eye pixels at all, only a visor
  // band; (3) actors drawn below scale 1 (painted sets use 0.8-0.9) lose the one-pixel-wide eye column to nearest-neighbour
  // shrinking. Fix: for every rig-drawn frame the director draws (the game's own frames and the film's baked poses alike),
  // the eye cells are found from the rig (same maths as drawRig, MV.rigHead) and checked against the frame's pixels (so a
  // hand or an arm in front of the face is respected and nothing is drawn if the frame does not match); then the eyes are
  // redrawn on top in world pixels at the actor's real scale: a light pixel over the pupil when the skin is dark, a slit in
  // the visor of a helmet, glow eyes brightened when they melt into the hood. Sleep frames keep their closed eyes.
  const lum = c => { const p = rgb(c); return 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]; }, EYEC = {};
  function headMap(cfg) { const C = cfg.c || {}, sh = (h, f) => { const n = parseInt(h.slice(1), 16), r = Math.min(255, ((n >> 16) & 255) * f) | 0, g = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0; return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }; return { h: C.hair, H: C.hairD, s: C.skin, S: C.skinD, e: C.eye || '#15121c', w: C.white || '#f2f2f6', W: '#a8acb8', m: C.acc || C.hair, M: C.accD || C.acc || C.hairD, g: C.glow || '#6fd3e8', hTop: C.hair ? sh(C.hair, 1.2) : null }; }
  function eyeData(sid) {
    const s = art.sheets[sid]; if (!s || !s.cfg || !s.cfg.c || s.tips || s.noSide || !MV.rigHead) return null;
    const ent = EYEC[sid]; if (ent && ent.img === s.img) return ent;
    const cfg = s.cfg, T = (art.HEADS || {})[cfg.head]; if (!T) return (EYEC[sid] = { img: s.img, f: {} });
    const M = headMap(cfg), cells = { e: [], g: [] }; T.forEach((row, y) => { for (let i = 0; i < row.length; i++) if (cells[row[i]]) cells[row[i]].push([i, y, row[i]]); });
    let plan, mode, bgCol = null;   // eye cells [i, y, expectedChar] and how to colour them
    const skin = M.s || '#c89070', dark = M.e;
    if (cells.e.length) { plan = cells.e; mode = Math.abs(lum(dark) - lum(skin)) < 70 ? 'light' : 'keep'; }
    else if (cells.g.length >= 4) { const gx = Math.max.apply(null, cells.g.map(c => c[0])) - 2, ys = cells.g.filter(c => c[0] === gx).map(c => c[1]).sort((p, q) => p - q).slice(0, 2); plan = ys.map(y => [gx, y, 'g']); mode = 'slit'; }
    else if (cells.g.length) { plan = cells.g; const nb = {}; cells.g.forEach(c => [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(o => { const ch = (T[c[1] + o[1]] || '')[c[0] + o[0]]; if (ch && ch !== '.' && ch !== 'g' && M[ch]) nb[ch] = (nb[ch] || 0) + 1; })); const bgc = Object.keys(nb).sort((p, q) => nb[q] - nb[p])[0]; bgCol = M[bgc] || M.S || skin; mode = Math.abs(lum(M.g) - lum(bgCol)) < 60 ? 'glowup' : 'keep'; }   // glow eyes: against what is round them (a hood's shade, a white mask)
    else { plan = [[7, 5, 's'], [7, 6, 's']]; mode = 'light'; }
    const pupil = mode === 'slit' ? (lum(M.g) > 110 ? '#14101c' : '#f4f0ff') : mode === 'glowup' ? (lum(bgCol || '#000000') > 120 ? '#14101c' : '#ffffff') : plan[0][2] === 'g' ? M.g : (lum(skin) < 90 ? '#06040a' : dark), white = mode === 'light' ? '#f4efe6' : null;
    // frame -> pose (the order art.bake laid them out)
    const P = art.POSES, poseOf = {}; Object.keys(s.anims).forEach(n => { if (n === 'sleep') return; const src = (cfg.weapon && cfg.armed && P['b' + n.slice(1)] && /^a[1-4]$/.test(n)) ? P['b' + n.slice(1)] : P[n]; if (!src) return; s.anims[n].forEach((f, i) => { if (src[i] && poseOf[f] == null) poseOf[f] = src[i]; }); });
    const g = s.img.getContext('2d'), out = {};
    let im = null; try { im = g.getImageData(0, 0, s.img.width, s.img.height); } catch (e) { return (EYEC[sid] = { img: s.img, f: {} }); }
    const W = s.img.width, d = im.data, near = (x, y, col) => { if (!col) return false; x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= s.img.height) return false; const i = (y * W + x) * 4, q = rgb(col); return d[i + 3] > 0 && Math.abs(d[i] - q[0]) < 8 && Math.abs(d[i + 1] - q[1]) < 8 && Math.abs(d[i + 2] - q[2]) < 8; };
    for (const fk in poseOf) {
      const f = +fk, cx = (f % s.cols) * s.fw, cy = Math.floor(f / s.cols) * s.fh, h = MV.rigHead(cfg, poseOf[f], s.fw, s.fh), ux = Math.round(11 * h.u) / 11, uy = Math.round(10 * h.u) / 10;   // the head image is drawn at round(11 sc) x round(10 sc)
      // the head must really be there: most of its skin cells match the frame (an arm across the face fails this)
      let ok = 0, tot = 0; T.forEach((row, y) => { for (let i = 0; i < row.length; i++) if ('sSeg'.indexOf(row[i]) >= 0 && M[row[i]]) { tot++; if (near(cx + h.x + (i + 0.5) * ux, cy + h.y + (y + 0.5) * uy, M[row[i]])) ok++; } });
      if (!tot || ok / tot < 0.6) continue;
      const list = []; plan.forEach((c, k) => { const exp = c[2] === 'e' ? M.e : c[2] === 'g' ? M.g : M.s; if (!near(cx + h.x + (c[0] + 0.5) * ux, cy + h.y + (c[1] + 0.5) * uy, exp)) return; const top = k === 0 && plan.length > 1 && plan[1][0] === c[0] && plan[1][1] === c[1] + 1; list.push({ x: h.x + Math.floor(c[0] * ux + 0.5), y: h.y + Math.floor(c[1] * uy + 0.5), w: Math.max(1, Math.floor((c[0] + 1) * ux + 0.5) - Math.floor(c[0] * ux + 0.5)), h: Math.max(1, Math.floor((c[1] + 1) * uy + 0.5) - Math.floor(c[1] * uy + 0.5)), col: top && white ? white : pupil, top: top && !!white }); });
      if (list.length) out[f] = list;
    }
    return (EYEC[sid] = { img: s.img, f: out, mode });
  }
  MV.eyeData = eyeData;
  MV.afterActor = function (ctx, sid, sh, f, a, S) {
    if (a.noEyes || a.alpha < 0.25 || a.pose === 'sleep') return; const ed = eyeData(sid); if (!ed) return; const list = ed.f[f]; if (!list) return;
    const k = a.scale || 1; if (ed.mode === 'keep' && k >= 0.999) return;   // the frame already shows them: nothing to add
    const m = ctx.getTransform(), mir = a.face < 0, sx = m.a / k, ox = sh.ox, oy = sh.oy;   // m.a = film scale * actor scale
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a.alpha < 1 ? a.alpha : 1;
    const rects = list.map(e => { const w = Math.max(1, Math.round(e.w * m.a)), hh = Math.max(1, Math.round(e.h * m.d)), x = Math.round(m.e + (mir ? (ox - e.x - e.w) : (e.x - ox)) * m.a), y = Math.round(m.f + (e.y - oy) * m.d); return { x, y, w, h: hh, col: e.col, top: e.top }; });
    // two cells squeezed into one pixel row (small scale): keep the one that reads (the light one on dark skin)
    for (let i = 0; i < rects.length; i++) { const r = rects[i], q = rects[i + 1]; if (q && r.top && q.y <= r.y) { ctx.fillStyle = ed.mode === 'light' ? r.col : q.col; ctx.fillRect(r.x, r.y, r.w, r.h); i++; continue; } ctx.fillStyle = r.col; ctx.fillRect(r.x, r.y, r.w, r.h); }
    ctx.restore(); void sx;
  };

  // ---- Vael as an actor (also defined by old episode files; kept here so new episodes have it)
  if (!MV.vaelActor) MV.vaelActor = (S, x, o) => S.add('vael', Object.assign({ sheet: 'sg_vael', x, face: -1, scale: 1.15, glow: '#b48cff', pose: 'idle', crown: true, crownCol: '#ffffff' }, o || {}));
})();
