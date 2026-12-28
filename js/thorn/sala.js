'use strict';
// Shattered Worlds — Sala, the Deadwell Rider (The Thorn King). Her town died of thirst; the one thing in it that still ran was
// the engine of its pump, and she built a motorbike round it. She fights on foot, and out of the saddle: every skill is the
// bike, which comes from behind when she wants it and rolls on into the dust without her.
//   passive in the saddle she takes a third less; and the last blow of J calls the bike, which goes through alone
//   U       Front Wheel: up on the back wheel, and down on you (in the air: down, front wheel first)              (power)
//   S+U     Burnout: she turns it round, and the back wheel throws a fan of fire and dirt
//   I       Full Throttle: a breath of engine, then straight through you                                          (power)
//   S+I     Jump: a ramp of scrap comes up out of the ground; over it, and down where you stood
//   W+O     Road Drag: a hook on a chain; she drags you the length of the road and throws you off the end of it   (grab)
//   S+O     Dry Tank      O  Burning Road: Front Wheel comes down twice, Burnout is all fire, Full Throttle comes back, Jump
//           bounces once more; and where she has ridden the ground burns
//   W+I     Deadwell: one headlight far off in the dust, then forty
// The rider is her own sprite in poses of its own (hands on the grips, feet on the pegs, worked out for every angle of the
// bike); the bike is a sculpture, its wheels turn. Lengths on the bike are measured from its rear axle, forward and up.
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc } = TH, PI = Math.PI, RD = PI / 180, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, hyp = Math.hypot, atan = Math.atan2;
  const DUST = ['#4a3020', '#8a5e3c', '#c8986a', '#f0d2a4'], FIRE = ['#5a1404', '#d8440c', '#ff9a2a', '#ffe9a0'], LIGHT = '#ffe9a0', EDGE = { edge: '#0b070b' }, awake = p => p.awakeT > 0;
  const poly = (c, f, L) => { c.fillStyle = f; c.beginPath(); L.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); };
  const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };   // [[t, value], ...]

  // ================= the bike =================
  const AX = 54, WR = 13, SEAT = [11, 17], GRIP = [31, 29], PEG = [20, 4], LAMP = [51, 21], PIPE = [-25, -5];   // front axle, wheels, seat, grips, pegs, headlight, exhaust
  const STEP = 7.5, LO = -4, HI = 9, snap = th => max(LO, min(HI, R(th / STEP)));                                  // its nose: 30 degrees down to 67 up
  const rot = (v, i) => { const a = i * STEP * RD, c = cos(a), s = sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const axle = i => WR + max(0, -AX * sin(i * STEP * RD)), HIP = -14, rear = i => HIP - rot(SEAT, i)[0];           // how high the rear axle is; where her hips are beside p.x, and so the rear axle
  const BLACK = TH.mat('metal', '#4a4254', { len: 3, amp: 0.6 }), STEEL = TH.mat('metal', '#9290a0', { len: 3, amp: 0.7 }), DARK = TH.mat('metal', '#322c3a', { len: 3, amp: 0.5 }), RUST = TH.mat('metal', '#a8562c', { len: 3, amp: 1 }), SADDLE = TH.mat('skin', '#6a4028'), TYRE = TH.mat('plain', '#3a3442');
  const ring = r => { const L = []; for (let i = 0; i < 20; i++) L.push([cos(i * PI / 10) * r, sin(i * PI / 10) * r]); return L; };
  // a wheel: eight pictures from one spoke to the next, and one so fast that the spokes are gone
  const wheel = (i, fast) => sc('salawheel' + (fast ? 'f' + (i & 1) : i), 38, 38, 19, 19, S => {
    const a = i / 8 * PI * 2 / 7; S.group(TYRE, { sm: 0, sd: 3 }, () => { S.ell(0, 0, WR, WR, 0); if (!fast) for (let k = 0; k < 14; k++) { const q = a + k * PI / 7; S.cap(cos(q) * (WR - 0.6), sin(q) * (WR - 0.6), 1.7, cos(q) * WR, sin(q) * WR, 1.5); } });
    S.group(STEEL, { sm: 0, z: 14, sd: 5 }, () => S.ell(0, 0, 9, 9, 0, { h: 0.3 })); S.poly(ring(7.6), '#120c14');
    if (fast) for (let k = 0; k < 3; k++) { const L = []; for (let j = 0; j < 7; j++) { const q = (i & 1) * 0.9 + k * PI * 2 / 3 + j * 0.2; L.push([cos(q) * 5.4, sin(q) * 5.4]); } S.ln(L, '#7c7888', 1); }
    else for (let k = 0; k < 7; k++) { const q = a + k * PI * 2 / 7; S.ln([[cos(q) * 2, sin(q) * 2], [cos(q) * 7.6, sin(q) * 7.6]], k % 2 ? '#c4c2d0' : '#8a8798', 1); }
    S.poly(ring(2.6), '#8e8c9c'); S.px(-1, -1, '#ffffff'); S.ln([[-6, -10], [-2, -11.4], [3, -11]], '#8a8094', 1);
  }, EDGE);
  // everything but the wheels, its nose at step i; it hangs from the rear axle
  const body = i => sc('salabike' + i, 118, 122, 34, 74, S => {
    S.rotate(-i * STEP * RD); const u = f => (...a) => { const L = []; for (let k = 0; k < a.length; k += 2) L.push([a[k], -a[k + 1]]); return f(L); }, cap = (x, y, r, x1, y1, r1) => S.cap(x, -y, r, x1, -y1, r1);
    S.group(DARK, { sm: 0, z: -5, sd: 2 }, () => { cap(45, 26, 1.6, 55, 1, 1.6); });                                                                         // the far side of the fork
    S.group(BLACK, { sm: 0.5, sd: 4 }, () => { cap(0, 0, 2.6, 19, 1, 2.8); cap(12, 11, 2.2, 43, 22, 2.6); cap(43, 21, 2.2, 37, -4, 2.2); cap(37, -5, 2.4, 16, -5, 2.4); });   // the frame
    S.group(BLACK, { sm: 0, z: 9, sd: 6 }, () => { cap(-13, 7, 1.7, -9, 13, 1.9); cap(-9, 13, 1.9, 0, 16.4, 2); cap(0, 16.4, 2, 7, 14.6, 1.8); });              // over the back wheel
    S.group(STEEL, { sm: 1, z: 5, sd: 8 }, () => { S.ell(28, 2, 9.4, 6.8, 0); }); S.group(DARK, { sm: 0, z: 11, sd: 9 }, () => { S.ell(23, 1.6, 4, 4, 0); S.ell(32.4, 2, 3.2, 3.2, 0); });
    S.group(STEEL, { sm: 0, z: 7, sd: 11 }, () => { cap(24, 4, 4.8, 19.4, 12, 4.6); cap(31, 4, 4.8, 36, 12.6, 4.6); });                                       // two cylinders, with their fins
    for (const [x, y, dx, dy] of [[24, 4.4, -0.5, 0.87], [31, 4.4, 0.5, 0.87]]) for (let k = 1; k < 5; k++) { const X = x + dx * k * 2.3, Y = y + dy * k * 2.3; u(L => S.ln(L, '#2a2530', 1))(X - dy * 5, Y + dx * 5, X + dy * 5, Y - dx * 5); }
    S.group(RUST, { sm: 0.6, z: 12, sd: 13 }, () => { cap(37, 8, 1.8, 39, -2, 1.9); cap(39, -2, 1.9, 33, -8, 2); cap(33, -8, 2, -8, -7, 2.4); }); S.group(STEEL, { sm: 0, z: 14, sd: 14 }, () => { cap(-8, -7, 3, -22, -5, 3.8); }); S.poly([[-26, 1.8], [-23.6, 1.8], [-23.6, 8.2], [-26, 8.2]], '#1a0c08'); S.ln([[-9, 9.4], [-20, 7.6]], '#e8e6f0', 1);   // the exhaust
    S.group(BLACK, { sm: 2, z: 15, sd: 16 }, () => { S.ell(31, -19.4, 10.6, 5, -0.12); cap(24, 17.6, 3.6, 39, 20.6, 4.8); });                                 // the tank, and on it a line struck through
    u(L => S.ln(L, '#f0e4cc', 1))(25, 18.6, 38, 20.4); u(L => S.ln(L, '#f0e4cc', 1))(29, 15.8, 34, 23);
    S.group(SADDLE, { sm: 1, z: 13, sd: 18 }, () => { cap(4, 13.4, 2.8, 18, 13, 3.2); cap(4, 13.6, 2.6, -1.4, 18.6, 1.8); });
    S.group(STEEL, { sm: 0, z: 16, sd: 20 }, () => { cap(43.6, 27, 1.9, 54, 0, 1.9); cap(50, 10.4, 2.7, 54, 0, 2.5); }); S.group(DARK, { sm: 0, z: 21, sd: 21 }, () => S.ell(54, 0, 2.6, 2.6, 0)); S.px(53, -1, '#ffffff');   // the fork
    S.group(STEEL, { sm: 0, z: 20, sd: 22 }, () => { cap(43.4, 27, 1.7, 38, 30.6, 1.6); }); S.group(SADDLE, { sm: 0, z: 22, sd: 23 }, () => { cap(38, 30.6, 1.9, 30.4, 29, 1.9); });                     // the bars
    S.group(BLACK, { sm: 0.5, z: 23, sd: 25 }, () => { S.ell(48.4, -21.4, 5.4, 5.6, 0); }); u(L => S.poly(L, '#fff6d8'))(50, 26, 53.4, 24.6, 54.4, 21.4, 53.4, 18.2, 50, 16.8);
  }, EDGE);

  // ================= fire, dust, light =================
  // one lick of fire standing on (0, 0): k its age 0-5, three kinds
  const lick = (k, v) => TH.pic('salalick' + k + v, 19, 31, c => {
    c.translate(0, 13); const H = [7, 14, 21, 19, 13, 7][k], W = [3, 5, 6, 5, 4, 2][k], s = [1, -1, 0.4][v] * [1, 2, 3, 4, 4, 3][k], up = k > 3 ? -(k - 3) * 6 : 0;
    [[1, k > 3 ? '#8a2408' : '#d8440c'], [0.7, k > 4 ? '#d8440c' : '#ff9a2a'], [0.42, k > 4 ? '#ff9a2a' : '#ffe9a0']].forEach(([q, col]) => { const w = W * q, h = H * (0.35 + 0.65 * q); poly(c, col, [[-w, up], [-w * 1.1, up - h * 0.36], [-w * 0.3 + s * 0.4, up - h * 0.62], [s, up - h], [w * 0.7 + s * 0.3, up - h * 0.55], [w * 1.1, up - h * 0.28], [w * 0.8, up]]); }); if (k < 3) rect(c, '#ffffff', -1, up - H * 0.22, 2, H * 0.16);
  }, { outline: false });
  const lickAt = (ctx, x, y, t, i, o) => { const u = (t * 0.045 + h2(i, 21)) % 1, k = min(5, floor(u * 6)); TH.put(ctx, lick(k, i % 3), x, y - 13, h2(i, 8) > 0.5 ? 1 : -1, o); };
  const fork = (ctx, x, y, r, a) => { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (a === undefined ? 1 : a); rect(ctx, '#ffd27a', x - r, y, r * 2 + 1, 1); rect(ctx, '#ffd27a', x, y - r * 0.7, 1, r * 1.4 + 1); art.disc(ctx, '#ffd27a', R(x), R(y), max(1, R(r * 0.36))); art.disc(ctx, '#ffffff', R(x), R(y), max(1, R(r * 0.22))); ctx.globalAlpha = a0; };   // a light that looks at you
  // a solid cloud of dust, k 0-1 its age: it swells, climbs, and comes apart from the edge
  const cloud = (ctx, x, y, r, k, cols, sd, flat) => {
    if (k < 0 || k >= 1) return; const n = 17, q = r * (0.45 + 0.55 * out(k * 2.2)), f = flat || 0.6, a = sd || 0;
    for (let c = 0; c < cols.length; c++) for (let i = 0; i < n; i++) { const u = Math.sqrt((i + 0.4) / n), b = i * 2.4 + a, s = q * (0.4 - u * 0.13) * c1((1.12 - u * 0.45 - h2(i, a) * 0.3 - k) * 3.4) * (1 - c * 0.22); if (s >= 1) art.disc(ctx, cols[c], R(x + cos(b) * u * q * 0.74 - c * s * 0.18), R(y + sin(b) * u * q * 0.74 * f - k * r * 0.34 - c * s * 0.3), R(s)); }
  };
  // the cone of its headlight, from the lamp along the ground
  const cone = (ctx, x, y, d, i, L, k) => { const a = -i * STEP * RD, a0 = ctx.globalAlpha; for (const [w, q] of [[0.34, 0.1], [0.2, 0.13]]) { ctx.globalAlpha = a0 * q * k; poly(ctx, '#ffcf70', [[R(x), R(y - 3)], [R(x + d * cos(a - w * 0.6) * L), R(y + sin(a - w * 0.6) * L)], [R(x + d * cos(a + w) * L), R(y + sin(a + w) * L)], [R(x), R(y + 3)]]); } ctx.globalAlpha = a0; };
  // the whole machine: (x, y) its rear axle on the screen, d where it points, i its nose, w how far the wheels have turned
  // o { fast, fire how much comes out of the pipe, hot the tyres burn, t, lamp, a, L length of the light }
  function machine(ctx, x, y, d, i, w, o) {
    o = o || {}; const f = rot([AX, 0], i), l = rot(LAMP, i), e = rot(PIPE, i), t = o.t || 0, ph = ((R(w / (PI * 2 / 7) * 8) % 8) + 8) % 8, X = v => x + d * v[0], Y = v => y - v[1];
    if (o.lamp) cone(ctx, X(l), Y(l), d, i, o.L || 96, o.lamp);
    if (o.hot) for (const q of [[0, 0], f]) for (let k = 0; k < 6; k++) { const a = PI * (0.62 + k * 0.17), r = WR - 1; lickAt(ctx, X(q) + d * cos(a) * r, Y(q) - sin(a) * r * 0.9 + 4, t * 1.6, k + (q === f ? 7 : 0)); }
    blit(ctx, wheel(ph, o.fast), x, y, d, o.a); blit(ctx, wheel(ph, o.fast), X(f), Y(f), d, o.a); blit(ctx, body(i), x, y, d, o.a);
    if (o.fire) { const n = R(4 + o.fire * 3), a = i * STEP * RD; for (let k = 0; k < n; k++) { const u = (t * 0.13 + k / n) % 1, L = (6 + 15 * o.fire) * u, r = max(1, R((1 - u) * (2.4 + o.fire * 1.6))); art.disc(ctx, u < 0.3 ? '#fff6d0' : u < 0.55 ? '#ffb52e' : u < 0.8 ? '#e8500c' : '#6a4030', R(X(e) - d * cos(a) * L), R(Y(e) + sin(a) * L - u * u * 7 + (h2(k, 5) - 0.5) * 3), r); } }
    if (o.lamp) fork(ctx, X(l) + d, Y(l), 4 + 5 * o.lamp + (t % 4 < 2 ? 1 : 0));
  }

  // ================= the rider =================
  // js/clan-poses.js and js/anim2.js bake a fighter's frames again after loading, so her hair and the tyre go on wherever they are baked
  const SCALE = 1.1, U = 6 * SCALE, T = 7 * SCALE, BACK = 12 * SCALE;
  // two bones l long from here to (x, y) (y down), the joint bent to side s: [the first one's angle, the bend], 0 = down, 90 = forward
  const bones = (x, y, l, s) => { const d = min(2 * l - 0.1, max(2, hyp(x, y))), a = atan(x, y), b = Math.acos(d / (2 * l)); return [(a - s * b) / RD, 2 * s * b / RD]; };
  const sit = (i, lean, o) => {   // in the saddle, the nose of the bike at step i
    o = o || {}; const s = rot(SEAT, i), g = rot(GRIP, i), f = rot(PEG, i), L = lean * RD, up = axle(i) + s[1], sx = s[0] + sin(L) * BACK, sy = s[1] + cos(L) * BACK;
    const arm = dx => bones(g[0] - sx + dx, -(g[1] - sy + 2 * SCALE), U, 1), leg = (dx, dy) => { const q = bones(f[0] - s[0] + dx, -(f[1] + dy - s[1]), T, -1); return [q[0], -q[1]]; };
    const a = o.aF || arm(-1), b = o.aB || arm(1), l = o.lF || leg(-1, 0), m = o.lB || leg(4, 1);
    return Object.assign({ lean, aF: a[0], aFe: a[1], aB: b[0], aBe: b[1], lF: l[0], lFk: l[1], lB: m[0], lBk: m[1], air: 1, hx: HIP / SCALE, hy: 14 + (2 - up) / SCALE, tr: 94 }, o.more);
  };
  const RIDE = []; for (let i = LO; i <= HI; i++) RIDE.push(sit(i, 30 - i * STEP * 0.72));
  const OWN = {
    saride: RIDE,
    satuck: [sit(0, 56, { more: { tr: 98 } })],                                                                                 // flat over the tank
    sarev: [sit(0, 14, { more: { tr: 44 } }), sit(0, 18, { more: { tr: 56 } })],                                                // waiting to go
    saskid: [sit(0, -14, { lF: [48, 16], more: { tr: 118 } })],                                                                  // hard on the brake, a boot out in front
    sahook: [sit(0, 10, { aF: [176, 16], more: { tr: 40 } }), sit(0, 10, { aF: [206, 24], more: { tr: 50 } }), sit(0, 34, { aF: [88, 0], more: { tr: 80 } }), sit(0, 38, { aF: [-82, -8], more: { tr: 96 } }), sit(0, -8, { aF: [158, 14], more: { tr: 30 } })],   // swinging it, throwing it, towing, over her head
    sahop: [{ lean: 12, aF: 96, aFe: 16, aB: 70, aBe: 30, lF: 74, lFk: 84, lB: -26, lBk: 60, air: 1, hx: -6, hy: -9, tr: 60 }, { lean: 6, aF: 60, aFe: 30, aB: 20, aBe: 40, lF: 30, lFk: 50, lB: -30, lBk: 40, air: 1, hx: -4, hy: -5, tr: 40 }],   // into the saddle, out of it
    sagog: [sit(0, 4, { aF: [112, 96], more: { tr: 26 } }), sit(0, 6, { more: { tr: 30 } })]                                      // a hand at her goggles
  };
  Object.assign(art.POSES, OWN);
  const RUBBER = ['#17131b', '#2c2733', '#4a4454', '#726b80'];
  function dress(id, frames) {
    const s = art.sheets[id], z = s && s.job; if (!z || !z.paint) return; const old = z.paint, cfg = s.cfg, fw = s.fw, fh = s.fh, S = SCALE, lw = max(2, R((cfg.limb || 3) * S)), C = cfg.c;
    const geo = q => {
      const leg = (t, k) => cos(t * RD) * T + cos((t - k) * RD) * T, gy = fh - 4, hy = q.air ? gy - 2 * T + (q.hy || 0) * S : gy - max(leg(q.lF, q.lFk), leg(q.lB, q.lBk)), hx = fw / 2 + (q.hx || 0) * S, sl = sin(q.lean * RD), cl = cos(q.lean * RD), a = q.aF * RD, b = (q.aF + q.aFe) * RD, sx = hx + sl * BACK, sy = hy - cl * BACK;
      return { hx, hy, sl, cl, sx, sy, X: sx + sl * 6 * S + S, Y: sy - cl * 6 * S, e: [sin(a) * U, cos(a) * U], h: [(sin(a) + sin(b)) * U, (cos(a) + cos(b)) * U], w: min(112, (q.tr === undefined ? 14 : abs(q.tr)) * 0.75 + 34) };
    };
    // a mane bleached white, blown back
    const back = (x, g) => [[-26, 9, C.hairD], [2, 12, C.hair], [24, 10, C.hairD], [44, 12, C.hair], [64, 9, C.hair]].forEach(([a, l, c], k) => { const q = (g.w + a - 14) * RD, bx = g.X - 2 - k * 0.3, by = g.Y + 2 - k * 1.7, nx = cos(q) * 2.1, ny = sin(q) * 2.1; poly(x, c, [[bx - nx, by - ny], [bx - sin(q) * l * S, by + cos(q) * l * S], [bx + nx, by + ny]]); });
    // a black tyre slung over her shoulder and across her back, and the arm that comes out of it
    const front = (x, g, lean) => {
      if (abs(lean) < 70) { const cx = lerp(g.sx, g.hx, 0.4) - g.cl * 1.6, cy = lerp(g.sy, g.hy, 0.4) - g.sl * 1.6, n = 26, at = (k, r) => { const a = k / n * PI * 2, u = cos(a) * 5.4 * r, v = sin(a) * 8.8 * r; return [cx + g.cl * u - g.sl * -v * 1, cy + g.sl * u + g.cl * v]; };
        for (let k = 0; k < n; k++) { const q = at(k, 1); art.disc(x, RUBBER[0], R(q[0]), R(q[1]), 2); } for (let k = 0; k < n; k++) { const q = at(k, 0.98), lit = k > 15 && k < 25; rect(x, k % 2 ? RUBBER[1] : lit ? RUBBER[3] : RUBBER[2], R(q[0]) - 1, R(q[1]) - 1, 2, 2); } }
      const ax = g.sx + S, ay = g.sy + 2 * S; art.line(x, C.arm, ax, ay, ax + g.e[0], ay + g.e[1], lw); art.line(x, C.fore, ax + g.e[0], ay + g.e[1], ax + g.h[0], ay + g.h[1], max(2, lw - 1)); rect(x, C.hand, ax + g.h[0] - lw / 2, ay + g.h[1] - lw / 2, lw, lw);
    };
    const GEO = frames.map(geo); art.sheets[id] = art.sheet({ fw, fh, cols: s.cols, ox: s.ox, oy: s.oy, anims: s.anims, cfg }, { n: z.n, paint(x, i) { back(x, GEO[i]); old(x, i); front(x, GEO[i], frames[i].lean); }, passes: z.passes, face: z.face });
  }
  const _bake = art.bake; art.bake = function (id, cfg, set) {
    if (!/^sala(_aw)?([+#]|$)/.test(id)) return _bake.apply(this, arguments);
    const L = art.SETS[set], all = set === 'hero' ? L.concat(Object.keys(OWN)) : L; art.SETS[set] = all; try { _bake.apply(this, arguments); } finally { art.SETS[set] = L; }
    const F = []; all.forEach(n => (art.POSES[n] || []).forEach(q => F.push(q))); dress(id, F);
  };

  // ================= in the saddle =================
  // p.thB: { on, d where it points, th its nose in degrees, w how far the wheels have turned, v its speed, in 0-1 is it under her yet, up above the ground, fire, fast, hot, lamp, sh it shakes }
  const st = p => p.thB || (p.thB = { on: false }), towing = p => { const f = TH.fOf(p), h = f && f.shots.find(s => s && s.isHold && !s.gone); return h && h.d.look === 'saDrag' ? h : null; };
  function call(p, z, d) {   // it is there: out of the dust behind her, in five frames
    const b = st(p); z.shots.forEach(s => { if (s && s.isBike && s.p === p && !s.pass) s.t = max(s.t, 16); });
    Object.assign(b, { on: true, d, th: 0, v: 14, w: b.w || 0, t: 0, in: 0, fire: 0.7, lamp: 1, L: 96, fast: false, hot: awake(p), up: 0, sh: 0 }); sfx('dash');
    show(z, p.x - d * 92, p.y, 22, (ctx, x, y, t) => cloud(ctx, x + d * t * 2, y - 11, 27, t / 22, DUST.slice(0, 3), 1)); return b;
  }
  const roll = (b, t) => { b.t++; b.w += b.v / WR; b.in = t > 5 ? 1 : out(t / 5.5); };
  // the bike without her: on from (x, the ground), v a frame, into a cloud of its own dust
  function alone(p, z, x, gy, d, v, o) {
    let w = o.w || 0, vy = 0; const s = show(z, x, gy, 38, (ctx, sx, sy, t) => {
      const i = o.hurt ? R(sin(t * 0.75) * 2 * (1 - t / 38)) : R((o.i || 0) * max(0, 1 - t / 5)); if (t < 21) machine(ctx, sx, sy - axle(i), d, i, w, { t, fire: 0.3, hot: o.hot, lamp: o.hurt ? 0 : 0.8 * (1 - t / 21), L: 60 });
      if (t > 3) { cloud(ctx, sx + d * 34, sy - 17, 14 + 24 * c1((t - 3) / 12), c1((t - 9) / 29), DUST.slice(0, 3), 2); cloud(ctx, sx + d * 4, sy - 12, 8 + 20 * c1((t - 3) / 14), c1((t - 7) / 27), DUST.slice(0, 3), 5); } if (o.hurt && t < 18) for (let k = 0; k < 6; k++) { const u = (t * 0.17 + k / 6) % 1; rect(ctx, k % 2 ? '#ffe9a0' : '#ff9a2a', sx - d * u * 34, sy - 2 - sin(u * PI) * (6 + k * 2), 2, 1); }
    }, { tick(q, g, zz) { q.x = SW.clamp(q.x + d * v, -30, zz.pw + 30); w += v / WR; v *= 0.985; const f = N.floorY(zz, SW.clamp(q.x, 20, zz.pw - 20), q.y - 4); if (q.y < f) { vy += 0.55; q.y = min(f, q.y + vy); } } });
    s.isBike = true; s.p = p; return s;
  }
  function off(p, z, b, hurt) { const i = snap(b.th); b.on = false; alone(p, z, p.x + b.d * rear(i), p.y, b.d, hurt ? 4.2 : 5.4, { i, hurt, hot: b.hot, w: b.w }); if (hurt) { sfx('block'); fx.dust(p.x, p.y, 8); } }
  // a skill in the saddle: n frames of step(t, b, z); in the last three she is on her own feet again
  function saddle(p, z, n, step, turned) {
    const b = call(p, z, turned ? -p.face : p.face);
    z.shots.push(new N.Drive(p, n, (t, q, zz, g) => {
      if (t > n - 4) { if (b.on) { off(p, zz, b); const e = TH.foe(p); if (e) p.face = e.p.x >= p.x ? 1 : -1; } p.pose = ['sahop', 1]; p.vx *= 0.6; return; }
      roll(b, t); p.pose = null; const r = step(t, b, zz, g); if (r === false) return false; p.face = b.d; if (!p.pose) p.pose = t < 4 ? ['sahop', 0] : ['saride', snap(b.th) - LO];
    }, (q, zz) => { if (b.on) off(p, zz, b); }));
    return b;
  }
  const SAD = { cast: 1, ult: 1, awaken: 1 };
  const draw = {
    before(ctx, p, x, y) {
      if (G.scene === 'vs' && warm < READY.length && SW.frame % 2) READY[warm++](); const b = p.thB; if (!b || !b.on || !SAD[p.state]) return;
      const i = snap(b.th), k = 1 - b.in, s = b.sh ? (b.t % 2 ? 1 : 0) : 0; machine(ctx, x + b.d * (rear(i) - k * 126), y - axle(i) - (b.up || 0) - s, b.d, i, b.w, { fast: b.fast, fire: b.fire, hot: b.hot, t: b.t, lamp: b.lamp, L: b.L });
    },
    after(ctx, p, x, y) { const t = p.t || 0; if (awake(p)) for (let k = 0; k < 4; k++) { const u = (t * 0.028 + k / 4) % 1; rect(ctx, u < 0.4 ? '#ffe9a0' : u < 0.7 ? '#ff9a2a' : '#d8440c', x - p.face * (4 + u * 14) + (h2(k, 3) - 0.5) * 12, y - 20 - u * 30, 2, u < 0.6 ? 2 : 1); } }
  };
  // pictures made one a frame while a round begins, so that nothing has to be made in the middle of a move
  const READY = []; let warm = 0;

  // ================= what is left on the road =================
  const pal = hot => (hot ? [FIRE[0], FIRE[2], FIRE[3]] : [DUST[0], DUST[2], DUST[3]]), inZ = (z, x, m) => SW.clamp(x, m || 18, z.pw - (m || 18));
  // she goes n px along the floor: through anybody, but not through a wall or off an edge
  const go = (p, z, dx) => { const s = dx < 0 ? -1 : 1; for (let k = abs(R(dx)); k-- > 0;) { const x = p.x + s; if (x < 18 || x > z.pw - 18 || z.hit(x - p.w / 2, p.y - p.h, p.w, p.h - 4) || (p.onGround && !z.hit(x - 4, p.y, 8, 6, true))) return false; p.x = x; } return true; };
  // a wheel comes down: the floor breaks
  const thud = (z, x, gy, k, hot) => {
    sfx('explode'); sfx('heavy'); fx.shake(8 * k, 12); G.hitstop = max(G.hitstop, 3); fx.dust(x, gy, 12); burst(z, x, gy - 5, { r: 25 * k, n: 14, cols: pal(hot), life: 22, flat: 0.45, up: 12 });
    show(z, x, gy, 48, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - c1((t - 32) / 16); TH.cracks(ctx, sx, sy, 58 * k, c1(t / 5), '#140c0a', hot ? '#ff9a2a' : '#6a4a34'); });
    if (hot) show(z, x, gy, 34, (ctx, sx, sy, t) => { const w = 56 * k * out(t / 12); for (let i = 0; i < 9; i++) if (h2(i, 4) < (34 - t) / 16) lickAt(ctx, sx + (i / 4 - 1) * w, sy + 1, t, i); });
  };
  // Burning Road: where a tyre has been the floor burns for n frames, and burns whoever stands on it
  function burning(p, z, o, gy, n, dmg) {
    const s = show(z, o.a, gy, n, (ctx, sx, sy, t) => { const a = min(o.a, o.b), w = abs(o.b - o.a), k = c1((n - t) / 22), x = sx - o.a + a, m = max(1, floor(w / 12)); if (w < 8) return; rect(ctx, '#140a08', x, sy - 1, w, 2); for (let i = 0; i <= m; i++) { if (h2(i, 17) > k) continue; const q = x + i * w / m; rect(ctx, (t + i * 3) % 9 < 5 ? '#ff9a2a' : '#d8440c', q - 4, sy - 1, 9, 1); lickAt(ctx, q + (h2(i, 2) - 0.5) * 6, sy + 1, t, i); } }, {
      hurts: true, tick(q) { const a = min(o.a, o.b), w = abs(o.b - o.a); q.hz.x = a + w / 2; q.hz.half = w / 2; if (q.t % 24 === 0 && w > 8) N.hit(a, gy - 16, w, 18, dmg, { kx: 0, ky: -0.8, stun: 10, status: { burn: 1 }, srcX: a + w / 2 }); }
    }); s.hz = { x: o.a, half: 1, at: n - n % 24, every: 24 }; return s;
  }

  // ================= Front Wheel =================
  function wheelie(p, z, dmg) {
    if (!p.onGround) return dive(p, z, dmg); const two = awake(p), d = p.face, hs = [new Set(), new Set()], TH2 = [[3, 0], [11, 60], [13, 66], [15, 0]].concat(two ? [[20, 0], [28, 56], [30, 60], [32, 0]] : []);
    saddle(p, z, two ? 46 : 30, (t, b, zz) => {
      b.th = key(t, TH2); b.v = b.th > 4 ? 12 : 3; b.fast = b.th > 20; b.fire = b.th > 8 ? 1.5 : 0.5; if (t === 4 || t === 21) sfx('charge'); const k = t === 15 ? 0 : t === 32 ? 1 : -1;
      if (t === 14 || t === 15 || t === 31 || t === 32) go(p, zz, d * 9); if (k < 0) return;
      N.hit(p.x + (d > 0 ? 2 : -54), p.y - 58, 52, 60, R(dmg * (k ? 0.42 : 1)), { hitSet: hs[k], kx: d * 2.6, ky: 1, stun: 34, heavy: true, down: true, srcX: p.x }); thud(zz, p.x + d * 30, p.y, k ? 1.25 : 1, two);
    });
  }
  function dive(p, z, dmg) {   // in the air: nose down, and the front wheel first
    const d = p.face, two = awake(p), hs = new Set(), h3 = new Set(); let land = 0;
    saddle(p, z, 70, (t, b, zz) => {
      b.fire = 1.4; b.fast = true; b.v = 14;
      if (land) { b.th = key(t - land, [[0, -30], [4, 0]]); p.vx = 0; return t < land + 10; }
      b.th = key(t, [[2, 0], [6, -30]]); if (t < 6) { p.vy = -0.8; p.vx = d; } else { p.vy = 9; p.vx = d * 3.8; N.hit(p.x + (d > 0 ? -6 : -46), p.y - 46, 52, 50, R(dmg * 0.55), { hitSet: hs, kx: d * 1.4, ky: 5, stun: 26, heavy: true, srcX: p.x }); }
      if (t > 6 && p.onGround) { land = t; p.vx = 0; thud(zz, p.x + d * 26, p.y, 1.1, two); N.hit(p.x + d * 24 - 42, p.y - 30, 84, 32, R(dmg * 0.55), { hitSet: h3, kx: d * 3, ky: -3, stun: 30, heavy: true, down: true, srcX: p.x }); }
    });
  }

  // ================= Burnout =================
  // the fan behind the back wheel: tongues of fire at the tyre, then clods of the road; x0, y0 where the tyre stands, q its age, k how much is left
  function fan(ctx, x0, y0, d, L, q, k, hot) {
    const g = c1(q / 7); if (k > 0.05) for (const [c, l, w] of [[FIRE[0], 0.66, 1], ['#d8440c', 0.54, 0.74], ['#ff9a2a', 0.4, 0.5], ['#fff0b8', 0.24, 0.28]]) for (const a of [0.08, 0.36, 0.68]) { const r = L * (hot ? 1.42 : 1.06) * l * g * k * (0.86 + 0.14 * sin(q * 1.7 + a * 9)) * (1 - a * 0.36), x = cos(a), y = -sin(a), e = 15 * w; poly(ctx, c, [[R(x0), R(y0 - 1)], [R(x0 + d * (x * r * 0.5 - y * e)), R(y0 + y * r * 0.5 + x * e * 0.5)], [R(x0 + d * x * r), R(y0 + y * r - 2)], [R(x0 + d * (x * r * 0.5 + y * e)), R(y0 + y * r * 0.5 - x * e)]]); }
    for (let i = 0; i < 74; i++) {
      const u = (q * 0.052 + h2(i, 1)) % 1, l = L * u * (0.74 + 0.34 * h2(i, 3)); if (u > g || u > k + 0.25 * h2(i, 6)) continue; const a = 0.05 + 0.98 * h2(i, 2) ** 1.2, x = x0 + d * cos(a) * l, y = min(y0 - 1, y0 - sin(a) * l * 0.94 + u * u * 30 - 2), s = max(1, R(1 + u * 6.4 * h2(i, 4)));
      const c = u < 0.2 ? '#fff0b8' : hot ? (u < 0.5 ? '#ff9a2a' : u < 0.8 ? '#d8440c' : '#6a1c08') : u < 0.36 ? '#ff9a2a' : DUST[1 + i % 3]; if (s > 2) { art.disc(ctx, hot ? '#3a0c04' : DUST[0], R(x), R(y), s); art.disc(ctx, c, R(x), R(y - 1), s - 1); } else rect(ctx, c, x, y, s + 1, s);
    }
  }
  function burnout(p, z, dmg) {
    const d = p.face, two = awake(p), hits = two ? 7 : 5, n = two ? 46 : 36, L = two ? 158 : 118, T0 = 12, gy = p.y, each = max(4, R(dmg / hits)); let x0 = p.x + d * 32;
    const b0 = saddle(p, z, n, (t, b) => {
      if (!p.onGround) p.vy = min(p.vy, 0.6); if (t === 6) { b.d = -d; sfx('swing'); fx.dust(p.x + d * 24, p.y, 10); }   // she throws it round
      if (t >= 6) { b.fast = true; b.v = 24; b.sh = 1; b.fire = 1.8; b.lamp = 0.6; b.L = 60; x0 = p.x + d * 32; if (t === 7) { sfx('charge'); sfx('roar'); } p.vx = 0; }
      const k = (t - T0) / 4; if (k < 0 || k >= hits || k % 1) return; const end = k === hits - 1; sfx(k % 2 ? 'burst' : 'zap'); fx.shake(3, 4);
      N.hit(d > 0 ? p.x + 16 : p.x - L, p.y - 56, L - 16, 60, each, { kx: d * (end ? 5.4 : 1.5), ky: end ? -3.2 : -0.9, stun: end ? 30 : 17, heavy: end, srcX: p.x, status: two ? { burn: 1 } : undefined });
    });
    show(z, p.x, gy, n + 14, (ctx, sx, sy, t, v) => { const q = t - T0 + 4, k = 1 - c1((t - n + 4) / 14), X = sx - v.x + x0, Yy = sy - v.y + p.y; if (q < 0) return; for (let j = 0; j < 2; j++) { const u = (q + j * 13) % 26; if (q >= j * 13 && q - u < n - 16) cloud(ctx, X - d * (14 + u * 0.7), Yy - 16 - u * 0.9, 25, u / 26, ['#4c4450', '#8a8090', '#c4bcc6'], j, 0.8); } cloud(ctx, X + d * L * 0.72, Yy - 16, 40, c1(q / 58), hotDust(two), 1, 0.7); fan(ctx, X, Yy, d, L, q, k, two); }, { while: v => b0.on || v.t >= n - 4 });
    if (two) burning(p, z, { a: x0, b: inZ(z, x0 + d * 104, 10) }, gy, 150, 5);
  }
  const hotDust = hot => (hot ? ['#4a1408', '#a83a10', '#e87a24'] : DUST.slice(0, 3));

  // ================= Full Throttle =================
  function throttle(p, z, dmg) {
    const d = p.face, two = awake(p), T0 = 14, RUN = 12, hs = [new Set(), new Set()], o = { a: p.x - d * 20, b: p.x - d * 20 }, gy = p.y, air = !p.onGround;
    const b0 = saddle(p, z, two ? 72 : 44, (t, b, zz) => {
      const k = two && t >= 40 ? 1 : 0, s = k ? t - 26 : t, f = k ? -d : d; if (air && s < T0 + RUN) p.vy = 0;
      if (t < T0) { b.v = 24; b.fast = t > 5; b.sh = t > 5; b.fire = 0.5 + t * 0.15; b.lamp = 1 + t * 0.05; b.L = 96 + t * 12; if (t > 3) p.pose = ['sarev', (t >> 1) % 2]; if (t === 5) { sfx('charge'); sfx('roar'); } return; }   // a breath of engine
      if (s < T0 + RUN) {   // straight through
        if (s === T0) { sfx('dash'); sfx('explode'); fx.shake(9, 12); show(zz, p.x - f * 30, p.y, 26, (ctx, sx, sy, q) => cloud(ctx, sx - f * q * 2, sy - 15, 36, q / 26, hotDust(two), 3)); }
        b.d = f; b.v = 32; b.fast = true; b.sh = 0; b.fire = 2.6; b.lamp = 1.3; go(p, zz, f * 19); p.pose = ['satuck', 0]; if (k) o.b2 = p.x; else o.b = p.x;
        N.hit(p.x - 42, p.y - 54, 84, 54, R(dmg * (k ? 0.42 : 1)), { hitSet: hs[k], kx: f * 3.2, ky: -5.6, stun: 42, heavy: true, launch: true, srcX: p.x - f * 60 }); return;
      }
      const u = c1((s - T0 - RUN) / 11); if (s === T0 + RUN) { sfx('block'); sfx('swing'); } if (s < T0 + RUN + 12) go(p, zz, f * 8 * (1 - u) * (1 - u)); b.th = u > 0.05 && u < 0.6 ? -7.5 : 0; b.v = 5 * (1 - u); b.fast = false; b.fire = 0.4; p.pose = ['saskid', 0]; if (s % 2 === 0 && u < 0.8) fx.dust(p.x + f * 30, p.y, 4); if (!k) o.b = p.x; if (two && t === 38) { b.d = -d; fx.dust(p.x, p.y, 14); sfx('swing'); }
    });
    // what the eye keeps: the headlight as one long line, the pipe as another; and the black line of the tyre on the floor
    const line = (ctx, sx, sy, a, b, k) => { const x = min(a, b) + sx, w = abs(b - a) * k, X = b > a ? b + sx - w : x; if (w < 6) return; rect(ctx, '#5a1404', X, sy - 13, w, 7); rect(ctx, '#d8440c', X, sy - 12, w, 5); rect(ctx, '#ff9a2a', X, sy - 11, w, 3); rect(ctx, '#fff0b8', X, sy - 10, w, 1); rect(ctx, '#ffd27a', X, sy - 36, w, 4); rect(ctx, '#ffffff', X, sy - 35, w, 2); for (let i = 0; i < 9; i++) rect(ctx, i % 2 ? '#f0d2a4' : '#c8986a', X + h2(i, 3) * w * 0.7, sy - 4 - h2(i, 4) * 44, w * (0.1 + 0.24 * h2(i, 5)), 1); };
    show(z, o.a, gy, two ? 78 : 50, (ctx, sx, sy, t) => { if (t < T0) return; line(ctx, sx - o.a, sy, o.a, o.b, 1 - c1((t - T0 - 5) / 18)); if (o.b2 !== undefined) line(ctx, sx - o.a, sy, o.b, o.b2, 1 - c1((t - 45) / 18)); });
    if (!air) show(z, o.a, gy, 170, (ctx, sx, sy, t) => { const x = min(o.a, o.b), w = abs(o.b - o.a); if (w < 6) return; ctx.globalAlpha = c1((170 - t) / 40); rect(ctx, '#120c0e', x + sx - o.a, sy - 1, w, 2); for (let i = 0; i < w / 7; i++) rect(ctx, '#3a2a28', x + sx - o.a + i * 7, sy - 1, 4, 1); });
    if (two && !air) TH.later(z, T0 + 3, () => { if (b0.on) burning(p, V.zone, o, gy, 192, 5); });
  }

  // ================= Jump =================
  // the ramp: a car door, a road sign and two girders, 46 long and 26 high
  const ramp = () => sc('salaramp', 66, 50, 8, 42, S => {
    const G1 = TH.mat('metal', '#6a5a5a', { amp: 0.8 }); S.group(G1, { sm: 0, sd: 2 }, () => { S.cap(40, 0, 2.2, 40, -22, 2.2); S.cap(24, 0, 2, 30, -15, 2); S.cap(40, -4, 1.8, 20, -10, 1.8); }); S.group(RUST, { sm: 0, z: 4, sd: 5 }, () => S.slab([[4, 0], [30, 0], [44, -4], [44, -20], [22, -12]], 2, 4)); S.group(STEEL, { sm: 0, z: 9, sd: 8 }, () => S.slab([[-3, 0], [47, -28], [51, -26], [51, -22], [4, 3]], 1.4, 4));
    S.poly([[13, -4], [24, -10], [26, -6], [15, -1]], '#e0a030'); S.ln([[16, -3], [24, -8]], '#1a0f0a', 1); for (const [x, y] of [[8, -4], [28, -15], [42, -23]]) S.px(x, y, '#ffffff'); S.ln([[30, -3], [34, -9], [40, -8]], '#3a1a10', 1);
  }, EDGE);
  function jump(p, z, dmg) {
    const e = TH.near(p, z, 330), d = e && (e.x - p.x) * p.face < -12 ? -p.face : p.face, two = awake(p), x0 = p.x, y0 = p.y, T0 = 12, T1 = 33, o = { x: inZ(z, x0 + d * SW.clamp(e ? (e.x - x0) * d : 140, 66, 236), 26) }, gy = N.floorY(z, o.x, (e ? min(e.y, y0) : y0) - 6), hs = new Set(), h3 = new Set(), h4 = new Set(), n = two ? 64 : 46; p.face = d;
    const b0 = saddle(p, z, n, (t, b, zz) => {
      b.fire = 1.6; b.v = 18; b.fast = t > 6; if (t === 5) { sfx('block'); sfx('burst'); fx.shake(4, 6); fx.dust(x0 + d * 60, y0, 10); N.hit(x0 + (d > 0 ? 34 : -92), y0 - 34, 58, 36, max(4, R(dmg * 0.12)), { hitSet: h4, kx: 0, ky: -4.6, stun: 26, srcX: x0 }); }
      if (t < 8) return; if (t < T0) { const k = t - 7; go(p, zz, d * 7); p.onGround = false; p.vy = 0; p.y = y0 - [0, 4, 11, 19, 26][k]; b.th = [0, 8, 20, 28, 32][k]; return; }
      if (t < T1) {   // over it
        if (t === T0) { sfx('dash'); sfx('roar'); fx.shake(5, 8); o.sx = p.x; } if (e && !e.dead && t < T1 - 8) o.x += SW.clamp(inZ(zz, e.x, 26) - o.x, -2.4, 2.4); const u = (t - T0) / (T1 - T0); p.x = lerp(o.sx, o.x, u); p.y = lerp(y0 - 26, gy, u) - sin(PI * u) * 96; p.vx = p.vy = 0; p.onGround = false; p.iframes = max(p.iframes, 2); b.th = key(t, [[T0, 34], [T0 + 8, 12], [T1 - 3, -28], [T1, -20]]); b.fire = 2; return;
      }
      const down = (k, set, s) => { p.y = gy; p.vy = 1; thud(zz, p.x + d * 12, gy, s, two); N.hit(p.x - 40, gy - 54, 80, 58, R(dmg * k * 0.72), { hitSet: set, kx: d * 1.6, ky: -5.4, stun: 40, heavy: true, launch: true, srcX: p.x }); N.hit(p.x - 86, gy - 18, 172, 20, max(4, R(dmg * k * 0.22)), { kx: d * 2, ky: -3, stun: 24, srcX: p.x }); show(zz, p.x, gy, 20, (ctx, sx, sy, q) => { const r = 24 + 74 * out(q / 14); ctx.globalAlpha = 1 - c1((q - 10) / 10); TH.oval(ctx, sx, sy - 2, r, r * 0.15, two ? '#ff9a2a' : '#c8986a', 3); TH.oval(ctx, sx, sy - 3, r - 3, r * 0.13, two ? '#ffe9a0' : '#f0d2a4', 1); }); };
      if (t === T1) { down(1, hs, 1.4); G.hitstop = max(G.hitstop, 5); } p.vx = 0; b.th = key(t, [[T1, -20], [T1 + 3, 0]]); b.fire = 0.6; if (!two) return;
      if (t >= T1 + 5 && t < T1 + 19) { const u = (t - T1 - 5) / 14; if (!u) { sfx('dash'); o.bx = p.x; } go(p, zz, d * 3.2); p.y = gy - sin(PI * u) * 46; p.vy = 0; p.onGround = false; p.iframes = max(p.iframes, 2); b.th = key(u, [[0, 22], [0.5, 4], [1, -22]]); } else if (t === T1 + 19) down(0.42, h3, 1.2);   // and once more
    });
    show(z, x0 + d * 41, y0, 52, (ctx, sx, sy, t) => { if (t < 5) return; const k = t < 9 ? out((t - 4) / 4) : 1 - inn((t - 34) / 16), up = R(34 * (1 - k)); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SW.W, sy + 1); ctx.clip(); blit(ctx, ramp(), sx, sy + up, d); ctx.restore(); if (t < 22) cloud(ctx, sx + d * 24, sy - 5, 28, (t - 5) / 17, DUST.slice(0, 3), 4, 0.4); if (t > 34) cloud(ctx, sx + d * 24, sy - 4, 26, (t - 34) / 18, DUST.slice(0, 3), 6, 0.4); });
    show(z, o.x, gy, T1, (ctx, sx, sy, t) => { const u = c1((t - 6) / (T1 - 6)), r = lerp(46, 26, u); if (t < 6) return; ctx.globalAlpha = 0.4; poly(ctx, LIGHT, [[sx - r, sy], [sx - r * 0.7, sy - 3], [sx + r * 0.7, sy - 3], [sx + r, sy], [sx + r * 0.7, sy + 3], [sx - r * 0.7, sy + 3]]); ctx.globalAlpha = 1; TH.oval(ctx, sx, sy, r, r * 0.16, t % 4 < 2 ? '#ffffff' : '#ff9a2a', 2, { sk: 5, a: t * 0.1 }); }, { hz: { x: o.x, half: 48, at: T1 }, tick(v) { v.x = o.x; if (v.hz) v.hz.x = o.x; }, while: v => b0.on || v.t > T1 - 2 });
  }

  // ================= Road Drag =================
  const hook = i => sc('salahook' + i, 30, 30, 15, 15, S => { S.rotate(i / 8 * PI * 2); S.group(STEEL, { sm: 0.5, sd: 3 }, () => { S.cap(-7, 0, 1.8, 2, 0, 2.2); S.cap(2, 0, 2.2, 8, 3, 2.2); S.cap(8, 3, 2.2, 7, 9, 2); S.cap(7, 9, 2, 1, 10, 1.6); S.cap(1, 10, 1.6, -1, 6.6, 0.8); }); S.group(STEEL, { sm: 0, z: 5, sd: 5 }, () => { S.ell(-9, 0, 3.4, 3.4, 0); }); S.px(-9, 0, '#120c14'); S.px(4, 0, '#ffffff'); }, EDGE);
  // links of a chain from one point to another; sag px it hangs through
  const chain = (ctx, x0, y0, x1, y1, sag, t) => { const L = hyp(x1 - x0, y1 - y0) + sag, n = max(2, R(L / 4.6)); for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + sin(u * PI) * sag + sin(u * 9 + (t || 0) * 0.9) * (sag ? 1 : 0), o = i & 1; if (!k) rect(ctx, '#0d090e', x - 3, y - 2, 6, o ? 4 : 5); else { rect(ctx, o ? '#6a6878' : '#b4b2c2', x - 2, y - 1, 4, o ? 2 : 3); if (!o) rect(ctx, '#2a2632', x - 1, y, 2, 1); } } };
  // her throwing hand in frame k of 'sahook', from p.x and the floor, for a bike that points in direction d
  const handAt = (k, d) => { const q = OWN.sahook[k], a = q.aF * RD, b = (q.aF + q.aFe) * RD, l = q.lean * RD, up = WR + SEAT[1]; return [d * (HIP + sin(l) * BACK + SCALE + (sin(a) + sin(b)) * U), -(up + cos(l) * BACK - 2 * SCALE - (cos(a) + cos(b)) * U)]; };
  const REACH = [[10, 14], [11, 44], [12, 76], [13, 100], [14, 116], [15, 122], [17, 122], [25, 14]];
  function drag(p, z, dmg) {
    const d = p.face, hs = new Set(), out2 = t => key(t, REACH);
    const b0 = saddle(p, z, 32, (t, b) => {
      b.v = 2; b.fire = 0.7; if (t === 5 || t === 9) sfx('swing'); if (t > 3) p.pose = t < 10 ? ['sahook', (t >> 1) % 2] : t < 26 ? ['sahook', 2] : ['sahook', 0]; if (t === 10) { sfx('dash'); sfx('block'); }
      if (t >= 11 && t <= 15) { const r = out2(t); N.hit(p.x + (d > 0 ? 6 : -r - 8), p.y - 48, r + 2, 46, dmg, { hitSet: hs, kx: -d * 2, ky: -2.4, stun: 32, heavy: true, srcX: p.x }); }
    });
    show(z, p.x, p.y, 30, (ctx, sx, sy, t) => {
      if (t < 4 || t > 26) return; const k = t < 10 ? (t >> 1) % 2 : 2, h = handAt(k, d), x = sx + h[0], y = sy + h[1]; if (t < 10) { const a = t * 1.15, X = x + d * cos(a) * 26, Yy = y - 8 + sin(a) * 9; TH.oval(ctx, x, y - 8, 26, 9, '#8a8898', 1, { sk: 3, a: a * d }); chain(ctx, x, y, X, Yy, 0, t); blit(ctx, hook(((R(a * 1.3) % 8) + 8) % 8), X, Yy, d); return; }
      const X = sx + d * out2(t), Yy = sy - 25; chain(ctx, x, y, X, Yy, t > 16 ? 9 : 0, t); blit(ctx, hook(0), X, Yy, d); if (t < 16) TH.rush(ctx, X, Yy + 12, d, t * 2, 7, '#f0d2a4', { h: 26, len: 34 });
    }, { on: p, while: () => b0.on && !towing(p) });
  }
  // held on the hook. The road behind the enemy is long enough: past them, and they come after. It is not: she turns round
  const towPose = back => t => { const m = back ? -1 : 1; return t < 5 ? ['sahook', 2, back && t > 2 ? -1 : 1] : t < 37 ? ['sahook', 3, m] : t < 44 ? ['sahook', 4, m] : ['sahook', 2, m]; };
  const PATH = back => (back ? [[5, 40, 8], [12, 52, 3], [36, 52, 3], [40, 30, 70], [43, -4, 92], [46, -34, 62], [50, -56, 0]] : [[5, 26, 10], [10, -26, 9], [14, -52, 3], [36, -52, 3], [40, -30, 70], [43, 4, 92], [46, 34, 62], [50, 56, 0]]);
  const DRAG = [0, 1].map(back => [0, 1].map(hot => ({ look: 'saDrag', len: 50, path: PATH(back), back, tick: hot ? [13, 18, 23, 28, 33] : [14, 22, 30], go: [back ? -5.6 : 5.6, 4.4], slam: hot ? 3 : 2, dmg: hot ? 76 : 50, pose: towPose(back) })));
  const tow = () => { const L = (V.f || []).filter(f => f && f.p && f.hero === 'sala'), a = (L.length > 1 && L.find(f => f.state === G.state)) || L[0], q = a && TH.foe(a.p); if (!q || !V.zone) return DRAG[0][0]; const f = q.p.x >= a.p.x ? 1 : -1; return DRAG[(f > 0 ? V.zone.pw - q.p.x : q.p.x) < 130 ? 1 : 0][awake(a.p) ? 1 : 0]; };
  const TOW = {
    body(q) { const t = q.t, m = q.h.d.back ? -1 : 1; if (t < 10) return { rot: m * 1.4 * c1(t / 8), dy: 6 * c1(t / 8) }; if (t < 37) return { rot: m * (1.5 + 0.12 * sin(t * 1.9)), dy: 10 - abs(sin(t * 0.8)) * 4 }; return { rot: m * (1.5 + PI * c1((t - 36) / 13)), dy: t > 46 ? 9 : 4 }; },
    front(ctx, q) {
      const t = q.t, m = q.h.d.back ? -q.f : q.f, k = t < 5 ? 2 : t < 37 ? 3 : t < 44 ? 4 : 2, h = handAt(k, m), x = q.PX + h[0], y = q.PY + h[1], cx = q.X + m * (t < 37 ? 6 : 0), cy = q.Y - (t < 37 ? 7 : 16), hot = awake(q.h.a.p); chain(ctx, x, y, cx, cy, t < 37 && t > 6 ? 3 : 0, t); blit(ctx, hook(t < 37 ? 4 : R((t - 36) * 0.6) % 8), cx, cy, m);
      if (t > 8 && t < 38) { for (let j = 0; j < 2; j++) { const u = (t + j * 7) % 14; cloud(ctx, q.X - m * (12 + u * 5), q.FY - 9, 23, u / 14, hotDust(hot), j + 1); } for (let i = 0; i < 16; i++) { const u = (t * 0.13 + h2(i, 1)) % 1, X = q.X - m * u * (26 + 54 * h2(i, 2)), Yy = q.FY - 2 - sin(u * PI * 0.8) * (6 + 22 * h2(i, 3)); rect(ctx, u < 0.4 ? '#fff0b8' : i % 2 ? '#ff9a2a' : '#c8986a', X, Yy, i % 3 ? 2 : 3, 2); } TH.rush(ctx, q.PX, q.PY, m, t * 2, 12, '#f0d2a4', { h: 60, len: 46, far: 110 }); }
      if (t >= 37 && t < 47) for (let i = 1; i < 6; i++) { const w = q.h.at(max(36, t - i * 0.9)); rect(ctx, i < 3 ? '#fff0b8' : '#ff9a2a', q.PX - q.h.a.p.x + w[0] - 3, q.PY - q.h.a.p.y + w[1] - 20, 7 - i, 7 - i); }
    },
    catch() { sfx('block'); sfx('heavy'); sfx('charge'); }, tick() { sfx('burst'); sfx('block'); fx.shake(4, 5); },
    out(q) { const h = q.h, z = V.zone, hot = awake(h.a.p); thud(z, h.qx, h.fy, hot ? 1.7 : 1.3, hot); }
  };

  // ================= the last blow of J: it comes when she whistles =================
  function fin(p, z, d) {
    const f = p.face, hs = new Set(); sfx('heavy'); N.hit(p.x + (f > 0 ? 0 : -52), p.y - 48, 52, 48, R(d * 0.4), { kx: f * 1.4, ky: -2, stun: 30, heavy: true, srcX: p.x }); sfx('dash'); sfx('roar');
    const s = alone(p, z, p.x - f * 96, p.y, f, 13, { i: 1, hot: awake(p) }), tick = s.tick; s.pass = true;
    s.tick = (q, g, zz) => { tick(q, g, zz); if (q.t < 24 && N.hit(q.x + (f > 0 ? -10 : -66), q.y - 46, 76, 46, max(4, R(d * 0.55)), { hitSet: hs, kx: f * 6, ky: -4.4, stun: 34, heavy: true, srcX: q.x - f * 40 })) { fx.shake(7, 9); sfx('explode'); burst(zz, q.x + f * 56, q.y - 20, { r: 22, n: 12, cols: pal(awake(p)), life: 18 }); } };
  }

  // ================= what she is =================
  const trait = {
    hurt(p, atk) { const b = p.thB; if (!b || !b.on || !atk.dmg || p.state === 'ult') return null; sfx('block'); fx.spark(p.x + b.d * 12, p.y - 24, '#ffe9a0', 8, 2.4); return Object.assign({}, atk, { dmg: max(1, R(atk.dmg * 0.66)) }); },
    tick(p, g, z) {
      const b = p.thB, h = towing(p); if (!b) return;
      if (h) {   // with somebody on the hook
        const t = h.t, w = h.d.back ? -h.dir : h.dir; if (b.d !== w && t > 2) { b.d = w; fx.dust(p.x, p.y, 8); } Object.assign(b, { on: true, hot: awake(p), fast: t > 4 && t < 37, v: t > 4 && t < 37 ? 24 : 3, th: key(t, [[3, 0], [7, 18], [12, 0], [36, 0], [38, -8], [43, 0]]), fire: t < 37 ? 2.2 : 0.6, lamp: 1.1, L: 110, sh: 0, up: 0 }); roll(b, 9); if (t > 4 && t < 37) go(p, z, w * 7); if (t === 5) { sfx('roar'); sfx('dash'); } if (t === 37) sfx('swing'); if (t > 6 && t % 4 === 0 && t < 37) fx.dust(h.qx, h.fy, 4);
        if (b.hot && t === 14) { const o = { a: h.qx, b: h.qx }; const s = burning(p, z, o, h.fy, 190, 5), u = s.tick; s.tick = (q, gg, zz) => { const n = towing(p); if (n && n.t < 37) o.b = n.qx; u(q, gg, zz); }; }
      } else if (b.on && !SAD[p.state]) off(p, z, b, p.state === 'hurt' || p.state === 'down');
    }
  };

  // the game stamps a hero's emblem on every hit (js/skill-show.js, loaded later): hers stays small, so that the wheel that struck stays in sight
  addEventListener('load', () => { const _onHit = G.onHit; G.onHit = function () { const r = _onHit.apply(this, arguments); for (const q of fx.list) if (q.k === 'SHH' && q.id === 'sala') q.r = min(q.r, 13); return r; }; });

  // ================= DEADWELL: one headlight, then forty =================
  const HAIR = TH.mat('fur', '#e8e0d4', { len: 3 }), HIDE = TH.mat('skin', '#7c5a3c'), COAT = TH.mat('skin', '#4a4450'), SKIN = TH.mat('plain', '#b0704a'), RED = TH.mat('cloth', '#b83a24', { len: 3 }), JEAN = TH.mat('cloth', '#5a4c42', { len: 4 }), HOOD = TH.mat('cloth', '#6a5446', { len: 4 });
  const disc6 = (x, y, r) => ring(r).map(q => [x + q[0], y + q[1]]);
  // a rider coming at you, k the size (1 = about 84 px to the top of the head); v 0 Sala, 1 and 2 the others
  const front = (k, v) => sc('salafront' + k + v, R(92 * k) + 8, R(96 * k) + 8, R(46 * k) + 4, R(90 * k) + 4, S => {
    S.scale(k); const cap = (x, y, r, x1, y1, r1) => S.cap(x, -y, r, x1, -y1, r1), both = fn => { fn(1); fn(-1); }, g = (m, z, fn, sm) => S.group(m, { sm: (sm || 0) * k, z: z * k, sd: 3 + z }, fn);
    g(STEEL, -8, () => both(s => cap(s * 5, 14, 5.4, s * 13, 21, 5.6))); both(s => { for (let j = 0; j < 4; j++) S.ln([[s * (6 + j * 2.4) - s * 3, -(9 + j * 2.1)], [s * (6 + j * 2.4) + s * 3, -(21 + j * 1.4)]].map(q => [q[0], q[1]]), '#2a2530', max(1, k)); });   // two cylinders
    g(RUST, -2, () => both(s => cap(s * 14, 9, 2.4, s * 16, 12, 2.6))); g(SADDLE, -1, () => both(s => cap(s * 14, 12, 3.6, s * 15, 20, 3.6))); g(JEAN, 0, () => both(s => { cap(s * 15, 20, 4, s * 17, 33, 5); cap(s * 17, 33, 5, s * 8, 40, 5); }), 1);   // boots, knees
    if (!v) g(HAIR, 1, () => { S.ell(0, -72, 9.4, 9, 0); for (const [a, l] of [[-2.7, 17], [-2.2, 21], [-1.75, 19], [-1.3, 23], [-0.8, 20], [-0.35, 17], [0.1, 13], [3.1, 14]]) S.cap(cos(a) * 5, -72 + sin(a) * 5, 4, cos(a) * l, -72 + sin(a) * l, 0.8); }, 1);
    const J = v === 2 ? HOOD : v ? COAT : HIDE; g(J, 2, () => { S.slab([[-10, -42], [10, -42], [14, -63], [6, -66], [-6, -66], [-14, -63]], 4, 6); }, 1.5); g(J, 6, () => both(s => { cap(s * 13, 60, 4.6, s * 21, 51, 4); cap(s * 21, 51, 4, s * 19, 44, 3.4); }), 1); S.poly([[-5, -65], [5, -65], [1.4, -46], [-1.4, -46]], '#241c22'); S.ln([[-5.4, -65], [-1.6, -46]], v ? '#8a8494' : '#d0a878', max(1, k)); S.ln([[5.4, -65], [1.6, -46]], v ? '#8a8494' : '#d0a878', max(1, k)); both(s => { S.ln([[s * 13, -52], [s * 20, -48]], '#1c1218', max(1, k)); S.ln([[s * 17.4, -46.4], [s * 22, -45]], v ? '#8a8494' : '#d0a878', max(1, k)); });
    if (!v) { g(TYRE, 9, () => { for (let j = 0; j < 12; j++) { const a = j * PI / 6, b = (j + 1) * PI / 6; S.cap(-15 + cos(a) * 6.6, -58 + sin(a) * 8.6, 2.4, -15 + cos(b) * 6.6, -58 + sin(b) * 8.6, 2.4); } }); g(RED, 11, () => { cap(-7, 63, 3, 7, 62, 3.2); cap(6, 62, 3, 24, 68, 2.6); cap(24, 68, 2.6, 41, 62, 0.9); cap(5, 61, 2.6, 22, 57, 2); cap(22, 57, 2, 35, 60, 0.8); }, 1); }
    if (v === 1) { g(DARK, 12, () => S.ell(0, -71, 7.6, 8.6, 0)); S.poly([[-5.6, -73], [5.6, -73], [4.8, -68], [-4.8, -68]], '#ff9a2a'); } else { if (v === 2) g(HOOD, 10, () => S.ell(0, -71, 9, 9.6, 0)); g(SKIN, v ? 13 : 12, () => S.ell(0, v ? -69 : -70, 6, 7, 0)); g(DARK, 18, () => { S.ell(-3.3, -71, 3.7, 3.2, 0); S.ell(3.3, -71, 3.7, 3.2, 0); }); both(s => { S.poly(disc6(s * 3.3, -71, 2.3), '#ff9a2a'); S.poly(disc6(s * 3.3 - 0.7, -71.8, 0.9), '#fff6d0'); }); if (k > 0.6) S.ln([[-2.4, -65.4], [2.6, -65.8]], '#4a2214', max(1, k)); }
    g(RUST, 9, () => S.ell(0, -42, 7.6, 5.4, 0), 1); g(STEEL, 13, () => both(s => cap(s * 5, 40, 1.8, s * 17, 43.4, 1.8))); g(SADDLE, 16, () => both(s => cap(s * 15, 42.8, 2.6, s * 24, 44.6, 2.4)));
    g(TYRE, 12, () => cap(0, 6, 5.8, 0, 24, 5.8)); for (let j = 0; j < 6; j++) S.ln([[-4.4, -(2.6 + j * 4)], [0, -(4.8 + j * 4)], [4.4, -(2.6 + j * 4)]], '#0d090e', max(1, k * 1.1)); g(BLACK, 19, () => S.ell(0, -25, 7, 5, 0));
    g(STEEL, 21, () => both(s => cap(s * 7.4, 8, 2, s * 6.4, 36, 2.1))); g(STEEL, 25, () => S.ell(0, -36, 8, 8, 0)); S.poly(disc6(0, -36, 6.4), '#ffd27a'); S.poly(disc6(0, -36, 5), '#fff6d8'); S.poly(disc6(0, -36, 3.2), '#ffffff');
  }, EDGE);
  // one of the forty from the side, as a shadow
  // a sprite straight from its sheet: art.draw would use up the pose that the film has ready for her own next drawing
  const still = (c, id, an, i, x, y) => { const s = art.sheets[id], f = s.anims[an][i]; c.drawImage(art.frame(s, f), (f % s.cols) * s.fw, floor(f / s.cols) * s.fh, s.fw, s.fh, x - s.ox, y - s.oy, s.fw, s.fh); };
  const gang = v => TH.pic('salagang' + v, 132, 104, c => {
    blit(c, wheel(0, true), -26, 30, 1); blit(c, wheel(1, true), 28, 30, 1); blit(c, body(0), -26, 30, 1); still(c, 'sala', v ? 'saride' : 'satuck', v ? -LO : 0, -26 - rear(0), 43); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = v ? 0.6 : 0.42; c.fillStyle = v ? '#140c14' : '#2a1410'; c.fillRect(-66, -52, 132, 104); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }, { outline: '#080507' });
  const LEN = 218, FIN = 158, GO = 38, CUT = 169, SIZES = [0.2, 0.3, 0.45, 0.65, 0.95, 1.4, 2, 2.9], size = k => { let i = 0; while (i < SIZES.length - 1 && SIZES[i + 1] <= k * 1.12) i++; return SIZES[i]; };
  // the forty: lane, the tick its light comes on, how far behind the first; and the six that go through before her
  const RIDERS = []; for (let i = 0; i < 40; i++) RIDERS.push([i ? ((i * 0.618034 + 0.2) % 1) * 2 - 1 : 0, i === 0 ? GO : i === 1 ? 62 : i < 4 ? 71 : i < 8 ? 79 : i < 18 ? 86 : 92 + (i % 5), i ? 1.5 + h2(i, 3) * 14 : 0]);
  const PASS = [[-0.42, 112], [0.5, 120], [-0.7, 128], [0.36, 136], [-0.31, 144], [0.74, 152]], FAR = [[GO, 60], [62, 46], [100, 27], [130, 13], [150, 5.4], [FIN, 1.5]];
  function forty(p, z, foes, dmg) { if (N.every(p, 112, 152, 8)) { foes.forEach(e => N.hurt(e, dmg, { ky: -0.3, stun: 30 })); G.hitstop = 0; } void z; }
  const film = AP => {
    const W = SW.W, H = SW.H, HY = 116, EX = W / 2, EY = 238;
    const night = () => TH.pic('salanight', 500, 150, c => {
      [['#0e0812', -75], ['#180d18', -40], ['#26121c', -8], ['#3c1a1c', 14], ['#5e2a1c', 30], ['#8a4420', 41]].forEach(([k, y]) => rect(c, k, -250, y, 500, 150)); for (let i = 0; i < 70; i++) rect(c, i % 5 ? '#8a7488' : '#ffffff', -250 + h2(i, 3) * 500, -74 + h2(i, 4) * 84, 1, 1);
      art.disc(c, '#5e2a1c', 118, 4, 30); art.disc(c, '#e8b888', 118, 4, 26); art.disc(c, '#ffe0b0', 114, 0, 21); rect(c, '#c8966a', 122, 8, 8, 3); rect(c, '#c8966a', 104, -8, 5, 2);
      const K = '#0c070c'; rect(c, K, -168, -44, 46, 26); poly(c, K, [[-172, -44], [-145, -58], [-118, -44]]); rect(c, K, -146, -18, 3, 60); poly(c, K, [[-166, -18], [-162, -18], [-172, 42], [-176, 42]]); poly(c, K, [[-128, -18], [-124, -18], [-114, 42], [-118, 42]]); rect(c, K, -172, 6, 56, 2); rect(c, '#3c1a1c', -164, -38, 2, 18);   // the water tower
      for (const [x, w, h] of [[-96, 34, 24], [-58, 22, 14], [-30, 40, 19], [22, 18, 30], [44, 30, 16], [150, 44, 26], [198, 30, 40], [-236, 40, 30]]) { rect(c, K, x, 42 - h, w, h); rect(c, K, x + w * 0.6, 42 - h - 7, 5, 8); rect(c, '#26121c', x + 5, 42 - h + 7, 4, 5); poly(c, K, [[x, 42 - h], [x + w * 0.3, 42 - h - 5], [x + w * 0.44, 42 - h]]); }
      rect(c, '#1c1012', -250, 41, 500, 40);
    }, { outline: false });
    const plain = lit => TH.pic('salaplain' + lit, 500, 156, c => {
      const C = [['#1c1012', '#28161a', '#120a0e'], ['#33201a', '#48301f', '#1c110e'], ['#6a4428', '#8e6238', '#38220f'], ['#a8713c', '#d29a58', '#5a3818']][lit]; rect(c, C[0], -250, -78, 500, 156); for (let i = 0; i < 260; i++) { const y = h2(i, 2) ** 1.7, x = h2(i, 1) * 500 - 250, w = 3 + y * 26 * h2(i, 5); rect(c, C[i % 3 ? 1 : 2], x, -78 + y * 156, w, 1 + y * 2.4); }
      for (let i = 0; i < 9; i++) { const x = (i - 4) * 9; TH.line(c, x, -78, x * 9, 78, 2, [C[2]], { taper: -1 }); } for (let i = 0; i < 22; i++) { const y = 0.12 + h2(i, 8) * 0.88, x = h2(i, 9) * 500 - 250, r = 1 + y * 5; art.disc(c, C[2], R(x), R(-78 + y * 156 + 1), R(r)); art.disc(c, C[1], R(x), R(-78 + y * 156 - 1), R(r * 0.8)); }
    }, { outline: false });
    const at = (lane, far) => [EX + lane * 900 / far, HY + 384 / far, 3.6 / far];
    const oneRider = (ctx, lane, far, s, v, up, on) => {
      const [x, y, k] = at(lane, far), q = size(k), a = c1((s - on) / 5), sh = (s + R(lane * 40)) % 4 < 2 ? 0 : 1; if (k > 0.17) { if (k > 0.4) for (let j = 0; j < 2; j++) cloud(ctx, x + (j ? 22 : -22) * k, y - 12 * k, 34 * k, ((s + j * 7) % 14) / 14, ['#3a2014', '#7a4826', '#b87a44'], j + 1); blit(ctx, front(q, v), x, y - (up || 0) - sh, 1); }
      const Y = y - (up || 0) - 36 * (k > 0.17 ? q : k) - sh, r = (k > 0.17 ? 6 * q : 1.4) * a; if (r < 0.8) { rect(ctx, '#ffd27a', x - 1, Y - 1, 2, 2); return; } const g = ctx.globalAlpha; ctx.globalAlpha = g * 0.16; art.disc(ctx, '#ffb45a', R(x), R(Y), R(r * 4.2)); ctx.globalAlpha = g * 0.24; art.disc(ctx, '#ffd27a', R(x), R(Y), R(r * 2.6)); ctx.globalAlpha = g; fork(ctx, x, Y, R(r * 3.4 + 2 + s % 3), 1);
    };
    const glare = (ctx, x, y, r, s) => { TH.star(ctx, x, y, r * 1.06, r * 1.75, 13, s * 0.03, '#a8440c'); TH.star(ctx, x, y, r, r * 1.5, 13, s * 0.03 + 0.2, '#ff9a2a'); TH.star(ctx, x, y, r * 0.92, r * 1.24, 13, 0.4 - s * 0.03, '#ffd27a'); rect(ctx, '#ffe9a0', x - r * 2.6, y - r * 0.05, r * 5.2, max(1, r * 0.1)); rect(ctx, '#ffe9a0', x - r * 0.05, y - r * 1.9, max(1, r * 0.1), r * 3.8); art.disc(ctx, '#fff6d8', R(x), R(y), R(r * 0.86)); art.disc(ctx, '#ffffff', R(x), R(y), R(r * 0.62)); };
    // the wall of dust they bring with them, lit from inside
    const wall = (ctx, s) => { const h = 104 * ease((s - 82) / 62); if (h < 2) return; for (const [c, f, o] of [['#2e1812', 1, 0], ['#5a3220', 0.8, 4], ['#8a5430', 0.56, 9], ['#c08048', 0.3, 14]]) for (let i = 0; i < 24; i++) { const x = i * 21.5 + (h2(i, o) - 0.5) * 16 + sin(s * 0.05 + i) * 4, y = HY + 6 - h * f * (0.5 + 0.5 * h2(i, 7 + o)); art.disc(ctx, c, R(x), R(y + h * f * 0.42), R(8 + h * f * 0.42)); } };
    function scene(ctx, s, p, T) {
      const lit = s < 62 ? 0 : s < 80 ? 1 : s < 104 ? 2 : 3, hit = PASS.find(q => s >= q[1] && s < q[1] + 3), far = key(s, FAR), jolt = hit ? (s % 2 ? 3 : -3) : s > 140 ? (s % 2 ? 1 : -1) : 0, over = c1((s - 146) / (FIN - 146)); ctx.save(); ctx.translate(0, jolt);
      TH.put(ctx, night(), W / 2, 75, 1); wall(ctx, s); TH.put(ctx, plain(lit), W / 2, HY + 78, 1);
      RIDERS.map((q, i) => [q, i]).filter(q => q[1] && s >= q[0][1]).sort((a, b) => b[0][2] - a[0][2]).forEach(([q, i]) => oneRider(ctx, q[0], far + q[2] + 1.4, s, 1 + i % 2, 0, q[1])); if (s < 146) oneRider(ctx, 0, far, s, 0, 0, GO);
      const come = PASS.map(q => [q, 0.7 + (q[1] - s) * 0.36]).filter(q => q[1] > 0.69 && q[1] < 7).sort((a, b) => b[1] - a[1]); come.filter(q => q[1] >= 3.2).forEach(([q, f], i) => oneRider(ctx, q[0], f, s, 1 + (q[1] >> 3) % 2, 0, 0));
      // the enemy: a small dark back with a long shadow
      const n = s < 80 ? 0 : lit, long = 6 + 26 * c1((s - 62) / 40), q = TH.snap(T); poly(ctx, '#0a0507', [[EX - 13, EY], [EX + 13, EY], [EX + 26 + long * 1.6, EY + long + 10], [EX - 26 - long * 1.6, EY + long + 10]]); if (n) TH.stamp(ctx, q, EX, EY - 2, '#ffd27a', { d: 1, sx: 2, sy: 2 }); TH.stamp(ctx, q, EX, EY, hit ? '#ffffff' : '#0e080a', { d: 1, sx: 2, sy: 2 });
      if (hit) { const x = EX + hit[0] * 90, m = hit[0] < 0 ? 1 : -1; TH.star(ctx, EX - m * 12, EY - 36, 12, 58, 9, s, '#ff9a2a'); TH.star(ctx, EX - m * 12, EY - 36, 9, 40, 9, s, '#ffffff'); poly(ctx, '#fff0b8', [[x, HY + 30], [x + 5, HY + 30], [x - m * 170, H + 10], [x - m * 210, H + 10]]); }
      come.filter(q => q[1] < 3.2).forEach(([q, f]) => oneRider(ctx, q[0], f, s, 1 + (q[1] >> 3) % 2, 0, 0));
      if (s >= 146) { const k = SIZES[min(7, 3 + floor(over * 5))], y = lerp(EY - 70, 262, over * over), x = EX; if (over > 0.5) for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + h2(i, 2) * 0.2, r0 = 90 + 60 * h2(i, 3), c = i % 3 ? '#ffd27a' : '#ffffff'; TH.line(ctx, x + cos(a) * r0, 130 + sin(a) * r0 * 0.8, x + cos(a) * 330, 130 + sin(a) * 300, 3, [c], { taper: -1 }); } blit(ctx, front(k, 0), x, y, 1); fork(ctx, x, y - 36 * k, R(16 * k + (s % 2) * 4), 1); art.disc(ctx, '#ffffff', R(x), R(y - 36 * k), R(5 * k)); }
      ctx.restore();
    }
    // through the arena, all of them, in direction d
    const stream = (p, x, gy) => { const d = p.face, L = []; for (let i = 0; i < 15; i++) L.push([i * 1.7 + h2(i, 3) * 2, (h2(i, 5) - 0.5) * 10 + (i % 3) * 3, i % 2]); L.sort((a, b) => a[1] - b[1]); AP.fx({ x, y: gy, life: 44, draw(ctx, q, sx, sy, u) { const t = u * 44; for (let i = 0; i < 26; i++) { const v = c1((t - 3 - i * 0.7) / 22); if (v > 0 && v < 1) cloud(ctx, sx + d * (i - 13) * 22, sy - 10, 25, v, ['#4a3020', '#8a5e3c', '#c8986a'], i); } L.forEach(([o, y, v]) => { const X = sx + d * (-330 + (t - o) * 34); if (X < -90 || X > W + 90 || t < o) return; TH.put(ctx, gang(v), X, sy - 43 + 5 + y, d); fork(ctx, X + d * 44, sy - 33 + y, 9, 1); rect(ctx, '#ffb52e', d > 0 ? X - 86 : X + 46, sy - 14 + y, 40, 3); rect(ctx, '#fff6d0', d > 0 ? X - 66 : X + 46, sy - 13 + y, 20, 1); }); } }); };
    // what they leave: the Unpaid's sign, a line of the ledger struck through, burnt with a tyre
    const sign = (x, y) => AP.fx({ x, y, life: 46, back: true, draw(ctx, q, sx, sy, u) { const t = u * 46, k = c1(t / 7), a = c1((46 - t) / 9), L = [[-76, 0, 76, 0], [-40, 26, 40, -26]]; ctx.globalAlpha = a; L.forEach(([x0, y0, x1, y1], j) => { const e = j ? c1((t - 6) / 6) : k; if (e <= 0) return; TH.line(ctx, sx + x0, sy + y0, sx + lerp(x0, x1, e), sy + lerp(y0, y1, e), 9, ['#0d0709', '#5a1404', '#ff9a2a', '#fff0b8']); for (let i = 0; i <= 12 * e; i++) lickAt(ctx, sx + lerp(x0, x1, i / 12), sy + lerp(y0, y1, i / 12) - 1, t, i + j * 13); }); } });
    const CAM = AP.shots([[0, 1, 0, 'hero'], [6, 2.3, 0.9, 'hero', 4, -20], [16, 3.3, 1, 'hero', 2, -20], [24, 3.3, 1, 'hero', 2, -20], [31, 3.6, 1, 'hero', 27, -11], [GO + 4, 3.6, 1, 'hero', 27, -11], [CUT - 3, 1, 0.3, 'target', 0, 0, 'cut'], [LEN - 24, 1.2, 0.4, 'target', 0, 0], [LEN - 10, 1.7, 0.6, 'hero', 6, -4], [LEN - 2, 1, 0, 'hero']]);
    return {
      len: LEN, fin: FIN, bu: 100, own: FIN, cu0: 8, cu1: 32, c: [LIGHT, '#ff9a2a', '#5a1404', '#ffffff'], noDark: true,
      zoom: s => { const z = CAM(s); if (s > 24 && s <= 31) { const k = ease((s - 24) / 7); z.dx = lerp(2, 27, k); z.dy = lerp(-20, -11, k); } return z; },   // up at her goggles, then along to the lamp
      card: AP.card({ from: 9, to: 32, c1: LIGHT, c2: '#5a1404', tag: 'THE THORN KING', glyph(ctx, x, y) { blit(ctx, wheel(0), x, y, 1); } }),
      every(s, { p, cx, gy }) {
        const z = V.zone; let b = p.thB; if (s <= 1 || !b || !b.on) b = call(p, z, p.face); roll(b, s); b.v = s < 6 ? 14 : 0; b.fast = false; b.hot = awake(p); b.th = 0; b.sh = s > 24 && s < GO + 4; b.fire = s > 24 && s < GO + 4 ? 1.6 : 0.5; b.lamp = s < 24 ? 0.7 : s < GO + 4 ? 0.8 + (s - 24) * 0.12 : 0.9; b.L = 100;
        if (s === 6) { sfx('block'); fx.dust(p.x + p.face * 28, p.y, 8); } if (s === 13) sfx('select'); if (s === 25) { sfx('charge'); sfx('roar'); fx.shake(3, 10); } if (s === 33) sfx('perfect');
        if ([62, 71, 79, 86, 92].includes(s)) { sfx('select'); sfx('zap'); fx.shake(1 + (s - 60) / 12, 6); } if (s === 98) { sfx('roar'); sfx('charge'); fx.shake(5, 40); } PASS.forEach(q => { if (s === q[1] - 5) sfx('dash'); if (s === q[1]) { sfx('heavy'); fx.shake(9, 8); } }); if (s === 146) { sfx('roar'); sfx('dash'); }
        if (s === CUT - 4) { stream(p, cx, gy); sfx('dash'); sfx('roar'); fx.shake(9, 34); } if (s > CUT && s < CUT + 26 && s % 5 === 0) sfx('dash'); if (s === CUT + 10) sign(cx, gy - 46); if (s === CUT + 12 || s === CUT + 17) { sfx('burst'); sfx('swing'); }
      },
      build() {}, finish({ p, cx, gy }) { AP.stop(12); fx.shake(20, 32); sfx('explode'); sfx('heavy'); sfx('roar'); sfx('perfect'); AP.fx({ x: cx, y: gy, life: 60, back: true, draw(ctx, q, x, y, t) { ctx.globalAlpha = 1 - ease((t - 0.7) / 0.3); TH.cracks(ctx, x, y, 96, 1, '#120c0c', '#6a4a34'); for (let i = 0; i < 3; i++) rect(ctx, '#140c0e', x - 130, y - 2 + i, 260, 1); } }); void p; },
      pose: s => (s < 5 ? ['sahop', 0] : s < 12 ? ['sagog', 1] : s < 23 ? ['sagog', 0] : s < GO + 6 ? ['sarev', (s >> 1) % 2] : ['saride', -LO]),
      look(s, { p, T }) {
        const X = W / 2, L = {}; if (s >= 14 && s < 30) L.vig = 0.5;
        L.draw = ctx => {
          if (s >= GO - 2 && s < CUT) scene(ctx, s, p, T);
          if (s >= 30 && s < GO) { const r = 14 + 330 * inn((s - 30) / 7); glare(ctx, X, 135, r, s); }   // the lamp fills the screen
          else if (s >= GO && s < GO + 14) { const u = out((s - GO) / 13), y = lerp(135, at(0, 60)[1] - 2, u), r = 350 * (1 - u); if (r > 2) glare(ctx, X, y, r, s); }   // and is far away
          if (s >= FIN + 4 && s < CUT + 5) { const u = c1((s - FIN - 4) / 4), r = 60 + 300 * u, k = s > CUT - 2 ? c1((CUT + 5 - s) / 6) : 1; ctx.globalAlpha = k; art.disc(ctx, '#ffd27a', X, 140, R(r * 1.1)); art.disc(ctx, '#ffffff', X, 140, R(r)); ctx.globalAlpha = 1; }
        };
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) L.impact = 'ink'; return L;
      }
    };
  };
  for (let i = LO; i <= HI; i++) READY.push(() => body(i)); for (let i = 0; i < 8; i++) READY.push(() => wheel(i)); READY.push(() => wheel(0, true), () => wheel(1, true), ramp, () => hook(0), () => gang(0), () => gang(1)); SIZES.forEach(k => { READY.push(() => front(k, 0)); READY.push(() => front(k, 1)); READY.push(() => front(k, 2)); }); for (let k = 0; k < 6; k++) for (let v = 0; v < 3; v++) READY.push(() => lick(k, v));

  // ================= who she is =================
  const RIG = { head: 'sala', sc: SCALE, limb: 3, bulk: 8, trailLen: 6, trailW: 3, c: { skin: '#a86a42', hair: '#f4ece0', hairD: '#b8a690', top: '#b08458', arm: '#b08458', fore: '#8a5c38', hand: '#5a3c28', pants: '#6a5a4a', boots: '#5a3a24', belt: '#3a2a20', chest: '#2c2830', trail: '#b84428', acc: '#3a2a1c', glow: '#ffb83a' } };
  TH.hero('sala', {
    hero: { name: 'Sala', alias: 'The Deadwell Rider', title: 'Voice of the Unpaid', energy: 'Fuel', color: '#d8904a', colorHi: '#ffe9a0', element: 'Motorbike', sig: 'Road Drag', combo: 'swift', route: 'nyra', modeKind: 'speed', pitch: 1.05, trait: 'road', blurb: 'It comes when she whistles.\nOn the bike she takes a third less.' },
    style: { name: 'roaddust', def: { c: ['#d8904a', '#ffe9a0', '#8a5a34'], shape: 'grain', g: 0.05, spd: 2, life: 18, drag: 0.93 } },
    moves: {
      u: { id: 'sala_wheel', name: 'Front Wheel', dmg: 17, desc: 'Up on the back wheel, and down on you. In the air: down, front wheel first.', cast: wheelie },
      su: { id: 'sala_burnout', name: 'Burnout', dmg: 22, desc: 'She throws the bike round, and the back wheel throws fire and half the road.', cast: burnout },
      i: { id: 'sala_throttle', name: 'Full Throttle', dmg: 34, desc: 'A breath of engine. Then straight through you.', cast: throttle },
      si: { id: 'sala_jump', name: 'Jump', dmg: 46, desc: 'A ramp of scrap out of the ground, and you are where it ends.', cast: jump },
      sig: { id: 'sala_drag', name: 'Road Drag', dmg: 50, desc: 'A hook on a chain and the length of the road. Then over her head.', cast: drag },
      ult: { id: 'deadwell', name: 'Deadwell', dmg: 5, desc: 'One headlight, far off in the dust. Then forty.', fn: forty }
    },
    mode: ['dry_form', 'Dry Tank'], awaken: ['burning_road', 'Burning Road', 'Awakening: +40% damage and super armour for 15 s. Where she has ridden, the ground burns.'], trait, fin, draw, film,
    lines: [['Drink up.', '飲み干しな。', 'Bébetelo todo.', '喝干吧。'], ['Eat dust.', '砂でも食ってな。', 'Come polvo.', '吃土去吧。'], ["Taste that? That's us.", 'この味、分かる？ 私たちの味だ。', '¿A qué sabe? Sabe a nosotros.', '尝到了吗？那就是我们。']],
    rig: RIG, borrow: 'vex',
    look: {
      kinds: 'P-P-G', chain: 'cross kick heel spin', matter: 'sand', form: 'floor', swing: 'stomp', pose: 'lookback', weight: '21332', ultForm: 'storm', bal: [1.14, 1.09],
      motifs: { sala_wheel: 'ground', sala_burnout: 'burst', sala_throttle: 'dash', sala_jump: 'dive' },
      emblem: [[1, TH.po('-9,-7.2 9,-7.2 9,-5.4 -9,-5.4'), TH.po('-9,5.4 9,5.4 9,7.2 -9,7.2')], [2, TH.po('-12,-1.9 12,-1.9 12,1.9 -12,1.9')], [3, TH.po('-11,-1 11,-1 11,0.2 -11,0.2')], [4, TH.po('-6.4,9.6 -3.4,9.6 6.4,-9.6 3.4,-9.6')]],
      own: { 2: ['metal', '#6a6274'], 4: ['glow', '#ffe9a0'], 3: ['metal', '#b4b2c2'] }, debris: [['chunk', 'stone', '#8a5e3c'], ['scrap', 'metal', '#a8562c'], ['ember', 'glow', '#ff9a2a']],
      stage: { em: 'moon', sk: 'mesas', dr: 'dust', top: '#1c0f12', hor: '#8a4a22', open: 'slant' }, blow: { a: 'wave', b: 'quake', z: 1 },
      throws: { 4: Object.assign(() => tow(), { live: true }) }, grabs: { saDrag: TOW }
    },
    tr: {
      'The Deadwell Rider': ['La Motorista de Pozo Muerto', '枯井骑手'], 'Voice of the Unpaid': ['Voz de los Impagos', '“无偿者”之声'], 'Fuel': ['Combustible', '燃料'], 'Motorbike': ['Motocicleta', '摩托车'],
      'It comes when she whistles.': ['Viene cuando ella silba.', '她一吹口哨，它就来。'], 'On the bike she takes a third less.': ['Sobre la moto recibe un tercio menos.', '骑在车上时，受到的伤害减少三分之一。'],
      'Front Wheel': ['Rueda Delantera', '前轮'], 'Up on the back wheel, and down on you. In the air: down, front wheel first.': ['Arriba sobre la rueda trasera, y abajo sobre ti. En el aire: cae con la rueda delantera por delante.', '后轮立起，前轮砸向你。在空中：前轮朝下俯冲。'],
      'Burnout': ['Quemada de Rueda', '烧胎'], 'She throws the bike round, and the back wheel throws fire and half the road.': ['Hace girar la moto, y la rueda trasera escupe fuego y media carretera.', '她把车甩过来，后轮喷出火焰和半条路的尘土。'],
      'Full Throttle': ['A Todo Gas', '油门到底'], 'A breath of engine. Then straight through you.': ['Un suspiro de motor. Luego, a través de ti.', '引擎吸一口气，然后从你身上直穿而过。'],
      'A ramp of scrap out of the ground, and you are where it ends.': ['Una rampa de chatarra sale del suelo, y tú estás donde termina.', '废铁坡道破土而出，你就在它的尽头。'],
      'Road Drag': ['A Rastras', '拖行'], 'A hook on a chain and the length of the road. Then over her head.': ['Un gancho con cadena y toda la carretera. Luego, por encima de su cabeza.', '铁链上的钩子，拖过整条路，再从她头顶甩过去。'],
      'Deadwell': ['Pozo Muerto', '枯井'], 'Dry Tank': ['Tanque Seco', '空油箱'], 'Burning Road': ['Camino en Llamas', '燃烧之路'],
      'Awakening: +40% damage and super armour for 15 s. Where she has ridden, the ground burns.': ['Despertar: +40% de daño y superarmadura durante 15 s. Por donde ha pasado, el suelo arde.', '觉醒：15秒内伤害+40%并获得霸体。她驶过的地方，地面都会燃烧。']
    },
    ultTr: ['Un faro, muy lejos, entre el polvo. Luego, cuarenta.', '尘土深处，一盏车灯。然后，是四十盏。']
  });
  art.HEADS.sala = ['..h.hh.h...', '.hhhhhhhhh.', 'hhhhhhhhhh.', 'hhmmmggmgg.', 'Hhhhssssss.', '.Hhhsssess.', '.hHssssess.', '..Sssssssss', '..Sssssss..', '...Sssss...'];   // goggles pushed up into a white mane
  art.HEADS.salaw = ['..h.hh.h...', '.hhhhhhhhh.', 'hhhhhhhhhh.', 'hhhhssssss.', 'Hhmmmmmmmm.', '.Hhmgggmggg', '.hHmgggmggg', '..Sssssssss', '..Sssssss..', '...Sssss...'];   // and down over her eyes
  TH.sheet(() => art.bake('sala_aw', Object.assign({}, RIG, { head: 'salaw', outline: '#8a3408', c: Object.assign({}, RIG.c, { hair: '#fff6e8', hairD: '#e8a860', trail: '#e8541c', glow: '#ffd24a', top: '#c08a54', arm: '#c08a54' }) }), 'hero'));
})();
