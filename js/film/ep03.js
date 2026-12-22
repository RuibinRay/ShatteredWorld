'use strict';
// Shattered Worlds - The Hollow Crown, episode 3: THE SURFACE, as scenes for story mode (chapter 3). The film's own scene
// scripts; the long ones are cut where a fight or a job is played (js/story/ch03-stage.js, boss-tarek.js).
// The words are the film's Chinese; the English is in js/film/ep03-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  const GOLD = '#ffe27a', AMBER = '#ffb040', VIO = '#c08aff', RED = '#ff5a48', BLUE = '#7ab8ff', SAND = '#d8b48a', GREEN = '#9cc8a0';
  const P = (x, y) => ({ x, y, scale: 1, pose: 'idle' });
  const R = (c, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function LN(c, col, x0, y0, x1, y1, t) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); t = t || 1; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; c.fillStyle = col; for (let i = 0; i < 3000; i++) { c.fillRect(x0 - (t >> 1), y0 - (t >> 1), t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  const rgba = (hex, a) => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + Math.max(0, a) + ')';
  const soft = (c, x, y, r, hex, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(0.5, rgba(hex, a * 0.45)); gr.addColorStop(1, rgba(hex, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const rnd = seed => { let n = seed; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; };
  // a slow push-in once the line's own camera move has settled (no shot sits still)
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 520, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({}, o || {}); { const a = typeof who === 'object' ? who : S.who(who); if (a && a.nm && !o.name) o.name = a.nm; } const n = text.length; o.hold = (o.hold || 0) - 8 - Math.round(n * 6); if (o.cps == null) o.cps = 15; if (o.gap == null) o.gap = 4; if (o.push !== 0) push(S, o.k); yield* S.say(who, text, o); };
  const sayG = function* (S, group, who, text, o) { S.frame(group, { frames: (o && o.cf) || 30, zmax: (o && o.zmax) || 2.3 }); yield* say(S, who, text, Object.assign({ shot: false }, o || {})); };
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };
  const rise = function* (S, a, then) { S.pose(a, 'kneelup'); yield 16; S.pose(a, 'rise', 0); yield 10; S.pose(a, 'rise', 1); yield 10; S.pose(a, then || 'idle'); };
  const slide = function* (a, dx, n, dy) { const x0 = a.x, y0 = a.y; for (let i = 1; i <= n; i++) { const k = 1 - (1 - i / n) * (1 - i / n); a.x = x0 + dx * k; if (dy) a.y = y0 + dy * k; yield 1; } };
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.42) fx.flashT = fx.flashMax * 0.42; };
  // a real close-up (waist up): 'close' only frames the whole body at these sprite sizes
  const face = (S, a, dx, z) => { z = z || 4.2; const s = a.scale || 1, low = /^kneel|sit/.test(a.pose) ? 9 : 0; S.camSet(a.x + (dx || 0), a.y - (30 - low) * s, z); };
  // a one-line name card on a first appearance (top left, under the place cards' spot)
  const nameCard = (S, a, sub, frames, col) => { const c = { a: 0 }, nm = typeof a === 'string' ? a : (a.nm || MV.nameOf(a.id)); col = col || (typeof a === 'object' ? MV.colOf(a.id) : '#ffd98a') || '#ffd98a'; S.tween(c, { a: 1 }, 16, 'lin');
    const f = cx => { cx.globalAlpha = Math.max(0, Math.min(1, c.a)); cx.fillStyle = 'rgba(8,6,16,0.6)'; cx.fillRect(84, 136, 560, sub ? 118 : 80); cx.fillStyle = col; cx.fillRect(96, 148, 8, sub ? 94 : 56);
      MV.txt(cx, nm, 124, 178, 50, '#ffffff', { align: 'left', ls: 6 }); if (sub) MV.txt(cx, sub, 126, 226, 28, col, { align: 'left', weight: '500', ls: 4 }); cx.globalAlpha = 1; };
    S.caps.push(f); S.fork(function* () { yield frames || 150; S.tween(c, { a: 0 }, 20, 'lin'); yield 22; const i = S.caps.indexOf(f); if (i >= 0) S.caps.splice(i, 1); }); };
  // a remembered face: the hero's portrait on a warm, faded card on the left of the frame (st.a 0..1)
  const memPanel = (S, id) => { const im = MV.img('/assets/source/hero_' + id + '.png'), st = { a: 0, t: 0 };
    const f = c => { st.t++; if (st.a <= 0 || !im.complete || !im.naturalWidth) return; c.save(); c.globalAlpha = st.a; const x = 150, y = 120 - st.t * 0.05, w = 560, h = 646;
      c.fillStyle = '#140c06'; c.fillRect(x - 16, 104, w + 32, h + 32); c.fillStyle = '#b89868'; c.fillRect(x - 8, 112, w + 16, h + 16); c.fillStyle = '#2a1a10'; c.fillRect(x, 120, w, h);
      c.beginPath(); c.rect(x, 120, w, h); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(im, 0, 0, im.naturalWidth, im.naturalWidth * h / w, x, y, w, h); c.imageSmoothingEnabled = false;
      c.globalCompositeOperation = 'color'; c.globalAlpha = st.a * 0.45; c.fillStyle = '#c89a60'; c.fillRect(x, 120, w, h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = st.a;
      const vg = c.createRadialGradient(x + w / 2, 120 + h / 2, h * 0.3, x + w / 2, 120 + h / 2, h * 0.75); vg.addColorStop(0, 'rgba(20,10,4,0)'); vg.addColorStop(1, 'rgba(20,10,4,0.7)'); c.fillStyle = vg; c.fillRect(x, 120, w, h); c.restore(); };
    S.overs.push(f); return st; };
  // a waist-up close-up tight enough to hold one face (the neighbours 30-40 px away fall outside)
  const xc = (S, a, dx, z) => face(S, a, dx, z || 5.8);
  const scene = (id, fn) => MV.scene(id, function* (S) { const f0 = S.flash; S.flash = function (col, frames) { f0.call(this, col, frames); this.flashA = Math.min(this.flashA, 0.34); }; S.impact = function () { }; S.fork(function* () { for (; ;) { capFx(); yield 1; } }); yield* fn(S); });
  const wolfDraw = (c, x, y, s, dir, o) => { if (SW.fennWolf && SW.fennWolf.wolf) SW.fennWolf.wolf(c, x, y, s, dir, o); };
  const extra = (S, id, sheet, nm, o) => { const a = S.add(id, Object.assign({ sheet }, o)); a.nm = nm; return a; };
  const clone = (S, id, x, o) => extra(S, id, 'rook', MV.nameOf('rook'), Object.assign({ x, face: 1, alpha: 0.62 }, o || {}));
  const SPOT = 'marlo';
  const surfaceSet = () => MV.paintSet({ id: 'surface_paint', layers: [{ src: '/assets/source/surface.png' }], ground: 222 });
  const surfaceDusk = () => MV.paintSet({ id: 'surface_dusk', layers: [{ src: '/assets/source/surface.png' }], ground: 222, dim: 0.5, dimCol: '#1c0e34' });
  MV.img('/assets/source/surface.png');

  // ---- small things in a hand
  const hold = (S, a, st, kind) => S.addDraw((c, cx, cy, t) => {
    if (!st.on || a.hidden) return; const f = a.face, x = Math.round(a.x + f * (st.dx == null ? 8 : st.dx) - cx), y = Math.round(a.y - (st.dy == null ? 11 : st.dy) - cy);
    if (kind === 'grass') { LN(c, '#5a7a5a', x, y, x + f * 7, y - 3, 1); R(c, '#c8e0c0', x + f * 7, y - 4, 1, 1); }
    else if (kind === 'paper') { R(c, '#3a3428', x - 3, y - 6, 7, 6); R(c, '#e8e0c8', x - 2, y - 5, 5, 4); R(c, '#8a7a5a', x - 2, y - 4, 4, 1); LN(c, '#c8a060', x + f * 4, y - 8, x + f * 6, y - 3, 1); }
    else if (kind === 'cup') { R(c, '#141418', x - 3, y - 6, 6, 6); R(c, '#9aa4ae', x - 2, y - 5, 4, 4); R(c, '#e0f4ff', x - 2, y - 5, 1, 4); if ((t >> 4) % 2) R(c, '#bff2ff', x + 1, y - 3, 1, 1); }
    else if (kind === 'glass') { LN(c, '#1a1410', x - f * 2, y, x + f * 9, y - 2, 3); LN(c, '#c8a04a', x - f * 2, y, x + f * 9, y - 2, 1); R(c, '#bfe8ff', x + f * 9, y - 3, 1, 2); }
    else if (kind === 'lamp') { R(c, '#0a0810', x - 5, y - 10, 11, 12); R(c, '#6a5a44', x - 4, y - 9, 9, 10); R(c, st.lit ? '#fff0a0' : '#2a2018', x - 2, y - 7, 5, 6); R(c, '#9a8a6a', x - 5, y - 12, 11, 2); if (st.lit) { c.globalCompositeOperation = 'lighter'; soft(c, x, y - 4, 22, '#ffcf6a', 0.75); c.globalCompositeOperation = 'source-over'; } }
    else if (kind === 'cards') { R(c, '#141018', x - 3, y - 5, 7, 5); R(c, '#f0ead8', x - 2, y - 4, 5, 3); R(c, '#b02a2a', x - 1, y - 4, 1, 1); }
    else if (kind === 'arrowhead') { R(c, '#141018', x - 3, y - 3, 7, 3); R(c, '#9aa4ae', x - 2, y - 2, 5, 1); R(c, '#e0e8f0', x + f * 2, y - 2, 1, 1); }
  }, st.z == null ? 0.5 : st.z);

  // ---- a cask on its side or standing, with the Sky's black ring burned into it
  const caskAt = (c, x, y, side, s) => {
    s = s || 1;
    if (side) { const w = 16 * s, h = 11 * s; R(c, '#141018', x - w / 2 - 1, y - h - 1, w + 2, h + 2); R(c, '#8a5a30', x - w / 2, y - h, w, h); R(c, '#a8743e', x - w / 2, y - h, w, 2); R(c, '#5a3a20', x - w / 2, y - 3, w, 2); R(c, '#3a3a44', x - w / 2 + 3, y - h, 1, h); R(c, '#3a3a44', x + w / 2 - 4, y - h, 1, h); R(c, '#0a0a0e', x - 2, y - h + 3, 4, 4); R(c, '#8a5a30', x - 1, y - h + 4, 2, 2); return; }
    const w = 10, h = 13; x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < h; i++) { const e = (i === 0 || i === h - 1) ? 2 : (i === 1 || i === h - 2) ? 1 : 0, ww = w - e * 2, xx = x - w / 2 + e; R(c, '#140c08', xx - 1, y - h + i, ww + 2, 1); R(c, '#7a4c28', xx, y - h + i, ww, 1); R(c, '#a8703c', xx + 1, y - h + i, 2, 1); R(c, '#4e2e18', xx + ww - 2, y - h + i, 2, 1); }
    R(c, '#140c08', x - w / 2 - 1, y - h - 1, w + 2, 1); R(c, '#2a2a34', x - w / 2, y - h + 3, w, 1); R(c, '#2a2a34', x - w / 2, y - 4, w, 1); R(c, '#8a8a96', x - w / 2 + 1, y - h + 3, 2, 1);
    R(c, '#0a0a0e', x - 2, y - h + 5, 4, 1); R(c, '#0a0a0e', x - 2, y - h + 8, 4, 1); R(c, '#0a0a0e', x - 2, y - h + 6, 1, 2); R(c, '#0a0a0e', x + 1, y - h + 6, 1, 2);
  };
  // the caravan: low wide wagons loaded with casks, long-horned oxen in sacking blinkers (o.wag: [{ x, n, gone: Set }])
  function caravan(S, g, wags, z) {
    S.addDraw((c, cx, cy, t) => {
      for (const w of wags) {
        const x = Math.round(w.x - cx), y = Math.round(g - cy), L = w.w || 66;
        // the ox, in front (to the left), head down into the wind
        if (w.ox !== false) { const ox = x - L / 2 - 22, bob = (t >> 5) % 2, D = '#140c08', B = '#5e3a22', Bh = '#7e5232', Bs = '#3e2414';
          // body with a hump at the shoulders, belly, thin legs and dark hooves, a tail
          R(c, D, ox - 13, y - 22, 26, 13); R(c, D, ox - 12, y - 25, 9, 4); R(c, B, ox - 12, y - 21, 24, 11); R(c, B, ox - 11, y - 24, 7, 4); R(c, Bh, ox - 11, y - 24, 7, 1); R(c, Bh, ox - 12, y - 21, 24, 1); R(c, Bs, ox - 10, y - 12, 20, 2);
          for (const lx of [-10, -6, 6, 10]) { R(c, D, ox + lx - 1, y - 11, 4, 11); R(c, Bs, ox + lx, y - 11, 2, 9); R(c, '#1a1210', ox + lx, y - 2, 2, 2); }
          LN(c, D, ox + 12, y - 20, ox + 15, y - 10, 1); R(c, '#2a1a10', ox + 14, y - 11, 2, 2);
          // the head, low into the wind, sacking tied over the eyes, the long horns sweeping out
          R(c, D, ox - 22, y - 21 + bob, 11, 9); R(c, B, ox - 21, y - 20 + bob, 9, 7); R(c, '#9a7050', ox - 22, y - 16 + bob, 3, 3); R(c, '#c8b07a', ox - 20, y - 20 + bob, 7, 3); R(c, '#a08a5a', ox - 20, y - 18 + bob, 7, 1);
          LN(c, '#e8dcc0', ox - 18, y - 21 + bob, ox - 28, y - 23 + bob, 1); LN(c, '#e8dcc0', ox - 28, y - 23 + bob, ox - 30, y - 27 + bob, 1); LN(c, '#c8bca0', ox - 14, y - 21 + bob, ox - 10, y - 26 + bob, 1);
          LN(c, '#3a2a1a', ox + 13, y - 17, x - L / 2, y - 15, 1); }
        // the bed and wheels
        R(c, '#140c08', x - L / 2 - 1, y - 18, L + 2, 8); R(c, '#7a5232', x - L / 2, y - 17, L, 6); R(c, '#a07040', x - L / 2, y - 17, L, 1);
        for (const wx of [x - L / 2 + 10, x + L / 2 - 10]) { R(c, '#0e0a08', wx - 6, y - 12, 13, 12); R(c, '#4a3020', wx - 5, y - 11, 11, 10); R(c, '#2a1a10', wx - 1, y - 7, 3, 3); LN(c, '#6a4a2a', wx - 5, y - 6, wx + 5, y - 6, 1); LN(c, '#6a4a2a', wx, y - 11, wx, y - 1, 1); }
        // two rows of casks, the black ring on each
        const n = w.n || 5; for (let i = 0; i < n; i++) { if (w.gone && w.gone.has(i)) continue; caskAt(c, x - L / 2 + 7 + i * ((L - 14) / Math.max(1, n - 1)), y - 17, false); }
        for (let i = 0; i < n - 1; i++) { if (w.gone && w.gone.has(10 + i)) continue; caskAt(c, x - L / 2 + 13 + i * ((L - 14) / Math.max(1, n - 1)), y - 30, false); }
        R(c, '#140c08', x - L / 2 - 1, y - 23, L + 2, 7); R(c, '#6a4428', x - L / 2, y - 22, L, 5); R(c, '#8a5a34', x - L / 2, y - 22, L, 1); for (let k = 6; k < L; k += 12) R(c, '#3a2414', x - L / 2 + k, y - 22, 1, 5);
        LN(c, '#c8b07a', x - L / 2 + 2, y - 27, x + L / 2 - 2, y - 27, 1);
      }
    }, z == null ? -0.8 : z);
  }
  // a chain from a hand: st { on, a (holder), x, y (the weight), lit 0..1, wheel (radius: whirling round the holder), an }
  function chain(S, st) {
    S.addDraw((c, cx, cy, t) => {
      if (!st.on || !st.a || st.a.hidden) return; const a = st.a, hx = a.x + a.face * 8 - cx, hy = a.y - 22 - cy;
      let ex, ey; if (st.wheel) { st.an = (st.an || 0) + 0.32; ex = a.x - cx + Math.cos(st.an) * st.wheel; ey = a.y - 26 - cy + Math.sin(st.an) * st.wheel * 0.42; } else { ex = st.x - cx; ey = st.y - cy; }
      const d = Math.hypot(ex - hx, ey - hy), n = Math.max(2, Math.round(d / 3)), sag = st.wheel ? 0 : Math.min(10, d * 0.06) * (st.taut ? 0.1 : 1);
      for (let i = 0; i <= n; i++) { const u = i / n, x = hx + (ex - hx) * u, y = hy + (ey - hy) * u + Math.sin(u * Math.PI) * sag; const lit = st.lit > 0 && (u < st.lit || st.lit >= 1);
        R(c, lit ? ((i + (t >> 1)) % 3 ? '#fff6c8' : AMBER) : (i % 2 ? '#5a5a66' : '#8a8a96'), x, y, 2, i % 2 ? 1 : 2); }
      if (st.lit > 0) { c.globalCompositeOperation = 'lighter'; const m = Math.min(1, st.lit); soft(c, (hx + ex) / 2, (hy + ey) / 2, d * 0.6 + 10, '#ffb040', 0.25 * m); c.globalCompositeOperation = 'source-over'; }
      R(c, '#1a1008', ex - 3, ey - 3, 6, 6); R(c, st.lit >= 1 ? '#ffe27a' : '#c8902a', ex - 2, ey - 2, 4, 4); R(c, '#ffe0a0', ex - 2, ey - 2, 1, 1);
      if (st.wheel) { for (let k = 1; k < 6; k++) { const an = st.an - k * 0.22; R(c, rgba('#c8c8d0', 0.5 - k * 0.08), a.x - cx + Math.cos(an) * st.wheel, a.y - 26 - cy + Math.sin(an) * st.wheel * 0.42, 2, 1); } }
    }, st.z == null ? 0.6 : st.z);
    return st;
  }
  // a bright projectile: st { on, x, y, d, col, kind: 'dart' | 'arrow' }
  function shot(S, st) {
    S.addDraw((c, cx, cy) => { if (!st.on) return; const x = Math.round(st.x - cx), y = Math.round(st.y - cy);
      if (st.kind === 'arrow') { LN(c, '#d8d0b8', x, y, x - st.d * 16, y, 1); R(c, '#9aa4ae', x - (st.d > 0 ? 0 : 3), y - 1, 4, 2); R(c, '#ffd23a', x - st.d * 16 - 2, y - 2, 4, 2); R(c, '#ffd23a', x - st.d * 16 - 2, y + 1, 4, 1); for (let k = 1; k < 8; k++) R(c, rgba('#ffffff', 0.4 - k * 0.05), x - st.d * (16 + k * 4), y, 3, 1); return; }
      c.globalCompositeOperation = 'lighter'; soft(c, x, y, 9, st.col || AMBER, 0.85); c.globalCompositeOperation = 'source-over'; R(c, '#fff6c8', x - 1, y - 1, 3, 3); for (let k = 1; k < 6; k++) R(c, st.col || GOLD, x - st.d * k * 2, y, 1, 1);
    }, 1.2);
    return st;
  }
  // wind: dust streaks blowing across the frame, low and fast
  const wind = (S, st) => S.addDraw((c, cx, cy, t) => { if (!(st.a > 0)) return; const r = rnd(7); for (let i = 0; i < 70; i++) { const sp = 2 + r() * 4, y = r() * 270, len = 4 + r() * 10, x = ((r() * 600 - t * sp * st.dir) % 600 + 600) % 600 - 60; R(c, rgba(i % 3 ? '#e8d0a8' : '#fff0d8', st.a * (0.25 + r() * 0.35)), x, y, len, 1); } }, 5);
  // tufts of silver-green grass, combed one way by the wind (shining and darkening as it bends)
  const grass = (S, g, x0, x1, o) => { o = o || {}; const r = rnd(o.seed || 11), tufts = []; for (let x = x0; x < x1; x += 2 + Math.floor(r() * 4)) { const e = Math.min(x - x0, x1 - x) / 12; tufts.push([x, Math.round((3 + r() * (o.h || 12)) * Math.min(1, 0.35 + e)), r() * 6]); }
    S.addDraw((c, cx, cy, t) => { for (const [x, h, ph] of tufts) { const bend = 2 + Math.sin(t * 0.06 + x * 0.05) * 2, X = Math.round(x - cx), Y = Math.round(g - cy), shine = Math.sin(t * 0.06 + x * 0.05 + ph * 0.1) > 0.4;
      LN(c, '#4a5a3a', X, Y, X + bend, Y - h, 1); LN(c, shine ? '#e4ecc8' : '#9aae84', X + 1, Y - 1, X + bend + 1, Y - h + 2, 1); } }, o.z == null ? 0.7 : o.z); };

  // ================================================================== the boiler lift
  // the shaft is drawn whole over a painted set: rock walls sliding down, the cage, the lamp, the coughing pipe, the wheel
  function shaft(S, st) {
    const g = S.set.ground, CX0 = 146, CX1 = 334;
    S.fork(function* () { for (; ;) { st.off += st.v; st.swing *= 0.985; yield 1; } });
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#07060a', 0, 0, 480, 270);
      // far wall of the shaft: riveted plates sliding down past the cage
      R(c, '#14121a', X(96), Y(-40), 288, 380); const off = st.off % 48;
      for (let k = -2; k < 9; k++) { const y = Y(k * 48 + off - 40); R(c, '#0c0a10', X(96), y, 288, 2); R(c, '#221e28', X(96), y + 2, 288, 1);
        for (let j = 0; j < 24; j++) { const miss = ((k * 7 + j * 3 + Math.floor((st.off) / 48)) % 11) === 0; R(c, miss ? '#05040a' : '#5a5260', X(100 + j * 12), y + 5, 1, 1); } }
      // the rock either side
      for (const [a, b] of [[0, 96], [384, 480]]) { R(c, '#1a1410', X(a), Y(-40), b - a, 380); for (let k = -1; k < 12; k++) { const y = Y(k * 30 + (st.off * 1.0) % 30 - 40); R(c, '#2a2018', X(a), y, b - a, 1); R(c, '#100c0a', X(a + ((k * 37) % 50)), y + 8, 18, 3); } R(c, '#3a2e24', X(a === 0 ? 94 : 384), Y(-40), 2, 380); }
      // the steam pipe up the side: flanges slide by, a joint coughs
      R(c, '#0c0a0e', X(352), Y(-40), 10, 380); R(c, '#4a3a36', X(353), Y(-40), 8, 380); R(c, '#6a5650', X(353), Y(-40), 2, 380);
      for (let k = -1; k < 8; k++) { const y = Y(k * 44 + (st.off % 44) - 40); R(c, '#0c0a0e', X(350), y, 14, 5); R(c, '#7a6058', X(351), y + 1, 12, 2); }
      if (st.light > 0) { c.globalCompositeOperation = 'lighter'; const gr = c.createLinearGradient(0, Y(-40), 0, Y(g)); gr.addColorStop(0, rgba('#fff4d8', 0.7 * st.light)); gr.addColorStop(1, rgba('#fff4d8', 0)); c.fillStyle = gr; c.fillRect(X(110), Y(-40), 260, g + 40); c.globalCompositeOperation = 'source-over'; }
      // the cage: the back bars and cables
      LN(c, '#2a2a30', X(CX0 + 20), Y(-40), X(CX0 + 20), Y(g - 96), 1); LN(c, '#2a2a30', X(CX1 - 20), Y(-40), X(CX1 - 20), Y(g - 96), 1);
      for (let x = CX0; x <= CX1; x += 12) R(c, '#26242c', X(x), Y(g - 96), 2, 96);
      R(c, '#0a0a0e', X(CX0 - 2), Y(g - 98), CX1 - CX0 + 6, 5); R(c, '#5a5662', X(CX0 - 1), Y(g - 97), CX1 - CX0 + 4, 2);
      R(c, '#0a0a0e', X(CX0 - 2), Y(g - 50), CX1 - CX0 + 6, 3); R(c, '#3a3842', X(CX0 - 1), Y(g - 49), CX1 - CX0 + 4, 1);
    }, -50);
    // the floor of the cage, its rim, the dark below it
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy); R(c, '#07060a', 0, Y(g + 6), 480, 200); R(c, '#0a0a0e', X(CX0 - 4), Y(g), CX1 - CX0 + 10, 8); R(c, '#4a4652', X(CX0 - 3), Y(g), CX1 - CX0 + 8, 2); R(c, '#2a2830', X(CX0 - 3), Y(g + 2), CX1 - CX0 + 8, 4); for (let x = CX0; x < CX1; x += 16) R(c, '#6a6670', X(x), Y(g + 3), 1, 1); }, -1);
    // in front: the corner posts, the wheel on its stub, the lamp swinging on its hook
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      for (const x of [CX0 - 2, CX1 + 2]) { R(c, '#0a0a0e', X(x - 2), Y(g - 98), 5, 98); R(c, '#4a4652', X(x - 1), Y(g - 98), 2, 98); }
      const wx = X(CX1 - 12), wy = Y(g - 40); R(c, '#0a0a0e', wx - 1, wy, 4, 40); R(c, '#3a3842', wx, wy, 2, 40);
      for (let k = 0; k < 4; k++) { const an = st.wheel + k * Math.PI / 4; LN(c, '#8a4a2a', wx + 1 - Math.cos(an) * 7, wy - Math.sin(an) * 7, wx + 1 + Math.cos(an) * 7, wy + Math.sin(an) * 7, 1); }
      for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; R(c, '#c86a3a', wx + 1 + Math.cos(an) * 7, wy + Math.sin(an) * 7, 1, 1); }
      // the lamp
      const an = Math.sin(t * 0.035) * 0.12 + st.swing * Math.sin(t * 0.21), lx = (CX0 + CX1) / 2 + Math.sin(an) * 30, ly = g - 98 + Math.cos(an) * 30;
      LN(c, '#2a2a30', X((CX0 + CX1) / 2), Y(g - 98), X(lx), Y(ly), 1); R(c, '#1a1410', X(lx) - 3, Y(ly), 7, 8); R(c, '#ffd27a', X(lx) - 2, Y(ly) + 1, 5, 5);
      c.globalCompositeOperation = 'lighter'; soft(c, X(lx), Y(ly) + 4, 80, '#ffcf8a', 0.32); soft(c, X(lx), Y(g) - 10, 120, '#ffb070', 0.08); c.globalCompositeOperation = 'source-over';
      // a cough of steam from the pipe stub by the wheel
      if (st.cough > 0) { for (let i = 0; i < 10; i++) { const k = (i / 10 + (t % 30) / 30) % 1; R(c, rgba('#e8e4ea', 0.6 * st.cough * (1 - k)), X(CX1 - 10) + k * 22 + Math.sin(i) * 3, Y(g - 46) - k * 14, 3 + k * 6, 2); } }
      // falling rivets
      for (const r of st.rivets) { if (r.y > g + 300) continue; r.y += r.v; r.v += 0.25; R(c, '#c8c0b0', X(r.x), Y(r.y), 1, 2); }
    }, 1.6);
    return st;
  }
  scene('e3_a_lift', function* (S) {
    S.open(MV.P('space'), { fade: 30 }); S.music('dread'); const g = S.set.ground, F = { y: g, flat: true };
    const st = shaft(S, { off: 0, v: 0.5, swing: 0, light: 0, wheel: 0, cough: 0, rivets: [] });
    const fenn = S.add('fenn', Object.assign({ x: 164, face: 1, pose: 'sit', z: 0.4 }, F)), rook = S.add('rook', Object.assign({ x: 198, face: 1 }, F));
    const kael = S.add('kael', Object.assign({ x: 240, face: 1 }, F)), fumi = S.add('fumi', Object.assign({ x: 300, face: 1 }, F));
    const r1 = clone(S, 'rk1', 176, { y: g - 2, flat: true, z: -0.6, scale: 0.92, face: 1 }), r2 = clone(S, 'rk2', 318, { y: g - 2, flat: true, z: -0.6, scale: 0.92, face: -1 }), r3 = clone(S, 'rk3', 222, { y: g - 2, flat: true, z: -0.7, scale: 0.9, face: 1 });
    const ping = (x) => { st.rivets.push({ x, y: g, v: 0.5 }); S.sfx('blip', 1800); };
    S.camSet(240, g - 120, 1.6); S.camTo(240, g - 52, 1.9, 160, 'io'); S.place('锅炉升降笼', '从深线往上', 140); yield 60;
    face(S, r2, 0, 3.8);
    yield* say(S, r2, '八十二。', { shot: false, cps: 10, hold: -10, push: 0 });
    face(S, kael, 4, 4.6); S.pose(kael, 'lookup');
    yield* say(S, kael, '你们数什么呢？', { shot: false, to: rook, pose: 'talk' });
    face(S, rook, 4, 3.6); S.pose(rook, 'point');
    yield* say(S, rook, '铆钉。掉下去的那些。数到八十二了。', { shot: false, pose: 'point' });
    // down past the rim of the cage floor: one more goes, a long way
    S.camSet(250, g + 6, 2.8); S.camTo(250, g + 40, 2.8, 50, 'in'); ping(252); yield 44;
    face(S, kael, 0, 3.6);
    yield* say(S, kael, '别数了。', { shot: false, pose: 'reach' });
    // the answer comes from two of him, one face then another
    xc(S, r3, 0, 5.0); S.pose(r3, 'talk2');
    yield* say(S, r3, '不行。不数就得叫。', { shot: false, push: 0 });
    S.pose(r3, 'idle'); xc(S, r1, 0, 5.0); S.pose(r1, 'talk2'); S.camTo(S.cam.x, S.cam.y, 5.3, 160, 'lin');
    yield* say(S, r1, '在井里叫，特别响。我们试过。', { shot: false, push: 0 });
    [rook, r1, r3].forEach(a => S.pose(a, 'idle'));
    // the cage shudders and slows; the lamp swings; a rivet goes down a long way
    S.tween(st, { v: 0.05 }, 40, 'out'); st.swing = 0.25; S.shake(2, 24); S.sfx('heavy'); [kael, rook, r1, r2, r3].forEach(a => S.pose(a, 'stagger')); yield 26; [kael, rook, r1, r2, r3].forEach(a => S.pose(a, 'idle'));
    ping(230); S.camSet(232, g - 40, 2.4); S.camTo(232, g + 20, 2.4, 60, 'in'); yield 40; S.sfx('blip', 1500); yield 24;
    face(S, r3, 0, 3.8); yield 6;
    yield* say(S, r3, '……八十三。', { shot: false, cps: 8, push: 0 });
    // a quarter-turn of the wheel: the pipe coughs, the cage remembers what it is for
    S.shot(fumi, 'mid', 0, -10); yield 6; S.pose(fumi, 'reach'); S.tween(st, { wheel: st.wheel + Math.PI / 2 }, 16, 'io'); yield 8; st.cough = 1; S.sfx('dash'); S.tween(st, { cough: 0 }, 50, 'lin'); S.tween(st, { v: 0.5 }, 40, 'in'); yield 24; S.pose(fumi, 'idle');
    // the woman in the fire: he crosses the cage to the old man at the wheel
    S.frame([kael, fumi], { frames: 30, zmax: 2.8 }); S.music('lore'); S.go(kael, 258, 0.6, 'walk', 'idle'); yield* arrive(kael); kael.face = 1;
    yield* say(S, kael, '那个女人。底下。火里那个。', { shot: false, to: fumi, pose: 'think' });
    face(S, kael, 6, 3.4);
    yield* say(S, kael, '你下去找她。费拉说，你那把钥匙，是唯一一把不归哈尔西恩的。', { shot: false, pose: 'talk2' });
    face(S, fumi, 0);
    yield* say(S, fumi, '我给她送水。', { shot: false, cps: 10, push: 0 });
    face(S, kael, 0, 4.6); S.emote(kael, '?', 40);
    yield* say(S, kael, '多久一次？', { shot: false, push: 0 });
    face(S, fumi, 0);
    yield* say(S, fumi, '隔一天。', { shot: false, cps: 10 });
    face(S, kael, 0); S.pose(kael, 'offer');
    yield* say(S, kael, '送两杯。', { shot: false, cps: 10, hold: 10, pose: 'offer' });
    // he turns his head; the mask has no mouth; heard, or weighed
    fumi.face = -1; face(S, fumi, 0, 4.8); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 150, 'lin'); yield 70;
    yield* say(S, fumi, '他们数杯子。', { shot: false, cps: 9, push: 0 });
    face(S, kael, 0, 4.4);
    yield* say(S, kael, '那就数错。', { shot: false, cps: 10, hold: 10, pose: 'talk' });
    // the Rooks stopped counting to hear what happens next: nothing. Then the wheel, harder than it needs
    S.cut([r1, rook, kael, fumi], { zmax: 2.2 }); fumi.face = 1; [rook, r1, r3].forEach(a => { a.face = 1; S.emote(a, '...', 40); }); yield 34;
    S.pose(fumi, 'a1', 1); S.tween(st, { wheel: st.wheel + Math.PI }, 10, 'out'); st.cough = 1; S.sfx('dash'); S.tween(st, { cough: 0 }, 40, 'lin'); st.v = 2.2; S.tween(st, { v: 0.7 }, 60, 'out'); st.swing = 0.5; S.shake(5, 20); S.sfx('heavy');
    [kael, rook, r1, r2, r3].forEach(a => { S.pose(a, 'hurt'); a.y = g - 4; S.tween(a, { y: g }, 10, 'in'); }); S.emote(rook, '!', 40); yield 24; [kael, rook, r1, r2, r3].forEach(a => S.pose(a, 'idle')); S.pose(fumi, 'idle');
    // the lift's own dial, a brass needle climbing from the Deepline mark toward the Surface
    { const dl = { a: 0, v: 0.12 }; S.tween(dl, { a: 1 }, 10, 'lin'); S.tween(dl, { v: 0.86 }, 110, 'io');
      const f = c => { const OW = 1920, OH = 1080, cx = 960, cy = 560, r = 300; c.save(); c.globalAlpha = dl.a; c.fillStyle = '#0b0908'; c.fillRect(0, 0, OW, OH);
        c.fillStyle = '#3a2a18'; c.beginPath(); c.arc(cx, cy, r + 40, 0, Math.PI * 2); c.fill(); c.fillStyle = '#b8863a'; c.beginPath(); c.arc(cx, cy, r + 24, 0, Math.PI * 2); c.fill(); c.fillStyle = '#e8dcbc'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
        for (let i = 0; i <= 20; i++) { const an = Math.PI * (0.8 + 1.4 * i / 20); c.strokeStyle = '#3a2a18'; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(cx + Math.cos(an) * (r - (i % 5 ? 30 : 56)), cy + Math.sin(an) * (r - (i % 5 ? 30 : 56))); c.lineTo(cx + Math.cos(an) * (r - 8), cy + Math.sin(an) * (r - 8)); c.stroke(); }
        MV.txt(c, '深线', cx - 190, cy + 150, 44, '#5a3a20', { stroke: 0 }); MV.txt(c, '地表', cx + 190, cy + 150, 44, '#8a2a1a', { stroke: 0 }); MV.txt(c, '锅炉升降笼', cx, cy + 120, 30, '#6a5030', { stroke: 0, ls: 6 });
        const an = Math.PI * (0.8 + 1.4 * dl.v) + Math.sin(S.t * 0.9) * 0.01; c.strokeStyle = '#1a0e08'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * (r - 50), cy + Math.sin(an) * (r - 50)); c.stroke(); c.strokeStyle = '#c83a1a'; c.lineWidth = 6; c.stroke();
        c.fillStyle = '#1a0e08'; c.beginPath(); c.arc(cx, cy, 26, 0, Math.PI * 2); c.fill(); c.fillStyle = '#d8a040'; c.beginPath(); c.arc(cx, cy, 12, 0, Math.PI * 2); c.fill(); c.restore(); };
      S.tops.push(f); S.sfx('blip', 900); yield 120; S.tween(dl, { a: 0 }, 10, 'lin'); yield 10; S.tops.splice(S.tops.indexOf(f), 1); }
    // Ferra, that morning: go up for a while
    // Kael alone in the frame, remembering; her face comes up beside him on a faded card (she is not in the cage)
    S.music('home'); kael.face = -1; face(S, kael, -28, 5.0); S.camTo(S.cam.x, S.cam.y, 5.3, 520, 'lin'); S.tint('#3a2410', 0.22, 30);
    const mem = memPanel(S, 'ferra'); S.tween(mem, { a: 1 }, 24, 'lin'); yield 20;
    yield* say(S, 'ferra', '上去待一阵。让夜巡队去搜空铺盖。回来的时候，手指一根别少。', { name: MV.nameOf('ferra') + ' · 那天早上', shot: false, push: 0 });
    S.pose(kael, 'think');
    yield* say(S, kael, '……要是多了呢？', { shot: false, push: 0 });
    yield* say(S, 'ferra', '多的是废铁。废铁归我。', { name: MV.nameOf('ferra') + ' · 那天早上', shot: false, push: 0 });
    S.tween(mem, { a: 0 }, 20, 'lin'); S.tint('#3a2410', 0, 20); S.pose(kael, 'idle'); kael.face = 1; yield 10;
    // a stop, a bump, a lid lifted off a pot: light comes down the shaft
    S.tween(st, { v: 0 }, 20, 'out'); S.shake(4, 16); S.sfx('land'); yield 24; S.sfx('gate'); S.tween(st, { light: 1 }, 50, 'lin');
    S.camTo(240, g - 70, 1.7, 60, 'io'); [kael, rook, r1, r2, r3].forEach(a => S.pose(a, 'lookup')); yield 70;
    S.shot(fumi, 'mid', 20, -8); fumi.face = -1; yield 20;
    yield* say(S, fumi, '出去。', { shot: false, cps: 8, push: 0 });
    yield* S.close(20, '#fff4d8');
  });

  // ================================================================== up into the wind: grass from home
  scene('e3_b_wind', function* (S) {
    S.open(surfaceSet(), { fade: 20, col: '#fff4d8' }); S.music('arrival'); const g = S.set.ground, F = { y: g, flat: true };
    const HX = 150, w = { a: 0.7, dir: -1 }; wind(S, w); S.fog('#e8c89a', 0.16);
    grass(S, g, 236, 300, { seed: 3, h: 13 }); grass(S, g, 318, 372, { seed: 5, h: 15 }); grass(S, g, 404, 446, { seed: 9, h: 11 });
    grass(S, g + 1, 250, 290, { seed: 13, h: 8, z: -0.3 });
    // the hatch in the sand, ringed with rust; its lid open
    const lid = { a: 1 }; S.addDraw((c, cx, cy) => { const x = Math.round(HX - cx), y = Math.round(g - cy); R(c, '#2a1a10', x - 16, y - 2, 32, 5); R(c, '#05040a', x - 13, y - 1, 26, 3); R(c, '#8a4a2a', x - 16, y - 2, 32, 1); R(c, '#b0683a', x - 12, y - 2, 6, 1);
      if (lid.a > 0.5) { R(c, '#1a1010', x + 13, y - 22, 5, 21); R(c, '#7a4428', x + 14, y - 21, 3, 19); R(c, '#a8603a', x + 14, y - 21, 1, 19); } else { R(c, '#1a1010', x - 16, y - 4, 32, 3); R(c, '#7a4428', x - 15, y - 4, 30, 2); } }, -0.2);
    S.props([['rock', 40, { w: 26, h: 12, z: -1, moss: true }], ['rubble', 196, { w: 20, z: -0.5 }], ['rock', 470, { w: 30, h: 14, z: -1, v: 4 }], ['rock', 64, { w: 14, h: 7, z: -1.2, v: 2 }]]);
    const kael = S.add('kael', Object.assign({ x: HX, face: 1, alpha: 0 }, F)), rook = S.add('rook', Object.assign({ x: HX, face: 1, alpha: 0 }, F)), fenn = S.add('fenn', Object.assign({ x: HX, face: 1, alpha: 0 }, F));
    const r1 = clone(S, 'rk1', HX, Object.assign({ alpha: 0 }, F)), gr = { on: 0 }; hold(S, kael, gr, 'grass');
    S.camSet(HX + 10, g - 40, 2.6); S.sfx('gate'); fx.dust(HX, g, 4, 1); yield 30;
    // he comes up out of the ground into the wind
    kael.alpha = 1; S.jumpTo(kael, HX + 26, g, 20, 22); yield 24; S.pose(kael, 'shout'); S.sfx('awaken'); S.camTo(HX + 30, g - 34, 2.4, 60, 'io'); yield 60;
    rook.alpha = 1; S.jumpTo(rook, HX - 20, g, 16, 20); yield 22; r1.alpha = 0.62; S.jumpTo(r1, HX - 44, g, 16, 20); yield 22; rook.face = 1; r1.face = 1;
    S.frame([r1, rook, kael], { frames: 20, zmax: 2.6 });
    yield* say(S, rook, '他哭了。', { shot: false, to: kael });
    S.pose(kael, 'angry'); kael.face = -1;
    yield* say(S, kael, '是沙子进眼睛了！', { shot: false, pose: 'angry', cps: 16 });
    yield* say(S, r1, '哭了，还进了沙子。两样都行。', { shot: false });
    fenn.alpha = 1; S.jumpTo(fenn, HX + 4, g, 16, 20); yield 22; fenn.face = 1; S.pose(kael, 'idle');
    // sky: a real one, with no ceiling in it
    kael.face = 1; S.pose(kael, 'lookup'); S.camSet(260, 150, 1.0); S.camTo(240, 135, 1.0, 1, 'lin'); S.tween(S.cam, { y: 128 }, 200, 'io'); S.music('sky'); yield 160;
    S.shot(kael, 'close', 0, 8); yield 50; S.pose(kael, 'idle');
    // and there was grass
    S.frame([kael, P(330, g)], { frames: 60, zmax: 2.2 }); yield* S.walk(kael, 300, 0.8, 'walk'); S.pose(kael, 'kneel'); yield 30;
    S.shot(kael, 'close', 0, 10); S.pose(kael, 'reach'); yield 26; gr.on = 1; S.pose(kael, 'kneel'); yield 40;
    S.go(fenn, 340, 0.8, 'walk', 'kneel'); S.go(rook, 250, 0.8, 'walk', 'idle'); S.go(r1, 220, 0.8, 'walk', 'idle'); yield* arrive(fenn); fenn.face = -1; S.pose(fenn, 'kneel'); kael.face = 1;
    S.frame([kael, fenn], { frames: 30, zmax: 3 }); yield 20; S.pose(fenn, 'reach'); yield 40; S.pose(fenn, 'kneel');
    yield* say(S, fenn, '我们的。', { shot: false, pose: 'kneel', keep: true, cps: 9 });
    yield* say(S, kael, '怎么会？', { shot: false, pose: 'kneel', keep: true });
    S.shot(fenn, 'close', 0, 0);
    yield* say(S, fenn, '掉下来的。跟我们一样。草不管自己落在哪。', { shot: false, pose: 'kneel', keep: true });
    S.frame([kael, fenn], { frames: 20, zmax: 3 });
    yield* say(S, kael, '我爷爷也说过。说我。我头一回从山脊上摔下去那次。', { shot: false, pose: 'kneel', keep: true });
    yield* say(S, fenn, '他说对了？', { shot: false, pose: 'kneel', keep: true });
    S.shot(kael, 'close', 0, 6);
    yield* say(S, kael, '我砸在一头羊身上。', { shot: false, pose: 'kneel', keep: true, hold: 10 });
    // behind them the hatch: a voice already sinking
    S.frame([P(HX - 10, g), kael], { frames: 40, zmax: 2.2 }); yield 30;
    yield* say(S, 'fumi', '隔一天。两杯。', { name: MV.nameOf('fumi'), shot: false, cps: 9 });
    lid.a = 0; S.sfx('land'); S.shake(2, 10); fx.dust(HX, g, 4, 1); yield 30; S.sfx('dash'); yield 30;
    S.frame([rook, kael], { frames: 20, zmax: 2.6 });
    yield* say(S, rook, '那算……答应了？', { shot: false, to: kael });
    S.shot(kael, 'close', 0, 6);
    yield* say(S, kael, '算答应了。', { shot: false, pose: 'kneel', keep: true, hold: 10 });
    // the title over the open sky (no black hold): bright, large, faded in fast
    S.camTo(260, 130, 1.0, 120, 'io'); yield 50;
    yield* S.card([{ text: '碎裂世界 · 空洞王冠', size: 40, col: '#e4dcff', ls: 14, y: 340 }, { text: '第三集', size: 56, col: '#ffe27a', ls: 18, y: 440 }, { text: '地 表', size: 160, col: '#ffffff', ls: 30, y: 590 }, { text: 'EPISODE 3 · THE SURFACE', size: 30, col: '#ffd9a8', ls: 8, y: 730 }], 230, { dim: 0.55, fin: 14, fout: 26 });
    yield* S.close(16);
  });

  // ================================================================== the raid: heroes against heroes, over water
  // the road (the Dunes), Hart and Tor's wagons; to the east a ridge of sand that Tarek's raiders come down
  const RX0 = 996, RX3 = 1262, RH = 26;
  const hy = (g, x) => x <= RX0 || x >= RX3 ? g : g - Math.round(RH * Math.pow(Math.sin(Math.PI * (x - RX0) / (RX3 - RX0)), 0.6));
  function raidSet(S, g, o) {
    o = o || {};
    // the ridge and a low dune for the lookout, sand in the wind
    S.addDraw((c, cx, cy, t) => { const Y = y => Math.round(y - cy);
      for (let x = RX0 - 10; x < RX3 + 10; x++) { const top = Math.min(g, hy(g, x) + (x < RX0 || x >= RX3 ? 1 : 0)), X = Math.round(x - cx), k = (x - RX0) / (RX3 - RX0);
        R(c, k < 0.5 ? '#a8784a' : '#b98a56', X, Y(top), 1, g - top + 3); R(c, '#e4b878', X, Y(top), 1, 1); R(c, '#d0a064', X, Y(top + 1), 1, 1);
        for (let r = 0; r < 4; r++) { const yy = top + 5 + r * 6; if (yy < g - 1 && ((x + r * 7) % 11) < 6) R(c, r % 2 ? '#c89a60' : '#9a6c42', X, Y(yy + Math.round(Math.sin(x * 0.2 + r) * 1)), 1, 1); } }
      for (let x = 452; x < 560; x++) { const k = (x - 452) / 108, top = g - Math.round(12 * Math.sin(k * Math.PI)), X = Math.round(x - cx); R(c, '#9a6a3e', X, Y(top), 1, g - top + 2); R(c, '#d8a868', X, Y(top), 1, 1); }
    }, -0.35);
    S.props(o.props || [['rock', 470, { w: 24, h: 10, z: -1.2 }], ['barrel', 1270, { col: 'wood', z: -1 }], ['rubble', 600, { w: 20, z: -1 }], ['rock', 1214, { w: 18, h: 9, z: -1.2, v: 3 }], ['crate', 590, { n: 1, z: 1.2, v: 3 }]]);
    const wags = [{ x: 700, n: 5 }, { x: 820, n: 5 }, { x: 940, n: 5, gone: new Set() }]; caravan(S, g, wags);
    S.fog('#e0b888', 0.1); wind(S, { a: 0.45, dir: 1 });
    return wags;
  }
  // loose casks: rolling, carried, burst
  function looseCasks(S, list) { S.addDraw((c, cx, cy) => { for (const k of list) { if (!k.on) continue; caskAt(c, Math.round(k.x - cx), Math.round(k.y - cy), k.side, 1); } }, 0.35); return list; }
  // the water from a burst cask going into the sand: st { x, y, w (0..1 wet), burst }
  function wet(S, st) { S.addDraw((c, cx, cy, t) => { if (!st.on) return; const x = Math.round(st.x - cx), y = Math.round(st.y - cy), w = Math.round(30 * st.w);
    if (w > 0) { R(c, '#5a3a22', x - w, y - 1, w * 2, 3); R(c, '#7a5032', x - w + 3, y - 1, w * 2 - 6, 1); if (st.w > 0.4) for (let i = 0; i < 4; i++) R(c, '#bfe2ff', x - w + 4 + ((i * 11 + (t >> 3)) % Math.max(1, w * 2 - 8)), y - 1, 2, 1); }
    if (st.burst) { R(c, '#1a0e08', x + 10, y - 6, 4, 6); R(c, '#8a5a30', x + 11, y - 5, 2, 5); R(c, '#1a0e08', x + 15, y - 4, 7, 4); R(c, '#8a5a30', x + 16, y - 3, 5, 2); R(c, '#3a3a44', x + 16, y - 3, 1, 2); R(c, '#1a0e08', x - 22, y - 3, 6, 3); R(c, '#a8743e', x - 21, y - 2, 4, 1); } }, -0.3); return st; }

  function raidCast(S, fade, mood) {
    S.open('dunes', fade); S.bounds(430, 1290); S.music(mood); const g = S.gy(900), F = { y: g, flat: true }, H = x => ({ y: hy(g, x), flat: true });
    const wags = raidSet(S, g);
    const casks = looseCasks(S, [{ on: 0, x: 0, y: g, side: true }, { on: 0, x: 0, y: g, side: true }, { on: 0, x: 0, y: g, side: false }]);
    const pool = wet(S, { on: 0, x: 1204, y: hy(g, 1204), w: 0 });
    const tor = S.add('tor', Object.assign({ x: 624, face: 1, pose: 'guard' }, F)), hart = S.add('hart', Object.assign({ x: 876, face: 1 }, F));
    const abbet = extra(S, 'abbet', 'kid', '阿贝特', Object.assign({ x: 962, face: 1, pose: 'kneel' }, F));
    const RD = [['rd1', 'scavenger', 1046], ['rd2', 'bandit', 1168], ['rd3', 'juniper', 1222], ['rd4', 'ganger', 1246], ['rd5', 'bandit', 772], ['rd6', 'scavenger', 912], ['rd7', 'juniper', 946], ['rd8', 'ganger', 1188], ['rd9', 'scavenger', 742], ['rd10', 'bandit', 790]];
    const rd = {}; RD.forEach(([id, sh, x], i) => { rd[id] = extra(S, id, sh, '链子帮', Object.assign({ x, face: -1, z: -0.2 - i * 0.01 }, H(x))); });
    rd.rd9.alpha = 0; rd.rd10.alpha = 0;
    const tarek = S.add('tarek', Object.assign({ x: 1150, face: -1, z: -0.1 }, H(1150)));
    const kael = S.add('kael', Object.assign({ x: 440, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 414, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 470, face: 1 }, F));
    // the raiders' chains on the casks
    const c1 = chain(S, { on: 1, a: rd.rd1, x: 960, y: g - 8 }), c5 = chain(S, { on: 1, a: rd.rd5, x: 820 - 20, y: g - 40 }), tc = chain(S, { on: 0, a: tarek, x: 0, y: 0 });
    return { g, F, H, wags, casks, pool, tor, hart, abbet, rd, tarek, kael, rook, fenn, c1, c5, tc };
  }
  // the raid a little later: the boy is free, one raider is down
  function raidLater(S, o) {
    const { g, casks, wags, rd, kael, abbet, c1, c5 } = o; wags[1].gone = new Set([4]); wags[2].gone.add(4); casks[0].on = 1; casks[0].x = 790; casks[1].on = 1; casks[1].x = 1018; casks[1].y = hy(g, 1018); c1.on = c5.on = 0;
    rd.rd1.x = 1116; rd.rd1.y = hy(g, 1116); rd.rd1.face = -1; S.pose(rd.rd1, 'fallen'); rd.rd1.tremble = 1; rd.rd6.x = 928; S.pose(rd.rd6, 'fallen'); S.pose(rd.rd5, 'guard');
    kael.x = 1026; kael.y = hy(g, 1026); abbet.x = 1008; abbet.y = hy(g, 1008); return o;
  }
  scene('e3_c1_lookout', function* (S) {
    const { g, F, H, wags, casks, pool, tor, hart, abbet, rd, tarek, kael, rook, fenn, c1, c5, tc } = raidCast(S, { fade: 26 }, 'tension');
    const hauls = S.fork(function* () { for (let i = 0; ; i++) { rd.rd1.face = -1; S.pose(rd.rd1, (i >> 4) % 2 ? 'a1' : 'guard'); S.pose(rd.rd5, (i >> 4) % 2 ? 'a2' : 'guard'); yield 1; } });
    // walking the road; Fenn stops, and when Fenn stops everybody stops
    S.camSet(470, g - 50, 2.0); S.place('地表 · 灰烬路', '往零里去', 130);
    S.go(kael, 510, 0.8, 'walk'); S.go(rook, 484, 0.8, 'walk'); yield* S.walk(fenn, 534, 0.8, 'walk'); S.pose(fenn, 'lookup'); yield 30;
    S.kill(S.go(kael, kael.x, 1)); S.kill(S.go(rook, rook.x, 1)); S.pose(kael, 'idle'); S.pose(rook, 'idle'); yield 10;
    S.frame([kael, fenn], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '什么声音？', { shot: false, to: fenn });
    S.shot(fenn, 'close', 0, 6); S.fork(function* () { for (let i = 0; i < 4; i++) { S.sfx('swing'); yield 18; } });
    yield* say(S, fenn, '铁。在甩。', { shot: false, cps: 9 });
    // over the dune: the caravan, and the caravan full of a fight
    [kael, rook, fenn].forEach(a => S.pose(a, 'kneel'));
    S.camSet(820, g - 70, 1.0); S.camTo(860, g - 60, 1.12, 360, 'lin'); S.music('battle');
    S.fork(function* () { for (let i = 0; i < 8; i++) { const x = 1000 + Math.random() * 60, y = g - 40; fx.spark(tor.x + 14, g - 24, '#ffffff', 5, 2); S.sfx('block'); yield 22; } });
    // a chain whistles out: a cask comes off the second wagon and rolls into the dust
    yield 40; S.pose(rd.rd5, 'a4', 1); S.sfx('swing'); wags[1].gone = new Set([4]); const k0 = casks[0]; k0.on = 1; k0.x = 846; k0.y = g - 30; c5.x = 846; c5.y = g - 34;
    S.tween(k0, { x: 790, y: g }, 24, 'in'); S.fork(function* () { for (let i = 0; i < 24; i++) { c5.x = k0.x; c5.y = k0.y - 5; yield 1; } c5.on = 0; }); yield 30;
    // Hart's spear: no wind-up, the point there and gone
    S.go(rd.rd6, 898, 1.6, 'run'); S.cut([hart, rd.rd6], { zmax: 2.4 }); nameCard(S, hart, '水队 · 长矛', 150, '#cfe8ff'); yield 20; S.pose(hart, 'a1', 0); yield 4; S.pose(hart, 'a1', 1); S.sfx('swing'); fx.slash(hart.x + 14, g - 22, 1, 2, '#cfe8ff', 24); S.hit(rd.rd6, { col: '#cfe8ff', shake: 3, stop: 6 }); S.knock(rd.rd6, 30, 10, 24, 'fallen'); yield 24; S.pose(hart, 'idle');
    yield 40;
    // the lookout
    S.frame([rook, kael, fenn], { frames: 0, zmax: 2.5 });
    yield* say(S, rook, '这是谁的仗？', { shot: false, pose: 'kneel', keep: true });
    yield* say(S, fenn, '不是我们的。', { shot: false, pose: 'kneel', keep: true });
    // the fifth wagon: the driver boy holds a cask down with his body; the chain takes them both
    S.cut([abbet, rd.rd1], { zmax: 2.4 }); S.emote(abbet, '!', 40); nameCard(S, '阿贝特', '水队 · 赶车的孩子', 150, '#ffd9a8'); yield 30;
    S.pose(abbet, 'prone'); const k1 = casks[1]; k1.on = 1; k1.x = 960; k1.y = g; wags[2].gone.add(4); S.sfx('swing');
    const drag = S.fork(function* () { for (let i = 0; ; i++) { if (k1.x < 1028) { k1.x += 0.45; abbet.x = k1.x - 10; } k1.y = hy(g, k1.x); abbet.y = hy(g, abbet.x); c1.x = k1.x; c1.y = k1.y - 5; if (i % 6 === 0) fx.dust(abbet.x, abbet.y, 2, -1); yield 1; } });
    S.camTo(990, g - 30, 2.4, 140, 'lin'); yield 100;
    S.frame([rook, kael, fenn], { frames: 0, zmax: 2.5 });
    yield* say(S, rook, '那我们帮哪边？', { shot: false, pose: 'kneel', keep: true });
    S.shot(kael, 'close', 0, 8); S.pose(kael, 'kneelup');
    yield* say(S, kael, '帮链子那头那个孩子。', { shot: false, pose: 'kneelup', keep: true });
    S.pose(kael, 'charge'); S.aura(kael, GOLD, 30); S.sfx('charge'); fx.spark(kael.x, g - 20, GOLD, 10, 2); yield 24;
    yield* S.close(12);
  });
  // (played: down to the boy on the end of the chain, js/story/ch03-stage.js)
  scene('e3_c2_chain', function* (S) {
    const { g, F, H, wags, casks, pool, tor, hart, abbet, rd, tarek, kael, rook, fenn, c1, c5, tc } = raidLater(S, raidCast(S, { fade: 6 }, 'battle')); S.camSet(1020, g - 40, 2.6); S.pose(kael, 'idle');
    // the boy rolls free of the cask, coughing
    abbet.face = 1; S.pose(abbet, 'kneel'); kael.face = -1; S.frame([abbet, kael], { frames: 20, zmax: 2.8 }); S.emote(abbet, 'sweat', 40); yield 30;
    yield* say(S, kael, '没事吧？', { shot: false, to: abbet });
    S.shot(abbet, 'close', 0, 4);
    yield* say(S, abbet, '你……是什么东西？', { shot: false, pose: 'kneel', keep: true });
    S.frame([abbet, kael], { frames: 0, zmax: 2.8 });
    yield* say(S, kael, '凯尔。回车上去。', { shot: false, pose: 'point' });
    S.go(abbet, 930, 1.8, 'run', 'idle');
    // the slack chain at his feet moves: link over link up the slope, into a fist on the crest
    c1.on = 1; c1.a = tarek; c1.x = kael.x - 4; c1.y = kael.y - 2; tarek.face = -1;
    S.tween(c1, { x: tarek.x - 12, y: tarek.y - 22 }, 70, 'in', () => { c1.on = 0; tc.on = 1; tc.x = tarek.x - 6; tc.y = tarek.y - 8; });
    S.camTo((kael.x + tarek.x) / 2, g - 60, 1.7, 70, 'io'); yield 80; S.sfx('swing');
    // he comes down off the crest, the weight swinging at his knee, until they are a chain's length apart
    S.go(tarek, 1092, 0.7, 'walk', 'idle'); S.fork(function* () { for (let i = 0; i < 160; i++) { tarek.y = hy(g, tarek.x); yield 1; } }); S.frame([kael, tarek], { frames: 70, zmax: 2.6 }); yield* arrive(tarek); tarek.y = hy(g, tarek.x); tarek.face = -1;
    S.fork(function* () { for (let i = 0; i < 400; i++) { if (!tc.wheel && tc.on && !tc.held) { tc.x = tarek.x - 6 + Math.sin(i * 0.12) * 3; tc.y = tarek.y - 8; } yield 1; } });
    face(S, tarek, -6, 4.4); nameCard(S, tarek, '链子帮 · 地表的取水人', 180, '#e8a060');
    yield* say(S, tarek, '哟。瓶子里装了场风暴。上回见你这种，还是上一道裂缝那会儿。', { shot: false, to: kael });
    // the fist comes up, the storm crackling round the knuckles
    S.shot(kael, 'close', 0, 6); S.pose(kael, 'guard'); S.emote(kael, 'anger', 40); S.sfx('zap'); S.fork(function* () { for (let i = 0; i < 8; i++) { fx.spark(kael.x + kael.face * 8, kael.y - 22, '#ffe27a', 3, 1.2); yield 8; } }); yield 30;
    yield* say(S, kael, '放了他们。', { shot: false, to: tarek, pose: 'guard', keep: true });
    S.shot(tarek, 'close', 0, -6);
    yield* say(S, tarek, '我没扣着谁。我拿水。你挡着水了。', { shot: false });
    S.frame([kael, tarek], { frames: 0, zmax: 2.4 });
    yield* say(S, kael, '你拖着个孩子上坡！', { shot: false, pose: 'point', cps: 16 });
    yield* say(S, tarek, '孩子该松手。', { shot: false, cps: 12 });
    // the weight leaves his hand: past the ear like a hornet, out to the end, and back low round the ankle
    S.pose(tarek, 'a4', 1); S.sfx('swing'); tc.held = 1; S.tween(tc, { x: kael.x - 40, y: kael.y - 30 }, 12, 'out'); S.pose(kael, 'kneel'); yield 14;
    S.sfx('swing'); S.tween(tc, { x: kael.x, y: kael.y - 3 }, 10, 'in'); yield 10; S.pose(kael, 'fall'); S.sfx('hit'); fx.spark(kael.x, kael.y - 3, '#c8c8d0', 6, 1.5); yield 8; S.pose(kael, 'fallen'); kael.face = 1;
    S.frame([kael, tarek], { frames: 10, zmax: 2.2 }); S.pose(tarek, 'a2', 1);
    S.fork(function* () { yield 10; yield* say(S, tarek, '谁都会到我这儿来。省得走路。', { shot: false, push: 0 }); });
    for (let i = 0; i < 70; i++) { kael.x += (tarek.x - 26 - kael.x) * 0.05; kael.y = hy(g, kael.x); tc.x = kael.x; tc.y = kael.y - 3; if (i % 5 === 0) fx.dust(kael.x, kael.y, 2, -1); yield 1; }
    yield 30;
    // the sickle hooks his collar; up onto his feet; a knee in the stomach; he leaves the ground
    tc.on = 0; S.pose(tarek, 'a3', 1); S.sfx('swing'); yield 6; S.pose(kael, 'hurt'); kael.face = 1; kael.y = tarek.y; yield 10;
    S.pose(tarek, 'launcher', 1); S.sfx('heavy'); S.hit(kael, { col: '#ffffff', heavy: true, shake: 6, stop: 10 }); S.knock(kael, -30, 46, 40, 'fallen'); S.camTo(tarek.x - 30, g - 70, 1.9, 40, 'out'); yield 50; kael.y = hy(g, kael.x); tc.on = 1; tc.held = 0;
    // Rook: and another Rook out of that Rook, the way a crowd comes through a door
    S.cut([rook, P(rook.x + 60, g)], { zmax: 2.3 }); S.pose(rook, 'point'); yield 4;
    yield* say(S, rook, '我们来了！', { shot: false, cps: 18, hold: -30, push: 0 });
    const v = rd.rd2; v.face = -1; S.pose(v, 'guard');
    // one Rook at a time out of the air between the chain man and the raider: in, a blow, gone in a puff for the next
    const cl = []; for (let i = 0; i < 3; i++) { const a = clone(S, 'rc' + i, v.x - 46, Object.assign({ alpha: 0, z: 0.1 + i * 0.01 }, F)); a.y = hy(g, a.x); cl.push(a); }
    S.go(rook, 990, 2.4, 'run', 'point'); S.cut([cl[0], v], { zmax: 3.4 }); yield 20;
    for (let i = 0; i < 3; i++) { const a = cl[i]; a.x = v.x - 46; a.y = hy(g, a.x); a.face = 1; a.alpha = 0.62; S.sfx('tele'); fx.spark(a.x, a.y - 16, '#7affd8', 8, 1.5); v.face = -1; yield 12;
      yield* S.walk(a, v.x - 20, 3.0, 'run'); a.y = hy(g, a.x); a.face = 1; S.pose(a, ['a1', 'a4', 'launcher'][i], 1); S.sfx(i === 2 ? 'heavy' : 'hit'); S.hit(v, { col: '#7affd8', shake: 2 + i, stop: 6 });
      fx.spark(v.x - 6, v.y - 22, '#7affd8', 6, 2); if (i === 1) fx.slash(v.x - 4, v.y - 20, 1, 2, '#7affd8', 20);
      if (i < 2) { S.pose(v, 'hurt'); yield 16; S.pose(v, 'guard'); fx.spark(a.x, a.y - 18, '#7affd8', 6, 1.5); S.tween(a, { alpha: 0 }, 8, 'lin'); yield 8; a.x = v.x - 70 - i * 22; a.y = hy(g, a.x); S.pose(a, 'idle'); } else yield 4; }
    // the last one throws him into the air, cask and all; the cask bursts on the ridge
    const k2 = casks[2]; k2.on = 1; k2.x = v.x + 4; k2.y = v.y - 20; S.knock(v, 10, 60, 44, 'fallen'); S.tween(k2, { x: 1204, y: hy(g, 1204) }, 40, 'in'); yield 40; k2.on = 0; pool.on = 1; pool.burst = 1; pool.w = 0.3; S.tween(pool, { w: 1 }, 30, 'out'); S.sfx('explode'); S.shake(4, 12); fx.spark(1204, hy(g, 1204) - 6, '#bfe8ff', 18, 3);
    cl.forEach(a => { a.alpha = 0.62; a.face = 1; S.emote(a, 'sweat', 50); }); S.cut([P(rd.rd2.x - 40, hy(g, rd.rd2.x) - 4), P(rd.rd2.x + 40, hy(g, rd.rd2.x) - 4)], { zmax: 2.4 });
    yield* say(S, cl[2], '对不起！对不起对不起，太响了！', { shot: false, cps: 18, push: 0 });
    cl.forEach((a, i) => S.fork(function* () { yield i * 5; fx.spark(a.x, a.y - 20, '#7affd8', 6, 1.5); S.tween(a, { alpha: 0 }, 12, 'lin'); yield 12; a.hidden = true; })); S.go(rook, 940, 1.4, 'run', 'idle');
    // Fenn: violet lightning, patient, man to man; something comes out of the light at his side
    S.shot(fenn, 'mid', 0, 20); S.pose(fenn, 'cast'); S.aura(fenn, VIO, 40); S.sfx('charge'); yield 26;
    const tg = [rd.rd8, rd.rd3, rd.rd4]; S.frame([rd.rd8, rd.rd4], { frames: 10, zmax: 2.8 }); yield 10;
    S.bolt(fenn.x + 8, g - 24, tg[0].x, tg[0].y - 24, VIO); S.sfx('zap'); yield 6; S.bolt(tg[0].x, tg[0].y - 24, tg[1].x, tg[1].y - 24, VIO); yield 6; S.bolt(tg[1].x, tg[1].y - 24, tg[2].x, tg[2].y - 24, VIO); S.sfx('zap');
    tg.forEach(a => { S.hit(a, { col: VIO, shake: 2, stop: 4 }); S.pose(a, 'kneeldown'); a.tremble = 1; }); yield 30;
    const wf = { on: 1, x: fenn.x + 10, y: g }; S.addDraw((c, cx, cy, t) => { if (!wf.on) return; wolfDraw(c, Math.round(wf.x - cx), Math.round(wf.y - cy), 20, 1, { run: (t * 0.08) % 1, snarl: 1, t }); }, 0.6);
    S.sfx('roar'); S.fork(function* () { for (let i = 0; i < 200; i++) { wf.x += 3.4; wf.y = hy(g, wf.x) - 2; if (wf.x > 1300) break; yield 1; } wf.on = 0; });
    rd.rd9.alpha = 1; rd.rd10.alpha = 1; S.cut([rd.rd9, rd.rd10, rd.rd5], { zmax: 2.7 }); yield 50; [rd.rd9, rd.rd10, rd.rd5].forEach(a => { S.emote(a, '!', 40); S.pose(a, 'stagger'); }); yield 40; [rd.rd9, rd.rd10, rd.rd5].forEach(a => S.pose(a, 'guard'));
    yield* S.close(12);
  });
  // (played: the chain gang, with the four of them round him, js/story/ch03-stage.js)
  scene('e3_c3_iron', function* (S) {
    const { g, F, H, wags, casks, pool, tor, hart, abbet, rd, tarek, kael, rook, fenn, c1, c5, tc } = raidLater(S, raidCast(S, { fade: 6 }, 'battle'));
    tarek.x = 1092; tarek.y = hy(g, 1092); tc.on = 1; tc.x = tarek.x - 6; tc.y = tarek.y - 8; abbet.x = 930; abbet.y = g; S.pose(abbet, 'idle'); rook.x = 940; kael.x = 1036; kael.y = hy(g, 1036); S.pose(kael, 'guard'); casks[1].x = 1046; casks[1].y = hy(g, 1046); casks[2].on = 0; pool.on = 1; pool.burst = 1; pool.w = 1;
    rd.rd2.x = 1178; rd.rd2.y = hy(g, 1178); S.pose(rd.rd2, 'fallen'); [rd.rd8, rd.rd3, rd.rd4].forEach(a => { S.pose(a, 'kneeldown'); a.tremble = 1; }); rd.rd9.alpha = rd.rd10.alpha = 1; [rd.rd9, rd.rd10, rd.rd7].forEach(a => S.pose(a, 'guard'));
    S.fork(function* () { for (let i = 0; i < 1800; i++) { if (!tc.wheel && tc.on && !tc.held) { tc.x = tarek.x - 6 + Math.sin(i * 0.12) * 3; tc.y = tarek.y - 8; } yield 1; } });
    // Hart goes up and over a raider on the end of his spear; Tor throws the shield down the column
    yield* S.fight(hart, [rd.rd7, rd.rd5], { finisher: 'heavy', zmax: 3.0, line: MV.finishLine('hart', 1) });
    const sh = { on: 0, x: 0, y: g - 22 }; S.addDraw((c, cx, cy, t) => { if (!sh.on) return; const x = Math.round(sh.x - cx), y = Math.round(sh.y - cy), w = 4 + Math.abs(Math.round(Math.sin(t * 0.6) * 8)); R(c, '#0a0a12', x - w - 1, y - 9, w * 2 + 2, 18); R(c, '#4a6a9a', x - w, y - 8, w * 2, 16); R(c, '#9ab8e0', x - w, y - 8, w * 2, 2); R(c, '#e0c060', x - 1, y - 2, 3, 3); }, 0.8);
    S.cut([tor, rd.rd9], { zmax: 2.2 }); nameCard(S, tor, '水队 · 盾', 130, '#9ab8e0'); tor.face = 1; S.pose(tor, 'charge'); S.aura(tor, '#7aa8e8', 60); S.sfx('charge'); fx.ring(tor.x + 10, g - 22, '#7aa8e8', 2, 22, 16); yield 34; S.cutin('tor', 50, { art: 'ult_tor', side: 'l', col: '#7aa8e8' }); yield 40;
    S.pose(tor, 'a4', 1); S.sfx('swing'); sh.on = 1; sh.x = tor.x + 14; S.speed = 0.5; S.speedLines(true, '#9ab8e0');
    S.camTo(780, g - 50, 1.5, 30, 'lin'); S.tween(sh, { x: 830 }, 26, 'lin'); yield 10; [rd.rd9, rd.rd10].forEach((a, i) => { S.hit(a, { col: '#9ab8e0', heavy: true, shake: 5, stop: 6 }); S.knock(a, 40 + i * 10, 24, 30, 'fallen'); }); yield 16;
    S.tween(sh, { x: tor.x + 14 }, 22, 'lin'); yield 22; sh.on = 0; S.speed = 1; S.speedLines(false); S.pose(tor, 'guard'); S.sfx('block'); fx.spark(tor.x + 12, g - 22, '#ffffff', 8, 2);
    S.shot(tor, 'mid', 20, 0); yield 20;
    yield* say(S, tor, MV.finishLine('tor', 0), { shot: false, cps: 12 });
    // Kael gets up. The man with the chain has not moved: his face is doing sums
    kael.y = hy(g, kael.x); S.pose(kael, 'guard'); kael.face = 1; S.cut([kael, tarek], { zmax: 2.4 }); yield 34;
    xc(S, tarek, -6, 5.0);
    yield* say(S, tarek, '朋友不少啊。', { shot: false, to: kael });
    xc(S, kael, 6, 5.0);
    yield* say(S, kael, '刚认识的。', { shot: false, pose: 'guard', keep: true });
    xc(S, tarek, -6, 5.6); S.pose(tarek, 'cross');
    yield* say(S, tarek, '交朋友挺快。看你留不留得住。', { shot: false, push: 0, k: 1.04 }); S.pose(tarek, 'idle');
    // the wheel of iron as tall as a man; a Spark Dart swatted out of the air
    tc.wheel = 28; S.pose(tarek, 'guard'); S.fork(function* () { for (let i = 0; i < 14; i++) { S.sfx('swing'); yield 12; } });
    S.frame([kael, tarek], { frames: 20, zmax: 2.3 }); yield 40;
    const dt = shot(S, { on: 0, x: 0, y: 0, d: 1 }); S.pose(kael, 'a1', 0); yield 6; S.pose(kael, 'a1', 1); S.sfx('zap'); dt.on = 1; dt.x = kael.x + 10; dt.y = kael.y - 24; S.tween(dt, { x: tarek.x - 22 }, 10, 'lin'); yield 10; dt.on = 0;
    S.sfx('block'); fx.spark(tarek.x - 22, tarek.y - 24, GOLD, 8, 2); tc.lit = 1; S.speed = 0.4; yield 30; S.speed = 1; tc.lit = 0; S.pose(tarek, 'hurt'); yield 6; S.pose(tarek, 'guard');
    // iron. His grandfather, a ridge in Vharra, the clouds coming down
    S.frame([kael, tarek], { frames: 20, zmax: 3.2 }); S.music('lore'); yield 22; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 300, 'lin');
    yield* say(S, 'grandpa', '雷住在手里，不在天上。手往哪指，它往哪去。', { name: '爷爷', shot: false, cps: 11, push: 0 });
    xc(S, kael, 4, 5.4); S.pose(kael, 'think'); S.camTo(S.cam.x, S.cam.y, 5.8, 260, 'lin'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(kael.x + kael.face * 8, kael.y - 22, GOLD, 2, 1); yield 20; } });
    yield* say(S, 'grandpa', '它爱铁。胜过爱它亲娘。', { name: '爷爷', shot: false, cps: 11, push: 0 }); S.pose(kael, 'guard');
    // he steps into the circle; open hand; Magnet Grip: the chain stops on his palm as if nailed
    S.music('battle'); S.frame([kael, tarek], { frames: 0, zmax: 2.6 }); S.go(kael, tarek.x - 30, 0.8, 'walk', 'reach'); yield* arrive(kael); kael.face = 1; S.pose(kael, 'reach');
    tc.wheel = 0; tc.held = 1; tc.taut = 1; tc.x = kael.x + 9; tc.y = kael.y - 22; S.sfx('perfect'); S.freeze = 10; fx.ring(kael.x + 9, kael.y - 22, GOLD, 2, 18, 12); S.pose(tarek, 'stagger'); S.shake(3, 10); yield 30;
    S.cut([kael, tarek], { zmax: 3.2 }); yield 30;
    yield* say(S, tarek, '哦。', { shot: false, cps: 6, hold: 10, push: 0 });
    S.flash('#fff', 8); yield* S.close(6, '#fff');
  });

  // (played: Tarek, js/story/boss-tarek.js)

  // ================================================================== the water in the sand
  function waterCast(S, fade) {
    S.open('dunes', fade); S.bounds(560, 1290); S.music('calm'); const g = S.gy(900), F = { y: g, flat: true }, H = x => ({ y: hy(g, x), flat: true });
    const wags = raidSet(S, g); wags[2].gone.add(4); wags[1].gone = new Set([4]);
    const casks = looseCasks(S, [{ on: 0, x: 0, y: g, side: true }]);
    const pool = wet(S, { on: 1, x: 1204, y: hy(g, 1204), w: 1, burst: 1 });
    const tor = S.add('tor', Object.assign({ x: 700, face: 1, pose: 'idle' }, F)), hart = S.add('hart', Object.assign({ x: 990, face: 1, pose: 'guard' }, F));
    const abbet = extra(S, 'abbet', 'kid', '阿贝特', Object.assign({ x: 912, face: 1 }, F));
    const kael = S.add('kael', Object.assign({ x: 1104, face: 1 }, H(1104))), tarek = S.add('tarek', Object.assign({ x: 1158, face: -1, pose: 'kneel' }, H(1158)));
    const rook = S.add('rook', Object.assign({ x: 1030, face: 1 }, H(1030))), fenn = S.add('fenn', Object.assign({ x: 860, face: 1 }, F));
    const girl = extra(S, 'girl', 'pip', '女孩', Object.assign({ x: 1196, face: 1, pose: 'kneel', z: 0.2 }, H(1196)));
    const kn = [['rd1', 'scavenger', 1240, 'kneel'], ['rd2', 'bandit', 1218, 'kneel'], ['rd3', 'juniper', 1268, 'kneeldown'], ['rd4', 'ganger', 1284, 'kneeldown'], ['rd5', 'bandit', 810, 'fallen'], ['rd6', 'scavenger', 760, 'fallen']].map(([id, sh, x, p], i) => extra(S, id, sh, '链子帮', Object.assign({ x, face: i % 2 ? -1 : 1, pose: p, z: -0.3 - i * 0.02 }, H(x))));
    // the chain at Kael's feet, ticking as it cools
    const coil = { on: 1, heat: 1 }; S.addDraw((c, cx, cy, t) => { if (!coil.on) return; const x = Math.round(kael.x + 12 - cx), y = Math.round(hy(g, kael.x + 12) - cy), hc = coil.heat;
      for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; R(c, hc > 0.3 && (i + (t >> 2)) % 4 === 0 ? '#ffb040' : i % 2 ? '#5a5a66' : '#8a8a96', x + Math.cos(an) * (6 - k), y - 2 - k * 2 + Math.sin(an) * 1.5, 2, 1); }
      if (hc > 0) { for (let i = 0; i < 3; i++) R(c, rgba('#d8d0c8', 0.5 * hc), x - 3 + i * 3, y - 6 - ((t + i * 9) % 18), 1, 2); } }, 0.4);
    return { g, F, wags, casks, pool, tor, hart, abbet, kael, tarek, rook, fenn, girl, kn, coil };
  }
  scene('e3_e1_water', function* (S) {
    const { g, wags, casks, pool, tor, hart, abbet, kael, tarek, rook, fenn, girl, kn, coil } = waterCast(S, { fade: 40, col: '#fff' });
    S.camSet(1130, g - 50, 2.9); S.tween(coil, { heat: 0 }, 600, 'lin'); S.pose(kael, 'guard'); S.aura(kael, GOLD, 30); yield 20;
    yield* say(S, kael, '……我爷爷说的。', { shot: false, to: tarek, pose: 'guard', cps: 11 }); S.pose(kael, 'idle');
    S.frame([kael, tarek], { frames: 30, zmax: 2.6 }); S.pose(kael, 'headdown'); yield 40; S.pose(kael, 'idle');
    yield* say(S, kael, '这个归我了。', { shot: false, to: tarek });
    S.shot(tarek, 'close', 0, -6); S.pose(tarek, 'kneel'); yield 20;
    yield* say(S, tarek, '不归你。', { shot: false, pose: 'kneel', keep: true });
    // he wraps the burned hand, gets up, takes the chain; then he looks at the cask, and his face changes
    yield* rise(S, tarek); S.go(tarek, kael.x + 30, 0.6, 'walk', 'idle'); yield* arrive(tarek); tarek.y = hy(g, tarek.x); S.pose(tarek, 'kneel'); yield 20; coil.on = 0; S.sfx('swing'); yield* rise(S, tarek); tarek.face = 1;
    const tc = chain(S, { on: 1, a: tarek, x: tarek.x + 10, y: tarek.y - 6 }); S.fork(function* () { for (; ;) { tc.x = tarek.x + tarek.face * 4; tc.y = tarek.y - 6; yield 1; } });
    S.music('lore'); S.cut([girl, P(pool.x + 20, pool.y)], { zmax: 3.2 }); yield 20;
    S.fork(function* () { for (let i = 0; i < 6; i++) { S.pose(girl, i % 2 ? 'reach' : 'kneel'); S.pose(kn[1], i % 2 ? 'kneel' : 'reach'); yield 26; } S.pose(girl, 'kneel'); });
    S.tween(pool, { w: 0.25 }, 420, 'lin'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin'); yield 96;
    S.frame([kael, tarek], { frames: 20, zmax: 2.6 }); tarek.face = -1;
    yield* say(S, tarek, '看看。你刚才，就是为这个打的。', { shot: false });
    S.shot(tarek, 'close', 0, -4);
    yield* say(S, tarek, '问问他，水往哪儿去。去啊，问。', { shot: false, pose: 'point', after: 'idle' });
    kael.face = -1; S.frame([kael, hart], { frames: 30, zmax: 2.2 }); yield 20;
    yield* say(S, kael, '水往哪儿去？', { shot: false, to: hart });
    S.shot(hart, 'close', 0, 4);
    yield* say(S, hart, '九里的什一税站。然后上天梯。', { shot: false });
    S.frame([kael, tarek], { frames: 20, zmax: 2.6 });
    yield* say(S, tarek, '然后上天。灰烬井一周三十二桶，盖着那个印。', { shot: false, pose: 'point', after: 'idle' });
    S.cut([P(940, g), P(960, g)], { zmax: 3.4 }); yield 50;
    face(S, tarek, -4); S.pose(tarek, 'headdown'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.07, 300, 'lin');
    yield* say(S, tarek, '天上的管子插进我们井里那年，井就干了。现在往下挖，全是土。', { shot: false, push: 0, pose: 'headdown' });
    face(S, kael, -12); S.pose(kael, 'think'); tarek.x = kael.x + 58; tarek.y = hy(g, tarek.x);
    yield* say(S, tarek, '所以我们拿回来。一桶一桶地拿。', { shot: false, push: 0 });
    // he steps in and jabs a finger at the boy's chest
    S.frame([kael, tarek], { frames: 0, zmax: 2.8 }); S.pose(kael, 'idle'); S.go(tarek, kael.x + 36, 0.7, 'walk', 'idle'); yield* arrive(tarek); tarek.y = hy(g, tarek.x); tarek.face = -1; S.pose(tarek, 'point'); S.emote(tarek, 'anger', 40);
    yield* say(S, tarek, '你呢？一个手里攥着雷的深线老鼠，替天上的水打了一架。', { shot: false, pose: 'point' });
    face(S, kael, 4); S.pose(kael, 'stagger'); yield 8; S.pose(kael, 'angry');
    yield* say(S, kael, '你怎么知道我是深线来的？', { shot: false, pose: 'angry' });
    face(S, tarek, -4);
    yield* say(S, tarek, '一身下水道味。', { shot: false, cps: 12, pose: 'cross' });
    S.shot(rook, 'mid', 0, 0);
    yield* say(S, rook, '说得公道。', { shot: false, cps: 12 });
    // the girl with the wet sand on her mouth: not angry; she stopped expecting things a long time ago
    S.shot(girl, 'xclose', 0, 0); girl.face = 1; S.pose(girl, 'kneel'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 150, 'lin'); yield 110;
    S.shot(kael, 'close', 0, 0); kael.face = 1;
    yield* say(S, kael, '……我不知道。', { shot: false, cps: 10 });
    S.shot(tarek, 'close', 0, -4);
    yield* say(S, tarek, '现在知道了。帮不了她。', { shot: false });
    // two fingers in his mouth: the raiders get up, the ones who can help the ones who can't
    S.pose(tarek, 'point'); S.sfx('blip', 2200); yield 20; S.pose(tarek, 'idle');
    kn.forEach((a, i) => S.fork(function* () { yield i * 8; a.tremble = 0; S.pose(a, 'rise', 1); yield 14; a.face = 1; a.flat = false; yield* S.walk(a, 1320 + i * 10, 0.9, 'walk'); a.hidden = true; }));
    yield 90; yield* S.close(16);
  });
  // (played: a cask off the wagon, and up the slope to the girl, js/story/ch03-stage.js)
  scene('e3_e2_two', function* (S) {
    const { g, wags, casks, pool, tor, hart, abbet, kael, tarek, rook, fenn, girl, kn, coil } = waterCast(S, { fade: 6 }); const pp = { on: 0 }; hold(S, hart, pp, 'paper');
    coil.on = 0; pool.w = 0.25; kn.forEach(a => { a.hidden = true; }); kael.x = 1150; kael.y = hy(g, 1150); kael.face = 1; S.pose(kael, 'idle'); tarek.x = 1236; tarek.y = hy(g, 1236); tarek.face = -1; S.pose(tarek, 'idle'); wags[2].gone.add(0);
    const k = casks[0]; k.on = 1; k.x = girl.x - 14; k.y = hy(g, k.x); girl.face = -1; const tc = chain(S, { on: 1, a: tarek, x: tarek.x + 10, y: tarek.y - 6 }); S.fork(function* () { for (; ;) { tc.x = tarek.x + tarek.face * 4; tc.y = tarek.y - 6; yield 1; } });
    S.frame([kael, girl], { frames: 0, zmax: 2.6 }); S.emote(girl, '...', 50); yield 40;
    // everybody looks at the spear man; the spear man looks at the shield man
    S.shot(hart, 'close', 0, 4); hart.face = -1; S.pose(hart, 'idle'); yield 50;
    yield* say(S, hart, '托尔。打劫的时候，碎了几桶？', { shot: false, name: MV.nameOf('hart') });
    S.shot(tor, 'close', 0, 0);
    yield* say(S, tor, '一桶。', { shot: false, cps: 8 });
    S.shot(hart, 'close', 0, 4); pp.on = 1; S.pose(hart, 'think'); yield 70; S.pose(hart, 'idle');
    yield* say(S, hart, '两桶。', { shot: false, cps: 8, hold: 10 });
    pp.on = 0;
    // a better laugh this time: the chain goes out, wraps the cask twice, and reels it up like a fish
    hart.face = 1; S.frame([P(k.x, k.y), tarek], { frames: 20, zmax: 2.4 }); tarek.face = -1; S.pose(tarek, 'a4', 1); S.sfx('swing');
    const rl = chain(S, { on: 1, a: tarek, x: tarek.x, y: tarek.y - 10 }); S.tween(rl, { x: k.x, y: k.y - 5 }, 14, 'out'); yield 20;
    S.fork(function* () { for (let i = 0; i < 60; i++) { k.x += (tarek.x - 16 - k.x) * 0.08; if (k.x > girl.x - 6) girl.face = 1; k.y = hy(g, k.x); rl.x = k.x; rl.y = k.y - 5; yield 1; } rl.on = 0; }); yield 50; S.pose(tarek, 'idle');
    S.go(girl, tarek.x - 26, 0.8, 'walk', 'idle'); yield 30;
    S.frame([kael, tarek], { frames: 30, zmax: 1.7 });
    yield* say(S, tarek, '风暴小子。有名字吗？', { shot: false });
    yield* say(S, kael, '凯尔！粉碎场来的！', { shot: false, pose: 'point', cps: 16 });
    yield* say(S, tarek, '没听过。', { shot: false });
    yield* say(S, kael, '会听到的！', { shot: false, pose: 'cheer', cps: 16 });
    S.shot(tarek, 'close', 0, -6);
    yield* say(S, tarek, '塔里克。链子的塔里克。下回来找我，渴着来。', { shot: false });
    tarek.face = -1; S.frame([hart, tarek], { frames: 30, zmax: 1.8 });
    yield* say(S, tarek, '哈特。', { shot: false, cps: 9 });
    yield* say(S, hart, '塔里克。', { shot: false, cps: 9 });
    yield* say(S, tarek, '你胳膊慢了。', { shot: false });
    S.shot(hart, 'close', 0, 4);
    yield* say(S, hart, '你的人，越来越小了。', { shot: false });
    S.shot(tarek, 'close', 0, -6); yield 40;
    // he turns; the girl turns with him; the cask rolls between them on its chain; the dust takes all three
    tarek.face = 1; girl.face = 1; S.go(tarek, 1340, 0.8, 'walk'); S.go(girl, 1312, 0.8, 'walk'); S.fork(function* () { for (let i = 0; i < 260; i++) { k.x = (tarek.x + girl.x) / 2; k.y = hy(g, k.x); tarek.y = hy(g, tarek.x); girl.y = hy(g, girl.x); yield 1; } });
    S.camTo(1180, g - 60, 1.4, 200, 'lin'); yield 120;
    yield* S.close(24);
  });

  // ================================================================== a mile away: the arrow
  // a mile stone with its number cut in
  const mileStone = (S, x, num, o) => { o = o || {}; const g = S.gy(x), tx = MV.pixText(num, o.fs || 9, '#2a2018'); S.addDraw((c, cx, cy) => { const X = Math.round(x - cx), Y = Math.round(g - cy), h = o.h || 20, w = o.w || 12;
    R(c, '#14100c', X - w / 2 - 1, Y - h - 1, w + 2, h + 1); R(c, '#8a8070', X - w / 2, Y - h, w, h); R(c, '#aaa090', X - w / 2, Y - h, 2, h); R(c, '#6a6254', X + w / 2 - 2, Y - h, 2, h); R(c, '#b8b0a0', X - w / 2, Y - h, w, 1); c.drawImage(tx, Math.round(X - tx.width / 2), Math.round(Y - h + 3)); }, o.z == null ? -0.6 : o.z); };
  // a mile off, at full resolution: the bowstring lets go and a yellow-fletched arrow leaves the frame (frames: about 34)
  const bowInsert = function* (S, n) { n = n || 34; const st = { t: 0 }, OW = 1920, OH = 1080;
    const f = c => { const t = st.t++; c.save(); const gr = c.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, '#2a1426'); gr.addColorStop(0.6, '#b8603a'); gr.addColorStop(1, '#e8a05a'); c.fillStyle = gr; c.fillRect(0, 0, OW, OH);
      c.fillStyle = '#3a1a16'; c.beginPath(); c.moveTo(0, 900); c.lineTo(500, 820); c.lineTo(1100, 870); c.lineTo(OW, 800); c.lineTo(OW, OH); c.lineTo(0, OH); c.fill();
      const rel = t >= 10, sx = rel ? 1350 + Math.sin(t * 1.6) * Math.max(0, 40 - (t - 10) * 3) : 1150 - Math.min(t, 8) * 4;
      // the bow limb: a dark arc, a light edge, a wrapped grip
      c.lineCap = 'round'; c.strokeStyle = '#1a0c08'; c.lineWidth = 40; c.beginPath(); c.moveTo(1350, 60); c.quadraticCurveTo(1700, 540, 1350, 1020); c.stroke(); c.strokeStyle = '#7a4a26'; c.lineWidth = 24; c.stroke(); c.strokeStyle = '#c8905a'; c.lineWidth = 6; c.beginPath(); c.moveTo(1362, 70); c.quadraticCurveTo(1690, 540, 1362, 1010); c.stroke();
      c.fillStyle = '#2a1a10'; c.fillRect(1500, 470, 60, 140); c.fillStyle = '#5a3a1a'; for (let k = 0; k < 6; k++) c.fillRect(1502, 476 + k * 22, 56, 8);
      // the string
      c.strokeStyle = '#f0e8d0'; c.lineWidth = 4; c.beginPath(); c.moveTo(1350, 64); c.lineTo(sx, 540); c.lineTo(1350, 1016); c.stroke();
      // the arrow: on the string, then gone to the left with its streaks
      const ax = rel ? sx - (t - 10) * 260 : sx; c.strokeStyle = '#d8d0b8'; c.lineWidth = 8; c.beginPath(); c.moveTo(ax, 540); c.lineTo(ax - 620, 540); c.stroke(); c.fillStyle = '#9aa4ae'; c.beginPath(); c.moveTo(ax - 620, 524); c.lineTo(ax - 680, 540); c.lineTo(ax - 620, 556); c.fill();
      c.fillStyle = '#ffd23a'; c.fillRect(ax - 70, 510, 60, 22); c.fillRect(ax - 70, 548, 60, 22);
      if (rel) { c.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 8; k++) c.fillRect(ax + k * 70, 536 + (k % 3 - 1) * 14, 60, 4); }
      else { c.fillStyle = '#3a2a1e'; c.fillRect(sx - 10, 500, 70, 80); c.fillStyle = '#6a4a30'; c.fillRect(sx - 4, 506, 56, 20); }
      c.restore(); };
    S.overs.push(f); S.sfx('charge'); yield 10; S.sfx('swing'); yield n - 10; S.overs.splice(S.overs.indexOf(f), 1); };
  scene('e3_f_arrow', function* (S) {
    S.open('dunes', { fade: 26 }); S.bounds(950, 1700); S.music('calm'); const g = S.gy(1400), F = { y: g, flat: true };
    const wags = [{ x: 1010, n: 5 }, { x: 1134, n: 5 }]; caravan(S, g, wags); S.fog('#e0b888', 0.08); const wd = { a: 0.35, dir: -1 }; wind(S, wd);
    S.props([['rock', 1320, { w: 22, h: 10, z: -1.4 }], ['rubble', 1460, { w: 18, z: -1 }], ['rock', 1790, { w: 26, h: 12, z: -1.4, v: 6 }], ['barrel', 1810, { col: 'wood', z: -1.2 }], ['rock', 1640, { w: 16, h: 8, z: -1.3, v: 2 }]]);
    mileStone(S, 1370, '六');
    const tor = S.add('tor', Object.assign({ x: 1250, face: 1 }, F)), hart = S.add('hart', Object.assign({ x: 1076, face: 1, z: 0.3 }, F));
    const abbet = extra(S, 'abbet', 'kid', '阿贝特', Object.assign({ x: 1156, face: 1, z: 0.2 }, F)), kael = S.add('kael', Object.assign({ x: 1184, face: 1 }, F));
    const rook = S.add('rook', Object.assign({ x: 1130, face: 1, z: 0.3 }, F)), fenn = S.add('fenn', Object.assign({ x: 1212, face: 1 }, F));
    const walkers = [tor, hart, abbet, kael, rook, fenn], mv = { on: 1, v: 0.5 };
    S.fork(function* () { for (; ;) { if (mv.on) wags.forEach(w => { w.x += mv.v; }); yield 1; } });
    walkers.forEach(a => S.go(a, a.x + 400, 0.5, 'walk'));
    const stop = a => { S.go(a, a.x, 1, 'walk', 'idle'); };
    // the cask the arrow will find: the end of the top row of the second wagon; the jet of water; the tuft of hair
    const hit = { on: 0, x: 0, y: 0 }, jet = { a: 0 }, tuft = []; const ar = shot(S, { on: 0, x: 0, y: 0, d: -1, kind: 'arrow' });
    S.addDraw((c, cx, cy, t) => { if (!hit.on) return; const x = Math.round(hit.x - cx), y = Math.round(hit.y - cy); LN(c, '#d8d0b8', x, y, x + 18, y, 1); R(c, '#ffd23a', x + 16, y - 2, 4, 2); R(c, '#ffd23a', x + 16, y + 1, 4, 1); if (hit.hum > 0) R(c, '#ffffff', x + 10, y - 1 + ((t >> 1) % 2), 1, 1);
      if (jet.a > 0) { for (let i = 0; i < 26; i++) { const u = i / 26, px = x - 2 + u * 14 * jet.a, py = y + 1 + u * u * (g - hit.y); R(c, i % 3 ? '#8ad0ff' : '#dff4ff', px, py + ((t + i) % 2), 2, 1); } R(c, '#5a3a22', x + 8, Math.round(g - cy) - 1, Math.round(16 * jet.a), 2); } }, -0.7);
    S.addDraw((c, cx, cy) => { for (const p of tuft) { p.x += p.vx; p.y += p.vy; p.vy = Math.min(0.5, p.vy + 0.02); p.vx *= 0.98; if (p.y < g) R(c, '#f4f4f8', Math.round(p.x - cx), Math.round(p.y - cy), 1, 1); } }, 1);
    S.camSet(1140, g - 56, 1.5); S.place('灰烬路', '突袭后三里', 130); let HX = 0;
    const track = S.fork(function* () { for (; ;) { if (mv.on && !S.tweens.some(t => t.obj === S.cam)) S.cam.x += mv.v; yield 1; } });
    yield 90;
    S.frame([abbet, kael], { frames: 30, zmax: 2.4 }); yield 30;
    yield* say(S, abbet, '放电的时候……疼吗？', { shot: false, to: kael, push: 0 });
    yield* say(S, kael, '做错了才疼。', { shot: false, push: 0 });
    yield* say(S, abbet, '那你常做错吗？', { shot: false, push: 0 });
    S.frame([rook, abbet, kael], { frames: 24, zmax: 2.2 });
    yield* say(S, rook, '天天。', { shot: false, cps: 9, push: 0 });
    S.pose(kael, 'angry'); yield 10;
    // Fenn lifts his head. And stops walking
    S.frame([kael, fenn], { frames: 40, zmax: 2.2 }); yield 40; stop(fenn); S.pose(fenn, 'lookup'); yield 60;
    walkers.forEach(stop); mv.on = 0; yield 10; kael.face = 1;
    S.shot(fenn, 'close', 0, 4);
    yield* say(S, fenn, '鱼。', { shot: false, cps: 8, push: 0 });
    S.frame([kael, fenn], { frames: 0, zmax: 2.8 });
    yield* say(S, kael, '啥？', { shot: false, push: 0 });
    S.shot(fenn, 'close', 0, 4); S.pose(fenn, 'idle'); fenn.face = 1;
    yield* say(S, fenn, '油脂。盐。陈鱼。……弓油。', { shot: false, cps: 9, push: 0 });
    // there is nothing out there for a mile; and Fenn hits him in the chest like a falling wall
    S.frame([kael, fenn], { frames: 0, zmax: 2.6 }); S.pose(kael, 'point');
    S.fork(function* () { yield* say(S, kael, '那边一里地什么都没——', { shot: false, cps: 16, hold: -60, push: 0 }); });
    yield 36; yield* bowInsert(S, 30); fenn.face = -1; S.pose(fenn, 'dash'); S.sfx('dash'); yield* slide(fenn, kael.x + 12 - fenn.x, 5); S.pose(fenn, 'a4', 1); S.sfx('heavy');
    HX = wags[1].x + 23; S.speed = 0.35; S.speedLines(true, '#ffffff'); S.knock(kael, -16, 8, 18, 'fall'); ar.on = 1; ar.x = kael.x + 140; ar.y = kael.y - 37; S.tween(ar, { x: HX }, 14, 'lin'); S.sfx('swing');
    yield 9; for (let i = 0; i < 8; i++) tuft.push({ x: kael.x + 2, y: kael.y - 37, vx: (Math.random() - 0.6) * 0.8, vy: -0.3 - Math.random() * 0.3 }); yield 5;
    ar.on = 0; hit.on = 1; hit.x = HX; hit.y = g - 37; hit.hum = 1; S.sfx('heavy'); S.shake(4, 10); fx.spark(HX, g - 37, '#bfe8ff', 10, 2); jet.a = 1; S.speed = 1; S.speedLines(false); S.camSet(HX + 6, g - 36, 4.2); S.camTo(HX + 6, g - 36, 4.6, 50, 'lin');
    S.pose(kael, 'sit'); kael.face = 1; const K0 = kael.x; S.go(fenn, K0 + 70, 1.6, 'run', 'idle'); yield 50; fenn.face = 1;
    // he sits in the ruts; a hand to his head; a little tuft of white hair comes away in his fingers
    S.shot(kael, 'close', 0, 4); S.pose(kael, 'sit'); yield 50; S.emote(kael, '...', 50); yield 40;
    // Tor, faster than a man that size should move: the shield comes down between the boy and the ridge
    S.go(tor, K0 + 30, 3, 'run', 'guard'); S.sfx('dash'); S.frame([kael, P(K0 + 70, g)], { frames: 16, zmax: 2.4 }); yield* arrive(tor); tor.face = 1; S.pose(tor, 'guard'); S.sfx('block'); S.shake(3, 8); fx.dust(tor.x, g, 3, 1); yield 20;
    stop(hart); S.pose(hart, 'kneel'); hart.x = wags[1].x - 36; fenn.face = 1;
    face(S, tor, 6);
    yield* say(S, tor, '哪儿？', { shot: false, cps: 9, push: 0 });
    face(S, fenn, 0); S.pose(fenn, 'point');
    yield* say(S, fenn, '山脊。', { shot: false, cps: 9, pose: 'point' });
    S.frame([kael, tor, fenn], { frames: 0, zmax: 2.4 }); tor.face = 1;
    yield* say(S, tor, '那山脊在一里外。', { shot: false, pose: 'guard', keep: true });
    face(S, fenn, 0, 4.6); fenn.face = 1;
    yield* say(S, fenn, '嗯。', { shot: false, cps: 8, push: 0 });
    S.shot(hart, 'mid', 0, 0);
    yield* say(S, hart, '没人能从山脊那边射到这儿。', { shot: false, pose: 'kneel', keep: true });
    S.shot(fenn, 'close', 0, 0);
    yield* say(S, fenn, '有人能。', { shot: false, cps: 9 });
    // Tor, behind the shield, staring north: offended. Everything bounced off it all day; this one gave him no chance
    S.shot(tor, 'close', 0, 4); S.emote(tor, 'anger', 70); yield 80;
    // they wait. The water runs out of the cask. The wind blows. Nothing else comes
    S.cut([P(HX - 16, g), P(HX + 24, g)], { zmax: 2.8 }); S.tween(jet, { a: 0.3 }, 200, 'lin'); hit.hum = 0; yield 80;
    S.frame([kael, fenn], { frames: 0, zmax: 2.4 });
    yield* say(S, fenn, '她走了。', { shot: false, cps: 9 });
    yield* say(S, kael, '她？', { shot: false, pose: 'sit', keep: true });
    // no answer: Tor goes back to the head of the column; Fenn puts his face close to the arrow and breathes in
    S.go(tor, K0 + 170, 0.9, 'walk', 'idle'); S.go(fenn, HX + 24, 0.7, 'walk', 'idle'); S.shot(fenn, 'close', 40, 0); yield* arrive(fenn); fenn.face = -1; S.pose(fenn, 'idle'); yield 60;
    // he gets up on knees that have not heard the news, walks out into the open, and fills his chest
    S.frame([kael, P(K0 + 60, g)], { frames: 20, zmax: 2.4 }); yield* rise(S, kael); S.go(kael, K0 + 66, 0.7, 'walk', 'idle'); yield* arrive(kael); kael.face = 1;
    S.shot(kael, 'close', 0, 20); S.pose(kael, 'charge'); yield* MV.ep3.breath(S, kael); wd.a = 0.7; S.pose(kael, 'shout'); S.shake(4, 40); S.sfx('awaken');
    yield* say(S, kael, '你——没——射——中——！', { shot: false, pose: 'shout', cps: 10, push: 0 });
    S.pose(kael, 'idle'); S.go(fenn, K0 + 120, 0.8, 'walk', 'idle'); S.camSet(kael.x + 10, g - 80, 1.5); S.camTo(kael.x + 40, g - 86, 1.45, 120, 'lin'); yield 90; wd.a = 0.35;
    // from under a wagon, carefully
    S.go(rook, wags[1].x - 20, 2.4, 'run', 'prone'); rook.z = 0.6; yield 40; S.pose(rook, 'prone');
    S.shot(rook, 2.4, 0, 0); yield 10;
    yield* say(S, rook, '我们觉得……大家都该趴着。', { shot: false, pose: 'prone', keep: true });
    fenn.face = -1; S.frame([kael, fenn], { frames: 20, zmax: 2.4 });
    yield* say(S, kael, '我要让她知道。', { shot: false, to: fenn });
    yield* say(S, fenn, '她知道。', { shot: false, cps: 9 });
    // Hart gets up and looks at the yellow fletching; his calm face goes still in a different way
    yield* rise(S, hart); S.go(hart, HX - 10, 0.8, 'walk', 'idle'); S.frame([hart, P(HX + 18, g)], { frames: 60, zmax: 2.6 }); yield* arrive(hart); hart.face = 1; yield 20;
    xc(S, hart, 10, 5.2); S.pose(hart, 'reach');
    yield* say(S, hart, '射击廊的箭羽。哈尔西恩的。这是天上的箭。', { shot: false, pose: 'reach' });
    S.go(kael, HX + 46, 0.8, 'walk', 'idle'); S.frame([hart, kael], { frames: 40, zmax: 2.6 }); yield* arrive(kael); kael.face = -1;
    yield* say(S, kael, '天上的人，干嘛射我？', { shot: false, to: hart });
    S.shot(hart, 'close', 0, 4); hart.face = 1;
    yield* say(S, hart, '你说呢？', { shot: false, cps: 10, hold: 10 });
    // he pulls it: it fights him all the way out; the head is long and barbed. Not a killing head: a pinning one
    S.go(hart, HX - 40, 0.8, 'walk', 'idle'); S.go(kael, HX + 22, 0.6, 'walk', 'reach'); yield* arrive(kael); kael.face = -1; S.pose(kael, 'reach'); S.shot(kael, 'close', 0, -10); yield 30;
    yield* MV.ep3.pull(S, kael);   // (played: it fights him all the way out)
    hit.on = 0; jet.a = 1; S.sfx('swing'); fx.spark(HX, g - 37, '#bfe8ff', 14, 2); S.tween(jet, { a: 0 }, 60, 'lin'); kael.face = 1; S.pose(kael, 'idle');
    const ah = { on: 1, dx: 8, dy: 22 }; hold(S, kael, ah, 'arrowhead'); S.shot(kael, 'xclose', 0, 4); yield 50;
    yield* say(S, kael, '……这不是要命的。是要把我钉住。', { shot: false, cps: 11 });
    S.pose(kael, 'a2', 1); S.sfx('hit'); fx.spark(kael.x + 6, kael.y - 20, '#d8d0b8', 6, 1.5); yield 16; ah.on = 0; S.pose(kael, 'idle');
    yield* say(S, kael, '纪念品。', { shot: false, cps: 9 });
    // Hart watches the cask run dry, takes out the pencil, and looks at Tor
    const pp = { on: 1 }; hold(S, hart, pp, 'paper'); hart.face = 1; S.frame([hart, tor], { frames: 30, zmax: 2.2 });
    yield* say(S, hart, '碎了几桶？', { shot: false, to: tor });
    yield* say(S, tor, '三桶。', { shot: false, cps: 8 });
    S.shot(hart, 'close', 0, 4); S.pose(hart, 'think'); yield 80;
    yield* S.close(22);
  });

  // ================================================================== the ridge, a mile off: the other end of the arrow
  // through the spotter's glass: the caravan a mile off, the boy with his arms up, the shield as big as a door
  function glassView(S) {
    const st = { a: 0, mode: 'kael', t: 0 };
    S.overs.push(c => { if (st.a <= 0) return; st.t++; const t = st.t, jx = Math.round(Math.sin(t * 0.07) * 6), jy = Math.round(Math.cos(t * 0.05) * 4), cx = 960 + jx, cy = 520 + jy, r = 360;
      c.save(); c.globalAlpha = st.a; c.fillStyle = '#050304'; c.fillRect(0, 0, 1920, 1080); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip();
      const gr = c.createLinearGradient(0, cy - r, 0, cy + r); gr.addColorStop(0, '#f0b070'); gr.addColorStop(0.55, '#f8d8a0'); gr.addColorStop(0.56, '#c89058'); gr.addColorStop(1, '#a87040'); c.fillStyle = gr; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      const B = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(cx + x * 11, cy + y * 11, w * 11, h * 11); };
      // heat shimmer lines and the dune line
      for (let k = 0; k < 8; k++) B('rgba(255,240,210,0.35)', -45 + ((k * 13 + (t >> 2)) % 90), 6 + k * 3, 6, 0.25);
      if (st.mode === 'kael') {
        // a wagon of casks behind, the boy in front: white hair, red scarf, both arms up, shouting at the ridge
        B('#3a2414', -40, 2, 30, 6); for (let k = 0; k < 6; k++) { B('#1a0e08', -39 + k * 5, -3, 4, 5); B('#8a5a30', -38.5 + k * 5, -2.5, 3, 4); } B('#1a0e08', -36, 8, 4, 4); B('#1a0e08', -18, 8, 4, 4);
        const up = (t >> 4) % 2; B('#1a1410', -2, -10, 10, 25); B('#2a3a6a', -1, -2, 8, 9); B('#c8302a', -1, -3, 8, 2); B('#c8302a', 6, -3, 4, 6); B('#7a4a2a', 0, -9, 6, 6); B('#f4f4ff', -1, -11, 8, 3); B('#1a1410', 1, -7, 1, 1); B('#1a1410', 4, -7, 1, 1); B('#3a1010', 2, -5, 2, 1 + up);
        B('#7a4a2a', -3, -14 - up, 2, 9); B('#7a4a2a', 8, -14 - up, 2, 9); B('#3a2a20', 0, 7, 3, 8); B('#3a2a20', 4, 7, 3, 8);
      } else {
        // the shield, a door's worth of steel, planted in the sand; a grey wolf's ears beside it
        B('#0a0a12', -14, -16, 22, 30); B('#4a6a9a', -13, -15, 20, 28); B('#9ab8e0', -13, -15, 20, 2); B('#2a3a5a', -13, 11, 20, 2); B('#e0c060', -5, -3, 4, 4); for (let k = 0; k < 4; k++) B('#7a98c8', -11 + k * 5, -11, 1, 22);
        B('#1a1410', 10, -6, 10, 18); B('#8a8aa0', 11, -5, 8, 6); B('#8a8aa0', 11, -9, 2, 4); B('#8a8aa0', 17, -9, 2, 4); B('#c08aff', 13, -3, 1, 1); B('#c08aff', 16, -3, 1, 1);
      }
      c.restore(); c.globalAlpha = st.a;
      // the glass: a dark ring, cross hairs, a soft vignette
      c.strokeStyle = '#000'; c.lineWidth = 30; c.beginPath(); c.arc(cx, cy, r + 12, 0, Math.PI * 2); c.stroke(); c.strokeStyle = 'rgba(40,30,20,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - r, cy); c.lineTo(cx + r, cy); c.moveTo(cx, cy - r); c.lineTo(cx, cy + r); c.stroke();
      const vg = c.createRadialGradient(cx, cy, r * 0.6, cx, cy, r); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = vg; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; });
    return st;
  }
  scene('e3_g_ridge', function* (S) {
    S.open(surfaceSet(), { fade: 10 }); S.music('tension'); const g = S.set.ground, F = { y: g, flat: true }; S.fog('#e8c89a', 0.12); wind(S, { a: 0.5, dir: -1 });
    S.props([['rock', 70, { w: 30, h: 14, z: 1.2, v: 9 }], ['rock', 196, { w: 18, h: 8, z: -1 }]]);
    const yara = S.add('yara', Object.assign({ x: 120, face: 1, pose: 'kneel' }, F)), sp = extra(S, 'spotter', SPOT, '观测员', Object.assign({ x: 158, face: 1, pose: 'kneel' }, F));
    const gl = { on: 1, dx: 6, dy: 16 }; hold(S, sp, gl, 'glass'); const gv = glassView(S);
    S.camSet(140, g - 40, 2.6); S.camTo(136, g - 36, 2.8, 300, 'lin'); yield 30;
    yield* say(S, sp, '没中……你没中。', { shot: false, pose: 'kneel', keep: true, push: 0 });
    xc(S, yara, 4, 4.8); nameCard(S, yara, '总监署 · 射击廊的弓手', 170, '#c8d070'); S.camTo(S.cam.x, S.cam.y, 5.2, 110, 'lin'); yield 70;
    // the glass: the boy down there has both arms up
    gv.mode = 'kael'; S.tween(gv, { a: 1 }, 12, 'lin'); yield 14;
    yield* say(S, sp, '他在冲我们喊。', { shot: false, push: 0 });
    S.tween(gv, { a: 0 }, 12, 'lin'); yield 12;
    face(S, yara, 0, 4.4);
    yield* say(S, yara, '嗯。', { shot: false, pose: 'kneel', keep: true, cps: 8, push: 0 });
    face(S, sp, 0, 4.4); S.emote(sp, 'sweat', 50);
    yield* say(S, sp, '还能再来一箭吗——', { shot: false, pose: 'kneel', keep: true, cps: 16, push: 0 });
    S.shot(yara, 'close', 0, 0);
    yield* say(S, yara, '不能。', { shot: false, pose: 'kneel', keep: true, cps: 9, push: 0 });
    gv.mode = 'shield'; S.tween(gv, { a: 1 }, 12, 'lin'); yield 14;
    yield* say(S, yara, '他们在一块门板大的盾后面，狼也知道我们在哪。', { shot: false, push: 0 });
    S.tween(gv, { a: 0 }, 12, 'lin'); yield 12;
    S.shot(yara, 'close', 0, 0);
    yield* say(S, yara, '收拾。', { shot: false, pose: 'kneel', keep: true, cps: 8, push: 0 });
    gl.on = 0; yield* rise(S, yara); yara.face = -1; S.go(yara, 40, 0.8, 'walk'); S.go(sp, 60, 0.8, 'walk'); S.frame([yara, sp], { frames: 40, zmax: 2.4 }); yield 50;
    yield* S.close(12);
  });

  // ================================================================== the race to Mile Zero
  // Mile Zero's long porch: three steps, posts, a roof, the zero stone in front
  const PX0 = 1110, PX1 = 1250, PH = 7;
  function porch(S, g) {
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#1a120c', X(PX0 + 20), Y(g - 96), PX1 - PX0 - 10, 90); R(c, '#5a3e26', X(PX0 + 22), Y(g - 94), PX1 - PX0 - 14, 88); for (let x = PX0 + 26; x < PX1; x += 8) R(c, '#4a3220', X(x), Y(g - 94), 1, 88);
      R(c, '#1a1410', X(PX0 + 60), Y(g - 70), 28, 22); R(c, '#e8b85a', X(PX0 + 62), Y(g - 68), 24, 18); R(c, '#fff0c0', X(PX0 + 62), Y(g - 68), 24, 2); R(c, '#1a1410', X(PX0 + 73), Y(g - 68), 2, 18);
      R(c, '#0e0a08', X(PX0 + 100), Y(g - 60), 20, 54); R(c, '#3a2418', X(PX0 + 101), Y(g - 59), 18, 52); }, -1.6);
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#140e0a', X(PX0), Y(g - PH - 1), PX1 - PX0, PH + 1); R(c, '#8a6440', X(PX0), Y(g - PH), PX1 - PX0, 2); R(c, '#6a4a2e', X(PX0), Y(g - PH + 2), PX1 - PX0, PH - 2);
      for (let k = 0; k < 3; k++) { R(c, '#140e0a', X(PX0 - 8 - k * 6), Y(g - PH + 2 + k * 2) , 8, 2); R(c, '#9a7048', X(PX0 - 8 - k * 6), Y(g - PH + 2 + k * 2), 8, 1); }
      R(c, '#140e0a', X(PX0 + 14), Y(g - 104), PX1 - PX0 - 10, 8); R(c, '#7a5232', X(PX0 + 14), Y(g - 103), PX1 - PX0 - 10, 6); R(c, '#a07040', X(PX0 + 14), Y(g - 103), PX1 - PX0 - 10, 1);
      for (const x of [PX0 + 16, PX0 + 70, PX1 - 4]) { R(c, '#140e0a', X(x - 2), Y(g - 98), 5, 92); R(c, '#7a5232', X(x - 1), Y(g - 98), 3, 92); } }, -0.5);
  }
  // the road to Mile Zero
  function roadSet(S, g) {
    porch(S, g); mileStone(S, 236, '四'); mileStone(S, 470, '三'); mileStone(S, 690, '二'); mileStone(S, 900, '一'); mileStone(S, 1080, '零', { h: 34, w: 18, fs: 12 });
    S.props([['barrel', 1236, { col: 'wood', y: g - PH, z: -0.9 }], ['crate', 1222, { n: 2, y: g - PH, z: -1 }], ['lantern', 1134, { col: 'gold', h: 40, y: g - PH, z: -0.8 }], ['sign', 1180, { text: '长酒吧', vert: false, fs: 10, col: '#2a1e14', tc: '#ffd98a', h: 92, post: false, z: -0.4 }], ['rock', 560, { w: 20, h: 9, z: -1.2 }], ['rubble', 820, { w: 20, z: -1 }]]);
  }
  scene('e3_h1_bet', function* (S) {
    S.open('dunes', { fade: 12 }); S.bounds(150, 1290); S.music('home'); const g = S.gy(700), F = { y: g, flat: true }, P0 = { y: g - PH, flat: true }; S.fog('#e0b888', 0.06);
    roadSet(S, g);
    const kael = S.add('kael', Object.assign({ x: 200, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 172, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 148, face: 1 }, F));
    const tarn = S.add('tarn', Object.assign({ x: 60, face: 1 }, F));
    const jog = { on: 0 }; S.fork(function* () { for (let i = 0; ; i++) { if (jog.on) S.pose(tarn, 'run', (i >> 3) % 4); yield 1; } });
    S.camSet(220, g - 52, 1.8); S.place('往零里去', '第四里石', 120);
    S.go(rook, 212, 0.7, 'walk', 'idle'); S.go(fenn, 186, 0.7, 'walk', 'idle'); yield* S.walk(kael, 266, 0.7, 'walk'); S.pose(kael, 'lookup'); yield 30; S.pose(kael, 'idle');
    // a steady beat on the hard road, quick and even, like a clock with feet
    S.fork(function* () { for (let i = 0; i < 14; i++) { S.sfx('blip', 900); yield 9; } });
    S.go(tarn, 318, 2.4, 'run'); S.frame([kael, P(318, g)], { frames: 50, zmax: 2.2 }); yield* arrive(tarn); tarn.face = -1; jog.on = 1;
    // face to face, one at a time (no line-up at the stone)
    face(S, tarn, 6, 5.2);
    yield* say(S, tarn, '白头发。红围巾。就是你。', { shot: false, to: kael });
    xc(S, kael, 6, 5.2); S.pose(kael, 'think');
    yield* say(S, kael, '谁？', { shot: false, cps: 10, push: 0 });
    face(S, tarn, 6, 5.2);
    yield* say(S, tarn, '天上在射的那个小子。你在杰克斯的墙上，值四十桶。', { shot: false });
    xc(S, kael, 4, 6.0); S.emote(kael, '!', 40);
    yield* say(S, kael, '四十？！', { shot: false, pose: 'shock', cps: 16, push: 0 });
    xc(S, rook, 4, 5.4);
    yield* say(S, rook, '我们比这值钱。', { shot: false, pose: 'cross' });
    face(S, tarn, 6, 5.2); nameCard(S, tarn, '邮差 · 跑邮路的', 160, '#7ab8ff');
    yield* say(S, tarn, '没人悬赏你们。……塔恩。我跑邮路。', { shot: false });
    S.frame([kael, tarn], { frames: 16, zmax: 3.0 });
    yield* say(S, tarn, '比一场。先到杰克斯门廊的赢。输的请客。', { shot: false, pose: 'point', after: 'idle' });
    xc(S, fenn, 6, 5.2);
    yield* say(S, fenn, '我下注。', { shot: false, cps: 9, push: 0 });
    xc(S, kael, -4, 5.2); S.pose(kael, 'cheer');
    yield* say(S, kael, '谢了。', { shot: false, to: fenn, push: 0 }); S.pose(kael, 'idle');
    xc(S, fenn, 6, 5.6); fenn.face = 1;
    yield* say(S, fenn, '押他。', { shot: false, pose: 'point', cps: 9, push: 0 });
    xc(S, kael, -4, 6.0); kael.face = -1;
    yield* say(S, kael, '芬恩！', { shot: false, pose: 'angry', cps: 16, push: 0 });
    S.frame([fenn, kael], { frames: 0, zmax: 3.0 });
    yield* say(S, fenn, '他跑邮路。你跑嘴。', { shot: false }); kael.face = 1;
    // all of the Rooks come out to do it, lined up along the road, see-through and solemn
    const rs = []; for (let i = 0; i < 3; i++) { const a = clone(S, 'rr' + i, 104 + i * 30, Object.assign({ alpha: 0, z: -0.4 - i * 0.01, face: 1 }, F)); rs.push(a); S.fork(function* () { yield i * 4; S.tween(a, { alpha: 0.62 }, 10, 'lin'); }); }
    S.sfx('tele'); S.frame([rs[0], rook], { frames: 30, zmax: 2.2 }); yield 40;
    yield* say(S, rook, '我们押凯尔。所有鲁克。全押凯尔。', { shot: false });
    face(S, tarn, 6, 5.2);
    yield* say(S, tarn, '押什么？', { shot: false, to: rook, push: 0 });
    xc(S, rook, 4, 5.6);
    yield* say(S, rook, '我们的靴子。', { shot: false, cps: 10, push: 0 });
    // all the same pair of boots; he grins for the first time, and it takes ten years off him
    face(S, tarn, 6, 5.2); S.pose(tarn, 'cheer'); jog.on = 0; S.camTo(S.cam.x, S.cam.y, 5.4, 80, 'lin'); yield 40; jog.on = 1;
    yield* say(S, tarn, '从石头起跑。想走就走。', { shot: false, push: 0 });
    // the start line: two pairs of feet beside the stone, low; then he goes at once, with a crack of light under his feet
    jog.on = 0; kael.face = 1; tarn.face = 1; tarn.x = 250; kael.x = 280; S.pose(tarn, 'run', 0); S.pose(kael, 'charge');
    S.camSet(266, g - 12, 4.4); S.camTo(266, g - 26, 3.4, 40, 'io'); S.aura(kael, GOLD, 30); S.sfx('charge'); yield 26; S.emote(tarn, '...', 20); yield 20;
    yield* S.close(8);
  });
  // (played: the race, js/story/ch03-stage.js)
  scene('e3_h2_porch', function* (S) {
    S.open('dunes', { fade: 12 }); S.bounds(150, 1290); S.music('home'); const g = S.gy(700), F = { y: g, flat: true }, P0 = { y: g - PH, flat: true }; S.fog('#e0b888', 0.06);
    roadSet(S, g);
    const kael = S.add('kael', Object.assign({ x: 1030, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: PX0 - 330, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: PX0 - 300, face: 1 }, F));
    const tarn = S.add('tarn', Object.assign({ x: PX0 + 66, face: -1 }, F));
    tarn.y = g - PH; const rs = []; for (let i = 0; i < 3; i++) rs.push(clone(S, 'rr' + i, PX0 - 360 - i * 30, Object.assign({ z: -0.4 - i * 0.01, face: 1 }, F)));
    const jog = { on: 1 }; S.fork(function* () { for (let i = 0; ; i++) { if (jog.on) S.pose(tarn, 'run', (i >> 3) % 4); yield 1; } }); let dk = 0;
    S.shot(tarn, 'mid', 0, -20); yield 50;
    // a long time afterwards
    S.cut([kael, tarn], { zmax: 2 }); S.emote(kael, 'sweat', 120); yield 10;
    while (kael.x < PX0 + 24) { kael.x += 0.6; dk += 0.6; S.pose(kael, 'walk', Math.floor(dk / 4) % 8); kael.y = g - Math.min(PH, Math.max(0, (kael.x - PX0 + 12) * 0.5)); yield 1; }
    kael.y = g - PH; S.pose(kael, 'fallen'); kael.face = 1; S.sfx('land'); jog.on = 0; S.pose(tarn, 'idle'); tarn.face = -1;
    S.frame([kael, tarn], { frames: 30, zmax: 2.6 }); yield 30; S.pose(kael, 'sit'); S.emote(kael, 'sweat', 80); yield 10;
    yield* say(S, tarn, MV.finishLine('tarn', 0), { shot: false });
    yield* say(S, kael, '你……是个骗子。', { shot: false, pose: 'sit', keep: true, cps: 10 });
    yield* say(S, tarn, '我说了，我跑邮路。', { shot: false, pose: 'cross' });
    S.shot(kael, 'close', 0, 10);
    yield* say(S, kael, '你没说你是路做的。', { shot: false, pose: 'sit', keep: true });
    S.shot(tarn, 'close', 0, -4);
    yield* say(S, tarn, MV.finishLine('tarn', 2), { shot: false });
    // Fenn up the steps, not hurrying, and a long string of Rooks behind him, all of them in their socks
    fenn.x = PX0 - 120; rook.x = PX0 - 146; fenn.face = 1; rook.face = 1; rs.forEach((a, i) => { a.x = PX0 - 176 - i * 30; a.face = 1; a.alpha = 0.62; });
    S.frame([P(PX0 - 150, g), kael], { frames: 30, zmax: 1.7 });
    S.go(fenn, PX0 + 8, 0.7, 'walk'); S.go(rook, PX0 - 18, 0.7, 'walk'); rs.forEach((a, i) => S.go(a, PX0 - 50 - i * 30, 0.7, 'walk')); yield 120;
    // straight in through the door: no fade
    S.sfx('gate'); S.sub = null;
  });

  // ================================================================== Mile Zero: the Long Bar
  // a counter made of one girder off one of Aurelia's fallen pylons, a hundred paces long; the far end so far it is dim
  const LAMPS = [70, 150, 230, 310, 390, 470, 550, 630, 710];
  function longBar(S, g, st) {
    st.flick = 0; st.amber = 0; st.ax = 0;
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#1a100a', 0, 0, 480, 270);
      // the back wall: planks, a beam, the windows onto the dunes at dusk, a line of white along the edge of the sky
      R(c, '#3a2416', X(0), Y(g - 170), 760, 170); for (let x = 0; x < 760; x += 9) R(c, '#2e1c10', X(x), Y(g - 170), 1, 170); for (let y = g - 160; y < g; y += 37) R(c, '#2a1a0e', X(0), Y(y), 760, 1);
      R(c, '#140c06', X(0), Y(g - 176), 760, 10); R(c, '#5a3a22', X(0), Y(g - 175), 760, 2);
      for (const wx of [118, 520]) { const x = X(wx), y = Y(g - 120); R(c, '#100a06', x - 2, y - 2, 48, 36);
        for (let k = 0; k < 32; k++) { const u = k / 32; R(c, u < 0.4 ? '#2a3a6a' : u < 0.7 ? '#6a5a8a' : '#d88a5a', x, y + k, 44, 1); }
        R(c, '#f4f4ff', x, y + 19, 44, 1); R(c, '#3a2a3a', x, y + 22, 44, 10); for (let k = 0; k < 44; k += 2) R(c, '#4a3a4a', x + k, y + 22 - Math.round(2 + Math.sin(k * 0.3 + wx) * 2), 2, 3);
        R(c, '#100a06', x + 21, y, 2, 32); R(c, '#100a06', x, y + 15, 44, 2); }
      // shelves of bottles behind the keeper
      for (const sy of [g - 96, g - 70]) { R(c, '#140c06', X(250), Y(sy), 160, 4); R(c, '#6a4a2a', X(250), Y(sy), 160, 1); for (let k = 0; k < 15; k++) { const bx = X(256 + k * 10), cols = ['#3a6a3a', '#8a3a2a', '#c8a03a', '#3a4a7a', '#7a5a3a']; R(c, '#0a0806', bx - 1, Y(sy) - 13, 6, 13); R(c, cols[k % 5], bx, Y(sy) - 12, 4, 12); R(c, '#e8e0c8', bx, Y(sy) - 12, 1, 6); R(c, '#2a1a10', bx + 1, Y(sy) - 16, 2, 4); } }
      // a hundred faded papers, and a newer one with a single tack
      for (let k = 0; k < 14; k++) { const px = 420 + (k * 37) % 110, py = g - 140 + (k * 23) % 50; R(c, '#7a6a4a', X(px), Y(py), 14, 18); R(c, '#9a8a64', X(px), Y(py), 14, 2); R(c, '#5a4a34', X(px + 2), Y(py + 5), 9, 1); R(c, '#5a4a34', X(px + 2), Y(py + 8), 7, 1); }
      R(c, '#0a0806', X(444), Y(g - 122), 24, 30); R(c, st.noticeOff ? '#3a2416' : '#e8e0c8', X(445), Y(g - 121), 22, 28); if (!st.noticeOff) { R(c, '#1a1410', X(448), Y(g - 118), 16, 3); R(c, '#f4f4f8', X(451), Y(g - 112), 10, 4); R(c, '#c89a6a', X(452), Y(g - 108), 8, 7); R(c, '#1a1410', X(448), Y(g - 99), 16, 1); R(c, '#1a1410', X(448), Y(g - 96), 12, 1); R(c, '#b02a2a', X(455), Y(g - 122), 2, 2); }
      // the door at the near end
      R(c, '#0a0604', X(18), Y(g - 70), 34, 70); R(c, '#4a2e1a', X(20), Y(g - 68), 30, 68); R(c, '#e8b85a', X(26), Y(g - 60), 8, 12); R(c, '#c8a060', X(46), Y(g - 34), 2, 3);
      // the floor
      R(c, '#2a1a0e', X(0), Y(g), 760, 60); for (let x = 0; x < 760; x += 14) R(c, '#1e1208', X(x), Y(g), 1, 60); R(c, '#4a3020', X(0), Y(g), 760, 1);
    }, -50);
    // the lamps over the counter: they flicker when the storm runs along the girder
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      LAMPS.forEach((lx, i) => { const off = st.flick > 0 && ((t >> 1) + i * 3) % 4 === 0, y = Y(g - 104); LN(c, '#140c06', X(lx), Y(g - 176), X(lx), y, 1); R(c, '#140c06', X(lx) - 4, y, 9, 7); R(c, off ? '#4a3420' : '#ffd27a', X(lx) - 3, y + 1, 7, 5);
        if (!off) { c.globalCompositeOperation = 'lighter'; soft(c, X(lx), y + 4, 46, '#ffc070', 0.28 * (lx > 560 ? 0.6 : 1)); soft(c, X(lx), Y(g - 20), 40, '#ffb060', 0.08); c.globalCompositeOperation = 'source-over'; } });
    }, -1.5);
    // the girder: grey-gold Sky metal, a flange on top, a web of rivets, on trestles (waist high: the keeper stands behind it)
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), x0 = X(60), w = 700;
      for (let k = 0; k < 6; k++) { const lx = X(100 + k * 120); R(c, '#140c06', lx - 2, Y(g - 8), 5, 8); R(c, '#5a3a22', lx - 1, Y(g - 8), 3, 8); LN(c, '#3a2414', lx - 7, Y(g), lx, Y(g - 7), 1); LN(c, '#3a2414', lx + 7, Y(g), lx, Y(g - 7), 1); }
      R(c, '#0e0c08', x0, Y(g - 21), w, 14); R(c, '#9a8a5a', x0, Y(g - 20), w, 3); R(c, '#d8c890', x0, Y(g - 20), w, 1); R(c, '#7a6c44', x0 + 2, Y(g - 17), w - 4, 6); R(c, '#9a8a5a', x0, Y(g - 11), w, 3); R(c, '#5a4e30', x0, Y(g - 9), w, 1);
      for (let x = 6; x < w; x += 8) { R(c, '#c8b880', x0 + x, Y(g - 15), 1, 1); R(c, '#4a4028', x0 + x + 1, Y(g - 14), 1, 1); }
      if (st.amber > 0) { const L = Math.round(st.amber * (w - (st.ax - 60))); for (let i = 0; i < L; i += 2) { const xx = X(st.ax) + i; if (xx > x0 + w) break; R(c, ((i + t) % 6) < 3 ? '#fff6c8' : '#ffb040', xx, Y(g - 20) + ((i >> 3) % 2), 2, 1); } c.globalCompositeOperation = 'lighter'; soft(c, X(st.ax) + L, Y(g - 19), 10, '#ffb040', 0.6); c.globalCompositeOperation = 'source-over'; }
    }, 0.3);
    // stools in front of the counter
    S.addDraw((c, cx, cy) => { for (const sx of st.stools) { const x = Math.round(sx - cx), y = Math.round(g - cy); R(c, '#140c06', x - 6, y - 12, 13, 3); R(c, '#7a5232', x - 5, y - 12, 11, 2); R(c, '#140c06', x - 1, y - 10, 3, 10); R(c, '#5a3a22', x, y - 10, 1, 10); R(c, '#140c06', x - 4, y - 1, 9, 1); } }, 0.45);
    // the far end, dim
    S.addDraw((c, cx, cy) => { const x = Math.round(560 - cx), gr = c.createLinearGradient(x, 0, x + 180, 0); gr.addColorStop(0, 'rgba(10,6,4,0)'); gr.addColorStop(1, 'rgba(10,6,4,0.6)'); c.fillStyle = gr; c.fillRect(x, 0, 480, 270); }, 3);
    return st;
  }
  // a full-screen card close-up drawn in full resolution: the notice, the cards on the girder, the tab book
  function closeup(S) {
    const st = { a: 0, kind: null, n: 0, deal: [] };
    S.overs.push(c => { if (st.a <= 0) return; c.globalAlpha = st.a;
      if (st.kind === 'notice') { c.fillStyle = '#2a1a0e'; c.fillRect(0, 0, 1920, 1080); for (let x = 0; x < 1920; x += 60) { c.fillStyle = '#24160c'; c.fillRect(x, 0, 4, 1080); }
        c.fillStyle = '#d8ccae'; c.fillRect(620, 90, 680, 900); c.fillStyle = '#e8dec4'; c.fillRect(630, 100, 660, 880); c.fillStyle = '#b02a2a'; c.fillRect(950, 80, 20, 20);
        MV.txt(c, '通缉', 960, 210, 110, '#1a1410', { ls: 30 }); MV.txt(c, '逃脱实验体 · 雷裂缝', 960, 320, 46, '#1a1410'); MV.txt(c, '危险 · 报告总监署', 960, 380, 38, '#3a2a20');
        // the drawing: a boy with white hair, a scarf, and a face like an angry turnip
        c.fillStyle = '#7a3a6a'; c.beginPath(); c.ellipse(960, 610, 110, 125, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#e8d8e0'; c.beginPath(); c.ellipse(960, 650, 92, 90, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f8f8ff'; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(960 + k * 24 - 18, 520); c.lineTo(960 + k * 30, 430 - Math.abs(k) * 6); c.lineTo(960 + k * 24 + 18, 520); c.fill(); }
        c.fillStyle = '#1a1410'; c.fillRect(905, 610, 30, 10); c.fillRect(985, 610, 30, 10); c.fillRect(900, 596, 40, 6); c.fillRect(980, 596, 40, 6); c.fillRect(930, 690, 60, 8);
        c.fillStyle = '#c8302a'; c.fillRect(860, 735, 200, 34); c.fillRect(1030, 760, 34, 80);
        MV.txt(c, '赏：水四十桶', 960, 900, 56, '#8a1a1a'); }
      else if (st.kind === 'cards') { c.fillStyle = '#4a4030'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#8a7a52'; c.fillRect(0, 260, 1920, 620); c.fillStyle = '#b8a878'; c.fillRect(0, 260, 1920, 10);
        for (let x = 40; x < 1920; x += 90) { c.fillStyle = '#c8b880'; c.fillRect(x, 850, 8, 8); }
        ['天空', '地表', '深线'].forEach((lab, p) => { const x0 = 300 + p * 560; MV.txt(c, lab, x0 + 165, 196, 64, p === 2 ? '#ffd27a' : '#f0e8d0', { ls: 10 });
          c.fillStyle = '#1a1410'; c.fillRect(x0 + 116, 236, 98, 148); c.fillStyle = '#2a3a7a'; c.fillRect(x0 + 120, 240, 90, 140); c.fillStyle = '#4a5a9a'; for (let k = 0; k < 4; k++) c.fillRect(x0 + 128 + k * 20, 248, 8, 124);
          const hand = st.deal[p] || []; hand.forEach((card, i) => { const x = x0 - 60 + i * 150, y = 420; c.fillStyle = '#1a1410'; c.fillRect(x - 4, y - 4, 146, 228); c.fillStyle = '#f4eedc'; c.fillRect(x, y, 138, 220);
            const red = card[1] === 'h' || card[1] === 'd'; MV.txt(c, card[0], x + 69, y + 80, 84, red ? '#b02a2a' : '#1a1410'); MV.txt(c, card[1] === 'h' ? '♥' : card[1] === 'd' ? '♦' : card[1] === 's' ? '♠' : '♣', x + 69, y + 170, 80, red ? '#b02a2a' : '#1a1410'); }); }); }
      else if (st.kind === 'book') { c.fillStyle = '#1a100a'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#d8ccae'; c.fillRect(380, 120, 1160, 840); c.fillStyle = '#c4b898'; for (let y = 230; y < 940; y += 80) c.fillRect(430, y, 1060, 3);
        const L = ['凯尔', '塔恩的水，一杯', '账：未结']; for (let i = 0; i < Math.min(st.n, 3); i++) MV.txt(c, L[i], 960, 300 + i * 200, i === 0 ? 110 : 64, i === 2 ? '#8a1a1a' : '#2a1a10', { ls: 8 }); }
      c.globalAlpha = 1; });
    return st;
  }
  // a painting full screen for a moment: the Crater's painting lives outside /art, so this one draws by source
  const plateSrc = function* (S, src, frames, o) { o = o || {}; const im = MV.img(src), st = { a: 0, t: 0 }; const f = c => { st.t++; if (!im.complete || !im.naturalWidth) return; const z = 1 + 0.08 * st.t / frames, w = im.naturalWidth / z, h = im.naturalHeight / z; c.globalAlpha = st.a; c.imageSmoothingEnabled = true; c.drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) * (o.py == null ? 0.5 : o.py), w, h, 0, 0, 1920, 1080); c.imageSmoothingEnabled = false; c.globalAlpha = 1; };
    S.overs.push(f); S.tween(st, { a: 1 }, 24, 'lin'); yield frames - 24; S.tween(st, { a: 0 }, 24, 'lin'); yield 24; S.overs.splice(S.overs.indexOf(f), 1); };
  MV.img(MV.srcOf ? MV.srcOf('crater') : '/assets/source/vs_crater.png');

  scene('e3_i_bar', function* (S) {
    S.open('market', { fade: 5 }); S.bounds(10, 720); S.music('home'); const g = S.gy(360), F = { y: g, flat: true };
    const bar = longBar(S, g, { stools: [356, 470, 504, 600, 680] });
    const cu = closeup(S);
    const jax = S.add('jax', Object.assign({ x: 334, face: 1, z: 0 }, F));
    const kael = S.add('kael', Object.assign({ x: 60, face: 1, z: 0.6 }, F)), tarn = S.add('tarn', Object.assign({ x: 36, face: 1, z: 0.62 }, F)), rook = S.add('rook', Object.assign({ x: 14, face: 1, z: 0.64 }, F)), fenn = S.add('fenn', Object.assign({ x: -6, face: 1, z: 0.66 }, F));
    const far = [['f1', 'marlo', 600], ['f2', 'bookie', 640], ['f3', 'odile', 690]].map(([id, sh, x], i) => extra(S, id, sh, '酒客', Object.assign({ x, face: i % 2 ? 1 : -1, z: 0.5 }, F)));
    const cards = { on: 1, dx: 8, dy: 24 }; hold(S, jax, cards, 'cards');
    const cup = { on: 0, x: 0 }; S.addDraw((c, cx, cy, t) => { if (!cup.on) return; const x = Math.round(cup.x - cx), y = Math.round(g - 21 - cy); R(c, '#141418', x - 3, y - 7, 7, 7); R(c, '#9aa4ae', x - 2, y - 6, 5, 5); R(c, '#e0f4ff', x - 2, y - 6, 1, 5); for (let i = 0; i < 2; i++) R(c, rgba('#e0f0ff', 0.5), x - 1 + i * 3, y - 10 - ((t >> 2) + i * 3) % 6, 1, 1); }, 0.35);
    S.camSet(300, g - 70, 1.15); S.camTo(330, g - 60, 1.3, 300, 'lin'); S.place('零里 · 长酒吧', '傍晚', 140);
    S.go(kael, 374, 0.8, 'walk'); tarn.x = 80; rook.x = 104; S.go(tarn, 406, 1.0, 'walk'); S.go(rook, 438, 1.0, 'walk'); S.go(fenn, 96, 0.6, 'walk', 'sit'); yield 100;
    S.frame([jax, kael], { frames: 50, zmax: 2.6 }); yield* arrive(kael); yield* arrive(tarn); yield* arrive(rook); [kael, tarn, rook].forEach(a => { a.face = -1; }); fenn.face = 1;
    nameCard(S, jax, '零里 · 长酒吧的掌柜', 170, '#e0a060');
    yield* say(S, jax, '随便坐。凳子有一百一十二张。', { shot: false, to: kael });
    // the notice on the wall: ESCAPED SUBJECT. And a face like an angry turnip
    S.camSet(456, g - 96, 3.2); yield 40; cu.kind = 'notice'; S.tween(cu, { a: 1 }, 16, 'lin'); yield 90; S.tween(cu, { a: 0 }, 14, 'lin'); yield 14;
    face(S, kael, 0);
    yield* say(S, kael, '……那不是我。', { shot: false });
    face(S, jax, 6); jax.face = -1; yield 16; jax.face = 1; yield 10; S.pose(jax, 'point');
    yield* say(S, jax, '画得不如你本人。头发更白。', { shot: false, pose: 'point' });
    // a tin cup, beaded on the outside, set down in front of the runner
    S.pose(jax, 'offer'); cup.on = 1; cup.x = 398; S.sfx('land'); yield 16; S.pose(jax, 'idle');
    yield* say(S, jax, '头发缺了一撮。谁给你分的头路？', { shot: false });
    yield* say(S, kael, '黄羽毛的，一里外。芬恩推了我一把。', { shot: false });
    face(S, jax, 6);
    yield* say(S, jax, '我信你，伙计。我只是不信她。', { shot: false });
    face(S, kael, 0);
    yield* say(S, kael, '我不是实验体。我没逃。我是从天上掉下来的。', { shot: false, pose: 'point', after: 'idle' });
    S.camSet((jax.x + kael.x) / 2, g - 32, 3.6);
    yield* say(S, jax, '谁不是掉下来的，伙计。……瓦拉。跟你一样。有人落得软点。', { shot: false });
    // he cuts the deck into three piles on the girder, the way other men breathe
    S.music('lore'); cu.kind = 'cards'; cu.deal = [[], [], []]; S.tween(cu, { a: 1 }, 16, 'lin'); yield 24;
    yield* say(S, jax, '三层。天空。地表。深线。互相恨，你也看出来了。', { shot: false, push: 0 });
    S.tween(cu, { a: 0 }, 14, 'lin');
    S.fork(function* () { yield* S.plate('world', 170, { z0: 1.02, z1: 1.1 }); yield* S.plate('surface_fire', 140, { z0: 1, z1: 1.08 }); yield* plateSrc(S, MV.srcOf ? MV.srcOf('crater') : '/assets/source/vs_crater.png', 130); });
    yield 30;
    yield* say(S, jax, '九十六年前打完仗，三层签了契约。分水，分电，不再打仗。', { shot: false, push: 0 });
    yield* say(S, jax, '账每年在石碗算一次：三层大比，每层出三个。赢的拿一年的水。', { shot: false, push: 0 });
    // he deals: a king, a knight, a queen; a ten, a knight, an ace
    S.frame([jax, kael], { frames: 0, zmax: 2.6 }); cu.kind = 'cards'; S.tween(cu, { a: 1 }, 14, 'lin'); yield 16;
    for (const [p, cd] of [[0, ['K', 's']], [0, ['J', 'h']], [0, ['Q', 'd']], [1, ['10', 'c']], [1, ['J', 's']], [1, ['A', 'h']]]) { cu.deal[p].push(cd); S.sfx('blip', 700); yield 14; }
    yield* say(S, jax, '天空赢。有些年，地表赢。水往下流，话留在上头。', { shot: false, push: 0 });
    // three off the Deepline pile, slowly, one by one
    for (const cd of [['2', 's'], ['3', 'c'], ['2', 'h']]) { yield 36; cu.deal[2].push(cd); S.sfx('blip', 400); }
    yield 50;
    S.tween(cu, { a: 0 }, 14, 'lin'); yield 14;
    face(S, kael, -4); S.music('calm');
    yield* say(S, kael, '牌做了手脚。', { shot: false });
    face(S, jax, 6);
    yield* say(S, jax, '牌没问题。是派谁去。深线派的，是挨了一年揍还站着的人。', { shot: false });
    // Rook stands very straight; only one of him says it
    face(S, rook, 0); yield 24;
    yield* say(S, rook, '去年派了三个。抬回来的。', { shot: false, cps: 11 });
    S.pose(jax, 'headdown'); xc(S, rook, 2, 6.0); S.camTo(S.cam.x, S.cam.y, 6.4, 200, 'lin'); S.pose(rook, 'headdown');
    yield* say(S, jax, '我知道。我看了。……对不起，灯笼。', { shot: false, cps: 11, push: 0 }); S.pose(rook, 'idle'); S.pose(jax, 'idle');
    // the girder is cold; a thread of amber runs out from under his palm, and every lamp on the Long Bar flickers at once
    face(S, kael, -6, 5); S.music('silence'); yield 50; S.pose(kael, 'reach'); yield* MV.ep3.girder(S, kael, g);   // (played)
    bar.ax = kael.x - 10; S.sfx('zap'); S.tween(bar, { amber: 1 }, 80, 'lin'); bar.flick = 1; S.music('resolve');
    S.camSet(430, g - 60, 1.3); S.camTo(520, g - 60, 1.35, 90, 'lin'); yield 40; far.forEach(a => { a.face = -1; S.emote(a, '!', 40); }); yield 52; bar.flick = 0; S.tween(bar, { amber: 0 }, 30, 'lin');
    S.pose(kael, 'idle'); xc(S, kael, -10, 7.0); S.camTo(S.cam.x, S.cam.y - 2, 7.6, 240, 'lin'); S.aura(kael, GOLD, 40); S.fork(function* () { for (let i = 0; i < 5; i++) { fx.spark(kael.x - 8, kael.y - 20, GOLD, 3, 1); yield 14; } });
    yield* say(S, kael, '那就赢一次。', { shot: false, cps: 9, hold: 20, push: 0 });
    // nobody laughs. He looks at him the way a man looks at a card he did not expect to be dealt
    xc(S, jax, -4, 5.6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 160, 'lin'); yield 50;
    yield* say(S, jax, '……一次。', { shot: false, cps: 7, push: 0 });
    face(S, kael, 0, 4.6);
    yield* say(S, kael, '就一次。看他们怎么办。', { shot: false, pose: 'talk' });
    S.pose(jax, 'offer'); xc(S, jax, -4, 5.0); yield 16; S.pose(jax, 'idle');
    yield* say(S, jax, '那你得有三个人。', { shot: false, push: 0 });
    xc(S, kael, -10, 5.2); kael.face = 1; S.pose(kael, 'point');
    yield* say(S, kael, '我。还有鲁克——', { shot: false, to: rook, push: 0 }); S.pose(kael, 'idle');
    xc(S, rook, 4, 5.8); S.pose(rook, 'headdown');
    yield* say(S, rook, '我们人很多……战士不多。', { shot: false, push: 0 }); S.pose(rook, 'idle');
    kael.face = -1; xc(S, kael, 0, 6.4); S.pose(kael, 'headdown'); yield 20; S.pose(kael, 'idle');
    yield* say(S, kael, '……那我有一个。', { shot: false, cps: 10, push: 0 });
    // tight on the two of them across the girder
    S.camSet((jax.x + kael.x) / 2, g - 30, 3.9); S.camTo((jax.x + kael.x) / 2, g - 30, 4.2, 260, 'lin'); S.pose(jax, 'point');
    yield* say(S, jax, '再找两个深线的。', { shot: false, push: 0, pose: 'point' });
    face(S, jax, 6, 4.8); S.pose(jax, 'headdown');
    yield* say(S, jax, '没别人会替深线打。从来没有。', { shot: false, push: 0, pose: 'headdown' });
    face(S, kael, 0); S.pose(kael, 'lookup');
    yield* say(S, jax, '往北，地图到头，有个不存在的村子。地表的队长住那儿。……反正你要去。', { shot: false, name: MV.nameOf('jax'), push: 0 });
    // he pulls the notice off the wall, tack and all, folds it in four, holds it out
    S.go(jax, 300, 0.8, 'walk', 'reach'); S.frame([jax, P(456, g)], { frames: 24, zmax: 2.4 }); yield* arrive(jax); jax.face = 1; S.pose(jax, 'reach'); yield 16; bar.noticeOff = 1; S.sfx('swing'); yield 16;
    S.go(jax, 334, 0.8, 'walk', 'offer'); yield* arrive(jax); jax.face = 1; S.pose(jax, 'offer'); S.frame([jax, kael], { frames: 16, zmax: 2.8 });
    yield* say(S, jax, '留着。等你当了冠军，我要你签名。', { shot: false, pose: 'offer', after: 'idle' });
    S.pose(kael, 'reach'); yield 16; S.pose(kael, 'idle');
    face(S, tarn, 0);
    yield* say(S, tarn, '他还欠我一杯。', { shot: false, pose: 'point', after: 'idle' });
    // the greasy book by the till: a fresh page
    cu.kind = 'book'; cu.n = 0; S.tween(cu, { a: 1 }, 16, 'lin'); yield 24; for (let i = 1; i <= 3; i++) { cu.n = i; S.sfx('blip', 500 + i * 90); yield 45; }
    yield* say(S, jax, '地表上，人人都欠着谁。欢迎来零里。', { shot: false, push: 0 });
    S.tween(cu, { a: 0 }, 16, 'lin'); yield 16;
    // outside, the wind has dropped: the road north, and far along the edge of the sky, a line of white
    kael.x = 176; kael.face = -1; S.pose(fenn, 'idle'); fenn.x = 112; fenn.face = 1; S.camSet(144, g - 70, 2.5); S.camTo(144, g - 66, 2.7, 200, 'lin'); yield 50;
    yield* say(S, fenn, '雪。', { shot: false, cps: 8 });
    yield* say(S, kael, '地表上有雪？', { shot: false });
    S.frame([fenn, kael], { frames: 0, zmax: 3.4 });
    yield* say(S, fenn, '边缘。冷地方。有人住那儿。……轻装。', { shot: false, cps: 11, hold: 20 });
    yield* S.close(26);
  });

  // ================================================================== Interlude C: one arrow
  scene('e3_j_lamp', function* (S) {
    S.open(surfaceDusk(), { fade: 30 }); S.music('rain'); const g = S.set.ground, F = { y: g, flat: true }; S.tint('#2a1030', 0.2, 1);
    S.props([['rock', 60, { w: 28, h: 12, z: 1.2, v: 9 }], ['rock', 300, { w: 20, h: 9, z: -1 }]]);
    // the relay tower at Mile Nine: a lamp on a crane-arm, a mile off, small and yellow across the dunes
    const tw = { on: 0 }; S.addDraw((c, cx, cy, t) => { const x = Math.round(430 - cx), y = Math.round(g - 60 - cy); R(c, '#100a18', x, y, 2, 40); R(c, '#100a18', x - 8, y, 12, 2); if (tw.on) { R(c, '#ffe27a', x - 9, y + 2, 3, 3); c.globalCompositeOperation = 'lighter'; soft(c, x - 8, y + 3, 14, '#ffcf6a', 0.8); c.globalCompositeOperation = 'source-over'; } }, -0.8);
    const yara = S.add('yara', Object.assign({ x: 160, face: 1 }, F)), sp = extra(S, 'spotter', SPOT, '观测员', Object.assign({ x: 112, face: 1, pose: 'sit' }, F));
    const lamp = { on: 1, lit: 0, dx: 10, dy: 24, z: 0.7 }; hold(S, yara, lamp, 'lamp');
    const blink = function* (st, n, msg, who, name) { S.fork(function* () { yield* say(S, who, msg, { name, shot: false, push: 0, cps: 10 }); }); for (let i = 0; i < n; i++) { st.on = st.lit = 1; yield i % 3 === 2 ? 26 : 10; st.on = st.lit = 0; yield 10; } };
    S.camSet(220, g - 60, 1.6); S.camTo(200, g - 50, 1.9, 300, 'lin'); S.place('灰烬荒原 · 山脊', '插曲 · 亚拉', 140); yield 80;
    S.shot(yara, 'close', 0, 20); S.pose(yara, 'offer'); yield 30;
    yield* blink(lamp, 9, '目标已见。交火。未中。', 'lamp', '灯语');
    S.frame([yara, P(430, g)], { frames: 30, zmax: 1.6 }); yield 60;
    yield* blink(tw, 4, '确认。', 'tower', '中继塔');
    S.shot(sp, 'close', 0, 0); yield 50;
    S.shot(yara, 'close', 0, 20); yield 20;
    yield* blink(lamp, 6, '未中。风。', 'lamp', '灯语');
    S.frame([yara, P(430, g)], { frames: 20, zmax: 1.6 }); yield 40;
    yield* blink(tw, 5, '收到。返回。', 'tower', '中继塔');
    S.pose(yara, 'idle'); lamp.on = 0;
    S.frame([sp, yara], { frames: 20, zmax: 2.6 });
    yield* say(S, sp, '我也得记。在我本子上。我看见的。', { shot: false, pose: 'sit', keep: true });
    yield* say(S, yara, '那就记你看见的。', { shot: false, to: sp });
    S.shot(sp, 'close', 0, 0);
    yield* say(S, sp, '我看见……你没射中。', { shot: false, pose: 'sit', keep: true });
    S.shot(yara, 'close', 0, 0);
    yield* say(S, yara, '那就是你看见的。', { shot: false, hold: 10 });
    yield* S.close(24);
  });
  // two days on foot toward the Lift; at dusk the road goes round the shoulder of a mountain no map shows
  const shoulder = (S, g2, sx) => S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      c.fillStyle = '#221c32'; c.beginPath(); c.moveTo(X(-40), Y(g2)); c.lineTo(X(120), Y(g2 - 190)); c.lineTo(X(260), Y(g2 - 230)); c.lineTo(X(420), Y(g2 - 120)); c.lineTo(X(600), Y(g2 - 40)); c.lineTo(X(800), Y(g2)); c.closePath(); c.fill();
      c.fillStyle = '#2c2640'; c.beginPath(); c.moveTo(X(160), Y(g2 - 70)); c.lineTo(X(200), Y(g2 - 110)); c.lineTo(X(250), Y(g2 - 96)); c.lineTo(X(280), Y(g2 - 70)); c.closePath(); c.fill(); R(c, '#3a3450', X(200), Y(g2 - 110), 30, 1);
      for (let k = 0; k < 60; k++) { const u = k / 60, x = sx + Math.sin(t * 0.02 + u * 4) * 4 * u, y = g2 - 96 - k * 2.2; R(c, k < 5 ? '#8ac8ff' : rgba('#e0e0f0', 0.75 * (1 - u)), X(x), Y(y), 2, 3); }
      c.globalCompositeOperation = 'lighter'; soft(c, X(sx), Y(g2 - 96), 26, '#4a9aff', 0.85); c.globalCompositeOperation = 'source-over';
    }, -40);
  scene('e3_k_shoulder', function* (S) {
    S.open('dunes', { fade: 24 }); S.bounds(40, 760); const g2 = S.gy(400); S.tint('#1a0a30', 0.26, 1);
    // the mountain's shoulder and, up and to the left behind a spur of grey rock, a thread of smoke: blue at its root
    shoulder(S, g2, 226); S.props([['rock', 520, { w: 26, h: 12, z: -1 }], ['rock', 150, { w: 18, h: 9, z: 1.2, v: 4 }]]);
    const y2 = S.add('yara', { x: 520, y: g2, flat: true, face: -1 });
    S.camSet(400, g2 - 66, 1.3); S.go(y2, 80, 0.7, 'walk'); S.camTo(250, g2 - 76, 1.35, 440, 'lin'); yield 120;
    yield* S.say('sys', '两年前，她顺着焦痕追到这座山。', { shot: false, cps: 12, hold: 30 });
    S.shot(y2, 'close', 0, -6); S.fork(function* () { for (let i = 0; i < 300; i++) { S.cam.x += (y2.x - 8 - S.cam.x) * 0.2; yield 1; } });
    yield* S.say('sys', '报告上写：无迹可寻。', { shot: false, cps: 12, hold: 40 });
    yield* S.close(14);
  });
  // the fold under the peak: a forge that never goes out, blue at the root; a red-haired girl holding out her hands to it
  scene('e3_l_forge', function* (S) {
    S.open(MV.P('space'), { fade: 14 }); const g3 = S.set.ground; S.tint('#0a0a20', 0.2, 1);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy); R(c, '#0c0a12', 0, 0, 480, 270);
      // the fold in the mountain: slabs of grey rock, lit blue from below
      const r = rnd(29); for (let k = 0; k < 40; k++) { const x = r() * 480, y = g3 - 30 - r() * 170, w = 20 + r() * 50, h = 10 + r() * 30; R(c, k % 3 ? '#1a1826' : '#22202e', X(x), Y(y), w, h); R(c, '#2e2c3c', X(x), Y(y), w, 1); }
      c.globalCompositeOperation = 'lighter'; soft(c, X(255), Y(g3 - 26), 120, '#3a6aff', 0.32); c.globalCompositeOperation = 'source-over';
      // the hearth: a dome of stones, a mouth of blue fire, a chimney with its thin straight smoke
      for (let k = 0; k < 9; k++) { const an = Math.PI * k / 8, x = 255 + Math.cos(an) * 26, y = g3 - 6 - Math.sin(an) * 30; R(c, '#0a0a10', X(x) - 6, Y(y) - 5, 12, 10); R(c, k % 2 ? '#4a4656' : '#5a5666', X(x) - 5, Y(y) - 4, 10, 8); R(c, '#6a6676', X(x) - 5, Y(y) - 4, 10, 1); }
      R(c, '#3a3646', X(234), Y(g3 - 30), 42, 30); R(c, '#05050a', X(243), Y(g3 - 22), 24, 18);
      for (let i = 0; i < 7; i++) { const ph = t * 0.21 + i * 1.7, h = Math.max(4, Math.round(14 * (0.55 + 0.45 * Math.sin(ph)) * (1 - Math.abs(i - 3) / 4.5))); for (let yy = 0; yy < h; yy++) { const k = yy / h, half = Math.max(0, Math.round((1 - k) * 1.6)), sw = Math.round(Math.sin(ph * 1.3 + yy * 0.6) * k * 1.4); R(c, k < 0.3 ? '#f0f8ff' : k < 0.6 ? '#8ac8ff' : '#3a6aff', X(246 + i * 3) - half + sw, Y(g3 - 5 - yy), half * 2 + 1, 1); } }
      R(c, '#0a0a10', X(250), Y(g3 - 80), 10, 48); R(c, '#3a3646', X(251), Y(g3 - 80), 8, 48);
      for (let k = 0; k < 40; k++) { const u = k / 40; R(c, rgba('#c8c8d8', 0.5 * (1 - u)), X(255 + Math.sin(t * 0.03 + u * 3) * 2 * u), Y(g3 - 82 - k * 3), 1, 2); }
      // the anvil
      R(c, '#0a0a10', X(286), Y(g3 - 14), 22, 6); R(c, '#5a5a66', X(287), Y(g3 - 13), 20, 4); R(c, '#8a8a96', X(287), Y(g3 - 13), 20, 1); R(c, '#0a0a10', X(293), Y(g3 - 9), 9, 9); R(c, '#3a3a46', X(294), Y(g3 - 8), 7, 8);
    }, -50);
    S.addDraw((c, cx, cy) => { R(c, '#0e0c14', 0, Math.round(g3 - cy), 480, 60); }, -49);
    const pyra = S.add('pyra', { x: 212, y: g3, flat: true, face: 1, pose: 'kneel' }), brakk = S.add('brakk', { x: 324, y: g3, flat: true, face: -1, scale: 1.08 });
    S.camSet(250, g3 - 40, 2.4); S.camTo(240, g3 - 40, 2.6, 200, 'lin'); S.fork(function* () { for (let i = 0; i < 5; i++) { S.pose(brakk, 'a1', 1); S.sfx('block'); fx.spark(298, g3 - 16, '#bfe0ff', 6, 2); S.pose(pyra, i % 2 ? 'kneel' : 'reach'); yield 18; S.pose(brakk, 'idle'); yield 22; } }); yield 190;
    yield* S.close(14);
  });
  // she does not turn her head: the way you walk past a door in a house where someone is sleeping
  scene('e3_m_past', function* (S) {
    S.open('dunes', { fade: 14 }); S.bounds(40, 760); const g4 = S.gy(400); S.tint('#1a0a30', 0.28, 1); shoulder(S, g4, 226);
    const y3 = S.add('yara', { x: 330, y: g4, flat: true, face: -1 }); S.go(y3, 60, 0.7, 'walk');
    S.shot(y3, 1.5, 0, -30); S.fork(function* () { for (let i = 0; i < 170; i++) { S.cam.x = y3.x - 30; yield 1; } }); yield 120; S.shot(y3, 'close', 0, -6); S.fork(function* () { for (let i = 0; i < 120; i++) { S.cam.x = y3.x - 6; yield 1; } }); yield 90;
    yield* S.close(24);
    yield* S.card([{ text: '下一集', size: 60, col: '#cfc4e8', ls: 18, y: 360 }, { text: '隐 村', size: 210, col: '#ffe27a', ls: 40, y: 540 }, { text: 'NEXT · THE HIDDEN VILLAGE', size: 40, col: '#9a8ab8', ls: 10, y: 730 }], 240, { dim: 1, fin: 24, fout: 30 });
  });
  // what the played parts use; the three jobs inside the scenes are written in js/story/ch03-stage.js
  MV.ep3 = Object.assign(MV.ep3 || {}, { breath: function* () { yield 20; }, pull: function* (S, kael) { for (let i = 0; i < 3; i++) { kael.x += 1; S.sfx('block'); yield 10; kael.x -= 1; yield 6; } }, girder: function* () { } },
    { raidSet, looseCasks, wet, caskAt, chain, roadSet, wind, wolfDraw, hy, RX0, RX3, RH, PX0, PX1, PH, LN, soft });
})();
