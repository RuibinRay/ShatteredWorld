'use strict';
// Shattered Worlds - The Hollow Crown, episode 4: THE HIDDEN VILLAGE, as scenes for story mode (chapter 4). The film's own
// scene scripts; the long ones are cut where a fight or a job is played (js/story/ch04-stage.js, boss-brann.js).
// The words are the film's Chinese; the English is in js/film/ep04-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx;
  const GOLD = '#ffe27a', AMBER = '#ffb040', VIO = '#c08aff', ICE = '#bfe0ff', SALT = '#fff6d5', GREEN = '#7affc0';
  const P = (x, y) => ({ x, y, scale: 1, pose: 'idle' });
  // a real close-up (waist up): 'close' only frames the whole body at these sprite sizes. n > 0 = a quick move instead of a cut
  const face = (S, a, dx, z, n) => { z = z || 4.2; const s = a.scale || 1, low = /^kneel|sit/.test(a.pose) ? 9 : 0, x = a.x + (dx || 0), y = a.y - (30 - low) * s; if (n) return S.camTo(x, y, z, n, 'io'); S.camSet(x, y, z); };
  const R = (c, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function LN(c, col, x0, y0, x1, y1, t) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); t = t || 1; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; c.fillStyle = col; for (let i = 0; i < 3000; i++) { c.fillRect(x0 - (t >> 1), y0 - (t >> 1), t, t); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  const rgba = (hex, a) => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + Math.max(0, a) + ')';
  const soft = (c, x, y, r, hex, a) => { if (r <= 0 || a <= 0) return; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(0.5, rgba(hex, a * 0.45)); gr.addColorStop(1, rgba(hex, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const glow = (c, x, y, r, hex, a) => { c.globalCompositeOperation = 'lighter'; soft(c, x, y, r, hex, a); c.globalCompositeOperation = 'source-over'; };
  const rnd = seed => { let n = seed; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mixH = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = s => { const u = (p >> s) & 255, v = (q >> s) & 255; return Math.round(u + (v - u) * k); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; };
  const disc = (c, col, x, y, r) => { for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3); R(c, col, x - dx, y + dy, dx * 2 + 1, 1); } };
  // names for the subtitle bar (the game's own where it has one)
  const NM = { tor: '托尔', taro: '太郎', kova: '科瓦', ume: '梅', oda: '奥达', garo: '加罗', ivo: '伊沃', brakk: '布拉克', hollis: '霍利斯', kid: '村里的孩子', brann: '布兰' };
  // a slow push-in once the line's own camera move has settled (no shot sits still)
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 520, 'lin'); });
  // a one-line name card (name, what they are) on a first appearance, each in its own tag colour
  const nameCard = (S, nm, sub, col, frames) => { const c = { a: 0 }; S.tween(c, { a: 1 }, 16, 'lin');
    const f = cx => { cx.globalAlpha = Math.max(0, Math.min(1, c.a)); cx.fillStyle = 'rgba(8,6,16,0.6)'; cx.fillRect(84, 136, 560, sub ? 118 : 80); cx.fillStyle = col; cx.fillRect(96, 148, 8, sub ? 94 : 56);
      MV.txt(cx, nm, 124, 178, 50, '#ffffff', { align: 'left', ls: 6 }); if (sub) MV.txt(cx, sub, 126, 226, 28, col, { align: 'left', weight: '500', ls: 4 }); cx.globalAlpha = 1; };
    S.caps.push(f); S.fork(function* () { yield frames || 160; S.tween(c, { a: 0 }, 20, 'lin'); yield 22; const i = S.caps.indexOf(f); if (i >= 0) S.caps.splice(i, 1); }); };
  // first line spoken in the episode -> name card (scene where it happens, sub line, tag colour)
  const FIRST = { tor: ['e4_e_gate', '守门人 · 拿盾的', '#7aa8e8'], garo: ['e4_e_gate', '隐村的铁匠', '#ff9a4a'], hollis: ['e4_g1_ring', '地表的队长', '#8fc46a'], taro: ['e4_g2_out', '石圈的摔跤手', '#e8c46a'],
    brakk: ['e4_h_brakk', '带龙的大个子 · 不是布兰', '#c9a36a'], ivo: ['e4_i_dawn', '天亮前跑台阶的人', '#7affd8'], ume: ['e4_j1_glow', '荧野的人', '#9cff7a'], kova: ['e4_j1_glow', '荧野 · 梅的伙伴', '#c8a8ff'], dune: ['e4_k_dune', '沙里的人', '#e8b878'] };
  const say = function* (S, who, text, o) {
    o = Object.assign({}, o || {}); const id = who && typeof who === 'object' ? who.id : who;
    if (FIRST[id] && S.name === FIRST[id][0]) { S._nc = S._nc || {}; if (!S._nc[id]) { S._nc[id] = 1; nameCard(S, NM[id] || MV.nameOf(id), FIRST[id][1], FIRST[id][2]); } }
    if (who && typeof who === 'object' && who.sheet === 'rook' && who.id !== 'rook' && !o.name) o.name = MV.nameOf('rook');
    if (!o.name && NM[id]) o.name = NM[id];
    // a line longer than one subtitle page is said as several lines, each held long enough to read
    const full = text; if (full.length > 50) { const parts = full.match(/[^。！？…]+[。！？…—]*/g) || [full], chunks = []; let cur = '';
      for (const p of parts) { if (cur && (cur + p).length > 50) { chunks.push(cur); cur = p; } else cur += p; } if (cur) chunks.push(cur);
      if (chunks.length > 1) { for (let i = 0; i < chunks.length; i++) yield* say(S, who, chunks[i], i ? Object.assign({}, o, { shot: false, push: 0, emote: null, camFrames: 0 }) : o); return; } }
    const n = full.length; o.hold = (o.hold || 0) - 4 - Math.round(n * 6.8); if (o.cps == null) o.cps = 18; if (o.gap == null) o.gap = 4; if (o.push !== 0) push(S, o.k); yield* S.say(who, text, o);
  };
  const sayG = function* (S, group, who, text, o) { S.frame(group, { frames: (o && o.cf) || 30, zmax: (o && o.zmax) || 2.3 }); yield* say(S, who, text, Object.assign({ shot: false }, o || {})); };
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };
  const rise = function* (S, a, then) { S.pose(a, 'kneelup'); yield 16; S.pose(a, 'rise', 0); yield 10; S.pose(a, 'rise', 1); yield 10; S.pose(a, then || 'idle'); };
  const slide = function* (a, dx, n, dy) { const x0 = a.x, y0 = a.y; for (let i = 1; i <= n; i++) { const k = 1 - (1 - i / n) * (1 - i / n); a.x = x0 + dx * k; if (dy) a.y = y0 + dy * k; yield 1; } };
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.42) fx.flashT = fx.flashMax * 0.42; };
  const scene = (id, fn) => MV.scene(id, function* (S) { const f0 = S.flash; S.flash = function (col, frames) { f0.call(this, col, frames); this.flashA = Math.min(this.flashA, 0.34); }; S.impact = function () { }; S.fork(function* () { for (; ;) { capFx(); yield 1; } }); yield* fn(S); });
  const wolfDraw = (c, x, y, s, dir, o) => { if (SW.fennWolf && SW.fennWolf.wolf) SW.fennWolf.wolf(c, x, y, s, dir, o); };
  const clone = (S, x, o) => S.add('rook' + Math.round(x), Object.assign({ sheet: 'rook', x, face: 1, alpha: 0.62, name: MV.nameOf('rook') }, o || {}));
  const blank = (id, ground) => MV.paintSet({ id, layers: [], ground: ground || 224 });
  const clans = () => MV.paintSet({ id: 'e4_clans', layers: [{ src: '/assets/source/bg_vs_clans.png' }], ground: 226 });
  MV.img('/assets/source/bg_vs_clans.png'); ['ult_brann', 'ult_taro', 'hero_nami', 'hero_sen'].forEach(n => MV.img('/assets/source/' + n + '.png'));

  // ---- small things in a hand (st.on; st.dx/dy offsets from the feet)
  const hold = (S, a, st, kind) => S.addDraw((c, cx, cy, t) => {
    if (!st.on || a.hidden) return; const f = a.face, x = Math.round(a.x + f * (st.dx == null ? 8 : st.dx) - cx), y = Math.round(a.y - (st.dy == null ? 11 : st.dy) - cy);
    if (kind === 'scarf') { R(c, '#2a0a0a', x - 3, y - 4, 7, 8); R(c, '#c8302a', x - 2, y - 3, 5, 6); R(c, '#e85a4a', x - 2, y - 3, 5, 1); R(c, '#c8302a', x - 1, y + 3, 2, 3); }
    else if (kind === 'bowl') { R(c, '#1a1008', x - 4, y - 3, 8, 4); R(c, '#8a5a30', x - 3, y - 2, 6, 2); R(c, '#4a2a14', x - 3, y - 3, 6, 1); if ((t >> 4) % 3 === 0) R(c, '#d8d0c8', x - 1, y - 6, 1, 2); }
    else if (kind === 'band') { R(c, '#141418', x - 5, y - 3, 10, 4); R(c, '#3a3a42', x - 4, y - 2, 8, 2); R(c, '#c8ccd8', x - 1, y - 2, 3, 2); R(c, '#ffd27a', x, y - 2, 1, 1); }
    else if (kind === 'arrowhead') { R(c, '#141018', x - 3, y - 3, 7, 3); R(c, '#c8b878', x - 2, y - 2, 5, 1); R(c, '#fff0b0', x + f * 2, y - 2, 1, 1); }
    else if (kind === 'honey') { R(c, '#0c1a0c', x - 4, y - 5, 8, 6); R(c, '#3a7a3a', x - 3, y - 4, 6, 4); R(c, '#ffc23a', x - 2, y - 3, 4, 2); R(c, '#fff0a0', x - 2, y - 3, 1, 1); }
    else if (kind === 'coin') { R(c, '#1a0c06', x - 2, y - 3, 5, 5); R(c, '#b0703a', x - 1, y - 2, 3, 3); R(c, '#6a9a6a', x + 1, y - 2, 1, 3); glow(c, x, y - 1, 5, '#ffb070', 0.3); }
    else if (kind === 'book') { R(c, '#140a06', x - 4, y - 6, 8, 7); R(c, '#6a3e22', x - 3, y - 5, 6, 5); R(c, '#d8c8a0', x - 3, y - 1, 6, 1); }
    else if (kind === 'lamp') { R(c, '#141018', x - 3, y - 7, 6, 8); R(c, '#ffd27a', x - 2, y - 6, 4, 5); R(c, '#5a4a3a', x - 3, y - 9, 6, 2); glow(c, x, y - 3, 26, '#ffcf6a', 0.6); }
    else if (kind === 'rag') { R(c, '#141014', x - 5, y - 4, 10, 5); R(c, '#4a4038', x - 4, y - 3, 8, 3); R(c, '#6a5e50', x - 4, y - 3, 8, 1); }
    else if (kind === 'guard') { R(c, '#141018', x - 5, y - 3, 10, 4); R(c, '#8a92a0', x - 4, y - 2, 8, 2); R(c, GOLD, x - 4, y - 2, 8, 1); }
    else if (kind === 'stick') { LN(c, '#2a1a10', x, y + 11, x + f * 2, y - 12, 2); LN(c, '#7a5a3a', x, y + 10, x + f * 2, y - 11, 1); }
  }, st.z == null ? 0.5 : st.z);
  // Kael's new arm guard: a grey shell along the forearm with a ridge of Sky steel (st.lit: the lightning living in it)
  const armGuard = (S, a, st) => S.addDraw((c, cx, cy, t) => {
    if (!st.on || a.hidden) return; const sit = a.pose === 'sit', f = a.face, x = Math.round(a.x + f * (sit ? 7 : 5) - cx), y = Math.round(a.y - (sit ? 9 : 16) - cy);
    R(c, '#141018', x - 4, y - 1, 8, 4); R(c, '#8a92a0', x - 3, y, 6, 2); R(c, st.lit > 0 && (t >> 2) % 2 ? '#fff6c8' : '#c8a040', x - 3, y, 6, 1);
    if (st.lit > 0) glow(c, x, y, 9 + 3 * Math.sin(t * 0.2), AMBER, 0.45 * st.lit);
  }, 0.55);
  // a bright projectile
  function dart(S, st) {
    S.addDraw((c, cx, cy) => { if (!st.on) return; const x = Math.round(st.x - cx), y = Math.round(st.y - cy); glow(c, x, y, 9, st.col || AMBER, 0.85 * (st.a == null ? 1 : st.a)); R(c, '#fff6c8', x - 1, y - 1, 3, 3); for (let k = 1; k < 6; k++) R(c, GOLD, x - st.d * k * 2, y, 1, 1); }, 1.2);
    return st;
  }
  // breath steaming off a big man in the cold
  const breath = (S, a, st) => S.addDraw((c, cx, cy, t) => {
    if (a.hidden || (st && !st.on)) return; const P = 100, k = ((t + 23) % P) / 60; if (k > 1) return;
    const x = Math.round(a.x + a.face * (7 + k * 12) - cx), y = Math.round(a.y - 33 * a.scale - k * 5 - cy); c.globalAlpha = 0.6 * (1 - k); disc(c, '#eef3fa', x, y, 1 + Math.round(k * 3)); c.globalAlpha = 1;
  }, 0.7);

  // ================================================================== painted sets drawn in code (paint sets: 480 x 270)
  // ---- the northern rim: overcast sky, far peaks, a long white slope, two black rocks with a notch between, falling snow
  function snowRim(S, o) {
    o = o || {}; const g = S.set.ground, r = rnd(o.seed || 23);
    const far = x => 128 - 28 * Math.abs(Math.sin(x * 0.012 + 0.4)) - 12 * Math.abs(Math.sin(x * 0.04 + 2)) - 3 * Math.sin(x * 0.23);
    const mid = x => 184 - 14 * Math.sin(x * 0.009 + 1.3) - 5 * Math.sin(x * 0.031);
    const rockTop = x => { let y = 999; if (o.rocks !== false) { if (x >= 238 && x <= 302) { const k = (x - 290) / (x < 290 ? 52 : 12); y = Math.min(y, g - 2 - 62 * Math.sqrt(Math.max(0, 1 - k * k))); } if (x >= 338 && x <= 404) { const k = (x - 350) / (x < 350 ? 12 : 54); y = Math.min(y, g - 2 - 72 * Math.sqrt(Math.max(0, 1 - k * k))); } } return y; };
    const flakes = []; for (let i = 0; i < 170; i++) flakes.push({ x: r() * 500, y: r() * 280, v: 0.25 + r() * 0.6, vx: -0.15 - r() * 0.35, s: r() < 0.25 ? 2 : 1, ph: r() * 6, z: r() < 0.4 ? 1 : 0 });
    const SK = ['#6c7ca2', '#7787ab', '#8494b5', '#93a1bf', '#a3afc9', '#b4bed4', '#c5cdde', '#d5dbe7', '#e1e6ee'];
    const st = { mtn: o.mtn || 0, prints: o.prints || null };
    S.addDraw((c, cx, cy, t) => {
      const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      for (let i = 0; i < SK.length; i++) R(c, SK[i], X(0), Y(i * 22 - 10), 480, 23);
      for (let i = 1; i < SK.length; i++) for (let x = (i % 2); x < 480; x += 2) R(c, SK[i], X(x), Y(i * 22 - 11), 1, 1);
      // the mountain no map shows, out of the cloud (st.mtn 0..1)
      if (st.mtn > 0) { c.globalAlpha = st.mtn; for (let x = 300; x < 480; x++) { const k = (x - 300) / 180, y = Math.round(60 + 70 * Math.abs(k - 0.62) * 1.6 + 6 * Math.sin(x * 0.2)); R(c, '#5a6680', X(x), Y(y), 1, g - y); R(c, '#e8eef6', X(x), Y(y), 1, 4); } for (let i = 0; i < 6; i++) R(c, '#ffd27a', X(392 + i * 7), Y(128 + (i % 2) * 3), 1, 1); c.globalAlpha = 1; }
      for (let x = 0; x < 480; x++) { const y = Math.round(far(x)); R(c, '#9aa6c0', X(x), Y(y), 1, g - y); R(c, '#eef2f8', X(x), Y(y), 1, 3 + ((x * 7) % 5 === 0 ? 2 : 0)); R(c, '#7e8aa8', X(x), Y(y + 4), 1, 2 + ((x * 5) % 7 === 0 ? 6 : 0)); R(c, '#b2bcd2', X(x), Y(y + 30), 1, g - y - 30); }
      for (let x = 0; x < 480; x++) { const y = Math.round(mid(x)); R(c, '#c3cde0', X(x), Y(y), 1, g - y); R(c, '#dfe6f0', X(x), Y(y), 1, 2); }
      for (let x = 238; x <= 404; x++) { const y = rockTop(x); if (y > g) continue; const yy = Math.round(y), lit = x < 284 || (x >= 338 && x < 346); R(c, '#1c1a24', X(x), Y(yy), 1, g - yy); R(c, lit ? '#3c3a4a' : '#2a2834', X(x), Y(yy + 2), 1, Math.min(6, g - yy - 2)); R(c, '#eef3fa', X(x), Y(yy), 1, 2); if ((x * 13) % 11 === 0) R(c, '#3e3c4c', X(x), Y(yy + 14 + (x % 9)), 1, 6); }
      R(c, '#e7edf5', X(0), Y(g), 480, 60); for (let i = 0; i < 40; i++) R(c, '#c9d4e6', X((i * 53) % 480), Y(g + 4 + (i * 7) % 30), 10 + (i % 4) * 5, 1);
      for (let i = 0; i < 30; i++) if ((t + i * 13) % 50 < 3) R(c, '#ffffff', X((i * 97) % 480), Y(g + 2 + (i * 11) % 24), 1, 1);
      if (st.prints) { const p = st.prints; for (let x = p.x0; x < p.x1; x += p.gap || 9) { const k = Math.round(x / (p.gap || 9)) % 2; R(c, '#aebbd2', X(x), Y(g + 1 + k * 2), p.w || 3, 1); } }
      for (const f of flakes) if (!f.z) { const x = (((f.x + t * f.vx) % 500) + 500) % 500 - 10, y = (f.y + t * f.v) % 280; R(c, '#f4f7fb', X(x), Y(y), 1, 1); }
    }, -60);
    S.addDraw((c, cx, cy, t) => { for (const f of flakes) if (f.z) { const x = (((f.x + t * f.vx * 1.6) % 500) + 500) % 500 - 10 + Math.sin(t * 0.03 + f.ph) * 2, y = (f.y + t * f.v * 1.5) % 280; R(c, '#ffffff', Math.round(x - cx), Math.round(y - cy), f.s, f.s); } }, 3);
    return st;
  }
  // a snow drift (in front of whoever lands in it)
  const drift = (S, x, w, h, z) => S.addDraw((c, cx, cy) => { const g = S.set.ground; for (let i = -w; i <= w; i++) { const hh = Math.round(h * Math.sqrt(Math.max(0, 1 - (i * i) / (w * w)))); R(c, '#eef3fa', Math.round(x + i - cx), Math.round(g - hh - cy), 1, hh + 2); if (hh > 1) R(c, '#c9d4e6', Math.round(x + i - cx), Math.round(g - cy), 1, 2); } }, z == null ? 0.6 : z);

  // ---- a stone wall lit by one warm light (huts, the forge, Hollis's room). o: x0 x1 y0 y1, dark, warm, lx ly (the light), seed
  function stoneWall(o) {
    const r = rnd(o.seed || 5), st = [];
    for (let y = o.y0, row = 0; y < o.y1; y += 9, row++) for (let x = o.x0 - (row % 2 ? 11 : 0); x < o.x1; ) { const w = 16 + Math.floor(r() * 10); st.push([x, y, w - 1, 8, r()]); x += w; }
    return (c, cx, cy, t) => { const fl = 0.92 + 0.08 * Math.sin(t * 0.21) * Math.sin(t * 0.13); R(c, '#08060a', o.x0 - cx, o.y0 - cy, o.x1 - o.x0, o.y1 - o.y0);
      for (const s of st) { const d = Math.hypot(s[0] + s[2] / 2 - o.lx, s[1] - o.ly), k = clamp(1 - d / (o.reach || 230), 0, 1) * fl * (0.85 + s[4] * 0.3); R(c, mixH(o.dark, o.warm, k), s[0] - cx, s[1] - cy, s[2], s[3]); R(c, mixH(o.dark, o.warm, Math.min(1, k + 0.18)), s[0] - cx, s[1] - cy, s[2], 1); } };
  }

  // ---- Brann's house: stones, a turf roof with a smoke hole, the door open on the snow, the fire and the black iron pot
  const FX = 240;
  function hut(S, st) {
    const g = S.set.ground, wall = stoneWall({ x0: 0, x1: 480, y0: 34, y1: g, dark: '#1a1210', warm: '#8a5a36', lx: FX, ly: g - 20, reach: 250, seed: 9 });
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#08060a', X(0), Y(0), 480, 270); wall(c, cx, cy, t);
      R(c, '#140c08', X(0), Y(0), 480, 40); for (let x = 10; x < 480; x += 58) { R(c, '#2a1a10', X(x), Y(10), 7, 34); R(c, '#4a3020', X(x), Y(10), 2, 34); } R(c, '#26341c', X(0), Y(38), 480, 3); R(c, '#3a4a26', X(0), Y(38), 480, 1);
      // the smoke hole and the night through it
      R(c, '#060a18', X(FX - 14), Y(0), 28, 34); for (const [sx, sy] of [[FX - 8, 8], [FX + 6, 18], [FX - 2, 26]]) R(c, '#cfd8ff', X(sx), Y(sy), 1, 1);
      for (let i = 0; i < 7; i++) { const k = ((t * 0.5 + i * 22) % 150) / 150; c.globalAlpha = 0.35 * (1 - k); disc(c, '#8a8298', X(FX + Math.sin(i * 2 + t * 0.02) * 6 * k), Y(g - 40 - k * 150), 2 + Math.round(k * 6)); } c.globalAlpha = 1;
      // the door, open on the snow at night
      const dx = st.door || 34; R(c, '#1a0e08', X(dx - 4), Y(g - 58), 40, 58); R(c, '#0c1630', X(dx), Y(g - 54), 32, 54); R(c, '#8a96b8', X(dx), Y(g - 8), 32, 8); R(c, '#b8c4dc', X(dx), Y(g - 8), 32, 1);
      for (let i = 0; i < 12; i++) R(c, '#e8eef8', X(dx + ((i * 11 + (t * 0.3 | 0) * (i % 3 + 1)) % 32)), Y(g - 54 + ((i * 17 + t * (0.4 + (i % 3) * 0.2)) % 46)), 1, 1);
      R(c, '#3a2414', X(dx - 4), Y(g - 58), 4, 58); R(c, '#3a2414', X(dx + 32), Y(g - 58), 4, 58); R(c, '#4a3020', X(dx - 4), Y(g - 60), 40, 3);
      // floor
      R(c, '#24180f', X(0), Y(g), 480, 50); for (let i = 0; i < 50; i++) R(c, i % 3 ? '#3a2a18' : '#5a4224', X((i * 37) % 480), Y(g + 2 + (i * 5) % 14), 3, 1);
      // fire light
      const f = st.fire == null ? 1 : st.fire; glow(c, X(FX), Y(g - 16), 150 * f, '#ff9a4a', (0.22 + 0.04 * Math.sin(t * 0.3)) * f);
    }, -60);
    // the tripod and the pot over the fire
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy); LN(c, '#1a1410', X(FX - 16), Y(g), X(FX), Y(g - 40), 1); LN(c, '#1a1410', X(FX + 16), Y(g), X(FX), Y(g - 40), 1); LN(c, '#3a3036', X(FX), Y(g - 40), X(FX), Y(g - 24), 1);
      R(c, '#08080a', X(FX - 9), Y(g - 24), 18, 11); R(c, '#2a2a30', X(FX - 8), Y(g - 23), 16, 9); R(c, '#4a4a54', X(FX - 8), Y(g - 23), 16, 1); R(c, '#4a3a2a', X(FX - 7), Y(g - 24), 14, 1);
      for (let i = 0; i < 3; i++) { const k = ((t + i * 30) % 90) / 90; c.globalAlpha = 0.4 * (1 - k); disc(c, '#d8d0d0', X(FX - 3 + i * 3), Y(g - 26 - k * 20), 1 + Math.round(k * 2)); } c.globalAlpha = 1; }, -0.25);
    return st;
  }

  // ---- Garo's forge: built into the rock wall, the hearth, the anvil, Ferra's bars racked on the wall
  function forge(S, st) {
    const g = S.set.ground, HX = 120, wall = stoneWall({ x0: 0, x1: 480, y0: 20, y1: g, dark: '#121418', warm: '#9a5a30', lx: HX, ly: g - 26, reach: 260, seed: 31 });
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#06060a', X(0), Y(0), 480, 270); wall(c, cx, cy, t);
      // hood and hearth
      for (let y = 30; y < g - 44; y++) { const w = Math.round(20 + (y - 30) * 0.5); R(c, '#1a1416', X(HX - w), Y(y), w * 2, 1); } R(c, '#2a2226', X(HX - 34), Y(g - 46), 68, 4);
      R(c, '#0a0808', X(HX - 30), Y(g - 30), 60, 30); R(c, '#3a2c26', X(HX - 28), Y(g - 30), 56, 3); R(c, '#2a2020', X(HX - 28), Y(g - 27), 6, 27); R(c, '#2a2020', X(HX + 22), Y(g - 27), 6, 27);
      for (let i = 0; i < 16; i++) { const hot = Math.sin(t * 0.13 + i * 1.7) > 0; R(c, hot ? '#ffd27a' : i % 2 ? '#ff7a2a' : '#c8401a', X(HX - 20 + (i * 5) % 40), Y(g - 22 + (i % 3) * 2), 4, 2); }
      glow(c, X(HX), Y(g - 20), 110, '#ff8a3a', 0.3 + 0.05 * Math.sin(t * 0.37)); if (t % 9 === 0) fx.spark(HX - 10 + (t % 20), g - 24, AMBER, 1, 1);
      // the bars on the wall: good blue-grey steel
      for (const bx of [190, 266]) { R(c, '#1a1614', X(bx), Y(g - 80), 5, 52); R(c, '#4a3a2a', X(bx), Y(g - 80), 1, 52); }
      for (let r = 0; r < 6; r++) for (let k = 0; k < (r % 2 ? 4 : 5); k++) { const y = Y(g - 34 - r * 8), x = X(184 + (r % 2) * 5 + k * 18); R(c, '#0c0c10', x - 1, y - 1, 18, 5); R(c, '#5a6a86', x, y, 16, 3); R(c, '#9aaccc', x, y, 16, 1); }
      // tongs and hammers hanging
      for (let i = 0; i < 4; i++) { const x = X(300 + i * 14); LN(c, '#2a2a30', x, Y(g - 84), x, Y(g - 60), 1); R(c, '#3a3a44', x - 2, Y(g - 60), 5, 4); }
      R(c, '#1c140e', X(0), Y(g), 480, 50); for (let i = 0; i < 40; i++) R(c, i % 2 ? '#2a1e16' : '#3a2a1c', X((i * 43) % 480), Y(g + 2 + (i * 7) % 16), 4, 1);
    }, -60);
    // the anvil on its stump, in front of the wall
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), ax = st.anvil || 286;
      R(c, '#0a0808', X(ax - 7), Y(g - 12), 14, 12); R(c, '#5a3a24', X(ax - 6), Y(g - 11), 12, 11); R(c, '#7a5232', X(ax - 6), Y(g - 11), 2, 11);
      R(c, '#08080a', X(ax - 11), Y(g - 19), 24, 8); R(c, '#3a3e4a', X(ax - 10), Y(g - 18), 22, 6); R(c, '#6a7080', X(ax - 10), Y(g - 18), 22, 1); R(c, '#3a3e4a', X(ax + 12), Y(g - 17), 4, 3); }, -0.4);
    return st;
  }

  // ---- the Hidden village (the clans painting): night dims the painting, windows light up, stars
  const WIN = [[97, 178], [108, 176], [139, 44], [151, 46], [199, 62], [287, 162], [300, 160], [172, 110], [186, 112], [60, 150], [322, 184], [350, 150], [405, 190], [230, 96], [248, 138], [120, 92]];
  function village(S, st) {
    S.addDraw((c, cx, cy, t) => { S.set.dim = st.dim || 0; S.set.dimCol = st.dimCol || '#03060f';
      if (st.stars > 0) { c.globalAlpha = st.stars; for (let i = 0; i < 26; i++) { const x = 330 + (i * 37) % 110, y = 34 + (i * 23) % 70; if ((t + i * 19) % 140 > 6) R(c, i % 4 ? '#cfd8ff' : '#ffffff', x - cx, y - cy, 1, 1); } c.globalAlpha = 1; }
      if (st.lights > 0) for (let i = 0; i < WIN.length; i++) { const k = clamp(st.lights * WIN.length - i, 0, 1); if (k <= 0) continue; const [x, y] = WIN[i]; R(c, '#ffd27a', x - cx, y - cy, 2, 2); glow(c, x - cx + 1, y - cy + 1, 8, '#ffb050', 0.5 * k); }
    }, -59);
    return st;
  }
  // the gate cut into the living rock (o.x = left edge of the rock face); st.open 0..1
  function gate(S, st) {
    const g = S.set.ground, x0 = st.x;
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      for (let x = x0; x < 480; x++) { const top = Math.round(g - 120 + 30 * Math.sin((x - x0) * 0.05) - Math.max(0, 14 - (x - x0)) * 3); R(c, '#1a2428', X(x), Y(top), 1, g - top); if ((x * 7) % 13 < 2) R(c, '#2c3a40', X(x), Y(top + 6 + (x % 17)), 1, 22); R(c, '#3a4c52', X(x), Y(top), 1, 2); }
      const gx = x0 + 22, gw = 58, gh = 84, op = Math.round((st.open || 0) * 22);
      R(c, '#050608', X(gx), Y(g - gh), gw, gh); R(c, '#2a2016', X(gx + 4), Y(g - gh + 6), gw - 8, gh - 6);
      const slab = (sx, w) => { R(c, '#0c0e12', X(sx), Y(g - gh), w, gh); R(c, '#5c6270', X(sx + 1), Y(g - gh + 1), w - 2, gh - 1); R(c, '#7a8090', X(sx + 1), Y(g - gh + 1), 2, gh - 1); for (const by of [10, 40, 70]) { R(c, '#22242c', X(sx + 1), Y(g - gh + by), w - 2, 4); for (let k = 3; k < w - 2; k += 6) R(c, '#9aa0ae', X(sx + k), Y(g - gh + by + 1), 1, 1); } };
      slab(gx, gw / 2); slab(gx + gw / 2 + op, gw / 2);
      R(c, '#0c0e12', X(gx - 3), Y(g - gh - 6), gw + 6, 6); R(c, '#4a525e', X(gx - 2), Y(g - gh - 5), gw + 4, 2);
    }, -1.5);
    return st;
  }
  // the ring: packed red earth edged with white salt (cx, rx), the bell high on the temple steps behind
  function ring(S, st) {
    const g = S.set.ground;
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      // temple steps up to the bell, far behind
      for (let i = 0; i < 16; i++) { const x = 380 + i * 5, y = g - 6 - i * 6; R(c, '#1e262a', X(x), Y(y), 48 - i, 3); R(c, '#3a464c', X(x), Y(y), 48 - i, 1); }
      const bx = 452, by = g - 120; R(c, '#0e0a0c', X(bx - 16), Y(by - 4), 3, 30); R(c, '#0e0a0c', X(bx + 13), Y(by - 4), 3, 30); R(c, '#0e0a0c', X(bx - 19), Y(by - 6), 38, 3);
      for (let k = 0; k < 12; k++) { const w = 4 + Math.round(k * 0.45); R(c, k > 9 ? '#8aa070' : '#3e5a40', X(bx - w), Y(by + k), w * 2, 1); }
      // the ring
      const rx = st.rx, ry = 8, ccx = st.cx;
      for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); R(c, dy < 0 ? '#7a3424' : '#8e3e28', X(ccx - w), Y(g + dy + 2), w * 2, 1); }
      for (let i = 0; i < 40; i++) R(c, '#6a2a1c', X(ccx - rx + 8 + (i * 29) % (rx * 2 - 16)), Y(g - 4 + (i * 7) % 12), 3, 1);
      for (let a = 0; a < 360; a += 2) { const r = a * Math.PI / 180, x = ccx + Math.cos(r) * rx, y = g + 2 + Math.sin(r) * ry; R(c, '#f4f0e4', X(x), Y(y), 2, 1); }
      // flagstones outside the ring
      for (let i = 0; i < 26; i++) { const x = (i * 41) % 480; if (Math.abs(x - ccx) < rx + 6) continue; R(c, '#2e3438', X(x), Y(g + 3 + (i % 3) * 4), 16, 1); }
    }, -0.9);
    return st;
  }
  // Hollis's stool, the three floating rocks over his palm (st.stop), the book under his arm
  function hollisKit(S, a, st) {
    S.addDraw((c, cx, cy) => { if (!st.stool) return; const x = Math.round(st.stool - cx), y = Math.round(S.set.ground - cy); R(c, '#140c08', x - 7, y - 7, 14, 3); R(c, '#6a4a2a', x - 6, y - 7, 12, 2); R(c, '#140c08', x - 6, y - 5, 2, 5); R(c, '#140c08', x + 4, y - 5, 2, 5); }, -0.05);
    st.an = 0; S.addDraw((c, cx, cy) => { if (!st.rocks || a.hidden) return; if (!st.stop) st.an += 0.05; const hx = a.x + a.face * 9, hy = a.y - (a.pose === 'sit' ? 14 : 20);
      for (let i = 0; i < 3; i++) { const an = st.an + i * 2.09, x = Math.round(hx + Math.cos(an) * 6 - cx), y = Math.round(hy - 5 + Math.sin(an) * 2 - (st.stop ? 0 : Math.sin(st.an * 2 + i) * 1) - cy); R(c, '#141014', x - 1, y - 1, 4, 3); R(c, '#8a8a90', x, y, 2, 1); } }, 0.6);
  }
  // the bell platform at the top of the 212 steps: a frame of black timber, the bronze bell (st.sw swing), its rope
  const BX = 336, stairY = (S, x) => S.set.ground + Math.max(0, (150 - x) * 0.62);
  function bellTop(S, st) {
    const g = S.set.ground;
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#14181c', X(150), Y(g), 330, 50); R(c, '#4a5058', X(150), Y(g), 330, 2); for (let x = 150; x < 480; x += 22) R(c, '#262c32', X(x), Y(g + 2), 1, 8);
      for (let i = 0; i < 20; i++) { const x = 150 - (i + 1) * 9, y = g + (i + 1) * 5.6; R(c, '#14181c', X(x), Y(y), 9, 60); R(c, '#4a5058', X(x), Y(y), 9, 1); }
      const top = g - 92; for (const px of [BX - 40, BX + 36]) { R(c, '#080608', X(px), Y(top), 6, g - top); R(c, '#2a2024', X(px + 1), Y(top), 2, g - top); }
      R(c, '#080608', X(BX - 50), Y(top - 6), 98, 8); R(c, '#2a2024', X(BX - 49), Y(top - 5), 96, 2); R(c, '#080608', X(BX - 56), Y(top - 12), 110, 6); R(c, '#3a2c2e', X(BX - 55), Y(top - 11), 108, 1);
    }, -2);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), top = g - 86, H = 30, s = Math.sin(st.sw || 0);
      R(c, '#141414', X(BX - 2), Y(top), 4, 4);
      R(c, '#0a0c0a', X(BX - 4), Y(top), 8, 5); R(c, '#4a5a3a', X(BX - 3), Y(top + 1), 6, 3);
      for (let k = 0; k < H; k++) { const u = k / H, w = Math.round(k < 4 ? 6 + k * 1.6 : 12 - 0.8 * Math.sin(u * Math.PI) + Math.pow(Math.max(0, u - 0.72) / 0.28, 2) * 5), off = Math.round((k + 4) * s), band = k === 6 || k === 7 || k === H - 7 || k === H - 6;
        R(c, '#0a0c0a', X(BX - w - 1 + off), Y(top + 4 + k), w * 2 + 2, 1); R(c, k > H - 3 ? '#b8c890' : band ? '#2a3a2c' : '#3e5a40', X(BX - w + off), Y(top + 4 + k), w * 2, 1); R(c, '#7a9a66', X(BX - w + 2 + off), Y(top + 4 + k), 2, 1); R(c, '#1e2c22', X(BX + w - 3 + off), Y(top + 4 + k), 2, 1); }
      R(c, '#0a0c0a', X(BX - 18 + Math.round((H + 4) * s)), Y(top + 4 + H), 36, 1);
      if (st.ring > 0) glow(c, X(BX + Math.round(H * s)), Y(top + 20), 60 * st.ring, '#ffe0a0', 0.4 * st.ring);
      // the rope, to the hand that holds it (or hanging)
      const bx0 = BX + Math.round((H + 4) * s), by0 = top + 4 + H; let ex, ey; if (st.holder && !st.holder.hidden && st.held) { const a = st.holder; ex = a.x + a.face * 7; ey = a.y - 21; } else { ex = BX + Math.sin(t * 0.02) * 2; ey = g - 22; }
      for (let i = 0; i <= 12; i++) { const u = i / 12; R(c, i % 2 ? '#8a6a3a' : '#a8844a', X(bx0 + (ex - bx0) * u), Y(by0 + (ey - by0) * u + Math.sin(u * Math.PI) * 2), 1, 2); }
    }, -0.3);
    return st;
  }
  // the bell's voice: slow rings out over the valley
  const toll = (S, st, n, col) => S.fork(function* () { for (let i = 0; i < (n || 3); i++) { fx.ring(BX, S.set.ground - 66, col || '#ffe8b0', 8, 140 + i * 30, 70); yield 18; } });

  // ---- Brakk's stone dragon over his shoulder (SW.brakkDragon.head), children on his shoulders
  const dragon = (S, a, st) => S.addDraw((c, cx, cy, t) => { const BD = SW.brakkDragon; if (!st.on || a.hidden || !BD || !BD.head) return; const x = a.x - a.face * 9, y = a.y - 50 * a.scale + Math.sin(t * 0.03) * 1 + (st.dy || 0); BD.head(c, x - cx, y - cy, st.s || 17, st.dir || a.face, { jaw: st.jaw == null ? 0.15 : st.jaw }); }, -0.05);

  // ---- the Glowwild: black twisted trees running with green light, white trumpet flowers breathing dust, the gully of barrels
  function glowwild(S, st) {
    const g = S.set.ground, r = rnd(41);
    const trunks = [[22, 7, 0.5], [92, 5, -0.6], [160, 8, 0.4], [214, 6, -0.3], [282, 9, 0.6], [304, 5, -0.4]];
    const far = []; for (let i = 0; i < 30; i++) far.push([r() * 480, 2 + Math.floor(r() * 4), r() * 6]);
    const fl = []; for (let i = 0; i < 56; i++) fl.push([r() * 330, 70 + r() * 90, r() < 0.62 ? 0 : r() < 0.5 ? 1 : 2, r() * 6]);
    const motes = []; for (let i = 0; i < 110; i++) motes.push([r() * 480, r() * 270, 0.1 + r() * 0.3, r() * 6]);
    const bar = []; for (let i = 0; i < 46; i++) { const row = Math.floor(i / 9); bar.push([336 + (i % 9) * 15 + (row % 2) * 7 + Math.floor(r() * 4), g - 12 - row * 11 - Math.floor(r() * 3), r() < 0.3]); }
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      const B = ['#02060a', '#040c10', '#061216', '#08181c', '#0a1e22', '#0c2428'];
      for (let i = 0; i < B.length; i++) R(c, B[i], X(0), Y(i * 40 - 10), 480, 41);
      for (const [x, w, ph] of far) for (let y = 20; y < g; y += 2) R(c, '#0a1c20', X(x + Math.sin(y * 0.04 + ph) * 3), Y(y), w, 2);
      glow(c, X(240), Y(g - 50), 240, '#2a8a6a', 0.12);
      // the cliff and the chute far right
      for (let x = 380; x < 480; x++) { const y = Math.round(20 + (x - 380) * 0.15 + 6 * Math.sin(x * 0.2)); R(c, '#1a2226', X(x), Y(0), 1, y + 70); R(c, '#2a363a', X(x), Y(y + 66), 1, 4); }
      R(c, '#050505', X(404), Y(84), 30, 14); R(c, '#3a3a40', X(402), Y(82), 34, 3); R(c, '#5a5a62', X(402), Y(82), 34, 1); for (let i = 0; i < 4; i++) R(c, '#c8ffd8', X(412 + i * 4), Y(98 + ((t * 0.6 + i * 9) % 40)), 1, 3);
      glow(c, X(418), Y(150), 50, '#b8ffd0', 0.15);
      // the gully: barrels in a heap, rusted, each with the Sky's black ring, something pale running out of them
      R(c, '#0a1410', X(320), Y(g - 6), 160, 60); for (let x = 320; x < 480; x++) R(c, '#14241c', X(x), Y(g - 6 - Math.round(4 * Math.sin(x * 0.1))), 1, 2);
      for (const [x, y, tip] of bar) { const bx = X(x), by = Y(y); R(c, '#0a0806', bx, by - 13, 9, 14); R(c, '#0a0806', bx - 1, by - 11, 11, 10); R(c, tip ? '#5a3a24' : '#7a4a2a', bx, by - 11, 9, 10); R(c, tip ? '#5a3a24' : '#7a4a2a', bx + 1, by - 12, 7, 12); R(c, '#9a6236', bx, by - 12, 2, 12); R(c, '#3a3a40', bx, by - 9, 9, 1); R(c, '#3a3a40', bx, by - 3, 9, 1); R(c, '#0a0a0a', bx + 3, by - 8, 3, 3); R(c, tip ? '#5a3a24' : '#7a4a2a', bx + 4, by - 7, 1, 1); }
      for (let i = 0; i < 9; i++) { const x = 330 + i * 17; R(c, '#9affc8', X(x), Y(g - 4 + (i % 2)), 12, 2); } glow(c, X(400), Y(g - 6), 90, '#9affc8', 0.18 + 0.03 * Math.sin(t * 0.05));
      // the near trees: black, twisted, rivers of green light up the trunks
      for (const [x, w, lean] of trunks) { for (let y = 0; y < g; y++) { const ox = Math.round(Math.sin(y * 0.045 + x) * 4 * lean + (g - y) * lean * 0.08); R(c, '#030506', X(x + ox), Y(y), w, 1); if ((y + Math.round(t * 0.4)) % 26 < 14) R(c, (y + x) % 5 ? '#3acc8a' : '#aaffd8', X(x + ox + (y % 3 === 0 ? 1 : 2)), Y(y), 1, 1); }
        glow(c, X(x + 3), Y(g - 60), 24, '#5affb0', 0.12); }
      // branches with the trumpet flowers
      LN(c, '#030506', X(214), Y(g - 64), X(300), Y(g - 50), 3); LN(c, '#3acc8a', X(220), Y(g - 64), X(296), Y(g - 51), 1); LN(c, '#030506', X(92), Y(40), X(40), Y(70), 2); LN(c, '#030506', X(160), Y(56), X(230), Y(40), 2);
      for (const [x, y, k, ph] of fl) { const sw = Math.round(Math.sin(t * 0.03 + ph)); const col = k === 0 ? '#eef4ff' : k === 1 ? '#7ab8ff' : '#c08aff'; R(c, '#020405', X(x + sw) - 1, Y(y) - 1, 4, 6); R(c, col, X(x + sw), Y(y), 2, 4); R(c, col, X(x + sw) - 1, Y(y) + 4, 4, 1); if (k === 0 && (t + ph * 30) % 120 < 50) glow(c, X(x + sw) + 1, Y(y) + 5, 6, '#eef4ff', 0.3); }
      // ground: moss glowing in patches, violet flowers
      R(c, '#060e0c', X(0), Y(g), 320, 60); for (let i = 0; i < 30; i++) { const x = (i * 47) % 316; R(c, i % 4 ? '#1e6a46' : '#5affb0', X(x), Y(g + 1 + (i % 3) * 3), 5 + (i % 3) * 3, 1); }
      for (let i = 0; i < 12; i++) { const x = 10 + i * 27; R(c, '#7a4aaa', X(x), Y(g - 3), 2, 3); R(c, '#c08aff', X(x - 1), Y(g - 4), 4, 1); }
    }, -60);
    // the dust the flowers breathe out: slow light, falling upward
    S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter'; for (const [x0, y0, v, ph] of motes) { const y = ((y0 - t * v) % 280 + 280) % 280, x = x0 + Math.sin(t * 0.02 + ph) * 6; R(c, (ph | 0) % 3 ? 'rgba(170,255,210,0.55)' : 'rgba(255,255,255,0.7)', Math.round(x - cx), Math.round(y - cy), 1, 1); } c.globalCompositeOperation = 'source-over'; }, 2.5);
    return st;
  }
  // a tiger of the Glowwild (Kova): crude pixel shape, side view; (x, y) the ground under its middle
  function tigerAt(c, x, y, d, t, o) {
    o = o || {}; const RX = (col, dx, dy, w, h) => R(c, col, d > 0 ? x + dx : x - dx - w + 1, y + dy, w, h);
    const O = '#120806', B = '#e0802a', L = '#f8d090', K = '#1a0c06', bob = o.run ? Math.round(Math.sin(t * 0.6)) : 0, sit = o.sit;
    if (sit) { RX(O, -6, -19, 14, 19); RX(B, -5, -18, 12, 17); RX(L, 1, -14, 5, 12); for (let k = 0; k < 4; k++) RX(K, -5, -16 + k * 4, 5, 1); RX(O, -1, -27, 11, 10); RX(B, 0, -26, 9, 8); RX(L, 5, -22, 4, 3); RX('#ffe040', 6, -24, 1, 1); RX(K, 1, -28, 2, 2); RX(K, 6, -28, 2, 2); RX(O, -12, -3, 8, 3); RX(B, -11, -2, 6, 1); return; }
    RX(O, -15, -15 + bob, 29, 10); RX(B, -14, -14 + bob, 27, 8); RX(L, -12, -8 + bob, 24, 2); for (let k = 0; k < 6; k++) RX(K, -12 + k * 4, -14 + bob, 1, 5);
    for (const [lx, ph] of [[-12, 0], [-8, 2], [6, 1], [10, 3]]) { const s = o.run ? Math.round(Math.sin(t * 0.6 + ph) * 2) : 0; RX(O, lx + s - 1, -7, 4, 7); RX(B, lx + s, -6, 2, 6); }
    RX(O, 11, -21 + bob, 11, 10); RX(B, 12, -20 + bob, 9, 8); RX(L, 17, -15 + bob, 4, 3); RX('#ffe040', 18, -18 + bob, 1, 1); RX(K, 12, -22 + bob, 2, 2); RX(K, 18, -22 + bob, 2, 2); RX(K, 13, -18 + bob, 3, 1);
    RX(O, -21, -17 + bob, 8, 3); RX(B, -20, -16 + bob, 6, 1); RX(K, -17, -16 + bob, 1, 1);
  }
  // an eagle (Kova again): wings flapping, (x, y) its body
  function eagleAt(c, x, y, d, t, o) {
    o = o || {}; const fl = o.perch ? 0 : Math.sin(t * 0.5), RX = (col, dx, dy, w, h) => R(c, col, d > 0 ? x + dx : x - dx - w + 1, y + dy, w, h);
    if (o.perch) { RX('#100806', -3, -12, 7, 13); RX('#5a3a1e', -2, -11, 5, 11); RX('#7a5230', -2, -11, 2, 11); RX('#f0ece0', -1, -15, 5, 4); RX('#ffc23a', 4, -14, 2, 1); RX('#100806', 2, -14, 1, 1); RX('#ffc23a', -1, 1, 4, 1); return; }
    for (let i = 0; i < 14; i++) { const wy = Math.round(-i * 0.4 * fl - Math.abs(i) * 0.1); RX('#100806', -i - 2, wy - 1, 2, 4 - (i > 10 ? 1 : 0)); RX('#5a3a1e', -i - 2, wy, 1, 2); RX('#100806', i + 3, wy - 1, 2, 4 - (i > 10 ? 1 : 0)); RX('#5a3a1e', i + 3, wy, 1, 2); }
    RX('#100806', -2, -3, 7, 6); RX('#5a3a1e', -1, -2, 5, 4); RX('#f0ece0', 4, -4, 4, 3); RX('#ffc23a', 8, -3, 2, 1);
  }

  // ---- the Buried Meridian: a city under the dunes; a leaning tower, a cracked dome, chimneys walking under the sand
  function meridian(S, st) {
    const g = S.set.ground, r = rnd(61), streaks = []; for (let i = 0; i < 60; i++) streaks.push([r() * 520, r() * 270, 2 + r() * 4, 3 + r() * 9]);
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      const SK = ['#b8a088', '#c8ac8a', '#d8b88e', '#e4c496', '#eecfa0', '#f4daae', '#f8e2ba'];
      for (let i = 0; i < SK.length; i++) R(c, SK[i], X(0), Y(i * 26 - 10), 480, 27);
      glow(c, X(120), Y(70), 60, '#fff4d0', 0.35);
      for (let x = 0; x < 480; x++) { const y = Math.round(160 - 12 * Math.sin(x * 0.012 + 1) - 6 * Math.sin(x * 0.05)); R(c, '#d8a870', X(x), Y(y), 1, g - y); R(c, '#e8c088', X(x), Y(y), 1, 1); }
      // the tower, leaning, out of the sand like a mast out of the sea
      for (let k = 0; k < 120; k++) { const y = 196 - k, ox = Math.round(k * 0.22); R(c, '#4a3424', X(384 + ox - 1), Y(y), 22, 1); R(c, '#8a6a4a', X(384 + ox), Y(y), 20, 1); R(c, '#a8845a', X(384 + ox), Y(y), 3, 1); if (k % 14 > 4 && k % 14 < 10) { R(c, '#1a120c', X(389 + ox), Y(y), 3, 1); R(c, '#1a120c', X(396 + ox), Y(y), 3, 1); } }
      for (let i = 0; i < 4; i++) R(c, '#4a3424', X(410 + i * 4), Y(70 - (i % 2) * 5), 2, 6);
      // the dome, cracked open like an egg
      for (let dy = -20; dy <= 0; dy++) { const w = Math.round(30 * Math.sqrt(1 - (dy * dy) / 400)); R(c, '#5a4430', X(92 - w - 1), Y(186 + dy), w * 2 + 2, 1); R(c, '#9a7a56', X(92 - w), Y(186 + dy), w * 2, 1); R(c, '#b89670', X(92 - w), Y(186 + dy), Math.max(1, Math.round(w * 0.4)), 1); }
      LN(c, '#2a1a10', X(86), Y(166), X(94), Y(176), 1); LN(c, '#2a1a10', X(94), Y(176), X(90), Y(186), 1); LN(c, '#2a1a10', X(94), Y(176), X(104), Y(180), 1); R(c, '#1a120c', X(90), Y(168), 6, 4);
      // the near dune with the chimneys of a street walking along under it
      for (let x = 0; x < 480; x++) { const y = Math.round(200 - 8 * Math.sin(x * 0.02 + 2.2) - 4 * Math.sin(x * 0.07)); R(c, '#c8904e', X(x), Y(y), 1, g - y); R(c, '#dcaa66', X(x), Y(y), 1, 2); }
      for (let i = 0; i < 9; i++) { const x = 150 + i * 26, h = 8 + (i * 5) % 11, y = Math.round(200 - 8 * Math.sin(x * 0.02 + 2.2) - 4 * Math.sin(x * 0.07)); R(c, '#2a1c12', X(x - 1), Y(y - h - 1), 8, h + 2); R(c, '#7a5a3e', X(x), Y(y - h), 6, h); R(c, '#9a7650', X(x), Y(y - h), 6, 1); R(c, '#2a1c12', X(x - 2), Y(y - h - 3), 10, 2); }
      // a doorway and a balcony uncovered by the wind
      R(c, '#2a1c12', X(36), Y(g - 22), 18, 22); R(c, '#0a0604', X(39), Y(g - 19), 12, 19); R(c, '#9a7650', X(36), Y(g - 22), 18, 2); R(c, '#7a5a3e', X(440), Y(g - 30), 30, 2); for (let i = 0; i < 6; i++) R(c, '#7a5a3e', X(442 + i * 5), Y(g - 28), 1, 8);
      // the sand floor
      R(c, '#d49c58', X(0), Y(g), 480, 60); for (let i = 0; i < 50; i++) R(c, i % 2 ? '#c08848' : '#e4b470', X((i * 41) % 480), Y(g + 2 + (i * 7) % 28), 8 + (i % 4) * 4, 1);
      if (st.wind > 0) for (const [x0, y0, v, len] of streaks) { const x = ((x0 - t * v) % 520 + 520) % 520 - 20; R(c, rgba('#fff0d0', 0.35 * st.wind), X(x), Y(y0), len, 1); }
    }, -60);
    // the sand in front: anything below the ground line is under the sand
    S.addDraw((c, cx, cy) => { R(c, '#d49c58', -cx, g + 1 - cy, 480, 60); for (let i = 0; i < 30; i++) R(c, i % 2 ? '#c08848' : '#e4b470', (i * 53) % 480 - cx, g + 3 + (i * 5) % 20 - cy, 8, 1); }, 0.45);
    return st;
  }

  // ---- Hollis's house: one room, mostly books; the hearth, the kettle, the table, a window on the gold smudge in the south
  function room(S, st) {
    const g = S.set.ground, r = rnd(71), stacks = [];
    for (let x = 8; x < 472; ) { const w = 14 + Math.floor(r() * 10); if (!(x > 44 && x < 120) && !(x > 128 && x < 168) && !(x > 364 && x < 438)) { const n = 6 + Math.floor(r() * 12), bk = []; for (let i = 0; i < n; i++) bk.push([Math.floor(r() * 4) - 2, 2 + Math.floor(r() * 2), Math.floor(r() * 5)]); stacks.push([x, bk]); } x += w + 1; }
    const LEA = ['#5a3420', '#6a4228', '#4a2c1a', '#7a4e2e', '#3e2618'];
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), fl = 0.9 + 0.1 * Math.sin(t * 0.23);
      R(c, '#1e1410', X(0), Y(0), 480, 270); for (let x = 0; x < 480; x += 2) { const k = clamp(1 - Math.abs(x - 90) / 340, 0, 1) * fl; R(c, mixH('#1e1410', '#5a3a26', k * 0.7), X(x), Y(30), 2, g - 30); }
      for (const px of [0, 124, 250, 360, 476]) { R(c, '#140c08', X(px), Y(20), 6, g - 20); R(c, '#3a2618', X(px + 1), Y(20), 2, g - 20); } R(c, '#140c08', X(0), Y(20), 480, 10); R(c, '#3a2618', X(0), Y(28), 480, 2);
      // the window: night, the stars, a smudge of gold low in the south
      const wx = 372, wy = g - 98; R(c, '#140c08', X(wx - 3), Y(wy - 3), 62, 46); R(c, '#0a1028', X(wx), Y(wy), 56, 40); R(c, '#141c3a', X(wx), Y(wy + 26), 56, 14); for (let i = 0; i < 9; i++) R(c, '#cfd8ff', X(wx + 3 + (i * 13) % 52), Y(wy + 3 + (i * 7) % 18), 1, 1);
      R(c, '#1e2438', X(wx), Y(wy + 32), 56, 8); glow(c, X(wx + 36), Y(wy + 33), 10 + 3 * (st.smudge || 0), '#ffa030', 0.35 + 0.3 * (st.smudge || 0)); R(c, '#ffc860', X(wx + 33), Y(wy + 32), 6, 1); R(c, '#ffe0a0', X(wx + 35), Y(wy + 32), 2, 1);
      R(c, '#140c08', X(wx + 27), Y(wy), 2, 40); R(c, '#140c08', X(wx), Y(wy + 19), 56, 2); for (let i = 0; i < 4; i++) { R(c, '#140c08', X(wx + 2 + i * 13), Y(wy + 34 - i % 2 * 2), 12, 6 + i % 2 * 2); R(c, LEA[i], X(wx + 3 + i * 13), Y(wy + 35 - i % 2 * 2), 10, 4 + i % 2 * 2); }
      // the door
      R(c, '#0c0806', X(130), Y(g - 56), 34, 56); R(c, '#2a1a10', X(133), Y(g - 53), 28, 53); for (let k = 0; k < 4; k++) R(c, '#1a100a', X(133 + k * 7), Y(g - 53), 1, 53); R(c, '#8a6a3a', X(156), Y(g - 28), 2, 2);
      // the hearth
      R(c, '#0c0806', X(50), Y(g - 46), 66, 46); R(c, '#3a3030', X(52), Y(g - 44), 62, 44); for (let y = g - 44; y < g; y += 7) R(c, '#2a2222', X(52), Y(y), 62, 1); R(c, '#0a0606', X(62), Y(g - 30), 42, 30); glow(c, X(83), Y(g - 14), 90 * fl, '#ff9a4a', 0.32);
      // books, stacked against every wall
      for (const [x, bk] of stacks) { let y = g; for (const [ox, h, k] of bk) { const w = 15 + ox; R(c, '#0c0806', X(x + ox) - 1, Y(y - h) - 1, w + 2, h + 1); R(c, LEA[k], X(x + ox), Y(y - h), w, h); R(c, '#d8c8a0', X(x + ox + w - 2), Y(y - h), 2, h); y -= h; } }
      R(c, '#24180e', X(0), Y(g), 480, 50); for (let x = 0; x < 480; x += 30) R(c, '#1a1008', X(x), Y(g + 1), 1, 40);
    }, -60);
    // the table in front of Hollis (z 0.6), with the honey, the coin, the lamp, the open book
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy), tx = st.table || 252;
      R(c, '#0c0806', X(tx - 34), Y(g - 17), 68, 5); R(c, '#6a4a2a', X(tx - 33), Y(g - 16), 66, 3); R(c, '#8a6440', X(tx - 33), Y(g - 16), 66, 1); R(c, '#0c0806', X(tx - 30), Y(g - 12), 4, 12); R(c, '#4a3220', X(tx - 29), Y(g - 12), 2, 12); R(c, '#0c0806', X(tx + 26), Y(g - 12), 4, 12); R(c, '#4a3220', X(tx + 27), Y(g - 12), 2, 12);
      R(c, '#141018', X(tx + 22), Y(g - 24), 6, 7); R(c, '#ffd27a', X(tx + 23), Y(g - 23), 4, 5); glow(c, X(tx + 25), Y(g - 20), 34, '#ffcf6a', 0.4);
      if (st.honey) { R(c, '#0c1a0c', X(tx - 26), Y(g - 21), 9, 4); R(c, '#3a7a3a', X(tx - 25), Y(g - 20), 7, 3); R(c, '#ffc23a', X(tx - 24), Y(g - 20), 5, 2); }
      if (st.coin) { const cx2 = X(st.coinX || tx - 8); if (st.coinUp) { R(c, '#1a0c06', cx2 - 1, Y(g - 23), 3, 6); R(c, '#c07a40', cx2, Y(g - 22), 1, 5); } else { R(c, '#1a0c06', cx2 - 2, Y(g - 18), 6, 2); R(c, '#c07a40', cx2 - 1, Y(g - 18), 4, 1); } }
      if (st.book) { R(c, '#140a06', X(tx - 14), Y(g - 19), 22, 3); R(c, '#e8dcc0', X(tx - 13), Y(g - 20), 10, 2); R(c, '#e0d4b4', X(tx - 2), Y(g - 20), 9, 2); R(c, '#6a3e22', X(tx - 3), Y(g - 20), 1, 2); }
    }, 0.6);
    return st;
  }

  // ---- a page of Hollis's book, full screen: st { a, lines: [[text, col]], col2, n2 (chars shown in the narrow column) }
  function page(S, st) {
    S.overs.push(c => { if (!(st.a > 0)) return; c.globalAlpha = clamp(st.a, 0, 1); const x0 = 200, y0 = 160, w = 1520, h = 660;
      c.fillStyle = '#2a1a10'; c.fillRect(x0 - 10, y0 - 10, w + 20, h + 20); c.fillStyle = '#d8c8a0'; c.fillRect(x0, y0, w, h); c.fillStyle = '#c8b48a'; c.fillRect(x0, y0, w, 14);
      c.fillStyle = '#b8a47a'; for (let y = y0 + 132; y < y0 + h - 20; y += 108) c.fillRect(x0 + 40, y, w - 80, 3); c.fillStyle = '#9a6a4a'; c.fillRect(x0 + w - 262, y0 + 30, 3, h - 60);
      (st.lines || []).forEach((l, i) => { const s = MV.tr(l[0]), n = l[2] == null ? s.length : Math.min(s.length, Math.floor(l[2])); MV.txt(c, s.slice(0, n), x0 + 60, y0 + 84 + i * 108, 62, l[1] || '#2a1608', { align: 'left', weight: '500', ls: 2, stroke: 1, sc: l[1] || '#2a1608' }); });
      if (st.col2) { const s = MV.tr(st.col2), n = st.n2 == null ? s.length : Math.min(s.length, Math.floor(st.n2)); MV.txt(c, s.slice(0, n), x0 + w - 131, y0 + 84 + (st.row2 || 0) * 108, 44, '#8a1410', { align: 'center', weight: '700', ls: 2, stroke: 1, sc: '#8a1410' }); }
      c.globalAlpha = 1; });
    return st;
  }

  // ================================================================== 1. the northern rim (cold open)
  scene('e4_a_snow', function* (S) {
    S.open(blank('e4_snow'), { fade: 40, col: '#fff' }); S.music('arrival'); const g = S.set.ground, F = { y: g, flat: true };
    const sn = snowRim(S, {}); sn.prints = { x0: -10, x1: 0, gap: 9 };
    const brann = S.add('brann', Object.assign({ x: 320, face: -1 }, F)); breath(S, brann);
    const fenn = S.add('fenn', Object.assign({ x: 70, face: 1 }, F)), kael = S.add('kael', Object.assign({ x: 42, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 12, face: 1 }, F));
    S.fork(function* () { for (; ;) { sn.prints.x1 = fenn.x - 4; yield 1; } });
    S.camSet(70, g - 70, 1.5); S.place('地表北缘', '离开零英里，第五天', 170);
    S.go(fenn, 214, 0.56, 'walk'); S.go(kael, 186, 0.5, 'walk'); S.go(rook, 156, 0.44, 'walk');
    S.fork(function* () { yield 150; S.kill(S.go(rook, rook.x, 1)); rook.face = -1; S.pose(rook, 'idle'); yield 50; rook.face = 1; S.go(rook, 156, 0.6, 'walk'); });
    S.camTo(150, g - 44, 2.0, 280, 'io'); yield 120;
    yield* say(S, rook, '我们已经冻得没知觉了。希望有人把这句记下来。', { shot: false, push: 0 });
    S.camTo(160, g - 44, 2.0, 200, 'lin');
    yield* say(S, kael, '写雪上。', { shot: false, push: 0 });
    yield* say(S, rook, '手指弯不了。', { shot: false, push: 0 });
    yield* arrive(fenn); fenn.face = 1; S.pose(fenn, 'idle'); yield* arrive(kael); S.pose(kael, 'idle'); S.pose(rook, 'idle');
    // the notch: two black rocks, and a man in the gap with frost on his shoulders, in the way
    S.shot(fenn, 'close', 30, 6); yield 50;
    S.camSet(320, g - 54, 1.4); S.camTo(320, g - 40, 2.1, 200, 'lin'); S.music('tension'); yield 110;
    S.frame([kael, brann], { frames: 30, zmax: 2.2 }); yield 20;
    yield* say(S, kael, '你好。', { shot: false, cps: 10 });
    S.shot(brann, 'close', 16, -6); yield 16; S.pose(brann, 'guard'); S.sfx('swing'); yield 50;
    yield* say(S, kael, '我们只是路过。去那个村子——不存在的那个。', { shot: false, pose: 'point', to: brann });
    S.shot(brann, 2.9, 20, -2); yield 70;
    yield* say(S, fenn, '北方人。很北。维拉那边。', { shot: 'close', dx: 4 });
    yield* say(S, fenn, '北方的规矩：分火之前，先称称你有多重。', { shot: false });
    yield* say(S, kael, '我大概有……', { to: fenn, shot: 'mid', cps: 12 });
    yield* say(S, fenn, '不是那种称。', { shot: 'close', dx: 4 });
    // the fists the size of his head; the warm bad idea
    S.shot(brann, 3.2, 20, -4); yield 40; S.shot(kael, 'close', 20, 4); S.emote(kael, 'spark', 60); yield 40;
    const sc = { on: 0, dx: 9, dy: 14 }; hold(S, rook, sc, 'scarf');
    kael.face = -1; S.frame([rook, kael], { frames: 20, zmax: 2.6 }); S.pose(kael, 'reach'); yield 20; sc.on = 1; S.pose(kael, 'idle');
    yield* say(S, kael, '拿着。', { shot: false, cps: 10 });
    yield* say(S, rook, '别被一把胡子打死。', { shot: false });
    kael.face = 1; S.go(kael, 250, 0.8, 'walk', 'guard'); S.frame([kael, brann], { frames: 60, zmax: 2.2 }); yield* arrive(kael); S.pose(kael, 'guard'); yield 50;
    yield* S.close(22);
    yield* S.title(4, '隐村', 'EPISODE 4 · THE HIDDEN VILLAGE');
  });

  // ================================================================== 2. weighed in the snow (no words; a draw)
  scene('e4_b1_roar', function* (S) {
    S.open(blank('e4_snow'), { fade: 12 }); S.music('battle'); const g = S.set.ground, F = { y: g, flat: true };
    snowRim(S, {});
    const brann = S.add('brann', Object.assign({ x: 320, face: -1, pose: 'guard', name: '北方人' }, F)), kael = S.add('kael', Object.assign({ x: 250, face: 1, pose: 'guard' }, F));
    const rook = S.add('rook', Object.assign({ x: 44, face: 1, z: -0.4 }, F)), fenn = S.add('fenn', Object.assign({ x: 18, face: 1, z: -0.5 }, F));
    brann.noAim = kael.noAim = true; breath(S, brann); hold(S, rook, { on: 1, dx: 9, dy: 14 }, 'scarf');
    drift(S, 186, 14, 7, 0.6); drift(S, 440, 22, 9, 0.6);
    const dt = dart(S, { on: 0, x: 0, y: 0, d: 1 }), tt = { on: 0, x: 0, y: g, h: 0 };
    S.addDraw((c, cx, cy, t) => { if (!tt.on) return; const x = Math.round(tt.x - cx), y = Math.round(tt.y - cy), h = Math.round(24 * tt.h);
      for (let i = 0; i < h; i++) { const ox = Math.round(Math.sin(i * 0.7) * 1.5); R(c, '#1a1008', x - 2 + ox, y - i, 5, 1); R(c, i % 5 === 0 ? '#fff6c8' : AMBER, x - 1 + ox, y - i, 3, 1); }
      if (h > 4) { glow(c, x, y - h, 14, AMBER, 0.5 + 0.2 * Math.sin(t * 0.5)); if (t % 5 === 0) fx.spark(tt.x, tt.y - h, GOLD, 1, 1.2); } }, 0.3);
    const bear = { on: 0, a: 0, run: 0, r: 0, raise: 0, reach: 0, s: 44, dx: 0 };
    S.addDraw((c, cx, cy, t) => { const BB = SW.brannBear; if (!bear.on || !BB || !BB.bear || bear.a <= 0) return; BB.bear(c, Math.round(brann.x + bear.dx - cx), Math.round(brann.y - cy), bear.s, brann.face, { run: bear.run, r: bear.r, raise: bear.raise, reach: bear.reach, roar: bear.roar || 0, t, a: bear.a }); }, 0.4);
    const roar = { on: 0 }; S.addDraw((c, cx, cy, t) => { const BB = SW.brannBear; if (!roar.on || !BB || !BB.head) return; BB.head(c, Math.round(brann.x - brann.face * 4 - cx), Math.round(brann.y - 46 - cy), 30, brann.face, { roar: 1, t, a: 0.9 }); }, 0.45);
    S.camSet(285, g - 40, 2.2); yield 30;
    // 1. the Spark Dart, and the roar that puts it out (and Kael with it)
    S.pose(kael, 'a1', 0); yield 8; S.pose(kael, 'a1', 1); S.sfx('zap'); dt.on = 1; dt.x = kael.x + 10; dt.y = g - 24; dt.d = 1; S.tween(dt, { x: 300 }, 12, 'lin'); yield 10;
    S.pose(brann, 'shout'); roar.on = 1; S.sfx('roar'); S.shake(7, 40); for (let i = 0; i < 3; i++) fx.ring(brann.x - 8, g - 30, '#ffffff', 6, 70 + i * 20, 26);
    for (let i = 0; i < 14; i++) fx.spark(250 + i * 10, g - 60 - (i % 4) * 8, '#ffffff', 2, 1.6); S.tweens = S.tweens.filter(t => t.obj !== dt);
    S.speed = 0.5; yield 10; fx.spark(dt.x, dt.y, GOLD, 6, 1); dt.on = 0; S.pose(kael, 'stagger', 0); kael.tremble = 1; yield 30; S.speed = 1; roar.on = 0; S.pose(brann, 'idle');
    S.shot(kael, 'xclose', 0, 0); S.emote(kael, '!', 60); yield 60;
    // he walks up, unhurried; left paw, right paw
    S.frame([kael, brann], { frames: 40, zmax: 2.4 }); yield* S.walk(brann, kael.x + 26, 0.6, 'walk'); brann.face = -1;
    S.pose(brann, 'a2', 0); yield 8; S.pose(brann, 'a2', 1); S.sfx('swing'); kael.tremble = 0; S.pose(kael, 'guard'); fx.slash(kael.x + 8, g - 24, -1, 2, ICE, 30); S.sfx('block'); fx.spark(kael.x + 8, g - 24, '#ffffff', 8, 2); S.freeze = 4; yield 18;
    S.pose(brann, 'a4', 0); yield 10; S.pose(brann, 'a4', 1); S.sfx('heavy'); fx.slash(kael.x + 4, g - 20, -1, 3, '#ffffff', 36); S.shake(6, 14); S.freeze = 6; yield 6;
    S.knock(kael, -60, 26, 34, 'fallen'); yield 36; S.sfx('land'); for (let i = 0; i < 8; i++) fx.spark(188, g - 4, '#ffffff', 2, 1.4); S.shake(3, 10); yield 20;
    S.go(brann, 320, 0.6, 'walk', 'guard');
    yield* say(S, rook, '他很强。', { shot: 'mid', cps: 12 });
    S.shot(kael, 'close', 14, 0);
    yield* say(S, kael, '我看出来了！', { shot: false, cps: 16 });
    // 2. can't get close to him: make him come to you. The Thunder Totem
    yield* rise(S, kael, 'guard'); kael.face = 1; S.frame([kael, brann], { frames: 30, zmax: 2.2 }); yield 20;
    S.pose(kael, 'kneel'); S.sfx('zap'); yield 8; tt.on = 1; tt.x = kael.x + 24; S.tween(tt, { h: 1 }, 18, 'out'); S.bolt(tt.x + 6, g - 70, tt.x, g - 22, GOLD); fx.ring(tt.x, g - 4, AMBER, 3, 24, 14); yield 24; S.pose(kael, 'guard');
    yield* say(S, kael, '来啊。过来抓我。', { shot: false, pose: 'point', after: 'guard' });
    S.shot(brann, 'close', 16, -4); yield 34;
    yield* S.close(10);
  });
  // (played: the bear, the hug, the two Breaker Rushes, js/story/boss-brann.js)
  scene('e4_b2_draw', function* (S) {
    S.open(blank('e4_snow'), { fade: 2, col: '#fff' }); S.music('battle'); const g = S.set.ground, F = { y: g, flat: true }, mid = 246;
    snowRim(S, {});
    const brann = S.add('brann', Object.assign({ x: mid + 9, face: -1, name: '北方人' }, F)), kael = S.add('kael', Object.assign({ x: mid - 9, face: 1 }, F));
    const rook = S.add('rook', Object.assign({ x: 44, face: 1, z: -0.4 }, F)), fenn = S.add('fenn', Object.assign({ x: 18, face: 1, z: -0.5 }, F));
    brann.noAim = kael.noAim = true; breath(S, brann); hold(S, rook, { on: 1, dx: 9, dy: 14 }, 'scarf'); drift(S, 186, 14, 7, 0.6); drift(S, 440, 22, 9, 0.6);
    // both still standing, fist to fist: one held two-man hit flash, close, then the camera pulls out on two men upright
    S.speed = 1; S.speedLines(false); S.pose(kael, 'a3', 1); S.pose(brann, 'a3', 1); S.camSet(mid, g - 30, 3.6); S.flash('#ffffff', 26); S.tint('#ffffff', 0.18, 40);
    for (let i = 0; i < 4; i++) { fx.ring(mid, g - 24, i % 2 ? GOLD : '#ff5a4a', 4, 30 + i * 12, 18); yield 9; }
    S.camTo(mid, g - 40, 2.5, 60, 'out'); S.pose(kael, 'guard'); S.pose(brann, 'guard'); yield 50;
    S.pose(kael, 'stagger'); S.pose(brann, 'stagger'); S.emote(brann, '...', 40); yield 34;
    // then they drop, both at once, to one knee in the snow
    S.knock(kael, -22, 8, 18, 'kneel'); S.knock(brann, 34, 8, 18, 'kneel'); yield 20; S.shake(2, 8); kael.face = 1; brann.face = -1; S.pose(kael, 'kneel'); S.pose(brann, 'kneel'); yield 20;
    S.music('calm'); S.go(rook, kael.x - 44, 1.3, 'walk'); S.frame([rook, kael, brann], { frames: 40, zmax: 2.5 }); yield* arrive(rook); rook.face = 1;
    yield* say(S, rook, '谁赢了？', { shot: false });
    kael.face = -1;
    yield* say(S, kael, '没人。……没人赢。', { shot: 'close', cps: 11, pose: 'kneel', keep: true });
    // Fenn walks past them both and holds out a gauntleted hand
    S.go(fenn, brann.x - 34, 0.8, 'walk'); S.frame([fenn, brann], { frames: 100, zmax: 2.4 }); yield* arrive(fenn); fenn.face = 1; brann.tremble = 0; S.pose(fenn, 'offer'); yield 40;
    S.shot(brann, 'close', 20, -4); yield 40; S.shot(fenn, 'close', 20, 4); yield 20;
    yield* say(S, fenn, '我那边的冬天，短。', { shot: false, cps: 11, pose: 'offer', keep: true });
    S.frame([fenn, brann], { frames: 20, zmax: 2.6 }); yield* rise(S, brann); brann.face = -1; S.pose(fenn, 'idle'); yield 16; S.pose(brann, 'bow'); yield 24; S.pose(brann, 'idle'); yield 30;
    yield* S.close(12);
  });

  // ================================================================== 3. his fire (and his one word)
  scene('e4_c_fire', function* (S) {
    S.open(blank('e4_hut'), { fade: 10 }); S.music('home'); const g = S.set.ground, F = { y: g, flat: true };
    const ht = hut(S, { fire: 1, door: 34 }); S.prop('campfire', FX, { w: 16, z: -0.2 });
    const brann = S.add('brann', Object.assign({ x: 282, face: -1, pose: 'sit', name: '北方人' }, F)), kael = S.add('kael', Object.assign({ x: 200, face: 1, pose: 'sit' }, F));
    const rook = S.add('rook', Object.assign({ x: 168, face: 1, pose: 'sit' }, F)), fenn = S.add('fenn', Object.assign({ x: 112, face: 1, pose: 'sit' }, F));
    const bk = { on: 1, dx: 7, dy: 9 }, br = { on: 1, dx: 7, dy: 9 }, bf = { on: 1, dx: 7, dy: 9 }; hold(S, kael, bk, 'bowl'); hold(S, rook, br, 'bowl'); hold(S, fenn, bf, 'bowl');
    S.camSet(FX, g - 30, 3.0); S.camTo(FX - 10, g - 30, 2.2, 200, 'io'); yield 60;
    // he eats as if he has never eaten; the bowl is filled again without a word
    S.fork(function* () { for (let i = 0; i < 6; i++) { S.pose(kael, i % 2 ? 'sit' : 'headdown'); yield 16; } S.pose(kael, 'sit'); }); yield 100;
    S.frame([kael, brann], { frames: 30, zmax: 2.6 }); S.pose(brann, 'reach'); yield 24; S.sfx('pickup'); S.pose(brann, 'sit'); yield 30;
    yield* say(S, kael, '谢了。你叫什么？', { shot: false });
    S.shot(brann, 'close', 20, -4); S.emote(brann, '...', 60); yield 70;
    yield* say(S, kael, '我叫凯尔。那是鲁克，那是芬恩。芬恩你算认识了——你们握过手。', { shot: 'mid', dx: 10 });
    S.shot(brann, 'close', 20, -4); S.emote(brann, '...', 60); yield 70;
    yield* say(S, kael, '你平时说话吗？', { shot: 'close' });
    S.shot(brann, 'xclose', 30, -2); yield 90;
    yield* say(S, brann, '不。', { shot: false, cps: 4, hold: 20, push: 0 });
    S.frame([kael, brann], { frames: 14, zmax: 2.6 });
    yield* say(S, kael, '这是一个字！你刚说了一个字！', { shot: false, pose: 'point', cps: 17 });
    S.pose(brann, 'reach'); S.sfx('pickup'); yield 26; S.pose(brann, 'sit'); S.emote(rook, 'sweat', 40); yield 40;
    // later: the fire low, the big man gone out into the snow
    yield* S.close(20); S.remove(brann); S.tween(ht, { fire: 0.55 }, 2, 'lin'); S.fade(0, 26); yield 20;
    S.frame([fenn, rook, kael], { frames: 0, zmax: 2.2 }); yield 30;
    nameCard(S, '布兰', '北方人 · 熊的拳头', '#ff5a4a', 200);
    yield* say(S, fenn, '布兰。他的名字。小时候在草原上听过一首歌。', { shot: false, push: 0 });
    yield* say(S, fenn, '唱一个跟熊打架的人。打到熊求他住手。', { shot: false, push: 0 });
    yield* say(S, kael, '真的假的？', { shot: false, push: 0 });
    S.shot(fenn, 'close', 30, -10); fenn.face = -1; yield 30;
    yield* say(S, fenn, '熊住手了。', { shot: false, cps: 9 });
    yield* S.close(24);
  });

  // ================================================================== 4. morning: a path stamped in the snow, straight to a mountain
  scene('e4_d_path', function* (S) {
    S.open(blank('e4_snow2'), { fade: 20, col: '#fff' }); S.music('arrival'); const g = S.set.ground, F = { y: g, flat: true };
    const sn = snowRim(S, { rocks: false, seed: 31, mtn: 0 }); sn.prints = { x0: 60, x1: 480, gap: 14, w: 5 };
    const kael = S.add('kael', Object.assign({ x: 70, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 40, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 12, face: 1 }, F));
    S.camSet(150, g - 50, 1.6); S.tween(sn, { mtn: 1 }, 260, 'lin'); S.camTo(300, g - 70, 1.3, 330, 'io');
    S.go(kael, 230, 0.7, 'walk'); S.go(rook, 200, 0.7, 'walk'); S.go(fenn, 172, 0.7, 'walk'); yield 330;
    yield* S.close(22);
  });

  // ================================================================== 5. the gate cut into the living rock
  scene('e4_e_gate', function* (S) {
    S.open(clans(), { fade: 26 }); S.music('calm'); const g = S.set.ground, F = { y: g, flat: true };
    village(S, { dim: 0.12, dimCol: '#1a0e08' }); const gt = gate(S, { x: 392, open: 0 });
    S.props([['torch', 404, { h: 30, z: -1.2 }], ['lantern', 160, { h: 30, col: 'red', z: -1 }], ['rock', 40, { w: 26, h: 12, moss: true, z: 1 }], ['crate', 120, { n: 2, z: -1 }], ['barrel', 136, { col: 'wood', z: -1 }], ['rock', 300, { w: 16, h: 8, z: -1 }]]);
    const tor = S.add('tor', Object.assign({ x: 352, face: -1 }, F)), garo = S.add('garo', Object.assign({ x: 438, face: -1, z: -1.4, hidden: true }, F));
    const kael = S.add('kael', Object.assign({ x: -10, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: -40, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: -68, face: 1 }, F));
    kael.x = 120; rook.x = 90; fenn.x = 62; S.camSet(240, 135, 1); S.place('隐村', '地图上没有的那座山', 180); yield 40;
    S.go(kael, 268, 1.0, 'walk'); S.go(rook, 238, 1.0, 'walk'); S.go(fenn, 208, 1.0, 'walk'); S.camTo(290, g - 50, 1.7, 200, 'io'); yield* arrive(kael);
    S.frame([kael, tor], { frames: 20, zmax: 2.4 });
    yield* say(S, kael, '你！', { shot: false, pose: 'point', cps: 10 });
    yield* say(S, tor, '你。', { shot: 'close', cps: 8 });
    yield* say(S, kael, '你在这儿干什么？', { to: tor });
    yield* say(S, tor, '我住这儿。这扇门，什么都过不去。', { shot: 'close' });
    yield* say(S, kael, '我们不想过去。我们想进去。', { to: tor, pose: 'talk2' });
    S.shot(tor, 'close', 20, -4); S.pose(tor, 'think'); yield 50; S.pose(tor, 'idle');
    // the gate swings open a foot; a second huge man comes out sideways
    S.sfx('gate'); S.tween(gt, { open: 0.45 }, 40, 'out'); S.frame([tor, P(438, g)], { frames: 30, zmax: 2.3 }); yield 30; garo.hidden = false; S.go(garo, 396, 0.6, 'walk'); yield* arrive(garo); garo.z = 0; garo.face = -1;
    tor.face = 1; S.pose(tor, 'point');
    yield* say(S, tor, '加罗。是那个风暴小子。路上那个。', { shot: false });
    S.pose(tor, 'idle'); tor.face = -1;
    S.frame([garo, kael], { frames: 30, zmax: 2.1 });
    yield* say(S, garo, '看见了。头发分得不怎么样。', { shot: false });
    S.frame([garo, rook], { frames: 30, zmax: 2.0 });
    yield* say(S, garo, '你呢？是谁家的？', { shot: false, to: rook });
    // Rook takes off his headband and holds up the little steel plate: a lantern scratched into it
    const bd = { on: 0, dx: 8, dy: 22 }; hold(S, rook, bd, 'band');
    S.go(rook, 300, 0.7, 'walk'); S.go(kael, 252, 0.6, 'walk'); yield* arrive(rook); rook.face = 1; S.pose(rook, 'reach'); bd.on = 1; S.sfx('pickup'); S.shot(rook, 'close', 20, 8); yield 40;
    yield* say(S, rook, '灯笼小组。深线。佩尔先生那一支。', { shot: false, pose: 'reach', keep: true, cps: 13 });
    yield* say(S, rook, '每个灯笼孩子都听过：要是灯永远灭了，就往北走，走到地图到头。', { shot: false, pose: 'reach', keep: true });
    S.shot(garo, 'close', 20, -4); yield 50;
    yield* say(S, garo, '灯永远灭了？', { shot: false, cps: 11 });
    S.frame([rook, garo], { frames: 20, zmax: 2.6 }); S.pose(rook, 'idle'); bd.on = 0;
    yield* say(S, rook, '还没有。只灭了我们这几盏，一夜。', { shot: false });
    S.shot(garo, 'close', 20, -4); yield 20; S.pose(garo, 'reach'); S.sfx('gate'); S.tween(gt, { open: 1 }, 50, 'out'); yield 30; S.pose(garo, 'idle');
    S.pose(garo, 'bow'); S.pose(tor, 'bow');
    yield* say(S, garo, '离你的灯挺远啊，灯笼。进来。擦擦脚。', { shot: false, pose: 'offer' }); S.pose(tor, 'idle');
    S.go(garo, 440, 0.7, 'walk'); S.go(tor, 330, 0.5, 'walk'); S.go(rook, 420, 0.8, 'walk'); S.go(kael, 400, 0.8, 'walk'); S.go(fenn, 380, 0.8, 'walk'); S.camTo(380, g - 50, 1.6, 120, 'io'); yield 90;
    yield* S.close(22);
  });

  // ================================================================== 6. Garo's forge: Ferra's steel, and the Sky's arrowhead
  scene('e4_f_forge', function* (S) {
    S.open(blank('e4_forge'), { fade: 20 }); S.music('home'); const g = S.set.ground, F = { y: g, flat: true };
    forge(S, { anvil: 286 }); S.props([['crate', 330, { n: 1, z: -0.3, col: 'rust' }], ['barrel', 360, { col: 'steel', z: -0.6 }], ['scrap', 410, { w: 36, h: 16, z: -0.8 }]]);
    const garo = S.add('garo', Object.assign({ x: 318, face: -1, pose: 'headdown' }, F)), kael = S.add('kael', Object.assign({ x: 150, face: -1, pose: 'reach' }, F));
    S.camSet(140, g - 30, 2.6); S.camTo(150, g - 34, 2.3, 200, 'lin'); yield 60;
    // the bars on the wall: he knows this steel
    S.pose(kael, 'idle'); kael.face = 1; S.shot(P(230, g - 10), 2.2, 30, 0); yield 36; S.emote(kael, '!', 40); S.go(kael, 214, 0.8, 'walk'); yield* arrive(kael);
    yield* say(S, kael, '这是粉碎场的钢。我认得这钢。这是费拉的！', { shot: 'mid', pose: 'point', after: 'idle' });
    S.frame([kael, garo], { frames: 30, zmax: 2.2 });
    yield* say(S, garo, '是。', { shot: false, pose: 'headdown', keep: true, cps: 9 });
    yield* say(S, kael, '你认识费拉？', { shot: false, to: garo });
    yield* say(S, garo, '十一年。', { shot: false, pose: 'headdown', keep: true, cps: 10 });
    yield* say(S, kael, '我认识费拉！她把我从垃圾里拽出来的！红鸡冠头，一生气就扔扳手——', { shot: false, pose: 'cheer', cps: 17 });
    S.pose(garo, 'idle'); S.shot(garo, 'close', 12, -4);
    yield* say(S, garo, '别说。', { shot: false, cps: 9, hold: 10 });
    yield* say(S, garo, '十一年，她从老隧道把钢送上来，我把吃的送下去。我们在箱子上写字。她写粗话，我回更粗的。', { shot: false });
    S.shot(garo, 2.9, 20, -4);
    yield* say(S, garo, '我从没见过她的脸。别告诉我。十一年我一直在想她长什么样，想到正合我意。', { shot: false });
    S.frame([kael, garo], { frames: 20, zmax: 2.4 }); yield 20;
    yield* say(S, kael, '她比你想的好看。', { shot: false, cps: 12 });
    yield* say(S, garo, '滚出我的铁铺。', { shot: 'close', pose: 'point', after: 'idle' });
    S.frame([kael, garo], { frames: 16, zmax: 2.4 }); yield 30;
    yield* say(S, kael, '你会做小东西吗？', { shot: false });
    yield* say(S, garo, '城门是我做的。……你胳膊怎么了？', { shot: false });
    yield* say(S, kael, '我自己。', { shot: 'close', cps: 10 });
    // the arrowhead, out of his jacket from between the two of spades and Jax's notice
    const ak = { on: 0, dx: 8, dy: 16 }, ag = { on: 0, dx: 8, dy: 18 }; hold(S, kael, ak, 'arrowhead'); hold(S, garo, ag, 'arrowhead');
    S.go(kael, 254, 0.7, 'walk'); yield* arrive(kael); kael.face = 1; S.pose(kael, 'offer'); ak.on = 1; S.cut([kael, garo], { zmax: 3.0 }); yield 40;
    S.pose(garo, 'reach'); yield 14; ak.on = 0; ag.on = 1; S.pose(kael, 'idle'); S.pose(garo, 'think'); S.shot(garo, 'close', 20, -4); yield 50;
    yield* say(S, garo, '天钢。做箭可惜了。……听说你们那儿，雷住在手里。', { shot: false, pose: 'think', keep: true });
    yield* say(S, kael, '我爷爷说的。', { shot: 'close' });
    S.shot(garo, 'close', 20, -4);
    yield* say(S, garo, '那就给它一个家，免得它把手烧了。明晚来拿。', { shot: false });
    S.camTo(S.cam.x - 30, S.cam.y, S.cam.z * 0.85, 70, 'io'); yield 44;
    yield* S.close(22);
  });

  // ================================================================== 7. the ring at dusk: nobody pushes Taro out
  const ringSet = (S, o) => {
    o = o || {}; const g = S.set.ground;
    const vg = village(S, { dim: o.dim == null ? 0.18 : o.dim, dimCol: o.dimCol || '#2a1006', lights: o.lights || 0, stars: o.stars || 0 }); const rg = ring(S, { cx: 250, rx: 62 });
    const pr = S.props([['stands', 70, { w: 120, rows: 2, step: 9, col: 'stone', cols: ['earth', 'green', 'red'], fill: o.empty ? 0 : 0.85, z: -2 }], ['stands', 420, { w: 110, rows: 2, step: 9, col: 'stone', cols: ['earth', 'teal', 'gold'], fill: o.empty ? 0 : 0.85, z: -2 }],
      ['lantern', 372, { h: 34, col: 'red', z: -1.5 }], ['lights', 160, { w: 200, h: 40, h2: 34, sag: 10, z: -1.6 }]]);
    return { vg, rg, st: [pr[0], pr[1]] };
  };
  scene('e4_g1_ring', function* (S) {
    S.open(clans(), { fade: 24 }); S.music('home'); const g = S.set.ground, F = { y: g, flat: true }; S.tint('#ff8a3a', 0.07, 1);
    const RS = ringSet(S, {}), stands = RS.st;
    const taro = S.add('taro', Object.assign({ x: 270, face: -1, pose: 'charge' }, F)), hollis = S.add('hollis', Object.assign({ x: 350, face: -1, pose: 'sit', y: g - 6, flat: true }));
    const hk = { stool: 350, rocks: 1, stop: 0 }; hollisKit(S, hollis, hk); hold(S, hollis, { on: 1, dx: -3, dy: 16, z: 0.55 }, 'book');
    const kid = S.add('kid', Object.assign({ sheet: 'kid', x: 104, face: 1, name: NM.kid }, F)), kael = S.add('kael', Object.assign({ x: 136, face: 1 }, F));
    const rook = S.add('rook', Object.assign({ x: 62, face: 1, z: -0.5 }, F)), fenn = S.add('fenn', Object.assign({ x: 40, face: 1, z: -0.6 }, F));
    kael.noAim = taro.noAim = true;
    S.camSet(240, 135, 1); S.place('隐村 · 石圈', '黄昏', 170); S.camTo(200, g - 44, 1.7, 200, 'io'); yield 110;
    S.frame([kid, kael], { frames: 30, zmax: 2.6 });
    yield* say(S, kid, '那是太郎。他九岁以后，就没人把他推出过圈。', { shot: false, pose: 'point', after: 'idle' });
    yield* say(S, kael, '我来。', { shot: 'close', cps: 10 });
    stands.forEach(p => p.cheer = 1); S.sfx('blip', 700); S.camTo(240, g - 40, 1.4, 40, 'io'); yield 60; stands.forEach(p => p.cheer = 0);
    S.shot(hollis, 2.7, 16, -6); yield 10;
    yield* say(S, hollis, '不许用雷。', { shot: false });
    kael.face = 1; S.frame([kael, hollis], { frames: 24, zmax: 2.0 });
    yield* say(S, hollis, '进了圈，谁也不许带自己的天气。', { shot: false });
    yield* say(S, kael, '谁说的？', { shot: false, to: hollis });
    S.shot(hollis, 'close', 20, -6);
    yield* say(S, hollis, '我说的。霍利斯。', { shot: false });
    S.shot(kael, 'close', 16, 4); yield 30;
    yield* say(S, kael, '不用雷。行。', { shot: false });
    // over the salt. A bow to him, a bow to the bell
    S.go(kael, 222, 0.8, 'walk'); S.frame([kael, taro], { frames: 60, zmax: 2.4 }); yield* arrive(kael); kael.face = 1; taro.face = -1; S.pose(taro, 'idle');
    S.pose(taro, 'bow'); yield 26; S.pose(taro, 'idle'); taro.face = 1; S.pose(taro, 'bow'); yield 30; S.pose(taro, 'idle'); taro.face = -1;
    S.music('battle'); S.frame([kael, taro], { frames: 16, zmax: 2.5 }); yield 16;
    S.pose(taro, 'cast'); S.sfx('swing'); for (let i = 0; i < 18; i++) fx.spark(taro.x - 12 - i, g - 26 + (i % 3), SALT, 1, 2.2); yield 10; S.pose(kael, 'hurt'); S.emote(kael, 'sweat', 50); yield 26;
    yield* S.close(10);
  });
  // (played: three shoves, and pushing a mountain, js/story/ch04-stage.js)
  scene('e4_g2_out', function* (S) {
    S.open(clans(), { fade: 6 }); S.music('battle'); const g = S.set.ground, F = { y: g, flat: true }; S.tint('#ff8a3a', 0.07, 1);
    const RS = ringSet(S, {}), stands = RS.st;
    const taro = S.add('taro', Object.assign({ x: 249, face: -1 }, F)), hollis = S.add('hollis', Object.assign({ x: 350, face: -1, pose: 'sit', y: g - 6, flat: true }));
    const hk = { stool: 350, rocks: 1, stop: 0 }; hollisKit(S, hollis, hk); hold(S, hollis, { on: 1, dx: -3, dy: 16, z: 0.55 }, 'book');
    const kid = S.add('kid', Object.assign({ sheet: 'kid', x: 104, face: 1, name: NM.kid }, F)), kael = S.add('kael', Object.assign({ x: 229, face: 1, pose: 'reach' }, F));
    const rook = S.add('rook', Object.assign({ x: 62, face: 1, z: -0.5 }, F)), fenn = S.add('fenn', Object.assign({ x: 40, face: 1, z: -0.6 }, F));
    kael.noAim = taro.noAim = true;
    const palm = { on: 0, x: 0 }; S.addDraw((c, cx, cy) => { const TR = SW.taroRing; if (!palm.on || !TR || !TR.palm) return; TR.palm(c, Math.round(palm.x - cx), Math.round(g - 24 - cy), 13, {}); }, 0.8);
    // the thunder comes up in his fist by itself; Taro claps his palm over it and it goes out
    kael.tremble = 0; face(S, kael, 6, 4.6); S.pose(kael, 'charge'); S.sfx('zap'); S.aura(kael, GOLD, 40); S.emote(kael, 'spark', 40);
    for (let i = 0; i < 36; i++) { if (i % 3 === 0) { fx.spark(kael.x + kael.face * 8, g - 20, GOLD, 4, 1.4); if (i % 9 === 0) S.bolt(kael.x + kael.face * 8, g - 34, kael.x + kael.face * 9, g - 20, GOLD); } yield 1; }
    // Taro's open palm comes down over the fist: the spark goes out under it
    S.camSet((kael.x + taro.x) / 2, g - 24, 3.6); S.pose(taro, 'a1', 1); palm.on = 1; palm.x = kael.x + kael.face * 10; S.sfx('block'); S.fork(function* () { yield 22; palm.on = 0; }); fx.ring(kael.x + kael.face * 8, g - 20, SALT, 2, 16, 12); for (let i = 0; i < 8; i++) fx.spark(kael.x + kael.face * 8, g - 20, SALT, 1, 1.4); S.freeze = 6; yield 14;
    S.pose(kael, 'shock'); S.emote(kael, 'sweat', 50); S.shot(hollis, 2.8, 10, -6); S.emote(hollis, '!', 40); yield 40;
    S.shot(taro, 'close', 12, -6); S.pose(taro, 'idle'); S.pose(kael, 'idle');
    yield* say(S, taro, '再来。', { shot: false, cps: 9 });
    // low, the shoulder into the belly: for one breath, Taro moves. Then the leg goes up by his ear, and he stamps
    S.frame([kael, taro], { frames: 10, zmax: 2.6 }); kael.x -= 10; S.pose(kael, 'dash'); S.sfx('dash'); yield* slide(kael, 10, 8); S.sfx('heavy'); taro.x += 2; S.shake(3, 8); yield 20;
    S.pose(taro, 'a3', 0); S.sfx('charge'); yield 30; S.pose(taro, 'sweep', 1); S.sfx('explode'); S.shake(10, 18); fx.ring(taro.x, g - 2, '#e9c46a', 6, 90, 16); fx.dust(taro.x - 20, g, 6, -1); fx.dust(taro.x + 20, g, 6, 1);
    S.pose(kael, 'fall'); yield* slide(kael, 0, 8, -8);
    // the ultimate: he lifts him, turns him, very gently, and sets him down on his back outside the salt
    S.cutin('taro', 60, { art: 'ult_taro', side: 'r', col: '#e9c46a' }); S.sfx('awaken'); yield 30;
    S.speed = 0.45; S.speedLines(true, SALT); S.pose(taro, 'a4', 1); const ox = kael.x, oy = kael.y;
    for (let i = 1; i <= 50; i++) { const u = i / 50; kael.x = ox + (168 - ox) * u; kael.y = oy - Math.sin(u * Math.PI) * 26 + (g - oy) * u; if (i === 25) { taro.face = -1; S.pose(taro, 'reach'); } yield 1; }
    kael.y = g; S.pose(kael, 'fallen'); S.sfx('land'); for (let i = 0; i < 10; i++) fx.spark(kael.x, g - 4, SALT, 2, 1.4); S.speed = 1; S.speedLines(false);
    // the loss, clear: Kael on his back outside the salt, Taro's hand held out over the line
    S.go(taro, kael.x + 28, 0.8, 'walk', 'offer'); S.camSet(kael.x + 14, g - 20, 3.2); yield* arrive(taro); taro.face = -1; S.pose(taro, 'offer');
    yield* say(S, taro, MV.finishLine('taro', 0) || '出界了。', { shot: false, cps: 10, pose: 'offer', keep: true });
    S.music('home'); stands.forEach(p => p.cheer = 1); S.camTo(220, g - 40, 1.5, 40, 'io'); yield 36; stands.forEach(p => p.cheer = 0);
    // a bow to the bell, a bow to him, and then the hand held out over the salt line
    S.frame([kael, taro], { frames: 30, zmax: 2.4 }); yield 20;
    taro.face = 1; S.pose(taro, 'bow'); yield 26; taro.face = -1; S.pose(taro, 'bow'); yield 26;
    S.pose(taro, 'offer'); S.shot(P((kael.x + taro.x) / 2, g - 10), 3.0, 20, 0); yield 40; S.pose(kael, 'reach'); yield 20; yield* rise(S, kael); kael.face = 1; S.pose(taro, 'idle');
    S.frame([kael, taro], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '上回有人把你推出圈，是什么时候？', { shot: false });
    yield* say(S, taro, '我九岁。', { shot: false });
    yield* say(S, kael, '谁推的？', { shot: false });
    S.shot(taro, 'close', 16, -6);
    yield* say(S, taro, '我妈。', { shot: false, cps: 8, hold: 10 });
    S.pose(taro, 'offer'); yield 40;
  });

  // ================================================================== 8. Brakk, and Hollis's two errands
  scene('e4_h_brakk', function* (S) {
    S.open(clans(), { fade: 6 }); S.music('lore'); const g = S.set.ground, F = { y: g, flat: true }; S.tint('#ff8a3a', 0.07, 1);
    const RS = ringSet(S, { dim: 0.3 }), stands = RS.st;
    const taro = S.add('taro', Object.assign({ x: 200, face: -1, pose: 'offer' }, F)), hollis = S.add('hollis', Object.assign({ x: 350, face: -1, pose: 'sit', y: g - 6, flat: true }));
    const hk = { stool: 350, rocks: 1, stop: 0 }; hollisKit(S, hollis, hk); const hb = { on: 1, dx: -3, dy: 16, z: 0.55 }; hold(S, hollis, hb, 'book');
    const kael = S.add('kael', Object.assign({ x: 168, face: 1, pose: 'fallen' }, F));
    const brakk = S.add('brakk', Object.assign({ x: 30, face: 1, scale: 1.12 }, F)); const dg = { on: 1, s: 16, jaw: 0.1 }; dragon(S, brakk, dg);
    const kids = [S.add('kid1', { sheet: 'kid', x: 30, y: g - 40, flat: true, scale: 0.6, face: 1, pose: 'sit', z: 0.1, name: NM.kid }), S.add('kid2', { sheet: 'kid', x: 30, y: g - 40, flat: true, scale: 0.6, face: -1, pose: 'sit', z: 0.1, name: NM.kid })];
    S.fork(function* () { for (; ;) { kids[0].x = brakk.x - 8; kids[1].x = brakk.x + 8; kids[0].y = kids[1].y = brakk.y - 34; kids[0].hidden = kids[1].hidden = brakk.hidden; yield 1; } });
    // a shadow falls over both of them
    S.cut([kael, taro], { zmax: 2.8 }); S.tint('#000000', 0.25, 40); S.go(brakk, 128, 0.5, 'walk'); yield 50; S.shot(kael, 'close', 30, 0); S.emote(kael, '?', 40); yield 50;
    S.camTo(130, g - 70, 2.0, 70, 'io'); yield 70; dg.dir = -1; S.tween(dg, { jaw: 0.5, dy: 4 }, 30, 'io'); yield* arrive(brakk); S.tint('#000000', 0, 30);
    S.frame([kael, brakk], { frames: 30, zmax: 2.2 });
    yield* say(S, brakk, '你输给了太郎。', { shot: false, cps: 12 });
    yield* say(S, kael, '谁都输给太郎！', { shot: false, pose: 'fallen', keep: true, cps: 16 });
    yield* say(S, brakk, '对。', { shot: false, cps: 9 });
    S.shot(brakk, 'close', 20, 4); yield 30;
    yield* say(S, brakk, '……所以他在圈里。', { shot: false, cps: 12 });
    yield* rise(S, kael); kael.face = -1; S.frame([kael, brakk], { frames: 30, zmax: 2.2 });
    yield* say(S, kael, '你是布拉克。杰克斯说过，地表的队长。', { shot: false, pose: 'lookup', keep: true });
    yield* say(S, brakk, '是。', { shot: false, cps: 9 });
    S.pose(kael, 'idle');
    yield* say(S, kael, '我叫凯尔。粉碎场来的。三层大比，我要赢。', { shot: 'close', pose: 'point', after: 'idle' });
    // the wall goes quiet; the old man's rocks stop going round
    hk.stop = 1; S.music('silence'); S.shot(hollis, 'close', 20, -6); yield 45;
    S.frame([kael, brakk], { frames: 20, zmax: 2.3 });
    yield* say(S, kael, '跟我一起打。教我。你，太郎，谁都行。地表和深线一起。', { shot: false });
    S.shot(kael, 'close', 16, 0);
    yield* say(S, kael, '我们赢天空一次。就一次。', { shot: false, cps: 12 });
    // he looks down a long time; so does the dragon, and the dragon is quicker
    S.shot(brakk, 2.3, 30, 0); S.tween(dg, { jaw: 0.2, dy: 6 }, 60, 'io'); yield 80;
    yield* say(S, brakk, '先吃饭。再去问霍利斯。然后再来问我。', { shot: false, cps: 12 });
    brakk.face = -1; S.go(brakk, 20, 0.35, 'walk'); yield 50; S.shot(brakk, 2.1, 20, 6);
    yield* say(S, brakk, '然后我会说不。', { shot: false, cps: 10, push: 0 });
    yield 40; hk.stop = 0; S.music('lore');
    // that night, by the stool: two errands
    yield* S.close(16); brakk.hidden = true; S.remove(taro); kael.x = 318; kael.face = 1; S.pose(kael, 'sit'); S.fade(0, 20); S.tint('#04081a', 0.3, 2);
    S.frame([kael, hollis], { frames: 0, zmax: 2.6 }); yield 20;
    yield* say(S, kael, '那你呢？帮不帮我？', { shot: false });
    S.shot(hollis, 'close', 20, -6);
    yield* say(S, hollis, '爬上我这座山的人，都想要点什么。明天往东，进荧野，带回一样不会要你命的东西。再往南，去被掩埋的子午线，带回一样不是沙子的东西。', { shot: false });
    S.frame([kael, hollis], { frames: 16, zmax: 2.6 });
    yield* say(S, kael, '这是跑腿。', { shot: false });
    yield* say(S, hollis, '这是账。我收这个。', { shot: 'close', dx: -6 });
    yield* S.close(22);
  });

  // ================================================================== 9. before dawn: Ivo on the steps, Oda and the bell
  scene('e4_i_dawn', function* (S) {
    S.open(clans(), { fade: 24 }); S.music('calm'); const g = S.set.ground;
    const vg = village(S, { dim: 0.62, dimCol: '#060a1e', stars: 1, lights: 0 }); const bl = bellTop(S, { sw: 0, ring: 0, held: 1 }); S.tint('#04081a', 0.22, 1);
    S.props([['lantern', 420, { h: 30, col: 'red', z: -1 }], ['rock', 460, { w: 22, h: 10, z: 1 }]]);
    const oda = S.add('oda', { x: 350, y: g, flat: true, face: -1 }); bl.holder = oda;
    const kael = S.add('kael', { x: 206, y: g, flat: true, face: -1 }), ivo = S.add('ivo', { x: 60, y: stairY(S, 60), flat: true, face: 1 });
    S.addDraw((c, cx, cy, t) => { if (ivo.hidden) return; for (let i = 0; i < 3; i++) { const k = ((t + i * 20) % 60) / 60; c.globalAlpha = 0.5 * (1 - k); disc(c, '#ffe8b0', Math.round(ivo.x - 4 + i * 4 - cx), Math.round(ivo.y - 30 - k * 14 - cy), 1 + Math.round(k * 2)); } c.globalAlpha = 1; }, 0.6);
    S.fork(function* () { for (; ;) { ivo.y = stairY(S, ivo.x); yield 1; } });
    S.camSet(140, g - 30, 1.6); S.place('隐村 · 钟台', '天亮之前', 160);
    // up, down, up: two at a time, steam rising off his shoulders
    yield* S.walk(ivo, 170, 2.2, 'run'); yield 6; S.go(ivo, 50, 2.4, 'run'); S.frame([kael, P(120, g)], { frames: 40, zmax: 2.3 }); yield 30;
    yield* say(S, kael, '你在练什么？', { shot: false, to: ivo });
    yield* arrive(ivo); S.go(ivo, 160, 2.2, 'run');
    yield* say(S, ivo, '黎明。', { shot: false, cps: 9, push: 0 });
    yield* say(S, kael, '黎明自己会来。', { shot: false, push: 0 });
    yield* S.walk(ivo, 236, 2.2, 'run'); ivo.face = -1; S.pose(ivo, 'idle'); S.frame([kael, ivo], { frames: 20, zmax: 2.5 });
    yield* say(S, ivo, '不会来找我。是我去找它。……伊沃。你就是输给太郎的那个。', { shot: false });
    S.shot(ivo, 'close', 20, -4);
    yield* say(S, ivo, '我十四岁上山求霍利斯教我。他叫我等日出。我在台阶顶上等了一年。', { shot: false });
    yield* say(S, kael, '一年？我可没有一年。', { shot: 'close', dx: 4 });
    S.shot(ivo, 'mid', 14, -4);
    yield* say(S, ivo, '我也没有。', { shot: false, cps: 11 });
    // a whirling kick, round twice, so fast the air cracks
    for (let k = 0; k < 4; k++) { ivo.face = k % 2 ? 1 : -1; S.pose(ivo, k % 2 ? 'sweep' : 'a3', 1); S.sfx('swing'); fx.slash(ivo.x, g - 22, ivo.face, 3, GOLD, 30); yield 6; } ivo.face = -1; S.pose(ivo, 'idle'); S.sfx('perfect'); fx.ring(ivo.x, g - 22, GOLD, 4, 30, 14);
    yield* say(S, ivo, '可我还是等了。', { shot: false });
    // under the bell: a monk so old his face has gone past wrinkles, like a stone in a river
    S.go(kael, 296, 0.8, 'walk'); S.go(ivo, 262, 0.7, 'walk'); S.camTo(320, g - 50, 2.0, 100, 'io'); yield* arrive(kael); kael.face = 1; yield* arrive(ivo); ivo.face = 1;
    S.frame([kael, oda], { frames: 20, zmax: 2.4 });
    yield* say(S, kael, '早。我是凯尔。吵的那个。', { shot: false });
    S.shot(oda, 'close', 16, -4); nameCard(S, '奥达', '守钟人 · 不说话', '#ffd98a', 150); S.pose(oda, 'bow'); yield 16; S.pose(oda, 'idle'); yield 30;
    S.frame([ivo, kael], { frames: 20, zmax: 2.6 });
    yield* say(S, ivo, '他不说话。', { shot: false });
    yield* say(S, kael, '不会说？', { shot: false });
    yield* say(S, ivo, '会说。不说。奥达，守钟的。', { shot: false });
    S.pose(kael, 'lookup'); S.shot(P(BX, g - 60), 2.6, 30, 0); yield 40; S.frame([kael, oda], { frames: 30, zmax: 2.4 }); yield 10;
    yield* say(S, kael, '就是这口钟。三层之约的钟。签约那会儿，你在吗？', { shot: false, pose: 'lookup', keep: true });
    S.pose(kael, 'idle');
    // he lets go of the rope with one hand and holds it out flat: the height of a small boy
    bl.held = 0; oda.face = -1; S.pose(oda, 'offer'); const hand = { a: 0 }; S.addDraw((c, cx, cy) => { if (hand.a <= 0) return; c.globalAlpha = hand.a; R(c, '#141014', Math.round(oda.x - 18 - cx), Math.round(g - 19 - cy), 9, 3); R(c, '#c8946a', Math.round(oda.x - 17 - cx), Math.round(g - 18 - cy), 7, 1); c.globalAlpha = 1; }, 0.7);
    S.tween(hand, { a: 1 }, 10, 'lin'); S.cut([kael, oda], { zmax: 2.8 }); S.camTo(S.cam.x, S.cam.y + 6, 3.0, 110, 'io'); yield 120; S.tween(hand, { a: 0 }, 10, 'lin');
    // he takes the rope again, looks out where the edge of the world goes grey, then gold; and pulls
    S.pose(oda, 'idle'); oda.face = -1; bl.held = 1; S.camTo(300, g - 70, 1.5, 100, 'io'); S.tween(vg, { dim: 0.1, stars: 0 }, 160, 'lin'); S.tint('#ffb070', 0.08, 160); yield 90;
    S.music('silence'); S.pose(oda, 'reach'); yield 16; S.tween(bl, { sw: 0.22 }, 30, 'io'); yield 30; S.sfx('gate'); S.sfx('perfect'); bl.ring = 1; toll(S, bl, 4); S.shake(2, 30); S.tween(bl, { sw: -0.16 }, 40, 'io'); yield 40; S.tween(bl, { sw: 0 }, 60, 'io'); S.tween(bl, { ring: 0 }, 160, 'lin');
    S.music('sky'); S.camTo(220, 120, 1.0, 140, 'io'); S.tween(vg, { lights: 1 }, 130, 'lin'); yield 140; S.pose(oda, 'idle');
    S.frame([kael, ivo], { frames: 30, zmax: 2.4 });
    yield* say(S, kael, '下面听得见吗？深线？', { shot: false });
    S.shot(ivo, 'close', 20, 4);
    yield* say(S, ivo, '霍利斯说，以前听得见。', { shot: false });
    yield* S.close(24);
  });

  // ================================================================== 10. the Glowwild: Ume, Kova, the Sky's barrels
  scene('e4_j1_glow', function* (S) {
    S.open(blank('e4_glow'), { fade: 24 }); S.music('lore'); const g = S.set.ground, F = { y: g, flat: true };
    glowwild(S, {});
    const ume = S.add('ume', { x: 262, y: g - 56, flat: true, face: -1, pose: 'sit', z: 0.1 });
    const kael = S.add('kael', Object.assign({ x: 40, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 10, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: -16, face: 1 }, F));
    const kova = S.add('kova', Object.assign({ x: 70, face: 1, hidden: true }, F));
    S.camSet(160, g - 60, 1.4); S.place('荧野', '雪线以下，山的东面', 160);
    S.go(kael, 208, 0.8, 'walk'); S.go(rook, 178, 0.8, 'walk'); S.go(fenn, 150, 0.8, 'walk'); S.camTo(200, g - 44, 1.8, 220, 'io'); yield 150;
    S.frame([kael, ume], { frames: 30, zmax: 1.9 }); yield 10;
    yield* say(S, ume, '什么都别碰。蓝的让你瞎，白的让你一睡不醒。', { shot: false, push: 0 });
    yield* arrive(kael); S.pose(kael, 'lookup'); S.shot(ume, 'close', 24, -6); yield 20;
    S.jumpTo(ume, 240, g, 20, 26); yield 30; ume.z = 0; S.pose(kael, 'idle'); S.frame([kael, ume], { frames: 16, zmax: 2.5 });
    yield* say(S, ume, '我是梅。你是那个风暴小子。霍利斯派你来的吧。', { shot: false });
    // something is walking with them
    S.frame([fenn, rook], { frames: 20, zmax: 2.4 }); S.pose(fenn, 'guard'); fenn.face = -1;
    yield* say(S, fenn, '有东西跟着我们。', { shot: false, cps: 11 });
    const tg = { on: 1, x: 66, run: 0, sit: 0, a: 1 }; S.addDraw((c, cx, cy, t) => { if (!tg.on) return; c.globalAlpha = tg.a; tigerAt(c, Math.round(tg.x - cx), Math.round(g - cy), 1, t, { run: tg.run, sit: tg.sit }); c.globalAlpha = 1; glow(c, Math.round(tg.x + 18 - cx), Math.round(g - 18 - cy), 6, '#ffe040', 0.5); }, 0.2);
    const wf = { on: 0 }; S.addDraw((c, cx, cy, t) => { if (!wf.on) return; wolfDraw(c, Math.round(fenn.x - 22 - cx), Math.round(g - cy), 16, -1, { t }); }, 0.3);
    S.shot(P(tg.x, g), 2.6, 0, 0); S.sfx('roar'); yield 50; S.frame([fenn, P(tg.x, g)], { frames: 20, zmax: 2.5 }); S.pose(fenn, 'cast'); wf.on = 1; S.sfx('zap'); fx.ring(fenn.x - 22, g - 10, VIO, 3, 22, 14); yield 40;
    tg.sit = 1; yield 30; fx.spark(tg.x, g - 14, '#ff8a3a', 14, 2); fx.dust(tg.x, g, 4, 1); S.sfx('tele'); tg.on = 0; kova.hidden = false; S.pose(kova, 'idle'); S.pose(fenn, 'idle'); yield 20;
    yield* say(S, kova, '狼。又是狼。每次都这一招。', { shot: 'mid', dx: 6 });
    yield* say(S, fenn, '显摆。', { shot: false, cps: 9, to: kova });
    // he becomes an eagle so suddenly that Rook makes three of himself out of pure surprise
    const eg = { on: 0, x: 70, y: g - 20, perch: 0 }; S.addDraw((c, cx, cy, t) => { if (!eg.on) return; eagleAt(c, Math.round(eg.x - cx), Math.round(eg.y - cy), eg.d || 1, t, { perch: eg.perch }); }, 1.4);
    S.frame([kova, rook], { frames: 16, zmax: 2.4 }); yield 16; kova.hidden = true; wf.on = 0; eg.on = 1; S.sfx('dash'); fx.spark(70, g - 20, '#ffd27a', 10, 2);
    S.tween(eg, { x: 250, y: g - 70 }, 50, 'out'); const cl = [clone(S, rook.x - 18), clone(S, rook.x + 18, { face: -1 }), clone(S, rook.x - 34)]; S.emote(rook, '!', 50); S.sfx('tele'); yield 30;
    S.frame([cl[0], rook, cl[1]], { frames: 10, zmax: 3 }); cl[0].face = 1; cl[1].face = -1; yield 26; cl[2].face = 1; yield 16; cl.forEach(a => { fx.spark(a.x, g - 16, VIO, 4, 1); a.hidden = true; }); S.sfx('blip', 500); S.emote(rook, 'sweat', 40); yield 24;
    yield* S.close(12);
  });
  // (played: after Ume, and touching nothing, js/story/ch04-stage.js)
  scene('e4_j2_bank', function* (S) {
    S.open(blank('e4_glow'), { fade: 8 }); S.music('lore'); const g = S.set.ground, F = { y: g, flat: true };
    glowwild(S, {});
    const ume = S.add('ume', { x: 262, y: g, flat: true, face: 1 });
    const kael = S.add('kael', Object.assign({ x: 214, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 184, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 156, face: 1 }, F));
    const kova = S.add('kova', Object.assign({ x: 70, face: 1, hidden: true }, F));
    const eg = { on: 1, x: 296, y: g - 51, perch: 1 }; S.addDraw((c, cx, cy, t) => { if (!eg.on) return; eagleAt(c, Math.round(eg.x - cx), Math.round(eg.y - cy), eg.d || 1, t, { perch: eg.perch }); }, 1.4);
    S.camSet(280, g - 50, 1.7);
    // down to the bank: the gully full of barrels
    S.go(ume, 296, 0.9, 'walk'); S.go(kael, 262, 0.9, 'walk'); S.go(rook, 226, 0.9, 'walk'); S.go(fenn, 196, 0.9, 'walk'); S.camTo(370, g - 50, 1.5, 160, 'io'); yield* arrive(kael); kael.face = 1; yield* arrive(ume); ume.face = -1; yield 20;
    S.shot(P(400, g - 20), 2.2, 40, 0); yield 60; S.frame([kael, ume], { frames: 30, zmax: 2.5 });
    yield* say(S, kael, '这是什么？', { shot: false });
    yield* say(S, ume, '哈尔西恩不要的东西，都从那根槽子倒下来。每个月都倒，我出生前就这样。', { shot: false, pose: 'point' });
    face(S, kael, 4, 4.2); S.pose(kael, 'lookup'); yield 30; face(S, ume, -4, 4.2);
    yield* say(S, ume, '林子喝了它。所以它发光。所以它咬人。', { shot: false, pose: 'cross' });
    S.shot(P(eg.x, eg.y + 10), 2.8, 20, 0); yield 16;
    yield* say(S, kova, '我们以前把桶扔回去。', { shot: false, push: 0 });
    face(S, ume, -4, 4.2); S.pose(ume, 'headdown');
    yield* say(S, ume, '他们扔得更多。', { shot: false, pose: 'headdown' });
    face(S, kael, 4, 4.2);
    yield* say(S, kael, '那你们为什么还留着？', { shot: false, pose: 'talk2' });
    face(S, ume, -2, 5); S.pose(ume, 'lookup'); yield 30;
    yield* say(S, ume, '总得有人让它变美。', { shot: false, cps: 10, hold: 20 });
    // honey from the black bees that will not eat the bright flowers
    const hu = { on: 1, dx: 8, dy: 14 }, hk2 = { on: 0, dx: 8, dy: 14 }; hold(S, ume, hu, 'honey'); hold(S, kael, hk2, 'honey');
    S.frame([kael, ume], { frames: 20, zmax: 2.6 }); S.pose(ume, 'offer'); yield 20; hu.on = 0; hk2.on = 1; S.pose(ume, 'idle');
    yield* say(S, ume, '荧野里唯一不咬人的甜东西。告诉霍利斯，上回那块他还欠着我。', { shot: false });
    S.emote(kael, 'spark', 40); yield 30;
    yield* S.close(22);
  });

  // ================================================================== 11. the Buried Meridian: Dune
  scene('e4_k_dune', function* (S) {
    S.open(blank('e4_meridian'), { fade: 24, col: '#fff4d8' }); S.music('dread'); const g = S.set.ground, F = { y: g, flat: true };
    const md = meridian(S, { wind: 1 });
    const kael = S.add('kael', Object.assign({ x: 120, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 92, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: 64, face: 1 }, F));
    const dune = S.add('dune', { x: 300, y: g + 46, flat: true, face: -1, name: '沙中人' }); const eyes = { a: 0 };
    S.addDraw((c, cx, cy, t) => { if (eyes.a <= 0) return; const x = Math.round(dune.x - 3 - cx), y = Math.round(dune.y - 30 - cy); glow(c, x + 2, y, 8, '#ffe8a0', 0.6 * eyes.a); R(c, '#fff0b0', x, y, 1, 1); R(c, '#fff0b0', x + 3, y, 1, 1); }, 0.5);
    // a body made of heat: sand circling him, and a haze of grains drifting across the whole frame
    S.addDraw((c, cx, cy, t) => { if (eyes.a <= 0) return; glow(c, Math.round(dune.x - cx), Math.round(dune.y - 22 - cy), 30, '#ffb060', 0.28 * eyes.a);
      for (let i = 0; i < 18; i++) { const an = t * (0.03 + (i % 3) * 0.01) + i * 0.7, r = 9 + ((i * 7) % 10); c.globalAlpha = 0.75 * eyes.a; R(c, i % 3 ? '#e4b470' : '#fff0c0', Math.round(dune.x + Math.cos(an) * r - cx), Math.round(dune.y - 20 + Math.sin(an * 1.3) * 17 - cy), 1 + (i % 2), 1); } c.globalAlpha = 1; }, 0.52);
    S.addDraw((c, cx, cy, t) => { for (let i = 0; i < 40; i++) { const x = ((i * 53 + t * (0.6 + (i % 4) * 0.25)) % 520) - 20, y = (S.set.ground - 8 - ((i * 37) % 110)) + Math.sin(t * 0.05 + i) * 3; c.globalAlpha = 0.5; R(c, i % 2 ? '#e8c088' : '#c8904e', Math.round(x - cx * 0.2), Math.round(y - cy), 2, 1); } c.globalAlpha = 1; }, 2);
    S.camSet(240, 135, 1); S.place('被掩埋的子午线', '灰烬沙丘的边上', 160); S.camTo(170, g - 50, 1.6, 200, 'io'); yield 90;
    S.frame([kael, rook], { frames: 30, zmax: 2.3 });
    yield* say(S, rook, '一座城。下面有一整座城。', { shot: false });
    yield* say(S, fenn, '以前有。', { shot: 'mid', cps: 11 });
    // he walks out between the chimneys; the wind drops all at once
    S.go(kael, 244, 0.7, 'walk'); S.frame([kael, P(300, g)], { frames: 100, zmax: 2.2 }); yield* arrive(kael); S.tween(md, { wind: 0 }, 30, 'lin'); S.music('silence'); yield 50;
    // the sand in front of him stands up
    const mound = { h: 0, w: 22 }; S.addDraw((c, cx, cy) => { if (mound.h <= 0) return; for (let i = -mound.w; i <= mound.w; i++) { const hh = Math.round(mound.h * (1 - (i * i) / (mound.w * mound.w))); R(c, '#d49c58', Math.round(300 + i - cx), Math.round(g - hh - cy), 1, hh + 1); R(c, '#e4b470', Math.round(300 + i - cx), Math.round(g - hh - cy), 1, 1); } }, 0.48);
    S.music('void'); S.sfx('tele'); S.shake(3, 80); S.tween(mound, { h: 18 }, 30, 'out'); S.fork(function* () { for (let i = 0; i < 80; i++) { if (i % 3 === 0) fx.dust(300 + (i % 20) - 10, g, 2, i % 2 ? 1 : -1); yield 1; } });
    S.tween(dune, { y: g }, 90, 'out'); S.tween(eyes, { a: 1 }, 90, 'lin'); yield 50; S.tween(mound, { h: 0 }, 50, 'in'); yield 50;
    // a hand of sand round his ankles, his knees, his chest
    const grip = { h: 0 }; S.addDraw((c, cx, cy, t) => { if (grip.h <= 0) return; const x = Math.round(kael.x - cx), y = Math.round(g - cy); for (let k = 0; k < grip.h; k++) { const w = 6 + Math.round(Math.sin(k * 0.5 + t * 0.1) * 1.5); R(c, k % 4 ? '#c8904e' : '#e4b470', x - w, y - k, w * 2, 1); } for (let i = 0; i < 3; i++) R(c, '#e8c088', x - 6 + i * 5, Math.round(y - grip.h - 2 - ((t + i * 7) % 10)), 1, 2); }, 0.5);
    S.pose(kael, 'stagger'); S.tween(grip, { h: 12 }, 90, 'lin'); S.cut([kael, dune], { zmax: 2.6 }); yield 90; S.pose(kael, 'idle');
    yield* say(S, kael, '我不是来挖东西的。', { shot: false });
    yield* say(S, dune, '他们都这么说。然后就挖。', { shot: 'close', dx: -4, cps: 11, pose: 'cross' });
    yield* say(S, kael, '我来找一样不是沙子的东西。', { shot: 'close', dx: 4 });
    yield* say(S, dune, '这里全是沙子。给它点时间。', { shot: 'close', dx: -4, cps: 11, pose: 'offer' });
    S.frame([kael, dune], { frames: 16, zmax: 2.4 }); yield* MV.ep4.sink(S, kael, dune, grip);   // (played: he does not reach for the lightning)
    S.shot(kael, 'close', 16, 4);
    yield* say(S, kael, '霍利斯派我来的。', { shot: false });
    // the sand round his chest stops rising, and falls away; a last small fist of sand leaves a coin in his palm
    S.tween(grip, { h: 0 }, 80, 'in'); yield 70; const cn = { on: 0, dx: 7, dy: 15 }; hold(S, kael, cn, 'coin'); S.pose(kael, 'offer'); cn.on = 1; S.sfx('coin'); S.shot(P(kael.x + 8, g - 14), 3.4, 20, 0); yield 70;
    S.frame([kael, dune], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '这是什么？', { shot: false, pose: 'offer', keep: true });
    yield* say(S, dune, '以前。那时你们还是一个。', { shot: false, cps: 11, pose: 'think' });
    S.tween(dune, { y: g + 46 }, 260, 'in'); S.tween(mound, { h: 12 }, 60, 'out'); S.pose(kael, 'idle');
    yield* say(S, dune, '拿给他。他知道它买过什么。', { shot: false, cps: 11, pose: 'point' });
    S.go(kael, 262, 0.8, 'walk', 'reach');
    yield* say(S, kael, '等等！你是谁？你……是人吗？', { shot: false, pose: 'reach', cps: 15 });
    S.shot(P(dune.x, g - 6), 3.0, 30, 0); yield 20;
    yield* say(S, dune, '有时候是。', { shot: false, cps: 8, hold: 10 });
    S.tween(eyes, { a: 0 }, 40, 'lin'); S.tween(mound, { h: 0 }, 60, 'in'); S.tween(md, { wind: 1 }, 60, 'lin'); S.music('calm'); S.camTo(240, g - 60, 1.3, 100, 'io'); yield 80;
    yield* S.close(22);
  });

  // ================================================================== 12. Brakk's warm cat
  scene('e4_l_pyra', function* (S) {
    S.open(clans(), { fade: 22 }); S.music('tension'); const g = S.set.ground, F = { y: g, flat: true };
    village(S, { dim: 0.42, dimCol: '#050a1c', stars: 1, lights: 1 }); S.tint('#04081a', 0.1, 1);
    const hs = { fire: 1, roar: 0 }, DX = 326;
    // the house: stone and turf, the door open a hand's width... wider when she is gone
    S.addDraw((c, cx, cy, t) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      R(c, '#1a1008', X(DX - 22), Y(g - 46), 44, 46); const f = hs.fire * (1 + hs.roar); glow(c, X(DX + 4), Y(g - 12), 46 * f, '#ff8a3a', 0.6 * Math.min(1.2, f)); R(c, '#2a1206', X(DX - 22), Y(g - 6), 44, 6);
      for (let i = 0; i < 10; i++) { const hot = Math.sin(t * 0.2 + i) > -0.2; R(c, hot ? '#fff6c8' : '#ffb040', X(DX + 4 + (i * 3) % 14), Y(g - 6 + (i % 2)), 2, 2); }
      if (hs.roar > 0.05) for (let i = 0; i < 8; i++) R(c, i % 2 ? '#ffc23a' : '#ff7a1a', X(DX + 4 + (i * 2)), Y(g - 8 - ((t * 3 + i * 7) % Math.round(40 * hs.roar))), 2, 3);
    }, -1.2);
    S.addDraw((c, cx, cy) => { const X = x => Math.round(x - cx), Y = y => Math.round(y - cy);
      for (const [a, b] of [[DX - 90, DX - 14], [DX + 14, DX + 90]]) { R(c, '#0a0c10', X(a), Y(g - 64), b - a, 64); for (let y = g - 62; y < g; y += 8) for (let x = a + ((y >> 3) % 2) * 9; x < b - 2; x += 18) { R(c, '#3a3e48', X(x), Y(y), 16, 7); R(c, '#4e525e', X(x), Y(y), 16, 1); } }
      R(c, '#0a0c10', X(DX - 14), Y(g - 64), 28, 18); R(c, '#2a2018', X(DX - 16), Y(g - 48), 4, 48); R(c, '#2a2018', X(DX + 12), Y(g - 48), 4, 48); R(c, '#3a2c20', X(DX - 16), Y(g - 50), 32, 3);
      for (let x = DX - 96; x < DX + 96; x++) { const h = 6 + Math.round(2 * Math.sin(x * 0.3)); R(c, '#1e2a16', X(x), Y(g - 64 - h), 1, h); R(c, '#3a4a26', X(x), Y(g - 64 - h), 1, 1); }
    }, -0.6);
    S.props([['lantern', DX - 40, { h: 34, col: 'gold', z: -0.7 }], ['lantern', 190, { h: 30, col: 'red', z: -1 }]]);
    S.addDraw((c, cx, cy, t) => glow(c, Math.round(DX - 40 - cx), Math.round(g - 40 - cy), 90, '#ffb060', 0.28 + 0.03 * Math.sin(t * 0.2)), -0.65);
    const pyra = S.add('pyra', Object.assign({ x: DX - 2, face: 1, pose: 'idle', z: -0.5 }, F));
    S.addDraw((c, cx, cy, t) => { if (pyra.hidden) return; glow(c, Math.round(pyra.x - cx), Math.round(pyra.y - 24 - cy), 30, '#ffb060', 0.4 + 0.05 * Math.sin(t * 0.3)); }, -0.45);
    const arms = S.addDraw((c, cx, cy, t) => { if (pyra.hidden) return; glow(c, Math.round(pyra.x + pyra.face * 8 - cx), Math.round(pyra.y - 18 - cy), 10, '#ffb040', 0.7 + 0.2 * Math.sin(t * 0.3)); }, -0.85);
    const kael = S.add('kael', Object.assign({ x: 150, face: 1 }, F)), brakk = S.add('brakk', Object.assign({ x: DX + 2, face: -1, scale: 1.12, hidden: true, z: -0.5 }, F)); const dg = { on: 0, s: 16, jaw: 0.1 }; dragon(S, brakk, dg);
    S.camSet(200, g - 50, 1.5); S.place('隐村', '夜里，回来的路上', 160);
    S.go(kael, 268, 0.8, 'walk'); S.camTo(290, g - 40, 2.0, 160, 'io'); yield 120; S.kill(S.go(kael, kael.x, 1)); yield* arrive(kael); S.pose(kael, 'idle');
    S.shot(pyra, 'close', 20, 0); yield 70; pyra.face = -1; S.pose(pyra, 'idle'); S.shot(kael, 'close', 10, 0); kael.face = 1; S.emote(kael, '!', 40); yield 30; S.shot(pyra, 'xclose', 0, 0); yield 50;
    // one heartbeat, and she is gone into the back; the fire leaps up the chimney and shrinks down small
    S.go(pyra, DX + 40, 2.2, 'run'); S.sfx('dash'); S.tween(hs, { roar: 1 }, 10, 'out'); S.sfx('burst'); S.shot(P(DX, g - 20), 2.0, 20, 0); yield 30; pyra.hidden = true; S.tween(hs, { roar: 0, fire: 0.35 }, 30, 'io'); yield 40;
    // the doorway fills up: the whole of him, sill to lintel
    brakk.hidden = false; dg.on = 1; S.frame([kael, brakk], { frames: 30, zmax: 2.3 }); yield 20; S.go(brakk, DX - 14, 0.5, 'walk', 'idle'); brakk.z = 0;
    yield* say(S, brakk, '我家小。', { shot: false, cps: 10, pose: 'cross', keep: true });
    yield* say(S, kael, '那是谁？', { shot: false, pose: 'point', after: 'idle' });
    S.shot(brakk, 'close', 14, -4);
    yield* say(S, brakk, '没人。', { shot: false, cps: 10, pose: 'headdown', after: 'idle' });
    S.shot(kael, 'close', 14, 4); yield* say(S, kael, '有个女孩。身上带着火。', { shot: false, pose: 'point', after: 'idle' });
    S.shot(brakk, 'close', 20, -4); S.pose(brakk, 'think'); yield 60; S.pose(brakk, 'idle');
    yield* say(S, brakk, '那是我的猫。', { shot: false, cps: 11 });
    yield* say(S, kael, '你的猫着火了。', { shot: 'close', dx: 4 });
    S.frame([kael, brakk], { frames: 20, zmax: 2.2 });
    yield* say(S, brakk, '对。她是只暖和的猫。', { shot: false, cps: 11, pose: 'offer' });
    // the notice on Jax's wall, the yellow arrow, how far a girl would run to warm her hands on a mountain no map shows
    S.shot(kael, 'xclose', 30, 0); S.music('calm'); S.camTo(S.cam.x, S.cam.y - 2, S.cam.z * 1.08, 150, 'lin'); yield 70;
    yield* say(S, kael, '……好猫。', { shot: false, cps: 8, hold: 10 });
    // he looks back into the house once, then steps out to Kael and points him up the village
    S.shot(brakk, 'close', 30, -4); brakk.face = 1; yield 30; brakk.face = -1; S.go(brakk, brakk.x - 16, 0.6, 'walk', 'idle'); S.frame([kael, brakk], { frames: 30, zmax: 2.3 }); yield* arrive(brakk); S.pose(brakk, 'point');
    yield* say(S, brakk, '对。现在去找霍利斯。', { shot: false, cps: 11, pose: 'point', keep: true });
    yield* S.close(22);
  });

  // ================================================================== 13. Hollis's ledger: one coin, one country; the Pact; the first lines; No
  scene('e4_m_ledger', function* (S) {
    S.open(blank('e4_room'), { fade: 22 }); S.music('lore'); const g = S.set.ground, F = { y: g, flat: true };
    const rm = room(S, { table: 252, honey: 0, coin: 0, book: 0, smudge: 0 }); S.fire(72, 22, -0.5);
    const hollis = S.add('hollis', { x: 272, y: g - 4, flat: true, face: -1, pose: 'sit' }), ivo = S.add('ivo', Object.assign({ x: 124, face: -1, pose: 'kneel' }, F));
    const brakk = S.add('brakk', Object.assign({ x: 346, face: -1, pose: 'sit', scale: 1.12 }, F)), kael = S.add('kael', Object.assign({ x: 200, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: 160, face: 1, z: -0.3 }, F));
    const dg = { on: 1, s: 15, jaw: 0.05, dy: 16 }; dragon(S, brakk, dg);
    // the lamp lights Hollis's face, the hearth lights Kael's
    S.addDraw((c, cx, cy, t) => { const fl = 0.04 * Math.sin(t * 0.2); glow(c, Math.round(hollis.x - hollis.face * 2 - cx), Math.round(hollis.y - 30 - cy), 24, '#ffcf6a', (S.cam.z > 3 ? 0.16 : 0.34) + fl); glow(c, Math.round(kael.x - cx), Math.round(kael.y - 30 - cy), 20, '#ff9a4a', 0.18 + fl); }, 0.62);
    const pg = page(S, { a: 0, lines: [] });
    const hc = { on: 0, dx: 9, dy: 12, z: 0.65 }; hold(S, hollis, hc, 'coin'); const rb = { on: 0, dx: 7, dy: 22 }; hold(S, rook, rb, 'band'); const vb = { on: 0, dx: 7, dy: 18, z: 0.7 }; hold(S, hollis, vb, 'book');
    const typeIn = function* (lines, hold0) { pg.lines = lines; S.tween(pg, { a: 1 }, 16, 'lin'); for (const l of lines) { const n = MV.tr(l[0]).length; for (let k = 0; k <= n; k++) { l[2] = k; yield 1; } yield 12; } yield hold0 || 90; S.tween(pg, { a: 0 }, 16, 'lin'); yield 16; };
    S.camSet(240, g - 60, 1.3); S.camTo(236, g - 40, 2.0, 140, 'io'); yield 40;
    S.pose(kael, 'reach'); yield 14; rm.honey = 1; S.sfx('pickup'); S.pose(kael, 'idle'); S.frame([kael, hollis], { frames: 20, zmax: 2.6 });
    yield* say(S, kael, '荧野来的。梅说你上回那块还欠着她。', { shot: false });
    yield* say(S, hollis, '上回那块，我永远欠着她。……还有呢？', { shot: false });
    S.pose(kael, 'reach'); yield 14; rm.coin = 1; S.sfx('coin'); S.pose(kael, 'idle'); S.shot(P(244, g - 18), 3.4, 20, 0); yield 50;
    // he turns it over with one thick old finger; his face does something: it gets younger
    rm.coin = 0; hc.on = 1; S.pose(hollis, 'offer'); face(S, hollis, -2, 5, 30); S.music('calm'); yield 80;
    yield* say(S, hollis, '杜恩给你的。', { shot: false, cps: 11 });
    face(S, kael, 0, 4.2, 14); yield* say(S, kael, '她是人吗？', { shot: false });
    yield* say(S, hollis, '有时候是。……一个铜轮子。我们以前这么叫它。', { shot: 'close', dx: -6 });
    // one coin: the baker's in the Meridian, the hill where the rich lived, the trains that are your tunnels now
    S.fork(function* () { yield* S.plate('world', 470, { z0: 2.95, z1: 3.15, py: 0.02, py1: 0.98, fin: 40, fout: 40 }); }); yield 20;
    yield* say(S, hollis, '那时候拿它，在子午线、在山上、在火车上，都能买同一个面包。一个国家，底下一台引擎。', { shot: false, push: 0 });
    yield* say(S, hollis, '后来国王们想把引擎喝干，天就裂了。', { shot: false, push: 0 });
    face(S, hollis, -20, 4.2, 0); hc.on = 0; rm.coin = 1; rm.coinUp = 1; rm.coinX = 262; S.pose(hollis, 'sit');
    yield* say(S, hollis, '富人上了天，把梯子收走。穷人下了地，把舱门关上。剩下的人站在灰里。', { shot: false });
    S.pose(hollis, 'reach'); S.sfx('blip', 300); rm.coinUp = 0; yield 16; S.pose(hollis, 'sit');
    yield* say(S, hollis, '八年后，在奥达的钟底下，签了约。我十五岁，字写得最好，是我写的。从那以后，这本账一直是我记。', { shot: 'close', dx: -6 });
    rm.book = 1; S.sfx('pickup');
    // the first pages: the Sky... and then the line he turns round to face him
    S.frame([kael, hollis], { frames: 20, zmax: 2.6 }); yield 20;
    yield* typeIn([['天空。约定第一年，头一个冬天。', '#3a2414', 0], ['尖塔的门对地表商人关了。说是因为冷。', '#3a2414', 0]], 120);
    face(S, kael, 4, 4.2, 10);
    yield* say(S, kael, '看吧！天空！头一个破约的就是他们！', { shot: false, pose: 'point', after: 'idle', cps: 16 });
    face(S, hollis, -6, 4.2, 16); S.sfx('blip', 250); yield 30; S.pose(hollis, 'reach'); yield 24; S.pose(hollis, 'sit'); S.music('silence');
    yield* typeIn([['深线。第十一年。', '#3a2414', 0], ['泵站的人在引擎下面截断了地表的水管，', '#3a2414', 0], ['把水一杯一杯卖回地表。', '#3a2414', 0], ['那年夏天，零英里死了四十个人。', '#3a2414', 0]], 200);
    face(S, kael, 0, 5, 0); yield 30;
    yield* say(S, kael, '这不……这不是……谁干的？', { shot: false, cps: 10 });
    // he gets up for the first time, goes to the stack behind him and pulls out one volume of ninety-six
    S.music('lore'); S.frame([kael, hollis], { frames: 20, zmax: 2.6 }); S.pose(hollis, 'idle'); hollis.y = g; S.sfx('land'); yield 10;
    S.go(hollis, 310, 0.6, 'walk'); S.fork(function* () { yield* say(S, hollis, '八十五年前的事了。截管子的，渴死的，都死了。账上有。', { shot: false }); }); yield* arrive(hollis);
    hollis.face = 1; S.pose(hollis, 'reach'); face(S, hollis, 0, 3.6, 20); yield 30; vb.on = 1; S.sfx('pickup'); yield 16; S.pose(hollis, 'idle'); hollis.face = -1; while (S.sub) yield 1;
    face(S, hollis, -4, 4.4); S.pose(hollis, 'offer');
    yield* say(S, hollis, '每一页上都有三个名字。这本书里，只有这一件事是公平的。', { shot: false, pose: 'offer', keep: true });
    // Rook, by the door, very quiet, turning his headband round and round
    rb.on = 1; S.pose(rook, 'headdown'); face(S, rook, 0, 4.2, 20); yield 60; rb.on = 0; S.pose(rook, 'idle');
    face(S, kael, 4, 4.2, 16);
    yield* say(S, kael, '那这本账有什么用？九十六年，人人都错，你就……写。', { shot: false, pose: 'talk' });
    // close on him in the lamp light, the volume held up
    face(S, hollis, -2, 4.8); S.pose(hollis, 'offer'); S.camTo(S.cam.x, S.cam.y, 5.1, 200, 'lin'); yield 10;
    yield* say(S, hollis, '你在求人帮忙。那是另一页。', { shot: false, pose: 'offer', keep: true, push: 0 });
    // the argument, wide: the whole room
    S.music('tension'); S.pose(hollis, 'idle'); S.go(kael, 212, 1.0, 'walk', 'idle'); S.frame([rook, kael, hollis, brakk], { frames: 30, zmax: 1.9 }); yield* arrive(kael); kael.face = 1;
    yield* say(S, kael, '那就帮我！水往上走，毒往下来，深线年年输，你们只会记下来！地表和深线一起，赢天空一次——', { shot: false, pose: 'shout', cps: 17 });
    // from the floor, without moving
    S.music('silence'); face(S, brakk, -4, 4.2, 10);
    yield* say(S, brakk, '不。', { shot: false, cps: 6, hold: 20 });
    // he stands up, the dragon rising with him
    S.music('lore'); S.frame([kael, brakk], { frames: 30, zmax: 2.2 }); S.tween(dg, { dy: 0 }, 40, 'io'); yield* rise(S, brakk); brakk.face = -1; yield 10;
    yield* say(S, brakk, '地表为地表而战。我走进石碗，是为了沙尘镇，为了商队，为了零英里卖水的人。', { shot: false, cps: 13 });
    S.shot(brakk, 2.9, 20, -4);
    yield* say(S, brakk, '不为深线。不为你。我不骗你。你在我门口，也没骗我。', { shot: false, cps: 12 });
    // little threads of amber crawl over his knuckles and he cannot make them stop
    face(S, kael, 0, 4.2, 16); S.pose(kael, 'fist'); S.aura(kael, AMBER, 100); S.fork(function* () { for (let i = 0; i < 100; i++) { if (i % 8 === 0) fx.spark(kael.x + kael.face * 7, g - 16, GOLD, 2, 0.8); yield 1; } }); yield 40; S.pose(kael, 'idle');
    yield* say(S, kael, '杰克斯说过，没人会为深线打。从来没人。', { shot: false });
    yield* say(S, hollis, '杰克斯通常是对的。烦人得很。', { shot: 'close', dx: -6 });
    rm.book = 0; S.sfx('pickup'); S.music('resolve'); S.frame([kael, hollis, brakk], { frames: 24, zmax: 2.4 });
    yield* say(S, hollis, '你见过地表了。天上的箭穿过你的头发，墙上贴着你的脸。可你没见过天空。', { shot: false });
    // far off, low on the southern horizon, a smudge of gold like a lamp seen through fog
    S.tween(rm, { smudge: 1 }, 60, 'lin'); S.shot(P(408, g - 66), 3.0, 40, 0); yield 50;
    yield* say(S, hollis, '上去。先看看你要打的是什么。然后回来告诉我，你想打败的到底是谁。', { shot: false, push: 0 });
    S.frame([kael, hollis], { frames: 30, zmax: 2.5 });
    yield* say(S, kael, '然后你就帮我？', { shot: false });
    face(S, hollis, -6, 4.2, 20);
    yield* say(S, hollis, '然后，我把你说的记下来。', { shot: false });
    yield* S.close(24);
  });

  // ================================================================== 14. midnight on the ring wall: the arm guard
  scene('e4_n_guard', function* (S) {
    S.open(clans(), { fade: 22 }); S.music('calm'); const g = S.set.ground, F = { y: g, flat: true };
    ringSet(S, { dim: 0.5, dimCol: '#040818', lights: 0.45, stars: 1, empty: true }); S.tint('#04081a', 0.16, 1);
    S.props([['lantern', 118, { h: 30, col: 'gold', z: -0.8 }], ['campfire', 166, { w: 10, z: -0.3 }]]);
    // the lantern and the little fire light the three of them on the wall
    S.addDraw((c, cx, cy, t) => { const f = 0.92 + 0.08 * Math.sin(t * 0.21); glow(c, Math.round(130 - cx), Math.round(g - 26 - cy), 110 * f, '#ffb060', 0.3); glow(c, Math.round(166 - cx), Math.round(g - 8 - cy), 60 * f, '#ff8a3a', 0.35); }, -0.9);
    const kael = S.add('kael', Object.assign({ x: 100, face: 1, pose: 'sit' }, F)), rook = S.add('rook', Object.assign({ x: 72, face: 1, pose: 'sit' }, F));
    const fenn = S.add('fenn', Object.assign({ x: 40, face: 1, pose: 'sit' }, F)), garo = S.add('garo', Object.assign({ x: 230, face: -1 }, F));
    const ag = armGuard(S, kael, { on: 0, lit: 0 }), rg = { on: 1, dx: 8, dy: 16 }; hold(S, garo, rg, 'rag');
    S.camSet(140, g - 30, 1.5); S.go(garo, 136, 0.8, 'walk'); S.camTo(110, g - 30, 2.2, 140, 'io'); yield* arrive(garo); garo.face = -1;
    S.pose(garo, 'offer'); rg.on = 0; const gd = { on: 1, dx: 8, dy: 16 }; hold(S, garo, gd, 'guard'); S.cut([kael, garo], { zmax: 2.8 }); yield 30;
    yield* say(S, garo, '中间是天钢。外面是深线的钢。费拉的。', { shot: false, pose: 'offer', keep: true });
    S.shot(garo, 'close', 14, -4);
    yield* say(S, garo, '这样它有地方去，不用往你身上走。', { shot: false, pose: 'offer', keep: true });
    // heavy, and then not; the thread of amber runs into the ridge of Sky steel and sits there humming, gold on grey
    gd.on = 0; S.pose(garo, 'idle'); S.pose(kael, 'reach'); S.cut([kael, garo], { zmax: 2.8 }); yield 24; S.pose(kael, 'sit'); ag.on = 1; S.sfx('pickup'); S.shot(P(kael.x + 8, g - 10), 3.4, 24, 0); yield 30;
    yield* MV.ep4.house(S, kael, ag);   // (played)
    S.sfx('zap'); fx.spark(kael.x + 8, g - 10, GOLD, 6, 1); S.tween(ag, { lit: 1 }, 30, 'lin'); yield 70;
    S.shot(garo, 'close', 14, -4);
    yield* say(S, garo, '雷住在手里。现在它有家了。', { shot: false });
    S.go(garo, 330, 0.7, 'walk'); S.frame([fenn, rook, kael], { frames: 30, zmax: 2.5 }); yield 40;
    yield* say(S, rook, '他说不。布拉克。', { shot: false });
    S.shot(kael, 'close', 16, 2);
    yield* say(S, kael, '他说不。', { shot: false });
    // he gets up and walks it off along the wall, and turns round
    yield* rise(S, kael); S.go(kael, 150, 0.7, 'walk', 'idle'); S.frame([rook, kael], { frames: 40, zmax: 2.4 });
    yield* say(S, kael, '杰克斯说对了。没人为深线打。从来没人。', { shot: false });
    while (kael.pose === 'walk') yield 1; kael.face = -1; S.shot(kael, 'close', 12, 0); yield 14;
    yield* say(S, kael, '那就深线自己打。', { shot: false, cps: 12, pose: 'angry', after: 'idle' });
    S.frame([fenn, rook, kael], { frames: 16, zmax: 2.5 });
    yield* say(S, kael, '我知道。我没要你们去。再找两个。黑里来的，我们自己那层的。被骑士打倒还能爬起来的那种。', { shot: false, pose: 'talk' });
    S.cutin('nami', 60, { side: 'l', col: '#4ab8d8' }); yield 44; S.cutin('sen', 60, { side: 'r', col: '#ffa0c0' }); yield 50;
    yield* say(S, kael, '我见过几个。', { shot: false, cps: 11 });
    S.shot(rook, 'close', 12, 4);
    yield* say(S, rook, '那我们回家找他们。', { shot: false });
    kael.face = 1; S.shot(kael, 'close', 16, 4); S.pose(kael, 'lookup');
    yield* say(S, kael, '还不。先上去。', { shot: false, cps: 12, pose: 'lookup', keep: true });
    // Fenn, who has said nothing all night, looks at the gold on the southern sky
    S.shot(fenn, 'close', 16, 4); fenn.hop = 2;
    yield* say(S, fenn, '上去。', { shot: false, cps: 8 });
    S.frame([fenn, rook, kael], { frames: 30, zmax: 2.4 });
    yield* say(S, kael, '我想看看他们。做决定的那些人。我想看着他们。', { shot: false });
    S.camTo(150, g - 70, 1.4, 100, 'io'); yield 70;
    yield* S.close(20);
  });

  // ================================================================== 15. Interlude D: ninety-six years (the bell, at night)
  scene('e4_o_bell', function* (S) {
    S.open(clans(), { fade: 24 }); S.music('lore'); const g = S.set.ground;
    const vg = village(S, { dim: 0.46, dimCol: '#03061a', stars: 1, lights: 0.45 }); const bl = bellTop(S, { sw: 0, ring: 0, held: 0 }); S.tint('#04081a', 0.1, 1);
    const pg = page(S, { a: 0, lines: [] });
    const typeIn = function* (lines, hold0, blip) { pg.lines = lines; S.tween(pg, { a: 1 }, 16, 'lin'); for (const l of lines) { const n = MV.tr(l[0]).length; for (let k = 0; k <= n; k++) { l[2] = k; if (blip && k % 3 === 0) S.sfx('blip', 900); yield 1; } yield 12; } yield hold0 || 80; };
    const oda = S.add('oda', { x: 250, y: g, flat: true, face: -1, pose: 'sit' }); bl.holder = oda;
    const hollis = S.add('hollis', { x: 140, y: stairY(S, 140), flat: true, face: 1 }); const hl = { on: 1, dx: 8, dy: 14 }; hold(S, hollis, hl, 'lamp'); hold(S, hollis, { on: 1, dx: -5, dy: 0, z: -0.1 }, 'stick');
    const ume = S.add('ume', { x: 470, y: g, flat: true, face: -1, hidden: true }), kova = S.add('kova', { x: 312, y: g - 98, flat: true, face: -1, pose: 'sit', hidden: true });
    const eg = { on: 0, x: 420, y: 60 }; S.addDraw((c, cx, cy, t) => { if (!eg.on) return; eagleAt(c, Math.round(eg.x - cx), Math.round(eg.y - cy), -1, t, {}); }, 1.4);
    S.fork(function* () { for (; ;) { if (hollis.x < 150) hollis.y = stairY(S, hollis.x); yield 1; } });
    // a lantern hung on the bell frame: warm light on every face under it
    S.addDraw((c, cx, cy, t) => { const f = 0.92 + 0.08 * Math.sin(t * 0.19); for (const a of [oda, hollis, ume, kova]) if (!a.hidden && a.x > 180 && a.x < 330) glow(c, Math.round(a.x - cx), Math.round(a.y - 30 - cy), 26, '#ffc070', 0.3 * f); }, 0.62);
    S.camSet(190, g - 40, 1.5); S.place('插曲 · 九十六年', '钟台，深夜', 170);
    // two hundred and twelve steps, a rest every thirty; Oda knows his feet on every one
    S.go(hollis, 214, 0.35, 'walk'); S.camTo(200, g - 34, 1.9, 300, 'lin'); yield* arrive(hollis); hollis.face = 1;
    S.frame([hollis, oda], { frames: 30, zmax: 2.4 });
    yield* say(S, hollis, '你醒着。一百零五了，还不睡。', { shot: false });
    // one finger held up, then turned round and pointed at him
    S.pose(oda, 'point'); face(S, oda, -4, 4.2, 16); yield 44; S.pose(oda, 'sit');
    yield* say(S, hollis, '一百一十一，对一座山不算老。对一个和尚算老。', { shot: 'close', dx: 4 });
    S.pose(hollis, 'sit'); S.frame([hollis, oda], { frames: 30, zmax: 2.6 }); yield 20;
    const hc = { on: 1, dx: 9, dy: 10, z: 0.65 }; hold(S, hollis, hc, 'coin'); S.pose(hollis, 'offer');
    yield* say(S, hollis, '他给我带来一个轮子。我让他以为坏人是天空，就一页。', { shot: false });
    face(S, oda, -2, 5, 30); yield 60; hc.on = 0; S.pose(hollis, 'sit');
    // Oda takes the book out of his hands, turns back to the very first page, and holds it to the lamp
    S.pose(oda, 'reach'); S.sfx('pickup'); yield 24; S.pose(oda, 'offer'); face(S, oda, -4, 4.2, 20); yield 30;
    yield* typeIn([['签约那一夜。', '#6a1a14', 0], ['地表向天上来的人卖井水，', '#6a1a14', 0], ['一杯一个轮子。', '#6a1a14', 0]], 150); S.tween(pg, { a: 0 }, 16, 'lin'); yield 16;
    S.frame([hollis, oda], { frames: 10, zmax: 2.6 });
    yield* say(S, hollis, '那不算。同一个晚上，纸上的墨都没干——', { shot: false, cps: 15 });
    S.sfx('blip', 200); S.pose(oda, 'point'); yield 20; S.pose(oda, 'offer'); face(S, hollis, 4, 4.2, 30); yield 30;
    S.fork(function* () { yield 40; yield* typeIn([['金扣子。', '#6a1a14', 0], ['井里一条死狗。', '#6a1a14', 0], ['十五岁。一杯，一个轮子。', '#6a1a14', 0]], 70); S.tween(pg, { a: 0 }, 16, 'lin'); yield 16; face(S, oda, -4, 4.4); S.pose(oda, 'headdown'); });
    yield* say(S, hollis, '他们衣服上有金扣子。我们的井里泡着条死狗。我十五岁，端着桶，一杯一个轮子。', { shot: false, cps: 13 });
    S.pose(hollis, 'reach'); hl.dy = 24; face(S, hollis, 2, 5, 30);
    yield* say(S, hollis, '所以我把它写在第一行。谁想说他们的才是第一个，先读我的。', { shot: false, cps: 12 });
    S.pose(hollis, 'sit'); hl.dy = 14; S.pose(oda, 'reach'); yield 16; S.pose(oda, 'sit'); S.frame([hollis, oda], { frames: 30, zmax: 2.6 }); yield 20;
    // behind the temple a branch creaks that does not need to creak
    S.sfx('blip', 120);
    yield* say(S, 'kova', '他要哭了吗？', { shot: false, name: NM.kova, cps: 12 });
    yield* say(S, 'ume', '科瓦！', { shot: false, name: NM.ume, cps: 12 });
    face(S, oda, 4, 4.4); yield 16; oda.face = 1; S.pose(oda, 'lookup'); S.emote(oda, '!', 30); yield 34;   // his head turns to the trees
    S.camSet((hollis.x + oda.x) / 2, g - 26, 3.6); S.pose(oda, 'sit'); S.fork(function* () { yield 46; oda.face = -1; yield 50; oda.face = 1; });
    yield* say(S, hollis, '出来吧。从蜂蜜那会儿我就知道你们在。', { shot: false, pose: 'point' });
    // a great dark bird drops onto the frame of the bell, and is a boy; Ume comes up out of the trees, not a bit ashamed
    eg.on = 1; S.tween(eg, { x: 314, y: g - 102 }, 40, 'out'); S.shot(P(BX, g - 70), 2.0, 30, 0); yield 40; eg.on = 0; kova.hidden = false; fx.spark(312, g - 100, '#ffd27a', 8, 1.5); S.sfx('tele');
    ume.hidden = false; ume.z = -0.3; S.go(ume, 300, 1.0, 'walk'); yield* arrive(ume); ume.face = -1;
    S.frame([hollis, oda, ume], { frames: 30, zmax: 2.3 });
    yield* say(S, ume, '到底是谁先破的约？你都记了九十六年了。', { shot: false });
    S.go(ume, 286, 0.7, 'walk', 'idle'); S.frame([oda, ume], { frames: 40, zmax: 2.6 }); yield* arrive(ume); ume.face = -1;
    face(S, hollis, 4, 4.2, 16);
    yield* say(S, hollis, '问他。', { shot: false, cps: 9 });
    // he points: at Hollis; at Ume; up at Kova on the beam; at his own chest; and then the open hand, palm down, toward everything below
    S.frame([hollis, oda, ume], { frames: 20, zmax: 2.4 }); yield 16;
    oda.face = -1; S.pose(oda, 'point'); yield 40; oda.face = 1; S.pose(oda, 'point'); yield 40; S.pose(oda, 'lookup'); S.shot(kova, 2.6, 20, 0); yield 40;
    face(S, oda, 0, 4.2, 20); S.pose(oda, 'headdown'); yield 50; S.pose(oda, 'offer'); oda.face = -1; S.camTo(200, 110, 1.0, 140, 'io'); S.tween(vg, { lights: 0.6 }, 140, 'lin'); yield 150;
    S.frame([oda, kova], { frames: 20, zmax: 2.2 });
    yield* say(S, kova, '所有人？', { shot: false, cps: 10 });
    S.pose(oda, 'bow'); yield 20; S.pose(oda, 'sit');
    yield* say(S, kova, '这不算回答。', { shot: false });
    face(S, hollis, 4, 4.2, 16);
    yield* say(S, hollis, '这是他唯一的回答。我从十五岁跟它争到现在。', { shot: false });
    // the last page with anything on it, a new line; then the narrow column he has never once written in
    yield* typeIn([['第九十六年。地表。', '#3a2414', 0], ['一个从深线垃圾堆里出来的男孩，', '#3a2414', 0], ['请地表和深线站在一起。', '#3a2414', 0], ['地表说不。', '#3a2414', 0]], 60, true);
    pg.col2 = '欠：未清。'; pg.row2 = 3; pg.n2 = 0; for (let k = 0; k <= 5; k++) { pg.n2 = k; S.sfx('blip', 700); yield 10; } yield 180; S.tween(pg, { a: 0 }, 16, 'lin'); yield 16;
    face(S, ume, -4, 4.2, 20); yield 30; S.frame([hollis, ume], { frames: 20, zmax: 2.4 });
    yield* say(S, hollis, '别那样看我。布拉克说得对。地表为地表而战。', { shot: false });
    // Oda stands; his knees are a hundred and five; he takes the rope with both hands. It has never once rung at night
    S.shot(oda, 'mid', 30, 0); yield* rise(S, oda); S.go(ume, 392, 0.9, 'walk', 'idle'); S.go(oda, 350, 0.4, 'walk'); yield* arrive(oda); oda.face = -1; ume.face = -1; bl.held = 1; S.pose(oda, 'reach'); face(S, oda, -10, 4.2, 30); yield 40;
    S.music('silence'); S.camTo(BX, g - 60, 2.2, 60, 'io'); yield 30; S.tween(bl, { sw: 0.12 }, 40, 'io'); yield 40; S.sfx('gate'); bl.ring = 0.6; toll(S, bl, 2, '#ffd8a0'); S.tween(bl, { sw: 0 }, 70, 'io'); S.tween(bl, { ring: 0 }, 160, 'lin'); yield 80;
  });

  // ================================================================== 16. the note goes down the steps and finds a boy on the wall
  scene('e4_p_wall', function* (S) {
    S.open(clans(), { fade: 8 }); S.music('ending'); const g = S.set.ground, F = { y: g, flat: true };
    ringSet(S, { dim: 0.66, dimCol: '#040818', lights: 0.25, stars: 1, empty: true }); S.tint('#04081a', 0.24, 1);
    const kael = S.add('kael', Object.assign({ x: 100, face: 1, pose: 'sit' }, F)), rook = S.add('rook', Object.assign({ x: 72, face: 1, pose: 'sit' }, F)), fenn = S.add('fenn', Object.assign({ x: 40, face: 1 }, F));
    const ag = armGuard(S, kael, { on: 1, lit: 0.4 });
    S.camSet(96, g - 24, 2.6); fx.ring(kael.x + 8, g - 10, '#ffd8a0', 6, 80, 60); S.tween(ag, { lit: 1.4 }, 30, 'out'); S.sfx('perfect'); yield 30; S.emote(kael, '!', 50); yield 50; S.tween(ag, { lit: 0.6 }, 60, 'lin');
    S.frame([fenn, kael], { frames: 30, zmax: 2.6 });
    yield* say(S, rook, '天亮了？', { shot: false, cps: 11 });
    yield* say(S, fenn, '没有。', { shot: false, cps: 8, hold: 10 });
    S.camTo(200, 110, 1.2, 160, 'io'); yield 120;
    yield* S.close(16);
  });

  // ================================================================== 17. why he rang it
  scene('e4_q_heard', function* (S) {
    S.open(clans(), { fade: 12 }); S.music('ending'); const g = S.set.ground;
    village(S, { dim: 0.72, dimCol: '#03061a', stars: 1, lights: 0.6 }); bellTop(S, { sw: 0, ring: 0, held: 0 }); S.tint('#04081a', 0.24, 1);
    const oda = S.add('oda', { x: 250, y: g, flat: true, face: -1, pose: 'sit' }), hollis = S.add('hollis', { x: 214, y: g, flat: true, face: 1, pose: 'sit' });
    hold(S, hollis, { on: 1, dx: -5, dy: 0, z: -0.1 }, 'stick');
    const ume = S.add('ume', { x: 330, y: g, flat: true, face: -1, z: -0.3 }), kova = S.add('kova', { x: 312, y: g - 98, flat: true, face: -1, pose: 'sit' });
    S.addDraw((c, cx, cy, t) => { const f = 0.92 + 0.08 * Math.sin(t * 0.19); for (const a of [oda, hollis, ume, kova]) if (!a.hidden && a.x > 180 && a.x < 330 && a.y > g - 20) glow(c, Math.round(a.x - cx), Math.round(a.y - 30 - cy), 26, '#ffc070', 0.32 * f); }, 0.62);
    S.frame([hollis, oda, ume], { frames: 0, zmax: 2.3 }); yield 20;
    // Kova drops off the beam and walks into the lantern light to ask
    S.jumpTo(kova, 340, g, 16, 26); yield 30; S.go(kova, 284, 0.7, 'walk', 'idle'); S.frame([oda, kova], { frames: 50, zmax: 2.8 }); yield* arrive(kova); kova.face = -1;
    face(S, kova, 0, 4.2); S.pose(kova, 'lookup');
    yield* say(S, kova, '他为什么敲？又不是天亮。', { shot: false, cps: 12, push: 0, pose: 'point' });
    face(S, hollis, 4, 4.2, 30); yield 40;
    yield* say(S, hollis, '告诉某个人：它听见了。', { shot: false, cps: 10, hold: 20 });
    // seven heartbeats from the pull to the silence; then the pencil, scratching
    face(S, oda, -4, 4.2, 40); S.emote(oda, '...', 90); yield 90; S.sfx('blip', 900); face(S, hollis, 4, 4.2, 0); yield 20; S.sfx('blip', 900); yield 30;
    // the bell against the night sky stays under the next-episode card
    S.camTo(BX, g - 70, 1.6, 140, 'io'); yield 100;
    yield* S.card([{ text: '下一集', size: 40, col: '#cfc4e8', ls: 14, y: 400 }, { text: '天 空', size: 130, col: '#ffe27a', ls: 30, y: 530 }, { text: 'NEXT · THE SKY', size: 28, col: '#9a8ab8', ls: 8, y: 680 }], 220, { dim: 0.55, fin: 24, fout: 30 });
    yield* S.close(20);
  });
  // what the played parts use; the two jobs inside the scenes are written in js/story/ch04-stage.js
  MV.ep4 = Object.assign(MV.ep4 || {}, { sink: function* () { yield 20; }, house: function* () { yield 10; } },
    { snowRim, drift, village, ring, bellTop, glowwild, hollisKit, hold, tigerAt, eagleAt, wolfDraw, dragon, R, LN, soft, glow, disc, rnd, BX });
})();
