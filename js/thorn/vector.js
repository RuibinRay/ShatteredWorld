'use strict';
// Shattered Worlds — Vector, the Drowned Engineer (The Thorn King). A clever man in a machine suit: half his face, his right
// arm and both legs are iron he built himself. He draws a thing in the air, and it is there. Three small drones never leave
// him. Do a thing twice and he has already built the answer.
//   passive the same skill twice in a row hurts him a third less
//   U       Drone: one of the three darts out, stings, and stings again on its way home        (long range)
//   S+U     Read: struck, a plate is there and the drones answer; not struck, his lens marks you,
//           and the next skill you start runs into a plate                                     (counter)
//   I       Draft: Turret: drawn, built, and it shoots for five seconds                        (long range)
//   S+I     Draft: Press: two steel plates are drawn on either side of you, and close          (grab)
//   W+O     Draft: Fist: a machine fist as big as a door                                       (power)
//   S+O     Redline       O  Full Suit: it closes over his face, and what he drafts comes twice
//   W+I     Solved: the screen turns into a blueprint; every way out is drawn and crossed off
// Everything drafted is first seen as a blueprint of itself (wire: the edges of the finished picture), then as iron.
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs;
  const CY = ['#062634', '#1696c4', '#40e0f8', '#d8fbff'], RED = ['#3a0810', '#d82434', '#ff6a50', '#ffe0d0'], col = p => (p.modeT > 0 ? RED : CY);
  const IRON = TH.mat('metal', '#66788f', { len: 3, amp: 0.8 }), DARK = TH.mat('metal', '#303c50', { len: 3, amp: 0.7 });
  const EDGE = { edge: '#070b12' };

  // ================= what he draws =================
  const plate = () => sc('vecplate', 52, 60, 38, 57, S => {   // its pressing side faces right; the rod that drives it sticks out behind
    S.group(DARK, { sm: 0, sd: 3 }, () => { S.cap(-4, -14, 3, -30, -14, 3); S.cap(-4, -38, 3, -30, -38, 3); }); S.group(IRON, { sm: 0, z: 3, sd: 5 }, () => { S.cap(-14, -14, 1.6, -34, -14, 1.6); S.cap(-14, -38, 1.6, -34, -38, 1.6); });
    S.group(IRON, { sm: 0.5, z: 6, sd: 7 }, () => S.slab([[-6, 0], [4, 0], [6, -4], [6, -48], [4, -52], [-6, -52]], 2.4, 4)); S.group(DARK, { sm: 0, z: 9, sd: 9 }, () => { for (let i = 0; i < 4; i++) S.slab([[-7, -4 - i * 13], [5, -4 - i * 13], [5, -8 - i * 13], [-7, -8 - i * 13]], 1.2, 2); });
    for (let i = 0; i < 4; i++) { S.px(-4, -6 - i * 13, '#d8e4f4'); S.px(2, -6 - i * 13, '#d8e4f4'); } S.ln([[6, -5], [6, -47]], '#40e0f8', 1); S.ln([[-1, -11], [-1, -15]], '#40e0f8', 1); S.ln([[-1, -37], [-1, -41]], '#40e0f8', 1);
  }, EDGE);
  const fistPic = () => sc('vecfist', 112, 62, 72, 31, S => {   // as big as a door; (0, 0) its middle, knuckles to the right
    S.group(DARK, { sm: 1, sd: 3 }, () => { S.cap(-18, 0, 13, -44, 0, 10); S.cap(-44, 0, 11, -56, 0, 13); }); S.group(IRON, { sm: 0, z: 4, sd: 4 }, () => { S.slab([[-26, -15], [-19, -15], [-19, 15], [-26, 15]], 2, 5); S.slab([[-42, -12], [-37, -12], [-37, 12], [-42, 12]], 2, 5); S.cap(-24, -9, 2, -46, -9, 2); S.cap(-24, 9, 2, -46, 9, 2); });
    S.group(IRON, { sm: 3, z: 6, sd: 7 }, () => { S.ell(-3, 0, 18, 19, 0); S.cap(-14, 0, 12, 0, 0, 16); }); for (let i = 0; i < 4; i++) S.group(IRON, { sm: 0.6, z: 13 + (i & 1), sd: 20 + i }, () => { S.cap(7, -15 + i * 9.6, 5, 17, -14 + i * 9.4, 5.6); S.cap(17, -14 + i * 9.4, 5.6, 21, -13 + i * 9, 4.4); });
    S.group(IRON, { sm: 1, z: 21, sd: 31 }, () => { S.cap(-9, 13, 5.4, 4, 16, 5); S.cap(4, 16, 5, 13, 11, 4.4); }); S.group(DARK, { sm: 0, z: 16, sd: 33 }, () => S.slab([[-13, -8], [-3, -8], [0, 0], [-3, 7], [-13, 7]], 2, 3)); S.poly([[-10, -4], [-5, -4], [-3, 0], [-5, 3], [-10, 3]], '#40e0f8'); S.px(-8, -2, '#ffffff'); S.px(-7, -2, '#ffffff');
    for (let i = 0; i < 4; i++) S.px(16, -14 + i * 9.4, '#eaf4ff'); for (let i = 0; i < 3; i++) S.ln([[-32, -6 + i * 6], [-29, -6 + i * 6]], '#40e0f8', 1);
  }, EDGE);
  const legs = () => sc('vectripod', 44, 30, 22, 28, S => { S.group(DARK, { sm: 0.5, sd: 3 }, () => { S.cap(0, -14, 2.4, -13, -1, 1.8); S.cap(0, -14, 2.4, 13, -1, 1.8); S.cap(-15, 0, 1.6, -10, 0, 1.6); S.cap(10, 0, 1.6, 15, 0, 1.6); }); S.group(IRON, { sm: 0.5, z: 5, sd: 5 }, () => { S.cap(0, -14, 2.8, 1, -1, 2); S.ell(0, -16, 5.4, 4, 0); }); }, EDGE);
  const gun = i => sc('vecgun' + i, 64, 64, 32, 32, S => { S.rotate(i / 16 * PI); S.group(DARK, { sm: 0, sd: 6 }, () => { S.cap(4, -2.6, 2, 21, -2.6, 1.7); S.cap(4, 2.6, 2, 21, 2.6, 1.7); }); S.group(IRON, { sm: 1, z: 4, sd: 8 }, () => S.slab([[-11, -6], [3, -7], [8, -4], [8, 4], [3, 7], [-11, 6], [-14, 0]], 3, 6)); S.poly([[-3, -2], [2, -2], [2, 2], [-3, 2]], '#40e0f8'); S.px(0, -1, '#ffffff'); S.ln([[-9, -3], [-9, 3]], '#40e0f8', 1); S.px(21, -3, '#d8fbff'); S.px(21, 2, '#d8fbff'); }, EDGE);
  const dronePic = (red, bank) => TH.pic('vecdrone' + (red ? 1 : 0) + bank, 21, 17, c => {
    const P = (f, pts) => { c.fillStyle = f; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); }, k = red ? RED : CY; c.rotate(bank * 0.3);
    P('#46566e', [[-5, -2], [-9, -6], [-7, -1]]); P('#46566e', [[-5, 2], [-9, 5], [-6, 1]]); P('#1a2332', [[-6, -2], [-2, -5], [4, -4], [7, -1], [7, 2], [3, 4], [-4, 4]]); P('#33435a', [[-5, -2], [-2, -5], [4, -4], [5, -2]]); c.fillStyle = '#7a8ea8'; c.fillRect(-2, -5, 4, 1); c.fillStyle = k[2]; c.fillRect(2, -1, 4, 3); c.fillStyle = k[3]; c.fillRect(4, -1, 1, 1); c.fillStyle = k[1]; c.fillRect(-7, 0, 1, 1);
  }, { outline: '#05080e' });

  // the blueprint of a finished picture: its edges in light, the rest a dark sheet
  const WIRE = new WeakMap();
  function wire(c, k) {
    let m = WIRE.get(c); if (!m) WIRE.set(c, m = {}); if (m[k]) return m[k];
    const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, q = document.createElement('canvas'); q.width = w; q.height = h; q.ox = c.ox; q.oy = c.oy; const x = q.getContext('2d'), im = x.createImageData(w, h), d = im.data, n = parseInt(k.slice(1), 16), L = i => (i < 0 || i >= w * h || !s[i * 4 + 3] ? -90 : s[i * 4] * 0.3 + s[i * 4 + 1] * 0.59 + s[i * 4 + 2] * 0.11);
    for (let i = 0; i < w * h; i++) { if (!s[i * 4 + 3]) continue; const a = L(i), e = abs(a - L(i + 1)) > 46 || abs(a - L(i + w)) > 46 || L(i - 1) < 0 || L(i - w) < 0; d[i * 4] = e ? n >> 16 & 255 : 6; d[i * 4 + 1] = e ? n >> 8 & 255 : 30; d[i * 4 + 2] = e ? n & 255 : 48; d[i * 4 + 3] = e ? 255 : 130; }
    x.putImageData(im, 0, 0); return (m[k] = q);
  }
  // drawn from the floor up: k 0-1 how much of it is there yet
  function draft(ctx, c, x, y, d, k, cc, a) {
    const top = R(y) - c.oy, H = c.height, yy = R(H * (1 - c1(k))), w = c.width; ctx.save(); ctx.beginPath(); ctx.rect(R(x) - w, top + yy, w * 2, H); ctx.clip(); blit(ctx, wire(c, cc[2]), x, y, d, a); ctx.restore();
    if (k > 0 && k < 1) { rect(ctx, cc[1], x - w * 0.5 - 4, top + yy, w + 8, 1); rect(ctx, cc[3], x - w * 0.36, top + yy, w * 0.72, 1); }
  }
  // the lines from his hand to the thing he is drawing, with little marks where they end
  const lead = (ctx, x0, y0, x1, y1, k, cc) => { TH.line(ctx, x0, y0, x1, y1, 1, cc[2], { gap: 4, to: k }); const x = lerp(x0, x1, k), y = lerp(y0, y1, k); rect(ctx, cc[3], x - 2, y, 5, 1); rect(ctx, cc[3], x, y - 2, 1, 5); };
  // it is there: a flash of its own shape
  const built = (ctx, c, x, y, d, t, a) => { blit(ctx, c, x, y, d, a); if (t < 3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; blit(ctx, wire(c, '#d8fbff'), x, y, d, 0.9 - t * 0.28); ctx.restore(); } };

  // ================= the three drones =================
  const st = p => p.thV || (p.thV = { out: [0, 0, 0], last: null, t0: -1, same: false });
  const home = (p, i) => { const t = p.t || 0, a = t * 0.045 + i * PI * 2 / 3; return [p.x + cos(a) * 24, p.y - 53 + sin(a) * 5 + sin(t * 0.09 + i * 2) * 1.4, sin(a)]; };
  const freeOne = p => { const q = st(p), f = [0, 1, 2].filter(i => q.out[i] <= SW.frame); return f.length ? f.sort((a, b) => home(p, a)[1] - home(p, b)[1])[0] : 0; };
  const hover = (ctx, p, x, y, front) => { const q = st(p), k = col(p); for (let i = 0; i < 3; i++) { if (q.out[i] > SW.frame) continue; const h = home(p, i); if ((h[2] >= 0) !== front) continue; const X = x + h[0] - p.x, Y = y + h[1] - p.y; rect(ctx, k[1], X - p.face * 7 - 1, Y + 2, 2, 2 + ((p.t || 0) >> 2) % 2); TH.put(ctx, dronePic(p.modeT > 0, 0), X, Y, p.face); } };
  function fly(p, z, i, X, Y, dmg, o) {   // out to (X, Y) and home again; a hit each way
    o = o || {}; const q = st(p), h = home(p, i), hs = [new Set(), new Set()], x0 = h[0], y0 = h[1], tail = [], wait = o.wait || 0, T = 17, B = 24; q.out[i] = SW.frame + wait + T + B;
    show(z, x0, y0, wait + T + B, (ctx, sx, sy, t, v) => {
      const k = col(p); tail.forEach((a, j) => { const u = (j + 1) / tail.length; rect(ctx, u > 0.6 ? k[2] : k[1], sx + a[0] - v.x, sy + a[1] - v.y, u > 0.7 ? 3 : 2, u > 0.85 ? 2 : 1); }); const d = v.t - wait < T ? (X >= x0 ? 1 : -1) : (v.x <= p.x ? 1 : -1); TH.put(ctx, dronePic(p.modeT > 0, v.t < wait ? 0 : 1), sx, sy, d); rect(ctx, k[3], sx + d * 7, sy, 3, 1);
    }, { hurts: true, tick(v) {
      const t = v.t - wait; if (p.dead) { v.gone = true; return; } if (t < 0) { const g = home(p, i); v.x = g[0]; v.y = g[1]; return; } if (t === 1) sfx('dash');
      if (t <= T) { const u = out(t / T); v.x = lerp(x0, X, u); v.y = lerp(y0, Y, u) - sin(u * PI) * (o.arc === undefined ? 8 : o.arc); } else { const g = home(p, i), u = ease((t - T) / B); v.x = lerp(X, g[0], u); v.y = lerp(Y, g[1], u) + sin(u * PI) * 7; }
      tail.push([v.x, v.y]); if (tail.length > 9) tail.shift(); const s = t <= T ? 0 : 1, dir = s ? (p.x < v.x ? -1 : 1) : (X >= x0 ? 1 : -1); if (N.hit(v.x - 9, v.y - 8, 18, 16, max(1, R(dmg * (s ? 0.7 : 1))), { hitSet: hs[s], kx: dir * (s ? 0.6 : 1.4), ky: -1.4, stun: 22, srcX: v.x - dir * 8 })) { sfx('zap'); burst(z, v.x, v.y, { r: 9, n: 5, cols: [col(p)[0], col(p)[2], col(p)[3]], life: 12 }); }
    } });
  }
  function drone(p, z, dmg, up) {
    const d = p.face, n = p.awakeT > 0 ? 2 : 1, e = TH.near(p, z, 250), X = e ? e.x + (e.x >= p.x ? 24 : -24) : p.x + d * 170, Y = e ? e.y - e.h * 0.62 : p.y - (up ? 70 : 22); N.pose(p, 'cast', 1, 14); const used = [];
    for (let k = 0; k < n; k++) { let i = freeOne(p); if (used.includes(i)) i = (i + 1) % 3; used.push(i); fly(p, z, i, X, Y + k * 14, dmg, { wait: k * 6, arc: k ? -10 : 8 }); }
  }

  // ================= Read =================
  function answer(p, z, e, dmg) {   // a plate is already there, and the drones sting past it
    const x = p.x + p.face * 16, y = p.y; sfx('block'); fx.shake(4, 6); show(z, x, y, 26, (ctx, sx, sy, t) => built(ctx, plate(), sx, sy + (t > 16 ? (t - 16) * 2 : 0), p.face, t, t > 16 ? 1 - (t - 16) / 10 : 1));
    if (!e) return; for (let i = 0; i < 3; i++) fly(p, z, i, e.x + (e.x >= p.x ? 20 : -20), e.y - 8 - i * 11, dmg, { wait: 2 + i * 5, arc: (i - 1) * 9 }); N.hurt(e, dmg, { kx: p.face * 2, ky: -2, stun: 34, heavy: true, srcX: p.x });
  }
  function read(p, z, dmg) {
    sfx('select'); const q = st(p), k = col(p);
    TH.stance(p, z, { n: 26, pose: ['guard', 0], answer: (a, zz, e) => answer(a, zz, e, dmg), miss(a, zz) { const e = N.nearest(zz, a.x, a.y - 16, 240), f = TH.foe(a); if (!e || !f || a.state === 'hurt') return; f.thRead = 360; q.mark = f.sk ? f.sk.t0 : -1; q.dmg = dmg; sfx('perfect'); } });
    show(z, p.x, p.y, 26, (ctx, sx, sy, t) => {   // the lens looks: a fan of light with a bar walking through it
      const d = p.face, x = sx + d * 6, y = sy - 35, L = 128 * out(t / 9), a = ctx.globalAlpha; ctx.globalAlpha = a * 0.24 * min(1, (26 - t) / 6); ctx.fillStyle = k[1]; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * L, y - L * 0.34); ctx.lineTo(x + d * L, y + L * 0.27); ctx.closePath(); ctx.fill(); ctx.globalAlpha = a;
      const s = L * ((t * 0.09) % 1); TH.line(ctx, x + d * s, y - s * 0.34, x + d * s, y + s * 0.27, 1, k[2]); TH.line(ctx, x, y, x + d * L, y - L * 0.34, 1, k[1], { gap: 6 }); TH.line(ctx, x, y, x + d * L, y + L * 0.27, 1, k[1], { gap: 6 }); rect(ctx, k[3], x - 1, y - 1, 3, 3);
    }, { on: p, while: () => p.state === 'cast' });
  }

  // ================= Draft: Turret =================
  function turret(p, z, dmg) {
    const d = p.face, mine = z.shots.filter(s => s.isTurret && s.p === p && !s.gone), lim = p.awakeT > 0 ? 2 : 1; while (mine.length >= lim) { const o = mine.shift(); o.t = max(o.t, 318); }
    const x = SW.clamp(p.x + d * 28, 18, z.pw - 18), gy = N.floorY(z, x, p.y - 6), one = max(1, R(dmg * 0.34)), q = { a: 0, d, kick: 0 }; sfx('charge'); N.pose(p, 'cast', 1, 20);
    const v = show(z, x, gy, 340, (ctx, sx, sy, t) => {
      const k = col(p), g = gun(R(q.a / PI * 16)), Y = sy - 20; if (t < 14) { lead(ctx, sx - d * 16, sy - 26, sx, sy - 16, c1(t / 6), k); draft(ctx, legs(), sx, sy, q.d, t / 8, k); draft(ctx, g, sx, Y, q.d, (t - 5) / 8, k); return; }
      const go = t > 318 ? (t - 318) / 22 : 0, a = 1 - go; if (go) { ctx.globalAlpha = 1; draft(ctx, legs(), sx, sy, q.d, 1 - go, k); draft(ctx, g, sx, Y, q.d, 1 - go, k); return; } void a;
      built(ctx, legs(), sx, sy, q.d, t - 14); built(ctx, g, sx - q.d * cos(q.a) * q.kick, Y - sin(q.a) * q.kick, q.d, t - 14); if (q.kick > 2) TH.star(ctx, sx + q.d * cos(q.a) * 25, Y + sin(q.a) * 25, 3, 9, 6, t, k[2]); const on = ((t + 40) % 64) / 64; rect(ctx, k[1], sx - 8, sy + 2, 16, 1); rect(ctx, k[3], sx - 8, sy + 2, 16 * on, 1);
    }, { tick(s) {
      if (q.kick > 0) q.kick -= 0.7; if (p.dead) { s.gone = true; return; } if (s.t === 14) { sfx('block'); fx.shake(2, 4); } if (s.t < 24 || s.t > 312) return;
      const e = N.nearest(z, s.x, s.y - 20, 330), T = TH.foe(p); if (e) { q.d = e.x >= s.x ? 1 : -1; const a = Math.atan2(e.y - e.h * 0.55 - (s.y - 20), max(4, abs(e.x - s.x))); q.a += (max(-1.2, min(0.5, a)) - q.a) * 0.25; }
      if (T && T.p.state === 'attack' && T.p.st === 6 && abs(T.p.x - s.x) < 30 && abs(T.p.y - s.y) < 40) { s.hurt = (s.hurt || 0) + 1; sfx('block'); fx.spark(s.x, s.y - 18, '#ffe08a', 8, 3); if (s.hurt > 2) { s.t = 318; sfx('explode'); return; } }   // three blows break it
      if (e && (s.t - 24) % 64 === 0) { const m = min(24, max(0, abs(e.x - s.x) - 9)), X = s.x + q.d * cos(q.a) * m, Y = s.y - 20 + sin(q.a) * m, k = col(p);   // (somebody who stands at its muzzle is hit too)
        q.kick = 4; sfx('shoot'); N.shot(p, z, 'blueprint', { x: X, y: Y, vx: q.d * cos(q.a) * 7.4, vy: sin(q.a) * 7.4, life: 54, w: 12, h: 9, dmg: one, kx: 1.2, ky: -1, stun: 15, srcX: s.x, paint(ctx, x, y, o) { TH.line(ctx, x - o.vx * 2.4, y - o.vy * 2.4, x, y, 3, [k[1], k[2]]); rect(ctx, k[3], x - 2, y - 1, 5, 2); } }); }
    } }); v.isTurret = true; v.p = p;
  }

  // ================= Draft: Press =================
  function press(p, z, dmg) {
    const d = p.face, e = TH.near(p, z, p.awakeT > 0 ? 230 : 165), o = { x: SW.clamp(e ? e.x : p.x + d * 74, 20, z.pw - 20) }, gy = N.floorY(z, o.x, p.y - 8), hs = new Set(), k = col(p), T = 15; sfx('charge'); let y = gy; if (e && gy - e.y > 24) y = e.y + 12;   // in the air they close in the air
    z.shots.push(new N.Drive(p, T + 15, t => { p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.5); p.pose = t < T - 2 ? ['cast', 0] : ['cast', 1]; if (e && !e.dead && t < T - 5) o.x += SW.clamp(e.x - o.x, -3.4, 3.4);
      if (t === T) { sfx('heavy'); sfx('block'); fx.shake(7, 12); burst(z, o.x, y - 26, { r: 16, n: 12, cols: [k[0], k[2], k[3]], life: 16, chip: 'line' }); N.hit(o.x - 18, y - 48, 36, 50, dmg, { kx: 0, ky: -2.6, stun: 42, heavy: true, hitSet: hs, srcX: p.x }); } }));
    show(z, o.x, y, T + 24, (ctx, sx, sy, t) => {
      const c = plate(), g = t < T - 4 ? 34 : t < T ? lerp(34, 7, inn((t - T + 5) / 4)) : t < T + 8 ? 7 + (t === T ? -1 : 0) : 7 + (t - T - 8) * 1.6, a = t > T + 14 ? 1 - (t - T - 14) / 10 : 1;
      for (const s of [1, -1]) { const X = sx - s * g; if (t < T - 4) { lead(ctx, sx + p.x - o.x + d * 12, sy + p.y - y - 24, X, sy - 26, c1(t / 5), k); draft(ctx, c, X, sy, s, (t - 1) / 8, k); } else built(ctx, c, X, sy, s, t - T + 4, a); }
      if (t < T - 4) { TH.line(ctx, sx - 30, sy + 3, sx + 30, sy + 3, 1, k[1], { gap: 6 }); rect(ctx, k[2], sx - 30, sy + 1, 1, 5); rect(ctx, k[2], sx + 30, sy + 1, 1, 5); }
    }, { hz: { x: o.x, half: 20, at: T }, tick(v) { v.x = o.x; if (v.hz) v.hz.x = o.x; }, while: v => v.t > T || p.state === 'cast' });
  }

  // ================= Draft: Fist =================
  function fist(p, z, dmg) {
    const d = p.face, y0 = p.y - 26, k = col(p), T = 13; sfx('charge'); p.iframes = max(p.iframes, 4);
    z.shots.push(new N.Drive(p, 40, t => { p.vx *= 0.5; if (!p.onGround) p.vy = min(p.vy, 0.4); p.pose = t < T ? ['charge', 0] : t < 30 ? ['a2', 1] : ['a2', 2]; if (t === T) { sfx('explode'); sfx('dash'); fx.shake(6, 10); p.vx = -d * 1.4; } }));
    const go = (x0, dir, wait, m, far) => { const hs = new Set(); show(z, x0, y0, wait + T + 34, (ctx, sx, sy, t) => {
      t -= wait; if (t < 0) return; const c = fistPic(); if (t < T) { lead(ctx, sx + p.x - x0 + d * 10, sy + 4, sx, sy, c1(t / 5), k); draft(ctx, c, sx, sy, dir, t / (T - 2), k); return; }
      const e = t - T, a = e > 24 ? 1 - (e - 24) / 10 : 1; if (e < 20) { for (let i = 0; i < 12; i++) { const u = h2(i, e >> 1), l = (26 - e) * (0.6 + u), Y = sy + (h2(i, 4) - 0.5) * 22; TH.line(ctx, sx - dir * 56, Y, sx - dir * (56 + l), Y, 3 - (i % 3), i % 3 ? k[2] : k[3], { taper: 1 }); } TH.rush(ctx, sx - dir * 30, sy + 24, dir, e * 2, 7, k[2], { h: 48, len: 40 }); }
      if (a < 1) draft(ctx, c, sx, sy, dir, a, k); else built(ctx, c, sx, sy, dir, e);
    }, { hurts: true, tick(v) {
      const t = v.t - wait; if (t < T) { if (p.state === 'hurt' || p.dead) v.gone = true; return; } const u = out((t - T) / 17); v.x = x0 + dir * far * u;
      if (t < T + 17 && N.hit(v.x - 26, v.y - 23, 52, 46, R(dmg * m), { hitSet: hs, kx: dir * 9, ky: -3.8, stun: 46, heavy: true, down: true, srcX: v.x - dir * 30 })) { sfx('explode'); fx.shake(9, 14); burst(z, v.x + dir * 24, v.y, { r: 30, n: 16, cols: [k[0], k[2], k[3]], life: 22, chip: 'line' }); }
    } }); };
    go(p.x - d * 14, d, 0, 1, 146); if (p.awakeT > 0) { const e = TH.near(p, z, 260), x = SW.clamp(e ? e.x + d * 120 : p.x + d * 230, 30, z.pw - 30); go(x, -d, 14, 0.5, min(150, abs(x - p.x) - 20)); }
  }
  const fin = (p, z, d) => { const X = p.x + p.face * 30; for (let i = 0; i < 3; i++) fly(p, z, i, X + p.face * 14, p.y - 12 - i * 11, max(1, R(d * 0.16)), { wait: i * 3, arc: (i - 1) * 8 }); N.hit(p.x + (p.face > 0 ? 4 : -46), p.y - 42, 42, 42, R(d * 0.6), { kx: p.face * 5, ky: -3.2, stun: 30, heavy: true, srcX: p.x }); };

  // ================= the man who has already built the answer =================
  const trait = {
    hurt(p, atk) {   // the same skill twice running: a third less
      const f = TH.foe(p), s = f && f.sk, q = st(p); if (!s || f.p.state === 'attack' || f.p.state === 'airatk' || !atk.energy) return null;
      if (s.t0 !== q.t0) { q.same = q.last === s.id + s.m; q.last = s.id + s.m; q.t0 = s.t0; if (q.same) N.pop(p, 'ANSWERED', CY[2]); } if (!q.same) return null; return Object.assign({}, atk, { dmg: max(1, R(atk.dmg * 0.66)) });
    },
    tick(p, g, z) {   // marked by Read: the next skill they start runs into a plate
      const q = st(p), f = TH.foe(p); if (!f || !(f.thRead > 0)) return; const s = f.sk; if (!s || s.t0 === q.mark || f.p.state === 'hurt') { if (s) q.mark = s.t0; return; }
      f.thRead = 0; q.mark = s.t0; const e = z.ents[0], x = f.p.x + f.p.face * 15, y = f.p.y, dir = -f.p.face; sfx('block'); sfx('perfect'); fx.shake(5, 8); show(z, x, y, 30, (ctx, sx, sy, t) => built(ctx, plate(), sx, sy + (t > 18 ? (t - 18) * 2 : 0), dir, t, t > 18 ? 1 - (t - 18) / 12 : 1)); N.pop(f.p, 'ANSWERED', CY[2]);
      if (e) N.hurt(e, max(1, R((q.dmg || 14) * 1.2)), { kx: dir * 3, ky: -2.4, stun: 36, heavy: true, srcX: x + f.p.face * 6 });
    }
  };
  // his coat: navy, long, with a lining that glows; it hangs behind his legs and lags behind when he moves
  function coat(ctx, p, x, y) {
    const st0 = p.state; if (st0 === 'down' || p.dead || p.thHide > 0 || p.heldBy) return; const d = p.face, t = p.t || 0, aw = p.awakeT > 0, k = col(p), v = min(6, abs(p.vx || 0)), vy = p.onGround === false ? p.vy || 0 : 0, H = R(23 - max(-3, min(9, vy * 1.6))), Y0 = y - 28, L = [];
    for (let i = 0; i < H; i++) { const u = i / 23, w = sin(t * 0.13 - u * 3.4) * (0.7 + v * 0.3) * u; L.push([R(3.5 + 11 * Math.pow(u, 1.35) + v * 2.1 * u * u + w), R(u * 3 - v * 0.5 * u)]); }
    const span = (c, i, a, b) => { const x0 = x - d * a, x1 = x + d * b; rect(ctx, c, min(x0, x1), Y0 + i, abs(x1 - x0) + 1, 1); };
    L.forEach((q, i) => span('#04070d', i, q[0] + 1, q[1] + 1)); span('#04070d', H, L[H - 1][0], L[H - 1][1]);
    L.forEach((q, i) => { span('#0d1626', i, q[0], q[1]); const m = max(1, R(q[0] * 0.36)), f = R(q[0] - 2 - (q[0] - 4) * 0.45 - sin(t * 0.13 - i * 0.15) * 0.6); span(aw ? '#1c5478' : '#2a4684', i, q[0], -m); if (i > 7) span(aw ? '#103850' : '#1a2e5a', i, f, -max(0, f - 1)); if (i > 3) span(aw ? '#58c0ea' : '#5a82c8', i, q[0], -q[0]); if (i > 14 && (i + (t >> 3)) % 5 < 2) span(k[2], i, q[0], -q[0]); });
    const q = L[H - 1]; span(k[1], H - 1, q[0], q[1]); span(k[2], H - 1, q[0], -(q[0] - 3));
  }
  const draw = {
    before(ctx, p, x, y) { hover(ctx, p, x, y, false); coat(ctx, p, x, y); },
    after(ctx, p, x, y) {
      hover(ctx, p, x, y, true); const k = col(p), t = p.t || 0, f = TH.foe(p); if (p.modeT > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.05 + i / 3) % 1; rect(ctx, u < 0.4 ? k[2] : k[1], x + (h2(i, 2) - 0.5) * 16, y - 8 - u * 34, 1, 3); }
      if (f && f.thRead > 0) { const X = x + f.p.x - p.x, Y = y + f.p.y - p.y - 18, r = 15 + 3 * sin(t * 0.15); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { rect(ctx, CY[2], X + a * r - (a > 0 ? 5 : 0), Y + b * (r + 5), 5, 1); rect(ctx, CY[2], X + a * r, Y + b * (r + 5) - (b > 0 ? 5 : 0), 1, 6); }); rect(ctx, CY[3], X - 1, Y - r - 10, 3, 1); }
    }
  };

  // ================= SOLVED =================
  const LEN = 204, FIN = 154, PLAN = 36, WAYS = 60, BUILD = 108;
  function solve(p, z, foes, dmg) {
    if (p.st === 6) sfx('charge'); if (N.every(p, 24, 68, 11)) foes.forEach((e, i) => { const n = ((p.st - 24) / 11 | 0) % 3; fly(p, z, n, e.x + (n % 2 ? 22 : -22), e.y - 10 - n * 10, 1, { arc: 10 }); N.hurt(e, dmg, { ky: -0.3, stun: 30 }); void i; });
  }
  const film = AP => {
    const D2 = AP.draw, NUM = ['1412', '31', '0.86', '11:00', '47', '2.6', '1413', '9', '5', '180', '0.3', '1'];
    function sheet(ctx, s, T) {   // the paper: lines, a scale, sums in the corners
      const k = c1((s - PLAN) / 16), w = SW.W, h = SW.H, X = R(w * k), a0 = ctx.globalAlpha, off = s >= FIN ? c1((s - FIN) / 10) : 0; if (off >= 1) return; ctx.globalAlpha = a0 * (1 - off);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, X, h); ctx.clip(); for (let x = 0; x < w; x += 16) rect(ctx, x % 80 ? '#1a5a88' : '#3a8ac0', x, 0, 1, h); for (let y = 6; y < h; y += 16) rect(ctx, (y - 6) % 80 ? '#1a5a88' : '#3a8ac0', 0, y, w, 1);
      for (let i = 0; i < 12; i++) { const x = 14 + h2(i, 3) * (w - 60), y = 34 + h2(i, 5) * 160; if (s > PLAN + 14 + i * 5) SW.text(ctx, NUM[i], R(x), R(y), i % 3 ? '#7ad0f0' : '#d8fbff', {}); } ctx.restore();
      if (k < 1) { rect(ctx, CY[3], X, 0, 2, h); rect(ctx, CY[2], X - 4, 0, 3, h); } ctx.globalAlpha = a0; void T;
    }
    function ways(ctx, q, x, y, s) {   // four ways out, drawn one after another, and crossed off
      [[-1, 0], [1, 0], [0, -1], [0.72, -0.72]].forEach(([a, b], i) => {
        const t = s - WAYS - i * 11; if (t < 0 || s >= FIN) return; const L = 76, x0 = x + a * 16, y0 = y - 18 + b * 18, k = out(t / 6), x1 = x0 + a * L * k, y1 = y0 + b * L * k; TH.line(ctx, x0, y0, x1, y1, 2, CY[2], { gap: 10 }); const an = Math.atan2(b, a); for (const e of [2.6, -2.6]) TH.line(ctx, x1, y1, x1 + cos(an + e) * 8, y1 + sin(an + e) * 8, 2, CY[3]);
        if (t > 6) { const u = min(1, (t - 6) / 3), r = 11 * u, cx = x0 + a * L * 0.72, cy = y0 + b * L * 0.72; for (const e of [1, -1]) TH.line(ctx, cx - r, cy - r * e, cx + r, cy + r * e, 3, ['#7a0c18', '#ff4a50']); }
      });
      if (s < FIN) { TH.oval(ctx, x, y - 18, 22, 26, CY[2], 1, { sk: 4, a: s * 0.03 }); rect(ctx, CY[3], x - 28, y - 18, 8, 1); rect(ctx, CY[3], x + 21, y - 18, 8, 1); }
    }
    const PARTS = [   // what stands round them when he is done: [picture, dx, dy, facing, from where it flies in]
      () => [fistPic(), -66, -26, 1, -150, 0], () => [fistPic(), 66, -26, -1, 150, 0], () => [plate(), -20, 0, 1, -60, 0], () => [plate(), 20, 0, -1, 60, 0], () => [gun(3), -70, -92, 1, -20, -40], () => [gun(3), 70, -92, -1, 20, -40]
    ];
    function parts(ctx, x, y, s) {
      PARTS.forEach((f, i) => { const t = s - BUILD - i * 6; if (t < 0) return; const [c, dx, dy, d, fx0, fy0] = f(); if (s < FIN - 3) { draft(ctx, c, x + dx * 1.5, y + dy, d, t / 8, CY); return; } const e = s - FIN + 3, u = inn(c1(e / 3)), a = s > FIN + 16 ? 1 - (s - FIN - 16) / 14 : 1; if (a <= 0) return; void fx0; void fy0; built(ctx, c, x + dx * lerp(1.5, i < 2 ? 0.86 : i < 4 ? 0.62 : 1, u), y + dy + (i > 3 ? u * 26 : 0), d, 9, a); });
    }
    return {
      len: LEN, fin: FIN, bu: BUILD, own: 72, cu0: 12, cu1: 34, c: [CY[3], CY[2], CY[1], '#ffffff'], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 0.8, 'hero', 0, -14], [12, 2.7, 1, 'hero', 4, -20], [32, 2.6, 1, 'hero', 4, -20], [PLAN, 1, 0.6, 'mid', 0, 0, 'cut'], [WAYS - 4, 1.1, 0.7, 'target', 0, -10], [WAYS + 20, 1.35, 1, 'target', 0, -14], [BUILD, 1.2, 1, 'target', 0, -14], [FIN - 6, 1.5, 1, 'target', 0, -12], [FIN, 1.1, 0.6, 'target', 0, -10], [FIN + 26, 1.2, 0.4, 'hero'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 10, to: 35, c1: CY[2], c2: CY[0], tag: 'THE THORN KING', glyph(ctx, x, y, t) { TH.oval(ctx, x, y, 7, 7, CY[2], 1); TH.oval(ctx, x, y, 3, 3, CY[3], 1); rect(ctx, CY[2], x - 10, y, 21, 1); rect(ctx, CY[2], x, y - 10, 1, 21); void t; } }),
      every(s, { T, p }) {
        if (s === PLAN) { sfx('charge'); const f = T || { x: p.x + p.face * 80, y: p.y }; AP.fx({ x: f.x, y: f.y, life: LEN - PLAN, draw(ctx, q, x, y) { if (T) { x = R(T.x - G.cam.x); y = R(T.y - G.cam.y); } const n = p.st || 0; if (n >= WAYS) ways(ctx, q, x, y, n); if (n >= BUILD) parts(ctx, x, y, n); } }); }
        for (let i = 0; i < 4; i++) { if (s === WAYS + i * 11) sfx('select'); if (s === WAYS + i * 11 + 7) { sfx('deny'); fx.shake(3, 4); } } if (s >= BUILD && s < BUILD + 36 && (s - BUILD) % 6 === 0) sfx('zap'); if (s === FIN - 10) sfx('charge');
      },
      build() {}, finish({ cx, cy, gy }) {
        AP.stop(10); fx.shake(16, 28); sfx('explode'); sfx('heavy'); sfx('perfect'); fx.flash('#d8fbff', 8); AP.bits(cx, cy, 34, { cols: ['#66788f', '#303c50', CY[2], '#d8e4f4'], sp: 5, sz: 3, grav: 0.2, life: 40, up: 2 });
        AP.fx({ x: cx, y: cy, life: 30, draw(ctx, q, x, y, t) { ctx.globalAlpha = 1 - ease((t - 0.5) / 0.5); for (let i = 0; i < 3; i++) TH.oval(ctx, x, y, 20 + out(t) * (60 + i * 30), 14 + out(t) * (44 + i * 22), CY[1 + i], 3 - i, { sk: t > 0.4 ? 6 : 0 }); } }); fx.dust(cx, gy, 16); void D2;
      },
      pose(s) { return s < PLAN ? ['cast', 0] : s < BUILD ? ['cast', 1] : s < FIN - 3 ? ['special', 0] : s < FIN + 20 ? ['special', 1] : ['idle', (s >> 4) % 2]; },
      look(s, { T }) {
        const L = {}; if (s >= PLAN && s < FIN) { L.grade = ['#06223c', 0.78 * c1((s - PLAN) / 14)]; L.vig = 0.3; } if (s >= PLAN && s < FIN + 10) L.draw = (ctx, o) => { if (s < FIN) sheet(ctx, s, T); if (s >= FIN - 2) { const e = s - FIN + 2, z = e < 3 ? 5 - e : 3; SW.text(ctx, 'SOLVED', SW.W / 2, 40 - z * 3, e < 2 ? '#ffffff' : CY[2], { align: 'center', scale: z }); } void o; };
        else if (s >= FIN + 10 && s < FIN + 34) L.draw = ctx => { ctx.globalAlpha = 1 - c1((s - FIN - 24) / 10); SW.text(ctx, 'SOLVED', SW.W / 2, 31, CY[2], { align: 'center', scale: 3 }); };
        if (s === FIN || s === FIN + 1) L.impact = 'ink'; else if (s === FIN + 2 || s === FIN + 3) { L.impact = 'tint'; L.tint = CY[2]; } else if (s > FIN + 3 && s < FIN + 14) { L.lines = 34; L.lineCol = CY[3]; }
        return L;
      }
    };
  };

  TH.hero('vector', {
    hero: { name: 'Vector', alias: 'The Drowned Engineer', title: 'Leader of the Unpaid', energy: 'Core', color: '#40e0f8', colorHi: '#d8fbff', element: 'Machine / Blueprint', sig: 'Draft: Fist', combo: 'fist', route: 'kael', pitch: 0.92, trait: 'answered', blurb: 'What he draws in the air becomes iron.\nThe same skill twice hurts him a third less.' },
    style: { name: 'blueprint', def: { c: ['#40e0f8', '#d8fbff', '#1696c4'], shape: 'tick', g: 0.03, spd: 1.8, life: 18, drag: 0.92 } },
    moves: {
      u: { id: 'vec_drone', name: 'Drone', dmg: 11, desc: 'One of the three darts out and stings, and stings again on its way home.', cast: drone },
      su: { id: 'vec_read', name: 'Cold Read', dmg: 12, desc: 'Struck, a plate is there and the drones answer. Not struck, his lens marks you: the next skill you start runs into a plate.', cast: read },
      i: { id: 'draft_turret', name: 'Draft: Turret', dmg: 34, desc: 'He draws a gun and it stands there, and shoots for five seconds. Three blows break it.', cast: turret },
      si: { id: 'draft_press', name: 'Draft: Press', dmg: 58, desc: 'Two steel plates are drawn on either side of the enemy, and close.', cast: press },
      sig: { id: 'draft_fist', name: 'Draft: Fist', dmg: 48, desc: 'A machine fist as big as a door.', cast: fist },
      ult: { id: 'solved', name: 'Solved', dmg: 5, desc: 'The screen turns into a blueprint. Every way out is drawn and crossed off. Then everything he has built arrives at once.', fn: solve }
    },
    mode: ['redline_form', 'Redline'], awaken: ['full_suit', 'Full Suit', 'Awakening: +40% damage and super armour for 15 s. The suit closes over his face, and what he drafts comes twice.'], trait, fin, draw, film,
    lines: [['Solved.', '解けた。', 'Resuelto.', '已解。'], ['I have done the sum.', '計算は済んでいる。', 'Ya hice la cuenta.', '账我已经算过了。'], ['Every one of them had a name.', '全員に、名前があった。', 'Todos y cada uno tenían nombre.', '他们每一个都有名字。']],
    rig: { head: 'vector', weapon: 'vecarm', sc: 1.04, limb: 3, bulk: 6, trailLen: 6, trailW: 3, c: { skin: '#d8b090', hair: '#28303f', top: '#2c4274', arm: '#56677f', fore: '#8a98a8', hand: '#a8b8c8', pants: '#3c4a60', boots: '#93a4b8', belt: '#40e0f8', chest: '#40e0f8', trail: '#22386a', glow: '#40e0f8', acc: '#2a3440' } }, borrow: 'vex',
    look: {
      kinds: 'RCRGP', chain: 'jab hook cross thrust', matter: 'gear', form: 'crest', swing: 'pulse', pose: 'folded', weight: '01132', ultForm: 'quake', bal: [0.88, 0.72, 4, 0.5],
      motifs: { vec_drone: 'throw', vec_read: 'ground', draft_turret: 'summon', draft_press: 'burst' },
      emblem: [[2, TH.po('0,-11 9.5,-5.5 9.5,5.5 0,11 -9.5,5.5 -9.5,-5.5'), TH.di(7)], [1, TH.di(7), TH.di(4.4)], [3, TH.po('-11,-0.8 -5,-0.8 -5,0.8 -11,0.8'), TH.po('11,-0.8 5,-0.8 5,0.8 11,0.8'), TH.po('-0.8,-11 0.8,-11 0.8,-5 -0.8,-5'), TH.po('-0.8,11 0.8,11 0.8,5 -0.8,5')], [2, TH.di(4)], [4, TH.di(1.8, 1, -1)]],
      own: { 2: ['metal', '#66788f'], 4: ['glow', '#d8fbff'], 3: ['glow', '#40e0f8'] }, debris: [['gear', 'metal', '#66788f'], ['bolt', 'metal', '#9fb0c8'], ['scrap', 'metal', '#303c50']],
      stage: { em: 'gear', sk: 'pylons', dr: 'spark', top: '#03101c', hor: '#0c4a6a', open: 'blinds' }, blow: { a: 'cage', b: 'cross', z: 1 },
      throws: { 3: { look: 'thPlates', len: 38, path: [[6, 0, 0], [29, 0, 2], [38, 0, 14]], rel: 1, tick: [10, 17, 24], go: [1.4, 7.4], dmg: 50 } },
      grabs: { thPlates: {   // between the plates, squeezed three times, then thrown up out of them
        body: q => ({ sx: 1 - q.sq * 0.34, sy: 1 + q.sq * 0.12 }),
        back(ctx, q) { rect(ctx, CY[1], q.X - 40, q.FY || q.Y, 80, 1); void q; },
        front(ctx, q) { const g = 9 + max(0, 5 - q.t) * 5 - q.sq * 3 + max(0, q.t - 31) * 1.6; for (const s of [1, -1]) blit(ctx, plate(), q.X - s * g, q.Y + 3, s); if (q.sq > 0.5) { TH.star(ctx, q.X, q.Y - 20, 3, 14 * q.sq, 7, q.t, CY[3]); } },
        catch() { sfx('block'); sfx('charge'); }, tick() { sfx('heavy'); sfx('block'); }, out() { sfx('explode'); }
      } }
    },
    tr: {
      'The Drowned Engineer': ['El Ingeniero Ahogado', '溺水的工程师'], 'Leader of the Unpaid': ['Líder de los Impagos', '“无偿者”的首领'], 'Core': ['Núcleo', '核心'], 'Machine / Blueprint': ['Máquina / Plano', '机械 / 蓝图'],
      'What he draws in the air becomes iron.': ['Lo que dibuja en el aire se vuelve hierro.', '他在空中画出什么，什么就变成钢铁。'], 'The same skill twice hurts him a third less.': ['La misma habilidad dos veces le duele un tercio menos.', '同一技能连用两次，对他的伤害减少三分之一。'],
      'Drone': ['Dron', '无人机'], 'One of the three darts out and stings, and stings again on its way home.': ['Uno de los tres sale disparado y pica, y vuelve a picar al regresar.', '三架无人机之一飞出攻击，返回时再攻击一次。'],
      'Cold Read': ['Lectura en Frío', '冷读'], 'Struck, a plate is there and the drones answer. Not struck, his lens marks you: the next skill you start runs into a plate.': ['Si lo golpean, ahí hay una placa y los drones responden. Si no, su lente te marca: tu próxima habilidad choca con una placa.', '被击中时，钢板挡下，无人机反击；没被击中时，镜片会标记你：你的下一个技能会撞上钢板。'],
      'Draft: Turret': ['Boceto: Torreta', '草图：炮塔'], 'He draws a gun and it stands there, and shoots for five seconds. Three blows break it.': ['Dibuja un arma y ahí está, disparando cinco segundos. Tres golpes la rompen.', '他画出一门炮，立在原地射击五秒。打三下可以摧毁。'],
      'Draft: Press': ['Boceto: Prensa', '草图：压板'], 'Two steel plates are drawn on either side of the enemy, and close.': ['Dos placas de acero aparecen a ambos lados del enemigo y se cierran.', '敌人两侧画出两块钢板，然后合拢。'],
      'Draft: Fist': ['Boceto: Puño', '草图：巨拳'], 'A machine fist as big as a door.': ['Un puño de máquina grande como una puerta.', '一只门板大小的机械拳头。'],
      'Solved': ['Resuelto', '已解'], 'Redline': ['Línea Roja', '红线'], 'Full Suit': ['Traje Completo', '全套战甲'], 'SOLVED': ['RESUELTO', '已解'],
      'Awakening: +40% damage and super armour for 15 s. The suit closes over his face, and what he drafts comes twice.': ['Despertar: +40% de daño y superarmadura durante 15 s. El traje se cierra sobre su cara y lo que dibuja llega dos veces.', '觉醒：15秒内伤害+40%并获得霸体。战甲合上面罩，他画的东西都会来两次。']
    },
    ultTr: ['La pantalla se vuelve un plano. Cada salida se dibuja y se tacha. Luego llega todo lo que ha construido, a la vez.', '屏幕变成蓝图，每一条出路都被画出、再被划掉。然后，他造的一切同时到来。']
  });
  art.HEADS.vector = ['...........', '...hhhhh...', '..hhhhhhhh.', '.hhhhhhhhh.', '.hhhssMmm..', '.hhsssmggm.', '.hSsssmgmm.', '..Sssssmmm.', '..Sssssmm..', '...Ssss....'];   // slicked back; the far half of the face is iron with one lens
  // his right arm, painted over the hand in every pose: a cuff, a fist of plates, and a light that runs down it
  const arm = (a, b, c, l) => function (x, wx, wy, an, len, s, W, T) {
    an -= 0.5; const dx = sin(an), dy = cos(an), P = (u, v) => [wx + (dx * u - dy * v) * s, wy + (dy * u + dx * v) * s], ln = (f, u0, v0, u1, v1, w) => { const q = P(u0, v0), r = P(u1, v1); T.pline(x, f, q[0], q[1], r[0], r[1], w); };
    ln('#070b12', -6, 0, 5, 0, 8); ln(a, -5.4, 0, -1.4, 0, 6); ln(b, -5.4, -1.6, -1.4, -1.6, 2); ln('#070b12', -0.8, -3, -0.8, 3, 1); ln(b, 0.6, 0, 4, 0, 6); ln(c, 0.8, -1.8, 4, -1.8, 2); ln(l, -4.6, 1.2, -1.6, 1.2, 1); const q = P(4.4, 0.4); T.rect(x, l, q[0] - 1, q[1] - 1, 2, 2);
  };
  art.WEAPONS.vecarm = art.WEAPONS.vecarm_aw = { len: 7, w: 2, col: '#66788f', hi: '#a8b8c8', hilt: '#303c50' }; art.WEAPON_DRAW = art.WEAPON_DRAW || {}; art.WEAPON_DRAW.vecarm = arm('#46566e', '#7f93ac', '#c4d4e6', '#40e0f8'); art.WEAPON_DRAW.vecarm_aw = arm('#5a7290', '#a8bcd4', '#eaf6ff', '#d8fbff');
  art.HEADS.vecsuit = ['...........', '...hhhhh...', '..hhhhhhhh.', '.hhhhhhhhh.', '.hhhhmmmmm.', '.Hhhmgggggg', '.Hhhmmggggg', '..Hhhmmmmm.', '..HHhhhhh..', '...HHhh....'];
  TH.sheet(() => art.bake('vector_aw', { head: 'vecsuit', weapon: 'vecarm_aw', sc: 1.08, limb: 4, bulk: 8, outline: '#0a5a74', trailLen: 6, trailW: 3, c: { skin: '#3a4a60', hair: '#46566e', hairD: '#2c3848', top: '#2c3a50', arm: '#46566e', fore: '#a8bcd4', hand: '#d8fbff', pants: '#2c3a50', boots: '#a8bcd4', belt: '#40e0f8', chest: '#d8fbff', trail: '#1696c4', glow: '#d8fbff', acc: '#141c28' } }, 'hero'));
  void V;
})();
