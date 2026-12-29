'use strict';
// Shattered Worlds - The Hollow Crown, episode 7: UNDER THE SAKURA, as scenes for story mode (chapter 7). The film's own
// scene scripts; the duel with Sen and the spar are cut out to be played (js/story/ch07-stage.js, boss-sen.js).
// The words are the film's Chinese; the English is in js/film/ep07-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  const PINK = '#ffa0c0', GOLD = '#ffe27a', SEA = '#4fc3f7', TREE = 560;
  const at = (x, y) => ({ x, y, scale: 1, pose: 'idle' });
  // a slow push on whatever the camera holds, so no shot stands still for a whole line
  const push = (S, frames, k) => S.fork(function* () { yield 36; S.camTo(S.cam.x, S.cam.y, S.cam.z * (k || 1.05), frames || 420, 'lin'); });
  const nextCard = function* (S, text, frames) { yield* S.card([{ text: '下一集', size: 40, col: '#ffd27a', ls: 14, y: 470 }, { text, size: 84, col: '#ffffff', ls: 20, y: 590 }], frames || 300, { dim: 0.5, fin: 30, fout: 40 }); };
  function* say(S, who, text, o) { o = Object.assign({ shot: false }, o); if (o.push !== 0) push(S, 420, o.push); yield* S.say(who, text, o); }
  function* rise(S, a) { S.pose(a, 'rise', 0); yield 9; S.pose(a, 'rise', 1); yield 9; S.pose(a, 'idle'); }
  // a dash that reads as a dash: dust, afterimages, dust where the feet bite again
  function* dashTo(S, a, x1, n) {
    const x0 = a.x, side = x1 > x0 ? 1 : -1; n = n || 10; a.mv = (a.mv || 0) + 1; a.face = side; S.pose(a, 'dash'); S.sfx('dash'); fx.dust(a.x, a.y, 3, -side);
    for (let i = 1; i <= n; i++) { const k = i / n; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (i % 2 === 1) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; }
    fx.dust(a.x, a.y, 3, side);
  }
  // one blow by hand: wind, contact (onHit), follow-through
  function* blow(S, a, anim, onHit, wind, hold) { S.pose(a, anim, 0); yield wind || 6; S.pose(a, anim, 1); S.sfx('swing'); if (onHit) onHit(); yield hold || 10; S.pose(a, anim, 2); yield 8; }

  // ---- the grove: an old metro platform, one cherry tree under a shaft of light from the street far above
  function grove(S, o) {
    o = o || {};
    const list = [
      ['sakura', TREE, { h: 128, w: 124, petals: o.petals == null ? 26 : o.petals, z: -1.4 }],
            ['rock', TREE + 262, { w: 34, h: 16, moss: true, v: 2, z: -1.5 }],
      ['puddle', TREE + 44, { w: 38 }],
      ['dummy', TREE + 150, { h: 42, z: -0.8 }],
      ['rack', TREE + 196, { w: 30, weapons: ['sword', 'staff', 'spear'], z: -1.2 }],
      ['lantern', 312, { h: 40, col: 'pink', z: -1.2 }],
      ['crate', 368, { n: 2, z: -1.3 }], ['crate', 390, { n: 1, z: -1.1, v: 3 }], ['scrap', 326, { w: 48, h: 20, z: -1.6 }],
      ['rubble', 346, { w: 30, z: 1.2 }], ['rubble', 846, { w: 26, z: 1.2, v: 4 }],
      ['cable', 300, { w: 260, h: 160, h2: 140, sag: 22, n: 2, z: -2 }],
      ['hanglight', 770, { top: 170, h: 86, z: -1.5 }]
    ];
    // the station's old bones on the platform floor read as a dog's bone: not drawn in this episode
    // (the zone is shared with other episodes, so they are hidden only while an episode-7 scene plays)
    const Z = S.set && S.set.zone; if (Z && Z.decor) Z.decor.forEach(d => { if (d.kind !== 'bones' || d.e3) return; const x = d.x - (S.set.off || 0); if (x < 260 || x > 900) return; const x0 = d.x; d.e3 = 1; Object.defineProperty(d, 'x', { configurable: true, get() { const c = MV.S; return c && /^e7_/.test(c.name || (c.def && c.def.name) || '') ? -99999 : x0; }, set(v) { } }); });
    if (!o.noLamp) list.push(['lantern', TREE + 228, { h: 46, col: 'gold', z: -1.2 }]);
    const P = S.props(list);
    return { tree: P[0], dummy: P[3], lamp: o.noLamp ? null : P[P.length - 1] };
  }
  // the light shaft onto the tree, with dust motes; o.col 'r,g,b', o.a strength, o.sky: the lights of Aurelia far above
  // where the well-head opens: Aurelia's lights seen through the hole in the old platform roof (in reach of the camera)
  const sky = S => ({ x: TREE - 110, y: S.gy(TREE) - 120 });
  function skyHole(c, X, Y, t, a) {
    // the old platform roof: a ceiling over the whole set, with beams and a lip, and one square well cut through it
    const L = X - 440, R = X + 600;
    c.fillStyle = '#0e0d14'; c.fillRect(L, Y - 220, R - L, 228);
    c.fillStyle = '#17151f'; for (let x = L; x < R; x += 46) c.fillRect(x, Y - 220, 6, 236);
    c.fillStyle = '#2c2936'; c.fillRect(L, Y + 7, R - L, 1); c.fillStyle = '#08070c'; c.fillRect(L, Y + 8, R - L, 2);
    for (let x = L; x < R; x += 46) { c.fillStyle = '#2c2936'; c.fillRect(x, Y + 15, 6, 1); }
    // the well: concrete walls narrowing upward to a wide square of night, and in it the sky city far above
    for (let k = 0; k < 5; k++) { const hw = 32 - k * 3, top = Y - 26 + k, bot = Y + 8 - k * 2; c.fillStyle = ['#1a1824', '#201d2a', '#262332', '#2c2938', '#33303f'][k]; c.fillRect(X - hw, top, hw * 2, bot - top); }
    const ow = 38, oh = 26, ox = X - 19, oy = Y - 24;
    ['#070d26', '#0a1230', '#0e183a', '#132046', '#192852', '#20305c'].forEach((col, i) => { c.fillStyle = col; c.fillRect(ox, oy + Math.round(i * oh / 6), ow, Math.ceil(oh / 6)); });
    c.fillStyle = '#cfe0ff'; [[3, 2], [9, 5], [15, 1], [27, 3], [33, 6], [21, 4], [6, 8]].forEach((q, n) => { if (((t >> 5) + n) % 7) c.fillRect(ox + q[0], oy + q[1], 1, 1); });
    // the glow the city throws down the well
    art.glow(c, X, oy + 15, 30, '#ffd98a', 0.3 * a);
    // Aurelia: a floating island, towers on top, its rock tapering to a point underneath
    const base = oy + 15, SIL = '#0b1026', RIM = '#2a3666';
    c.fillStyle = SIL; for (let r = 0; r < 9; r++) { const hw = Math.round(14 - r * 1.6); c.fillRect(X - hw, base + r, hw * 2, 1); }
    c.fillStyle = RIM; c.fillRect(X - 14, base, 28, 1);
    const TW = [[-13, 4, 2], [-10, 7, 3], [-6, 10, 3], [-2, 13, 4], [3, 9, 3], [7, 11, 2], [10, 6, 3]];
    TW.forEach(q => { c.fillStyle = SIL; c.fillRect(X + q[0], base - q[1], q[2], q[1]); c.fillStyle = RIM; c.fillRect(X + q[0], base - q[1], 1, q[1]); });
    c.fillStyle = SIL; c.fillRect(X, base - 17, 1, 4); c.fillStyle = '#ffe6a8'; if ((t >> 4) % 3) c.fillRect(X, base - 18, 1, 1);
    // window lights in the towers, a few blinking; beacons under the rock
    TW.forEach((q, i) => { for (let yy = 2; yy < q[1]; yy += 2) for (let xx = 0; xx < q[2]; xx++) { const h = (i * 7 + yy * 3 + xx * 5) % 5; if (h > 1 && ((t >> 4) + i + yy) % 11) { c.fillStyle = h === 4 ? '#cfe6ff' : h === 3 ? '#ffc870' : '#ffe6a8'; c.fillRect(X + q[0] + xx, base - q[1] + yy, 1, 1); } } });
    c.fillStyle = '#ffb04a'; if ((t >> 5) % 2) c.fillRect(X - 6, base + 3, 1, 1); if ((t >> 5) % 3) c.fillRect(X + 5, base + 4, 1, 1); c.fillRect(X, base + 7, 1, 1);
    // a broken lip where the slab was cut
    c.fillStyle = '#4a4656'; [[-31, 8, 5], [-24, 8, 3], [-17, 9, 6], [-6, 8, 4], [4, 9, 5], [13, 8, 4], [22, 9, 6], [28, 8, 3]].forEach(q => c.fillRect(X + q[0], Y + q[1], q[2], 1));
    // rebar hanging from the cut
    c.fillStyle = '#5a4436'; [[-27, 8, 5], [-15, 8, 3], [-4, 8, 6], [9, 8, 3], [20, 8, 5], [29, 8, 3]].forEach(q => c.fillRect(X + q[0], Y + q[1], 1, q[2]));
  }
  function shaft(S, o) {
    o = o || {}; const g = S.gy(TREE), st = { a: o.a == null ? 1 : o.a }, col = o.col || '255,236,200', hole = sky(S);
    S.addDraw((c, cx, cy, t) => {
      const x = TREE + 6 - cx, tx = o.sky ? hole.x - cx : x - 30, LY = g - 170, y0 = (o.sky ? hole.y + 8 : LY + 4) - cy, y1 = g - cy;
      // the well-head lamp: an iron shade on a long cable; dark until it comes on
      if (!o.sky) { const lx = Math.round(TREE - 24 - cx), ly = Math.round(LY - cy), on = Math.min(1, st.a * 1.6);
        c.fillStyle = '#1a1820'; c.fillRect(lx, ly - 140, 1, 136); c.fillRect(lx - 2, ly - 5, 5, 1);
        for (let i = 0; i < 5; i++) { c.fillStyle = i === 0 ? '#4a4652' : '#2c2a34'; c.fillRect(lx - 2 - i, ly - 4 + i, 5 + i * 2, 1); }
        c.fillStyle = '#5a5664'; c.fillRect(lx - 6, ly + 1, 13, 1);
        if (on > 0) { art.glow(c, lx, ly + 3, 26, '#ffe2a0', 0.45 * on); art.glow(c, lx, ly + 3, 8, '#fff6dc', 0.6 * on); }
        c.fillStyle = on > 0.5 ? '#fff6dc' : on > 0 ? '#c8a060' : '#3a3434'; c.fillRect(lx - 2, ly + 2, 5, 2); }
      if (st.a <= 0) return;
      for (let i = 0; i < 4; i++) { const w0 = 9 + i * 7, w1 = 30 + i * 12; c.fillStyle = 'rgba(' + col + ',' + (st.a * 0.05 * (0.9 + 0.1 * Math.sin(t * 0.03 + i))).toFixed(3) + ')'; c.beginPath(); c.moveTo(tx - w0, y0); c.lineTo(tx + w0, y0); c.lineTo(x + w1, y1); c.lineTo(x - w1, y1); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(' + col + ',' + (0.55 * st.a).toFixed(2) + ')';
      for (let i = 0; i < 18; i++) { const q = ((t * 0.15 + i * 37) % 280) / 280, mx = Math.round(tx + q * (x - tx) + Math.sin(t * 0.02 + i * 1.7) * (8 + q * 18)), my = Math.round(y0 + q * (y1 - y0)); c.fillRect(mx, my, 1, 1); }
    }, -0.9);
    // the roof with its hole sits behind the tree
    if (o.sky) S.addDraw((c, cx, cy, t) => { if (st.a > 0) skyHole(c, hole.x - cx, hole.y - cy, t, st.a); }, -1.6);
    return st;
  }
  // one petal the camera follows (falls, splits in two)
  function petal(S, x, y) {
    const p = { x, y, vy: 0, on: 1, split: 0, t: 0 };
    S.addDraw((c, cx, cy) => {
      if (!p.on) return; const X = Math.round(p.x - cx), Y = Math.round(p.y - cy);
      if (!p.split) { if (p.glow) art.glow(c, X, Y, 6, '#ffc8dc', 0.3 * p.glow); c.fillStyle = '#b44a74'; c.fillRect(X - 2, Y, 1, 2); c.fillStyle = '#f6a8c4'; c.fillRect(X - 1, Y - 1, 3, 3); c.fillStyle = '#ffe6ee'; c.fillRect(X, Y - 1, 1, 1); }
      else { const d = Math.round(p.split), y1 = Y + Math.round(p.split * 0.7), y2 = Y + Math.round(p.split * 0.5); c.fillStyle = '#f6a8c4'; c.fillRect(X - 2 - d, y1, 2, 2); c.fillRect(X + 1 + d, y2, 2, 2); c.fillStyle = '#ffe6ee'; c.fillRect(X - 2 - d, y1, 1, 1); c.fillRect(X + 2 + d, y2, 1, 1); }
    }, 4);
    S.fork(function* () { while (p.on) { p.t++; if (p.vy) { p.y += p.vy; p.x += Math.sin(p.t * 0.05) * 0.25; } if (p.split) { p.split += 0.1; if (p.y < S.gy(p.x) - 3) p.y += 0.25; if (p.split > 16) p.on = 0; } yield 1; } });
    return p;
  }
  // lightning held in one hand: a glow and a crackle at the front hand (st.k = size, st.dx/dy = hand offset)
  function hand(S, a, col) {
    const st = { on: 1, k: 1, dx: 3, dy: 20 };
    S.addDraw((c, cx, cy, t) => {
      if (!st.on || a.hidden) return; const hx = Math.round(a.x + a.face * st.dx - cx), hy = Math.round(a.y - st.dy - cy), k = st.k;
      art.glow(c, hx, hy, (5 + 1.5 * Math.sin(t * 0.5)) * k, col, 0.55);
      c.fillStyle = col; for (let i = 0; i < 3; i++) { const an = Math.floor(t / 3) * 2.4 + i * 2.1, r = Math.round((3 + ((t + i * 5) % 4)) * k); for (let s = 2; s <= r; s++) c.fillRect(hx + Math.round(Math.cos(an) * s + (s % 2 ? 1 : -1) * 0.7), hy + Math.round(Math.sin(an) * s), 1, 1); }
      c.fillStyle = '#fffbe6'; c.fillRect(hx - 1, hy - 1, 2, 2);
    }, 6);
    return st;
  }
  // a big name plate in the middle of the picture (the new move)
  function plate(S, text, sub, frames) {
    const st = { a: 0 }; S.tween(st, { a: 1 }, 16, 'lin');
    const f = c => { c.globalAlpha = Math.max(0, Math.min(1, st.a)); MV.txt(c, text, 960, 330, 130, GOLD, { ls: 40 }); if (sub) MV.txt(c, sub, 960, 420, 32, '#ffffff', { ls: 12, weight: '500' }); c.globalAlpha = 1; };
    S.caps.push(f); S.fork(function* () { yield frames || 150; S.tween(st, { a: 0 }, 20, 'lin'); yield 22; const i = S.caps.indexOf(f); if (i >= 0) S.caps.splice(i, 1); });
  }
  // a gust of petals across the whole picture: carries the cut from the grove into the duel (k 0..1 = density)
  function petalWipe(S, k0, k1, n) {
    const st = { k: k0 }, PC = ['#f6a8c4', '#ffe6ee', '#e07aa0', '#ffc8dc', '#f0b8cc'];
    S.tween(st, { k: k1 }, n, k1 > k0 ? 'in' : 'out');
    S.overs.push(c => {
      const k = st.k; if (k <= 0.01) return; const t = S.t;
      const veil = Math.max(0, Math.min(1, (k - 0.45) / 0.55)); if (veil > 0) { c.globalAlpha = veil; c.fillStyle = '#f4c4d4'; c.fillRect(0, 0, 1920, 1080); c.globalAlpha = 1; }
      const m = Math.round(420 * k);
      for (let i = 0; i < m; i++) {
        const sp = 14 + (i % 7) * 3, x = 2100 - ((i * 211 + t * sp) % 2300), y = ((i * 97 + t * (3 + i % 4)) % 1220) - 70, s = 10 + (i % 4) * 4;
        c.fillStyle = PC[i % 5]; c.fillRect(Math.round(x), Math.round(y), s, Math.round(s * 0.7)); c.fillStyle = '#fff4f8'; c.fillRect(Math.round(x) + 2, Math.round(y) + 1, Math.round(s / 3), 2);
      }
    });
    return st;
  }
  // a trade of blows that keeps air between the two (the engine's clash stands them 26 px apart and they read as one body)
  // o: gap (half the distance between them at the exchange), mid (where they meet), back (how far they slide apart)
  function* trade(S, a, b, n, o) {
    o = o || {}; const gap = o.gap || 22, mid = o.mid == null ? (a.x + b.x) / 2 : o.mid, ca = MV.colOf(a.id), cb = MV.colOf(b.id), SW8 = ['a1', 'a3', 'a2', 'a4'];
    a.face = b.x >= a.x ? 1 : -1; b.face = -a.face; S.pose(a, 'dash'); S.pose(b, 'dash'); S.sfx('dash');
    const ax0 = a.x, bx0 = b.x, ta = mid - a.face * gap, tb = mid + a.face * gap;
    for (let i = 1; i <= 10; i++) { const k = 1 - (1 - i / 10) * (1 - i / 10); a.x = ax0 + (ta - ax0) * k; b.x = bx0 + (tb - bx0) * k; yield 1; }
    for (let i = 0; i < n; i++) {
      const at = i % 2 ? b : a, df = i % 2 ? a : b, col = i % 2 ? cb : ca, an = SW8[i % 4], hx = df.x - at.face * 8;
      S.pose(at, an, 0); S.pose(df, 'guard'); yield 6; S.pose(at, an, 1); S.sfx('swing'); fx.slash(hx, a.y - 22, at.face, 1 + (i % 3), col, 26); yield 2;
      fx.spark(hx, a.y - 22, '#ffffff', 7, 2.6); S.sfx(i % 3 === 2 ? 'heavy' : 'block'); S.shake(2, 6); S.freeze = 3;
      yield Math.max(6, 11 - i); S.pose(at, an, 2); yield 5;
    }
    S.blast(mid, a.y - 22, '#ffffff', 34); const ax = a.x, bx = b.x, back = o.back == null ? 34 : o.back; S.pose(a, 'guard'); S.pose(b, 'guard');
    for (let i = 1; i <= 16; i++) { const t = 1 - Math.pow(1 - i / 16, 2); a.x = ax - a.face * back * t; b.x = bx - b.face * back * t; if (i % 4 === 0) { fx.dust(a.x, a.y, 1, a.face); fx.dust(b.x, b.y, 1, b.face); } yield 1; }
    S.pose(a, o.endA || 'idle'); S.pose(b, o.endB || 'idle');
  }
  // a low stone to sit on (the 'sit' pose sits about 6 px above the feet)
  const seat = (S, a) => S.prop('rock', a.x - a.face * 3, { w: 15, h: 6, z: -0.3, v: 5 });
  // a bedroll laid flat on the floor with the sitter on it: a thin quilted mat, a pillow at the back, the blanket folded
  // under the sitter as a cushion; the sitter is lowered onto the fold
  function mat(S, a, col) {
    const st = { on: 1 }; a.oy = 2; a.shadow = false; const B = col || '#7a5a3a';
    S.addDraw((c, cx, cy) => {
      if (!st.on) return; const f = a.face < 0 ? -1 : 1, X = Math.round(a.x - cx), Y = Math.round(S.gy(a.x) - cy), x0 = f > 0 ? X - 18 : X - 26, w = 44;
      c.fillStyle = '#1a1410'; c.fillRect(x0 - 1, Y - 3, w + 2, 3);
      c.fillStyle = '#cfc4a6'; c.fillRect(x0, Y - 2, w, 2); c.fillStyle = '#e4dcc8'; c.fillRect(x0, Y - 2, w, 1); c.fillStyle = '#a89c80'; for (let xx = x0 + 4; xx < x0 + w - 2; xx += 9) c.fillRect(xx, Y - 1, 1, 1);
      const px = f > 0 ? x0 - 1 : x0 + w - 9; c.fillStyle = '#1a1410'; c.fillRect(px - 1, Y - 6, 11, 4); c.fillStyle = '#e4dcc8'; c.fillRect(px, Y - 5, 9, 3); c.fillStyle = '#fff6e4'; c.fillRect(px + 1, Y - 5, 6, 1);
      const bx = f > 0 ? X - 9 : X - 3; c.fillStyle = '#1a1410'; c.fillRect(bx - 1, Y - 5, 14, 3); c.fillStyle = B; c.fillRect(bx, Y - 4, 12, 2); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(bx, Y - 4, 12, 1);
    }, -0.4);
    st.hide = () => { st.on = 0; a.oy = 0; a.shadow = true; };
    return st;
  }
  const crackle = (S, a, n) => S.fork(function* () { for (let i = 0; i < n; i++) { yield 18 + (i * 7) % 20; fx.spark(a.x + ((i * 13) % 17) - 8, a.y - 10 - (i * 11) % 24, GOLD, 3 + i % 3, 1.6); if (i % 3 === 0) S.sfx('zap'); } });
  // broken glass on the old platform floor: shards that glint; st.crack(i) breaks one under a foot
  function glass(S, xs) {
    const st = { xs, broke: xs.map(() => 0) };
    S.addDraw((c, cx, cy, t) => {
      xs.forEach((x0, i) => {
        const X = Math.round(x0 - cx), Y = Math.round(S.gy(x0) - cy), b = st.broke[i];
        if (!b) { c.fillStyle = '#1c2a34'; c.fillRect(X - 5, Y - 1, 11, 1); c.fillStyle = '#5f96a8'; c.fillRect(X - 4, Y - 2, 9, 1); c.fillStyle = '#8fc6d8'; c.fillRect(X - 3, Y - 3, 6, 1); c.fillRect(X - 1 + (i % 2), Y - 4, 3, 1); c.fillRect(X + (i % 2), Y - 5, 1, 1); c.fillStyle = '#d8f4ff'; c.fillRect(X + ((t >> 3) + i) % 3 - 1, Y - 2, 1, 1); if (((t >> 2) + i * 5) % 23 === 0) { c.fillStyle = '#ffffff'; c.fillRect(X - 1, Y - 5, 1, 2); c.fillRect(X - 2, Y - 4, 3, 1); } }
        else { c.fillStyle = '#7fb6c8'; [[-5, 0], [-2, -1], [1, 0], [4, -1], [6, 0]].forEach(q => c.fillRect(X + q[0], Y - 1 + q[1], 1, 1)); c.fillStyle = '#d8f4ff'; c.fillRect(X - 1, Y - 1, 1, 1); }
      });
    }, 0.6);
    st.crack = i => { st.broke[i] = 1; };
    return st;
  }
  // water buckets on the ground (zinc, a rope handle)
  function buckets(S, list) {
    S.addDraw((c, cx, cy) => {
      list.forEach(b => { const X = Math.round(b.x - cx), Y = Math.round(S.gy(b.x) - cy); c.fillStyle = '#0a0a12'; c.fillRect(X - 4, Y - 8, 9, 8); c.fillStyle = b.col || '#7a8a9a'; c.fillRect(X - 3, Y - 7, 7, 6); c.fillStyle = '#aebccc'; c.fillRect(X - 3, Y - 7, 7, 1); c.fillStyle = '#4a5664'; c.fillRect(X - 3, Y - 2, 7, 1); if (b.full) { c.fillStyle = '#4fa8d8'; c.fillRect(X - 2, Y - 7, 5, 1); } c.fillStyle = '#c8b48a'; c.fillRect(X - 3, Y - 10, 1, 2); c.fillRect(X + 3, Y - 10, 1, 2); c.fillRect(X - 2, Y - 11, 5, 1); });
    }, -0.5);
  }
  // ---- cold open: the petal
  MV.scene('e7_a_petal', function* (S) {
    S.open('metro', { fade: 40 }); S.bounds(300, 860); S.music('calm'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.12, 1);
    grove(S); const sh = shaft(S, { a: 0 });
    const sen = S.add('sen', { x: 594, face: 1, pose: 'kneel' }), kael = S.add('kael', { x: 414, face: 1, pose: 'cross' }), ferra = S.add('ferra', { x: 378, face: 1 });
    const gl = glass(S, [425, 436, 447]);
    // in the dark, waiting for a sunrise that Deepline does not have
    S.tint('#04030c', 0.55, 1);
    S.cut([kael, ferra], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.05, 300, 'lin'); yield 30;
    yield* say(S, kael, '他说日出之前。', { pose: 'cross', keep: true, push: 0 });
    yield* say(S, ferra, '日出之前，接他一刀。接住了，再谈。', { pose: 'talk', push: 0 });
    // the well-head lamp far above comes on, and the light falls down the shaft onto the tree and the swordsman under it
    S.camSet(TREE - 24, g - 160, 2.7); S.camTo(TREE - 24, g - 162, 2.85, 90, 'lin'); yield 8;
    S.sfx('awaken'); S.tween(sh, { a: 1 }, 50, 'in'); S.tint('#1a0a2a', 0.12, 50); yield 44;
    // the light lands on the swordsman under the tree; one petal; the draw, too fast to see
    S.camSet(sen.x + 2, g - 46, 2.6); S.camTo(sen.x + 4, g - 44, 3.1, 200, 'lin');
    const p = petal(S, 612, g - 50); p.vy = 0.36;
    while (p.y < g - 26) yield 1;
    S.pose(sen, 'a2', 0); yield 3; S.pose(sen, 'a2', 1); S.sfx('swing'); fx.slash(p.x, p.y, 1, 1, PINK, 18); p.vy = 0; p.split = 1; S.freeze = 8; yield 12; S.pose(sen, 'a2', 2); yield 18; S.pose(sen, 'kneel');
    yield 40;
    yield* S.close(24);
    yield* S.title(7, '樱下', 'EPISODE 7 · UNDER THE SAKURA');
  });
  // ---- after the title: the sunrise that is a lamp; the third shard of glass
  MV.scene('e7_a2_glass', function* (S) {
    S.open('metro', { fade: 24 }); S.bounds(300, 860); S.music('calm'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.12, 1);
    grove(S); shaft(S);
    const sen = S.add('sen', { x: 594, face: 1, pose: 'kneel' }), kael = S.add('kael', { x: 414, face: 1, pose: 'cross' }), ferra = S.add('ferra', { x: 378, face: 1 });
    const gl = glass(S, [425, 436, 447]);
    S.cut([kael, ferra], { zmax: 2.7, margin: 30 });
    yield* say(S, kael, '深线的日出，到底长什么样？', { pose: 'talk2' });
    S.shot(ferra, 3.4, 0, -6);
    yield* say(S, ferra, '就长这样。井口的灯一亮，就算日出。', { pose: 'talk' });
    S.shot(kael, 3.4, 0, 6);
    yield* say(S, kael, '谁点的？', {});
    S.cut([kael, ferra], { zmax: 2.7, margin: 30 });
    S.pose(ferra, 'offer'); ferra.hop = 3;
    yield* say(S, ferra, '没人知道。也没人问过。反正它会亮。', { pose: 'offer', after: 'cross' });
    S.frame([kael, sen], { frames: 30, zmax: 1.9, margin: 24 }); yield 20;
    yield* say(S, kael, '他每天都这么过日出？跟花打架。', { pose: 'talk2', push: 0 });
    S.shot(ferra, 3.4, 0, -6);
    yield* say(S, ferra, '那棵树开了九年。他砍了九年。', { pose: 'talk' });
    yield* say(S, ferra, '一片都没砍空过。', { pose: 'cross' });
    S.shot(kael, 3.4, 0, 6);
    yield* say(S, kael, '九年砍花？那要么是疯子，要么……', { pose: 'think' });
    // he goes closer, quietly, over the broken glass of the old platform: two shards hold, the third does not
    S.pose(kael, 'idle'); S.camSet(458, g - 18, 3.4); S.camTo(462, g - 18, 3.5, 200, 'lin'); yield 16;
    for (let i = 0; i < 3; i++) {
      yield* MV.ep7.creep(S, kael, i);   // (played: one quiet step)
      yield* S.walk(kael, kael.x + 11, 0.4, 'walk'); S.pose(kael, 'idle');
      if (i < 2) { fx.spark(gl.xs[i], g - 3, '#d8f4ff', 2, 0.4); yield 20; }
      else { gl.crack(2); S.sfx('land'); fx.spark(gl.xs[2], g - 2, '#cfe8ff', 8, 1.4); S.shake(1, 6); S.freeze = 5; yield 8; S.pose(kael, 'shock'); yield 30; }
    }
    S.shot(sen, 3.6, 0, -6); yield 16;
    yield* say(S, sen, '第三步。', { pose: 'kneel', keep: true, cps: 9, push: 0 });
    yield* say(S, sen, '你踩响了第三块碎玻璃。', { pose: 'kneel', keep: true });
    S.shot(kael, 3.6, 0, 4); S.pose(kael, 'headdown'); S.emote(kael, '!', 40); yield 36;
    yield* say(S, kael, '……他背后长眼睛了？', { pose: 'shock' });
    S.shot(ferra, 3.4, 0, -6);
    yield* say(S, ferra, '背后长了九年的耳朵。', { pose: 'talk' });
    yield* S.close(24);
  });

  // ---- the terms
  MV.scene('e7_b_terms', function* (S) {
    S.open('metro', { fade: 30 }); S.bounds(300, 860); S.music('calm'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.12, 1);
    const set = grove(S); shaft(S); glass(S, [425, 436, 447]).crack(2);
    const sen = S.add('sen', { x: 594, face: 1, pose: 'kneel' }), kael = S.add('kael', { x: 447, face: 1 }), ferra = S.add('ferra', { x: 402, face: 1 });
    S.frame([kael, sen], { frames: 0, zmax: 1.7 });
    // Kael does not wait to be introduced
    S.go(kael, 528, 0.9, 'walk'); yield 30; S.go(ferra, 478, 0.75, 'walk'); S.frame([at(478, g), sen], { frames: 130, zmax: 2.1, ease: 'io' });
    while (kael.pose === 'walk' || ferra.pose === 'walk') yield 1; yield 14;
    yield* say(S, ferra, '萨布尔的名单有三行。一行写了他的名字。', { to: sen });
    yield* say(S, ferra, '一行给你。第三行，空着。', { pose: 'talk2' });
    S.shot(sen, 3.4, 0, 6);
    yield* say(S, sen, '空着的不是名字。', { pose: 'kneel', keep: true });
    yield* say(S, sen, '是赢。', { pose: 'kneel', keep: true, cps: 9 });
    S.cut([kael, sen], { zmax: 2.4 });
    yield* say(S, kael, '灯亮了。说好的一刀，我来接。', { pose: 'point' });
    yield* say(S, kael, '接完，跟我去赢。', { pose: 'talk2' });
    yield* rise(S, sen); sen.face = 1; yield 10;
    yield* say(S, sen, '每年都有人说要赢。', {});
    yield* say(S, sen, '去年说这话的，现在在地表扛水桶。', {});
    S.shot(kael, 'mid', 0, 12);
    yield* say(S, kael, '所以你三年不上台？', { pose: 'talk2' });
    yield* say(S, kael, '躲在地底下，砍花？', { pose: 'point' });
    // the turn: he faces them for the first time
    S.shot(sen, 3.4, 0, -6); yield 30; sen.face = -1; S.sfx('swing'); yield 40;
    yield* say(S, sen, '赢我一次。', { cps: 10 });
    yield* say(S, sen, '我就去。', { cps: 10, hold: 20 });
    S.shot(kael, 3.4, 0, 8);
    yield* say(S, kael, '一次？', { pose: 'think' });
    yield* say(S, kael, '这买卖也太便宜了。', { pose: 'cross' });
    S.frame([ferra, kael, sen], { frames: 0, zmax: 2.2, margin: 30 });
    yield* say(S, ferra, '……我去找副担架。', { pose: 'talk2', push: 0 });
    S.go(ferra, 400, 0.85, 'walk'); yield 30;
    S.pose(sen, 'guard'); S.pose(kael, 'guard'); kael.face = 1; S.sfx('charge'); S.aura(kael, GOLD, 40);
    S.frame([kael, sen], { frames: 60, zmax: 2.4, margin: 20 }); fx.spark(kael.x + 8, g - 22, GOLD, 6, 2); yield 50;
    // a gust shakes the tree: the camera rises into the petals and the duel comes out of them
    S.music('cut'); S.sfx('dash'); set.tree.wob = 40; S.camTo(TREE + 6, g - 92, 2.6, 56, 'in'); petalWipe(S, 0, 1, 54); yield 58;
  });

  // (played: the duel he cannot win, js/story/boss-sen.js)

  // ---- after: the lamp is morning
  MV.scene('e7_d_lamp', function* (S) {
    S.open('metro', { fade: 20 }); S.bounds(300, 860); S.music('calm'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.12, 1);
    grove(S); shaft(S);
    const kael = S.add('kael', { x: 532, face: 1, pose: 'kneel' }), sen = S.add('sen', { x: 612, face: -1 }), ferra = S.add('ferra', { x: 404, face: 1, y: g, flat: true });
    S.shot(kael, 3.4, 0, 10); kael.tremble = 1; yield 50; kael.tremble = 0;
    yield* say(S, kael, '再来。', { pose: 'kneel', keep: true, cps: 9 });
    S.cut([kael, sen], { zmax: 2.4 });
    yield* say(S, sen, '你的雷，打中了柱子、地面、树，还有天花板。', {});
    S.shot(sen, 3.4, 0, -6);
    yield* say(S, sen, '就是没打中我。', {});
    S.shot(kael, 3.4, 0, 10);
    yield* say(S, kael, '……天花板也不好打。', { pose: 'kneel', keep: true });
    // he turns his back, then the one word that matters
    S.cut([kael, sen], { zmax: 2.2 }); yield* S.walk(sen, 650, 0.7, 'walk'); S.pose(sen, 'idle'); sen.face = 1; yield 24;
    // he stops, and turns back for the one word
    sen.face = -1; S.shot(sen, 3.4, 0, -10); yield 24;
    yield* say(S, sen, '明天。灯亮的时候来。', { hold: 16 });
    yield* rise(S, kael); kael.face = 1;
    S.go(sen, 800, 0.75, 'walk');
    S.shot(kael, 'mid', 0, 8);
    yield* say(S, kael, '来干嘛？再挨一顿？', { pose: 'talk2' });
    S.frame([kael, sen], { frames: 40, zmax: 1.6 }); yield 50;
    S.go(ferra, 488, 0.85, 'walk'); S.frame([at(488, g), kael], { frames: 90, zmax: 2.4 }); kael.face = -1;
    while (ferra.pose === 'walk') yield 1;
    yield* say(S, ferra, '能挨他一顿，算你走运。', { to: kael, push: 0 });
    S.shot(ferra, 3.4, 0, 8);
    yield* say(S, ferra, '上一个来请他的，连车厢门都没摸着。', { pose: 'point' });
    S.shot(kael, 3.6, 0, -6); S.emote(kael, '?', 40); yield 20;
    yield* say(S, kael, '他刚才……是不是答应教我了？', { pose: 'think' });
    S.shot(ferra, 3.4, 0, 8);
    yield* say(S, ferra, '他说了一个“来”字。', { pose: 'cross' });
    S.cut([ferra, kael], { zmax: 2.5 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin');
    yield* say(S, ferra, '在森恩嘴里，这算一整篇演讲。', { pose: 'cross', hold: 10, push: 0 });
    yield* S.close(24);
  });

  // ---- training under the tree, in three scenes: day one, day four, days seven and nine. In story mode days two and six are
  // played between them (js/story/ch07-train.js)
  MV.scene('e7_e1_post', function* (S) {
    S.open('metro', { fade: 24 }); S.bounds(300, 860); S.music('montage'); let g = S.gy(TREE); S.tint('#1a0a2a', 0.06, 1);
    const set = grove(S); shaft(S);
    const kael = S.add('kael', { x: 664, face: 1 }), sen = S.add('sen', { x: 610, face: 1, pose: 'cross' });
    const rook = S.add('rook', { x: 474, face: 1, pose: 'sit', hidden: true }), fenn = S.add('fenn', { x: 444, face: 1, pose: 'cross', hidden: true });
    // day one: one target
    S.place('樱树下', '第一天', 160);
    S.frame([sen, kael, at(TREE + 150, g)], { frames: 0, zmax: 2.2, margin: 36 }); yield 50;
    yield* say(S, sen, '打它。', { cps: 9 });
    S.shot(kael, 3.4, 0, 6); yield* MV.ep7.aim(S, kael); S.pose(kael, 'cast', 0); S.aura(kael, GOLD, 40); S.sfx('charge'); yield 40;
    S.frame([sen, kael, at(TREE + 240, g)], { frames: 0, zmax: 1.7, margin: 20 });
    S.pose(kael, 'special', 1); kael.face = 1; S.flash('#fff6c8', 6); S.shake(6, 18);
    const hx = kael.x + 8, hy = g - 26;
    S.bolt(hx, hy, TREE + 150, g - 28, GOLD); set.dummy.wob = 40; yield 4;
    S.bolt(hx, hy, TREE + 228, g - 46, GOLD); fx.spark(TREE + 228, g - 46, '#ffd98a', 14, 3); fx.ring(TREE + 228, g - 46, GOLD, 3, 22, 12); S.sfx('explode'); if (set.lamp) set.lamp.hidden = true; yield 4;
    S.bolt(hx, hy, hx + 60, g - 190, GOLD); fx.debris(hx + 50, g - 170, '#6a6a7a', 6); yield 4;
    S.bolt(hx, hy, sen.x + 10, g - 1, GOLD); fx.spark(sen.x + 10, g - 2, GOLD, 10, 2); fx.ring(sen.x + 10, g - 1, GOLD, 2, 16, 10); yield 30;
    S.pose(kael, 'idle');
    // the dummy, still rocking, not a mark on it
    S.camSet(TREE + 150, g - 24, 3.6); set.dummy.wob = 30; yield 40;
    S.shot(sen, 3.4, 0, 2); yield 20;
    yield* say(S, sen, '一个靶子。', { pose: 'cross' });
    S.shot(sen, 4.2, 0, 0);
    yield* say(S, sen, '你打中了四样东西。', { pose: 'cross' });
    S.shot(kael, 3.6, 0, -8); kael.face = -1; S.emote(kael, 'sweat', 40);
    yield* say(S, kael, '买一送三。', { pose: 'talk2' });
    S.shot(sen, 3.6, 0, 8); S.emote(sen, '...', 30); yield 30;
    S.cut([sen, kael], { zmax: 2.5 });
    yield* say(S, sen, '再来。', { pose: 'cross', push: 0 });
    yield* S.close(20);
  });
  MV.scene('e7_e2_count', function* (S) {
    S.open('metro', { fade: 24 }); S.bounds(300, 860); S.music('montage'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.06, 1);
    const set = grove(S); shaft(S);
    const kael = S.add('kael', { x: 664, face: 1 }), sen = S.add('sen', { x: 610, face: 1, pose: 'cross' });
    const rook = S.add('rook', { x: 474, face: 1, pose: 'sit', hidden: true }), fenn = S.add('fenn', { x: 444, face: 1, pose: 'cross', hidden: true });
    // day four: breathing, counting; the brothers have money on it
    S.pose(kael, 'sit'); kael.x = 566; kael.face = 1; sen.x = 664; sen.face = -1; S.pose(sen, 'sit'); rook.hidden = false; fenn.hidden = false;
    // each sitter on a low stone
    [kael, sen, rook].forEach(a => seat(S, a));
    S.frame([kael, sen], { frames: 0, zmax: 2.6, margin: 24 }); S.place('樱树下', '第四天', 160); yield S.fade(0, 20);
    yield 30;
    yield* say(S, sen, '吸气。', { pose: 'sit', keep: true, cps: 8 });
    yield* say(S, sen, '……一。', { pose: 'sit', keep: true, cps: 6 });
    S.shot(kael, 3.4, 0, 4); S.camTo(S.cam.x, S.cam.y + 1, 3.3, 260, 'lin');
    const ck = crackle(S, kael, 12); S.fork(function* () { yield 60; S.emote(kael, 'sweat', 90); kael.tremble = 1; yield 90; kael.tremble = 0; });
    yield* MV.ep7.hold(S, kael, sen);   // (played: hold it in while he counts)
    S.cut([fenn, rook], { zmax: 2.7, margin: 30 });
    yield* say(S, rook, '我们押他撑不过二十。', { pose: 'sit', keep: true });
    yield* say(S, fenn, '十五。', { pose: 'cross', cps: 8 });
    S.shot(sen, 3.4, 0, -6);
    yield* say(S, sen, '……十四。', { pose: 'sit', keep: true, cps: 7 });
    // he goes off like a kettle
    S.kill(ck); S.frame([rook, kael], { frames: 0, zmax: 1.9, margin: 30 }); S.pose(kael, 'rise', 1); yield 8; S.pose(kael, 'shout'); kael.face = -1;
    fx.spark(kael.x, g - 24, GOLD, 18, 3); fx.ring(kael.x, g - 22, GOLD, 4, 30, 14); S.sfx('zap'); S.shake(3, 10); S.emote(rook, '!', 40);
    yield* say(S, kael, '你们拿我下注？！', { pose: 'shout', to: rook });
    S.shot(fenn, 3.4, 0, 6);
    yield* say(S, fenn, '赢了。', { pose: 'cross', cps: 8 });
    S.cut([fenn, rook], { zmax: 2.7, margin: 30 });
    yield* say(S, rook, '我们输了。全体。', { pose: 'sit', keep: true });
    yield* S.close(20);
  });
  MV.scene('e7_e3_point', function* (S) {
    S.open('metro', { fade: 24 }); S.bounds(300, 860); S.music('montage'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.06, 1);
    const set = grove(S); shaft(S);
    const kael = S.add('kael', { x: 664, face: 1 }), sen = S.add('sen', { x: 610, face: 1, pose: 'cross' });
    const rook = S.add('rook', { x: 474, face: 1, pose: 'sit', hidden: true }), fenn = S.add('fenn', { x: 444, face: 1, pose: 'cross', hidden: true });
    // day seven: one point
    kael.x = 586; kael.face = 1; S.pose(kael, 'idle'); sen.x = 664; sen.face = -1; S.pose(sen, 'idle'); rook.x = 426; S.pose(rook, 'sit'); fenn.x = 396; rook.hidden = false; fenn.hidden = false; const stR = seat(S, rook);
    S.frame([kael, sen], { frames: 0, zmax: 2.4 }); S.place('樱树下', '第七天', 160); yield S.fade(0, 20);
    const p = petal(S, 620, g - 60); p.vy = 0.32; S.camTo(S.cam.x, S.cam.y, 2.7, 140, 'lin');
    while (p.y < g - 24) yield 1;
    S.pose(sen, 'a3', 0); yield 4; S.pose(sen, 'a3', 1); S.sfx('swing'); fx.slash(p.x, p.y, -1, 2, PINK, 16); fx.spark(p.x, p.y, '#ffe6ee', 4, 1); p.vy = 0; p.split = 1; S.freeze = 6; yield 14; S.pose(sen, 'a3', 2); yield 16; S.pose(sen, 'idle');
    yield 20;
    yield* say(S, sen, '刀只有一个尖。', {});
    S.shot(sen, 3.2, 0, -3);
    yield* say(S, sen, '你的雷，有一千个尖。', {});
    S.shot(kael, 3.4, 0, 8);
    yield* say(S, kael, '所以……少放一点？', { pose: 'think' });
    S.shot(sen, 3.2, 0, -3);
    yield* say(S, sen, '不。全部。', { cps: 9 });
    yield* say(S, sen, '放进一个尖里。', { hold: 16 });
    S.shot(kael, 3.4, 0, 8);
    yield* say(S, kael, '我爷爷以前常说……雷住在手里，不在天上。', { pose: 'think' });
    S.shot(sen, 3.2, 0, -3);
    yield* say(S, sen, '你爷爷懂刀。', {});
    S.shot(kael, 3.8, 0, 6); S.pose(kael, 'headdown'); S.emote(kael, '...', 50); yield 56; S.pose(kael, 'idle');
    yield* say(S, kael, '他没拿过刀。', { pose: 'talk2' });
    S.shot(sen, 3.2, 0, -3);
    yield* say(S, sen, '他还是懂。', { hold: 10 });
    // first try: it does not stay in the hand
    S.shot(kael, 2.9, 0, 10); S.pose(kael, 'cast', 0); const h1 = hand(S, kael, GOLD); h1.k = 0.4; S.sfx('charge');
    yield* MV.ep7.gather(S, kael, h1, 1);   // (played: all of it into one hand; it will not stay)
    h1.on = 0; kael.tremble = 0; S.blast(kael.x + 9, g - 21, GOLD, 34); S.knock(kael, -20, 12, 20, 'kneel'); yield 40;
    S.cut([fenn, rook, kael], { zmax: 2.0, margin: 26 });
    yield* say(S, rook, '这回他只炸了自己。', { pose: 'sit', keep: true });
    yield* say(S, rook, '进步。', { pose: 'sit', keep: true });
    yield S.fade(1, 20); yield 6;
    // day nine, the lamps going down: it stays
    rook.hidden = true; fenn.hidden = true; stR.hidden = true; kael.x = 650; kael.face = 1; S.pose(kael, 'idle'); sen.x = 470; sen.face = 1; S.tint('#0c0820', 0.3, 1);
    S.frame([kael, at(TREE + 150, g)], { frames: 0, zmax: 2.6, margin: 30 }); S.place('樱树下', '第九天', 160); yield S.fade(0, 20);
    yield 30; S.pose(kael, 'cast', 0); const h2 = hand(S, kael, GOLD); h2.k = 0.3; S.sfx('charge');
    S.shot(kael, 3.6, 70, 10); yield* MV.ep7.gather(S, kael, h2, 2);   // (played: the size of an apple, and it stays)
    yield* say(S, kael, '……它不吵了。', { keep: true, cps: 9 });
    S.go(sen, 604, 0.8, 'walk'); S.frame([at(604, g), kael], { frames: 100, zmax: 2.6 }); while (sen.pose === 'walk') yield 1; yield 10;
    yield* say(S, sen, '不是不吵。', { to: kael });
    yield* say(S, sen, '是全在一个地方吵。', { hold: 10 });
    S.shot(kael, 3.4, 0, -6); kael.face = -1; S.emote(kael, 'spark', 60); yield 70;
    h2.on = 0; yield* S.close(24);
  });

  // ---- the spar: before the petal lands
  MV.scene('e7_f1_spar', function* (S) {
    S.open('metro', { fade: 24 }); S.bounds(300, 860); S.music('tension'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.1, 1);
    const set = grove(S, { noLamp: true }); shaft(S);
    const ferra = S.add('ferra', { x: 338, face: 1 }), rook = S.add('rook', { x: 370, face: 1 }), fenn = S.add('fenn', { x: 402, face: 1, pose: 'cross' });
    const kael = S.add('kael', { x: 458, face: 1 }), sen = S.add('sen', { x: 566, face: -1 });
    S.place('樱树下', '大比前一天', 170);
    S.frame([ferra, kael, sen], { frames: 0, zmax: 1.6, margin: 30 }); S.frame([ferra, kael, sen], { frames: 200, zmax: 1.75, margin: 30, ease: 'lin' }); yield 90;
    S.cut([kael, sen], { zmax: 2.3 });
    yield* say(S, sen, '老规矩。', {});
    yield* say(S, sen, '花落之前。', { hold: 10 });
    // a petal lets go
    const p = petal(S, 564, g - 62); p.glow = 1; S.camSet(564, g - 69, 4.0); S.camTo(565, g - 68, 4.2, 100, 'lin'); p.vy = 0.07; yield 70;
    S.music('battle'); S.pose(kael, 'guard'); S.pose(sen, 'guard');
    S.cut([kael, sen], { zmax: 2.2, margin: 30 }); yield 24;
    yield* S.close(6);
  });
  // (played: the spar, and the one stroke, js/story/boss-sen.js)
  MV.scene('e7_f2_name', function* (S) {
    S.open('metro', { fade: 8, col: '#fff' }); S.bounds(300, 860); S.music('resolve'); const g = S.gy(TREE); S.tint('#1a0a2a', 0.1, 1);
    const set = grove(S, { noLamp: true }); shaft(S);
    const ferra = S.add('ferra', { x: 338, face: 1 }), rook = S.add('rook', { x: 370, face: 1 }), fenn = S.add('fenn', { x: 402, face: 1, pose: 'cross' });
    const kael = S.add('kael', { x: 590, face: 1 }), sen = S.add('sen', { x: 648, face: -1, pose: 'kneeldown' });
    S.frame([kael, sen], { frames: 0, zmax: 2.4 }); yield 24;
    yield* S.say(kael, '花还没落地。', { shot: 'mid', cps: 12, hold: 10 });
    // 7. he names it
    S.shot(sen, 3.2, 0, -3); S.music('resolve'); yield 50;
    yield* say(S, sen, '……穿过去了。', { pose: 'kneeldown', keep: true, cps: 9 });
    yield* say(S, sen, '这一招，叫什么？', { pose: 'kneeldown', keep: true });
    S.shot(kael, 3.4, 0, 8);
    yield* say(S, kael, '还没起名。', { pose: 'talk2' });
    yield* rise(S, sen); sen.face = -1; S.shot(sen, 3.2, 0, -3); yield 30;
    yield* say(S, sen, '雷穿。', { cps: 6, hold: 30 });
    plate(S, '雷穿', '凯尔 · 新招', 150); S.sfx('perfect'); S.flash(GOLD, 8); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 180, 'lin'); yield 186;
    S.cut([ferra, rook, fenn], { zmax: 2.5, margin: 26 }); rook.face = 1;
    S.fork(function* () { yield 70; S.pose(fenn, 'idle'); });
    yield* say(S, rook, '我们早想好了！叫“凯尔大——”', { pose: 'cheer' });
    yield* say(S, fenn, '雷穿。', { pose: 'cross', cps: 8 });
    S.cut([kael, sen], { zmax: 2.5 });
    yield* say(S, sen, '大比，我去。', {});
    yield* say(S, sen, '还差一个。', {});
    yield* say(S, kael, '你认识谁？', { to: sen });
    S.shot(sen, 3.2, 0, -3);
    yield* say(S, sen, '认识一个。比我还难请。', { hold: 12 });
    yield* S.close(24);
  });

  // ---- the third: the water queue the Surface has just taxed
  MV.scene('e7_g_water', function* (S) {
    S.open('market', { fade: 26 }); S.bounds(20, 700); S.music('tension'); const g = S.gy(300); S.tint('#041026', 0.26, 1);
    // the tap at the left end of the street, the queue strung out to the right; the neon of the market kept dim
    const P = S.props([
      ['sign', 100, { text: '深线水站', tc: '#8fd8e0', col: '#1e2a3a', h: 78, z: -1.4 }],
      ['pipe', 74, { w: 96, h: 30, valve: 22, leak: true, z: -1.3 }],
      ['puddle', 66, { w: 34 }],
      ['flag', 96, { col: 'gold', sym: 'surface', z: -0.9 }],
      ['lantern', 300, { hang: true, len: 34, col: 'red', z: -1.2, y: g - 62 }],
      ['sign', 482, { text: '排队', h: 56, fs: 14, neon: true, tc: '#ffe08a', col: '#2a1e3a', z: -1.3 }], ['hanglight', 176, { top: 170, h: 74, z: -1.5 }], ['hanglight', 420, { top: 170, h: 78, z: -1.5 }],
      ['barrel', 610, { col: 'rust', z: -1.2, v: 3 }], ['crate', 640, { n: 2, z: -1.3 }], ['crate', 24, { n: 1, z: 1.2, v: 2 }],
      ['sign', 262, { text: '排队', h: 60, fs: 16, neon: true, tc: '#ffe08a', col: '#2a1e3a', z: -1.3 }]
    ]);
    const flag = P[3];
    buckets(S, [{ x: 58, full: true }, { x: 70 }, { x: 82 }, { x: 368 }, { x: 404, col: '#8a7a6a' }, { x: 436 }, { x: 468, col: '#6a7a8a' }]);
    const enf = S.add('t3', { sheet: 'enforcer', x: 166, face: 1 }), t1 = S.add('t1', { sheet: 'thug', x: 206, face: 1 }), t2 = S.add('t2', { sheet: 'brawler', x: 330, face: 1 });
    const nami = S.add('nami', { x: 356, face: -1 }), q1 = S.add('q1', { sheet: 'kid', x: 392, face: -1, pose: 'headdown' }), q2 = S.add('fumi', { x: 424, face: -1, pose: 'headdown' }), q3 = S.add('bando', { x: 456, face: -1 });
    const kael = S.add('kael', { x: 740, face: -1, y: g, flat: true }), sen = S.add('sen', { x: 776, face: -1, y: g, flat: true });
    const TN = { name: '地表收税人' }, TH = { name: '地表打手' };
    // a key light on the faces at the tap: the tax men under the lamp, the queue under its own
    S.addDraw((c, cx, cy, t) => { for (const a of [enf, t1, t2, nami, q1, q2, q3]) { if (a.hidden || a.alpha < 0.5) continue; art.glow(c, Math.round(a.x - cx), Math.round(a.y - 26 - cy), a === enf ? 16 : 11, a === enf ? '#ffe0b0' : '#d8ecff', a === enf ? 0.42 : 0.18); if (a === enf) art.glow(c, Math.round(a.x - cx), Math.round(a.y - 14 - cy), 26, '#ffb070', 0.22); } }, 1.1);
    // the people in the queue are on her side: attacks never turn toward them
    [q1, q2, q3].forEach(q => { q.team = 'h'; });
    S.place('深线水站', '同一天', 170);
    // the dripping tap and its empty buckets, then along the pipe to the man who now owns it
    S.camSet(62, g - 34, 2.8); S.camTo(150, g - 40, 2.4, 260, 'io'); yield 40;
    yield* say(S, enf, '地表新规矩。', Object.assign({ pose: 'point', shot: false }, TN));
    S.shot(enf, 2.6, 0, 18);
    yield* say(S, enf, '水税，再加三成。', Object.assign({ pose: 'cross' }, TN));
    // two more in the queue: they walk in during the line that hurts
    S.go(kael, 504, 0.8, 'walk'); S.go(sen, 538, 0.8, 'walk');
    S.cut([t1, t2], { zmax: 2.5, margin: 30 });
    yield* say(S, t1, '不服？等你们赢了大比再说。', Object.assign({ pose: 'talk2' }, TH));
    S.emote(t2, 'anger', 30);
    yield* say(S, t2, '哦，忘了。你们从来没赢过。', Object.assign({}, TH));
    while (kael.pose === 'walk' || sen.pose === 'walk') yield 1;
    S.cut([kael, sen], { zmax: 2.6 }); S.emote(kael, 'anger', 60); S.pose(kael, 'cast', 0); fx.spark(kael.x - 6, g - 22, GOLD, 5, 1.2); yield 30;
    kael.face = -1;
    yield* say(S, sen, '看。', { cps: 8 });
    // she has been first in the queue for an hour
    S.shot(nami, 'mid', 0, -10); S.pose(kael, 'idle');
    yield* say(S, nami, '我排了一个钟头。', { to: enf });
    S.shot(enf, 2.6, 0, 18);
    yield* say(S, enf, '那就再排一个钟头。', Object.assign({ pose: 'cross' }, TN));
    S.shot(nami, 3.2, 0, -10);
    yield* say(S, nami, '你们也排。', {});
    S.frame([t2, nami, q1], { frames: 30, zmax: 2.2, margin: 24 }); nami.face = 1; yield 10;
    yield* say(S, nami, '队尾在那边。', { pose: 'talk2', push: 0 }); nami.face = -1;
    S.emote(enf, 'anger', 40); yield 20;
    // the fight: three of them, the biggest last; between the blows, the two at the end of the queue and the queue itself
    S.music('battle'); S.pose(t2, 'guard'); S.pose(t1, 'guard'); S.pose(enf, 'guard');
    S.fork(function* () { while (enf.x > 102) yield 1; flag.hidden = true; fx.debris(flag.x, g - 30, '#e0b84a', 8); fx.spark(flag.x, g - 40, '#ffd98a', 8, 2); S.sfx('heavy'); });
    // 1. the brawler at her elbow: parried and thrown with the cleaver
    yield* MV.ep7.parry(S, nami, t2);   // (played, as Nami: J when he swings)
    yield* S.fight(nami, [t2], { zmax: 2.7, pause: 8 });
    // the two at the end of the queue
    S.cut([kael, sen], { zmax: 2.8, margin: 26 }); kael.face = -1; sen.face = -1; S.pose(kael, 'shock');
    yield* MV.ep7.help(S, kael);
    yield* S.say(kael, '要帮忙吗？', { shot: false, hold: -20 });
    S.pose(kael, 'idle');
    yield* S.say(sen, '帮他们？', { shot: false, cps: 11, hold: -20 });
    // 2. the thug charges from the tap; she answers with the water: a wave along the floor sweeps him back to it
    nami.face = -1; S.frame([t1, nami], { frames: 0, zmax: 2.4, margin: 30 }); S.emote(t1, 'anger', 30); yield 10;
    yield* MV.ep7.wave(S, nami, t1);   // (played: U when he is close)
    S.pose(t1, 'a1', 0); S.pose(nami, 'cast', 0); S.aura(nami, SEA, 24); S.sfx('charge'); yield 10;
    S.pose(nami, 'cast', 1); S.sfx('swing');
    for (let i = 0; i < 6; i++) { const x = nami.x - 16 - i * ((nami.x - t1.x - 12) / 6); fx.slash(x, g - 6 - (i % 2) * 6, -1, 1 + (i % 3), SEA, 22 + i * 2); fx.spark(x, g - 4, '#bfefff', 6, 2.2); if (i % 2 === 0) fx.dust(x, g, 2, -1); yield 3; }
    fx.ring(t1.x, g - 14, SEA, 4, 36, 14); fx.spark(t1.x, g - 18, '#e8fbff', 16, 3.2);
    S.hit(t1, { col: SEA, heavy: true, shake: 6, stop: 9 }); S.knock(t1, -100, 34, 40, 'prone'); yield 46; S.pose(nami, 'idle');
    // the queue sees it
    S.camSet(422, g - 30, 2.8); S.pose(q2, 'idle'); S.pose(q1, 'idle'); S.emote(q1, '!', 50); S.emote(q3, '!', 40); yield 60;
    // 3. the enforcer does not wait: he comes on, pointing; she walks to meet him over the brawler
    S.shot(enf, 2.6, 0, 20); S.pose(enf, 'point'); S.emote(enf, 'anger', 40); yield 26;
    S.go(enf, 188, 0.8, 'walk', 'guard'); t2.z = -0.3; S.go(nami, 234, 1.3, 'walk'); yield 16;
    S.frame([at(188, g), at(234, g)], { frames: 50, zmax: 2.5, ease: 'io' });
    while (enf.pose === 'walk' || nami.pose === 'walk') yield 1;
    nami.face = -1; S.pose(nami, 'guard'); yield 6;
    yield* MV.ep7.blows(S, nami, enf);   // (played: J for her blows, S for his)
    S.frame([nami, enf], { frames: 16, zmax: 2.6 }); yield 18;
    yield* S.fight(nami, [enf], { finisher: 'heavy', zmax: 2.7, start: 2, line: false });
    // the line on both of them: she stands over the man who sold the water
    S.frame([enf, nami], { frames: 0, zmax: 2.6, margin: 26 }); nami.face = -1;
    yield* S.say(nami, '潮水自会讨回所欠。', { shot: false, cps: 13, hold: 10 });
    // they remember the way up
    S.music('calm');
    for (const f of [t2, t1, enf]) S.fork(function* () { yield (f === enf ? 40 : f === t1 ? 20 : 0); S.pose(f, 'rise', 1); yield 12; f.face = -1; yield* S.walk(f, -30, 2.8, 'run'); f.hidden = true; });
    // the two walk up the queue to her while the three run
    kael.z = sen.z = 0.3; S.go(kael, 214, 1.4, 'walk'); S.go(sen, 292, 1.4, 'walk');
    yield 72;
    // she goes back to the tap as if nothing happened
    S.go(nami, 140, 0.7, 'walk');
    S.frame([q1, q3], { frames: 0, zmax: 2.4, margin: 20 }); S.emote(q1, '!', 40); yield 50;
    S.frame([at(140, g), at(292, g)], { frames: 150, zmax: 2.4, ease: 'io' });
    while (kael.pose === 'walk' || sen.pose === 'walk' || nami.pose === 'walk') yield 1; nami.face = 1; kael.face = -1; sen.face = -1; kael.z = sen.z = 0; kael.noAim = nami.noAim = true; yield 14;
    // three-shots and two-shots at a medium distance, a single only on the turns
    const two = (p, q, z) => S.cut([p, q], { zmax: z || 2.6, margin: 26 });
    S.frame([nami, kael, sen], { frames: 0, zmax: 2.4, margin: 26 });
    yield* say(S, sen, '奈美。', { cps: 9, to: nami, push: 0 });
    yield* say(S, nami, '森恩。你带了个吵的来排队。', { to: sen, push: 0 });
    two(nami, kael);
    yield* say(S, kael, '吵的那个。我们见过。', { pose: 'talk' });
    S.shot(nami, 3.6, 0, -8);
    yield* say(S, nami, '记得，风暴小子。', { pose: 'cross', cps: 15 });
    two(nami, kael, 3.0); S.pose(kael, 'headdown');
    yield* say(S, nami, '你在我的水里攥着雷，攥到手心出血。', { pose: 'point', after: 'cross', cps: 15 });
    S.shot(kael, 3.6, 0, 8); S.emote(kael, 'sweat', 40); S.pose(kael, 'headdown'); yield 24; S.pose(kael, 'idle');
    S.shot(nami, 3.8, 0, -6);
    yield* say(S, nami, '后来我听说，旧线那边有盏灯，像烟花一样炸了。', { pose: 'cross', cps: 15 });
    S.shot(kael, 3.4, 0, 6); S.emote(kael, 'sweat', 30);
    yield* say(S, nami, '……两回。', { cps: 8, hold: 6 });
    S.shot(kael, 3.0, 0, 20);
    yield* say(S, kael, '那盏灯先动的手。', { pose: 'talk2' });
    two(kael, sen, 2.7);
    yield* say(S, sen, '大比。我们缺一个。', {});
    // she says no first, and turns her back on them
    S.shot(nami, 3.0, 0, -20); yield 16; nami.face = -1; yield 20;
    yield* say(S, nami, '不去。', { cps: 8 });
    two(nami, kael);
    yield* say(S, kael, '我们会赢。', { pose: 'talk2' });
    yield* say(S, nami, '我缺的是水，不是输。', {});
    S.shot(kael, 3.0, 0, 20);
    yield* say(S, kael, '大比赢了，这口井归谁管？', { pose: 'point' });
    // she looks down the queue before she answers
    nami.face = 1; S.frame([q1, q2, q3], { frames: 0, zmax: 2.6, margin: 20 }); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.04, 90, 'lin'); yield 80;
    S.shot(nami, 3.0, 0, -20); yield 16;
    yield* say(S, nami, '……归赢的人。', {});
    yield* say(S, nami, '去年输了，水少了三成。', {});
    two(nami, kael);
    yield* say(S, nami, '今年再输——', { hold: -20 });
    S.shot(kael, 3.0, 0, 20);
    yield* say(S, kael, '不会。', { cps: 9 });
    two(nami, kael); yield 30;
    yield* say(S, nami, '……行。', { cps: 8 });
    yield* say(S, nami, '输了，你们俩替我排一年的队。', { pose: 'point' });
    S.frame([nami, kael, sen], { frames: 0, zmax: 2.4, margin: 26 });
    yield* say(S, sen, '成交。', { cps: 9, hold: 12, push: 0 });
    // the queue moves again
    S.camSet(436, g - 40, 2.5); S.camTo(426, g - 38, 2.6, 200, 'lin'); S.go(q1, 372, 0.6, 'walk'); yield 20; S.go(q2, 404, 0.6, 'walk'); yield 20; S.go(q3, 436, 0.6, 'walk'); yield 100;
    yield* S.close(24);
  });

  // ---- the night before: three bedrolls
  MV.scene('e7_h_night', function* (S) {
    S.open('metro', { fade: 34 }); S.bounds(300, 860); S.music('home'); const g = S.gy(TREE); S.tint('#060a24', 0.16, 1);
    const gv = grove(S, { noLamp: true, petals: 14 }); gv.dummy.hidden = true; shaft(S, { a: 0.6, col: '190,210,255', sky: true });
    S.props([['campfire', 612, { w: 12, smoke: true }]]);
    // the fire lights the three of them
    S.addDraw((c, cx, cy, t) => { const X = 612 - cx, Y = g - 10 - cy, fl = 0.9 + 0.1 * Math.sin(t * 0.21) * Math.sin(t * 0.07); art.glow(c, X, Y, 92, '#ff9a48', 0.2 * fl); art.glow(c, X, Y + 4, 40, '#ffc070', 0.22 * fl); }, 0.9);
    const nami = S.add('nami', { x: 506, face: 1, pose: 'sit' }); mat(S, nami, '#2a5a7a');
    const kael = S.add('kael', { x: 562, face: 1, pose: 'sit' }); const kbed = mat(S, kael, '#8a3a32');
    const sen = S.add('sen', { x: 672, face: -1, pose: 'sit' }); mat(S, sen, '#6a3a4a');
    // firelight on the faces: a warm wash over each head, brighter on the side toward the fire
    S.addDraw((c, cx, cy, t) => { const fl = 0.9 + 0.1 * Math.sin(t * 0.21) * Math.sin(t * 0.07);
      for (const a of [nami, kael, sen]) { if (a.hidden || a.pose === 'sleep') continue; const sd = a.x < 616 ? 1 : -1, pale = a !== kael, hx = Math.round(a.x + sd * (pale ? 7 : 3) - cx), hy = Math.round(a.y - 21 - cy); art.glow(c, hx, hy, pale ? 8 : 11, '#ff9a48', (pale ? 0.16 : 0.24) * fl); if (!pale) art.glow(c, hx + sd * 2, hy, 5, '#ffd8a0', 0.2 * fl); } }, 1.1);
    const cu = (a, dx, z) => S.shot(a, z || 4.0, 0, dx || 0);
    S.place('樱树下', '大比前夜', 170);
    // establishing: the platform roof broken open over the tree, the fire and the three bedrolls under it
    const hole = sky(S); S.camSet(TREE - 66, g - 100, 1.9); S.camTo(TREE - 58, g - 98, 1.95, 70, 'lin'); yield 70; S.camTo(TREE + 20, g - 46, 2.0, 110, 'io'); yield 110;
    S.cut([kael, nami], { zmax: 2.9, margin: 26 });
    yield* say(S, kael, '从这儿往上看，能看见奥蕾莉亚的灯。', {});
    // what he sees: the hole in the roof, and the sky city's windows far above it
    yield* MV.ep7.look(S, kael);
    S.camSet(hole.x, hole.y - 8, 2.9); S.camTo(hole.x + 1, hole.y - 9, 3.1, 130, 'lin'); yield 120;
    cu(nami, 6);
    yield* say(S, nami, '别看了。', { pose: 'sit', keep: true });
    yield* say(S, nami, '看久了，脖子会以为自己是天空层的。', { pose: 'sit', keep: true });
    cu(kael, -4);
    yield* say(S, kael, '我就是从那上面掉下来的。', { pose: 'sit', keep: true });
    yield* say(S, kael, '脖子早摔明白了。', { pose: 'sit', keep: true });
    S.cut([kael, nami], { zmax: 2.9, margin: 26 });
    yield* say(S, nami, '睡不着，就数浪。', { pose: 'sit', keep: true });
    yield* say(S, kael, '深线哪来的浪？', { pose: 'sit', keep: true });
    cu(nami, 6, 4.2);
    yield* say(S, nami, '所以才要数。', { pose: 'sit', keep: true, hold: 10 });
    // the fire between them
    S.camSet(616, g - 20, 3.6); S.camTo(616, g - 24, 3.9, 90, 'lin'); yield 70;
    // across the fire
    S.frame([kael, sen], { frames: 0, zmax: 2.3, margin: 24 }); yield 16;
    yield* say(S, kael, '森恩。这三年，你为什么不上台？', { to: sen, pose: 'sit', keep: true });
    cu(sen, -4, 4.2); yield 36;
    yield* say(S, sen, '三年前，上过。', { pose: 'sit', keep: true, cps: 7, hold: 20 });
    yield* say(S, sen, '天空层有个女孩。一句歌没唱完，我们三个就下了台。', { pose: 'sit', keep: true, push: 1.08 });
    cu(kael, 4);
    yield* say(S, kael, '……长辫子。冰做的刀。她一喘气，刀就嗡嗡响。', { pose: 'sit', keep: true });
    cu(sen, -4);
    yield* say(S, sen, '你见过她。', { pose: 'sit', keep: true });
    cu(kael, 4);
    yield* say(S, kael, '在论证厅。她把刀架在我脖子上。', { pose: 'sit', keep: true });
    cu(kael, 2, 4.6);
    yield* say(S, kael, '……然后，停了。', { pose: 'sit', keep: true, hold: 10 });
    cu(sen, -4, 4.4);
    yield* say(S, sen, '这一次，我想听完。', { pose: 'sit', keep: true, hold: 20, push: 1.08 });
    S.cut([kael, nami], { zmax: 2.9, margin: 26 });
    yield* say(S, nami, '我只想看他们的脸。', { pose: 'sit', keep: true });
    cu(nami, 6);
    yield* say(S, nami, '天空层赢惯了，不知道输是什么表情。', { pose: 'sit', keep: true });
    cu(kael, -4);
    yield* say(S, kael, '说真的……他们到底恨我们什么？', { pose: 'sit', keep: true });
    cu(nami, 6, 4.2); yield 30;
    yield* say(S, nami, '恨？', { pose: 'sit', keep: true, cps: 8 });
    cu(nami, 4, 4.8);
    yield* say(S, nami, '他们得先低头，才看得见我们。', { pose: 'sit', keep: true, hold: 16, push: 1.08 });
    cu(kael, -4, 4.2);
    yield* say(S, kael, '那明天，就让他们低头。', { pose: 'sit', keep: true, hold: 10 });
    S.frame([kael, sen], { frames: 0, zmax: 2.3, margin: 24 });
    yield* say(S, sen, '睡吧。', { pose: 'sit', keep: true });
    cu(sen, -4);
    yield* say(S, sen, '灯亮了，就是早上。', { pose: 'sit', keep: true, hold: 16 });
    // the fire; the loud one is the first asleep
    S.camTo(612, g - 28, 2.9, 60, 'io'); yield 70;
    kbed.hide(); S.pose(kael, 'sleep'); kael.x = 566; S.bedroll(566, { a: kael, col: '#8a3a32', cover: 0.4, zz: true });
    S.frame([nami, kael, sen], { frames: 90, zmax: 2.1, margin: 14 }); yield 110;
    // a spark in his sleeping hand
    S.shot(kael, 3.2, 40, 0); yield 50; fx.spark(kael.x + 8, g - 8, GOLD, 5, 1.2); S.sfx('zap'); yield 50;
    S.cut([kael, nami], { zmax: 2.6, margin: 30 });
    yield* say(S, nami, '……做梦都带电。', { pose: 'sit', keep: true, hold: 10 });
    S.cut([kael, sen], { zmax: 2.4, margin: 30 });
    yield* say(S, sen, '明天，让他吵个够。', { pose: 'sit', keep: true, hold: 16 });
    // the three of them and the fire, the camera drawing slowly back
    S.shot(kael, 2.5, 0, 8); S.frame([nami, kael, sen], { frames: 180, zmax: 2.1, margin: 14, ease: 'io' }); yield 180;
    // and at the top of the long dark shaft, the lights of Aurelia, small and gold and very far away, not looking down
    S.camSet(hole.x, hole.y - 6, 2.6); S.camTo(hole.x, hole.y - 10, 3.0, 420, 'lin'); yield 90;
    yield* nextCard(S, '大比·上');
    yield* S.close(30);
  });
  // what the played parts use; the jobs inside the scenes are written in js/story/ch07-stage.js
  const wait = function* () { yield 10; };
  MV.ep7 = Object.assign(MV.ep7 || {}, { creep: function* () { }, aim: wait, help: wait, look: wait,
    parry: function* () { }, wave: function* (S, nami, t1) { yield* S.walk(t1, 234, 2.6, 'run'); }, blows: function* (S, nami, enf) { yield* trade(S, nami, enf, 4, { gap: 22, mid: 211, back: 22, endA: 'guard', endB: 'guard' }); },
    hold: function* (S, kael, sen) { yield 70; S.shot(sen, 3.6, 0, -2); yield 50; S.shot(kael, 3.8, 0, 2); yield 30; },
    gather: function* (S, kael, h, n) { if (n === 1) { S.tween(h, { k: 1.8 }, 90, 'in'); S.fork(function* () { yield 40; kael.tremble = 1; }); yield 95; } else { S.tween(h, { k: 1.1 }, 70, 'out'); yield 110; } } },
    { grove, shaft, petal, hand, glass, TREE, PINK, GOLD });
})();
