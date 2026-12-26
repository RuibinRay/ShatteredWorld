'use strict';
// Shattered Worlds — each hero's emblem as a real object (2026-12-26, the user: "other elements match ... the texture and
// the quality and everything better"). js/skill-show.js drew them as flat symbols in two colours. Here every outline is
// carved once: a bevelled edge, a slightly domed face and the grain of what it is made of (steel, bronze, cracked rock,
// facets of ice, lacquer, bone, folded paper, honey, crusted lava ...). The carving keeps the slope of its surface, not
// its colours, so the light stays at the top while the thing spins, tumbles or lies on the floor.
// Also here: DEB, the small pieces a hit knocks loose (chunks, shards, feathers, fur, rivets, petals ...).
// Draw-only, own noise. Used by js/skill-show.js through the painter's pic() in js/strike-plus.js.
(function () {
  const SW = window.SW, PI = Math.PI, floor = Math.floor, abs = Math.abs, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, max = Math.max, min = Math.min;
  const S0 = SW.sculpt; if (!S0) return;
  const { h2, vn } = S0, EM = SW.emblems = { on: true };
  const U = 4, N = 136, C = N / 2;   // pixels to a unit, the block, its middle

  // ================= ramps: eight tones from one colour, cool and deep below, warm and pale above =================
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const a = max(r, g, b), i = min(r, g, b), l = (a + i) / 2, d = a - i; if (!d) return [0, 0, l]; const s = d / (1 - abs(2 * l - 1)); let h = a === r ? ((g - b) / d) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
  const toRgb = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - abs(2 * l - 1)) * s, x = c * (1 - abs((h / 60) % 2 - 1)), m = l - c / 2, q = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return q.map(v => Math.round((v + m) * 255)); };
  const pack = c => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
  const toward = (h, t, k) => { const d = ((t - h + 540) % 360) - 180; return h + (abs(d) < k ? d : Math.sign(d) * k); };
  const RC = {};
  function ramp(hex, kind) {
    const key = hex + kind; if (RC[key]) return RC[key]; const [h, s, l] = toHsl(rgb(hex)), K = KIND[kind] || KIND.metal, hard = K.hard || 1, o = new Uint32Array(8), mid = min(0.72, max(0.24, l));
    for (let i = 0; i < 8; i++) { const u = i / 7, v = u < 0.55 ? u / 0.55 : 1, w = u < 0.55 ? 0 : (u - 0.55) / 0.45, L = u < 0.55 ? mid * (0.16 + 0.84 * Math.pow(v, 1.1 * hard)) : mid + (0.97 - mid) * Math.pow(w, 1.15); o[i] = pack(toRgb(u < 0.55 ? toward(h, 262, 26 * (1 - v)) : toward(h, s < 0.12 ? h : 52, 16 * w), min(1, s * (u < 0.55 ? 1.12 - 0.12 * v : 1 - w * 0.35)), L)); }
    return (RC[key] = o);
  }
  EM.ramp = ramp;

  // ================= what things are made of =================
  // lit: how strongly the slope catches the light, base: the tone of a level face, sheen: a band of light that stays put while the thing
  // turns, bev: width of the bevel, cell: size of its facets, grain(u, v, seed) -> -1..1 in units
  const line = (v, w) => { const f = v - floor(v); return f < w ? 1 : 0; };
  const KIND = EM.KIND = {
    metal: { lit: 0.62, base: 0.46, sheen: 0.3, bev: 5, hard: 1.25, grain: (u, v, s) => (h2(floor(v * 2.6), s) - 0.5) * 0.22 + (h2(floor(u * 1.7), floor(v * 1.7) + s) > 0.955 ? -0.5 : 0) },
    bronze: { lit: 0.62, base: 0.45, sheen: 0.4, bev: 5, hard: 1.2, grain: (u, v, s) => (vn(u * 0.55 + s, v * 0.55) - 0.5) * 0.46 + (h2(floor(u * 2), floor(v * 2) + s) > 0.94 ? -0.4 : 0) },   // blotched with age
    gold: { lit: 0.6, base: 0.5, sheen: 0.34, bev: 5, grain: (u, v, s) => (vn(u * 0.9 + s, v * 0.9) - 0.5) * 0.26 },
    stone: { lit: 0.52, base: 0.44, bev: 5, cell: 3.6, crack: -0.85, tilt: 0.55, grain: (u, v, s) => (h2(floor(u * 2.4), floor(v * 2.4) + s) - 0.5) * 0.34 },
    magma: { lit: 0.3, base: 0.24, bev: 3, cell: 3.4, crack: 1.5, tilt: 0.4, grain: (u, v, s) => (vn(u * 0.8, v * 0.8 + s) - 0.5) * 0.5 },   // black crust, fire in the cracks
    ice: { lit: 0.5, base: 0.5, sheen: 0.2, bev: 5, cell: 3.8, crack: 0.42, tilt: 0.95, grain: (u, v, s) => (vn(u * 0.5 + v * 0.8, s) - 0.5) * 0.3 },
    crystal: { lit: 0.6, base: 0.46, sheen: 0.28, bev: 6, cell: 4.6, crack: 0.5, tilt: 1.05, grain: () => 0 },
    gem: { lit: 0.55, base: 0.38, sheen: 0.36, bev: 6, cell: 5.4, crack: 0.35, tilt: 0.8, grain: (u, v) => max(0, 1 - sqrt(u * u + v * v) / 7) * 0.4 },
    glass: { lit: -0.34, base: 0.42, sheen: 0.5, bev: 6, grain: (u, v, s) => (h2(floor(u * 1.3), floor(v * 1.3) + s) > 0.93 ? 0.5 : 0) },   // light gathers on the far rim; bubbles
    wood: { lit: 0.42, base: 0.46, bev: 3.5, grain: (u, v, s) => (h2(floor(v * 2.1 + sin(u * 0.55 + s) * 1.1), s) - 0.5) * 0.85 },
    bone: { lit: 0.5, base: 0.5, bev: 6, grain: (u, v, s) => (vn(u * 0.9 + s, v * 0.9) - 0.5) * 0.5 + (h2(floor(u * 2.2), floor(v * 2.2) + s) > 0.93 ? -0.7 : 0) },
    paper: { lit: 0.4, base: 0.62, bev: 2.2, cell: 7, crack: -0.25, tilt: 0.42, grain: (u, v, s) => (h2(floor(u * 2.6), floor(v * 2.6) + s) - 0.5) * 0.16 },
    cloth: { lit: 0.42, base: 0.5, bev: 4, grain: (u, v, s) => sin((u + v * 0.4) * 1.5 + s) * 0.28 + (h2(floor(u * 3), floor(v * 3)) - 0.5) * 0.18 },
    leather: { lit: 0.5, base: 0.46, bev: 6, sheen: 0.08, grain: (u, v, s) => (vn(u * 1.3 + s, v * 1.3) - 0.5) * 0.55 + (vn(u * 2.7, v * 2.7 + s) > 0.78 ? -0.4 : 0) },
    lacquer: { lit: 0.42, base: 0.44, sheen: 0.42, bev: 4.5, grain: (u, v, s) => (vn(u * 0.4, v * 1.6 + s) - 0.5) * 0.14 },
    china: { lit: 0.4, base: 0.62, sheen: 0.32, bev: 7, cell: 6.4, crack: -0.3, tilt: 0.08, grain: () => 0 },   // glazed, a hairline crack or two
    leaf: { lit: 0.4, base: 0.46, bev: 4, grain: (u, v, s) => (line(u * 0.42 + abs(v) * 0.55 + s * 0.1, 0.2) ? -0.5 : 0.1) + (vn(u, v + s) - 0.5) * 0.3 },
    petal: { lit: 0.3, base: 0.56, bev: 6, grain: (u, v, s) => (sqrt(u * u + v * v) - 6) * 0.06 + (line(Math.atan2(v, u) * 5.4, 0.16) ? -0.24 : 0) },
    slime: { lit: 0.36, base: 0.44, sheen: 0.4, bev: 9, grain: (u, v, s) => (h2(floor(u * 0.9), floor(v * 0.9) + s) > 0.88 ? 0.5 : 0) },
    honey: { lit: -0.2, base: 0.5, sheen: 0.44, bev: 7, grain: (u, v, s) => (vn(u * 0.6 + s, v * 0.6) - 0.5) * 0.4 },
    fur: { lit: 0.5, base: 0.46, bev: 6, grain: (u, v, s) => (h2(floor(u * 2.4 + v * 0.5), floor(v * 0.8 + h2(floor(u * 2.4), s) * 5)) - 0.5) * 0.95 },
    plume: { lit: 0.46, base: 0.42, sheen: 0.18, bev: 4, grain: (u, v, s) => (line(u * 1.1 + abs(v) * 1.2, 0.3) ? -0.38 : 0.08) },
    glow: { lit: 0, base: 0.42, bev: 9, core: 0.62, grain: (u, v, s) => (vn(u * 0.8 + s, v * 0.8) - 0.5) * 0.3 },   // light of its own: hottest in the middle
    smoke: { lit: 0.3, base: 0.36, bev: 8, grain: (u, v, s) => (vn(u * 0.5 + s, v * 0.5) - 0.5) * 0.9 },
    planet: { lit: 0.55, base: 0.42, bev: 14, dome: 0.9, grain: (u, v, s) => (vn(u * 0.18 + s, v * 0.8) - 0.5) * 0.75 },
    skin: { lit: 0.52, base: 0.44, sheen: 0.2, bev: 9, grain: (u, v, s) => (vn(u * 0.8, v * 0.8 + s) - 0.5) * 0.24 }
  };

  // ================= the carving =================
  const mask = new Uint8Array(N * N), D = new Float32Array(N * N);
  // list: [[code, outline, outline ...] ...] in a circle of ten; look(code) -> [kind, colour]
  function carve(list, look, seed) {
    const M = { n: N, c: C, u: U, m: new Uint8Array(N * N), x: new Int8Array(N * N), y: new Int8Array(N * N), g: new Int8Array(N * N), r: [null], k: [null] };
    list.forEach((part, pi) => {
      const [kind, hex] = look(part[0], pi), K = KIND[kind] || KIND.metal; M.r.push(ramp(hex, kind)); M.k.push(K); const id = M.r.length - 1, sd = (seed || 1) * 7 + pi * 3;
      let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9; for (let i = 1; i < part.length; i++) for (const q of part[i]) { ax = min(ax, q[0]); bx = max(bx, q[0]); ay = min(ay, q[1]); by = max(by, q[1]); }
      const X0 = max(1, floor(ax * U + C) - 1), X1 = min(N - 2, Math.ceil(bx * U + C) + 1), Y0 = max(1, floor(ay * U + C) - 1), Y1 = min(N - 2, Math.ceil(by * U + C) + 1), xs = [];
      for (let y = Y0; y <= Y1; y++) { mask.fill(0, y * N + X0 - 1, y * N + X1 + 2); const v = (y + 0.5 - C) / U; xs.length = 0; for (let i = 1; i < part.length; i++) { const p = part[i]; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if ((p[a][1] > v) !== (p[b][1] > v)) xs.push(p[a][0] + (v - p[a][1]) * (p[b][0] - p[a][0]) / (p[b][1] - p[a][1])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = max(X0, Math.round(xs[i] * U + C)), e = min(X1, Math.round(xs[i + 1] * U + C) - 1); x <= e; x++) mask[y * N + x] = 1; }
      for (let x = X0 - 1; x <= X1 + 1; x++) { mask[(Y0 - 1) * N + x] = 0; mask[(Y1 + 1) * N + x] = 0; }
      // how far each point is from the edge
      for (let y = Y0 - 1; y <= Y1 + 1; y++) for (let x = X0 - 1; x <= X1 + 1; x++) D[y * N + x] = mask[y * N + x] ? 99 : 0;
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const j = y * N + x; if (mask[j]) D[j] = min(D[j], D[j - 1] + 1, D[j - N] + 1, D[j - N - 1] + 1.414, D[j - N + 1] + 1.414); }
      let dm = 1; for (let y = Y1; y >= Y0; y--) for (let x = X1; x >= X0; x--) { const j = y * N + x; if (mask[j]) { D[j] = min(D[j], D[j + 1] + 1, D[j + N] + 1, D[j + N + 1] + 1.414, D[j + N - 1] + 1.414); if (D[j] > dm) dm = D[j]; } }
      const mx = (ax + bx) / 2, my = (ay + by) / 2, rx = max(1, (bx - ax) / 2), ry = max(1, (by - ay) / 2), bev = min(K.bev * U / 4, dm * 0.9), dome = K.dome || 0.2, cs = K.cell;
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const j = y * N + x; if (!mask[j]) continue; const d = D[j], u = (x + 0.5 - C) / U, v = (y + 0.5 - C) / U; let nx = 0, ny = 0, g = 0;
        if (d < bev) { const gx = D[j + 1] - D[j - 1], gy = D[j + N] - D[j - N], l = sqrt(gx * gx + gy * gy) || 1, s = 1 - d / bev; nx = -gx / l * s; ny = -gy / l * s; }
        nx += (u - mx) / rx * dome; ny += (v - my) / ry * dome;
        if (cs) { const gx = floor(u / cs), gy = floor(v / cs); let b1 = 99, b2 = 99, r1 = 0, r2 = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = (gx + a + h2(gx + a + sd, gy + b)) * cs, q = (gy + b + h2(gx + a, gy + b + sd + 31)) * cs, e = sqrt((u - p) * (u - p) + (v - q) * (v - q)); if (e < b1) { b2 = b1; b1 = e; r1 = h2(gx + a + 7, gy + b + sd); r2 = h2(gx + a + 3, gy + b + sd + 9); } else if (e < b2) b2 = e; } nx += (r1 - 0.5) * K.tilt; ny += (r2 - 0.5) * K.tilt; if (b2 - b1 < 0.36) g += K.crack; }
        g += K.grain(u - mx, v - my, sd); if (K.core) g += (min(d, 16) / min(dm, 16) - 0.5) * K.core * 2;
        if (d <= 1.9 && M.m[j]) g = -1.6;   // the seam where one piece sits on another
        M.m[j] = id; M.x[j] = max(-127, min(127, nx * 100)); M.y[j] = max(-127, min(127, ny * 100)); M.g[j] = max(-127, min(127, g * 60));
      }
    });
    return M;
  }
  EM.carve = carve;

  // ================= who is made of what =================
  // codes of the outlines in js/skill-show.js: 1 dark, 2 main, 3 light, 4 white, 5 second, 6 third, 7 near-black, 8-12 rainbow
  const ALLK = {
    bolt: 'gold', ice: 'ice', fire: 'glow', wind: 'glass', rock: 'stone', sand: 'gold', water: 'glass', shadow: 'metal', void: 'lacquer', light: 'gold', glass: 'glass', petal: 'petal', star: 'gem', time: 'gold', smoke: 'stone', metal: 'metal', paper: 'paper', beast: 'fur',
    string: 'wood', chi: 'petal', feather: 'plume', bone: 'bone', spore: 'leaf', ink: 'lacquer', moon: 'metal', sound: 'bronze', impact: 'leather', blast: 'metal', gravity: 'planet', magma: 'magma', magnet: 'lacquer', card: 'paper', ribbon: 'cloth', blood: 'metal', bee: 'honey', curse: 'gem',
    prism: 'glass', steam: 'metal', slime: 'slime', spear: 'metal', alchemy: 'glass', shield: 'metal', crystal: 'crystal', salt: 'cloth', mimic: 'china', mech: 'metal', kite: 'cloth', taiji: 'lacquer', singularity: 'gem'
  };
  const OWN = EM.OWN = {   // [kind, colour] for a code, where the hero's two colours would be wrong for the thing
    kael: { 2: ['glow', '#ff9a1a'], 4: ['glow', '#fff0b0'] }, garo: { 3: ['metal', '#9aa8bd'], 4: ['metal', '#d4deea'], 2: ['metal', '#5d6b80'], 1: ['metal', '#39455a'] }, oda: { 2: ['bronze', '#a8662a'], 3: ['bronze', '#d49a4a'], 1: ['bronze', '#5e3412'], 4: ['bronze', '#e8c070'] },
    hart: { 1: ['wood', '#6d4326'], 3: ['metal', '#aab4c0'], 4: ['metal', '#dfe6ee'], 2: ['cloth', '#bc3a3e'] }, vesna: { 1: ['wood', '#3e2420'], 2: ['metal', '#9a1c26'], 4: ['metal', '#d8dce4'], 5: ['gem', '#d00018'] }, aldric: { 2: ['gold', '#d9b648'], 3: ['metal', '#aeb8c8'], 4: ['metal', '#e6ecf4'], 1: ['leather', '#5a3a24'] },
    maren: { 2: ['wood', '#4e5a52'], 3: ['metal', '#3fa89a'], 4: ['metal', '#c8f4ea'] }, yara: { 2: ['wood', '#8a5a2a'], 3: ['gold', '#f0c030'], 4: ['gold', '#fff0a8'], 5: ['plume', '#f4f0e0'] }, tarek: { 2: ['metal', '#a8862e'], 3: ['metal', '#d8b850'], 4: ['metal', '#fff0b8'] },
    tor: { 2: ['metal', '#4f6c8c'], 3: ['metal', '#7f9cba'], 1: ['metal', '#33485e'], 4: ['gold', '#e8c860'] }, taro: { 2: ['cloth', '#d8c08a'], 3: ['cloth', '#f4e6be'], 4: ['paper', '#ffffff'] }, isa: { 2: ['lacquer', '#c81e3c'], 4: ['paper', '#ffe9e4'], 1: ['lacquer', '#6a0c20'] },
    pell: { 2: ['wood', '#8a3a6a'], 3: ['cloth', '#f0b8dc'], 4: ['wood', '#f0d8c0'] }, orin: { 2: ['wood', '#a030b8'], 4: ['glow', '#ff9cff'], 1: ['wood', '#4a1460'], 3: ['gold', '#e8b8ff'] }, tessa: { 2: ['gold', '#c88a50'], 4: ['china', '#fff4e6'], 1: ['metal', '#40303a'], 3: ['gold', '#f0c088'] },
    fumi: { 2: ['bronze', '#b07a3c'], 4: ['china', '#f4f2ea'], 1: ['metal', '#40444c'], 8: ['metal', '#e03a3a'], 3: ['bronze', '#d8a860'] }, jax: { 2: ['bronze', '#a8622e'], 3: ['gold', '#e8b050'], 4: ['gold', '#ffe8a8'], 1: ['metal', '#4a2a18'] }, dyna: { 2: ['metal', '#8a6a20'], 3: ['glow', '#ffd860'], 6: ['lacquer', '#d02a20'], 4: ['gold', '#fff0b0'] },
    ferra: { 2: ['metal', '#6e86a8'], 3: ['metal', '#a8bcd8'], 1: ['metal', '#394a62'], 4: ['metal', '#e8f0ff'] }, mako: { 2: ['metal', '#e08018'], 3: ['metal', '#ffb050'], 8: ['metal', '#d02a30'], 1: ['metal', '#4a3a30'], 4: ['glass', '#d8f0ff'], 5: ['glow', '#ffd060'] },
    vex: { 2: ['lacquer', '#c8202e'], 4: ['metal', '#d0d8e0'], 3: ['glow', '#a8f0f4'] }, zara: { 4: ['paper', '#fffaf0'], 2: ['gold', '#e0b040'], 7: ['lacquer', '#1c1420'] }, rook: { 2: ['stone', '#2a9a90'], 3: ['stone', '#62c8bc'], 4: ['stone', '#b8ece4'], 1: ['stone', '#145a56'] },
    ryo: { 4: ['china', '#f4efe6'], 7: ['lacquer', '#26222c'] }, rue: { 4: ['china', '#fff0ea'], 2: ['lacquer', '#c84a5a'], 7: ['lacquer', '#2a1420'] }, bando: { 2: ['leather', '#7cae28'], 3: ['cloth', '#d8f0a0'], 1: ['cloth', '#4a7014'], 4: ['cloth', '#f4ffd8'] }, vesper: { 3: ['metal', '#c86a88'], 1: ['leather', '#5a1c30'], 4: ['metal', '#ffe0ea'], 2: ['gem', '#ff4d7a'] },
    sora: { 2: ['cloth', '#58b8d8'], 4: ['cloth', '#eefcff'], 1: ['wood', '#6a4a30'], 3: ['cloth', '#f08a5a'] }, sable: { 3: ['metal', '#8a80c8'], 4: ['metal', '#d8d4ff'], 1: ['leather', '#352a60'], 2: ['metal', '#7060c0'], 5: ['glow', '#c8c0ff'] }, noct: { 3: ['metal', '#8ad8d0'], 4: ['metal', '#e0fffb'], 7: ['lacquer', '#0c1a20'], 2: ['metal', '#3c9a90'] },
    vega: { 2: ['planet', '#8a5ae8'], 1: ['planet', '#4a2a98'], 4: ['ice', '#d8c8ff'] }, thorne: { 3: ['bone', '#d8d2ae'], 4: ['bone', '#fbf8e4'], 7: ['lacquer', '#1a1610'], 1: ['bone', '#6e6848'] }, elixa: { 4: ['glass', '#c8d8f0'], 2: ['slime', '#8a4ae0'], 3: ['glow', '#d8b0ff'], 1: ['wood', '#8a5a34'] }, moro: { 2: ['smoke', '#4e528c'], 3: ['smoke', '#6a70b0'], 1: ['smoke', '#22244a'] },
    brakk: { 2: ['stone', '#a8834a'], 3: ['stone', '#d0ac70'], 1: ['stone', '#5e4626'], 4: ['stone', '#f0dca8'] }, dune: { 2: ['gold', '#c08a30'], 4: ['gold', '#f4d890'], 3: ['stone', '#d8aa58'] }, ashka: { 1: ['magma', '#ff6a18'], 2: ['glow', '#ff5a10'], 3: ['glow', '#ffc040'], 4: ['glow', '#fff4c8'] },
    mika: { 3: ['metal', '#98a4e8'], 4: ['metal', '#eef0ff'], 2: ['metal', '#6874c8'] }, kiri: { 2: ['paper', '#e83a58'], 4: ['paper', '#fff6f4'], 3: ['paper', '#ff9aa8'], 1: ['paper', '#8a1428'] }, opal: { 2: ['crystal', '#f07ab8'], 3: ['crystal', '#f8c0d8'], 4: ['crystal', '#fffbe8'], 6: ['crystal', '#c8a8f8'] },
    lux: { 4: ['glass', '#e8f8ff'], 3: ['glow', '#ffffff'], 8: ['glow', '#ff4d6d'], 9: ['glow', '#ff9f1c'], 10: ['glow', '#ffe066'], 11: ['glow', '#52de97'], 12: ['glow', '#4cc9f0'] }, slick: { 1: ['slime', '#24704a'], 4: ['slime', '#e8fff0'] }, ume: { 2: ['petal', '#8ad818'], 6: ['petal', '#f4d040'], 1: ['leaf', '#3a7a10'], 4: ['bone', '#fbffe8'], 5: ['petal', '#f04a7a'] },
    hollis: { 2: ['stone', '#6a994e'], 1: ['stone', '#2e4e22'], 3: ['stone', '#a8cc80'], 4: ['stone', '#e0ffc8'] }, brann: { 2: ['fur', '#5a3a34'], 4: ['bone', '#fff0e4'] }, itsuki2: { 2: ['gem', '#8a3ae0'], 3: ['gem', '#c088ff'], 5: ['glow', '#e0a8ff'], 7: ['lacquer', '#140a24'], 4: ['glow', '#ffffff'] },
    corvin: { 1: ['plume', '#241436'], 2: ['plume', '#5a2a90'], 3: ['plume', '#8a5ac8'], 4: ['glow', '#ff4a5a'] }, apis: { 2: ['honey', '#e89010'], 1: ['honey', '#8a4a08'], 3: ['honey', '#ffc848'], 4: ['bone', '#fff4d0'] }, hex: { 2: ['gem', '#48c8a8'], 7: ['lacquer', '#0a1a1c'], 3: ['gem', '#a0ffe4'] }, coda: { 2: ['cloth', '#e8489f'], 3: ['cloth', '#ff9ad0'], 4: ['cloth', '#ffe8f4'] }
  };
  const FIVEK = [['glow', 'glow', 'glow'], ['glass', 'glass', 'glass'], ['gold', 'gold', 'glow'], ['stone', 'stone', 'stone'], ['glass', 'glass', 'glass']];
  const seedOf = id => { let n = 3; for (let i = 0; i < id.length; i++) n = n * 31 + id.charCodeAt(i) & 1023; return n; };
  // the carving for an outline list; pal: the palette js/strike-plus.js made for the hero
  EM.of = (id, L, pal, slot) => {
    if (L.M) return L.M; const st = SW.skillfx.styleOf(id), k0 = ALLK[st] || 'metal', css = pal.css, hx = c => { const m = c.match(/\d+/g); return '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''); };
    return (L.M = carve(L, code => { const o = OWN[id] && OWN[id][code]; if (o) return o; const kind = id === 'itsuki' ? FIVEK[((slot || 0) % 5 + 5) % 5][code === 4 ? 2 : code === 3 ? 1 : 0] : k0; return [kind, hx(css[code] || css[2])]; }, seedOf(id)));
  };

  // ================= the pieces a hit knocks loose, in a circle of ten =================
  const po = s => s.split(' ').map(q => q.split(',').map(Number));
  const SH = {
    chunk: [[2, po('-9,-3 -5,-9 2,-8 8,-5 9,2 5,8 -3,9 -8,4')]], chunk2: [[2, po('-8,-6 1,-9 8,-6 7,3 9,7 -2,7 -9,2')]], slab: [[2, po('-11,-3 -4,-6 9,-5 11,1 4,5 -9,4')]],
    shard: [[2, po('-10,2 -4,-4 12,-1 2,4')], [4, po('-4,-4 12,-1 -2,0')]], spike: [[2, po('-9,-3 11,0 -9,4 -6,0')]], splinter: [[2, po('-12,-1 -4,-3 12,-1 8,1 -2,3 -11,2')]],
    feather: [[2, po('-12,1 -7,-3 2,-4.6 9,-2.6 12,0 8,2.4 1,3.6 -6,2.4')], [4, po('-13,1.2 -4,-.5 9,-.6 9,.3 -4,.7 -13,2')]], tuft: [[2, po('-8,1 -3,-3 4,-7 2,-3 9,-3 4,0 10,3 3,2 4,6 -3,3')]], leaf: [[2, po('-11,0 -5,-5 3,-5 11,0 3,5 -5,5')], [3, po('-12,-.6 10,-.4 10,.4 -12,.6')]],
    petal: [[2, po('-9,0 -4,-5 4,-6 9,-3 6,0 9,3 4,6 -4,5')]], gear: [[2, [...Array(24)].map((_, i) => { const a = i / 24 * PI * 2, r = (i >> 1) & 1 ? 10 : 7; return [cos(a) * r, sin(a) * r]; }), [...Array(12)].map((_, i) => [cos(i / 6 * PI) * 3, sin(i / 6 * PI) * 3])]],
    bolt: [[2, po('-10,-5 -4,-5 -4,-2.6 10,-2.6 10,2.6 -4,2.6 -4,5 -10,5')], [1, po('0,-2.6 1.4,-2.6 1.4,2.6 0,2.6'), po('4,-2.6 5.4,-2.6 5.4,2.6 4,2.6')]], coin: [[2, [...Array(18)].map((_, i) => [cos(i / 9 * PI) * 9, sin(i / 9 * PI) * 9])], [3, [...Array(18)].map((_, i) => [cos(i / 9 * PI) * 6, sin(i / 9 * PI) * 6]), po('-1.6,-3 1.6,-3 1.6,3 -1.6,3')]],
    card: [[4, po('-7,-10 7,-10 7,10 -7,10')], [2, po('0,-6 4.6,0 0,6 -4.6,0')]], bone: [[3, po('-11,-5 -8,-6 -6,-2 6,-2 8,-6 11,-5 10,0 11,5 8,6 6,2 -6,2 -8,6 -11,5 -10,0')]], scrap: [[4, po('-8,-6 2,-9 9,-3 5,1 8,7 -3,8 -9,3 -5,0')]], drop: [[2, po('0,-11 5,-2 6,4 3,8 -3,8 -6,4 -5,-2')], [4, po('-3,1 -1,-2 -1,4 -3,5')]],
    star: [[2, [...Array(8)].map((_, i) => { const a = i / 8 * PI * 2, r = i & 1 ? 3 : 10; return [cos(a) * r, sin(a) * r]; })]], link: [[2, po('-10,-5 10,-5 10,5 -10,5'), po('-6,-1.8 6,-1.8 6,1.8 -6,1.8')]], scute: [[2, po('-8,-5 0,-9 8,-5 8,5 0,9 -8,5')], [3, po('-4,-2.6 0,-4.6 4,-2.6 4,2.6 0,4.6 -4,2.6')]], ember: [[3, po('0,-10 4,-2 3,6 0,9 -4,5 -4,-1')]],
    needle: [[2, po('-13,-.9 13,-.3 13,.3 -13,.9')]], ringlet: [[2, [...Array(18)].map((_, i) => [cos(i / 9 * PI) * 9, sin(i / 9 * PI) * 9]), [...Array(18)].map((_, i) => [cos(i / 9 * PI) * 5.6, sin(i / 9 * PI) * 5.6])]], cube: [[2, po('-7,-7 7,-7 7,7 -7,7')], [4, po('-7,-7 7,-7 4,-4 -4,-4')]], fang: [[4, po('-9,-5 -3,-5 10,3 -4,4 -9,3')]], moth: [[2, po('0,0 -9,-8 -11,-1 -5,3'), po('0,0 9,-8 11,-1 5,3')], [4, po('-1,-3 1,-3 1,5 -1,5')]], cog: [[2, po('-9,-2 9,-2 9,2 -9,2')]]
  };
  // [shape, kind, colour] lists; the first is thrown most
  const DEB = EM.DEB = {
    kael: [['ember', 'glow', '#ffb030'], ['cog', 'bronze', '#a86a28']], nyra: [['shard', 'ice', '#7fd0f8'], ['star', 'ice', '#c8f0ff']], fenn: [['tuft', 'fur', '#8a78c8'], ['spike', 'glow', '#c8b0ff']], isolde: [['shard', 'ice', '#90dcff'], ['feather', 'ice', '#c8f0ff']], brakk: [['chunk', 'stone', '#a8834a'], ['chunk2', 'stone', '#8a6a3c'], ['slab', 'stone', '#c0a068']],
    pyra: [['feather', 'glow', '#ff8a30'], ['ember', 'glow', '#ffd060']], gale: [['leaf', 'leaf', '#4ab070'], ['leaf', 'leaf', '#8ad890']], ashka: [['chunk', 'magma', '#ff6a18'], ['ember', 'glow', '#ffa030']], dyna: [['splinter', 'paper', '#d02a20'], ['star', 'glow', '#ffd860'], ['bolt', 'metal', '#8a6a20']], vesper: [['moth', 'cloth', '#e04a78'], ['spike', 'metal', '#c86a88']],
    orin: [['splinter', 'wood', '#8a30a0'], ['cog', 'gold', '#e8b8ff']], mira: [['shard', 'glass', '#c8d8f8'], ['spike', 'glass', '#e8f0ff']], noct: [['spike', 'metal', '#4ab0a8'], ['star', 'metal', '#8ad8d0']], bando: [['tuft', 'cloth', '#c8e880'], ['chunk', 'stone', '#7a8a50']], aldric: [['cog', 'metal', '#aeb8c8'], ['star', 'gold', '#f0d880']], sen: [['petal', 'petal', '#ff9ac0'], ['petal', 'petal', '#ffd0e0']],
    vega: [['chunk', 'stone', '#7a5ac8'], ['star', 'gem', '#c8a8ff']], tessa: [['gear', 'gold', '#d09858'], ['cog', 'gold', '#f0c088']], jax: [['cog', 'gold', '#d8a040'], ['coin', 'gold', '#f0c050']], ferra: [['gear', 'metal', '#7a92b4'], ['bolt', 'metal', '#a8bcd8'], ['slab', 'metal', '#5a6e8c']], kiri: [['scrap', 'paper', '#ff6a80'], ['scrap', 'paper', '#fff0f0']], tarn: [['chunk', 'stone', '#5a7ab0'], ['slab', 'stone', '#48649a']],
    maren: [['drop', 'glass', '#40c0b0'], ['drop', 'glass', '#90f0e0']], yara: [['feather', 'plume', '#f4e8b0'], ['spike', 'gold', '#f0c030']], brann: [['tuft', 'fur', '#6a443a'], ['chunk', 'stone', '#8a5a50'], ['fang', 'bone', '#fff0e0']], rook: [['chunk', 'stone', '#3aa89c'], ['cube', 'stone', '#62c8bc']], sable: [['spike', 'metal', '#8a80c8'], ['needle', 'glow', '#d0c8ff']], dune: [['chunk', 'stone', '#d0a04a'], ['slab', 'stone', '#e8c47c']],
    moro: [['drop', 'smoke', '#4a4e88'], ['spike', 'smoke', '#6a70b0']], pell: [['splinter', 'wood', '#9a4a78'], ['needle', 'metal', '#f0b8dc']], hollis: [['scute', 'stone', '#6a994e'], ['chunk', 'stone', '#5a7a44'], ['leaf', 'leaf', '#88b060']], kestra: [['feather', 'glow', '#ff7a30'], ['splinter', 'wood', '#a04a24']], ivo: [['star', 'gold', '#ffc030'], ['chunk', 'stone', '#c89850']], nami: [['drop', 'glass', '#3aa0e0'], ['fang', 'bone', '#f0f8ff']],
    lin: [['petal', 'petal', '#a0ecf4'], ['petal', 'petal', '#e8feff']], corvin: [['feather', 'plume', '#3a1c5a'], ['feather', 'plume', '#5a2a90']], thorne: [['bone', 'bone', '#d8d2ae'], ['spike', 'bone', '#f4f0d8']], ume: [['petal', 'petal', '#a0e030'], ['leaf', 'leaf', '#4a9020']], tarek: [['link', 'metal', '#c09a38'], ['chunk', 'stone', '#9a8a60']], isa: [['drop', 'lacquer', '#d02848'], ['scrap', 'paper', '#ffe8e0']],
    garo: [['spike', 'metal', '#a8b6ca'], ['cog', 'metal', '#7a889c']], mika: [['star', 'metal', '#c0c8ff'], ['shard', 'metal', '#98a4e8']], oda: [['chunk', 'bronze', '#a8662a'], ['ringlet', 'bronze', '#d49a4a']], convergence: [['shard', 'crystal', '#a078f0'], ['shard', 'crystal', '#d8c0ff']], vex: [['bolt', 'metal', '#a8b4c0'], ['cog', 'lacquer', '#c8202e']], zara: [['card', 'paper', '#f0b840'], ['coin', 'gold', '#ffd166']],
    coda: [['cog', 'cloth', '#f068b8'], ['star', 'gem', '#ffb0dc']], vesna: [['drop', 'gem', '#c80018'], ['spike', 'gem', '#900010']], apis: [['scute', 'honey', '#f0a020'], ['drop', 'honey', '#ffc040']], hex: [['needle', 'metal', '#a0ffe4'], ['star', 'gem', '#60e8c8']], lux: [['shard', 'glass', '#b0ecff'], ['star', 'glow', '#fff0a0']], fumi: [['bolt', 'bronze', '#b07a3c'], ['gear', 'metal', '#8a929c']],
    slick: [['drop', 'slime', '#3aa870'], ['drop', 'slime', '#80e0a8']], kova: [['tuft', 'fur', '#e07820'], ['tuft', 'fur', '#f8f0e0'], ['tuft', 'fur', '#241a26']], hart: [['splinter', 'wood', '#8a5a34'], ['tuft', 'cloth', '#c83a40']], elixa: [['shard', 'glass', '#d0c0ff'], ['drop', 'slime', '#a060f0']], tor: [['slab', 'metal', '#5a7898'], ['bolt', 'metal', '#90a8c0']], opal: [['shard', 'crystal', '#f890c4'], ['shard', 'crystal', '#c8e8f8']],
    taro: [['cube', 'crystal', '#fff4e0'], ['chunk', 'stone', '#c8a870']], rue: [['scrap', 'china', '#fff0ea'], ['shard', 'china', '#ffb0b0']], mako: [['bolt', 'metal', '#e08018'], ['slab', 'metal', '#6a7078'], ['gear', 'metal', '#a8a8b0']], sora: [['scrap', 'cloth', '#90e0f0'], ['splinter', 'wood', '#9a7a54']], ryo: [['drop', 'lacquer', '#2a2630'], ['petal', 'china', '#f8f4ec']], itsuki: [['star', 'glow', '#ffd060'], ['chunk', 'stone', '#c0a060']],
    itsuki2: [['star', 'gem', '#b070ff'], ['shard', 'gem', '#7030c8']]
  };
  // the carved pieces of a hero; kova throws feathers or shell instead of fur when those beasts strike
  const SUB = { kova1: [['feather', 'plume', '#3a60a8'], ['feather', 'plume', '#f0f6ff']], kova2: [['scute', 'stone', '#3a9a58'], ['spike', 'bone', '#e8dca8'], ['chunk', 'stone', '#5a7a5a']], itsuki0: [['ember', 'glow', '#ff7a30'], ['ember', 'glow', '#ffd060']], itsuki1: [['leaf', 'leaf', '#3fcf8a'], ['leaf', 'leaf', '#90f0c0']], itsuki2_: [['spike', 'glow', '#ffd040'], ['star', 'glow', '#fff8c0']], itsuki3: [['chunk', 'stone', '#b08a48'], ['slab', 'stone', '#d0b070']], itsuki4: [['drop', 'glass', '#40b8f0'], ['drop', 'glass', '#a0e8ff']] };
  const DC = {};
  EM.pieces = (id, slot) => {
    const sub = id === 'kova' ? (slot === 1 ? 'kova1' : slot === 2 || slot === 3 ? 'kova2' : '') : id === 'itsuki' ? 'itsuki' + (((slot || 0) % 5 + 5) % 5) + (slot % 5 === 2 ? '_' : '') : '', key = id + '|' + sub; if (DC[key]) return DC[key];
    const L = (sub && SUB[sub]) || DEB[id] || [['chunk', 'stone', '#8a8a92']];
    return (DC[key] = L.map((q, i) => { const dark = q[2]; return carve(SH[q[0]] || SH.chunk, code => [q[1], code === 4 ? '#ffffff' : code === 3 ? lighter(dark, 0.3) : code === 1 ? lighter(dark, -0.4) : dark], 3 + i * 5 + seedOf(id)); }));
  };
  const lighter = (h, k) => { const c = rgb(h).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  EM.lighter = lighter;
  EM.HEAVYP = { chunk: 1, chunk2: 1, slab: 1, gear: 1, bolt: 1, link: 1, cube: 1, scute: 1, coin: 1, ringlet: 1 };
  EM.heavy = (id, slot, i) => { const L = DEB[id] || [], q = L[i % (L.length || 1)]; return q && (q[1] === 'stone' || q[1] === 'metal' || q[1] === 'bronze' || q[1] === 'magma') ? 1 : 0; };
})();
