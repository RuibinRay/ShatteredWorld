'use strict';
// Shattered Worlds — Jun, the Water-Bearer of the Long Stair (The Thorn King). He carries a yoke: a long pole of dark
// ironwood with two pails of black iron on chains, and he fights with it the way it is. Whatever strikes him is caught in
// the pails and has to be given away again: he can split any force into two equal halves, but he cannot keep both.
//   passive the load: blows he takes, guards or catches fill the pails with light in the colour of whoever struck him; the
//           fuller they are, the harder the moves that use them (up to a quarter)
//   U       Pail Swing: he turns once, and both pails go round him on their chains               (power)
//   S+U     Catch and Pour: a pail takes the blow and pours it back as a wave                    (counter)
//   I       Long Stair: nine steps of white light up over the enemy, and the pole comes down from the last one
//   S+I     Set Down: both pails at once; the fuller they are, the wider the shock; it spends the load   (power)
//   W+O     Even Split: a white seam across the ring. It strikes, then lies there for three seconds and cuts the next
//           shot or blow that crosses it in two: one half flies back                             (long range)
//   S+O     Even Form: one blow catches, the next one pours
//   O       Threshold: he floats, the pails are white light, and every skill comes in two equal halves, one from each side
//   W+I     The Even Share: a line divides the screen, everything is weighed, and comes back in one equal blow
// The pole and the pails are not in his sprite (they are longer than a frame): they are drawn over it, through the hand of
// the frame that is shown, and the pails are two weights that really hang there (step).
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, D = SW.data, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, sc, tone } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, sign = Math.sign, hyp = Math.hypot, floor = Math.floor;
  const PW = 13, CH = 7, POLE = 60, HANG = CH + PW * 0.83, HERO = 'jun';   // how wide a pail is, its chain, the pole, from the pole's end to the middle of a pail
  const IRON = ['#0a0d17', '#161c2b', '#252e44', '#3a4662', '#596889', '#8b9cbc', '#d4e0f4'], PALE = ['#3c4cb0', '#7385e0', '#a3b3fa', '#cdd8ff', '#eaf0ff', '#ffffff', '#ffffff'], OWN = ['#1c2478', '#4a5ce0', '#8fa0ff', '#dfe5ff', '#ffffff'];
  const GHOST = ['#3c4cb0', '#7f90ff', '#c2ccff', '#eef1ff', '#ffffff'];

  // ================= the load =================
  const st = p => p.thJ || (p.thJ = { load: 0, see: 0, col: null, a: 1.57, g: 24, d: 1, t: -1, bow: 2, hand: [9, -29], end: [[33, -29], [-27, -29]], pail: [{}, {}], blow: 0, pours: 0, seam: null, back: null, act: null });
  const fill = (p, n) => { const q = st(p), f = TH.foe(p); q.load = max(0, min(100, q.load + n)); if (n > 0 && f && D.heroes[f.hero]) q.col = D.heroes[f.hero].color; };
  const weight = p => 1 + 0.25 * st(p).load / 100;
  // light in the colour of whoever struck him: [dark, deep, main, light, white]; a dark colour is lifted until it glows
  const WT = {}, lum = c => [0.3, 0.59, 0.11].reduce((s, k, i) => s + k * parseInt(c.slice(1 + i * 2, 3 + i * 2), 16), 0);
  const water = c => { if (WT[c]) return WT[c]; let m = c; for (let i = 0; i < 7 && lum(m) < 118; i++) m = tone(m, 1.16); return (WT[c] = [tone(m, 0.3), tone(m, 0.62), m, tone(m, 1.42), '#ffffff']); };
  const lightOf = q => (q.load > 3 && q.col ? water(q.col) : OWN);

  // light that runs like water: columns from a to b along d, H(i) high, dark edge, body, bright crest
  function flood(ctx, x, y, d, a, b, H, cc, t, step) {
    const s = step || 3, C = [], X = (i, w) => (d > 0 ? x + i : x - i - w); for (let i = a; i <= b; i += s) { const h = R(H(i)); if (h > 1) C.push([i, h]); }
    C.forEach(([i, h]) => rect(ctx, cc[0], X(i - 1, s + 2), y - h - 2, s + 2, h + 2)); C.forEach(([i, h]) => { rect(ctx, cc[1], X(i, s), y - h, s, h); rect(ctx, cc[2], X(i, s), y - h, s, max(2, h * (0.64 + 0.12 * sin(i * 0.17 + t * 0.35)))); });
    C.forEach(([i, h]) => { rect(ctx, cc[3], X(i, s), y - h, s, max(2, h * 0.18)); rect(ctx, cc[4], X(i, s), y - h, s, 2); if (h > 12 && h2(i, 5) > 0.66) rect(ctx, cc[3], X(i, 2), y - h * (0.72 - 0.5 * ((t * 0.06 + h2(i, 8)) % 1)), 2, 5); });
  }

  // ================= the pails, the chains, the pole =================
  const TURNS = 24;
  // one pail of hammered iron, W wide, its axis turned by i steps of 15 degrees from straight down. part: 'i' iron, 'w' white
  // light, 's#rrggbb' the light behind its slit, 'm#rrggbb' the light in its mouth
  const pailPic = (W, i, part) => {
    const H = W * 0.98, ry = W * 0.13, r = Math.ceil(W) + 2, a = i / TURNS * PI * 2, ca = cos(a), sa = sin(a), body = part === 'i' || part === 'w', ramp = part === 'w' ? PALE : IRON, big = W >= 22, bw = max(1, W * 0.075), bar = max(0.9, W * 0.05);
    return TH.pic('junpail' + W + '_' + i + part, r * 2, r * 2, c => {
      for (let y = -r; y < r; y++) for (let x = -r; x < r; x++) {
        const X = x + 0.5, Y = y + 0.5, u = X * ca - Y * sa, v = X * sa + Y * ca + H / 2, m = 4 * u * u / (W * W) + v * v / (ry * ry), hw = W / 2 * (1 - 0.15 * c1(v / H)), t = u / hw, e = abs(t) < 1 ? Math.sqrt(1 - t * t) : 0, s = v - ry * e, slit = abs(u) < W * 0.2 && s > H * 0.24 && s < H * 0.72 && e;
        if (!body) { if (part[0] === 's' ? slit : m < 0.6) { c.fillStyle = part.slice(1); c.fillRect(x, y, 1, 1); } continue; }
        let k = -1;
        if (m < 1) k = m > 0.6 ? (v < 0 ? 0.72 : 0.97) : v < 0 && !big ? 0.02 : 0.02 + 0.2 * max(0, -v / ry);
        else if (v < 0) { const w = hyp(u / (W / 2), v / (W * 0.34)); if (abs(w - 1) * W * 0.3 < bar) k = u * ca > 0 ? 0.8 : 0.62; }
        else if (e && s >= 0 && s < H - ry) {
          const L = 0.34 * t * ca + 0.76 * t * sa + 0.55 * e; k = 0.05 + 0.84 * max(0, L); if (abs(t) > 0.8 && L < 0.3) k += 0.24;
          if (big) k += (h2(floor(u / 3.4) + 40, floor(s / 3.1)) - 0.5) * 0.17; if (s > H * 0.74) k -= 0.1;
          for (const b of [0.1, 0.79]) { const q = s - H * b; if (q >= 0 && q < bw) { k += 0.26; if (big && abs(q - bw / 2) < bw * 0.4 && abs(((t + 1) * 2.5) % 1 - 0.5) < 0.16) k = 1; } else if (q >= bw && q < bw + max(1, W * 0.035)) k -= 0.2; }
          if (slit) { const rim = big && (abs(u) > W * 0.2 - max(1, W * 0.03) || s < H * 0.24 + max(1, W * 0.03) || s > H * 0.72 - max(1, W * 0.03)); if (rim) k = 0.86; else { c.fillStyle = part === 'w' ? '#8fa0ff' : '#04060d'; c.fillRect(x, y, 1, 1); continue; } }
        }
        if (k < 0) continue; c.fillStyle = ramp[max(0, min(6, floor(k * 7)))]; c.fillRect(x, y, 1, 1);
      }
    }, { outline: body ? (part === 'w' ? '#1c2478' : '#03040a') : false });
  };
  // a pail hanging from (x, y) in direction a (0 straight down); lv 0-1 how full, cc its light, o.white
  function pail(ctx, x, y, a, W, lv, cc, o) {
    const i = ((R(a / (PI * 2) * TURNS) % TURNS) + TURNS) % TURNS, b = i / TURNS * PI * 2, sa = sin(b), ca = cos(b), H = W * 0.98, cx = x + sin(a) * W * 0.83, cy = y + cos(a) * W * 0.83, t = SW.frame;
    TH.put(ctx, pailPic(W, i, o && o.white ? 'w' : 'i'), cx, cy, 1); if (!(lv > 0.03)) return;
    let lo = -1e9, hi = 1e9; for (const u of [-0.2, 0.2]) for (const s of [0.24, 0.72]) { const Y = -u * W * sa + (s * H + W * 0.12 - H / 2) * ca; lo = max(lo, Y); hi = min(hi, Y); }
    const Y = R(cy + lo - (lo - hi) * min(1, lv / 0.92)), r = R(W * 1.1), part = (y0, h, pic) => { ctx.save(); ctx.beginPath(); ctx.rect(R(cx) - r, y0, r * 2, h); ctx.clip(); TH.put(ctx, pic, cx, cy, 1); ctx.restore(); };
    part(Y, r * 2, pailPic(W, i, 's' + cc[2])); part(Y, max(1, R(W * 0.06)), pailPic(W, i, 's' + cc[4]));
    if (lv > 0.8) {   // full to the brim: it stands in the mouth and flickers over it
      TH.put(ctx, pailPic(W, i, 'm' + cc[2]), cx, cy, 1); const mx = cx - sa * H / 2, my = cy - ca * H / 2; if (ca > 0.3) for (let j = 0; j < 4; j++) { const h = (0.12 + 0.2 * h2(j, t >> 2)) * W; rect(ctx, j & 1 ? cc[3] : cc[2], mx + (h2(j, 3) - 0.5) * W * 0.8, my - h, max(1, R(W * 0.08)), h); }
    }
  }
  function chain(ctx, x0, y0, x1, y1, z, white) {
    const L = hyp(x1 - x0, y1 - y0), n = max(1, R(L / (z * 1.6))), c = white ? ['#3c4cb0', '#ffffff', '#a3b3fa'] : ['#04060d', '#a8b8d6', '#4d5b7c'];
    for (let q = 0; q < 2; q++) for (let i = 0; i <= n; i++) { const u = i / n, X = lerp(x0, x1, u), Y = lerp(y0, y1, u), w = i & 1 ? max(1, z - 1) : z; if (!q) rect(ctx, c[0], X - w / 2 - 1, Y - z / 2 - 1, w + 2, z + 2); else { rect(ctx, c[i & 1 ? 2 : 1], X - w / 2, Y - z / 2, w, z); if (z > 4 && !(i & 1)) rect(ctx, c[0], X - w / 2 + 2, Y - z / 2 + 2, w - 4, z - 4); } }
  }
  // the pole between its two ends, bent by what hangs on it
  function pole(ctx, x0, y0, x1, y1, bow, white) {
    const n = abs(bow) > 0.6 ? 5 : 1, Q = []; for (let i = 0; i <= n; i++) { const u = i / n; Q.push([lerp(x0, x1, u), lerp(y0, y1, u) - bow * 4 * u * (1 - u)]); }
    const c = white ? ['#3c4cb0', '#a3b3fa', '#ffffff'] : ['#10060a', '#6e3020', '#c07848'], L = hyp(x1 - x0, y1 - y0) || 1, dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    [[5, 0, 0], [3, 1, 0], [1, 2, -1]].forEach(([w, k, o]) => { for (let i = 0; i < n; i++) TH.line(ctx, Q[i][0], Q[i][1] + o, Q[i + 1][0], Q[i + 1][1] + o, w, c[k]); });
    for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { const k = min(5, L / 2); TH.line(ctx, x - dx * s, y - dy * s, x + dx * s * k, y + dy * s * k, 5, white ? '#7385e0' : '#6a4210'); TH.line(ctx, x, y, x + dx * s * (k - 1), y + dy * s * (k - 1), 3, white ? '#ffffff' : '#e0a63c'); rect(ctx, white ? '#ffffff' : '#fff2b8', x + dx * s, y + dy * s - 1, 2, 1); }
    const m = Q[n >> 1], m2 = Q[(n >> 1) + 1] || Q[n]; if (L > 40) for (let i = 0; i < 4; i++) { const u = (n > 1 ? 0.5 : 0.5) + (i - 1.5) * 0.12, X = n > 1 ? lerp(m[0], m2[0], u + 0) : lerp(x0, x1, 0.5 + (i - 1.5) * 0.045), Y = n > 1 ? lerp(m[1], m2[1], u) : lerp(y0, y1, 0.5 + (i - 1.5) * 0.045); rect(ctx, i & 1 ? '#5a6280' : '#aab2c8', X - 1, Y - 1, 2, 3); }
  }

  // ================= his hand, in every frame of every sheet =================
  // the weapon of his rig draws nothing; painted once onto a context that is not there, it tells where the hand is and how it holds
  const NOWHERE = new Proxy({}, { get: () => () => 0, set: () => true }), HANDS = new WeakMap(), NAMES = new WeakMap(); let got = null;
  art.WEAPONS.junpole = { len: 30, w: 3, col: '#6e3020', hilt: '#c8a468' }; (art.WEAPON_DRAW = art.WEAPON_DRAW || {}).junpole = (x, wx, wy, a) => { if (x === NOWHERE) got = [wx, wy, a]; };
  const handOf = q => { const s = q.s, z = s.job; let m = HANDS.get(s); if (!m) HANDS.set(s, m = {}); if (!m[q.f]) { got = null; try { z.paint(NOWHERE, q.f); } catch (e) { got = null; } m[q.f] = got ? [got[0] - s.ox, got[1] - s.oy, got[2]] : [9, -29, 1.57]; } return m[q.f]; };
  const nameOf = q => { let m = NAMES.get(q.s); if (!m) { m = {}; for (const k in q.s.anims) q.s.anims[k].forEach((f, i) => { m[f] = [k, i]; }); NAMES.set(q.s, m); } return m[q.f] || ['idle', 0]; };
  // stances of his own: the yoke lies on his shoulder and one hand holds it there; he strikes with the pole
  const A9 = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, wp) => { const o = { lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk }; if (wp !== undefined) o.wp = wp; return o; };
  const mixP = (a, b, t) => { const o = {}; Object.keys(a).forEach(k => { o[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? lerp(a[k], b[k], t) : a[k]; }); return o; };
  const MOVES = {
    idle: [A9(2, 62, 78, -12, 20, 11, 8, -10, 6), A9(3, 63, 77, -10, 22, 13, 12, -11, 9)], guard: [A9(-5, 72, 48, 50, 84, 28, 32, -26, 24, 54)],
    b1: [A9(-7, 165, 20, 150, 30, 20, 12, -20, 10, -15), A9(18, 62, 6, 40, 20, 36, 26, -28, 8, 20), A9(11, 48, 14, 20, 30, 27, 16, -20, 8, 14)],
    b2: [A9(14, 10, 30, 40, 30, 28, 26, -22, 14, 0), A9(-5, 126, 8, -20, 30, 28, 14, -24, 6, 8), A9(0, 138, 14, -20, 40, 20, 12, -18, 8, 0)],
    b3: [A9(-7, 40, 110, 30, 100, 16, 12, -14, 12, -60), A9(21, 90, 0, 70, 10, 42, 20, -34, 4, 0), A9(12, 70, 24, 30, 40, 28, 16, -22, 8, -4)],
    b4: [A9(-12, 176, 14, 165, 30, 26, 28, -24, 22, -10), A9(30, 48, 4, 70, 0, 42, 30, -36, 6, 26), A9(17, 42, 14, 44, 30, 31, 18, -25, 8, 28)],
    special: [A9(-4, 84, 30, -58, -30, 28, 28, -24, 22, -20), A9(5, 97, 4, -97, -6, 32, 28, -30, 18, -10), A9(4, 84, 30, -58, -30, 26, 20, -22, 14, -20)], charge: [A9(0, 62, 78, -10, 40, 32, 38, -28, 34), A9(-1, 63, 77, -9, 42, 33, 40, -29, 36)]
  };
  const own = PS => { const o = Object.assign({}, MOVES); ['run', 'jump', 'fall', 'dash', 'land', 'turn'].forEach(k => { if (PS[k]) o[k] = PS[k].map(p => Object.assign({}, p, { aF: 62, aFe: 78, lean: k === 'run' ? p.lean - 4 : p.lean })); }); ['b1', 'b2', 'b3', 'b4', 'special'].forEach(k => { const f = o[k]; o[k + '~'] = [mixP(f[0], f[1], 0.55), mixP(f[1], f[2], 0.45)]; }); return o; };
  const _bake = art.bake; art.bake = function (id) {   // (whoever bakes him: the kit, js/clan-poses.js, js/anim2.js)
    const PS = art.POSES; if (!/^jun(_aw)?\+?$/.test(id) || !PS) return _bake.apply(this, arguments); const mine = own(PS), was = {}; for (const k in mine) { was[k] = PS[k]; PS[k] = mine[k]; }
    try { return _bake.apply(this, arguments); } finally { for (const k in was) { if (was[k]) PS[k] = was[k]; else delete PS[k]; } }
  };

  // ================= how it all hangs =================
  const CARRY = /^(idle|run|jump|fall|dash|land|turn|climb|cling|charge|getup)/;
  function step(p, q, fr) {   // one tick: the pole goes where the hand holds it, the pails are pulled after it and swing
    const [an, i] = nameOf(fr), h = handOf(fr), d = p.face, up = /^(cheer|win)/.test(an), flat = /^(down|tumble)/.test(an); let ta = h[2], tg = 36;
    if (up) { ta = PI / 2; tg = POLE / 2; } else if (flat) { ta = PI / 2 + 0.1; tg = 30; }
    else if (CARRY.test(an)) { ta = PI / 2 + max(-0.3, min(0.3, -(p.vy || 0) * 0.04)) - (an === 'dash' ? 0.26 : 0) + (an === 'run' ? sin(i * PI / 2) * 0.05 : sin((p.t || 0) * 0.045) * 0.02); tg = 24; }
    if (d !== q.d) { q.d = d; q.pail.reverse(); }
    const da = ((ta - q.a + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; q.a += max(-1.05, min(1.05, da * 0.78)); q.g += (tg - q.g) * 0.34; q.bow += ((CARRY.test(an) || up ? 2.4 + max(-1.6, min(2.6, (p.vy || 0) * 0.3)) : 0.8) - q.bow) * 0.4;
    const sx = sin(q.a), sy = cos(q.a); q.hand = [d * h[0], h[1]]; q.end = [[d * (h[0] + sx * q.g), h[1] + sy * q.g + q.bow * 0.5], [d * (h[0] - sx * (POLE - q.g)), h[1] - sy * (POLE - q.g) + q.bow * 0.5]];
    q.pail.forEach((b, j) => {
      const ex = p.x + q.end[j][0], ey = p.y + q.end[j][1]; if (b.x === undefined || hyp(b.x - ex, b.y - ey) > 74) { b.x = ex; b.y = ey + HANG; b.vx = b.vy = 0; }
      b.vx *= 0.972; b.vy = b.vy * 0.972 + 0.36 * (p.awakeT > 0 ? 0.55 : 1); if (b.y < ey - 5) b.vx += (abs(b.vx) > 0.4 ? sign(b.vx) : sign(b.x - ex || -d)) * 0.5;   // a chain cannot hold a pail up: it tips off to one side
      let x = b.x + b.vx, y = b.y + b.vy; const l = hyp(x - ex, y - ey) || 1, k = max(HANG * 0.86, min(HANG, l)) / l; x = ex + (x - ex) * k; y = ey + (y - ey) * k;
      if (p.onGround && y > p.y - PW * 0.47) { y = p.y - PW * 0.47; b.vx *= 0.7; } b.vx = max(-10, min(10, x - b.x)); b.vy = max(-10, min(10, y - b.y)); b.x = x; b.y = y;
    });
  }
  // the yoke with (x, y) at his feet; m -1: mirrored; hide: how many pails are elsewhere (1 the front one, 2 both and the pole)
  function yoke(ctx, p, q, x, y, m, white, hide) {
    if (hide > 1) return; const cc = q.col ? water(q.col) : OWN, E = q.end, lv = q.see / 100;
    for (let i = 1; i >= hide; i--) { const b = q.pail[i], ex = x + E[i][0] * m, ey = y + E[i][1], a = Math.atan2((b.x - p.x - E[i][0]) * m, b.y - p.y - E[i][1]), ax = ex + sin(a) * CH, ay = ey + cos(a) * CH; chain(ctx, ex, ey, ax, ay, 2, white); pail(ctx, ax, ay, a, PW, lv, cc, { white }); }
    pole(ctx, x + E[1][0] * m, y + E[1][1], x + E[0][0] * m, y + E[0][1], q.bow, white); const hx = x + q.hand[0] * m, hy = y + q.hand[1]; rect(ctx, white ? '#1c2478' : '#140a08', hx - 2, hy - 2, 5, 5); rect(ctx, white ? '#ffffff' : '#c08458', hx - 1, hy - 1, 3, 3);
  }

  // ================= what he does with it: three big pictures that replace the small ones =================
  const SPIN0 = 5, SPIN1 = 17, SWN = 25;
  const theta = t => (t < SPIN0 ? -0.45 * ease(t / SPIN0) : t < SPIN1 ? lerp(-0.45, PI * 2, (t - SPIN0) / (SPIN1 - SPIN0)) : PI * 2), ext = t => (t < 2 ? 0 : t < 8 ? ease((t - 2) / 6) : t < SPIN1 ? 1 : 1 - ease((t - SPIN1) / (SWN - SPIN1)));
  const ring = (f, k, up) => { const c = cos(f), n = -sin(f); return [c * (28 + 38 * k), -28 + n * (3 + 15 * k) + 18 * (1 - k) + 6 * k - (up ? c * 26 * k : 0), n]; };
  const SMEAR = ['#1a2256', '#5a6ee8', '#eef1ff'], SMEARW = ['#4a5ce0', '#a3b3fa', '#ffffff'];
  const ACT = {
    // Pail Swing: the yoke lies across his shoulders, he turns once, and the pails fly out on their chains
    swing(ctx, p, q, A, t, x, y, d, near, white) {
      t = min(SWN, t); const k = ext(t), f0 = theta(t), cc = q.col ? water(q.col) : OWN, lv = q.see / 100, S = white ? SMEARW : SMEAR, core = q.load > 25 && !white ? cc[2] : S[2];
      for (const i of [0, 1]) {
        const f = f0 + i * PI, len = t > SPIN0 && t < SPIN1 + 4 ? 1.25 * min(1, (t - SPIN0) / 4) * (t > SPIN1 ? 1 - (t - SPIN1) / 4 : 1) : 0;
        if (len > 0.05) for (let c = 0; c < 3; c++) for (let j = 26; j >= 1; j--) { const u = j / 26, [X, Y, n] = ring(f - len * u, k, A.up); if ((n >= 0) !== near) continue; const h = (22 + 11 * n) * (1 - u * u) * (1 - c * 0.3) + 1; rect(ctx, c === 2 ? core : S[c], x + d * X - 2, y + Y + 2 - h / 2 + c, 4, h); }
        const [X, Y, n] = ring(f, k, A.up); if ((n >= 0) !== near) continue; const W = 14 + 2 * R(k * (4.5 + 3.6 * n)), a = d * cos(f) * 1.42 * k, ax = x + d * X - sin(a) * W * 0.83, ay = y + Y - cos(a) * W * 0.83, ex = x + d * cos(f) * 28, ey = y - 30 + n * 3 - (A.up ? cos(f) * 12 * k : 0);
        chain(ctx, ex, ey, ax, ay, W > 20 ? 3 : 2, white); pail(ctx, ax, ay, a, W, lv, cc, { white });
      }
      if (near) { const c = cos(f0), n = -sin(f0), u = A.up ? 12 * k * c : 0; pole(ctx, x - d * c * 29, y - 30 - n * 3 + u, x + d * c * 29, y - 30 + n * 3 - u, 0, white); }
    },
    // Set Down: up over his head, and down
    slam(ctx, p, q, A, t, x, y, d, near, white) {
      if (!near) return; const e = A.hit === null ? -1 : p.t - A.hit, up = ease(t / 10), dn = e >= 0 ? 1 : inn((t - SLT + 4) / 4), back = e > 12 ? ease((e - 12) / 10) : 0, W = 14 + 6 * R(5 * min(1, t / 9) * (1 - back)), S = white ? SMEARW : SMEAR, lv = e >= 0 ? A.load / 100 * (1 - c1(e / 8)) : A.load / 100, py = y + (dn > 0 ? lerp(-50, -31, dn) : lerp(-30, -50, up)), sh = e >= 0 && e < 4 ? (e & 1 ? 1 : -1) : 0;
      for (const s of [-1, 1]) {
        const a0 = s * 2.45 * up, L = 8 + W * 0.83, X0 = s * 27 + sin(a0) * L, Y0 = py - y + cos(a0) * L, X1 = s * lerp(37, 27, back), Y1 = -W * 0.5 - back * 8, X = lerp(X0, X1, dn), Y = lerp(Y0, Y1, dn) + sh, a = a0 * (1 - dn);
        if (dn > 0 && e < 3) for (let j = 0; j < 7; j++) { const h = (34 + 40 * h2(j, 3)) * (e < 0 ? dn : 1 - e / 3); rect(ctx, S[j % 3], x + X - W / 2 + (j + 0.5) * W / 7 - 1, y + Y - W * 0.5 - h, 3, h); }
        const ax = x + X - sin(a) * W * 0.83, ay = y + Y - cos(a) * W * 0.83; chain(ctx, x + s * 27, py, ax, ay, W > 24 ? 4 : 3, white); pail(ctx, ax, ay, a, W, lv, A.cc, { white: white || (e >= 0 && e < 2) });
      }
      pole(ctx, x - 29, py, x + 29, py, dn > 0 && e < 6 ? -5 + max(0, e) : 3, white); for (const s of [-1, 1]) { rect(ctx, '#140a08', x + s * 9 - 2, py - 2, 5, 5); rect(ctx, white ? '#ffffff' : '#c08458', x + s * 9 - 1, py - 1, 3, 3); }
    },
    // Catch and Pour: a pail comes up in front of him with its mouth to the enemy
    bowl(ctx, p, q, A, t, x, y, d, near, white) {
      if (!near) return; const g = A.got ? p.t - A.got : -1, k = g > 15 ? 1 - ease((g - 15) / 8) : t < 5 ? ease(t / 5) : g < 0 && t > 21 ? 1 - ease((t - 21) / 5) : 1, W = 13 + 7 * R(k * 3), tip = g < 2 ? 0 : g < 13 ? ease((g - 2) / 4) : 1 - ease((g - 13) / 6), a = -d * (k * PI / 2 + tip * 0.5), kick = g >= 0 && g < 6 ? 6 - g : 0, cx = x + d * (31 - 6 * k - kick * 2 + tip * 3), cy = y - 16 - 8 * k - tip * 5, cc = q.col ? water(q.col) : OWN;
      const E = q.end[0]; chain(ctx, x + E[0] * (d === p.face ? 1 : -1), y + E[1], cx - sin(a) * W * 0.4, cy - W * 0.5, 3, white); pail(ctx, cx - sin(a) * W * 0.83, cy - cos(a) * W * 0.83, a, W, g >= 0 ? 0.95 : max(q.see / 100, 0.1), cc, { white: white || (g >= 0 && g < 2) });
      if (k > 0.9 && g < 0) for (let i = 0; i < 7; i++) { const u = ((p.t * 0.07 + h2(i, 4)) % 1), r = (1 - u) * 34, b = (h2(i, 6) - 0.5) * 2.1; rect(ctx, i & 1 ? cc[3] : cc[2], cx + d * (W * 0.45 + cos(b) * r), cy + sin(b) * r * 0.8, max(1, 5 * (1 - u)), 1); }   // the air is drawn into it
    }
  };
  const HIDE = { swing: 2, slam: 2, bowl: 1 };
  const acting = (p, q) => { const A = q.act; if (!A) return null; if (p.state === 'cast' || (A.got && p.t - A.got < 24)) A.seen = p.t; if (p.t < A.t0 || p.t - A.t0 > A.n || p.t - (A.seen || A.t0) > (A.k === 'bowl' ? 6 : 2)) { q.act = null; return null; } return A; };
  const drawAct = (ctx, p, q, x, y, d, near, white) => { const A = acting(p, q); if (A) ACT[A.k](ctx, p, q, A, p.t - A.t0, x, y, d, near, white); return A; };
  const draw = {
    before(ctx, p, x, y) {
      const q = st(p), w = p.awakeT > 0; if (p.modeT > 0) {   // Even Form: two halves of one ring under him, never level for long
        const b = sin((p.t || 0) * 0.07) * 2.4, c = q.col ? water(q.col) : OWN; for (const s of [-1, 1]) { const C = s > 0 ? '#ffffff' : c[2], K = s > 0 ? '#8fa0ff' : c[1]; for (let i = 0; i <= 26; i++) { const a = (i / 26 - 0.5) * PI * 0.92, X = x + s * (3 + cos(a) * 25), Y = y - 1 + sin(a) * 7 + s * b; rect(ctx, K, X - 1, Y, 3, 2); rect(ctx, C, X - 1, Y, 2, 1); } }
      }
      drawAct(ctx, p, q, x, y, p.face, false, w);
    },
    after(ctx, p, x, y) {
      const q = st(p), fr = p.thFrame, w = p.awakeT > 0; if (!fr || !fr.s || !fr.s.job) return; let n = q.t < 0 || p.t < q.t ? 1 : min(4, p.t - q.t); if (p.t < q.t) q.pail = [{}, {}]; q.t = p.t; while (n-- > 0) { step(p, q, fr); q.see += (q.load - q.see) * 0.14; }
      if (p.thHide > 0 || (p.invuln > 0 && floor(p.invuln / 3) % 2)) return; const A = acting(p, q); yoke(ctx, p, q, x, y, 1, w, A ? HIDE[A.k] : 0); drawAct(ctx, p, q, x, y, p.face, true, w);
      if (w) for (let i = 0; i < 5; i++) { const u = ((p.t || 0) * 0.017 + i / 5) % 1; rect(ctx, i & 1 ? '#ffffff' : '#8fa0ff', x + (h2(i, 2) - 0.5) * 44, y - 2 - u * 52, 1, 2 + (i & 1)); }
    }
  };

  // ================= two equal halves =================
  // in the Threshold every skill is done twice: by him, and by his other half beyond the enemy. x(): where that one stands
  const halves = (p, z, ax) => { const L = [{ m: 1, k: 1, d: p.face, x: () => p.x }]; if (p.awakeT > 0) { L[0].k = 0.58; L.push({ m: -1, k: 0.58, d: -p.face, x: () => SW.clamp(2 * ax - p.x, 16, z.pw - 16) }); } return L; };
  const axis = (p, z, far) => { const e = TH.near(p, z, 260); return e ? e.x : p.x + p.face * (far || 70); };
  const other = (p, z, H, n) => { const o = H[1]; if (!o) return; show(z, o.x(), p.y, n, (ctx, sx, sy, t) => {
    const s = TH.snap(p), q = st(p); if (!s) return; ctx.globalAlpha = c1(min(t / 3, (n - t) / 5)); const A = drawAct(ctx, p, q, sx, sy, -p.face, false, true); TH.stamp(ctx, s, sx, sy, GHOST, { d: -p.face }); yoke(ctx, p, q, sx, sy, -1, true, A ? HIDE[A.k] : 0); drawAct(ctx, p, q, sx, sy, -p.face, true, true);
  }, { tick(v) { v.x = o.x(); v.y = p.y; }, while: v => p.state === 'cast' || v.t < 2 }); };
  const floorAt = (z, x, y) => { let g = floor(N.floorY(z, x, y - 2)); for (let i = 0; i < 4 && !z.hit(x - 2, g, 4, 1, true); i++) g++; return g; };
  const awayFrom = (z, x) => { const e = z.ents[0]; return e && e.x < x ? -1 : 1; };

  // ================= Pail Swing =================
  function swing(p, z, dmg, up) {
    const q = st(p), k = weight(p), H = halves(p, z, axis(p, z, 60)), sets = H.map(() => [new Set(), new Set()]); q.act = { k: 'swing', t0: p.t, n: SWN + 2, up }; sfx('charge'); other(p, z, H, SWN + 1);
    z.shots.push(new N.Drive(p, SWN, t => {
      p.vx *= 0.7; if (!p.onGround) p.vy = min(p.vy, 0.6); p.pose = ['special', t < SPIN0 ? 0 : t < SPIN1 + 2 ? 1 : 2]; if (t === SPIN0 || t === SPIN0 + 6) sfx('swing');
      // the second pail comes round to the front first, the first one half a turn later; whoever stands behind him meets them the other way round
      H.forEach((o, i) => { for (const n of [0, 1]) for (const back of [0, 1]) { const T = n === back ? SPIN0 + 5 : SPIN0 + 10; if (t < T || t > T + 2) continue; const s = o.d * (back ? -1 : 1), x = o.x(), w = back ? 62 : 74; if (N.hit(s > 0 ? x - 6 : x - w + 6, p.y - (up ? 84 : 50), w, up ? 62 : 48, max(1, R(dmg * 0.5 * k * o.k)), { hitSet: sets[i][n], kx: s * (n ? 2 : 4.6), ky: n ? -1.6 : -2.8, stun: 30, heavy: true, srcX: x })) { const e = z.ents[0], X = e ? e.x : x + s * 50, Y = e ? e.y - 20 : p.y - 22, cc = lightOf(q); sfx('heavy'); sfx('block'); fx.shake(5, 8); burst(z, X, Y, { r: 20 + 8 * k, n: 11, cols: [cc[1], cc[3], '#ffffff'], life: 16, chip: 'line' }); G.hitstop = max(G.hitstop, 4); } } });
    }));
  }

  // ================= Catch and Pour =================
  // the breaker at the head of the wave: light that stands up like water and curls over. Its foot is at (0, 0), it runs to the right
  const LIP = [[-44, -47], [-30, -60], [-14, -71], [4, -76], [20, -72], [32, -61], [37, -49], [34, -38]], lipAt = u => { const q = u * (LIP.length - 1), i = min(LIP.length - 2, floor(q)), f = q - i; return [lerp(LIP[i][0], LIP[i + 1][0], f), lerp(LIP[i][1], LIP[i + 1][1], f), Math.atan2(LIP[i + 1][1] - LIP[i][1], LIP[i + 1][0] - LIP[i][0])]; };
  const under = (x, y) => lerp(((x + 92) * 73 + (y - 3) * 80) / 108, 43 - hyp(x - 13, y + 34), c1((x + 30) / 26));   // how deep below the back of the wave
  const breaker = (cc, i) => sc('junbreaker' + cc[2] + i, 180, 104, 104, 92, S => {
    const k = [0.55, 0.78, 1][i]; S.scale(k, k); const m = { kind: 'plain', len: 5, amp: 0, ramp: [cc[0], TH.mix(cc[0], cc[1], 0.55), cc[1], TH.mix(cc[1], cc[2], 0.6), cc[2], cc[3], TH.mix(cc[3], '#ffffff', 0.6)] }, foam = { kind: 'plain', len: 4, amp: 0, ramp: [cc[2], cc[3], TH.mix(cc[3], '#ffffff', 0.55), '#ffffff', '#ffffff', '#ffffff', '#ffffff'] };
    S.group(m, { sm: 0, sd: 3, pat: (x, y) => -0.46 + (sin(hyp(x - 24, y + 40) * 0.95) > 0.55 ? 0.2 : 0) }, () => S.slab([[-8, 2], [-13, -24], [-8, -46], [6, -56], [24, -54], [30, -42], [21, -26], [13, -10], [9, 2]], 3, 3));   // the hollow under the lip
    S.group(m, { sm: 5, z: 5, sd: 5, pat: (x, y) => { const q = under(x, y), w = sin(q * 0.62 + 0.5 * sin(x * 0.07)); return 0.2 - q * 0.017 + (w > 0.72 ? 0.26 : w < -0.8 ? -0.2 : 0); } }, () => { S.slab([[-92, 3], [-80, -8], [-66, -19], [-54, -31], [-42, -46], [-28, -60], [-12, -70], [6, -74], [22, -69], [33, -58], [36, -46], [33, -38], [27, -46], [17, -52], [7, -51], [-1, -44], [-5, -33], [-5, -20], [-1, -8], [7, 3]], 14, 11); S.cap(-24, -58, 6, 4, -66, 7); S.cap(4, -66, 7, 26, -58, 5); S.cap(26, -58, 5, 34, -44, 2.4); });
    S.group(foam, { sm: 1.4, z: 12, sd: 7 }, () => {
      for (let j = 0; j < 19; j++) { const u = j / 18, [x, y, t] = lipAt(u), r = 1.6 + 2.6 * h2(j, 1) * (0.5 + u * 0.6), a = t + lerp(-0.7, 0.35, u) + (h2(j, 4) - 0.5) * 0.7, l = 4 + (5 + 9 * u) * h2(j, 2); S.ell(x, y, r * 1.4, r, t); S.cap(x, y, r * 0.8, x + cos(a) * l * 0.6, y + sin(a) * l * 0.6, r * 0.6); S.cap(x + cos(a) * l * 0.6, y + sin(a) * l * 0.6, r * 0.6, x + cos(a + 0.6) * l, y + sin(a + 0.6) * l, 0.6); }   // claws of foam
      for (let j = 0; j < 9; j++) { const x = -88 + j * 14 + 5 * h2(j, 6), r = 1.6 + 2.6 * h2(j, 7) + (j > 5 ? 1.5 : 0); if (x < -20 || x > -14) S.ell(x, 1 - r * 0.4, r * 1.7, r, 0); }
    });
  }, { edge: cc[0] });
  // the wave: out of the mouth of the pail, down to the floor, and up over whoever stands there
  function wave(z, x0, y, d, X, dmg, cc, e, wait) {
    const L = max(34, abs(X - x0)), sp = max(8, L / 12), T = Math.ceil((L - 14) / sp), n = T + 26;
    show(z, x0, y, n + wait, (ctx, sx, sy, t) => {
      t -= wait; if (t < 0) return; const f = min(t, T + 2) * sp + 4, k = c1((t - T - 3) / 19), low = 1 - ease(k), big = min(1, 0.4 + t * 0.1), i = big < 0.6 ? 0 : big < 0.9 ? 1 : 2, tail = f - [40, 58, 78][i];
      flood(ctx, sx, sy + 1, d, 14, tail, j => (15 + 2.5 * sin(j * 0.2 - t * 0.8)) * low, cc, t, 4);
      if (t < T + 9) for (let c = 0; c < 4; c++) for (let j = 0; j < 13; j++) { const u = j / 12; if (u > t / 3) break; const w = ([17, 13, 9, 4][c] - u * 3) * (t > T + 3 ? 1 - (t - T - 3) / 6 : 1), px = sx + d * (u * 30 - 4), py = sy - 29 * (1 - u * u); if (w >= 1) rect(ctx, cc[c === 3 ? 4 : c], px - w / 2, py - w / 2 - (c === 3 ? 3 : 0), w, w); }
      TH.blit(ctx, breaker(cc, i), sx + d * f, sy + 1, d, 1, 1, max(0.1, low));
      for (let j = 0; j < 14; j++) { const s = (t * 0.9 + j * 3.1) % 11, vx = 2.4 + 3 * h2(j, 2), px = sx + d * (f + 24 + vx * s * 0.7), py = sy - (52 + 16 * h2(j, 5)) * big * low - (1.6 + 2 * h2(j, 8)) * s + 0.22 * s * s; if (py < sy && k < 0.8) rect(ctx, j & 1 ? '#ffffff' : cc[3], px, py, j % 3 ? 2 : 3, j % 3 ? 2 : 3); }
    }, { hurts: true, tick(v) { const t = v.t - wait; if (t === 1) sfx('shoot'); if (t === T && e) { if (N.hurt(e, dmg, { kx: d * 5.4, ky: -3.4, stun: 40, heavy: true, srcX: x0 })) { sfx('explode'); sfx('heavy'); fx.shake(8, 12); G.hitstop = max(G.hitstop, 4); burst(z, e.x, e.y - 22, { r: 28, n: 14, cols: [cc[1], cc[3], '#ffffff'], life: 20 }); } } } });
  }
  function pour(p, z, dmg) {
    const q = st(p); sfx('move'); const A = q.act = { k: 'bowl', t0: p.t, n: 70, got: 0 };
    TH.stance(p, z, { n: 26, pose: ['guard', 0], answer(a, zz, e, atk) {
      const c = atk && atk.dmg > 0 ? atk.dmg : 0; fill(a, c * 0.9); const cc = lightOf(q), n = max(dmg, min(dmg * 1.6, c * (a.awakeT > 0 ? 1.12 : 0.8))), H = halves(a, zz, e ? e.x : a.x + a.face * 60); q.act = A; A.got = max(1, a.t); fx.shake(4, 6); sfx('heavy'); a.pose = null; N.pose(a, 'cast', 1, 16);
      H.forEach((o, i) => { const x = o.x(); wave(zz, x + o.d * 24, a.y, o.d, e ? e.x : x + o.d * 120, max(1, R(n * o.k)), cc, e, 2 + i * 3); if (i) show(zz, x, a.y, 26, (ctx, sx, sy, t) => { ctx.globalAlpha = c1(min(t / 3, (26 - t) / 6)); const s = TH.snap(a); TH.stamp(ctx, s, sx, sy, GHOST, { d: o.d }); pail(ctx, sx + o.d * 52, sy - 24, -o.d * PI / 2, 34, 1, cc, { white: true }); }); });
    } });
  }

  // ================= Long Stair =================
  const STEPS = 9, UP = 22, HIGH = 86;
  function tread(ctx, x, y, w, a, c) {   // one step of white light
    if (w < 2) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * a; rect(ctx, '#1a2270', x - w / 2 - 1, y - 1, w + 2, 9); rect(ctx, '#ffffff', x - w / 2, y, w, 3); rect(ctx, '#c2ccff', x - w / 2, y + 3, w, 2); rect(ctx, c || '#6a7cf0', x - w / 2, y + 5, w, 2);
    for (let i = 0; i < 4; i++) rect(ctx, '#8fa0ff', x - w / 2 + 2 + i * (w - 4) / 3, y + 8, 1, 3 + 5 * h2(i, R(x))); ctx.globalAlpha = g;
  }
  function stair(p, z, dmg) {
    const e = TH.near(p, z, 200), d = e && abs(e.x - p.x) > 4 ? (e.x > p.x ? 1 : -1) : p.face, x0 = p.x, y0 = p.y, q = st(p); let tx = SW.clamp(e ? e.x : p.x + d * 118, 20, z.pw - 20), T = 0; p.face = d; const H = halves(p, z, tx), X = i => lerp(x0, tx, i / STEPS), topX = tx, gy = floorAt(z, tx, p.y), hs = H.map(() => new Set()); sfx('move'); other(p, z, H, 60);
    z.shots.push(new N.Drive(p, 58, t => {
      p.vx = 0; p.vy = 0;
      if (t <= UP) { const u = min(STEPS, t / UP * STEPS), k = min(STEPS - 1, floor(u)), f = u - k; p.x = lerp(X(k), X(k + 1), ease(f)); p.y = y0 - HIGH * (k + out(f)) / STEPS - sin(f * PI) * 2; p.onGround = false; p.pose = ['run', (t >> 1) % 8]; if (t % 5 === 1) sfx('select'); if (e && !e.dead) tx += SW.clamp(e.x - tx, -1, 1); return; }
      if (t <= UP + 5) { p.pose = ['a4', 0]; p.onGround = false; if (t === UP + 1) sfx('charge'); if (e && !e.dead) p.x += SW.clamp(e.x - d * 12 - p.x, -3, 3); return; }
      if (!T) { p.pose = ['a4', 1]; p.y = min(gy, p.y + 19); p.onGround = false; p.iframes = max(p.iframes, 3); if (p.y < gy) return;
        T = t; p.onGround = true; const k = weight(p), cc = lightOf(q); sfx('explode'); sfx('heavy'); fx.shake(9, 14); G.hitstop = max(G.hitstop, 6);
        H.forEach((o, i) => { const x = o.x(); N.hit(x - 32, p.y - 60, 64, 62, max(1, R(dmg * o.k * (1 + (k - 1) * 0.5))), { hitSet: hs[i], kx: o.d * 3.4, ky: -4.4, stun: 44, heavy: true, down: true, srcX: x - o.d * 10 }); ground(z, x + o.d * 18, p.y, 40, cc); burst(z, x + o.d * 16, p.y - 12, { r: 32, n: 16, cols: ['#4a5ce0', '#dfe5ff', '#ffffff'], life: 22, chip: 'line', up: 1.4 }); }); return; }
      p.pose = ['a4', t - T < 9 ? 1 : 2]; return t - T < 16;
    }));
    H.forEach(o => show(z, tx, y0, 78, (ctx, sx, sy, t, v) => {   // the stair: every step is there just before his foot is; when he has landed it breaks
      for (let i = 1; i <= STEPS; i++) { const born = (i - 1) / STEPS * UP - 2, a = t - born, Xs = sx + o.m * (X(i) - topX), Ys = sy - HIGH * i / STEPS; if (a < 0) continue; const b = v.brk ? t - v.brk - i * 0.8 : -1;
        if (b < 0) tread(ctx, Xs, Ys + (a < 3 ? (3 - a) * 3 : 0), 24 * out((a + 1) / 4), 1); else if (b < 16) for (const s of [-1, 0, 1]) tread(ctx, Xs + s * (8 + b * 1.1), Ys + b * b * 0.28 + abs(s) * 2, 7, 1 - b / 16); }
      if (!v.brk && t > UP + 5) for (let i = 0; i < 9; i++) { const l = 30 + 40 * h2(i, t >> 1), Xl = sx + o.m * (p.x - topX) + (h2(i, 3) - 0.5) * 34; rect(ctx, i % 3 ? '#8fa0ff' : '#ffffff', Xl, sy + p.y - y0 - 46 - l, i % 3 ? 1 : 2, l); }
    }, { hz: { x: tx, half: 30, at: UP + 9 }, tick(v) { if (T && !v.brk) v.brk = v.t; if (p.state !== 'cast' && !v.brk) v.brk = v.t; } }));
  }
  // where something heavy came down: cracks full of light, stones, dust
  function ground(z, x, y, r, cc) {
    show(z, x, y, 40, (ctx, sx, sy, t) => {
      ctx.globalAlpha = t > 28 ? 1 - (t - 28) / 12 : 1; TH.cracks(ctx, sx, sy + 1, r, out(t / 5), '#04060d', t < 18 ? cc[3] : cc[1]); rect(ctx, '#04060d', sx - r * 0.4, sy - 1, r * 0.8, 3); if (t < 14) rect(ctx, cc[2], sx - r * 0.34, sy, r * 0.68, 1);
      for (let i = 0; i < 9; i++) { const vx = (h2(i, 3) - 0.5) * 5.4, vy = 2.4 + 3.4 * h2(i, 5), px = sx + vx * t, py = sy - vy * t + 0.17 * t * t; if (py < sy + 1) { const s = 2 + floor(h2(i, 9) * 4); rect(ctx, '#0a0d17', px - 1, py - s - 1, s + 2, s + 2); rect(ctx, '#4a5470', px, py - s, s, s); rect(ctx, '#8b9cbc', px, py - s, s, 1); } } ctx.globalAlpha = 1; TH.puffs(ctx, sx, sy - 3, r * 0.8, t / 34, ['#262c44', '#59627e'], { n: 10, flat: 0.26, rise: 12 });
    });
  }

  // ================= Set Down =================
  const SLT = 14;
  function setDown(p, z, dmg) {
    const q = st(p), load = q.load, cc = lightOf(q), r = 46 + load * 0.5, H = halves(p, z, axis(p, z, 80)), A = q.act = { k: 'slam', t0: p.t, n: 70, hit: null, cc, load }; let t1 = 0; sfx('charge'); other(p, z, H, 64);
    z.shots.push(new N.Drive(p, 62, t => {
      p.vx *= 0.5; p.pose = t1 ? ['a4', t - t1 < 12 ? 1 : 2] : ['a4', 0]; if (t < SLT) { if (!p.onGround) p.vy = min(p.vy, 0) * 0.6 - 0.42; if (t === SLT - 5) sfx('swing'); return; }
      if (!t1) { const g = floorAt(z, p.x, p.y); if (p.y < g - 1 && t < 56) { p.vy = 0; p.y = min(g, p.y + 13); return; }
        t1 = t; A.hit = p.t; q.load = 0; sfx('explode'); sfx('heavy'); if (load > 30) sfx('zap'); fx.shake(9 + load * 0.05, 16); fx.flash('#ffffff', 2); G.hitstop = max(G.hitstop, 6);
        H.forEach(o => { const x = o.x(), s = awayFrom(z, x); N.hit(x - r, p.y - 50, r * 2, 52, max(1, R(dmg * o.k * (1 + 0.25 * load / 100))), { kx: s * 4.6, ky: -4.6, stun: 46, heavy: true, down: true, srcX: x }); for (const e of [-1, 1]) ground(z, x + e * 37, p.y, 30, cc); splash(z, x, p.y, r, load, cc); }); return; }
      return t - t1 < 21;
    }));
    H.forEach(o => show(z, o.x(), p.y, SLT + 4, (ctx, sx, sy, t) => { const k = c1(t / SLT); for (const s of [-1, 1]) { rect(ctx, cc[1], sx + s * r * k - 1, sy - 1, 3, 2); rect(ctx, cc[3], sx + s * r * k, sy - 3, 1, 4); } TH.line(ctx, sx - r * k, sy + 1, sx + r * k, sy + 1, 1, cc[1], { gap: 6 }); }, { hz: { x: o.x(), half: r, at: SLT }, while: () => !A.hit && p.state === 'cast' }));
  }
  // everything the pails held goes out over the floor on both sides
  function splash(z, x, y, r, load, cc) {
    const top = 26 + load * 0.42; show(z, x, y, 40, (ctx, sx, sy, t) => {
      const front = u => 14 + out(u / 15) * (r - 12), f = front(t), low = 1 - ease((t - 13) / 25);
      for (const d of [-1, 1]) {
        flood(ctx, sx, sy + 1, d, 4, f, i => { const b = f - i, k = b < 8 ? sin((b + 2) / 10 * PI / 2) : 0.32 + 0.68 * Math.exp(-(b - 8) / 14); return (top * k + 2.6 * sin(i * 0.28 - t * 0.7)) * low; }, cc, t, r > 70 ? 4 : 3);
        for (let j = 0; j < 10; j++) { const t0 = j * 1.1, q = t - t0; if (q < 0) continue; const px = sx + d * (front(t0) + (1 + 3 * h2(j, 3)) * q), py = sy - top * 0.9 - (2.6 + 2.8 * h2(j, 7)) * q + 0.24 * q * q, w = q < 9 ? 4 - (j & 1) : 2; if (py < sy) { rect(ctx, cc[1], px - 1, py - 1, w + 2, w + 2); rect(ctx, j % 3 ? cc[3] : '#ffffff', px, py, w, w); } }
      }
    });
  }

  // ================= Even Split =================
  // a sheet of light that stands on the seam: bright where it leaves the ground, its own colour at the top. Its edge runs ahead like a blade
  const SHEET = [['#6a7cf0', '#a3b3fa', '#dfe5ff', '#ffffff'], ['#1c2478', '#3442b8', '#5a6ee8', '#a3b3fa']];
  function curtain(ctx, x, y, d, L, real, hh, C, t) {
    if (real < 0) return; const len = 170; for (let b = 0; b < len; b += 4) {
      const X = real - b; if (X < 0 || X > L) continue; const h = hh * (b < 8 ? 1 : 0.24 + 0.76 * Math.exp(-(b - 8) / 48)) * (1 - ease((b - len * 0.5) / (len * 0.5))) + 1.8 * sin(X * 0.12 + t * 0.6); if (h < 2) continue; const q = d > 0 ? x + X - 3 : x - X;
      [1, 0.76, 0.48, 0.2].forEach((k, j) => rect(ctx, C[j], q, y - h * k, 4, h * k)); rect(ctx, C[3], q, y - h - 1, 4, 1);
    }
    if (real < L) for (const [w, h, c] of [[11, hh + 8, C[0]], [7, hh + 15, C[2]], [3, hh + 22, '#ffffff']]) rect(ctx, c, x + d * real - w / 2, y - h, w, h + 1);
  }
  function split(p, z, dmg) {
    const q = st(p), T = 9, H = halves(p, z, axis(p, z, 110)), gy = floorAt(z, p.x, p.y), S = q.seam = { a: 0, b: 0, n: 0, y: gy }; sfx('charge'); other(p, z, H, 34);
    z.shots.push(new N.Drive(p, 32, t => { p.vx *= 0.5; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < T - 1 ? ['a4', 0] : ['a4', t < 24 ? 1 : 2]; if (t === T) { sfx('zap'); sfx('heavy'); fx.shake(5, 9); } }));
    H.forEach((o, j) => {
      const x0 = SW.clamp(o.x() + o.d * 14, 10, z.pw - 10), x1 = o.d > 0 ? z.pw - 8 : 8, L = abs(x1 - x0), hs = [new Set(), new Set()], V0 = 17; S.a = j ? min(S.a, x0, x1) : min(x0, x1); S.b = j ? max(S.b, x0, x1) : max(x0, x1);
      show(z, x0, gy, 260, (ctx, sx, sy, t, v) => {
        t -= T; if (t < 0) { const k = (t + T) / T; for (let i = 0; i < 3; i++) rect(ctx, OWN[2 + (i & 1)], sx + (h2(i, t >> 1) - 0.5) * 20 * (1 - k), sy - 3 - 22 * (1 - k) * h2(i, 6), 2, 4); return; }
        const d = o.d, f = min(L, t * V0), gone = v.cut ? c1((v.t - v.cut) / 14) : v.t > 236 ? c1((v.t - 236) / 24) : 0, dim = gone > 0 && (v.t & 2);
        [[0, 50], [7, 42]].forEach(([lag, hh], i) => curtain(ctx, sx, sy, d, L, (t - lag) * V0, hh, SHEET[i], t));   // two sheets of light, one behind the other: the white half and the indigo half
        const W = f * (1 - (v.cut ? gone : 0)), x = d > 0 ? sx : sx - W; if (!dim) { rect(ctx, '#1c2478', x, sy - 2, W, 5); rect(ctx, '#6a7cf0', x, sy - 1, W, 3); rect(ctx, '#ffffff', x, sy, W, 1); for (let i = 1; i * 24 < W; i++) { rect(ctx, i % 4 ? '#8fa0ff' : '#ffffff', sx + d * i * 24, sy - (i % 4 ? 4 : 7), 1, i % 4 ? 3 : 6); } const k = ((v.t * 0.02) % 1) * W; rect(ctx, '#ffffff', sx + d * k - 3, sy - 1, 7, 2); }
      }, { hz: { x: (x0 + x1) / 2, half: L / 2, at: T + 5 }, tick(v) {
        const t = v.t - T; if (t < 0) { if (p.state === 'hurt') { v.gone = true; S.n = 0; } return; } if (t === 0) S.n = 180 + T; if (S.cut && !v.cut) v.cut = v.t; if (v.cut && v.t - v.cut > 15) v.gone = true;
        [0, 7].forEach((lag, i) => { const g = (t - lag) * V0; if (g < 0 || g - V0 > L) return; const a = min(L, g), X = o.d > 0 ? x0 + a - 26 : x0 - a - 6; if (N.hit(X, gy - 44, 32, 46, max(1, R(dmg * 0.5 * o.k)), { hitSet: hs[i], kx: i ? o.d * 3.6 : 0, ky: i ? -3.4 : -1.4, stun: 34, heavy: true, srcX: x0 })) { const e = z.ents[0]; sfx('zap'); fx.shake(4, 6); if (e) burst(z, e.x, e.y - 20, { r: 22, n: 10, cols: i ? ['#1c2478', '#6a7cf0', '#c2ccff'] : ['#6a7cf0', '#dfe5ff', '#ffffff'], life: 16, chip: 'line' }); } });
      } });
    });
  }
  // what is left of a shot that was cut: only its front half is drawn, with the white cut behind it
  function halve(s) { const _d = s.draw; s.draw = function (ctx, cam) { const X = R(this.x - cam.x), Y = R(this.y - cam.y), f = this.vx > 0; ctx.save(); ctx.beginPath(); ctx.rect(f ? X : X - 480, 0, 480, 270); ctx.clip(); _d.apply(this, arguments); ctx.restore(); rect(ctx, '#ffffff', X - 1, Y - 11, 2, 22); rect(ctx, '#8fa0ff', X - (f ? 2 : -1), Y - 8, 1, 16); }; }
  // cut in two: a blade of white light stands up out of the seam, and one half goes home
  function cutAt(z, x, y, h) { sfx('perfect'); sfx('zap'); fx.shake(4, 6); show(z, x, y, 18, (ctx, sx, sy, t) => { const k = out(t / 4), w = t < 3 ? 7 : max(1, 6 - (t - 3) * 0.5); rect(ctx, '#1c2478', sx - w / 2 - 2, sy - h * k, w + 4, h * k); rect(ctx, '#ffffff', sx - w / 2, sy - h * k, w, h * k); for (const s of [-1, 1]) { rect(ctx, '#8fa0ff', sx + s * (4 + t * 1.8), sy - h * k * 0.9, 2, h * k * 0.8 * (1 - t / 18)); } }); }

  // ================= the pour of the Even Form, and the last blow of the chain =================
  function spill(p, z, e, n) {   // a pail tips over above their head and empties itself on them
    const q = st(p), cc = lightOf(q), d = p.face, w = p.awakeT > 0; q.pours++; sfx('move');
    show(z, e.x, floorAt(z, e.x, e.y), 30, (ctx, sx, sy, t) => {
      const W = t < 2 ? 14 : t < 4 ? 20 : t < 24 ? 28 : t < 27 ? 20 : 14, a = -d * lerp(0.3, 2.5, ease((t - 1) / 6)) * (t > 22 ? 1 - ease((t - 22) / 8) : 1), cx = sx - d * 15, cy = sy - 74, mx = cx - sin(a) * W * 0.45, my = cy - cos(a) * W * 0.45, low = 1 - ease((t - 16) / 12);
      if (t > 8) for (const k of [-1, 1]) flood(ctx, sx, sy + 1, k, 0, min(38, (t - 8) * 6), i => (9 + 11 * Math.exp(-Math.pow((min(38, (t - 8) * 6) - i - 6) / 7, 2)) + 2 * sin(i * 0.4 - t)) * low, cc, t);
      if (t > 3 && t < 24) for (let c = 0; c < 4; c++) for (let i = 0; i < 17; i++) { const Y = my + i * 5; if (Y > sy || i * 5 > (t - 3) * 15 || i * 5 < (t - 17) * 12) continue; const u = i / 16, k = [19, 14, 8, 3][c] * (0.72 + 0.28 * u) + sin(i * 0.9 + t * 0.8) * 1.4, X = lerp(mx, sx + d * 2, 1 - (1 - u) * (1 - u)); rect(ctx, cc[c === 3 ? 4 : c], X - k / 2 + (c === 3 ? d * 3 : 0), Y, k, 5); }
      pail(ctx, cx - sin(a) * W * 0.83, cy - cos(a) * W * 0.83, a, W, t < 18 ? 0.95 : 0.2, cc, { white: w });
      if (t > 7) for (let i = 0; i < 12; i++) { const s = t - 7, vx = (h2(i, 3) - 0.5) * 6, py = sy - 24 - (1.5 + 3 * h2(i, 6)) * s + 0.26 * s * s; if (py < sy) rect(ctx, cc[2 + i % 3], sx + vx * s, py, 3 - (i & 1), 3 - (i & 1)); }
    }, { tick(v) { if (!e.dead && v.t < 8) v.x = e.x; if (v.t === 6 && !e.dead && N.hurt(e, n, { kx: d * 1.4, ky: -1.6, stun: 26, thPour: true, energy: true, srcX: p.x })) { sfx('shoot'); fx.shake(3, 5); } } });
  }
  const fin = (p, z, d) => {   // both pails come down with the pole
    const q = st(p), cc = lightOf(q), X = p.x + p.face * 36, n = N.hit(p.face > 0 ? p.x + 2 : p.x - 60, p.y - 52, 58, 54, max(1, R(d * 0.7 * weight(p))), { kx: p.face * 5.2, ky: -3.4, stun: 32, heavy: true, srcX: p.x }); sfx('heavy'); if (n) sfx('explode'); fx.shake(6, 9); ground(z, X, p.y, 30, cc); burst(z, X, p.y - 14, { r: 24, n: 10, cols: [cc[1], cc[3], '#ffffff'], life: 16, chip: 'line' });
  };

  // ================= what strikes him =================
  const trait = {
    hurt(p, atk) {   // the seam: the next blow that comes over it is cut in two
      const q = st(p), S = q.seam, f = TH.foe(p); if (!S || !(S.n > 0) || !f || !(atk.dmg > 3) || max(p.x, f.p.x) < S.a || min(p.x, f.p.x) > S.b) return null;
      const h = max(1, R(atk.dmg / 2)); S.n = 0; S.cut = true; q.back = { n: 3, dmg: h, x: SW.clamp((p.x + f.p.x) / 2, S.a, S.b), y: S.y }; return Object.assign({}, atk, { dmg: h });
    },
    after(p, atk, r) { if (atk && atk.dmg > 0 && (r === 'hit' || r === 'block' || r === 'perfect')) fill(p, atk.dmg * (r === 'perfect' ? 1.2 : 0.9)); },
    hit(p, atk, e) {   // Even Form: the first blow catches, the second one pours
      if (!(p.modeT > 0) || atk.thPour || atk.energy || !(p.state === 'attack' || p.state === 'airatk')) return; const q = st(p); if (++q.blow % 2) { fill(p, 6); return; } const n = 4 + R(q.load * 0.06); q.load = max(0, q.load - 16); q.pour = { e, n };
    },
    tick(p, g, z) {
      const q = st(p), S = q.seam, f = TH.foe(p); if (q.pour) { const o = q.pour; q.pour = null; if (o.e && !o.e.dead) spill(p, z, o.e, o.n); }
      if (p.awakeT > 0 && !p.onGround && /^(jump|fall|airatk)$/.test(p.state)) { p.vy -= SW.GRAV * 0.46; if (p.vy > 3.4) p.vy = 3.4; }   // his weight no longer holds him
      if (q.back && --q.back.n <= 0) { const b = q.back, e = z.ents[0]; q.back = null; cutAt(z, b.x, b.y, 78); if (e && N.hurt(e, b.dmg, { kx: p.face * 3, ky: -2.6, stun: 32, heavy: true, srcX: p.x })) { const cc = lightOf(q); burst(z, e.x, e.y - 20, { r: 24, n: 12, cols: [cc[1], cc[3], '#ffffff'], life: 18, chip: 'line' }); } }
      if (!S || !(S.n > 0)) return; S.n--; if (!f) return;
      for (const s of f.shots) {   // a shot over the seam: half of it goes on, half of it goes back
        if (!SW.Proj || !(s instanceof SW.Proj) || s.gone || !(s.dmg > 3) || s.x < S.a || s.x > S.b || !(abs(s.vx || 0) > 0.5) || (s.x - p.x) * s.vx > 0) continue;
        if (abs(s.x - p.x) > 88 && s.x + s.vx * 2 > S.a && s.x + s.vx * 2 < S.b) continue; const h = max(1, R(s.dmg / 2)), cc = water(D.heroes[f.hero].color), X = s.x, Y = s.y, dx = f.p.x - X, dy = f.p.y - 20 - Y, l = hyp(dx, dy) || 1, v = max(6.5, hyp(s.vx, s.vy || 0)); s.dmg = h; halve(s); S.n = 0; S.cut = true; cutAt(z, X, S.y, max(30, S.y - Y + 26));
        N.shot(p, z, 'balance', { x: X, y: Y, vx: dx / l * v, vy: dy / l * v, life: 90, w: 18, h: 16, dmg: h, kx: 2.4, ky: -2.4, stun: 28, heavy: true, ghost: true, srcX: X, paint(ctx, x, y, o) { const b = o.vx > 0 ? 1 : -1; for (let i = 0; i < 5; i++) rect(ctx, cc[i < 2 ? 3 : 2], x - b * (8 + i * 7) - 3, y - 6 + (i * 5) % 12, 7, 2); for (const [r, c] of [[9, cc[0]], [8, cc[1]], [7, cc[2]], [4, cc[3]]]) for (let j = -r; j <= r; j++) { const w = R(Math.sqrt(r * r - j * j)); rect(ctx, c, b > 0 ? x : x - w, y + j, w, 1); } rect(ctx, '#ffffff', x - (b > 0 ? 1 : 1), y - 10, 2, 20); } }); break;
      }
    }
  };
  // when he falls, the yoke falls beside him
  const _die = P.die; P.die = function () {
    const r = _die.apply(this, arguments), f = TH.fOf(this), q = this.thJ; if (!f || f.hero !== HERO || !q || q.pail[0].x === undefined || !this.dead) return r; const p = this, cc = q.col ? water(q.col) : OWN, B = q.pail.map((b, i) => ({ x: b.x, y: b.y, vx: (b.vx || 0) * 0.5 + (i ? -1.2 : 1.2) * p.face, vy: -1.6 - i, a: 0 })), gy = floorAt(G.zone, p.x, p.y), o = { x: p.x, y: p.y - 28, vy: -2, a: 0 };
    f.shots.push(Object.assign(new N.Vis(p.x, gy, 900, TH.guard((ctx, sx, sy) => { const x = sx + o.x - v0.x, y = sy + o.y - gy; pole(ctx, x - cos(o.a) * 29, y - sin(o.a) * 29, x + cos(o.a) * 29, y + sin(o.a) * 29, 0, false); B.forEach(b => { const a = b.a; pail(ctx, sx + b.x - v0.x - sin(a) * PW * 0.83, sy + b.y - gy - cos(a) * PW * 0.83, a, PW, 0.12, cc); }); }), () => {
      o.vy = min(7, o.vy + 0.36); o.y = min(gy - 3, o.y + o.vy); o.a += (0 - o.a) * 0.2 + (o.y < gy - 4 ? 0.03 : 0); B.forEach((b, i) => { b.vy += 0.36; b.x += b.vx; b.y += b.vy; const t = (i ? -1 : 1) * p.face * PI / 2; if (b.y > gy - PW * 0.44) { b.y = gy - PW * 0.44; if (b.vy > 2) sfx('block'); b.vy *= -0.3; b.vx *= 0.9; } b.a += (t - b.a) * 0.12; });
    }), { calm: true })); const v0 = { x: p.x }; return r;
  };

  // ================= THE EVEN SHARE =================
  const LEN = 204, FIN = 152, LINE = 36, DROP = 50, LOADS = [66, 75, 84, 93, 102], EVEN = 122, MEET = 136, BW = 92, ARM = 158;
  function share(p, z, foes, dmg) { if (p.st === 6) sfx('charge'); if (N.every(p, 24, 68, 11)) foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); }
  const film = AP => {
    // the beam of the balance: ironwood, brass at its ends and in its middle; i steps of 0.02 turned
    const beam = i => sc('junbeam' + i, 380, 110, 190, 55, S => { S.rotate(i * 0.02); const wood = TH.mat('wood', '#7c3a24', { len: 9 }), brass = TH.mat('metal', '#e0a63c', { len: 3 }); S.group(wood, { sm: 1, sd: 3 }, () => { S.cap(-ARM - 8, 5, 6, 0, -2, 8.5); S.cap(0, -2, 8.5, ARM + 8, 5, 6); }); S.group(brass, { sm: 0.6, z: 6, sd: 5 }, () => { for (const s of [-1, 1]) { S.cap(s * (ARM - 6), 5, 7.4, s * (ARM + 14), 5.4, 7.4); S.ell(s * (ARM + 16), 5.4, 5, 9, 0); } S.ell(0, -2, 15, 13, 0); }); S.group(TH.mat('cloth', '#8d94b0', { len: 3 }), { sm: 0, z: 9, sd: 8 }, () => { for (const s of [-1, 1]) for (let j = 0; j < 5; j++) S.cap(s * (30 + j * 7), -8, 2.6, s * (33 + j * 7), 7, 2.6); }); S.group(TH.mat('metal', '#5a6890'), { sm: 0, z: 18, sd: 9 }, () => S.ell(0, -2, 7, 7, 0)); }, { edge: '#0a0408' });
    const tilt = s => { let a = 0; LOADS.forEach((L, i) => { const t = s - L; if (t > 0) a += 0.036 * out(t / 7) * (1 + 0.6 * Math.exp(-t / 5) * sin(t * 0.9)); void i; }); if (s >= EVEN) { const t = s - EVEN; a = a * (1 - out(t / 4)) - 0.06 * Math.exp(-t / 4) * sin(t * 0.85); } return a; };
    const deep = (s, side) => (s < EVEN ? (side > 0 ? LOADS.reduce((n, L) => n + 0.2 * c1((s - L) / 6), 0) : 0) : lerp(side > 0 ? 1 : 0, 0.55, out((s - EVEN) / 7)));
    function world(ctx, s, p, T) {   // the two halves of the world: his in indigo, theirs in their own colour; steps go up to the line on both sides
      const q = st(p), f = TH.foe(p), cc = q.film || (q.film = water(D.heroes[f && f.hero] ? D.heroes[f.hero].color : '#8fa0ff')), k = c1((s - LINE) / 7), W = SW.W, H = SW.H, mid = W / 2, FY = R((T || p).y - G.cam.y), flash = s >= EVEN && s < EVEN + 3; void H;
      const L = ['#0b1240', '#131f66', '#1d2f8e', '#2c42bc'], E = [0.4, 0.6, 0.84, 1.14].map(k => tone(cc[1], k)), D0 = '#0a1038', E0 = tone(cc[1], 0.3); for (let i = 0; i < 4; i++) { rect(ctx, L[i], 0, i * 58, mid, 60); rect(ctx, E[i], mid, i * 58, mid, 60); } rect(ctx, L[3], 0, 230, mid, 40); rect(ctx, E[3], mid, 230, mid, 40);
      for (let i = 0; i < 9; i++) { const y = FY - 132 + (8 - i) * 15, x = i * 27; rect(ctx, D0, x, y, 27, 270 - y); rect(ctx, '#7f90ff', x, y, 27, 2); rect(ctx, '#3a4ccc', x, y + 2, 27, 1); rect(ctx, '#141d5c', x + 24, y + 3, 3, 14); const X = W - x - 27; rect(ctx, E0, X, y, 27, 270 - y); rect(ctx, cc[3], X, y, 27, 2); rect(ctx, cc[1], X, y + 2, 27, 1); rect(ctx, tone(cc[1], 0.5), X, y + 3, 3, 14); }
      rect(ctx, '#05071a', 0, FY, mid, 270 - FY); rect(ctx, '#4a5ce0', 0, FY, mid, 2); rect(ctx, tone(cc[0], 0.35), mid, FY, mid, 270 - FY); rect(ctx, cc[2], mid, FY, mid, 2);
      for (let i = 0; i < 16; i++) { const u = (h2(i, 3) + s * 0.004 * (1 + h2(i, 5))) % 1, X = 10 + h2(i, 9) * 460; rect(ctx, X < mid ? '#6a7cf0' : cc[2], X, FY - u * FY, 1, 3); }
      const h = 270 * k, w = flash ? 13 : s >= EVEN - 10 && s < EVEN ? 3 + (s & 1) * 2 : 3; rect(ctx, '#6a7cf0', mid - w / 2 - 3, 0, 2, h); rect(ctx, cc[2], mid + w / 2 + 2, 0, 2, h); rect(ctx, '#ffffff', mid - w / 2, 0, w, h); for (let i = 1; i * 18 < h; i++) rect(ctx, '#ffffff', mid - (i % 5 ? 6 : 12), i * 18, i % 5 ? 12 : 24, 1);
      if (k < 1) { TH.star(ctx, mid, h, 4, 22, 8, s, '#ffffff'); }
    }
    const now = (ctx, b, x, y) => { const q = TH.snap(b); if (q) TH.stamp(ctx, q, x, y, null, {}); };
    function scales(ctx, s, p, T) {
      const q = st(p), cc = q.film || OWN, mid = SW.W / 2, FY = R((T || p).y - G.cam.y), dr = s < DROP ? 1 - inn((s - LINE - 6) / (DROP - LINE - 6)) : 0, bounce = s >= DROP ? 9 * Math.exp(-(s - DROP) / 5) * abs(sin((s - DROP) * 0.5)) : 0, a = tilt(s), i = R(a / 0.02), by = 40 - dr * 210 - bounce, m = c1((s - MEET) / (FIN - MEET)), TX = T ? R(T.x - G.cam.x) : mid + 80;
      if (s < LINE + 6) return; if (m < 1) { const c = beam(i); TH.blit(ctx, c, mid, by - m * m * 150, 1); }
      for (const d of [-1, 1]) {
        const ex = mid + d * ARM * cos(i * 0.02), ey = by + 5 + d * ARM * sin(i * 0.02), sway = m > 0 ? 0 : sin(s * 0.09 + d) * 1.5 * (s < EVEN ? 1 : 0.3), u = inn(m), hx = lerp(ex + sway, TX + d * (BW * 0.5 + 2), u), hy = lerp(ey + 24, FY - BW * 1.3, ease(m)), lv = deep(s, d), white = d < 0 && s >= EVEN, col = d < 0 ? OWN : cc;
        if (m === 0) for (const o of [-1, 1]) chain(ctx, ex + o * 2, ey + 6, hx + o * 9, hy + 6, 7, false); else for (let j = 0; j < 9; j++) { const y = hy + 30 + j * 11, l = (30 + 60 * h2(j, s >> 1)) * m; rect(ctx, j % 3 ? col[2] : '#ffffff', d > 0 ? hx + BW * 0.46 : hx - BW * 0.46 - l, y, l, j % 3 ? 1 : 2); }
        pail(ctx, hx, hy, 0, BW, max(lv, 0.05), white ? OWN : s >= EVEN && d > 0 ? cc : col, {});
      }
      // what was done to him comes down into the pail on their side, one weight after the other
      LOADS.forEach((L, n) => { const t = s - L + 9; if (t < 0 || t > 18) return; const X = mid + ARM + (h2(n, 3) - 0.5) * 30, Y1 = by + 60 + n * 5, Y = lerp(-40, Y1, min(1, t / 9)); if (t < 9) { for (let c = 0; c < 4; c++) { const w = [22, 16, 10, 4][c]; rect(ctx, cc[c === 3 ? 4 : c], X - w / 2, Y - 60 + c * 8, w, 66 - c * 10); } } else for (let j = 0; j < 14; j++) { const e = t - 9, vx = (h2(j, n) - 0.5) * 9, y = Y1 - (4 + 4 * h2(j, 7)) * e + 0.5 * e * e; rect(ctx, cc[2 + j % 3], X + vx * e, y, 4, 4); } });
      if (s >= EVEN && s < EVEN + 9) { const t = s - EVEN; for (let c = 0; c < 3; c++) for (let j = 0; j < 40; j++) { const u = j / 39; if (u > t / 5 || u < (t - 4) / 5) continue; const w = [16, 10, 4][c], X = mid + ARM * cos(u * PI), Y = by + 70 - sin(u * PI) * 74; rect(ctx, c === 2 ? '#ffffff' : TH.mix(cc[1 + c], OWN[1 + c], u), X - w / 2, Y - w / 2, w, w); } }   // half of it goes over to his side
      const X = b => R(b.x - G.cam.x), Y = b => R(b.y - G.cam.y); now(ctx, p, X(p), Y(p)); if (T) now(ctx, T, X(T), Y(T));
    }
    return {
      len: LEN, fin: FIN, bu: 108, own: 72, cu0: 12, cu1: 34, c: ['#ffffff', '#6a7cf0', '#1c2478', '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 0, -14], [12, 2.6, 1, 'hero', 4, -18], [LINE - 4, 2.7, 1, 'hero', 4, -18], [LINE, 1, 0.5, 'mid', 0, 0, 'cut'], [LINE + 10, 1, 0, 'mid', 0, 0, 'cut'], [FIN, 1.25, 0.8, 'target', 0, -12, 'cut'], [FIN + 14, 1.35, 0.7, 'target', 0, -12], [FIN + 30, 1.1, 0.3, 'hero'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 10, to: 35, c1: '#6a7cf0', c2: '#1c2478', tag: 'THE THORN KING', glyph(ctx, x, y) { rect(ctx, '#ffffff', x, y - 11, 1, 22); rect(ctx, '#c2ccff', x - 10, y - 7, 21, 2); for (const s of [-1, 1]) { rect(ctx, '#8fa0ff', x + s * 9, y - 5, 1, 4); rect(ctx, s < 0 ? '#ffffff' : '#6a7cf0', x + s * 9 - 3, y - 1, 7, 6); } } }),
      every(s, { p }) {
        if (s === 1) st(p).film = null; if (s === LINE) { sfx('perfect'); sfx('zap'); fx.shake(6, 10); } if (s === DROP) { sfx('heavy'); sfx('block'); fx.shake(8, 14); }
        LOADS.forEach(L => { if (s === L) { sfx('heavy'); fx.shake(5, 8); } }); if (s === EVEN - 10) sfx('charge'); if (s === EVEN) { AP.stop(5); sfx('perfect'); sfx('explode'); fx.shake(9, 12); } if (s === MEET + 2) sfx('dash');
      },
      build() {},
      finish({ cx, cy, gy, p }) {
        const q = p && st(p), cc = (q && q.film) || OWN; AP.stop(12); fx.shake(18, 30); sfx('explode'); sfx('heavy'); sfx('perfect'); fx.flash('#ffffff', 6); AP.bits(cx, cy, 40, { cols: [cc[2], cc[3], '#8fa0ff', '#ffffff'], sp: 6, sz: 3, grav: 0.2, life: 44, up: 2.4 }); if (q) q.load = 0;
        AP.fx({ x: cx, y: gy, life: 54, draw(ctx, o, x, y, t) {   // the two pails, one against the other; then they are only light, and it falls
          const n = t * 54, a = n < 20 ? 1 : 1 - (n - 20) / 12, r = n < 3 ? 4 - n : 0; for (const s of [-1, 1]) { const c = s < 0 ? OWN : cc; const w = 54 * out(n / 5) * (n < 26 ? 1 : 1 - ease((n - 26) / 24)); for (let j = 0; j < 4; j++) for (let i = 0; i < 24; i++) { const q = w * [1, 0.8, 0.52, 0.2][j] * (0.93 + 0.07 * sin(i * 1.1 - n * 0.8 + j)) + (i < 3 ? (3 - i) * 7 * (1 - j * 0.25) : 0); if (w < 2) break; rect(ctx, c[[0, 1, 2, 4][j]], s < 0 ? x - q : x, y - i * 10 - 10, q, 10); } if (a > 0) { ctx.globalAlpha = a; pail(ctx, x + s * (31 + r * 3), y - 80, 0, 62, 1, c, { white: n < 2 }); ctx.globalAlpha = 1; } }
          if (n < 40) { rect(ctx, '#ffffff', x - 1, y - 200 * (1 - c1((n - 26) / 14)), 3, 200 * (1 - c1((n - 26) / 14))); }
        } }); fx.dust(cx, gy, 18); fx.ring(cx, cy, '#ffffff', 10, 90, 18); fx.ring(cx, cy, '#6a7cf0', 6, 64, 24);
      },
      pose(s) { return s < LINE ? ['guard', 0] : s < EVEN ? ['special', 1] : s < MEET ? ['a4', 0] : s < FIN + 18 ? ['a4', 1] : ['idle', (s >> 4) % 2]; },
      look(s, { p, T }) {
        const L = {}; if (s >= 14 && s < 24) L.draw = () => { pailPic(BW, 0, ['i', 's' + OWN[2], 's' + OWN[4], 'm' + OWN[2]][s % 4]); beam(((s - 14) >> 1)); };   // (the great pictures are made while nobody misses the time)
        if (s >= LINE && s < FIN) L.draw = ctx => { world(ctx, s, p, T); scales(ctx, s, p, T); };
        if (s === EVEN || s === EVEN + 1) L.impact = 'ink'; if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'ink'; else if (s > FIN + 3 && s < FIN + 16) { L.lines = 30; L.lineCol = '#dfe5ff'; } if (s > FIN && s < FIN + 12) L.slice = { a: PI / 2, off: 10 * (1 - c1((s - FIN) / 12)), col: '#ffffff', w: 2 }; return L;
      }
    };
  };

  TH.hero('jun', {
    hero: { name: 'Jun', alias: 'The Water-Bearer', title: 'Water-Bearer of the Long Stair', energy: 'Load', color: '#6a7cf0', colorHi: '#eef1ff', element: 'Balance', sig: 'Even Split', combo: 'blade', route: 'kael', pitch: 0.9, trait: 'evenload', blurb: 'What strikes him fills his pails.\nWhat fills them, he gives back.' },
    style: { name: 'balance', def: { c: ['#6a7cf0', '#ffffff', '#c2ccff'], shape: 'drop', g: 0.05, spd: 1.8, life: 18, drag: 0.93 } },
    moves: {
      u: { id: 'jun_swing', name: 'Pail Swing', dmg: 17, desc: 'He turns once and both pails go round him on their chains.', cast: swing },
      su: { id: 'jun_pour', name: 'Catch and Pour', dmg: 18, desc: 'A pail catches the blow and pours it back as a wave.', cast: pour },
      i: { id: 'jun_stair', name: 'Long Stair', dmg: 35, desc: 'Nine steps of light go up over the enemy, and the pole comes down from the last one.', cast: stair },
      si: { id: 'jun_set', name: 'Set Down', dmg: 48, desc: 'Both pails come down at once. The fuller they are, the wider the shock. It spends the load.', cast: setDown },
      sig: { id: 'jun_split', name: 'Even Split', dmg: 50, desc: 'A white seam runs across the ring and stays for three seconds. The next blow or shot that crosses it is cut in two, and one half flies back.', cast: split },
      ult: { id: 'even_share', name: 'The Even Share', dmg: 5, desc: 'A line of white light divides the screen. Everything that was done to him is weighed, and comes back in one equal blow.', fn: share }
    },
    mode: ['even_form', 'Even Form', 'His first blow catches, the second one pours it out.'], awaken: ['threshold', 'Threshold', 'Awakening: +40% damage and super armour for 15 s. His weight no longer holds him, and every skill comes in two equal halves, one from each side.'], trait, fin, draw, film,
    lines: [['Same weight.', '同じ重さだ。', 'El mismo peso.', '一样重。'], ['Nobody carries alone.', '一人で担ぐ者はいない。', 'Nadie carga solo.', '没有人独自挑担。'], ['I\'ll split it with you.', '半分は、お前の分だ。', 'Lo comparto contigo.', '我跟你对半分。']],
    rig: { head: 'jun', sc: 1.04, limb: 3, bulk: 6, weapon: 'junpole', armed: 1, trailLen: 3, trailW: 2, trailHead: 1, c: { skin: '#a8704a', hair: '#30283a', top: '#4452c0', arm: '#a8704a', fore: '#aab2c8', hand: '#c08458', pants: '#2c3358', boots: '#aab2c8', belt: '#d8b870', chest: '#8d9bf4', trail: '#30283a', acc: '#6a7cf0', white: '#ecd8c4' } }, borrow: 'kael',
    look: {
      kinds: 'PC-PR', chain: 'chop upper lunge slam', matter: 'chain', form: 'twin', swing: 'arc', pose: 'planted', weight: '21232', ultForm: 'quake', bal: [1.33, 1.19],
      motifs: { jun_swing: 'vortex', jun_pour: 'rise', jun_stair: 'dive', jun_set: 'ground' },
      // one ring cut into two equal halves that do not quite touch, and the line between them
      emblem: [[3, TH.po('-2,-11 -6,-9.4 -9.6,-6 -11,0 -9.6,6 -6,9.4 -2,11 -2,6.6 -4.6,5 -6.4,2.6 -6.8,0 -6.4,-2.6 -4.6,-5 -2,-6.6')], [2, TH.po('2,-11 6,-9.4 9.6,-6 11,0 9.6,6 6,9.4 2,11 2,6.6 4.6,5 6.4,2.6 6.8,0 6.4,-2.6 4.6,-5 2,-6.6')], [4, TH.po('-0.7,-13 0.7,-13 0.7,13 -0.7,13')]],
      own: { 2: ['cloth', '#4452c0'], 3: ['glow', '#dfe5ff'], 4: ['glow', '#ffffff'] }, debris: [['ringlet', 'metal', '#8b9cbc'], ['splinter', 'wood', '#7c3a24'], ['drop', 'glow', '#8fa0ff']],
      stage: { em: 'halo', sk: 'cliffs', dr: 'mote', top: '#070a20', hor: '#2a3892', open: 'slant' }, blow: { a: 'pillar', b: 'quake', z: 1 }
    },
    tr: {
      'The Water-Bearer': ['El Portador de Agua', '挑水人'], 'Water-Bearer of the Long Stair': ['Portador de Agua de la Larga Escalera', '长阶的挑水人'], 'Load': ['Carga', '承重'], 'Balance': ['Equilibrio', '平衡'],
      'What strikes him fills his pails.': ['Lo que lo golpea llena sus cubos.', '打在他身上的，都装进他的水桶。'], 'What fills them, he gives back.': ['Lo que los llena, lo devuelve.', '桶里装了什么，他就还什么。'],
      'Pail Swing': ['Giro de Cubos', '旋桶'], 'He turns once and both pails go round him on their chains.': ['Gira una vez y los dos cubos vuelan a su alrededor en sus cadenas.', '他转身一周，两只水桶拴着铁链绕身横扫。'],
      'Catch and Pour': ['Recoger y Verter', '接与倾'], 'A pail catches the blow and pours it back as a wave.': ['Un cubo recoge el golpe y lo devuelve como una ola.', '水桶接住攻击，再化作一道浪倒回去。'],
      'Long Stair': ['Larga Escalera', '长阶'], 'Nine steps of light go up over the enemy, and the pole comes down from the last one.': ['Nueve peldaños de luz suben sobre el enemigo, y la vara cae desde el último.', '九级光阶升到敌人头顶，扁担从最高一级劈下。'],
      'Set Down': ['Dejar la Carga', '放担'], 'Both pails come down at once. The fuller they are, the wider the shock. It spends the load.': ['Los dos cubos caen a la vez. Cuanto más llenos, más ancho el impacto. Gasta la carga.', '两只水桶同时砸下。桶越满，震荡越广，并耗尽承重。'],
      'Even Split': ['Corte Parejo', '均分'], 'A white seam runs across the ring and stays for three seconds. The next blow or shot that crosses it is cut in two, and one half flies back.': ['Una costura blanca cruza el ring y queda tres segundos. El próximo golpe o disparo que la cruce se parte en dos, y una mitad vuelve.', '一道白线横贯擂台，停留三秒。下一次越过它的攻击或飞弹会被一分为二，其中一半飞回去。'],
      'The Even Share': ['La Parte Igual', '均等之份'], 'THE EVEN SHARE': ['LA PARTE IGUAL', '均等之份'], 'Even Form': ['Forma Pareja', '均衡形态'], 'His first blow catches, the second one pours it out.': ['Su primer golpe recoge, el segundo lo vierte.', '第一击接住，第二击倾出。'], 'Threshold': ['Umbral', '临界'],
      'Awakening: +40% damage and super armour for 15 s. His weight no longer holds him, and every skill comes in two equal halves, one from each side.': ['Despertar: +40% de daño y superarmadura durante 15 s. Su peso ya no lo sujeta, y cada habilidad llega en dos mitades iguales, una por cada lado.', '觉醒：15秒内伤害+40%并获得霸体。重量不再束缚他，每个技能都化作相等的两半，从两侧同时到来。']
    },
    ultTr: ['Una línea de luz blanca divide la pantalla. Todo lo que le hicieron se pesa, y vuelve en un solo golpe igual.', '一道白光把屏幕一分为二。他所承受的一切都被称量，再以相等的一击还回去。']
  });
  art.HEADS.jun = ['...........', '...hhhhhh..', '..hhhhhhhh.', 'mhhhhhhhhh.', 'mhhhhsssss.', '.Hhhsssess.', '.HSsswwwss.', '..Sssssssss', '..Sssssss..', '...Sssss...'];   // a short rough tail tied with blue cord, a thin white scar across the nose
  TH.sheet(() => art.bake('jun_aw', { head: 'jun', sc: 1.06, limb: 3, bulk: 7, weapon: 'junpole', armed: 1, outline: '#2a3690', trailLen: 6, trailW: 2, trailHead: 1, c: { skin: '#a8704a', hair: '#30283a', top: '#eef1ff', topD: '#a3b3fa', arm: '#a8704a', fore: '#ffffff', hand: '#ffffff', pants: '#6a7cf0', boots: '#ffffff', belt: '#6a7cf0', chest: '#6a7cf0', trail: '#c2ccff', acc: '#ffffff', white: '#ecd8c4' } }, 'hero'));
})();
