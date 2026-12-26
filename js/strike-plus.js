'use strict';
// Shattered Worlds — melee you can feel, for all 64 heroes (the user, 2026-12-22: "improve all heros skills and melee
// fighting animations and ult"). Draw-only: no timing, hit box, damage, state or random-number change that a fight reads.
// Loaded near the end; it only wraps.
//   1. THE BODY. The three baked poses of an attack used to slide by two pixels. Now the whole fighter winds up (leans
//      back and coils), throws the weight in on the hit frame (lunges, leans in and stretches), then settles, past
//      upright and back, all shorn row by row so every pixel stays crisp. Harder for each hit of the chain, hardest on
//      the fourth; the launcher rises, the sweep drops low. Whoever is hit is bent away from the blow and shaken while
//      the hit-stop holds.
//   2. THE STROKE. A thin line of dots marked each swing. Now each hero has four strokes of their own (CHAIN below: jab,
//      hook, chop, rake, whip, palm, spin, slam ...), painted by a small pixel shader in the matter they fight with
//      (MATTER: licking flame, forked lightning, foaming water, faceted ice, dry-brush ink, drifting cards, chain links,
//      honeycomb ...): solid pixels, a dark edge that reads on any stage, thick at the head, breaking up from the tail.
//   3. THE HIT. The same star for everyone is now a burst of the hero's own matter thrown the way the blow went, bigger
//      with each hit; the fourth cracks the ground and throws a shock ring and speed wedges.
// SW.strikePlus.on = false turns it all off. SW.strikePlus.paint / matter / palette are used by js/skill-plus.js and
// js/ult-stage.js.
(function () {
  const SW = window.SW, G = SW.game, D = SW.data, art = SW.art, fx = SW.fx, P = SW.Player && SW.Player.prototype, K = SW.skillfx;
  if (!P || !art || !fx || !K || !D) return;
  const SP = SW.strikePlus = { on: true, body: true };
  const PI = Math.PI, RAD = PI / 180, abs = Math.abs, sin = Math.sin, cos = Math.cos, floor = Math.floor;
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeOut = t => { t = clamp01(t); return 1 - (1 - t) * (1 - t) * (1 - t); };

  // ================= noise (its own: Math.random is never touched, so a fight plays out the same with this on or off) =================
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const X = floor(x), Y = floor(y), u = x - X, v = y - Y, a = h2(X, Y), b = h2(X + 1, Y), c = h2(X, Y + 1), d = h2(X + 1, Y + 1), s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t; };
  SP.h2 = h2; SP.vn = vn;

  // ================= palettes: 1 dark, 2 main, 3 light, 4 white, 5 second, 6 third, 7 edge, 8-12 rainbow, 13-18 the tones between =================
  const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mul = (c, k) => c.map(v => Math.min(255, Math.round(v * k)));
  const lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const PALS = {};
  const pack = c => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
  function palette(id, main, light, st) {
    const key = id + main + light + (st || ''); if (PALS[key]) return PALS[key];
    const m = hex(main), l = hex(light), own = SW.wild && SW.wild.hair && SW.wild.hair[id], sc = own ? own.map(hex) : K.STYLE[st] ? K.STYLE[st].c.map(hex) : [m, l, m];
    let m2 = m; if (lum(m) > 205) m2 = mul(m, 0.78);   // a nearly white hero still needs a body colour
    const dk = mul(m2, 0.42); dk[2] = Math.min(255, dk[2] + 18);
    const edge = mul(m2, 0.16); edge[2] += 14;
    const P0 = [[0, 0, 0], dk, m2, l, [255, 255, 255], sc[0], sc[2] || sc[1], edge, [255, 77, 109], [255, 159, 28], [255, 224, 102], [82, 222, 151], [76, 201, 240]];
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), wt = [255, 255, 255]; P0.push(mix(dk, m2, 0.5), mix(m2, l, 0.5), mix(l, wt, 0.55), mix(edge, dk, 0.55), mix(l, wt, 0.25), mix(m2, l, 0.25));   // 13-18: the tones between
    const p32 = new Uint32Array(P0.length); P0.forEach((c, i) => { p32[i] = i ? pack(c) : 0; });
    const css = P0.map(c => 'rgb(' + c.join() + ')');
    return (PALS[key] = { p32, css });
  }
  SP.palette = palette;

  // ================= matter: what a stroke is made of =================
  // fn(s, d, x, y, t, sd) -> palette index or 0. s: 0 tail -> 1 head, d: -1 -> 1 across (1 = the outer, cutting edge),
  // t: age 0 -> 1, sd: seed. gone(s, t): how far the stroke has broken up here (the tail goes first)
  const gone = (s, t) => clamp01(t * 1.75 - s * 0.75);
  const fr = v => v - floor(v);
  const TN = [16, 1, 13, 2, 18, 14, 3, 17, 15, 4], tone = v => TN[v <= 0 ? 0 : v >= 1 ? 9 : floor(v * 10)]; SP.tone = tone;   // 0 dark -> 1 white
  const M = {
    // a cutting edge: white-hot at the rim and the head, brushed streaks behind it, torn into threads at the tail
    steel(s, d, x, y, t, sd) { const r = h2(floor(d * 8 + 16), sd); if (s < r * 0.62 + t * 1.1 - 0.12) return 0; const k = h2(floor(d * 13 + 40), sd + 3) - 0.5; if (d > 0.84 - s * 0.16) return k > -0.34 ? 4 : 15; return tone(0.1 + (d + 1) * 0.33 + s * 0.2 + k * 0.36 - t * 0.2); },
    // a paw: the coat streaming behind in strands, torn at the tail, and three hooked claws at the head
    claw(s, d, x, y, t, sd) { return M.hide(s, d, x, y, t, sd, 0); },
    tiger(s, d, x, y, t, sd) { return M.hide(s, d, x, y, t, sd, 1); },
    hide(s, d, x, y, t, sd, striped) {
      if (s > 0.83) { const q = (d + 1) * 1.5, i = floor(q), f = abs(q - i - 0.5) * 2, w = (1 - s) / 0.17 * 0.8; if (i > 2) return 0; if (f < w) return f < w * 0.45 ? 4 : d > 0 ? 17 : 3; if (s > 0.9) return 0; }
      const k = floor(d * 8.5 + 20 + 0.5 * sin(s * 9 + sd)), r = h2(k, sd); if (s < r * 0.55 + t * 1.12 - 0.12 || abs(d) > 0.8 + 0.2 * h2(k, floor(s * 11) + sd)) return 0;
      if (striped) { const b = s * 7 + abs(d) * 1.1 + h2(k, sd + 2) * 0.3, f = b - floor(b); if (f < 0.32 - abs(d) * 0.12) return 16; }
      return tone(0.2 + r * 0.26 + (d + 1) * 0.17 + s * 0.16 - t * 0.2 + (h2(floor(s * 26 + r * 9), k) > 0.82 ? 0.2 : 0));
    },
    flame(s, d, x, y, t, sd) { const n = vn(x / 4.5 + sd, y / 4.5 + t * 7), e = abs(d) + n * (1.25 - s * 0.7) - 0.25; if (e > 1) return 0; if (vn(x / 3 + 40, y / 3 + t * 5) < gone(s, t)) return 0; return tone(0.17 + (s * 0.9 - e * 0.55 - t * 0.75 + 0.42) * 0.95 + (vn(x / 2.1 + sd * 3, y / 2.7 + t * 9) - 0.5) * 0.34); },
    volt(s, d, x, y, t, sd) { const q = s * 9, i = floor(q), f = q - i, tk = floor(t * 7), o0 = (h2(i, sd + tk) - 0.5) * 1.5, o1 = (h2(i + 1, sd + tk) - 0.5) * 1.5, o = o0 + (o1 - o0) * f, e = abs(d - o); if (s < t * 1.15 - 0.12) return 0; if (e < 0.16) return 4; if (e < 0.34) return 3; if (e < 0.5) return 2; const b = abs(d + o * 0.8 + (h2(i, sd + 5) - 0.5) * 0.7); return b < 0.1 && h2(i, sd + 9 + tk) > 0.4 ? 3 : 0; },
    water(s, d, x, y, t, sd) { const lim = 0.82 + 0.2 * sin(s * 20 + t * 9 + sd); if (d > lim || d < -0.95) return 0; if (h2(x >> 1, y >> 1) < gone(s, t) * 1.1) return 0; if (d > lim - 0.2) return h2(x >> 1, y + sd) > 0.24 ? 4 : 15; const c = vn(x / 5 + t * 4, y / 3 + sd), w = abs(fr(s * 5 + d * 0.6 + t + c * 0.5) - 0.5) * 2; return tone(0.16 + (d + 1) * 0.25 + (w < 0.2 ? 0.34 : 0) + (c - 0.5) * 0.26 - t * 0.1); },   // foam on the crest, light caught in the body
    ice(s, d, x, y, t, sd) { const c = floor(s * 8), f = fr(s * 8), r = h2(c, sd), lim = 0.55 + 0.45 * (1 - abs(f - 0.5) * 2) * (0.5 + r); if (d > lim || d < -lim) return 0; if (h2(c, sd + 3) * 0.9 < gone(s, t)) return 0; if (abs(d - 0.1) < 0.09 || d > lim - 0.1) return 4; return tone(0.3 + r * 0.26 + (d > 0.1 ? 0.24 : -0.16) + (f < 0.5 ? 0.1 : -0.06) + ((x + y * 2) % 9 === 0 ? 0.2 : 0)); },   // facets with a bright ridge
    stone(s, d, x, y, t, sd) {   // broken rock: uneven lumps, lit from above
      const G0 = 6, gx = floor(x / G0), gy = floor(y / G0); let b1 = 99, b2 = 99, r = 0, ox = 0, oy = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = h2(gx + i + sd, gy + j), b = h2(gx + i, gy + j + sd + 31), px = (gx + i + a) * G0, py = (gy + j + b) * G0, e = abs(x - px) + abs(y - py) * 1.2; if (e < b1) { b2 = b1; b1 = e; r = a; ox = x - px; oy = y - py; } else if (e < b2) b2 = e; }
      if (abs(d) + r * 0.5 > 1.12 || r < gone(s, t)) return 0;
      if (b2 - b1 < 1) return 1; return tone(0.46 - oy * 0.1 - ox * 0.045 + (r - 0.5) * 0.22 + (h2(x, y) - 0.5) * 0.18);
    },
    sand(s, d, x, y, t) { const r = h2(x, y), dens = (1.15 - abs(d)) * (0.35 + s * 0.9) - t * 0.95; if (r > dens) return 0; return tone(0.16 + (d + 1) * 0.25 + r * 0.5 + (vn(x / 6, y / 3) - 0.5) * 0.3); },
    shadow(s, d, x, y, t, sd) { const e = abs(d) + vn(x / 5 + sd, y / 5 - t * 4) * 0.5 * (1.3 - s); if (e > 1) return 0; if (vn(x / 3, y / 3 + 9) < gone(s, t)) return 0; const w = vn(x / 2.6 + sd, y / 6 - t * 6); return e > 0.8 ? 3 : e > 0.7 ? 18 : tone(e * 0.3 + (w > 0.6 ? (w - 0.6) * 1.3 : 0)); },   // black, smoking, lit only round the rim
    ink(s, d, x, y, t, sd) { const k = floor(d * 14 + 30), b = h2(floor(d * 7 + 20), sd); if (s < b * 0.7 + t - 0.12) return 0; if (abs(d) > 0.84 + 0.16 * vn(x / 3, y / 3)) return 0; if (s < 0.75 && h2(k, sd + 9) > 0.66 && vn(x / 5, k) > 0.44) return 0; return d > 0.62 ? 2 : b > 0.8 ? 3 : h2(k, sd + 2) > 0.7 ? 1 : 7; },   // a loaded brush, dry where it ran out
    silk(s, d, x, y, t, sd) { if (s < t * 1.2 - 0.15) return 0; const q = d + sin(s * 6.5 + sd + t * 3) * 0.42, a = abs(q), b = abs(q - 0.55), c = abs(q + 0.55); return a < 0.24 ? tone(1.02 - a * 2.6 - (q < 0 ? 0.2 : 0)) : b < 0.16 ? tone(0.78 - b * 2.2) : c < 0.16 ? tone(0.5 - c * 2) : 0; },
    chip(s, d, x, y, t, sd, W0, H0) { if (abs(d) < 0.14 && s > t * 1.3) return 4; const cs = 7, cx = floor(x / cs), cy = floor(y / cs), r = h2(cx + sd, cy), a = r * 6.28 + t * 3, lx = x - cx * cs - 3, ly = y - cy * cs - 3, u = lx * cos(a) + ly * sin(a), v = -lx * sin(a) + ly * cos(a); if (h2(cx, cy + sd) < 0.22 + gone(s, t) * 0.9 - s * 0.2) return 0; if (abs(u) > (W0 || 3) || abs(v) > (H0 || 1.6)) return 0; return v < -0.6 ? 4 : r > 0.55 ? 3 : 2; },
    card(s, d, x, y, t, sd) { const c = M.chip(s, d, x, y, t, sd, 2.6, 2.1); return c === 2 ? 4 : c === 3 ? (h2(floor(x / 7), floor(y / 7) + 3) > 0.5 ? 6 : 2) : c; },
    feather(s, d, x, y, t, sd) { const c = M.chip(s, d, x, y, t, sd, 3.6, 1); return c === 4 && abs(d) < 0.14 ? 3 : c === 4 ? 3 : c ? (c === 3 ? 2 : 1) : 0; },
    band(s, d, x, y, t, sd) { if (s < t * 1.15 - 0.1) return 0; const v = 0.5 + 0.5 * cos((d * 1.7 - t * 2.2) * PI * 2), e = v * (1.1 - abs(d) * 0.35) + (h2(x, y) - 0.5) * 0.14; return e < 0.44 ? 0 : tone((e - 0.36) * 1.5); },   // waves of air: bright crests, nothing between
    prism(s, d, x, y, t) { if (h2(x, y) * 0.8 < gone(s, t)) return 0; if (d > 0.72) return 4; return 8 + Math.min(4, Math.max(0, floor((d + 1) * 2.9))); },
    glass(s, d, x, y, t, sd) { const q = s * 7 + d * 1.2, c = floor(q), r = h2(c, sd), f = fr(q); if (h2(c, sd + 7) * 0.95 < gone(s, t)) return 0; if (f < 0.1) return 4; if (r < 0.12) return 0; return tone(0.22 + r * 0.46 + (f < 0.5 ? 0.18 : 0) + (abs(fr(q * 2 + d * 0.7) - 0.5) < 0.09 ? 0.3 : 0) + d * 0.1); },   // panes, each with its own streak of light
    slime(s, d, x, y, t, sd) { const lim = 0.86 + 0.18 * sin(s * 9 + sd + t * 4); if (d > lim) return 0; const drip = 1 + 0.9 * t * h2(x >> 2, sd); if (d < -drip * lim) return 0; if (vn(x / 6, y / 6 + sd) < gone(s, t)) return 0; if (d > 0.2 && d < 0.5 && fr(s * 4) < 0.4) return 4; const cx = floor(x / 6), cy = floor(y / 6), b = Math.hypot(x - cx * 6 - 3, y - cy * 6 - 3); if (h2(cx + sd, cy) > 0.72 && b < 2.6) return b > 1.5 ? 17 : 13; return tone(0.2 + (d / lim + 1) * 0.3 + (d > lim - 0.2 ? 0.16 : 0)); },   // glossy, with bubbles in it
    gear(s, d, x, y, t, sd) { if (s < t * 1.2 - 0.12) return 0; if (abs(d) < 0.24) return d > 0.08 ? 4 : d > -0.1 ? 15 : 13; if (d > 0.24) { const f = fr(s * 11 + 0.1); return f < 0.4 && d < 0.95 ? (f < 0.1 ? 3 : f > 0.3 ? 16 : 2) : 0; } return d > -0.58 ? ((x + y) & 3 ? 1 : 13) : 0; },
    puff(s, d, x, y, t, sd) { const n = vn(x / 5 + sd, y / 5 - t * 3), v = n + (1 - abs(d)) * 0.8 - 0.35 - t * 0.55 * (1.3 - s); if (v < 0.35) return 0; return tone((v - 0.35) * 1.15 + d * 0.14 + (vn(x / 2.4, y / 2.4 + sd) - 0.5) * 0.26); },
    space(s, d, x, y, t, sd) { if (abs(d) > 0.96) return 0; if (vn(x / 4, y / 4 + sd) < gone(s, t)) return 0; if (d > 0.72) return 4; if (d > 0.5) return 15; const r = h2(x, y + sd); if (r > 0.965) return 4; if (r > 0.94) return 3; const n = vn(x / 7 + sd, y / 5 + t); return d < -0.7 ? 2 : tone((n - 0.4) * 0.95 + (d + 1) * 0.06); },   // night with a cloud of light in it
    chain(s, d, x, y, t, sd) { if (s < t * 1.2 - 0.12) return 0; const q = fr(s * 9), i = floor(s * 9) & 1; if (i) return abs(d) < 0.26 ? (d > 0.08 ? 15 : d > -0.08 ? 3 : 16) : 0; const a = abs(d), b = abs(q - 0.5) * 2; if (a > 0.85) return 0; return a > 0.42 || b > 0.62 ? tone(0.46 + d * 0.5 + (a > 0.7 ? -0.12 : 0.06)) : 0; },
    bone(s, d, x, y, t, sd) { const tri = 1 - abs(fr(s * 7) - 0.35) * 1.5, lim = 0.25 + 0.75 * Math.max(0, tri); if (d > lim || d < -0.55) return 0; if (h2(floor(s * 7), sd) < gone(s, t)) return 0; return d > lim - 0.16 ? 4 : tone(0.42 + d * 0.42 - (h2(x, y + sd) > 0.86 ? 0.26 : 0) - (abs(fr(s * 7) - 0.35) < 0.05 ? 0.2 : 0)); },
    comb(s, d, x, y, t, sd) {   // honeycomb: six-sided cells, walls of wax, honey in some of them
      const W1 = 8, H1 = 7, r0 = Math.round(y / H1), c0 = Math.round((x - (r0 & 1) * W1 / 2) / W1); let b = 99, bx = 0, by = 0, lx = 0, ly = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const ry = r0 + j, px = (c0 + i) * W1 + (ry & 1) * W1 / 2, py = ry * H1, ax = abs(x - px), ay = abs(y - py), e = Math.max(ax, ax * 0.5 + ay * 0.94); if (e < b) { b = e; bx = c0 + i; by = ry; lx = x - px; ly = y - py; } }
      const r = h2(bx + sd, by); if (abs(d) > 0.95 || r < gone(s, t)) return 0; if (b > 3.1) return ly < 0 ? 3 : 2; if (r < 0.34) return b > 2.2 ? 16 : 1; return tone(0.34 + r * 0.24 - ly * 0.07 - lx * 0.04 + (lx < -0.5 && ly < -0.5 && r > 0.6 ? 0.4 : 0));
    },
    leaf(s, d, x, y, t, sd) { if (abs(d) < 0.2 && s > t * 1.2) return d > 0 ? 3 : 1; const q = s * 8 + (d > 0 ? 0 : 0.5), i = floor(q), f = fr(q) - 0.5, e = abs(f) * 2 + abs(abs(d) - 0.55) * 2; if (e > 0.95 || h2(i, sd) < gone(s, t)) return 0; if (abs(f) < 0.07) return 1; return tone((f < 0 ? 0.62 : 0.38) + d * 0.14 + (fr(abs(d) * 6 + f * 3) < 0.25 ? -0.14 : 0) - e * 0.12); },   // leaves with a vein and ribs
    blast(s, d, x, y, t, sd) { const c = M.flame(s, d * 0.9, x, y, t, sd); if (s < 0.45 && c) return c > 2 ? 6 : 1; return c; },
    curse(s, d, x, y, t, sd) { const c = M.shadow(s, d, x, y, t, sd); if (!c) return 0; if (c === 1 && abs(d) < 0.35 && fr(s * 6) < 0.3) return 4; return c; }
  };
  SP.matter = M;
  const MATTER = {
    bolt: 'volt', ice: 'ice', fire: 'flame', wind: 'silk', rock: 'stone', sand: 'sand', water: 'water', shadow: 'shadow', void: 'space', light: 'steel', glass: 'glass',
    petal: 'chip', star: 'space', time: 'gear', smoke: 'puff', metal: 'chain', paper: 'chip', beast: 'claw', string: 'silk', chi: 'band', feather: 'feather', bone: 'bone',
    spore: 'leaf', ink: 'ink', moon: 'steel', sound: 'band', impact: 'steel', blast: 'blast', gravity: 'space', magma: 'flame', thorns: 'leaf',
    magnet: 'volt', card: 'card', ribbon: 'silk', blood: 'water', bee: 'comb', curse: 'curse', prism: 'prism', steam: 'puff', slime: 'slime', spear: 'steel', alchemy: 'slime',
    shield: 'steel', crystal: 'glass', salt: 'sand', mimic: 'chip', mech: 'blast', kite: 'silk', taiji: 'ink', singularity: 'space'
  };
  const OWN = { kova: 'tiger' };
  const matterOf = id => M[OWN[id] || MATTER[K.styleOf(id)]] || M.steel;
  SP.matterOf = matterOf; SP.MATTER = MATTER;

  // ================= the painter: shapes shaded into a small buffer, edged, and stamped on the stage =================
  function makePainter(BW, BH) {
  const idx = new Uint8Array(BW * BH), fix = new Uint32Array(BW * BH);   // fix: a colour of its own where idx is 255 (the carvings of js/emblems.js)
  const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH;
  const cx2 = cv.getContext('2d', { willReadFrequently: true });
  const img = cx2.createImageData(BW, BH), d32 = new Uint32Array(img.data.buffer);
  let x0b = 0, x1b = 0, y0b = 0, y1b = 0;
  const begin = () => { idx.fill(0); x0b = BW; x1b = 0; y0b = BH; y1b = 0; };
  const reach = (x0, x1, y0, y1) => { x0 = Math.max(1, floor(x0)); x1 = Math.min(BW - 2, Math.ceil(x1)); y0 = Math.max(1, floor(y0)); y1 = Math.min(BH - 2, Math.ceil(y1)); if (x0 < x0b) x0b = x0; if (x1 > x1b) x1b = x1; if (y0 < y0b) y0b = y0; if (y1 > y1b) y1b = y1; return [x0, x1, y0, y1]; };
  // shapes; all in buffer pixels, facing right. q: { m (matter fn), t, sd }
  const SHAPE = {
    // a swing round (cx, cy): radius r, angles a0 -> a1 (degrees, 0 ahead, -90 up), w half its thickness, ky how flat
    arc(q, cx, cy, r, a0, a1, w, ky, head, tl) {
      ky = ky || 1; const [x0, x1, y0, y1] = reach(cx - r - w - 2, cx + r + w + 2, cy - (r + w) * ky - 2, cy + (r + w) * ky + 2), A0 = a0 * RAD, len = (a1 - a0) * RAD, sg = len < 0 ? -1 : 1, L = abs(len);
      const hd = head * L, tail = Math.max(0, hd - (tl || 3.2)), span = Math.max(0.2, hd - tail);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = (y - cy) / ky, rr = Math.sqrt(dx * dx + dy * dy); if (abs(rr - r) > w + 1) continue;
        let a = (Math.atan2(dy, dx) - A0) * sg; while (a < 0) a += PI * 2; while (a >= PI * 2) a -= PI * 2;
        for (; a <= hd; a += PI * 2) { if (a < tail) continue; const s = (a - tail) / span, wd = w * (s < 0.8 ? 0.12 + 0.88 * Math.pow(s / 0.8, 0.8) : 1 - (s - 0.8) * 2.6), d = (rr - r) / Math.max(0.6, wd); if (d < -1 || d > 1) continue; const c = q.m(s, d, x, y, q.t, q.sd); if (c) idx[y * BW + x] = c; }
      }
    },
    // a thrust from (x, y) along angle a, length L, half thickness w, pointed at the head
    lance(q, x, y, a, L, w, head) {
      const ca = cos(a * RAD), sa = sin(a * RAD), l = L * head, ex = x + ca * l, ey = y + sa * l; const [x0, x1, y0, y1] = reach(Math.min(x, ex) - w - 2, Math.max(x, ex) + w + 2, Math.min(y, ey) - w - 2, Math.max(y, ey) + w + 2);
      for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const dx = px - x, dy = py - y, u = dx * ca + dy * sa; if (u < 0 || u > l) continue; const s = u / l, v = -(dy * ca - dx * sa), wd = w * (s < 0.72 ? 0.18 + 0.82 * s / 0.72 : (1 - s) / 0.28), d = v / Math.max(0.6, wd); if (d < -1 || d > 1) continue; const c = q.m(s, d, px, py, q.t, q.sd); if (c) idx[py * BW + px] = c; }
    },
    // a lash: a travelling wave from (x, y), length L
    whip(q, x, y, L, amp, w, head) {
      const l = L * head; const [x0, x1, y0, y1] = reach(x, x + l + 1, y - amp - w - 2, y + amp + w + 2);
      for (let px = x0; px <= x1; px++) { const s = (px - x) / Math.max(1, l), yy = y + sin(s * 7.5 - q.t * 5 + q.sd) * amp * (0.25 + s * 0.75), wd = w * (s < 0.8 ? 0.35 + 0.65 * s : (1 - s) * 5); for (let py = Math.max(y0, floor(yy - wd)); py <= Math.min(y1, yy + wd); py++) { const d = (yy - py) / Math.max(0.6, wd); if (d < -1 || d > 1) continue; const c = q.m(s, d, px, py, q.t, q.sd); if (c) idx[py * BW + px] = c; } }
    },
    // a blast from a palm at (x, y): a cone of half angle sp out to R, hollowing from the hand
    cone(q, x, y, R, sp, head, a) {
      const rr = R * head, A = (a || 0) * RAD, S = sp * RAD; const [x0, x1, y0, y1] = reach(x - R * 0.3, x + R + 2, y - R - 2, y + R + 2);
      for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const dx = px - x, dy = py - y, r = Math.sqrt(dx * dx + dy * dy); if (r > rr) continue; const an = Math.atan2(dy, dx) - A; if (abs(an) > S) continue; const s = r / rr, e = abs(an) / S; if (s > 1 - e * e * 0.35) continue; const c = q.m(s, 1 - (1 - s) * 2.4 - e * 0.25, px, py, q.t, q.sd); if (c) idx[py * BW + px] = c; }
    },
    // a crest torn out of the ground from x to x + L, up to h high
    ground(q, x, gy, L, h, head) {
      const l = L * head; const [x0, x1, y0, y1] = reach(x, x + l, gy - h - 1, gy);
      for (let px = x0; px <= x1; px++) { const s = (px - x) / Math.max(1, l), sp = 0.45 + 0.55 * abs(sin(s * 9 + q.sd)), hh = h * sp * (0.3 + s * 0.7) * (1 - q.t * 0.7) * (s > 0.9 ? (1 - s) * 10 : 1); for (let py = Math.max(y0, floor(gy - hh)); py <= gy; py++) { const v = (gy - py) / Math.max(1, hh), c = q.m(0.3 + s * 0.7, v * 1.5 - 0.6, px, py, q.t, q.sd); if (c) idx[py * BW + px] = c; } }
    },
    // the burst of a hit: spikes round (x, y), longer the way the blow went (dir 1 ahead), hollowing from the middle
    burst(q, x, y, R, n, push, k) {
      const rm = R * (1 + push); const [x0, x1, y0, y1] = reach(x - R - 1, x + rm + 1, y - R - 1, y + R + 1);
      for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const dx = px - x, dy = py - y, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), i = a / (PI * 2) * n + 0.5 + n, c0 = floor(i), f = abs(i - c0 - 0.5) * 2, sp = 1 - f, L = R * (0.42 + 0.75 * h2(c0 % n, q.sd)) * (1 + push * Math.max(0, cos(a))) * k * (0.34 + 0.66 * Math.pow(sp, 1.25)); if (r > L) continue; const s = r / L; if (s < q.t * 1.9 - 0.2) continue; const c = q.t < 0.16 && s < 0.5 ? 4 : q.m(1 - s * 0.5, sp * 1.5 - 0.5, px, py, q.t * 0.7, q.sd); if (c) idx[py * BW + px] = c; }
    },
    // solid picture parts (js/skill-show.js): closed outlines filled even-odd in colour c; g 0-1 how far it has crumbled
    // cut [a, b, d, e]: only where e * (a x + b y - d) > 0, for a picture sliced in two
    fill(cs, c, g, sd, cut) {
      let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9; for (const p of cs) for (const q of p) { if (q[0] < ax) ax = q[0]; if (q[0] > bx) bx = q[0]; if (q[1] < ay) ay = q[1]; if (q[1] > by) by = q[1]; }
      if (bx < 1 || by < 1 || ax > BW - 2 || ay > BH - 2) return; const [x0, x1, y0, y1] = reach(ax, bx, ay, by), xs = [];
      for (let y = y0; y <= y1; y++) {
        const yy = y + 0.5; xs.length = 0;
        for (const p of cs) for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
        xs.sort((u, v) => u - v);
        for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(x0, Math.round(xs[k])), e = Math.min(x1, Math.round(xs[k + 1]) - 1); x <= e; x++) if ((!cut || cut[3] * (cut[0] * x + cut[1] * y - cut[2]) > 0) && (!g || vn(x / 3.2 + sd, y / 3.2) * 0.75 + h2(x >> 1, (y >> 1) + sd) * 0.25 > g)) idx[y * BW + x] = c;
      }
    },
    // a carving (js/emblems.js): its middle at (x, y), k pixels to a unit, squeezed by sx, turned by a (radians). The light stays at the top while
    // it turns. g, sd, cut as in fill; one: a single palette colour
    pic(M, x, y, k, sx, a, g, sd, cut, one) {
      const gr = 0.0048 * (k > 1.7 ? 1 : k < 0.6 ? 0.3 : 0.3 + (k - 0.6) * 0.64), ca = cos(a), sa = sin(a), R = 17 * k, sq = abs(sx) < 0.06 ? 0.06 : sx, [x0, x1, y0, y1] = reach(x - R * abs(sq) - 1, x + R * abs(sq) + 1, y - R, y + R), u0 = M.u / k, n = M.n, c = M.c, mx = Math.sign(sq) || 1;
      for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
        const X = (px + 0.5 - x) / sq, Y = py + 0.5 - y, ux = floor((X * ca + Y * sa) * u0 + c), uy = floor((Y * ca - X * sa) * u0 + c); if (ux < 0 || uy < 0 || ux >= n || uy >= n) continue; const j = uy * n + ux, m = M.m[j]; if (!m) continue;
        if (cut && !(cut[3] * (cut[0] * px + cut[1] * py - cut[2]) > 0)) continue; if (g && !(vn(px / 3.2 + sd, py / 3.2) * 0.75 + h2(px >> 1, (py >> 1) + sd) * 0.25 > g)) continue;
        const q = py * BW + px; if (one) { idx[q] = one; continue; }
        const K = M.k[m], nx = (M.x[j] * ca - M.y[j] * sa) * mx, ny = M.x[j] * sa + M.y[j] * ca; let t = K.base + K.lit * (nx * 0.0036 - ny * 0.0082) + (M.g[j] < -80 ? M.g[j] * 0.0048 : M.g[j] * gr); const up = -M.x[j] * 0.0035 * sa - ny * 0.0088 - nx * 0.0032; if (up > 0.62) t += (K.lit > 0 ? 0.3 : 0.12) * (up - 0.62) * 2.4; if (K.sheen) { const b = (X * mx * 0.62 + Y) / (k * 10) + 0.42; if (b > -0.13 && b < 0.13) t += K.sheen; else if (b > 0.24 && b < 0.31) t += K.sheen * 0.6; }
        idx[q] = 255; fix[q] = M.r[m][t <= 0 ? 0 : t >= 1 ? 7 : floor(t * 8)];
      }
    },
    // a hoop, w thick, broken up by the matter
    hoop(q, x, y, r, w, ky) {
      ky = ky || 1; const [x0, x1, y0, y1] = reach(x - r - w, x + r + w, y - (r + w) * ky, y + (r + w) * ky);
      for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const dx = px - x, dy = (py - y) / ky, rr = Math.sqrt(dx * dx + dy * dy), d = (rr - r) / w; if (d < -1 || d > 1) continue; const c = q.m(0.5 + 0.5 * h2(floor(Math.atan2(dy, dx) * 3), q.sd), d, px, py, q.t, q.sd); if (c) idx[py * BW + px] = c; }
    }
  };
  // stamp the buffer: feet (or centre) of the buffer at (ox, oy) -> (sx, sy) on the stage; flip for a hero facing left
  function stamp(ctx, pal, sx, sy, ox, oy, flip, edge, alpha) {
    const p = pal.p32; if (x1b < x0b || y1b < y0b) return;
    const x0 = x0b - 1, x1 = x1b + 1, y0 = y0b - 1, y1 = y1b + 1, ec = edge === false ? 0 : p[7];
    for (let y = y0; y <= y1; y++) for (let x = x0, j = y * BW + x0; x <= x1; x++, j++) { const c = idx[j]; if (c) d32[j] = c === 255 ? fix[j] : p[c]; else d32[j] = ec && ((x > 0 && idx[j - 1]) || idx[j + 1] || (y > 0 && idx[j - BW]) || (y < BH - 1 && idx[j + BW])) ? ec : 0; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1; cx2.putImageData(img, 0, 0, x0, y0, w, h);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (alpha !== undefined) ctx.globalAlpha *= alpha; ctx.translate(sx, sy); if (flip) ctx.scale(-1, 1); ctx.drawImage(cv, x0, y0, w, h, x0 - ox, y0 - oy, w, h); ctx.restore();
  }
  return { BW, BH, begin, stamp, SHAPE, cv };
  }
  SP.makePainter = makePainter;   // (js/ult-stage.js makes one the size of the screen)
  const { BW, BH, begin, stamp, SHAPE } = SP.paint = makePainter(224, 176);

  // ================= the strokes =================
  // each: (S, q, X, Y, z, h) X, Y = the feet in the buffer, z = size, h = how far the head has come (0-1)
  const OX = 84, OY = 132;
  const S = SHAPE;
  const STROKE = {
    jab: (q, X, Y, z, h) => S.lance(q, X + 9, Y - 23, 0, 32 * z, 5 * z, h),
    cross: (q, X, Y, z, h) => S.lance(q, X + 6, Y - 19, -4, 40 * z, 6 * z, h),
    hook: (q, X, Y, z, h) => S.arc(q, X + 8, Y - 21, 22 * z, -165, 48, 6 * z, 0.5, h),
    upper: (q, X, Y, z, h) => S.arc(q, X + 5, Y - 25, 26 * z, 100, -78, 7 * z, 1, h),
    chop: (q, X, Y, z, h) => S.arc(q, X + 3, Y - 21, 29 * z, -122, 48, 7 * z, 1, h),
    slash: (q, X, Y, z, h) => S.arc(q, X + 2, Y - 20, 32 * z, -98, 40, 6.5 * z, 0.92, h),
    back: (q, X, Y, z, h) => S.arc(q, X + 2, Y - 21, 32 * z, 72, -74, 6.5 * z, 0.92, h),
    flat: (q, X, Y, z, h) => S.arc(q, X, Y - 20, 37 * z, -200, 28, 7 * z, 0.34, h, 3.6),
    spin: (q, X, Y, z, h) => S.arc(q, X, Y - 19, 34 * z, -270, 150, 7 * z, 0.4, h, 5.4),
    kick: (q, X, Y, z, h) => S.arc(q, X + 4, Y - 16, 30 * z, 78, -34, 7.5 * z, 1, h),
    heel: (q, X, Y, z, h) => S.arc(q, X + 6, Y - 22, 31 * z, -104, 62, 8.5 * z, 1, h),
    thrust: (q, X, Y, z, h) => S.lance(q, X + 8, Y - 21, 0, 54 * z, 5.5 * z, h),
    lunge: (q, X, Y, z, h) => { S.lance(q, X + 4, Y - 20, -3, 64 * z, 8 * z, h); },
    flurry: (q, X, Y, z, h) => { S.lance(q, X + 10, Y - 31, 6, 38 * z, 4 * z, h); S.lance(q, X + 8, Y - 13, -6, 42 * z, 4 * z, h * 0.92); S.lance(q, X + 9, Y - 22, 0, 50 * z, 5 * z, h); },
    rake: (q, X, Y, z, h) => { for (let i = 0; i < 3; i++) S.arc(q, X - 2, Y - 21, (22 + i * 9) * z, -100, 44, 3.4 * z, 1, h, 2.6); },
    rip: (q, X, Y, z, h) => { for (let i = 0; i < 3; i++) S.arc(q, X - 2, Y - 21, (22 + i * 9) * z, 82, -72, 3.4 * z, 1, h, 2.6); },
    whip: (q, X, Y, z, h) => S.whip(q, X + 9, Y - 21, 62 * z, 8 * z, 4.6 * z, h),
    lash: (q, X, Y, z, h) => { S.arc(q, X + 4, Y - 26, 34 * z, -150, 12, 5.5 * z, 0.8, h); S.whip(q, X + 26, Y - 18, 34 * z, 5 * z, 3.6 * z, h); },
    palm: (q, X, Y, z, h) => S.cone(q, X + 10, Y - 22, 32 * z, 46, h),
    push: (q, X, Y, z, h) => { S.cone(q, X + 9, Y - 30, 28 * z, 36, h, -14); S.cone(q, X + 9, Y - 14, 28 * z, 36, h, 14); S.lance(q, X + 9, Y - 22, 0, 42 * z, 5 * z, h); },
    ex: (q, X, Y, z, h) => { S.lance(q, X + 6, Y - 38 * z, 44, 48 * z, 5 * z, h); S.lance(q, X + 6, Y - 5, -44, 48 * z, 5 * z, h); },
    stomp: (q, X, Y, z, h) => { S.ground(q, X + 8, Y, 50 * z, 15 * z, h); S.arc(q, X + 6, Y - 18, 20 * z, -70, 66, 6 * z, 1, h); },
    slam: (q, X, Y, z, h) => { S.arc(q, X + 4, Y - 23, 32 * z, -140, 62, 9 * z, 1, h); S.ground(q, X + 16, Y, 46 * z, 17 * z, h); },
    star: (q, X, Y, z, h) => { S.lance(q, X + 6, Y - 21, 0, 30 * z, 7 * z, h); S.burst(q, X + 28 * z, Y - 21, 17 * z, 9, 0.7, h); },
    ring: (q, X, Y, z, h) => { S.hoop(q, X + 22 * z, Y - 21, 17 * z * (0.6 + 0.4 * h), 4.5 * z); S.lance(q, X + 8, Y - 21, 0, 40 * z, 4 * z, h); },
    toll: (q, X, Y, z, h) => { S.cone(q, X + 6, Y - 21, 46 * z, 58, h); },
    fan: (q, X, Y, z, h) => { for (let i = -2; i <= 2; i++) S.lance(q, X + 8, Y - 21 + i * 2, i * 17, (44 - abs(i) * 5) * z, 3.4 * z, h); },
    comet: (q, X, Y, z, h) => { S.arc(q, X - 6, Y - 8, 46 * z, -96, -6, 9 * z, 1, h, 2.4); },
    twin: (q, X, Y, z, h) => { S.arc(q, X + 2, Y - 26, 30 * z, -110, 26, 5 * z, 0.8, h); S.arc(q, X + 2, Y - 15, 30 * z, 104, -28, 5 * z, 0.8, h); },
    low: (q, X, Y, z, h) => S.arc(q, X, Y - 6, 36 * z, -210, 22, 6.5 * z, 0.26, h, 3.8),
    rise: (q, X, Y, z, h) => S.arc(q, X + 2, Y - 28, 32 * z, 108, -98, 8.5 * z, 1.05, h, 3.4)
  };
  SP.STROKE = STROKE;
  // each hero's own chain: J1 J2 J3 J4
  const CHAIN = {
    kael: 'jab cross upper star', nyra: 'slash back flat comet', fenn: 'rip rake upper ex', isolde: 'thrust slash back spin', brakk: 'cross hook upper slam',
    pyra: 'hook back kick comet', gale: 'kick flat spin heel', ashka: 'cross hook chop slam', dyna: 'jab hook upper star', vesper: 'slash back ex flurry',
    orin: 'slash thrust back ex', mira: 'back slash twin fan', noct: 'flat slash ex lunge', bando: 'jab whip hook lunge', aldric: 'chop back flat heel',
    sen: 'slash back flat lunge', vega: 'hook palm upper slam', tessa: 'slash back thrust spin', jax: 'jab cross fan star', ferra: 'chop back spin slam',
    kiri: 'fan slash back twin', tarn: 'kick jab heel lunge', maren: 'thrust lash back comet', yara: 'slash thrust back fan', brann: 'rake rip hook slam',
    rook: 'jab cross flat flurry', sable: 'thrust slash lunge flurry', dune: 'cross stomp kick slam', moro: 'ex hook twin rise', pell: 'whip lash flat fan',
    hollis: 'palm cross stomp slam', kestra: 'fan slash spin comet', ivo: 'kick palm heel flurry', nami: 'lash slash whip comet', lin: 'palm ring push toll',
    corvin: 'rake slash fan twin', thorne: 'chop rip thrust fan', ume: 'whip upper lash spin', tarek: 'whip flat lash slam', isa: 'slash back lash comet',
    garo: 'hook flat spin comet', mika: 'slash twin back spin', oda: 'palm chop ring toll', convergence: 'slash back ex slam', vex: 'push flat ring star',
    zara: 'fan flat twin ex', coda: 'kick lash spin whip', vesna: 'chop back flat rake', apis: 'thrust jab flurry lunge', hex: 'jab ex ring curl',
    lux: 'thrust slash fan star', fumi: 'palm hook push toll', slick: 'whip hook stomp comet', kova: 'rake rip heel ex', hart: 'thrust back flurry lunge',
    elixa: 'palm fan upper star', tor: 'cross push stomp slam', opal: 'fan slash ring star', taro: 'palm push stomp toll', rue: 'jab flat kick twin',
    mako: 'cross hook push star', sora: 'slash kick lash comet', ryo: 'palm back ring ex', itsuki: 'palm slash kick spin', itsuki2: 'slash back ring toll'
  };
  CHAIN.hex = 'jab ex ring twin';
  SP.CHAIN = CHAIN;
  const ACCENT = { lunge: 'wall', flurry: 'wall', fan: 'wall', whip: 'wall', slam: 'crest', heel: 'crest', rise: 'crest', rake: 'slit', ex: 'slit', twin: 'slit', comet: 'slit', star: 'floor', toll: 'floor', spin: 'floor' };
  // Itsuki's five elements, turning hit by hit (the colours js/herostyle.js gives him)
  const WHEEL = [['flame', '#ff6b35', '#ffd24a'], ['silk', '#3fcf8a', '#eafff4'], ['volt', '#ffc02e', '#ffffff'], ['stone', '#c8a05a', '#f0d9a8'], ['water', '#4cc9f0', '#eafcff']];

  const COAT = { kova: ['#ee8a2a', '#ffe2a4'], brann: ['#86a8c6', '#eef8ff'] };   // the coat of their own beast
  const lookOf = (id, n) => {
    const h = D.heroes[id]; if (!h) return null; const st = K.styleOf(id);
    if (id === 'itsuki') { const w = WHEEL[((n || 0) % 5 + 5) % 5]; return { m: M[w[0]], pal: palette(id, w[1], w[2], st) }; }
    const own = COAT[id]; return { m: matterOf(id), pal: palette(id, own ? own[0] : h.color || '#ffffff', own ? own[1] : h.colorHi || '#ffffff', st) };
  };
  SP.lookOf = lookOf;

  // ================= effects =================
  const LIFE = 13;
  function kindOf(p) { const a = p.atk, C = D.combat; if (a === C.launcher || a.anim === 'launcher') return 'up'; if (a === C.sweep || a.anim === 'sweep') return 'low'; if (p.state === 'airatk') return 'air'; return Math.max(0, Math.min(3, (p.combo || 1) - 1)); }
  function strokeOf(id, k, p) { const c = (CHAIN[id] || 'jab cross hook star').split(' '); if (k === 'up') return ['rise', 1.12]; if (k === 'low') return ['low', 1.05]; if (k === 'air') { const v = p.vy > 1.5 ? 'heel' : (p.combo || 1) % 2 ? 'flat' : c[0] === 'thrust' ? 'thrust' : 'slash'; return [v, 1.05]; } return [c[k], [0.98, 1.06, 1.16, 1.42][k]]; }
  let turn = 0;
  const _pu = P.update;
  P.update = function (g, z) {
    const r = _pu.apply(this, arguments);
    if (!SP.on) return r;
    const s = this.state, a = this.atk;
    if ((s === 'attack' || s === 'airatk') && a && this.st === a.hitAt && g && g.state && this._spOf !== a) {
      this._spOf = a;
      const id = g.state.hero, k = kindOf(this), so = strokeOf(id, k, this), L = lookOf(id, id === 'itsuki' ? turn++ : 0);
      if (L) {
        // the thin marks this replaces: the dotted arc (js/anim.js), the line marks (js/herostyle.js)
        for (let i = fx.list.length - 1, n = 0; i >= 0 && n < 40; i--, n++) { const q = fx.list[i]; if (q.life !== q.max) continue; if (q.k === 'AS' && abs(q.x - this.x) < 6) fx.list.splice(i, 1); else if (q.k === 'HM' && q.x === this.x) q.m = '_sp'; }
        fx.list.push({ k: 'SPS', x: this.x, y: this.y, vx: 0, vy: 0, g: 0, face: this.face || 1, L, st: so[0], z: so[1], sd: (this.st + (SW.frame % 97) * 3) | 0, own: this, big: k === 3, life: LIFE, max: LIFE });
      }
    }
    if (s !== 'attack' && s !== 'airatk') this._spOf = null;
    return r;
  };
  const _oh = G.onHit;
  G.onHit = function (atk, e, b) {
    const n0 = fx.list.length, r = _oh.apply(this, arguments);
    try {
      const p = G.player;
      if (!SP.on || !atk || atk.team !== 'player' || atk.energy || !p || !b || (p.state !== 'attack' && p.state !== 'airatk') || !p.atk || !G.state) return r;
      const id = G.state.hero, L = lookOf(id, turn - 1); if (!L) return r;
      const k = kindOf(p), n = typeof k === 'number' ? k : 2, now = SW.frame;
      if (e && e._spHit !== undefined && now - e._spHit < 3) return r; if (e) e._spHit = now;
      const x = b.x + b.w / 2, y = Math.max(b.y + 6, Math.min(b.y + b.h - 6, p.y - (k === 'low' ? 8 : 23)));
      fx.list.push({ k: 'SPH', x, y, vx: 0, vy: 0, g: 0, face: p.face || 1, L, n, ac: ACCENT[(CHAIN[id] || '').split(' ')[3]] || 'wall', gy: p.onGround ? p.y : null, sd: now % 991, life: 9 + n * 2, max: 9 + n * 2 });
    } catch (er) { console.error('strike-plus', er); }
    return r;
  };
  void 0;

  // drawing: the strokes behind the other effects' numbers, over the fighters
  const _fd = fx.draw;
  fx.draw = function (ctx, cam) {
    if (SP.on) { let hits = false; for (const q of fx.list) if (q.k === 'SPH') { hits = true; break; } if (hits) for (let i = fx.list.length - 1; i >= 0; i--) if (fx.list[i].k === 'AI') fx.list.splice(i, 1); }   // the shared star
    const r = _fd.apply(this, arguments);
    if (!SP.on) return r;
    for (const q of fx.list) {
      if (q.k === 'SPS') {
        const fn = STROKE[q.st]; if (!fn) continue;
        const t = 1 - q.life / q.max, o = q.own, x = o && !o.dead && abs(o.x - q.x) < 60 ? o.x : q.x, y = o && !o.dead && abs(o.y - q.y) < 40 ? o.y : q.y;
        begin(); fn({ m: q.L.m, t, sd: q.sd }, OX, OY, q.z, 0.72 + 0.28 * easeOut(t * 4));
        stamp(ctx, q.L.pal, Math.round(x - cam.x), Math.round(y - cam.y), OX, OY, q.face < 0, true, t > 0.75 ? 1 - (t - 0.75) * 2.4 : 1);
      } else if (q.k === 'SPH') hitFx(ctx, cam, q);
    }
    return r;
  };
  function hitFx(ctx, cam, q) {
    const t = 1 - q.life / q.max, X = Math.round(q.x - cam.x), Y = Math.round(q.y - cam.y), n = q.n, css = q.L.pal.css;
    if (n === 3 && q.gy !== null) {   // the ground gives way
      const gy = Math.round(q.gy - cam.y), k = easeOut(t * 3); ctx.globalAlpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
      for (let i = -1; i <= 1; i += 2) { let x = X, y = gy; for (let j = 0; j < 5; j++) { const l = (7 + h2(j, q.sd) * 9) * k, nx = x + i * l, ny = gy + Math.round((h2(j, q.sd + i) - 0.3) * 5); art.line(ctx, css[7], Math.round(x), y, Math.round(nx), ny, 2); if (j < 3) art.line(ctx, css[3], Math.round(x), y - 1, Math.round(nx), ny - 1, 1); x = nx; y = ny; } }
      ctx.globalAlpha = 1;
    }
    if (n >= 2 && t < 0.45) {   // wedges of speed, out from the blow
      const m = n === 3 ? 12 : 7, k = 1 - t / 0.45; ctx.fillStyle = css[4];
      for (let i = 0; i < m; i++) { const a = (i / m + h2(i, q.sd) * 0.05) * PI * 2, r0 = (24 + n * 5) + t * 60, r1 = r0 + (18 + h2(i, q.sd + 2) * 34) * k, w = 0.035 * k; ctx.beginPath(); ctx.moveTo(X + cos(a) * r1, Y + sin(a) * r1); ctx.lineTo(X + cos(a - w) * r0, Y + sin(a - w) * r0); ctx.lineTo(X + cos(a + w) * r0, Y + sin(a + w) * r0); ctx.closePath(); ctx.fillStyle = i % 3 ? css[4] : css[3]; ctx.fill(); }
    }
    begin(); const c = { m: q.L.m, t, sd: q.sd };
    if (n === 3) {   // the fourth hit's own accent, by the stroke that dealt it
      const e = easeOut(t * 1.4), g = q.gy === null ? 118 : 88 + Math.round(q.gy - q.y);
      if (q.ac === 'wall') SHAPE.hoop(c, 104 + 26 * e, 88, 6 + 9 * e, 3.6 * (1 - t) + 1, 2.7);                       // a wall of air, seen edge-on, driven ahead of the blow
      else if (q.ac === 'crest') { SHAPE.ground(c, 104, g, 56, 26, 0.35 + 0.65 * e); }                                // the ground torn up ahead
      else if (q.ac === 'slit') { SHAPE.lance(c, 100 - 62 * e, 88 + 22 * e, -20, 132 * e + 8, 3.4 * (1 - t) + 0.8, 1); }   // one long cut right through
      else SHAPE.hoop(c, 100, g - 2, 12 + 44 * e, 5 * (1 - t) + 1, 0.24);                                              // a ring racing out along the floor
    }
    SHAPE.burst(c, 100, 88, 10 + n * 2.6, 6 + n, 0.75 + n * 0.12, 0.85 + 0.35 * easeOut(t * 3));
    stamp(ctx, q.L.pal, X, Y, 100, 88, q.face < 0, true, t > 0.8 ? 1 - (t - 0.8) * 2.5 : 1);
  }

  // ================= the body =================
  // lean: how far the head goes ahead of the feet (as a share of the height), dx: the step, sy: how tall
  function bodyOf(p) {
    const s = p.state, a = p.atk;
    if ((s === 'attack' || s === 'airatk') && a && a.hitAt) {
      const k = kindOf(p), w = k === 3 ? 1.6 : k === 'up' || k === 'low' ? 1.25 : 0.85 + k * 0.18 || 1, st = p.st, h = a.hitAt, e = a.hitEnd || h + 4, d = a.dur || e + 8, hv = k === 'up' ? -0.4 : 1;
      if (st < h) { const u = Math.min(1, (st + 1) / h), v = sin(u * PI * 0.5); return { lean: -0.13 * w * v * hv, dx: -2.4 * w * v, sy: 1 - 0.05 * w * v }; }   // coil
      const u = st - h, over = Math.max(1, d - h);
      if (u <= 1) return { lean: 0.2 * w * hv, dx: 5 * w, sy: k === 'up' ? 1.12 : k === 'low' ? 0.88 : 0.97 };   // the weight goes in
      const f = Math.min(1, (u - 1) / Math.max(1, e - h + 2)), g = clamp01((st - e) / Math.max(1, d - e));
      return { lean: hv * w * (0.2 - 0.1 * f) * (1 - g) - 0.03 * w * sin(g * PI), dx: 5 * w * (1 - 0.35 * f) * (1 - g * g), sy: 1 + (k === 'up' ? 0.12 : k === 'low' ? -0.12 : -0.03) * (1 - f) * (1 - Math.min(1, u / over)) };
    }
    if (s === 'cast' || s === 'rush' || s === 'wave') {   // a skill: gather back, throw it forward, settle
      const u = p.st, big = p._skBig ? 1.35 : 1; if (u > 20) return null;
      if (u < 5) { const v = sin((u + 1) / 5 * PI * 0.5); return { lean: -0.12 * v * big, dx: -2 * v, sy: 1 - 0.06 * v }; }
      if (u < 8) return { lean: 0.17 * big, dx: 3.4 * big, sy: 0.98 };
      const g = (u - 8) / 12; return { lean: 0.17 * big * (1 - g) - 0.02 * sin(g * PI), dx: 3 * (1 - g), sy: 1 };
    }
    if (s === 'hurt') { const u = p.st, f = p.onGround ? 1 : 0.6, stop = G.hitstop > 0 && u < 6; return u > 14 ? null : { lean: -0.2 * f * Math.max(0, 1 - u / 14), dx: stop ? (SW.frame & 1 ? 1 : -1) : -2 * Math.max(0, 1 - u / 8), sy: 1 }; }
    return null;
  }
  SP.bodyOf = bodyOf; SP.OX = OX; SP.OY = OY;
  const _pd = P.draw;
  P.draw = function (ctx, cam, g) {
    const b = SP.on && SP.body && !this.dead ? bodyOf(this) : null;
    if (!b) return _pd.apply(this, arguments);
    const f = this.face || 1, X = Math.round(this.x - cam.x), Y = Math.round(this.y - cam.y), dx = Math.round(b.dx) * f;
    ctx.save(); ctx.translate(X + dx, Y); ctx.transform(1, 0, -b.lean * f, b.sy, 0, 0); ctx.translate(-X, -Y);
    try { return _pd.apply(this, arguments); } finally { ctx.restore(); }
  };
})();
